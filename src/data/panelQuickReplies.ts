import type { QuickReply } from '../types/helpdesk';

/**
 * Real saved Support Panel Quick Replies captured from `/api/tickets/canned` (⚡ thunder icon).
 * Deduplicated against Section 1 and 295-Ticket Shift Playbook built-ins while preserving every
 * unique team macro, fixer tool link, command block, and policy response verbatim.
 */
export const PANEL_CANNED_QUICK_REPLIES: QuickReply[] = [
  {
    id: 'qr-panel-frost-25h2',
    category: 'Troubleshooting & Intake',
    scenario: 'FROST 25H2 issue fix (BJX)',
    subtitle: 'Windows 11 25H2 crash/injection fixer tool for FROST',
    reply:
      'download this tool > run it as admin > restart PC > reinject the cheat\n\nhttps://mega.nz/file/slEHESCT#CI1f6TSAakXe-nRJJeCioIoDextpW9OUbDq9tcU2QUw',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-crimson-no-menu',
    category: 'Troubleshooting & Intake',
    scenario: 'CRIMSON menu not showing (BJX)',
    subtitle: 'Microsoft runtime installer fix when Crimson menu fails to appear',
    reply:
      'hello there, please follow this instruction:\n1) download this: https://go.microsoft.com/fwlink/?linkid=2335869\n2) During installation, make sure your selected path matches the configuration shown in the screenshot.\n3) Install and proceed through the installer by clicking: Next → Next → Next → Accept\n4) After the installation finishes successfully, proceed to the next step of the guide.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-spectrum-0x1412',
    category: 'Troubleshooting & Intake',
    scenario: '0x1412 Spectrum error fixer (DGN)',
    subtitle: 'Spectrum 0x1412 error fixer download and option 1 check',
    reply:
      'download this fixer\nlink : https://mega.nz/file/LRlAQLqQ#NZ7FZuqamvP8HIBGqTYsDomYi6HD_AaCbkuqC9-irFc\n\nrun it as admin > type 1 > hit enter and send me screenshot of the result',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-spectrum-fixer-12',
    category: 'Troubleshooting & Intake',
    scenario: 'Spectrum Error Fixer 1.2',
    subtitle: 'Spectrum loader error fixer tool (Option 4)',
    reply:
      'could you please download this tool > extract it to a folder > run the tool as administrator > choose option 4 > repeat type Y until it says finished > restart PC > and try to run the loader again as administrator\n\nhttps://mega.nz/file/gwchALBY#6kDBDaP3g583l8oFtBhz-VttlQ9FHYjs0B594wUt0bk',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-spectrum-how-to-run',
    category: 'Troubleshooting & Intake',
    scenario: 'How to run Spectrum (DGN)',
    subtitle: '12-step Spectrum setup (1920x1080, Windowed, F9 then Home)',
    reply:
      'How to run spectrum:\n\n1. Set windows res to 1920 x 1080 and windows scale to 100%\n2. Unplug your second monitor if you have one\n3. Disable discord overlay and the game overlay in registered games inside discord settings\n4. Download the cheat as zip, then extract all files inside .zip (use winrar) and put it inside 1 folder on desktop\n5. Run the .exe as admin (if this is your first try, a new loader with a random name will appear — run that new loader as admin)\n6. Paste your key\n7. Click Login\n8. Click Start\n9. Wait until loader says "waiting for game"\n10. Open game and set game display mode to windowed with 1920 x 1080 res\n11. Back on game main menu press F9\n12. Press Home key to show/hide menu > use Arrow keys to navigate through the cheat',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-spectrum-cant-run',
    category: 'Troubleshooting & Intake',
    scenario: "Spectrum — 'This app can't run on your PC' (DGN)",
    subtitle: 'Clean redownload into isolated folder + VPN retry for Spectrum',
    reply:
      'delete all cheat files > empty recycle bin > restart pc\n\nredownload loader > extract all files and put all files in 1 folder (no other files allowed in this folder except the cheat files)\n\nconnect VPN (ProtonVPN or Windscribe recommended) > run the cheat as admin > run the new loader as admin',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-serenity-required-resource',
    category: 'Troubleshooting & Intake',
    scenario: '"Required resource not found" — Rust Serenity (BJX)',
    subtitle: 'Exact login / spoofer / load order for Serenity',
    reply: '1. Log in to the loader first\n2. Run spoofer\n3. Press Load on the loader',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-serenity-no-menu',
    category: 'Troubleshooting & Intake',
    scenario: 'Rust / Apex / Delta / Arc Serenity no-menu fix (DGN)',
    subtitle: 'Medal overlay, UAC level 2, 1920x1080 single-monitor reset',
    reply:
      '1) Download medal.tv, make an account, and enable medal overlay\n2) Open Task Manager > Startup and disable all apps\n3) Disable NVIDIA app overlay and SteelSeries GG overlay\n4) Type UAC in the Windows search bar, click the first result, and set the slider to position 2 from the top\n5) Set:\n   - Windows res to 1920 x 1080, Windows scale to 100%\n   - In-game res to 1920 x 1080, do not use fullscreen (use Borderless/Windowed)\n   - Unplug your second monitor HDMI cable if you have one (use 1 monitor only)\n6) Restart PC > run Medal as admin > run the cheat as usual. Press Insert in the main menu and wait a couple of minutes until the menu opens.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-serenity-hyperv-not-running',
    category: 'Troubleshooting & Intake',
    scenario: 'Hyper-V is not running — Serenity (DGN)',
    subtitle: 'bcdedit hypervisorlaunchtype auto + SFC/DISM + BIOS virtualization toggle',
    reply:
      'Run CMD as admin and type these commands one by one:\n\nbcdedit /set {current} hypervisorlaunchtype auto\nbcdedit /set {default} hypervisorlaunchtype auto\nsfc /scannow\n\nRestart PC and try the cheat again.\n\nIf you still get the same error, run CMD as admin again and type:\nDISM /Online /Cleanup-Image /CheckHealth\nDISM /Online /Cleanup-Image /ScanHealth\nDISM /Online /Cleanup-Image /RestoreHealth\n\nRestart the PC and retry. If it still fails, enter BIOS > disable virtualization > save & exit > reboot back into BIOS > re-enable virtualization > save & exit > retry.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-serenity-pin-hyperv-delete',
    category: 'Troubleshooting & Intake',
    scenario: 'Manual hvax64 & hvix64 removal — Serenity PIN/Hyper-V error (DGN / BJX)',
    subtitle: 'Safe Mode takeown/icacls/del or Rename-Item for hvix64.exe & hvax64.exe',
    reply:
      'Disable PIN/Password in Windows first (and create a restore point/backup before deleting Windows system files).\nBoot into Safe Mode: hold Shift while clicking Restart > Troubleshoot > Advanced Options > Startup Settings > Restart > press 4 or F4.\nRun PowerShell as Administrator:\n\ntakeown /F "C:\\Windows\\System32\\hvix64.exe"\nicacls "C:\\Windows\\System32\\hvix64.exe" /grant *$(([System.Security.Principal.WindowsIdentity]::GetCurrent()).User.Value):F\ntakeown /F "C:\\Windows\\System32\\hvax64.exe"\nicacls "C:\\Windows\\System32\\hvax64.exe" /grant *$(([System.Security.Principal.WindowsIdentity]::GetCurrent()).User.Value):F\ndel "C:\\Windows\\System32\\hvix64.exe"\ndel "C:\\Windows\\System32\\hvax64.exe"\n\nIf "Access denied":\nRename-Item "C:\\Windows\\System32\\hvix64.exe" "C:\\Windows\\System32\\hvix641.exe"\nRename-Item "C:\\Windows\\System32\\hvax64.exe" "C:\\Windows\\System32\\hvax641.exe"',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-serenity-dism-reg-pin',
    category: 'Troubleshooting & Intake',
    scenario: 'Error about PIN on Serenity — full DISM & DeviceGuard registry fix (DGN)',
    subtitle: 'PowerShell DISM + bcdedit off + DeviceGuard registry keys',
    reply:
      'Run PowerShell as Administrator and run these commands one by one:\n\nStep 1 (DISM):\ndism.exe /Online /Disable-Feature:Microsoft-Hyper-V-All /NoRestart\ndism.exe /Online /Disable-Feature:VirtualMachinePlatform /NoRestart\ndism.exe /Online /Disable-Feature:HypervisorPlatform /NoRestart\n\nStep 2 (BCDEDIT):\nbcdedit /set hypervisorlaunchtype off\n\nStep 3 (DeviceGuard Registry):\nreg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v EnableVirtualizationBasedSecurity /t REG_DWORD /d 0 /f\nreg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v RequirePlatformSecurityFeatures /t REG_DWORD /d 0 /f\nreg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard\\Scenarios\\HypervisorEnforcedCodeIntegrity" /v Enabled /t REG_DWORD /d 0 /f\nreg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Lsa" /v LsaCfgFlags /t REG_DWORD /d 0 /f\nreg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DeviceGuard" /v EnableVirtualizationBasedSecurity /t REG_DWORD /d 0 /f\nreg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DeviceGuard" /v RequirePlatformSecurityFeatures /t REG_DWORD /d 0 /f\nreg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\System" /v EnableHVCI /t REG_DWORD /d 0 /f',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-r6-upload-exe',
    category: 'Troubleshooting & Intake',
    scenario: 'Request RainbowSix.exe file for R6 menu/feature issue (DGN)',
    subtitle: 'Ask customer to upload RainbowSix.exe to gofile.io or mega.io for dev check',
    reply:
      '1. Start Rainbow Six Siege\n2. Open Task Manager > go to the Details tab\n3. Search for RainbowSix.exe\n4. Right-click it and select "Open file location"\n5. Upload the RainbowSix.exe file from that folder to https://gofile.io/ or https://mega.io/ and send the link here.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-basic-pc-prep-video',
    category: 'Troubleshooting & Intake',
    scenario: 'Basic PC preparation video + dControl sordum guide (DGN)',
    subtitle: 'First-time buyer PC prep video, WinRAR, dControl (password: sordum) & installed apps check',
    reply:
      '(Skip any part you have already completed, and double-check your PC settings by watching the video)\n\nPlease watch and follow this video to prepare your PC:\nhttps://mega.nz/file/WckghI7a#NyjC7PZfYJvC35Z9rRl13CtAsp71NnLtihK1e8wjXKA\n\n(Skip if you already ran dControl) Download Defender Control:\nhttps://www.sordum.org/downloads/?st-defender-control\nExtract with WinRAR (https://www.win-rar.com/start.html?&L=0) using password "sordum" > run dControl.exe as admin > click "Disable Windows Defender" until the app turns RED > close it.\n\nThen open Control Panel > Programs > Uninstall a program and send a screenshot of all your installed apps from top to bottom.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-complete-clean',
    category: 'Troubleshooting & Intake',
    scenario: 'Complete clean for generic issues (CCleaner + Medal + 1080p)',
    subtitle: 'Full registry clean, startup cleanup, Medal overlay, and single-monitor reset',
    reply:
      'Delete the cheat file, then download CCleaner (https://www.ccleaner.com/ccleaner/download).\nInstall and run it > Custom Clean > Browser (untick all options) > Registry (select all) > Clean and Fix.\nEmpty Recycle Bin > restart PC > redownload cheat into a new folder on Desktop.\nDownload Medal.tv, make an account, and enable Medal overlay. Disable all Task Manager > Startup apps, NVIDIA overlay, and SteelSeries GG overlay.\nSet Windows res to 1920x1080 (100% scale), in-game res to 1920x1080 (Borderless/Windowed, not Fullscreen), and unplug any second monitor.\nRestart PC > run Medal as admin > run the cheat as usual > press Insert on the main menu and wait a couple of minutes.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-reported-spoofer-cache',
    category: 'Troubleshooting & Intake',
    scenario: 'Reported Spoofer Cache error fix',
    subtitle: 'Admin rights, close game clients/anti-cheats, disable AV, wipe %localappdata% & %temp%',
    reply:
      '1. Run as Administrator: close the spoofer via Task Manager, then right-click the .exe and select "Run as Administrator".\n2. Close All Game Clients & Anti-Cheats: force-close Steam, Epic, Riot, Battle.net, Vanguard, EAC, or Ricochet from the system tray (or run the cleaner in Safe Mode).\n3. Temporarily Disable Real-Time Antivirus Protection so Defender does not block cache deletion.\n4. Manually Wipe Cache: press Win+R > type %localappdata% and delete the game/launcher cache folders; press Win+R > type %temp% and delete temporary files.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-dpc-watchdog',
    category: 'Troubleshooting & Intake',
    scenario: 'DPC WatchDog Violation BSOD fix',
    subtitle: 'Unplug external USBs, sfc /scannow, chkdsk, and disable Fast Startup',
    reply:
      '1. Disconnect external devices: unplug all non-essential USB drives, printers, and accessories to rule out a bad peripheral.\n2. Run system scans: open Command Prompt as Administrator and run `sfc /scannow` followed by `chkdsk C: /f /r`.\n3. Disable Fast Startup: Control Panel > Power Options > "Choose what the power buttons do" > uncheck "Turn on fast startup" and save changes.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-failed-map-memory',
    category: 'Troubleshooting & Intake',
    scenario: 'Failed to map memory — Autoruns cleanup (DGN)',
    subtitle: 'Disable all Task Manager startup apps and non-system entries in Sysinternals Autoruns',
    reply:
      'Open Task Manager > Startup and disable all apps.\nThen download Sysinternals Autoruns: https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns\nRun it, open the Everything tab, and untick every app that does not relate to the Windows system.\nRestart your PC and try the cheat again. If the same error persists, re-check Autoruns for any missed non-system entries.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-cpp-redist',
    category: 'Troubleshooting & Intake',
    scenario: 'Visual C++ Redistributable All-in-One check',
    subtitle: 'Install TechPowerUp VC++ AIO package as Administrator',
    reply:
      'https://www.techpowerup.com/download/visual-c-redistributable-runtime-package-all-in-one/\nGo to that link > download it > extract it > run "install_all" as Administrator > let it finish > once done, send the screenshot again.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-osmount-virtual-usb',
    category: 'Troubleshooting & Intake',
    scenario: 'How to use OSFMount / OsMount to create virtual USB (DGN)',
    subtitle: 'Video/guide link for creating a virtual USB when customer has no physical flash drive',
    reply: 'https://mega.nz/file/7MdGABbb#eC8cnaymaltqhM6Hwbg7GkmVNBW51XRmqh9wjxQHdcI',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-loader-c-drive',
    category: 'Troubleshooting & Intake',
    scenario: 'Putting the loader in C:\\ cleanly (BJX)',
    subtitle: 'Clean old loaders, empty Recycle Bin, restart, extract to Local Disk C:',
    reply:
      'Could you please do this:\n1. Open Task Manager > Startup apps and disable all entries.\n2. Delete all loaders you have downloaded, empty the Recycle Bin, and restart your PC.\n3. Redownload the loader, place it inside a new folder, move that folder to Local Disk C:, and run everything as Administrator.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-dgreadiness',
    category: 'Troubleshooting & Intake',
    scenario: 'DG Readiness Tool — disable PIN & Hyper-V',
    subtitle: 'Official Microsoft DG_Readiness_Tool_v3.6.ps1 -Disable PowerShell steps',
    reply:
      'Please disable your PIN & Hyper-V with the DG Readiness Tool:\n1. Download & extract: https://www.microsoft.com/en-us/download/details.aspx?id=53337\n2. Open PowerShell as Administrator.\n3. Run: Set-ExecutionPolicy Unrestricted -Scope Process\n4. Navigate to the extracted folder: cd "PUT_YOUR_FOLDER_PATH_HERE"\n5. Run: .\\DG_Readiness_Tool_v3.6.ps1 -Disable\n6. Restart your PC and press F3 when prompted to confirm disabling Device Guard and Credential Guard.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-win11-home-to-pro',
    category: 'Troubleshooting & Intake',
    scenario: 'Upgrade Windows 11 Home to Pro offline',
    subtitle: 'Offline generic Pro setup key VK7JG-NPHTM-C97JM-9MPGT-3V66T for TitanX / Hyper-V',
    reply:
      'Disconnect from the internet (turn off Wi-Fi or unplug Ethernet) so Windows does not attempt online license verification.\nOpen Start > Settings > System > Activation > Change product key.\nEnter the generic Windows 11 Pro setup key: VK7JG-NPHTM-C97JM-9MPGT-3V66T\nClick Next and confirm the upgrade. Your PC will restart and upgrade to Windows 11 Pro.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-pc-checker',
    category: 'Troubleshooting & Intake',
    scenario: 'CV PC Checker — how to use',
    subtitle: 'Download CV-PC-CheckerV1.1.exe, click COPY, paste screenshot in ticket',
    reply:
      'How to use the PC Checker:\n1. Download the PC Checker: https://loader.monster/checker/CV-PC-CheckerV1.1.exe\n2. Run CV-PC-CheckerV1.1.exe and wait a few seconds for it to finish loading. Once loaded, click the COPY button in the top-right corner.\n3. Paste the copied screenshot directly into your reply to this ticket.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-hwid-mismatch-reset',
    category: 'Troubleshooting & Intake',
    scenario: 'HWID mismatch / HWID reset request (spoofer order & key verification)',
    subtitle: 'Fix HWID mismatch after spoofing or verify order/key for an HWID reset',
    reply:
      'HWID mismatch happens if a temp spoofer is run before the cheat loader (always restart your PC to clear the temp spoof and open/log into the cheat first). If your key is locked to an older HWID and needs an HWID reset, please send your license key and the purchase email or invoice ID for the cheat order so we can locate it and reset your HWID.',
    source: 'Shift Playbook (HWID Mismatch & Reset)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-val-hvci-conflict',
    category: 'Escalations & Software Updates',
    scenario: 'Valorant HVCI flag conflict explanation (DGN)',
    subtitle: 'Explains why previously HWID-banned Valorant PCs require HVCI ON while cheat needs HVCI OFF',
    reply:
      'After a first HWID ban on Valorant, Vanguard flags the PC so Valorant will only run with HVCI enabled. Because our current Valorant product requires HVCI to be disabled, there is unfortunately nothing we can change on our end once a PC is flagged—only a product that supports HVCI enabled/disabled can run on a flagged system.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-loader-ban',
    category: 'Escalations & Software Updates',
    scenario: 'Loader ban / developer blacklist policy (Serenity / DGN)',
    subtitle: 'Permanent developer loader ban explanation (no unban possible)',
    reply:
      'Very sorry to hear you were banned in the loader. Unfortunately, developer loader bans are permanent and there is nothing we can do on our end—developers maintain shared blacklists for triggers such as cracking tools, debugging software, or media key misuse.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-dev-weekend',
    category: 'Escalations & Software Updates',
    scenario: 'Generic dev response — weekend / timezone patience',
    subtitle: 'Set expectations while waiting for developer response',
    reply:
      'The weekend and timezones may affect dev response times. Please allow them a moment to check into your ticket. I appreciate your patience until then.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-invoices-check',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Check pending invoice on dashboard',
    subtitle: 'Direct link to cheatvault.net/dashboard/invoices',
    reply:
      'Please open https://cheatvault.net/dashboard/invoices and click the Check button on your invoice. If it still says pending, please wait a little longer until the payment finishes confirming.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-paypal-not-accepted',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'PayPal not accepted — cards & crypto only (BJX)',
    subtitle: 'When customer asks to pay with PayPal',
    reply:
      'Hello there, thank you for reaching out! Unfortunately, we are not accepting PayPal at the moment—only cards and crypto are supported.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-two-products-compat',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'No refund — combining 2 products compatibility policy (DGN)',
    subtitle: 'Products are sold & tested standalone; combining two products is not guaranteed',
    reply:
      'Unfortunately, we cannot issue a refund in this situation. Each of our products is sold separately and tested to work as a standalone item. Because every product has its own specific requirements, we do not guarantee compatibility if two products are used together. Thank you for understanding.',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-nfa-policy-general',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'NFA account policy — no replacement/refund (Rust / CS2 / BF6 / Arc)',
    subtitle: 'Standard NFA policy response when an NFA account stops working',
    reply:
      "Hello there, thank you for reaching out! That's very unlikely to happen, though it is possible. As per our NFA Policy, we can't replace or refund it, and you would need to purchase a new account.",
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-close-from-your-side',
    category: 'Follow-ups & Ticket Closures',
    scenario: 'Ask customer to close ticket from their side',
    subtitle: 'Polite prompt encouraging customer to close resolved ticket',
    reply:
      "If you don't have any other questions or concerns, would you mind closing the ticket from your side?",
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-close-inactivity',
    category: 'Follow-ups & Ticket Closures',
    scenario: 'Closing ticket due to inactivity (DGN / BJX)',
    subtitle: 'Clean closing message for inactive or finished tickets',
    reply:
      'I will close this ticket for now due to inactivity. Feel free to open a new support ticket anytime if you need help with our products—have a great day!',
    source: 'Support Panel Quick Replies (/api/tickets/canned)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-cln01-cleaner',
    category: 'Troubleshooting & Intake',
    scenario: 'Cleaner CLN-01 / clean system trace failed fix',
    subtitle: 'Fix Star Temp / Sky Temp CLN-01 cleaner failure (dControl RED, kill launchers, reboot first)',
    reply:
      'To fix Cleaner error CLN-01:\n1. Make sure Defender Control (dControl, password "sordum") is RED and any third-party antivirus is completely uninstalled.\n2. Restart your PC cleanly and do NOT open Steam, Discord, or any game/launcher.\n3. Right-click the cleaner/spoofer and select Run as Administrator.\nIf CLN-01 still appears after rebooting, please send a screenshot of the error and your winver.',
    source: 'Shift Playbook (1,818-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-faceit-ac-false-positive',
    category: 'Troubleshooting & Intake',
    scenario: 'FACEIT AC is running (leftover driver) fix',
    subtitle: 'Stop and delete leftover FACEIT anti-cheat kernel driver even if app looks uninstalled',
    reply:
      'Even if FACEIT looks uninstalled, its background driver can still be running. Please open Command Prompt as Administrator and run:\n\nsc stop faceit\nsc delete faceit\n\nAlso check Control Panel > Programs (appwiz.cpl) to remove any leftover FACEIT Anti-Cheat entry, restart your PC, and try loading again.',
    source: 'Shift Playbook (1,818-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-nfa-os-error-5',
    category: 'Troubleshooting & Intake',
    scenario: 'NFA Loader — Failed to remove LocalAppData Steam directory (os error 5)',
    subtitle: 'Kill all Steam processes in Task Manager and run NFA loader as Administrator',
    reply:
      'That Access is denied (os error 5) message happens when Steam is still running in the background or the loader lacks admin permissions:\n1. Open Task Manager and End Task on all Steam processes (steam.exe, steamwebhelper.exe, steamservice.exe).\n2. Confirm Windows Defender is disabled with dControl (RED).\n3. Right-click the NFA loader and select Run as Administrator.',
    source: 'Shift Playbook (1,818-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-review-reward-claim',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: '$1 Trustpilot / site review reward or $2 giveaway balance claim',
    subtitle: 'Collect account email/UID, display name, and review screenshot to credit reward balance',
    reply:
      'Thanks for leaving a review! To verify and credit your reward balance, please send:\n1. Your account email or UID\n2. The display name used on Trustpilot / the site\n3. A screenshot showing your published review (or giveaway proof).',
    source: 'Shift Playbook (1,818-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-reenable-defender',
    category: 'Troubleshooting & Intake',
    scenario: 'How to turn Windows Defender back on (dControl)',
    subtitle: 'Re-enable Windows Defender cleanly via dControl.exe',
    reply:
      'To turn Windows Defender back on, open dControl.exe (ZIP password: "sordum") as Administrator, click "Enable Windows Defender" until the bar turns green, and then restart your PC.',
    source: 'Shift Playbook (1,818-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-win11-26h2',
    category: 'Troubleshooting & Intake',
    scenario: 'Windows 11 26H2 (Build 26300) unsupported — roll back to 25H2',
    subtitle: 'Most cheats/spoofers support up to 25H2 (26200); do not wipe to Windows 10',
    reply:
      'Windows 11 26H2 (build 26300) is not supported yet—most products support Windows 10–11 up to 25H2 (build 26200). You do not need to install Windows 10; just roll back the recent Windows update under Settings > System > Recovery > Go back (or Settings > Windows Update > Update history > Uninstall updates) to return to Windows 11 25H2.',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-arkancore-discord',
    category: 'Escalations & Software Updates',
    scenario: 'Arkancore product support — Discord ticket routing',
    subtitle: 'Official Arkancore Discord server for Arkancore troubleshooting & tickets',
    reply:
      'Dedicated support for Arkancore products is handled directly on the Arkancore Discord server. Please join https://discord.gg/arkancore and open a support ticket there with your error screenshot so the Arkancore team can assist you directly.',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-discord-join-5',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Cannot join Discord server ("try again later" / $5 top-up requirement)',
    subtitle: 'Requires $5 balance top-up (not direct product purchase) or 2+ purchases',
    reply:
      'To join our official Discord server, your account needs at least a $5 balance top-up (adding store balance, not just a direct product purchase) or 2+ purchases. Once you meet that requirement, log out and back in on cheatvault.net and retry the Discord invite link.',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-hourly-balance',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Free hourly balance not crediting — Discord requirements',
    subtitle: 'Public Discord profile, Online/Idle (not DND), 40+ servers & top-up requirement',
    reply:
      'Please check all four requirements for free hourly balance:\n1. Set your Discord profile to Public (Discord often resets profiles to Private automatically).\n2. Set your Discord status to Online or Idle (Do Not Disturb / Invisible will not count).\n3. Be in at least 40 Discord servers and keep CheatVault in your status.\n4. Meet the balance top-up requirement (store balance top-ups, not direct product purchases).',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-interception-uninstall',
    category: 'Troubleshooting & Intake',
    scenario: '"Driver not allowed: Interception" uninstall fix',
    subtitle: 'Uninstall Interception driver via elevated CMD (install-interception.exe /uninstall)',
    reply:
      'To fix the "Driver not allowed: Interception" error:\n1. Download the official Interception driver ZIP from https://github.com/oblitum/Interception/releases\n2. Extract all files into an empty folder and open the "command line installer" subfolder.\n3. Open Command Prompt as Administrator, navigate to that folder (`cd "YOUR_FOLDER_PATH"`), and run:\ninstall-interception.exe /uninstall\n4. Wait for it to finish, restart your PC, and try launching again.',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-cobra-nvme-sata',
    category: 'Troubleshooting & Intake',
    scenario: 'Cobra Spoofer — NVMe-only (no SATA / no RAID) & built-in spoofer warning',
    subtitle: 'Explains Cobra Spoofer NVMe disk requirement and SATA/RAID limitation',
    reply:
      'Cobra Spoofer only spoofs NVMe SSDs and cannot spoof SATA drives or RAID arrays (TPM must also be OFF in BIOS). If your game or OS is installed on a SATA drive, Cobra cannot spoof that disk unless you switch to an NVMe SSD. (Note: if using Cobra Cheat, always decline its built-in spoofer prompt to avoid BSODs.)',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-aptitude-login',
    category: 'Troubleshooting & Intake',
    scenario: 'Aptitude Script login — use pre-made credentials (do not register)',
    subtitle: 'Credentials are in Dashboard > Orders > View; registering says username taken',
    reply:
      'You do not need to register a new account for Aptitude—your purchase already includes a ready-made username and password. Open Dashboard > Orders on cheatvault.net, click View on your Aptitude order, and sign in on aptitude.pub and inside the loader using those exact credentials.',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-hipay-usd-payments',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Payment methods — HiPay & Bridgemont card ($5 min) & ZentroPay crypto ($1 min), USD only',
    subtitle: 'No PayPal, Venmo, Apple/Google Pay, iDEAL, Klarna, or manual payments; USD only',
    reply:
      'All balances and payments are processed in USD via our official checkout methods: card through HiPay or Bridgemont ($5 minimum) or crypto through ZentroPay ($1 minimum—BTC, ETH, LTC, etc.). We cannot accept PayPal, Venmo, Apple Pay, Google Pay, iDEAL, Klarna, or manual payments through support.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-raven-training-mode',
    category: 'Troubleshooting & Intake',
    scenario: 'Raven External — aimbot not working in Training Mode',
    subtitle: 'Raven aimbot only activates inside a real live match, not Training/Practice',
    reply:
      'Raven aimbot does not work in Training / Practice mode—please load into a real match and test it there. Also make sure Discord or Medal is running as Administrator before starting the loader.',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-vendex-tls-12175',
    category: 'Troubleshooting & Intake',
    scenario: 'Vendex loader account & Windows error 12175 (TLS network error)',
    subtitle: 'Separate loader account required; connection-fix + VPN for error 12175',
    reply:
      'Vendex requires creating a separate account inside the loader (your website login will not work there). For Windows error 12175 (TLS network request failed), sync your Windows clock, follow https://guide.cheatvault.net/common-problems/connection-fix as Administrator, confirm Windows Defender is disabled via dControl ("sordum"), and retry connected to ProtonVPN or Windscribe.',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-bsod-minidump',
    category: 'Troubleshooting & Intake',
    scenario: 'Collect BSOD crash dumps (Minidump / MEMORY.DMP) for dev review',
    subtitle: 'Request C:\\Windows\\Minidump\\ or MEMORY.DMP uploaded to gofile.io / mega.io',
    reply:
      'To help the developer diagnose this blue screen, please check C:\\Windows\\Minidump\\ (or C:\\Windows\\MEMORY.DMP), upload the latest crash dump file to https://gofile.io/ or https://mega.io/, and share the link here along with your winver and msinfo32 screenshots.',
    source: 'Shift Playbook (435-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-disable-vbs-pin-first',
    category: 'Troubleshooting & Intake',
    scenario: 'Disable VBS quick tool (disable-vbs.zip) — remove Windows PIN first',
    subtitle: 'PIN-first warning + loader.monster/disable-vbs.zip + press F3 on reboot',
    reply:
      'IMPORTANT: If you have a Windows PIN set, remove your PIN FIRST (otherwise disabling VBS/TPM can lock you out of Windows).\n1. Download: https://loader.monster/disable-vbs.zip\n2. Extract the ZIP folder.\n3. Right-click the .cmd file and Run as Administrator.\n4. Restart your PC and press F3 if a "Disable VBS" confirmation screen appears during boot.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-safe-raid-to-ahci',
    category: 'Troubleshooting & Intake',
    scenario: 'Safe-Boot switch from Intel RST / VMD / RAID to AHCI (without breaking Windows boot)',
    subtitle: '4-step msconfig Safe Boot Minimal -> BIOS AHCI/VMD off -> uncheck Safe Boot',
    reply:
      'Do NOT switch BIOS from RAID to AHCI directly or Windows will fail to boot. Follow these 4 safe steps:\n1. Open the Intel Rapid Storage Technology app in Windows and turn off any active Optane/RAID volume.\n2. Press Win+R, type `msconfig` > Boot tab > check "Safe boot (Minimal)" > Apply > Restart.\n3. Enter BIOS > switch SATA/Storage from Intel RST/RAID to AHCI (or disable Intel VMD Controller; on laptops press Ctrl+S in BIOS to reveal VMD) > Save & Exit.\n4. Boot into Windows Safe Mode > open `msconfig` > uncheck "Safe boot" > Apply > Restart normally.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-bitlocker-all-drives',
    category: 'Troubleshooting & Intake',
    scenario: 'Disable BitLocker on ALL drives (C: and secondary drives like E:)',
    subtitle: 'Admin PowerShell Disable-BitLocker + manage-bde -status check for Vega/Aventus/Spoofers',
    reply:
      'BitLocker must be fully decrypted on EVERY drive (including secondary drives like E:), not just C:. Open PowerShell as Administrator and run:\n\nDisable-BitLocker -MountPoint "C:"\n(Repeat for any other locked drive letter such as "E:", or temporarily unplug a secondary encrypted drive.)\n\nThen run `manage-bde -status` in Admin CMD to confirm all drives show Fully Decrypted.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-reshade-no-menu',
    category: 'Troubleshooting & Intake',
    scenario: 'Arkancore / Rob Run missing menu (ReShade) & underground ESP (100% scaling)',
    subtitle: 'Remove ReShade completely (even from GTA) and match 1920x1080 at 100% Windows scaling',
    reply:
      'If the cheat loads with no menu, ReShade (even installed for another game like GTA) is the #1 blocker—please uninstall ReShade completely, delete any leftover ReShade files in `steamapps\\common\\Rob Run`, and restart your PC. If ESP appears underground or offset, set both Windows and in-game resolution to 1920x1080 with Windows display scaling at 100%.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-disconnect-mefojk-0x1',
    category: 'Troubleshooting & Intake',
    scenario: 'Disconnect new loader site (mefojk.com) & Error 0x1 : 0x4 bypass fix',
    subtitle: 'Domain moved from cheezit.life to mefojk.com; AV removal + Loader.log for 0x1 : 0x4',
    reply:
      'The Disconnect loader domain moved from cheezit.life to https://mefojk.com/ (log guide: https://mefojk.com/help.html#ref-collecting-logs).\nFor error 0x1 : 0x4 (bypass failure), confirm Defender Control (dControl, password "sordum") is RED, completely uninstall any third-party antivirus (Kaspersky/Norton/Malwarebytes), restart your PC, and if it still happens send `C:\\Users\\Public\\Loader.log` here for the devs.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-kenzo-utc-rome',
    category: 'Troubleshooting & Intake',
    scenario: 'Kenzo stuck loading dependencies / certpin — UTC+1 Rome timezone fix',
    subtitle: 'Dev-confirmed UTC+1 Rome timezone + Sync time + Windscribe VPN fix',
    reply:
      'Per the Kenzo dev team, please set your Windows timezone to **UTC+1 (Rome)**, click **Sync now** in Date & Time settings, make sure Windows Firewall is off, connect to Windscribe VPN, and try injecting again.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-hipay-outage-bridgemont',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'HiPay stuck on "Loading secure card form" / 502 error — use Bridgemont or ZentroPay',
    subtitle: 'No charge occurred if card form failed to load; switch checkout provider',
    reply:
      'HiPay is experiencing a temporary issue right now—if the secure card form never loaded or threw a 502 error, no money left your account (any pending bank hold drops off automatically in 7–14 business days). Click "Choose another payment method" at checkout and pay via **Bridgemont** (card) or **ZentroPay** (crypto, $1 minimum) instead.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-av-trojan-tos-refund',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Antivirus "Trojan" false positive & no-refund / chargeback policy (ToS S10 & S12)',
    subtitle: 'Unsigned kernel loaders trigger AV alerts; delivered digital keys are non-refundable',
    reply:
      'Game loaders are unsigned low-level kernel software, which triggers standard false-positive antivirus warnings—all setup steps are listed publicly on our guides before purchase. Per our Terms of Service (Sections 17 & S10), delivered working digital keys are non-refundable and cannot be swapped. Refunds only apply for non-delivery, an invalid key on our end, or a confirmed unresolvable technical bug (issued to store balance).',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-clean-uninstall-restore',
    category: 'Troubleshooting & Intake',
    scenario: 'Clean uninstall cheat & restore PC Windows security settings back to normal',
    subtitle: 'Delete loaders, re-enable Defender (dControl), reset mitigations, turn Secure Boot/PIN back on',
    reply:
      'To cleanly remove everything and restore your PC security:\n1. Delete all downloaded loader files and empty your Recycle Bin.\n2. Open dControl (password "sordum") as Admin > click "Enable Windows Defender" until green.\n3. Open PowerShell as Admin and run: `Set-ProcessMitigation -System -Reset`\n4. Re-enable Memory Integrity (Core Isolation), Firewall, SmartScreen, Secure Boot (BIOS), and your Windows PIN, then restart your PC.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-robrun-hwid-spoofer',
    category: 'Troubleshooting & Intake',
    scenario: 'Rob Run HWID ban & spoofer status (Serenity built-in vs Arkancore/Disconnect/TitanX)',
    subtitle: 'Clarifies Rob Run HWID bans, Serenity built-in spoofer, Sky Temp/Reported, and TitanX status',
    reply:
      'Rob Run now issues HWID bans. Among our Rob Run products, **Serenity** includes a built-in spoofer (TPM & Secure Boot OFF; if internet drops after spoofing, disable & re-enable your network adapters). **Arkancore** and **Disconnect External** do NOT include a built-in spoofer (Disconnect only has a trace cleaner). For standalone spoofers: **TitanX** is currently not working on Rob Run, **Reported** is experimental, and **Sky Temp** works on free servers (not Veteran). Always uninstall Rob Run with Revo Uninstaller before spoofing.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-enable-minidump-sysdm',
    category: 'Troubleshooting & Intake',
    scenario: 'Enable Windows Minidump when C:\\Windows\\Minidump is empty (sysdm.cpl)',
    subtitle: 'Turn on Small memory dump (256KB) so Windows records BSOD crash files',
    reply:
      'If `C:\\Windows\\Minidump` is empty, enable crash dumps first:\n1. Press Win+R, type `sysdm.cpl`, and press Enter.\n2. Open the **Advanced** tab > click **Settings** under Startup and Recovery.\n3. Under Write debugging information, choose **Small memory dump (256 KB)** (`%SystemRoot%\\Minidump`), click OK, and restart your PC.\n4. Reproduce the crash once, then upload the new `.dmp` file from `C:\\Windows\\Minidump` to https://gofile.io/ or https://mega.io/ and share the link.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-aventus-error52-van216',
    category: 'Troubleshooting & Intake',
    scenario: 'Aventus Error 52 (msconfig Boot / DISM+SFC) & Valorant VAN 216 cooldown',
    subtitle: 'Fixes Aventus Error 52 corrupt boot entry and Valorant VAN 216 launch cooldown',
    reply:
      'For **Aventus Error 52**: press Win+R > `msconfig` > Boot tab and verify your Windows OS entry is listed. If it is blank/corrupt, run Admin CMD:\n`DISM.exe /Online /Cleanup-image /Restorehealth`\n`sfc /scannow`\nRestart and retry (a clean Windows reinstall is needed if the boot partition stays corrupt).\nFor **Valorant VAN 216**: this is a Riot launch cooldown triggered by clicking Play too many times rapidly—wait 10–15 minutes and try again.',
    source: 'Shift Playbook (236-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-titanx-espx1',
    category: 'Troubleshooting & Intake',
    scenario: 'TitanX E-SP-X-1 ("Failed to execute payload in memory") & Win 10/11 Pro check',
    subtitle: 'Full security-off CMD steps, Fast Startup off, and Pro edition requirement for TitanX',
    reply:
      'For TitanX `Failed to execute payload in memory (E-SP-X-1)`:\n1. Confirm you are on **Windows 10 Pro or Windows 11 Pro** (Home edition is unsupported) and check `cheatvault.net/status` for any brief TitanX outage.\n2. Confirm Defender Control (`dControl`, password "sordum") is RED, turn off Core Isolation, SmartScreen, and Firewall, and run these in Admin CMD:\n`bcdedit /set hypervisorlaunchtype off`\n`bcdedit /set hiberbootenabled 0`\n`powercfg /h off`\n3. Restart your PC and run TitanX as Administrator.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-spoofer-no-unban-account',
    category: 'Troubleshooting & Intake',
    scenario: 'Spoofer does not unban a banned game account (new account required)',
    subtitle: 'Clarifies spoofers only change PC HWIDs for a fresh account and seed reuse rules',
    reply:
      'A spoofer cannot unban an already-banned game account—it only spoofs your PC hardware IDs so you can safely play on a **brand-new account** without getting immediately HWID-banned again. You also do not need to regenerate a new spoofer seed every session unless that specific seed gets banned.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-bluescreenview-dmp',
    category: 'Troubleshooting & Intake',
    scenario: 'Ticket chat cannot upload .dmp — use BlueScreenView or Gofile/Mega',
    subtitle: 'Workaround when ticket chat rejects .dmp crash files',
    reply:
      'Our ticket chat only accepts image attachments (not raw `.dmp` files). Please either:\n1. Upload the latest file from `C:\\Windows\\Minidump\\` to https://gofile.io/ or https://mega.nz/ and paste the link here, OR\n2. Open **BlueScreenView** (free tool) and send a screenshot showing the crashing driver listed at the top.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-autoruns-run-key',
    category: 'Troubleshooting & Intake',
    scenario: 'Autoruns Run registry key path (CurrentVersion\\Run) for map memory(0)',
    subtitle: 'Exact Sysinternals Autoruns path plus Task Manager Startup disable before reboot',
    reply:
      'Please follow this exact Autoruns cleanup:\n1. Open Task Manager > Startup apps and disable ALL apps.\n2. Open Sysinternals Autoruns (https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns) > click the **Everything** tab.\n3. Scroll specifically to **`Microsoft\\Windows\\CurrentVersion\\Run`** and untick EVERY app listed under it.\n4. Restart your PC and run the cheat loader FIRST before opening any other app.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-local-account-pin-pass',
    category: 'Troubleshooting & Intake',
    scenario: 'Boot loop / Windows logo freeze — remove PIN + Password & switch to Local Account',
    subtitle: 'Prevents Microsoft account PIN/Hyper-V lockouts before DGReadiness or spoofers',
    reply:
      'To prevent Windows logo freezes or PIN boot loops when disabling VBS/Hyper-V or running a spoofer:\n1. Open Settings > Accounts > Your info and switch from a Microsoft Account to a **Local Account**.\n2. Open Settings > Accounts > Sign-in options and remove **BOTH** your Windows PIN and your Windows Password.\n3. Restart your PC, then retry the VBS tool / spoofer.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-disconnect-0x4-hidden-log',
    category: 'Troubleshooting & Intake',
    scenario: 'Disconnect 0x4 / 0x0 : 0x4 error & show Hidden items for Loader.log',
    subtitle: 'AV/Smart App Control/Core Isolation halt fix and how to reveal hidden Loader.log',
    reply:
      'Error `0x4` / `0x0 : 0x4` means a security layer is blocking the driver:\n1. Confirm Defender Control (`dControl`, password "sordum") is RED, turn OFF Smart App Control & Core Isolation, and completely uninstall Riot Vanguard, FACEIT, and any third-party antivirus.\n2. Restart your PC, redownload the loader, and run it as Administrator.\n3. If it still fails, open `C:\\Users\\Public\\`, enable **Hidden items** (File Explorer > View > Show > Hidden items), and send `Loader.log` here.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-fortnite-disconnect-epic',
    category: 'Troubleshooting & Intake',
    scenario: 'Fortnite Disconnect — "Please Open Epic Games Launcher" (Standard release) & F7 menu',
    subtitle: 'End Task Epic + Run as Admin, verify Standard Fortnite (not Test), and F7 Sonar shortcut',
    reply:
      'For Fortnite Disconnect:\n1. Make sure you have the **standard Fortnite release** installed (NOT the Test/Preview build).\n2. Open Task Manager > End Task on Epic Games Launcher > relaunch **Epic Games Launcher as Administrator**.\n3. Run the custom loader build as Admin, and make sure SteelSeries GG Sonar has `F7` configured so pressing `F7` opens the menu.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-rust-unity6000-il2cpp',
    category: 'Troubleshooting & Intake',
    scenario: 'Rust Unity 6000 / il2cpp / STATUS_ACCESS_VIOLATION crash (NVIDIA App & paging file)',
    subtitle: 'Verify Default Rust branch, remove NVIDIA App DLSS overrides, enable auto paging file',
    reply:
      'For Rust `Unity 6000` / `il2cpp` / `STATUS_ACCESS_VIOLATION` crashes:\n1. Verify Rust game files in Steam and confirm you are on the **Default** branch.\n2. Turn OFF Windows Smart App Control and open **NVIDIA App** to remove any forced graphics/DLSS overrides for Rust.\n3. Press Win+R > `sysdm.cpl` > Advanced > Performance Settings > Advanced > Virtual Memory > check **Automatically manage paging file size for all drives**, click OK, and restart.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-r6-sapphire-login',
    category: 'Troubleshooting & Intake',
    scenario: 'R6 Sapphire login format (username:password — do not register)',
    subtitle: 'Sign in directly with username before ":" and password after ":" from Orders > View',
    reply:
      'For R6 Sapphire, you do **not** need to register a new account. Open **Dashboard > Orders > View** on cheatvault.net—your delivery is formatted as `username:password` (use the part before `:` as your username and the part after `:` as your password to sign in directly). If you see "Installer not available", the product is currently Updating.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-loader-ban-debugger-appeal',
    category: 'Escalations & Software Updates',
    scenario: 'Developer analysis ban (debugger / Cheat Engine / Wireshark / chargeback)',
    subtitle: 'Explains shared dev bans, one-time explanation rule, and permanent repeat bans',
    reply:
      'Developer loader bans are triggered automatically by analysis/debugging tools (such as Cheat Engine, x64dbg, Wireshark, Fiddler, IDA, or Ghidra) or chargebacks/refunded keys, and are shared across developers. If this is your first ban, please clarify every third-party tool running on your PC so we can ask the devs; repeat or confirmed analysis bans are permanent, non-refundable, and buying another key for the same product will not bypass it.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-wallet-nonwithdrawable-delivery',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Store wallet balance cannot be withdrawn & failed delivery auto-refund',
    subtitle: 'Wallet balance is spend-only; failed automatic deliveries auto-refund to store balance',
    reply:
      'CheatVault store wallet balance is **spend-only** and cannot be withdrawn back to a bank account or card. If an order showed "We could not deliver this order", the system automatically refunded the full amount back to your CheatVault store balance—please check your dashboard balance and let us know if it happens again so an admin can look into it.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-comp-timer-no-retroactive',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Compensation timer starts immediately & no retroactive extension on expired keys',
    subtitle: 'Added hours cannot be scheduled around sleep/timezones; free comp keys are non-swappable',
    reply:
      'Any compensation or extended hours added by our admins start counting down **immediately** once applied—we cannot pause or schedule them for a later time or timezone. Free compensation keys are non-refundable and non-swappable, and we also cannot retroactively extend keys that already expired without a support ticket opened while active.',
    source: 'Shift Playbook (275-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-purchase-limit-reached',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Purchase limit reached (max 3–4 items/day & processor daily cap)',
    subtitle: 'Explains store daily checkout cap, processor deposit limits, and pending bank holds',
    reply:
      'The "Purchase limit reached" message happens when you hit the daily checkout limit (max 3–4 items per day) or a payment processor daily deposit limit/pending attempt hold. Please wait about 1.5 hours, try again tomorrow, or try a different card. Any pending payment attempts do not need manual cancellation—your bank automatically releases temporary holds within 5–14 business days.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-disconnect-0x3-runtimes',
    category: 'Troubleshooting & Intake',
    scenario: 'Disconnect Loader Processor Failure — Initial Response: 0x3 (3)',
    subtitle: 'Missing Visual C++ / DirectX runtimes & Windows Update after fresh Windows format',
    reply:
      'Error `Loader Processor Failure — Initial Response: 0x3 (3)` means required Windows runtimes are missing (very common right after formatting Windows):\n1. Install the latest **Visual C++ Redistributables (x64 & x86)** and **DirectX End-User Runtime**.\n2. Run **Windows Update** until up to date.\n3. Restart your PC and run the Disconnect loader as Administrator.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-disconnect-0x0-isp',
    category: 'Troubleshooting & Intake',
    scenario: 'Disconnect Loader Processor Failure — Initial Response: 0x0 (ISP / Firewall / VPN)',
    subtitle: 'ISP security filter, router block, or Firewall blocking loader connection',
    reply:
      'Error `Loader Processor Failure — Initial Response: 0x0` means your network/ISP or Firewall is blocking the loader connection:\n1. Turn OFF all **Windows Firewall** profiles (Domain, Private, Public) and disable any ISP router/app security filter.\n2. Connect to **ProtonVPN** or **Windscribe** (try a different server region if needed).\n3. Restart the loader as Administrator.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-sky-app-failed-init',
    category: 'Troubleshooting & Intake',
    scenario: 'Sky Temp "Application failed to initialize" (Firewall + Exploit Protection OFF)',
    subtitle: 'Disable all Firewall profiles & Exploit Protection, run install_requirements.bat, grab log.log',
    reply:
      'For Sky Temp `"Application failed to initialize. Please close any interfering software"`:\n1. Even on a fresh Windows install, turn OFF **ALL Windows Firewall profiles** AND turn OFF **ALL Exploit Protection settings** (in addition to Defender RED, Core Isolation OFF, and VDBL OFF).\n2. Right-click `install_requirements.bat` and **Run as Administrator**, then restart your PC.\n3. If it still fails, send `data/logs/log.log` from your Sky Temp folder so we can review it.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-sky-unspoof-renamed',
    category: 'Troubleshooting & Intake',
    scenario: 'Sky Temp loader renamed itself / how to unspoof (simple PC restart)',
    subtitle: 'Random .exe rename & 60s auto-close are normal; restarting PC restores original HWIDs',
    reply:
      'No worries—the Sky Temp loader automatically renames its `.exe` to a random filename after each run (it did not uninstall itself) and closes automatically after 60 seconds of inactivity. Whenever you want to unspoof and return to your original hardware serials, simply **restart your PC**.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-titanx-code97-checker',
    category: 'Troubleshooting & Intake',
    scenario: 'TitanX Error #97 (Local Account + PIN) & TitanX System Checker (VT-d / VMD)',
    subtitle: 'Run titanx.info checker (VT-d/IOMMU & VMD/RAID OFF) and switch to Local Windows Account',
    reply:
      'For TitanX `Error #97` / `"invalid memory access"` / `Code #62`:\n1. Switch Windows to a **Local Account** (`Settings > Accounts > Your info > Sign in with a local account instead`), remove your Windows PIN, install `vc_redist.x64.exe`, and turn OFF Firewall + Exploit Protection.\n2. Run the official TitanX System Checker (`https://titanx.info/api/download/checker`) and confirm **Intel VT-d / AMD-Vi (IOMMU)** is DISABLED in BIOS and **Intel VMD / AMD RAID** is OFF.\n3. For `Code #62`, close disk monitors (like CrystalDiskInfo), disable Startup apps, restart, and retry.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-titanx-0xc00000ba',
    category: 'Troubleshooting & Intake',
    scenario: 'TitanX 0xc00000ba (spf.exe unable to start — .NET 9.0, VC++, DirectX, folder path)',
    subtitle: 'Install .NET 9.0 Runtime + VC++ + DirectX, confirm Win 10/11 Pro, extract to clean folder',
    reply:
      'For TitanX error `0xc00000ba` (`spf.exe` unable to start):\n1. Confirm you are on **Windows 10 Pro or Windows 11 Pro** (Home and Education editions are unsupported).\n2. Install **.NET 9.0 Runtime**, **Visual C++ Redistributables (x64 & x86)**, and **DirectX Runtime**.\n3. Extract the loader cleanly into a normal local folder (e.g. `C:\\TitanX`), restart your PC, and run as Administrator.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-serenity-env-info-6',
    category: 'Troubleshooting & Intake',
    scenario: 'Serenity "Failed to obtain environment info(6)" & "fail to init spoofer(0x4)"',
    subtitle: 'Check WMIC serials, uninstall Malwarebytes, load cheat FIRST, or disable built-in spoofer on RAID',
    reply:
      'For Serenity `Failed to obtain environment info(6)`:\n1. Always load the **cheat FIRST** before any external spoofer, and completely uninstall **Malwarebytes**.\n2. Open Command Prompt as Admin and check if your serials return cleanly:\n`wmic diskdrive get Caption, SerialNumber`\n`wmic baseboard get SerialNumber`\n3. If you see `fail to init spoofer(0x4)` / Intel Rapid Storage Technology, your drives are in RAID mode—either turn OFF Serenity\'s built-in spoofer (if not needed) or switch RAID to AHCI using the Safe-Boot method.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-cfg-per-program-override',
    category: 'Troubleshooting & Intake',
    scenario: 'Control Flow Guard (CFG) still active — per-program Exploit Protection override',
    subtitle: 'Add loader_serenity.exe in Exploit protection > Program settings when system toggle sticks',
    reply:
      'If Control Flow Guard (CFG) still shows active after disabling it globally:\n1. Open **Windows Security > App & browser control > Exploit protection settings > Program settings**.\n2. Click **Add program to customize > Add by program name** and enter `loader_serenity.exe` (or your loader filename).\n3. Override all protections to **OFF**, click Apply, and restart your PC.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-robrun-private-inject-flow',
    category: 'Troubleshooting & Intake',
    scenario: 'Rob Run Private External — Auto vs Manual injection & built-in spoofer prompt (N)',
    subtitle: 'Answer N to "already spoofed?" to enable built-in emulator; let first inject auto-restart',
    reply:
      'For **Rob Run Private External**:\n1. Press `2` on first launch to register your loader account. When prompted `"Are you already spoofed?"`, answer **`N`** so the built-in HWID emulator turns ON (`spoofer: N`, `auto injection: Y`, `hwid emulator: Y`).\n2. Let the loader **auto-restart** your PC automatically (do NOT reboot manually). With Auto Injection = `Y`, launch the game directly after reboot; with Manual (`N`), run the loader once more before opening the game.\n3. For boot loops / `"Failed to get boot directory"`, confirm **UEFI BIOS** (not Legacy), **Hyper-V ON**, turn OFF Windows 11 **Optimizations for windowed games**, and uninstall ACE / Denuvo / Elytra / Malwarebytes.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-spectrum-0kb-vpn',
    category: 'Troubleshooting & Intake',
    scenario: 'PUBG Spectrum 0KB file size ("This app can\'t run on your PC") & "hijacked" fix',
    subtitle: 'Connect VPN only while running first loader so second loader downloads >0KB; close conflicting apps',
    reply:
      'For PUBG Spectrum:\n1. If you see `"This app can\'t run on your PC"`, check the downloaded loader\'s file size—if it is **0 KB**, your ISP blocked the server download. Delete all Spectrum files, restart your PC, and connect **ProtonVPN** or **Windscribe** *only* while running the first loader so the random-named loader downloads above 0 KB.\n2. If you see `"hijacked"`, close FiveM, Cheat Engine, Medal, WeMod, Badlion Client, and Bonjour, verify Secure Boot is OFF, and retry.',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-reseller-program-300',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Software Reseller Program ($300 initial deposit, $50 top-ups, 50% starting discount)',
    subtitle: 'Covers 60+ products, no minimum member count, requires working store & own customer support',
    reply:
      'Our **Software Reseller Program** requires a **$300 initial deposit** (with $50 minimum top-ups afterward) and gives you a **50% starting discount** across 60+ products (Bridgemont card & ZentroPay crypto supported). There is no minimum member count, but you do need a working website or Discord store and the ability to support your own customers. You can apply via `cheatvault.net/reseller` or the software-reselling channel in Discord (for NFA reselling, DM `Cheatvault_staff`).',
    source: 'Shift Playbook (288-Ticket Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-spf-0007-nvidia',
    category: 'Troubleshooting & Intake',
    scenario: 'Spoofer SPF-0007 (NVIDIA graphics driver check could not complete)',
    subtitle: 'Hypervisor mode OFF in loader + Admin CMD, clean NVIDIA reinstall/rollback, disable iGPU on laptops',
    reply:
      'For support code `SPF-0007` (NVIDIA graphics driver check could not complete):\n1. Turn **Hypervisor mode OFF** inside the loader settings and run `bcdedit /set hypervisorlaunchtype off` in Admin CMD.\n2. Perform a **clean reinstall or rollback** of your NVIDIA graphics driver.\n3. If you are on a gaming laptop (or have integrated graphics enabled), also try disabling the integrated graphics driver in Device Manager, restart your PC, and retry.',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-spf-fs-pc-restart',
    category: 'Troubleshooting & Intake',
    scenario: 'Spoofer SPF-FS / PC-RESTART (Start > Restart, not Shut down) & missing symbols',
    subtitle: 'Fast Startup hibernate trap fix, sfc /scannow after Revo clean, and recent Windows Update mismatch',
    reply:
      'For `PC-RESTART` / `SPF-FS`:\n1. Windows Fast Startup makes "Shut down" hibernate instead of truly restarting—always click **Start > Restart** (never Shut down), then run the loader as Administrator.\n2. If you hit a blue screen after a Revo clean, run `sfc /scannow` in Admin CMD and restart.\n3. If you see `"Failed to fetch required system symbols"`, uninstall your most recent Windows Update or send your license key + error screenshot so we can escalate it to the spoofer devs.',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-ac-faceit-killer',
    category: 'Troubleshooting & Intake',
    scenario: 'AC-FACEIT ("FACEIT Anti-Cheat is running") service killer & folder check',
    subtitle: 'Uninstall all FACEIT entries, check leftover Program Files folders, kill EAC/FACEIT/Vanguard services',
    reply:
      'For `AC-FACEIT` (`FACEIT Anti-Cheat is running`):\n1. Uninstall every **FACEIT** entry in Windows Settings > Apps and check `Program Files` for any leftover FACEIT folders.\n2. Open Command Prompt **as Administrator** and run:\n`taskkill /F /IM EasyAntiCheat.exe & taskkill /F /IM EasyAntiCheat_EOS.exe`\n`sc stop faceit & sc stop vgk & sc stop EasyAntiCheat & sc stop EasyAntiCheat_EOS`\n3. Click **Start > Restart** and retry the loader as Administrator.',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-cln01-bitlocker-revo',
    category: 'Troubleshooting & Intake',
    scenario: 'CLN-01 BitLocker encrypted volume & manual Revo clean (cleaner stuck at 0%)',
    subtitle: 'Save BitLocker recovery key before decrypting C:; skip stuck 0% cleaner and Revo-clean game + Steam',
    reply:
      'For `CLN-01` or the cleaner hanging at `0%`:\n1. **If you see an encrypted volume warning:** Back up your BitLocker recovery key at `account.microsoft.com/devices/recoverykey` and remove your Windows PIN first, then turn OFF Device Encryption / BitLocker on `C:`, wait for full decryption, and restart.\n2. **If the cleaner stays stuck at 0%:** Skip the built-in Clean button and clean manually—uninstall **both the game and Steam** with **Revo Uninstaller**, empty your Recycle Bin, restart your PC, redownload the game, load your cheat FIRST, then Spoof.',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-sky-perm-7day-hwid-reboot',
    category: 'Troubleshooting & Intake',
    scenario: 'Double-reboot trick after temp spoofer (save HWID resets) & Sky Perm 7-day key validity',
    subtitle: 'Restart PC 2–3 times to clear leftover temp-spoofer HWID; Sky Perm license key stays valid 7 days',
    reply:
      'If you see **HWID Mismatch** right after using a temporary spoofer, always load the **cheat FIRST** (before spoofing), and try **restarting your PC 2–3 times**—that clears leftover spoofed values cleanly without burning one of your HWID resets.\n*(Note for **Sky Perm Spoofer**: Sky Perm is a one-time permanent spoof, and its license key remains active in the loader for **7 days**.)*',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-robrun-private-e113-hv',
    category: 'Troubleshooting & Intake',
    scenario: 'Rob Run Private External [E113] memory & Hyper-V auto + VBS-off freeze fix',
    subtitle: 'Fresh boot for [E113] memory error; Admin PowerShell VBS/HVCI off + hypervisorlaunchtype auto for freezes',
    reply:
      'For **Rob Run Private External** `[E113]` or freezes/crashes:\n1. `[E113]` means Windows couldn\'t free enough memory—close other apps, disable all Task Manager > Startup apps, turn off Discord & Steam overlays, and retry on a fresh restart (if it persists, tell us your RAM amount).\n2. For crashes/freezes, run in **Admin PowerShell** then restart:\n`reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v EnableVirtualizationBasedSecurity /t REG_DWORD /d 0 /f`\n`reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard\\Scenarios\\HypervisorEnforcedCodeIntegrity" /v Enabled /t REG_DWORD /d 0 /f`\n`bcdedit /set hypervisorlaunchtype auto`\n`bcdedit /set vsmlaunchtype off`',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-robrun-private-menu-civilians',
    category: 'Troubleshooting & Intake',
    scenario: 'Rob Run Private External menu (Insert), Target Civilians, no configs & roulette past-only',
    subtitle: 'Insert/Delete menu key (not rebindable), Target Civilians for NPCs, Neck bone, no noclip/config import',
    reply:
      'Quick tips for **Rob Run Private External**:\n• **Menu key:** Press `Insert` (or `Delete`)—the menu key cannot be rebound.\n• **Aimbot not locking NPCs:** Enable **Target Civilians** in the menu (we recommend aiming at **Neck** with 30–50 distance).\n• **Configs & Features:** There is no config file import/export; Roulette Predictor only displays **past** winning numbers (not future spins), and no Rob Run cheat includes noclip or door-opening.',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-krush-exit1-code12-login',
    category: 'Troubleshooting & Intake',
    scenario: 'Krush / Kenzo console login (1/2/R), exit code 1 legacy check & Injection failed (code: 12)',
    subtitle: 'Press 2 to login (redeem R once); run legacy loader in C:\\ + ProtonVPN for exit code 1; disable TPM for code 12',
    reply:
      'For **Krush / Kenzo Internal** (formerly Internal Pro):\n1. **Console login:** Press `1` to Register, `R` to Redeem your key **once**, then always press `2` to Login (if it says already redeemed, just press `2`).\n2. **`exit code 1`:** Confirm status is Undetected and dControl is RED, then move a fresh **legacy loader** into `C:\\` and run as Admin with **ProtonVPN** connected so it displays the exact message.\n3. **`Injection failed (code: 12 / 8)`:** Disable **TPM 2.0** in BIOS (or via Admin CMD after removing your PIN) and uninstall FACEIT / Vanguard / 3rd-party AV.',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-krush-vbs-bsod-0x1a',
    category: 'Troubleshooting & Intake',
    scenario: 'Krush / Kenzo MEMORY_MANAGEMENT (0x1a) / PFN_LIST_CORRUPT (0x4e) / HYPERVISOR_ERROR (0x20001)',
    subtitle: 'VBS still Running in msinfo32 even when Memory Integrity shows OFF — remove PIN then run disable-vbs.zip',
    reply:
      'BSODs like `MEMORY_MANAGEMENT (0x1a)`, `PFN_LIST_CORRUPT (0x4e)` on `ntoskrnl.exe`, or `HYPERVISOR_ERROR (0x20001)` at injection mean **Virtualization-based security (VBS)** is still Running in `msinfo32` (even if Core Isolation Memory Integrity already shows OFF):\n1. Remove your **Windows PIN** first to avoid login lockout.\n2. Run `disable-vbs.zip` as Administrator and restart your PC.\n3. Re-check `msinfo32` to confirm Virtualization-based security says **Not enabled**, then retry.',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-unlockall-stage-seed',
    category: 'Troubleshooting & Intake',
    scenario: 'Unlock All "[finder] FAIL stage=seed mode=none" & ROB RUN_Data Steam Admin fix',
    subtitle: 'Disable all Exploit & Reputation-based Protection before escalating stage=seed; run Steam as Admin for ROB RUN_Data',
    reply:
      '• For **Unlock All `[finder] FAIL stage=seed mode=none`**: Turn OFF every toggle under **Exploit protection** and **Reputation-based protection (SmartScreen)**, restart your PC, and if it still fails send a screenshot of the error + your security tabs so we can escalate it to the Unlock All team (lost time is added back once resolved).\n• For **`ROB RUN_Data folder not found`**: Verify Rob Run game files in Steam and **run Steam as Administrator**.',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-skynox-payments-stuck-checkout',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Skynox payment methods (Card/Crypto only), stuck checkout & no manual key freezing',
    subtitle: 'Stripe/Bridgemont card & ZentroPay crypto only (no PayPal/Paysafecard/CashApp/Apple Pay); wallet refund on failed delivery',
    reply:
      '• **Payment methods:** We accept **Card (Stripe / Bridgemont)** and **Crypto (ZentroPay, $5 min top-up)**—we do not accept PayPal, Paysafecard, CashApp, or Apple Pay buttons (you can type your card number directly into Stripe).\n• **Failed delivery / stuck checkout:** If an item went out of stock mid-checkout, your payment is automatically refunded to your **store wallet balance**. If you see `"another checkout is already in progress"`, let us know and an admin will clear it.\n• **Key freezing:** We cannot manually freeze keys on request; time only pauses/compensates automatically during official Updating status.',
    source: 'Shift Playbook (236-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-m407-0x1003-e101-fixbat',
    category: 'Troubleshooting & Intake',
    scenario: 'Rob Run Private [M407] 0x220000c0 / 0x1003, [E101] & robrun-fix.bat',
    subtitle: 'VDBL off + clean C:\\ loader for [M407]; ProtonVPN/hotspot + robrun-fix.bat for [E101] & Gofile rate-limit',
    reply:
      '• **For `[M407] driver_entry returned 0x220000c0` / `0x1003`:** Open Admin CMD and run:\n`reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\CI\\Config /v VulnerableDriverBlocklistEnable /t REG_DWORD /d 0 /f`\nThen disable all Startup apps, delete old loaders, empty Recycle Bin, restart PC, move a fresh loader to `C:\\`, and run as Admin.\n• **For `[E101] download failed` (0 bytes / Session expired):** Connect **ProtonVPN** (free, UDP) or mobile hotspot, disable AV HTTPS/SSL scanning, and run `robrun-fix.bat` from the guide (also close Steam completely if prompted about Steam Protected Game Launcher). If Gofile rate-limits your download, use VPN *only* to download then disconnect before running.',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-lootybay-instaloot-radar-removed',
    category: 'Troubleshooting & Intake',
    scenario: 'Rob Run Looty Bay ESP, removed Instant Loot / Radar & Roulette after ball drop',
    subtitle: 'Private External ESP loads in Looty Bay (not lobby); Instant Loot & Radar removed by devs due to EAC',
    reply:
      'Quick Rob Run notes:\n• **ESP not showing in lobby:** Rob Run Private External ESP does not appear in the lobby—drive into **Looty Bay** and ESP/visuals will load (full map ESP is supported).\n• **Instant Loot / Radar / Show Loot:** Radar was removed by devs, and **Instant Loot / Auto Search** were disabled/removed due to recent EAC detections (restart your game if an exploit stayed active after toggling it off; **Show Loot** also carries high ban risk).\n• **Roulette Predictor:** Only displays the number **after the ball drops** (no winning advantage).',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-matrix-0x13-5a04-60s',
    category: 'Troubleshooting & Intake',
    scenario: 'Matrix load failed [0x13] code=0x5A04 / st=0xC0000603 & 10s countdown / 60s window',
    subtitle: 'Disable Vulnerable Driver Blocklist + uninstall Kaspersky/3rd-party AV; open game within 60s after 10s close',
    reply:
      '• **For Matrix `load failed [0x13] code=0x5A04` / `[0x21]` / `st=0xC0000603`:** Disable Vulnerable Driver Blocklist in Admin CMD:\n`reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\CI\\Config /v VulnerableDriverBlocklistEnable /t REG_DWORD /d 0 /f`\nCompletely uninstall **Kaspersky** or any 3rd-party antivirus (even if paused/never opened), restart your PC, and run as Admin.\n• **Loader closing after 10 seconds:** That countdown (`closing in 10...`) is normal—just launch Rob Run from Steam within **60 seconds** after pressing Start.',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-matrix-aimbot-target-civil',
    category: 'Troubleshooting & Intake',
    scenario: 'Matrix aimbot not locking (equip weapon, Target Civil & hold aim key)',
    subtitle: 'Must equip a weapon, enable Target Civil under Aimbot gear icon, and HOLD the bound aimbot key',
    reply:
      'To get **Matrix Aimbot** locking properly:\n1. Make sure you have a **weapon equipped**.\n2. Open the menu > **Aimbot** > click the **gear icon** > enable **Target Civil**.\n3. Bind an Aimbot key and **HOLD** that key while aiming (Matrix aimbot is hold-to-aim, not toggle).',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-vbs-off-keep-hyperv',
    category: 'Troubleshooting & Intake',
    scenario: 'Turn VBS OFF while keeping Hyper-V ON (do not touch optionalfeatures)',
    subtitle: 'Core Isolation Memory Integrity OFF + DeviceGuard reg keys keep Hyper-V active for Hyper-V cheats',
    reply:
      'To disable **VBS** while **keeping Hyper-V enabled** (for products like Rob Run Private External):\n1. Do **NOT** uncheck Hyper-V in `optionalfeatures`.\n2. Turn **Memory Integrity OFF** in Windows Security > Core Isolation.\n3. Run these two commands in Admin CMD, then restart:\n`reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v EnableVirtualizationBasedSecurity /t REG_DWORD /d 0 /f`\n`reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard\\Scenarios\\HypervisorEnforcedCodeIntegrity" /v Enabled /t REG_DWORD /d 0 /f`\n*(For non-Hyper-V cheats showing VT-x unavailable, also untick Windows Sandbox & Windows Hypervisor Platform in `optionalfeatures`.)*',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-sky-disks-step-vendor-driver',
    category: 'Troubleshooting & Intake',
    scenario: 'Sky Temp "Disks step fails" (uninstall custom RST/VMD/RAID; keep 4 MS controllers)',
    subtitle: 'Only remove vendor storage drivers/VMD in BIOS; never uninstall the 4 standard Microsoft controllers',
    reply:
      'For Sky Temp **`Disks step fails` ("managed by a custom vendor driver")**:\n1. Open **Device Manager > Storage controllers**—do **NOT** uninstall the 4 Microsoft controllers (`Storage Spaces`, `Standard NVM Express`, `VHD Loopback`, `Standard SATA AHCI`).\n2. Uninstall ONLY custom vendor RAID / Intel RST / VMD / Optane controllers & apps (tick *Delete driver software*), or disable **Intel VMD / RST** in BIOS, then restart.\n3. If Sky gives a `LOG1:...` encrypted log or persistent EAC kicks after 24h, send the full `LOG1:` text + `data/logs/log.log`, and disable WLAN/Bluetooth adapters in `ncpa.cpl`.',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-sky-perm-16gb-wmi-warp-winre',
    category: 'Troubleshooting & Intake',
    scenario: 'Sky Perm 16GB USB / WMI / older BIOS fix & Cloudflare WARP WinRE recovery',
    subtitle: '16GB+ USB recommended for Sky Perm; check WMI service / older BIOS; WinRE Shift+Restart recovers WARP brick',
    reply:
      '• **Sky Perm Spoofer tips:** Use at least a **16 GB USB** flash drive for the Windows reinstall. If `msinfo32` fails to show motherboard serials after spoofing, check `services.msc` -> **Windows Management Instrumentation (WMI)** is Running/Automatic; if motherboard serials still won\'t change, flashing an **older BIOS version** resolves it (Sky Perm also saves originals for Revert HWID).\n• **Lost Wi-Fi & Ethernet after Cloudflare WARP + Spoofer:** Hold **`Shift` while clicking Start > Restart** -> **Troubleshoot > System Restore**, and uninstall Cloudflare WARP (use **ProtonVPN** or **Windscribe** instead). *(Note: No store spoofer currently supports Rob Run Veteran servers.)*',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-krush-cleaner-n-toomany-accounts',
    category: 'Troubleshooting & Intake',
    scenario: 'Krush trace cleaner N prompt, "too many accounts created" & AI 10-reset cap',
    subtitle: 'Press N on Krush cleaner unless banned (verify Steam files if clicked Y); AI 10-reset cap allows manual review',
    reply:
      '• **Krush cleaner prompt (`clean traces of your account?`):** Press **`N`** unless you were just banned—running it deletes some Rob Run game files (just run **Verify integrity of game files** in Steam to restore them).\n• **`Too many accounts created on this device`:** Wait 24 hours (your key timer has NOT started yet), or share your order details so staff can help you log in without registering again.\n• **10/10 HWID reset cap:** The 10-reset limit only applies to automatic AI resets—a human agent can still manually review your ticket (just make sure you try injecting first so HWID Mismatch registers).',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-key-timer-activation-5min-502',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'When key timer starts (on activation), $5 minimum deposit & checkout 502',
    subtitle: 'Countdown starts only when redeemed in loader; $5 min deposit prevents ZentroPay invalid QR; 502 fallback',
    reply:
      '• **When does my key timer start?** Only when you **activate/redeem the key in the loader**—not at purchase—so an unused key can safely wait during updates (once activated, time runs continuously).\n• **Minimum deposit ($5) / `invalid QR code`:** Store balance deposits require a **$5 minimum** (amounts under $5 cause an invalid QR error on ZentroPay crypto, and we cannot add missing cents).\n• **Error `502` / Pay menu won\'t open:** Disable pop-up blockers, connect **ProtonVPN** or **Windscribe** (never WARP), and try Card (Bridgemont) vs Crypto (ZentroPay)—let us know if `502` persists so an admin can check.',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
  {
    id: 'qr-panel-reseller-key-no-zip-admin-tweaked-os',
    category: 'Billing, Payments & Reseller Inquiries',
    scenario: 'Keys bought from external sellers, extract ZIP for Run as Admin & tweaked OS',
    subtitle: 'Support covers direct store orders only; extract ZIP to see Run as Admin; stripped/tweaked OS unsupported',
    reply:
      '• **Keys bought from external sellers / friends:** We can only provide support and HWID resets for orders purchased directly on our store (keys from third-party sellers must go through that seller; friend purchases require the original buyer / order proof).\n• **No "Run as administrator" option:** You are opening the file inside the `.zip` archive—extract all files with **WinRAR** or **7-Zip** into a regular folder first.\n• **Tweaked / de-bloated Windows:** Stripped OS builds with Windows Security removed count as unsupported custom Windows installs (non-refundable). *(Tip: On mobile, rotate your phone sideways to see the `View` button in Dashboard > Orders.)*',
    source: 'Shift Playbook (395-Ticket Skynox Corpus)',
    isBuiltIn: true,
  },
];
