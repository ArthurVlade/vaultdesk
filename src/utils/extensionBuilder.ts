export interface ExtensionConfig {
  panelDomain: string;
  vaultDeskUrl: string;
}

export interface GeneratedExtensionFile {
  path: string;
  description: string;
  content: string;
}

const HOSTNAME_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

/**
 * Validates and normalizes a support panel domain (e.g., "cheatvault.net" or "https://cheatvault.net/support").
 */
export function normalizePanelDomain(input: string): { ok: boolean; domain?: string; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: 'Support panel domain is required (e.g. cheatvault.net).' };
  }
  let host = trimmed;
  if (/^https?:\/\//i.test(host)) {
    try {
      const parsed = new URL(host);
      host = parsed.hostname;
    } catch {
      return { ok: false, error: 'Enter a valid domain name (e.g. cheatvault.net).' };
    }
  } else {
    host = host.split('/')[0].split(':')[0];
  }
  host = host.toLowerCase().replace(/^\*\./, '');
  if (!HOSTNAME_REGEX.test(host)) {
    return { ok: false, error: 'Enter a valid domain name such as cheatvault.net.' };
  }
  return { ok: true, domain: host };
}

/**
 * Validates and normalizes the VaultDesk backend origin (HTTPS or localhost HTTP only).
 */
export function normalizeVaultDeskOrigin(input: string): { ok: boolean; origin?: string; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: 'VaultDesk server URL is required.' };
  }
  try {
    const parsed = new URL(trimmed);
    const isLocal = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocal)) {
      return { ok: false, error: 'VaultDesk URL must use https:// (or http://localhost for local testing).' };
    }
    if (parsed.username || parsed.password) {
      return { ok: false, error: 'URL credentials are not allowed.' };
    }
    return { ok: true, origin: parsed.origin };
  } catch {
    return { ok: false, error: 'Enter a valid URL starting with https://' };
  }
}

/**
 * Strips HTML markup/entities from panel messages and scrubs emails, IPs,
 * hyphenated license keys, NFA unified keys, 32–64 char raw hex/token keys,
 * and labeled or standalone 8–11 digit RustDesk/AnyDesk IDs locally.
 */
