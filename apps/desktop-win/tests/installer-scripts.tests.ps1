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
  foreach ($file in 'install-devlaunch.ps1', 'launch-desktop.ps1', 'uninstall.ps1') {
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

  # Edge restarting itself, as it does when it is started with administrator rights
  & {
    . (Get-ScriptFunction 'launch-desktop.ps1' 'Get-DevLaunchBrowserId')
    . (Get-ScriptFunction 'launch-desktop.ps1' 'Wait-DevLaunchWindow')
    $log = Join-Path $root 'launcher.log'
    $first = [pscustomobject]@{ Id = 100 } | Add-Member ScriptMethod WaitForExit { } -PassThru
    $script:open = $true; $script:waited = @()
    function Start-Sleep { param($Milliseconds, $Seconds) [System.Threading.Thread]::Sleep(50) }
    function Get-CimInstance {
      param($c, $Filter, $ErrorAction)
      [pscustomobject]@{ ProcessId = 7; CommandLine = 'msedge.exe --profile-directory=Default' }
      if ($script:open) {
        [pscustomobject]@{ ProcessId = 8; CommandLine = 'msedge.exe --type=renderer --user-data-dir="C:\d\edge-profile"' }
        [pscustomobject]@{ ProcessId = 200; CommandLine = 'msedge.exe --app=http://127.0.0.1:1/ --user-data-dir="C:\d\edge-profile" --do-not-de-elevate' }
      }
    }
    function Get-Process {
      param($Id, $ErrorAction)
      $script:waited += $Id
      [pscustomobject]@{ Id = $Id } | Add-Member ScriptMethod WaitForExit { param($ms) if ($script:waited.Count -ge 2) { $script:open = $false } } -PassThru
    }
    Wait-DevLaunchWindow $first 'C:\d\edge-profile' $log 2 1
    Check 'Edge restarts itself: the launcher waits for the process that shows the window' (($script:waited -join ',') -eq '200,200')
    Check 'Edge restarts itself: the launcher ends after the window is closed' ((Get-Content $log)[-1] -eq 'The window was closed')
    $script:waited = @()
    Wait-DevLaunchWindow $first 'C:\d\edge-profile' $log 1 1
    Check 'the user''s own Edge windows do not keep DevLaunch running' ($script:waited.Count -eq 0)
  }

  # Install folder
  . (Get-ScriptFunction 'install-devlaunch.ps1' 'Resolve-DevLaunchDir')
  $docs = Join-Path $root 'docs'; $empty = Join-Path $root 'empty'; $app = Join-Path $root 'app'
  New-TestFile (Join-Path $docs 'thesis.txt'); New-Item -ItemType Directory $empty | Out-Null
  New-TestFile (Join-Path $app 'assets/server/index.js')
  Check 'an empty folder is used as it is' ((Resolve-DevLaunchDir $empty) -eq $empty)
  Check 'a folder with other files gets a DevLaunch subfolder' ((Resolve-DevLaunchDir $docs) -eq (Join-Path $docs 'DevLaunch'))
  Check 'an existing DevLaunch install is upgraded in place' ((Resolve-DevLaunchDir $app) -eq $app)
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
} finally {
  foreach ($name in $saved.Keys) { [Environment]::SetEnvironmentVariable($name, $saved[$name]) }
  Remove-Item -LiteralPath $root -Recurse -Force
}
if ($script:failed) { "`n$($script:failed) failed"; exit 1 }
"`nAll script checks passed"
