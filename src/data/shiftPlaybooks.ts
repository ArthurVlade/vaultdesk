import type { ShiftPlaybookEntry } from '../types/helpdesk';

export const SHIFT_PLAYBOOK_CORPUS_COUNT = 295;
export const SHIFT_PLAYBOOK_RECORDS_ANALYZED = 2207;

/**
 * Curated, anonymized operational playbooks distilled from 295 full-transcript shift tickets
 * (389 full records) plus 1,818 Skynox & CheatVault ticket topic/error-code records (2,207 total).
 * Organized into clean, dedicated per-software and per-workflow cards so no product's rules
 * are mixed together. Part of Priority 2 (Internal Knowledge) — subordinate to Priority 1 Live Notes.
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
