import type {
  DiagnosticChecklistItem,
  LiveNote,
  QuickReply,
  SupportToolLink,
  TroubleshootingProcedure,
  VendorEscalation,
} from '../types/helpdesk.js';
import { PANEL_CANNED_QUICK_REPLIES } from './panelQuickReplies.js';

export const INTERNAL_GUIDE_FILENAME = 'Support_Operations_Guide_b16c596d.pdf';
export const INTERNAL_GUIDE_PDF_URL = '/assets/aistudio/Support_Operations_Guide_b16c596d.pdf';
export const OFFICIAL_DOCS_BASE_URL = 'https://guide.cheatvault.net/';

/**
 * Priority 3: Built-in Canned Responses verbatim from Section 1 (Page 2) of Support_Operations_Guide_b16c596d.pdf.
 */
export const BUILT_IN_QUICK_REPLIES: QuickReply[] = [
  {
    id: 'qr-general-check-in',
    category: 'Follow-ups & Ticket Closures',
    scenario: 'General check-in',
    subtitle: 'Open ticket follow-up',
    reply:
      'Hello there, just wanted to quickly loop back and check if your issue was resolved and if you need any further assistance from the support team?',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-check-in-close',
    category: 'Follow-ups & Ticket Closures',
    scenario: 'Check-in & close',
    subtitle: 'Inactive ticket follow-up',
    reply:
      'Hello there, just wanted to quickly loop back and check if you need any further assistance from the support team. If not, may I close your ticket?',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-pre-closure-short',
    category: 'Follow-ups & Ticket Closures',
    scenario: 'Pre-closure (short)',
    subtitle: 'Also use if no reply after AI solutions',
    reply: 'If you have no further questions, may I close your ticket?',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-admin-escalation',
    category: 'Escalations & Software Updates',
    scenario: 'Admin escalation',
    subtitle: 'Hand-off to admin',
    reply:
      'I have escalated your concern to an admin. I appreciate your patience while they join your ticket to assist you further.',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-admin-check-followup',
    category: 'Escalations & Software Updates',
    scenario: 'Admin check (follow-up)',
    subtitle: 'Check for internal error',
    reply:
      'I will escalate your ticket to an admin to look into it, just in case there is an error on our side.',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-developer-escalation',
    category: 'Escalations & Software Updates',
    scenario: 'Developer escalation',
    subtitle: 'Known bug / active fix',
    reply:
      'The developer has been made aware of the issue and is actively working on it. If it takes too long, I will request the admins to step in regarding your purchase.',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-software-update-eta',
    category: 'Escalations & Software Updates',
    scenario: 'Software update ETA',
    subtitle: 'When asked "When software update?"',
    reply:
      'I apologize for the inconvenience. Updates typically take anywhere from a few hours to a few days, depending on the complexity of the update. Sadly, I cannot provide an exact ETA in this case. As soon as the software is tested and confirmed undetected, it will be back online, and your time will be automatically compensated.',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-topup-not-received',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Top-up not received',
    subtitle: 'Bank hold / refund window',
    reply:
      'If topped-up funds are not received in your account, they are normally being held by your bank due to an issue between the payment provider and your bank. When funds go unclaimed, they are typically returned automatically within 7–14 business days, depending on your bank.',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-direct-payment-request',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Direct payment request',
    subtitle: 'Official channels only',
    reply:
      'As a member of the support team, it is not appropriate for me to accept payments directly. Please complete all payments through our official channels.',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-reseller-sales-query',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Reseller / sales query',
    subtitle: 'Redirect to Discord contact',
    reply:
      'For further questions regarding this, please contact cheatvault_net on our Discord.',
    source: 'Internal Support Guide, Section 1, p. 2',
    page: 2,
    isBuiltIn: true,
  },
  {
    id: 'qr-no-refund-swap',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'No refund / no key swap policy',
    subtitle: 'Delivered key refund or wrong-product swap request',
    reply:
      'Per our Terms of Service (https://cheatvault.net/terms-of-service), we cannot refund or swap a delivered product key, even if unused or purchased for a different game. If you would like an admin to review your case, let me know and I can escalate your ticket (though approval is not guaranteed).',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-bank-code-59',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Payment declined — bank fraud hold (Code 59)',
    subtitle: 'Card has funds but bank blocks transaction',
    reply:
      'Your card is not being declined for lack of funds—your bank is blocking the charge as a security check (code 59). Any pending amounts are temporary bank holds that usually release automatically in 7–14 business days. Please call your bank to allow the payment, try another card, or pay with crypto (ZentroPay).',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-crypto-expired-invoice',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Crypto payment — expired ZentroPay invoice',
    subtitle: 'Invalid address or crypto sent after invoice timer expired',
    reply:
      'Crypto invoices expire quickly. If you have not paid yet, please generate a brand-new invoice and send payment right away. If you already sent crypto to an expired invoice, do NOT pay a second time—send your transaction ID (TXID) and I will escalate this to an admin to credit your order manually.',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-no-custom-discounts',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Discount code / small balance request',
    subtitle: 'Customer asks for a discount code or small balance top-up',
    reply:
      'I cannot generate custom discount codes or add store balance manually on support tickets. Any active promotions or discount codes are announced directly on our website and official Discord server.',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-diag-batch-1',
    category: 'Troubleshooting & Intake',
    scenario: 'Diagnostic screenshots — Batch 1 (Security 1–5)',
    subtitle: 'First intake batch before running the loader',
    reply:
      'Please hold off on launching the loader and send screenshots of these 5 screens first:\n1. winver (press Win + R, type winver)\n2. Virus & threat protection > Manage settings\n3. Firewall & network protection\n4. App & browser control > Reputation-based protection\n5. App & browser control > Exploit protection\n(Note: dControl only disables #2, so we need to verify #3–5 as well.)',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-diag-batch-2',
    category: 'Troubleshooting & Intake',
    scenario: 'Diagnostic screenshots — Batch 2 (System 6–10)',
    subtitle: 'Second intake batch for virtualization, BIOS & startup checks',
    reply:
      'Thanks! Now please send un-cropped screenshots of these 5 screens:\n6. Device security > Core isolation\n7. msinfo32 (full System Summary window)\n8. Installed programs (Win + R, type appwiz.cpl)\n9. Task Manager > Startup apps\n10. Task Manager > Performance > CPU',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-dcontrol-setup',
    category: 'Troubleshooting & Intake',
    scenario: 'Defender Control (dControl) quick setup',
    subtitle: 'Includes archive password (sordum) and red-button confirmation',
    reply:
      'Please disable Windows Defender using dControl (https://guide.cheatvault.net/common-problems/using-dcontrol#quick-setup). Extract the ZIP using password "sordum", run dControl.exe as Administrator, click "Add it to the exclusion list", then click "Disable Windows Defender" until the button turns RED ("Defender is turned off").',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-rustdesk-remote',
    category: 'Troubleshooting & Intake',
    scenario: 'RustDesk remote troubleshooting (v1.5.3)',
    subtitle: 'Standard remote session setup request',
    reply:
      'May I connect via RustDesk to check this directly? Please download RustDesk v1.5.3 here: https://github.com/rustdesk/rustdesk/releases/download/1.5.3/rustdesk-1.5.3-x86_64.exe\nRestart your PC, open RustDesk, click "Start Service" at the bottom, and send your RustDesk ID. Once I connect, click Accept and then ELEVATE.',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-disable-vbs',
    category: 'Troubleshooting & Intake',
    scenario: 'Disable VBS / VT-x unavailable fix',
    subtitle: 'When virtualization is ON in BIOS but loader says unavailable',
    reply:
      'If virtualization is already enabled in BIOS, Windows VBS/Hyper-V is claiming it. First remove any Windows Hello PIN under Settings > Accounts > Sign-in options. Then follow https://guide.cheatvault.net/common-problems/disable-vbs (extract disable-vbs.zip, run as admin, press Y, restart, and press F3 on the prompt to confirm).',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-no-menu-reshade',
    category: 'Troubleshooting & Intake',
    scenario: 'No menu in-game (ReShade & overlay check)',
    subtitle: 'Loader succeeds / READY but menu never draws',
    reply:
      'When the loader completes but no menu opens in-game, first uninstall ReShade completely and delete any leftover dxgi.dll or reshade-shaders files from your game folder. Then set Windows and the game to 1920x1080 (100% scale, Borderless) and wait 5 minutes on the main menu before pressing your menu key.',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-fluent-bsod-fix',
    category: 'Troubleshooting & Intake',
    scenario: 'Fluent (Rust) BSOD on launch fix',
    subtitle: 'Must choose No on built-in spoofer & wait for green message',
    reply:
      'For Fluent on Rust, please make sure you select "No" when prompted about the built-in spoofer (it is currently disabled and causes blue screens), and wait until the green "Cheat Loading... Start your game." message appears at the top of the client before opening Rust.',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-hwid-verify-ps',
    category: 'Troubleshooting & Intake',
    scenario: 'Verify HWID spoof worked (PowerShell check)',
    subtitle: 'Before-and-after hardware serial verification commands',
    reply:
      'To confirm your spoofer changed your HWID, run these in PowerShell before and after spoofing and compare the output:\nGet-CimInstance Win32_ComputerSystemProduct | Select-Object UUID\nGet-CimInstance Win32_BaseBoard | Select-Object SerialNumber\nGet-CimInstance Win32_DiskDrive | Select-Object Model, SerialNumber\ngetmac /v',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-loader-download-blocked',
    category: 'Troubleshooting & Intake',
    scenario: 'Loader download blocked / red outline on key',
    subtitle: 'Browser "Virus detected", ISP block, or red outline on download page',
    reply:
      'If the download page shows a red outline on your key, try typing the key manually (no extra spaces) and confirm you are on the exact loader URL from your product guide. If your browser blocks the file as "Virus detected", press Ctrl+J and click Keep. If the site won\'t load at all, connect to ProtonVPN or Windscribe and retry.',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-nfa-loader-login',
    category: 'Troubleshooting & Intake',
    scenario: 'NFA / temporary account login instructions',
    subtitle: 'Customer asks for Steam username/password on NFA order',
    reply:
      'Temporary/NFA accounts do not use a Steam username and password—you log in using the product key from your Dashboard > Orders inside the NFA Loader (http://loader.monster/nfa/nfa-loader-latest.exe). Note: Activate immediately after purchase; PC restarts are fine, but manually logging out of Steam invalidates the account.',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-product-testing-status',
    category: 'Escalations & Software Updates',
    scenario: 'Product in Testing / Updating status (stop tweaking PC)',
    subtitle: 'Prevents customer from changing BIOS settings during game-patch downtime',
    reply:
      'Good news—this is not a problem with your PC, so please stop changing Windows or BIOS settings. The product is currently in Testing/Updating status after a game update and will unlock automatically once the developer finishes. You can track live status at https://cheatvault.net/status and lost downtime is compensated automatically.',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-ban-report-form',
    category: 'Escalations & Software Updates',
    scenario: 'Game ban report intake form',
    subtitle: 'Collect required 8 fields before escalating a ban report',
    reply:
      'Please fill out these details so we can review your ban report properly:\n1. Product:\n2. Winver:\n3. Features enabled:\n4. Used spoofer (which one & launch order):\n5. TPM & Secure Boot status:\n6. Total playtime before ban:\n7. Rage or legit settings:\n8. Aimbot smoothing value:',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-trustpilot-closure',
    category: 'Follow-ups & Ticket Closures',
    scenario: 'Ticket resolved + Trustpilot review link',
    subtitle: 'Friendly closing message after resolving a ticket',
    reply:
      'Glad we got that sorted for you! If you have a moment, we would really appreciate a quick review on Trustpilot: https://www.trustpilot.com/review/cheatvault.net — let me know if I can close this ticket or help with anything else.',
    source: 'Shift Playbook (295-Ticket Corpus)',
    isBuiltIn: true,
  },
  ...PANEL_CANNED_QUICK_REPLIES,
];