export function sanitizePanelMessage(text: string): string {
  if (typeof text !== 'string') return '';
  const plain = text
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

  if (!plain) return '';

  return plain
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[EMAIL]')
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[IP]')
    .replace(/\b[a-z0-9]+-unified-\d+-[a-z0-9]{6,}\b/gi, '[NFA_KEY]')
    .replace(/\b[A-Z0-9]{4,8}(?:-[A-Z0-9]{4,8}){2,5}\b/g, '[LICENSE_KEY]')
    .replace(/\b(?=[A-Za-z0-9]*\d)(?=[A-Za-z0-9]*[A-Za-z])[A-Za-z0-9]{32,64}\b/g, '[LICENSE_KEY]')
    .replace(/(rustdesk\s*id\s*[:#-]?\s*)\d[\d\s]{7,13}/gi, '$1[REMOTE_ID]')
    .replace(/(anydesk\s*id\s*[:#-]?\s*)\d[\d\s]{7,13}/gi, '$1[REMOTE_ID]')
    .replace(/\b\d{2,3}\s+\d{3}\s+\d{3,4}\b/g, '[REMOTE_ID]')
    .replace(/^\s*\d{8,11}\s*$/gm, '[REMOTE_ID]')
    .trim();
}

/**
 * Generates the complete Manifest V3 Chrome Extension files for VaultDesk Agent Copilot.
 * All UI rendering inside sidepanel.js uses DOM creation + textContent (zero innerHTML).
 * All sensitive customer fields are redacted locally inside content.js before leaving the browser.
 */
export function generateExtensionFiles(config: ExtensionConfig): GeneratedExtensionFile[] {
  const domainCheck = normalizePanelDomain(config.panelDomain);
  const originCheck = normalizeVaultDeskOrigin(config.vaultDeskUrl);
  const panelDomain = domainCheck.ok && domainCheck.domain ? domainCheck.domain : 'cheatvault.net';
  const vaultDeskOrigin =
    originCheck.ok && originCheck.origin ? originCheck.origin : 'https://localhost:3000';

  const manifestJson = JSON.stringify(
    {
      manifest_version: 3,
      name: 'VaultDesk Agent Copilot',
      version: '1.1.0',
      description:
        'Reads the active support ticket in your helpdesk panel, redacts private fields locally, and advises the exact next reply and internal steps.',
      permissions: ['sidePanel', 'activeTab', 'storage', 'scripting'],
      host_permissions: [
        `https://${panelDomain}/*`,
        `https://*.${panelDomain}/*`,
        `${vaultDeskOrigin}/*`,
      ],
      action: {
        default_title: 'Open VaultDesk Copilot',
      },
      side_panel: {
        default_path: 'sidepanel.html',
      },
      background: {
        service_worker: 'background.js',
      },
      content_scripts: [
        {
          matches: [`https://${panelDomain}/*`, `https://*.${panelDomain}/*`],
          js: ['content.js'],
          run_at: 'document_idle',
        },
      ],
    },
    null,
    2
  );

  const backgroundJs = `const DEFAULT_SERVER_URL = ${JSON.stringify(vaultDeskOrigin)};

chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
});

async function getServerUrl() {
  const stored = await chrome.storage.local.get(['vaultDeskUrl']);
  const raw = typeof stored.vaultDeskUrl === 'string' ? stored.vaultDeskUrl.trim() : '';
  return (raw || DEFAULT_SERVER_URL).replace(/\\/+$/, '');
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;

  if (msg.type === 'VAULTDESK_HEALTH') {
    (async () => {
      try {
        const base = (msg.serverUrl || (await getServerUrl())).replace(/\\/+$/, '');
        const res = await fetch(base + '/api/health', { method: 'GET' });
        const data = await res.json().catch(() => ({}));
        sendResponse({ ok: res.ok && Boolean(data.ok), status: res.status, base });
      } catch (err) {
        sendResponse({ ok: false, error: err instanceof Error ? err.message : String(err) });
      }
    })();
    return true;
  }

  if (msg.type === 'VAULTDESK_ASSIST') {
    (async () => {
      try {
        const base = (await getServerUrl()).replace(/\\/+$/, '');
        const res = await fetch(base + '/api/assist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(msg.payload || {}),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          sendResponse({ ok: false, error: data.error || 'HTTP ' + res.status });
          return;
        }
        sendResponse({ ok: true, data });
      } catch (err) {
        sendResponse({
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : 'Could not reach VaultDesk server. Check Settings URL.',
        });
      }
    })();
    return true;
  }

  if (msg.type === 'ACTIVE_TICKET_UPDATED') {
    chrome.runtime.sendMessage({
      type: 'PANEL_TICKET_PUSH',
      ticketId: msg.ticketId,
      tabId: sender && sender.tab ? sender.tab.id : null,
    }).catch(() => {});
    return false;
  }

  return false;
});
`;

  const contentJs = `(() => {
  if (window.__vaultDeskContentLoaded) return;
  window.__vaultDeskContentLoaded = true;

  let lastNotifiedTicketId = null;

  function stripHtmlEntities(text) {
    return text
      .replace(/<br\\s*\\/?>/gi, '\\n')
      .replace(/<\\/p>\\s*<p[^>]*>/gi, '\\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&gt;/gi, '>')
      .replace(/&lt;/gi, '<')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&nbsp;/gi, ' ')
      .replace(/[ \\t]+/g, ' ')
      .replace(/\\n{3,}/g, '\\n\\n')
      .trim();
  }

  function redactSensitiveText(text) {
    if (typeof text !== 'string') return '';
    const plain = stripHtmlEntities(text);
    if (!plain) return '';
    return plain
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi, '[EMAIL]')
      .replace(/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g, '[IP]')
      .replace(/\\b[a-z0-9]+-unified-\\d+-[a-z0-9]{6,}\\b/gi, '[NFA_KEY]')
      .replace(/\\b[A-Z0-9]{4,8}(?:-[A-Z0-9]{4,8}){2,5}\\b/g, '[LICENSE_KEY]')
      .replace(/\\b(?=[A-Za-z0-9]*\\d)(?=[A-Za-z0-9]*[A-Za-z])[A-Za-z0-9]{32,64}\\b/g, '[LICENSE_KEY]')
      .replace(/(rustdesk\\s*id\\s*[:#-]?\\s*)\\d[\\d\\s]{7,13}/gi, '$1[REMOTE_ID]')
      .replace(/(anydesk\\s*id\\s*[:#-]?\\s*)\\d[\\d\\s]{7,13}/gi, '$1[REMOTE_ID]')
      .replace(/\\b\\d{2,3}\\s+\\d{3}\\s+\\d{3,4}\\b/g, '[REMOTE_ID]')
      .replace(/^\\s*\\d{8,11}\\s*$/gm, '[REMOTE_ID]')
      .trim();
  }

  function isSystemNoiseMessage(text) {
    return /^\\S+\\s+(?:closed|reopened)\\s+this\\s+ticket\\b/i.test(text);
  }

  function detectActiveTicketId() {
    // 1. URL match (e.g. /tickets/23401 or ?ticket=23401)
    const urlMatch = window.location.href.match(/(?:tickets?\\/|ticket(?:_id)?=)(\\d{4,7})\\b/i);
    if (urlMatch) return urlMatch[1];

    // 2. Visible header badge in the support panel (e.g. "#23401" next to OPEN / TECHNICAL)
    const candidates = document.querySelectorAll('span, div, p, h1, h2, h3, button');
    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      if (!el || el.children.length > 0) continue;
      const txt = (el.textContent || '').trim();
      if (/^#\\d{4,7}$/.test(txt)) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.top < 220) {
          return txt.slice(1);
        }
      }
    }
    return null;
  }

  async function fetchRedactedTicket(ticketId) {
    const res = await fetch('/api/tickets/' + encodeURIComponent(ticketId), {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error('Panel API returned HTTP ' + res.status + ' for ticket #' + ticketId);
    }
    const json = await res.json();
    const payload = json && json.data ? json.data : json;
    const ticket = payload && payload.ticket ? payload.ticket : payload;
    const rawMessages = Array.isArray(payload && payload.messages)
      ? payload.messages
      : Array.isArray(ticket && ticket.messages)
        ? ticket.messages
        : [];

    const customerUserId =
      ticket &&
      ticket.cv_users_cv_tickets_ticket_userTocv_users &&
      ticket.cv_users_cv_tickets_ticket_userTocv_users.user_id != null
        ? String(ticket.cv_users_cv_tickets_ticket_userTocv_users.user_id)
        : null;

    const department =
      (ticket && ticket.cv_departments && ticket.cv_departments.title) ||
      (ticket && ticket.department) ||
      '';

    const product =
      (ticket && ticket.cv_products && (ticket.cv_products.title || ticket.cv_products.name)) ||
      (ticket && ticket.product) ||
      '';

    const messages = rawMessages
      .filter((m) => m && typeof (m.message || m.content || m.text) === 'string')
      .map((m) => {
        const senderId = m.sender_id != null ? String(m.sender_id) : '';
        const isCustomer =
          (customerUserId && senderId === customerUserId) ||
          m.role === 'customer' ||
          m.role === 'user';
        const rawText = m.message || m.content || m.text || '';
        return {
          role: isCustomer ? 'customer' : 'agent',
          text: redactSensitiveText(rawText).slice(0, 700),
        };
      })
      .filter((m) => m.text.length > 0 && !isSystemNoiseMessage(m.text))
      .slice(-14);

    if (messages.length === 0 && ticket && typeof ticket.description === 'string' && ticket.description.trim()) {
      messages.push({
        role: 'customer',
        text: redactSensitiveText(ticket.description).slice(0, 700),
      });
    }

    // Strictly return ONLY redacted, non-PII operational fields
    return {
      ticketId: String((ticket && ticket.ticket_id) || ticketId),
      department: String(department || '').slice(0, 80),
      product: String(product || '').slice(0, 120),
      topic: redactSensitiveText(String((ticket && ticket.topic) || '')).slice(0, 180),
      status: String((ticket && ticket.status) || '').slice(0, 40),
      problemType: String((ticket && ticket.problem_type) || '').slice(0, 80),
      recentMessages: messages,
    };
  }

  function findReplyTextarea() {
    const selectors = [
      'textarea[placeholder*="Type a reply" i]',
      'textarea[placeholder*="reply" i]',
      'textarea[placeholder*="message" i]',
      'textarea',
    ];
    for (const sel of selectors) {
      const list = document.querySelectorAll(sel);
      for (const el of list) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 120 && rect.height > 20) {
          return el;
        }
      }
    }
    return null;
  }

  function insertIntoReplyBox(text) {
    const textarea = findReplyTextarea();
    if (!textarea) {
      return { ok: false, error: 'Could not find the ticket Reply textarea on this page.' };
    }
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      'value'
    )?.set;
    if (setter) {
      setter.call(textarea, text);
    } else {
      textarea.value = text;
    }
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    textarea.dispatchEvent(new Event('change', { bubbles: true }));
    textarea.focus();
    return { ok: true };
  }

  function checkAndNotifyTicketChange() {
    const currentId = detectActiveTicketId();
    if (currentId && currentId !== lastNotifiedTicketId) {
      lastNotifiedTicketId = currentId;
      chrome.runtime.sendMessage({
        type: 'ACTIVE_TICKET_UPDATED',
        ticketId: currentId,
      }).catch(() => {});
    }
  }

  const observer = new MutationObserver(() => {
    checkAndNotifyTicketChange();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  setInterval(checkAndNotifyTicketChange, 1500);
  checkAndNotifyTicketChange();

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return false;

    if (msg.type === 'GET_ACTIVE_TICKET') {
      (async () => {
        try {
          const ticketId = msg.ticketId || detectActiveTicketId();
          if (!ticketId) {
            sendResponse({
              ok: false,
              error: 'No open ticket detected on this tab. Click any ticket in your inbox first.',
            });
            return;
          }
          const ticketContext = await fetchRedactedTicket(ticketId);
          sendResponse({ ok: true, ticketContext });
        } catch (err) {
          sendResponse({ ok: false, error: err instanceof Error ? err.message : String(err) });
        }
      })();
      return true;
    }

    if (msg.type === 'INSERT_REPLY') {
      const result = insertIntoReplyBox(typeof msg.text === 'string' ? msg.text : '');
      sendResponse(result);
      return false;
    }

    return false;
  });
})();
`;

  const sidepanelHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>VaultDesk Copilot</title>
    <link rel="stylesheet" href="sidepanel.css" />
  </head>
  <body>
    <header class="topbar">
      <div class="brand">
        <span class="brand-name">VaultDesk</span>
        <span class="brand-tag">Copilot</span>
      </div>
      <nav class="tabs" role="tablist">
        <button id="tab-assist" class="tab active" type="button">Assist</button>
        <button id="tab-notes" class="tab" type="button">Notes</button>
        <button id="tab-settings" class="tab" type="button">Settings</button>
      </nav>
    </header>

    <main id="view-assist" class="view">
      <section class="card ticket-card">
        <div class="ticket-row">
          <div>
            <div id="ticket-title" class="ticket-id">No ticket detected</div>
            <div id="ticket-meta" class="muted">Open any ticket on ${panelDomain}</div>
          </div>
          <button id="btn-refresh" class="btn-subtle" type="button">Read Ticket</button>
        </div>
        <div class="controls-row">
          <label class="toggle">
            <input id="chk-auto" type="checkbox" />
            <span>Auto-advise when switching tickets</span>
          </label>
        </div>
        <textarea
          id="agent-prompt"
          rows="2"
          placeholder="Optional agent question (leave blank to advise on latest customer message)..."
        ></textarea>
        <button id="btn-advise" class="btn-primary" type="button">Advise Me on This Ticket</button>
      </section>

      <div id="status-banner" class="banner hidden"></div>
      <div id="result-container" class="results"></div>
    </main>

    <main id="view-notes" class="view hidden">
      <section class="card">
        <h2 class="section-title">Quick Shift Note (/add-note)</h2>
        <p class="muted">Saved locally in Chrome and sent as Priority 1 on every query.</p>
        <input id="note-topic" type="text" placeholder="Topic / Product (e.g. TitanX)" />
        <input id="note-issue" type="text" placeholder="Issue / Trigger" />
        <textarea id="note-fix" rows="3" placeholder="Exact fix or workaround..."></textarea>
        <button id="btn-save-note" class="btn-primary" type="button">Save Priority-1 Note</button>
      </section>
      <div id="notes-list" class="results"></div>
    </main>

    <main id="view-settings" class="view hidden">
      <section class="card">
        <h2 class="section-title">VaultDesk Server Connection</h2>
        <p class="muted">Points to your hosted VaultDesk server (keeps Gemini API key server-side).</p>
        <label class="field-label" for="input-server-url">VaultDesk Server URL</label>
        <input id="input-server-url" type="url" placeholder="${vaultDeskOrigin}" />
        <div class="btn-row">
          <button id="btn-save-settings" class="btn-primary" type="button">Save URL</button>
          <button id="btn-test-conn" class="btn-subtle" type="button">Test Connection</button>
        </div>
        <div id="settings-status" class="muted"></div>
      </section>
    </main>

    <script src="sidepanel.js"></script>
  </body>
</html>
`;

  const sidepanelCss = `:root {
  color-scheme: dark;
  --bg: #0b1120;
  --surface: #111827;
  --surface-2: #0f172a;
  --border: #1e293b;
  --text: #f1f5f9;
  --muted: #94a3b8;
  --accent: #0284c7;
  --accent-hover: #0369a1;
  --emerald: #10b981;
  --amber-bg: rgba(245, 158, 11, 0.14);
  --amber-border: rgba(245, 158, 11, 0.45);
  --amber-text: #fde68a;
  --rose-bg: rgba(244, 63, 94, 0.14);
  --rose-text: #fda4af;
}

* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  font-size: 13px;
  line-height: 1.45;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.brand { display: flex; align-items: baseline; gap: 6px; }
.brand-name { font-weight: 700; font-size: 14px; letter-spacing: -0.02em; }
.brand-tag { font-size: 11px; color: #38bdf8; font-weight: 600; }

.tabs { display: flex; gap: 4px; }
.tab {
  background: transparent;
  color: var(--muted);
  border: 1px solid transparent;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.tab.active {
  background: var(--surface-2);
  color: var(--text);
  border-color: var(--border);
}

.view { padding: 12px; display: flex; flex-direction: column; gap: 12px; }
.hidden { display: none !important; }

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ticket-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.ticket-id { font-weight: 700; font-size: 14px; }
.muted { color: var(--muted); font-size: 12px; margin: 0; }
.section-title { margin: 0; font-size: 13px; font-weight: 700; }
.field-label { font-size: 11px; color: var(--muted); font-weight: 600; }

input[type="text"], input[type="url"], textarea {
  width: 100%;
  background: var(--surface-2);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 12px;
  font-family: inherit;
  resize: vertical;
}
input:focus, textarea:focus { outline: none; border-color: var(--accent); }

.controls-row { display: flex; align-items: center; justify-content: space-between; }
.toggle { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--muted); cursor: pointer; }

.btn-primary {
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.btn-primary:hover { background: var(--accent-hover); }
.btn-primary:disabled { opacity: 0.55; cursor: not-allowed; }

.btn-subtle {
  background: var(--surface-2);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 7px;
  padding: 5px 9px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.btn-subtle:hover { border-color: #475569; }
.btn-row { display: flex; gap: 6px; flex-wrap: wrap; }

.banner {
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 12px;
  border: 1px solid var(--border);
  background: var(--surface);
}
.banner.error { background: var(--rose-bg); color: var(--rose-text); border-color: rgba(244,63,94,0.4); }
.banner.warn { background: var(--amber-bg); color: var(--amber-text); border-color: var(--amber-border); }

.results { display: flex; flex-direction: column; gap: 10px; }
.reply-box {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 13px;
}

.context-list { margin: 0; padding-left: 16px; display: flex; flex-direction: column; gap: 8px; }
.context-item { font-size: 12px; color: #e2e8f0; }
.context-item.verify { color: var(--amber-text); font-weight: 600; }
.context-source { display: block; font-size: 11px; color: var(--muted); font-style: italic; margin-top: 2px; }
.guide-link { color: #38bdf8; text-decoration: none; font-size: 11px; display: inline-block; margin-right: 10px; }
.guide-link:hover { text-decoration: underline; }
`;

  const sidepanelJs = `const DEFAULT_SERVER_URL = ${JSON.stringify(vaultDeskOrigin)};

let activeTicket = null;
let isLoading = false;

const el = (id) => document.getElementById(id);

function setBanner(text, kind) {
  const box = el('status-banner');
  if (!text) {
    box.className = 'banner hidden';
    box.textContent = '';
    return;
  }
  box.className = 'banner' + (kind ? ' ' + kind : '');
  box.textContent = text;
}

function switchTab(name) {
  ['assist', 'notes', 'settings'].forEach((t) => {
    el('view-' + t).classList.toggle('hidden', t !== name);
    el('tab-' + t).classList.toggle('active', t === name);
  });
  if (name === 'notes') renderNotesList();
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs && tabs[0] ? tabs[0] : null;
}

async function readTicketFromPage(forcedTicketId) {
  const tab = await getActiveTab();
  if (!tab || !tab.id) {
    setBanner('No active browser tab found.', 'error');
    return null;
  }
  try {
    const res = await chrome.tabs.sendMessage(tab.id, {
      type: 'GET_ACTIVE_TICKET',
      ticketId: forcedTicketId || undefined,
    });
    if (!res || !res.ok) {
      activeTicket = null;
      el('ticket-title').textContent = 'No open ticket detected';
      el('ticket-meta').textContent = (res && res.error) || 'Click a ticket in your support panel.';
      return null;
    }
    activeTicket = res.ticketContext;
    el('ticket-title').textContent = 'Ticket #' + activeTicket.ticketId;
    const bits = [
      activeTicket.department,
      activeTicket.product,
      activeTicket.recentMessages ? activeTicket.recentMessages.length + ' msgs' : '',
    ].filter(Boolean);
    el('ticket-meta').textContent = bits.join(' · ') || activeTicket.topic || 'Ready';
    setBanner('');
    return activeTicket;
  } catch {
    el('ticket-title').textContent = 'Support panel not open';
    el('ticket-meta').textContent = 'Switch to your ${panelDomain} support tab and click Read Ticket.';
    return null;
  }
}

async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 1400);
  } catch {
    setBanner('Clipboard copy blocked — copy manually from the card.', 'warn');
  }
}

async function insertIntoChat(text, btn) {
  const tab = await getActiveTab();
  if (!tab || !tab.id) return;
  const res = await chrome.tabs.sendMessage(tab.id, { type: 'INSERT_REPLY', text }).catch(() => null);
  if (res && res.ok) {
    const old = btn.textContent;
    btn.textContent = 'Inserted!';
    setTimeout(() => { btn.textContent = old; }, 1400);
  } else {
    setBanner((res && res.error) || 'Could not insert into reply box.', 'error');
  }
}

function makeButton(label, cls, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = label;
  b.addEventListener('click', () => onClick(b));
  return b;
}

function renderAssistResult(data) {
  const container = el('result-container');
  container.replaceChildren();

  if (data.conflictFlag && data.conflictFlag.hasConflict) {
    const warn = document.createElement('div');
    warn.className = 'banner warn';
    const title = document.createElement('strong');
    title.textContent = 'Source Conflict — Following Internal Guidance: ';
    warn.appendChild(title);
    warn.appendChild(document.createTextNode(data.conflictFlag.summary || 'Internal notes override public guide.'));
    container.appendChild(warn);
  }

  if (data.quickReplyMatch && data.quickReplyMatch.matched && data.quickReplyMatch.reply) {
    const card = document.createElement('section');
    card.className = 'card';
    const head = document.createElement('div');
    head.className = 'ticket-row';
    const left = document.createElement('div');
    const h = document.createElement('h3');
    h.className = 'section-title';
    h.textContent = 'Quick Reply Match';
    const sub = document.createElement('p');
    sub.className = 'muted';
    sub.textContent = [data.quickReplyMatch.scenario, data.quickReplyMatch.source].filter(Boolean).join(' · ');
    left.append(h, sub);
    head.appendChild(left);

    const box = document.createElement('div');
    box.className = 'reply-box';
    box.textContent = data.quickReplyMatch.reply;

    const actions = document.createElement('div');
    actions.className = 'btn-row';
    actions.append(
      makeButton('Insert into Chat', 'btn-primary', (b) => insertIntoChat(data.quickReplyMatch.reply, b)),
      makeButton('Copy', 'btn-subtle', (b) => copyText(data.quickReplyMatch.reply, b))
    );
    card.append(head, box, actions);
    container.appendChild(card);
  }

  if (data.suggestedChatReply) {
    const card = document.createElement('section');
    card.className = 'card';
    const h = document.createElement('h3');
    h.className = 'section-title';
    h.textContent = 'Suggested Chat Reply';

    const box = document.createElement('div');
    box.className = 'reply-box';
    box.textContent = data.suggestedChatReply;

    const actions = document.createElement('div');
    actions.className = 'btn-row';
    actions.append(
      makeButton('Insert into Chat', 'btn-primary', (b) => insertIntoChat(data.suggestedChatReply, b)),
      makeButton('Copy Reply', 'btn-subtle', (b) => copyText(data.suggestedChatReply, b))
    );
    card.append(h, box, actions);
    container.appendChild(card);
  }

  if (Array.isArray(data.internalContext) && data.internalContext.length > 0) {
    const card = document.createElement('section');
    card.className = 'card';
    const h = document.createElement('h3');
    h.className = 'section-title';
    h.textContent = 'Internal Context & Next Steps (Agent Only)';
    const ul = document.createElement('ul');
    ul.className = 'context-list';

    data.internalContext.forEach((item) => {
      const li = document.createElement('li');
      const isVerify = Boolean(item.needsVerify || (item.point && item.point.includes('[VERIFY]')));
      li.className = 'context-item' + (isVerify ? ' verify' : '');
      li.textContent = item.point || '';
      const src = document.createElement('span');
      src.className = 'context-source';
      src.textContent = 'Source: ' + (item.source || 'Internal Guide');
      li.appendChild(src);
      ul.appendChild(li);
    });

    card.append(h, ul);

    if (Array.isArray(data.crawledSourcesUsed) && data.crawledSourcesUsed.length > 0) {
      const linksWrap = document.createElement('div');
      data.crawledSourcesUsed.forEach((s) => {
        if (typeof s.url === 'string' && s.url.startsWith('https://guide.cheatvault.net/')) {
          const a = document.createElement('a');
          a.className = 'guide-link';
          a.href = s.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = s.title || s.url;
          linksWrap.appendChild(a);
        }
      });
      if (linksWrap.childNodes.length > 0) card.appendChild(linksWrap);
    }
    container.appendChild(card);
  }
}

async function runAssist(forcedTicketId) {
  if (isLoading) return;
  isLoading = true;
  el('btn-advise').disabled = true;
  el('btn-advise').textContent = 'Analyzing ticket...';
  setBanner('Checking Live Notes, Shift Playbooks, Quick Replies, and guide.cheatvault.net...');

  try {
    const ticket = await readTicketFromPage(forcedTicketId);
    const customMsg = el('agent-prompt').value.trim();
    if (!ticket && !customMsg) {
      setBanner('Open a ticket in your support panel or type a question above.', 'warn');
      return;
    }

    const stored = await chrome.storage.local.get(['shiftNotes']);
    const savedNotes = Array.isArray(stored.shiftNotes) ? stored.shiftNotes : [];

    const response = await chrome.runtime.sendMessage({
      type: 'VAULTDESK_ASSIST',
      payload: {
        message: customMsg,
        ticketContext: ticket || undefined,
        activeNotes: savedNotes.length > 0 ? savedNotes : undefined,
      },
    });

    if (!response || !response.ok) {
      setBanner((response && response.error) || 'Failed to get assistance from VaultDesk.', 'error');
      return;
    }
    setBanner('');
    renderAssistResult(response.data);
  } finally {
    isLoading = false;
    el('btn-advise').disabled = false;
    el('btn-advise').textContent = 'Advise Me on This Ticket';
  }
}

async function renderNotesList() {
  const list = el('notes-list');
  list.replaceChildren();
  const stored = await chrome.storage.local.get(['shiftNotes']);
  const notes = Array.isArray(stored.shiftNotes) ? stored.shiftNotes : [];
  if (notes.length === 0) {
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = 'No custom extension notes logged yet.';
    list.appendChild(p);
    return;
  }
  notes.forEach((n, idx) => {
    const card = document.createElement('section');
    card.className = 'card';
    const top = document.createElement('div');
    top.className = 'ticket-row';
    const title = document.createElement('strong');
    title.textContent = n.date + ' · ' + n.topic;
    const del = makeButton('Remove', 'btn-subtle', async () => {
      notes.splice(idx, 1);
      await chrome.storage.local.set({ shiftNotes: notes });
      renderNotesList();
    });
    top.append(title, del);
    const issueP = document.createElement('p');
    issueP.className = 'muted';
    issueP.textContent = 'Issue: ' + n.issue;
    const fixP = document.createElement('div');
    fixP.className = 'reply-box';
    fixP.textContent = n.fix;
    card.append(top, issueP, fixP);
    list.appendChild(card);
  });
}

el('tab-assist').addEventListener('click', () => switchTab('assist'));
el('tab-notes').addEventListener('click', () => switchTab('notes'));
el('tab-settings').addEventListener('click', () => switchTab('settings'));
el('btn-refresh').addEventListener('click', () => readTicketFromPage());
el('btn-advise').addEventListener('click', () => runAssist());

el('btn-save-note').addEventListener('click', async () => {
  const topic = el('note-topic').value.trim();
  const issue = el('note-issue').value.trim();
  const fix = el('note-fix').value.trim();
  if (!topic || !issue || !fix) return;
  const today = new Date().toISOString().slice(0, 10);
  const stored = await chrome.storage.local.get(['shiftNotes']);
  const notes = Array.isArray(stored.shiftNotes) ? stored.shiftNotes : [];
  notes.unshift({
    id: 'ext-' + Date.now(),
    date: today,
    topic,
    issue,
    fix,
    status: 'Active',
    authorName: 'Extension Agent',
    ownerId: 'extension-local',
    visibility: 'team',
  });
  await chrome.storage.local.set({ shiftNotes: notes.slice(0, 30) });
  el('note-topic').value = '';
  el('note-issue').value = '';
  el('note-fix').value = '';
  renderNotesList();
});

el('btn-save-settings').addEventListener('click', async () => {
  const url = el('input-server-url').value.trim().replace(/\\/+$/, '');
  if (!url.startsWith('https://') && !url.startsWith('http://localhost') && !url.startsWith('http://127.0.0.1')) {
    el('settings-status').textContent = 'URL must start with https:// (or http://localhost).';
    return;
  }
  await chrome.storage.local.set({ vaultDeskUrl: url });
  el('settings-status').textContent = 'Saved: ' + url;
});

el('btn-test-conn').addEventListener('click', async () => {
  const url = el('input-server-url').value.trim() || DEFAULT_SERVER_URL;
  el('settings-status').textContent = 'Testing connection...';
  const res = await chrome.runtime.sendMessage({ type: 'VAULTDESK_HEALTH', serverUrl: url });
  el('settings-status').textContent =
    res && res.ok ? 'Connected to VaultDesk (' + res.base + ')' : 'Connection failed: ' + ((res && res.error) || 'unreachable');
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'PANEL_TICKET_PUSH' && msg.ticketId) {
    readTicketFromPage(msg.ticketId).then(() => {
      if (el('chk-auto').checked) {
        runAssist(msg.ticketId);
      }
    });
  }
});

(async () => {
  const stored = await chrome.storage.local.get(['vaultDeskUrl']);
  el('input-server-url').value = stored.vaultDeskUrl || DEFAULT_SERVER_URL;
  await readTicketFromPage();
})();
`;

  const readmeTxt = `VaultDesk Agent Copilot — Chrome Extension (Manifest V3)
=======================================================

Configured Support Panel Domain : https://${panelDomain}
Configured VaultDesk Server URL : ${vaultDeskOrigin}

HOW TO INSTALL (LOAD UNPACKED)
1. Unzip this folder somewhere permanent (e.g., Documents/vaultdesk-copilot).
2. Open Chrome and navigate to: chrome://extensions
3. Enable "Developer mode" (top-right toggle).
4. Click "Load unpacked" and select the unzipped folder.
5. Open your support panel (${panelDomain}), click any ticket, then click the VaultDesk Copilot icon in Chrome's toolbar to dock the Side Panel!

PRIVACY & SECURITY GUARANTEES
- Your Gemini API key stays strictly on the VaultDesk server — never inside the extension.
- Before sending a ticket to VaultDesk, content.js strips raw HTML tags/system noise, drops invoices/orders/user profiles, and locally scrubs emails, IPs, hyphenated/hex license keys, NFA keys, and labeled or standalone RustDesk/AnyDesk IDs.
- "Insert into Chat" fills the reply box for your review and NEVER auto-sends messages.
`;

  return [
    {
      path: 'manifest.json',
      description: 'Manifest V3 configuration with Chrome Side Panel and domain-scoped permissions',
      content: manifestJson,
    },
    {
      path: 'background.js',
      description: 'Service worker that opens the Side Panel and proxies /api/assist calls cleanly',
      content: backgroundJs,
    },
    {
      path: 'content.js',
      description: 'Detects open ticket #, redacts PII locally, and inserts replies into the panel composer',
      content: contentJs,
    },
    {
      path: 'sidepanel.html',
      description: 'Docked Side Panel layout (Assist, Notes, and Server Settings tabs)',
      content: sidepanelHtml,
    },
    {
      path: 'sidepanel.css',
      description: 'High-contrast dark Side Panel theme tailored to sit beside the support inbox',
      content: sidepanelCss,
    },
    {
      path: 'sidepanel.js',
      description: 'Safe DOM-builder UI logic (zero innerHTML) with 1-click Insert, Copy, and /add-note',
      content: sidepanelJs,
    },
    {
      path: 'README.txt',
      description: 'Quick Load Unpacked installation & privacy overview',
      content: readmeTxt,
    },
  ];
}

// IEEE 802.3 CRC32 lookup table for standard PKZIP archive generation
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Pure zero-dependency PKZIP archive builder (STORE compression method 0).
 * Produces a valid .zip binary readable by macOS, Windows Explorer, and ChromeOS.
 */
export function buildZipArchive(files: { path: string; content: string }[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.path);
    const dataBytes = encoder.encode(file.content);
    const checksum = crc32(dataBytes);

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 flag
    lv.setUint16(8, 0, true); // Compression: STORE
    lv.setUint16(10, 0, true); // Mod time
    lv.setUint16(12, 0, true); // Mod date
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central dir signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Compression: STORE
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true); // Local header offset
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);

  // End of Central Directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLength = offset + centralSize + eocd.length;
  const output = new Uint8Array(totalLength);
  let cursor = 0;
  for (const part of localParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  output.set(eocd, cursor);
  return output;
}
