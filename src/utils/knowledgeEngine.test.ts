import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHelpdeskSystemInstruction,
  countWords,
  detectAddNoteCommand,
  formatStandardizedNoteBlock,
  formatTicketContextForPrompt,
  matchQuickReplies,
  parseGuideSlug,
  parseNoteFallback,
  parsePanelQuickRepliesImport,
  scoreGuideUrls,
  validateGuideUrl,
} from './knowledgeEngine';
import {
  BUILT_IN_QUICK_REPLIES,
  INITIAL_LOCAL_SHIFT_NOTES,
  INITIAL_TRIAGE_QUESTIONS,
} from '../data/internalSupportGuide';
import type { CrawledGuideEntry } from '../types/helpdesk';

test('detectAddNoteCommand recognizes /add-note and Add note: prefixes', () => {
  const r1 = detectAddNoteCommand('/add-note: TitanX | Win 11 Home crash | Upgrade via Section 4.7');
  assert.equal(r1.isAddNote, true);
  assert.equal(r1.body, 'TitanX | Win 11 Home crash | Upgrade via Section 4.7');

  const r2 = detectAddNoteCommand('Add note: Rust server issue — join official server first');
  assert.equal(r2.isAddNote, true);
  assert.equal(r2.body, 'Rust server issue — join official server first');

  const r3 = detectAddNoteCommand('Customer asks when software update will be done');
  assert.equal(r3.isAddNote, false);
});

test('parseNoteFallback extracts structured fields and defaults date', () => {
  const parsed = parseNoteFallback(
    'Apex Astralis | Overlay flickers on 24H2 | Disable HAGS and switch to Borderless',
    '2026-12-10'
  );
  assert.equal(parsed.date, '2026-12-10');
  assert.equal(parsed.topic, 'Apex Astralis');
  assert.equal(parsed.issue, 'Overlay flickers on 24H2');
  assert.equal(parsed.fix, 'Disable HAGS and switch to Borderless');
  assert.equal(parsed.status, 'Active');
});

test('formatStandardizedNoteBlock outputs exact required markdown format', () => {
  const formatted = formatStandardizedNoteBlock({
    date: '2026-12-10',
    topic: 'TitanX',
    issue: 'Fails on Windows 11 Home',
    fix: 'Upgrade to Windows 11 Pro offline',
    status: 'Active',
  });
  assert.equal(
    formatted,
    [
      '> **2026-12-10 | TitanX**',
      '> - **Issue:** Fails on Windows 11 Home',
      '> - **Fix/Note:** Upgrade to Windows 11 Pro offline',
      '> - **Status:** Active',
    ].join('\n')
  );
});

test('validateGuideUrl strictly enforces guide.cheatvault.net HTTPS allowlist', () => {
  assert.equal(validateGuideUrl('https://guide.cheatvault.net/apex-legends/astralis-external').valid, true);
  assert.equal(validateGuideUrl('http://guide.cheatvault.net/apex-legends/astralis-external').valid, false);
  assert.equal(validateGuideUrl('https://169.254.169.254/latest/meta-data/').valid, false);
  assert.equal(validateGuideUrl('https://evil.com/guide.cheatvault.net').valid, false);
  assert.equal(validateGuideUrl('https://user:pass@guide.cheatvault.net/').valid, false);
  assert.equal(validateGuideUrl('https://guide.cheatvault.net/../etc/passwd').valid, false);
});

test('matchQuickReplies prioritizes exact scenario intents including 295-ticket macros', () => {
  const updateMatches = matchQuickReplies('Customer asks when will the software update be done?', BUILT_IN_QUICK_REPLIES);
  assert.equal(updateMatches[0]?.scenario, 'Software update ETA');

  const bankMatches = matchQuickReplies('User topped up balance but funds did not arrive yet', BUILT_IN_QUICK_REPLIES);
  assert.equal(bankMatches[0]?.scenario, 'Top-up not received');

  const vbsMatches = matchQuickReplies('Intel VT-x unavailable in BIOS even though enabled', BUILT_IN_QUICK_REPLIES);
  assert.equal(vbsMatches[0]?.id, 'qr-disable-vbs');

  const code59Matches = matchQuickReplies('Card declined bank code 59 payment not processed', BUILT_IN_QUICK_REPLIES);
  assert.equal(code59Matches[0]?.id, 'qr-bank-code-59');

  const rustdeskMatches = matchQuickReplies('Need to connect with RustDesk remote support', BUILT_IN_QUICK_REPLIES);
  assert.equal(rustdeskMatches[0]?.id, 'qr-rustdesk-remote');

  const fluentMatches = matchQuickReplies('Fluent BSOD blue screen when starting Rust', BUILT_IN_QUICK_REPLIES);
  assert.equal(fluentMatches[0]?.id, 'qr-fluent-bsod-fix');

  const hwidMatches = matchQuickReplies('How do I verify HWID spoofer changed my serial?', BUILT_IN_QUICK_REPLIES);
  assert.equal(hwidMatches[0]?.id, 'qr-hwid-verify-ps');

  const cryptoMatches = matchQuickReplies('ZentroPay expired invoice invalid address after crypto payment', BUILT_IN_QUICK_REPLIES);
  assert.equal(cryptoMatches[0]?.id, 'qr-crypto-expired-invoice');

  const dcontrolMatches = matchQuickReplies('What is the dControl password to disable Defender?', BUILT_IN_QUICK_REPLIES);
  assert.equal(dcontrolMatches[0]?.id, 'qr-dcontrol-setup');
});

