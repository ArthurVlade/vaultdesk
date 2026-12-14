import { useMemo, useState } from 'react';
import { Archive, ArchiveRestore, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { LiveNote } from '../types/helpdesk';
import { formatStandardizedNoteBlock } from '../utils/knowledgeEngine';
import { CopyButton } from './CopyButton';

interface LiveNotesViewProps {
  notes: LiveNote[];
  isCloudSynced: boolean;
  canRestoreArchived: boolean;
  currentUid: string | null;
  onOpenAddModal: () => void;
  onEditNote: (note: LiveNote) => void;
  onToggleStatus: (note: LiveNote) => Promise<void>;
  onDeleteNote: (note: LiveNote) => Promise<void>;
}

export function LiveNotesView({
  notes,
  isCloudSynced,
  canRestoreArchived,
  currentUid,
  onOpenAddModal,
  onEditNote,
  onToggleStatus,
  onDeleteNote,
}: LiveNotesViewProps) {
  const [statusFilter, setStatusFilter] = useState<'Active' | 'Archived' | 'All'>('Active');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (statusFilter !== 'All' && n.status !== statusFilter) return false;
      if (!q) return true;
      return (
        n.topic.toLowerCase().includes(q) ||
        n.issue.toLowerCase().includes(q) ||
        n.fix.toLowerCase().includes(q) ||
        n.date.includes(q) ||
        n.authorName.toLowerCase().includes(q)
      );
    });
  }, [notes, statusFilter, searchQuery]);

  const activeCount = notes.filter((n) => n.status === 'Active').length;
  const archivedCount = notes.filter((n) => n.status === 'Archived').length;

  const allActiveExportBlock = useMemo(() => {
    return notes
      .filter((n) => n.status === 'Active')
      .map((n) => formatStandardizedNoteBlock(n))
      .join('\n\n');
  }, [notes]);

  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Priority 1 Knowledge Source · {isCloudSynced ? 'Team Cloud Sync' : 'Local Session'}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 font-display">
              Live Added Notes
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Shift workarounds, known bugs, and edge cases. Active entries override public documentation immediately.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {activeCount > 0 && (
              <CopyButton
                text={allActiveExportBlock}
                label="Copy All Active"
                ariaLabel="Copy all active notes in standardized master guide format"
                variant="subtle"
              />
            )}
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Log Shift Note</span>
            </button>
          </div>
        </div>

        {/* Search + Segmented Status Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="notes-search" className="sr-only">
              Search live notes
            </label>
            <input
              id="notes-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic, issue, workaround, or date..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter notes by status"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 rounded-lg self-start"
          >
            {(['Active', 'Archived', 'All'] as const).map((tab) => {
              const count =
                tab === 'Active' ? activeCount : tab === 'Archived' ? archivedCount : notes.length;
              const isSelected = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab} <span className="font-mono tabular-nums ml-1 opacity-75">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Notes List */}
        {filteredNotes.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-display">
              {searchQuery ? 'No matching shift notes found' : `No ${statusFilter.toLowerCase()} shift notes`}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Log new bugs, game patch workarounds, or edge cases here or by typing /add-note in Live Assist.
            </p>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Log First Shift Note</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4" data-testid="live-notes-list">
            {filteredNotes.map((note) => {
              const canEdit =
                !isCloudSynced ||
                note.isLocalOnly ||
                (note.status === 'Active' && (note.ownerId === currentUid || canRestoreArchived)) ||
                canRestoreArchived;
              const canToggle =
                !isCloudSynced ||
                note.isLocalOnly ||
                note.status === 'Active' ||
                canRestoreArchived;
              const canDelete =
                !isCloudSynced || note.isLocalOnly || note.ownerId === currentUid || canRestoreArchived;
              const isBusy = busyId === note.id;

              return (
                <article
                  key={note.id}
                  className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
                        {note.topic}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums">{note.date}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            note.status === 'Active'
                              ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                              : 'text-slate-500 dark:text-slate-400'
                          }
                        >
                          {note.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Logged by {note.authorName}</span>
                        {note.isLocalOnly && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Local session</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <CopyButton
                        text={formatStandardizedNoteBlock(note)}
                        label="Copy Block"
                        ariaLabel={`Copy standardized guide block for ${note.topic}`}
                        variant="subtle"
                      />
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => onEditNote(note)}
                          aria-label={`Edit note ${note.topic}`}
                          className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                      {canToggle && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={async () => {
                            setBusyId(note.id);
                            try {
                              await onToggleStatus(note);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          aria-label={
                            note.status === 'Active'
                              ? `Archive note ${note.topic}`
                              : `Restore note ${note.topic}`
                          }
                          className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {note.status === 'Active' ? (
                            <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ArchiveRestore className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}
                      {canDelete &&
                        (confirmDeleteId === note.id ? (
                          <div className="inline-flex items-center gap-1.5 pl-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={async () => {
                                setBusyId(note.id);
                                try {
                                  await onDeleteNote(note);
                                  setConfirmDeleteId(null);
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                            >
                              Confirm delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(note.id)}
                            aria-label={`Delete note ${note.topic}`}
                            className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Issue / Trigger
                      </p>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {note.issue}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Fix / Workaround
                      </p>
                      <p className="text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
                        {note.fix}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
