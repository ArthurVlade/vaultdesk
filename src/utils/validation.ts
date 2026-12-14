import type { QuickReplyCategory } from '../types/helpdesk';

/**
 * Validation constants synchronized verbatim with /firebase-blueprint.json
 * and /firestore.rules.
 */
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX: 128,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
  DISPLAY_NAME_MAX: 100,
  NOTE_TOPIC_MIN: 2,
  NOTE_TOPIC_MAX: 120,
  NOTE_ISSUE_MIN: 3,
  NOTE_ISSUE_MAX: 600,
  NOTE_FIX_MIN: 3,
  NOTE_FIX_MAX: 1500,
  REPLY_SCENARIO_MIN: 2,
  REPLY_SCENARIO_MAX: 120,
  REPLY_SUBTITLE_MIN: 1,
  REPLY_SUBTITLE_MAX: 160,
  REPLY_BODY_MIN: 5,
  REPLY_BODY_MAX: 1500,
  SESSION_TITLE_MAX: 140,
  MESSAGE_CONTENT_MAX: 8000,
} as const;

export const ALLOWED_REPLY_CATEGORIES: readonly QuickReplyCategory[] = [
  'Follow-ups & Ticket Closures',
  'Escalations & Software Updates',
  'Billing, Payments & Reseller Inquiries',
  'Troubleshooting & Intake',
  'Custom Team Macro',
] as const;

export function generateSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'doc';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${cleanPrefix}-${rand}`.slice(0, BLUEPRINT_LIMITS.ID_MAX);
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function validateLiveNoteInput(input: {
  date?: string;
  topic: string;
  issue: string;
  fix: string;
}): ValidationResult<{ date: string; topic: string; issue: string; fix: string }> {
  const date = (input.date?.trim() || getTodayIsoDate()).slice(0, 10);
  const topic = input.topic.trim();
  const issue = input.issue.trim();
  const fix = input.fix.trim();

  if (!BLUEPRINT_LIMITS.DATE_PATTERN.test(date)) {
    return { ok: false, error: 'Date must use YYYY-MM-DD format.' };
  }
  if (topic.length < BLUEPRINT_LIMITS.NOTE_TOPIC_MIN) {
    return { ok: false, error: 'Topic / System must be at least 2 characters.' };
  }
  if (issue.length < BLUEPRINT_LIMITS.NOTE_ISSUE_MIN) {
    return { ok: false, error: 'Issue / Trigger must be at least 3 characters.' };
  }
  if (fix.length < BLUEPRINT_LIMITS.NOTE_FIX_MIN) {
    return { ok: false, error: 'Fix / Workaround must be at least 3 characters.' };
  }

  return {
    ok: true,
    data: {
      date,
      topic: topic.slice(0, BLUEPRINT_LIMITS.NOTE_TOPIC_MAX),
      issue: issue.slice(0, BLUEPRINT_LIMITS.NOTE_ISSUE_MAX),
      fix: fix.slice(0, BLUEPRINT_LIMITS.NOTE_FIX_MAX),
    },
  };
}

export function validateQuickReplyInput(input: {
  category: string;
  scenario: string;
  subtitle: string;
  reply: string;
}): ValidationResult<{
  category: QuickReplyCategory;
  scenario: string;
  subtitle: string;
  reply: string;
}> {
  const category = input.category.trim() as QuickReplyCategory;
  const scenario = input.scenario.trim();
  const subtitle = input.subtitle.trim();
  const reply = input.reply.trim();

  if (!ALLOWED_REPLY_CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please choose a valid Quick Reply category.' };
  }
  if (scenario.length < BLUEPRINT_LIMITS.REPLY_SCENARIO_MIN) {
    return { ok: false, error: 'Scenario title must be at least 2 characters.' };
  }
  if (subtitle.length < BLUEPRINT_LIMITS.REPLY_SUBTITLE_MIN) {
    return { ok: false, error: 'Short trigger hint is required.' };
  }
  if (reply.length < BLUEPRINT_LIMITS.REPLY_BODY_MIN) {
    return { ok: false, error: 'Reply body must be at least 5 characters.' };
  }

  return {
    ok: true,
    data: {
      category,
      scenario: scenario.slice(0, BLUEPRINT_LIMITS.REPLY_SCENARIO_MAX),
      subtitle: subtitle.slice(0, BLUEPRINT_LIMITS.REPLY_SUBTITLE_MAX),
      reply: reply.slice(0, BLUEPRINT_LIMITS.REPLY_BODY_MAX),
    },
  };
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
