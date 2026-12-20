import type { ShiftPlaybookEntry } from '../types/helpdesk';

export const SHIFT_PLAYBOOK_CORPUS_COUNT = 2160;
export const SHIFT_PLAYBOOK_RECORDS_ANALYZED = 3518;

/**
 * Curated, anonymized operational playbooks distilled from 2,160 full-transcript shift tickets
 * (295 prior corpus + 435 closed tickets #20785–#21784 + 236 closed tickets #22258–#22497
 * + 275 closed tickets #21988–#22227 & #22748–#22784 + 288 closed tickets #22785–#22987 & #23554–#23782
 * + 236 Skynox closed tickets #1376–#1615 / 3,544 messages + 395 newly trained Skynox closed tickets
 * #2383–#2615 & #2616–#3610 / 7,190 messages, upgrading 360 prior metadata-only records to full
 * transcripts plus 35 brand-new tickets) across 3,518 total records analyzed.
 * Organized into clean, dedicated per-software and per-workflow cards so no product's rules are
 * mixed together. Part of Priority 2 (Internal Knowledge) — subordinate to Priority 1 Live Notes.
 */
export const SHIFT_PLAYBOOKS: ShiftPlaybookEntry[] = [
  {
    id: 'pb-screenshot-batches',
    category: 'Diagnostics & Sordum',
    product: 'All Products',
    game: 'General Triage',
    title: 'First-Time Buyer Sordum Check, Two-Batch Screenshots & Video Capture',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Most first-time buyers skip Defender Control (dControl / password "sordum"). Always confirm dControl is RED first, then collect security and system checks in two short batches.',
    steps: [
      'First-Time Buyer Sordum Check: Ask immediately whether they disabled Windows Defender using dControl (https://guide.cheatvault.net/common-problems/using-dcontrol#quick-setup, ZIP password: "sordum"), ran dControl.exe as Admin, clicked "Add it to the exclusion list", and clicked "Disable Windows Defender" until the button turned RED ("Defender is turned off").',
      'Important dControl nuance: dControl only disables Real-time protection (#2). Always verify #3–5 (Firewall Domain/Private/Public OFF, Reputation-based / Smart App Control OFF, Exploit protection Off by default), uninstall (do not just pause) third-party AV, and remind users Defender re-enables on reboot.',
      'Batch 1 (Security 1–5): 1. winver, 2. Virus & threat protection > Manage settings, 3. Firewall & network protection, 4. Reputation-based protection, 5. Exploit protection.',
      'Batch 2 (System 6–10): 6. Core isolation (Memory Integrity OFF), 7. Un-cropped msinfo32 (BIOS Mode UEFI vs Legacy, Secure Boot, VBS, Hyper-V), 8. Run as admin -> appwiz.cpl (NOT appwiz.cpi), 9. Task Manager > Startup apps, 10. Task Manager > Performance > CPU (Virtualization status).',
      'Quick Customer Commands: Check TPM status via Win+R -> tpm.msc. For quick screen recordings of BSODs or loader crashes, advise Win + Alt + R (Windows Game Bar) or a phone recording uploaded to Streamable / unlisted YouTube.',
    ],
    commands: ['winver', 'msinfo32', 'appwiz.cpl', 'tpm.msc'],
  },
  {
    id: 'pb-rustdesk-policy',
    category: 'Diagnostics & Sordum',
    product: 'RustDesk v1.5.3',
    game: 'Remote Support',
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
    id: 'pb-product-fluent',
    category: 'Per-Software Guides',
    product: 'Fluent',
    game: 'Rust',
    title: 'Fluent (Rust) — BSOD on Launch & Built-In Spoofer Rule',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Fluent ships with a built-in spoofer prompt that causes immediate BSODs if enabled. Launching Rust before the green ready banner also triggers crashes.',
    warning:
      'Fluent built-in spoofer is DO NOT USE — customers MUST select "No" when prompted to spoof.',
    steps: [
      'When Fluent prompts whether to use its built-in spoofer, always select "No".',
      'Wait until the green "Cheat Loading... Start your game." message appears at the top of the client before launching Rust.',
      'Confirm dControl (password "sordum") is RED and Windows Defender has not re-enabled after a restart.',
      'If BSOD still persists after selecting No and waiting for the green prompt, collect C:\\Windows\\Minidump\\ plus a screenshot or Streamable phone recording for dev escalation.',
    ],
    commands: ['C:\\Windows\\Minidump\\'],
  },
  {
    id: 'pb-product-cobra',
    category: 'Per-Software Guides',
    product: 'Cobra Lite / Cobra External',
    game: 'Rainbow Six Siege',
    title: 'Cobra Lite & Cobra External (R6 Siege) — Normal Reboots, Medal & EntryPoint Fixes',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'First-run restarts and auto-closing after download are normal for Cobra Lite. Missing menus are almost always Medal overlay or conflicting overlays.',
    steps: [
      'Normal First-Run Behavior: 1–3 PC restarts on first run and the loader auto-closing after "downloaded" are normal — do not panic; simply launch the game afterward.',
      'Overlay Setup: Run Medal overlay as Administrator and disable ALL other overlays (Steam, NVIDIA, Discord, SteelSeries GG). Keep R6 in Borderless mode, wait 1–3 minutes on main menu, then press Insert.',
      'Instant Crash (1–2 seconds): Install Visual C++ x64 All-in-One (https://guide.cheatvault.net/common-problems/vcredist-setup -> extract & run install_all.bat), then reboot.',
      '"VMX is not supported": Check msinfo32 and disable VBS via disable-vbs.zip.',
      '"Failed to call EntryPoint" / "Failed to launch the cheat": Disable Core Isolation + Secure Boot + install VC++ All-in-One (install_all.bat) + update GPU drivers (NVIDIA / AMD Adrenalin) + restart PC.',
    ],
  },
  {
    id: 'pb-product-unlock-all',
    category: 'Per-Software Guides',
    product: 'Unlock All',
    game: 'Rainbow Six Siege',
    title: 'Unlock All (R6 Siege) — Reversed Launch Order (Game First, Loader Second)',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Unlike almost every other cheat, Unlock All for Rainbow Six Siege requires the game to be open FIRST before running the loader.',
    steps: [
      'Disable Windows Defender via dControl (password "sordum", button RED) and uninstall any third-party antivirus.',
      'Launch Rainbow Six Siege FIRST and wait until the game is running.',
      'Run the Unlock All loader as Administrator until it displays "payload loaded".',
      'Return to the game and hover over or click Battle Pass items in-game to apply unlocks.',
    ],
  },
  {
    id: 'pb-product-kenzo',
    category: 'Per-Software Guides',
    product: 'Kenzo Internal',
    game: 'Rob Run',
    title: 'Kenzo Internal (Rob Run) — Loader Prompts, Injecting Close & E:2/R:2 Errors',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Kenzo asks Y/N prompts inside the loader that break game files if answered Yes, and closes silently at "Injecting" when Windows security layers remain active.',
    steps: [
      'Loader Y/N Prompts: When Kenzo asks to delete game files or enable its built-in spoofer, select "N" for BOTH prompts.',
      'Loader Closes at "Injecting": Verify dControl button is RED ("sordum"), disable all 3 Firewall profiles (Domain, Private, Public), Smart App Control OFF, Exploit Protection Off by default, Core Isolation OFF, and uninstall (not just pause) 3rd-party AV.',
      '"Bundle download failed (E:2) / Retrieve failed (R:2)": Delete ALL cheat files (including .bin and .pak files), redownload the loader fresh, and verify game files in Steam (escalate to dev if persistent).',
      'HWID Resets: Normal PC reboots do NOT change HWID. Repeated HWID mismatches mean running a spoofer before Kenzo (always load Kenzo FIRST, spoofer SECOND) or an auto seed changer.',
    ],
  },
  {
    id: 'pb-product-disconnect',
    category: 'Per-Software Guides',
    product: 'Disconnect External',
    game: 'Rust / Rob Run',
    title: 'Disconnect External (Rust / Rob Run) — TPM/SB ON, Legacy Overlay & Freeze Fix',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Disconnect External needs no BIOS changes (TPM 2.0 & Secure Boot stay ON) and relies on Discord Legacy Overlay.',
    steps: [
      'TPM & Secure Boot: Works with TPM 2.0 and Secure Boot ON (no BIOS tweaks or USB needed). Never promise zero ban risk on Veteran servers even ESP-only.',
      'Overlay Requirement: Uses Discord Legacy Overlay (unlike most products that turn Legacy Overlay OFF).',
      'Error 0x15: Multiple loader instances are open — close extra loader windows in Task Manager / system tray and retry.',
      'ESP / Menu Freezes After Joining Server: Verify Rust game files in Steam, confirm Default Public Version under Game Versions & Betas (not Staging/Beta), or reinstall Rust. For dev escalation, enable logging checkboxes in loader Settings and collect C:\\Users\\Public\\Loader.log and C:\\Users\\Public\\Rust.log (send as files, not pasted text).',
    ],
    commands: ['C:\\Users\\Public\\Loader.log', 'C:\\Users\\Public\\Rust.log'],
  },
  {
    id: 'pb-product-motion',
    category: 'Per-Software Guides',
    product: 'Motion External',
    game: 'Rust',
    title: 'Motion External (Rust) — Multi-Tool Launch Order, UAC & Menu Freeze Fix',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Verified launch sequence for Motion External (alone or paired with Sky Spoofer + NFA), plus fixes for Steam Admin errors and "Loading Menu Background" freezes.',
    steps: [
      'Exact Launch Order (Motion + Sky + NFA): 1) Close Rust completely and run Motion loader as Admin, 2) Run Sky Spoofer until all steps Completed, 3) Run NFA Account Loader, 4) Keep Rust in Windowed/Borderless and do NOT alt-tab until the Rust main menu finishes loading.',
      'No Menu After "Injected": Confirm dControl ("sordum") is still RED after any reboot, install Visual C++ All-in-One + DirectX End-User Runtime, reboot, then repeat the exact launch order.',
      '"Steam is running as administrator" Persists: Uncheck Run as Admin in Steam Compatibility + "Change settings for all users", then raise Windows UAC slider above "Never Notify" and reboot.',
      'Laggy ESP or "Loading Menu Background" Freeze: Disable CPU rendering in Config > Optimization and disable conflicting Steam/Discord overlays. Collect %temp%\\rust-cheat.log for devs.',
    ],
    commands: ['%temp%\\rust-cheat.log'],
  },
  {
    id: 'pb-product-frost-25h2',
    category: 'Per-Software Guides',
    product: 'FROST',
    game: 'Windows 11 25H2',
    title: 'FROST — Windows 11 25H2 Fixer Tool (BJX)',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    summary:
      'Dedicated fixer tool for FROST customers experiencing crashes or injection errors on Windows 11 25H2.',
    steps: [
      'Download the FROST 25H2 fixer tool: https://mega.nz/file/slEHESCT#CI1f6TSAakXe-nRJJeCioIoDextpW9OUbDq9tcU2QUw',
      'Run the tool as Administrator.',
      'Restart the PC completely.',
      'Re-inject the FROST cheat as Administrator.',
    ],
  },
  {
    id: 'pb-product-spectrum',
    category: 'Per-Software Guides',
    product: 'Spectrum',
    game: 'Multi-Game',
    title: 'Spectrum — Setup, 0x1412 Error, Error Fixer 1.2 & Cant-Run Fix (DGN)',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    summary:
      'Complete verified Spectrum workflow including 1920x1080 Windowed setup, F9/Home menu keys, and official Mega error fixers.',
    steps: [
      'Standard Launch Order: 1) Set Windows to 1920x1080 (100% scale), 2) Unplug second monitor, 3) Disable Discord overlay & game overlay, 4) Extract ZIP with WinRAR into 1 isolated folder on Desktop (no other files in folder), 5) Run .exe as Admin (first try creates a random-named loader — run THAT new loader as Admin), 6) Login > Start > wait for "waiting for game" > open game in Windowed 1920x1080 > press F9 on main menu > Home toggles menu (Arrow keys navigate).',
      'Error 0x1412: Download fixer (https://mega.nz/file/LRlAQLqQ#NZ7FZuqamvP8HIBGqTYsDomYi6HD_AaCbkuqC9-irFc), run as Admin, type 1, press Enter, and ask customer for screenshot of result.',
      'General Spectrum Loader Errors (Error Fixer 1.2): Download (https://mega.nz/file/gwchALBY#6kDBDaP3g583l8oFtBhz-VttlQ9FHYjs0B594wUt0bk), extract, run as Admin, select Option 4, type Y repeatedly until finished, restart PC, and run loader as Admin.',
      '"This app can\'t run on your PC": Delete all cheat files, empty Recycle Bin, restart PC, redownload into 1 isolated folder, connect a VPN (ProtonVPN/Windscribe), and run the new loader as Admin.',
    ],
  },
  {
    id: 'pb-product-crimson',
    category: 'Per-Software Guides',
    product: 'Crimson',
    game: 'Steam Only',
    title: 'CRIMSON — Menu Not Showing Fix & Steam-Only Rule (BJX)',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    summary:
      'Crimson supports Steam ONLY (never Microsoft Store / Xbox Game Pass). Missing menus are fixed by installing the Microsoft runtime package.',
    steps: [
      'Confirm the customer owns the Steam version (Microsoft Store / Xbox Game Pass is unsupported).',
      'If the menu is not showing, send the Microsoft runtime installer: https://go.microsoft.com/fwlink/?linkid=2335869',
      'Instruct the customer to keep the matching install path, click Next -> Next -> Next -> Accept, let it finish, then continue the setup guide.',
    ],
  },
  {
    id: 'pb-product-serenity',
    category: 'Per-Software Guides',
    product: 'Serenity',
    game: 'Rust / Apex / Delta / Arc / BF6',
    title: 'Serenity — "Required resource not found", No Menu, PIN & Hyper-V Fixes',
    source: 'Support Panel Quick Replies (/api/tickets/canned) + 295-Ticket Corpus',
    summary:
      'Consolidates all verified Serenity team fixes for launch order, Medal overlay no-menu reset, "Hyper-V is not running", and Safe Mode PIN/hvix64 removal.',
    warning:
      'Developer loader bans on Serenity are permanent and cannot be lifted. Before deleting hvix64.exe / hvax64.exe, always warn the user to create a backup or System Restore Point.',
    steps: [
      '"Required resource not found" (Rust Serenity): Strict 3-step order -> 1) Log in to the loader first, 2) Run spoofer, 3) Press Load on the loader.',
      'No Menu (Rust / Apex / Delta / Arc Serenity): Install Medal.tv & enable Medal overlay, disable all Startup apps + NVIDIA/SteelSeries overlays, set UAC slider to level 2 from top, set Windows & game to 1920x1080 (100% scale, Borderless/Windowed), unplug 2nd monitor, restart PC, run Medal as Admin -> run cheat -> press Insert on main menu and wait 2 minutes.',
      '"Hyper-V is not running": Elevated CMD -> bcdedit /set {current} hypervisorlaunchtype auto, bcdedit /set {default} hypervisorlaunchtype auto, sfc /scannow -> reboot. If persistent, run DISM CheckHealth/ScanHealth/RestoreHealth and toggle BIOS virtualization OFF -> save -> ON.',
      'PIN / Hyper-V Error (when Hyper-V must be OFF): Remove Windows PIN -> run DISM Disable-Feature + bcdedit /set hypervisorlaunchtype off + DeviceGuard registry keys, or in Safe Mode run takeown/icacls/del (or Rename-Item) on hvix64.exe & hvax64.exe.',
      'Loader refuses to open: Place freshly downloaded loader ALONE in an empty folder on Desktop or C:\\ and run as Admin.',
    ],
    commands: [
      'bcdedit /set {current} hypervisorlaunchtype auto',
      'bcdedit /set {default} hypervisorlaunchtype auto',
    ],
  },
  {
    id: 'pb-product-next-valorant',
    category: 'Per-Software Guides',
    product: 'Next Cheat Pro / Valorant Invictus',
    game: 'DayZ / Valorant',
    title: 'Next Cheat Pro (DayZ), Valorant Invictus Password & Val HVCI Flag Rule',
    source: 'Support Panel Quick Replies (/api/tickets/canned) + 295-Ticket Corpus',
    summary:
      'DayZ launch order, Invictus guide password, and Valorant post-HWID-ban HVCI conflict policy.',
    warning:
      'ALWAYS restart the PC before switching between two different cheats (e.g., Matrix -> Lucent) so the prior driver is unloaded cleanly.',
    steps: [
      'Next Cheat Pro (DayZ): Close DayZ completely -> run loader as Admin -> click Load in Injection tab -> wait for countdown to finish -> ONLY THEN launch DayZ. Requires dControl RED, Secure Boot OFF, VBS OFF, Virtualization ON.',
      'Valorant Invictus External: Protected guide page password is "cv-inticivus" (note exact spelling: inticivus).',
      'Valorant HVCI Conflict: After a first HWID ban on Valorant, Vanguard flags the PC so Valorant ONLY launches with HVCI enabled. Because our current Val product requires HVCI disabled, explain honestly that nothing can bypass the flag except a cheat supporting HVCI ON.',
      'Virtual USB (OsMount): If a customer lacks a physical USB flash drive for a USB-required cheat, share the OsMount virtual USB guide: https://mega.nz/file/7MdGABbb#eC8cnaymaltqhM6Hwbg7GkmVNBW51XRmqh9wjxQHdcI',
      'Game Recommendations: Rust popular picks = Disconnect & Motion (Externals = safer for detection, Internals = easier to run). R6 Siege aimbot options = Aventus, Shark.',
    ],
  },
  {
    id: 'pb-vtx-vbs-conflict',
    category: 'VBS & Hyper-V',
    product: 'Arkancore / Matrix / Atlas',
    game: 'Hyper-V OFF Products',
    title: 'Intel VT-x / AMD SVM "Unavailable" & Persistent "Disable VBS Running" Fix',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Hypervisor-based cheats (Arkancore, Matrix, Atlas) need raw VT-x/SVM access. If BIOS already has virtualization ON or VBS registry edits already ran, Windows Hypervisor/Hyper-V is still claiming it.',
    steps: [
      'First verify msinfo32: check "Virtualization-based security" (must be Not enabled), "BIOS Mode" (must be UEFI for F3 boot prompt; Legacy BIOS requires MBR-to-GPT conversion via mbr2gpt before switching to UEFI), and "Secure Boot State" (Off; on ASUS BIOS set OS Type to Other OS / Personalized).',
      'Remove Windows Hello PIN BEFORE running the VBS disable tool. If the Remove button is greyed out, go to Settings > Accounts > Sign-in options > Additional settings and toggle OFF "For improved security, only allow Windows Hello sign-in for Microsoft accounts on this device", close and reopen Settings, then remove the PIN.',
      'Run the VBS disable tool (https://guide.cheatvault.net/common-problems/disable-vbs -> disable-vbs.zip): extract, run as Administrator, press Y, reboot, and press F3 on the blue confirmation prompt. Even when VBS shows Off, re-running disable-vbs.zip also resolves stubborn Matrix injection/ESP issues.',
      'If the client still says "disable VBS running", disable the Windows hypervisor itself: Win+R -> optionalfeatures (uncheck Hyper-V, Virtual Machine Platform, Windows Hypervisor Platform, and Windows Sandbox), run bcdedit /set hypervisorlaunchtype off in elevated CMD, and reboot (keep Intel VT-x / AMD SVM ON in BIOS).',
    ],
    commands: ['bcdedit /set hypervisorlaunchtype off', 'optionalfeatures'],
  },
  {
    id: 'pb-hyperv-required-code57',
    category: 'VBS & Hyper-V',
    product: 'Aventus / Lucent / Rob Run Private',
    game: 'Hyper-V ON Products',
    title: 'Products That REQUIRE Hyper-V ON (Aventus Code 57 & Lucent)',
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
    category: 'Spoofers & HWID',
    product: 'Sky Temp / TitanX / Reported / Redengine',
    game: 'Spoofer Compatibility',
    title: 'Spoofer Launch Order, Veteran Servers & Compatibility Matrix',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Running an external spoofer before a cheat without a built-in spoofer causes HWID mismatches and repeated bans. Always clarify Veteran server TPM/Secure Boot limits honestly.',
    steps: [
      'CRITICAL LAUNCH ORDER: When pairing an external spoofer (Sky Temp, TitanX, Reported) with a cheat that has no built-in spoofer (Kenzo, Arkancore, Atlas, Matrix, Motion), ALWAYS inject/load the Cheat FIRST, then run the Spoofer SECOND.',
      'Normal PC Reboots NEVER Cause HWID Mismatch: Reassure customers that rebooting Windows does not change HWID or consume a reset. Repeated HWID mismatches almost always mean running a spoofer before the cheat or an auto seed changer (10 HWID resets max per order; loaders lock after 3 failed auth attempts/day).',
      'Rob Run Veteran Servers Nuance: If NOT HWID-banned, Arkancore Internal (no spoofer) and Disconnect External (TPM 2.0 & Secure Boot stay ON) can run on Veteran servers—though never guarantee zero ban risk. If HWID-banned, NO external spoofer (Sky Temp, Reported, TitanX) works on Veteran servers because spoofers disable/invalidate TPM.',
      'Arkancore vs Rob Run Private External: Arkancore Internal does NOT include a built-in spoofer; Rob Run Private External has built-in HWID/TPM/SB emulation (verify live status at cheatvault.net/status).',
      'Spoofer Rules: TitanX requires Windows 11 Pro + TPM/SB OFF and signs out Steam/Discord (for code #62, close CrystalDiskInfo/disk tools). Sky Temp does NOT sign out Discord, can shift ping via game region, and requires uninstalling Revo Uninstaller before running Sky. Reported leaves TPM/SB ON (UEFI + AES CPU only; requires fresh Windows install for Rob Run). Redengine is FiveM only (not Rust).',
    ],
  },
  {
    id: 'pb-hwid-verification-powershell',
    category: 'Spoofers & HWID',
    product: 'All Spoofers',
    game: 'HWID Verification',
    title: 'How to Verify HWID Spoofing Worked (Before & After PowerShell Check)',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'When customers ask how to prove a spoofer actually changed their hardware IDs, provide these exact read-only PowerShell/CMD commands to compare before and after spoofing.',
    steps: [
      'Before running the spoofer, open PowerShell as Administrator and run the commands below, saving a screenshot or output of the original values.',
      'Run the spoofer normally until every step reports Completed.',
      'Re-run the exact same commands and compare: Motherboard/BIOS serials, SMBIOS UUID, Disk serials/Volume ID, MAC address, and MachineGuid should show different values.',
      'Temporary spoofers (Sky Temp, Reported) revert to original IDs automatically after reboot—never spoof twice in the same boot without clicking Unspoof first.',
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
    category: 'Spoofers & HWID',
    product: 'Sky Temp Spoofer',
    game: 'Disk / RAID Errors',
    title: 'Sky Temp Disks Step 5/6 or 7/8 Failed (Intel RST / AMD RAID)',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Sky Temp only spoofs standard AHCI/NVMe drives, not vendor RAID controllers. Switching SATA mode to AHCI directly in BIOS on a RAID OS drive will break Windows boot.',
    warning:
      'NEVER tell a customer to blindly switch BIOS SATA from RAID to AHCI without warning it breaks boot unless Windows is reinstalled or safe-boot switched. NEVER uninstall Microsoft Storage Spaces, Standard NVM Express, Microsoft VHD Loopback, or Standard SATA AHCI drivers.',
    steps: [
      'Have the customer create a Windows System Restore Point first.',
      'Open Device Manager > Storage controllers and check for Intel RST / AMD RAID controller drivers.',
      'Safe first step: uninstall only the vendor RAID driver if Windows is not booting through a hardware RAID array, or advise that a clean Windows install in AHCI mode is required if the OS boots via RAID.',
      'Never touch Microsoft Storage Spaces Controller, Standard NVM Express Controller, Microsoft VHD Loopback Controller, or Standard SATA AHCI Controller.',
    ],
  },
  {
    id: 'pb-eac-ban-recovery',
    category: 'Spoofers & HWID',
    product: 'EAC Recovery',
    game: 'Rust / Rob Run / Fortnite',
    title: 'Post-Ban EAC Recovery & 24-Hour Cooldown Protocol',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Playing immediately after a recent EAC ban triggers automatic re-bans every ~15 minutes even with a spoofer. Old bans from months ago do not need a fresh 24-hour wait.',
    steps: [
      'Wait a full 24 hours after a recent EAC ban before playing again (Fortnite also requires a Windows reinstall; old bans from months ago do not require waiting 24h).',
      'Use Revo Uninstaller (Advanced scan, delete all registry and folder leftovers) to completely remove BOTH the game and Steam. If using Sky Temp Spoofer, uninstall Revo Uninstaller afterward before running Sky.',
      'Generate a BRAND NEW seed inside the spoofer — auto-login reuses the previously flagged/banned seed.',
      'Use a new IP (VPN — recommend ProtonVPN or Windscribe per Internal Guide p. 5, avoiding Cloudflare WARP) and a fresh Steam account registered with a real (non-temp) email.',
      'Restart PC, launch cheat first (if applicable), spoof with the new seed, then test.',
    ],
  },
  {
    id: 'pb-loader-errors-and-overlays',
    category: 'Error Codes & Overlays',
    product: 'All Loaders',
    game: 'Common Errors',
    title: 'High-Frequency Error Codes, Download Blocks, GPU BSODs & Missing Menus',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Verified fixes from real shift tickets for exact error codes, browser/ISP download blocks, GPU-driver BSODs, white screens, and no-menu-in-game symptoms.',
    steps: [
      'Error 0xC0000603 or init failed [0x02]: Windows Vulnerable Driver Blocklist is enabled. Run the registry command below in elevated CMD and restart PC.',
      '"Loader processor failure": Ask for exact screenshot (hex code + stage like Staging/Bypass/Injection), check winver + appwiz.cpl, install Visual C++ All-in-One (https://guide.cheatvault.net/common-problems/vcredist-setup -> extract & run install_all.bat) + DirectX End-User Runtime, reboot, then run Security Batch 1 + dControl ("sordum").',
      'Red Outline on "Enter License" / Site Blocked / Browser "Virus Detected": 1) Re-type license key manually (no extra space) on exact guide download URL. 2) If browser blocks download even with Defender OFF, open Downloads (Ctrl+J) -> Keep. 3) If ISP blocks site or loader closes with "No connection", connect to ProtonVPN or Windscribe (avoid Cloudflare WARP per Internal Guide p. 5).',
      'White Screen in Loader: Install or repair Microsoft Edge WebView2 Evergreen Standalone Installer (x64), then restart PC.',
      'Universal BSOD Across Multiple Cheats / Lucent 0x1A: Outdated GPU drivers (NVIDIA/AMD) caused BSODs across both Matrix & Lucent—check GPU driver updates alongside dControl ("sordum") + uninstalling 3rd-party AV + removing leftover Riot Vanguard. Collect C:\\Windows\\Minidump\\ for escalation.',
      'No Menu In-Game (Arkancore / Matrix / Cobra / Serenity): 1) Uninstall ReShade completely and delete leftover dxgi.dll and reshade-shaders from the game folder. 2) Wait 5–10 minutes on main menu (Matrix can take 8–10 minutes). 3) Match Windows & game resolution (1920x1080, 100% scale, Borderless, unplug 2nd monitor). 4) On 60%/75% keyboards without Insert/Home, use Windows On-Screen Keyboard.',
      'Overlay Setup Trick (loader READY/Injected but no menu): Run Discord or Medal as Admin with Hardware Acceleration ON (Legacy Overlay OFF for most products; Disconnect External uses Legacy Overlay). Universal fallback: install SteelSeries GG -> enable Sonar -> bind Master Volume Up to F7 -> disable Moments/Engine notifications -> press F7 once before launching loader & game.',
    ],
    commands: [
      'reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\CI\\Config /v VulnerableDriverBlocklistEnable /t REG_DWORD /d 0 /f',
    ],
  },
  {
    id: 'pb-nfa-billing-policies',
    category: 'Billing & NFA Policies',
    product: 'Orders / NFA / Crypto',
    game: 'Store Policy',
    title: 'Key Timers, NFA Accounts, ZentroPay Crypto, Bank Code 59 & Refund/Discount Rules',
    source: 'Shift Playbook (295-Ticket Corpus)',
    summary:
      'Consistent policy guidance from real billing, crypto, NFA account, and key-status tickets so agents give accurate answers and never promise unauthorized refunds, discounts, or pauses.',
    steps: [
      'Always check https://cheatvault.net/status FIRST before troubleshooting — game patches often put products into Updating or Testing status simultaneously ("Testing" means dev build is being checked, limited/buggy, wait for Undetected; stop tweaking BIOS/Windows).',
      'Key Activation Timing: Standard cheat/spoofer keys ONLY start their countdown timer when redeemed inside the loader (NOT at purchase). NFA temporary accounts activate immediately upon purchase and MUST be redeemed right away — even a 6–10 minute delay can leave an NFA account expired/invalid.',
      'No Refunds / No Key Swaps / No Custom Discounts: Delivered keys cannot be refunded or swapped even if unused or bought for the wrong game (https://cheatvault.net/terms-of-service & https://guide.cheatvault.net/general-information/game-bans-and-no-refund-policy). Agents cannot issue custom discount codes or add small balances—direct customers to Discord/website promos.',
      'No Manual License Pause/Freeze: Time pauses and compensates automatically ONLY while a product is in Updating or Testing status.',
      'NFA / Temporary Accounts Nuances: No Steam username/password — log in with the order key via NFA Loader (http://loader.monster/nfa/nfa-loader-latest.exe). PC reboots are fine, but manually logging out of Steam invalidates the account. "15 days inactive" means last game played. If signed out by another active user on a shared account, switch account. If "Account is valid" but won\'t log in, try VPN (rate limit) + clear Steam cache; if redirecting to Steam login or 2+ days old, account is invalid/expired.',
      'ZentroPay Crypto & Bank Code 59: Crypto invoices expire quickly — for "invalid address", generate a brand-new invoice and pay immediately. If paid after expiry, tell customer NOT to pay twice and escalate TXID to admin. For Bank Code 59 (card declined despite funds), bank blocked fraud; pending holds release in 7–14 business days—advise calling bank, another card, or crypto.',
      'Reseller Keys & Ticket Closure: Reseller keys must be handled via the reseller. Collect the 8-field Ban Report Form for ban reports. Always ask to close resolved tickets using a closure Quick Reply (and share https://www.trustpilot.com/review/cheatvault.net on smooth resolutions).',
    ],
  },
  {
    id: 'pb-hwid-mismatch-reset',
    category: 'Spoofers & HWID',
    product: 'All Cheats & Temp Spoofers (Sky Temp, Krush, etc.)',
    game: 'All Games',
    title: 'HWID Mismatch, HWID Reset & Missing Order Verification',
    source: 'Shift Playbook (HWID Reset & Spoofer Order)',
    summary:
      'Running a temporary spoofer before logging into the cheat changes the PC HWID and causes an HWID mismatch error. If a genuine HWID reset is needed or the cheat order is missing from the current account, verify the key and purchase email/invoice.',
    steps: [
      'Spoofer Launch Order Rule: Always run/log into the cheat FIRST (not the temp spoofer first) unless a specific product guide explicitly states otherwise. If the customer spoofed first and got "HWID mismatch", tell them to restart their PC to clear the temporary spoof, then open the cheat first.',
      'Genuine HWID Reset Request: If the customer changed PCs, reinstalled Windows, ran a perm spoofer, or still gets "HWID mismatch" after a reboot, ask for their license key plus their order/invoice ID (or purchase email) to verify ownership and process/escalate an HWID reset.',
      'Missing Order on Current Guest Account: If the customer claims they also bought a cheat here but the current account only shows a spoofer order (e.g., Sky Temp Spoofer), they likely checked out under a different email or guest session. Ask for the email address, invoice ID, or payment receipt/license key used for the cheat purchase so staff can look up the order and handle the HWID reset.',
      'Do NOT send the 10-screenshot intake list ("cheat no load") or generic update replies on a pure HWID mismatch / HWID reset / missing order ticket.',
    ],
  },
  {
    id: 'pb-cleaner-cln01-star-sky',
    category: 'Spoofers & HWID',
    product: 'Star Temp Spoofer / Sky Temp Spoofer / Rob Run',
    game: 'Rust / Rob Run',
    title: 'Cleaner CLN-01 Error, Stuck Cleaner, Built-In Spoofer Update & Serial Verification',
    source: 'Shift Playbook (1,818-Ticket Skynox & CheatVault Corpus)',
    summary:
      'High-frequency Skynox/CheatVault cleaner failures (Code CLN-01 / "clean system trace failed" / "The cleaner could not finish") happen when antivirus, active game/anti-cheat services, or locked files interrupt trace cleanup.',
    warning:
      'If a product status shows "DO NOT USE — built-in spoofer currently on update", instruct the customer to disable the built-in spoofer or wait for Undetected on cheatvault.net/status before playing.',
    steps: [
      'Code CLN-01 / Cleaner Stuck or Failed: First confirm Defender Control (dControl, password "sordum") is RED and ALL third-party antivirus software is completely uninstalled (not merely paused).',
      'Close EVERY game client, launcher, and anti-cheat process in Task Manager (Steam, Epic, Riot/Vanguard, FACEIT, EA, Battle.net, Discord, and uninstall Revo Uninstaller if using Sky Temp), then restart the PC cleanly.',
      'Immediately after reboot—BEFORE opening Steam or any game—right-click the Star Temp / Sky Temp cleaner/spoofer and select Run as Administrator.',
      'If CLN-01 still fails after rebooting with AV off (especially immediately after a fresh EAC ban), collect winver + a screenshot of the exact CLN-01 error and escalate to dev/admin; stubborn post-ban trace locks sometimes require a clean Windows reinstall.',
      'NVMe / Disk Serials Not Changing: Have the customer verify serials before & after using PowerShell (Get-CimInstance Win32_DiskDrive). If drives stay unchanged, check Device Manager > Storage controllers for Intel RST / AMD RAID (Sky Temp only spoofs AHCI/NVMe drives).',
      'Sky Temp vs Reported Spoofer vs Star Temp: Reported leaves TPM & Secure Boot ON (UEFI + AES CPU required; needs fresh Windows for Rob Run). Sky Temp does not sign out Discord and requires Revo uninstalled. Always load cheats without a built-in spoofer (e.g., Krush Internal Cheat) FIRST, and run the external spoofer SECOND.',
    ],
    commands: ['Get-CimInstance Win32_DiskDrive | Select-Object Model, SerialNumber', 'winver'],
  },
  {
    id: 'pb-skynox-loader-error-codes',
    category: 'Error Codes & Overlays',
    product: 'Rob Run Private External / Krush / Serenity / Skynox Loaders',
    game: 'Rust / Rob Run / Multi-Game',
    title: 'Skynox & Rob Run Loader Errors (FACEIT AC, Bypass 0x0:0x9, 0xBE, map(0), 0x199/0x998, E8, E-0503)',
    source: 'Shift Playbook (1,818-Ticket Skynox & CheatVault Corpus)',
    summary:
      'Targeted fixes for recurring loader error codes reported across Skynox and CheatVault tickets—avoid generic intake lists when an exact error code is already shown.',
    steps: [
      '"FACEIT AC is running" (False Positive When User Thinks It Is Uninstalled): A leftover FACEIT kernel driver/service is still running. Open elevated CMD and run `sc stop faceit` and `sc delete faceit`, check appwiz.cpl to uninstall FACEIT Anti-Cheat if listed, remove leftover FACEIT folders, and restart the PC.',
      'Bypass Failure 0x0 : 0x9 / ATTEMPTED_WRITE_TO_READONLY_MEMORY (0xBE) BSOD / Error to map(0): Conflicting kernel drivers, overlays, or Windows security protections are blocking driver mapping. Confirm dControl RED, Core Isolation (Memory Integrity) OFF, Vulnerable Driver Blocklist OFF (reg command below), disable Task Manager Startup apps + non-Windows items in Sysinternals Autoruns, update GPU drivers, and reboot. Collect C:\\Windows\\Minidump\\ if 0xBE persists.',
      'Failed to create 0x199 file (local error 0x998) / "date folder not found" / "Invalid game path": Defender/AV or folder permissions are blocking extraction or the loader is inside a ZIP/OneDrive folder. Confirm dControl RED, extract cleanly into a short local path like C:\\Loader\\, run as Administrator, and verify the game install path in Steam.',
      'Connection Failed E8 / LoaderProccesorFailure / Error Code 1 / Exit Code 1 / E-0503: For E8 network failures, turn off all 3 Windows Firewall profiles and connect via ProtonVPN or Windscribe (never Cloudflare WARP). For LoaderProccesorFailure, exit code 1, or E-0503, install Visual C++ All-in-One (install_all.bat) + DirectX runtime, reboot, collect winver + appwiz.cpl + error screenshot, and escalate unresolved E-0503 to dev.',
      '"Unsupported firmware" (Serenity / UEFI Loaders): Check un-cropped msinfo32 to verify BIOS Mode is UEFI (not Legacy), Secure Boot state matches the product guide, and Windows build (winver) is supported.',
    ],
    commands: [
      'sc stop faceit',
      'sc delete faceit',
      'reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\CI\\Config /v VulnerableDriverBlocklistEnable /t REG_DWORD /d 0 /f',
    ],
  },
  {
    id: 'pb-nfa-troubleshooting-and-rules',
    category: 'Billing & NFA Policies',
    product: 'Rust / CS2 Prime / R6 Temporary Accounts (NFA)',
    game: 'Rust / CS2 / R6 Siege',
    title: 'NFA Temporary Accounts — LocalAppData os error 5 Fix, Taken-Back Accounts & Pre-Ban Checks',
    source: 'Shift Playbook (1,818-Ticket Skynox & CheatVault Corpus)',
    summary:
      'Fixes the top NFA Loader error ("Failed to remove LocalAppData Steam directory: Access is denied os error 5") and handles shared/taken-back/invalid NFA inquiries cleanly under NFA Policy.',
    steps: [
      '"Failed to remove LocalAppData Steam directory: Access is denied (os error 5)": Steam or a background Steam helper process is still locking %LocalAppData%\\Steam, or the NFA loader was not run as Administrator. Instruct the customer to open Task Manager -> Details/Processes, End Task on ALL Steam processes (steam.exe, steamwebhelper.exe, steamservice.exe), confirm dControl is RED, then right-click nfa-loader-latest.exe and Run as Administrator.',
      'NFA Loader Won\'t Open / White Screen / Rate Limit: Move nfa-loader-latest.exe into its own clean folder on C:\\, install Microsoft Edge WebView2 Evergreen Standalone (x64) if white screen occurs, and try ProtonVPN or Windscribe if Steam login is rate-limited.',
      'Someone Playing on NFA / Account Taken Back / Steam Guard / Expired: Explain politely that NFA accounts are temporary accounts covered by the NFA Policy (no replacements or refunds once delivered/used; must be activated immediately after purchase via NFA Loader; never manually log out of Steam).',
      'Immediate Pre-Banned / Invalid Token on Fresh Purchase: If the customer reports the account was already banned or invalid immediately upon delivery (within minutes of checkout), ask for their Order/Invoice ID and a screenshot of the error so staff/admin can review it.',
    ],
    commands: ['taskkill /F /IM steam.exe /IM steamwebhelper.exe'],
  },
  {
    id: 'pb-rewards-payments-and-defender',
    category: 'Billing & NFA Policies',
    product: 'Reviews / Balance / Payments / dControl',
    game: 'Store Operations',
    title: '$1 Review Rewards, $2 Balance Promos, Partial Crypto Payments & Re-Enabling Defender',
    source: 'Shift Playbook (1,818-Ticket Skynox & CheatVault Corpus)',
    summary:
      'Covers recurring non-technical tickets: Trustpilot/site $1 review rewards, Discord $2 giveaway claims, exact-balance checkout failures, partial crypto payments, and turning Windows Defender back on.',
    steps: [
      '$1 Trustpilot / Site Review Reward & $2 Discord Giveaway Balance: Ask the customer for their store account email/UID, their Trustpilot/site display name, and a screenshot of the published review (or Discord giveaway win proof) so staff/admin can verify and credit the balance.',
      'Exact Balance Won\'t Proceed on Payment / Partial Crypto Underpayment: If checkout fails with exact balance, explain that small gateway/rounding fees may require a slightly higher balance (agents cannot manually add free cents). If a customer underpaid a crypto invoice or sent funds after expiry, tell them NOT to send a second payment—collect their Invoice ID + TXID/hash and escalate to payment admin.',
      'PayPal / Cash App Requests: PayPal is not accepted—only supported cards and crypto are available at checkout.',
      'How to Re-Enable Windows Defender After Using dControl: Open dControl.exe (ZIP password "sordum") as Administrator, click "Enable Windows Defender" until the bar turns green, then restart the PC.',
    ],
  },
  {
    id: 'pb-win11-26h2-rollback',
    category: 'Diagnostics & Sordum',
    product: 'All Cheats & Spoofers (TitanX, Spectrum, Serenity, Motion, Cobra)',
    game: 'Windows 11 26H2 / Build 26300',
    title: 'Windows 11 26H2 (Build 26300) Incompatibility & Rollback to 25H2',
    source: 'Shift Playbook (435-Ticket Support Chat Corpus)',
    summary:
      'Windows 11 26H2 (OS build 26300.xxxx) is NOT supported by most cheats and spoofers (supported range is typically Windows 10–11 1909–25H2 / build 26200). Causes Spectrum F9 freezes, TitanX execution failures, Serenity 100% hangs, and map memory errors.',
    warning:
      'NEVER tell a customer "Windows 11 is not supported" — customers misunderstand this and wipe their PC to Windows 10. Explicitly say ONLY Windows 11 26H2 (build 26300) is unsupported and instruct them to roll back/uninstall the update to Windows 11 25H2 (build 26200).',
    steps: [
      'Always check winver early on Spectrum F9 crashes, TitanX execution failed errors, Serenity loader stuck at 100%, or map memory failures.',
      'If winver shows Windows 11 26H2 or OS build 26300.xxxx, explain that the product supports Windows 10–11 up to 25H2 (build 26200) and 26H2 is not yet supported.',
      'Guide the customer to roll back via Settings > System > Recovery > Go back, OR Settings > Windows Update > Update history > Uninstall updates to revert to 25H2 (build 26200).',
      'Also verify the customer extracted the loader out of the .rar/.zip archive to a local disk folder (running directly inside WinRAR/ZIP causes endless 100% update loops).',
    ],
    commands: ['winver'],
  },
  {
    id: 'pb-product-arkancore-routing',
    category: 'Per-Software Guides',
    product: 'Arkancore Internal / Arkancore Spoofer',
    game: 'Rob Run / Rust',
    title: 'Arkancore — Direct Discord Support Routing, Stage 1 Errors & Compiling Wait',
    source: 'Shift Playbook (435-Ticket Support Chat Corpus)',
    summary:
      'Dedicated technical support for Arkancore products is handled directly on the official Arkancore Discord server (https://discord.gg/arkancore) after basic BIOS virtualization / VBS / dControl checks.',
    steps: [
      'Quick Pre-Check: Confirm Virtualization (Intel VT-x / AMD SVM) is ON in BIOS, VBS & Hyper-V are OFF (optionalfeatures -> uncheck Hyper-V, Virtual Machine Platform, Windows Hypervisor Platform + run `bcdedit /set hypervisorlaunchtype off` as Admin + reboot), and Windows Defender is OFF via dControl ("sordum").',
      'Stage 1 Loader Errors (`[0xA2] st=0xC0000603`, `stage 1: init failed [0x02]`, `st=0xC0000034`, `load failed [0x12] / [0x21]`): Disable Vulnerable Driver Blocklist, Core Isolation, and Hyper-V (`bcdedit /set hypervisorlaunchtype off`), then restart PC.',
      '"Compiling 40%" / "Downloading fresh driver": Do NOT close the loader while compiling — wait until it finishes completely, then launch Rob Run / Rust and press Insert or Delete in-game.',
      'Direct Escalation to Arkancore Support: For persistent load failures, crashes in-game, aimbot/bone config bugs, or refund requests on Arkancore products, instruct the customer to open a ticket directly on the official Arkancore Discord: https://discord.gg/arkancore (note: unlike other vendor Discords, Arkancore Discord IS approved to share with customers).',
      'Note on Legit Configs: Staff do not ship pre-made Arkancore configs — advise small aimbot FOV, humanization enabled, and target filters in the menu.',
    ],
    commands: ['bcdedit /set hypervisorlaunchtype off', 'optionalfeatures'],
  },
  {
    id: 'pb-product-raven',
    category: 'Per-Software Guides',
    product: 'Raven External',
    game: 'Rob Run / Rust / Apex',
    title: 'Raven External — Training Mode Aimbot Rule, Overlay Launch Order & Missing DLLs',
    source: 'Shift Playbook (435-Ticket Support Chat Corpus)',
    summary:
      'Fixes the top Raven External tickets: aimbot not working in Training Mode, blank/black loader windows, overlay injection order, and missing system DLL errors.',
    steps: [
      'Aimbot Not Working in Training Mode: Raven aimbot does NOT trigger in Training / Practice mode — ask whether they are in training or a match and instruct them to test inside a live match.',
      'Exact Launch Order: 1) Confirm dControl ("sordum") is RED and antivirus is off (explain Trojan warning is a false positive on game cheat loaders). 2) Start Discord or Medal as Administrator FIRST. 3) Run the Raven loader as Admin and paste the key straight from Dashboard > Orders > View. 4) Wait until loaded, then launch the game.',
      'Blank / Black Loader Window or Key Not Showing: Disable Task Manager > Startup apps, delete all old loaders, empty Recycle Bin, restart PC, redownload into a clean folder on Local Disk C:\\, and try with ProtonVPN or Windscribe (avoid Cloudflare WARP per Internal Guide p. 5).',
      'Missing `.dll` File Errors: Have the customer run `dxdiag` to check 64-bit vs 32-bit OS, install Visual C++ All-in-One (`install_all.bat`), or download the exact matching architecture DLL from dll-files.com into `C:\\Windows\\System32` (and `SysWOW64` if required).',
      'Where to Download: Loader download lives under Required Files on the product guide page (https://guide.cheatvault.net/rob-run/raven-external or https://guide.cheatvault.net/rust/raven-external), while the key is under Dashboard > Orders > View.',
    ],
    commands: ['dxdiag'],
  },
  {
    id: 'pb-product-vendex',
    category: 'Per-Software Guides',
    product: 'Vendex Internal',
    game: 'Rob Run',
    title: 'Vendex Internal (Rob Run) — Loader Account, TLS Error 12175, TPM/SB & Privacy Rule',
    source: 'Shift Playbook (435-Ticket Support Chat Corpus)',
    summary:
      'Vendex requires creating a separate loader account, strict TPM/Secure Boot/Virtualization settings, and never sharing the vendor Discord.',
    warning:
      'NEVER share Vendex\'s vendor Discord server with customers — all Vendex support is handled strictly through CheatVault tickets. Do not support keys not purchased directly from CheatVault.',
    steps: [
      'Separate Loader Account: Website credentials do NOT work inside the Vendex launcher — customers must register a separate loader account and redeem their key from Dashboard > Orders > View. Loader link is under Required Files (#2) at https://guide.cheatvault.net/rob-run/vendex-internal.',
      'TLS Error 12175 (`Registration failed: Network request failed during send (Windows error 12175)`): Follow https://guide.cheatvault.net/common-problems/connection-fix (sync Windows clock, elevated CMD network reset/flush DNS), disable Defender with dControl ("sordum"), uninstall 3rd-party AV, and connect via ProtonVPN or Windscribe.',
      'BSOD / `SYSTEM_THREAD_EXCEPTION_NOT_HANDLED (0x7E)`: Request `msinfo32` screenshot — Secure Boot MUST be OFF and TPM MUST be disabled (https://guide.cheatvault.net/common-problems/disable-tpm), and verify Virtualization (Intel VT-x / AMD SVM) matches the Vendex guide.',
      'System Freeze / Crash While Loading Game: Check `msinfo32`, verify Windows version is 25H2 or below (not 26H2), try increasing Windows page file size, or cleanly reinstall Rob Run via Steam.',
    ],
    commands: ['msinfo32', 'winver'],
  },
  {
    id: 'pb-product-cod-deathwing-divine',
    category: 'Per-Software Guides',
    product: 'Deathwing Internal / Divine Internal',
    game: 'COD BO6 / BO7 / MW2 / MW3 / Warzone',
    title: 'COD (BO6/BO7/MW2/MW3) — Deathwing & Divine Loader Password ("dull"), Cache & Menu',
    source: 'Shift Playbook (435-Ticket Support Chat Corpus)',
    summary:
      'Verified setup and troubleshooting for Deathwing Internal and Divine Internal across Call of Duty titles (including Xbox PC App support and the alternate loader ZIP password).',
    steps: [
      'Download & Archive Password: Primary download is under Required Files on the guide page (https://guide.cheatvault.net/black-ops-7/deathwing-internal or https://guide.cheatvault.net/modern-warfare-2/deathwing-internal). If staff provide the alternate Google Drive loader archive (https://drive.google.com/file/d/1xRtaunZbh1BfbqQu02_Gph2Wm3vK85md/view?usp=sharing&authuser=1), extract it first using password `dull`.',
      '"Invalid data size" / "Failed to clean cache" / Instant Close After Activation: Delete all previously downloaded loaders, empty Recycle Bin, restart PC, redownload into a clean folder on `C:\\`, and run as Administrator.',
      'Conflicting Anti-Cheats (Even Set to Manual): Fully UNINSTALL third-party antivirus and conflicting anti-cheats (Riot Vanguard, FACEIT, ESEA) via Control Panel > Programs (`appwiz.cpl`) — leaving services set to Manual still blocks injection.',
      'Menu Key & Platform: Press `F2` on the game main menu in Borderless/Windowed mode. Supports MW3 through the Xbox App on PC. Always run cheat FIRST, spoofer SECOND.',
    ],
    commands: ['appwiz.cpl', 'msinfo32', 'winver'],
  },
  {
    id: 'pb-product-r6-shark-vega-aptitude',
    category: 'Per-Software Guides',
    product: 'Shark / Vega / Aptitude Script / Unlock All',
    game: 'Rainbow Six Siege',
    title: 'R6 Siege — Aptitude Login, Interception Driver Removal, Shark 0x124, Vega Hook & Soft Unlock',
    source: 'Shift Playbook (435-Ticket Support Chat Corpus)',
    summary:
      'Covers every recurring R6 Siege product fix from real tickets: ready-made Aptitude credentials, uninstalling the blocked Interception driver, Shark BSOD/driver blocks, Vega API hook errors, and Unlock All behavior.',
    steps: [
      'Aptitude Script Credentials: Aptitude delivers a pre-created `username:password` inside Dashboard > Orders > View (NOT a license key). Tell the customer NOT to register a new account on aptitude.pub (registering fails with "username taken") — simply log in with the provided credentials.',
      '"Driver not allowed: Interception" Error: Download the official Interception driver release (https://github.com/oblitum/Interception/releases), extract into an empty folder, open elevated CMD in the `command line installer` subfolder, run `install-interception.exe /uninstall`, and restart the PC.',
      'Shark "A driver cannot load on this device" / `WHEA_UNCORRECTABLE_ERROR (0x124)`: Turn OFF Memory Integrity (Core Isolation) in Windows Security > Device Security. For `0x124` BSOD on inject, disable Virtualization in BIOS (per Shark guide), clean-reinstall the loader in a folder on `C:\\`, and run R6 in Borderless/Windowed mode.',
      'Vega `Error at hooking API \'NtProtectVirtualMemory\'`: Antivirus/Defender or Windows security protection is blocking loader API hooks. Confirm dControl ("sordum") is RED, collect `msinfo32` & `winver`, and escalate to devs if it persists.',
      'R6 Unlock All (Non-Sapphire): Confirmed **soft unlock** — items reset when the game closes, so Unlock All must be re-run each session. Never promise compatibility when combining Shark + Unlock All simultaneously (always test standalone after a full PC restart).',
    ],
    commands: ['install-interception.exe /uninstall'],
  },
  {
    id: 'pb-cobra-spoofer-nvme-sata',
    category: 'Spoofers & HWID',
    product: 'Cobra Spoofer / Cobra Cheat',
    game: 'Fortnite / Rust / Rob Run / Multi-Game',
    title: 'Cobra Spoofer (NVMe Only / No SATA / No RAID), Built-In Spoofer BSOD & Temp vs Perm',
    source: 'Shift Playbook (435-Ticket Support Chat Corpus)',
    summary:
      'Cobra Spoofer ONLY spoofs NVMe SSDs (not SATA drives and not RAID arrays), and Cobra Cheat\'s built-in spoofer prompt should be declined to avoid BSODs.',
    warning:
      'Cobra Spoofer CANNOT spoof SATA disks or RAID arrays ("RAID disk is present. Please revert it back to normal state"). For Cobra Cheat, ALWAYS tell customers to decline the built-in spoofer prompt because it frequently causes BSODs.',
    steps: [
      'NVMe-Only Requirement: Cobra Spoofer only spoofs NVMe drives — it cannot spoof SATA SSDs/HDDs. If the customer\'s game/OS is on a SATA drive, explain this hardware limitation honestly (an NVMe SSD is required for disk spoofing).',
      'RAID Disk Error & BIOS Settings: Ensure storage controller is AHCI/NVMe (not RAID) and TPM is OFF in BIOS. Do NOT advise blind RAID-to-AHCI switching without warning it breaks Windows boot.',
      'Normal Cobra Spoofer Behavior: Signing out/restarting once or the CMD window closing after spoofing means spoof succeeded. If Epic/internet appears offline after spoofing, disable and re-enable the Windows network adapter.',
      'Cobra Cheat Built-In Spoofer & "No Available Servers": Decline Cobra Cheat\'s built-in spoofer prompt (BSOD risk) and load a separate temp spoofer AFTER the cheat. For "no available servers", follow https://guide.cheatvault.net/common-problems/connection-fix (4 elevated CMD commands) + ProtonVPN/Windscribe.',
      'Temp vs Perm Spoofer Guidance: Temp spoofers spoof per session and revert cleanly on PC restart (recommended). Perm spoofers persist until (and sometimes even after) a Windows factory reset. After a deep HWID ban (e.g., Rust + TitanX), advise a 24h wait / clean Windows reset -> spoof -> ProtonVPN -> launch game.',
    ],
  },
  {
    id: 'pb-product-nixware-bytex-motion',
    category: 'Per-Software Guides',
    product: 'Nixware (CS2) / Bytex (Unturned) / Motion (Rust)',
    game: 'CS2 / Unturned / Rust',
    title: 'CS2 Nixware Redemption, Unturned Bytex (BattlEye / Hash Bypass) & Motion 2-Minute Unload',
    source: 'Shift Playbook (435-Ticket Support Chat Corpus)',
    summary:
      'Product-specific operational rules verified directly by human staff and devs across CS2 Nixware, Unturned Bytex, and Rust Motion External.',
    steps: [
      'Nixware Internal (CS2): There is no download button on the CheatVault store. Customer grabs the key from Dashboard > Orders > View, registers & verifies an account on nixware.cc, clicks Redeem Code, and downloads the loader from their Nixware account dashboard (https://guide.cheatvault.net/Counter-Strike-2/nixware-internal). If nixware.cc fails SSL/connection, connect a VPN (ProtonVPN/Windscribe).',
      'Bytex (Unturned): Requires BattlEye uninstalled to inject — if the customer cannot join BattlEye servers, instruct them to enable **Workshop Hash Bypass** inside the Bytex cheat menu. If the loader stays stuck as a background process with no UI, end all loader processes in Task Manager, sync Windows time, and clean-reinstall the loader in a folder on `C:\\`.',
      'Motion External (Rust) 2-Minute Unload Rule: Confirmed directly by the Motion dev team — Motion **automatically unloads itself if Rust is not launched within 2 minutes** of running the cheat. Tell customers to open Rust promptly after injecting and use Borderless/Windowed mode (Fullscreen causes menu to show with non-working functions).',
      'BSOD Crash Dump Collection: For any recurring BSOD (e.g., `0x7E`, `0x124`, `PAGE_FAULT_IN_NONPAGED_AREA`), collect `C:\\Windows\\Minidump\\` or `C:\\Windows\\MEMORY.DMP` uploaded to https://gofile.io/ or https://mega.io/ plus a phone recording on Streamable for dev review.',
    ],
    commands: ['C:\\Windows\\Minidump\\', 'C:\\Windows\\MEMORY.DMP'],
  },
  {
    id: 'pb-discord-hourly-hipay-policies',
    category: 'Billing & NFA Policies',
    product: 'Discord / Hourly Balance / HiPay / Accounts',
    game: 'Website & Community Policy',
    title: 'Discord Join ($5 Top-Up), Free Hourly Balance (Public + 40 Servers), HiPay/USD & Account Rules',
    source: 'Shift Playbook (435-Ticket Support Chat Corpus)',
    summary:
      'Admin-verified rules for joining the official Discord server, earning free hourly balance, HiPay/ZentroPay USD payments, media blacklists, and website-only support scope.',
    steps: [
      'Discord Server Join Error ("Try again later / Couldn\'t add you"): Joining the official CheatVault Discord requires at least a **$5 balance top-up** (depositing balance — NOT a direct product purchase) or 2+ purchases. After topping up, log out and back in, then retry the invite on cheatvault.net.',
      'Free Hourly Balance Requirements (Admin-Verified): All 4 conditions must be met: (1) **Public Discord profile** (Discord frequently auto-switches profiles to Private — ask for a screenshot and tell them to set it Public), (2) Discord status set to **Online or Idle** (Do Not Disturb / Invisible does NOT earn balance), (3) Member of **40+ Discord servers**, and (4) Advertise CheatVault in status + meet top-up requirements (balance top-ups, not direct product purchases).',
      'Payments (HiPay Card & ZentroPay Crypto — USD Only): All store balances and payments are in **USD** ($5 minimum card top-up via HiPay; $1 minimum crypto via ZentroPay). PayPal and Google Pay are NOT accepted. Staff cannot take manual payments, cannot recommend specific crypto exchanges/wallets, and there is no public list of verified resellers (direct reseller/rebranding inquiries to `cheatvault_net` on Discord).',
      'Media Blacklist / Scamming: Triggered permanently in the loader when a free media/creator key is shared, resold, or misused; verify the customer bought directly from CheatVault and confirm their exact order key.',
      'Account Deletion, Support Channels & NFA Cleanup: CheatVault accounts **cannot be deleted**. Support is strictly website-ticket only (never personal Discord DMs, except official Arkancore tickets on discord.gg/arkancore) and only for orders bought directly from CheatVault. NFA loaders signing out local Steam accounts is normal — delete the NFA loader and reinstall Steam to return to normal accounts. For pre-banned Wardogs/game NFAs (e.g., error `1147405307`), collect Order ID, NFA key, and ban notification screenshot for admin review.',
    ],
  },
  {
    id: 'pb-robrun-hwid-spoofer-matrix',
    category: 'Spoofers & HWID',
    product: 'Rob Run Spoofers (Serenity / Sky Temp / Reported / TitanX)',
    game: 'Rob Run',
    title: 'Rob Run HWID Bans — Built-In Spoofer Truth Table & Standalone Spoofer Status',
    source: 'Shift Playbook (236-Ticket Support Chat Corpus)',
    summary:
      'Human-staff verified truth table after Rob Run rolled out HWID bans: which cheats truly include a built-in spoofer vs. trace cleaner only, and which standalone spoofers work.',
    warning:
      'Rob Run enforces HWID bans. Spoofers NEVER unban an already-banned game account (they only spoof PC hardware IDs for a new account). Do NOT recommend TitanX or Cobra Spoofer for Rob Run.',
    steps: [
      'Built-In Spoofer vs. Trace Cleaner Truth Table: **Rob Run Serenity** DOES have a built-in spoofer (TPM & Secure Boot OFF; if Ethernet drops with "Unidentified Network – No Internet" / `E-0408` after spoofing, disable and re-enable ALL network adapters). **Rob Run Raven** also includes a built-in spoofer (TPM & SB OFF; note ONLY the Rob Run version of Raven has a built-in spoofer—Overwatch/Rust/Apex/EFT Raven do NOT, and Raven\'s spoofer may briefly enter Updating after patches). **Rob Run Arkancore** loader now prompts `"Do you want to use the spoofer? (Y/N)"` (even though Rust Arkancore/store listing says No). **Disconnect External** does **NOT** include a built-in spoofer (trace cleaner only).',
      'Standalone Spoofers on Rob Run & Apex: Both **TitanX AND Cobra Spoofer** do **NOT** work on Rob Run. **Reported** has inconsistent/experimental results on Rob Run (not guaranteed; DOES support Apex Legends including its new anti-cheat, and does NOT support Rust/Fortnite). **Sky Temp Spoofer** works for Rob Run on free servers (not Veteran).',
      'Clean Re-Entry, Seed Regeneration & IP Bans: Always uninstall Rob Run cleanly with **Revo Uninstaller** (Advanced scan) before spoofing and testing on a **new account** (spoofers never unban banned accounts). Customers do NOT need to regenerate a new spoofer seed every session unless that seed got banned. If unable to restart router for an IP ban, use a VPN.',
    ],
  },
  {
    id: 'pb-robrun-product-fixes',
    category: 'Per-Software Guides',
    product: 'Arkancore / Raven / Matrix / Atlas / Crimson / Lite',
    game: 'Rob Run',
    title: 'Rob Run Per-Cheat Fixes — ReShade, ESP Scaling, Silent Aim, Matrix Rebuild & Raven Paste',
    source: 'Shift Playbook (236-Ticket Support Chat Corpus)',
    summary:
      'Human-verified per-product troubleshooting and feature answers across Rob Run Arkancore, Raven, Matrix Internal, Atlas, Crimson, and menu-less Lite builds.',
    steps: [
      'Arkancore (ReShade, Underground ESP & Silent Aim): **ReShade** (even installed on another game like GTA) blocks the in-game menu—uninstall ReShade completely, delete leftover files in `steamapps\\common\\Rob Run`, and restart PC. If ESP draws players underground/offset, match Windows & game resolution (1920x1080) with **100% Windows scaling**. For silent aim hitmarkers dealing no damage, set `score distance = 0`, `score fov = 1.0`, and hold the aimkey while shooting (warn 100% silent aim has high ban risk). First compile can take up to 10 minutes and stays loaded until PC reboot.',
      'Raven External: Lowest ban reports on Rob Run & Rust. Requires **Secure Boot OFF**, **right-click to paste the license key** (Ctrl+V does not work), Discord overlay ON with **Legacy Overlay OFF**, and Borderless/Windowed mode (never Fullscreen). Run the loader ONCE per boot (running twice without reboot crashes); unplug extra monitors and test at 1920x1080 for shifting ESP.',
      'Matrix Internal: For `"Rebuild your loader again"` or `"Max auth attempts reached"`, check `cheatvault.net/status` first (Updating); otherwise delete the loader, empty Recycle Bin, restart PC, and generate a fresh custom build on the loader site. Hide the menu before shooting; noclip is patched in Rob Run.',
      'Atlas, Crimson & Lite Builds: Atlas includes auto-loot/auto-sell/auto-organize; for **Pirate Token**, stand behind a cannon and enable it in the menu. For Crimson `"CFG EXPLOIT PROTECTION ENABLED / Disabled"` infinite reboot loops, verify Exploit Protection settings and escalate key + game to Crimson devs (and hide menu with `Insert`/`Home`/`Delete` for aimbot to work). Menu-less **Lite** builds auto-inject ESP directly in-game without an overlay menu.',
    ],
  },
  {
    id: 'pb-disconnect-mefojk-kenzo-utc',
    category: 'Per-Software Guides',
    product: 'Disconnect External / Kenzo Internal',
    game: 'Rob Run / Rust / Fortnite',
    title: 'Disconnect (mefojk.com Migration & 0x1:0x4) & Kenzo (UTC+1 Rome Timezone Fix)',
    source: 'Shift Playbook (236-Ticket Support Chat Corpus)',
    summary:
      'Disconnect migrated its loader domain away from cheezit.life to mefojk.com, and Kenzo devs confirmed a UTC+1 Rome timezone sync fix for certpin/dependency hangs.',
    steps: [
      'Disconnect Loader Domain Migration: Loader moved from `cheezit.life` to `https://mefojk.com/` (log collection guide: `https://mefojk.com/help.html#ref-collecting-logs`). For Fortnite Disconnect, turn regular Discord Overlay OFF and **Legacy Overlay ON**.',
      'Disconnect Error `0x1 : 0x4`: Critical bypass failure caused by active/leftover antivirus (Kaspersky, Norton, Defender). Confirm dControl ("sordum") is RED, completely uninstall third-party AV, restart PC, and collect `C:\\Users\\Public\\Loader.log` for dev escalation if it persists.',
      'Kenzo Stuck on Dependencies / Certpin (`D-2`): Confirmed directly by Kenzo devs—set Windows timezone to **UTC+1 Rome**, click **Sync now**, disable Windows Firewall, and connect **Windscribe VPN** before injecting.',
      'Kenzo Loader Key Ban: Triggered directly by Kenzo devs (e.g., loader/key sharing or cracking tools) and applies an HWID ban across all Kenzo products; unrelated products (Matrix, Arkancore) remain unaffected.',
    ],
    commands: ['C:\\Users\\Public\\Loader.log'],
  },
  {
    id: 'pb-serenity-autoruns-radar-bo7',
    category: 'Per-Software Guides',
    product: 'Serenity External / Serenity Radar',
    game: 'Rob Run / Warzone / BO6 / Delta Force',
    title: 'Serenity — Autoruns Map Memory (0), EntryPoint(1), BO7 Loader Fallback & Web Radar',
    source: 'Shift Playbook (236-Ticket Support Chat Corpus)',
    summary:
      'Verified Serenity team fixes for map memory (0), EntryPoint launch failures, missing Warzone/BO6 download buttons, and browser-based Delta Force Radar.',
    steps: [
      '`Failed to map memory (0)`: First move the loader alone into an empty folder on Desktop and run as Admin. If it still fails, run **Sysinternals Autoruns** -> Everything tab -> **untick (do NOT delete)** all non-Microsoft/Windows system startup items -> restart PC.',
      '`Failed to call EntryPoint` / `Failed to launch the cheat(1)`: Extract out of the ZIP into a clean folder on `C:\\` (avoid OneDrive-synced Desktop), install VC++ x64/x86 & DirectX, and confirm BIOS settings (AES, SVM/VT-x ON, Secure Boot OFF, Hyper-V ON, UEFI + GPT).',
      'Missing Download Button on Warzone / BO6 Serenity: Direct the customer to use the **BO7 Serenity loader** at `https://guide.cheatvault.net/black-ops-7/serenity-external`.',
      'Serenity Radar (Delta Force) & ShareX Conflict: Serenity Radar runs in a **web browser** (it does NOT open an in-game overlay menu). If `ShareX - Hotkey registration failed` appears, uninstall ShareX.',
    ],
  },
  {
    id: 'pb-safe-raid-ahci-bitlocker',
    category: 'VBS & Hyper-V',
    product: 'Intel RST / VMD / BitLocker / VBS Tool',
    game: 'BIOS & Storage',
    title: 'Safe-Boot RAID/VMD to AHCI Switch, Multi-Drive BitLocker & PIN-Before-TPM Warning',
    source: 'Shift Playbook (236-Ticket Support Chat Corpus)',
    summary:
      'Safe 4-step Safe-Boot method to switch Intel RST/VMD/RAID to AHCI without breaking Windows boot, decrypting secondary BitLocker drives, and preventing PIN lockout.',
    warning:
      'ALWAYS remove Windows Hello PIN BEFORE disabling TPM or running disable-vbs.zip, or Windows can lock the customer out. NEVER flip BIOS RAID to AHCI without enabling Windows Safe Boot first.',
    steps: [
      'Safe 4-Step RAID / Intel RST / VMD to AHCI Switch: (1) Open Intel Rapid Storage Technology app in Windows and disable active Optane/RAID volumes if any. (2) Press `Win+R` -> `msconfig` -> Boot tab -> check **Safe boot (Minimal)** -> Apply -> Restart. (3) Enter BIOS -> switch SATA/Storage from Intel RST/RAID to **AHCI** or disable **Intel VMD Controller** (on laptops, press `Ctrl+S` in BIOS to reveal hidden VMD) -> Save & Exit. (4) Boot into Windows Safe Mode -> open `msconfig` -> uncheck **Safe boot** -> Restart normally.',
      'BitLocker Multi-Drive Lock (Vega / Aventus / Spoofers): BitLocker must be decrypted on **ALL drives** (including secondary drives like `E:`), not just `C:`. Run Admin PowerShell `Disable-BitLocker -MountPoint "C:"` (and `"E:"`), verify via Admin CMD `manage-bde -status`, or unplug secondary encrypted drives.',
      'Quick VBS Disable Tool (PIN-First): Remove Windows PIN first -> download `https://loader.monster/disable-vbs.zip` -> extract -> run `.cmd` as Administrator -> reboot and press `F3` on the confirmation screen. Note: `wmic` commands fail on Windows 11 26H2 because Microsoft removed `wmic`.',
    ],
    commands: ['msconfig', 'Disable-BitLocker -MountPoint "C:"', 'manage-bde -status'],
  },
  {
    id: 'pb-clean-uninstall-perm-spoofer-eac',
    category: 'Spoofers & HWID',
    product: 'Clean Uninstall / Perm Spoofer / Minidump / 60% Keyboards',
    game: 'PC Restore & Post-Ban Recovery',
    title: 'Clean Uninstall & Restore PC Security, Perm-Spoofer SysUUID Conflict & Enable Minidump',
    source: 'Shift Playbook (236-Ticket Support Chat Corpus)',
    summary:
      'How to cleanly restore a PC back to normal security settings after cheating, resolve permanent-spoofer SMBIOS conflicts, enable empty Minidump folders, and handle 60% keyboards.',
    steps: [
      'Clean Uninstall & Restore PC Security: Delete all downloaded loaders, verify `hvax64.exe`/`hvix64.exe` in `C:\\Windows\\System32` if previously altered, run dControl ("sordum") -> Enable Windows Defender (green), re-enable Secure Boot, SmartScreen, Firewall, Memory Integrity, Windows PIN, and `optionalfeatures`, and reset PowerShell mitigations with `Set-ProcessMitigation -System -Reset` (or restore `C:\\security_backup.xml`).',
      'Permanent Spoofer Conflict (`[SMBIOS] SysUUID` Fail): Prior permanent spoofers break temporary spoofers and often destabilize Windows (staff advise against perm spoofers). Customer must unspoof/unload the perm spoofer driver first, then request an HWID reset.',
      'EAC 24–36h Cooldown & NFA Delayed Bans: Wait **24 hours (36h safest)** after an EAC ban (Rust/Fortnite) before spoofing/playing; after a Windows reinstall, play 24h legit without cheats first. NFA accounts frequently carry delayed bans.',
      'Missing Minidump (`C:\\Windows\\Minidump` Empty) & No `Insert` Key: To enable crash dumps, run `Win+R` -> `sysdm.cpl` -> Advanced -> Startup and Recovery Settings -> select `Small memory dump (256KB)` (`%SystemRoot%\\Minidump`) -> OK -> Restart -> reproduce BSOD -> upload to `gofile.io`/`mega.io`. For compact/60% keyboards missing `Insert`, use Windows On-Screen Keyboard (`osk`).',
    ],
    commands: ['Set-ProcessMitigation -System -Reset', 'sysdm.cpl', 'osk'],
  },
  {
    id: 'pb-aventus-val-memesense-wave-hipay-tos',
    category: 'Billing & NFA Policies',
    product: 'Aventus / Invictus / Memesense / Wave / HiPay / Bridgemont / ToS',
    game: 'Multi-Game Fixes & Checkout/Refund Policy',
    title: 'Aventus Error 52, VAN 216, Invictus/Memesense/Wave, HiPay/Bridgemont & AV "Trojan" Refund Policy',
    source: 'Shift Playbook (236-Ticket Support Chat Corpus)',
    summary:
      'Verified fixes for Aventus Error 52 & Malwarebytes crashes, Valorant VAN 216 & Invictus password, Memesense/Wave, HiPay outages/Bridgemont checkout, and ToS S10/S12 AV refund threats.',
    steps: [
      'R6 / Apex Aventus Fixes: For `Error 52`, open `msconfig` -> Boot tab; if the OS boot entry is missing/corrupted, run Admin CMD `DISM.exe /Online /Cleanup-image /Restorehealth` + `sfc /scannow` + restart (reinstall Windows if still corrupt). R6 Aventus crashing ~2 rounds in -> completely uninstall Malwarebytes + disable Core Isolation. Apex Aventus 60Hz reset happens once on first load (set Hz back); for movement/autostrafe/scrollwheel, right-click the movement checkbox in menu to unbind, leave always on, and hold Space.',
      'Valorant `VAN 216`, Invictus, Memesense & Wave: `VAN 216` is a Riot launch cooldown from pressing Play too rapidly—wait 10–15 minutes. Invictus guide password is `cv-invictus` (also in Dashboard -> Orders -> View & FAQ). Memesense CS2 HWID resets are requested on Memesense\'s own website (if client won\'t open, set UAC to default one notch from top). Wave Executor has no CheatVault guide page—use the developer link in the listing\'s "How to Use" section (includes Save-Instance & Decompiler).',
      'HiPay Outage, Bridgemont & ZentroPay: Official payment methods are **HiPay (card)**, **Bridgemont (card)**, and **ZentroPay (crypto, $1 min)**—no PayPal, Venmo, Apple Pay, Google Pay, iDEAL, Klarna, or manual ticket payments. If HiPay sticks on `"Loading secure card form"` or throws a 502 error, no money was charged—click `"Choose another payment method"` and use Bridgemont or ZentroPay (failed bank holds return in 7–14 business days).',
      'AV "Trojan" Refund & Chargeback Policy (ToS S10 & S12): Unsigned low-level kernel loaders trigger AV false positives and setup guides are public before purchase. Delivered working digital keys are **non-refundable** per ToS Sections 17 & S10 (no swaps for wrong game, buyer\'s remorse, bans, or updating status). Refunds only qualify for (1) non-delivery, (2) store-side invalid key, or (3) confirmed unresolvable technical bug, and credit to **CheatVault store balance** (not bank/card). Fraudulent disputes fall under ToS Section S12 (order/delivery logs submitted to processor).',
      'NFA WebView2 / 0-Hour Sync, Order Proof & Business DMs: If NFA loader is cut off/missing Sign-In, install **Microsoft Edge WebView2 Evergreen Standalone (x64)**, maximize window, or run Compatibility Troubleshooter. Steam showing `0 hours` on a 1000+ hr NFA is a sync display glitch—fully restart Steam. Order/HWID help requires messaging from the purchasing account or sharing Order ID/history proof. Business/dev/tester/reseller inquiries -> DM `cheatvault_net` (or `Cheatvault_staff` for listing/NFA reselling) on Discord; no free trial/test keys.',
    ],
    commands: ['DISM.exe /Online /Cleanup-image /Restorehealth', 'sfc /scannow'],
  },
  {
    id: 'pb-titanx-espx1-win10pro-raid',
    category: 'Spoofers & HWID',
    product: 'TitanX Spoofer / Reported Spoofer',
    game: 'All Supported Games',
    title: 'TitanX Spoofer — E-SP-X-1 Security Script, Win 10/11 Pro, RAID Check & Black Screen Video',
    source: 'Shift Playbook (275-Ticket Support Chat Corpus)',
    summary:
      'Fixes TitanX "Failed to execute payload in memory (E-SP-X-1)", clarifies Windows 10 Pro & 11 Pro support, Device Manager AHCI/NVMe vs. RAID verification, and Reported VDBL errors.',
    steps: [
      'TitanX `Failed to execute payload in memory (E-SP-X-1)`: First check if TitanX is having a temporary server/dev outage. Otherwise run the full Admin CMD security-off block (disables VulnerableDriverBlocklist, HVCI, VBS, `hypervisorlaunchtype off`, `VerifiedAndReputablePolicyState = 0`, SmartScreen, Firewall, Defender preferences, and Fast Startup via `bcdedit /set hiberbootenabled 0` & `powercfg /h off`), confirm dControl RED, and reboot.',
      'TitanX OS Edition Requirement: TitanX supports **Windows 10 Pro AND Windows 11 Pro** (still strictly **Pro edition only** — Windows Home is unsupported; use Section 4.7 offline Pro upgrade if on Home).',
      'Black Screen & RAID Verification: Ask the customer to check **Device Manager > Storage controllers** (`Standard SATA AHCI` / `Standard NVM Express` = OK; `Intel RST VMD` / `AMD-RAID` = unsupported RAID). Unplug any 2nd monitor, and record black screens/BSODs with a **phone** (screen recorders cut off before black screen).',
      'Reported Spoofer VDBL & Account Rule: For `"Spoofer vulnerable driver failed to load. Disable VDBL and Security apps"`, disable Core Isolation + Vulnerable Driver Blocklist + confirm dControl RED + reboot. Remind customers spoofers NEVER unban an already-banned account—they only spoof PC HWID for a new account.',
    ],
    commands: [
      'bcdedit /set hypervisorlaunchtype off',
      'bcdedit /set hiberbootenabled 0',
      'powercfg /h off',
    ],
  },
  {
    id: 'pb-robrun-raven-atlas-kenzo-update',
    category: 'Per-Software Guides',
    product: 'Raven / Arkancore / Atlas / Kenzo',
    game: 'Rob Run / Wardogs / Arc Raiders',
    title: 'Rob Run Raven (16GB/Discord-Only/HV), Arkancore (16:9/Enterprise), Atlas (Roulette HUD) & Kenzo (D-12d / Game Capture)',
    source: 'Shift Playbook (275-Ticket Support Chat Corpus)',
    summary:
      'Human-staff verified nuances across Raven, Arkancore, Atlas, and Kenzo—including overlay rules, stretched resolution bugs, Roulette HUD reality, and streamproof capture limits.',
    steps: [
      'Raven (Rob Run): Requires **16GB+ RAM** and uses **Discord overlay ONLY** (NOT Medal—close Medal, RivaTuner, OBS, Razer, ROG, Wallpaper Engine, Steam, NVIDIA, AMD overlays; run Discord as Admin with **Legacy Overlay OFF**). Right-click paste is slightly laggy—right-click ONCE and wait (pasting twice duplicates the key). For `"Hv is not present"` (Hypervisor missing), also confirm **BitLocker is OFF**.',
      'Arkancore (Rob Run): Always enter the key on the **Arkancore website** to generate a custom build (never paste key into a downloaded generic loader). Custom stretched resolutions (e.g., `1080x1080`) cause half-screen bugs—use **1920x1080 (16:9)**. If menu stays open permanently, click the game first and press `Insert` (or `osk`). Windows 11 **Enterprise** is not officially confirmed—route to `https://discord.gg/arkancore`. Visible Check intentionally blocks shots behind partial cover; Backtrack visual shows old player position.',
      'Atlas (Rob Run): **Roulette HUD shows past roulette history ONLY**—it does NOT predict future numbers (no store cheat has roulette prediction or noclip). Menu key is `Delete` or `Insert`; close **Steam completely** before running the loader, and uninstall Ubisoft Anti-Cheat and McAfee WebAdvisor.',
      'Kenzo (Rob Run / Wardogs / Arc Raiders): Confirmed streamproof **ONLY with Game Capture** (capturing the game window), NOT Display/Full-Screen Capture. Skip the Medal.tv step on Rob Run Kenzo Internal. For Wardogs Kenzo `D-12d decryption failed` / `Failed to reach server`, disable all 3 Firewall profiles and connect **Windscribe VPN**. For **Arc Raiders**, neither Kenzo nor Kenzo Internal requires USB (regular = External ESP only; Internal = aimbot/chams/radar/exploits; **Steam ONLY**, no Xbox/Microsoft Store).',
    ],
  },
  {
    id: 'pb-disconnect-0x4-fortnite-rust-unity',
    category: 'Per-Software Guides',
    product: 'Disconnect External / Motion / Matrix',
    game: 'Rust / Rob Run / Fortnite',
    title: 'Disconnect 0x4 & Hidden Loader.log, Fortnite Standard Epic/F7, Rust Unity 6000/il2cpp & Motion Official-First',
    source: 'Shift Playbook (275-Ticket Support Chat Corpus)',
    summary:
      'Targeted fixes for Disconnect 0x4/0x0:0x4, hidden Loader.log, Fortnite Epic Launcher/Test release mistakes, Rust Unity 6000 crashes, and Motion ESP on modded servers.',
    steps: [
      'Disconnect `0x4` / `0x0 : 0x4` & Hidden `Loader.log`: Caused by Windows Defender, Smart App Control, Core Isolation, or Vanguard/FACEIT/3rd-party AV halting driver load. Confirm dControl RED, disable Smart App Control & Core Isolation, uninstall conflicting AV/AC, reboot, and redownload loader as Admin. If `C:\\Users\\Public\\Loader.log` is not visible, turn ON **Hidden items** in File Explorer (View > Show > Hidden items).',
      'Fortnite Disconnect Internal: Custom loader build page is `https://lewislitt.life/Store/install.html` (via guide page). If stuck on `"Please Open Epic Games Launcher"`, End Task on Epic in Task Manager and run Epic as Admin, AND verify the customer installed the **standard Fortnite release** (NOT the Test/Preview build). Menu key is `F7` with SteelSeries GG Sonar `F7` shortcut configured.',
      'Rust `Unity 6000` / `il2cpp` / `STATUS_ACCESS_VIOLATION` Crash (Disconnect / Matrix): Verify Rust files on Default branch, disable Smart App Control, open **NVIDIA App** and remove forced graphics/DLSS overrides for Rust, and check `sysdm.cpl` > Advanced > Performance Settings > Virtual Memory = **Automatically manage paging file**.',
      'Rust Motion ESP on Heavily Modded Servers: If ESP fails to show on modded community servers, join an **Official server first**, then switch to the community server. Also watch for mismatched `winver` vs `msinfo32` OS builds (e.g., `22631` vs `26300`).',
    ],
    commands: ['sysdm.cpl', 'C:\\Users\\Public\\Loader.log'],
  },
  {
    id: 'pb-r6-sapphire-shark-pubg-memesense-serenity26h2',
    category: 'Per-Software Guides',
    product: 'R6 Sapphire / R6 Shark / PUBG Spectrum / CS2 Memesense / Serenity / War Thunder Next Pro',
    game: 'R6 Siege / PUBG / CS2 / Rob Run / War Thunder',
    title: 'R6 Sapphire (user:pass) & Shark (VT-x OFF), PUBG Spectrum Clean False, CS2 Memesense & Serenity 26H2',
    source: 'Shift Playbook (275-Ticket Support Chat Corpus)',
    summary:
      'Verified product fixes from Batch 3 covering R6 Sapphire/Shark/Unlock All, PUBG Spectrum, CS2 Memesense Legitbot, Serenity 2-step loader & 26H2 support, and War Thunder Next Pro.',
    steps: [
      'R6 Sapphire, Shark & Unlock All: **Sapphire** delivers `username:password` (or `user:pass:key:duration`) under Dashboard > Orders > View—do NOT register a new account; log in directly with the part before `:` as username and after `:` as password (`"Installer not available"` = Updating). **R6 Shark Internal** crashing after `"Initializing"` on `Insert` -> disable BOTH **Secure Boot AND Virtualization (Intel VT-x / AMD SVM)** in BIOS + Borderless/Windowed mode. **R6 Unlock All** stuck on 4th loading dot = ISP block -> Connection Fix + ProtonVPN/Windscribe.',
      'PUBG Spectrum: For `"Status: Exception : Clean False"`, confirm dControl RED + disable **EVERYTHING** inside Core Isolation + reboot (`Insert` opens menu). If the Login button does nothing, rename the PC to simple lowercase alphanumeric (Settings > System > Rename PC on 26H2, or `wmic` on Win10/25H2).',
      'CS2 Memesense Legitbot Not Locking: Register & activate key on `memesense.gg` first. Tick Legitbot **Master switch**, bind an **Aim Key**, close the menu, disable Discord/NVIDIA/SteelSeries/Medal overlays (**keep Steam overlay ONLY**), enable **Draw FOV**, adjust radius, and hold aimkey while target is inside FOV.',
      'Serenity 2-Step Loader, 26H2 Support & Key Pitfalls: Human staff confirmed **Rob Run Serenity DOES support Windows 11 26H2**. The first Serenity `.exe` only downloads the actual loader—customers must run the **NEW `.exe`** that appears (fallback direct link: `https://loader.monster/loader_serenity.exe`). `"Incorrect key"` is usually pasting the **Order ID** instead of the key (`Dashboard -> Profile -> Orders -> View`) or a non-EN-US keyboard layout.',
      'War Thunder Next Pro Internal: Follow `https://guide.cheatvault.net/war-thunder/next-pro-internal` -> Download Loader -> register with key -> click Load in Injection tab -> launch game.',
    ],
  },
  {
    id: 'pb-bsod-bluescreenview-local-account-autoruns',
    category: 'Diagnostics & Sordum',
    product: 'All Loaders & OS Diagnostics',
    game: 'BSOD / Boot Loops / Autoruns / Network',
    title: 'BlueScreenView .dmp Workaround, Local Account (No PIN/Pass), Autoruns Run Key, Win11 Home VBS & USB Reinstall',
    source: 'Shift Playbook (275-Ticket Support Chat Corpus)',
    summary:
      'High-impact OS and crash triage fixes verified across real tickets: chat .dmp upload workarounds, exact Autoruns Run path, boot-loop Local Account switch, and clean USB Windows reinstall.',
    steps: [
      'Ticket Chat Cannot Upload `.dmp` Files: Chat only accepts images—instruct the customer to upload `C:\\Windows\\Minidump\\` to `https://gofile.io/` or `https://mega.nz/`, OR open **BlueScreenView** and paste a screenshot showing the crashing driver.',
      'Exact Autoruns Path for `Failed to map memory(0)`: Open **Sysinternals Autoruns** -> **Everything** tab -> scroll specifically to **`Microsoft\\Windows\\CurrentVersion\\Run`** and disable ALL apps under it + disable Task Manager > Startup apps -> restart PC and run the loader FIRST before opening anything else.',
      'Boot Loop / Windows Logo Freeze (Microsoft Account Lockout): Before running DGReadiness or spoofers, remove BOTH **Windows PIN AND Windows Password** and switch to a **Local Account** to prevent Microsoft PIN/Hyper-V boot loops.',
      'Win11 Home VBS, `PROCESS_HAS_LOCKED_PAGES`, `0x101`, GPU & BIOS Fixes: On **Windows 11 Home** lacking VBS UI, run `bcdedit /set hypervisorlaunchtype off` in Admin CMD + reboot + keep only ONE overlay active + close WhatsApp/Telegram notification popups. For `PROCESS_HAS_LOCKED_PAGES` BSODs across multiple cheats, unplug off-brand USB peripherals, run `DISM /Online /Cleanup-Image /RestoreHealth`, or do a **clean Windows reinstall via USB** (Windows "Reset this PC" leaves corrupted system state). For `CLOCK_WATCHDOG_TIMEOUT (0x101)` internet drop, disable/re-enable adapter in `ncpa.cpl`. Sudden Matrix/Arkancore BSODs after working for days -> **update GPU driver**. BIOS Secure Boot greyed out -> Restore Factory Keys to Default or update BIOS.',
      'Quick Tricks (`0904`, NFA Cut-Off, ISP Download Block): For in-game error `0904`, verify game files and disable **skin changer**. If NFA loader Sign-In button is cut off, simply press **Enter** after typing the key (or install WebView2 x64). For `"Downloading data"` / `"Download failed"` ISP blocks, connect **ProtonVPN** or **Windscribe** to download/load, then disconnect VPN before entering the game.',
    ],
    commands: [
      'bcdedit /set hypervisorlaunchtype off',
      'DISM /Online /Cleanup-Image /RestoreHealth',
      'ncpa.cpl',
    ],
  },
  {
    id: 'pb-loader-bans-hwid-2pc-wallet-policy',
    category: 'Billing & NFA Policies',
    product: 'Loader Bans / HWID / Store Wallet / Comp Timers / Media',
    game: 'Policy & Escalations',
    title: 'Developer Loader Bans (Debuggers/Chargebacks), 2-PC HWID Rule, Non-Withdrawable Wallet, Comp Timers & Media Program',
    source: 'Shift Playbook (275-Ticket Support Chat Corpus)',
    summary:
      'Admin- and staff-verified policy rulings on debugger/chargeback loader bans, 2-PC HWID resets, store wallet withdrawals, compensation timing, crypto 1-hour windows, and creator/reseller routing.',
    warning:
      'NEVER share vendor Discords for Raven, Vendex, Aventus, or Kenzo — ONLY official Arkancore Discord (https://discord.gg/arkancore) is approved to share.',
    steps: [
      'Developer Loader Bans (Debuggers & Chargebacks): Triggered by analysis/debugging tools (`x64dbg`, `OllyDbg`, `WinDbg`, `IDA Pro`, `Ghidra`, `Cheat Engine`, `Wireshark`, `Fiddler`) OR refunded keys/chargebacks. Bans are **shared across developers**, appealable at most once (user must explain what tool ran; repeat = permanent), non-refundable, and buying a new key for the same product will NOT bypass it (must choose a different product). Staff cannot export PDF chat transcripts.',
      '2-PC HWID Reset & Friend Account Verification: Devs are strict—HWID resets are **NOT allowed** just to alternate between two PCs (only allowed if permanently moving/selling the old PC or reinstalling Windows). For non-English buyers having a friend chat for them, ask the purchasing friend to open a quick ticket on their own account to verify purchase history first.',
      'Store Wallet, Failed Delivery & Username Policy: Store wallet balance is **spend-only** (never withdrawable to bank/card). When automatic delivery fails (`"We could not deliver this order"`), the store auto-refunds to CheatVault store balance (escalate to admin if repeated). Store usernames **cannot be changed**.',
      'Compensation Timers, Crypto 1-Hour Rule & Bank Code 51: Compensation/added hours start ticking **immediately** when applied by admins (cannot be scheduled around sleep/timezones); free compensation keys are non-refundable and non-swappable; expired keys cannot be extended retroactively if no ticket was opened while active. Crypto invoices must be paid for the **exact amount within 1 hour** (never pay an expired invoice—if already sent, collect TXID + Order/Invoice ID for admin). **Bank Code 51** = insufficient funds (no money deducted).',
      'Status Alerts, Media Program & Reseller/Dev Routing: For product status alerts, tell customers to enable notifications on `#product-updates` in Discord. Content Creator / Media Program (`https://guide.cheatvault.net/general-information/media-deal-content-creator-program`): Rust videos must NOT be PvP-only (include story/funny/snowball moments) on vanilla, 2x, or 3x servers. Resellers apply via Discord software-reselling channel (rejected site link -> DM `cheatvault_net`); developers pitching products -> DM `Cheatvault_staff` or `cheatvault_net`.',
    ],
  },
  {
    id: 'pb-robrun-private-external-flow',
    category: 'Per-Software Guides',
    product: 'Rob Run Private External',
    game: 'Rob Run',
    title: 'Rob Run Private External — Auto vs Manual Injection, Built-In Spoofer Prompt (N), Boot Loop & World Loot',
    source: 'Shift Playbook (288-Ticket Support Chat Corpus)',
    summary:
      'Complete verified setup and troubleshooting workflow for Rob Run Private External: registration, auto-restart behavior, built-in HWID emulator prompt, UEFI-only boot loop fixes, and World Loot menu toggle.',
    warning:
      'First injection ALWAYS auto-restarts the PC — do NOT manually reboot. Requires UEFI BIOS (Legacy BIOS is unsupported) and Hyper-V Hypervisor enabled.',
    steps: [
      'Registration & Hardware Requirements: Runs directly as software on the same PC (no DMA hardware or USB flash drive required). On first launch, press 2 in the console to register a new loader account and remember the username because the license key links to it.',
      'Exact Built-In Spoofer & Auto-Injection Prompt: When the loader asks "Are you already spoofed?" (spoofer), answer N so the loader enables its built-in HWID emulator (spoofer: N, auto injection: Y, hwid emulator: Y). If the built-in spoofer/emulator is temporarily in Testing/Updating while the cheat is Undetected, customers can disable the built-in spoofer and pair with Sky Temp Spoofer.',
      'Auto vs Manual Injection Reboot Rule: Let the loader auto-restart the PC on first injection (never force a manual reboot). If Auto Injection = Y, simply open the game directly after the auto-restart. If Manual (Auto Injection = N), run the loader again after the auto-restart before launching the game.',
      'Infinite Reboot Loop / "Failed to get boot directory" Fix: Verify BIOS Mode is UEFI (Legacy BIOS unsupported) and Hyper-V Hypervisor is enabled. Turn OFF Windows 11 Settings > System > Display > Graphics > Optimizations for windowed games. Completely uninstall Anti-Cheat Expert (ACE), Denuvo Anti-Cheat, Elytra Anti-Cheat, and Malwarebytes. Also test toggling between Auto and Manual injection.',
      'Hide Grey/Green Loot ESP & Missing Menu Checks: To hide cluttered grey/green loot ESP, open menu > Visuals > World Loot and disable it. If the menu still does not appear after "Injected successfully", unplug any second monitor cable, set display to 1920x1080 at 100% Windows scaling, and try Insert, Home, or Delete.',
    ],
  },
  {
    id: 'pb-sky-temp-perm-24h-eac-rules',
    category: 'Spoofers & HWID',
    product: 'Sky Temp / Sky Perm / Reported Spoofer',
    game: 'Rob Run / Rust / R6 / Fortnite (EAC & BattlEye)',
    title: 'Sky Temp & Sky Perm Spoofer — Universal 24h EAC Wait, Init Error, Unspoofing, USB 0x000005B4 & Dual-Boot',
    source: 'Shift Playbook (288-Ticket Support Chat Corpus)',
    summary:
      'Staff-verified 24-hour post-ban EAC cooldown across all spoofers (even after Sky Perm factory reset), Sky Temp initialization & timeout fixes, random filename behavior, and residential IP VPN escalation.',
    warning:
      'After the latest Rob Run & Rust EAC updates, ALL spoofers (Sky Temp, Sky Perm even after factory reset, and Reported) require waiting 24 hours after the last EAC ban or anti-cheat re-bans in 5–30 minutes.',
    steps: [
      'Universal 24-Hour EAC Cooldown & Exact Post-Ban Clean Sequence: Wait a full 24 hours after the last Rob Run/Rust EAC ban (customers CAN still play other EAC games during the 24h wait). Uninstall BOTH the game and Steam with Revo Uninstaller (Advanced scan > Select All > Delete; if missing from Revo, reinstall without logging in, then uninstall via Revo) -> create fresh email & Steam account -> redownload game -> restart PC -> run Cheat FIRST -> turn VPN ON BEFORE spoofing (not during restart) -> Spoof with TPM & Secure Boot OFF (click Clean in Sky to rotate seed) -> launch game.',
      'Sky Temp "Application failed to initialize. Please close any interfering software": Even on a fresh Windows install with Defender, Core Isolation, and VDBL off, customers MUST disable ALL Windows Firewall profiles AND ALL Exploit Protection settings, then run install_requirements.bat as Administrator. Collect data/logs/log.log if it persists.',
      'Sky Temp Random Rename, 60s Timeout, Unspoofing & Network Errors: The loader renames its .exe to a random filename after each run (it did NOT uninstall itself) and auto-closes after 60 seconds of inactivity. Simply restarting the PC unspoofs back to original HWIDs. For "Session ended" after factory reset, connect a VPN (or request HWID reset). For "http post failed, timeout reached", sync Windows date/time, switch VPN protocol to UDP (ProtonVPN or Windscribe), and check for NetLimiter.',
      'Sky Perm Spoofer & USB Error 0x000005B4: Sky Perm requires a Windows reinstall, and the loader automates USB creation & reinstall (plug in a USB flash drive; no need to manually flash an ISO). Extract ZIP -> run vc_redist.64 (skip if a newer version is installed) -> run Permanent as Admin (Cleanup optional). For 0x000005B4 ("Windows did not make the new USB volume available for formatting"), reconnect the USB drive or try another USB port/stick; escalate if persistent.',
      'Supported Games, HWID-Ban Test, Dual-Boot Safety & Residential IP Escalation: Sky Temp is confirmed working on EAC & BattlEye games including Rust, Rob Run (regular servers only, NOT Veteran), Fortnite, and Rainbow Six Siege. To test if a PC is HWID-banned, play 1.5–2 hours straight without cheats/spoofer on a clean alt Steam account. On dual-boot PCs, before switching back to main Windows to play legit during a 24h wait, Revo-uninstall game/Steam, delete cheat/spoofer, run sfc /scannow on both boots, and test on an alt for 2–3 hours first. If shared VPN IPs still get kicked in 2–3 minutes on clean hardware and router restart fails, escalate to a residential IP VPN (TorGuard, Mysterium, Smartproxy) or dedicated static IP (PIA dedicated IP) per guide.cheatvault.net/general-information/vpn-recommendation.',
    ],
    commands: ['sfc /scannow', 'install_requirements.bat'],
  },
  {
    id: 'pb-titanx-checker-code97-0xc00000ba',
    category: 'Spoofers & HWID',
    product: 'TitanX Spoofer',
    game: 'Multi-Game Spoofer Diagnostics',
    title: 'TitanX System Checker (VT-d / VMD), Error #97 (Local Account), 0xc00000ba (.NET 9.0) & Code #62',
    source: 'Shift Playbook (288-Ticket Support Chat Corpus)',
    summary:
      'Official TitanX pre-flight checker tool and newly verified fixes for Error #97, Invalid Memory Access, 0xc00000ba (spf.exe), Code #62 disk serial patch failures, and unsupported anti-cheats.',
    warning:
      'NEVER download a custom loader build on a staff PC for a customer — builds and keys lock to HWID. TitanX does NOT support Rob Run or ACE (Arena Breakout Infinite).',
    steps: [
      'Official TitanX System Checker: Have the customer run https://titanx.info/api/download/checker to verify every requirement at once — HVCI, VDBL, Smart App Control, Vanguard/FACEIT/EAC running, Secure Boot, Fast Startup, Intel VT-d / AMD-Vi (IOMMU — must be DISABLED in BIOS), and Intel VMD / AMD RAID (iaStorVD / StoreMI — must be disabled/AHCI via Safe-Boot method).',
      'TitanX Error #97 ("switch to a local windows account") & "invalid memory access": Switch Windows from a Microsoft account to a Local Windows Account (Settings > Accounts > Your info > Sign in with a local account instead), remove Windows PIN, install vc_redist.x64.exe, and disable Firewall + Exploit Protection.',
      'TitanX 0xc00000ba (spf.exe unable to start): Install DirectX Runtime, Visual C++ Redistributables (x64 & x86), and .NET 9.0 Runtime; confirm Windows 10 Pro or Windows 11 Pro (NOT Home or Education); and extract the loader cleanly into a normal local folder (missing or broken folder paths trigger 0xc00000ba).',
      'TitanX Code #62 (disk serial DKOM patch failed): Close all apps keeping open disk handles (CrystalDiskInfo, disk/SMART/RGB monitors), disable Task Manager > Startup apps, reboot, and retry spoofing.',
      'Unsupported Anti-Cheats & HWID Safety: TitanX does NOT support ACE (Arena Breakout Infinite) or Rob Run. Never download or run a customer loader on a staff machine because custom builds lock to HWID.',
    ],
  },
  {
    id: 'pb-disconnect-0x3-0x0-serenity-env6-cfg',
    category: 'Error Codes & Overlays',
    product: 'Disconnect & Serenity',
    game: 'Rust / Fortnite / Rob Run',
    title: 'Disconnect 0x3 / 0x0 / Internal.log & Serenity Environment Info(6), Spoofer(0x4) & CFG Per-Program Override',
    source: 'Shift Playbook (288-Ticket Support Chat Corpus)',
    summary:
      'Targeted fixes for Disconnect Initial Response 0x3 and 0x0, Rust Internal log capture, Fortnite NVIDIA vs AMD overlays, Serenity environment info(6), RAID spoofer(0x4), CFG overrides, and double Autoruns Run keys.',
    steps: [
      'Disconnect "Loader Processor Failure — Initial Response: 0x3 (3)": Missing Windows runtimes (very common right after formatting Windows) — install Visual C++ Redistributables (x64/x86) + DirectX Runtime, run Windows Update, restart PC, and retry.',
      'Disconnect "Loader Processor Failure — Initial Response: 0x0": ISP security filter, router block, or Firewall blocking loader traffic — disable all Windows Firewall profiles, turn off ISP router/app security protection, and connect ProtonVPN or Windscribe (try another region).',
      'Disconnect Overlay, Rust Internal Crash Logs & Fortnite GPU Choice: Disconnect External requires no hotkey (appears automatically via Discord overlay with Enable Overlay OFF, Enable Legacy Overlay ON, game enabled in Discord Game Overlay, Startup apps off, reboot, Discord run as Admin). For Rust Internal persistent crash/no-menu, do a full Steam Uninstall + Redownload (not just verify), tick ALL logging checkboxes in loader Settings BEFORE injecting, wait 30–60 seconds after a crash, and upload Loader.log + Internal.log / .logd from C:\\Users\\Public\\ via Google Drive or Gofile (ticket chat rejects .log). For Fortnite Disconnect, SteelSeries GG (F7) works on all GPUs (required on AMD), while NVIDIA users can alternatively use GeForce Experience in-game overlay in Windowed/Borderless (press F7 before inject).',
      'Serenity "Failed to obtain environment info(6)" & "fail to init spoofer(0x4)": Environment info(6) means the loader cannot read hardware serials (or a spoofer ran before the loader, or Malwarebytes is blocking) — test "wmic diskdrive get Caption, SerialNumber" and "wmic baseboard get SerialNumber" in Admin CMD, uninstall Malwarebytes, and always load the cheat FIRST. "Please disable Intel Rapid Storage Technology" / "fail to init spoofer(0x4)" means drives are in RAID/Intel RST — either disable Serenity built-in spoofer if not needed, or switch RAID to AHCI via the 4-step Safe-Boot method.',
      'Serenity CFG Still Active & Double Autoruns Run Key: If CFG stays active after "Set-ProcessMitigation -System -Disable CFG", open Windows Security > App & browser control > Exploit protection > Program settings > Add program to customize by name (loader_serenity.exe) > set all protections OFF > restart. In Sysinternals Autoruns (Everything tab), check BOTH Microsoft\\Windows\\CurrentVersion\\Run sections (there are two). Never run the cheat twice without rebooting.',
    ],
    commands: [
      'wmic diskdrive get Caption, SerialNumber',
      'wmic baseboard get SerialNumber',
    ],
  },
  {
    id: 'pb-pubg-lightning-spectrum0kb-r6-val-bytex',
    category: 'Per-Software Guides',
    product: 'PUBG Lightning / Spectrum / R6 Cobra & Shark / Aventus / Valorant / Bytex / Midnight / Howlux / Lucent',
    game: 'PUBG / R6 Siege / Valorant / Unturned / CS2 / COD / Rust / Arc Raiders',
    title: 'Multi-Game Product Fixes — PUBG Lightning & Spectrum 0KB, R6 Cobra/Shark/Aventus Home, Valorant, Bytex QT & More',
    source: 'Shift Playbook (288-Ticket Support Chat Corpus)',
    summary:
      'Verified staff fixes across PUBG, Rainbow Six Siege, Valorant, Unturned, CS2, COD, Rust, Crimson, Raven, and Arc Raiders distilled from 288 closed tickets.',
    steps: [
      'PUBG Lightning External & Spectrum 0KB / "Hijacked": For PUBG Lightning, run the PowerShell loader command from the guide -> Diagnostics first -> Activate key -> optionally toggle Spoofer (off by default) -> Launch -> press F2 in lobby to inject and Home/Insert for menu (no pre-made configs; tune Target prediction, Recoil/DMR compensation, Show FOV, Spot 1/Spot 2 bone switch, Panic key). For KERNEL_DATA_INPAGE_ERROR (0x7A) on F2: disable Startup apps, delete old loaders, empty Recycle Bin, restart, move fresh loader to C:\\ and run as Admin. For PUBG Spectrum "This app can\'t run on your PC", check file size — if 0KB, ISP blocked the server download: delete files, restart, connect VPN ONLY while running the first loader so the random-named loader downloads >0KB. For Spectrum "hijacked", close FiveM, Cheat Engine, Medal, WeMod, Badlion Client, and Bonjour, verify Windows build, and ensure Secure Boot is OFF.',
      'R6 Siege Cobra Lite, Shark Internal & Aventus Code 57 on Win11 Home: Cobra Lite is confirmed working on free R6 Siege and Windows 11 26H2; 90% of Cobra Lite issues are caused by Medal overlay — switch to an updated Discord overlay run as Admin. R6 Shark Internal can run with Secure Boot enabled — extract loader with password "123" into C:\\Shark and launch R6 in DirectX 11 mode. For Aventus Code 57 on Windows 11 Home, manual DISM Hyper-V scripts fail with Error: 50 because Hyper-V Hypervisor will not run natively on Home — upgrading to Windows 11 Pro immediately fixes Code 57 (also use optionalfeatures.exe rather than ms-settings:optionalfeatures to see real Hyper-V checkboxes).',
      'Valorant (Invictus, Satanova Pro & No Spoofer): CheatVault does NOT currently offer a working spoofer for Valorant. Invictus External works with Secure Boot ON or OFF and VBS ON or OFF — only requires Core Isolation ENABLED + Windows Security protections OFF (guide password: cv-invictus); Invictus Web Radar uses a custom dev-built loader (~24h delivery) and requires standard official Windows (not stripped/custom ISOs). Satanova Pro External requires Virtualization OFF (Hyper-V unchecked, hypervisorlaunchtype off, Intel VT-x/AMD SVM disabled in BIOS) + uninstall MSI Afterburner & FACEIT + Discord overlay with Legacy OFF.',
      'Unturned Bytex, CS2 Midnight, COD Howlux & Rust Lucent: If Unturned Bytex launches silently, close QT framework apps (specifically Everything search tool and x64dbg), sync Windows time, run as Admin, and wait 15s. For CS2 Midnight Internal, register & activate key on the vendor site linked in guide.cheatvault.net/Counter-Strike-2/midnight-internal, then download the loader from the vendor dashboard. For COD BO6/MW2/MW3 Howlux External, turn Secure Boot OFF; after the Russian boot logo restart, run Discord as Admin with Legacy Overlay OFF (German: "Alt" OFF), then launch the game. For Rust Lucent Internal (recommended rage internal), BIOS requires UEFI ON, Secure Boot OFF, TPM 2.0 OFF, Virtualization ON (escalate Code 39 to devs); note CheatVault has NO Rust cheat with a built-in spoofer (pair with Sky Temp).',
      'Crimson, Raven & Arc Raiders Notes: On Crimson, Silent Aim carries high ban risk / detection (advise ESP + normal aimbot); if the menu opens but features do nothing, stay in lobby, press F2 (listen for beep), and wait 10–20s until "Initialize Complete". On Raven, most Rob Run cheats work on 26H2 except Raven; Apex Legends Raven no longer lists a built-in spoofer; "Launch Discord" while Discord is open -> disable Startup apps, reboot, run Discord as Admin or reinstall Discord; "failed to read cursor state" = Testing status; black screen after disabling Secure Boot -> switch DisplayPort/HDMI ports + remove PIN & BitLocker; lobby internet drop -> disable/re-enable network adapter; KMODE_EXCEPTION_NOT_HANDLED at 100% -> devs advised Windows build 9911 or skipping built-in spoofer. Arc Raiders cheats do NOT support Epic Games (Steam only).',
    ],
    commands: ['optionalfeatures.exe'],
  },
  {
    id: 'pb-purchase-limit-reseller-compcap-policies',
    category: 'Billing & NFA Policies',
    product: 'Checkout / Reseller / Hourly Balance / Comp Cap / NFA / Media & Support Jobs',
    game: 'Store Policy & Intake',
    title: 'Daily Purchase Limit, Comp Duration Cap, Software Reseller ($300 / 50%), Hourly Balance Top-Ups & Store Policies',
    source: 'Shift Playbook (288-Ticket Support Chat Corpus)',
    summary:
      'Staff-verified store policies covering daily checkout limits, updating compensation caps, chargeback/non-cooperation rules, Software Reseller terms, updated Hourly Balance rules, crypto overpayments, and intake.',
    steps: [
      'Daily Purchase Limit ("Purchase limit reached"): Store checkout allows max 3–4 items per day, and payment processors also enforce daily deposit caps or temporary blocks after pending attempts. Advise waiting ~1.5 hours, trying again tomorrow, or using a different card; pending payment attempts do not need manual cancellation (bank holds auto-release in 5–14 business days).',
      'Updating Compensation Cap & Non-Cooperation / Chargeback Threats: Compensation returned for Updating downtime cannot exceed the purchased key tier duration (for example, a 24h key receives max 24h back, NOT 48h; a weekly key can receive 48h). Threatening a chargeback or refusing basic troubleshooting forfeits admin goodwill compensation/replacement review, and transcripts are logged for payment processor disputes.',
      'Software Reseller Program Exact Terms: Requires a $300 initial deposit ($50 minimum top-ups afterward) and unlocks a 50% starting discount across 60+ products (Bridgemont card & ZentroPay crypto). No minimum server member count is required, but applicants must have a working website or Discord store and be able to support their own customers (apply via Discord software-reselling channel / cheatvault.net/reseller). NFA reselling is separate (DM Cheatvault_staff).',
      'Free Hourly Balance Update, Crypto Tip & Store Reviews: The old permanent-note promo is retired — Free Hourly Balance now requires 2 store balance TOP-UPS (direct product purchases do NOT count), the checkmark emoji in Discord status, Online/Idle presence (not DND), and a Public Discord profile. For crypto payments, advise sending slightly extra to cover exchange/fee rounding instead of coming up cents short (any overpayment stays in store wallet balance). Submitted store reviews are moderated by the team before publishing.',
      'Custom OS, NFA Verification, Pre-Purchase Advice & Applications: Custom/stripped Windows ISOs (e.g., Synez) often lack Windows.old rollback or Core Isolation — require official standard Windows ISOs. One NFA loader works for all NFA accounts (if loader.monster/nfa/nfa-loader-latest.exe cannot be reached, connect a VPN); pre-banned NFA claims check ban date vs. delivery date (post-delivery bans are non-refundable). Advise trying a 24h key before buying Lifetime (delivered keys are non-refundable; no free trial keys). Rob Run has no auto-gambling features, and Serenity does NOT include streamproof. No phone calls or personal Discord handles for support. Media applications can be submitted directly in a "Work with us" ticket (include Google Drive links + estimated first upload date), and support job applicants apply via Discord or submit age, timezone, scene experience, prior support experience, and weekly availability (guide.cheatvault.net/general-information/applying-for-support).',
    ],
  },
  {
    id: 'pb-skynox-spoofer-codes-spf-cln-ac',
    category: 'Spoofers & HWID',
    product: 'Star Temp / Sky Temp / Sky Perm Spoofer',
    game: 'Rob Run / Rust / Multi-Game Spoofers',
    title: 'Skynox Spoofer Codes — SPF-0007 (NVIDIA), SPF-LICENSE, SPF-FS, PC-RESTART, AC-FACEIT, CLN-01 BitLocker & Sky Perm 7-Day Window',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    summary:
      'Human-verified resolutions for Skynox spoofer support codes (SPF-0007, SPF-LICENSE, SPF-FS, PC-RESTART, AC-FACEIT, CLN-01), BitLocker volume blocks, manual Revo cleaning when the built-in cleaner stalls at 0%, and Sky Perm 7-day key validity.',
    warning:
      'ALWAYS advise customers to save their BitLocker recovery key at account.microsoft.com/devices/recoverykey and remove their Windows PIN before turning off Device Encryption / BitLocker.',
    steps: [
      'CLN-01 (Primary cleaner batch failed, exit 255) & 0% Stuck Cleaner: Two verified causes — (1) BitLocker / Device Encryption active on C: ("Windows volume is encrypted or decrypting"): save recovery key first, remove Windows PIN, turn off BitLocker/Device Encryption, wait for 100% decryption, and reboot; (2) Known Sky/Star Temp built-in cleaner stall at 0%: skip the built-in Clean button and clean manually using Revo Uninstaller (uninstall BOTH the game and Steam -> empty Recycle Bin -> restart PC -> redownload game -> Cheat FIRST -> Spoof -> launch game). Note: "SMBIOS changed, but Windows system information still shows an older value" is normal UI caching — verify with an HWID checker.',
      'SPF-0007 (NVIDIA graphics driver check could not complete): Turn Hypervisor mode OFF inside loader settings and run "bcdedit /set hypervisorlaunchtype off" in Admin CMD, then do a clean reinstall or rollback of the NVIDIA driver. On gaming laptops (or desktops with iGPU in eco/balanced mode), also try disabling the integrated graphics card driver in Device Manager.',
      'SPF-FS (file system step failed), PC-RESTART & Missing System Symbols: Fast Startup causes "Shut down" to hibernate instead of restarting — ALWAYS use Start > Restart (never Shut down). If BSOD occurs after a Revo clean, run "sfc /scannow" and reboot. For "Failed to fetch required system symbols", uninstall the most recent Windows Update (e.g., W10 22H2 mismatch) or escalate to Star/Sky devs with key + screenshot.',
      'AC-FACEIT (FACEIT Anti-Cheat is running): Uninstall all FACEIT entries in Apps & Features, check Program Files for leftover FACEIT folders, run the EAC / FACEIT / Vanguard Service Killer commands as Admin (taskkill /F /IM EasyAntiCheat.exe, EasyAntiCheat_EOS.exe, EasyAntiCheat_Setup.exe, start_protected_game.exe; sc stop faceit; sc stop vgk; sc stop EasyAntiCheat; sc stop EasyAntiCheat_EOS), and restart PC.',
      'SPF-LICENSE, Sign-In Cutouts & Sky Perm 7-Day Validity: SPF-LICENSE means no active license is bound to that loader — check Dashboard > Orders > View, verify the order was not auto-refunded to store balance ("We could not deliver this order"), and remind buyers cheat keys cannot be pasted into a spoofer loader. For "Your network keeps cutting the connection during sign-in", sync Windows date/time, close Steam, and connect ProtonVPN free or a phone hotspot. For Sky Perm Spoofer, the Sky team confirmed the license key remains valid in the loader for 7 days only (one-time permanent spoof; after 7 days it shows expired / Restore access).',
    ],
    commands: [
      'bcdedit /set hypervisorlaunchtype off',
      'sfc /scannow',
      'sc stop faceit',
      'sc stop vgk',
    ],
  },
  {
    id: 'pb-robrun-private-e113-hyperv-logs',
    category: 'Per-Software Guides',
    product: 'Rob Run Private External',
    game: 'Rob Run',
    title: 'Rob Run Private External — [E113] Memory, Hyper-V Auto + VBS Off Script, Insert Menu, Target Civilians, Logs & E-0503 / WARP Kill',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    summary:
      'Staff-verified troubleshooting for Rob Run Private External [E113] memory allocation failures, crash/freeze PowerShell Hyper-V + VBS-off commands, menu key & aimbot settings, crash/ban log paths, Invalid request signature, and E-0503 / Cloudflare WARP internet loss.',
    warning:
      'Never recommend Cloudflare WARP (1.1.1.1) — confirmed in live tickets to kill the entire PC internet connection upon downloading the loader. Always recommend ProtonVPN or Windscribe instead.',
    steps: [
      '[E113] Error & Invalid Request Signature: [E113] means Windows could not free enough memory for the cheat — close background apps, disable all Task Manager > Startup apps, restart PC, and launch on a fresh boot (if persistent, ask total RAM and escalate to devs). For "Invalid request signature" during registration, redownload a fresh loader build, sync Windows Date & Time (Settings > Date & time > Sync now), connect ProtonVPN or Windscribe, and retry. For "Server load", wait 5–10 minutes and retry.',
      'Freezes / Crashes PowerShell Fix (Hyper-V Auto + VBS/HVCI Off): Run all four commands in Admin PowerShell, then disable Discord & Steam overlays, disable Startup apps, and restart PC: reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v EnableVirtualizationBasedSecurity /t REG_DWORD /d 0 /f ; reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard\\Scenarios\\HypervisorEnforcedCodeIntegrity" /v Enabled /t REG_DWORD /d 0 /f ; bcdedit /set hypervisorlaunchtype auto ; bcdedit /set vsmlaunchtype off.',
      'Menu Key, Aimbot, Configs, Roulette & Lenny\'s Motel Crash: Menu opens with Insert (or Delete) and cannot be rebound. If aimbot ignores NPCs/civilians, enable "Target Civilians" in the menu (staff recommend aim bone set to Neck and 30–50 distance for safety). Rob Run Private External has NO config import/export (.txt files online are feature lists). Roulette Predictor shows PAST winning numbers only (cannot predict future spins), and NO Rob Run cheat has noclip or door-opening features. If crashing at Lenny\'s Motel, verify game files in Steam (or quick 5GB reinstall) and avoid spinbot.',
      'E-0503 (TPM Attestation / Secure Boot Missing), Boot Directory & Discord Mismatch: Veteran servers require Secure Boot + TPM 2.0, which conflicts while the built-in emulator/spoofer is in Testing (disconnect/uninstall Cloudflare WARP immediately if internet drops after loader download; toggle network adapter off/on to recover). "Could not find boot directory for offsets" -> check UEFI BIOS (not Legacy), AV/AC off, collect winver + msinfo32. "Discord account mismatch" -> requires admin HWID reset or fresh key + new loader account.',
      'Exact Crash & Ban Log Paths for Dev Escalation: Collect crash logs from C:\\Users\\<user>\\emulated\\games\\rob-run and built-in emulator/spoofer ban logs from C:\\Users\\<user>\\log.unbranded, upload to gofile.io, and forward to devs.',
    ],
    commands: [
      'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v EnableVirtualizationBasedSecurity /t REG_DWORD /d 0 /f',
      'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard\\Scenarios\\HypervisorEnforcedCodeIntegrity" /v Enabled /t REG_DWORD /d 0 /f',
      'bcdedit /set hypervisorlaunchtype auto',
      'bcdedit /set vsmlaunchtype off',
    ],
  },
  {
    id: 'pb-krush-kenzo-exit1-code12-vbs-bsod',
    category: 'Error Codes & Overlays',
    product: 'Krush / Kenzo Internal (ex-Internal Pro)',
    game: 'Rob Run',
    title: 'Krush / Kenzo Internal — Console 1/2/R Login, Exit Code 1 Legacy Diagnostic, Code 12/8 TPM, VBS BSODs (0x1a / 0x4e / 0x20001) & CertPin',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    summary:
      'Complete Skynox human-staff guide for Krush/Kenzo (rebranded from Internal Pro): console registration vs redeem, diagnosing silent exit code 1 with the legacy loader, fixing Injection failed (code: 12 / code: 8), VBS-caused kernel BSODs, and Firewall/CertPin hangs.',
    steps: [
      'Rebrand & Console Login Flow (1 / 2 / R): "Internal Pro" was rebranded to Krush / Kenzo (Kenzo is the new name for Krush). In the console loader: press 1 to Register, 2 to Login, and R to Redeem a key ONCE only. If a user sees "Invalid key or already redeemed", the key is already bound to their first username — press 2 to Login (do NOT press R again).',
      'Loader Exited Before Initialization (exit code 1) — Legacy Loader Trick: Check product status first (Testing/Updating), confirm dControl RED + TPM & Secure Boot OFF. To reveal the exact hidden reason (HWID Mismatch vs permanent loader ban), delete old loaders, download a fresh copy into C:\\, and run the legacy loader as Administrator with ProtonVPN free connected.',
      'Injection Failed (code: 12 & code: 8) — TPM Disable Fallback: Check status first, uninstall FACEIT/Vanguard/3rd-party AV, confirm dControl RED, and disable TPM 2.0 in BIOS. If BIOS has no TPM toggle, run Admin CMD (note: "Access is denied" means CMD was not opened as Admin) to disable Windows TPM services (sc stop/config tpm, TPMConnect, TBS) after creating a System Restore Point and removing Windows PIN.',
      'MEMORY_MANAGEMENT (0x1a), PFN_LIST_CORRUPT (0x4e) on ntoskrnl.exe & HYPERVISOR_ERROR (0x20001): Even when Core Isolation > Memory Integrity shows OFF, Virtualization-based security (VBS) is often still Running in msinfo32 (note: "Memory integrity must be enabled to use this feature" applies to Kernel-mode Hardware-enforced Stack Protection, not Memory Integrity). Remove Windows PIN first, then run disable-vbs.zip and reboot.',
      'Verifying Device & Session Hang, D-2 CertPin, Built-In Spoofer & Risky Features: Turn OFF all 3 Windows Firewall profiles (Domain, Private, Public) and connect ProtonVPN or Windscribe. Krush only includes an integrated trace cleaner (not a reliable dedicated spoofer). Warn users that Insta-loot and Silent Aim carry high ban risk (advise ESP-only or low-setting soft aim).',
    ],
  },
  {
    id: 'pb-hwid-double-reboot-disconnect-sb-unlockall',
    category: 'Per-Software Guides',
    product: 'Krush / Reported / Disconnect / Unlock All',
    game: 'Rob Run / Multi-Game',
    title: 'HWID Mismatch Double-Reboot Trick, Laptop TPM Limit, Disconnect Secure Boot ON, ROB RUN_Data & Unlock All stage=seed',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    summary:
      'High-value Skynox staff tricks that save HWID reset tokens and solve Rob Run Disconnect veteran-server Secure Boot, missing ROB RUN_Data folder, Reported HWID rules, and Unlock All [finder] FAIL stage=seed errors.',
    steps: [
      'HWID Mismatch Double-Reboot Trick & 10-Reset Cap: Krush/Kenzo keys allow up to 10 HWID resets (X of 10 used); hitting 10/10 requires manual review and abuse can restrict the key. Always load the cheat FIRST before any spoofer. If Sky/Star Temp leaves spoofed values behind after one reboot so Krush still throws HWID Mismatch, have the customer restart their PC 2–3 times — this clears the spoofed value cleanly without burning an HWID reset token.',
      'Reported Spoofer HWID Reset & Laptop No-Disable-TPM Limit: Reported Spoofer does NOT support manual HWID resets on the same PC (it auto-detects hardware after reboot; if still locked, devs advise a clean USB Windows reinstall before requesting reset). If a customer has a laptop whose BIOS cannot disable TPM and cannot be updated, Star/Sky Temp for Rob Run will NOT work (be upfront; do not promise a workaround). Note Star Temp has been phased out / out of stock in favor of Sky Temp.',
      'Rob Run Disconnect — Secure Boot CAN Stay Enabled & Streamproof Rule: Confirmed with devs that Rob Run Disconnect requires NO BIOS changes and works with Secure Boot ENABLED (allowing customers to join veteran servers without a spoofer). For streamproof on OBS/recordings, capture Game Capture only (never full screen / Display Capture).',
      'Rob Run "ROB RUN_Data folder not found": Have the customer verify Rob Run game files in Steam and run Steam as Administrator before injecting.',
      'Unlock All "[finder] FAIL stage=seed mode=none": Collect security screenshots, make sure ALL settings inside Exploit Protection and Reputation-based Protection (SmartScreen) are disabled, confirm no duplicate tickets exist, and escalate with the error screenshot to the Unlock All team (reassuring the buyer lost time is added back once resolved).',
    ],
  },
  {
    id: 'pb-skynox-payments-stuck-checkout-nfa-policies',
    category: 'Billing & NFA Policies',
    product: 'Skynox Checkout / Wallet Balance / Keys / NFA',
    game: 'Store Policy & Intake',
    title: 'Skynox Payment Methods (Card/Crypto Only), Failed Delivery & Stuck Checkout, No Key Freezing, Ticket Queue & NFA Rules',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    summary:
      'Verified Skynox billing and support policies: accepted payment methods, auto-refunded store wallet balance on out-of-stock delivery failures, clearing stuck checkouts, no on-demand key freezing, queue discipline, and NFA security rules.',
    steps: [
      'Skynox Accepted Payment Methods: Skynox accepts Credit/Debit Card (Stripe / Bridgemont) and Crypto (ZentroPay; $5 minimum balance top-up; pay invoice immediately before expiry). NO PayPal, NO Paysafecard, NO CashApp, and NO Apple Pay button (customers with an Apple Wallet card or EU card can type their card details directly into Stripe).',
      'Partially Refunded / "Payment failed — We could not deliver this order" & Stuck Checkout: Occurs when an item sells out mid-checkout; funds auto-refund to store wallet balance (cannot be refunded back to card due to payment processor anonymity/security rules). If repurchasing throws "another checkout is already in progress", escalate to an admin to clear the stuck checkout.',
      'No On-Demand Key Freezing, Boost Rewards or Giveaway Claims: Staff cannot manually freeze or pause keys on user request — keys only pause/compensate automatically during official Updating status. There are no Discord server-boost balance rewards, and Discord giveaway wins must be claimed directly with Discord server admins.',
      'Ticket Queue Etiquette & Clean USB Reinstall Requirement: Remind impatient customers NOT to send repeated separate messages while waiting — each separate message pushes the ticket back to newest in the queue and delays human review. Never advise Windows "Reset this PC" for corrupted-OS reinstalls; a physical USB flash drive is required for a clean partition-wipe Windows install.',
      'NFA Account Security & Matchmaking Rules: Original owners can log in or recover NFA accounts at any time; logging out invalidates the session, and repeated log-in/log-out cycles kill NFAs faster. NEVER let customers post Steam JWT login tokens in ticket chat (redact/warn immediately). CS2 NFA accounts loading into bot-only lobbies is normal matchmaking setup, not a broken NFA.',
    ],
  },
  {
    id: 'pb-robrun-private-m407-e101-lootybay-fixbat',
    category: 'Per-Software Guides',
    product: 'Rob Run Private External',
    game: 'Rob Run',
    title: 'Rob Run Private External — [M407] 0x220000c0 / 0x1003, [E101] & robrun-fix.bat, Looty Bay ESP, Removed Features & Gofile Rate-Limit',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    summary:
      'Human-verified Rob Run Private External fixes for [M407] driver_entry 0x220000c0, [E101] download failures, robrun-fix.bat, Lobby vs Looty Bay ESP loading, built-in spoofer N fallback, removed Instant Loot/Radar, and Gofile rate-limiting.',
    steps: [
      '[M407] driver_entry returned 0x220000c0 / error 0x1003: Disable Microsoft Vulnerable Driver Blocklist in Admin CMD (reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\CI\\Config /v VulnerableDriverBlocklistEnable /t REG_DWORD /d 0 /f), disable all Task Manager > Startup apps, delete all old loaders, empty Recycle Bin, restart PC, move fresh loader to C:\\, and run as Administrator.',
      '[E101] Download Failed (0 bytes / Session Expired) & robrun-fix.bat: Caused by ISP or AV HTTPS/SSL scanning blocking the download. Connect ProtonVPN (free, UDP protocol) or a phone mobile hotspot, turn OFF antivirus HTTPS/SSL scanning + Windows Defender, or run robrun-fix.bat (Error Fixer Tool from guide.skynox.pro/rob-run/private-external, which repairs bracketed codes like [E101], [L101], [L113], [E201], [E315], [E316]). If prompted "Please close Steam Protected Game Launcher", close Steam completely before launching the loader.',
      'ESP Not Showing in Lobby & Built-In Spoofer Testing Rule: Human staff confirmed Rob Run Private External ESP does NOT load in the lobby — drive into Looty Bay and ESP/visuals appear (full map ESP is supported). When the built-in spoofer/emulator is in Testing/Updating, customers can still run the cheat itself by pressing N / No when asked to spoof (already HWID-banned users must still Revo-clean + use a separate spoofer first).',
      'Removed/Risky Features & Roulette Predictor Truth: Radar was removed by devs, and Instant Loot / Auto Search were removed or disabled across Rob Run cheats because the latest EAC update targeted them (if an exploit stays active after disabling in menu, restart the game; Show Loot also carries high ban risk). Roulette Predictor only announces the number AFTER the ball drops (visual/chat troll only, no winning advantage).',
      'Menu Freezes / Black Screen & Gofile Rate-Limit ("Slow down a moment"): Set both Windows and in-game resolution to 1920x1080 at 100% scaling, unplug any second monitor cable, disable Startup apps, turn OFF Optimizations for windowed games, and disable Steam/Discord overlays when using SteelSeries GG (press F7 before inject; GeForce Experience only works in Borderless/Windowed). If Gofile rate-limits downloads ("The API is rate-limiting requests"), connect ProtonVPN/Windscribe ONLY to download the loader (then disconnect VPN before launching) or use the Mega mirror link.',
    ],
    commands: [
      'reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\CI\\Config /v VulnerableDriverBlocklistEnable /t REG_DWORD /d 0 /f',
      'robrun-fix.bat',
    ],
  },
  {
    id: 'pb-matrix-0x13-5a04-aimbot-60s-vbs-hyperv',
    category: 'Error Codes & Overlays',
    product: 'Matrix Internal / Arkancore Internal / R6 Shark Internal',
    game: 'Rob Run / R6 Siege',
    title: 'Matrix [0x13] code=0x5A04 & 60s Window, Matrix Aimbot (Target Civil + Hold Key), Keep Hyper-V ON While VBS OFF & Hybrid GPU BSOD',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    summary:
      'Staff-verified Matrix Internal error [0x13] 0x5A04 / st=0xC0000603, 10-second countdown vs 60-second launch timing, aimbot lock setup, keeping Hyper-V enabled with VBS off, French Windows Sandbox labels, R6 Shark DX11 delay, and hybrid laptop GPU BSODs.',
    steps: [
      'Matrix load failed [0x13] code=0x5A04 / [0x21] / st=0xC0000603: Blocked by Vulnerable Driver Blocklist or third-party AV. Run Admin CMD to set VulnerableDriverBlocklistEnable=0, completely uninstall Kaspersky or any third-party AV (even if never opened), restart PC, and run as Administrator. If Matrix shows green glyphs then closes the game instantly, a brand-new Rob Run patch just dropped and Matrix needs a dev update (wait for auto-compensated update).',
      'Matrix 10-Second Countdown vs 60-Second Game Launch & Aimbot Lock: The Matrix loader closing after its 10-second countdown ("closing in 10...") is NORMAL — launch Rob Run from Steam within 60 seconds of pressing Start (run loader as Admin to avoid "access is denied"). If Matrix aimbot will not lock on anyone, equip a weapon first, click Aimbot > gear icon > enable Target Civil, bind an Aimbot key, and HOLD that key while aiming (hold-to-aim, not toggle).',
      'Keep Hyper-V ON While Turning VBS OFF (for Hyper-V Products): For products requiring Hyper-V (like Rob Run Private External), do NOT untick Hyper-V in optionalfeatures — simply turn Memory Integrity OFF in Core Isolation, run the two DeviceGuard registry commands (EnableVirtualizationBasedSecurity=0 and HypervisorEnforcedCodeIntegrity\\Enabled=0), and reboot.',
      'Arkancore / Matrix VT-x Unavailable Despite BIOS Enabled: Also untick Windows Sandbox and Windows Hypervisor Platform in optionalfeatures (French Windows labels: "Plateforme d\'ordinateur virtuel" and "Plateforme de l\'hyperviseur Windows"), remove Windows PIN, run disable-vbs.zip, and press F3 at the reboot prompt.',
      'Hybrid AMD iGPU + NVIDIA dGPU Laptop BSOD & R6 Shark Menu Delay: On dual-GPU laptops hitting swapchain BSODs, disable AMD Software overlay, force the game to run strictly on the NVIDIA dGPU, and run cheat, Steam, Discord, and spoofer all as Admin. For R6 Shark Internal menu not opening, wait 30–60 seconds after pressing Insert in the main menu, launch R6 in DirectX 11, set Windows and game to 1920x1080, and disable NVIDIA graphics boost in NVIDIA App.',
    ],
    commands: [
      'reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\CI\\Config /v VulnerableDriverBlocklistEnable /t REG_DWORD /d 0 /f',
      'optionalfeatures',
    ],
  },
  {
    id: 'pb-sky-disks-krush-conflict-perm-16gb-warp-winre',
    category: 'Spoofers & HWID',
    product: 'Sky Temp / Sky Perm / Reported Spoofer / Krush',
    game: 'Rob Run / Rust / Multi-Game Spoofers',
    title: 'Sky Temp Disks Step Fails & Krush Conflict, Sky Perm 16GB USB / WMI / Older BIOS, Cloudflare WARP WinRE Recovery & No Veteran Spoofer',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    summary:
      'Human-staff corrections and deep fixes for Sky Temp disk vendor drivers, Krush + Sky loader-ban conflicts, Sky Temp LOG1 logs and WLAN/BT bans, Sky Perm 16GB USB & WMI/older BIOS fixes, Cloudflare WARP WinRE recovery, and Veteran/Lifetime limits.',
    warning:
      'NEVER recommend Cloudflare WARP — confirmed alongside Sky spoofers to brick BOTH Wi-Fi and Ethernet drivers. Also no spoofer currently supports Rob Run Veteran servers (Veteran requires Secure Boot ON + TPM ON).',
    steps: [
      'Sky Temp "Disks step fails" (Custom Vendor Driver): Do NOT uninstall the four safe Microsoft storage controllers (Storage Spaces Controller, Standard NVM Express Controller, VHD Loopback Controller, Standard SATA AHCI Controller). ONLY uninstall custom vendor RAID / Intel RST / VMD / Optane controllers & apps (tick Delete driver software), or disable Intel VMD/RST in BIOS (MSI path: Del > F7 Advanced > Settings > Advanced > Integrated Peripherals).',
      'Krush + Sky Temp Conflict, Encrypted LOG1 Logs & Persistent EAC Re-Bans: Krush and Sky Temp can trigger a Sky anti-tamper "user banned" / "device banned" HWID loader ban if run together — advise customers NOT to buy a new Sky key while banned and escalate for Sky dev review (false/system triggers have been unbanned). Forward base64 LOG1:... output + on-screen error + data/logs/log.log to devs. On persistent post-24h EAC re-bans, disable TPM and Intel iGPU in BIOS, open Win+R > ncpa.cpl and disable ALL WLAN and Bluetooth adapters, keep Cleaner enabled, and test for max 2 hours.',
      'Sky Temp Session Serials, Activate Windows & No Lifetime Keys: Human staff clarified restarting PC reverts spoof and re-spoofing generates NEW serials each session (does not retain identical named-profile serials). If an "Activate Windows" watermark appears after spoofing, click Unspoof / unload spoofer and restart PC to restore activation. Sky Temp (max 30d) and Reported (max 365d) have NO Lifetime keys, and NO store spoofer supports Rob Run Veteran servers.',
      'Sky Perm Spoofer — 16GB USB Minimum, WMI Broken & Older BIOS Fix: Human staff recommend at least a 16 GB USB flash drive (not 8 GB) for Windows reinstall files. If msinfo32 fails to display motherboard serials after spoofing, check services.msc and confirm Windows Management Instrumentation (WMI) is Automatic and Running. If motherboard serial still refuses to change, flashing/downgrading motherboard BIOS to an older version resolved it; Sky Perm also stores original IDs for Revert HWID.',
      'Cloudflare WARP + Spoofer Bricked Wi-Fi & Ethernet Recovery: Recover networking via WinRE System Restore (hold Shift while clicking Start > Restart > Troubleshoot > Advanced options > System Restore) or a clean USB Windows reinstall, and uninstall Cloudflare WARP permanently (use ProtonVPN or Windscribe instead).',
    ],
    commands: ['ncpa.cpl', 'services.msc'],
  },
  {
    id: 'pb-hwid-ai-10cap-krush-cleaner-n-creds',
    category: 'Spoofers & HWID',
    product: 'Krush / Kenzo / Skynox Account & HWID',
    game: 'Rob Run / Support Operations',
    title: 'AI 10-Reset Cap vs Human Review, Inject-First Rule, Krush Cleaner N Prompt, Too Many Accounts Created & Discord Unknown App',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    summary:
      'Human-staff operational nuances for the 10-reset AI bot cap, triggering HWID Mismatch before requesting reset, Krush trace cleaner N prompt, launcher registration rate limits, old vs new Krush credentials, guest_ renames, and Discord verification.',
    steps: [
      'AI Bot 10-Reset Cap vs Human Support & Inject-First Requirement: The 10-reset cap only limits automatic AI bot resets — once a key hits 10/10, a human agent can still manually review and reset the HWID on ticket (staff cannot raise the AI counter itself). Customers MUST attempt to inject first so HWID Mismatch actually triggers before asking for a reset, and Media role does NOT bypass HWID reset verification.',
      'Krush Trace Cleaner Prompt ("Clean traces of your account?") & Experimental Spoofer: Krush temporarily removed its experimental built-in spoofer (which required VT-x/SVM ON) for testing. When Krush asks "Do you want to clean traces of your account?", press N unless you were just banned — running the cleaner deletes some Rob Run game files (fix by running Verify integrity of game files in Steam). Never share private vendor Krush Discord invite links.',
      '"Too many accounts created on this device — retry tomorrow" & Old vs New Krush Launcher: Repeated registrations trigger a 24h device rate-limit — either wait 24 hours (key timer has not started yet) or have staff reset/issue credentials so the user selects Login instead of Register. If switching from the old to new Krush launcher says "Key already redeemed", the key remains bound to the original username/password from first activation (log in with those credentials or escalate with key + order proof).',
      'Long guest_ Usernames & Orders Stuck on "Checking your session": Auto-generated guest_... usernames can exceed a cheat loader character limit — escalate to an admin to rename the loader username. If Dashboard > Orders stays stuck on "checking your session", escalate to staff to retrieve the key or fix the account session.',
      'Skynox Discord Verification "unknown app": Caused by an external verification service glitch — turn VPN OFF or try verifying on a phone browser, and reassure customers that website support tickets reach the exact same support team without needing Discord.',
    ],
  },
  {
    id: 'pb-skynox-timer-5min-502-reseller-os-policy',
    category: 'Billing & NFA Policies',
    product: 'Skynox Store / Checkout / Keys / OS Safety',
    game: 'Store Policy & Intake',
    title: 'Key Timer Starts on Activation, $5 Minimum Deposit (Invalid QR), Error 502, External Reseller Keys, ZIP Run-as-Admin & Tweaked OS',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    summary:
      'Verified Skynox store policies covering activation-based key timers, $5 minimum deposits and ZentroPay invalid QR errors, checkout 502 handling, third-party reseller and friend-purchase limits, mobile View button, ZIP extraction, and tweaked OS rules.',
    steps: [
      'Key Timer Starts at Loader Activation (Not Purchase): A key countdown starts ONLY when redeemed/activated in the loader — NOT when purchased or emailed — so unused keys safely wait during updates or until a current key expires. Once activated, time runs continuously whether playing or offline.',
      '$5 Minimum Deposit (ZentroPay Invalid QR Code) & Checkout Error 502: Minimum store deposit is $5 — entering less than $5 (e.g., $3.99) triggers "invalid QR code" on ZentroPay crypto, and staff cannot top up missing cents or sell keys below list price. For checkout Error 502 or a Pay menu that will not open, disable pop-up blockers, connect ProtonVPN or Windscribe (never WARP), try Bridgemont card vs ZentroPay crypto fallback, or escalate persistent 502 errors to an admin.',
      'External Reseller Keys, Friend Purchases & Mobile "View" Button: Support ONLY covers keys purchased directly on Skynox/CheatVault — keys bought from third-party resellers (such as Supremacy or Rose) must be supported by that reseller. If a friend bought the key on another account, staff cannot process HWID resets without proof of purchase or the original buyer opening the ticket. On phones, rotate the phone to landscape mode to see the "View" button inside Dashboard > Orders.',
      'No "Run as administrator" Option (Still Inside ZIP): When right-clicking the loader does not show "Run as administrator", the customer opened the loader directly inside the .zip archive — extract all files cleanly with WinRAR or 7-Zip into a normal folder first.',
      'Tweaked / De-Bloated Windows & Hardware Safety Policy: Tweaked or de-bloated Windows builds where Windows Security was stripped by a script count as unsupported custom OS installs (non-refundable for OS incompatibility). Cheats cannot physically brick SSDs or hardware; Automatic Repair loops after reboot are caused by skipping Windows PIN removal before BIOS/VBS/spoofer changes.',
    ],
  },
];

export const SHIFT_PLAYBOOK_CATEGORIES = [
  'Per-Software Guides',
  'Diagnostics & Sordum',
  'VBS & Hyper-V',
  'Spoofers & HWID',
  'Error Codes & Overlays',
  'Billing & NFA Policies',
] as const;

export function serializeShiftPlaybooksForAI(playbooks: ShiftPlaybookEntry[] = SHIFT_PLAYBOOKS): string {
  const lines: string[] = [
    `=== VERIFIED SHIFT PLAYBOOKS (DISTILLED FROM ${SHIFT_PLAYBOOK_CORPUS_COUNT} UNIQUE REAL TICKETS / ${SHIFT_PLAYBOOK_RECORDS_ANALYZED} RECORDS — PART OF PRIORITY 2 INTERNAL KNOWLEDGE) ===`,
    'Note: If any Priority 1 Live Note contradicts a playbook below, Priority 1 wins. For VPN recommendations, ALWAYS enforce Internal Support Guide p. 3 & p. 5 (avoid Cloudflare WARP; recommend ProtonVPN or Windscribe) and flag conflicts if public guides mention WARP.',
    '',
  ];

  for (const pb of playbooks) {
    const scope = [pb.game, pb.product].filter(Boolean).join(' · ');
    lines.push(
      `[Playbook: ${pb.title} | Category: ${pb.category}${scope ? ` | Software: ${scope}` : ''} | Source: ${pb.source}]`
    );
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
