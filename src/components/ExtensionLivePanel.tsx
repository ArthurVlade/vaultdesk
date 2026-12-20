import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Zap,
} from 'lucide-react';
import type { LiveNote, StructuredAssistResponse, TicketContext } from '../types/helpdesk';
import { isSafeHttpUrl } from '../utils/validation';

const BRIDGE_CHANNEL = 'VAULTDESK_EXT_BRIDGE';
const CHROME_EXT_ORIGIN_REGEX = /^chrome-extension:\/\/[a-z]{32}$/;
const LIVE_UI_VERSION = '2026.12.19-live-9';

type PanelTab = 'assist' | 'macros' | 'export' | 'notes' | 'settings';

interface PanelQuickReplyItem {
  id: string;
  category: string;
  scenario: string;
  reply: string;
  source: string;
}

interface ExportedTicketRecord {
  ticket_id: number;
  status?: string;
  closed?: boolean;
  department?: string;
  product?: string;
  topic?: string;
  problem_type?: string;
  has_staff_response?: boolean;
  messages: { role: string; text: string; created_at?: unknown }[];
  notes?: { text: string; created_at?: unknown }[];
}

interface ExtensionMeta {
  shellVersion: string;
  minShellVersion: string;
  liveUiVersion: string;
  supportedPanels: string[];
  cannedEndpoints: string[];
}

interface PendingBridgeCall {
  resolve: (value: Record<string, unknown>) => void;
  reject: (err: Error) => void;
  timer: number;
}

function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

