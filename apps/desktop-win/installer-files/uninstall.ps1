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

# The reminder check, or a server whose process number was lost, can still run this installation's own node.exe.
# That locks the file, so that it cannot be removed. Only processes started from exactly that file are stopped.
function Stop-DevLaunchRuntime([string]$Dir) {
  if (-not $Dir) { return }
  $exe = Join-Path $Dir 'assets\runtime\node.exe'
  $found = @(Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.ExecutablePath -and [string]::Equals("$($_.ExecutablePath)", $exe, [System.StringComparison]::OrdinalIgnoreCase) })
  foreach ($proc in $found) { Stop-Process -Id $proc.ProcessId -Force -ErrorAction SilentlyContinue }
  if ($found.Count) { Start-Sleep -Milliseconds 500 }
}

# Two spellings of one folder (letter case, a trailing backslash, "..") are the same folder
function Get-FullFolder([string]$Dir) {
  [System.IO.Path]::GetFullPath($Dir).TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
}
function Test-SameFolder([string]$A, [string]$B) {
  if (-not $A -or -not $B) { return $false }
  try { [string]::Equals((Get-FullFolder $A), (Get-FullFolder $B), [System.StringComparison]::OrdinalIgnoreCase) } catch { $false }
}

# True when the shortcut starts the launch script in this folder
function Test-ShortcutTargets([string]$Lnk, [string]$Dir) {
  if (-not $Dir -or -not (Test-Path -LiteralPath $Lnk)) { return $false }
  try { $arguments = (New-Object -ComObject WScript.Shell).CreateShortcut($Lnk).Arguments } catch { return $false }
  "$arguments".IndexOf("`"$(Join-Path $Dir 'launch-desktop.ps1')`"", [System.StringComparison]::OrdinalIgnoreCase) -ge 0
}

# This copy is the one Windows has registered, or no other registered copy still exists. A copy left behind in
# another folder by an earlier version must not unregister, unlink or stop the DevLaunch that is actually installed.
function Test-OwnsRegistration([string]$Key, [string]$Dir) {
  $reg = Get-ItemProperty -LiteralPath $Key -ErrorAction SilentlyContinue
  if (-not $reg) { return $true }
  $registeredDir = "$($reg.InstallLocation)".Trim()
  if (-not $registeredDir -or (Test-SameFolder $registeredDir $Dir)) { return $true }
  -not (Test-Path -LiteralPath (Join-Path $registeredDir 'assets\server\index.js'))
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
$dataDir = Join-Path $env:LOCALAPPDATA 'DevLaunch'

# Ask first, and say plainly what happens to the learner's data: it is never deleted by uninstalling.
if (-not $Silent) {
  Add-Type -AssemblyName System.Windows.Forms
  $question = "Remove DevLaunch from this computer?`n`n" +
    "Your learning progress, settings and safety copies are NOT deleted. They stay in:`n$dataDir`n`n" +
    "If you install DevLaunch again, it continues from where you left off. " +
    "To delete your data as well, delete that folder yourself after uninstalling."
  $answer = [System.Windows.Forms.MessageBox]::Show($question, 'Uninstall DevLaunch', 'YesNo', 'Question', 'Button2')
  if ($answer -ne [System.Windows.Forms.DialogResult]::Yes) { exit 0 }
}

$uninstallReg = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch'
$ownsRegistration = Test-OwnsRegistration $uninstallReg $targetDir

# Remove the reminder task and link before the files they point to
if ($ownsRegistration) { & { try { & (Join-Path $targetDir 'reminder-task.ps1') -Disable } catch {} } }

# Stop any running DevLaunch server before removing files
Stop-DevLaunchLauncher $targetDir
if ($ownsRegistration) {
  $pidFile = Join-Path $env:LOCALAPPDATA 'DevLaunch\server.pid'
  Stop-DevLaunchServer $pidFile
  Remove-Item $pidFile, (Join-Path $env:LOCALAPPDATA 'DevLaunch\active-url.txt') -Force
}
Stop-DevLaunchRuntime $targetDir

# The Desktop may be redirected to OneDrive; older versions always used the profile's Desktop folder
$links = @((Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DevLaunch.lnk')) +
  @(@([Environment]::GetFolderPath('Desktop'), (Join-Path $env:USERPROFILE 'Desktop')) | Where-Object { $_ } | ForEach-Object { Join-Path $_ 'DevLaunch.lnk' })
foreach ($link in @($links | Select-Object -Unique)) {
  # Shortcuts of the registered copy stay when this is a copy left behind elsewhere
  if ($ownsRegistration -or (Test-ShortcutTargets $link $targetDir)) { Remove-Item -LiteralPath $link -Force }
}
if ($ownsRegistration) { Remove-Item -LiteralPath $uninstallReg -Recurse -Force }


# Remove only the files the installer put here. The user chose this folder and may keep other files in it.
Set-Location ([System.IO.Path]::GetTempPath())
Remove-OwnedFiles $targetDir (@(Get-OwnedFiles $targetDir) + 'install-manifest.txt' + '.devlaunch-installing')
if (-not (Get-ChildItem -LiteralPath $targetDir -Force | Select-Object -First 1)) { Remove-Item -LiteralPath $targetDir -Force }

if (-not $Silent) {
  [System.Windows.Forms.MessageBox]::Show("DevLaunch was removed.`n`nYour learning progress and settings were kept in:`n$dataDir", 'Uninstall DevLaunch', 'OK', 'Information') | Out-Null
}
