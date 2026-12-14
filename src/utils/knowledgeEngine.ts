import type {
  CrawledGuideEntry,
  CrawledGuidePage,
  LiveNote,
  QuickReply,
  TicketContext,
} from '../types/helpdesk';
import {
  INTERNAL_GUIDE_FILENAME,
  OFFICIAL_DOCS_BASE_URL,
  serializeInternalGuideForAI,
} from '../data/internalSupportGuide';
import { serializeShiftPlaybooksForAI } from '../data/shiftPlaybooks';

const ADD_NOTE_REGEX = /^(?:\/add-?note\b|add\s+note\s*:?)\s*/i;

export interface AddNoteDetection {
  isAddNote: boolean;
  body: string;
}

/**
 * Detects whether an agent message invokes the `/add-note` or `Add note:` workflow.
 */
export function detectAddNoteCommand(input: string): AddNoteDetection {
  const trimmed = input.trim();
  if (!ADD_NOTE_REGEX.test(trimmed)) {
    return { isAddNote: false, body: trimmed };
  }
  const body = trimmed.replace(ADD_NOTE_REGEX, '').replace(/^[:\-\s]+/, '').trim();
  return { isAddNote: true, body };
}

/**
 * Deterministic fallback parser for `/add-note` inputs when fields are separated by
 * `|`, `—`, `->`, `Issue:` / `Fix:`, or simple sentences.
 */
export function parseNoteFallback(
  rawBody: string,
  todayIso: string
): { date: string; topic: string; issue: string; fix: string; status: 'Active' } {
  const cleaned = rawBody.trim();
  const dateMatch = cleaned.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  const date = dateMatch ? dateMatch[1] : todayIso;

  // Check explicit structured labels
  const topicMatch = cleaned.match(/(?:topic|system|category)\s*:\s*([^|\n;]+)/i);
  const issueMatch = cleaned.match(/(?:issue|trigger|problem|bug)\s*:\s*([^|\n;]+)/i);
  const fixMatch = cleaned.match(/(?:fix|workaround|resolution|note|steps?)\s*:\s*([^\n]+)/i);

  if (topicMatch || issueMatch || fixMatch) {
    const topic = (topicMatch?.[1] || 'General Support').trim().slice(0, 120);
    const issue = (issueMatch?.[1] || cleaned).trim().slice(0, 600);
    const fix = (fixMatch?.[1] || cleaned).trim().slice(0, 1500);
    return {
      date,
      topic: topic.length >= 2 ? topic : 'General Support',
      issue: issue.length >= 3 ? issue : 'Reported during live shift.',
      fix: fix.length >= 3 ? fix : cleaned.slice(0, 1500),
      status: 'Active',
    };
  }

  // Split by pipe or em-dash or semicolon
  const segments = cleaned
    .split(/\s*(?:\||—|->|;)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length >= 3) {
    return {
      date,
      topic: segments[0].slice(0, 120),
      issue: segments[1].slice(0, 600),
      fix: segments.slice(2).join(' — ').slice(0, 1500),
      status: 'Active',
    };
  }

  if (segments.length === 2) {
    const firstColonIdx = segments[0].indexOf(':');
    if (firstColonIdx > 1 && firstColonIdx < 50) {
      return {
        date,
        topic: segments[0].slice(0, firstColonIdx).trim().slice(0, 120),
        issue: segments[0].slice(firstColonIdx + 1).trim().slice(0, 600),
        fix: segments[1].slice(0, 1500),
        status: 'Active',
      };
    }
    return {
      date,
      topic: segments[0].slice(0, 120),
      issue: segments[0].slice(0, 600),
      fix: segments[1].slice(0, 1500),
      status: 'Active',
    };
  }

  // Single free-form sentence
  const colonIdx = cleaned.indexOf(':');
  if (colonIdx > 1 && colonIdx < 45) {
    const topic = cleaned.slice(0, colonIdx).trim();
    const rest = cleaned.slice(colonIdx + 1).trim();
    return {
      date,
      topic: topic.slice(0, 120),
      issue: rest.slice(0, 600),
      fix: rest.slice(0, 1500),
      status: 'Active',
    };
  }

  return {
    date,
    topic: 'Shift Workaround',
    issue: cleaned.slice(0, 600) || 'Logged shift note',
    fix: cleaned.slice(0, 1500) || 'Logged shift note',
    status: 'Active',
  };
}

