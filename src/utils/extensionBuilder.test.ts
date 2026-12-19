import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildZipArchive,
  generateExtensionFiles,
  normalizePanelDomain,
  normalizePanelDomains,
  normalizeVaultDeskOrigin,
  sanitizePanelMessage,
} from './extensionBuilder';

test('normalizePanelDomain validates and cleans hostnames strictly', () => {
  assert.deepEqual(normalizePanelDomain('https://cheatvault.net/support/tickets'), {
    ok: true,
    domain: 'cheatvault.net',
  });
  assert.deepEqual(normalizePanelDomain('https://skynox.pro/support'), {
    ok: true,
    domain: 'skynox.pro',
  });
  assert.deepEqual(normalizePanelDomain('support.cheatvault.net'), {
    ok: true,
    domain: 'support.cheatvault.net',
  });
  assert.equal(normalizePanelDomain('').ok, false);
  assert.equal(normalizePanelDomain('not a domain!').ok, false);
  assert.equal(normalizePanelDomain('javascript:alert(1)').ok, false);
});

test('normalizePanelDomains parses multiple comma-separated panel domains and deduplicates', () => {
  assert.deepEqual(
    normalizePanelDomains('https://cheatvault.net/support, https://skynox.pro/support, cheatvault.net'),
    {
      ok: true,
      domains: ['cheatvault.net', 'skynox.pro'],
    }
  );
  assert.equal(normalizePanelDomains('').ok, false);
  assert.equal(normalizePanelDomains('cheatvault.net, bad domain!').ok, false);
});

test('normalizeVaultDeskOrigin allows HTTPS and localhost HTTP, rejects unsafe protocols', () => {
  assert.deepEqual(normalizeVaultDeskOrigin('https://vaultdesk.example.run.app/assist'), {
    ok: true,
    origin: 'https://vaultdesk.example.run.app',
  });
  assert.deepEqual(normalizeVaultDeskOrigin('http://localhost:3000/'), {
    ok: true,
    origin: 'http://localhost:3000',
  });
  assert.equal(normalizeVaultDeskOrigin('http://remote-insecure.example.com').ok, false);
  assert.equal(normalizeVaultDeskOrigin('javascript:alert(1)').ok, false);
  assert.equal(normalizeVaultDeskOrigin('https://user:pass@vaultdesk.example.com').ok, false);
});

