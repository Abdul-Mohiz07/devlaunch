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

# Never install loose files into a folder that already holds something else (or a drive root): use a DevLaunch subfolder.
function Resolve-DevLaunchDir([string]$Dir) {
  function Test-Usable([string]$d) {
    if ([System.IO.Path]::GetPathRoot($d) -eq $d) { return $false }
    if (-not (Test-Path $d)) { return $true }
    if (Test-Path (Join-Path $d 'assets\server\index.js')) { return $true } # existing DevLaunch install: upgrade
    if (Test-Path (Join-Path $d '.devlaunch-installing')) { return $true } # an earlier setup was interrupted here: finish it
    return -not (Get-ChildItem $d -Force | Select-Object -First 1)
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
$defaultDir = if ($InstallDir) { $InstallDir } else { Join-Path $env:LOCALAPPDATA 'Programs\DevLaunch' }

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

# Stop any running DevLaunch backend before upgrading/overwriting files
$targetDir = Resolve-DevLaunchDir $targetDir
$uninstallReg = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch'
$registered = Get-ItemProperty -Path $uninstallReg -ErrorAction SilentlyContinue
Stop-DevLaunchLauncher $targetDir
if ($registered) { Stop-DevLaunchLauncher $registered.InstallLocation }
Stop-DevLaunchServer (Join-Path $env:LOCALAPPDATA 'DevLaunch\server.pid')

New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
# Marks the folder as DevLaunch's while files are copied, so that running setup again after an interruption
# finishes this installation instead of treating the half-copied folder as someone else's.
$installingMarker = Join-Path $targetDir '.devlaunch-installing'
Set-Content -LiteralPath $installingMarker -Value (Get-Date -Format o)

# Extract payload zip
$payloadZip = Join-Path $sourceDir 'devlaunch-payload.zip'
$previousFiles = if (Test-Path (Join-Path $targetDir 'assets\server\index.js')) { @(Get-OwnedFiles $targetDir) } else { @() }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($payloadZip)
try {
  $newFiles = @($zip.Entries | ForEach-Object { $_.FullName -replace '[\\/]', [System.IO.Path]::DirectorySeparatorChar } | Where-Object { $_ -notmatch '[\\/]$' })
} finally {
  $zip.Dispose()
}
Expand-Archive -Path $payloadZip -DestinationPath $targetDir -Force
Set-Content -LiteralPath (Join-Path $targetDir 'install-manifest.txt') -Value $newFiles -Encoding UTF8

# Remove files of the previous version that this version no longer has
Remove-OwnedFiles $targetDir @($previousFiles | Where-Object { $newFiles -notcontains $_ })
Remove-Item -LiteralPath $installingMarker -Force -ErrorAction SilentlyContinue

$iconPath = Join-Path $targetDir 'icon.ico'

# Register Uninstaller in Windows Add/Remove Programs (HKCU)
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
  if (Test-Path $iconPath) { $sc.IconLocation = $iconPath }
  $sc.Description = 'DevLaunch — IT & Engineering Career Launch Ecosystem'
  $sc.Save()
}

# A shortcut that cannot be created must not undo a working installation
$shortcutWarning = ''
$links = @()
if ($createStartMenu) { $links += Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DevLaunch.lnk' }
if ($createDesktop) {
  $desktop = [Environment]::GetFolderPath('Desktop') # follows OneDrive and other folder redirection
  if (-not $desktop) { $desktop = Join-Path $env:USERPROFILE 'Desktop' }
  $links += Join-Path $desktop 'DevLaunch.lnk'
}
foreach ($link in $links) {
  try { New-DevLaunchShortcut $link } catch { $shortcutWarning += "`n`nCould not create the shortcut $link" }
}


if (-not $Silent) {
  [System.Windows.Forms.MessageBox]::Show("DevLaunch v__APP_VERSION__ was installed successfully to:`n$targetDir`n`nUser data is preserved in %LOCALAPPDATA%\DevLaunch.$shortcutWarning", 'DevLaunch Setup', 'OK', 'Information') | Out-Null
}
