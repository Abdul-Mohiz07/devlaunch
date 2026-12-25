param(
  [string]$InstallRoot = $PSScriptRoot,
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

# Edge can restart itself, for example without administrator rights when DevLaunch was started with them. The process
# we started then ends at once while the window is still opening, so follow the process that takes over.
function Wait-DevLaunchWindow($First, [string]$EdgeProfile, [string]$LogFile, [int]$RestartSeconds = 15, [int]$CloseSeconds = 3) {
  $clock = [System.Diagnostics.Stopwatch]::StartNew()
  $First.WaitForExit()
  Add-Content $LogFile "Edge process $($First.Id) ended after $([int]$clock.Elapsed.TotalSeconds) s"
  $limit = if ($clock.Elapsed.TotalSeconds -lt $RestartSeconds) { $RestartSeconds } else { $CloseSeconds }
  $followed = 0
  $clock.Restart()
  while ($clock.Elapsed.TotalSeconds -lt $limit) {
    $id = Get-DevLaunchBrowserId $EdgeProfile
    if (-not $id) { Start-Sleep -Milliseconds 500; continue }
    if ($id -ne $followed) { Add-Content $LogFile "Following Edge process $id"; $followed = $id }
    try { [void](Get-Process -Id $id -ErrorAction Stop).WaitForExit(60000) } catch { Start-Sleep -Seconds 2 }
    $limit = $CloseSeconds
    $clock.Restart()
  }
  Add-Content $LogFile $(if ($followed) { 'The window was closed' } else { 'No other Edge process took over' })
}

$dataDir = Join-Path $env:LOCALAPPDATA 'DevLaunch'
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
Set-Location $dataDir # a program's working folder cannot be deleted, so do not stay in the install folder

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
      [void](Open-DevLaunchWindow $activeUrl)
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
if (Test-Path $bundledNode) {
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
$env:PORT = "$port"

# Only this window gets the token for this run; the server refuses every request without it
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
$token = -join ($bytes | ForEach-Object { $_.ToString('x2') })
$env:DEVLAUNCH_SESSION_TOKEN = $token
$appUrl = "http://127.0.0.1:$port/#token=$token"

$serverEntry = Join-Path $InstallRoot 'assets\server\index.js'
$stderrLog = Join-Path $logDir 'server-stderr.log'
$nodeProc = Start-Process -FilePath $nodeExe -ArgumentList "`"$serverEntry`"" -RedirectStandardError $stderrLog -WindowStyle Hidden -PassThru
Set-Content -Path $pidFile -Value "$($nodeProc.Id)"
Remove-Item Env:\DEVLAUNCH_SESSION_TOKEN

try {
  $ready = $false
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 250
    if ($nodeProc.HasExited) {
      throw "DevLaunch backend exited unexpectedly (exit code $($nodeProc.ExitCode)). Check $stderrLog."
    }
    try {
      $resp = Invoke-WebRequest -Uri "http://127.0.0.1:$port/api/health" -Headers @{ 'X-DevLaunch-Token' = $token } -UseBasicParsing -TimeoutSec 8
      if ($resp.StatusCode -eq 200) { $ready = $true; break }
    } catch {}
  }

  if (-not $ready) {
    throw "DevLaunch local engine failed to start on port $port."
  }

  Set-Content -Path $urlFile -Value $appUrl

  if ($HeadlessTest) {
    Write-Output "READY:$port"
    exit 0
  }

  $browserProc = Open-DevLaunchWindow $appUrl
  if ($browserProc) {
    $launcherLog = Join-Path $logDir 'launcher.log' # never write the address here: it holds the session token
    Set-Content $launcherLog "Edge started as process $($browserProc.Id)"
    Wait-DevLaunchWindow $browserProc (Join-Path $dataDir 'edge-profile') $launcherLog
  } else {
    # This window is hidden, so waiting for a key press here would leave the server running forever
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show('DevLaunch is open in your browser. Click OK here when you want to stop it.', 'DevLaunch', 'OK', 'Information') | Out-Null
  }
} finally {
  if ($nodeProc -and -not $nodeProc.HasExited) {
    Stop-Process -Id $nodeProc.Id -Force -ErrorAction SilentlyContinue
  }
  Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
  Remove-Item $urlFile -Force -ErrorAction SilentlyContinue
  $mutex.ReleaseMutex()
  $mutex.Dispose()
}
