import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { QuickReplyCategory } from '../types/helpdesk';
import {
  ALLOWED_REPLY_CATEGORIES,
  BLUEPRINT_LIMITS,
  validateQuickReplyInput,
} from '../utils/validation';

interface QuickReplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    category: QuickReplyCategory;
    scenario: string;
    subtitle: string;
    reply: string;
  }) => Promise<void>;
}

export function QuickReplyModal({ isOpen, onClose, onSave }: QuickReplyModalProps) {
  const [category, setCategory] = useState<QuickReplyCategory>('Custom Team Macro');
  const [scenario, setScenario] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [reply, setReply] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCategory('Custom Team Macro');
    setScenario('');
    setSubtitle('');
    setReply('');
    setError(null);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateQuickReplyInput({ category, scenario, subtitle, reply });
    if (!res.ok || !res.data) {
      setError(res.error || 'Please check the required fields.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(res.data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save Quick Reply.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
    >
      <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="qr-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
            New Team Quick Reply
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick reply modal"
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

          <div className="space-y-1.5">
            <label htmlFor="qr-category" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Category
            </label>
            <select
              id="qr-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as QuickReplyCategory)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
            >
              {ALLOWED_REPLY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="qr-scenario" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Scenario Name
              </label>
              <input
                id="qr-scenario"
                type="text"
                maxLength={BLUEPRINT_LIMITS.REPLY_SCENARIO_MAX}
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                placeholder="e.g., HWID Reset Confirmed"
                required
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="qr-subtitle" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                When to Use (Trigger)
              </label>
              <input
                id="qr-subtitle"
                type="text"
                maxLength={BLUEPRINT_LIMITS.REPLY_SUBTITLE_MAX}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g., After resetting HWID on panel"
                required
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="qr-reply" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Canned Message
            </label>
            <textarea
              id="qr-reply"
              rows={4}
              maxLength={BLUEPRINT_LIMITS.REPLY_BODY_MAX}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write the exact copy-pasteable message for live chat..."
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
              {saving ? 'Saving...' : 'Add Quick Reply'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
