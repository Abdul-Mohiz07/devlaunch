param(
  [string]$InstallRoot = $PSScriptRoot,
  [string]$Page = '',
  [switch]$HeadlessTest
)

$ErrorActionPreference = 'Stop'

# This script runs in a hidden window: without a message, a failure would look as if nothing happened
trap {
  $message = "DevLaunch could not start.`n`n$($_.Exception.Message)"
  if ($HeadlessTest) {
    [Console]::Error.WriteLine($message)
  } else {
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show($message, 'DevLaunch', 'OK', 'Error') | Out-Null
  }
  exit 1
}

# ${env:ProgramFiles(x86)} needs braces: "$env:ProgramFiles(x86)" expands to "C:\Program Files(x86)" (no space),
# which never exists, so Edge app mode was never used.
function Get-EdgePath {
  @(${env:ProgramFiles(x86)}, $env:ProgramFiles, $env:LOCALAPPDATA) |
    Where-Object { $_ } |
    ForEach-Object { Join-Path $_ 'Microsoft\Edge\Application\msedge.exe' } |
    Where-Object { Test-Path $_ } |
    Select-Object -First 1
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

function Open-DevLaunchWindow([string]$Url) {
  $edgeExe = Get-EdgePath
  if (-not $edgeExe) {
    Start-Process $Url
    return $null
  }
  $edgeProfile = Join-Path $dataDir 'edge-profile'
  Start-Process -FilePath $edgeExe -PassThru -ArgumentList "--app=$Url", "--user-data-dir=`"$edgeProfile`"", '--no-first-run', '--no-default-browser-check', '--disable-background-mode'
}

# The main Edge process that shows DevLaunch. Its helper processes have a --type argument.
function Get-DevLaunchBrowserId([string]$EdgeProfile) {
  Get-CimInstance Win32_Process -Filter "Name = 'msedge.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -and $_.CommandLine.Contains($EdgeProfile) -and $_.CommandLine -notlike '* --type=*' } |
    Select-Object -First 1 -ExpandProperty ProcessId
}

# How many DevLaunch pages are open, as counted by the server; -1 when it does not answer
function Get-OpenPageCount([int]$Port, [string]$Token) {
  try {
    [int](Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/presence" -Headers @{ 'X-DevLaunch-Token' = $Token } -UseBasicParsing -TimeoutSec 5).pages
  } catch { -1 }
}

# Always the same port and token, so that open pages can carry on after a restart
function Start-DevLaunchServer([string]$NodeExe, [string]$ServerEntry, [int]$Port, [string]$Token, [string]$ErrorLog, [string]$PidFile) {
  if ((Test-Path $ErrorLog) -and (Get-Item $ErrorLog).Length) {
    Copy-Item $ErrorLog "$ErrorLog.previous" -Force # keep the reason why it stopped
  }
  $env:PORT = "$Port"
  $env:DEVLAUNCH_SESSION_TOKEN = $Token
  try {
    $server = Start-Process -FilePath $NodeExe -ArgumentList "`"$ServerEntry`"" -RedirectStandardError $ErrorLog -WindowStyle Hidden -PassThru
  } finally {
    Remove-Item Env:\DEVLAUNCH_SESSION_TOKEN
  }
  [void]$server.Handle # without this, Windows PowerShell cannot tell the exit code later
  Set-Content -Path $PidFile -Value "$($server.Id)"
  $server
}