/**
 * Formats a LiveNote into the exact standardized Markdown block specified by the workflow.
 */
export function formatStandardizedNoteBlock(
  note: Pick<LiveNote, 'date' | 'topic' | 'issue' | 'fix' | 'status'>
): string {
  return [
    `> **${note.date} | ${note.topic}**`,
    `> - **Issue:** ${note.issue}`,
    `> - **Fix/Note:** ${note.fix}`,
    `> - **Status:** ${note.status}`,
  ].join('\n');
}

/**
 * Strict SSRF guard: only permits `https://guide.cheatvault.net/...` without credentials or custom ports.
 */
export function validateGuideUrl(rawUrl: string): { valid: boolean; normalizedUrl?: string; reason?: string } {
  const trimmed = rawUrl.trim();
  if (trimmed.includes('..') || /%2e%2e/i.test(trimmed)) {
    return { valid: false, reason: 'Path traversal segments are not permitted.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, reason: 'Only https:// URLs are permitted.' };
    }
    if (parsed.hostname.toLowerCase() !== 'guide.cheatvault.net') {
      return { valid: false, reason: 'Only guide.cheatvault.net URLs are permitted.' };
    }
    if (parsed.username || parsed.password) {
      return { valid: false, reason: 'URL credentials are not permitted.' };
    }
    if (parsed.port && parsed.port !== '443') {
      return { valid: false, reason: 'Non-standard ports are not permitted.' };
    }
    if (parsed.pathname.includes('..')) {
      return { valid: false, reason: 'Path traversal segments are not permitted.' };
    }
    return {
      valid: true,
      normalizedUrl: `https://guide.cheatvault.net${parsed.pathname}${parsed.search}`,
    };
  } catch {
    return { valid: false, reason: 'Invalid URL format.' };
  }
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'have', 'not', 'are', 'but',
  'was', 'can', 'you', 'your', 'user', 'customer', 'asks', 'asking', 'says', 'help',
  'issue', 'error', 'problem', 'when', 'how', 'why', 'what', 'does', 'into', 'after',
  'using', 'about', 'their', 'they', 'them', 'still', 'just', 'need', 'needs', 'will',
  'working', 'work', 'works', 'game', 'software', 'cheat', 'guide',
]);

export function tokenizeQuery(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s\-]/g, ' ')
    .split(/[\s\-]+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

/**
 * Scores `guide.cheatvault.net` sitemap entries against an agent query so the server
 * fetches the exact relevant public product/game guide pages automatically.
 */
export function scoreGuideUrls(
  query: string,
  entries: CrawledGuideEntry[],
  maxResults = 3
): CrawledGuideEntry[] {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0 || entries.length === 0) return [];

  const fullLower = query.toLowerCase();

  const scored = entries
    .map((entry) => {
      const slugLower = entry.slug.toLowerCase();
      const catLower = entry.category.toLowerCase();
      const titleLower = entry.title.toLowerCase();
      const combined = `${catLower} ${titleLower} ${slugLower}`;

      let score = 0;

      // Exact phrase boosts for game category or product title
      if (catLower.length >= 3 && fullLower.includes(catLower)) {
        score += 12;
      }
      if (titleLower.length >= 3 && fullLower.includes(titleLower)) {
        score += 14;
      }

      for (const token of tokens) {
        if (titleLower.split(/\s+/).includes(token)) {
          score += 7;
        } else if (catLower.split(/\s+/).includes(token)) {
          score += 6;
        } else if (combined.includes(token)) {
          score += 3;
        }
      }

      return { entry, score };
    })
    .filter((item) => item.score >= 6)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, maxResults).map((s) => s.entry);
}