/**
 * Section 2 (Page 3): Useful Links & Support Tools
 */
export const SUPPORT_TOOLS: SupportToolLink[] = [
  {
    name: 'PC Checker (v1.1)',
    url: 'https://loader.monster/checker/CV-PC-CheckerV1.1.exe',
    notes: 'System snapshot tool for customer tickets',
    page: 3,
  },
  {
    name: 'NFA Loader (Latest)',
    url: 'http://loader.monster/nfa/nfa-loader-latest.exe',
    notes: 'Direct download for latest NFA loader',
    page: 3,
  },
  {
    name: 'ArkanCore Discord',
    url: 'https://discord.gg/arkancore',
    notes: 'Community / support server invite',
    page: 3,
  },
  {
    name: 'Cloudflare WARP',
    url: 'https://one.one.one.one/',
    notes: 'Avoid WARP; recommend ProtonVPN or Windscribe instead',
    page: 3,
  },
  {
    name: 'Sysinternals Autoruns',
    url: 'https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns',
    notes: 'Used for Memory 0 and startup cleanup',
    page: 3,
  },
  {
    name: 'DG Readiness Tool',
    url: 'https://www.microsoft.com/en-us/download/details.aspx?id=53337',
    notes: 'Disables Device Guard, Credential Guard & Hyper-V',
    page: 3,
  },
  {
    name: 'CCleaner',
    url: 'https://www.ccleaner.com/ccleaner/download',
    notes: 'Registry cleanup before redownloading',
    page: 3,
  },
];

