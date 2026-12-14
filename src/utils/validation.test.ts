import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLUEPRINT_LIMITS,
  generateSafeDocId,
  isSafeHttpUrl,
  validateLiveNoteInput,
  validateQuickReplyInput,
} from './validation';

test('generateSafeDocId conforms strictly to Firestore ID regex and length limits', () => {
  const id = generateSafeDocId('note!@#');
  assert.ok(BLUEPRINT_LIMITS.ID_PATTERN.test(id));
  assert.ok(id.length <= BLUEPRINT_LIMITS.ID_MAX);
});

test('validateLiveNoteInput enforces required fields and date format', () => {
  const badDate = validateLiveNoteInput({
    date: '12/10/2026',
    topic: 'TitanX',
    issue: 'Crash on launch',
    fix: 'Upgrade to Win 11 Pro',
  });
  assert.equal(badDate.ok, false);

  const shortTopic = validateLiveNoteInput({
    date: '2026-12-10',
    topic: 'A',
    issue: 'Crash on launch',
    fix: 'Upgrade to Win 11 Pro',
  });
  assert.equal(shortTopic.ok, false);

  const valid = validateLiveNoteInput({
    date: '2026-12-10',
    topic: '  TitanX  ',
    issue: '  Fails on Windows 11 Home  ',
    fix: '  Follow Section 4.7 upgrade steps  ',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data?.topic, 'TitanX');
});

test('validateQuickReplyInput blocks invalid categories and short bodies', () => {
  const invalidCat = validateQuickReplyInput({
    category: 'Unknown Category',
    scenario: 'Test',
    subtitle: 'Hint',
    reply: 'Valid reply text here',
  });
  assert.equal(invalidCat.ok, false);

  const valid = validateQuickReplyInput({
    category: 'Custom Team Macro',
    scenario: 'HWID Reset Notice',
    subtitle: 'When HWID reset requested',
    reply: 'I have submitted your HWID reset request. Please allow up to 30 minutes and try again.',
  });
  assert.equal(valid.ok, true);
});

test('isSafeHttpUrl blocks javascript: and data: URIs', () => {
  assert.equal(isSafeHttpUrl('https://guide.cheatvault.net/'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
});