/**
 * Deterministic keyword matcher for Quick Replies (Priority 3).
 */
export function matchQuickReplies(query: string, replies: QuickReply[]): QuickReply[] {
  const tokens = tokenizeQuery(query);
  const lower = query.toLowerCase();
  if (!lower.trim()) return [];

  const intentBoosts: { regex: RegExp; scenarioKeyword: string }[] = [
    { regex: /\b(eta|when.*update|update.*when|how long.*update|back online)\b/i, scenarioKeyword: 'software update eta' },
    { regex: /\b(top.?up|funds|deposit|balance.*not)\b/i, scenarioKeyword: 'top-up not received' },
    { regex: /\b(code\s*59|card.*declined|payment.*not.*processed|fraud.*block|bank.*refus)\b/i, scenarioKeyword: 'code 59' },
    { regex: /\b(zentropay|crypto.*expir|expired.*invoice|invalid\s*address|txid|paid.*crypto)\b/i, scenarioKeyword: 'zentropay' },
    { regex: /\b(discount|promo\s*code|coupon|cents\s*short|give.*balance)\b/i, scenarioKeyword: 'discount' },
    { regex: /\b(refund|swap.*key|wrong.*product|wrong.*game|bought.*mistake|exchange.*key)\b/i, scenarioKeyword: 'no refund' },
    { regex: /\b(pay.*direct|paypal.*me|send.*money.*to.*you|direct payment)\b/i, scenarioKeyword: 'direct payment request' },
    { regex: /\b(resell|reseller|bulk|wholesale|partner|sales)\b/i, scenarioKeyword: 'reseller' },
    { regex: /\b(trustpilot|leave.*review|feedback\s*link)\b/i, scenarioKeyword: 'trustpilot' },
    { regex: /\b(close.*ticket|inactive|no reply|still need)\b/i, scenarioKeyword: 'close' },
    { regex: /\b(escalat.*admin|admin.*check|internal error)\b/i, scenarioKeyword: 'admin' },
    { regex: /\b(dev.*fix|developer|known bug)\b/i, scenarioKeyword: 'developer' },
    { regex: /\b(testing\s*status|in\s*testing|updating\s*status|maintenance|stop\s*tweaking)\b/i, scenarioKeyword: 'testing / updating' },
    { regex: /\b(rustdesk|remote\s*support|connect.*pc|anydesk)\b/i, scenarioKeyword: 'rustdesk' },
    { regex: /\b(dcontrol|defender\s*control|sordum)\b/i, scenarioKeyword: 'dcontrol' },
    { regex: /\b(vt-?x|amd\s*svm|disable.?vbs|virtualization.*unavailable|vbs.*running)\b/i, scenarioKeyword: 'disable vbs' },
    { regex: /\b(no\s*menu|menu.*not.*open|menu.*not.*show|reshade|dxgi\.dll)\b/i, scenarioKeyword: 'no menu' },
    { regex: /\b(fluent.*bsod|fluent.*blue\s*screen|fluent.*crash|fluent.*spoofer)\b/i, scenarioKeyword: 'fluent' },
    { regex: /\b(verify.*hwid|check.*hwid|did.*spoofer.*work|spoofer.*changed|serial.*changed)\b/i, scenarioKeyword: 'verify hwid' },
    { regex: /\b(red\s*outline|virus\s*detected|cant\s*download\s*loader|download.*blocked|no\s*access\s*to\s*site)\b/i, scenarioKeyword: 'download blocked' },
    { regex: /\b(nfa|temporary\s*account|no\s*steam\s*login|steam\s*password)\b/i, scenarioKeyword: 'nfa' },
    { regex: /\b(ban\s*report|got\s*banned|banned.*report)\b/i, scenarioKeyword: 'ban report' },
    { regex: /\b(batch\s*1|security\s*screenshots|winver.*firewall)\b/i, scenarioKeyword: 'batch 1' },
    { regex: /\b(batch\s*2|core\s*isolation.*msinfo|appwiz)\b/i, scenarioKeyword: 'batch 2' },
    { regex: /\b(frost.*25h2|25h2.*frost)\b/i, scenarioKeyword: 'frost 25h2' },
    { regex: /\b(0x1412)\b/i, scenarioKeyword: '0x1412' },
    { regex: /\b(spectrum.*fixer|spectrum.*error)\b/i, scenarioKeyword: 'spectrum error fixer' },
    { regex: /\b(how\s*to\s*run\s*spectrum|spectrum.*setup|spectrum.*menu)\b/i, scenarioKeyword: 'how to run spectrum' },
    { regex: /\b(crimson.*menu|crimson.*not\s*showing)\b/i, scenarioKeyword: 'crimson menu' },
    { regex: /\b(required\s*resource\s*not\s*found)\b/i, scenarioKeyword: 'required resource not found' },
    { regex: /\b(dpc\s*watchdog|watchdog\s*violation)\b/i, scenarioKeyword: 'dpc watchdog' },
    { regex: /\b(spoofer\s*cache|reported.*cache|cache\s*error)\b/i, scenarioKeyword: 'spoofer cache' },
    { regex: /\b(val.*hvci|valorant.*hvci|hvci.*conflict|vanguard.*hvci)\b/i, scenarioKeyword: 'hvci flag' },
    { regex: /\b(hvix64|hvax64)\b/i, scenarioKeyword: 'hvax64' },
    { regex: /\b(osmount|osfmount|virtual\s*usb)\b/i, scenarioKeyword: 'osmount' },
    { regex: /\b(failed\s*to\s*map\s*memory|autoruns)\b/i, scenarioKeyword: 'failed to map memory' },
    { regex: /\b(rainbowsix\.exe|r6\s*file|upload.*r6)\b/i, scenarioKeyword: 'rainbowsix.exe' },
    { regex: /\b(paypal)\b/i, scenarioKeyword: 'paypal' },
    { regex: /\b(loader\s*ban|banned\s*in.*loader|blacklist)\b/i, scenarioKeyword: 'loader ban' },
    { regex: /\b(c\+\+|vc\s*redist|redistributable)\b/i, scenarioKeyword: 'visual c++' },
    { regex: /\b(dg\s*readiness|dgreadiness)\b/i, scenarioKeyword: 'dg readiness' },
    { regex: /\b(basic\s*pc\s*prep|pc\s*preparation\s*video|first\s*time.*prep)\b/i, scenarioKeyword: 'basic pc preparation' },
  ];

  const scored = replies
    .map((qr) => {
      const hay = `${qr.scenario} ${qr.subtitle} ${qr.category} ${qr.reply}`.toLowerCase();
      let score = 0;
      for (const boost of intentBoosts) {
        if (boost.regex.test(lower) && qr.scenario.toLowerCase().includes(boost.scenarioKeyword)) {
          score += 20;
        }
      }
      for (const token of tokens) {
        if (qr.scenario.toLowerCase().includes(token)) score += 6;
        else if (qr.subtitle.toLowerCase().includes(token)) score += 4;
        else if (hay.includes(token)) score += 2;
      }
      return { qr, score };
    })
    .filter((item) => item.score >= 6)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((s) => s.qr);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Parses JSON exported by the VaultDesk Chrome Extension (from the support panel's thunder-icon Quick Replies)
 * into clean, deduplicated QuickReply entries ready to save into VaultDesk.
 */
export function parsePanelQuickRepliesImport(rawJson: string): {
  ok: boolean;
  replies: { scenario: string; subtitle: string; reply: string; category: QuickReply['category'] }[];
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as unknown;
    const list: unknown[] = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { replies?: unknown[] }).replies)
        ? (parsed as { replies: unknown[] }).replies
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as { data?: unknown[] }).data)
          ? (parsed as { data: unknown[] }).data
          : [];

    if (list.length === 0) {
      return { ok: false, replies: [], error: 'No quick replies array found in this JSON file.' };
    }

    const cleanHtml = (val: string) =>
      val
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>\s*<p[^>]*>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&gt;/gi, '>')
        .replace(/&lt;/gi, '<')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/&nbsp;/gi, ' ')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

    const seen = new Set<string>();
    const results: { scenario: string; subtitle: string; reply: string; category: QuickReply['category'] }[] = [];

    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      const rawTitle = String(obj.scenario ?? obj.title ?? obj.name ?? obj.shortcut ?? '').trim();
      const rawBody = String(obj.reply ?? obj.content ?? obj.body ?? obj.message ?? obj.text ?? '').trim();
      const cleanedTitle = cleanHtml(rawTitle).slice(0, 120);
      const cleanedBody = cleanHtml(rawBody).slice(0, 1500);
      if (cleanedTitle.length < 2 || cleanedBody.length < 4) continue;

      const dedupKey = `${cleanedTitle.toLowerCase()}::${cleanedBody.slice(0, 80).toLowerCase()}`;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);

      const lower = `${cleanedTitle} ${cleanedBody}`.toLowerCase();
      let category: QuickReply['category'] = 'Custom Team Macro';
      if (/\b(close|closing|loop back|trustpilot|anything else)\b/.test(lower)) {
        category = 'Follow-ups & Ticket Closures';
      } else if (/\b(refund|swap|payment|invoice|crypto|code 59|reseller|discount)\b/.test(lower)) {
        category = 'Billing, Payments & Reseller Inquiries';
      } else if (/\b(escalat|admin|dev|update|testing|ban form|ban report)\b/.test(lower)) {
        category = 'Escalations & Software Updates';
      } else if (/\b(loader|spoofer|menu|error|0x|dcontrol|sordum|anydesk|rustdesk|vbs|fix|download|pc)\b/.test(lower)) {
        category = 'Troubleshooting & Intake';
      }

      results.push({
        scenario: cleanedTitle,
        subtitle: typeof obj.subtitle === 'string' && obj.subtitle.trim()
          ? obj.subtitle.trim().slice(0, 120)
          : 'Imported from Support Panel (⚡ Quick Replies)',
        reply: cleanedBody,
        category,
      });
    }

    if (results.length === 0) {
      return { ok: false, replies: [], error: 'No valid quick reply entries (title + message) found.' };
    }

    return { ok: true, replies: results.slice(0, 120) };
  } catch {
    return { ok: false, replies: [], error: 'Invalid JSON file. Export replies using the VaultDesk Chrome Extension first.' };
  }
}

