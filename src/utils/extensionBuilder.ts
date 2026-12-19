export interface ExtensionConfig {
  panelDomain: string;
  panelDomains?: string[];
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
 * Validates and normalizes one or more comma/whitespace-separated support panel domains
 * (e.g., "cheatvault.net, skynox.pro" or "https://cheatvault.net/support, https://skynox.pro/support").
 */
export function normalizePanelDomains(input: string): {
  ok: boolean;
  domains: string[];
  error?: string;
} {
  const parts = input
    .split(/[\s,;]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return {
      ok: false,
      domains: [],
      error: 'At least one support panel domain is required (e.g. cheatvault.net, skynox.pro).',
    };
  }

  const domains: string[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const res = normalizePanelDomain(part);
    if (!res.ok || !res.domain) {
      return {
        ok: false,
        domains: [],
        error: `Invalid domain "${part}" — enter valid domains like cheatvault.net, skynox.pro.`,
      };
    }
    if (!seen.has(res.domain)) {
      seen.add(res.domain);
      domains.push(res.domain);
    }
  }

  return { ok: true, domains };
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
  const rawDomainList =
    Array.isArray(config.panelDomains) && config.panelDomains.length > 0
      ? config.panelDomains.join(', ')
      : config.panelDomain;
  const domainsCheck = normalizePanelDomains(rawDomainList);
  const originCheck = normalizeVaultDeskOrigin(config.vaultDeskUrl);
  const panelDomains =
    domainsCheck.ok && domainsCheck.domains.length > 0
      ? domainsCheck.domains
      : ['cheatvault.net', 'skynox.pro'];
  const panelDomainsLabel = panelDomains.join(' / ');
  const vaultDeskOrigin =
    originCheck.ok && originCheck.origin ? originCheck.origin : 'https://localhost:3000';

  const panelMatches = Array.from(
    new Set(panelDomains.flatMap((d) => [`https://${d}/*`, `https://*.${d}/*`]))
  );

  const hostPermissions = Array.from(
    new Set([...panelMatches, `${vaultDeskOrigin}/*`, 'https://*.run.app/*', 'https://*.vercel.app/*'])
  );

  const manifestJson = JSON.stringify(
    {
      manifest_version: 3,
      name: 'VaultDesk Agent Copilot',
      version: '2.0.1',
      description:
        'Auto-updating VaultDesk Copilot for CheatVault & Skynox support panels: loads live UI directly from VaultDesk (zero manual UI updates), supports adding new domains in-panel, captures thunder-icon quick replies, and bulk-exports redacted tickets.',
      permissions: ['sidePanel', 'activeTab', 'storage', 'scripting', 'tabs'],
      host_permissions: hostPermissions,
      optional_host_permissions: ['https://*/*'],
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
          matches: panelMatches,
          js: ['page-hook.js'],
          run_at: 'document_start',
          world: 'MAIN',
        },
        {
          matches: panelMatches,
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

async function relayFetchThroughVaultDeskTab(base, apiPath, method, bodyText) {
  const tabs = await chrome.tabs.query({ url: base + '/*' });
  const targetTab = tabs && tabs.find((t) => t && t.id != null);
  if (!targetTab || targetTab.id == null) {
    return null;
  }
  const results = await chrome.scripting.executeScript({
    target: { tabId: targetTab.id },
    func: async (path, reqMethod, serializedBody) => {
      try {
        const init = {
          method: reqMethod,
          credentials: 'same-origin',
          headers: reqMethod === 'POST' ? { 'Content-Type': 'application/json' } : {},
        };
        if (reqMethod === 'POST' && serializedBody) {
          init.body = serializedBody;
        }
        const res = await fetch(path, init);
        const ct = res.headers.get('content-type') || '';
        const text = await res.text();
        if (!ct.includes('json')) {
          return { ok: false, status: res.status, authRedirect: true };
        }
        const data = JSON.parse(text);
        return { ok: res.ok, status: res.status, data };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    },
    args: [apiPath, method, bodyText || ''],
  });
  return results && results[0] ? results[0].result : null;
}

async function callVaultDeskApi(base, apiPath, method, payload) {
  const bodyText = method === 'POST' ? JSON.stringify(payload || {}) : '';

  // 1. Primary path: Direct fetch with credentials (works immediately on published Cloud Run & localhost)
  try {
    const res = await fetch(base + apiPath, {
      method,
      credentials: 'include',
      redirect: 'manual',
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : {},
      body: method === 'POST' ? bodyText : undefined,
    });

    if (res.type !== 'opaqueredirect' && res.status !== 0 && !(res.status >= 300 && res.status < 400)) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('json')) {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, status: res.status, base, error: data.error || 'HTTP ' + res.status };
        }
        return { ok: true, status: res.status, base, data, via: 'direct' };
      }
    }
  } catch {
    // Fall through to same-origin VaultDesk tab relay (handles AI Studio preview IAP proxy cleanly)
  }

  // 2. Fallback path: Same-origin fetch inside any open VaultDesk tab (fixes Failed to fetch on preview URLs!)
  try {
    const relayed = await relayFetchThroughVaultDeskTab(base, apiPath, method, bodyText);
    if (relayed && relayed.ok && relayed.data) {
      return { ok: true, status: relayed.status || 200, base, data: relayed.data, via: 'tab-relay' };
    }
    if (relayed && relayed.data && relayed.data.error) {
      return { ok: false, status: relayed.status || 500, base, error: relayed.data.error };
    }
  } catch {
    // No open VaultDesk tab or scripting blocked
  }

  return {
    ok: false,
    needsTabOpen: true,
    serverUrl: base,
    error:
      'AI Studio preview URLs require an open VaultDesk tab for authentication (or publish VaultDesk to Cloud Run). Click "Open VaultDesk Tab" below, let it load, then click Advise again.',
  };
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;

  if (msg.type === 'OPEN_VAULTDESK_TAB') {
    (async () => {
      const base = (msg.serverUrl || (await getServerUrl())).replace(/\\/+$/, '');
      const existing = await chrome.tabs.query({ url: base + '/*' });
      if (existing && existing[0] && existing[0].id != null) {
        await chrome.tabs.update(existing[0].id, { active: true });
      } else {
        await chrome.tabs.create({ url: base, active: true });
      }
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (msg.type === 'VAULTDESK_HEALTH') {
    (async () => {
      const base = (msg.serverUrl || (await getServerUrl())).replace(/\\/+$/, '');
      const result = await callVaultDeskApi(base, '/api/health', 'GET');
      sendResponse({
        ok: Boolean(result.ok && result.data && result.data.ok),
        status: result.status,
        base,
        via: result.via,
        needsTabOpen: result.needsTabOpen,
        error: result.error,
      });
    })();
    return true;
  }

  if (msg.type === 'VAULTDESK_ASSIST') {
    (async () => {
      const base = (await getServerUrl()).replace(/\\/+$/, '');
      const result = await callVaultDeskApi(base, '/api/assist', 'POST', msg.payload || {});
      sendResponse(result);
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

  if (msg.type === 'PANEL_REPLIES_CAPTURED') {
    chrome.runtime.sendMessage({
      type: 'PANEL_REPLIES_PUSH',
      count: msg.count || 0,
      endpoint: msg.endpoint || '',
    }).catch(() => {});
    return false;
  }

  return false;
});
`;

  const pageHookJs = `(() => {
  if (window.__vaultDeskPageHookLoaded) return;
  window.__vaultDeskPageHookLoaded = true;

  function looksLikeQuickReplyItem(item) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
    // Skip tickets, chat messages, or invoices/orders
    if ('ticket_id' in item || 'sender_id' in item || 'message_id' in item || 'invoice_id' in item) {
      return false;
    }
    const titleVal = item.title ?? item.name ?? item.shortcut ?? item.label ?? item.scenario ?? item.command;
    const bodyVal = item.content ?? item.body ?? item.message ?? item.text ?? item.reply ?? item.html;
    return (
      typeof titleVal === 'string' &&
      titleVal.trim().length >= 2 &&
      typeof bodyVal === 'string' &&
      bodyVal.trim().length >= 4
    );
  }

  function extractQuickReplyArray(node, depth) {
    if (!node || depth > 4) return null;
    if (Array.isArray(node)) {
      if (node.length >= 2) {
        const matches = node.filter(looksLikeQuickReplyItem);
        if (matches.length >= 2 && matches.length >= Math.floor(node.length * 0.5)) {
          return matches;
        }
      }
      return null;
    }
    if (typeof node === 'object') {
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        const found = extractQuickReplyArray(node[keys[i]], depth + 1);
        if (found) return found;
      }
    }
    return null;
  }

  function emitIfQuickReplies(payload, endpoint) {
    try {
      const found = extractQuickReplyArray(payload, 0);
      if (!found || found.length === 0) return;
      const mapped = found.slice(0, 150).map((item) => ({
        id: item.id != null ? String(item.id) : '',
        title: String(item.title ?? item.name ?? item.shortcut ?? item.label ?? item.scenario ?? item.command ?? '').trim(),
        shortcut: typeof item.shortcut === 'string' ? item.shortcut.trim() : '',
        category: typeof item.category === 'string' ? item.category.trim() : '',
        content: String(item.content ?? item.body ?? item.message ?? item.text ?? item.reply ?? item.html ?? '').trim(),
      }));
      window.postMessage(
        {
          source: 'VAULTDESK_PAGE_HOOK',
          type: 'QUICK_REPLIES_CAPTURED',
          endpoint: String(endpoint || ''),
          replies: mapped,
        },
        window.location.origin
      );
    } catch {
      // Passive read-only observer — never interfere with panel requests
    }
  }

  function looksLikeTicketMessage(item) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
    if ('status' in item && 'topic' in item) return false;
    const bodyVal = item.message ?? item.content ?? item.text ?? item.body ?? item.msg ?? item.html;
    return typeof bodyVal === 'string' && bodyVal.trim().length > 0;
  }

  function hasTicketMessagesArray(node, depth) {
    if (!node || depth > 3) return false;
    if (Array.isArray(node)) {
      return node.length > 0 && node.some(looksLikeTicketMessage);
    }
    if (typeof node === 'object') {
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        if (hasTicketMessagesArray(node[keys[i]], depth + 1)) return true;
      }
    }
    return false;
  }

  function emitIfTicketMessagesEndpoint(payload, endpoint) {
    try {
      if (!endpoint || !/\\/api\\/tickets\\/\\d+/i.test(endpoint)) return;
      if (/\\/notes\\b/i.test(endpoint)) return;
      if (!hasTicketMessagesArray(payload, 0)) return;
      const parsed = new URL(endpoint, window.location.origin);
      const templatePath = parsed.pathname.replace(/(\\/api\\/tickets\\/)\\d+/i, '$1{id}');
      const template = templatePath + parsed.search;
      window.postMessage(
        {
          source: 'VAULTDESK_PAGE_HOOK',
          type: 'TICKET_MESSAGES_ENDPOINT_OBSERVED',
          template,
        },
        window.location.origin
      );
    } catch {
      // Passive read-only observer
    }
  }

  // Passive read-only wrapper on window.fetch
  const originalFetch = window.fetch;
  if (typeof originalFetch === 'function') {
    window.fetch = function (...args) {
      const reqUrl =
        typeof args[0] === 'string'
          ? args[0]
          : args[0] && typeof args[0].url === 'string'
            ? args[0].url
            : '';
      const promise = originalFetch.apply(this, args);
      promise
        .then((response) => {
          try {
            if (!response || !response.ok) return;
            const ct = response.headers ? response.headers.get('content-type') || '' : '';
            if (!ct.includes('json')) return;
            const isTicketUrl = Boolean(reqUrl && /\\/api\\/tickets\\/\\d+/i.test(reqUrl));
            response
              .clone()
              .json()
              .then((json) => {
                if (isTicketUrl) {
                  emitIfTicketMessagesEndpoint(json, reqUrl);
                } else {
                  emitIfQuickReplies(json, reqUrl);
                }
              })
              .catch(() => {});
          } catch {
            // ignore
          }
        })
        .catch(() => {});
      return promise;
    };
  }

  // Passive read-only wrapper on XMLHttpRequest
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__vdUrl = typeof url === 'string' ? url : '';
    return origOpen.call(this, method, url, ...rest);
  };
  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener('load', function () {
      try {
        if (this.status < 200 || this.status >= 300) return;
        const ct = this.getResponseHeader('content-type') || '';
        if (!ct.includes('json')) return;
        if (typeof this.responseText === 'string' && this.responseText.length > 10) {
          const json = JSON.parse(this.responseText);
          if (this.__vdUrl && /\\/api\\/tickets\\/\\d+/i.test(this.__vdUrl)) {
            emitIfTicketMessagesEndpoint(json, this.__vdUrl);
          } else {
            emitIfQuickReplies(json, this.__vdUrl || '');
          }
        }
      } catch {
        // ignore
      }
    });
    return origSend.apply(this, args);
  };
})();
`;

  const contentJs = `(() => {
  if (window.__vaultDeskContentLoaded) return;
  window.__vaultDeskContentLoaded = true;

  let lastNotifiedTicketId = null;
  let observedMessagesUrlTemplate = '';
  const MSG_TEMPLATE_STORAGE_KEY = 'vdMessagesTemplate_' + window.location.hostname;
  chrome.storage.local
    .get([MSG_TEMPLATE_STORAGE_KEY])
    .then((s) => {
      if (s && typeof s[MSG_TEMPLATE_STORAGE_KEY] === 'string' && s[MSG_TEMPLATE_STORAGE_KEY]) {
        observedMessagesUrlTemplate = s[MSG_TEMPLATE_STORAGE_KEY];
      }
    })
    .catch(() => {});

  function stripHtmlEntities(text) {
    return text
      .replace(/<a\\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\\/a>/gi, (_m, href, label) => {
        const cleanLabel = String(label || '').replace(/<[^>]+>/g, '').trim();
        if (!cleanLabel || cleanLabel.includes(href)) return href;
        return cleanLabel + ' (' + href + ')';
      })
      .replace(/<br\\s*\\/?>/gi, '\\n')
      .replace(/<\\/p>\\s*<p[^>]*>/gi, '\\n')
      .replace(/<\\/li>\\s*<li[^>]*>/gi, '\\n')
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

  function cleanQuickReplyBody(text) {
    if (typeof text !== 'string') return '';
    return stripHtmlEntities(text)
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi, '[EMAIL]')
      .replace(/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g, '[IP]')
      .trim();
  }

  function classifyReplyCategory(title, body) {
    const lower = (title + ' ' + body).toLowerCase();
    if (/\\b(close|closing|loop back|trustpilot|anything else)\\b/.test(lower)) {
      return 'Follow-ups & Ticket Closures';
    }
    if (/\\b(refund|swap|payment|invoice|crypto|code 59|reseller|discount|paypal)\\b/.test(lower)) {
      return 'Billing, Payments & Reseller Inquiries';
    }
    if (/\\b(escalat|admin|dev|update|testing|ban form|ban report|hvci)\\b/.test(lower)) {
      return 'Escalations & Software Updates';
    }
    if (/\\b(loader|spoofer|menu|error|0x|dcontrol|sordum|anydesk|rustdesk|vbs|fix|download|pc|frost|spectrum|crimson|serenity)\\b/.test(lower)) {
      return 'Troubleshooting & Intake';
    }
    return 'Custom Team Macro';
  }

  function normalizePanelReplies(rawList, endpoint) {
    const seen = new Set();
    const out = [];
    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i];
      if (!item || typeof item !== 'object') continue;
      const rawTitle = String(item.title ?? item.scenario ?? item.name ?? item.shortcut ?? '').trim();
      const rawBody = String(item.content ?? item.reply ?? item.body ?? item.message ?? item.text ?? '').trim();
      const scenario = stripHtmlEntities(rawTitle).slice(0, 120);
      const reply = cleanQuickReplyBody(rawBody).slice(0, 1500);
      if (scenario.length < 2 || reply.length < 4) continue;
      const key = scenario.toLowerCase() + '::' + reply.slice(0, 60).toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        id: 'panel-' + (item.id ? String(item.id).replace(/[^a-zA-Z0-9_-]/g, '') : String(i + 1)),
        category: classifyReplyCategory(scenario, reply),
        scenario,
        subtitle: item.shortcut ? 'Panel shortcut: ' + String(item.shortcut).slice(0, 60) : 'Saved Support Panel Quick Reply (⚡)',
        reply,
        source: endpoint ? 'Support Panel Quick Replies (' + String(endpoint).slice(0, 60) + ')' : 'Support Panel Quick Replies (⚡)',
      });
    }
    return out.slice(0, 150);
  }

  async function saveCapturedPanelReplies(rawList, endpoint) {
    const normalized = normalizePanelReplies(rawList, endpoint);
    if (normalized.length === 0) return [];
    const existing = await chrome.storage.local.get(['panelQuickReplies', 'panelQuickRepliesMeta']);
    const prev = Array.isArray(existing.panelQuickReplies) ? existing.panelQuickReplies : [];
    if (endpoint === 'dom-popover' && prev.length >= normalized.length) {
      return prev;
    }
    const meta = {
      updatedAt: new Date().toISOString(),
      endpoint: endpoint || 'auto-captured',
      count: normalized.length,
    };
    await chrome.storage.local.set({
      panelQuickReplies: normalized,
      panelQuickRepliesMeta: meta,
    });
    chrome.runtime.sendMessage({
      type: 'PANEL_REPLIES_CAPTURED',
      count: normalized.length,
      endpoint: meta.endpoint,
    }).catch(() => {});
    return normalized;
  }

  // Receive passive quick reply & ticket messages endpoint captures from page-hook.js (MAIN world)
  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== window.location.origin) return;
    const data = event.data;
    if (!data || data.source !== 'VAULTDESK_PAGE_HOOK') return;
    if (data.type === 'QUICK_REPLIES_CAPTURED' && Array.isArray(data.replies) && data.replies.length > 0) {
      saveCapturedPanelReplies(data.replies, data.endpoint || 'panel-api').catch(() => {});
      return;
    }
    if (data.type === 'TICKET_MESSAGES_ENDPOINT_OBSERVED' && typeof data.template === 'string' && data.template.includes('{id}')) {
      observedMessagesUrlTemplate = data.template;
      chrome.storage.local.set({ [MSG_TEMPLATE_STORAGE_KEY]: data.template }).catch(() => {});
    }
  });

  function extractQuickReplyArrayFromApi(node, depth) {
    if (!node || depth > 4) return null;
    if (Array.isArray(node)) {
      if (node.length >= 1) {
        const matches = node.filter((item) => {
          if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
          if ('ticket_id' in item || 'sender_id' in item || 'invoice_id' in item) return false;
          const t = item.title ?? item.name ?? item.shortcut ?? item.label ?? item.scenario;
          const b = item.content ?? item.body ?? item.message ?? item.text ?? item.reply ?? item.html;
          return typeof t === 'string' && t.trim().length >= 2 && typeof b === 'string' && b.trim().length >= 4;
        });
        if (matches.length >= 1) return matches;
      }
      return null;
    }
    if (typeof node === 'object') {
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        const found = extractQuickReplyArrayFromApi(node[keys[i]], depth + 1);
        if (found) return found;
      }
    }
    return null;
  }

  function scrapeOpenQuickRepliesPopover() {
    const searchInput = document.querySelector('input[placeholder*="replies" i], input[placeholder*="quick" i], input[placeholder*="canned" i]');
    if (!searchInput) return [];
    let container = searchInput.parentElement;
    for (let i = 0; i < 5 && container && container.parentElement; i++) {
      if (container.querySelectorAll('button, [role="option"], [role="menuitem"], li').length >= 3) {
        break;
      }
      container = container.parentElement;
    }
    if (!container) return [];
    const rows = container.querySelectorAll('button, [role="option"], [role="menuitem"], li, div[tabindex]');
    const items = [];
    rows.forEach((row) => {
      const children = Array.from(row.children || []).filter((c) => (c.textContent || '').trim().length > 0);
      if (children.length >= 2) {
        const title = (children[0].textContent || '').trim();
        const body = (children[1].textContent || '').trim();
        if (title.length >= 2 && body.length >= 4 && !/^manage$/i.test(title)) {
          items.push({ title, content: body });
        }
      }
    });
    return items;
  }

  async function probePanelQuickReplies() {
    const candidateEndpoints = [
      '/api/tickets/canned',
      '/api/quick-replies',
      '/api/quick-replies?page_size=200',
      '/api/canned-responses',
      '/api/saved-replies',
      '/api/replies',
      '/api/macros',
      '/api/templates',
      '/api/tickets/quick-replies',
      '/api/support/quick-replies',
    ];
    for (let i = 0; i < candidateEndpoints.length; i++) {
      const url = candidateEndpoints[i];
      try {
        const res = await fetch(url, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) continue;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('json')) continue;
        const json = await res.json();
        const list = extractQuickReplyArrayFromApi(json, 0);
        if (list && list.length > 0) {
          const saved = await saveCapturedPanelReplies(list, url);
          return { ok: true, count: saved.length, replies: saved, source: url };
        }
      } catch {
        // continue probing
      }
    }

    const stored = await chrome.storage.local.get(['panelQuickReplies', 'panelQuickRepliesMeta']);
    if (Array.isArray(stored.panelQuickReplies) && stored.panelQuickReplies.length > 0) {
      return {
        ok: true,
        count: stored.panelQuickReplies.length,
        replies: stored.panelQuickReplies,
        source: (stored.panelQuickRepliesMeta && stored.panelQuickRepliesMeta.endpoint) || 'cached',
      };
    }

    const domItems = scrapeOpenQuickRepliesPopover();
    if (domItems.length > 0) {
      const saved = await saveCapturedPanelReplies(domItems, 'dom-popover');
      return { ok: true, count: saved.length, replies: saved, source: 'dom-popover' };
    }

    return {
      ok: false,
      count: 0,
      replies: [],
      error: 'Click the ⚡ thunder icon (or Manage) on your support panel once so VaultDesk can auto-capture all saved replies.',
    };
  }

  function isSystemNoiseMessage(text) {
    return /^\\S+\\s+(?:closed|reopened)\\s+this\\s+ticket\\b/i.test(text);
  }

  function detectActiveTicketId() {
    const urlMatch = window.location.href.match(/(?:tickets?\\/|ticket(?:_id)?=)(\\d{4,7})\\b/i);
    if (urlMatch) return urlMatch[1];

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

  async function detectLatestTicketId() {
    const active = detectActiveTicketId();
    if (active) return Number(active);
    try {
      const res = await fetch('/api/tickets?page_size=25', {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return null;
      const json = await res.json();
      const rows =
        (json && json.data && Array.isArray(json.data.tickets) && json.data.tickets) ||
        (json && Array.isArray(json.data) && json.data) ||
        (json && Array.isArray(json.tickets) && json.tickets) ||
        [];
      let maxId = 0;
      for (let i = 0; i < rows.length; i++) {
        const id = Number(rows[i] && (rows[i].ticket_id || rows[i].id));
        if (Number.isFinite(id) && id > maxId) maxId = id;
      }
      return maxId > 0 ? maxId : null;
    } catch {
      return null;
    }
  }

  function getRawMessageText(m) {
    if (!m || typeof m !== 'object') return '';
    const val = m.message ?? m.content ?? m.text ?? m.body ?? m.msg ?? m.html ?? '';
    return typeof val === 'string' ? val : '';
  }

  function extractRawMessagesArray(node, depth) {
    if (!node || depth > 3) return [];
    if (Array.isArray(node)) {
      const valid = node.filter((m) => {
        if (!m || typeof m !== 'object' || Array.isArray(m)) return false;
        if ('status' in m && 'topic' in m) return false;
        return getRawMessageText(m).trim().length > 0;
      });
      return valid.length > 0 ? valid : [];
    }
    if (typeof node === 'object') {
      const preferredKeys = [
        'messages',
        'cv_ticket_messages',
        'cv_messages',
        'ticket_messages',
        'chats',
        'comments',
        'replies',
        'items',
        'rows',
        'data',
      ];
      for (let i = 0; i < preferredKeys.length; i++) {
        const key = preferredKeys[i];
        if (node[key]) {
          const found = extractRawMessagesArray(node[key], depth + 1);
          if (found.length > 0) return found;
        }
      }
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (preferredKeys.includes(key) || /note|order|invoice|balance|product|department/i.test(key)) {
          continue;
        }
        const val = node[key];
        if (Array.isArray(val) && val.length > 0) {
          const found = extractRawMessagesArray(val, depth + 1);
          if (found.length > 0) return found;
        }
      }
    }
    return [];
  }

  async function fetchTicketMessagesFallback(ticketId) {
    const encId = encodeURIComponent(ticketId);
    const candidates = [];
    if (observedMessagesUrlTemplate && observedMessagesUrlTemplate.includes('{id}')) {
      const observedUrl = observedMessagesUrlTemplate.replace('{id}', encId);
      if (observedUrl !== '/api/tickets/' + encId) {
        candidates.push({ template: observedMessagesUrlTemplate, url: observedUrl });
      }
    }
    const defaults = [
      '/api/tickets/{id}/messages?page=1&page_size=100',
      '/api/tickets/{id}/messages?page=1&limit=100',
      '/api/tickets/{id}/messages?page=1',
      '/api/tickets/{id}/messages',
      '/api/tickets/{id}/chat',
      '/api/tickets/{id}/comments',
    ];
    for (let i = 0; i < defaults.length; i++) {
      const tpl = defaults[i];
      if (!candidates.some((c) => c.template === tpl)) {
        candidates.push({ template: tpl, url: tpl.replace('{id}', encId) });
      }
    }

    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      try {
        const res = await fetch(c.url, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) continue;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('json')) continue;
        const json = await res.json().catch(() => null);
        const found = extractRawMessagesArray(json, 0);
        if (found.length > 0) {
          if (observedMessagesUrlTemplate !== c.template) {
            observedMessagesUrlTemplate = c.template;
            chrome.storage.local.set({ [MSG_TEMPLATE_STORAGE_KEY]: c.template }).catch(() => {});
          }
          return found;
        }
      } catch {
        // try next candidate endpoint
      }
    }
    return [];
  }

  function normalizeTicketMessages(rawMessages, customerUserId, maxChars) {
    const out = [];
    for (let i = 0; i < rawMessages.length; i++) {
      const m = rawMessages[i];
      const rawText = getRawMessageText(m);
      if (!rawText) continue;
      if (m.is_internal === true || m.internal === true || m.type === 'internal') continue;
      const senderId =
        m.sender_id != null
          ? String(m.sender_id)
          : m.user_id != null
            ? String(m.user_id)
            : m.author_id != null
              ? String(m.author_id)
              : '';
      const roleStr = String(m.role || m.sender_role || m.sender_type || '').toLowerCase();
      let isCustomer = false;
      if (
        m.is_staff === true ||
        m.is_admin === true ||
        m.is_agent === true ||
        m.from_staff === true ||
        roleStr === 'staff' ||
        roleStr === 'agent' ||
        roleStr === 'admin' ||
        roleStr === 'support'
      ) {
        isCustomer = false;
      } else if (
        (customerUserId && senderId && senderId === customerUserId) ||
        m.is_customer === true ||
        roleStr === 'customer' ||
        roleStr === 'user' ||
        roleStr === 'client' ||
        m.is_staff === false
      ) {
        isCustomer = true;
      } else if (customerUserId && senderId && senderId !== customerUserId) {
        isCustomer = false;
      }
      const cleanText = redactSensitiveText(rawText);
      if (!cleanText || isSystemNoiseMessage(cleanText)) continue;
      out.push({
        role: isCustomer ? 'customer' : 'agent',
        text: maxChars ? cleanText.slice(0, maxChars) : cleanText,
        created_at: m.created_at || m.timestamp || m.sent_at || null,
      });
    }
    return out;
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

    const customerUserId =
      ticket &&
      ticket.cv_users_cv_tickets_ticket_userTocv_users &&
      ticket.cv_users_cv_tickets_ticket_userTocv_users.user_id != null
        ? String(ticket.cv_users_cv_tickets_ticket_userTocv_users.user_id)
        : ticket && ticket.ticket_user != null
          ? String(ticket.ticket_user)
          : ticket && ticket.user_id != null
            ? String(ticket.user_id)
            : null;

    let rawMessages = extractRawMessagesArray(payload, 0);
    if (rawMessages.length === 0 && ticket && ticket !== payload) {
      rawMessages = extractRawMessagesArray(ticket, 0);
    }
    if (rawMessages.length === 0) {
      rawMessages = await fetchTicketMessagesFallback(ticketId);
    }

    const department =
      (ticket && ticket.cv_departments && ticket.cv_departments.title) ||
      (ticket && ticket.department) ||
      '';

    const product =
      (ticket && ticket.cv_products && (ticket.cv_products.title || ticket.cv_products.name)) ||
      (ticket && ticket.product) ||
      '';

    const messages = normalizeTicketMessages(rawMessages, customerUserId, 700)
      .map((m) => ({ role: m.role, text: m.text }))
      .slice(-14);

    if (messages.length === 0 && ticket && typeof ticket.description === 'string' && ticket.description.trim()) {
      messages.push({
        role: 'customer',
        text: redactSensitiveText(ticket.description).slice(0, 700),
      });
    }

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

  async function fetchTicketForBulkExport(ticketId, opts) {
    try {
      const res = await fetch('/api/tickets/' + encodeURIComponent(ticketId), {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        return { ok: true, skipped: true };
      }
      const json = await res.json().catch(() => null);
      const payload = json && json.data ? json.data : json;
      const ticket =
        payload && payload.ticket
          ? payload.ticket
          : payload && typeof payload === 'object' && ('ticket_id' in payload || 'id' in payload || 'topic' in payload)
            ? payload
            : null;
      if (!ticket || typeof ticket !== 'object') {
        return { ok: true, skipped: true };
      }

      const isClosed = Boolean(ticket.closed) || String(ticket.status || '').toLowerCase() === 'closed';
      const hasStaff = Boolean(ticket.has_staff_response);
      if (opts && opts.onlyStaffResponse && !hasStaff) {
        return { ok: true, skipped: true };
      }
      if (opts && opts.closedOnly && !isClosed) {
        return { ok: true, skipped: true };
      }

      const customerUserId =
        ticket.cv_users_cv_tickets_ticket_userTocv_users &&
        ticket.cv_users_cv_tickets_ticket_userTocv_users.user_id != null
          ? String(ticket.cv_users_cv_tickets_ticket_userTocv_users.user_id)
          : ticket.ticket_user != null
            ? String(ticket.ticket_user)
            : ticket.user_id != null
              ? String(ticket.user_id)
              : null;

      let rawMessages = extractRawMessagesArray(payload, 0);
      if (rawMessages.length === 0 && ticket !== payload) {
        rawMessages = extractRawMessagesArray(ticket, 0);
      }
      if (rawMessages.length === 0) {
        rawMessages = await fetchTicketMessagesFallback(ticketId);
      }

      const messages = normalizeTicketMessages(rawMessages, customerUserId, 0);
      if (messages.length === 0 && typeof ticket.description === 'string' && ticket.description.trim()) {
        const descText = redactSensitiveText(ticket.description);
        if (descText) {
          messages.push({ role: 'customer', text: descText, created_at: ticket.created_at || null });
        }
      }

      let internalNotes = [];
      if (opts && opts.includeNotes) {
        try {
          const nRes = await fetch('/api/tickets/' + encodeURIComponent(ticketId) + '/notes?page=1', {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: 'application/json' },
          });
          if (nRes.ok) {
            const nJson = await nRes.json().catch(() => null);
            const rawNotes =
              (nJson && nJson.data && Array.isArray(nJson.data.notes) && nJson.data.notes) ||
              (nJson && Array.isArray(nJson.data) && nJson.data) ||
              (nJson && Array.isArray(nJson.notes) && nJson.notes) ||
              [];
            internalNotes = rawNotes
              .map((n) => redactSensitiveText(String((n && (n.note || n.content || n.message || n.text)) || '')))
              .filter((t) => t.length > 0);
          }
        } catch {
          // ignore notes fetch failure
        }
      }

      return {
        ok: true,
        skipped: false,
        record: {
          ticket_id: Number(ticket.ticket_id || ticket.id || ticketId),
          status: String(ticket.status || ''),
          closed: isClosed,
          has_staff_response: hasStaff,
          department: String((ticket.cv_departments && ticket.cv_departments.title) || ticket.department || ''),
          product: String((ticket.cv_products && (ticket.cv_products.title || ticket.cv_products.name)) || ticket.product || ''),
          topic: redactSensitiveText(String(ticket.topic || '')),
          problem_type: String(ticket.problem_type || ''),
          created_at: ticket.created_at || null,
          messages,
          internal_notes: internalNotes,
        },
      };
    } catch {
      return { ok: true, skipped: true };
    }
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

    if (msg.type === 'GET_LATEST_TICKET_ID') {
      (async () => {
        const latestId = await detectLatestTicketId();
        sendResponse({ ok: Boolean(latestId), ticketId: latestId });
      })();
      return true;
    }

    if (msg.type === 'EXPORT_SINGLE_TICKET') {
      (async () => {
        const result = await fetchTicketForBulkExport(msg.ticketId, msg.options || {});
        sendResponse(result);
      })();
      return true;
    }

    if (msg.type === 'SYNC_PANEL_REPLIES') {
      (async () => {
        try {
          const result = await probePanelQuickReplies();
          sendResponse(result);
        } catch (err) {
          sendResponse({ ok: false, count: 0, replies: [], error: err instanceof Error ? err.message : String(err) });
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
    <div id="live-shell-wrap" class="live-shell-wrap hidden">
      <iframe
        id="live-panel-frame"
        class="live-panel-frame"
        title="VaultDesk Live Copilot"
        allow="clipboard-write"
      ></iframe>
    </div>

    <div id="local-fallback-shell" class="local-fallback-shell">
      <div id="live-mode-bar" class="live-mode-bar">
        <span id="live-mode-text">Connecting to live auto-updating UI...</span>
        <button id="btn-retry-live" class="btn-subtle" type="button">Retry Live</button>
      </div>
    <header class="topbar">
      <div class="brand">
        <span class="brand-name">VaultDesk</span>
        <span class="brand-tag">v2.0.1</span>
      </div>
      <nav class="tabs" role="tablist">
        <button id="tab-assist" class="tab active" type="button">Assist</button>
        <button id="tab-macros" class="tab" type="button">Macros</button>
        <button id="tab-export" class="tab" type="button">Export</button>
        <button id="tab-notes" class="tab" type="button">Notes</button>
        <button id="tab-settings" class="tab" type="button">Settings</button>
      </nav>
    </header>

    <main id="view-assist" class="view">
      <section class="card ticket-card">
        <div class="ticket-row">
          <div>
            <div id="ticket-title" class="ticket-id">No ticket detected</div>
            <div id="ticket-meta" class="muted">Open any ticket on ${panelDomainsLabel}</div>
            <div id="macros-indicator" class="muted accent-note"></div>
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

    <main id="view-macros" class="view hidden">
      <section class="card">
        <div class="ticket-row">
          <div>
            <h2 class="section-title">Panel Quick Replies (⚡)</h2>
            <p id="macros-summary" class="muted">0 panel macros captured yet.</p>
          </div>
          <button id="btn-sync-macros" class="btn-subtle" type="button">Sync Panel</button>
        </div>
        <p class="muted">
          Click Sync Panel (reads /api/tickets/canned) or press the ⚡ thunder icon on your support panel once to auto-capture all saved replies.
        </p>
        <div class="btn-row">
          <button id="btn-export-macros" class="btn-primary" type="button">Export (.json)</button>
          <button id="btn-copy-macros" class="btn-subtle" type="button">Copy JSON</button>
        </div>
        <div id="macros-status" class="muted"></div>
        <input id="macros-search" type="text" placeholder="Search synced panel replies..." />
      </section>
      <div id="macros-list" class="results"></div>
    </main>

    <main id="view-export" class="view hidden">
      <section class="card">
        <h2 class="section-title">Bulk Ticket Capture (Redacted JSON)</h2>
        <p class="muted">
          Scans recent tickets backwards from your active support panel tab, redacts emails, IPs, license keys &amp; remote IDs locally, and downloads one clean training JSON file.
        </p>
        <label class="field-label" for="export-start-id">Start Ticket ID (leave blank for latest)</label>
        <input id="export-start-id" type="text" placeholder="e.g. 23401 (auto-detects if blank)" />

        <label class="field-label" for="export-count">How many tickets to scan backwards</label>
        <input id="export-count" type="number" min="1" max="1000" value="200" />

        <label class="toggle">
          <input id="export-only-staff" type="checkbox" checked />
          <span>Only tickets with staff response</span>
        </label>
        <label class="toggle">
          <input id="export-closed-only" type="checkbox" />
          <span>Closed tickets only</span>
        </label>
        <label class="toggle">
          <input id="export-include-notes" type="checkbox" checked />
          <span>Include internal agent notes</span>
        </label>

        <div class="btn-row">
          <button id="btn-export-tickets" class="btn-primary" type="button">Export Redacted JSON</button>
          <button id="btn-stop-export" class="btn-subtle hidden" type="button">Stop &amp; Save</button>
        </div>
        <div id="export-progress-wrap" class="progress-wrap hidden">
          <div id="export-progress-bar" class="progress-bar"></div>
        </div>
        <div id="export-status" class="muted"></div>
      </section>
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
        <p class="muted">Points to your VaultDesk server. If using an AI Studio preview URL, keep one VaultDesk tab open in Chrome so the Copilot can relay securely.</p>
        <label class="field-label" for="input-server-url">VaultDesk Server URL</label>
        <input id="input-server-url" type="url" placeholder="${vaultDeskOrigin}" />
        <div class="btn-row">
          <button id="btn-save-settings" class="btn-primary" type="button">Save URL</button>
          <button id="btn-test-conn" class="btn-subtle" type="button">Test Connection</button>
          <button id="btn-open-vd" class="btn-subtle" type="button">Open VaultDesk Tab</button>
        </div>
        <div id="settings-status" class="muted"></div>
      </section>
    </main>
    </div>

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
  --emerald-bg: rgba(16, 185, 129, 0.14);
  --emerald-border: rgba(16, 185, 129, 0.4);
  --emerald-text: #a7f3d0;
  --amber-bg: rgba(245, 158, 11, 0.14);
  --amber-border: rgba(245, 158, 11, 0.45);
  --amber-text: #fde68a;
  --rose-bg: rgba(244, 63, 94, 0.14);
  --rose-text: #fda4af;
}

* { box-sizing: border-box; }
html, body { height: 100%; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  font-size: 13px;
  line-height: 1.45;
}
.live-shell-wrap {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  background: var(--bg);
  z-index: 20;
}
.live-panel-frame {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}
.live-mode-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 12px;
  background: #0b1220;
  border-bottom: 1px solid var(--border);
  font-size: 11px;
  color: var(--muted);
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 9px 10px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.brand { display: flex; align-items: baseline; gap: 4px; shrink: 0; }
.brand-name { font-weight: 700; font-size: 13px; letter-spacing: -0.02em; }
.brand-tag { font-size: 10px; color: #38bdf8; font-weight: 600; }

.tabs { display: flex; gap: 2px; flex-wrap: nowrap; }
.tab {
  background: transparent;
  color: var(--muted);
  border: 1px solid transparent;
  padding: 4px 6px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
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
.card.closure-ready {
  background: var(--emerald-bg);
  border-color: var(--emerald-border);
}
.card.closure-hold {
  background: var(--amber-bg);
  border-color: var(--amber-border);
}

.ticket-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.ticket-id { font-weight: 700; font-size: 14px; }
.muted { color: var(--muted); font-size: 12px; margin: 0; }
.accent-note { color: #38bdf8; font-size: 11px; margin-top: 2px; }
.section-title { margin: 0; font-size: 13px; font-weight: 700; }
.closure-title-ready { color: var(--emerald-text); }
.closure-title-hold { color: var(--amber-text); }
.field-label { font-size: 11px; color: var(--muted); font-weight: 600; }

input[type="text"], input[type="url"], input[type="number"], textarea {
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
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.banner.error { background: var(--rose-bg); color: var(--rose-text); border-color: rgba(244,63,94,0.4); }
.banner.warn { background: var(--amber-bg); color: var(--amber-text); border-color: var(--amber-border); }

.progress-wrap {
  width: 100%;
  height: 7px;
  background: var(--surface-2);
  border-radius: 999px;
  overflow: hidden;
  border: 1px solid var(--border);
}
.progress-bar {
  height: 100%;
  width: 0%;
  background: var(--accent);
  transition: width 120ms ease;
}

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
let cachedPanelReplies = [];
let exportCancelled = false;
let exportRunning = false;

const el = (id) => document.getElementById(id);

function setBanner(text, kind, actionLabel, onAction) {
  const box = el('status-banner');
  box.replaceChildren();
  if (!text) {
    box.className = 'banner hidden';
    return;
  }
  box.className = 'banner' + (kind ? ' ' + kind : '');
  const span = document.createElement('span');
  span.textContent = text;
  box.appendChild(span);
  if (actionLabel && typeof onAction === 'function') {
    const row = document.createElement('div');
    row.className = 'btn-row';
    row.appendChild(makeButton(actionLabel, 'btn-subtle', onAction));
    box.appendChild(row);
  }
}

function switchTab(name) {
  ['assist', 'macros', 'export', 'notes', 'settings'].forEach((t) => {
    el('view-' + t).classList.toggle('hidden', t !== name);
    el('tab-' + t).classList.toggle('active', t === name);
  });
  if (name === 'notes') renderNotesList();
  if (name === 'macros') renderMacrosList();
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs && tabs[0] ? tabs[0] : null;
}

async function refreshMacrosState() {
  const stored = await chrome.storage.local.get(['panelQuickReplies', 'panelQuickRepliesMeta']);
  cachedPanelReplies = Array.isArray(stored.panelQuickReplies) ? stored.panelQuickReplies : [];
  const count = cachedPanelReplies.length;
  const ind = el('macros-indicator');
  if (ind) {
    ind.textContent = count > 0 ? count + ' panel ⚡ quick replies synced' : '';
  }
  const summary = el('macros-summary');
  if (summary) {
    const ep = stored.panelQuickRepliesMeta && stored.panelQuickRepliesMeta.endpoint
      ? ' · ' + stored.panelQuickRepliesMeta.endpoint
      : '';
    summary.textContent =
      count > 0
        ? count + ' panel quick replies captured' + ep
        : '0 panel quick replies captured yet.';
  }
}

async function syncPanelMacros() {
  const tab = await getActiveTab();
  const statusEl = el('macros-status');
  if (!tab || !tab.id) {
    statusEl.textContent = 'Switch to your ${panelDomainsLabel} tab first.';
    return;
  }
  statusEl.textContent = 'Checking support panel (/api/tickets/canned)...';
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: 'SYNC_PANEL_REPLIES' });
    await refreshMacrosState();
    renderMacrosList();
    if (res && res.ok) {
      statusEl.textContent = 'Synced ' + res.count + ' saved quick replies (' + (res.source || 'panel') + ').';
    } else {
      statusEl.textContent = (res && res.error) || 'Click the ⚡ thunder icon in the support panel once to auto-capture.';
    }
  } catch {
    statusEl.textContent = 'Open your ${panelDomainsLabel} support tab, then click Sync Panel or the ⚡ thunder icon once.';
  }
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
    if (!el('view-macros').classList.contains('hidden')) {
      renderMacrosList();
    }
    return activeTicket;
  } catch {
    el('ticket-title').textContent = 'Support panel not open';
    el('ticket-meta').textContent = 'Switch to your ${panelDomainsLabel} support tab and click Read Ticket.';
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

function downloadJsonFile(filename, dataObj) {
  const payload = JSON.stringify(dataObj, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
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

  if (data.closureCheck && data.closureCheck.suggestedClosureReply) {
    const ready = Boolean(data.closureCheck.canAskToClose);
    const card = document.createElement('section');
    card.className = 'card ' + (ready ? 'closure-ready' : 'closure-hold');

    const h = document.createElement('h3');
    h.className = 'section-title ' + (ready ? 'closure-title-ready' : 'closure-title-hold');
    h.textContent = ready
      ? 'Ticket Closure Check — Ask to Close Now'
      : 'Ticket Closure Check — Confirm Fix Before Closing';

    const reason = document.createElement('p');
    reason.className = 'muted';
    reason.textContent = data.closureCheck.reason || '';

    const box = document.createElement('div');
    box.className = 'reply-box';
    box.textContent = data.closureCheck.suggestedClosureReply;

    const actions = document.createElement('div');
    actions.className = 'btn-row';
    actions.append(
      makeButton('Insert Close Reply', 'btn-primary', (b) =>
        insertIntoChat(data.closureCheck.suggestedClosureReply, b)
      ),
      makeButton('Copy Close Reply', 'btn-subtle', (b) =>
        copyText(data.closureCheck.suggestedClosureReply, b)
      )
    );
    card.append(h, reason, box, actions);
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
  setBanner('Checking Live Notes, Shift Playbooks, Panel Quick Replies, and guide.cheatvault.net...');

  try {
    const ticket = await readTicketFromPage(forcedTicketId);
    const customMsg = el('agent-prompt').value.trim();
    if (!ticket && !customMsg) {
      setBanner('Open a ticket in your support panel or type a question above.', 'warn');
      return;
    }

    const stored = await chrome.storage.local.get(['shiftNotes', 'panelQuickReplies']);
    const savedNotes = Array.isArray(stored.shiftNotes) ? stored.shiftNotes : [];
    const panelReplies = Array.isArray(stored.panelQuickReplies) ? stored.panelQuickReplies : [];

    const response = await chrome.runtime.sendMessage({
      type: 'VAULTDESK_ASSIST',
      payload: {
        message: customMsg,
        ticketContext: ticket || undefined,
        activeNotes: savedNotes.length > 0 ? savedNotes : undefined,
        quickReplies: panelReplies.length > 0 ? panelReplies : undefined,
      },
    });

    if (!response || !response.ok) {
      if (response && response.needsTabOpen) {
        setBanner(
          response.error || 'Open your VaultDesk tab once, then retry.',
          'warn',
          'Open VaultDesk Tab',
          () => chrome.runtime.sendMessage({ type: 'OPEN_VAULTDESK_TAB', serverUrl: response.serverUrl })
        );
      } else {
        setBanner((response && response.error) || 'Failed to get assistance from VaultDesk.', 'error');
      }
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

async function runBulkTicketExport() {
  if (exportRunning) return;
  const tab = await getActiveTab();
  const statusEl = el('export-status');
  if (!tab || !tab.id) {
    statusEl.textContent = 'Switch to your ${panelDomainsLabel} support tab first.';
    return;
  }

  let startId = parseInt((el('export-start-id').value || '').replace(/[^0-9]/g, ''), 10);
  const scanCount = Math.min(1000, Math.max(1, parseInt(el('export-count').value || '200', 10) || 200));
  const opts = {
    onlyStaffResponse: el('export-only-staff').checked,
    closedOnly: el('export-closed-only').checked,
    includeNotes: el('export-include-notes').checked,
  };

  exportRunning = true;
  exportCancelled = false;
  el('btn-export-tickets').disabled = true;
  el('btn-stop-export').classList.remove('hidden');
  el('export-progress-wrap').classList.remove('hidden');
  el('export-progress-bar').style.width = '0%';

  try {
    if (!Number.isFinite(startId) || startId <= 0) {
      statusEl.textContent = 'Detecting latest ticket ID from your support panel...';
      const latestRes = await chrome.tabs.sendMessage(tab.id, { type: 'GET_LATEST_TICKET_ID' });
      if (!latestRes || !latestRes.ok || !latestRes.ticketId) {
        statusEl.textContent = 'Could not detect a ticket ID. Open any ticket or type a Start Ticket ID above.';
        return;
      }
      startId = Number(latestRes.ticketId);
      el('export-start-id').value = String(startId);
    }

    const exported = [];
    let totalMessages = 0;
    for (let i = 0; i < scanCount; i++) {
      if (exportCancelled) break;
      const currentId = startId - i;
      if (currentId <= 0) break;

      const pct = Math.round(((i + 1) / scanCount) * 100);
      el('export-progress-bar').style.width = pct + '%';
      statusEl.textContent =
        'Scanning #' +
        currentId +
        ' (' +
        (i + 1) +
        '/' +
        scanCount +
        ') · ' +
        exported.length +
        ' tickets · ' +
        totalMessages +
        ' msgs...';

      const res = await chrome.tabs
        .sendMessage(tab.id, {
          type: 'EXPORT_SINGLE_TICKET',
          ticketId: currentId,
          options: opts,
        })
        .catch(() => null);

      if (res && res.ok && !res.skipped && res.record) {
        exported.push(res.record);
        if (Array.isArray(res.record.messages)) {
          totalMessages += res.record.messages.length;
        }
      }

      // Small polite delay to avoid rate limits
      await new Promise((r) => setTimeout(r, 90));
    }

    if (exported.length === 0) {
      statusEl.textContent = 'Finished scanning ' + scanCount + ' tickets — 0 matched your filters.';
      return;
    }

    const filename = 'support-chats-' + startId + '-count-' + exported.length + '.json';
    downloadJsonFile(filename, {
      exportedAt: new Date().toISOString(),
      startTicketId: startId,
      scannedCount: scanCount,
      exportedCount: exported.length,
      totalMessages,
      tickets: exported,
    });
    statusEl.textContent =
      (exportCancelled ? 'Stopped early. ' : 'Done! ') +
      'Downloaded ' +
      filename +
      ' (' +
      exported.length +
      ' tickets, ' +
      totalMessages +
      ' chat messages).' +
      (totalMessages === 0
        ? ' Tip: click one ticket in the panel first so VaultDesk learns its messages endpoint.'
        : '');
  } catch (err) {
    statusEl.textContent =
      'Export error: ' + (err instanceof Error ? err.message : 'Make sure your support panel tab is active.');
  } finally {
    exportRunning = false;
    el('btn-export-tickets').disabled = false;
    el('btn-stop-export').classList.add('hidden');
  }
}

function scoreMacroForActiveTicket(macro, ticket) {
  if (!ticket) return 0;
  const ticketBlob = [
    ticket.product || '',
    ticket.topic || '',
    ...(Array.isArray(ticket.recentMessages) ? ticket.recentMessages.slice(-6).map((m) => m.text || '') : []),
  ]
    .join(' ')
    .toLowerCase();
  if (!ticketBlob.trim()) return 0;
  const title = (macro.scenario || '').toLowerCase();
  const body = (macro.reply || '').toLowerCase();
  let score = 0;

  if (/\\b(hwid|miss?\\s*match|reset\\s*hwid)\\b/.test(ticketBlob) && /\\b(hwid|reset|mismatch|spoofer)\\b/.test(title + ' ' + body)) {
    score += 30;
  }
  const prodMatch = ticketBlob.match(/\\b(0x1412|spectrum|frost|crimson|serenity|fluent|arkancore|aventus|krush)\\b/);
  if (prodMatch && (title + ' ' + body).includes(prodMatch[1])) {
    score += 25;
  }
  if (/\\b(refund|paypal|code\\s*59|invoice|payment|crypto)\\b/.test(ticketBlob) && /\\b(refund|paypal|code\\s*59|invoice|payment|crypto)\\b/.test(title + ' ' + body)) {
    score += 22;
  }
  const tokens = ticketBlob
    .replace(/[^a-z0-9\\s]/g, ' ')
    .split(/\\s+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'that', 'this', 'have', 'not', 'you', 'your', 'here', 'also', 'when', 'use'].includes(w));
  for (const t of tokens) {
    if (title.includes(t)) score += 7;
    else if (body.includes(t)) score += 2;
  }
  return score;
}

async function renderMacrosList() {
  await refreshMacrosState();
  const list = el('macros-list');
  list.replaceChildren();
  const q = (el('macros-search').value || '').trim().toLowerCase();
  const ranked = cachedPanelReplies
    .filter((r) => {
      if (!q) return true;
      return (
        (r.scenario || '').toLowerCase().includes(q) ||
        (r.reply || '').toLowerCase().includes(q) ||
        (r.category || '').toLowerCase().includes(q)
      );
    })
    .map((r) => ({ macro: r, score: scoreMacroForActiveTicket(r, activeTicket) }))
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) {
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent =
      cachedPanelReplies.length === 0
        ? 'No panel quick replies captured yet. Click Sync Panel above or click the ⚡ thunder icon in your support panel once.'
        : 'No synced macros match your search.';
    list.appendChild(p);
    return;
  }

  ranked.forEach(({ macro: r, score }) => {
    const card = document.createElement('section');
    card.className = score >= 12 ? 'card closure-ready' : 'card';
    const title = document.createElement('strong');
    title.textContent =
      score >= 12 && activeTicket && activeTicket.ticketId
        ? (r.scenario || 'Untitled macro') + '  ·  Relevant to #' + activeTicket.ticketId
        : r.scenario || 'Untitled macro';
    const meta = document.createElement('p');
    meta.className = 'muted';
    meta.textContent = r.category || 'Support Panel Macro';
    const body = document.createElement('div');
    body.className = 'reply-box';
    body.textContent = r.reply || '';
    const actions = document.createElement('div');
    actions.className = 'btn-row';
    actions.append(
      makeButton('Insert into Chat', 'btn-primary', (b) => insertIntoChat(r.reply || '', b)),
      makeButton('Copy', 'btn-subtle', (b) => copyText(r.reply || '', b))
    );
    card.append(title, meta, body, actions);
    list.appendChild(card);
  });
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
el('tab-macros').addEventListener('click', () => switchTab('macros'));
el('tab-export').addEventListener('click', () => switchTab('export'));
el('tab-notes').addEventListener('click', () => switchTab('notes'));
el('tab-settings').addEventListener('click', () => switchTab('settings'));
el('btn-refresh').addEventListener('click', () => readTicketFromPage());
el('btn-advise').addEventListener('click', () => runAssist());
el('btn-sync-macros').addEventListener('click', () => syncPanelMacros());
el('macros-search').addEventListener('input', () => renderMacrosList());
el('btn-export-tickets').addEventListener('click', () => runBulkTicketExport());
el('btn-stop-export').addEventListener('click', () => {
  exportCancelled = true;
});

el('btn-export-macros').addEventListener('click', () => {
  if (cachedPanelReplies.length === 0) {
    el('macros-status').textContent = 'No captured macros to export yet. Click Sync Panel or ⚡ first.';
    return;
  }
  downloadJsonFile('vaultdesk-panel-quick-replies.json', {
    exportedAt: new Date().toISOString(),
    count: cachedPanelReplies.length,
    replies: cachedPanelReplies,
  });
  el('macros-status').textContent =
    'Exported ' + cachedPanelReplies.length + ' quick replies. Import into VaultDesk Quick Replies tab or share with your team.';
});

el('btn-copy-macros').addEventListener('click', (e) => {
  if (cachedPanelReplies.length === 0) {
    el('macros-status').textContent = 'No captured macros to copy yet.';
    return;
  }
  const payload = JSON.stringify({ count: cachedPanelReplies.length, replies: cachedPanelReplies }, null, 2);
  copyText(payload, e.currentTarget);
});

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
    res && res.ok
      ? 'Connected to VaultDesk (' + res.base + (res.via ? ' via ' + res.via : '') + ')'
      : 'Connection failed: ' + ((res && res.error) || 'unreachable');
});

el('btn-open-vd').addEventListener('click', () => {
  const url = el('input-server-url').value.trim() || DEFAULT_SERVER_URL;
  chrome.runtime.sendMessage({ type: 'OPEN_VAULTDESK_TAB', serverUrl: url });
});

const SHELL_VERSION = '2.0.1';
const BRIDGE_CHANNEL = 'VAULTDESK_EXT_BRIDGE';
const BUILTIN_PANEL_DOMAINS = ${JSON.stringify(panelDomains)};
let liveModeActive = false;
let liveTargetOrigin = '';
let liveHandshakeTimer = null;

function postToLiveFrame(payload) {
  const frame = el('live-panel-frame');
  if (!frame || !frame.contentWindow || !liveTargetOrigin) return;
  frame.contentWindow.postMessage(
    Object.assign({ channel: BRIDGE_CHANNEL }, payload),
    liveTargetOrigin
  );
}

async function getAllPanelDomains() {
  const stored = await chrome.storage.local.get(['extraPanelDomains']);
  const extras = Array.isArray(stored.extraPanelDomains) ? stored.extraPanelDomains : [];
  return Array.from(new Set(BUILTIN_PANEL_DOMAINS.concat(extras)));
}

async function registerDynamicPanelDomain(rawDomain) {
  const domain = String(rawDomain || '')
    .trim()
    .replace(/^https?:\\/\\//i, '')
    .split('/')[0]
    .split(':')[0]
    .toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(domain)) {
    return { ok: false, error: 'Invalid domain name.' };
  }
  const origins = ['https://' + domain + '/*', 'https://*.' + domain + '/*'];
  const granted = await chrome.permissions.request({ origins });
  if (!granted) {
    return { ok: false, error: 'Browser permission was not granted for ' + domain + '.' };
  }
  const scriptBaseId = 'vd-dyn-' + domain.replace(/[^a-z0-9]/g, '-');
  try {
    await chrome.scripting.unregisterContentScripts({
      ids: [scriptBaseId + '-main', scriptBaseId + '-iso'],
    });
  } catch {
    // not previously registered
  }
  await chrome.scripting.registerContentScripts([
    {
      id: scriptBaseId + '-main',
      matches: origins,
      js: ['page-hook.js'],
      runAt: 'document_start',
      world: 'MAIN',
      persistAcrossSessions: true,
    },
    {
      id: scriptBaseId + '-iso',
      matches: origins,
      js: ['content.js'],
      runAt: 'document_idle',
      persistAcrossSessions: true,
    },
  ]);
  const allDomains = await getAllPanelDomains();
  if (!allDomains.includes(domain)) allDomains.push(domain);
  const extras = allDomains.filter((d) => !BUILTIN_PANEL_DOMAINS.includes(d));
  await chrome.storage.local.set({ extraPanelDomains: extras });
  return { ok: true, panelDomains: allDomains };
}

async function handleLiveBridgeRequest(action, payload) {
  if (action === 'READ_TICKET') {
    const tab = await getActiveTab();
    if (!tab || !tab.id) return { ok: false, error: 'No active support panel tab.' };
    try {
      return await chrome.tabs.sendMessage(tab.id, {
        type: 'GET_ACTIVE_TICKET',
        ticketId: payload && payload.ticketId ? String(payload.ticketId) : undefined,
      });
    } catch {
      return { ok: false, error: 'Switch to your cheatvault.net or skynox.pro support tab first.' };
    }
  }

  if (action === 'SYNC_MACROS') {
    const tab = await getActiveTab();
    if (!tab || !tab.id) return { ok: false, error: 'Switch to your support tab first.' };
    try {
      return await chrome.tabs.sendMessage(tab.id, {
        type: 'SYNC_PANEL_REPLIES',
        endpoints: payload && Array.isArray(payload.endpoints) ? payload.endpoints : undefined,
      });
    } catch {
      return { ok: false, error: 'Open your support panel tab and click Sync Panel or the ⚡ icon once.' };
    }
  }

  if (action === 'GET_STORED_MACROS') {
    const stored = await chrome.storage.local.get(['panelQuickReplies']);
    return { ok: true, items: Array.isArray(stored.panelQuickReplies) ? stored.panelQuickReplies : [] };
  }

  if (action === 'INSERT_REPLY') {
    const tab = await getActiveTab();
    if (!tab || !tab.id) return { ok: false, error: 'No active support tab.' };
    try {
      return await chrome.tabs.sendMessage(tab.id, {
        type: 'INSERT_REPLY',
        text: payload && typeof payload.text === 'string' ? payload.text : '',
      });
    } catch {
      return { ok: false, error: 'Open a support ticket tab before inserting a reply.' };
    }
  }

  if (action === 'GET_LATEST_TICKET_ID') {
    const tab = await getActiveTab();
    if (!tab || !tab.id) return { ok: false, error: 'Switch to your support tab first.' };
    try {
      const res = await chrome.tabs.sendMessage(tab.id, { type: 'GET_LATEST_TICKET_ID' });
      return { ok: Boolean(res && res.ok), latestId: res && res.ticketId ? res.ticketId : null };
    } catch {
      return { ok: false, error: 'Switch to your support panel tab first.' };
    }
  }

  if (action === 'EXPORT_SINGLE_TICKET') {
    const tab = await getActiveTab();
    if (!tab || !tab.id) return { ok: false, matched: false };
    try {
      const res = await chrome.tabs.sendMessage(tab.id, {
        type: 'EXPORT_SINGLE_TICKET',
        ticketId: payload && payload.ticketId,
        options: {
          onlyStaffResponse: Boolean(payload && payload.onlyStaffResponse),
          closedOnly: Boolean(payload && payload.closedOnly),
          includeNotes: Boolean(payload && payload.includeNotes),
        },
      });
      return {
        ok: Boolean(res && res.ok),
        matched: Boolean(res && res.ok && !res.skipped && res.record),
        record: res && res.record ? res.record : null,
      };
    } catch {
      return { ok: false, matched: false };
    }
  }

  if (action === 'GET_LOCAL_NOTES') {
    const stored = await chrome.storage.local.get(['shiftNotes']);
    return { ok: true, notes: Array.isArray(stored.shiftNotes) ? stored.shiftNotes : [] };
  }

  if (action === 'SAVE_LOCAL_NOTES') {
    const notes = payload && Array.isArray(payload.notes) ? payload.notes.slice(0, 40) : [];
    await chrome.storage.local.set({ shiftNotes: notes });
    return { ok: true };
  }

  if (action === 'SET_PREFS') {
    const updates = {};
    if (payload && typeof payload.autoAdvise === 'boolean') updates.autoAdvise = payload.autoAdvise;
    if (payload && typeof payload.vaultDeskUrl === 'string') {
      const cleaned = payload.vaultDeskUrl.trim().replace(/\\/+$/, '');
      if (/^https:\\/\\/.+|^http:\\/\\/(localhost|127\\.0\\.0\\.1)(:\\d+)?/.test(cleaned)) {
        updates.vaultDeskUrl = cleaned;
      }
    }
    if (Object.keys(updates).length > 0) {
      await chrome.storage.local.set(updates);
    }
    return { ok: true };
  }

  if (action === 'ADD_EXTRA_DOMAIN') {
    return registerDynamicPanelDomain(payload && payload.domain);
  }

  if (action === 'OPEN_FULL_VAULTDESK') {
    const stored = await chrome.storage.local.get(['vaultDeskUrl']);
    const url = (stored.vaultDeskUrl || DEFAULT_SERVER_URL).replace(/\\/+$/, '');
    await chrome.runtime.sendMessage({ type: 'OPEN_VAULTDESK_TAB', serverUrl: url });
    return { ok: true };
  }

  return { ok: false, error: 'Unsupported bridge action.' };
}

let lastBridgeInitPayload = null;

window.addEventListener('message', async (event) => {
  const frame = el('live-panel-frame');
  if (!frame || event.source !== frame.contentWindow) return;
  if (!liveTargetOrigin || event.origin !== liveTargetOrigin) return;
  const msg = event.data;
  if (!msg || typeof msg !== 'object' || msg.channel !== BRIDGE_CHANNEL) return;

  if (msg.type === 'PANEL_MOUNTED' && lastBridgeInitPayload) {
    postToLiveFrame(lastBridgeInitPayload);
    return;
  }

  if (msg.type === 'BRIDGE_ACK') {
    liveModeActive = true;
    if (liveHandshakeTimer) {
      clearTimeout(liveHandshakeTimer);
      liveHandshakeTimer = null;
    }
    el('live-shell-wrap').classList.remove('hidden');
    el('local-fallback-shell').classList.add('hidden');
    return;
  }

  if (msg.type === 'BRIDGE_REQUEST' && typeof msg.requestId === 'string') {
    try {
      const result = await handleLiveBridgeRequest(msg.action, msg.payload || {});
      postToLiveFrame({
        type: 'BRIDGE_RESPONSE',
        requestId: msg.requestId,
        result,
      });
    } catch (err) {
      postToLiveFrame({
        type: 'BRIDGE_RESPONSE',
        requestId: msg.requestId,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
});

async function startLiveSidePanel() {
  const stored = await chrome.storage.local.get(['vaultDeskUrl', 'autoAdvise']);
  const baseUrl = (stored.vaultDeskUrl || DEFAULT_SERVER_URL).trim().replace(/\\/+$/, '');
  const frame = el('live-panel-frame');
  if (!frame) return;

  try {
    liveTargetOrigin = new URL(baseUrl).origin;
  } catch {
    el('live-mode-text').textContent = 'Check VaultDesk Server URL in Settings.';
    return;
  }

  liveModeActive = false;
  el('live-mode-text').textContent = 'Connecting to VaultDesk live UI...';
  const panelDomainsList = await getAllPanelDomains();
  lastBridgeInitPayload = {
    type: 'BRIDGE_INIT',
    shellVersion: SHELL_VERSION,
    serverUrl: baseUrl,
    autoAdvise: Boolean(stored.autoAdvise),
    panelDomains: panelDomainsList,
  };

  frame.onload = () => {
    if (lastBridgeInitPayload) {
      postToLiveFrame(lastBridgeInitPayload);
    }
  };

  if (liveHandshakeTimer) clearTimeout(liveHandshakeTimer);
  liveHandshakeTimer = setTimeout(async () => {
    if (!liveModeActive) {
      el('live-shell-wrap').classList.add('hidden');
      el('local-fallback-shell').classList.remove('hidden');
      try {
        const health = await chrome.runtime.sendMessage({ type: 'VAULTDESK_HEALTH', serverUrl: baseUrl });
        if (health && health.ok) {
          el('live-mode-text').textContent =
            'Connected (' + (health.via === 'tab-relay' ? 'preview tab-relay' : 'direct') + ') · Live AI & Macros active';
          return;
        }
      } catch {
        // fall through
      }
      el('live-mode-text').textContent =
        'VaultDesk preview tab needed — open VaultDesk tab or click Retry Live.';
    }
  }, 4000);

  frame.src = baseUrl + '/extension-panel?mode=extension-panel&shell=' + encodeURIComponent(SHELL_VERSION);
}

el('btn-retry-live').addEventListener('click', () => {
  startLiveSidePanel();
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'PANEL_TICKET_PUSH' && msg.ticketId) {
    if (liveModeActive) {
      postToLiveFrame({ type: 'ACTIVE_TICKET_CHANGED', ticketId: String(msg.ticketId) });
      return;
    }
    readTicketFromPage(msg.ticketId).then(() => {
      if (el('chk-auto').checked) {
        runAssist(msg.ticketId);
      }
    });
  }
  if (msg && msg.type === 'PANEL_REPLIES_PUSH') {
    if (liveModeActive) {
      postToLiveFrame({ type: 'PANEL_MACROS_UPDATED' });
      return;
    }
    refreshMacrosState().then(() => {
      if (!el('view-macros').classList.contains('hidden')) {
        renderMacrosList();
      }
    });
  }
});

(async () => {
  const stored = await chrome.storage.local.get(['vaultDeskUrl', 'autoAdvise']);
  el('input-server-url').value = stored.vaultDeskUrl || DEFAULT_SERVER_URL;
  if (typeof stored.autoAdvise === 'boolean') {
    el('chk-auto').checked = stored.autoAdvise;
  }
  await startLiveSidePanel();
  await refreshMacrosState();
  await readTicketFromPage();
})();
`;

  const readmeTxt = `VaultDesk Agent Copilot v2.0 — Auto-Updating Chrome Extension (Manifest V3)
===========================================================================

Configured Support Panel Domains: ${panelDomains.map((d) => `https://${d}`).join(', ')}
Configured VaultDesk Server URL : ${vaultDeskOrigin}

WHY YOU ONLY INSTALL v2.0 ONCE
- Live Auto-Updating UI : The Side Panel loads its UI directly from VaultDesk (/extension-panel), so every new UI button, filter, tab, playbook, and macro improvement updates AUTOMATICALLY without re-downloading or reloading!
- Add New Domains In-App: Need to add a 3rd support domain later? Add it inside Settings -> Active Support Panel Domains (Chrome prompts once and registers it automatically).
- Automatic Fallback    : If the live frame cannot connect (for example, offline or preview sign-in), it seamlessly falls back to the built-in local Side Panel with tab-relay support.
- Dual Panel Built-In   : Ready out-of-the-box for both cheatvault.net/support and skynox.pro/support.

HOW TO INSTALL (ONE-TIME SETUP)
1. Unzip this folder somewhere permanent (e.g., Documents/vaultdesk-copilot).
2. Open Chrome and navigate to: chrome://extensions
3. Enable "Developer mode" (top-right toggle).
4. Click "Load unpacked" and select the unzipped folder (or click Reload once if replacing v1.x).
5. Open cheatvault.net/support or skynox.pro/support, click any ticket, and open VaultDesk Copilot!
   Tip: Deploy VaultDesk to Vercel (https://your-app.vercel.app) or Cloud Run and paste that URL in Settings -> VaultDesk Server URL for instant zero-tab auto-updating Live Mode.

PRIVACY & SECURITY GUARANTEES
- Your Gemini API key stays strictly on the VaultDesk server — never inside the extension.
- Strict origin verification on every message between the extension shell and the hosted VaultDesk panel.
- Before sending or exporting tickets, content.js strips raw HTML tags/system noise, drops invoices/orders/user profiles, and locally scrubs emails, IPs, hyphenated/hex license keys, NFA keys, and labeled or standalone RustDesk/AnyDesk IDs.
- "Insert into Chat" fills the reply box for your review and NEVER auto-sends messages.
`;

  return [
    {
      path: 'manifest.json',
      description: 'Manifest V3 permanent shell (v2.0.0) with cheatvault.net + skynox.pro permissions and optional_host_permissions for adding future domains without reinstalling',
      content: manifestJson,
    },
    {
      path: 'background.js',
      description: 'Service worker with direct fetch + automatic same-origin VaultDesk tab relay (fixes preview Failed to fetch)',
      content: backgroundJs,
    },
    {
      path: 'page-hook.js',
      description: 'Read-only MAIN-world observer that passively captures the panel ⚡ thunder-icon quick replies JSON when opened',
      content: pageHookJs,
    },
    {
      path: 'content.js',
      description: 'Detects active ticket #, syncs /api/tickets/canned, bulk-exports redacted tickets, redacts PII locally, and inserts replies',
      content: contentJs,
    },
    {
      path: 'sidepanel.html',
      description: 'Docked Side Panel layout (Assist, Macros, Export, Notes, and Server Settings tabs)',
      content: sidepanelHtml,
    },
    {
      path: 'sidepanel.css',
      description: 'High-contrast dark Side Panel theme with Ticket Closure Check highlights, Macros browser, and Export progress bar',
      content: sidepanelCss,
    },
    {
      path: 'sidepanel.js',
      description: 'Safe DOM-builder UI logic (zero innerHTML) with Assist, ⚡ Macros, Bulk Ticket Export, and /add-note',
      content: sidepanelJs,
    },
    {
      path: 'README.txt',
      description: 'All-in-one v1.3 setup, ⚡ Quick Replies, Bulk Ticket Capture, and privacy overview',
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
