param(
  [switch]$Silent
)

$ErrorActionPreference = 'SilentlyContinue'
$targetDir = $PSScriptRoot

# Stop any running DevLaunch server before removing files
$pidFile = Join-Path $env:LOCALAPPDATA 'DevLaunch\server.pid'
if (Test-Path $pidFile) {
  $oldPid = (Get-Content $pidFile -Raw).Trim()
  if ($oldPid -match '^\d+$') {
    Stop-Process -Id ([int]$oldPid) -Force
    Start-Sleep -Milliseconds 300
  }
  Remove-Item $pidFile -Force
}

Remove-Item (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DevLaunch.lnk') -Force
Remove-Item (Join-Path $env:USERPROFILE 'Desktop\DevLaunch.lnk') -Force
Remove-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch' -Recurse -Force

if (-not $Silent) {
  Write-Host 'DevLaunch application, shortcuts, and registry entries removed.'
  Write-Host 'Your SQLite database and settings in %LOCALAPPDATA%\DevLaunch were preserved.'
}

Start-Process cmd.exe -ArgumentList "/c timeout /t 2 >nul & rmdir /s /q `"$targetDir`"" -WindowStyle Hidden
