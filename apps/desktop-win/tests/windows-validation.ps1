# Installs, launches, upgrades and uninstalls DevLaunch on a real Windows system and writes a report.
# It changes the user profile it runs in, so it only starts inside Windows Sandbox or on a machine that you
# declare disposable. Start it with: npm run test:windows
param(
  [Parameter(Mandatory = $true)][string]$Installer,
  [string]$OldInstaller = '',
  [Parameter(Mandatory = $true)][string]$ResultDir,
  [switch]$ThisMachineIsDisposable
)

$ErrorActionPreference = 'Stop'
if ($env:USERNAME -ne 'WDAGUtilityAccount' -and -not $ThisMachineIsDisposable) {
  throw 'Refused: this is not Windows Sandbox. On a disposable virtual machine, add -ThisMachineIsDisposable.'
}
$dataDir = Join-Path $env:LOCALAPPDATA 'DevLaunch'
if ((Test-Path $dataDir) -or (Test-Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch')) {
  throw 'Refused: DevLaunch is already installed or has data here. Use a clean machine.'
}

$work = Join-Path $env:TEMP ('devlaunch-validation-' + [guid]::NewGuid())
New-Item -ItemType Directory -Force $work, $ResultDir | Out-Null
$results = New-Object System.Collections.ArrayList

function Test-Step([string]$Area, [string]$Expected, [scriptblock]$Check) {
  try {
    $value = & $Check
    $ok = [bool]($value | Select-Object -Last 1)
    $actual = if ($ok) { 'As expected' } else { 'Not as expected' }
  } catch {
    $ok = $false
    $actual = "Error: $($_.Exception.Message)"
  }
  $result = if ($ok) { 'PASSED' } else { 'FAILED' }
  [void]$results.Add([pscustomobject]@{ Area = $Area; Expected = $Expected; Actual = $actual; Result = $result })
  Write-Host "$result  $Area - $Expected"
}
function Skip-Step([string]$Area, [string]$Expected, [string]$Reason) {
  [void]$results.Add([pscustomobject]@{ Area = $Area; Expected = $Expected; Actual = $Reason; Result = 'NOT TESTED' })
}
function Wait-For([scriptblock]$Condition, [int]$Seconds = 30) {
  for ($i = 0; $i -lt $Seconds * 4; $i++) {
    if (& $Condition) { return $true }
    Start-Sleep -Milliseconds 250
  }
  $false
}
function Expand-Setup([string]$Exe, [string]$Dir) {
  # /C /T unpacks the setup without starting it
  New-Item -ItemType Directory -Force $Dir | Out-Null
  Start-Process -FilePath $Exe -ArgumentList '/Q', '/C', "/T:$Dir" -Wait
  if (-not (Test-Path (Join-Path $Dir 'install-devlaunch.ps1'))) { throw "Could not unpack $Exe" }
}
function Invoke-Script([string]$File, [string[]]$Arguments = @()) {
  $all = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$File`"") + $Arguments
  (Start-Process powershell.exe -ArgumentList $all -Wait -PassThru -WindowStyle Hidden).ExitCode
}
function Start-App([string]$Dir) {
  Start-Process powershell.exe -PassThru -WindowStyle Hidden -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$(Join-Path $Dir 'launch-desktop.ps1')`""
}
# Use @(...) around these calls: in Windows PowerShell a single process from Get-CimInstance has no Count
function Get-AppProcesses { Get-CimInstance Win32_Process -Filter "Name = 'msedge.exe'" | Where-Object { "$($_.CommandLine)".Contains((Join-Path $dataDir 'edge-profile')) } }
function Get-AppWindows {
  $ids = @(Get-AppProcesses | ForEach-Object { $_.ProcessId })
  Get-Process msedge -ErrorAction SilentlyContinue | Where-Object { $ids -contains $_.Id -and $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like '*DevLaunch*' }
}
function Save-Processes([string]$Name) {
  # For finding causes: which processes run and which windows are open. The session token is left out.
  $lines = @("Time: $(Get-Date -Format 'HH:mm:ss')", "Administrator: $(([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole('Administrators'))", '')
  $lines += Get-CimInstance Win32_Process | Where-Object { $_.Name -in 'msedge.exe', 'node.exe', 'powershell.exe' -and $_.CommandLine -notlike '* --type=*' } |
    ForEach-Object { "$($_.ProcessId) (parent $($_.ParentProcessId)) $($_.CommandLine)" -replace '[0-9a-f]{64}', '<token>' }
  $lines += @('', 'Windows:') + @(Get-Process | Where-Object { $_.MainWindowTitle } | ForEach-Object { "$($_.Id) $($_.Name): $($_.MainWindowTitle)" })
  $lines += @('', 'Data folder:') + @(Get-ChildItem $dataDir -ErrorAction SilentlyContinue | ForEach-Object { $_.Name })
  $log = Join-Path $dataDir 'logs\launcher.log'
  if (Test-Path $log) { $lines += @('', 'launcher.log:') + @(Get-Content $log) }
  Set-Content (Join-Path $ResultDir "$Name.txt") $lines -Encoding UTF8
}
function Get-Servers { Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object { $_.CommandLine -like '*assets\server\index.js*' } }
function Close-App {
  Get-AppWindows | ForEach-Object { [void]$_.CloseMainWindow() }
  Wait-For { @(Get-Servers).Count -eq 0 } 30
}
function Invoke-Api([string]$Dir, [string]$Method, [string]$Path, [string]$Body = '') {
  # Runs one request against the installed server and stops it again
  $token = 'f' * 64
  $env:DEVLAUNCH_DB_PATH = Join-Path $dataDir 'devlaunch.db'
  $env:DEVLAUNCH_SESSION_TOKEN = $token
  $env:PORT = '45871'
  $server = Start-Process (Join-Path $Dir 'assets\runtime\node.exe') -ArgumentList "`"$(Join-Path $Dir 'assets\server\index.js')`"" -PassThru -WindowStyle Hidden
  try {
    $request = @{ Uri = "http://127.0.0.1:45871$Path"; Method = $Method; UseBasicParsing = $true; TimeoutSec = 10; Headers = @{ 'X-DevLaunch-Token' = $token } }
    if ($Body) { $request.Body = $Body; $request.ContentType = 'application/json' }
    for ($i = 0; $i -lt 80; $i++) {
      Start-Sleep -Milliseconds 250
      try { return (Invoke-WebRequest @request).Content | ConvertFrom-Json } catch { if ($_.Exception.Response) { throw } }
    }
    throw 'The server did not answer'
  } finally {
    Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue
    Remove-Item Env:\DEVLAUNCH_DB_PATH, Env:\DEVLAUNCH_SESSION_TOKEN, Env:\PORT -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 500
  }
}

$setup = Join-Path $work 'setup'
Expand-Setup $Installer $setup
$installScript = Join-Path $setup 'install-devlaunch.ps1'
$default = Join-Path $env:LOCALAPPDATA 'Programs\DevLaunch'
$registry = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunch'
$startMenu = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DevLaunch.lnk'

# 1. Upgrade from the previous version, with user data
$profileBody = '{"username":"Upgrade Test","primaryFieldId":"robotics","hardware":{"os":"windows","ramGb":16}}'
if ($OldInstaller) {
  $oldSetup = Join-Path $work 'old-setup'
  Test-Step 'Upgrade' 'The previous version installs' {
    Expand-Setup $OldInstaller $oldSetup
    [void](Invoke-Script (Join-Path $oldSetup 'install-devlaunch.ps1') '-Silent')
    Test-Path (Join-Path $default 'assets\server\index.js')
  }
  Test-Step 'Upgrade' 'The previous version stores a profile' { (Invoke-Api $default POST '/api/onboarding' $profileBody).user.username -eq 'Upgrade Test' }
  # 1.0.0 does not find Edge and leaves a hidden launcher behind, which must not block the new version
  $oldLauncher = Start-App $default
  [void](Wait-For { @(Get-Servers).Count -ge 1 } 30)
  Start-Sleep -Seconds 5
  Test-Step 'Upgrade' 'The new version installs over it' { (Invoke-Script $installScript '-Silent') -eq 0 }
  Test-Step 'Upgrade' 'The launcher and server left by the old version are stopped' { (Wait-For { $oldLauncher.HasExited } 10) -and @(Get-Servers).Count -eq 0 }
  Test-Step 'Upgrade' 'The version in Windows changes' { (Get-ItemProperty $registry).DisplayVersion -eq (Invoke-Api $default GET '/api/health').appVersion }
  Test-Step 'User data' 'The profile survives the upgrade' {
    $p = Invoke-Api $default GET '/api/profile'
    $p.user.username -eq 'Upgrade Test' -and $p.user.primaryFieldId -eq 'robotics'
  }
  Test-Step 'Upgrade' 'Test files of the old version are gone' { -not (Test-Path (Join-Path $default 'assets\server\app.test.js')) }
  Test-Step 'Uninstall' 'The program folder is removed' { [void](Invoke-Script (Join-Path $default 'uninstall.ps1') '-Silent'); -not (Test-Path $default) }
  Test-Step 'User data' 'The database survives uninstalling' { Test-Path (Join-Path $dataDir 'devlaunch.db') }
} else {
  Skip-Step 'Upgrade' 'Upgrade from the previous version keeps user data' 'No previous installer was given'
}

# 1.0.0 opened a tab in the normal browser. Close it, so that it is not taken for the new version's window
Get-Process msedge -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# 2. Fresh installation in the default folder
if (Test-Path $dataDir) { Remove-Item $dataDir -Recurse -Force }
Test-Step 'Fresh installation' 'Setup finishes without errors' { (Invoke-Script $installScript '-Silent') -eq 0 }
Test-Step 'Fresh installation' 'Program, file list and uninstaller are in place' {
  (Test-Path (Join-Path $default 'assets\runtime\node.exe')) -and (Test-Path (Join-Path $default 'install-manifest.txt')) -and (Test-Path $registry)
}
Test-Step 'Registry' 'DisplayVersion, InstallLocation and UninstallString describe this installation' {
  $r = Get-ItemProperty $registry
  $r.InstallLocation -eq $default -and "$($r.UninstallString)".Contains((Join-Path $default 'uninstall.ps1')) -and $r.DisplayVersion -and "$($r.DisplayVersion)" -notlike '*__*'
}
Test-Step 'Fresh installation' 'Start menu and Desktop shortcuts exist' {
  (Test-Path $startMenu) -and (Test-Path (Join-Path ([Environment]::GetFolderPath('Desktop')) 'DevLaunch.lnk'))
}

# 3. Launch, Edge window, second launch, closing
$script:launcher = Start-App $default
Test-Step 'Launch' 'The local server starts' { Wait-For { @(Get-Servers).Count -eq 1 } 30 }
Test-Step 'Edge window' 'DevLaunch opens in its own Edge window' { Wait-For { @(Get-AppWindows).Count -ge 1 } 60 }
Save-Processes 'processes-after-launch'
Test-Step 'Edge window' 'Edge runs in app mode' {
  [bool](Get-AppProcesses | Where-Object { $_.CommandLine -like '*--app=http://127.0.0.1:*' })
}
Test-Step 'Security' 'A request without the session token is refused' {
  [void](Wait-For { Test-Path (Join-Path $dataDir 'active-url.txt') } 30)
  $url = ([string](Get-Content (Join-Path $dataDir 'active-url.txt') -Raw)).Trim() -replace '#.*$', ''
  try { [void](Invoke-WebRequest "${url}api/export" -UseBasicParsing -TimeoutSec 5); $false } catch { [int]$_.Exception.Response.StatusCode -eq 401 }
}
Start-Sleep -Seconds 25
Test-Step 'Launch' 'The window and the server are still open after 25 seconds' { @(Get-Servers).Count -eq 1 -and @(Get-AppWindows).Count -ge 1 }
Save-Processes 'processes-after-25-seconds'
try {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $screen = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bitmap = New-Object System.Drawing.Bitmap $screen.Width, $screen.Height
  [System.Drawing.Graphics]::FromImage($bitmap).CopyFromScreen(0, 0, 0, 0, $bitmap.Size)
  $bitmap.Save((Join-Path $ResultDir 'app-window.png'))
} catch { Write-Host "No screenshot: $($_.Exception.Message)" }
Test-Step 'Second launch' 'A second start reuses the running server' {
  $second = Start-App $default
  [void]$second.WaitForExit(30000)
  Start-Sleep -Seconds 2
  $second.HasExited -and @(Get-Servers).Count -eq 1
}
Test-Step 'Recovery' 'A server that is ended by force comes back, and the open window reconnects' {
  $servers = @(Get-Servers)
  if ($servers.Count -eq 0) { throw 'No server process found to test recovery' }
  $old = $servers[0].ProcessId
  Stop-Process -Id $old -Force
  $log = Join-Path $dataDir 'logs\launcher.log'
  [void](Wait-For { $now = @(Get-Servers); $now.Count -eq 1 -and $now[0].ProcessId -ne $old } 30)
  $active = [uri]([string](Get-Content (Join-Path $dataDir 'active-url.txt') -Raw)).Trim()
  $token = $active.Fragment -replace '^#token=', ''
  (Wait-For { try { (Invoke-RestMethod "http://127.0.0.1:$($active.Port)/api/presence" -Headers @{ 'X-DevLaunch-Token' = $token } -UseBasicParsing -TimeoutSec 5).pages -ge 1 } catch { $false } } 30) -and
    [bool](Select-String -Path $log -Pattern 'Starting it again' -Quiet)
}
Save-Processes 'processes-after-recovery'
Test-Step 'Process cleanup' 'Closing the window stops the server' { @(Get-Servers).Count -eq 1 -and @(Get-AppWindows).Count -ge 1 -and (Close-App) }
Test-Step 'Process cleanup' 'The launcher ends and leaves no session files' {
  (Wait-For { $script:launcher.HasExited } 15) -and -not (Test-Path (Join-Path $dataDir 'active-url.txt')) -and -not (Test-Path (Join-Path $dataDir 'server.pid'))
}
Test-Step 'Process cleanup' 'A stale process number does not stop another program' {
  $other = Start-Process ping.exe -ArgumentList '-n', '120', '127.0.0.1' -PassThru -WindowStyle Hidden
  Set-Content (Join-Path $dataDir 'server.pid') $other.Id
  [void](Invoke-Script $installScript '-Silent')
  $alive = -not $other.HasExited
  Stop-Process -Id $other.Id -Force -ErrorAction SilentlyContinue
  $alive
}
# Learning reminders: only in versions that have them
$reminderTask = Join-Path $default 'reminder-task.ps1'
if (Test-Path $reminderTask) {
  $taskName = 'DevLaunch Learning Reminder'
  Test-Step 'Reminders' 'No task exists before the learner agrees' { -not (Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue) }
  Test-Step 'Reminders' 'Turning on creates one task, also when repeated' {
    [void](Invoke-Script $reminderTask '-Enable'); [void](Invoke-Script $reminderTask '-Enable')
    @(Get-ScheduledTask -TaskName $taskName).Count -eq 1
  }
  Test-Step 'Reminders' 'The task runs and ends without an error' {
    Start-ScheduledTask -TaskName $taskName
    Start-Sleep -Seconds 2
    (Wait-For { (Get-ScheduledTask -TaskName $taskName).State -eq 'Ready' } 60) -and (Get-ScheduledTaskInfo -TaskName $taskName).LastTaskResult -eq 0
  }
  Test-Step 'Reminders' 'Windows accepts a notification' {
    $env:DEVLAUNCH_REMINDER = '{"title":"DevLaunch test","body":"A reminder looks like this.","link":"open"}'
    try { (Invoke-Script (Join-Path $default 'reminder-toast.ps1')) -eq 0 } finally { Remove-Item Env:\DEVLAUNCH_REMINDER }
  }
  Test-Step 'Reminders' 'Turning off removes the task and the link' {
    [void](Invoke-Script $reminderTask '-Disable')
    -not (Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue) -and -not (Test-Path 'HKCU:\Software\Classes\devlaunch')
  }
  [void](Invoke-Script $reminderTask '-Enable') # so that uninstalling has something to remove
}
Test-Step 'Uninstall' 'The reminder task is removed too' {
  [void](Invoke-Script (Join-Path $default 'uninstall.ps1') '-Silent')
  -not (Get-ScheduledTask -TaskName 'DevLaunch Learning Reminder' -ErrorAction SilentlyContinue)
}
Test-Step 'Uninstall' 'Shortcuts, registration and program folder are removed' {
  -not (Test-Path $default) -and -not (Test-Path $registry) -and -not (Test-Path $startMenu)
}

# 4. Custom folder that already holds files. These files are created here, in the temporary work folder.
$custom = Join-Path $work 'My Projects'
New-Item -ItemType Directory $custom | Out-Null
Set-Content (Join-Path $custom 'keep-me.txt') 'mine'
Test-Step 'Custom folder' 'Setup uses a DevLaunch subfolder' {
  [void](Invoke-Script $installScript @('-Silent', '-InstallDir', "`"$custom`""))
  (Test-Path (Join-Path $custom 'DevLaunch\assets\server\index.js')) -and -not (Test-Path (Join-Path $custom 'assets'))
}
Set-Content (Join-Path $custom 'DevLaunch\my-notes.txt') 'mine'
Test-Step 'Uninstall' 'Files that are not DevLaunch''s own are kept' {
  [void](Invoke-Script (Join-Path $custom 'DevLaunch\uninstall.ps1') '-Silent')
  (Test-Path (Join-Path $custom 'keep-me.txt')) -and (Test-Path (Join-Path $custom 'DevLaunch\my-notes.txt')) -and -not (Test-Path (Join-Path $custom 'DevLaunch\assets'))
}

# 5. Desktop redirected to OneDrive, with no ordinary Desktop folder
$shell = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders'
$oldDesktop = (Get-Item $shell).GetValue('Desktop', $null, 'DoNotExpandEnvironmentNames')
$oneDrive = Join-Path $work 'OneDrive\Desktop'
New-Item -ItemType Directory -Force $oneDrive | Out-Null
try {
  Set-ItemProperty $shell -Name Desktop -Value $oneDrive -Type ExpandString
  Test-Step 'OneDrive Desktop' 'The shortcut goes to the redirected Desktop' {
    [void](Invoke-Script $installScript '-Silent')
    (Test-Path (Join-Path $oneDrive 'DevLaunch.lnk')) -and (Test-Path $registry)
  }
  Test-Step 'OneDrive Desktop' 'Uninstalling removes that shortcut' {
    [void](Invoke-Script (Join-Path $default 'uninstall.ps1') '-Silent')
    -not (Test-Path (Join-Path $oneDrive 'DevLaunch.lnk'))
  }
} finally {
  if ($oldDesktop) { Set-ItemProperty $shell -Name Desktop -Value $oldDesktop -Type ExpandString }
}

$failed = @($results | Where-Object Result -eq 'FAILED').Count
$os = Get-CimInstance Win32_OperatingSystem
$report = @(
  '# DevLaunch Windows validation', '',
  "- Installer: $(Split-Path $Installer -Leaf)",
  "- SHA-256: $((Get-FileHash $Installer -Algorithm SHA256).Hash.ToLower())",
  "- Windows: $($os.Caption) $($os.Version)",
  "- Date: $(Get-Date -Format 'yyyy-MM-dd HH:mm')",
  "- Result: $(@($results | Where-Object Result -eq 'PASSED').Count) passed, $failed failed, $(@($results | Where-Object Result -eq 'NOT TESTED').Count) not tested", '',
  '| Area | Expected | Actual | Result |', '| --- | --- | --- | --- |'
) + ($results | ForEach-Object { "| $($_.Area) | $($_.Expected) | $($_.Actual -replace '[\r\n|]+', ' ') | $($_.Result) |" })
Set-Content (Join-Path $ResultDir 'windows-validation.md') $report -Encoding UTF8
if (Test-Path (Join-Path $dataDir 'logs')) { Copy-Item (Join-Path $dataDir 'logs') $ResultDir -Recurse -Force }
Write-Host "`nReport: $(Join-Path $ResultDir 'windows-validation.md')"
if ($failed) { exit 1 }
