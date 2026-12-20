import type {
  CrawledGuideEntry,
  CrawledGuidePage,
  LiveNote,
  QuickReply,
  TicketContext,
} from '../types/helpdesk.js';
import {
  INTERNAL_GUIDE_FILENAME,
  OFFICIAL_DOCS_BASE_URL,
  serializeInternalGuideForAI,
} from '../data/internalSupportGuide.js';
import {
  SHIFT_PLAYBOOK_CORPUS_COUNT,
  SHIFT_PLAYBOOKS,
  serializeShiftPlaybooksForAI,
} from '../data/shiftPlaybooks.js';
import type { ShiftPlaybookEntry } from '../types/helpdesk.js';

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
export function matchQuickReplies(
  query: string,
  replies: QuickReply[],
  maxResults = 3
): QuickReply[] {
  const tokens = tokenizeQuery(query);
  const lower = query.toLowerCase();
  if (!lower.trim()) return [];

  const intentBoosts: { regex: RegExp; scenarioKeyword: string }[] = [
    { regex: /\b(hwid\s*miss?\s*match|hwid\s*reset|reset\s*hwid|mismatch.*hwid|spoofer.*hwid.*match)\b/i, scenarioKeyword: 'hwid mismatch' },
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
    { regex: /\b(cln[- ]?0?1|clean\s*system\s*trace|cleaner\s*could\s*not\s*finish|stuck\s*on\s*cleaner|cleaner.*not\s*work)\b/i, scenarioKeyword: 'cln-01' },
    { regex: /^(?!.*\bac-?faceit\b).*\b(faceit\s*ac|faceit\s*anti\s*cheat|faceit.*running)\b/i, scenarioKeyword: 'faceit ac' },
    { regex: /\b(os\s*error\s*5|localappdata.*steam|failed\s*to\s*remove\s*localappdata)\b/i, scenarioKeyword: 'os error 5' },
    { regex: /\b(review.*\$?1|\$?1.*review|trustpilot.*\$?1|free\s*\$?2|giveaway.*balance|review\s*reward)\b/i, scenarioKeyword: 'review reward' },
    { regex: /\b(turn\s*on.*defender|re-?enable.*defender|enable.*windows\s*defender)\b/i, scenarioKeyword: 'turn windows defender back on' },
    { regex: /\b(26h2|26300|rollback.*25h2|downgrade.*25h2)\b/i, scenarioKeyword: '26h2' },
    { regex: /\b(arkancore|arkan\s*cheat|arkan\s*internal|discord\.gg\/arkancore)\b/i, scenarioKeyword: 'arkancore product support' },
    { regex: /\b(join.*discord|discord.*server|try\s*again\s*later|couldn'?t\s*add\s*you|\$5\s*top.?up)\b/i, scenarioKeyword: 'cannot join discord' },
    { regex: /\b(hourly\s*balance|free\s*balance|40\s*servers|private\s*profile|do\s*not\s*disturb)\b/i, scenarioKeyword: 'hourly balance' },
    { regex: /\b(interception|driver\s*not\s*allowed.*interception)\b/i, scenarioKeyword: 'interception' },
    { regex: /\b(cobra.*(sata|nvme|raid|spoofer)|sata.*disk|raid\s*disk\s*is\s*present)\b/i, scenarioKeyword: 'cobra spoofer' },
    { regex: /\b(aptitude|aptitude\.pub)\b/i, scenarioKeyword: 'aptitude' },
    { regex: /\b(hipay|google\s*pay|apple\s*pay|venmo|ideal|klarna|euros?|payment\s*method|usd\s*only)\b/i, scenarioKeyword: 'payment methods' },
    { regex: /\b(raven.*(training|aimbot)|training\s*mode.*aimbot)\b/i, scenarioKeyword: 'raven external' },
    { regex: /\b(vendex|12175|tls.*12175|network\s*request\s*failed\s*during\s*send)\b/i, scenarioKeyword: 'vendex' },
    { regex: /\b(minidump|memory\.dmp|crash\s*dump|whea_uncorrectable|0x124|0x7e)\b/i, scenarioKeyword: 'collect bsod crash dumps' },
    { regex: /\b(disable-vbs\.zip|remove.*pin.*vbs|pin.*before.*tpm|pin.*lockout)\b/i, scenarioKeyword: 'disable-vbs.zip' },
    { regex: /\b(intel\s*rst|intel\s*vmd|vmd\s*controller|safe\s*boot.*ahci|switch.*raid.*ahci|raid.*to\s*ahci|ahci.*boot)\b/i, scenarioKeyword: 'raid to ahci' },
    { regex: /\b(bitlocker|manage-bde|disable-bitlocker|drive.*encrypted|secondary\s*drive.*lock)\b/i, scenarioKeyword: 'bitlocker' },
    { regex: /\b(reshade|underground\s*esp|esp.*underground|players\s*underground|100%\s*scaling|scaling.*esp)\b/i, scenarioKeyword: 'reshade' },
    { regex: /\b(mefojk|cheezit\.life|0x1\s*:\s*0x4|disconnect.*domain|disconnect.*site)\b/i, scenarioKeyword: 'mefojk.com' },
    { regex: /\b(utc\+?1|rome\s*time|certpin|kenzo.*dependenc|kenzo.*timezone)\b/i, scenarioKeyword: 'utc+1 rome' },
    { regex: /\b(loading\s*secure\s*card\s*form|hipay.*(down|stuck|502|not\s*working|fail|error)|bridgemont)\b/i, scenarioKeyword: 'loading secure card form' },
    { regex: /\b(trojan.*refund|virus.*refund|false\s*positive.*refund|chargeback|dispute.*bank|tos\s*s10|tos\s*s12)\b/i, scenarioKeyword: 'trojan' },
    { regex: /\b(clean\s*uninstall|uninstall\s*cheat|restore\s*pc\s*security|set-processmitigation|back\s*to\s*normal)\b/i, scenarioKeyword: 'clean uninstall' },
    { regex: /\b(rob\s*run.*(hwid|spoofer)|robrun.*(hwid|spoofer)|serenity.*built.?in\s*spoofer|titanx.*rob\s*run|e-0408)\b/i, scenarioKeyword: 'rob run hwid ban' },
    { regex: /\b(minidump.*empty|empty.*minidump|no\s*minidump|enable.*minidump|sysdm\.cpl)\b/i, scenarioKeyword: 'sysdm.cpl' },
    { regex: /\b(error\s*52|aventus.*52|van\s*216|valorant.*216)\b/i, scenarioKeyword: 'aventus error 52' },
    { regex: /\b(e-?sp-?x-?1|failed\s*to\s*execute\s*payload\s*in\s*memory|titanx.*win\s*10\s*pro)\b/i, scenarioKeyword: 'titanx e-sp-x-1' },
    { regex: /\b(spoofer.*unban|unban.*(game\s*)?account|unban.*spoofer|banned\s*account.*spoofer|regenerate.*seed|new\s*seed.*every)\b/i, scenarioKeyword: 'spoofer does not unban' },
    { regex: /\b(bluescreenview|can'?t\s*upload.*\.?dmp|cannot\s*upload.*\.?dmp|upload.*\.dmp|chat.*dmp)\b/i, scenarioKeyword: 'bluescreenview' },
    { regex: /\b(currentversion\\run|run\s*registry\s*key|autoruns\s*path|exact.*autoruns)\b/i, scenarioKeyword: 'autoruns run registry key' },
    { regex: /\b(local\s*account|windows\s*logo\s*freeze|boot\s*loop.*pin|remove.*pin.*password|microsoft\s*account.*lockout)\b/i, scenarioKeyword: 'local account' },
    { regex: /(?:\b0x0\s*:\s*0x4\b|\berror\s*0x4\b|\bcode\s*0x4\b|\bhidden\s*items\b|\bloader\.log\s*(?:missing|hidden|not\s*visible))/i, scenarioKeyword: 'disconnect 0x4' },
    { regex: /\b(please\s*open\s*epic|fortnite\s*disconnect|test\s*release.*fortnite|standard\s*fortnite|lewislitt\.life)\b/i, scenarioKeyword: 'fortnite disconnect' },
    { regex: /\b(unity\s*6000|il2cpp|status_access_violation|nvidia\s*app.*dlss|paging\s*file)\b/i, scenarioKeyword: 'unity 6000' },
    { regex: /\b(sapphire.*(login|register|account|format|installer\s*not\s*available)|r6\s*sapphire)\b/i, scenarioKeyword: 'r6 sapphire' },
    { regex: /\b(analysis\s*attempt|debugger|x64dbg|ollydbg|windbg|ghidra|cheat\s*engine|wireshark|fiddler|repeat.*loader\s*ban)\b/i, scenarioKeyword: 'developer analysis ban' },
    { regex: /\b(withdraw.*(wallet|balance)|wallet.*withdraw|could\s*not\s*deliver\s*this\s*order|failed\s*delivery.*balance)\b/i, scenarioKeyword: 'wallet balance cannot be withdrawn' },
    { regex: /\b(compensation\s*timer|schedule.*compensation|pause.*compensation|retroactive.*exten|expired\s*key.*exten|free\s*comp.*key)\b/i, scenarioKeyword: 'compensation timer' },
    { regex: /\b(purchase\s*limit\s*reached|daily\s*purchase\s*limit|3.?4\s*items?\s*per\s*day|checkout\s*limit)\b/i, scenarioKeyword: 'purchase limit reached' },
    { regex: /\b(initial\s*response\s*:\s*0x3|loader\s*processor\s*failure.*0x3|disconnect.*0x3)\b/i, scenarioKeyword: 'initial response: 0x3' },
    { regex: /\b(initial\s*response\s*:\s*0x0|loader\s*processor\s*failure.*0x0|disconnect.*0x0\b(?!\s*:\s*0x4))\b/i, scenarioKeyword: 'initial response: 0x0' },
    { regex: /\b(application\s*failed\s*to\s*initialize|close\s*any\s*interfering\s*software|install_requirements\.bat|data\/logs\/log\.log)\b/i, scenarioKeyword: 'application failed to initialize' },
    { regex: /\b(how\s*to\s*unspoof|unspoof.*(sky|temp|back\s*to\s*original)|loader\s*renamed|random\s*filename.*sky|sky.*(uninstalled\s*itself|60\s*sec))\b/i, scenarioKeyword: 'how to unspoof' },
    { regex: /\b(error\s*#?97|titanx.*checker|titanx\.info\/api\/download\/checker|invalid\s*memory\s*access.*titanx|titanx.*vt-?d|titanx.*iommu|code\s*#?62|disk\s*serial\s*dkom)\b/i, scenarioKeyword: 'titanx error #97' },
    { regex: /\b(0xc00000ba|spf\.exe.*unable\s*to\s*start|\.net\s*9\.0.*titanx|titanx.*\.net\s*9)\b/i, scenarioKeyword: '0xc00000ba' },
    { regex: /\b(environment\s*info\s*\(?6\)?|fail\s*to\s*init\s*spoofer\s*\(?0x4\)?|disable\s*intel\s*rapid\s*storage\s*technology.*serenity)\b/i, scenarioKeyword: 'environment info(6)' },
    { regex: /\b(cfg\s*(still\s*active|loop|override)|control\s*flow\s*guard.*(still|override|program\s*settings)|program\s*settings.*loader_serenity)\b/i, scenarioKeyword: 'per-program exploit protection' },
    { regex: /\b(rob\s*run\s*private|private\s*external.*(auto\s*inject|spoofer|reboot|world\s*loot|boot\s*directory)|failed\s*to\s*get\s*boot\s*directory|are\s*you\s*already\s*spoofed|world\s*loot.*grey)\b/i, scenarioKeyword: 'rob run private external' },
    { regex: /\b(spectrum.*0\s*kb|0\s*kb.*(loader|spectrum)|this\s*app\s*can'?t\s*run\s*on\s*your\s*pc.*spectrum|spectrum.*hijacked)\b/i, scenarioKeyword: 'spectrum 0kb' },
    { regex: /\b(software\s*reseller|reseller.*300|300\s*\$?.*reseller|reseller\s*(deposit|discount|requirements|minimum\s*members))\b/i, scenarioKeyword: 'software reseller program' },
    { regex: /\b(spf-?0007|nvidia\s*graphics\s*driver\s*check|integrated\s*graphics.*spoofer)\b/i, scenarioKeyword: 'spf-0007' },
    { regex: /\b(spf-?fs|pc-?restart|start\s*>\s*restart.*shut\s*down|failed\s*to\s*fetch\s*required\s*system\s*symbols)\b/i, scenarioKeyword: 'spf-fs' },
    { regex: /\b(ac-?faceit|faceit.*service\s*killer|sc\s*stop\s*faceit|leftover\s*faceit\s*folder)\b/i, scenarioKeyword: 'ac-faceit' },
    { regex: /\b(cln-?0?1.*bitlocker|bitlocker.*cln-?0?1|encrypted\s*volume.*cleaner|cleaner.*stuck\s*at\s*0%|manual\s*revo\s*clean)\b/i, scenarioKeyword: 'cln-01 bitlocker' },
    { regex: /\b(sky\s*perm.*7\s*days?|7\s*days?.*sky\s*perm|double.?reboot.*hwid|restart\s*pc\s*2.?3\s*times.*hwid|save\s*reset\s*tokens)\b/i, scenarioKeyword: 'double-reboot trick' },
    { regex: /\b(\[?e113\]?|couldn'?t\s*free\s*enough\s*memory|hypervisorlaunchtype\s*auto.*vsmlaunchtype\s*off)\b/i, scenarioKeyword: '[e113]' },
    { regex: /\b(target\s*civilians|rob\s*run\s*private.*(menu\s*key|insert|config|roulette|noclip)|roulette\s*predictor.*future)\b/i, scenarioKeyword: 'target civilians' },
    { regex: /\b(exit\s*code\s*1.*(krush|kenzo|legacy)|legacy\s*loader.*exit\s*code\s*1|injection\s*failed\s*\(?\s*code:?\s*(12|8)\)?|internal\s*pro.*rebrand|press\s*r\s*to\s*redeem.*krush)\b/i, scenarioKeyword: 'exit code 1 legacy check' },
    { regex: /\b(memory_management|0x0*1a|pfn_list_corrupt|0x0*4e|hypervisor_error|0x0*20001)\b/i, scenarioKeyword: 'memory_management (0x1a)' },
    { regex: /\b(stage=seed|\[finder\]\s*fail|rob\s*run_data\s*folder\s*not\s*found)\b/i, scenarioKeyword: 'stage=seed' },
    { regex: /\b(another\s*checkout\s*is\s*already\s*in\s*progress|stuck\s*checkout|freeze\s*my\s*key|pause\s*my\s*key|paysafecard|skynox.*payment\s*methods?)\b/i, scenarioKeyword: 'skynox payment methods' },
    { regex: /\b(\[?m407\]?|0x220000c0|0x1003|\[?e101\]?|robrun-?fix\.bat|gofile.*rate.?limit|slow\s*down\s*a\s*moment)\b/i, scenarioKeyword: '[m407]' },
    { regex: /\b(looty\s*bay|esp.*lobby|instant\s*loot.*(removed|gone|work)|auto\s*search.*removed|radar.*removed|show\s*loot.*ban|after\s*the\s*ball\s*drops?)\b/i, scenarioKeyword: 'looty bay' },
    { regex: /\b(0x5a04|0xc0000603|load\s*failed\s*\[?0x13\]?|closing\s*in\s*10|60\s*seconds?.*matrix|matrix.*10\s*second)\b/i, scenarioKeyword: '0x5a04' },
    { regex: /\b(matrix.*aimbot|aimbot.*matrix|target\s*civil\b|hold.*aimbot\s*key|equip\s*a\s*weapon.*aimbot)\b/i, scenarioKeyword: 'matrix aimbot' },
    { regex: /\b(keep.*hyper-?v.*on|hyper-?v\s*on.*vbs\s*off|vbs\s*off.*hyper-?v\s*on|windows\s*sandbox.*vt-?x|plateforme\s*de\s*l'?hyperviseur)\b/i, scenarioKeyword: 'keeping hyper-v on' },
    { regex: /\b(disks?\s*step\s*fails?|custom\s*vendor\s*driver.*disk|standard\s*nvm\s*express|log1:|ncpa\.cpl.*wlan|krush.*sky\s*temp\s*conflict)\b/i, scenarioKeyword: 'disks step fails' },
    { regex: /\b(16\s*gb\s*usb|sky\s*perm.*(usb\s*size|wmi|older\s*bios|revert\s*hwid)|winre|shift.*restart.*system\s*restore|warp.*(wi-?fi|ethernet)|activate\s*windows.*spoof|veteran.*spoofer)\b/i, scenarioKeyword: '16gb usb' },
    { regex: /\b(too\s*many\s*accounts?\s*created|clean\s*traces\s*of\s*your\s*account|deleted\s*game\s*files.*krush|ai.*10.?reset\s*cap|10\/10.*reset|checking\s*your\s*session|unknown\s*app.*discord|guest_.*username)\b/i, scenarioKeyword: 'too many accounts created' },
    { regex: /\b(when.*key\s*timer\s*start|timer\s*start.*(activat|purchas|buy)|minimum\s*deposit.*\$?5|\$?5\s*minimum\s*deposit|invalid\s*qr\s*code|checkout\s*502|error\s*502.*pay|pay\s*menu.*won'?t\s*open)\b/i, scenarioKeyword: 'key timer starts' },
    { regex: /\b(third.?party\s*reseller|bought.*from.*(reseller|friend)|no\s*run\s*as\s*administrator|inside.*zip.*admin|tweaked\s*windows|de-?bloated\s*windows|stripped.*windows\s*security|landscape.*view\s*button|physically\s*damage\s*hardware)\b/i, scenarioKeyword: 'external sellers' },
  ];

  const matchInput =
    lower.length > 1800 ? `${lower.slice(0, 450)} ${lower.slice(-1350)}` : lower;

  // Evaluate intent regexes ONCE per query instead of once per Quick Reply (150x faster on long transcripts)
  const matchedKeywords: string[] = [];
  for (const boost of intentBoosts) {
    if (boost.regex.test(matchInput)) {
      matchedKeywords.push(boost.scenarioKeyword);
    }
  }

  const scored = replies
    .map((qr) => {
      const scenarioLower = (qr.scenario || '').toLowerCase();
      const subtitleLower = (qr.subtitle || '').toLowerCase();
      const categoryLower = (qr.category || '').toLowerCase();
      const replyLower = (qr.reply || '').toLowerCase();
      const hay = `${scenarioLower} ${subtitleLower} ${categoryLower} ${replyLower}`;
      let score = 0;
      for (const keyword of matchedKeywords) {
        if (scenarioLower.includes(keyword)) {
          score += 24;
        }
      }
      for (const token of tokens) {
        if (scenarioLower.includes(token)) score += 6;
        else if (subtitleLower.includes(token)) score += 4;
        else if (hay.includes(token)) score += 2;
      }
      return { qr, score };
    })
    .filter((item) => item.score >= 6)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, maxResults).map((s) => s.qr);
}

/**
 * Selects the top matching Shift Playbooks for a ticket/query so Gemini receives
 * laser-relevant internal context without burning latency on unrelated software playbooks.
 */
export function matchShiftPlaybooks(
  query: string,
  playbooks: ShiftPlaybookEntry[] = SHIFT_PLAYBOOKS,
  maxResults = 6
): ShiftPlaybookEntry[] {
  const rawLower = query.toLowerCase().trim();
  if (!rawLower) return playbooks;
  const lower =
    rawLower.length > 1800 ? `${rawLower.slice(0, 450)} ${rawLower.slice(-1350)}` : rawLower;
  const tokens = tokenizeQuery(lower);

  const scored = playbooks
    .map((pb) => {
      const titleLower = pb.title.toLowerCase();
      const prodLower = (pb.product || '').toLowerCase();
      const catLower = pb.category.toLowerCase();
      const bodyLower = `${pb.summary} ${pb.steps.join(' ')}`.toLowerCase();
      let score = 0;

      if (pb.id === 'pb-hwid-mismatch-reset' && /\b(hwid|miss?\s*match|reset\s*hwid|spoofer.*first|cheat.*first|purchase\s*history|bought.*here|krush)\b/i.test(lower)) {
        score += 35;
      }
      if (pb.id === 'pb-cleaner-cln01-star-sky' && /\b(cln[- ]?0?1|clean\s*system\s*trace|cleaner.*(fail|stuck|not\s*work)|star\s*temp|sky\s*temp|nvme|serial.*not\s*chang)\b/i.test(lower)) {
        score += 34;
      }
      if (pb.id === 'pb-skynox-loader-error-codes' && /\b(faceit|bypass\s*failure|0x0\s*:\s*0x9|0xbe|readonly_memory|error\s*to\s*map|0x199|0x998|loaderprocc?es+orfailure|e-?0503|connection\s*failed\s*e8|exit\s*code\s*1|date\s*folder\s*not\s*found|unsupported\s*firmware)\b/i.test(lower)) {
        score += 34;
      }
      if (pb.id === 'pb-nfa-troubleshooting-and-rules' && /\b(localappdata|os\s*error\s*5|nfa|temporary\s*account|someone\s*is\s*on\s*my\s*nfa|taken\s*back|steam\s*guard|account\s*invalid)\b/i.test(lower)) {
        score += 32;
      }
      if (pb.id === 'pb-rewards-payments-and-defender' && /\b(review.*\$?1|\$?1.*review|trustpilot|giveaway|free\s*\$?2|partial\s*crypto|underpaid|turn\s*on.*defender|re-?enable.*defender)\b/i.test(lower)) {
        score += 32;
      }
      if (pb.id === 'pb-win11-26h2-rollback' && /\b(26h2|26300|26200|rollback|downgrade\s*windows)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-product-arkancore-routing' && /\b(arkancore|arkan|stage\s*1|init\s*failed\s*\[?0x02\]?|0x12|0x21|0xa2|0xc0000034|compiling\s*40)\b/i.test(lower)) {
        score += 35;
      }
      if (pb.id === 'pb-product-raven' && /\b(raven|training\s*mode|dll-files|dxdiag)\b/i.test(lower)) {
        score += 34;
      }
      if (pb.id === 'pb-product-vendex' && /\b(vendex|12175|system_thread_exception|0x7e|page\s*file)\b/i.test(lower)) {
        score += 35;
      }
      if (pb.id === 'pb-product-cod-deathwing-divine' && /\b(deathwing|divine|bo7|bo6|mw2|mw3|warzone|dull|invalid\s*data\s*size|failed\s*to\s*clean\s*cache)\b/i.test(lower)) {
        score += 34;
      }
      if (pb.id === 'pb-product-r6-shark-vega-aptitude' && /\b(shark|vega|aptitude|interception|ntprotectvirtualmemory|whea_uncorrectable|0x124|soft\s*unlock|hard\s*unlock|sapphire|driver\s*cannot\s*load)\b/i.test(lower)) {
        score += 35;
      }
      if (pb.id === 'pb-cobra-spoofer-nvme-sata' && /\b(cobra.*(spoofer|sata|nvme|raid|cheat)|sata\s*disk|nvme|raid\s*disk\s*is\s*present|temp\s*vs\s*perm|no\s*available\s*servers)\b/i.test(lower)) {
        score += 35;
      }
      if (pb.id === 'pb-product-nixware-bytex-motion' && /\b(nixware|bytex|unturned|workshop\s*hash|battleye|2\s*minutes|unloads?\s*itself|minidump|memory\.dmp)\b/i.test(lower)) {
        score += 34;
      }
      if (pb.id === 'pb-discord-hourly-hipay-policies' && /\b(discord\s*server|try\s*again\s*later|hourly\s*balance|free\s*balance|40\s*servers|private\s*profile|do\s*not\s*disturb|hipay|google\s*pay|euros?|media\s*blacklist|delete.*account|1147405307)\b/i.test(lower)) {
        score += 35;
      }
      if (pb.id === 'pb-robrun-hwid-spoofer-matrix' && /\b(rob\s*run.*(hwid|spoofer|ban)|robrun.*(hwid|spoofer)|serenity.*built.?in\s*spoofer|e-0408|unidentified\s*network|titanx.*rob\s*run|reported.*rob\s*run|revo\s*uninstaller.*rob\s*run)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-robrun-product-fixes' && /\b(reshade|underground\s*esp|players\s*underground|score\s*distance|score\s*fov|rebuild\s*your\s*loader|max\s*auth\s*attempts|right.?click.*paste|pirate\s*token|cfg\s*exploit\s*protection|lite\s*version.*menu)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-disconnect-mefojk-kenzo-utc' && /\b(mefojk|cheezit\.life|0x1\s*:\s*0x4|utc\+?1|rome\s*time|certpin|d-2|kenzo.*ban|kenzo.*dependenc)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-serenity-autoruns-radar-bo7' && /\b(failed\s*to\s*map\s*memory\s*\(0\)|autoruns|failed\s*to\s*call\s*entrypoint|failed\s*to\s*launch\s*the\s*cheat|serenity\s*radar|sharex|hotkey\s*registration|bo7\s*loader|warzone.*serenity.*download)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-safe-raid-ahci-bitlocker' && /\b(intel\s*rst|intel\s*vmd|vmd\s*controller|safe\s*boot.*ahci|raid.*to\s*ahci|bitlocker|disable-bitlocker|manage-bde|pin.*before.*tpm|disable-vbs\.zip|wmic.*26h2)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-clean-uninstall-perm-spoofer-eac' && /\b(clean\s*uninstall|uninstall\s*cheat|restore\s*pc\s*security|set-processmitigation|security_backup\.xml|sysuuid|smbios.*sysuuid|perm\s*spoofer.*conflict|36h|24h\s*legit|sysdm\.cpl|minidump.*empty|on-?screen\s*keyboard|\bosk\b|60%\s*keyboard)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-aventus-val-memesense-wave-hipay-tos' && /\b(error\s*52|aventus.*52|malwarebytes.*aventus|60hz.*aventus|van\s*216|cv-invictus|invictus.*password|memesense|wave\s*executor|bridgemont|loading\s*secure\s*card\s*form|hipay.*(502|down|stuck)|trojan.*refund|chargeback|tos\s*s10|tos\s*s12|0\s*hours.*steam|webview2.*nfa|cheatvault_staff)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-titanx-espx1-win10pro-raid' && /\b(e-?sp-?x-?1|failed\s*to\s*execute\s*payload\s*in\s*memory|titanx.*(win\s*10\s*pro|black\s*screen|raid)|hiberbootenabled|reported.*vdbl|spoofer\s*vulnerable\s*driver|spoofer.*unban)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-robrun-raven-atlas-kenzo-update' && /\b(hv\s*is\s*not\s*present|16gb.*ram.*raven|raven.*discord\s*overlay\s*only|1080x1080|win(?:dows)?\s*11\s*enterprise.*arkancore|roulette\s*hud|mcafee\s*webadvisor|ubisoft\s*anti.?cheat|d-?12d|game\s*capture.*streamproof|arc\s*raiders.*kenzo)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-disconnect-0x4-fortnite-rust-unity' && /(?:\b0x0\s*:\s*0x4\b|\berror\s*0x4\b|\bhidden\s*items\b|\bplease\s*open\s*epic\b|\blewislitt\.life\b|\bunity\s*6000\b|\bil2cpp\b|\bstatus_access_violation\b|\bnvidia\s*app.*dlss\b|\bofficial\s*server\s*first\b)/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-r6-sapphire-shark-pubg-memesense-serenity26h2' && /\b(sapphire.*(login|user|password|installer\s*not\s*available)|r6\s*sapphire|shark.*initializing.*insert|4th\s*loading\s*dot|clean\s*false|pubg\s*spectrum|memesense.*(legitbot|aimbot|draw\s*fov|steam\s*overlay)|loader_serenity\.exe|serenity.*26h2|war\s*thunder.*next\s*pro)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-bsod-bluescreenview-local-account-autoruns' && /\b(bluescreenview|can'?t\s*upload.*\.?dmp|currentversion\\run|local\s*account|windows\s*logo\s*freeze|process_has_locked_pages|clock_watchdog_timeout|0x101|ncpa\.cpl|secure\s*boot\s*greyed\s*out|restore\s*factory\s*keys|0904|skin\s*changer.*0904|usb\s*reinstall|win(?:dows)?\s*11\s*home.*vbs)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-loader-bans-hwid-2pc-wallet-policy' && /\b(analysis\s*attempt|debugger|x64dbg|cheat\s*engine|wireshark|fiddler|two\s*pcs?|2.?pc\s*hwid|withdraw.*(wallet|balance)|could\s*not\s*deliver\s*this\s*order|change.*username|compensation\s*timer|expired\s*key.*exten|bank\s*code\s*51|product-updates|media\s*program|content\s*creator.*rust)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-robrun-private-external-flow' && /\b(rob\s*run\s*private|private\s*external.*(auto\s*inject|reboot|spoofer|boot\s*directory|world\s*loot)|failed\s*to\s*get\s*boot\s*directory|are\s*you\s*already\s*spoofed|optimizations\s*for\s*windowed\s*games|world\s*loot.*grey|hwid\s*emulator)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-sky-temp-perm-24h-eac-rules' && /\b(application\s*failed\s*to\s*initialize|install_requirements\.bat|0x000005b4|sky\s*perm|how\s*to\s*unspoof|24.?hour.*eac|eac.*24.?hour|wait\s*24\s*hours.*ban|dual.?boot.*spoofer|residential\s*ip\s*vpn|torguard|mysterium|http\s*post\s*failed.*timeout|session\s*ended.*sky)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-titanx-checker-code97-0xc00000ba' && /\b(titanx\.info\/api\/download\/checker|titanx.*checker|error\s*#?97|0xc00000ba|spf\.exe|code\s*#?62|disk\s*serial\s*dkom|vt-?d.*iommu|iastorvd|invalid\s*memory\s*access.*titanx)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-disconnect-0x3-0x0-serenity-env6-cfg' && /\b(initial\s*response\s*:\s*0x3|initial\s*response\s*:\s*0x0|internal\.log|\.logd|environment\s*info\s*\(?6\)?|fail\s*to\s*init\s*spoofer\s*\(?0x4\)?|per-?program.*cfg|cfg.*override|two.*currentversion\\run|both.*currentversion\\run)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-pubg-lightning-spectrum0kb-r6-val-bytex' && /\b(pubg\s*lightning|kernel_data_inpage_error|0x7a.*lightning|spectrum.*0\s*kb|spectrum.*hijacked|cobra\s*lite.*(medal|discord|free\s*r6)|shark.*(secure\s*boot|123|dx11)|optionalfeatures\.exe|error:\s*50.*hyper-?v|satanova\s*pro|web\s*radar.*invictus|valorant\s*spoofer|everything.*x64dbg|qt\s*framework|midnight\s*internal|howlux|rust\s*lucent|silent\s*aim.*crimson|initialize\s*complete.*crimson|arc\s*raiders.*epic)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-purchase-limit-reseller-compcap-policies' && /\b(purchase\s*limit\s*reached|3.?4\s*items?\s*per\s*day|compensation\s*cap|tier\s*duration|24h\s*key.*max\s*24h|forfeit.*goodwill|software\s*reseller.*300|300.*reseller|2\s*balance\s*top.?ups|retired.*hourly|send\s*slightly\s*extra.*crypto|store\s*review.*moderat|synez|custom\s*windows\s*build|ban\s*date.*delivery\s*date|auto.?gambling|applying-for-support|work\s*with\s*us.*media)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-skynox-spoofer-codes-spf-cln-ac' && /\b(spf-?0007|spf-?license|spf-?fs|pc-?restart|ac-?faceit|cln-?0?1.*(bitlocker|0%|revo)|system\s*symbols.*windows\s*update|sky\s*perm.*7\s*days?|sc\s*stop\s*faceit|smbios\s*changed.*older\s*value)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-robrun-private-e113-hyperv-logs' && /\b(\[?e113\]?|vsmlaunchtype\s*off|target\s*civilians|log\.unbranded|emulated\\games\\rob-run|lenny'?s\s*motel|invalid\s*request\s*signature|e-?0503|cloudflare\s*warp.*internet|roulette\s*predictor|boot\s*directory\s*for\s*offsets|discord\s*account\s*mismatch)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-krush-kenzo-exit1-code12-vbs-bsod' && /\b(internal\s*pro.*(krush|kenzo)|exit\s*code\s*1.*(legacy|krush|kenzo)|injection\s*failed\s*\(?\s*code:?\s*(12|8)\)?|memory_management|0x0*1a|pfn_list_corrupt|0x0*4e|hypervisor_error|0x0*20001|verifying\s*device\s*and\s*session|insta-?loot.*krush|tpmconnect)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-hwid-double-reboot-disconnect-sb-unlockall' && /\b(double.?reboot.*hwid|restart\s*pc\s*2.?3\s*times|10\s*hwid\s*resets|laptop.*cannot\s*disable\s*tpm|disconnect.*secure\s*boot.*enabled|rob\s*run_data|stage=seed|\[finder\]\s*fail|reported.*same\s*pc.*hwid)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-skynox-payments-stuck-checkout-nfa-policies' && /\b(another\s*checkout\s*is\s*already\s*in\s*progress|stuck\s*checkout|freeze.*key|pause.*key\s*on\s*request|paysafecard|server.?boost\s*rewards?|giveaway\s*wins?|separate\s*messages.*queue|steam\s*jwt|bots-?only.*nfa|partially\s*refunded.*wallet)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-robrun-private-m407-e101-lootybay-fixbat' && /\b(\[?m407\]?|0x220000c0|0x1003|\[?e101\]?|robrun-?fix\.bat|looty\s*bay|instant\s*loot.*removed|radar.*removed|after\s*the\s*ball\s*drops?|gofile.*rate.?limit|steam\s*protected\s*game\s*launcher)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-matrix-0x13-5a04-aimbot-60s-vbs-hyperv' && /\b(0x5a04|0xc0000603|load\s*failed\s*\[?0x13\]?|matrix.*aimbot|target\s*civil\b|closing\s*in\s*10|keep.*hyper-?v.*on|windows\s*sandbox.*vt-?x|plateforme\s*de\s*l'?hyperviseur|swapchain\s*bsod|nvidia\s*graphics\s*boost)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-sky-disks-krush-conflict-perm-16gb-warp-winre' && /\b(disks?\s*step\s*fails?|custom\s*vendor\s*driver.*disk|krush.*sky\s*temp|log1:|ncpa\.cpl.*wlan|16\s*gb\s*usb|older\s*bios.*sky\s*perm|revert\s*hwid|winre|warp.*(wi-?fi|ethernet)|activate\s*windows.*spoof|veteran.*spoofer|no\s*lifetime.*sky)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-hwid-ai-10cap-krush-cleaner-n-creds' && /\b(ai.*10.?reset\s*cap|10\/10.*reset|inject\s*first.*hwid|clean\s*traces\s*of\s*your\s*account|too\s*many\s*accounts?\s*created|old.*new.*krush\s*launcher|guest_.*username|checking\s*your\s*session|unknown\s*app.*discord)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-skynox-timer-5min-502-reseller-os-policy' && /\b(key\s*timer\s*start|timer\s*start.*activat|\$?5\s*minimum\s*deposit|invalid\s*qr\s*code|checkout\s*502|error\s*502.*pay|third.?party\s*reseller|no\s*run\s*as\s*administrator|tweaked\s*windows|de-?bloated\s*windows|landscape.*view\s*button|physically\s*damage\s*hardware)\b/i.test(lower)) {
        score += 36;
      }
      if (pb.id === 'pb-screenshot-batches' && /\b(sordum|dcontrol|defender|first\s*time|won'?t\s*open|not\s*loading|deleted)\b/i.test(lower)) {
        score += 18;
      }
      if (prodLower && prodLower.length >= 3 && lower.includes(prodLower)) {
        score += 22;
      }

      for (const token of tokens) {
        if (titleLower.includes(token) || prodLower.includes(token)) score += 7;
        else if (catLower.includes(token)) score += 4;
        else if (bodyLower.includes(token)) score += 2;
      }

      return { pb, score };
    })
    .filter((item) => item.score >= 4)
    .sort((a, b) => b.score - a.score);

  const selected: ShiftPlaybookEntry[] = scored.slice(0, maxResults).map((s) => s.pb);
  // Always keep Sordum/triage playbook available if fewer than maxResults matched
  const sordumPb = playbooks.find((p) => p.id === 'pb-screenshot-batches');
  if (sordumPb && !selected.some((p) => p.id === sordumPb.id) && selected.length < maxResults) {
    selected.push(sordumPb);
  }
  return selected.length > 0 ? selected : playbooks.slice(0, maxResults);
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
export function formatTicketContextForPrompt(
  ticketContext?: TicketContext,
  opts?: { maxMessages?: number; maxCharsPerMessage?: number }
): string {
  if (!ticketContext) return '';
  const maxMessages = opts?.maxMessages ?? 10;
  const maxCharsPerMessage = opts?.maxCharsPerMessage ?? 450;
  const metaParts: string[] = [];
  if (ticketContext.ticketId) metaParts.push(`Ticket #${ticketContext.ticketId}`);
  if (ticketContext.department) metaParts.push(`Department: ${ticketContext.department}`);
  if (ticketContext.product) metaParts.push(`Product: ${ticketContext.product}`);
  if (ticketContext.topic) metaParts.push(`Topic: ${ticketContext.topic}`);
  if (ticketContext.problemType) metaParts.push(`Problem Type: ${ticketContext.problemType}`);
  if (ticketContext.status) metaParts.push(`Status: ${ticketContext.status}`);

  const messages = (ticketContext.recentMessages || [])
    .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
    .slice(-maxMessages);

  if (metaParts.length === 0 && messages.length === 0) return '';

  const lines: string[] = [
    '=== LIVE SUPPORT PANEL TICKET CONTEXT (REDACTED) ===',
    ...(metaParts.length > 0 ? [metaParts.join(' | ')] : []),
    ...(messages.length > 0
      ? [
          'Recent conversation transcript (oldest -> newest):',
          ...messages.map(
            (m) =>
              `[${m.role === 'customer' ? 'CUSTOMER' : 'AGENT'}] ${m.text.trim().slice(0, maxCharsPerMessage)}`
          ),
        ]
      : []),
    'Instruction: Tailor your suggestedChatReply and internalContext to the LATEST customer message and DO NOT repeat steps the customer has already completed in this transcript.',
  ];

  return lines.join('\n');
}

/**
 * Builds the strict priority-ordered system instruction for Gemini.
 * When `queryContext` is provided, prunes Shift Playbooks and Quick Replies to the most
 * relevant candidates (plus core closure macros) so latency drops ~4-6x and relevance improves.
 */
export function buildHelpdeskSystemInstruction(params: {
  activeNotes: LiveNote[];
  quickReplies: QuickReply[];
  crawledPages: CrawledGuidePage[];
  todayIso: string;
  queryContext?: string;
  compactForLiveTicket?: boolean;
}): string {
  const {
    activeNotes,
    quickReplies,
    crawledPages,
    todayIso,
    queryContext,
    compactForLiveTicket = false,
  } = params;

  const notesBlock =
    activeNotes.length > 0
      ? activeNotes
          .map(
            (n) =>
              `- [${n.date} | ${n.topic}] Issue: ${n.issue} | Fix/Note: ${n.fix} | Status: ${n.status} (Author: ${n.authorName})`
          )
          .join('\n')
      : 'None logged yet.';

  // Focused retrieval when queryContext is supplied: top relevant replies + core closure replies
  const replyLimit = compactForLiveTicket ? 4 : 5;
  const closureLimit = compactForLiveTicket ? 1 : 2;
  let selectedReplies = quickReplies;
  if (queryContext && queryContext.trim().length > 0 && quickReplies.length > 12) {
    const matched = matchQuickReplies(queryContext, quickReplies, replyLimit);
    const closureDefaults = quickReplies
      .filter((q) => q.category === 'Follow-ups & Ticket Closures')
      .slice(0, closureLimit);
    const merged: QuickReply[] = [];
    const seen = new Set<string>();
    for (const q of [...matched, ...closureDefaults]) {
      const k = q.id || `${q.scenario || ''}::${(q.reply || '').slice(0, 40)}`;
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(q);
      }
    }
    selectedReplies = merged.length > 0 ? merged : quickReplies.slice(0, replyLimit + closureLimit);
  }

  const quickRepliesBlock = selectedReplies
    .map(
      (q) =>
        `- Scenario: "${q.scenario || 'Saved Macro'}"${q.subtitle ? ` (${q.subtitle})` : ''} [Category: ${q.category || 'Custom'}] (${q.source || 'Panel'})\n  Verbatim Reply: "${q.reply || ''}"`
    )
    .join('\n');

  const playbookLimit = compactForLiveTicket ? 3 : 4;
  const selectedPlaybooks =
    queryContext && queryContext.trim().length > 0
      ? matchShiftPlaybooks(queryContext, SHIFT_PLAYBOOKS, playbookLimit)
      : SHIFT_PLAYBOOKS;

  const crawledMaxChars = compactForLiveTicket ? 1400 : 3000;
  const crawledBlock =
    crawledPages.length > 0
      ? crawledPages
          .map(
            (p) =>
              `[Page: ${p.category} — ${p.title} | URL: ${p.url}]\n${p.plainText.slice(0, crawledMaxChars)}`
          )
          .join('\n\n')
      : 'No matching public guide pages were retrieved for this specific query.';

  return [
    'You are an internal AI Assistant built exclusively for CheatVault & Skynox Chat Support IT Helpdesk personnel.',
    `Today's date is ${todayIso}.`,
    'Your job is to help agents resolve live customer chats fast with laser-relevant answers drawn strictly from the provided knowledge sources in exact priority order.',
    '',
    '=== KNOWLEDGE PRIORITY ORDER (STRICT) ===',
    '1. Live Added Notes (HIGHEST PRIORITY): Recent shift workarounds, known bugs, and edge cases.',
    `2. Internal Support Guide (${INTERNAL_GUIDE_FILENAME}) & Verified Shift Playbooks (${SHIFT_PLAYBOOK_CORPUS_COUNT} Real Tickets): Written internal procedures, diagnostic tools, HWID/spoofer rules, error-code playbooks, and vendor escalation rules.`,
    '3. Quick Replies Library: Approved canned responses and macros.',
    `4. Official Website Support Guide (${OFFICIAL_DOCS_BASE_URL}): Public-facing documentation crawled live.`,
    '',
    '=== CONFLICT RULE ===',
    'If Live Added Notes (Priority 1) or Internal Support Guide / Shift Playbooks (Priority 2) contradict the public Website Support Guide (Priority 4), ALWAYS follow the internal source, set conflictFlag.hasConflict = true, and clearly explain the discrepancy to the agent.',
    '',
    '=== STRICT OPERATIONAL & RELEVANCE RULES ===',
    '- LASER RELEVANCE & NO REPETITION: Read the FULL conversation transcript carefully. Tailor suggestedChatReply strictly to the LATEST unresolved point in the chat. NEVER repeat instructions the agent already sent in the transcript.',
    '- STRICT QUICK REPLY MATCHING: Set quickReplyMatch.matched = true ONLY if a macro in Source 3 directly solves the customer\'s exact current issue. NEVER match unrelated generic macros (such as "cheat no load" 10-screenshot intake or "generic when update") on HWID reset, HWID mismatch, missing order, or billing tickets—set matched = false instead.',
    '- ZERO HALLUCINATION: Only state technical steps, links, keys, policies, or ETAs explicitly present in the 4 sources below. If something is NOT covered, prefix the missing detail with [VERIFY] and set needsVerify = true on that internalContext item.',
    '- CHAT-FIRST TONE & LENGTH: Keep suggestedChatReply clear, friendly, direct, and under 80 words unless step-by-step instructions are strictly required. Limit troubleshooting to 1–2 simple actions at a time.',
    '- FIRST-TIME BUYER SORDUM / DCONTROL CHECK: When (and ONLY when) a customer has a setup, loader-blocked, deleted-file, crash, or failed-injection issue—and has NOT already confirmed dControl is RED—ask/verify whether they disabled Windows Defender with dControl (ZIP password: "sordum") until the button turned RED. Do NOT ask about sordum on pure HWID reset, missing order, Discord/hourly balance, or billing inquiries.',
    '- TICKET CLOSURE CHECK (CORE TEAM KPI): Always populate `closureCheck`: set `canAskToClose = true` whenever the question is answered, the issue appears fixed, policy settles the ticket, or the customer said thanks/went quiet; provide an approved closure Quick Reply in `suggestedClosureReply`. When `canAskToClose = false`, state the single remaining step before closing and still provide a ready-to-use closure reply.',
    '- INTERNAL CONFIDENTIALITY: Section 5 (Internal Vendor & Product Escalation Directory, p. 7) is INTERNAL ONLY. NEVER expose vendor Discord/Telegram channels (Raven, Vendex, Aventus, Kenzo, etc.), staff names (e.g., Patryk), or developer notes inside suggestedChatReply — put escalation context strictly in internalContext! Exception: ONLY the official Arkancore support Discord (https://discord.gg/arkancore) IS explicitly customer-facing per Section 2 p. 3 and Arkancore routing policy.',
    '- SAFETY WARNINGS: (a) If deleting hvix64.exe / hvax64.exe is discussed, include the backup / System Restore Point warning and NEVER recommend it for Hyper-V-required products (Aventus, Lucent, Rob Run Private External). (b) NEVER tell customers to switch BIOS RAID/Intel RST/VMD to AHCI directly—use the 4-step msconfig Safe Boot (Minimal) method so Windows still boots. (c) ALWAYS warn customers to remove BOTH their Windows PIN and Password (and switch to a Local Account if needed) BEFORE disabling TPM or running disable-vbs.zip / DGReadiness, and back up their BitLocker recovery key before disabling Device Encryption. (d) Warn customers to restart their PC (Start > Restart, never Shut down) before switching cheats, and recommend a clean USB Windows reinstall (16GB+ USB for Sky Perm; not "Reset this PC" or stripped/tweaked custom Windows ISOs) for corrupted Windows BSODs. (e) For Windows 11 26H2 (build 26300), specify rolling back to Windows 11 25H2 (build 26200) unless the product explicitly supports 26H2 (e.g., Rob Run Serenity, R6 Cobra Lite) — never imply Windows 11 itself is unsupported. (f) State spoofer, timer & billing facts accurately: ALL spoofers (Sky Temp, Sky Perm even after factory reset, Reported) require a 24-hour wait after the last Rob Run/Rust EAC ban; Sky Perm keys stay active in the loader for 7 days; NO store spoofer currently works on Rob Run Veteran servers (and Sky Temp/Reported have no lifetime keys); Rob Run Disconnect works with Secure Boot ENABLED; laptops that cannot disable TPM in BIOS will NOT work with Star/Sky Temp for Rob Run; Rob Run Private External, Serenity, and Rob Run Raven include built-in spoofers while Disconnect External does NOT; TitanX & Cobra Spoofer do NOT work on Rob Run (TitanX also does NOT support ACE/ABI); CheatVault has NO Valorant spoofer and NO Rust cheat with a built-in spoofer; spoofers NEVER unban an already-banned account; key timers start only upon loader activation (not purchase); minimum balance deposit is $5 (under $5 causes invalid QR); NEVER recommend Cloudflare WARP (causes PC internet drops / bricks Wi-Fi & Ethernet—recommend ProtonVPN or Windscribe); and staff must NEVER download a customer loader on their own PC.',
    '- CITE EVERY SOURCE: Every item in internalContext must specify its exact source.',
    '',
    '=== SOURCE 1: LIVE ADDED NOTES (HIGHEST PRIORITY) ===',
    notesBlock,
    '',
    '=== SOURCE 2: INTERNAL SUPPORT GUIDE & VERIFIED SHIFT PLAYBOOKS ===',
    serializeInternalGuideForAI(),
    '',
    serializeShiftPlaybooksForAI(selectedPlaybooks),
    '',
    '=== SOURCE 3: QUICK REPLIES LIBRARY ===',
    quickRepliesBlock,
    '',
    '=== SOURCE 4: OFFICIAL WEBSITE SUPPORT GUIDE (LIVE CRAWLED FROM guide.cheatvault.net) ===',
    crawledBlock,
  ].join('\n');
}
