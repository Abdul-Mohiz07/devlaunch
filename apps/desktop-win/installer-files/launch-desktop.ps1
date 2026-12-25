param(
  [string]$InstallRoot = $PSScriptRoot,
  [switch]$HeadlessTest
)

$ErrorActionPreference = 'Stop'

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

$dataDir = Join-Path $env:LOCALAPPDATA 'DevLaunch'
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null

# Single-instance guard via named Mutex
$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, 'Local\DevLaunchDesktopSingleInstance', [ref]$createdNew)
if (-not $createdNew) {
  $portFile = Join-Path $dataDir 'active-port.txt'
  if (Test-Path $portFile) {
    $activePort = (Get-Content $portFile -Raw).Trim()
    if ($activePort) {
      $edgeProfile = Join-Path $dataDir 'edge-profile'
      $edgeExe = Get-EdgePath
      if ($edgeExe) {
        Start-Process -FilePath $edgeExe -ArgumentList "--app=http://127.0.0.1:$activePort", "--user-data-dir=`"$edgeProfile`""
      } else {
        Start-Process "http://127.0.0.1:$activePort"
      }
      exit 0
    }
  }
  Add-Type -AssemblyName System.Windows.Forms
  [System.Windows.Forms.MessageBox]::Show('DevLaunch is already running.', 'DevLaunch', 'OK', 'Information') | Out-Null
  exit 0
}

$pidFile = Join-Path $dataDir 'server.pid'
$portFile = Join-Path $dataDir 'active-port.txt'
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

$serverEntry = Join-Path $InstallRoot 'assets\server\index.js'
$stderrLog = Join-Path $logDir 'server-stderr.log'
$nodeProc = Start-Process -FilePath $nodeExe -ArgumentList "`"$serverEntry`"" -RedirectStandardError $stderrLog -WindowStyle Hidden -PassThru
Set-Content -Path $pidFile -Value "$($nodeProc.Id)"
Set-Content -Path $portFile -Value "$port"

try {
  $ready = $false
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 250
    if ($nodeProc.HasExited) {
      throw "DevLaunch backend exited unexpectedly (exit code $($nodeProc.ExitCode)). Check $stderrLog."
    }
    try {
      $resp = Invoke-WebRequest -Uri "http://127.0.0.1:$port/api/health" -UseBasicParsing -TimeoutSec 2
      if ($resp.StatusCode -eq 200) { $ready = $true; break }
    } catch {}
  }

  if (-not $ready) {
    throw "DevLaunch local engine failed to start on port $port."
  }

  if ($HeadlessTest) {
    Write-Output "READY:$port"
    exit 0
  }

  $edgeProfile = Join-Path $dataDir 'edge-profile'
  $edgeExe = Get-EdgePath

  if ($edgeExe) {
    $browserProc = Start-Process -FilePath $edgeExe -ArgumentList "--app=http://127.0.0.1:$port", "--user-data-dir=`"$edgeProfile`"" -PassThru
    $browserProc.WaitForExit()
  } else {
    Start-Process "http://127.0.0.1:$port"
    # This window is hidden, so waiting for a key press here would leave the server running forever
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show('DevLaunch is open in your browser. Click OK here when you want to stop it.', 'DevLaunch', 'OK', 'Information') | Out-Null
  }
} finally {
  if ($nodeProc -and -not $nodeProc.HasExited) {
    Stop-Process -Id $nodeProc.Id -Force -ErrorAction SilentlyContinue
  }
  Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
  Remove-Item $portFile -Force -ErrorAction SilentlyContinue
  $mutex.ReleaseMutex()
  $mutex.Dispose()
}
