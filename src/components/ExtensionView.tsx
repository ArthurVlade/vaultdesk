import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { LiveNote, QuickReply, StructuredAssistResponse, TicketContext } from '../types/helpdesk';
import {
  buildZipArchive,
  generateExtensionFiles,
  normalizePanelDomains,
  normalizeVaultDeskOrigin,
} from '../utils/extensionBuilder';
import { CopyButton } from './CopyButton';

interface ExtensionViewProps {
  activeNotes: LiveNote[];
  allQuickReplies: QuickReply[];
}

const SAMPLE_LIVE_TICKETS: { label: string; context: TicketContext }[] = [
  {
    label: '#23236 · Arkancore VT-x unavailable',
    context: {
      ticketId: '23236',
      department: 'TECHNICAL',
      product: 'Arkancore Internal Cheat',
      topic: 'Intel VT-x unavailable error',
      status: 'open',
      problemType: 'cheat-malfunction',
      recentMessages: [
        {
          role: 'customer',
          text: 'When I try to load Arkancore it says Intel VT-x/AMD SVM is unavailable or disabled in BIOS, but I already enabled virtualization in my BIOS and Task Manager shows Virtualization: Enabled.',
        },
      ],
    },
  },
  {
    label: '#23277 · Aventus restarts PC on load',
    context: {
      ticketId: '23277',
      department: 'TECHNICAL',
      product: 'Aventus Cheat',
      topic: 'Loader restarts PC',
      status: 'open',
      problemType: 'cheat-malfunction',
      recentMessages: [
        {
          role: 'customer',
          text: 'I downloaded Aventus and every time I execute it my PC just restarts. Also where do I download the separate spoofer?',
        },
      ],
    },
  },
  {
    label: '#23390 · Payment declined (Code 59)',
    context: {
      ticketId: '23390',
      department: 'Payment support',
      product: 'Wallet Top-up',
      topic: 'Payment not processed',
      status: 'open',
      problemType: 'payment',
      recentMessages: [
        {
          role: 'customer',
          text: 'Why does it keep saying payment not processed? I have money on my card and now I see 3 pending charges. Backend shows bank code 59.',
        },
      ],
    },
  },
  {
    label: '#23342 · Fluent BSOD on Rust launch',
    context: {
      ticketId: '23342',
      department: 'TECHNICAL',
      product: 'Fluent Cheat (Rust)',
      topic: 'Blue screen when starting Rust',
      status: 'open',
      problemType: 'cheat-malfunction',
      recentMessages: [
        {
          role: 'customer',
          text: 'Every time I run Fluent for Rust, I clicked Yes on the built-in spoofer prompt and opened Rust right away and my PC blue screens immediately.',
        },
      ],
    },
  },
];

