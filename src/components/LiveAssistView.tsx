import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Loader2,
  MessageSquarePlus,
  Send,
  StickyNote,
} from 'lucide-react';
import type { ChatTurn, LiveNote, NavView, QuickReply } from '../types/helpdesk';
import {
  DIAGNOSTIC_SCREENSHOTS_CHECKLIST,
  INITIAL_TRIAGE_QUESTIONS,
  PC_CHECKER_INSTRUCTIONS,
} from '../data/internalSupportGuide';
import { countWords, formatStandardizedNoteBlock } from '../utils/knowledgeEngine';
import { CopyButton } from './CopyButton';

interface LiveAssistViewProps {
  turns: ChatTurn[];
  isLoading: boolean;
  activeNotes: LiveNote[];
  quickRepliesCount: number;
  crawledDocsCount: number | null;
  draftPrompt: string;
  onDraftChange: (value: string) => void;
  onSendMessage: (message: string) => Promise<void>;
  onNavigate: (view: NavView) => void;
  onOpenLogNoteModal: () => void;
}

const SAMPLE_PROMPTS = [
  {
    label: 'VT-x unavailable despite BIOS enabled',
    prompt:
      'Customer on Arkancore says: "Loader says Intel VT-x/AMD SVM is unavailable, even though I already enabled virtualization in BIOS."',
  },
  {
    label: 'Aventus Code 57 (Hyper-V missing)',
    prompt:
      'Customer gets Code 57 "Hyper-V is missing on the system" on Aventus even though all Hyper-V boxes are checked in optionalfeatures.',
  },
  {
    label: 'Software update ETA inquiry',
    prompt: 'Customer asks: "When will the software update be done? Will I get my time back?"',
  },
  {
    label: 'Log a live shift workaround (/add-note)',
    prompt:
      '/add-note: Apex Astralis | Overlay flickers after Windows 11 24H2 update | Tell customer to disable Hardware-Accelerated GPU Scheduling, set Borderless mode, and restart PC.',
  },
];

