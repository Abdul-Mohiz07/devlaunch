param(
  [switch]$Silent,
  [string]$InstallDir = ''
)

$ErrorActionPreference = 'Stop'

# Setup runs in a hidden window: without a message, a failure would look as if nothing happened
trap {
  $message = "DevLaunch could not be installed.`n`n$($_.Exception.Message)"
  if ($Silent) {
    [Console]::Error.WriteLine($message)
  } else {
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show($message, 'DevLaunch Setup', 'OK', 'Error') | Out-Null
  }
  exit 1
}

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
# That locks the file, so that it cannot be replaced. Only processes started from exactly that file are stopped.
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
# True when one folder is inside the other: then the files of one installation could be taken for the other's
function Test-NestedFolder([string]$A, [string]$B) {
  if (-not $A -or -not $B) { return $false }
  try {
    $sep = [string][System.IO.Path]::DirectorySeparatorChar
    $fa = (Get-FullFolder $A) + $sep
    $fb = (Get-FullFolder $B) + $sep
    $fa.StartsWith($fb, [System.StringComparison]::OrdinalIgnoreCase) -or $fb.StartsWith($fa, [System.StringComparison]::OrdinalIgnoreCase)
  } catch { $true }
}

# The folder of the DevLaunch that Windows has registered for this user, if its program files are still there.
# An upgrade goes there unless the user chooses another folder: otherwise a second copy would appear and the first
# one would stay behind, registered nowhere.
function Get-RegisteredInstall([string]$Key) {
  $reg = Get-ItemProperty -LiteralPath $Key -ErrorAction SilentlyContinue
  if (-not $reg) { return $null }
  $dir = "$($reg.InstallLocation)".Trim()
  if ($dir -and (Test-Path -LiteralPath (Join-Path $dir 'assets\server\index.js'))) { return $dir }
  $null
}

