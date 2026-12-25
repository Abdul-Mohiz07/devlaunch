# Shows what DevLaunch has running and installed. Changes nothing except its own log in C:\Results.
$ErrorActionPreference = 'SilentlyContinue'
if ($env:USERNAME -ne 'WDAGUtilityAccount') {
  Write-Host 'Stopped: this tool only runs inside Windows Sandbox. Nothing was changed.' -ForegroundColor Red
  exit 1
}

$data = Join-Path $env:LOCALAPPDATA 'DevLaunch'
$app = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch'
$processes = @(Get-CimInstance Win32_Process)
$servers = @($processes | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -like '*assets\server\index.js*' })
$launchers = @($processes | Where-Object { $_.Name -eq 'powershell.exe' -and $_.CommandLine -like '*launch-desktop.ps1*' })
$edge = @($processes | Where-Object { $_.Name -eq 'msedge.exe' -and $_.CommandLine -like '*--app=http://127.0.0.1:*' })
$windows = @(Get-Process msedge | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like '*DevLaunch*' })
$session = @('server.pid', 'active-url.txt') | Where-Object { Test-Path (Join-Path $data $_) }
$shortcuts = @(
  (Join-Path ([Environment]::GetFolderPath('Desktop')) 'DevLaunch.lnk')
  (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DevLaunch.lnk')
) | Where-Object { Test-Path $_ }
$database = Get-Item (Join-Path $data 'devlaunch.db')

$lines = @(
  "DevLaunch state at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
  "Installed version : $(if ($app) { $app.DisplayVersion } else { 'not installed' })"
  "Install folder    : $(if ($app) { $app.InstallLocation } else { '-' })"
  "Shortcuts         : $(if ($shortcuts) { $shortcuts -join '; ' } else { 'none' })"
  "Servers running   : $($servers.Count)"
  "Launchers running : $($launchers.Count)"
  "DevLaunch windows : $($windows.Count)$(if ($edge) { ' (Edge app mode)' })"
  "Session files     : $(if ($session) { $session -join ', ' } else { 'none' })"
  "Database          : $(if ($database) { "$($database.FullName), $($database.Length) bytes" } else { 'none' })"
)
if (Test-Path 'C:\DevLaunchTest\My Projects') {
  $lines += 'Files in C:\DevLaunchTest\My Projects (first two levels):'
  $lines += Get-ChildItem 'C:\DevLaunchTest\My Projects' -Recurse -Depth 1 -Force | ForEach-Object { "  $($_.FullName.Substring(29))" }
}
$lines
if (Test-Path 'C:\Results') { Add-Content 'C:\Results\state-log.txt' ($lines + '') }
