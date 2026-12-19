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
];