/**
 * Formats a Docusaurus URL slug into clean Title Case Category and Title.
 */
export function parseGuideSlug(rawUrl: string): { slug: string; category: string; title: string } {
  try {
    const u = new URL(rawUrl);
    const cleanPath = u.pathname.replace(/^\/+|\/+$/g, '');
    if (!cleanPath) {
      return { slug: '', category: 'General', title: 'Welcome to CheatVault Guide' };
    }
    const parts = cleanPath.split('/');
    const toTitle = (s: string) =>
      s
        .split('-')
        .map((w) => {
          if (/^(ai|fps|r6|hwid|bios|vpn|pc|nfa|cod|bo6|mw3|cs2|gta|pubg|hvci|tpm|os)$/i.test(w)) {
            return w.toUpperCase();
          }
          if (w === 'hhck') return 'HHCK';
          return w.charAt(0).toUpperCase() + w.slice(1);
        })
        .join(' ');

    if (parts.length === 1) {
      return { slug: cleanPath, category: 'General', title: toTitle(parts[0]) };
    }
    return {
      slug: cleanPath,
      category: toTitle(parts[0]),
      title: parts.slice(1).map(toTitle).join(' / '),
    };
  } catch {
    return { slug: rawUrl, category: 'General', title: rawUrl };
  }
}

