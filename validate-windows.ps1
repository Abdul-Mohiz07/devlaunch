#Requires -Version 5.1
<#
.SYNOPSIS
  DevLaunch: build and check on the Windows host, before testing in Windows Sandbox.
  Run it on the host Windows PC, from the repository root. It never installs DevLaunch on this PC.

.DESCRIPTION
  Checks the branch, the commit and the working tree, installs dependencies from the lock file, runs lint, the
  automated tests, the PowerShell parser on every script and the installer script tests, builds the app, builds the
  IExpress installer (only when none of this version exists yet: installers are never overwritten) and the Sandbox
  test package. Each step reports PASS, FAIL or SKIP; a summary and a JSON file follow.

.PARAMETER ExpectedBranch
  The branch that must be checked out. Default: feature/learning-1.1.0
.PARAMETER ExpectedCommit
  Optional. The commit (short or full hash) that must be checked out. Without it, the script only reports HEAD.
.PARAMETER AllowLocalChanges
  Do not fail when the working tree has uncommitted changes (an installer should be built from committed code).
.PARAMETER SkipInstaller
  Do not build the installer or the Sandbox test package.

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File .\validate-windows.ps1
  powershell -NoProfile -ExecutionPolicy Bypass -File .\validate-windows.ps1 -ExpectedCommit 4c0c728
#>
param(
  [string]$ExpectedBranch = 'feature/learning-1.1.0',
  [string]$ExpectedCommit = '',
  [switch]$AllowLocalChanges,
  [switch]$SkipInstaller
)

# This file is plain ASCII on purpose: Windows PowerShell 5.1 reads a script without a BOM in the ANSI code page,
# and a typographic dash then contains a byte that ends a string early.
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'package.json'))) { throw 'Run this script from the DevLaunch repository root.' }

$script:results = New-Object System.Collections.ArrayList
$version = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'package.json') -Raw | ConvertFrom-Json).version

# Runs a program and returns its exit code and output. In Windows PowerShell 5.1, every line that a program writes to
# its error output becomes an error record, and with ErrorActionPreference Stop the first warning from npm would end
# the step: so the preference is Continue while the program runs, and only the exit code decides.
function Invoke-Native([string]$File, [string[]]$Arguments = @()) {
  $saved = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    $output = @(& $File @Arguments 2>&1 | ForEach-Object { "$_" })
    $code = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $saved
  }
  [pscustomobject]@{ ExitCode = $code; Output = $output }
}
function Assert-Native([string]$File, [string[]]$Arguments = @()) {
  if (-not (Get-Command $File -ErrorAction SilentlyContinue)) { throw "$File was not found. Install it and make sure it is on PATH." }
  Write-Host "    > $File $($Arguments -join ' ')"
  $run = Invoke-Native $File $Arguments
  if ($run.ExitCode -ne 0) {
    $run.Output | Select-Object -Last 25 | ForEach-Object { Write-Host "      $_" }
    throw "$File $($Arguments -join ' ') ended with exit code $($run.ExitCode)"
  }
  $run.Output
}

function Test-Step([string]$Name, [scriptblock]$Action) {
  Write-Host ''
  Write-Host "=== $Name" -ForegroundColor Cyan
  $result = 'PASS'
  $detail = ''
  try {
    $value = & $Action
    if ($value -is [string] -and $value.StartsWith('SKIP:')) { $result = 'SKIP'; $detail = $value.Substring(5).Trim() }
    elseif ($null -ne $value) { $detail = "$value" }
  } catch {
    $result = 'FAIL'
    $detail = $_.Exception.Message
  }
  $color = if ($result -eq 'PASS') { 'Green' } elseif ($result -eq 'SKIP') { 'Yellow' } else { 'Red' }
  Write-Host "    -> $result $detail" -ForegroundColor $color
  [void]$script:results.Add([pscustomobject]@{ Step = $Name; Result = $result; Detail = $detail })
}

# 1. Source
Test-Step "Branch is $ExpectedBranch" {
  $branch = "$(Assert-Native 'git' @('branch', '--show-current') | Select-Object -First 1)".Trim()
  if ($branch -ne $ExpectedBranch) { throw "Expected $ExpectedBranch, got '$branch'" }
  "Branch: $branch"
}
Test-Step 'Commit' {
  $head = "$(Assert-Native 'git' @('rev-parse', 'HEAD') | Select-Object -First 1)".Trim()
  if (-not $ExpectedCommit) { return "HEAD is $head (no -ExpectedCommit given, so it is only reported)" }
  $wanted = "$(Assert-Native 'git' @('rev-parse', '--verify', "$ExpectedCommit^{commit}") | Select-Object -First 1)".Trim()
  if ($wanted -ne $head) { throw "Expected $ExpectedCommit ($wanted), HEAD is $head" }
  "HEAD is $head"
}
Test-Step 'Working tree has no uncommitted changes' {
  $changes = @(Assert-Native 'git' @('status', '--porcelain') | Where-Object { "$_".Trim() })
  if ($changes.Count -eq 0) { return 'clean' }
  $list = ($changes | Select-Object -First 20) -join '; '
  if ($AllowLocalChanges) { return "SKIP: $($changes.Count) local change(s) allowed by -AllowLocalChanges: $list" }
  throw "$($changes.Count) uncommitted change(s): $list. Commit them, or run again with -AllowLocalChanges."
}
Test-Step 'Version is the same everywhere' { [void](Assert-Native 'npm.cmd' @('run', 'version:check')); "Version $version" }