/**
 * Section 3.1 (Page 3): Initial Triage Questions
 */
export const INITIAL_TRIAGE_QUESTIONS: string[] = [
  'Have you followed all steps in the setup guide included with the software?',
  'Did you disable Windows Defender using Defender Control (dControl, ZIP password: "sordum") and confirm the button turned RED ("Defender is turned off")?',
  'Can you confirm your exact Windows version and edition (winver)?',
  'Are you currently using a spoofer (and did you load the cheat first, spoofer second)?',
  'Do you have any conflicting anti-cheat or third-party antivirus software installed?',
  'Have you verified your game files?',
];

export const TITANX_REQUIREMENT_NOTE =
  'For any TitanX ticket, always request an msinfo32 screenshot and verify the user is running Windows 11 Pro. TitanX is not supported on any other Windows version or edition (see Section 4.7 for upgrade steps).';

/**
 * Section 3.2 (Page 3): PC Checker Instructions
 */
export const PC_CHECKER_INSTRUCTIONS = [
  'Download the PC Checker: https://loader.monster/checker/CV-PC-CheckerV1.1.exe',
  'Run CV-PC-Checker.exe and wait a few seconds for it to finish loading.',
  'Once loaded, click the COPY button in the top-right corner.',
  'Paste the copied screenshot directly into your reply to this ticket.',
];

