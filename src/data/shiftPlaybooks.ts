import type { ShiftPlaybookEntry } from '../types/helpdesk';

export const SHIFT_PLAYBOOK_CORPUS_COUNT = 295;
export const SHIFT_PLAYBOOK_RECORDS_ANALYZED = 389;

/**
 * Curated, anonymized operational playbooks distilled from 295 unique real shift tickets
 * (389 exported ticket records across two full shift dumps).
 * Part of Priority 2 (Internal Knowledge) — subordinate to Priority 1 Live Notes,
 * and strictly honoring internal rules (e.g., ProtonVPN/Windscribe over WARP, no customer PII).
 */
export const SHIFT_PLAYBOOKS: ShiftPlaybookEntry[] = [
  {
    id: 'pb-screenshot-batches',
    category: 'Diagnostic Macros & Remote Support',
    title: 'Two-Batch Diagnostic Screenshot Protocol, dControl Password & Video Capture',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'When customers hit vague loader or injection failures, collect system checks in two short batches so they are not overwhelmed. Remind them not to launch the loader yet while checking.',
    steps: [
      'Batch 1 (Security 1–5): 1. winver, 2. Virus & threat protection > Manage settings, 3. Firewall & network protection (all 3 profiles: Domain, Private, Public OFF), 4. Reputation-based protection (Smart App Control OFF), 5. Exploit protection (Off by default).',
      'dControl exact setup: Defender Control archive password is "sordum". Extract and run dControl.exe as Administrator, click "Add it to the exclusion list", then click "Disable Windows Defender" until the button turns RED ("Defender is turned off"). Allow turning off Tamper Protection if prompted.',
      'Important dControl nuance: dControl only disables Real-time protection (#2). Always verify #3–5 (Firewall, Reputation-based protection, Exploit protection) are also disabled, uninstall (do not just pause) third-party AV, and remind users that Windows Defender re-enables itself after every reboot unless permanently disabled.',
      'Batch 2 (System 6–10): 6. Core isolation (Memory Integrity OFF), 7. Un-cropped msinfo32 (check BIOS Mode UEFI vs Legacy, Secure Boot, VBS, Hyper-V), 8. Run as admin -> appwiz.cpl (NOT appwiz.cpi), 9. Task Manager > Startup apps, 10. Task Manager > Performance > CPU (Virtualization status).',
      'Quick Customer Commands: Check TPM status via Win+R -> tpm.msc. For quick screen recordings of BSODs or loader crashes, advise Win + Alt + R (Windows Game Bar) or a phone recording uploaded to Streamable / unlisted YouTube.',
    ],
    commands: ['winver', 'msinfo32', 'appwiz.cpl', 'tpm.msc'],
  },
  {
    id: 'pb-rustdesk-policy',
    category: 'Diagnostic Macros & Remote Support',
    title: 'Remote Support Policy (RustDesk v1.5.3 vs Setup Requests)',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Standard remote support uses RustDesk v1.5.3 for live troubleshooting when self-service stalls. Do not offer full first-time product setup remotely if the customer has not followed the setup guide yet.',
    steps: [
      'Send the verified RustDesk v1.5.3 link: https://github.com/rustdesk/rustdesk/releases/download/1.5.3/rustdesk-1.5.3-x86_64.exe',
      'Ask the customer to restart their PC, open RustDesk, click "Start Service" at the bottom of the RustDesk window, and send their RustDesk ID.',
      'Once connected, ask them to click Accept and then click ELEVATE on the RustDesk panel so admin prompts are visible.',
      'If Windows is not in English, ask the customer to switch Windows display language to English before starting a remote troubleshooting session.',
      'Reserve AnyDesk strictly for escalations where an external developer/admin explicitly requests it.',
    ],
  },
  {
    id: 'pb-vtx-vbs-conflict',
    category: 'Virtualization, VBS & Hyper-V Matrix',
    title: 'Intel VT-x / AMD SVM "Unavailable" & Persistent "Disable VBS Running" Fix',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Hypervisor-based cheats (Arkancore, Matrix, Atlas) need raw VT-x/SVM access. If BIOS already has virtualization ON or VBS registry edits already ran, Windows Hypervisor/Hyper-V is still claiming it.',
    steps: [
      'First verify msinfo32: check "Virtualization-based security" (must be Not enabled), "BIOS Mode" (must be UEFI for F3 boot prompt; Legacy BIOS requires MBR-to-GPT conversion via mbr2gpt before switching to UEFI), and "Secure Boot State" (Off; on ASUS BIOS set OS Type to Other OS / Personalized).',
      'Remove Windows Hello PIN BEFORE running the VBS disable tool. If the Remove button is greyed out, go to Settings > Accounts > Sign-in options > Additional settings and toggle OFF "For improved security, only allow Windows Hello sign-in for Microsoft accounts on this device", close and reopen Settings, then remove the PIN.',
      'Run the VBS disable tool (https://guide.cheatvault.net/common-problems/disable-vbs -> disable-vbs.zip): extract, run as Administrator, press Y, reboot, and press F3 on the blue confirmation prompt. Note: Even when VBS already shows Off, re-running disable-vbs.zip also resolves stubborn Matrix injection/ESP issues.',
      'If the client still says "disable VBS running" after registry edits, disable the Windows hypervisor itself: Win+R -> optionalfeatures (uncheck Hyper-V, Virtual Machine Platform, Windows Hypervisor Platform, and Windows Sandbox), run bcdedit /set hypervisorlaunchtype off in elevated CMD, and reboot (keep Intel VT-x / AMD SVM ON in BIOS).',
    ],
    commands: ['bcdedit /set hypervisorlaunchtype off', 'optionalfeatures'],
  },
  {
    id: 'pb-hyperv-required-code57',
    category: 'Virtualization, VBS & Hyper-V Matrix',
    title: 'Products That REQUIRE Hyper-V ON (Aventus Code 57 & Lucent / Rob Run Private)',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Unlike Arkancore/Matrix (which require Hyper-V OFF), Aventus, Lucent, and Rob Run Private External REQUIRE Hyper-V enabled. Missing hvix64.exe triggers Code 57.',
    warning:
      'Do NOT run Method B file deletion (del hvix64.exe) for Aventus, Lucent, or Rob Run Private External — those products break without Hyper-V.',
    steps: [
      'Aventus Code 57 ("Hyper-V is missing on the system"): Press Win+R -> optionalfeatures and ensure Hyper-V (all sub-boxes) is checked, then reboot.',
      'If all Hyper-V boxes are already checked and Code 57 still persists, another cheat or VBS script previously deleted hvix64.exe from C:\\Windows\\System32. Restore it with elevated PowerShell DISM + SFC commands, then reboot.',
      'For Aventus, BitLocker must be Fully Decrypted (not just suspended). Check with manage-bde -status and decrypt via manage-bde -off C: if enabled.',
      'Aventus auto-restart behavior is normal: the PC reboots during execution to finish loading (spoofer is built in). After reboot, do NOT re-run the loader—just launch the game and press Delete for the menu.',
      'Lucent on Windows 11 Home may lack Hyper-V; upgrade to Windows 11 Pro (Internal Guide Section 4.7) if Hyper-V is missing in optionalfeatures.',
    ],
    commands: [
      'dism /online /cleanup-image /restorehealth',
      'sfc /scannow',
      'manage-bde -status',
      'manage-bde -off C:',
    ],
  },
  {
    id: 'pb-spoofer-order-and-compat',
    category: 'Spoofers, Launch Order, RAID & Ban Recovery',
    title: 'Spoofer Launch Order, Veteran Servers & Product Compatibility Matrix',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Running an external spoofer before a cheat without a built-in spoofer causes HWID mismatches and repeated bans. Always clarify Veteran server TPM/Secure Boot limits honestly.',
    steps: [
      'CRITICAL LAUNCH ORDER: When pairing an external spoofer (Sky Temp, TitanX, Reported) with a cheat that has no built-in spoofer (Kenzo, Arkancore, Atlas, Matrix, Motion), ALWAYS inject/load the Cheat FIRST, then run the Spoofer SECOND.',
      'Multi-Tool Motion + Sky Spoofer + NFA Order (Rust): 1) Run Motion loader as Admin (Rust closed), 2) Run Sky Spoofer normally until all steps show Completed, 3) Run NFA Account Loader, 4) Keep Rust in Windowed/Borderless and do NOT alt-tab until the Rust main menu finishes loading (prevents "Loading Menu Background" freeze).',
      'Normal PC Reboots NEVER Cause HWID Mismatch: Reassure customers that rebooting Windows does not change HWID or consume a reset. Repeated HWID mismatches (4+ resets in 2 days) almost always mean running a spoofer before the cheat or an auto seed changer (10 HWID resets max per order; loaders lock after 3 failed auth attempts/day).',
      'Rob Run Veteran Servers Nuance: If the customer is NOT hardware-banned, Arkancore Internal (no spoofer) and Disconnect External (works with TPM 2.0 & Secure Boot ON, no BIOS changes needed) can run on Veteran servers—though never guarantee zero ban risk even ESP-only. If the customer IS HWID-banned, NO current external spoofer (Sky Temp, Reported, TitanX) works on Veteran servers because spoofers disable/invalidate TPM.',
      'Arkancore vs Rob Run Private External Spoofer Clarification: Arkancore Internal does NOT include a built-in spoofer (a ban can be an HWID ban); Rob Run Private External is the product with built-in HWID/TPM/SB emulation (check live status at cheatvault.net/status before recommending).',
      'Spoofer-Specific Rules: TitanX requires Windows 11 Pro + TPM/Secure Boot OFF and signs users out of Steam/Discord on spoof (for TitanX code #62, close tools holding disk handles like CrystalDiskInfo). Sky Temp does NOT sign users out of Discord, can shift ping if the game switches region, and requires uninstalling Revo Uninstaller after cleanup before running Sky. Reported does NOT require disabling Secure Boot/TPM (UEFI + AES CPU only; requires fresh Windows reinstall for Rob Run). Redengine Spoofer is FiveM only (not Rust).',
    ],
  },
  {
    id: 'pb-hwid-verification-powershell',
    category: 'Spoofers, Launch Order, RAID & Ban Recovery',
    title: 'How to Verify HWID Spoofing Worked (Before & After PowerShell Check)',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'When customers ask how to prove a temporary or permanent spoofer actually changed their hardware IDs, give them these exact read-only PowerShell/CMD commands to compare before and after spoofing.',
    steps: [
      'Before running the spoofer, open PowerShell as Administrator and run the commands below, saving a screenshot or text output of the original values.',
      'Run the spoofer normally until every step reports Completed.',
      'Re-run the exact same commands in PowerShell/CMD and compare: Motherboard/BIOS serials, SMBIOS UUID, Disk serials/Volume ID, MAC address, and MachineGuid should show different values.',
      'Note: Temporary spoofers (Sky Temp, Reported) revert to your original hardware IDs automatically after a Windows restart—never spoof twice in the same boot without clicking Unspoof first.',
    ],
    commands: [
      'Get-CimInstance Win32_ComputerSystemProduct | Select-Object UUID',
      'Get-CimInstance Win32_BIOS | Select-Object SerialNumber',
      'Get-CimInstance Win32_BaseBoard | Select-Object SerialNumber',
      'Get-CimInstance Win32_DiskDrive | Select-Object Model, SerialNumber',
      'vol C:',
      'getmac /v',
      'reg query "HKLM\\SOFTWARE\\Microsoft\\Cryptography" /v MachineGuid',
    ],
  },
  {
    id: 'pb-sky-raid-ahci',
    category: 'Spoofers, Launch Order, RAID & Ban Recovery',
    title: 'Sky Temp Disks Step 5/6 or 7/8 Failed (Intel RST / AMD RAID)',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Sky Temp only spoofs standard AHCI/NVMe drives, not vendor RAID controllers. Switching SATA mode to AHCI directly in BIOS on a RAID OS drive will break Windows boot.',
    warning:
      'NEVER tell a customer to blindly switch BIOS SATA from RAID to AHCI without warning them it breaks boot unless Windows is reinstalled or safe-boot switched. NEVER uninstall Microsoft Storage Spaces, Standard NVM Express, Microsoft VHD Loopback, or Standard SATA AHCI drivers.',
    steps: [
      'Have the customer create a Windows System Restore Point first.',
      'Open Device Manager > Storage controllers and check for Intel RST / AMD RAID controller drivers.',
      'Safe first step: uninstall only the vendor RAID driver if Windows is not booting through a hardware RAID array, or advise that a clean Windows install in AHCI mode is required if the OS boots via RAID.',
      'Never touch Microsoft Storage Spaces Controller, Standard NVM Express Controller, Microsoft VHD Loopback Controller, or Standard SATA AHCI Controller.',
    ],
  },
  {
    id: 'pb-eac-ban-recovery',
    category: 'Spoofers, Launch Order, RAID & Ban Recovery',
    title: 'Post-Ban EAC Recovery & 24-Hour Cooldown Protocol',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Playing immediately after a recent EAC ban (Rust, Rob Run, Fortnite) triggers automatic re-bans every ~15 minutes even with a spoofer. Old bans from months ago do not need a fresh 24-hour wait.',
    steps: [
      'Wait a full 24 hours after a recent EAC ban before playing again (Fortnite also requires a Windows reinstall; old bans from months ago do not require waiting 24h).',
      'Use Revo Uninstaller (Advanced scan, delete all registry and folder leftovers) to completely remove BOTH the game and Steam. If using Sky Temp Spoofer, uninstall Revo Uninstaller afterward before running Sky.',
      'Generate a BRAND NEW seed inside the spoofer — auto-login reuses the previously flagged/banned seed.',
      'Use a new IP (VPN — recommend ProtonVPN or Windscribe per Internal Guide p. 5, avoiding Cloudflare WARP) and a fresh Steam account registered with a real (non-temp) email.',
      'Restart PC, launch cheat first (if applicable), spoof with the new seed, then test.',
    ],
  },
  {
    id: 'pb-product-launch-quirks',
    category: 'Product-Specific Launch Orders & Quirks',
    title: 'Product Launch-Order & Quirk Matrix (Fluent, Cobra, Kenzo, Disconnect, Unlock All, Next Cheat Pro, Serenity)',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Exact product-specific launch orders, prompts, and quirks confirmed in resolved closed tickets so agents spot reversed launch orders or forbidden built-in spoofers immediately.',
    warning:
      'ALWAYS tell customers to restart their PC before switching between two different cheats (e.g., Matrix -> Lucent). Otherwise the first cheat\'s driver stays resident and causes conflicts or instant bans!',
    steps: [
      'Fluent (Rust) BSOD Fix: Fluent includes a built-in spoofer that is marked DO NOT USE — customers MUST choose "No" when prompted to spoof, AND MUST wait until the green "Cheat Loading... Start your game." message appears at the top of the client before launching Rust. If BSOD persists, collect C:\\Windows\\Minidump\\ + phone video/screenshot.',
      'Unlock All (R6 Siege) — REVERSED LAUNCH ORDER: Launch Rainbow Six Siege FIRST, THEN run the Unlock All loader as Admin until "payload loaded", THEN hover over or click Battle Pass items in-game to apply unlocks! Requires Defender OFF via dControl and third-party AV uninstalled.',
      'Next Cheat Pro (DayZ): Close DayZ completely -> run loader as Admin -> click Load in Injection tab -> wait for countdown to finish -> ONLY THEN launch DayZ. Requires Defender OFF (dControl), Secure Boot OFF, VBS OFF, Virtualization ON.',
      'Cobra Lite / Cobra External (R6): 1–3 PC restarts on first run and loader auto-closing after "downloaded" are NORMAL. Requires Medal overlay running as Admin (disable ALL other overlays: Steam, NVIDIA, Discord, SteelSeries GG), game in Borderless, wait 1–3 minutes then press Insert. Instant crash in 1–2s -> install Visual C++ x64 All-in-One (install_all.bat) + reboot. "VMX is not supported" -> disable VBS. "Failed to call EntryPoint" / "Failed to launch the cheat" -> Core Isolation OFF + Secure Boot OFF + VC++ All-in-One + update GPU drivers (NVIDIA/AMD Adrenalin) + reboot.',
      'Kenzo Internal (Rob Run): Inside loader Y/N prompts for deleting game files or built-in spoofer -> select "N" for BOTH! Loader closing at "Injecting" -> verify dControl RED + Firewall/Smart App Control/Exploit Protection/Core Isolation OFF + uninstall 3rd-party AV. "Bundle download failed (E:2) / Retrieve failed (R:2)" -> delete ALL cheat files (including .bin and .pak), redownload loader, verify Steam game files, or escalate to dev.',
      'Disconnect External (Rust / Rob Run): Works with TPM 2.0 & Secure Boot ON (no BIOS changes or USB needed) using Discord Legacy Overlay. ESP/menu freezes after joining server -> verify Rust game files in Steam, ensure Default Public Version under Game Versions & Betas (not Staging/Beta), reinstall Rust if needed; for dev escalation, enable logging in loader Settings and collect C:\\Users\\Public\\Loader.log and C:\\Users\\Public\\Rust.log (send as files, not pasted text).',
      'Serenity (Wardogs / Rob Run / BF6): If loader refuses to open, place the freshly downloaded loader ALONE inside a brand-new empty folder on Desktop or C:\\ and run as Admin. "KERNEL_MODE_HEAP_CORRUPTION" BSOD -> check cheatvault.net/status first, check for leftover Riot Vanguard drivers, run DISM + SFC, and update GPU drivers.',
      'Quick Product & Recommendation Facts: Valorant Invictus External guide password is "cv-inticivus" (note exact spelling: inticivus). Crimson Cheat supports Steam only (not Microsoft Store). Popular Rust picks: Disconnect (hot) & Motion (Externals = safer for detection, Internals = simpler to run). R6 aimbot options: Aventus, Shark.',
    ],
    commands: [
      'C:\\Users\\Public\\Loader.log',
      'C:\\Users\\Public\\Rust.log',
      'C:\\Windows\\Minidump\\',
      '%temp%\\rust-cheat.log',
    ],
  },
  {
    id: 'pb-loader-errors-and-overlays',
    category: 'Error Codes, Overlays & Product Quirks',
    title: 'High-Frequency Error Codes, Download Blocks, BSOD & Missing Menu Fixes',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Verified fixes from real shift tickets for exact error codes, browser/ISP download blocks, GPU-driver BSODs, white screens, and no-menu-in-game symptoms.',
    steps: [
      'Error 0xC0000603 or init failed [0x02]: Windows Vulnerable Driver Blocklist is enabled. Run the registry command below in elevated CMD and restart PC.',
      'Error 0x15 (Disconnect): Multiple loader instances are running. Close extra loader windows (check system tray / Task Manager) and retry.',
      '"Loader processor failure": Ask for exact screenshot (hex code + stage like Staging/Bypass/Injection), check winver + appwiz.cpl, install Visual C++ All-in-One (https://guide.cheatvault.net/common-problems/vcredist-setup -> extract & run install_all.bat) + DirectX End-User Runtime, reboot, then run Security Batch 1 + dControl.',
      'Red Outline on "Enter License" Download Page / Site Blocked / "Virus Detected" in Browser: 1) Re-type the license key manually (no trailing copy-paste space) and verify exact download URL from the product guide. 2) If Chrome/Edge blocks the download even with Defender OFF, open Downloads (Ctrl+J) and click Keep (or disable browser Safe Browsing). 3) If ISP blocks the download site or loader closes with "No connection", connect to ProtonVPN or Windscribe (per Internal Guide p. 5; avoid Cloudflare WARP).',
      'White Screen in Loader: Install or repair Microsoft Edge WebView2 Evergreen Standalone Installer (x64), then restart PC.',
      'Universal BSOD Across Multiple Cheats / Lucent 0x1A: Outdated GPU drivers (NVIDIA/AMD) have been confirmed to cause BSODs across both Matrix & Lucent—always check GPU driver updates alongside dControl + uninstalling 3rd-party AV + removing leftover Riot Vanguard. Collect C:\\Windows\\Minidump\\ for dev escalation.',
      'No Menu In-Game (Arkancore / Matrix / Cobra / Serenity): 1) Uninstall ReShade completely and delete leftover dxgi.dll and reshade-shaders from the game folder. 2) Wait 5–10 minutes on main menu (Matrix can take 8–10 minutes). 3) Match Windows & game resolution (1920x1080, 100% scale, Borderless, unplug 2nd monitor). 4) On 60%/75% keyboards without Insert/Home, use Windows On-Screen Keyboard.',
      'Overlay Setup Trick (when loader shows READY/Injected but no menu draws): Run Discord or Medal as Admin with Hardware Acceleration ON (Legacy Overlay OFF for most products; Disconnect External uses Discord Legacy Overlay). Universal fallback: install SteelSeries GG -> enable Sonar -> bind Master Volume Up to F7 -> disable Moments/Engine notifications -> press F7 once before launching loader & game.',
      'Motion Cheat (Rust): If "Steam is running as administrator" persists after unchecking Compatibility + "Change settings for all users", raise Windows UAC slider above "Never Notify" and reboot. For laggy ESP/menu, disable CPU rendering in Config > Optimization. If Rust freezes on "Loading Menu Background", disable Steam/Discord overlays and avoid alt-tabbing until main menu loads. Collect %temp%\\rust-cheat.log for devs.',
    ],
    commands: [
      'reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\CI\\Config /v VulnerableDriverBlocklistEnable /t REG_DWORD /d 0 /f',
    ],
  },
  {
    id: 'pb-nfa-billing-policies',
    category: 'NFA Accounts, Billing & Policy Rules',
    title: 'Key Timers, NFA Accounts, ZentroPay Crypto, Bank Code 59 & Refund/Discount Policies',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Consistent policy guidance from real billing, crypto, NFA account, and key-status tickets so agents give accurate answers and never promise unauthorized refunds, discounts, or pauses.',
    steps: [
      'Always check https://cheatvault.net/status FIRST before troubleshooting — game patches often put products into Updating or Testing status simultaneously ("Testing" means dev build is being checked, limited/buggy, wait for Undetected; stop tweaking BIOS/Windows).',
      'Key Activation Timing: Standard cheat/spoofer keys ONLY start their countdown timer when redeemed inside the loader (NOT at purchase). By contrast, NFA temporary accounts activate immediately upon purchase and MUST be redeemed right away — even a 6–10 minute delay can leave an NFA account expired/invalid.',
      'No Refunds / No Key Swaps / No Custom Discounts: Delivered keys cannot be refunded or swapped for another product even if unused or bought for the wrong game (https://cheatvault.net/terms-of-service & https://guide.cheatvault.net/general-information/game-bans-and-no-refund-policy). Agents also cannot issue custom discount codes or add small balances (even $0.10)—direct customers to official Discord/website announcements. Escalate refund disputes to admins without promising approval.',
      'No Manual License Pause/Freeze: Time pauses and compensates automatically ONLY while a product is in Updating or Testing status. Escalate active downtime comp requests to admins without promising approval for >2-week-old expired keys or local setup issues while Undetected.',
      'NFA / Temporary Accounts Nuances: No Steam username/password — log in with the order key via NFA Loader (http://loader.monster/nfa/nfa-loader-latest.exe). PC reboots are fine, but manually logging out of Steam invalidates the account. "15 days inactive" means last game played, not Steam login. If signed out by another active user on a shared temporary account, it cannot be recovered (switch account). If NFA says "Account is valid" but won\'t log into Steam, try a VPN (rate limit) and clear Steam download/cloud cache; if redirecting to Steam login screen or 2+ days old, account is invalid/expired. If a paid 200h+ account delivers 0 hours, escalate with screenshot.',
      'ZentroPay Crypto Invoices & Bank Code 59: Crypto invoices expire quickly — if ZentroPay shows "invalid address", generate a brand-new invoice and pay immediately. If a customer paid after invoice expiry, funds sit uncredited until an admin manually credits them (tell them NOT to pay twice and escalate to admin). For card Bank Code 59 ("payment not processed" despite funds), the bank flagged fraud; pending holds release in 7–14 business days—advise calling bank, another card, or crypto.',
      'Reseller Keys & Ticket Closure: Reseller keys are not supported directly in customer tickets (the reseller must contact support). Collect the 8-field Ban Report Form before escalating ban reports. On smooth ticket closures, agents may share the Trustpilot review link: https://www.trustpilot.com/review/cheatvault.net',
    ],
  },
];