# True when the shortcut starts the launch script in this folder
function Test-ShortcutTargets([string]$Lnk, [string]$Dir) {
  if (-not $Dir -or -not (Test-Path -LiteralPath $Lnk)) { return $false }
  try { $arguments = (New-Object -ComObject WScript.Shell).CreateShortcut($Lnk).Arguments } catch { return $false }
  "$arguments".IndexOf("`"$(Join-Path $Dir 'launch-desktop.ps1')`"", [System.StringComparison]::OrdinalIgnoreCase) -ge 0
}

# Never install loose files into a folder that already holds something else (or a drive root): use a DevLaunch subfolder.
function Resolve-DevLaunchDir([string]$Dir) {
  function Test-Usable([string]$d) {
    if ([System.IO.Path]::GetPathRoot($d) -eq $d) { return $false }
    # -LiteralPath: a folder name with [ or ] is otherwise read as a pattern and taken for a folder that does not exist
    if (-not (Test-Path -LiteralPath $d)) { return $true }
    if (Test-Path -LiteralPath (Join-Path $d 'assets\server\index.js')) { return $true } # existing DevLaunch install: upgrade
    if (Test-Path -LiteralPath (Join-Path $d '.devlaunch-installing')) { return $true } # an earlier setup was interrupted here: finish it
    return -not (Get-ChildItem -LiteralPath $d -Force | Select-Object -First 1)
  }
  if (Test-Usable $Dir) { return $Dir }
  $sub = Join-Path $Dir 'DevLaunch'
  if (Test-Usable $sub) { return $sub }
  throw "The folder '$sub' already contains other files. Choose an empty folder."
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

$sourceDir = $PSScriptRoot
$uninstallReg = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch'
$reminderTaskName = 'DevLaunch Learning Reminder'
$previousDir = Get-RegisteredInstall $uninstallReg
$defaultDir = if ($InstallDir) { $InstallDir } elseif ($previousDir) { $previousDir } else { Join-Path $env:LOCALAPPDATA 'Programs\DevLaunch' }

$createDesktop = $true
$createStartMenu = $true
$targetDir = $defaultDir

if (-not $Silent) {
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
  $form = New-Object System.Windows.Forms.Form
  $form.Text = 'DevLaunch Setup (v__APP_VERSION__)'
  $form.Size = New-Object System.Drawing.Size(500, 300)
  $form.StartPosition = 'CenterScreen'
  $form.FormBorderStyle = 'FixedDialog'
  $form.MaximizeBox = $false

  $title = New-Object System.Windows.Forms.Label
  $title.Text = 'Install DevLaunch — Standalone Windows Edition (v__APP_VERSION__)'
  $title.Font = New-Object System.Drawing.Font('Segoe UI', 10, [System.Drawing.FontStyle]::Bold)
  $title.Location = New-Object System.Drawing.Point(20, 18)
  $title.Size = New-Object System.Drawing.Size(450, 24)
  $form.Controls.Add($title)

  $lblDir = New-Object System.Windows.Forms.Label
  $lblDir.Text = 'Installation Directory (Node.js runtime is bundled; user data is preserved):'
  $lblDir.Location = New-Object System.Drawing.Point(20, 56)
  $lblDir.Size = New-Object System.Drawing.Size(450, 20)
  $form.Controls.Add($lblDir)

  $txtDir = New-Object System.Windows.Forms.TextBox
  $txtDir.Text = $defaultDir
  $txtDir.Location = New-Object System.Drawing.Point(20, 82)
  $txtDir.Size = New-Object System.Drawing.Size(360, 24)
  $form.Controls.Add($txtDir)

  $btnBrowse = New-Object System.Windows.Forms.Button
  $btnBrowse.Text = 'Browse...'
  $btnBrowse.Location = New-Object System.Drawing.Point(390, 81)
  $btnBrowse.Size = New-Object System.Drawing.Size(80, 25)
  $btnBrowse.Add_Click({
    $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
    $dlg.SelectedPath = $txtDir.Text
    if ($dlg.ShowDialog() -eq 'OK') { $txtDir.Text = $dlg.SelectedPath }
  })
  $form.Controls.Add($btnBrowse)

  $chkDesktop = New-Object System.Windows.Forms.CheckBox
  $chkDesktop.Text = 'Create Desktop Shortcut'
  $chkDesktop.Checked = $true
  $chkDesktop.Location = New-Object System.Drawing.Point(20, 126)
  $chkDesktop.Size = New-Object System.Drawing.Size(250, 24)
  $form.Controls.Add($chkDesktop)

  $chkStartMenu = New-Object System.Windows.Forms.CheckBox
  $chkStartMenu.Text = 'Create Start Menu Shortcut'
  $chkStartMenu.Checked = $true
  $chkStartMenu.Location = New-Object System.Drawing.Point(20, 152)
  $chkStartMenu.Size = New-Object System.Drawing.Size(250, 24)
  $form.Controls.Add($chkStartMenu)

  $btnInstall = New-Object System.Windows.Forms.Button
  $btnInstall.Text = 'Install'
  $btnInstall.Location = New-Object System.Drawing.Point(295, 210)
  $btnInstall.Size = New-Object System.Drawing.Size(85, 30)
  $btnInstall.DialogResult = [System.Windows.Forms.DialogResult]::OK
  $form.Controls.Add($btnInstall)

  $btnCancel = New-Object System.Windows.Forms.Button
  $btnCancel.Text = 'Cancel'
  $btnCancel.Location = New-Object System.Drawing.Point(385, 210)
  $btnCancel.Size = New-Object System.Drawing.Size(85, 30)
  $btnCancel.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
  $form.Controls.Add($btnCancel)

  $form.AcceptButton = $btnInstall
  $form.CancelButton = $btnCancel

  if ($form.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
    exit 0
  }

  $targetDir = $txtDir.Text.Trim()
  $createDesktop = $chkDesktop.Checked
  $createStartMenu = $chkStartMenu.Checked
}

if ([string]::IsNullOrWhiteSpace($targetDir)) {
  throw 'Installation directory cannot be empty.'
}

# A full path, without a trailing backslash: it goes into the registry and the shortcuts, and is compared with the
# registered folder. A relative path would be relative to the setup's temporary folder.
$targetDir = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($targetDir)
if ($targetDir.Length -gt 3) { $targetDir = $targetDir.TrimEnd('\', '/') }

# Stop any running DevLaunch backend before upgrading/overwriting files
$targetDir = Resolve-DevLaunchDir $targetDir
# The registered installation is in another folder: this setup replaces it, so its files are removed afterwards
$movedFrom = if ($previousDir -and -not (Test-SameFolder $previousDir $targetDir)) { $previousDir } else { $null }
Stop-DevLaunchLauncher $targetDir
if ($previousDir) { Stop-DevLaunchLauncher $previousDir }
Stop-DevLaunchServer (Join-Path $env:LOCALAPPDATA 'DevLaunch\server.pid')
Stop-DevLaunchRuntime $targetDir
if ($movedFrom) { Stop-DevLaunchRuntime $movedFrom }

New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
# Marks the folder as DevLaunch's while files are copied, so that running setup again after an interruption
# finishes this installation instead of treating the half-copied folder as someone else's.
$installingMarker = Join-Path $targetDir '.devlaunch-installing'
$installId = [guid]::NewGuid().ToString()
Set-Content -LiteralPath $installingMarker -Value $installId
# Two different spellings can name one physical folder (a junction, a subst or mapped drive, a short 8.3 name).
# If the registered folder shows this run's marker, it is the target itself: removing "the old copy" would delete
# the files that are being installed.
if ($movedFrom) {
  $seen = Join-Path $movedFrom '.devlaunch-installing'
  if ((Test-Path -LiteralPath $seen) -and ("$(Get-Content -LiteralPath $seen -Raw)".Trim() -eq $installId)) { $movedFrom = $null }
}

# Extract payload zip
$payloadZip = Join-Path $sourceDir 'devlaunch-payload.zip'
$manifestPath = Join-Path $targetDir 'install-manifest.txt'
$previousFiles = if ((Test-Path -LiteralPath (Join-Path $targetDir 'assets\server\index.js')) -or (Test-Path -LiteralPath $manifestPath)) { @(Get-OwnedFiles $targetDir) } else { @() }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($payloadZip)
try {
  $newFiles = @($zip.Entries | ForEach-Object { $_.FullName -replace '[\\/]', [System.IO.Path]::DirectorySeparatorChar } | Where-Object { $_ -notmatch '[\\/]$' })
} finally {
  $zip.Dispose()
}
# Until the old version's leftovers are removed, the file list names the files of both versions. If setup is
# interrupted from here on, running it again, or uninstalling, still finds every file that DevLaunch put here.
Set-Content -LiteralPath $manifestPath -Value @(@($previousFiles) + @($newFiles) | Select-Object -Unique) -Encoding UTF8
Expand-Archive -LiteralPath $payloadZip -DestinationPath $targetDir -Force

# Remove files of the previous version that this version no longer has
Remove-OwnedFiles $targetDir @($previousFiles | Where-Object { $newFiles -notcontains $_ })
Set-Content -LiteralPath $manifestPath -Value $newFiles -Encoding UTF8
Remove-Item -LiteralPath $installingMarker -Force -ErrorAction SilentlyContinue

$iconPath = Join-Path $targetDir 'icon.ico'

# Register Uninstaller in Windows Add/Remove Programs (HKCU). Every value is written again on each run, so that an
# upgrade or a move to another folder never leaves the old version number or folder behind.
New-Item -Path $uninstallReg -Force | Out-Null
$uninstallScript = Join-Path $targetDir 'uninstall.ps1'
Set-ItemProperty -Path $uninstallReg -Name 'DisplayName' -Value 'DevLaunch'
Set-ItemProperty -Path $uninstallReg -Name 'DisplayVersion' -Value '__APP_VERSION__'
Set-ItemProperty -Path $uninstallReg -Name 'Publisher' -Value 'DevLaunch'
Set-ItemProperty -Path $uninstallReg -Name 'InstallLocation' -Value $targetDir
Set-ItemProperty -Path $uninstallReg -Name 'DisplayIcon' -Value $iconPath
Set-ItemProperty -Path $uninstallReg -Name 'EstimatedSize' -Value 96000 -Type DWord
Set-ItemProperty -Path $uninstallReg -Name 'NoModify' -Value 1 -Type DWord
Set-ItemProperty -Path $uninstallReg -Name 'NoRepair' -Value 1 -Type DWord
Set-ItemProperty -Path $uninstallReg -Name 'UninstallString' -Value "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$uninstallScript`""

# Create shortcuts
$launchScript = Join-Path $targetDir 'launch-desktop.ps1'

function New-DevLaunchShortcut([string]$lnkPath) {
  New-Item -ItemType Directory -Force -Path (Split-Path $lnkPath -Parent) | Out-Null
  $wsh = New-Object -ComObject WScript.Shell
  $sc = $wsh.CreateShortcut($lnkPath)
  $sc.TargetPath = 'powershell.exe'
  $sc.Arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$launchScript`""
  $sc.WorkingDirectory = $targetDir
  if (Test-Path -LiteralPath $iconPath) { $sc.IconLocation = $iconPath }
  $sc.Description = 'DevLaunch — IT & Engineering Career Launch Ecosystem'
  $sc.Save()
}

# A shortcut that cannot be created must not undo a working installation
$shortcutWarning = ''
$startMenuLink = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DevLaunch.lnk'
$desktop = [Environment]::GetFolderPath('Desktop') # follows OneDrive and other folder redirection
if (-not $desktop) { $desktop = Join-Path $env:USERPROFILE 'Desktop' }
$desktopLink = Join-Path $desktop 'DevLaunch.lnk'
$links = @()
if ($createStartMenu) { $links += $startMenuLink }
if ($createDesktop) { $links += $desktopLink }
foreach ($link in $links) {
  try { New-DevLaunchShortcut $link } catch { $shortcutWarning += "`n`nCould not create the shortcut $link" }
}

# Moved to another folder: a shortcut that was not made again would still open the old folder, which is removed below
if ($movedFrom) {
  foreach ($link in @($startMenuLink, $desktopLink, (Join-Path $env:USERPROFILE 'Desktop\DevLaunch.lnk')) | Select-Object -Unique) {
    if ($links -notcontains $link -and (Test-ShortcutTargets $link $movedFrom)) { Remove-Item -LiteralPath $link -Force -ErrorAction SilentlyContinue }
  }
}

# Learning reminders that the learner turned on point at the node.exe and scripts of one folder. Register them again
# from this installation, so that after an upgrade or a move they never run files that are old or gone.
$reminderWarning = ''
$reminderScript = Join-Path $targetDir 'reminder-task.ps1'
$remindersOn = $false
try { $remindersOn = [bool](Get-ScheduledTask -TaskName $reminderTaskName -ErrorAction SilentlyContinue) } catch { $remindersOn = $false }
if ($remindersOn -and (Test-Path -LiteralPath $reminderScript)) {
  try { & $reminderScript -Enable } catch { $reminderWarning = "`n`nLearning reminders could not be updated: turn them off and on again in DevLaunch under Settings." }
}

# The copy in the old folder is no longer registered anywhere. Remove its files the way its uninstaller would:
# only the files that DevLaunch put there. The user's own files, and the folder that holds them, stay.
$moveWarning = ''
if ($movedFrom) {
  if (Test-NestedFolder $movedFrom $targetDir) {
    $moveWarning = "`n`nThe previous installation in $movedFrom was left in place, because it overlaps the new folder."
  } else {
    try {
      Remove-OwnedFiles $movedFrom (@(Get-OwnedFiles $movedFrom) + 'install-manifest.txt' + '.devlaunch-installing')
      if (-not (Get-ChildItem -LiteralPath $movedFrom -Force | Select-Object -First 1)) { Remove-Item -LiteralPath $movedFrom -Force }
    } catch {
      $moveWarning = "`n`nThe previous installation in $movedFrom could not be removed completely."
    }
    if (Test-Path -LiteralPath (Join-Path $movedFrom 'assets\server\index.js')) {
      $moveWarning = "`n`nThe previous installation in $movedFrom could not be removed completely."
    } elseif (-not $moveWarning) {
      $moveWarning = "`n`nThe previous installation in $movedFrom was replaced by this one."
    }
  }
}

# A silent setup has no window: say on the error output what did not work, without failing the installation
if ($Silent -and "$shortcutWarning$reminderWarning$moveWarning".Trim()) {
  [Console]::Error.WriteLine("$shortcutWarning$reminderWarning$moveWarning".Trim())
}


if (-not $Silent) {
  [System.Windows.Forms.MessageBox]::Show("DevLaunch v__APP_VERSION__ was installed successfully to:`n$targetDir`n`nUser data is preserved in %LOCALAPPDATA%\DevLaunch.$shortcutWarning$reminderWarning$moveWarning", 'DevLaunch Setup', 'OK', 'Information') | Out-Null
}
