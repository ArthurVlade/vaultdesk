import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import * as cheerio from 'cheerio';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CrawledGuideEntry,
  CrawledGuidePage,
  LiveNote,
  QuickReply,
  StructuredAssistResponse,
  TicketContext,
  TicketContextMessage,
} from './src/types/helpdesk';
import {
  BUILT_IN_QUICK_REPLIES,
  INITIAL_LOCAL_SHIFT_NOTES,
} from './src/data/internalSupportGuide';
import {
  buildHelpdeskSystemInstruction,
  detectAddNoteCommand,
  formatTicketContextForPrompt,
  parseGuideSlug,
  parseNoteFallback,
  scoreGuideUrls,
  validateGuideUrl,
} from './src/utils/knowledgeEngine';
import { getTodayIsoDate } from './src/utils/validation';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITEMAP_URL = 'https://guide.cheatvault.net/sitemap.xml';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_CACHED_PAGES = 80;

interface SitemapCache {
  entries: CrawledGuideEntry[];
  fetchedAt: number;
}

let sitemapCache: SitemapCache | null = null;
const pageCache = new Map<string, { page: CrawledGuidePage; fetchedAt: number }>();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function safeFetchGuideResource(rawUrl: string, timeoutMs = 8000): Promise<string> {
  const check = validateGuideUrl(rawUrl);
  if (!check.valid || !check.normalizedUrl) {
    throw new Error(check.reason || 'Blocked URL');
  }

  let currentUrl = check.normalizedUrl;
  for (let hop = 0; hop < 3; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'VaultDesk-Helpdesk-Crawler/1.0',
          Accept: 'text/html,application/xml,text/xml;q=0.9,*/*;q=0.8',
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location) {
          throw new Error('Redirect without location header');
        }
        const resolvedUrl = new URL(location, currentUrl);
        // Reverse proxy redirects missing trailing slashes via http:// on the same host;
        // upgrade same-host redirects to https:// while keeping strict host allowlist.
        if (
          resolvedUrl.protocol === 'http:' &&
          resolvedUrl.hostname.toLowerCase() === 'guide.cheatvault.net'
        ) {
          resolvedUrl.protocol = 'https:';
        }
        const redirectCheck = validateGuideUrl(resolvedUrl.toString());
        if (!redirectCheck.valid || !redirectCheck.normalizedUrl) {
          throw new Error('Redirect target is outside guide.cheatvault.net');
        }
        currentUrl = redirectCheck.normalizedUrl;
        continue;
      }

      if (!res.ok) {
        throw new Error(`Guide site returned HTTP ${res.status}`);
      }

      const text = await res.text();
      return text.slice(0, 600_000);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error('Too many redirects while fetching guide page');
}

async function getSitemapEntries(forceRefresh = false): Promise<{ entries: CrawledGuideEntry[]; fetchedAt: string }> {
  const now = Date.now();
  if (!forceRefresh && sitemapCache && now - sitemapCache.fetchedAt < CACHE_TTL_MS) {
    return {
      entries: sitemapCache.entries,
      fetchedAt: new Date(sitemapCache.fetchedAt).toISOString(),
    };
  }

  const xml = await safeFetchGuideResource(SITEMAP_URL, 10000);
  const $ = cheerio.load(xml, { xmlMode: true });
  const entries: CrawledGuideEntry[] = [];
  const seen = new Set<string>();

  $('url').each((_, el) => {
    const loc = $(el).find('loc').first().text().trim();
    const lastmod = $(el).find('lastmod').first().text().trim() || undefined;
    const valid = validateGuideUrl(loc);
    if (!valid.valid || !valid.normalizedUrl || seen.has(valid.normalizedUrl)) return;
    const { slug, category, title } = parseGuideSlug(valid.normalizedUrl);
    // Skip Docusaurus auto-generated category index pages
    if (slug.startsWith('category/')) return;
    seen.add(valid.normalizedUrl);
    entries.push({
      url: valid.normalizedUrl,
      slug,
      category,
      title,
      lastmod,
    });
  });

  entries.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));

  sitemapCache = { entries, fetchedAt: now };
  return { entries, fetchedAt: new Date(now).toISOString() };
}

