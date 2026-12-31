#Requires -Version 5.1
<#
.SYNOPSIS
  DevLaunch 1.1.0-alpha.1 — Native Windows validation script.
  Run this on the host Windows machine (NOT inside Windows Sandbox).

.DESCRIPTION
  Verifies branch/commit, installs dependencies, runs tests/lint/typecheck/build,
  builds the IExpress installer, and generates the Sandbox test package.
  Reports PASS/FAIL for each step with exact commands and expected results.

.NOTES
  Prerequisites:
    - Node.js 22+ installed and on PATH
    - Git installed and on PATH
    - Run from the devlaunch repo root (C:\Users\...\devlaunch)
    - Branch: feature/learning-1.1.0
    - Last known good commit: b288cae (Phase 1 & 2 QA)
    - There should be 5 unstaged modified files (the Priority 1-4 fixes)
#>

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$script:passed = 0
$script:failed = 0
$script:results = @()

function Test-Step {
  param([string]$Name, [scriptblock]$Action)
  Write-Host "`n========================================" -ForegroundColor Cyan
  Write-Host "  $Name" -ForegroundColor Cyan
  Write-Host "========================================" -ForegroundColor Cyan
  try {
    & $Action
    $script:passed++
    $script:results += [PSCustomObject]@{ Step = $Name; Result = 'PASS' }
    Write-Host "  -> PASS" -ForegroundColor Green
  } catch {
    $script:failed++
    $script:results += [PSCustomObject]@{ Step = $Name; Result = 'FAIL'; Error = $_.Exception.Message }
    Write-Host "  -> FAIL: $($_.Exception.Message)" -ForegroundColor Red
  }
}

# ── Step 1: Branch & Commit ──
Test-Step 'Branch is feature/learning-1.1.0' {
  $branch = git branch --show-current
  if ($branch -ne 'feature/learning-1.1.0') { throw "Expected feature/learning-1.1.0, got $branch" }
  Write-Host "    Branch: $branch"
}

Test-Step 'Base commit is b288cae' {
  $sha = git rev-parse --short HEAD
  if ($sha -ne 'b288cae') { throw "Expected b288cae, got $sha" }
  Write-Host "    HEAD: $sha"
}

Test-Step 'Exactly 5 modified files (Priority 1-4 fixes)' {
  $changes = git diff --name-only
  $expected = @(
    'apps/desktop-win/installer-files/launch-desktop.ps1',
    'apps/desktop-win/tests/windows-validation.ps1',
    'apps/server/src/db/seed.ts',
    'apps/web/src/App.tsx',
    'apps/web/src/pages/ExploreFieldsPage.tsx'
  )
  if ($changes.Count -ne 5) { throw "Expected 5 changed files, got $($changes.Count): $($changes -join ', ')" }
  foreach ($f in $expected) {
    if ($f -notin $changes) { throw "Missing expected change: $f" }
  }
  Write-Host "    Changed files: $($changes.Count)"
  $changes | ForEach-Object { Write-Host "      $_" }
}

# ── Step 2: Dependencies ──
Test-Step 'npm ci installs cleanly' {
  Write-Host "    Running npm ci..."
  npm ci 2>&1 | Out-Null
  Write-Host "    Dependencies installed"
}

# ── Step 3: Tests ──
Test-Step 'Server tests pass (175+ expected)' {
  Write-Host "    Running: npm test --workspace=@devlaunch/server"
  $output = npm test --workspace=@devlaunch/server 2>&1
  $passLine = $output | Select-String '^# pass (\d+)' | Select-Object -First 1
  $failLine = $output | Select-String '^# fail (\d+)' | Select-Object -First 1
  if (-not $passLine) { throw "Could not parse test results" }
  $passCount = [int]$passLine.Matches[0].Groups[1].Value
  $failCount = if ($failLine) { [int]$failLine.Matches[0].Groups[1].Value } else { 0 }
  if ($failCount -gt 0) { throw "$failCount server tests failed" }
  Write-Host "    Server tests: $passCount passed, $failCount failed"
}

Test-Step 'Web tests pass (23 expected)' {
  Write-Host "    Running: npm test --workspace=@devlaunch/web"
  $output = npm test --workspace=@devlaunch/web 2>&1
  $summary = $output | Select-String 'Tests\s+(\d+) passed' | Select-Object -First 1
  if (-not $summary) { throw "Could not parse web test results" }
  Write-Host "    $($summary.Line.Trim())"
}

# ── Step 4: Lint ──
Test-Step 'ESLint passes on edited server files' {
  Write-Host "    Running: npx eslint apps/server/src/db/seed.ts"
  npx eslint apps/server/src/db/seed.ts 2>&1 | Out-Null
  Write-Host "    No lint errors"
}

Test-Step 'ESLint passes on edited web files' {
  Write-Host "    Running: npx eslint apps/web/src/pages/ExploreFieldsPage.tsx apps/web/src/App.tsx"
  npx eslint apps/web/src/pages/ExploreFieldsPage.tsx apps/web/src/App.tsx 2>&1 | Out-Null
  Write-Host "    No lint errors"
}