export function ExtensionLivePanel() {
  const [activeTab, setActiveTab] = useState<PanelTab>('assist');
  const [bridgeConnected, setBridgeConnected] = useState(false);
  const [shellVersion, setShellVersion] = useState('2.0.0');
  const [serverUrlSetting, setServerUrlSetting] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : ''
  );
  const [panelDomains, setPanelDomains] = useState<string[]>(['cheatvault.net', 'skynox.pro']);
  const [extraDomainInput, setExtraDomainInput] = useState('');
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [meta, setMeta] = useState<ExtensionMeta | null>(null);

  // Assist state
  const [activeTicket, setActiveTicket] = useState<TicketContext | null>(null);
  const [ticketMetaText, setTicketMetaText] = useState(
    'Open any ticket on cheatvault.net or skynox.pro'
  );
  const [autoAdvise, setAutoAdvise] = useState(false);
  const [agentPrompt, setAgentPrompt] = useState('');
  const [assistLoading, setAssistLoading] = useState(false);
  const [assistResult, setAssistResult] = useState<StructuredAssistResponse | null>(null);
  const [banner, setBanner] = useState<{ text: string; tone: 'info' | 'warn' | 'error' } | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Macros state
  const [panelMacros, setPanelMacros] = useState<PanelQuickReplyItem[]>([]);
  const [macroSearch, setMacroSearch] = useState('');
  const [macrosStatus, setMacrosStatus] = useState(
    'Click Sync Panel or press the ⚡ thunder icon in your support panel.'
  );

  // Bulk export state
  const [exportStartId, setExportStartId] = useState('');
  const [exportCount, setExportCount] = useState('200');
  const [exportOnlyStaff, setExportOnlyStaff] = useState(true);
  const [exportClosedOnly, setExportClosedOnly] = useState(false);
  const [exportIncludeNotes, setExportIncludeNotes] = useState(true);
  const [exportRunning, setExportRunning] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState(
    'Ready — open any cheatvault.net or skynox.pro support tab first.'
  );
  const exportCancelRef = useRef(false);

  // Local Shift Notes state
  const [localNotes, setLocalNotes] = useState<LiveNote[]>([]);
  const [noteTopic, setNoteTopic] = useState('');
  const [noteIssue, setNoteIssue] = useState('');
  const [noteFix, setNoteFix] = useState('');
  const [noteSavedMsg, setNoteSavedMsg] = useState<string | null>(null);

  // Bridge refs (strictly scoped to verified chrome-extension://<32-char-id> origin)
  const extOriginRef = useRef<string | null>(null);
  const pendingCallsRef = useRef<Map<string, PendingBridgeCall>>(new Map());
  const autoAdviseRef = useRef(autoAdvise);
  const assistLoadingRef = useRef(assistLoading);
  const lastAutoTicketRef = useRef<string | null>(null);

  useEffect(() => {
    autoAdviseRef.current = autoAdvise;
  }, [autoAdvise]);

  useEffect(() => {
    assistLoadingRef.current = assistLoading;
  }, [assistLoading]);

  const callBridge = useCallback(
    (action: string, payload: Record<string, unknown> = {}, timeoutMs = 15000) => {
      return new Promise<Record<string, unknown>>((resolve, reject) => {
        const targetOrigin = extOriginRef.current;
        if (!targetOrigin || !CHROME_EXT_ORIGIN_REGEX.test(targetOrigin) || window.parent === window) {
          reject(new Error('Extension bridge not connected. Open inside the Chrome Side Panel.'));
          return;
        }
        const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        const timer = window.setTimeout(() => {
          pendingCallsRef.current.delete(requestId);
          reject(new Error(`Bridge timeout for ${action}`));
        }, timeoutMs);

        pendingCallsRef.current.set(requestId, { resolve, reject, timer });
        window.parent.postMessage(
          {
            channel: BRIDGE_CHANNEL,
            type: 'BRIDGE_REQUEST',
            requestId,
            action,
            payload,
          },
          targetOrigin
        );
      });
    },
    []
  );

  // Fetch live server metadata & silently warm the Vercel function + guide sitemap cache
  useEffect(() => {
    fetch('/api/extension/meta', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ExtensionMeta | null) => {
        if (data && data.shellVersion) {
          setMeta(data);
        }
      })
      .catch(() => {
        // non-blocking
      });
    fetch('/api/guides/index', { credentials: 'same-origin' }).catch(() => {
      // non-blocking warm-up so Advise Me hits a warm serverless container & sitemap cache
    });
  }, []);

  const refreshMacrosFromBridge = useCallback(async () => {
    try {
      const res = await callBridge('GET_STORED_MACROS');
      const items = Array.isArray(res.items) ? (res.items as PanelQuickReplyItem[]) : [];
      setPanelMacros(items);
      if (items.length > 0) {
        setMacrosStatus(`Loaded ${items.length} saved panel quick replies.`);
      }
    } catch {
      // ignore if bridge not connected
    }
  }, [callBridge]);

  const refreshNotesFromBridge = useCallback(async () => {
    try {
      const res = await callBridge('GET_LOCAL_NOTES');
      const notes = Array.isArray(res.notes) ? (res.notes as LiveNote[]) : [];
      setLocalNotes(notes);
    } catch {
      // ignore
    }
  }, [callBridge]);

  const readTicketFromPage = useCallback(
    async (forcedTicketId?: string): Promise<TicketContext | null> => {
      try {
        const res = await callBridge('READ_TICKET', { ticketId: forcedTicketId || undefined });
        if (!res.ok || !res.ticketContext) {
          setActiveTicket(null);
          setTicketMetaText(
            typeof res.error === 'string'
              ? res.error
              : 'Click a ticket in cheatvault.net or skynox.pro support.'
          );
          return null;
        }
        const ctx = res.ticketContext as TicketContext;
        setActiveTicket(ctx);
        const bits = [
          ctx.department,
          ctx.product,
          ctx.recentMessages ? `${ctx.recentMessages.length} msgs` : '',
        ].filter(Boolean);
        setTicketMetaText(bits.join(' · ') || ctx.topic || 'Ready');
        setBanner(null);
        return ctx;
      } catch (err) {
        setActiveTicket(null);
        setTicketMetaText(
          err instanceof Error
            ? err.message
            : 'Switch to your cheatvault.net or skynox.pro support tab and click Read Ticket.'
        );
        return null;
      }
    },
    [callBridge]
  );

  const runAdvise = useCallback(
    async (overrideTicket?: TicketContext | null) => {
      if (assistLoadingRef.current) return;
      setAssistLoading(true);
      setBanner({
        text: 'Checking Live Notes, Shift Playbooks, Panel Quick Replies, and guide.cheatvault.net...',
        tone: 'info',
      });
      try {
        let ticket = overrideTicket ?? activeTicket;
        if (!ticket && bridgeConnected) {
          ticket = await readTicketFromPage();
        }
        const trimmedPrompt = agentPrompt.trim();
        if (!ticket && !trimmedPrompt) {
          setBanner({
            text: 'Open a ticket in cheatvault.net or skynox.pro first, or type a question above.',
            tone: 'warn',
          });
          return;
        }

        const compactTicket: TicketContext | undefined = ticket
          ? {
              ticketId: ticket.ticketId,
              department: ticket.department,
              product: ticket.product,
              topic: ticket.topic,
              status: ticket.status,
              problemType: ticket.problemType,
              recentMessages: (ticket.recentMessages || []).slice(-10).map((m) => ({
                role: m.role,
                text: (m.text || '').slice(0, 500),
              })),
            }
          : undefined;

        const activeLocalNotes = localNotes.filter((n) => n.status === 'Active');
        const normalizedPanelMacros = panelMacros.slice(0, 25).map((m) => ({
          ...m,
          subtitle: '',
        }));

        const executeAssistRequest = async (slimRetry: boolean): Promise<StructuredAssistResponse> => {
          const controller = new AbortController();
          const timeoutId = window.setTimeout(() => controller.abort(), slimRetry ? 22000 : 26000);
          try {
            const retryTicket: TicketContext | undefined =
              slimRetry && compactTicket
                ? {
                    ...compactTicket,
                    recentMessages: (compactTicket.recentMessages || []).slice(-5).map((m) => ({
                      role: m.role,
                      text: m.text.slice(0, 320),
                    })),
                  }
                : compactTicket;

            const res = await fetch('/api/assist', {
              method: 'POST',
              credentials: 'same-origin',
              signal: controller.signal,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                message: trimmedPrompt,
                ticketContext: retryTicket,
                ...(activeLocalNotes.length > 0 ? { activeNotes: activeLocalNotes } : {}),
                quickReplies: slimRetry ? [] : normalizedPanelMacros,
              }),
            });
            const rawText = await res.text();
            let data: Record<string, unknown> = {};
            try {
              data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
            } catch {
              const err = new Error(
                res.ok
                  ? 'Received unexpected non-JSON response from VaultDesk server.'
                  : `VaultDesk server error (HTTP ${res.status}): ${rawText.slice(0, 140)}`
              ) as Error & { status?: number };
              err.status = res.status;
              throw err;
            }
            if (!res.ok) {
              const err = new Error(
                typeof data.error === 'string' && data.error
                  ? data.error
                  : `VaultDesk returned HTTP ${res.status}`
              ) as Error & { status?: number };
              err.status = res.status;
              throw err;
            }
            return data as unknown as StructuredAssistResponse;
          } finally {
            window.clearTimeout(timeoutId);
          }
        };

        let result: StructuredAssistResponse;
        try {
          result = await executeAssistRequest(false);
        } catch (firstErr) {
          const status = (firstErr as { status?: number })?.status;
          const isTimeoutOrCold =
            status === 504 ||
            status === 503 ||
            (firstErr instanceof Error &&
              (firstErr.name === 'AbortError' || /FUNCTION_INVOCATION_TIMEOUT|504|timed out/i.test(firstErr.message)));
          if (!isTimeoutOrCold) {
            throw firstErr;
          }
          setBanner({
            text: 'Server was waking up — retrying in fast mode...',
            tone: 'info',
          });
          result = await executeAssistRequest(true);
        }

        setAssistResult(result);
        setBanner(null);
      } catch (err) {
        const rawMessage =
          err instanceof Error && err.name === 'AbortError'
            ? 'Request timed out waiting for VaultDesk server. Click Advise Me again to retry.'
            : err instanceof Error
              ? err.message
              : 'Unable to reach VaultDesk AI.';
        setBanner({
          text: rawMessage,
          tone: 'error',
        });
      } finally {
        setAssistLoading(false);
      }
    },
    [activeTicket, agentPrompt, bridgeConnected, localNotes, panelMacros, readTicketFromPage]
  );

  // Set up strict-origin message listener with the Chrome Extension Side Panel shell
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return;
      if (!CHROME_EXT_ORIGIN_REGEX.test(event.origin)) return;
      const msg = event.data;
      if (!msg || typeof msg !== 'object' || msg.channel !== BRIDGE_CHANNEL) return;

      if (msg.type === 'BRIDGE_INIT') {
        extOriginRef.current = event.origin;
        setBridgeConnected(true);
        if (typeof msg.shellVersion === 'string') setShellVersion(msg.shellVersion);
        if (typeof msg.serverUrl === 'string' && msg.serverUrl) setServerUrlSetting(msg.serverUrl);
        if (typeof msg.autoAdvise === 'boolean') setAutoAdvise(msg.autoAdvise);
        if (Array.isArray(msg.panelDomains) && msg.panelDomains.length > 0) {
          setPanelDomains(msg.panelDomains.map(String));
        }

        // Acknowledge strictly to the verified extension origin
        window.parent.postMessage(
          {
            channel: BRIDGE_CHANNEL,
            type: 'BRIDGE_ACK',
            liveUiVersion: LIVE_UI_VERSION,
          },
          event.origin
        );
        return;
      }

      if (msg.type === 'BRIDGE_RESPONSE' && typeof msg.requestId === 'string') {
        const pending = pendingCallsRef.current.get(msg.requestId);
        if (pending) {
          window.clearTimeout(pending.timer);
          pendingCallsRef.current.delete(msg.requestId);
          if (msg.error) {
            pending.reject(new Error(String(msg.error)));
          } else {
            pending.resolve((msg.result || {}) as Record<string, unknown>);
          }
        }
        return;
      }

      if (msg.type === 'ACTIVE_TICKET_CHANGED' && typeof msg.ticketId === 'string') {
        void readTicketFromPage(msg.ticketId).then((ctx) => {
          if (ctx && autoAdviseRef.current && lastAutoTicketRef.current !== ctx.ticketId) {
            lastAutoTicketRef.current = ctx.ticketId || null;
            void runAdvise(ctx);
          }
        });
        return;
      }

      if (msg.type === 'PANEL_MACROS_UPDATED') {
        void refreshMacrosFromBridge();
      }
    };

    window.addEventListener('message', handleMessage);

    // Notify parent shell that React has mounted and is ready for BRIDGE_INIT (eliminates onload race)
    let pingCount = 0;
    const sendMountedPing = () => {
      if (extOriginRef.current || window.parent === window) return;
      window.parent.postMessage({ channel: BRIDGE_CHANNEL, type: 'PANEL_MOUNTED' }, '*');
    };
    sendMountedPing();
    const pingInterval = window.setInterval(() => {
      pingCount += 1;
      if (extOriginRef.current || pingCount >= 8) {
        window.clearInterval(pingInterval);
        return;
      }
      sendMountedPing();
    }, 350);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.clearInterval(pingInterval);
      for (const pending of pendingCallsRef.current.values()) {
        window.clearTimeout(pending.timer);
      }
      pendingCallsRef.current.clear();
    };
  }, [readTicketFromPage, refreshMacrosFromBridge, runAdvise]);

  // Once bridge connects, hydrate ticket, macros, and local notes immediately
  useEffect(() => {
    if (!bridgeConnected) return;
    void refreshMacrosFromBridge();
    void refreshNotesFromBridge();
    void readTicketFromPage();
  }, [bridgeConnected, readTicketFromPage, refreshMacrosFromBridge, refreshNotesFromBridge]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1400);
    } catch {
      setBanner({ text: 'Clipboard copy blocked — copy manually from the card.', tone: 'warn' });
    }
  };

  const handleInsertIntoChat = async (text: string) => {
    try {
      const res = await callBridge('INSERT_REPLY', { text });
      if (!res.ok) {
        setBanner({
          text: typeof res.error === 'string' ? res.error : 'Reply box not found — use Copy instead.',
          tone: 'warn',
        });
      } else {
        setBanner({ text: 'Inserted into ticket reply box (review before sending).', tone: 'info' });
        window.setTimeout(() => setBanner(null), 2200);
      }
    } catch {
      setBanner({
        text: 'Open a ticket in cheatvault.net or skynox.pro to insert directly, or click Copy.',
        tone: 'warn',
      });
    }
  };

  const handleSyncMacros = async () => {
    setMacrosStatus('Checking support panel (/api/tickets/canned)...');
    try {
      const res = await callBridge('SYNC_MACROS', {
        endpoints: meta?.cannedEndpoints || ['/api/tickets/canned'],
      });
      await refreshMacrosFromBridge();
      if (res.ok) {
        setMacrosStatus(`Synced ${String(res.count || 0)} saved quick replies (${String(res.source || 'panel')}).`);
      } else {
        setMacrosStatus(
          typeof res.error === 'string'
            ? res.error
            : 'Click the ⚡ thunder icon in the support panel once to auto-capture.'
        );
      }
    } catch (err) {
      setMacrosStatus(
        err instanceof Error
          ? err.message
          : 'Switch to your cheatvault.net or skynox.pro support tab first.'
      );
    }
  };

  const handleExportMacrosJson = () => {
    if (!panelMacros.length) {
      setMacrosStatus('No quick replies captured yet.');
      return;
    }
    const payload = {
      exported_at: new Date().toISOString(),
      source: 'VaultDesk Live Copilot',
      count: panelMacros.length,
      replies: panelMacros.map((m) => ({ title: m.scenario, content: m.reply })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vaultdesk-panel-quick-replies-${panelMacros.length}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setMacrosStatus(`Downloaded ${panelMacros.length} panel quick replies as JSON.`);
  };

  const handleRunBulkExport = async () => {
    if (exportRunning) return;
    setExportRunning(true);
    exportCancelRef.current = false;
    setExportProgress(0);

    try {
      let startId = parseInt(exportStartId.replace(/[^0-9]/g, ''), 10);
      const scanCount = Math.min(1000, Math.max(1, parseInt(exportCount, 10) || 200));

      if (!startId || Number.isNaN(startId)) {
        setExportStatus('Detecting latest ticket ID from your support panel...');
        const latestRes = await callBridge('GET_LATEST_TICKET_ID');
        if (!latestRes.ok || !latestRes.latestId) {
          setExportStatus(
            typeof latestRes.error === 'string'
              ? latestRes.error
              : 'Could not detect latest Ticket ID — enter a Start Ticket ID above.'
          );
          return;
        }
        startId = Number(latestRes.latestId);
        setExportStartId(String(startId));
      }

      const exported: ExportedTicketRecord[] = [];
      let totalMessages = 0;
      let scanned = 0;

      for (let i = 0; i < scanCount; i++) {
        if (exportCancelRef.current) break;
        const ticketId = startId - i;
        if (ticketId <= 0) break;
        scanned++;

        if (i % 5 === 0 || i === scanCount - 1) {
          const pct = Math.round(((i + 1) / scanCount) * 100);
          setExportProgress(pct);
          setExportStatus(
            `Scanning #${ticketId} (${i + 1}/${scanCount}) · ${exported.length} tickets · ${totalMessages} msgs...`
          );
        }

        try {
          const res = await callBridge('EXPORT_SINGLE_TICKET', {
            ticketId,
            onlyStaffResponse: exportOnlyStaff,
            closedOnly: exportClosedOnly,
            includeNotes: exportIncludeNotes,
          });
          if (res.ok && res.matched && res.record) {
            const rec = res.record as ExportedTicketRecord;
            exported.push(rec);
            if (Array.isArray(rec.messages)) {
              totalMessages += rec.messages.length;
            }
          }
        } catch {
          // skip individual ticket failure cleanly
        }
      }

      setExportProgress(100);
      if (exported.length === 0) {
        setExportStatus(
          `Scanned ${scanned} ticket IDs from #${startId}, but 0 matched your filters.`
        );
        return;
      }

      const payload = {
        exported_at: new Date().toISOString(),
        start_ticket_id: startId,
        scanned_count: scanned,
        exported_count: exported.length,
        total_messages: totalMessages,
        redacted: true,
        tickets: exported,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `support-chats-${startId}-count-${exported.length}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setExportStatus(
        `${exportCancelRef.current ? 'Stopped early — saved' : 'Exported'} ${exported.length} tickets (${totalMessages} chat messages, scanned ${scanned} from #${startId}).${
          totalMessages === 0
            ? ' Tip: update extension shell to v2.0.1 and click one ticket in the panel first so chat messages are captured.'
            : ''
        }`
      );
    } catch (err) {
      setExportStatus(
        err instanceof Error
          ? err.message
          : 'Open a cheatvault.net or skynox.pro support tab first.'
      );
    } finally {
      setExportRunning(false);
    }
  };

  const handleSaveLocalNote = async () => {
    if (!noteTopic.trim() || !noteIssue.trim() || !noteFix.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const newNote: LiveNote = {
      id: `ext-note-${Date.now()}`,
      date: today,
      topic: noteTopic.trim(),
      issue: noteIssue.trim(),
      fix: noteFix.trim(),
      status: 'Active',
      authorName: 'Extension Agent',
      ownerId: 'extension-local',
      visibility: 'team',
    };
    const nextNotes = [newNote, ...localNotes].slice(0, 40);
    setLocalNotes(nextNotes);
    setNoteTopic('');
    setNoteIssue('');
    setNoteFix('');
    try {
      await callBridge('SAVE_LOCAL_NOTES', { notes: nextNotes });
    } catch {
      // keep in memory for standalone preview
    }
    setNoteSavedMsg('Priority-1 shift note saved.');
    window.setTimeout(() => setNoteSavedMsg(null), 2200);
  };

  const handleAddExtraDomain = async () => {
    const cleaned = extraDomainInput
      .trim()
      .replace(/^https?:\/\//i, '')
      .split('/')[0]
      .split(':')[0]
      .toLowerCase();
    if (!cleaned || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(cleaned)) {
      setSettingsMsg('Enter a valid domain such as support.example.com.');
      return;
    }
    try {
      const res = await callBridge('ADD_EXTRA_DOMAIN', { domain: cleaned });
      if (res.ok) {
        if (Array.isArray(res.panelDomains)) {
          setPanelDomains(res.panelDomains.map(String));
        } else if (!panelDomains.includes(cleaned)) {
          setPanelDomains([...panelDomains, cleaned]);
        }
        setExtraDomainInput('');
        setSettingsMsg(`Enabled live support on ${cleaned} — reload that tab once to activate.`);
      } else {
        setSettingsMsg(typeof res.error === 'string' ? res.error : 'Domain permission declined.');
      }
    } catch (err) {
      setSettingsMsg(err instanceof Error ? err.message : 'Unable to register domain.');
    }
  };

  const handleSaveServerUrl = async () => {
    const cleaned = serverUrlSetting.trim().replace(/\/+$/, '');
    if (!/^https:\/\/.+|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(cleaned)) {
      setSettingsMsg('URL must start with https:// (or http://localhost).');
      return;
    }
    try {
      await callBridge('SET_PREFS', { vaultDeskUrl: cleaned });
      setSettingsMsg('Saved VaultDesk Server URL. Reopen Side Panel to switch servers.');
    } catch (err) {
      setSettingsMsg(err instanceof Error ? err.message : 'Unable to save server URL.');
    }
  };

  const rankedMacros = useMemo(() => {
    const q = macroSearch.trim().toLowerCase();
    const ticketBlob = activeTicket
      ? [
          activeTicket.product || '',
          activeTicket.topic || '',
          ...(activeTicket.recentMessages || []).slice(-6).map((m) => m.text),
        ]
          .join(' ')
          .toLowerCase()
      : '';
    const ticketTokens = ticketBlob
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'that', 'this', 'have', 'not', 'you', 'your', 'here', 'also', 'when', 'use'].includes(w));

    const scoreMacro = (m: PanelQuickReplyItem): number => {
      if (!ticketBlob) return 0;
      const title = m.scenario.toLowerCase();
      const body = m.reply.toLowerCase();
      let s = 0;
      if (/\b(hwid|miss?\s*match|reset\s*hwid)\b/.test(ticketBlob) && /\b(hwid|reset|mismatch|spoofer)\b/.test(`${title} ${body}`)) {
        s += 30;
      }
      if (/\b(0x1412|spectrum|frost|crimson|serenity|fluent|arkancore|aventus|krush|raven|vendex|deathwing|aptitude|nixware|bytex|cobra|26h2|26300|interception|12175|minidump|mefojk|reshade|bitlocker|autoruns|van\s*216|error\s*52|sysdm|raid|ahci|invictus|memesense|kenzo|matrix|atlas|disconnect|e-?sp-?x-?1|bluescreenview|sapphire|unity\s*6000|il2cpp|0x0\s*:\s*0x4|d-?12d|local\s*account|0xc00000ba|error\s*#?97|code\s*#?62|0x000005b4|initial\s*response|environment\s*info|lightning|satanova|howlux|lucent|midnight|unspoof|spf-?0007|spf-?license|spf-?fs|pc-?restart|ac-?faceit|cln-?0?1|e113|e-?0503|stage=seed|0x1a|0x4e|0x20001|target\s*civilians|rob\s*run_data|m407|0x220000c0|0x1003|e101|robrun-?fix|0x5a04|0xc0000603|target\s*civil|looty\s*bay|disks?\s*step|log1:|winre|unknown\s*app)\b/.test(ticketBlob)) {
        const prodMatch = ticketBlob.match(/\b(0x1412|spectrum|frost|crimson|serenity|fluent|arkancore|aventus|krush|raven|vendex|deathwing|aptitude|nixware|bytex|cobra|26h2|26300|interception|12175|minidump|mefojk|reshade|bitlocker|autoruns|van\s*216|error\s*52|sysdm|raid|ahci|invictus|memesense|kenzo|matrix|atlas|disconnect|e-?sp-?x-?1|bluescreenview|sapphire|unity\s*6000|il2cpp|0x0\s*:\s*0x4|d-?12d|local\s*account|0xc00000ba|error\s*#?97|code\s*#?62|0x000005b4|initial\s*response|environment\s*info|lightning|satanova|howlux|lucent|midnight|unspoof|spf-?0007|spf-?license|spf-?fs|pc-?restart|ac-?faceit|cln-?0?1|e113|e-?0503|stage=seed|0x1a|0x4e|0x20001|target\s*civilians|rob\s*run_data|m407|0x220000c0|0x1003|e101|robrun-?fix|0x5a04|0xc0000603|target\s*civil|looty\s*bay|disks?\s*step|log1:|winre|unknown\s*app)\b/);
        if (prodMatch && `${title} ${body}`.includes(prodMatch[1])) s += 25;
      }
      if (/\b(refund|paypal|paysafecard|code\s*59|code\s*51|invoice|payment|crypto|hipay|bridgemont|zentropay|trojan|chargeback|hourly\s*balance|discord\s*server|wallet|withdraw|compensation|debugger|cheat\s*engine|purchase\s*limit|reseller|stuck\s*checkout|freeze.*key|invalid\s*qr|502)\b/.test(ticketBlob) && /\b(refund|paypal|paysafecard|code\s*59|code\s*51|invoice|payment|crypto|hipay|bridgemont|zentropay|trojan|chargeback|hourly\s*balance|discord|wallet|withdraw|compensation|debugger|cheat\s*engine|purchase\s*limit|reseller|checkout|freeze|qr|502)\b/.test(`${title} ${body}`)) {
        s += 22;
      }
      for (const t of ticketTokens) {
        if (title.includes(t)) s += 7;
        else if (body.includes(t)) s += 2;
      }
      return s;
    };

    return panelMacros
      .filter((m) => !q || m.scenario.toLowerCase().includes(q) || m.reply.toLowerCase().includes(q))
      .map((m) => ({ macro: m, score: scoreMacro(m) }))
      .sort((a, b) => b.score - a.score);
  }, [activeTicket, macroSearch, panelMacros]);

  const shellNeedsUpdate = Boolean(
    meta && compareSemver(shellVersion, meta.minShellVersion) < 0
  );

  return (
    <div
      className="min-h-screen bg-slate-950 text-slate-100 flex flex-col text-[13px] leading-relaxed"
      data-testid="extension-live-panel"
    >
      {/* Top Bar */}
      <header className="px-3.5 py-2.5 bg-slate-900 border-b border-slate-800 space-y-2 sticky top-0 z-10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold text-sm tracking-tight text-white font-display">
              VaultDesk
            </span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-950/90 text-emerald-300 border border-emerald-800/70">
              Live Auto-Sync
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Shell v{shellVersion}
          </span>
        </div>

        <nav className="flex items-center gap-1" aria-label="Copilot sections">
          {(
            [
              ['assist', 'Assist'],
              ['macros', 'Macros'],
              ['export', 'Export'],
              ['notes', 'Notes'],
              ['settings', 'Settings'],
            ] as [PanelTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                activeTab === id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
              }`}
            >
              {label}
              {id === 'macros' && panelMacros.length > 0 ? ` (${panelMacros.length})` : ''}
            </button>
          ))}
        </nav>
      </header>

      {/* Shell Update Notice (only shown if manifest/shell itself ever needs a reload) */}
      {shellNeedsUpdate && (
        <div className="mx-3 mt-3 rounded-lg bg-amber-950/60 border border-amber-700/70 px-3 py-2 flex items-center justify-between gap-2 text-xs text-amber-200">
          <span>Extension shell update available (v{meta?.shellVersion}).</span>
          <button
            type="button"
            onClick={() => void callBridge('OPEN_FULL_VAULTDESK')}
            className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold cursor-pointer shrink-0"
          >
            Update
          </button>
        </div>
      )}

      {/* Standalone preview notice when opened outside Chrome Side Panel */}
      {!bridgeConnected && (
        <div className="mx-3 mt-3 rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-[11px] text-slate-400">
          Hosted Live Side Panel preview ({LIVE_UI_VERSION}). Open this inside Chrome&apos;s Side Panel on{' '}
          <span className="text-slate-200 font-mono">cheatvault.net</span> or{' '}
          <span className="text-slate-200 font-mono">skynox.pro</span> to read live tickets.
        </div>
      )}

      {/* Main Views */}
      <main className="flex-1 p-3 space-y-3 overflow-y-auto">
        {activeTab === 'assist' && (
          <>
            <section className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {activeTicket?.ticketId ? `Ticket #${activeTicket.ticketId}` : 'No ticket detected'}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">{ticketMetaText}</p>
                  {panelMacros.length > 0 && (
                    <p className="text-[11px] text-sky-400 mt-0.5 flex items-center gap-1">
                      <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{panelMacros.length} panel quick replies active</span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void readTicketFromPage()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer shrink-0"
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  <span>Read Ticket</span>
                </button>
              </div>

              <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAdvise}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setAutoAdvise(next);
                    void callBridge('SET_PREFS', { autoAdvise: next }).catch(() => {});
                  }}
                  className="rounded border-slate-700 bg-slate-950"
                />
                <span>Auto-advise when switching tickets</span>
              </label>

              <textarea
                rows={2}
                value={agentPrompt}
                onChange={(e) => setAgentPrompt(e.target.value)}
                placeholder="Optional agent question (leave blank to advise on latest customer message)..."
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />

              <button
                type="button"
                disabled={assistLoading}
                onClick={() => void runAdvise()}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {assistLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{assistLoading ? 'Analyzing Ticket...' : 'Advise Me on This Ticket'}</span>
              </button>
            </section>

            {banner && (
              <div
                role="status"
                className={`rounded-lg px-3 py-2 text-xs border ${
                  banner.tone === 'error'
                    ? 'bg-rose-950/60 border-rose-800 text-rose-200'
                    : banner.tone === 'warn'
                      ? 'bg-amber-950/50 border-amber-800 text-amber-200'
                      : 'bg-sky-950/50 border-sky-800 text-sky-200'
                }`}
              >
                {banner.text}
              </div>
            )}

            {assistResult && (
              <div className="space-y-2.5">
                {assistResult.conflictFlag?.hasConflict && (
                  <div className="rounded-xl bg-amber-950/50 border border-amber-800 p-3 space-y-1 text-xs text-amber-200">
                    <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Internal Guide Override</span>
                    </div>
                    <p>{assistResult.conflictFlag.summary}</p>
                  </div>
                )}

                {assistResult.quickReplyMatch?.matched && assistResult.quickReplyMatch.reply && (
                  <section className="rounded-xl bg-slate-900 border border-sky-800/70 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-sky-400 truncate">
                        Quick Reply · {assistResult.quickReplyMatch.scenario}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleInsertIntoChat(assistResult.quickReplyMatch.reply || '')}
                          className="px-2 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Insert
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopy(assistResult.quickReplyMatch.reply || '', 'qr')}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] cursor-pointer"
                        >
                          {copiedId === 'qr' ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-200 whitespace-pre-wrap break-words">
                      {assistResult.quickReplyMatch.reply}
                    </p>
                  </section>
                )}

                {assistResult.suggestedChatReply && (
                  <section className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
                        Suggested Chat Reply
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleInsertIntoChat(assistResult.suggestedChatReply)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          <Send className="w-3 h-3" aria-hidden="true" />
                          <span>Insert into Chat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopy(assistResult.suggestedChatReply, 'suggested')}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] cursor-pointer"
                        >
                          {copiedId === 'suggested' ? (
                            <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3 h-3" aria-hidden="true" />
                          )}
                          <span>{copiedId === 'suggested' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-100 whitespace-pre-wrap break-words">
                      {assistResult.suggestedChatReply}
                    </p>
                  </section>
                )}

                {assistResult.closureCheck?.suggestedClosureReply && (
                  <section
                    className={`rounded-xl border p-3 space-y-2 ${
                      assistResult.closureCheck.canAskToClose
                        ? 'bg-emerald-950/40 border-emerald-800/80'
                        : 'bg-amber-950/30 border-amber-800/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-white">
                        {assistResult.closureCheck.canAskToClose
                          ? 'Ticket Closure · Ready to Close'
                          : 'Ticket Closure · Confirm Fix First'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          void handleInsertIntoChat(assistResult.closureCheck!.suggestedClosureReply)
                        }
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold cursor-pointer shrink-0"
                      >
                        Insert Close Reply
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-300">{assistResult.closureCheck.reason}</p>
                    <p className="text-xs text-slate-100 whitespace-pre-wrap">
                      {assistResult.closureCheck.suggestedClosureReply}
                    </p>
                  </section>
                )}

                {assistResult.internalContext.length > 0 && (
                  <section className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Internal Context &amp; Next Steps
                    </span>
                    <ul className="space-y-1.5 list-disc list-inside text-xs text-slate-200">
                      {assistResult.internalContext.map((item, idx) => (
                        <li key={idx}>
                          <span>{item.point}</span>{' '}
                          <span className="text-[11px] text-slate-400 italic">({item.source})</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {assistResult.crawledSourcesUsed && assistResult.crawledSourcesUsed.length > 0 && (
                  <section className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Website Guide Sources
                    </span>
                    <div className="space-y-1">
                      {assistResult.crawledSourcesUsed
                        .filter(
                          (s) =>
                            isSafeHttpUrl(s.url) && s.url.startsWith('https://guide.cheatvault.net/')
                        )
                        .map((s) => (
                          <a
                            key={s.url}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs text-sky-400 hover:underline truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">{s.title}</span>
                          </a>
                        ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'macros' && (
          <section className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-white">Panel ⚡ Quick Replies</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleSyncMacros()}
                  className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-semibold cursor-pointer"
                >
                  Sync Panel
                </button>
                <button
                  type="button"
                  onClick={handleExportMacrosJson}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] cursor-pointer"
                >
                  Export JSON
                </button>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">{macrosStatus}</p>
            <input
              type="search"
              value={macroSearch}
              onChange={(e) => setMacroSearch(e.target.value)}
              placeholder="Search captured quick replies..."
              className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
            <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-0.5">
              {rankedMacros.map(({ macro: m, score }) => (
                <div
                  key={m.id}
                  className={`rounded-lg bg-slate-950 border p-2.5 space-y-1.5 ${
                    score >= 12 ? 'border-emerald-700/80' : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-sky-300 truncate">{m.scenario}</span>
                      {score >= 12 && activeTicket?.ticketId && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/70 shrink-0">
                          Relevant to #{activeTicket.ticketId}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleInsertIntoChat(m.reply)}
                        className="px-2 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-semibold cursor-pointer"
                      >
                        Insert
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopy(m.reply, m.id)}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] cursor-pointer"
                      >
                        {copiedId === m.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 whitespace-pre-wrap line-clamp-4">
                    {m.reply}
                  </p>
                </div>
              ))}
              {rankedMacros.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-4">
                  No captured panel replies yet — click Sync Panel on your support tab.
                </p>
              )}
            </div>
          </section>
        )}

        {activeTab === 'export' && (
          <section className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-3">
            <div>
              <h2 className="text-xs font-semibold text-white">Bulk Ticket Capture (Redacted JSON)</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Works on both cheatvault.net/support and skynox.pro/support. Strips invoices, orders, emails, IPs, license/NFA keys, and remote IDs locally.
              </p>
            </div>

            <div className="space-y-2">
              <div className="space-y-1">
                <label className="block text-[11px] text-slate-300">
                  Start Ticket ID (leave blank for latest)
                </label>
                <input
                  type="text"
                  value={exportStartId}
                  onChange={(e) => setExportStartId(e.target.value)}
                  placeholder="e.g. 23401"
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] text-slate-300">
                  How many tickets to scan backwards (1–1000)
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={exportCount}
                  onChange={(e) => setExportCount(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="space-y-1.5 pt-1 text-xs text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportOnlyStaff}
                    onChange={(e) => setExportOnlyStaff(e.target.checked)}
                  />
                  <span>Only tickets with staff response</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportClosedOnly}
                    onChange={(e) => setExportClosedOnly(e.target.checked)}
                  />
                  <span>Closed tickets only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportIncludeNotes}
                    onChange={(e) => setExportIncludeNotes(e.target.checked)}
                  />
                  <span>Include internal agent notes</span>
                </label>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={exportRunning}
                onClick={() => void handleRunBulkExport()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{exportRunning ? 'Scanning...' : 'Export Redacted JSON'}</span>
              </button>
              {exportRunning && (
                <button
                  type="button"
                  onClick={() => {
                    exportCancelRef.current = true;
                  }}
                  className="inline-flex items-center gap-1 py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <Square className="w-3 h-3" aria-hidden="true" />
                  <span>Stop &amp; Save</span>
                </button>
              )}
            </div>

            {(exportRunning || exportProgress > 0) && (
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-sky-500 transition-all duration-150"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
            )}

            <p className="text-[11px] text-slate-400">{exportStatus}</p>
          </section>
        )}

        {activeTab === 'notes' && (
          <section className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-3">
            <h2 className="text-xs font-semibold text-white">Log Priority-1 Shift Note</h2>
            <div className="space-y-2">
              <input
                type="text"
                value={noteTopic}
                onChange={(e) => setNoteTopic(e.target.value)}
                placeholder="Topic / Product (e.g., FROST, Spectrum, Aventus)"
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <input
                type="text"
                value={noteIssue}
                onChange={(e) => setNoteIssue(e.target.value)}
                placeholder="Issue or error trigger..."
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <textarea
                rows={3}
                value={noteFix}
                onChange={(e) => setNoteFix(e.target.value)}
                placeholder="Exact workaround or resolution..."
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <button
                type="button"
                onClick={() => void handleSaveLocalNote()}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save Shift Note</span>
              </button>
              {noteSavedMsg && <p className="text-[11px] text-emerald-400">{noteSavedMsg}</p>}
            </div>

            {localNotes.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                {localNotes.map((n) => (
                  <div key={n.id} className="rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs space-y-1">
                    <p className="font-semibold text-sky-300">
                      {n.date} · {n.topic}
                    </p>
                    <p className="text-slate-300">{n.issue}</p>
                    <p className="text-slate-400">{n.fix}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="rounded-xl bg-slate-900 border border-slate-800 p-3 space-y-4">
            <div className="rounded-lg bg-emerald-950/40 border border-emerald-800/70 p-2.5 flex items-start gap-2 text-[11px] text-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" aria-hidden="true" />
              <div>
                <p className="font-semibold text-emerald-100">Auto-Updating Live Mode Active</p>
                <p className="text-emerald-300/90 mt-0.5">
                  Side Panel UI ({meta?.liveUiVersion || LIVE_UI_VERSION}), Playbooks, and 130+ Quick Replies update automatically whenever VaultDesk changes—no reinstall needed.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-slate-300">
                Active Support Panel Domains
              </label>
              <div className="flex flex-wrap gap-1.5">
                {panelDomains.map((d) => (
                  <span
                    key={d}
                    className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-sky-300"
                  >
                    {d}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  value={extraDomainInput}
                  onChange={(e) => setExtraDomainInput(e.target.value)}
                  placeholder="Add another panel domain (no reinstall)..."
                  className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs font-mono text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => void handleAddExtraDomain()}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium cursor-pointer shrink-0"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-slate-300">
                VaultDesk Server URL
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="url"
                  value={serverUrlSetting}
                  onChange={(e) => setServerUrlSetting(e.target.value)}
                  className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs font-mono text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => void handleSaveServerUrl()}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Save
                </button>
              </div>
            </div>

            {settingsMsg && <p className="text-[11px] text-sky-300">{settingsMsg}</p>}

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Local PII redaction active</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  if (bridgeConnected) {
                    void callBridge('OPEN_FULL_VAULTDESK');
                  } else {
                    window.location.href = '/';
                  }
                }}
                className="text-sky-400 hover:underline cursor-pointer"
              >
                Open Full VaultDesk
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