function parseDocusaurusHtml(url: string, html: string, lastmod?: string): CrawledGuidePage {
  const $ = cheerio.load(html);
  const { category, title: slugTitle } = parseGuideSlug(url);

  // Strip non-content chrome
  $('script, style, noscript, nav, footer, .pagination-nav, .theme-doc-breadcrumbs, .theme-doc-toc-mobile, .theme-edit-this-page, button').remove();

  const article = $('article .markdown, article, main').first();
  const h1Text = article.find('h1').first().text().replace(/\s+/g, ' ').trim();
  const docTitle = h1Text || $('title').first().text().replace(/\s*\|\s*CheatVault.*$/i, '').trim() || slugTitle;

  const sections: CrawledGuidePage['sections'] = [];
  let currentSection = {
    heading: docTitle,
    paragraphs: [] as string[],
    listItems: [] as string[],
    codeBlocks: [] as string[],
  };

  article.find('h2, h3, h4, p, li, pre').each((_, el) => {
    const tag = el.tagName.toLowerCase();
    const text = $(el).text().replace(/\s+/g, ' ').trim();
    if (!text) return;

    if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
      if (
        currentSection.paragraphs.length > 0 ||
        currentSection.listItems.length > 0 ||
        currentSection.codeBlocks.length > 0
      ) {
        sections.push(currentSection);
      }
      currentSection = {
        heading: text.replace(/^#+\s*/, ''),
        paragraphs: [],
        listItems: [],
        codeBlocks: [],
      };
    } else if (tag === 'pre') {
      const codeText = $(el).text().trim();
      if (codeText && !currentSection.codeBlocks.includes(codeText)) {
        currentSection.codeBlocks.push(codeText.slice(0, 1200));
      }
    } else if (tag === 'li') {
      if (currentSection.listItems.length < 40) {
        currentSection.listItems.push(text.slice(0, 600));
      }
    } else if (tag === 'p') {
      if (currentSection.paragraphs.length < 30) {
        currentSection.paragraphs.push(text.slice(0, 800));
      }
    }
  });

  if (
    currentSection.paragraphs.length > 0 ||
    currentSection.listItems.length > 0 ||
    currentSection.codeBlocks.length > 0
  ) {
    sections.push(currentSection);
  }

  const plainParts: string[] = [];
  for (const sec of sections) {
    plainParts.push(`## ${sec.heading}`);
    for (const p of sec.paragraphs) plainParts.push(p);
    for (const li of sec.listItems) plainParts.push(`- ${li}`);
    for (const cb of sec.codeBlocks) plainParts.push(`\`\`\`\n${cb}\n\`\`\``);
  }
  const plainText = plainParts.join('\n').trim() || article.text().replace(/\s+/g, ' ').trim().slice(0, 5000);
  const excerpt =
    sections[0]?.paragraphs[0] ||
    sections[0]?.listItems[0] ||
    plainText.slice(0, 220);

  return {
    url,
    title: docTitle,
    category,
    lastmod,
    excerpt: excerpt.slice(0, 260),
    sections: sections.slice(0, 25),
    plainText: plainText.slice(0, 12000),
    fetchedAt: new Date().toISOString(),
  };
}

async function getCrawledGuidePage(rawUrl: string): Promise<CrawledGuidePage> {
  const valid = validateGuideUrl(rawUrl);
  if (!valid.valid || !valid.normalizedUrl) {
    throw new Error(valid.reason || 'Invalid guide URL');
  }
  const url = valid.normalizedUrl;
  const now = Date.now();
  const cached = pageCache.get(url);
  if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.page;
  }

  const html = await safeFetchGuideResource(url, 8000);
  const metaEntry = sitemapCache?.entries.find((e) => e.url === url);
  const parsed = parseDocusaurusHtml(url, html, metaEntry?.lastmod);

  if (pageCache.size >= MAX_CACHED_PAGES) {
    const oldestKey = pageCache.keys().next().value;
    if (oldestKey) pageCache.delete(oldestKey);
  }
  pageCache.set(url, { page: parsed, fetchedAt: now });
  return parsed;
}