export const SHIFT_PLAYBOOK_CATEGORIES = [
  'Diagnostic Macros & Remote Support',
  'Virtualization, VBS & Hyper-V Matrix',
  'Spoofers, Launch Order, RAID & Ban Recovery',
  'Product-Specific Launch Orders & Quirks',
  'Error Codes, Overlays & Product Quirks',
  'NFA Accounts, Billing & Policy Rules',
] as const;

export function serializeShiftPlaybooksForAI(): string {
  const lines: string[] = [
    `=== VERIFIED SHIFT PLAYBOOKS (DISTILLED FROM ${SHIFT_PLAYBOOK_CORPUS_COUNT} UNIQUE REAL TICKETS / ${SHIFT_PLAYBOOK_RECORDS_ANALYZED} RECORDS — PART OF PRIORITY 2 INTERNAL KNOWLEDGE) ===`,
    'Note: If any Priority 1 Live Note contradicts a playbook below, Priority 1 wins. For VPN recommendations, ALWAYS enforce Internal Support Guide p. 3 & p. 5 (avoid Cloudflare WARP; recommend ProtonVPN or Windscribe) and flag conflicts if public guides mention WARP.',
    '',
  ];

  for (const pb of SHIFT_PLAYBOOKS) {
    lines.push(`[Playbook: ${pb.title} | Category: ${pb.category} | Source: ${pb.source}]`);
    lines.push(`Summary: ${pb.summary}`);
    if (pb.warning) {
      lines.push(`CRITICAL WARNING: ${pb.warning}`);
    }
    pb.steps.forEach((step, idx) => {
      lines.push(`  ${idx + 1}. ${step}`);
    });
    if (pb.commands && pb.commands.length > 0) {
      lines.push(`  Commands: ${pb.commands.join(' | ')}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