export function LiveAssistView({
  turns,
  isLoading,
  activeNotes,
  quickRepliesCount,
  crawledDocsCount,
  draftPrompt,
  onDraftChange,
  onSendMessage,
  onNavigate,
  onOpenLogNoteModal,
}: LiveAssistViewProps) {
  const [inputError, setInputError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns.length, isLoading]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = draftPrompt.trim();
    if (!trimmed) {
      setInputError('Paste a customer issue, question, or /add-note entry before sending.');
      return;
    }
    setInputError(null);
    onDraftChange('');
    await onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading) {
        void handleSubmit();
      }
    }
  };

  const insertAddNotePrefix = () => {
    const next = draftPrompt.trim().startsWith('/add-note')
      ? draftPrompt
      : `/add-note: ${draftPrompt}`;
    onDraftChange(next);
    setInputError(null);
    textareaRef.current?.focus();
  };

  const pcCheckerBlock = PC_CHECKER_INSTRUCTIONS.map((s, i) => `${i + 1}. ${s}`).join('\n');
  const triageBlock = INITIAL_TRIAGE_QUESTIONS.map((q, i) => `${i + 1}. ${q}`).join('\n');
  const diagnosticBlock = DIAGNOSTIC_SCREENSHOTS_CHECKLIST.map(
    (d) => `${d.number}. ${d.item} — ${d.whereToFind}`
  ).join('\n');

  return (
    <div className="flex flex-1 min-h-0 h-full overflow-hidden">
      {/* Primary Live Chat Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        <div
          className="flex-1 overflow-y-auto px-5 py-6 sm:px-8"
          data-testid="chat-scroll-region"
        >
          <div className="max-w-3xl mx-auto space-y-6">
            {turns.length === 0 ? (
              <div className="pt-4 sm:pt-8 space-y-8">
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                    Live Chat Support Assistant
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 font-display">
                    Paste a customer issue or log a shift workaround
                  </h1>
                  <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                    Searches Live Added Notes first, then the Internal Support Guide, Quick Replies Library, and live crawled documentation from guide.cheatvault.net.
                  </p>
                </div>

                {/* Starter Scenarios */}
                <div className="space-y-3">
                  <h2 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Common ticket scenarios
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SAMPLE_PROMPTS.map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => {
                          setInputError(null);
                          void onSendMessage(sample.prompt);
                        }}
                        className="group text-left p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-display">
                            {sample.label}
                          </span>
                          <ArrowUpRight
                            className="w-4 h-4 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0 mt-0.5 transition-colors"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {sample.prompt}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Compact Source Priority Reference on narrower screens */}
                <div className="xl:hidden pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Priority order: 1. Live Notes ({activeNotes.length}) · 2. Internal Guide (7 pp.) · 3. Quick Replies ({quickRepliesCount}) · 4. guide.cheatvault.net ({crawledDocsCount ?? 'live'})
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6 pb-4" data-testid="chat-turn-list">
                {turns.map((turn) => (
                  <div key={turn.id} className="space-y-3">
                    {turn.role === 'agent' ? (
                      <div className="flex justify-end">
                        <div className="max-w-[88%] rounded-xl px-4 py-3 bg-slate-900 text-slate-50 dark:bg-sky-950/80 dark:border dark:border-sky-800/70 dark:text-slate-100">
                          <div className="flex items-center justify-between gap-4 mb-1">
                            <span className="text-[11px] font-medium text-slate-300 dark:text-sky-300">
                              Agent Query
                            </span>
                            <span className="text-[11px] font-mono tabular-nums text-slate-400">
                              {new Date(turn.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                            {turn.rawText}
                          </p>
                        </div>
                      </div>
                    ) : turn.error ? (
                      <div
                        role="alert"
                        className="rounded-xl p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 flex flex-wrap items-start justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
                            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span className="text-sm font-semibold font-display">
                              Assistant request failed
                            </span>
                          </div>
                          <p className="text-sm text-rose-800 dark:text-rose-300 leading-relaxed break-words">
                            {turn.error}
                          </p>
                        </div>
                        {(() => {
                          const idx = turns.findIndex((t) => t.id === turn.id);
                          const prevAgent = idx > 0 ? turns[idx - 1] : null;
                          if (!prevAgent || prevAgent.role !== 'agent') return null;
                          return (
                            <button
                              type="button"
                              disabled={isLoading}
                              onClick={() => void onSendMessage(prevAgent.rawText)}
                              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 hover:bg-rose-100/60 dark:hover:bg-rose-950/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                            >
                              Retry
                            </button>
                          );
                        })()}
                      </div>
                    ) : turn.structured?.mode === 'add_note' && turn.structured.extractedNote ? (
                      <NoteCapturedCard
                        note={turn.structured.extractedNote}
                        onViewNotes={() => onNavigate('notes')}
                      />
                    ) : turn.structured ? (
                      <StructuredAssistantCard structured={turn.structured} />
                    ) : null}
                  </div>
                ))}

                {isLoading && (
                  <div
                    className="rounded-xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400"
                    role="status"
                    aria-live="polite"
                  >
                    <Loader2 className="w-4 h-4 animate-spin text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                    <span>Checking Live Notes, Internal Support Guide, Quick Replies, and guide.cheatvault.net...</span>
                  </div>
                )}
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Sticky Composer */}
        <div className="shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3.5 sm:px-8">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-2">
            {inputError && (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {inputError}
              </p>
            )}
            <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus-within:border-sky-600 dark:focus-within:border-sky-500 transition-colors">
              <label htmlFor="agent-assist-input" className="sr-only">
                Paste customer issue or type /add-note
              </label>
              <textarea
                ref={textareaRef}
                id="agent-assist-input"
                rows={2}
                value={draftPrompt}
                onChange={(e) => {
                  onDraftChange(e.target.value);
                  if (inputError) setInputError(null);
                }}
                onKeyDown={handleKeyDown}
                placeholder='Paste a customer issue or type "/add-note: Topic | Issue | Fix"...'
                className="w-full resize-none bg-transparent px-4 pt-3 pb-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-500 focus:outline-none"
              />
              <div className="flex items-center justify-between gap-3 px-3 pb-2.5 pt-1 border-t border-slate-200/70 dark:border-slate-800/80">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={insertAddNotePrefix}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>/add-note</span>
                  </button>
                  <span className="hidden sm:inline text-xs text-slate-400 dark:text-slate-500">
                    Enter to send · Shift+Enter for newline
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-50 text-white dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isLoading ? 'Working...' : 'Assist'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Right Context Rail (Desktop xl+) */}
      <aside className="hidden xl:flex w-80 shrink-0 flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-y-auto p-5 space-y-6">
        {/* Source Priority Stack */}
        <section aria-labelledby="priority-stack-heading" className="space-y-3">
          <h2
            id="priority-stack-heading"
            className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-display"
          >
            Knowledge Priority Order
          </h2>
          <ol className="space-y-2.5 text-xs">
            <li className="flex items-baseline justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="text-left text-slate-800 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 font-medium cursor-pointer"
              >
                1. Live Added Notes
              </button>
              <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {activeNotes.length} active
              </span>
            </li>
            <li className="flex items-baseline justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onNavigate('guide')}
                className="text-left text-slate-800 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 font-medium cursor-pointer"
              >
                2. Internal Support Guide
              </button>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                7 pages
              </span>
            </li>
            <li className="flex items-baseline justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onNavigate('replies')}
                className="text-left text-slate-800 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 font-medium cursor-pointer"
              >
                3. Quick Replies Library
              </button>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {quickRepliesCount} macros
              </span>
            </li>
            <li className="flex items-baseline justify-between gap-2">
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="text-left text-slate-800 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 font-medium cursor-pointer"
              >
                4. guide.cheatvault.net
              </button>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {crawledDocsCount !== null ? `${crawledDocsCount} docs` : 'Live'}
              </span>
            </li>
          </ol>
        </section>

        {/* Active Shift Notes Preview */}
        <section aria-labelledby="active-notes-rail-heading" className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="active-notes-rail-heading"
              className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-display"
            >
              Active Shift Notes
            </h2>
            <button
              type="button"
              onClick={onOpenLogNoteModal}
              className="text-xs font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300 cursor-pointer"
            >
              Add note
            </button>
          </div>
          {activeNotes.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No active shift notes yet. Use /add-note to log workarounds.
            </p>
          ) : (
            <div className="space-y-3">
              {activeNotes.slice(0, 4).map((note) => (
                <div
                  key={note.id}
                  className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {note.topic}
                    </span>
                    <span className="font-mono tabular-nums shrink-0">{note.date}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {note.fix}
                  </p>
                </div>
              ))}
              {activeNotes.length > 4 && (
                <button
                  type="button"
                  onClick={() => onNavigate('notes')}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                >
                  View all {activeNotes.length} active notes
                </button>
              )}
            </div>
          )}
        </section>

        {/* Instant Intake Copy Kit (Section 3, pp. 3-4) */}
        <section aria-labelledby="triage-kit-heading" className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <h2
              id="triage-kit-heading"
              className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-display"
            >
              Intake Copy Kit (Guide pp. 3–4)
            </h2>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 py-1.5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  PC Checker Instructions
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  CV-PC-CheckerV1.1.exe · 4 steps
                </p>
              </div>
              <CopyButton
                text={pcCheckerBlock}
                ariaLabel="Copy PC Checker instructions"
                variant="subtle"
              />
            </div>

            <div className="flex items-center justify-between gap-2 py-1.5 border-t border-slate-100 dark:border-slate-800">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  Initial Triage Questions
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  6 questions · includes sordum check
                </p>
              </div>
              <CopyButton
                text={triageBlock}
                ariaLabel="Copy Initial Triage Questions"
                variant="subtle"
              />
            </div>

            <div className="flex items-center justify-between gap-2 py-1.5 border-t border-slate-100 dark:border-slate-800">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  Diagnostic Screenshots
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  11-item checklist · Sec 3.3
                </p>
              </div>
              <CopyButton
                text={diagnosticBlock}
                ariaLabel="Copy Full Diagnostic Screenshots Checklist"
                variant="subtle"
              />
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
}

