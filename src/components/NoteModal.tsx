import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { LiveNote } from '../types/helpdesk';
import { BLUEPRINT_LIMITS, getTodayIsoDate, validateLiveNoteInput } from '../utils/validation';

interface NoteModalProps {
  isOpen: boolean;
  editingNote: LiveNote | null;
  onClose: () => void;
  onSave: (data: { date: string; topic: string; issue: string; fix: string }) => Promise<void>;
}

export function NoteModal({ isOpen, editingNote, onClose, onSave }: NoteModalProps) {
  const [date, setDate] = useState(getTodayIsoDate());
  const [topic, setTopic] = useState('');
  const [issue, setIssue] = useState('');
  const [fix, setFix] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingNote) {
      setDate(editingNote.date);
      setTopic(editingNote.topic);
      setIssue(editingNote.issue);
      setFix(editingNote.fix);
    } else {
      setDate(getTodayIsoDate());
      setTopic('');
      setIssue('');
      setFix('');
    }
    setError(null);
  }, [isOpen, editingNote]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateLiveNoteInput({ date, topic, issue, fix });
    if (!result.ok || !result.data) {
      setError(result.error || 'Please fill out all required fields.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(result.data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save note.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
    >
      <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="note-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
            {editingNote ? 'Edit Shift Note' : 'Log Live Shift Note'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close note modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="note-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Date
              </label>
              <input
                id="note-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="note-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Topic / System / Product
              </label>
              <input
                id="note-topic"
                type="text"
                maxLength={BLUEPRINT_LIMITS.NOTE_TOPIC_MAX}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Apex Astralis, TitanX, Loader Proxy"
                required
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="note-issue" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Issue / Trigger
            </label>
            <textarea
              id="note-issue"
              rows={2}
              maxLength={BLUEPRINT_LIMITS.NOTE_ISSUE_MAX}
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="Brief description of the symptom or edge case..."
              required
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="note-fix" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Fix / Workaround
            </label>
            <textarea
              id="note-fix"
              rows={3}
              maxLength={BLUEPRINT_LIMITS.NOTE_FIX_MAX}
              value={fix}
              onChange={(e) => setFix(e.target.value)}
              placeholder="Exact troubleshooting steps or agent guidance..."
              required
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white dark:bg-sky-600 dark:hover:bg-sky-500 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : editingNote ? 'Save Changes' : 'Save Live Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
