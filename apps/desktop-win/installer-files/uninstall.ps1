param(
  [switch]$Silent
)

$ErrorActionPreference = 'SilentlyContinue'
# Windows reuses process IDs, so only stop the recorded PID if it really is the DevLaunch server.
function Stop-DevLaunchServer([string]$PidFile) {
  if (-not (Test-Path $PidFile)) { return }
  $recorded = "$(Get-Content $PidFile -Raw)".Trim()
  if ($recorded -notmatch '^\d+$') { return }
  $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $recorded" -ErrorAction SilentlyContinue
  if ($proc -and $proc.Name -eq 'node.exe' -and "$($proc.CommandLine)" -like '*assets\server\index.js*') {
    Stop-Process -Id ([int]$recorded) -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 500
  }
}

$targetDir = $PSScriptRoot

# Stop any running DevLaunch server before removing files
$pidFile = Join-Path $env:LOCALAPPDATA 'DevLaunch\server.pid'
Stop-DevLaunchServer $pidFile
Remove-Item $pidFile -Force

Remove-Item (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DevLaunch.lnk') -Force
Remove-Item (Join-Path $env:USERPROFILE 'Desktop\DevLaunch.lnk') -Force
Remove-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch' -Recurse -Force

if (-not $Silent) {
  Write-Host 'DevLaunch application, shortcuts, and registry entries removed.'
  Write-Host 'Your SQLite database and settings in %LOCALAPPDATA%\DevLaunch were preserved.'
}

Start-Process cmd.exe -ArgumentList "/c timeout /t 2 >nul & rmdir /s /q `"$targetDir`"" -WindowStyle Hidden