function StructuredAssistantCard({
  structured,
}: {
  structured: NonNullable<ChatTurn['structured']>;
}) {
  const wordCount = countWords(structured.suggestedChatReply || '');
  const hasQuickReply = Boolean(
    structured.quickReplyMatch?.matched && structured.quickReplyMatch?.reply
  );

  return (
    <article
      className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800"
      data-testid="structured-assist-card"
    >
      {/* Conflict Alert (if Priority 1/2 contradicts Priority 4) */}
      {structured.conflictFlag?.hasConflict && (
        <div
          role="note"
          className="p-4 bg-amber-50/90 dark:bg-amber-950/30 rounded-t-xl flex items-start gap-3"
        >
          <AlertTriangle
            className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-amber-900 dark:text-amber-200 font-display">
              Source Conflict Flagged — Following Internal Guidance
            </p>
            <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
              {structured.conflictFlag.summary}
            </p>
            {(structured.conflictFlag.internalSource || structured.conflictFlag.publicSource) && (
              <p className="text-[11px] text-amber-700 dark:text-amber-400">
                Internal: {structured.conflictFlag.internalSource || 'Internal Notes'} · Public:{' '}
                {structured.conflictFlag.publicSource || 'guide.cheatvault.net'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* 1. Quick Reply Match */}
      {hasQuickReply && structured.quickReplyMatch.reply && (
        <div className="p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h3 className="text-xs font-semibold text-sky-700 dark:text-sky-400 font-display">
                Quick Reply Match
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {structured.quickReplyMatch.scenario || 'Approved macro'}
                {structured.quickReplyMatch.source ? ` · ${structured.quickReplyMatch.source}` : ''}
              </p>
            </div>
            <CopyButton
              text={structured.quickReplyMatch.reply}
              label="Copy Quick Reply"
              ariaLabel={`Copy matched Quick Reply ${structured.quickReplyMatch.scenario || ''}`}
              variant="subtle"
            />
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 rounded-lg p-3.5">
            {structured.quickReplyMatch.reply}
          </p>
        </div>
      )}

      {/* 2. Suggested Chat Reply */}
      <div className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-display">
              Suggested Chat Reply
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {wordCount} words
            </span>
          </div>
          <CopyButton
            text={structured.suggestedChatReply}
            label="Copy Reply"
            ariaLabel="Copy Suggested Chat Reply"
            variant="primary"
          />
        </div>
        <div className="text-[15px] text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
          {structured.suggestedChatReply}
        </div>
      </div>

      {/* 3. Internal Context & Steps */}
      <div className="p-5 space-y-3 bg-slate-50/60 dark:bg-slate-950/40 rounded-b-xl">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-display">
            Internal Context & Steps (Agent Only)
          </h3>
          {structured.crawledSourcesUsed && structured.crawledSourcesUsed.length > 0 && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Checked {structured.crawledSourcesUsed.length} live guide{' '}
              {structured.crawledSourcesUsed.length === 1 ? 'page' : 'pages'}
            </span>
          )}
        </div>

        <ul className="space-y-2.5 text-sm">
          {structured.internalContext.map((item, idx) => {
            const isVerify = item.needsVerify || item.point.includes('[VERIFY]');
            return (
              <li
                key={idx}
                className="flex flex-col gap-0.5 text-slate-700 dark:text-slate-300 leading-relaxed"
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                      isVerify ? 'bg-amber-600 dark:bg-amber-400' : 'bg-slate-400 dark:bg-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className={isVerify ? 'text-amber-900 dark:text-amber-200 font-medium' : ''}>
                    {item.point}
                  </span>
                </div>
                <span className="pl-3.5 text-xs italic text-slate-500 dark:text-slate-400">
                  Source: {item.source}
                </span>
              </li>
            );
          })}
        </ul>

        {structured.crawledSourcesUsed && structured.crawledSourcesUsed.length > 0 && (
          <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Website docs consulted:
            </span>
            {structured.crawledSourcesUsed.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-700 hover:underline dark:text-sky-400"
              >
                <span>{src.title}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </div>

      {/* 4. Ticket Closure Check Prompt */}
      {structured.closureCheck && (
        <div
          data-testid="closure-check-card"
          className={`p-4 sm:px-5 rounded-b-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            structured.closureCheck.canAskToClose
              ? 'bg-emerald-50/70 dark:bg-emerald-950/25'
              : 'bg-white dark:bg-slate-900'
          }`}
        >
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold font-display">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  structured.closureCheck.canAskToClose
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
                aria-hidden="true"
              />
              <span
                className={
                  structured.closureCheck.canAskToClose
                    ? 'text-emerald-900 dark:text-emerald-200'
                    : 'text-slate-700 dark:text-slate-300'
                }
              >
                {structured.closureCheck.canAskToClose
                  ? 'Ticket Closure Check — Ready to ask to close'
                  : 'Ticket Closure Check — Confirm resolution first'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {structured.closureCheck.reason}
            </p>
            <p className="text-xs text-slate-800 dark:text-slate-200 italic">
              &ldquo;{structured.closureCheck.suggestedClosureReply}&rdquo;
            </p>
          </div>
          <CopyButton
            text={structured.closureCheck.suggestedClosureReply}
            label="Copy Close Reply"
            ariaLabel="Copy suggested ticket closure quick reply"
            variant={structured.closureCheck.canAskToClose ? 'primary' : 'subtle'}
          />
        </div>
      )}
    </article>
  );
}

function NoteCapturedCard({
  note,
  onViewNotes,
}: {
  note: NonNullable<NonNullable<ChatTurn['structured']>['extractedNote']>;
  onViewNotes: () => void;
}) {
  const formattedBlock = formatStandardizedNoteBlock(note);

  return (
    <article
      className="rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/70 p-5 space-y-4"
      data-testid="captured-note-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-slate-100">
            Live Note Logged & Active (Priority 1)
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton
            text={formattedBlock}
            label="Copy Guide Block"
            ariaLabel="Copy standardized note block for master guide"
            variant="subtle"
          />
          <button
            type="button"
            onClick={onViewNotes}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300 cursor-pointer"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open Live Notes</span>
          </button>
        </div>
      </div>

      <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-sm">
        <p className="font-semibold text-slate-900 dark:text-slate-100 font-display">
          <span className="font-mono tabular-nums">{note.date}</span> · {note.topic}
        </p>
        <p className="text-slate-700 dark:text-slate-300">
          <strong className="font-semibold text-slate-900 dark:text-slate-100">Issue:</strong>{' '}
          {note.issue}
        </p>
        <p className="text-slate-700 dark:text-slate-300">
          <strong className="font-semibold text-slate-900 dark:text-slate-100">Fix/Note:</strong>{' '}
          {note.fix}
        </p>
        <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
          Status: {note.status} · Immediately applied to all upcoming queries
        </p>
      </div>
    </article>
  );
}