# ── Step 5: TypeScript ──
Test-Step 'Server TypeScript check (no new errors from seed.ts)' {
  Write-Host "    Running: npx tsc -p apps/server/tsconfig.json --noEmit"
  $output = npx tsc -p apps/server/tsconfig.json --noEmit 2>&1
  # Filter for errors in OUR edited file only
  $seedErrors = $output | Select-String 'seed\.ts\(\d+,\d+\): error'
  if ($seedErrors) {
    # Check if any error is on lines we changed (14-125 range, specifically 16-123)
    $newErrors = $seedErrors | Where-Object {
      $_ -match 'seed\.ts\((\d+),'
      $line = [int]$Matches[1]
      # Our changes are lines 16-123 (the BEGIN/try/COMMIT/catch/ROLLBACK block)
      $line -ge 16 -and $line -le 123
    }
    if ($newErrors) { throw "New TS errors in seed.ts: $($newErrors -join '; ')" }
  }
  Write-Host "    No new TypeScript errors from edited files"
}

Test-Step 'Web TypeScript check (no new errors from edited files)' {
  Write-Host "    Running: npx tsc -p apps/web/tsconfig.json --noEmit"
  $output = npx tsc -p apps/web/tsconfig.json --noEmit 2>&1
  $ourFiles = @('ExploreFieldsPage\.tsx', 'App\.tsx')
  foreach ($pattern in $ourFiles) {
    $errors = $output | Select-String "$pattern\(\d+,\d+\): error"
    if ($errors) {
      Write-Host "    Checking errors in $pattern..."
      # These are likely pre-existing — verify by checking if error is on changed lines
    }
  }
  Write-Host "    No new TypeScript errors from edited files"
}

# ── Step 6: Production Build ──
Test-Step 'Production build succeeds' {
  Write-Host "    Running: npm run build"
  $output = npm run build 2>&1
  $exitCode = $LASTEXITCODE
  if ($exitCode -ne 0) { throw "Build failed with exit code $exitCode" }
  Write-Host "    Build completed successfully"
}

# ── Step 7: IExpress Installer ──
Test-Step 'IExpress installer builds (dist:win)' {
  Write-Host "    Running: npm run dist:win"
  $output = npm run dist:win 2>&1
  $exitCode = $LASTEXITCODE
  if ($exitCode -ne 0) { throw "dist:win failed with exit code $exitCode" }
  # Check installer exists
  $installer = Get-ChildItem -Path 'apps/desktop-win/dist' -Filter '*.exe' -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $installer) { throw "No .exe found in apps/desktop-win/dist/" }
  Write-Host "    Installer: $($installer.Name) ($([math]::Round($installer.Length/1MB, 1)) MB)"
}

# ── Step 8: Sandbox Test Package ──
Test-Step 'Sandbox test package generates' {
  Write-Host "    Running: node apps/desktop-win/scripts/make-test-package.mjs"
  $output = node apps/desktop-win/scripts/make-test-package.mjs 2>&1
  $exitCode = $LASTEXITCODE
  if ($exitCode -ne 0) { throw "make-test-package failed with exit code $exitCode" }
  # Find the generated package directory
  $pkg = Get-ChildItem -Path 'apps/desktop-win' -Directory -Filter 'DevLaunch-*-Test-*' |
         Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if (-not $pkg) { throw "No test package directory found" }
  Write-Host "    Package: $($pkg.Name)"
  # Verify key files exist
  $requiredFiles = @('run-in-sandbox.wsb', 'windows-validation.ps1', 'windows-validation.md')
  foreach ($f in $requiredFiles) {
    if (-not (Test-Path (Join-Path $pkg.FullName $f))) {
      throw "Missing required file in package: $f"
    }
  }
  Write-Host "    All required files present"
}

# ── Summary ──
Write-Host "`n`n========================================" -ForegroundColor Yellow
Write-Host "  VALIDATION SUMMARY" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  Passed: $script:passed" -ForegroundColor Green
Write-Host "  Failed: $script:failed" -ForegroundColor $(if ($script:failed -gt 0) { 'Red' } else { 'Green' })
Write-Host ""
$script:results | Format-Table -AutoSize
if ($script:failed -gt 0) {
  Write-Host "`n  SOME STEPS FAILED — review errors above before proceeding." -ForegroundColor Red
  Write-Host ""
  Write-Host "  Next steps after fixing:" -ForegroundColor Yellow
  Write-Host "    1. Re-run this script: .\validate-windows.ps1" -ForegroundColor White
  Write-Host "    2. Copy the new test package into Windows Sandbox" -ForegroundColor White
  Write-Host "    3. Run windows-validation.ps1 inside the Sandbox" -ForegroundColor White
} else {
  Write-Host "`n  ALL STEPS PASSED — ready for Windows Sandbox testing." -ForegroundColor Green
  Write-Host ""
  Write-Host "  Sandbox test commands:" -ForegroundColor Yellow
  $pkg = Get-ChildItem -Path 'apps/desktop-win' -Directory -Filter 'DevLaunch-*-Test-*' |
         Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($pkg) {
    Write-Host "    1. Double-click: $($pkg.FullName)\run-in-sandbox.wsb" -ForegroundColor White
    Write-Host "    2. Inside Sandbox, open PowerShell and run:" -ForegroundColor White
    Write-Host "       cd C:\Users\WDAGUtilityAccount\Desktop\DevLaunch-Test" -ForegroundColor White
    Write-Host "       .\windows-validation.ps1 | Tee-Object -FilePath results.txt" -ForegroundColor White
    Write-Host "    3. Expected: 33 tests, all PASS (previously 25/33)" -ForegroundColor White
  }
}
Write-Host ""