const ASSIST_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    quickReplyMatch: {
      type: Type.OBJECT,
      properties: {
        matched: {
          type: Type.BOOLEAN,
          description: 'True if an approved Quick Reply from Source 3 fits the customer query.',
        },
        scenario: {
          type: Type.STRING,
          description: 'Scenario name of the matched Quick Reply.',
        },
        reply: {
          type: Type.STRING,
          description: 'Verbatim or lightly contextualized Quick Reply text.',
        },
        source: {
          type: Type.STRING,
          description: 'Exact source citation for the Quick Reply.',
        },
      },
      required: ['matched'],
    },
    suggestedChatReply: {
      type: Type.STRING,
      description:
        'Concise, friendly, copy-pasteable reply for the agent to send to the customer. Under 80 words unless step-by-step instructions are required. Limit troubleshooting to 1-2 simple actions. Never include internal vendor channels, staff names, or developer notes.',
    },
    internalContext: {
      type: Type.ARRAY,
      description:
        'Brief bullet points for the agent covering root cause, backend/diagnostic checks, escalation rules, or [VERIFY] gaps, each with an explicit source citation.',
      items: {
        type: Type.OBJECT,
        properties: {
          point: {
            type: Type.STRING,
            description: 'Concise internal guidance point. Prefix missing info with [VERIFY].',
          },
          source: {
            type: Type.STRING,
            description: 'Exact source citation (e.g., Live Note, Internal Support Guide p. 5, Quick Replies p. 2, or guide.cheatvault.net URL).',
          },
          needsVerify: {
            type: Type.BOOLEAN,
            description: 'True if this item contains a [VERIFY] gap not covered by any source.',
          },
        },
        required: ['point', 'source'],
      },
    },
    conflictFlag: {
      type: Type.OBJECT,
      properties: {
        hasConflict: {
          type: Type.BOOLEAN,
          description: 'True ONLY if Priority 1 Live Notes or Priority 2 Internal Support Guide contradict Priority 4 public Website Support Guide.',
        },
        summary: {
          type: Type.STRING,
          description: 'Brief explanation of the discrepancy and why internal guidance takes precedence.',
        },
        internalSource: {
          type: Type.STRING,
          description: 'The overriding internal source citation.',
        },
        publicSource: {
          type: Type.STRING,
          description: 'The contradicting public guide.cheatvault.net URL or section.',
        },
      },
      required: ['hasConflict'],
    },
  },
  required: ['quickReplyMatch', 'suggestedChatReply', 'internalContext', 'conflictFlag'],
};

