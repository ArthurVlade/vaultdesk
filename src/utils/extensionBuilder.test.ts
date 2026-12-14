import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildZipArchive,
  generateExtensionFiles,
  normalizePanelDomain,
  normalizeVaultDeskOrigin,
  sanitizePanelMessage,
} from './extensionBuilder';

test('normalizePanelDomain validates and cleans hostnames strictly', () => {
  assert.deepEqual(normalizePanelDomain('https://cheatvault.net/support/tickets'), {
    ok: true,
    domain: 'cheatvault.net',
  });
  assert.deepEqual(normalizePanelDomain('support.cheatvault.net'), {
    ok: true,
    domain: 'support.cheatvault.net',
  });
  assert.equal(normalizePanelDomain('').ok, false);
  assert.equal(normalizePanelDomain('not a domain!').ok, false);
  assert.equal(normalizePanelDomain('javascript:alert(1)').ok, false);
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

test('generateExtensionFiles produces valid MV3 manifest, zero innerHTML, and local PII redaction', () => {
  const files = generateExtensionFiles({
    panelDomain: 'cheatvault.net',
    vaultDeskUrl: 'https://vaultdesk.example.run.app',
  });

  const byPath = new Map(files.map((f) => [f.path, f.content]));
  assert.ok(byPath.has('manifest.json'));
  assert.ok(byPath.has('background.js'));
  assert.ok(byPath.has('content.js'));
  assert.ok(byPath.has('sidepanel.html'));
  assert.ok(byPath.has('sidepanel.css'));
  assert.ok(byPath.has('sidepanel.js'));

  const manifest = JSON.parse(byPath.get('manifest.json')!);
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.host_permissions, [
    'https://cheatvault.net/*',
    'https://*.cheatvault.net/*',
    'https://vaultdesk.example.run.app/*',
  ]);
  assert.equal(manifest.side_panel.default_path, 'sidepanel.html');

  // Security check: zero innerHTML in generated scripts and hardened v1.1 redaction
  assert.equal(manifest.version, '1.1.0');
  assert.equal(byPath.get('sidepanel.js')!.includes('innerHTML'), false);
  assert.equal(byPath.get('content.js')!.includes('innerHTML'), false);
  assert.ok(byPath.get('content.js')!.includes('redactSensitiveText'));
  assert.ok(byPath.get('content.js')!.includes('[LICENSE_KEY]'));
  assert.ok(byPath.get('content.js')!.includes('[NFA_KEY]'));
  assert.ok(byPath.get('content.js')!.includes('isSystemNoiseMessage'));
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