# 2. Dependencies, lint, tests
Test-Step 'npm ci installs from the lock file' { [void](Assert-Native 'npm.cmd' @('ci', '--no-audit', '--no-fund')) }
Test-Step 'Lint (whole repository)' { [void](Assert-Native 'npm.cmd' @('run', 'lint')) }
Test-Step 'Automated tests (npm test)' {
  $output = Assert-Native 'npm.cmd' @('test')
  $pass = @($output | Select-String '^# pass (\d+)' | ForEach-Object { [int]$_.Matches[0].Groups[1].Value })
  $fail = @($output | Select-String '^# fail (\d+)' | ForEach-Object { [int]$_.Matches[0].Groups[1].Value })
  $web = @($output | Select-String 'Tests\s+(\d+) passed' | ForEach-Object { $_.Matches[0].Groups[1].Value })
  if ((($fail | Measure-Object -Sum).Sum) -gt 0) { throw "$(($fail | Measure-Object -Sum).Sum) test(s) failed" }
  "node --test: $(($pass | Measure-Object -Sum).Sum) passed; web: $($web -join ', ') passed"
}
Test-Step 'Every PowerShell script parses in Windows PowerShell' {
  $files = @(Assert-Native 'git' @('ls-files', '*.ps1') | Where-Object { "$_".Trim() })
  $bad = @()
  foreach ($file in $files) {
    $errors = $null
    [void][System.Management.Automation.Language.Parser]::ParseFile((Join-Path $PSScriptRoot $file), [ref]$null, [ref]$errors)
    if ($errors -and @($errors).Count) { $bad += "$file line $(@($errors)[0].Extent.StartLineNumber): $(@($errors)[0].Message)" }
  }
  if ($bad.Count) { throw ($bad -join '; ') }
  "$($files.Count) scripts, PowerShell $($PSVersionTable.PSVersion)"
}
Test-Step 'Installer script tests (temporary folder only)' {
  $output = Assert-Native 'powershell.exe' @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $PSScriptRoot 'apps\desktop-win\tests\installer-scripts.tests.ps1'))
  "$(@($output | Where-Object { $_ -like 'PASS*' }).Count) checks passed"
}

# 3. Build
Test-Step 'Production build' { [void](Assert-Native 'npm.cmd' @('run', 'build')) }

$installerDir = Join-Path $PSScriptRoot 'apps\desktop-win\dist-installer'
$installer = Join-Path $installerDir "DevLaunch-Setup-$version.exe"
Test-Step "IExpress installer DevLaunch-Setup-$version.exe" {
  if ($SkipInstaller) { return 'SKIP: -SkipInstaller' }
  $existed = Test-Path -LiteralPath $installer
  if (-not $existed) { [void](Assert-Native 'npm.cmd' @('run', 'dist:win')) }
  if (-not (Test-Path -LiteralPath $installer)) { throw "No installer at $installer" }
  $hash = (Get-FileHash -LiteralPath $installer -Algorithm SHA256).Hash.ToLowerInvariant()
  $recorded = "$(Get-Content -LiteralPath "$installer.sha256" -Raw)".Trim().Split(' ')[0].ToLowerInvariant()
  if ($hash -ne $recorded) { throw "The checksum file does not match the installer ($hash, recorded $recorded)" }
  $size = [math]::Round((Get-Item -LiteralPath $installer).Length / 1MB, 1)
  if ($existed) { return "SKIP: an installer of this version already existed and was not rebuilt (installers are never overwritten). Checked it: $size MB, SHA-256 $hash" }
  "$size MB, SHA-256 $hash"
}
$package = Join-Path $PSScriptRoot "DevLaunch-Windows-Test-Package-$version"
Test-Step 'Sandbox test package' {
  if ($SkipInstaller) { return 'SKIP: -SkipInstaller' }
  if (Test-Path -LiteralPath $package) { return "SKIP: $package already exists and may hold test results. Move it away to make a new one." }
  [void](Assert-Native 'node' @((Join-Path $PSScriptRoot 'apps\desktop-win\scripts\make-test-package.mjs')))
  $missing = @("DevLaunch-Setup-$version.exe", "DevLaunch-Setup-$version.exe.sha256", 'Start-Sandbox.wsb', 'TEST_CHECKLIST.md', 'tools\windows-validation.ps1') |
    Where-Object { -not (Test-Path -LiteralPath (Join-Path $package $_)) }
  if ($missing) { throw "Missing in the package: $($missing -join ', ')" }
  $package
}

# Summary
$failed = @($script:results | Where-Object { $_.Result -eq 'FAIL' }).Count
Write-Host ''
Write-Host '=== Summary' -ForegroundColor Yellow
$script:results | Format-Table -AutoSize -Wrap | Out-String -Width 200 | Write-Host
$resultDir = Join-Path $PSScriptRoot 'windows-test-results'
New-Item -ItemType Directory -Force -Path $resultDir | Out-Null
$json = Join-Path $resultDir 'validate-windows.json'
[pscustomobject]@{
  date = (Get-Date -Format o)
  version = $version
  powershell = "$($PSVersionTable.PSVersion)"
  windows = "$((Get-CimInstance Win32_OperatingSystem).Caption)"
  results = @($script:results)
} | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $json -Encoding UTF8
Write-Host "Saved: $json"
if ($failed) {
  Write-Host "$failed step(s) failed. Fix them and run this script again." -ForegroundColor Red
  exit 1
}
Write-Host 'No step failed. Next: run the Sandbox validation pack (see its README).' -ForegroundColor Green
if (Test-Path -LiteralPath (Join-Path $package 'Start-Sandbox.wsb')) { Write-Host "Manual test package: $(Join-Path $package 'Start-Sandbox.wsb')" }
exit 0
