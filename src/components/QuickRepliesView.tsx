import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Search, Trash2, Upload } from 'lucide-react';
import type { QuickReply, QuickReplyCategory } from '../types/helpdesk';
import { ALLOWED_REPLY_CATEGORIES } from '../utils/validation';
import { CopyButton } from './CopyButton';

interface QuickRepliesViewProps {
  replies: QuickReply[];
  currentUid: string | null;
  isAdmin: boolean;
  onOpenAddModal: () => void;
  onDeleteCustomReply: (reply: QuickReply) => Promise<void>;
  onImportQuickReplies: (
    rawJson: string
  ) => Promise<{ ok: boolean; importedCount: number; skippedCount: number; error?: string }>;
}

export function QuickRepliesView({
  replies,
  currentUid,
  isAdmin,
  onOpenAddModal,
  onDeleteCustomReply,
  onImportQuickReplies,
}: QuickRepliesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | QuickReplyCategory>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImporting(true);
    setImportFeedback(null);
    try {
      const text = await file.text();
      const result = await onImportQuickReplies(text);
      if (result.ok) {
        const skipNote = result.skippedCount > 0 ? ` (${result.skippedCount} duplicates skipped)` : '';
        setImportFeedback({
          kind: 'ok',
          text: `Imported ${result.importedCount} panel quick ${result.importedCount === 1 ? 'reply' : 'replies'} into VaultDesk${skipNote}.`,
        });
      } else {
        setImportFeedback({
          kind: 'err',
          text: result.error || 'Could not import quick replies from that JSON file.',
        });
      }
    } catch {
      setImportFeedback({
        kind: 'err',
        text: 'Could not read the selected file. Export vaultdesk-panel-quick-replies.json from the Chrome Extension first.',
      });
    } finally {
      setImporting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return replies.filter((r) => {
      if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        r.scenario.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        r.reply.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [replies, searchQuery, selectedCategory]);

  const grouped = useMemo(() => {
    const map = new Map<string, QuickReply[]>();
    for (const r of filtered) {
      const list = map.get(r.category) || [];
      list.push(r);
      map.set(r.category, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Priority 3 Knowledge Source · {replies.length} approved macros
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 font-display">
              Quick Replies Library
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Canned responses from Section 1 of the Support Team Guide, custom team macros, and imported panel ⚡ replies.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
              aria-label="Import panel quick replies JSON file"
            />
            <button
              type="button"
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
              data-testid="import-panel-replies-btn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{importing ? 'Importing...' : 'Import Panel Replies (.json)'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Quick Reply</span>
            </button>
          </div>
        </div>

        {importFeedback && (
          <div
            role={importFeedback.kind === 'err' ? 'alert' : 'status'}
            className={`rounded-lg px-4 py-3 border flex items-center gap-2.5 text-xs ${
              importFeedback.kind === 'ok'
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/70 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/70 text-rose-800 dark:text-rose-200'
            }`}
          >
            {importFeedback.kind === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" aria-hidden="true" />
            )}
            <span>{importFeedback.text}</span>
          </div>
        )}

        {/* Search & Category Filter */}
        <div className="space-y-3">
          <div className="relative max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="quick-replies-search" className="sr-only">
              Search Quick Replies
            </label>
            <input
              id="quick-replies-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scenario, bank hold, update ETA, Discord..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter quick replies by category">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-slate-900 text-white dark:bg-sky-600'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              All Categories
            </button>
            {ALLOWED_REPLY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white dark:bg-sky-600'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grouped Tables */}
        {grouped.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-display">
              No Quick Replies match your filter
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Try clearing the search query or create a new custom team macro.
            </p>
          </div>
        ) : (
          <div className="space-y-8" data-testid="quick-replies-groups">
            {grouped.map(([category, items]) => (
              <section key={category} className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
                    {category}
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {items.length} {items.length === 1 ? 'reply' : 'replies'}
                  </span>
                </div>

                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                  {items.map((item) => {
                    const canDelete =
                      !item.isBuiltIn &&
                      (!currentUid || item.ownerId === currentUid || item.ownerId === 'local-session' || isAdmin);

                    return (
                      <div
                        key={item.id}
                        className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[220px_1fr_auto] gap-4 items-start hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <div className="space-y-0.5">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-display">
                            {item.scenario}
                          </h3>
                          <p className="text-xs italic text-slate-500 dark:text-slate-400">
                            {item.subtitle}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-1">
                            {item.source}
                          </p>
                        </div>

                        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                          {item.reply}
                        </p>

                        <div className="flex items-center gap-1.5 md:justify-end">
                          <CopyButton
                            text={item.reply}
                            label="Copy"
                            ariaLabel={`Copy '${item.scenario}' quick reply`}
                            variant="subtle"
                          />
                          {canDelete &&
                            (confirmDeleteId === item.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await onDeleteCustomReply(item);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 text-xs text-slate-500 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                aria-label={`Delete custom quick reply '${item.scenario}'`}
                                className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