/**
 * Section 3.3 (Page 4): Full Diagnostic Screenshots Checklist
 */
export const DIAGNOSTIC_SCREENSHOTS_CHECKLIST: DiagnosticChecklistItem[] = [
  { number: 1, item: 'Windows version', whereToFind: 'Search winver in the Windows search bar' },
  {
    number: 2,
    item: 'Virus & threat protection',
    whereToFind: 'Windows Security > Virus & threat protection > Manage settings',
  },
  {
    number: 3,
    item: 'Firewall protection',
    whereToFind: 'Windows Security > Firewall & network protection',
  },
  {
    number: 4,
    item: 'Reputation-based protection',
    whereToFind: 'Windows Security > App & browser control > Reputation-based protection',
  },
  {
    number: 5,
    item: 'Exploit protection',
    whereToFind: 'Windows Security > App & browser control > Exploit protection',
  },
  {
    number: 6,
    item: 'Installed programs',
    whereToFind: 'Control Panel > Programs > Uninstall a program (full list)',
  },
  { number: 7, item: 'Startup apps', whereToFind: 'Task Manager > Startup apps' },
  { number: 8, item: 'CPU / virtualization', whereToFind: 'Task Manager > Performance > CPU' },
  { number: 9, item: 'System information', whereToFind: 'Search msinfo32 in the Windows search bar' },
  {
    number: 10,
    item: 'Core isolation',
    whereToFind: 'Windows Security > Device security > Core isolation',
  },
  {
    number: 11,
    item: 'App overlays',
    whereToFind: 'Overlay settings for Steam, NVIDIA, SteelSeries, Medal, Discord, AMD Adrenalin, etc.',
  },
];