test('matchQuickReplies matches newly baked-in Support Panel (/api/tickets/canned) macros', () => {
  assert.ok(BUILT_IN_QUICK_REPLIES.length >= 59);

  assert.equal(
    matchQuickReplies('Customer has FROST 25H2 Windows 11 issue', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-frost-25h2'
  );
  assert.equal(
    matchQuickReplies('Getting 0x1412 error on Spectrum loader', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-spectrum-0x1412'
  );
  assert.equal(
    matchQuickReplies('CRIMSON menu not showing in game', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-crimson-no-menu'
  );
  assert.equal(
    matchQuickReplies('Rust Serenity says Required resource not found', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-serenity-required-resource'
  );
  assert.equal(
    matchQuickReplies('Valorant HVCI conflict after previous HWID ban', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-val-hvci-conflict'
  );
  assert.equal(
    matchQuickReplies('PC crashed with DPC WatchDog Violation BSOD', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-dpc-watchdog'
  );
  assert.equal(
    matchQuickReplies('No flash drive how to use OsMount virtual USB', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-osmount-virtual-usb'
  );
  assert.equal(
    matchQuickReplies('When i use the spoofer and i use the cheat it says hwid miss match', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-hwid-mismatch-reset'
  );
  assert.equal(
    matchQuickReplies('Star Temp Spoofer cleaner failed with code CLN-01', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-cln01-cleaner'
  );
  assert.equal(
    matchQuickReplies('Loader says FACEIT AC is running but I do not have it installed', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-faceit-ac-false-positive'
  );
  assert.equal(
    matchQuickReplies('Failed to remove LocalAppData Steam directory: Access is denied (os error 5)', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-nfa-os-error-5'
  );
  assert.equal(
    matchQuickReplies('How long does it take to get my $1 for the review on Trustpilot?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-review-reward-claim'
  );
  assert.equal(
    matchQuickReplies('How do I turn on my Windows Defender again?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-reenable-defender'
  );

  // Verify queryContext prunes unrelated playbooks & replies for fast latency while keeping HWID & CLN-01 guidance
  const focusedPrompt = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: BUILT_IN_QUICK_REPLIES,
    crawledPages: [],
    todayIso: '2026-12-14',
    queryContext: 'When i use the spoofer and i use the cheat it says hwid miss match krush sky temp spoofer',
  });
  assert.ok(focusedPrompt.length < 36000, `Expected pruned prompt < 36000 chars, got ${focusedPrompt.length}`);
  assert.ok(focusedPrompt.includes('HWID Mismatch, HWID Reset & Missing Order Verification'));

  const clnPrompt = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: BUILT_IN_QUICK_REPLIES,
    crawledPages: [],
    todayIso: '2026-12-19',
    queryContext: 'Star Temp Spoofer cleaner CLN-01 clean system trace failed',
  });
  assert.ok(clnPrompt.length < 36000, `Expected pruned CLN-01 prompt < 36000 chars, got ${clnPrompt.length}`);
  assert.ok(clnPrompt.includes('Cleaner CLN-01 Error'));
});

test('scoreGuideUrls selects matching game and product documentation pages', () => {
  const sampleEntries: CrawledGuideEntry[] = [
    {
      url: 'https://guide.cheatvault.net/apex-legends/astralis-external',
      slug: 'apex-legends/astralis-external',
      category: 'Apex Legends',
      title: 'Astralis External',
    },
    {
      url: 'https://guide.cheatvault.net/rust/serenity-external',
      slug: 'rust/serenity-external',
      category: 'Rust',
      title: 'Serenity External',
    },
    {
      url: 'https://guide.cheatvault.net/pubg/titanx-external',
      slug: 'pubg/titanx-external',
      category: 'PUBG',
      title: 'Titanx External',
    },
  ];
  const matched = scoreGuideUrls('Customer has issue launching Astralis for Apex Legends', sampleEntries, 2);
  assert.equal(matched[0]?.url, 'https://guide.cheatvault.net/apex-legends/astralis-external');
});

test('parseGuideSlug formats game categories and acronyms cleanly', () => {
  const parsed = parseGuideSlug('https://guide.cheatvault.net/apex-legends/cheatvault-ai-aimbot');
  assert.equal(parsed.category, 'Apex Legends');
  assert.equal(parsed.title, 'Cheatvault AI Aimbot');
});

test('formatTicketContextForPrompt formats redacted ticket metadata and transcript', () => {
  const block = formatTicketContextForPrompt({
    ticketId: '23236',
    department: 'TECHNICAL',
    product: 'Arkancore Internal Cheat',
    topic: 'VT-x unavailable',
    status: 'open',
    recentMessages: [
      { role: 'customer', text: 'Intel VT-x is unavailable' },
      { role: 'agent', text: 'Please check msinfo32' },
    ],
  });
  assert.ok(block.includes('Ticket #23236'));
  assert.ok(block.includes('Product: Arkancore Internal Cheat'));
  assert.ok(block.includes('[CUSTOMER] Intel VT-x is unavailable'));
  assert.ok(block.includes('[AGENT] Please check msinfo32'));
  assert.equal(formatTicketContextForPrompt(undefined), '');
});

test('buildHelpdeskSystemInstruction orders sources 1 through 4 and includes 295-ticket Shift Playbooks', () => {
  const prompt = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: BUILT_IN_QUICK_REPLIES,
    crawledPages: [],
    todayIso: '2026-12-10',
  });
  const idx1 = prompt.indexOf('=== SOURCE 1: LIVE ADDED NOTES');
  const idx2 = prompt.indexOf('=== SOURCE 2: INTERNAL SUPPORT GUIDE');
  const idxPlaybooks = prompt.indexOf('=== VERIFIED SHIFT PLAYBOOKS');
  const idx3 = prompt.indexOf('=== SOURCE 3: QUICK REPLIES LIBRARY');
  const idx4 = prompt.indexOf('=== SOURCE 4: OFFICIAL WEBSITE SUPPORT GUIDE');
  assert.ok(idx1 > 0 && idx2 > idx1 && idxPlaybooks > idx2 && idx3 > idxPlaybooks && idx4 > idx3);
  assert.ok(prompt.includes('[VERIFY]'));
  assert.ok(prompt.includes('INTERNAL ONLY'));
  assert.ok(prompt.includes('Aventus Code 57'));
  assert.ok(prompt.includes('cv-inticivus'));
  assert.ok(prompt.includes('sordum'));
  assert.ok(prompt.includes('Get-CimInstance Win32_ComputerSystemProduct'));
  assert.ok(prompt.includes('Unlock All (R6 Siege)'));
  assert.ok(prompt.includes('FIRST-TIME BUYER SORDUM / DCONTROL CHECK'));
  assert.ok(prompt.includes('TICKET CLOSURE CHECK'));
  assert.equal(countWords('One two three four'), 4);
});

test('INITIAL_TRIAGE_QUESTIONS explicitly asks first-time buyers about Defender Control (sordum)', () => {
  assert.equal(INITIAL_TRIAGE_QUESTIONS.length, 6);
  assert.ok(
    INITIAL_TRIAGE_QUESTIONS.some((q) => /sordum/i.test(q) && /dcontrol|defender control/i.test(q))
  );
});

test('parsePanelQuickRepliesImport cleans HTML, categorizes, deduplicates, and rejects invalid JSON', () => {
  const sampleJson = JSON.stringify({
    replies: [
      {
        title: '0x1412 spectrum error DGN',
        content: '<p>download this fixer</p><p>link : https://mega.nz/file/demo</p>',
      },
      {
        title: '0x1412 spectrum error DGN',
        content: '<p>download this fixer</p><p>link : https://mega.nz/file/demo</p>',
      },
      {
        title: 'ban form',
        content: '<p>we&#39;re very sorry to hear about your banned, please fill out the ban report form.</p>',
      },
      {
        title: 'close ticket',
        content: '<p>Is there anything else I can help with, or may I go ahead and close this ticket?</p>',
      },
    ],
  });

  const parsed = parsePanelQuickRepliesImport(sampleJson);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.replies.length, 3);
  assert.equal(parsed.replies[0].scenario, '0x1412 spectrum error DGN');
  assert.equal(parsed.replies[0].reply, 'download this fixer\nlink : https://mega.nz/file/demo');
  assert.equal(parsed.replies[0].category, 'Troubleshooting & Intake');
  assert.equal(parsed.replies[1].category, 'Escalations & Software Updates');
  assert.equal(parsed.replies[2].category, 'Follow-ups & Ticket Closures');

  const bad = parsePanelQuickRepliesImport('{not valid json');
  assert.equal(bad.ok, false);
});
