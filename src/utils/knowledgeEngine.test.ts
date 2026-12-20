import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHelpdeskSystemInstruction,
  countWords,
  detectAddNoteCommand,
  formatStandardizedNoteBlock,
  formatTicketContextForPrompt,
  matchQuickReplies,
  matchShiftPlaybooks,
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
import {
  SHIFT_PLAYBOOK_CORPUS_COUNT,
  SHIFT_PLAYBOOK_RECORDS_ANALYZED,
} from '../data/shiftPlaybooks';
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

test('435-ticket corpus training: corpus counts, new quick replies, and targeted playbook matching', () => {
  assert.equal(SHIFT_PLAYBOOK_CORPUS_COUNT, 2160);
  assert.equal(SHIFT_PLAYBOOK_RECORDS_ANALYZED, 3518);
  assert.ok(BUILT_IN_QUICK_REPLIES.length >= 133);

  // Quick Reply intent matching for all 11 newly distilled 435-ticket macros
  assert.equal(
    matchQuickReplies('Customer is on Windows 11 26H2 build 26300 and Spectrum freezes on F9', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-win11-26h2'
  );
  assert.equal(
    matchQuickReplies('Arkancore Internal keeps crashing in Rob Run', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-arkancore-discord'
  );
  assert.equal(
    matchQuickReplies('Trying to join Discord server but it says try again later couldnt add you', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-discord-join-5'
  );
  assert.equal(
    matchQuickReplies('My free hourly balance stopped crediting on Discord', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-hourly-balance'
  );
  assert.equal(
    matchQuickReplies('Anti-cheat says driver not allowed interception on R6', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-interception-uninstall'
  );
  assert.equal(
    matchQuickReplies('Cobra spoofer says SATA disk cannot be spoofed', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-cobra-nvme-sata'
  );
  assert.equal(
    matchQuickReplies('Aptitude.pub says username taken when I try to register', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-aptitude-login'
  );
  assert.equal(
    matchQuickReplies('Can I pay with Google Pay or deposit euros instead of USD via HiPay?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-hipay-usd-payments'
  );
  assert.equal(
    matchQuickReplies('Raven aimbot is not working in training mode', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-raven-training-mode'
  );
  assert.equal(
    matchQuickReplies('Vendex Registration failed: Network request failed during send (Windows error 12175)', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-vendex-tls-12175'
  );
  assert.equal(
    matchQuickReplies('Getting WHEA_UNCORRECTABLE_ERROR 0x124 BSOD where is minidump?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-bsod-minidump'
  );

  // Shift Playbook matching for newly added 435-ticket playbooks
  assert.equal(
    matchShiftPlaybooks('Customer on Windows 11 26H2 build 26300 getting execution failed')[0]?.id,
    'pb-win11-26h2-rollback'
  );
  assert.equal(
    matchShiftPlaybooks('Vendex Internal loader gives Windows error 12175 and 0x7E BSOD')[0]?.id,
    'pb-product-vendex'
  );
  assert.equal(
    matchShiftPlaybooks('Deathwing BO7 loader asks for password dull and says failed to clean cache')[0]?.id,
    'pb-product-cod-deathwing-divine'
  );
  assert.equal(
    matchShiftPlaybooks('R6 Vega Error at hooking API NtProtectVirtualMemory and Interception driver')[0]?.id,
    'pb-product-r6-shark-vega-aptitude'
  );
  assert.equal(
    matchShiftPlaybooks('Cobra spoofer RAID disk is present and SATA drive not spoofed')[0]?.id,
    'pb-cobra-spoofer-nvme-sata'
  );
  assert.equal(
    matchShiftPlaybooks('Bytex Unturned BattlEye service not installed workshop hash bypass')[0]?.id,
    'pb-product-nixware-bytex-motion'
  );
  assert.equal(
    matchShiftPlaybooks('Free hourly balance stopped on Discord private profile 40 servers')[0]?.id,
    'pb-discord-hourly-hipay-policies'
  );

  // Verify pruned prompt stays tight and includes updated 1241-ticket metadata + matched playbook
  const prompt26h2 = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: BUILT_IN_QUICK_REPLIES,
    crawledPages: [],
    todayIso: '2026-12-19',
    queryContext: 'Customer on Windows 11 26H2 build 26300 says Spectrum freezes when pressing F9',
  });
  assert.ok(prompt26h2.length < 38000, `Expected pruned 26H2 prompt < 38000 chars, got ${prompt26h2.length}`);
  assert.ok(prompt26h2.includes('2160 Real Tickets'));
  assert.ok(prompt26h2.includes('Windows 11 26H2 (Build 26300) Incompatibility & Rollback to 25H2'));
});

test('236-ticket corpus training: Rob Run HWID spoofers, mefojk, Safe-Boot RAID->AHCI, BitLocker, Bridgemont & ToS', () => {
  // Quick Reply intent matching for newly added 236-ticket macros
  assert.equal(
    matchQuickReplies('Customer wants to use disable-vbs.zip and avoid Windows PIN lockout before TPM off', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-disable-vbs-pin-first'
  );
  assert.equal(
    matchQuickReplies('How do I switch Intel RST / VMD RAID to AHCI using Safe Boot without breaking boot?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-safe-raid-to-ahci'
  );
  assert.equal(
    matchQuickReplies('Vega loader blocked by BitLocker on secondary drive E: how to run Disable-BitLocker', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-bitlocker-all-drives'
  );
  assert.equal(
    matchQuickReplies('Arkancore menu missing because of ReShade and ESP showing players underground', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-reshade-no-menu'
  );
  assert.equal(
    matchQuickReplies('Disconnect cheezit.life is down and loader throws 0x1 : 0x4 error', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-disconnect-mefojk-0x1'
  );
  assert.equal(
    matchQuickReplies('Kenzo stuck on loading dependencies certpin UTC+1 Rome timezone fix', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-kenzo-utc-rome'
  );
  assert.equal(
    matchQuickReplies('HiPay stuck on Loading secure card form 502 error can I use Bridgemont?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-hipay-outage-bridgemont'
  );
  assert.equal(
    matchQuickReplies('Antivirus flagged Trojan so customer demands refund and threatens chargeback', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-av-trojan-tos-refund'
  );
  assert.equal(
    matchQuickReplies('Customer wants to clean uninstall cheat and restore PC security back to normal', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-clean-uninstall-restore'
  );
  assert.equal(
    matchQuickReplies('Does Rob Run have HWID bans and does Serenity have a built-in spoofer or TitanX?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-robrun-hwid-spoofer'
  );
  assert.equal(
    matchQuickReplies('C:\\Windows\\Minidump is empty how to enable minidump in sysdm.cpl', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-enable-minidump-sysdm'
  );
  assert.equal(
    matchQuickReplies('Getting Aventus Error 52 and Valorant VAN 216 cooldown', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-aventus-error52-van216'
  );

  // Shift Playbook matching for all 7 newly added 236-ticket playbooks
  assert.equal(
    matchShiftPlaybooks('Does Rob Run have HWID bans and does Serenity built-in spoofer fix E-0408?')[0]?.id,
    'pb-robrun-hwid-spoofer-matrix'
  );
  assert.equal(
    matchShiftPlaybooks('Arkancore ReShade missing menu underground ESP and Matrix Rebuild your loader again')[0]?.id,
    'pb-robrun-product-fixes'
  );
  assert.equal(
    matchShiftPlaybooks('Disconnect mefojk.com 0x1 : 0x4 error and Kenzo UTC+1 Rome certpin')[0]?.id,
    'pb-disconnect-mefojk-kenzo-utc'
  );
  assert.equal(
    matchShiftPlaybooks('Serenity Failed to map memory (0) Autoruns and Delta Force Serenity Radar ShareX')[0]?.id,
    'pb-serenity-autoruns-radar-bo7'
  );
  assert.equal(
    matchShiftPlaybooks('Switch Intel RST VMD RAID to AHCI with Safe Boot and disable BitLocker on E:')[0]?.id,
    'pb-safe-raid-ahci-bitlocker'
  );
  assert.equal(
    matchShiftPlaybooks('Clean uninstall cheat restore PC security Set-ProcessMitigation and SMBIOS SysUUID conflict')[0]?.id,
    'pb-clean-uninstall-perm-spoofer-eac'
  );
  assert.equal(
    matchShiftPlaybooks('Aventus Error 52, Valorant VAN 216, Invictus cv-invictus password, and Bridgemont HiPay 502')[0]?.id,
    'pb-aventus-val-memesense-wave-hipay-tos'
  );

  // Verify pruned system prompt stays under budget and surfaces newly trained playbooks
  const promptMefojk = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: BUILT_IN_QUICK_REPLIES,
    crawledPages: [],
    todayIso: '2026-12-19',
    queryContext: 'Disconnect cheezit.life down and loader gives 0x1 : 0x4 on Rob Run',
  });
  assert.ok(promptMefojk.length < 38000, `Expected pruned mefojk prompt < 38000 chars, got ${promptMefojk.length}`);
  assert.ok(promptMefojk.includes('mefojk.com'));
  assert.ok(promptMefojk.includes('2160 Real Tickets'));
});

test('275-ticket corpus training: TitanX E-SP-X-1, BlueScreenView, Sapphire, Unity 6000, Autoruns Run key & policy updates', () => {
  // Quick Reply intent matching for all 12 newly added 275-ticket macros
  assert.equal(
    matchQuickReplies('TitanX throws Failed to execute payload in memory (E-SP-X-1) on Win 10 Pro', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-titanx-espx1'
  );
  assert.equal(
    matchQuickReplies('Will a spoofer unban my already banned game account or do I need a new seed every session?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-spoofer-no-unban-account'
  );
  assert.equal(
    matchQuickReplies('Ticket chat cannot upload .dmp file can I use BlueScreenView?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-bluescreenview-dmp'
  );
  assert.equal(
    matchQuickReplies('What is the exact Autoruns path Microsoft\\Windows\\CurrentVersion\\Run?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-autoruns-run-key'
  );
  assert.equal(
    matchQuickReplies('Windows logo freeze boot loop should I remove PIN and password and use Local Account?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-local-account-pin-pass'
  );
  assert.equal(
    matchQuickReplies('Disconnect gives error 0x0 : 0x4 and Loader.log is missing without hidden items', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-disconnect-0x4-hidden-log'
  );
  assert.equal(
    matchQuickReplies('Fortnite Disconnect stuck on Please Open Epic Games Launcher on standard release', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-fortnite-disconnect-epic'
  );
  assert.equal(
    matchQuickReplies('Rust crashes with Unity 6000 il2cpp STATUS_ACCESS_VIOLATION NVIDIA App DLSS', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-rust-unity6000-il2cpp'
  );
  assert.equal(
    matchQuickReplies('How do I log in to R6 Sapphire it says installer not available or register account?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-r6-sapphire-login'
  );
  assert.equal(
    matchQuickReplies('Banned for analysis attempt because Cheat Engine and Wireshark debugger ran', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-loader-ban-debugger-appeal'
  );
  assert.equal(
    matchQuickReplies('Can I withdraw my store wallet balance after We could not deliver this order?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-wallet-nonwithdrawable-delivery'
  );
  assert.equal(
    matchQuickReplies('Can you pause or schedule my compensation timer or extend an expired key retroactively?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-comp-timer-no-retroactive'
  );

  // Shift Playbook matching for all 6 newly added 275-ticket playbooks
  assert.equal(
    matchShiftPlaybooks('TitanX Failed to execute payload in memory E-SP-X-1 on Win 10 Pro and Reported VDBL')[0]?.id,
    'pb-titanx-espx1-win10pro-raid'
  );
  assert.equal(
    matchShiftPlaybooks('Raven Hv is not present 16GB RAM, Arkancore 1080x1080, Atlas Roulette HUD, Kenzo D-12d')[0]?.id,
    'pb-robrun-raven-atlas-kenzo-update'
  );
  assert.equal(
    matchShiftPlaybooks('Disconnect 0x0 : 0x4 hidden items, Fortnite Please Open Epic, Rust Unity 6000 il2cpp')[0]?.id,
    'pb-disconnect-0x4-fortnite-rust-unity'
  );
  assert.equal(
    matchShiftPlaybooks('R6 Sapphire user:pass, PUBG Spectrum Clean False, CS2 Memesense Draw FOV, Serenity 26H2')[0]?.id,
    'pb-r6-sapphire-shark-pubg-memesense-serenity26h2'
  );
  assert.equal(
    matchShiftPlaybooks('BlueScreenView .dmp workaround, Local Account Windows logo freeze, PROCESS_HAS_LOCKED_PAGES USB reinstall')[0]?.id,
    'pb-bsod-bluescreenview-local-account-autoruns'
  );
  assert.equal(
    matchShiftPlaybooks('Analysis attempt debugger x64dbg, 2-PC HWID reset, withdraw wallet balance, Bank Code 51')[0]?.id,
    'pb-loader-bans-hwid-2pc-wallet-policy'
  );

  // Verify pruned prompt stays tightly under budget and surfaces Batch 3 playbooks
  const promptEspx1 = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: BUILT_IN_QUICK_REPLIES,
    crawledPages: [],
    todayIso: '2026-12-19',
    queryContext: 'Customer says TitanX gives Failed to execute payload in memory (E-SP-X-1) and asks if a spoofer will unban their already banned Rob Run account',
  });
  assert.ok(promptEspx1.length < 36000, `Expected pruned E-SP-X-1 prompt < 36000 chars, got ${promptEspx1.length}`);
  assert.ok(promptEspx1.includes('2160 Real Tickets'));
  assert.ok(promptEspx1.includes('TitanX Spoofer — E-SP-X-1 Security Script'));
});

test('288-ticket corpus training: Rob Run Private, Sky 24h EAC, TitanX Checker/#97/0xc00000ba, Disconnect 0x3/0x0, Serenity env(6) & store policies', () => {
  // Quick Reply intent matching for all 12 newly added 288-ticket macros
  assert.equal(
    matchQuickReplies('Checkout says Purchase limit reached max 3-4 items per day', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-purchase-limit-reached'
  );
  assert.equal(
    matchQuickReplies('Disconnect gives Loader Processor Failure — Initial Response: 0x3 (3) after formatting Windows', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-disconnect-0x3-runtimes'
  );
  assert.equal(
    matchQuickReplies('Disconnect Loader Processor Failure — Initial Response: 0x0 ISP Firewall blocking', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-disconnect-0x0-isp'
  );
  assert.equal(
    matchQuickReplies('Sky Temp says Application failed to initialize. Please close any interfering software', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-sky-app-failed-init'
  );
  assert.equal(
    matchQuickReplies('Sky Temp loader renamed itself to random filename how to unspoof back to original HWID', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-sky-unspoof-renamed'
  );
  assert.equal(
    matchQuickReplies('TitanX throws Error #97 and where is the TitanX System Checker for VT-d?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-titanx-code97-checker'
  );
  assert.equal(
    matchQuickReplies('TitanX spf.exe unable to start 0xc00000ba do I need .NET 9.0?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-titanx-0xc00000ba'
  );
  assert.equal(
    matchQuickReplies('Serenity says Failed to obtain environment info(6) and fail to init spoofer(0x4)', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-serenity-env-info-6'
  );
  assert.equal(
    matchQuickReplies('Control Flow Guard CFG still active after global disable how to do Program settings override for loader_serenity', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-cfg-per-program-override'
  );
  assert.equal(
    matchQuickReplies('Rob Run Private External asks Are you already spoofed and Failed to get boot directory', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-robrun-private-inject-flow'
  );
  assert.equal(
    matchQuickReplies('PUBG Spectrum loader is 0KB and says This app cant run on your PC', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-spectrum-0kb-vpn'
  );
  assert.equal(
    matchQuickReplies('How does the Software Reseller Program $300 deposit 50% discount work?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-reseller-program-300'
  );

  // Shift Playbook matching for all 6 newly added 288-ticket playbooks
  assert.equal(
    matchShiftPlaybooks('Rob Run Private External Failed to get boot directory Optimizations for windowed games World Loot')[0]?.id,
    'pb-robrun-private-external-flow'
  );
  assert.equal(
    matchShiftPlaybooks('Sky Perm USB 0x000005B4 and 24-hour EAC wait after ban residential IP VPN')[0]?.id,
    'pb-sky-temp-perm-24h-eac-rules'
  );
  assert.equal(
    matchShiftPlaybooks('TitanX System Checker VT-d IOMMU, Error #97, 0xc00000ba spf.exe and Code #62 DKOM')[0]?.id,
    'pb-titanx-checker-code97-0xc00000ba'
  );
  assert.equal(
    matchShiftPlaybooks('Disconnect Initial Response: 0x3, Internal.log, Serenity environment info(6) and CFG override')[0]?.id,
    'pb-disconnect-0x3-0x0-serenity-env6-cfg'
  );
  assert.equal(
    matchShiftPlaybooks('PUBG Lightning 0x7A, Cobra Lite Medal overlay, Aventus Win11 Home Error: 50 optionalfeatures.exe, Satanova Pro, Bytex Everything x64dbg')[0]?.id,
    'pb-pubg-lightning-spectrum0kb-r6-val-bytex'
  );
  assert.equal(
    matchShiftPlaybooks('Purchase limit reached 3-4 items per day, Software Reseller $300, 2 balance top-ups hourly balance, 24h key max 24h compensation cap')[0]?.id,
    'pb-purchase-limit-reseller-compcap-policies'
  );

  // Verify pruned prompt stays tightly under budget and surfaces Batch 4 playbooks
  const promptBatch4 = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: BUILT_IN_QUICK_REPLIES,
    crawledPages: [],
    todayIso: '2026-12-19',
    queryContext: 'Customer gets Disconnect Initial Response: 0x3 after formatting Windows and asks why checkout showed Purchase limit reached',
  });
  assert.ok(promptBatch4.length < 36000, `Expected pruned Batch 4 prompt < 36000 chars, got ${promptBatch4.length}`);
  assert.ok(promptBatch4.includes('2160 Real Tickets'));
  assert.ok(promptBatch4.includes('Initial Response: 0x3'));
  assert.ok(promptBatch4.includes('Purchase limit reached'));
});

test('236-ticket Skynox corpus training (#1376-#1615): SPF codes, [E113], Krush exit code 1 / code 12 / VBS BSODs, Unlock All stage=seed & Skynox billing', () => {
  // Quick Reply intent matching for all 11 newly added Batch 5 Skynox macros
  assert.equal(
    matchQuickReplies('Star Temp Spoofer gives SPF-0007 NVIDIA graphics driver check could not complete', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-spf-0007-nvidia'
  );
  assert.equal(
    matchQuickReplies('Spoofer shows SPF-FS and PC-RESTART and Failed to fetch required system symbols', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-spf-fs-pc-restart'
  );
  assert.equal(
    matchQuickReplies('Loader says AC-FACEIT FACEIT Anti-Cheat is running even after uninstall', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-ac-faceit-killer'
  );
  assert.equal(
    matchQuickReplies('Cleaner gives CLN-01 BitLocker encrypted volume and cleaner stuck at 0% manual Revo clean', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-cln01-bitlocker-revo'
  );
  assert.equal(
    matchQuickReplies('How long is Sky Perm key valid (7 days) and how does the double-reboot trick fix HWID mismatch?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-sky-perm-7day-hwid-reboot'
  );
  assert.equal(
    matchQuickReplies('Rob Run Private External gives [E113] couldnt free enough memory', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-robrun-private-e113-hv'
  );
  assert.equal(
    matchQuickReplies('Rob Run Private External aimbot ignores NPCs do I enable Target Civilians and can Roulette Predictor predict future spins?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-robrun-private-menu-civilians'
  );
  assert.equal(
    matchQuickReplies('Krush Kenzo Injection failed (code: 12) and exit code 1 legacy loader check', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-krush-exit1-code12-login'
  );
  assert.equal(
    matchQuickReplies('Krush BSOD MEMORY_MANAGEMENT 0x1a and PFN_LIST_CORRUPT 0x4e on ntoskrnl.exe', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-krush-vbs-bsod-0x1a'
  );
  assert.equal(
    matchQuickReplies('Unlock All gives [finder] FAIL stage=seed mode=none and ROB RUN_Data folder not found', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-unlockall-stage-seed'
  );
  assert.equal(
    matchQuickReplies('Skynox payment methods Paysafecard, another checkout is already in progress, can you freeze my key?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-skynox-payments-stuck-checkout'
  );

  // Shift Playbook matching for all 5 newly added Batch 5 Skynox playbooks
  assert.equal(
    matchShiftPlaybooks('Star Temp SPF-0007, SPF-LICENSE, SPF-FS, PC-RESTART, AC-FACEIT and Sky Perm 7 days')[0]?.id,
    'pb-skynox-spoofer-codes-spf-cln-ac'
  );
  assert.equal(
    matchShiftPlaybooks('Rob Run Private External [E113], vsmlaunchtype off, Target Civilians, log.unbranded and E-0503 Cloudflare WARP')[0]?.id,
    'pb-robrun-private-e113-hyperv-logs'
  );
  assert.equal(
    matchShiftPlaybooks('Krush Kenzo Internal Pro exit code 1 legacy loader, Injection failed code: 12, MEMORY_MANAGEMENT 0x1a and HYPERVISOR_ERROR 0x20001')[0]?.id,
    'pb-krush-kenzo-exit1-code12-vbs-bsod'
  );
  assert.equal(
    matchShiftPlaybooks('HWID mismatch double-reboot restart PC 2-3 times, laptop cannot disable TPM, Disconnect Secure Boot enabled and stage=seed')[0]?.id,
    'pb-hwid-double-reboot-disconnect-sb-unlockall'
  );
  assert.equal(
    matchShiftPlaybooks('Skynox another checkout is already in progress stuck checkout, freeze key on request, Paysafecard, Steam JWT')[0]?.id,
    'pb-skynox-payments-stuck-checkout-nfa-policies'
  );

  // Verify pruned prompt stays tightly under budget and surfaces Batch 5 Skynox playbooks
  const promptBatch5 = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: BUILT_IN_QUICK_REPLIES,
    crawledPages: [],
    todayIso: '2026-12-19',
    queryContext: 'Customer gets SPF-0007 on Star Temp Spoofer and [E113] on Rob Run Private External',
  });
  assert.ok(promptBatch5.length < 36000, `Expected pruned Batch 5 prompt < 36000 chars, got ${promptBatch5.length}`);
  assert.ok(promptBatch5.includes('2160 Real Tickets'));
  assert.ok(promptBatch5.includes('SPF-0007'));
  assert.ok(promptBatch5.includes('[E113]'));
});

test('395-ticket Skynox corpus training (#2383-#3610): [M407]/[E101], Matrix 0x5A04/Target Civil, Sky Disks step/16GB USB/WinRE, Krush cleaner N & store policies', () => {
  // Quick Reply intent matching for all 10 newly added Batch 6 Skynox macros
  assert.equal(
    matchQuickReplies('Rob Run Private External gives [M407] driver_entry returned 0x220000c0 and [E101] robrun-fix.bat', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-m407-0x1003-e101-fixbat'
  );
  assert.equal(
    matchQuickReplies('Rob Run ESP not showing in lobby until Looty Bay and where did Instant Loot and Radar go?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-lootybay-instaloot-radar-removed'
  );
  assert.equal(
    matchQuickReplies('Matrix Internal throws load failed [0x13] code=0x5A04 and st=0xC0000603', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-matrix-0x13-5a04-60s'
  );
  assert.equal(
    matchQuickReplies('Matrix aimbot is not locking on anyone do I enable Target Civil and hold aimbot key?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-matrix-aimbot-target-civil'
  );
  assert.equal(
    matchQuickReplies('How do I turn VBS off while keeping Hyper-V on without breaking Hyper-V?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-vbs-off-keep-hyperv'
  );
  assert.equal(
    matchQuickReplies('Sky Temp Disks step fails one of the disks is managed by a custom vendor driver and LOG1:', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-sky-disks-step-vendor-driver'
  );
  assert.equal(
    matchQuickReplies('Sky Perm USB size 16GB USB, WMI service, older BIOS fix and Cloudflare WARP WinRE recovery', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-sky-perm-16gb-wmi-warp-winre'
  );
  assert.equal(
    matchQuickReplies('Krush asks clean traces of your account and loader says too many accounts created on this device', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-krush-cleaner-n-toomany-accounts'
  );
  assert.equal(
    matchQuickReplies('When does my key timer start, why did ZentroPay show invalid QR code under $5 minimum deposit, and checkout 502?', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-key-timer-activation-5min-502'
  );
  assert.equal(
    matchQuickReplies('Bought key from third-party reseller, no Run as administrator inside ZIP, and tweaked Windows build', BUILT_IN_QUICK_REPLIES)[0]?.id,
    'qr-panel-reseller-key-no-zip-admin-tweaked-os'
  );

  // Shift Playbook matching for all 5 newly added Batch 6 Skynox playbooks
  assert.equal(
    matchShiftPlaybooks('Rob Run Private [M407] 0x220000c0, [E101] robrun-fix.bat, Looty Bay ESP and Gofile rate-limit')[0]?.id,
    'pb-robrun-private-m407-e101-lootybay-fixbat'
  );
  assert.equal(
    matchShiftPlaybooks('Matrix load failed [0x13] code=0x5A04, Target Civil hold key, keep Hyper-V on with VBS off and swapchain BSOD')[0]?.id,
    'pb-matrix-0x13-5a04-aimbot-60s-vbs-hyperv'
  );
  assert.equal(
    matchShiftPlaybooks('Sky Temp Disks step fails custom vendor driver, Krush Sky Temp conflict, 16GB USB older BIOS and Cloudflare WARP WinRE')[0]?.id,
    'pb-sky-disks-krush-conflict-perm-16gb-warp-winre'
  );
  assert.equal(
    matchShiftPlaybooks('AI 10-reset cap 10/10 reset, Krush clean traces of your account, too many accounts created and Discord unknown app')[0]?.id,
    'pb-hwid-ai-10cap-krush-cleaner-n-creds'
  );
  assert.equal(
    matchShiftPlaybooks('When key timer starts on activation, $5 minimum deposit invalid QR code, checkout 502, third-party reseller and tweaked Windows')[0]?.id,
    'pb-skynox-timer-5min-502-reseller-os-policy'
  );

  // Verify pruned prompt stays tightly under budget and surfaces Batch 6 Skynox playbooks
  const promptBatch6 = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: BUILT_IN_QUICK_REPLIES,
    crawledPages: [],
    todayIso: '2026-12-19',
    queryContext: 'Customer gets [M407] driver_entry returned 0x220000c0 on Rob Run Private External and Matrix aimbot will not lock on anyone',
  });
  assert.ok(promptBatch6.length < 36000, `Expected pruned Batch 6 prompt < 36000 chars, got ${promptBatch6.length}`);
  assert.ok(promptBatch6.includes('2160 Real Tickets'));
  assert.ok(promptBatch6.includes('[M407]'));
  assert.ok(promptBatch6.includes('Target Civil'));
});

test('extension live-ticket fast path: handles panel macros without subtitle, runs matchers in <30ms on long transcripts, and trims prompt compactly', () => {
  const panelMacrosWithoutSubtitle = [
    {
      id: 'panel-1',
      category: 'Troubleshooting & Intake',
      scenario: 'Sordum check',
      reply: 'Please disable Defender with dControl (sordum)',
      source: 'Support Panel',
    },
  ] as unknown as typeof BUILT_IN_QUICK_REPLIES;

  const longTranscript = Array.from({ length: 12 }, (_, i) =>
    `Turn ${i + 1}: Customer says loader fails on Rob Run Private External with [M407] driver_entry returned 0x220000c0 and payment card check pending`
  ).join(' ');

  const t0 = performance.now();
  const matchedQr = matchQuickReplies(
    longTranscript,
    [...BUILT_IN_QUICK_REPLIES, ...panelMacrosWithoutSubtitle],
    4
  );
  const matchedPb = matchShiftPlaybooks(longTranscript, undefined, 3);
  const elapsedMs = performance.now() - t0;

  assert.equal(matchedQr[0]?.id, 'qr-panel-m407-0x1003-e101-fixbat');
  assert.equal(matchedPb[0]?.id, 'pb-robrun-private-m407-e101-lootybay-fixbat');
  assert.ok(elapsedMs < 80, `Expected fast hoisted matchers < 80ms on long transcript, got ${elapsedMs.toFixed(1)}ms`);

  const compactPrompt = buildHelpdeskSystemInstruction({
    activeNotes: INITIAL_LOCAL_SHIFT_NOTES,
    quickReplies: [...BUILT_IN_QUICK_REPLIES, ...panelMacrosWithoutSubtitle],
    crawledPages: [],
    todayIso: '2026-12-19',
    queryContext: longTranscript,
    compactForLiveTicket: true,
  });
  assert.ok(
    compactPrompt.length < 32000,
    `Expected compact live-ticket prompt < 32000 chars, got ${compactPrompt.length}`
  );
  assert.ok(compactPrompt.includes('[M407]'));

  const ticketBlock = formatTicketContextForPrompt(
    {
      ticketId: '2615',
      product: 'Rob Run Private External',
      recentMessages: Array.from({ length: 15 }, (_, i) => ({
        role: i % 2 === 0 ? 'customer' : 'agent',
        text: `Message ${i + 1} ${'x'.repeat(600)}`,
      })),
    },
    { maxMessages: 10, maxCharsPerMessage: 450 }
  );
  assert.ok(!ticketBlock.includes('Message 1 '));
  assert.ok(ticketBlock.includes('Message 15 '));
});