/**
 * Section 4 (Pages 4–6): Troubleshooting Procedures
 */
export const TROUBLESHOOTING_PROCEDURES: TroubleshootingProcedure[] = [
  {
    id: 'proc-4-1-quick',
    section: '4.1',
    title: 'General Launch, Display & Overlay Issues (Quick Reset & Overlay Selection)',
    page: 4,
    summary:
      'Quick reset: Set all in-game settings to Default and switch to Borderless mode. Overlay selection: If the software requires an overlay and fails with one, enable only one overlay at a time. If that does not work, try the alternative supported overlay.',
    steps: [
      'Disable all unnecessary or conflicting overlays.',
      'Adjust AOC settings (attach the AOC reference image) and click OK.',
      'Set Windows display resolution to 1920 × 1080 and Windows scaling to 100%.',
      'Set in-game resolution to 1920 × 1080 and avoid Fullscreen (use Borderless or Windowed).',
      "If using multiple monitors, unplug the second monitor's HDMI/DisplayPort cable and run a single monitor only.",
      'Restart the PC, run Medal as Administrator, and launch the software as usual.',
      'Press Insert on the main menu and wait a couple of minutes for the menu to open.',
      'If it still does not open, reset all in-game settings to Default (Borderless mode), apply changes, restart the PC, and repeat steps 6–7.',
    ],
  },
  {
    id: 'proc-4-2-rust',
    section: '4.2',
    title: 'Game-Specific Fix — Rust: Software Not Working',
    page: 4,
    steps: [
      'Join an official server first, play for 2–3 minutes, then switch back to your intended server.',
    ],
  },
  {
    id: 'proc-4-2-pubg',
    section: '4.2',
    title: 'Game-Specific Fix — PUBG / Steam: Error After Using a Spoofer',
    page: 4,
    steps: [
      'Toggle Steam status: Click Steam (top-left) > Go Offline, then switch back to Go Online.',
      'Restart lobby: When the error appears in-game, click the Options gear icon (top-right) and select Restart Lobby.',
      'Run as administrator: Close the game, right-click Steam, and choose Run as administrator.',
      'Verify game files: Right-click PUBG in Steam Library > Properties > Installed Files > Verify integrity of game files.',
    ],
  },
  {
    id: 'proc-4-3-network',
    section: '4.3',
    title: 'Network, Time Sync, DNS & Loader Proxy',
    page: 5,
    steps: [
      'Sync Windows time: Go to Settings > Time & language > Date & time, enable "Set time automatically", and click Sync now.',
      'Flush DNS cache: Open Command Prompt as Administrator and run ipconfig /flushdns.',
      'VPN guidance: Avoid Cloudflare WARP; use ProtonVPN or Windscribe instead if a VPN is needed.',
      'Loader proxy (last resort): On the loader login screen, use the proxy dropdown to pick any available proxy and retry. (Only recommend the loader proxy if all other steps fail.)',
    ],
    commands: ['ipconfig /flushdns'],
  },
  {
    id: 'proc-4-4-clean-reinstall',
    section: '4.4',
    title: 'Clean Loader Reinstall (Loader & Memory Issues)',
    page: 5,
    steps: [
      'Open Task Manager > Startup apps and disable all entries.',
      'Delete every loader file previously downloaded, then empty the Recycle Bin.',
      'Restart the PC.',
      'Redownload the loader, place it inside a new folder, and move that folder to C:\\ (Local Disk C: / System C: / Windows C:).',
      'Run everything again as Administrator.',
    ],
  },
  {
    id: 'proc-4-4-memory-0',
    section: '4.4',
    title: 'Memory 0 Error (Sysinternals Autoruns Cleanup)',
    page: 5,
    steps: [
      'Open Task Manager > Startup apps and disable all startup items.',
      'Download Sysinternals Autoruns: https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns',
      'Run Autoruns and open the Everything tab.',
      'Scroll down to Microsoft\\Windows\\CurrentVersion\\Run and disable all apps listed under it.',
      'Restart the PC and try running the software again.',
    ],
  },
  {
    id: 'proc-4-4-ccleaner',
    section: '4.4',
    title: 'Deep Cleanup with CCleaner',
    page: 5,
    steps: [
      'Delete the existing software/cheat file.',
      'Download and install CCleaner: https://www.ccleaner.com/ccleaner/download',
      'Open CCleaner, go to Custom Clean > Browser, and untick all options.',
      'Go to Registry, select all, and run clean and fix.',
      'Empty the Recycle Bin, restart the PC, redownload the software, and try again.',
    ],
  },
  {
    id: 'proc-4-5-dism',
    section: '4.5',
    title: 'Windows Component Repair (CBS Corruption / Pending DISM)',
    page: 5,
    summary:
      'If previous steps did not help, repair the Windows component store. Open PowerShell as Administrator and run these commands in order:',
    steps: [
      'Open PowerShell as Administrator.',
      'Run dism /online /cleanup-image /revertpendingactions',
      'Run dism /online /cleanup-image /restorehealth',
      'Run sfc /scannow',
      'Restart the PC once all three complete.',
    ],
    commands: [
      'dism /online /cleanup-image /revertpendingactions',
      'dism /online /cleanup-image /restorehealth',
      'sfc /scannow',
    ],
    footnote: 'Timing: Each command may take 10–30 minutes. Do not interrupt them, and restart the PC once all three complete.',
  },
  {
    id: 'proc-4-6-dg-readiness',
    section: '4.6',
    title: 'Disabling Device Guard & Hyper-V — Method A: DG Readiness Tool (Recommended First)',
    page: 6,
    steps: [
      'Download and extract the DG Readiness Tool ZIP: https://www.microsoft.com/en-us/download/details.aspx?id=53337',
      'Open PowerShell as Administrator.',
      'Allow script execution for the current session: Set-ExecutionPolicy Unrestricted -Scope Process',
      'In the same PowerShell window, navigate to the extracted folder: cd "PUT_YOUR_FOLDER_PATH_HERE"',
      'Disable Device Guard and Credential Guard: .\\DG_Readiness_Tool_v3.6.ps1 -Disable',
      'Restart the PC and press F3 if a boot screen asks you to confirm disabling Device Guard and Credential Guard.',
    ],
    commands: [
      'Set-ExecutionPolicy Unrestricted -Scope Process',
      'cd "PUT_YOUR_FOLDER_PATH_HERE"',
      '.\\DG_Readiness_Tool_v3.6.ps1 -Disable',
    ],
  },
  {
    id: 'proc-4-6-hyperv-method-b',
    section: '4.6',
    title: 'Disabling Windows Hello PIN & Hyper-V — Method B: Known Virtualization Error Fix',
    page: 6,
    warning:
      'Warning before Step 3: hvix64.exe and hvax64.exe are Windows system files, and Step 3 deletes them outright. Tell the user to create a backup or System Restore Point first, because reversing this requires restoring a backup or reinstalling Windows. Steps 1 and 2 alone are safe and worth trying first if the user prefers not to delete system files.',
    steps: [
      'Remove Windows Hello PIN: Settings > Accounts > Sign-in options > Windows Hello PIN > Remove.',
      'Restart into BIOS and disable virtualization (Intel VT-x / AMD SVM).',
      'Delete the two Hyper-V files via an elevated Command Prompt (only after the backup warning above).',
      'Reboot into BIOS and re-enable Intel VT-x / AMD SVM.',
      'Restart into Windows and run the loader.',
    ],
    commands: [
      'del "C:\\Windows\\System32\\hvix64.exe"',
      'del "C:\\Windows\\System32\\hvax64.exe"',
    ],
    footnote: 'Re-enabling Hyper-V later: Press Win + R, type optionalfeatures, tick Hyper-V, and restart.',
  },
  {
    id: 'proc-4-7-win11-pro',
    section: '4.7',
    title: 'Upgrading Windows to Windows 11 Pro',
    page: 6,
    summary: 'Use this when a product (such as TitanX) requires Windows 11 Pro:',
    steps: [
      'Disconnect from the internet (turn off Wi-Fi or unplug Ethernet). This prevents Windows from immediately attempting online license verification.',
      'Open Start > Settings > System > Activation.',
      'Click Change product key and select Change.',
      'Enter the generic Windows 11 Pro setup key: VK7JG-NPHTM-C97JM-9MPGT-3V66T',
      'Click Next and confirm the upgrade. The PC will restart and complete the upgrade to Windows 11 Pro.',
    ],
    commands: ['VK7JG-NPHTM-C97JM-9MPGT-3V66T'],
  },
];

