# Tests for the setup, launch and uninstall scripts. Works only in a new temporary folder; safe on any PC.
#   powershell -NoProfile -ExecutionPolicy Bypass -File apps\desktop-win\tests\installer-scripts.tests.ps1
$ErrorActionPreference = 'Stop'
$scripts = Join-Path (Split-Path $PSScriptRoot -Parent) 'installer-files'
$script:failed = 0
function Check([string]$Name, [bool]$Ok) {
  if ($Ok) { "PASS  $Name" } else { $script:failed++; "FAIL  $Name" }
}
function Get-ScriptFunction([string]$File, [string]$Name) {
  $ast = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $scripts $File), [ref]$null, [ref]$null)
  $found = $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false) | Where-Object { $_.Name -eq $Name }
  if (-not $found) { throw "$Name not found in $File" }
  [scriptblock]::Create($found.Extent.Text)
}
function New-TestFile([string]$Path, [string]$Text = 'x') {
  New-Item -ItemType Directory -Force (Split-Path $Path -Parent) | Out-Null
  Set-Content -LiteralPath $Path -Value $Text
}

$root = Join-Path ([System.IO.Path]::GetTempPath()) ('devlaunch-ps-' + [guid]::NewGuid())
New-Item -ItemType Directory $root | Out-Null
$saved = @{}
foreach ($name in 'ProgramFiles(x86)', 'ProgramFiles', 'LOCALAPPDATA', 'APPDATA', 'USERPROFILE') { $saved[$name] = [Environment]::GetEnvironmentVariable($name) }
try {
  foreach ($file in 'install-devlaunch.ps1', 'launch-desktop.ps1', 'uninstall.ps1', 'reminder-task.ps1', 'reminder-toast.ps1', 'open-link.ps1') {
    $errors = $null
    [void][System.Management.Automation.Language.Parser]::ParseFile((Join-Path $scripts $file), [ref]$null, [ref]$errors)
    Check "$file has no syntax errors" ($errors.Count -eq 0)
  }

  # Edge lookup
  . (Get-ScriptFunction 'launch-desktop.ps1' 'Get-EdgePath')
  [Environment]::SetEnvironmentVariable('ProgramFiles(x86)', (Join-Path $root 'Program Files (x86)'))
  [Environment]::SetEnvironmentVariable('ProgramFiles', (Join-Path $root 'Program Files'))
  [Environment]::SetEnvironmentVariable('LOCALAPPDATA', (Join-Path $root 'local'))
  Check 'no Edge installed: nothing is returned' (-not (Get-EdgePath))
  New-TestFile (Join-Path $root 'Program Files (x86)/Microsoft/Edge/Application/msedge.exe')
  Check 'Edge is found in Program Files (x86)' ("$(Get-EdgePath)" -like '*(x86)*msedge.exe')

  # Keeping the server running while DevLaunch is open
  & {
    . (Get-ScriptFunction 'launch-desktop.ps1' 'Get-DevLaunchBrowserId')
    . (Get-ScriptFunction 'launch-desktop.ps1' 'Watch-DevLaunch')
    $log = Join-Path $root 'launcher.log'; $edge = 'C:\d\edge-profile'
    function Get-OpenPageCount { $script:round++; & $script:pages }
    function Get-CimInstance {
      param($c, $Filter, $ErrorAction)
      [pscustomobject]@{ ProcessId = 7; CommandLine = 'msedge.exe --profile-directory=Default' }
      [pscustomobject]@{ ProcessId = 8; CommandLine = "msedge.exe --type=renderer --user-data-dir=`"$edge`"" }
      if ($script:round -le $script:edgeRounds) { [pscustomobject]@{ ProcessId = 200; CommandLine = "msedge.exe --user-data-dir=`"$edge`" --do-not-de-elevate" } }
    }
    $gone = [pscustomobject]@{ HasExited = $true }
    $running = [pscustomobject]@{ HasExited = $false; ExitCode = $null; Id = 1 }
    $start = { $script:starts++; [pscustomobject]@{ HasExited = $false; ExitCode = $null; Id = 2 } }
    function Reset([int]$EdgeRounds, [scriptblock]$Pages) { $script:round = 0; $script:starts = 0; $script:edgeRounds = $EdgeRounds; $script:pages = $Pages; $script:nodeProc = $running }

    Reset 0 { if ($script:round -le 30) { 1 } else { 0 } }
    Watch-DevLaunch $gone $start 1 'x' $edge $log -OpenSeconds 1 -CloseSeconds 1 -PauseMs 50
    Check 'the first Edge process ends: the server stays while a page is open' ($script:round -gt 30)
    Check 'the launcher ends after the page is closed' ("$(@(Get-Content $log)[-1])" -like '*was closed')
    Reset 40 { 0 }
    Watch-DevLaunch $gone $start 1 'x' $edge $log -OpenSeconds 1 -CloseSeconds 1 -PauseMs 50
    Check 'the first Edge process ends: the server stays while its replacement runs' ($script:round -gt 40)
    Reset 0 { 0 }
    Watch-DevLaunch $gone $start 1 'x' $edge $log -OpenSeconds 1 -CloseSeconds 1 -PauseMs 100
    Check 'the user''s own Edge windows do not keep DevLaunch running' ($script:round -lt 15)
    Reset 0 { if ($script:round -eq 3) { $script:nodeProc = [pscustomobject]@{ HasExited = $true; ExitCode = 1; Id = 1 }; -1 } elseif ($script:round -le 10) { 1 } else { 0 } }
    Watch-DevLaunch $gone $start 1 'x' $edge $log -OpenSeconds 1 -CloseSeconds 1 -PauseMs 50
    Check 'a server that stops is started again, once' ($script:starts -eq 1)
    Reset 0 { if ($script:round -le 2) { 1 } elseif ($script:round -le 10) { [System.Threading.Thread]::Sleep(200); -1 } elseif ($script:round -le 20) { 1 } else { 0 } }
    Watch-DevLaunch $gone $start 1 'x' $edge $log -OpenSeconds 1 -CloseSeconds 1 -PauseMs 50
    Check 'a server that does not answer for a while is not taken for a closed window' ($script:round -gt 20 -and $script:starts -eq 0)
    Reset 1000 { $script:nodeProc = [pscustomobject]@{ HasExited = $true; ExitCode = 1; Id = 1 }; -1 }
    $message = try { Watch-DevLaunch $gone $start 1 'x' $edge $log -PauseMs 10; '' } catch { $_.Exception.Message }
    Check 'a server that cannot run is not restarted forever' ($script:starts -eq 5 -and $message -like '*keeps stopping*')
  }

  # Links from notifications: any website can open them, so everything unexpected is refused
  & {
    . (Get-ScriptFunction 'open-link.ps1' 'Read-DevLaunchLink')
    $nonce = 'a' * 32
    Check 'link: opens a module' ((Read-DevLaunchLink 'devlaunch://continue/data-science/ds-1-values').Page -eq 'learn/data-science/ds-1-values')
    Check 'link: snooze carries the secret' ((Read-DevLaunchLink "devlaunch://snooze/?n=$nonce").Nonce -eq $nonce)
    $bad = 'devlaunch://continue/../../x', 'devlaunch://continue/a b', 'devlaunch://disable', "devlaunch://disable?n=$nonce&x=1", 'devlaunch://continue/a -Page x',
      'devlaunch://run/calc.exe', 'http://open', '', "devlaunch://open`" -Command calc", "devlaunch://snooze?n=$($nonce.ToUpper())"
    Check 'link: anything else is refused' (@($bad | Where-Object { Read-DevLaunchLink $_ }).Count -eq 0)
  }
  # Notification text is data, never markup
  & {
    . (Get-ScriptFunction 'reminder-toast.ps1' 'New-ReminderXml')
    $xml = [xml](New-ReminderXml ([pscustomobject]@{ title = 'A & B <b>'; body = '"x" </text><text>y'; link = 'continue/data-science/ds-1-git'; nonce = 'a' * 32 }))
    Check 'reminder: special characters stay text' ($xml.toast.visual.binding.text.Count -eq 2 -and $xml.toast.visual.binding.text[0] -eq 'A & B <b>')
    Check 'reminder: three buttons, each a devlaunch link' (@($xml.toast.actions.action | Where-Object { $_.arguments -like 'devlaunch://*' -and $_.activationType -eq 'protocol' }).Count -eq 3)
  }

  # Install folder
  . (Get-ScriptFunction 'install-devlaunch.ps1' 'Resolve-DevLaunchDir')
  $docs = Join-Path $root 'docs'; $empty = Join-Path $root 'empty'; $app = Join-Path $root 'app'
  New-TestFile (Join-Path $docs 'thesis.txt'); New-Item -ItemType Directory $empty | Out-Null
  New-TestFile (Join-Path $app 'assets/server/index.js')
  Check 'an empty folder is used as it is' ((Resolve-DevLaunchDir $empty) -eq $empty)
  Check 'a folder with other files gets a DevLaunch subfolder' ((Resolve-DevLaunchDir $docs) -eq (Join-Path $docs 'DevLaunch'))
  Check 'an existing DevLaunch install is upgraded in place' ((Resolve-DevLaunchDir $app) -eq $app)
  $half = Join-Path $root 'half-installed'
  New-TestFile (Join-Path $half 'assets/web/index.html')
  New-TestFile (Join-Path $half '.devlaunch-installing')
  Check 'an interrupted installation is finished in the same folder' ((Resolve-DevLaunchDir $half) -eq $half)
  $drive = [System.IO.Path]::GetPathRoot($root)
  if (-not (Test-Path (Join-Path $drive 'DevLaunch'))) {
    Check 'a drive root gets a DevLaunch subfolder' ((Resolve-DevLaunchDir $drive) -eq (Join-Path $drive 'DevLaunch'))
  }

  # Stopping the server
  $pidFile = Join-Path $root 'server.pid'; Set-Content $pidFile 4242
  foreach ($file in 'install-devlaunch.ps1', 'launch-desktop.ps1', 'uninstall.ps1') {
    & {
      . (Get-ScriptFunction $file 'Stop-DevLaunchServer')
      $script:killed = $null
      function Stop-Process { param($Id, [switch]$Force, $ErrorAction) $script:killed = $Id }
      function Start-Sleep { }
      function Get-CimInstance { param($c, $Filter, $ErrorAction) $script:fake }
      $script:fake = [pscustomobject]@{ Name = 'winword.exe'; CommandLine = 'winword.exe' }
      Stop-DevLaunchServer $pidFile
      Check "${file}: an unrelated program is left alone" ($null -eq $script:killed)
      $script:fake = [pscustomobject]@{ Name = 'node.exe'; CommandLine = 'node.exe C:\work\my-api\index.js' }
      Stop-DevLaunchServer $pidFile
      Check "${file}: another Node.js program is left alone" ($null -eq $script:killed)
      $script:fake = [pscustomobject]@{ Name = 'node.exe'; CommandLine = '"C:\a\assets\runtime\node.exe" "C:\a\assets\server\index.js"' }
      Stop-DevLaunchServer $pidFile
      Check "${file}: the DevLaunch server is stopped" ($script:killed -eq 4242)
    }
  }

  # Stopping a leftover launcher
  foreach ($file in 'install-devlaunch.ps1', 'uninstall.ps1') {
    & {
      . (Get-ScriptFunction $file 'Stop-DevLaunchLauncher')
      $script:stopped = @()
      function Stop-Process { param($Id, [switch]$Force, $ErrorAction) $script:stopped += $Id }
      function Get-CimInstance {
        param($c, $Filter, $ErrorAction)
        $mine = Join-Path $app 'launch-desktop.ps1'
        [pscustomobject]@{ ProcessId = 11; CommandLine = "powershell.exe -NoProfile -WindowStyle Hidden -File `"$mine`"" }
        [pscustomobject]@{ ProcessId = 12; CommandLine = 'powershell.exe -File "C:\work\launch-desktop.ps1"' }
        [pscustomobject]@{ ProcessId = 13; CommandLine = 'powershell.exe' }
        [pscustomobject]@{ ProcessId = 14; CommandLine = $null }
      }
      Stop-DevLaunchLauncher $app
      Check "${file}: only this installation's launcher is stopped" (($script:stopped -join ',') -eq '11')
    }
  }

  # Upgrades and the registered folder (registry upgrade defect WIN-REG-01..04)
  foreach ($file in 'install-devlaunch.ps1', 'uninstall.ps1') {
    & {
      . (Get-ScriptFunction $file 'Get-FullFolder')
      . (Get-ScriptFunction $file 'Test-SameFolder')
      Check "${file}: one folder written two ways is the same folder" ((Test-SameFolder 'C:\A\B' 'c:\a\b\') -and (Test-SameFolder 'C:\A\B' 'C:\A\X\..\B'))
      Check "${file}: different folders are different" ((-not (Test-SameFolder 'C:\A\B' 'C:\A\BC')) -and (-not (Test-SameFolder '' 'C:\A')))
    }
  }
  & {
    . (Get-ScriptFunction 'install-devlaunch.ps1' 'Get-FullFolder')
    . (Get-ScriptFunction 'install-devlaunch.ps1' 'Test-NestedFolder')
    Check 'nested folders are recognised' ((Test-NestedFolder 'C:\A' 'C:\A\B') -and (Test-NestedFolder 'C:\A\B\' 'C:\A') -and (-not (Test-NestedFolder 'C:\A\B' 'C:\A\BC')))
  }
  & {
    . (Get-ScriptFunction 'install-devlaunch.ps1' 'Get-RegisteredInstall')
    function Get-ItemProperty { param($LiteralPath, $ErrorAction) $script:fakeReg }
    $script:fakeReg = $null
    Check 'setup: nothing registered, no previous folder' ($null -eq (Get-RegisteredInstall 'HKCU:\x'))
    $script:fakeReg = [pscustomobject]@{ InstallLocation = $app }
    Check 'setup: an upgrade goes to the registered folder' ((Get-RegisteredInstall 'HKCU:\x') -eq $app)
    $script:fakeReg = [pscustomobject]@{ InstallLocation = (Join-Path $root 'deleted-by-hand') }
    Check 'setup: a registered folder whose files are gone is not used' ($null -eq (Get-RegisteredInstall 'HKCU:\x'))
  }
  & {
    . (Get-ScriptFunction 'uninstall.ps1' 'Get-FullFolder')
    . (Get-ScriptFunction 'uninstall.ps1' 'Test-SameFolder')
    . (Get-ScriptFunction 'uninstall.ps1' 'Test-OwnsRegistration')
    function Get-ItemProperty { param($LiteralPath, $ErrorAction) $script:fakeReg }
    $leftover = Join-Path $root 'leftover-copy'
    $script:fakeReg = [pscustomobject]@{ InstallLocation = $app }
    Check 'uninstall: a leftover copy elsewhere leaves the registration alone' (-not (Test-OwnsRegistration 'HKCU:\x' $leftover))
    Check 'uninstall: the registered copy removes its registration' (Test-OwnsRegistration 'HKCU:\x' "$app\")
    $script:fakeReg = $null
    Check 'uninstall: nothing registered, nothing to protect' (Test-OwnsRegistration 'HKCU:\x' $leftover)
    $script:fakeReg = [pscustomobject]@{ InstallLocation = (Join-Path $root 'deleted-by-hand') }
    Check 'uninstall: a registration whose files are gone is cleaned up' (Test-OwnsRegistration 'HKCU:\x' $leftover)
  }
  foreach ($file in 'install-devlaunch.ps1', 'uninstall.ps1') {
    & {
      . (Get-ScriptFunction $file 'Stop-DevLaunchRuntime')
      $script:stopped = @()
      function Stop-Process { param($Id, [switch]$Force, $ErrorAction) $script:stopped += $Id }
      function Start-Sleep { }
      function Get-CimInstance {
        param($c, $Filter, $ErrorAction)
        [pscustomobject]@{ ProcessId = 21; ExecutablePath = (Join-Path $app 'assets\runtime\node.exe') }
        [pscustomobject]@{ ProcessId = 22; ExecutablePath = 'C:\Program Files\nodejs\node.exe' }
        [pscustomobject]@{ ProcessId = 23; ExecutablePath = $null }
        [pscustomobject]@{ ProcessId = 24; ExecutablePath = (Join-Path $app 'assets\runtime\node.exe.old') }
      }
      Stop-DevLaunchRuntime $app
      Check "${file}: only this installation's own node.exe is stopped" (($script:stopped -join ',') -eq '21')
    }
    & {
      . (Get-ScriptFunction $file 'Test-ShortcutTargets')
      $lnk = Join-Path $root "shortcut-$file.lnk"
      $sc = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
      $sc.TargetPath = 'powershell.exe'
      $sc.Arguments = "-NoProfile -File `"$(Join-Path $app 'launch-desktop.ps1')`""
      $sc.Save()
      Check "${file}: a shortcut to this folder is recognised" (Test-ShortcutTargets $lnk $app)
      Check "${file}: a shortcut to another folder is not" (-not (Test-ShortcutTargets $lnk (Join-Path $root 'other')))
      Check "${file}: a missing shortcut is not" (-not (Test-ShortcutTargets (Join-Path $root 'none.lnk') $app))
    }
  }

  # Removing owned files
  . (Get-ScriptFunction 'uninstall.ps1' 'Get-OwnedFiles')
  . (Get-ScriptFunction 'uninstall.ps1' 'Remove-OwnedFiles')
  $dir = Join-Path $root 'with-manifest'
  foreach ($f in 'icon.ico', 'uninstall.ps1', 'assets/server/index.js', 'assets/server/db/a.js', 'assets/my-photos/cat.jpg', 'notes.docx') { New-TestFile (Join-Path $dir $f) }
  New-TestFile (Join-Path $root 'outside.txt')
  Set-Content (Join-Path $dir 'install-manifest.txt') @('icon.ico', 'uninstall.ps1', 'assets\server\index.js', 'assets/server/db/a.js', '..\outside.txt', (Join-Path $root 'outside.txt'))
  Remove-OwnedFiles $dir (@(Get-OwnedFiles $dir) + 'install-manifest.txt')
  Check 'manifest: every DevLaunch file is removed' (-not (Test-Path (Join-Path $dir 'assets/server')) -and -not (Test-Path (Join-Path $dir 'icon.ico')))
  Check 'manifest: the user''s own files stay, even inside assets' ((Test-Path (Join-Path $dir 'notes.docx')) -and (Test-Path (Join-Path $dir 'assets/my-photos/cat.jpg')))
  Check 'manifest: entries outside the folder are ignored' (Test-Path (Join-Path $root 'outside.txt'))
  $old = Join-Path $root 'old-version'
  foreach ($f in 'icon.ico', 'uninstall.ps1', 'launch-desktop.ps1', 'assets/server/index.js', 'assets/web/index.html', 'assets/runtime/node.exe', 'notes.docx') { New-TestFile (Join-Path $old $f) }
  Remove-OwnedFiles $old @(Get-OwnedFiles $old)
  Check 'versions without a manifest: only DevLaunch files are removed' (((Get-ChildItem $old -Force).Name -join ',') -eq 'notes.docx')

  # Startup failures show the server's own sentence and where the data is, not only an exit code
  . (Get-ScriptFunction 'launch-desktop.ps1' 'Get-StartupFailureMessage')
  $data = Join-Path $root 'data'
  New-Item -ItemType Directory -Force (Join-Path $data 'backups') | Out-Null
  $log = Join-Path $root 'server-stderr.log'
  Set-Content $log @('(node:1) ExperimentalWarning: SQLite is an experimental feature', 'DEVLAUNCH_STARTUP_ERROR: Your DevLaunch progress file could not be opened because it is damaged. It was not changed or deleted.', 'Error: file is not a database')
  $msg = Get-StartupFailureMessage 3 $log $data
  Check 'startup failure: the plain reason is shown' ($msg -like 'Your DevLaunch progress file could not be opened because it is damaged.*')
  Check 'startup failure: the data and safety-copy folders are named' (($msg -like "*$data*") -and ($msg -like "*backups*"))
  Check 'startup failure: no stack trace is shown' ($msg -notlike '*file is not a database*')
  Set-Content $log 'some crash'
  Check 'startup failure without a reason still gives the exit code' ((Get-StartupFailureMessage 1 $log $data) -like '*exit code 1*')
} finally {
  foreach ($name in $saved.Keys) { [Environment]::SetEnvironmentVariable($name, $saved[$name]) }
  Remove-Item -LiteralPath $root -Recurse -Force
}
if ($script:failed) { "`n$($script:failed) failed"; exit 1 }
"`nAll script checks passed"
