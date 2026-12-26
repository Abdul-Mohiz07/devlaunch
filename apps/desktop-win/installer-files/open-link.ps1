# Handles devlaunch: links from notifications. Any website can open such a link, so only a few fixed forms are accepted.
param([string]$Link = '')
$ErrorActionPreference = 'Stop'

function Read-DevLaunchLink([string]$Text) {
  # Windows may add a slash after the first word
  if ($Text -cmatch '^devlaunch://open/?$') { return @{ Action = 'open'; Page = '' } }
  if ($Text -cmatch '^devlaunch://continue/([a-z0-9-]{1,60}(/[a-z0-9-]{1,60})?)/?$') { return @{ Action = 'open'; Page = "learn/$($Matches[1])" } }
  if ($Text -cmatch '^devlaunch://(snooze|disable)/?\?n=([0-9a-f]{32})$') { return @{ Action = $Matches[1]; Nonce = $Matches[2] } }
  $null
}

$request = Read-DevLaunchLink $Link
if (-not $request) { exit 1 }
if ($request.Action -eq 'open') {
  $launcher = Join-Path $PSScriptRoot 'launch-desktop.ps1'
  $arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$launcher`""
  if ($request.Page) { $arguments += " -Page $($request.Page)" }
  Start-Process powershell.exe -WindowStyle Hidden -ArgumentList $arguments
} else {
  & (Join-Path $PSScriptRoot 'assets\runtime\node.exe') --no-warnings (Join-Path $PSScriptRoot 'assets\server\reminder.js') $request.Action $request.Nonce
}