/**
 * Section 5 (Page 7): Internal Vendor & Product Escalation Directory
 * INTERNAL REFERENCE ONLY — NEVER share vendor channels, staff names, or developer notes with customers.
 */
export const VENDOR_ESCALATIONS: VendorEscalation[] = [
  {
    product: 'Cobra Support',
    channel: 'Discord',
    platformOrUrl: 'Discord',
    notes: 'Time comp and HWID resets are on the panel (ask Patryk). Short-tempered dev.',
  },
  { product: 'Crimson / Unnamed', channel: 'Discord', platformOrUrl: 'Discord', notes: '—' },
  {
    product: 'Fluent / Disconnect',
    channel: 'Discord',
    platformOrUrl: 'Discord',
    notes: 'Sellers server (flower icon)',
  },
  { product: 'Frost', channel: 'Discord', platformOrUrl: 'Discord', notes: 'player1 hideaway' },
  { product: 'Howlux (Fecurity)', channel: 'Discord', platformOrUrl: 'Discord', notes: '—' },
  { product: 'Invictus Valorant', channel: 'Discord', platformOrUrl: 'Discord', notes: '—' },
  {
    product: 'Invision',
    channel: 'Discord',
    platformOrUrl: 'Discord',
    notes: 'Also listed under https://wh-satano.ru/',
  },
  { product: 'Kenzo / Krush', channel: 'Discord', platformOrUrl: 'Discord', notes: 'cat' },
  { product: 'Lucent / Morphine', channel: 'Discord', platformOrUrl: 'Discord', notes: '—' },
  { product: 'Nemesis / Nocturnal Sellers', channel: 'Discord', platformOrUrl: 'Discord', notes: '—' },
  { product: 'Reported', channel: 'Discord', platformOrUrl: 'Discord', notes: '—' },
  { product: 'Rust / R6 No Recoil Script', channel: 'Discord', platformOrUrl: 'Discord', notes: '—' },
  { product: 'Spectrum', channel: 'Discord', platformOrUrl: 'Discord', notes: '—' },
  {
    product: 'TitanX',
    channel: 'Discord',
    platformOrUrl: 'Discord',
    notes: 'Requires Windows 11 Pro (check via msinfo32)',
  },
  { product: 'Astralis', channel: 'Telegram', platformOrUrl: 'Telegram', notes: '—' },
  { product: 'Matrix', channel: 'Telegram', platformOrUrl: 'Telegram', notes: '—' },
  { product: 'Prediction / Atlas', channel: 'Telegram', platformOrUrl: 'Telegram', notes: '—' },
  { product: 'Satanova / Asani Memz', channel: 'Telegram', platformOrUrl: 'Telegram', notes: '—' },
  {
    product: 'Aventus',
    channel: 'Web Portals & Other Platforms',
    platformOrUrl: 'https://tfhproject.mynovinzo.com/',
    notes: 'Web portal',
  },
  {
    product: 'Codax',
    channel: 'Web Portals & Other Platforms',
    platformOrUrl: 'CA',
    notes: 'Platform: CA',
  },
  {
    product: 'Raven',
    channel: 'Web Portals & Other Platforms',
    platformOrUrl: 'Raven',
    notes: 'Platform: Raven',
  },
  {
    product: 'Serenity',
    channel: 'Web Portals & Other Platforms',
    platformOrUrl: 'Ancient Reborn',
    notes: 'Platform: Ancient Reborn',
  },
  {
    product: 'Shark / Ghost / Invision',
    channel: 'Web Portals & Other Platforms',
    platformOrUrl: 'https://wh-satano.ru/',
    notes: 'Web portal',
  },
];