/**
 * Formats an anonymized live support ticket thread (from the VaultDesk Chrome Extension)
 * into a concise context block so the assistant advises the exact NEXT step without
 * repeating actions already tried in the conversation.
 */
export function formatTicketContextForPrompt(ticketContext?: TicketContext): string {
  if (!ticketContext) return '';
  const metaParts: string[] = [];
  if (ticketContext.ticketId) metaParts.push(`Ticket #${ticketContext.ticketId}`);
  if (ticketContext.department) metaParts.push(`Department: ${ticketContext.department}`);
  if (ticketContext.product) metaParts.push(`Product: ${ticketContext.product}`);
  if (ticketContext.topic) metaParts.push(`Topic: ${ticketContext.topic}`);
  if (ticketContext.problemType) metaParts.push(`Problem Type: ${ticketContext.problemType}`);
  if (ticketContext.status) metaParts.push(`Status: ${ticketContext.status}`);

  const messages = (ticketContext.recentMessages || [])
    .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
    .slice(-14);

  if (metaParts.length === 0 && messages.length === 0) return '';

  const lines: string[] = [
    '=== LIVE SUPPORT PANEL TICKET CONTEXT (REDACTED) ===',
    ...(metaParts.length > 0 ? [metaParts.join(' | ')] : []),
    ...(messages.length > 0
      ? [
          'Recent conversation transcript (oldest -> newest):',
          ...messages.map(
            (m) => `[${m.role === 'customer' ? 'CUSTOMER' : 'AGENT'}] ${m.text.trim().slice(0, 700)}`
          ),
        ]
      : []),
    'Instruction: Tailor your suggestedChatReply and internalContext to the LATEST customer message and DO NOT repeat steps the customer has already completed in this transcript.',
  ];

  return lines.join('\n');
}

