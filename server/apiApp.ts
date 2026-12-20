import express from 'express';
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
} from '../src/types/helpdesk.js';
import {
  BUILT_IN_QUICK_REPLIES,
  INITIAL_LOCAL_SHIFT_NOTES,
} from '../src/data/internalSupportGuide.js';
import {
  buildHelpdeskSystemInstruction,
  detectAddNoteCommand,
  formatTicketContextForPrompt,
  parseGuideSlug,
  parseNoteFallback,
  scoreGuideUrls,
  validateGuideUrl,
} from '../src/utils/knowledgeEngine.js';
import { getTodayIsoDate } from '../src/utils/validation.js';

dotenv.config();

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

async function safeFetchGuideResource(
  rawUrl: string,
  timeoutMs = 8000,
  externalSignal?: AbortSignal
): Promise<string> {
  const check = validateGuideUrl(rawUrl);
  if (!check.valid || !check.normalizedUrl) {
    throw new Error(check.reason || 'Blocked URL');
  }

  let currentUrl = check.normalizedUrl;
  for (let hop = 0; hop < 3; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timer);
        throw new Error('Guide fetch aborted');
      }
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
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
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  }
  throw new Error('Too many redirects while fetching guide page');
}

async function getSitemapEntries(
  forceRefresh = false,
  externalSignal?: AbortSignal
): Promise<{ entries: CrawledGuideEntry[]; fetchedAt: string }> {
  const now = Date.now();
  if (!forceRefresh && sitemapCache && now - sitemapCache.fetchedAt < CACHE_TTL_MS) {
    return {
      entries: sitemapCache.entries,
      fetchedAt: new Date(sitemapCache.fetchedAt).toISOString(),
    };
  }

  const xml = await safeFetchGuideResource(SITEMAP_URL, 10000, externalSignal);
  const $ = cheerio.load(xml, { xmlMode: true });
  const entries: CrawledGuideEntry[] = [];
  const seen = new Set<string>();

  $('url').each((_, el) => {
    const loc = $(el).find('loc').first().text().trim();
    const lastmod = $(el).find('lastmod').first().text().trim() || undefined;
    const valid = validateGuideUrl(loc);
    if (!valid.valid || !valid.normalizedUrl || seen.has(valid.normalizedUrl)) return;
    const { slug, category, title } = parseGuideSlug(valid.normalizedUrl);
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

function cleanGuideText(raw: string): string {
  return raw
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseDocusaurusHtml(url: string, html: string, lastmod?: string): CrawledGuidePage {
  const $ = cheerio.load(html);
  const { category, title: slugTitle } = parseGuideSlug(url);

  $(
    'script, style, noscript, nav, footer, .pagination-nav, .theme-doc-breadcrumbs, .theme-doc-toc-mobile, .theme-edit-this-page, button, .hash-link'
  ).remove();

  const article = $('article .markdown, article, main').first();
  const h1Text = cleanGuideText(article.find('h1').first().text());
  const docTitle =
    h1Text ||
    cleanGuideText($('title').first().text().replace(/\s*\|\s*CheatVault.*$/i, '')) ||
    slugTitle;

  type ParsedSection = CrawledGuidePage['sections'][number];
  const createSection = (heading: string): ParsedSection => ({
    heading,
    paragraphs: [],
    listItems: [],
    codeBlocks: [],
    blocks: [],
    links: [],
  });

  const sections: ParsedSection[] = [];
  let currentSection = createSection(docTitle);

  const hasContent = (sec: ParsedSection) =>
    sec.paragraphs.length > 0 ||
    sec.listItems.length > 0 ||
    sec.codeBlocks.length > 0 ||
    (sec.blocks?.length ?? 0) > 0;

  const extractLinksFrom = (
    node: cheerio.Cheerio<any>,
    target: NonNullable<ParsedSection['links']>
  ) => {
    node.find('a[href]').each((_, aEl) => {
      const rawHref = $(aEl).attr('href') || '';
      const label = cleanGuideText($(aEl).text());
      if (!rawHref || rawHref.startsWith('#') || !label) return;
      try {
        const resolved = new URL(rawHref, url).toString();
        if (!/^https?:\/\//i.test(resolved)) return;
        if (!target.some((l) => l.href === resolved)) {
          target.push({ label: label.slice(0, 90), href: resolved });
        }
      } catch {
        // ignore invalid href
      }
    });
  };

  article.find('h2, h3, h4, p, ol, ul, pre, .theme-admonition, .alert, blockquote').each((_, el) => {
    const $el = $(el);
    const tag = el.tagName.toLowerCase();

    if ($el.parents('ol, ul, pre, .theme-admonition, .alert, blockquote').length > 0) {
      return;
    }

    if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
      const heading = cleanGuideText($el.text()).replace(/^#+\s*/, '');
      if (!heading) return;
      if (hasContent(currentSection)) {
        sections.push(currentSection);
      }
      currentSection = createSection(heading);
      return;
    }

    if ($el.hasClass('theme-admonition') || $el.hasClass('alert') || tag === 'blockquote') {
      const headingEl = $el.find('[class*="admonitionHeading"]').first();
      const contentEl = $el.find('[class*="admonitionContent"]').first();
      let text = '';
      if (headingEl.length > 0 && contentEl.length > 0) {
        const head = cleanGuideText(headingEl.text()).replace(/^!+|!+$/g, '').trim();
        const body = cleanGuideText(contentEl.text());
        text = head && body ? `${head}: ${body}` : head || body;
      } else {
        text = cleanGuideText($el.text());
      }
      if (!text) return;
      const cls = ($el.attr('class') || '').toLowerCase();
      const tone: 'info' | 'warning' | 'danger' | 'tip' = cls.includes('danger')
        ? 'danger'
        : cls.includes('caution') || cls.includes('warning')
          ? 'warning'
          : cls.includes('tip') || cls.includes('success')
            ? 'tip'
            : 'info';
      currentSection.blocks!.push({ type: 'callout', text: text.slice(0, 900), tone });
      currentSection.paragraphs.push(text.slice(0, 800));
      extractLinksFrom($el, currentSection.links!);
      return;
    }

    if (tag === 'pre') {
      const codeText = $el.text().replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
      if (codeText && !currentSection.codeBlocks.includes(codeText)) {
        currentSection.codeBlocks.push(codeText.slice(0, 1200));
        currentSection.blocks!.push({ type: 'code', text: codeText.slice(0, 1200) });
      }
      return;
    }

    if (tag === 'ol' || tag === 'ul') {
      const items: string[] = [];
      $el.children('li').each((__, liEl) => {
        const liText = cleanGuideText($(liEl).text());
        if (liText && items.length < 40) {
          items.push(liText.slice(0, 600));
          if (currentSection.listItems.length < 40) {
            currentSection.listItems.push(liText.slice(0, 600));
          }
        }
      });
      if (items.length > 0) {
        currentSection.blocks!.push({
          type: tag === 'ol' ? 'ordered_list' : 'unordered_list',
          items,
        });
        extractLinksFrom($el, currentSection.links!);
      }
      return;
    }

    if (tag === 'p') {
      const text = cleanGuideText($el.text());
      if (!text) return;
      if (currentSection.paragraphs.length < 30) {
        currentSection.paragraphs.push(text.slice(0, 800));
      }
      currentSection.blocks!.push({ type: 'paragraph', text: text.slice(0, 800) });
      extractLinksFrom($el, currentSection.links!);
    }
  });

  if (hasContent(currentSection)) {
    sections.push(currentSection);
  }

  const plainParts: string[] = [];
  for (const sec of sections) {
    plainParts.push(`## ${sec.heading}`);
    for (const blk of sec.blocks || []) {
      if (blk.type === 'paragraph' && blk.text) plainParts.push(blk.text);
      else if (blk.type === 'callout' && blk.text) plainParts.push(`[NOTE] ${blk.text}`);
      else if (blk.type === 'ordered_list' && blk.items) {
        blk.items.forEach((it, idx) => plainParts.push(`${idx + 1}. ${it}`));
      } else if (blk.type === 'unordered_list' && blk.items) {
        blk.items.forEach((it) => plainParts.push(`- ${it}`));
      } else if (blk.type === 'code' && blk.text) {
        plainParts.push(`\`\`\`\n${blk.text}\n\`\`\``);
      }
    }
  }
  const plainText =
    plainParts.join('\n').trim() || cleanGuideText(article.text()).slice(0, 5000);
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

async function getCrawledGuidePage(
  rawUrl: string,
  externalSignal?: AbortSignal
): Promise<CrawledGuidePage> {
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

  const html = await safeFetchGuideResource(url, 8000, externalSignal);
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
          description:
            'True ONLY if an approved Quick Reply from Source 3 directly solves the customer current issue. Never force-match unrelated generic macros.',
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
        'Concise, friendly, copy-pasteable reply tailored to the LATEST unresolved customer message. Never repeat advice the agent already gave in the transcript.',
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
            description: 'Exact source citation.',
          },
          needsVerify: {
            type: Type.BOOLEAN,
            description: 'True if this item contains a [VERIFY] gap not covered by any source.',
          },
        },
        required: ['point', 'source'],
      },
    },
    closureCheck: {
      type: Type.OBJECT,
      description:
        'Always evaluate whether this ticket is ready to ask the customer to close using an approved closure Quick Reply.',
      properties: {
        canAskToClose: {
          type: Type.BOOLEAN,
          description:
            'True if the question is answered, issue appears resolved, policy settles the ticket, or the customer said thanks / went quiet.',
        },
        reason: {
          type: Type.STRING,
          description:
            'Short 1-sentence reason explaining why to ask to close now or what single check remains.',
        },
        suggestedClosureReply: {
          type: Type.STRING,
          description: 'Ready-to-send closure Quick Reply.',
        },
      },
      required: ['canAskToClose', 'reason', 'suggestedClosureReply'],
    },
    conflictFlag: {
      type: Type.OBJECT,
      properties: {
        hasConflict: {
          type: Type.BOOLEAN,
          description:
            'True ONLY if Priority 1 Live Notes or Priority 2 Internal Support Guide contradict Priority 4 public Website Support Guide.',
        },
        summary: {
          type: Type.STRING,
          description: 'Brief explanation of the discrepancy.',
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
  required: ['quickReplyMatch', 'suggestedChatReply', 'internalContext', 'closureCheck', 'conflictFlag'],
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

export function createApiApp(): express.Express {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  // Scoped CORS for VaultDesk Chrome Extension (strictly allowlisted extension IDs & localhost)
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (
      typeof origin === 'string' &&
      (/^chrome-extension:\/\/[a-z]{32}$/.test(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
    ) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');
      res.setHeader('Access-Control-Max-Age', '600');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Allow Chrome Extension Side Panel iframe to embed VaultDesk Live Panel only
  app.use((req, res, next) => {
    if (req.path === '/extension-panel' || req.query.mode === 'extension-panel') {
      res.setHeader('Content-Security-Policy', "frame-ancestors 'self' chrome-extension://*");
    }
    next();
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'VaultDesk' });
  });

  // Extension live metadata & auto-update manifest check
  app.get('/api/extension/meta', (_req, res) => {
    res.json({
      shellVersion: '2.0.1',
      minShellVersion: '2.0.1',
      liveUiVersion: '2026.12.19-live-9',
      supportedPanels: ['cheatvault.net', 'skynox.pro'],
      cannedEndpoints: [
        '/api/tickets/canned',
        '/api/quick-replies',
        '/api/canned-responses',
        '/api/support/quick-replies',
        '/api/replies',
        '/api/macros',
        '/api/tickets/quick-replies',
      ],
    });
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
      const message =
        err instanceof Error ? err.message : 'Unable to crawl guide.cheatvault.net sitemap.';
      res.status(502).json({ error: message });
    }
  });

  // Live parsed page from https://guide.cheatvault.net/ (allowlisted)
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
            error:
              'Please include the topic, issue, and fix after /add-note (for example: /add-note: TitanX — launcher fails on Win 11 Home — upgrade to Win 11 Pro).',
          });
          return;
        }

        let extracted = parseNoteFallback(noteCheck.body, todayIso);
        try {
          const ai = getGeminiClient();
          const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: `Extract structured shift note fields from this helpdesk agent entry. Today's date is ${todayIso}. Do not invent steps not present in the input.\n\nAgent input:\n${noteCheck.body}`,
            config: {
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
          console.warn(
            'Note extraction AI fallback used:',
            aiErr instanceof Error ? aiErr.message : aiErr
          );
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

      const activeNotes =
        body.activeNotes === undefined || (Boolean(ticketContext) && incomingNotes.length === 0)
          ? INITIAL_LOCAL_SHIFT_NOTES
          : incomingNotes.length > 0
            ? incomingNotes
            : [];

      const incomingReplies: QuickReply[] = (Array.isArray(body.quickReplies) ? body.quickReplies : [])
        .filter((q): q is Partial<QuickReply> & { reply: string } =>
          Boolean(q && typeof q === 'object' && typeof (q as { reply?: unknown }).reply === 'string')
        )
        .slice(0, 150)
        .map((q, idx) => ({
          id: typeof q.id === 'string' && q.id ? q.id : `incoming-qr-${idx}`,
          category: (typeof q.category === 'string' && q.category
            ? q.category
            : 'Custom Team Macro') as QuickReply['category'],
          scenario: typeof q.scenario === 'string' && q.scenario.trim() ? q.scenario.trim() : 'Saved Panel Macro',
          subtitle: typeof q.subtitle === 'string' ? q.subtitle : '',
          reply: q.reply,
          source: typeof q.source === 'string' && q.source ? q.source : 'Support Panel',
          isBuiltIn: Boolean(q.isBuiltIn),
        }));

      const mergedQuickReplies: QuickReply[] = [];
      const seenReplyKeys = new Set<string>();
      for (const qr of [...BUILT_IN_QUICK_REPLIES, ...incomingReplies]) {
        const key = `${(qr.scenario || '').toLowerCase().trim()}::${qr.reply.slice(0, 80).toLowerCase().trim()}`;
        if (!seenReplyKeys.has(key)) {
          seenReplyKeys.add(key);
          mergedQuickReplies.push(qr);
        }
      }
      const quickReplies = mergedQuickReplies.slice(0, 350);

      const history = (Array.isArray(body.history) ? body.history : [])
        .filter(
          (h): h is { role: 'agent' | 'assistant'; text: string } =>
            Boolean(h && (h.role === 'agent' || h.role === 'assistant') && typeof h.text === 'string')
        )
        .slice(-8);

      const isLiveTicket = Boolean(ticketContext);
      const ticketSearchBits = ticketContext
        ? [
            ticketContext.product || '',
            ticketContext.topic || '',
            ...(ticketContext.recentMessages || [])
              .slice(-4)
              .map((m) => m.text.slice(0, 350)),
          ]
        : [];
      const searchContext = [
        ...history.slice(-2).map((h) => h.text.slice(0, 300)),
        ...ticketSearchBits,
        rawMessage || message,
      ]
        .join(' ')
        .trim();

      // Step 1: Match & live-crawl top 1 public guide page with strict abortable latency budget
      // On live extension tickets, skip cold sitemap fetches so Vercel Serverless never burns time before Gemini starts
      let crawledPages: CrawledGuidePage[] = [];
      const hasWarmSitemap = Boolean(
        sitemapCache && Date.now() - sitemapCache.fetchedAt < CACHE_TTL_MS
      );
      if (!isLiveTicket || hasWarmSitemap) {
        const crawlController = new AbortController();
        const crawlBudgetMs = isLiveTicket ? 700 : 1200;
        const crawlTimer = setTimeout(() => crawlController.abort(), crawlBudgetMs);
        try {
          const sitemap = await getSitemapEntries(false, crawlController.signal);
          const matchedEntries = scoreGuideUrls(searchContext, sitemap.entries, 1);
          if (matchedEntries.length > 0 && !crawlController.signal.aborted) {
            const page = await getCrawledGuidePage(matchedEntries[0].url, crawlController.signal);
            crawledPages = [page];
          }
        } catch (crawlErr) {
          console.warn(
            'Sitemap/page crawl skipped:',
            crawlErr instanceof Error ? crawlErr.message : crawlErr
          );
        } finally {
          clearTimeout(crawlTimer);
        }
      }

      // Step 2: Build strict priority-ordered, query-pruned system instruction
      const systemInstruction = buildHelpdeskSystemInstruction({
        activeNotes,
        quickReplies,
        crawledPages,
        todayIso,
        queryContext: searchContext,
        compactForLiveTicket: isLiveTicket,
      });

      const ticketContextBlock = formatTicketContextForPrompt(ticketContext, {
        maxMessages: 10,
        maxCharsPerMessage: 450,
      });
      const userPromptText = ticketContextBlock
        ? `${ticketContextBlock}\n\nAgent Request:\n${message}`
        : message;

      // Step 3: Call Gemini server-side with strict per-attempt timeouts & fast fallback (no slow reasoning hang)
      const ai = getGeminiClient();
      const contents = [
        ...history.map((h) => ({
          role: h.role === 'agent' ? 'user' : 'model',
          parts: [{ text: h.text.slice(0, 1500) }],
        })),
        {
          role: 'user',
          parts: [{ text: userPromptText }],
        },
      ];

      const attempts: {
        model: string;
        thinkingLevel?: ThinkingLevel;
        timeoutMs: number;
      }[] = [
        { model: 'gemini-3.5-flash-lite', timeoutMs: 12000 },
        { model: 'gemini-helium', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 14000 },
      ];

      let responseText = '';
      let lastError: unknown = null;

      for (const attempt of attempts) {
        const attemptController = new AbortController();
        const attemptTimer = setTimeout(() => attemptController.abort(), attempt.timeoutMs);
        try {
          const response = await ai.models.generateContent({
            model: attempt.model,
            contents,
            config: {
              abortSignal: attemptController.signal,
              systemInstruction,
              ...(attempt.thinkingLevel
                ? { thinkingConfig: { thinkingLevel: attempt.thinkingLevel } }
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
          const isRetryable =
            attemptController.signal.aborted ||
            errStr.includes('AbortError') ||
            errStr.includes('aborted') ||
            errStr.includes('503') ||
            errStr.includes('UNAVAILABLE') ||
            errStr.includes('high demand') ||
            errStr.includes('429');
          if (!isRetryable) {
            throw err;
          }
        } finally {
          clearTimeout(attemptTimer);
        }
      }

      if (lastError || !responseText) {
        const errMsg = lastError instanceof Error ? lastError.message : '';
        if (errMsg.includes('abort') || errMsg.includes('Abort')) {
          res.status(504).json({
            error:
              'Gemini took too long to respond for this ticket. Click Advise Me again — the server is now warm and should reply in ~2 seconds.',
          });
          return;
        }
        throw lastError ?? new Error('Empty response received from Gemini.');
      }

      const parsed = JSON.parse(responseText) as Omit<
        StructuredAssistResponse,
        'mode' | 'crawledSourcesUsed'
      >;

      const structured: StructuredAssistResponse = {
        mode: 'live_assist',
        quickReplyMatch: parsed.quickReplyMatch ?? { matched: false },
        suggestedChatReply: parsed.suggestedChatReply ?? '',
        internalContext: Array.isArray(parsed.internalContext) ? parsed.internalContext : [],
        closureCheck: parsed.closureCheck ?? {
          canAskToClose: false,
          reason: 'Wait for customer confirmation before closing the ticket.',
          suggestedClosureReply: 'If you have no further questions, may I close your ticket?',
        },
        conflictFlag: parsed.conflictFlag ?? { hasConflict: false },
        crawledSourcesUsed: crawledPages.map((p) => ({
          title: `${p.category} — ${p.title}`,
          url: p.url,
        })),
      };

      res.json(structured);
    } catch (err) {
      const rawMsg =
        err instanceof Error
          ? err.message
          : 'Unexpected server error while generating helpdesk assistance.';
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

  return app;
}