/**
 * Initial local shift note seeded strictly from internal guide edge cases so agents see
 * how Priority-1 Live Notes work immediately (and can add/archive/sync their own).
 */
export const INITIAL_LOCAL_SHIFT_NOTES: LiveNote[] = [
  {
    id: 'note-seed-warp-vpn',
    date: '2026-12-10',
    topic: 'Network / VPN Policy',
    issue: 'Public setup guides sometimes mention Cloudflare WARP for connection issues, causing loader handshake failures.',
    fix: 'Always advise customers to avoid Cloudflare WARP and use ProtonVPN or Windscribe instead. Only suggest the loader login proxy dropdown as a last resort after Windows time sync and ipconfig /flushdns.',
    status: 'Active',
    authorName: 'Shift Lead',
    ownerId: 'local-seed',
    visibility: 'team',
    isLocalOnly: true,
  },
  {
    id: 'note-seed-titanx-win11pro',
    date: '2026-12-19',
    topic: 'TitanX / Windows Edition',
    issue: 'Customers on Windows Home open TitanX tickets reporting silent launch failures or E-SP-X-1 errors.',
    fix: 'Always request an msinfo32 screenshot first. TitanX supports Windows 10 Pro and Windows 11 Pro (strictly Pro edition only—Windows Home is unsupported). If on Home, guide them through Section 4.7 offline upgrade using generic key VK7JG-NPHTM-C97JM-9MPGT-3V66T.',
    status: 'Active',
    authorName: 'Shift Lead',
    ownerId: 'local-seed',
    visibility: 'team',
    isLocalOnly: true,
  },
];