# Returns when DevLaunch is no longer open. Until then the server is started again whenever it stops.
# Open pages count, not only the Edge process we started: Edge can restart itself, for example without
# administrator rights, and the process we started then ends while the window stays open.
function Watch-DevLaunch($Browser, [scriptblock]$StartServer, [int]$Port, [string]$Token, [string]$EdgeProfile, [string]$LogFile, [int]$OpenSeconds = 60, [int]$CloseSeconds = 5, [int]$ReconnectSeconds = 90, [int]$PauseMs = 1000) {
  $write = { param($Text) Add-Content $LogFile "$(Get-Date -Format 'HH:mm:ss') $Text" }
  $limit = $OpenSeconds
  $sinceOpen = [System.Diagnostics.Stopwatch]::StartNew()
  $restarts = @()
  $unanswered = 0
  while ($sinceOpen.Elapsed.TotalSeconds -lt $limit) {
    $pages = Get-OpenPageCount $Port $Token
    $unanswered = if ($pages -lt 0) { $unanswered + 1 } else { 0 }
    if ($script:nodeProc.HasExited -or $unanswered -ge 12) {
      & $write "The server stopped (exit code $($script:nodeProc.ExitCode), unanswered requests: $unanswered). Starting it again."
      if (-not $script:nodeProc.HasExited) { Stop-Process -Id $script:nodeProc.Id -Force -ErrorAction SilentlyContinue }
      $restarts = @($restarts | Where-Object { $_ -gt (Get-Date).AddMinutes(-2) }) + (Get-Date)
      if ($restarts.Count -gt 5) { throw 'The DevLaunch server keeps stopping. The reason is in server-stderr.log in the DevLaunch logs folder.' }
      $script:nodeProc = & $StartServer
      $unanswered = 0
      $limit = [Math]::Max($CloseSeconds, $ReconnectSeconds) # browsers slow down minimized windows, so they can take a minute to return
    }
    if ($pages -gt 0) {
      if ($limit -ne $CloseSeconds) { & $write 'The window is connected' }
      $limit = $CloseSeconds
      $sinceOpen.Restart()
    } elseif ($pages -lt 0) {
      $sinceOpen.Restart() # no answer says nothing about the window, so do not take it for closed
    } elseif (($Browser -and -not $Browser.HasExited) -or (Get-DevLaunchBrowserId $EdgeProfile)) {
      $sinceOpen.Restart()
    }
    Start-Sleep -Milliseconds $PauseMs
  }
  & $write 'DevLaunch was closed'
}

# The server writes one plain sentence after DEVLAUNCH_STARTUP_ERROR: when it cannot start (exit code 3).
# Show that sentence and where the learner's data and safety copies are, never only an exit code.
function Get-StartupFailureMessage([int]$ExitCode, [string]$ErrorLog, [string]$DataDir) {
  $reason = $null
  if (Test-Path -LiteralPath $ErrorLog) {
    $line = Get-Content -LiteralPath $ErrorLog -TotalCount 20 -ErrorAction SilentlyContinue | Where-Object { $_ -like 'DEVLAUNCH_STARTUP_ERROR:*' } | Select-Object -First 1
    if ($line) { $reason = $line.Substring('DEVLAUNCH_STARTUP_ERROR:'.Length).Trim() }
  }
  if (-not $reason) { $reason = "The DevLaunch local server stopped while starting (exit code $ExitCode)." }
  $backups = Join-Path $DataDir 'backups'
  $help = "Your progress is kept in:`n$DataDir`n"
  if (Test-Path -LiteralPath $backups) { $help += "Safety copies are in:`n$backups`n" }
  "$reason`n`n$help`nTechnical details are in:`n$ErrorLog"
}

# The page to open first, for example from a reminder
$fragment = if ($Page -cmatch '^learn/[a-z0-9-]{1,60}(/[a-z0-9-]{1,60})?$') { "&page=$Page" } else { '' }

$dataDir = Join-Path $env:LOCALAPPDATA 'DevLaunch'
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
Set-Location -LiteralPath $dataDir # a program's working folder cannot be deleted, so do not stay in the install folder

# Single-instance guard via named Mutex
$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, 'Local\DevLaunchDesktopSingleInstance', [ref]$createdNew)
if (-not $createdNew) {
  # The first launch may still be starting, so give it a few seconds to publish its address
  $urlFile = Join-Path $dataDir 'active-url.txt'
  for ($i = 0; $i -lt 20 -and -not (Test-Path $urlFile); $i++) { Start-Sleep -Milliseconds 250 }
  if (Test-Path $urlFile) {
    $activeUrl = "$(Get-Content $urlFile -Raw)".Trim()
    if ($activeUrl -match '^http://127\.0\.0\.1:\d+/#token=[0-9a-f]{64}$') {
      [void](Open-DevLaunchWindow "$activeUrl$fragment")
      exit 0
    }
  }
  Add-Type -AssemblyName System.Windows.Forms
  [System.Windows.Forms.MessageBox]::Show('DevLaunch is already running.', 'DevLaunch', 'OK', 'Information') | Out-Null
  exit 0
}