/**
 * Builds the strict priority-ordered system instruction for Gemini.
 */
export function buildHelpdeskSystemInstruction(params: {
  activeNotes: LiveNote[];
  quickReplies: QuickReply[];
  crawledPages: CrawledGuidePage[];
  todayIso: string;
}): string {
  const { activeNotes, quickReplies, crawledPages, todayIso } = params;

  const notesBlock =
    activeNotes.length > 0
      ? activeNotes
          .map(
            (n) =>
              `- [${n.date} | ${n.topic}] Issue: ${n.issue} | Fix/Note: ${n.fix} | Status: ${n.status} (Author: ${n.authorName})`
          )
          .join('\n')
      : 'None logged yet.';

  const quickRepliesBlock = quickReplies
    .map(
      (q) =>
        `- Scenario: "${q.scenario}" (${q.subtitle}) [Category: ${q.category}] (${q.source})\n  Verbatim Reply: "${q.reply}"`
    )
    .join('\n');

  const crawledBlock =
    crawledPages.length > 0
      ? crawledPages
          .map(
            (p) =>
              `[Page: ${p.category} — ${p.title} | URL: ${p.url}]\n${p.plainText.slice(0, 3500)}`
          )
          .join('\n\n')
      : 'No matching public guide pages were retrieved for this specific query.';

  return [
    'You are an internal AI Assistant built exclusively for CheatVault Chat Support IT Helpdesk personnel.',
    `Today's date is ${todayIso}.`,
    'Your job is to help agents resolve live customer chats faster by pulling accurate answers strictly from the provided knowledge sources in exact priority order, matching Quick Replies, and flagging missing details.',
    '',
    '=== KNOWLEDGE PRIORITY ORDER (STRICT) ===',
    '1. Live Added Notes (HIGHEST PRIORITY): Recent shift workarounds, known bugs, and edge cases.',
    `2. Internal Support Guide (${INTERNAL_GUIDE_FILENAME}) & Verified Shift Playbooks (295 Real Tickets): Written internal procedures, diagnostic tools, error-code playbooks, product launch-order quirks, HWID verification commands, and vendor escalation rules.`,
    '3. Quick Replies Library: Approved canned responses and macros.',
    `4. Official Website Support Guide (${OFFICIAL_DOCS_BASE_URL}): Public-facing documentation crawled live.`,
    '',
    '=== CONFLICT RULE ===',
    'If Live Added Notes (Priority 1) or Internal Support Guide / Shift Playbooks (Priority 2) contradict the public Website Support Guide (Priority 4), ALWAYS follow the internal source, set conflictFlag.hasConflict = true, and clearly explain the discrepancy to the agent.',
    '',
    '=== STRICT OPERATIONAL RULES ===',
    '- ZERO HALLUCINATION: Only state technical steps, links, keys, policies, or ETAs explicitly present in the 4 sources below. If something is NOT covered, prefix the missing detail with [VERIFY] and set needsVerify = true on that internalContext item.',
    '- CHAT-FIRST TONE: Keep suggestedChatReply clear, friendly, jargon-free, and direct—NO robotic filler or "we apologize for the inconvenience" clichés (EXCEPT when reproducing a verbatim approved Quick Reply that already contains it).',
    '- CONCISE LENGTH: Keep suggestedChatReply under 80 words unless step-by-step instructions are strictly required.',
    '- ASK ONE QUESTION AT A TIME: When drafting troubleshooting replies for customers, limit each suggestedChatReply to 1–2 simple actions so the customer is not overwhelmed in live chat.',
    '- FIRST-TIME BUYER SORDUM / DCONTROL CHECK: Most first-time buyers skip Defender Control (dControl). Whenever a customer has a setup issue, loader not opening, missing/deleted file, crash, or failed injection—and has NOT already confirmed dControl is RED in the chat—ALWAYS ask or verify whether they disabled Windows Defender using dControl (ZIP password: "sordum") and confirmed the button turned RED ("Defender is turned off").',
    '- TICKET CLOSURE CHECK (CORE TEAM KPI): Closing tickets promptly is ideal for our support team. On EVERY response, populate `closureCheck`: set `canAskToClose = true` whenever the customer\'s question is answered, the issue appears fixed, a clear policy/status settles the ticket (e.g., product in Testing/Updating, no refund/swap, general pre-sale question), or the customer said thanks/went inactive; provide an approved closure Quick Reply in `suggestedClosureReply` (such as "If you have no further questions, may I close your ticket?" or the Trustpilot closure reply when resolved). When `canAskToClose = false`, explain briefly what single confirmation is needed before asking to close, and still provide the ready-to-use closure Quick Reply.',
    '- INTERNAL CONFIDENTIALITY: Section 5 (Internal Vendor & Product Escalation Directory, p. 7) is INTERNAL ONLY. NEVER expose vendor Discord/Telegram channels, staff names (e.g., Patryk), or developer notes ("Short-tempered dev") inside suggestedChatReply — put escalation context strictly in internalContext!',
    '- SAFETY WARNINGS: (a) If Method B Step 3 (deleting hvix64.exe / hvax64.exe) is discussed, ALWAYS include the backup / System Restore Point warning from p. 6 and NEVER recommend it for Hyper-V-required products (Aventus, Lucent, Rob Run Private External). (b) For Sky Temp RAID/AHCI failures, NEVER advise flipping BIOS SATA from RAID to AHCI without warning it breaks Windows boot unless Windows is reinstalled. (c) Always warn customers to restart their PC before switching between two different cheats.',
    '- CITE EVERY SOURCE: Every item in internalContext must specify its exact source (e.g., "Live Note: TitanX / Windows Edition (2026-12-10)", "Internal Support Guide, Section 4.4, p. 5", "Shift Playbook (295-Ticket Corpus)", "Quick Replies, p. 2", or "guide.cheatvault.net/apex-legends/astralis-external").',
    '',
    '=== SOURCE 1: LIVE ADDED NOTES (HIGHEST PRIORITY) ===',
    notesBlock,
    '',
    '=== SOURCE 2: INTERNAL SUPPORT GUIDE & VERIFIED SHIFT PLAYBOOKS ===',
    serializeInternalGuideForAI(),
    '',
    serializeShiftPlaybooksForAI(),
    '',
    '=== SOURCE 3: QUICK REPLIES LIBRARY ===',
    quickRepliesBlock,
    '',
    '=== SOURCE 4: OFFICIAL WEBSITE SUPPORT GUIDE (LIVE CRAWLED FROM guide.cheatvault.net) ===',
    crawledBlock,
  ].join('\n');
}