/**
 * Serializes the full Internal Support Guide (Priority 2) with explicit page numbers
 * for exact citation by the AI helpdesk assistant.
 */
export function serializeInternalGuideForAI(): string {
  const lines: string[] = [
    `=== INTERNAL SUPPORT OPERATIONS GUIDE (${INTERNAL_GUIDE_FILENAME}, 7 Pages) ===`,
    '',
    '--- SECTION 2: USEFUL LINKS & SUPPORT TOOLS (Page 3) ---',
    ...SUPPORT_TOOLS.map((t) => `- ${t.name}: ${t.url} — ${t.notes} (p. ${t.page})`),
    '',
    '--- SECTION 3.1: INITIAL TRIAGE QUESTIONS (Page 3) ---',
    ...INITIAL_TRIAGE_QUESTIONS.map((q, i) => `${i + 1}. ${q}`),
    `TitanX Requirement (p. 3): ${TITANX_REQUIREMENT_NOTE}`,
    '',
    '--- SECTION 3.2: PC CHECKER INSTRUCTIONS (Page 3) ---',
    ...PC_CHECKER_INSTRUCTIONS.map((s, i) => `${i + 1}. ${s}`),
    '',
    '--- SECTION 3.3: FULL DIAGNOSTIC SCREENSHOTS CHECKLIST (Page 4) ---',
    ...DIAGNOSTIC_SCREENSHOTS_CHECKLIST.map((d) => `${d.number}. ${d.item}: ${d.whereToFind}`),
    '',
    '--- SECTION 4: TROUBLESHOOTING PROCEDURES (Pages 4–6) ---',
    ...TROUBLESHOOTING_PROCEDURES.flatMap((p) => [
      `[${p.section} ${p.title} — Page ${p.page}]`,
      ...(p.summary ? [`Summary: ${p.summary}`] : []),
      ...(p.warning ? [`CRITICAL WARNING: ${p.warning}`] : []),
      ...p.steps.map((s, i) => `  ${i + 1}. ${s}`),
      ...(p.commands ? [`  Commands: ${p.commands.join(' | ')}`] : []),
      ...(p.footnote ? [`  Note: ${p.footnote}`] : []),
    ]),
    '',
    '--- SECTION 5: INTERNAL VENDOR & PRODUCT ESCALATION DIRECTORY (Page 7 — INTERNAL ONLY: NEVER SHARE VENDOR CHANNELS, STAFF NAMES, OR DEV NOTES WITH CUSTOMERS) ---',
    ...VENDOR_ESCALATIONS.map(
      (v) => `- ${v.product} | Channel: ${v.channel} (${v.platformOrUrl}) | Internal Notes: ${v.notes}`
    ),
  ];
  return lines.join('\n');
}