$pidFile = Join-Path $dataDir 'server.pid'
$urlFile = Join-Path $dataDir 'active-url.txt'
Remove-Item $urlFile, (Join-Path $dataDir 'active-port.txt') -Force -ErrorAction SilentlyContinue
$logDir = Join-Path $dataDir 'logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

# Clean up any orphaned server process from an unclean prior exit
if (Test-Path $pidFile) {
  Stop-DevLaunchServer $pidFile
  Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
}

# Prefer bundled standalone Node.js runtime; fall back to system node only if absent
$bundledNode = Join-Path $InstallRoot 'assets\runtime\node.exe'
# -LiteralPath: an install folder name with [ or ] would otherwise be read as a pattern
if (Test-Path -LiteralPath $bundledNode) {
  $nodeExe = $bundledNode
  $env:DEVLAUNCH_BUNDLED_RUNTIME = '1'
} else {
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if (-not $cmd) {
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show('DevLaunch runtime (node.exe) was not found. Please reinstall DevLaunch.', 'DevLaunch Error', 'OK', 'Error') | Out-Null
    exit 1
  }
  $nodeExe = $cmd.Source
  $env:DEVLAUNCH_BUNDLED_RUNTIME = '0'
}

$env:DEVLAUNCH_DB_PATH = Join-Path $dataDir 'devlaunch.db'
$env:DEVLAUNCH_STATIC_DIR = Join-Path $InstallRoot 'assets\web'

# Pick a free TCP port on 127.0.0.1
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
$listener.Start()
$port = $listener.LocalEndpoint.Port
$listener.Stop()

# Only this window gets the token for this run; the server refuses every request without it
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
$token = -join ($bytes | ForEach-Object { $_.ToString('x2') })
$appUrl = "http://127.0.0.1:$port/#token=$token"

$serverEntry = Join-Path $InstallRoot 'assets\server\index.js'
$stderrLog = Join-Path $logDir 'server-stderr.log'
$startServer = { Start-DevLaunchServer $nodeExe $serverEntry $port $token $stderrLog $pidFile }
$script:nodeProc = & $startServer

try {
  $ready = $false
  for ($i = 0; $i -lt 120; $i++) {
    Start-Sleep -Milliseconds 250
    if ($nodeProc.HasExited) {
      throw (Get-StartupFailureMessage $nodeProc.ExitCode $stderrLog $dataDir)
    }
    if ((Get-OpenPageCount $port $token) -ge 0) { $ready = $true; break }
  }

  if (-not $ready) {
    throw "DevLaunch local engine failed to start on port $port."
  }

  Set-Content -Path $urlFile -Value $appUrl

  if ($HeadlessTest) {
    Write-Output "READY:$port"
    exit 0
  }

  $browserProc = Open-DevLaunchWindow "$appUrl$fragment"
  $launcherLog = Join-Path $logDir 'launcher.log' # never write the address here: it holds the session token
  Set-Content $launcherLog "DevLaunch started at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
  # Without Edge, DevLaunch is a tab in the normal browser, which may put it to sleep: wait longer before closing
  $closeSeconds = if ($browserProc) { 5 } else { 600 }
  Watch-DevLaunch $browserProc $startServer $port $token (Join-Path $dataDir 'edge-profile') $launcherLog -CloseSeconds $closeSeconds
} finally {
  if ($script:nodeProc -and -not $script:nodeProc.HasExited) {
    Stop-Process -Id $script:nodeProc.Id -Force -ErrorAction SilentlyContinue
  }
  Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
  Remove-Item $urlFile -Force -ErrorAction SilentlyContinue
  $mutex.ReleaseMutex()
  $mutex.Dispose()
}