test('generateExtensionFiles produces valid MV3 v1.3.1 dual-panel manifest (cheatvault.net + skynox.pro), tab-relay fallback, bulk exporter, zero innerHTML, and local PII redaction', () => {
  const files = generateExtensionFiles({
    panelDomain: 'cheatvault.net, skynox.pro',
    vaultDeskUrl: 'https://vaultdesk.example.run.app',
  });

  const byPath = new Map(files.map((f) => [f.path, f.content]));
  assert.equal(files.length, 8);
  assert.ok(byPath.has('manifest.json'));
  assert.ok(byPath.has('background.js'));
  assert.ok(byPath.has('page-hook.js'));
  assert.ok(byPath.has('content.js'));
  assert.ok(byPath.has('sidepanel.html'));
  assert.ok(byPath.has('sidepanel.css'));
  assert.ok(byPath.has('sidepanel.js'));
  assert.ok(byPath.has('README.txt'));

  const manifest = JSON.parse(byPath.get('manifest.json')!);
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, '2.0.1');
  assert.ok(manifest.permissions.includes('tabs'));
  assert.ok(manifest.permissions.includes('scripting'));
  assert.deepEqual(manifest.optional_host_permissions, ['https://*/*']);
  assert.deepEqual(manifest.host_permissions, [
    'https://cheatvault.net/*',
    'https://*.cheatvault.net/*',
    'https://skynox.pro/*',
    'https://*.skynox.pro/*',
    'https://vaultdesk.example.run.app/*',
    'https://*.run.app/*',
    'https://*.vercel.app/*',
  ]);
  assert.equal(manifest.side_panel.default_path, 'sidepanel.html');

  // Verify both content scripts match cheatvault.net and skynox.pro
  const mainWorldScript = manifest.content_scripts.find((cs: { world?: string }) => cs.world === 'MAIN');
  const isolatedScript = manifest.content_scripts.find((cs: { world?: string }) => !cs.world);
  assert.ok(mainWorldScript);
  assert.ok(isolatedScript);
  assert.deepEqual(mainWorldScript.js, ['page-hook.js']);
  assert.equal(mainWorldScript.run_at, 'document_start');
  assert.deepEqual(mainWorldScript.matches, [
    'https://cheatvault.net/*',
    'https://*.cheatvault.net/*',
    'https://skynox.pro/*',
    'https://*.skynox.pro/*',
  ]);
  assert.deepEqual(isolatedScript.matches, mainWorldScript.matches);

  // Security check: zero innerHTML in all generated scripts + hardened local PII redaction
  assert.equal(byPath.get('background.js')!.includes('innerHTML'), false);
  assert.equal(byPath.get('page-hook.js')!.includes('innerHTML'), false);
  assert.equal(byPath.get('sidepanel.js')!.includes('innerHTML'), false);
  assert.equal(byPath.get('content.js')!.includes('innerHTML'), false);

  // Verify v2.0 auto-updating live iframe bridge + handshake ping + dynamic domain registration + active-ticket macro ranking
  assert.ok(byPath.get('sidepanel.html')!.includes('live-panel-frame'));
  assert.ok(byPath.get('sidepanel.js')!.includes('VAULTDESK_EXT_BRIDGE'));
  assert.ok(byPath.get('sidepanel.js')!.includes('/extension-panel?mode=extension-panel'));
  assert.ok(byPath.get('sidepanel.js')!.includes('PANEL_MOUNTED'));
  assert.ok(byPath.get('sidepanel.js')!.includes('scoreMacroForActiveTicket'));
  assert.ok(byPath.get('sidepanel.js')!.includes('registerDynamicPanelDomain'));
  assert.ok(byPath.get('sidepanel.js')!.includes('event.origin !== liveTargetOrigin'));

  // Verify v1.3 tab-relay fallback fixes Failed to fetch on preview URLs
  assert.ok(byPath.get('background.js')!.includes('relayFetchThroughVaultDeskTab'));
  assert.ok(byPath.get('background.js')!.includes('OPEN_VAULTDESK_TAB'));
  assert.ok(byPath.get('background.js')!.includes("credentials: 'include'"));

  // Verify /api/tickets/canned probe, passive ticket message observer & unified bulk ticket exporter
  assert.ok(byPath.get('page-hook.js')!.includes('QUICK_REPLIES_CAPTURED'));
  assert.ok(byPath.get('page-hook.js')!.includes('TICKET_MESSAGES_ENDPOINT_OBSERVED'));
  assert.ok(byPath.get('content.js')!.includes('/api/tickets/canned'));
  assert.ok(byPath.get('content.js')!.includes('fetchTicketMessagesFallback'));
  assert.ok(byPath.get('content.js')!.includes('cv_ticket_messages'));
  assert.ok(byPath.get('content.js')!.includes('/api/tickets/{id}/messages?page=1&page_size=100'));
  assert.ok(byPath.get('content.js')!.includes('GET_LATEST_TICKET_ID'));
  assert.ok(byPath.get('content.js')!.includes('EXPORT_SINGLE_TICKET'));
  assert.ok(byPath.get('content.js')!.includes('SYNC_PANEL_REPLIES'));
  assert.ok(byPath.get('content.js')!.includes('redactSensitiveText'));
  assert.ok(byPath.get('content.js')!.includes('[LICENSE_KEY]'));
  assert.ok(byPath.get('content.js')!.includes('[NFA_KEY]'));
  assert.ok(byPath.get('content.js')!.includes('isSystemNoiseMessage'));
  assert.ok(byPath.get('sidepanel.html')!.includes('tab-export'));
  assert.ok(byPath.get('sidepanel.html')!.includes('skynox.pro'));
  assert.ok(byPath.get('sidepanel.js')!.includes('runBulkTicketExport'));
  assert.ok(byPath.get('sidepanel.js')!.includes('closureCheck'));
  assert.ok(byPath.get('sidepanel.js')!.includes('panelQuickReplies'));
});

test('sanitizePanelMessage strips HTML entities and scrubs NFA keys, hex keys, and bare remote IDs', () => {
  assert.equal(
    sanitizePanelMessage('<p>Virus &amp; threat protection &gt; Manage settings</p>'),
    'Virus & threat protection > Manage settings'
  );
  assert.equal(
    sanitizePanelMessage('my key is rust-unified-230-a1b2c3d4e5f6 and hex d899bC6d1B8f639Ff8b2Ea75FdA748d5'),
    'my key is [NFA_KEY] and hex [LICENSE_KEY]'
  );
  assert.equal(
    sanitizePanelMessage('connect to 376 549 887 or 12 880 483'),
    'connect to [REMOTE_ID] or [REMOTE_ID]'
  );
  assert.equal(sanitizePanelMessage('1467411216'), '[REMOTE_ID]');
  // Must preserve legitimate technical error codes like 0xC0000603
  assert.equal(
    sanitizePanelMessage('Loader throws error 0xC0000603 on Windows 11 24H2'),
    'Loader throws error 0xC0000603 on Windows 11 24H2'
  );
});

test('buildZipArchive produces valid PKZIP archive with local headers and EOCD signature', () => {
  const files = generateExtensionFiles({
    panelDomain: 'cheatvault.net',
    vaultDeskUrl: 'https://vaultdesk.example.run.app',
  });
  const zip = buildZipArchive(files.map((f) => ({ path: `ext/${f.path}`, content: f.content })));

  // Starts with PK\x03\x04 (Local File Header)
  assert.equal(zip[0], 0x50);
  assert.equal(zip[1], 0x4b);
  assert.equal(zip[2], 0x03);
  assert.equal(zip[3], 0x04);

  // Ends with 22-byte EOCD starting with PK\x05\x06
  const eocdStart = zip.length - 22;
  assert.equal(zip[eocdStart], 0x50);
  assert.equal(zip[eocdStart + 1], 0x4b);
  assert.equal(zip[eocdStart + 2], 0x05);
  assert.equal(zip[eocdStart + 3], 0x06);

  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  assert.equal(view.getUint16(eocdStart + 8, true), files.length);
  assert.equal(view.getUint16(eocdStart + 10, true), files.length);
});
