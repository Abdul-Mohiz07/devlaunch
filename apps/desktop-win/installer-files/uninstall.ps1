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

# A launcher can outlive its window: 1.0.0 always left one running, and it blocks every later start.
# Only a PowerShell process that runs this installation's own launch script is stopped.
function Stop-DevLaunchLauncher([string]$Dir) {
  if (-not $Dir) { return }
  $script = Join-Path $Dir 'launch-desktop.ps1'
  Get-CimInstance Win32_Process -Filter "Name = 'powershell.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.ProcessId -ne $PID -and "$($_.CommandLine)".IndexOf("`"$script`"", [System.StringComparison]::OrdinalIgnoreCase) -ge 0 } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
}

# Files DevLaunch owns: the recorded manifest, or the known layout of versions that had no manifest.
function Get-OwnedFiles([string]$Dir) {
  $sep = [System.IO.Path]::DirectorySeparatorChar
  $manifest = Join-Path $Dir 'install-manifest.txt'
  if (Test-Path -LiteralPath $manifest) {
    $files = @(Get-Content -LiteralPath $manifest)
  } else {
    $root = (Resolve-Path -LiteralPath $Dir).ProviderPath.TrimEnd($sep)
    $files = @('icon.ico', 'launch-desktop.ps1', 'uninstall.ps1')
    foreach ($part in 'server', 'web', 'runtime') {
      $sub = Join-Path (Join-Path $Dir 'assets') $part
      if (Test-Path -LiteralPath $sub) {
        $files += Get-ChildItem -LiteralPath $sub -Recurse -File -Force | ForEach-Object { $_.FullName.Substring($root.Length + 1) }
      }
    }
  }
  # Never follow an entry that points outside the install folder
  $files | ForEach-Object { "$_".Trim() -replace '[\\/]', $sep } |
    Where-Object { $_ -and $_ -notmatch '(^|[\\/])\.\.([\\/]|$)' -and $_ -notmatch '^([A-Za-z]:|[\\/])' } |
    Select-Object -Unique
}

function Remove-OwnedFiles([string]$Dir, [string[]]$Files) {
  foreach ($file in $Files) {
    $path = Join-Path $Dir $file
    for ($try = 0; $try -lt 10 -and (Test-Path -LiteralPath $path -PathType Leaf); $try++) {
      Remove-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
      if (Test-Path -LiteralPath $path) { Start-Sleep -Milliseconds 300 }
    }
  }
  # Then remove the folders those files were in, deepest first, and only if nothing else is left in them
  $folders = foreach ($file in $Files) {
    $parent = Split-Path $file -Parent
    while ($parent) { $parent; $parent = Split-Path $parent -Parent }
  }
  $folders | Select-Object -Unique | Sort-Object Length -Descending | ForEach-Object {
    $path = Join-Path $Dir $_
    if ((Test-Path -LiteralPath $path) -and -not (Get-ChildItem -LiteralPath $path -Force | Select-Object -First 1)) {
      Remove-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
    }
  }
}

$targetDir = $PSScriptRoot

# Remove the reminder task and link before the files they point to
& { try { & (Join-Path $targetDir 'reminder-task.ps1') -Disable } catch {} }

# Stop any running DevLaunch server before removing files
Stop-DevLaunchLauncher $targetDir
$pidFile = Join-Path $env:LOCALAPPDATA 'DevLaunch\server.pid'
Stop-DevLaunchServer $pidFile
Remove-Item $pidFile, (Join-Path $env:LOCALAPPDATA 'DevLaunch\active-url.txt') -Force

Remove-Item (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DevLaunch.lnk') -Force
# The Desktop may be redirected to OneDrive; older versions always used the profile's Desktop folder
@([Environment]::GetFolderPath('Desktop'), (Join-Path $env:USERPROFILE 'Desktop')) | Where-Object { $_ } | Select-Object -Unique |
  ForEach-Object { Remove-Item (Join-Path $_ 'DevLaunch.lnk') -Force }
Remove-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch' -Recurse -Force

if (-not $Silent) {
  Write-Host 'DevLaunch application, shortcuts, and registry entries removed.'
  Write-Host 'Your SQLite database and settings in %LOCALAPPDATA%\DevLaunch were preserved.'
}

# Remove only the files the installer put here. The user chose this folder and may keep other files in it.
Set-Location ([System.IO.Path]::GetTempPath())
Remove-OwnedFiles $targetDir (@(Get-OwnedFiles $targetDir) + 'install-manifest.txt')
if (-not (Get-ChildItem -LiteralPath $targetDir -Force | Select-Object -First 1)) { Remove-Item -LiteralPath $targetDir -Force }