const NOTE_EXTRACTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    date: {
      type: Type.STRING,
      description: 'Date in YYYY-MM-DD format. Use today if not explicitly stated.',
    },
    topic: {
      type: Type.STRING,
      description: 'Short Topic / System / Product category (2-120 chars).',
    },
    issue: {
      type: Type.STRING,
      description: 'Concise description of the issue or trigger (3-600 chars).',
    },
    fix: {
      type: Type.STRING,
      description: 'Exact workaround, resolution steps, or operational note (3-1500 chars).',
    },
  },
  required: ['date', 'topic', 'issue', 'fix'],
};

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '512kb' }));

  // Scoped CORS for VaultDesk Chrome Extension (allows chrome-extension://<id> without credentials)
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (
      typeof origin === 'string' &&
      (/^chrome-extension:\/\/[a-z]{32}$/.test(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
    ) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'VaultDesk' });
  });

  // Live crawled index of https://guide.cheatvault.net/
  app.get('/api/guides/index', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const data = await getSitemapEntries(forceRefresh);
      res.json({
        baseUrl: 'https://guide.cheatvault.net/',
        totalCount: data.entries.length,
        fetchedAt: data.fetchedAt,
        entries: data.entries,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to crawl guide.cheatvault.net sitemap.';
      res.status(502).json({ error: message });
    }
  });

  // Live parsed page from https://guide.cheatvault.net/ (SSRF allowlisted)
  app.get('/api/guides/page', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const check = validateGuideUrl(rawUrl);
    if (!check.valid || !check.normalizedUrl) {
      res.status(400).json({ error: check.reason || 'Invalid guide URL' });
      return;
    }
    try {
      const page = await getCrawledGuidePage(check.normalizedUrl);
      res.json(page);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch guide page.';
      res.status(502).json({ error: message });
    }
  });

  // Main Helpdesk AI Assist & `/add-note` endpoint
  app.post('/api/assist', async (req, res) => {
    try {
      const body = req.body as {
        message?: unknown;
        history?: unknown;
        activeNotes?: unknown;
        quickReplies?: unknown;
        ticketContext?: unknown;
      };

      const rawTicket =
        body.ticketContext && typeof body.ticketContext === 'object'
          ? (body.ticketContext as Record<string, unknown>)
          : null;

      const sanitizeField = (val: unknown, maxLen: number): string | undefined => {
        if (typeof val !== 'string') return undefined;
        const trimmed = val.trim();
        return trimmed ? trimmed.slice(0, maxLen) : undefined;
      };

      const ticketContext: TicketContext | undefined = rawTicket
        ? {
            ticketId: sanitizeField(rawTicket.ticketId, 32),
            department: sanitizeField(rawTicket.department, 80),
            product: sanitizeField(rawTicket.product, 120),
            topic: sanitizeField(rawTicket.topic, 180),
            status: sanitizeField(rawTicket.status, 40),
            problemType: sanitizeField(rawTicket.problemType, 80),
            recentMessages: Array.isArray(rawTicket.recentMessages)
              ? rawTicket.recentMessages
                  .filter(
                    (m): m is TicketContextMessage =>
                      Boolean(
                        m &&
                          typeof m === 'object' &&
                          ((m as { role?: unknown }).role === 'customer' ||
                            (m as { role?: unknown }).role === 'agent') &&
                          typeof (m as { text?: unknown }).text === 'string' &&
                          (m as { text: string }).text.trim().length > 0
                      )
                  )
                  .slice(-16)
                  .map((m) => ({
                    role: m.role,
                    text: m.text.trim().slice(0, 700),
                  }))
              : [],
          }
        : undefined;

      const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
      const message =
        rawMessage ||
        (ticketContext && (ticketContext.recentMessages?.length || ticketContext.topic)
          ? 'Review this live support ticket and advise the best next response and internal steps for the agent.'
          : '');

      if (!message) {
        res.status(400).json({ error: 'Message or active ticket context is required.' });
        return;
      }
      if (message.length > 4000) {
        res.status(400).json({ error: 'Message exceeds 4,000 character limit.' });
        return;
      }

      const todayIso = getTodayIsoDate();
      const noteCheck = detectAddNoteCommand(message);

      // Workflow 2: `/add-note` or `Add note:`
      if (noteCheck.isAddNote) {
        if (!noteCheck.body || noteCheck.body.length < 4) {
          res.status(400).json({
            error: 'Please include the topic, issue, and fix after /add-note (for example: /add-note: TitanX — launcher fails on Win 11 Home — upgrade to Win 11 Pro).',
          });
          return;
        }

        let extracted = parseNoteFallback(noteCheck.body, todayIso);
        try {
          const ai = getGeminiClient();
          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: `Extract structured shift note fields from this helpdesk agent entry. Today's date is ${todayIso}. Do not invent steps not present in the input.\n\nAgent input:\n${noteCheck.body}`,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: NOTE_EXTRACTION_SCHEMA,
            },
          });
          const rawJson = (response.text ?? '').trim();
          if (rawJson) {
            const parsed = JSON.parse(rawJson) as {
              date?: string;
              topic?: string;
              issue?: string;
              fix?: string;
            };
            const validDate =
              parsed.date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : todayIso;
            extracted = {
              date: validDate,
              topic: (parsed.topic || extracted.topic).trim().slice(0, 120),
              issue: (parsed.issue || extracted.issue).trim().slice(0, 600),
              fix: (parsed.fix || extracted.fix).trim().slice(0, 1500),
              status: 'Active',
            };
          }
        } catch (aiErr) {
          console.warn('Note extraction AI fallback used:', aiErr instanceof Error ? aiErr.message : aiErr);
        }

        const result: StructuredAssistResponse = {
          mode: 'add_note',
          quickReplyMatch: { matched: false },
          suggestedChatReply: '',
          internalContext: [
            {
              point: `Standardized shift note captured under "${extracted.topic}" and applied immediately as Priority 1 for all upcoming queries.`,
              source: `Live Note (${extracted.date})`,
            },
          ],
          conflictFlag: { hasConflict: false },
          extractedNote: extracted,
        };
        res.json(result);
        return;
      }

      // Workflow 1: Live Chat Assistance
      const incomingNotes = (Array.isArray(body.activeNotes) ? body.activeNotes : [])
        .filter((n): n is LiveNote => Boolean(n && typeof n === 'object' && n.status === 'Active'))
        .slice(0, 50);

      // When called from Chrome Extension without explicit notes/replies, keep baseline shift seeds & built-in macros active
      const activeNotes =
        body.activeNotes === undefined
          ? INITIAL_LOCAL_SHIFT_NOTES
          : incomingNotes.length > 0
            ? incomingNotes
            : [];

      const incomingReplies = (Array.isArray(body.quickReplies) ? body.quickReplies : [])
        .filter((q): q is QuickReply => Boolean(q && typeof q === 'object' && typeof q.reply === 'string'))
        .slice(0, 80);
      const quickReplies = incomingReplies.length > 0 ? incomingReplies : BUILT_IN_QUICK_REPLIES;

      const history = (Array.isArray(body.history) ? body.history : [])
        .filter(
          (h): h is { role: 'agent' | 'assistant'; text: string } =>
            Boolean(h && (h.role === 'agent' || h.role === 'assistant') && typeof h.text === 'string')
        )
        .slice(-8);

      // Step 1: Match & live-crawl relevant public guide pages from https://guide.cheatvault.net/
      let crawledPages: CrawledGuidePage[] = [];
      try {
        const sitemap = await getSitemapEntries(false);
        const ticketSearchBits = ticketContext
          ? [
              ticketContext.product || '',
              ticketContext.topic || '',
              ...(ticketContext.recentMessages || []).slice(-3).map((m) => m.text),
            ]
          : [];
        const searchContext = [
          ...history.slice(-2).map((h) => h.text),
          ...ticketSearchBits,
          message,
        ].join(' ');
        const matchedEntries = scoreGuideUrls(searchContext, sitemap.entries, 2);
        if (matchedEntries.length > 0) {
          const settled = await Promise.allSettled(
            matchedEntries.map((entry) => getCrawledGuidePage(entry.url))
          );
          crawledPages = settled
            .filter((r): r is PromiseFulfilledResult<CrawledGuidePage> => r.status === 'fulfilled')
            .map((r) => r.value);
        }
      } catch (crawlErr) {
        console.warn('Sitemap/page crawl skipped:', crawlErr instanceof Error ? crawlErr.message : crawlErr);
      }

      // Step 2: Build strict priority-ordered system instruction
      const systemInstruction = buildHelpdeskSystemInstruction({
        activeNotes,
        quickReplies,
        crawledPages,
        todayIso,
      });

      const ticketContextBlock = formatTicketContextForPrompt(ticketContext);
      const userPromptText = ticketContextBlock
        ? `${ticketContextBlock}\n\nAgent Request:\n${message}`
        : message;

      // Step 3: Call Gemini server-side with exponential backoff and transient 503 model fallback
      const ai = getGeminiClient();
      const contents = [
        ...history.map((h) => ({
          role: h.role === 'agent' ? 'user' : 'model',
          parts: [{ text: h.text.slice(0, 2000) }],
        })),
        {
          role: 'user',
          parts: [{ text: userPromptText }],
        },
      ];

      const attempts: { model: string; useThinking: boolean; delayMs: number }[] = [
        { model: 'gemini-4-hydrogen', useThinking: true, delayMs: 0 },
        { model: 'gemini-4-hydrogen', useThinking: true, delayMs: 900 },
        { model: 'gemini-3.5-flash-lite', useThinking: false, delayMs: 400 },
      ];

      let responseText = '';
      let lastError: unknown = null;

      for (const attempt of attempts) {
        if (attempt.delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
        }
        try {
          const response = await ai.models.generateContent({
            model: attempt.model,
            contents,
            config: {
              systemInstruction,
              ...(attempt.useThinking
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
              responseMimeType: 'application/json',
              responseSchema: ASSIST_RESPONSE_SCHEMA,
            },
          });
          responseText = (response.text ?? '').trim();
          if (responseText) {
            lastError = null;
            break;
          }
        } catch (err) {
          lastError = err;
          const errStr = err instanceof Error ? err.message : String(err);
          const isTransient =
            errStr.includes('503') ||
            errStr.includes('UNAVAILABLE') ||
            errStr.includes('high demand') ||
            errStr.includes('429');
          if (!isTransient) {
            throw err;
          }
        }
      }

      if (lastError || !responseText) {
        throw lastError ?? new Error('Empty response received from Gemini.');
      }

      const parsed = JSON.parse(responseText) as Omit<StructuredAssistResponse, 'mode' | 'crawledSourcesUsed'>;

      const structured: StructuredAssistResponse = {
        mode: 'live_assist',
        quickReplyMatch: parsed.quickReplyMatch ?? { matched: false },
        suggestedChatReply: parsed.suggestedChatReply ?? '',
        internalContext: Array.isArray(parsed.internalContext) ? parsed.internalContext : [],
        conflictFlag: parsed.conflictFlag ?? { hasConflict: false },
        crawledSourcesUsed: crawledPages.map((p) => ({
          title: `${p.category} — ${p.title}`,
          url: p.url,
        })),
      };

      res.json(structured);
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : 'Unexpected server error while generating helpdesk assistance.';
      let friendlyMsg = rawMsg;
      try {
        const parsedErr = JSON.parse(rawMsg) as { error?: { message?: string } };
        if (parsedErr?.error?.message) {
          friendlyMsg = parsedErr.error.message;
        }
      } catch {
        // plain string message
      }
      const status =
        rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')
          ? 403
          : rawMsg.includes('RESOURCE_EXHAUSTED')
            ? 429
            : rawMsg.includes('503') || rawMsg.includes('UNAVAILABLE')
              ? 503
              : 500;
      res.status(status).json({ error: friendlyMsg });
    }
  });

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VaultDesk server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