export function ExtensionView({ activeNotes, allQuickReplies }: ExtensionViewProps) {
  const defaultOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://localhost:3000';

  const [panelDomainInput, setPanelDomainInput] = useState('cheatvault.net, skynox.pro');
  const [serverUrlInput, setServerUrlInput] = useState(defaultOrigin);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  // Interactive Copilot Side-Panel Simulator state
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);
  const [simLoading, setSimLoading] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const [simResult, setSimResult] = useState<StructuredAssistResponse | null>(null);
  const [mockReplyBox, setMockReplyBox] = useState('');

  const domainCheck = useMemo(() => normalizePanelDomains(panelDomainInput), [panelDomainInput]);
  const originCheck = useMemo(() => normalizeVaultDeskOrigin(serverUrlInput), [serverUrlInput]);
  const configValid = domainCheck.ok && originCheck.ok;

  const generatedFiles = useMemo(() => {
    const domains =
      domainCheck.ok && domainCheck.domains.length > 0
        ? domainCheck.domains
        : ['cheatvault.net', 'skynox.pro'];
    return generateExtensionFiles({
      panelDomain: domains[0],
      panelDomains: domains,
      vaultDeskUrl: originCheck.ok && originCheck.origin ? originCheck.origin : defaultOrigin,
    });
  }, [domainCheck, originCheck, defaultOrigin]);

  const activeFile = generatedFiles[selectedFileIndex] || generatedFiles[0];
  const activeSample = SAMPLE_LIVE_TICKETS[selectedSampleIdx] || SAMPLE_LIVE_TICKETS[0];

  const handleDownloadZip = () => {
    if (!configValid) return;
    const zipBytes = buildZipArchive(
      generatedFiles.map((f) => ({ path: `vaultdesk-copilot/${f.path}`, content: f.content }))
    );
    const buffer = zipBytes.buffer.slice(
      zipBytes.byteOffset,
      zipBytes.byteOffset + zipBytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vaultdesk-chrome-extension.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadFeedback(
      `Downloaded vaultdesk-chrome-extension.zip (${generatedFiles.length} files · v2.0 auto-updating shell for cheatvault.net + skynox.pro).`
    );
    window.setTimeout(() => setDownloadFeedback(null), 5000);
  };

  const handleRunSimulator = async () => {
    setSimLoading(true);
    setSimError(null);
    try {
      const res = await fetch('/api/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '',
          ticketContext: activeSample.context,
          activeNotes,
          quickReplies: allQuickReplies,
        }),
      });
      const rawText = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        throw new Error(
          res.ok
            ? 'Received unexpected non-JSON response from VaultDesk server.'
            : `VaultDesk server error (HTTP ${res.status}): ${rawText.slice(0, 140)}`
        );
      }
      if (!res.ok) {
        throw new Error(
          typeof data.error === 'string' && data.error
            ? data.error
            : `Copilot simulation request failed (HTTP ${res.status}).`
        );
      }
      setSimResult(data as unknown as StructuredAssistResponse);
    } catch (err) {
      setSimError(err instanceof Error ? err.message : 'Unable to run copilot preview.');
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <p className="text-xs text-sky-700 dark:text-sky-400 font-medium">
              Manifest V3 Side Panel Extension v2.0 · Auto-Updating Live UI · CheatVault &amp; Skynox
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 font-display">
              VaultDesk Chrome Extension Copilot
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Install this v2.0 shell once—its Side Panel loads live directly from VaultDesk so UI improvements, playbooks, quick replies, and bulk-export upgrades update automatically without re-downloading.
            </p>
          </div>
          <button
            type="button"
            disabled={!configValid}
            onClick={handleDownloadZip}
            data-testid="download-extension-btn"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-50 text-white dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download Extension (.zip)</span>
          </button>
        </div>

        {downloadFeedback && (
          <div
            role="status"
            className="rounded-lg px-4 py-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/70 flex items-center gap-2.5 text-xs text-emerald-900 dark:text-emerald-200"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{downloadFeedback}</span>
          </div>
        )}

        {/* Configuration + 4-Step Install */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
                1. Configure Extension Targets
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Permissions are strictly scoped to these support panel domains and your VaultDesk server inside manifest.json.
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="ext-panel-domain"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Support Panel Domains (comma-separated)
                </label>
                <input
                  id="ext-panel-domain"
                  type="text"
                  value={panelDomainInput}
                  onChange={(e) => setPanelDomainInput(e.target.value)}
                  placeholder="cheatvault.net, skynox.pro"
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
                />
                {!domainCheck.ok ? (
                  <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                    {domainCheck.error}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Both <code className="font-mono">cheatvault.net/support</code> and{' '}
                    <code className="font-mono">skynox.pro/support</code> are included by default.
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ext-server-url"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  VaultDesk Server URL
                </label>
                <input
                  id="ext-server-url"
                  type="url"
                  value={serverUrlInput}
                  onChange={(e) => setServerUrlInput(e.target.value)}
                  placeholder="https://your-vaultdesk.vercel.app"
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
                />
                {!originCheck.ok && (
                  <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                    {originCheck.error}
                  </p>
                )}
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tip: Deploy VaultDesk to Vercel (<code className="font-mono">https://your-app.vercel.app</code>) with <code className="font-mono">GEMINI_API_KEY</code> set for instant zero-tab Live Auto-Sync.
                </p>
              </div>
            </div>

            <div className="rounded-lg p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Built-in privacy guard (v1.3): drops <code className="font-mono">cv_invoices</code>,{' '}
                <code className="font-mono">cv_orders</code>, emails, IPs, hyphenated/hex license keys, NFA keys, and labeled or standalone RustDesk/AnyDesk IDs locally on both Live Assist and Bulk Ticket Export, and never auto-sends replies.
              </span>
            </div>
          </section>

          <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
                2. One-Time Install (v2.0 Auto-Updating Shell)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                After loading v2.0 once, future Side Panel UI, playbook, and macro improvements sync live from VaultDesk automatically.
              </p>
            </div>

            <ol className="list-decimal list-inside space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <li>
                Click <strong className="font-semibold text-slate-900 dark:text-slate-100">Download Extension (.zip)</strong> and extract the <code className="font-mono text-xs">vaultdesk-copilot</code> folder (overwrite your old folder this one time).
              </li>
              <li>
                Open <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">chrome://extensions</code>, enable <strong className="font-semibold text-slate-900 dark:text-slate-100">Developer mode</strong>, and click <strong className="font-semibold text-slate-900 dark:text-slate-100">Load unpacked</strong> (or Reload).
              </li>
              <li>
                For instant auto-updating Live Mode with zero extra tabs, deploy VaultDesk to <strong className="font-semibold text-slate-900 dark:text-slate-100">Vercel</strong> (set <code className="font-mono text-xs">GEMINI_API_KEY</code> in Vercel Environment Variables) and paste your <code className="font-mono text-xs">*.vercel.app</code> URL in Settings. On AI Studio preview URLs, the extension automatically connects via an open VaultDesk tab.
              </li>
              <li>
                Need to add a 3rd support domain later? Add it inside the extension&apos;s <strong className="font-semibold text-slate-900 dark:text-slate-100">Settings</strong> tab—no re-download required.
              </li>
            </ol>
          </section>
        </div>

        {/* Live Copilot Side-Panel Simulator */}
        <section
          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"
          aria-labelledby="sim-heading"
          data-testid="extension-simulator"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <h2 id="sim-heading" className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
                  3. Test Live Extension Copilot on Sample Tickets
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calls the exact same <code className="font-mono">/api/assist</code> endpoint with <code className="font-mono">ticketContext</code> that your Chrome Side Panel uses.
              </p>
            </div>
            <button
              type="button"
              disabled={simLoading}
              onClick={() => void handleRunSimulator()}
              data-testid="run-copilot-sim-btn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors cursor-pointer"
            >
              {simLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{simLoading ? 'Advising...' : 'Advise on Sample Ticket'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sample support tickets">
            {SAMPLE_LIVE_TICKETS.map((sample, idx) => (
              <button
                key={sample.label}
                type="button"
                role="tab"
                aria-selected={selectedSampleIdx === idx}
                onClick={() => {
                  setSelectedSampleIdx(idx);
                  setSimResult(null);
                  setSimError(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  selectedSampleIdx === idx
                    ? 'bg-sky-50 border-sky-300 text-sky-900 dark:bg-sky-950/60 dark:border-sky-700 dark:text-sky-200'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-400'
                }`}
              >
                {sample.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Simulated Support Panel Ticket View */}
            <div className="rounded-lg bg-slate-950 text-slate-100 border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
                <div>
                  <p className="text-xs font-mono text-sky-400">
                    #{activeSample.context.ticketId} · {activeSample.context.department}
                  </p>
                  <p className="text-sm font-semibold text-white">{activeSample.context.product}</p>
                </div>
                <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/70">
                  {activeSample.context.status}
                </span>
              </div>

              <div className="space-y-2">
                {activeSample.context.recentMessages?.map((m, i) => (
                  <div
                    key={i}
                    className="rounded-lg bg-slate-900 border border-slate-800 p-3 text-xs text-slate-200 leading-relaxed"
                  >
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                      {m.role}
                    </span>
                    {m.text}
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <label htmlFor="mock-reply-box" className="text-[11px] text-slate-400 font-medium">
                  Panel Reply Box (test 1-click Insert)
                </label>
                <textarea
                  id="mock-reply-box"
                  rows={3}
                  value={mockReplyBox}
                  onChange={(e) => setMockReplyBox(e.target.value)}
                  placeholder="Click 'Insert into Chat' on the copilot advice to populate this reply box..."
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {/* Simulated Side Panel Output */}
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3 min-h-[240px]">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-display">
                VaultDesk Side Panel Output
              </p>

              {simError && (
                <div
                  role="alert"
                  className="rounded-lg p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{simError}</span>
                </div>
              )}

              {!simResult && !simLoading && !simError && (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-4">
                  Click <strong>Advise on Sample Ticket</strong> to see how the Chrome Extension Side Panel analyzes the live ticket and generates a 1-click insertable reply + internal agent steps.
                </p>
              )}

              {simLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-4">
                  <Loader2 className="w-4 h-4 animate-spin text-sky-600" aria-hidden="true" />
                  <span>Reading redacted ticket transcript & checking Shift Playbooks...</span>
                </div>
              )}

              {simResult && (
                <div className="space-y-3" data-testid="copilot-sim-result">
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Suggested Chat Reply
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setMockReplyBox(simResult.suggestedChatReply)}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-sky-700 hover:bg-sky-800 text-white cursor-pointer"
                        >
                          Insert into Chat
                        </button>
                        <CopyButton
                          text={simResult.suggestedChatReply}
                          label="Copy"
                          ariaLabel="Copy simulated reply"
                          variant="subtle"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {simResult.suggestedChatReply}
                    </p>
                  </div>

                  {simResult.closureCheck && simResult.closureCheck.suggestedClosureReply && (
                    <div
                      className={`rounded-lg border p-3 space-y-2 ${
                        simResult.closureCheck.canAskToClose
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/70'
                          : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {simResult.closureCheck.canAskToClose
                            ? 'Ticket Closure Check · Ready to Ask to Close'
                            : 'Ticket Closure Check · Confirm Fix First'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setMockReplyBox(simResult.closureCheck!.suggestedClosureReply)}
                          className="px-2 py-1 text-[11px] font-semibold rounded-md bg-slate-900 hover:bg-slate-800 text-white dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer whitespace-nowrap"
                        >
                          Insert Close Reply
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        {simResult.closureCheck.reason}
                      </p>
                      <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                        {simResult.closureCheck.suggestedClosureReply}
                      </p>
                    </div>
                  )}

                  {simResult.internalContext.length > 0 && (
                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Internal Context & Next Steps
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc list-inside">
                        {simResult.internalContext.slice(0, 4).map((item, idx) => (
                          <li key={idx} className="leading-relaxed">
                            <span>{item.point}</span>{' '}
                            <span className="text-[11px] italic text-slate-500">({item.source})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Generated Extension Source Files Inspector */}
        <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-display">
                  Generated Extension Package ({generatedFiles.length} files)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeFile.description}
                </p>
              </div>
            </div>
            <CopyButton
              text={activeFile.content}
              label={`Copy ${activeFile.path}`}
              ariaLabel={`Copy contents of ${activeFile.path}`}
              variant="subtle"
            />
          </div>

          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5">
            {generatedFiles.map((file, idx) => (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedFileIndex(idx)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                  selectedFileIndex === idx
                    ? 'bg-slate-900 text-white dark:bg-sky-600'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {file.path}
              </button>
            ))}
          </div>

          <pre className="p-4 bg-slate-950 text-slate-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-96">
            {activeFile.content}
          </pre>
        </section>
      </div>
    </div>
  );
}
