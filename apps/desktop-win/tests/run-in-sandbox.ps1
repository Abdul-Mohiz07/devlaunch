# Runs windows-validation.ps1 inside Windows Sandbox: a clean, temporary Windows that is thrown away afterwards.
# This PC is not changed. The sandbox sees the installers and tests read-only, and has no network.
$ErrorActionPreference = 'Stop'
$app = Split-Path $PSScriptRoot -Parent
$root = Split-Path (Split-Path $app -Parent) -Parent
$version = (Get-Content (Join-Path $root 'package.json') -Raw | ConvertFrom-Json).version
$installers = Join-Path $app 'dist-installer'
$setup = "DevLaunch-Setup-$version.exe"
if (-not (Test-Path (Join-Path $installers $setup))) { throw "$setup was not found. Build it first with: npm run dist:win" }
$sandbox = Join-Path $env:WINDIR 'System32\WindowsSandbox.exe'
if (-not (Test-Path $sandbox)) {
  throw 'Windows Sandbox is not turned on. It needs Windows 10/11 Pro, Enterprise or Education: open "Turn Windows features on or off", tick Windows Sandbox and restart. On Windows Home, use a virtual machine (see docs/WINDOWS_VALIDATION.md).'
}
$results = Join-Path $root 'windows-test-results'
New-Item -ItemType Directory -Force $results | Out-Null
$report = Join-Path $results 'windows-validation.md'
$started = Get-Date

$old = 'DevLaunch-Setup-1.0.0.exe'
$oldArgument = if (Test-Path (Join-Path $installers $old)) { "-OldInstaller C:\installers\$old" } else { '' }
$command = "powershell.exe -NoExit -ExecutionPolicy Bypass -File C:\tests\windows-validation.ps1 -Installer C:\installers\$setup $oldArgument -ResultDir C:\results"
$folder = { param($HostPath, $Inside, $ReadOnly) "<MappedFolder><HostFolder>$([System.Security.SecurityElement]::Escape($HostPath))</HostFolder><SandboxFolder>$Inside</SandboxFolder><ReadOnly>$ReadOnly</ReadOnly></MappedFolder>" }
$config = "<Configuration><Networking>Disable</Networking><ClipboardRedirection>Disable</ClipboardRedirection><MappedFolders>" +
  (& $folder $installers 'C:\installers' 'true') + (& $folder $PSScriptRoot 'C:\tests' 'true') + (& $folder $results 'C:\results' 'false') +
  "</MappedFolders><LogonCommand><Command>cmd.exe /c start $command</Command></LogonCommand></Configuration>"
$wsb = Join-Path $results 'devlaunch-validation.wsb'
Set-Content $wsb $config -Encoding UTF8
Start-Process $sandbox -ArgumentList "`"$wsb`""

Write-Host 'Windows Sandbox is starting. The tests take a few minutes. Leave its window open.'
for ($i = 0; $i -lt 180; $i++) {
  Start-Sleep -Seconds 5
  if ((Test-Path $report) -and (Get-Item $report).LastWriteTime -gt $started) {
    Get-Content $report
    Write-Host "`nSaved in $results. You can close Windows Sandbox now."
    exit 0
  }
}
throw "No report after 15 minutes. Look at the window inside Windows Sandbox for the reason."
