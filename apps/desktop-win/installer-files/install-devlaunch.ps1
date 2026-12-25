param(
  [switch]$Silent,
  [string]$InstallDir = ''
)

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'Stop'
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

# Never install loose files into a folder that already holds something else (or a drive root): use a DevLaunch subfolder.
function Resolve-DevLaunchDir([string]$Dir) {
  function Test-Usable([string]$d) {
    if ([System.IO.Path]::GetPathRoot($d) -eq $d) { return $false }
    if (-not (Test-Path $d)) { return $true }
    if (Test-Path (Join-Path $d 'assets\server\index.js')) { return $true } # existing DevLaunch install: upgrade
    return -not (Get-ChildItem $d -Force | Select-Object -First 1)
  }
  if (Test-Usable $Dir) { return $Dir }
  $sub = Join-Path $Dir 'DevLaunch'
  if (Test-Usable $sub) { return $sub }
  throw "The folder '$sub' already contains other files. Choose an empty folder."
}

$sourceDir = $PSScriptRoot
$defaultDir = if ($InstallDir) { $InstallDir } else { Join-Path $env:LOCALAPPDATA 'Programs\DevLaunch' }

$createDesktop = $true
$createStartMenu = $true
$targetDir = $defaultDir

if (-not $Silent) {
  $form = New-Object System.Windows.Forms.Form
  $form.Text = 'DevLaunch Setup (v1.0.0)'
  $form.Size = New-Object System.Drawing.Size(500, 300)
  $form.StartPosition = 'CenterScreen'
  $form.FormBorderStyle = 'FixedDialog'
  $form.MaximizeBox = $false

  $title = New-Object System.Windows.Forms.Label
  $title.Text = 'Install DevLaunch — Standalone Windows Edition (v1.0.0)'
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
$pidFile = Join-Path $env:LOCALAPPDATA 'DevLaunch\server.pid'
Stop-DevLaunchServer $pidFile

$targetDir = Resolve-DevLaunchDir $targetDir
New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

# Extract payload zip
$payloadZip = Join-Path $sourceDir 'devlaunch-payload.zip'
Expand-Archive -Path $payloadZip -DestinationPath $targetDir -Force

# Create shortcuts
$wsh = New-Object -ComObject WScript.Shell
$iconPath = Join-Path $targetDir 'icon.ico'
$launchScript = Join-Path $targetDir 'launch-desktop.ps1'

function New-DevLaunchShortcut([string]$lnkPath) {
  $sc = $wsh.CreateShortcut($lnkPath)
  $sc.TargetPath = 'powershell.exe'
  $sc.Arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$launchScript`""
  $sc.WorkingDirectory = $targetDir
  if (Test-Path $iconPath) { $sc.IconLocation = $iconPath }
  $sc.Description = 'DevLaunch — IT & Engineering Career Launch Ecosystem'
  $sc.Save()
}

if ($createStartMenu) {
  $smLnk = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DevLaunch.lnk'
  New-DevLaunchShortcut $smLnk
}
if ($createDesktop) {
  $dtLnk = Join-Path $env:USERPROFILE 'Desktop\DevLaunch.lnk'
  New-DevLaunchShortcut $dtLnk
}

# Register Uninstaller in Windows Add/Remove Programs (HKCU)
$uninstallReg = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch'
New-Item -Path $uninstallReg -Force | Out-Null
$uninstallScript = Join-Path $targetDir 'uninstall.ps1'
Set-ItemProperty -Path $uninstallReg -Name 'DisplayName' -Value 'DevLaunch'
Set-ItemProperty -Path $uninstallReg -Name 'DisplayVersion' -Value '1.0.0'
Set-ItemProperty -Path $uninstallReg -Name 'Publisher' -Value 'DevLaunch'
Set-ItemProperty -Path $uninstallReg -Name 'InstallLocation' -Value $targetDir
Set-ItemProperty -Path $uninstallReg -Name 'DisplayIcon' -Value $iconPath
Set-ItemProperty -Path $uninstallReg -Name 'EstimatedSize' -Value 96000 -Type DWord
Set-ItemProperty -Path $uninstallReg -Name 'NoModify' -Value 1 -Type DWord
Set-ItemProperty -Path $uninstallReg -Name 'NoRepair' -Value 1 -Type DWord
Set-ItemProperty -Path $uninstallReg -Name 'UninstallString' -Value "powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$uninstallScript`""

if (-not $Silent) {
  [System.Windows.Forms.MessageBox]::Show("DevLaunch v1.0.0 was installed successfully to:`n$targetDir`n`nUser data is preserved in %LOCALAPPDATA%\\DevLaunch.", 'DevLaunch Setup', 'OK', 'Information') | Out-Null
}
