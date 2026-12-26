# Tests learning reminders on a real Windows, without an installer. Runs only inside Windows Sandbox.
#   Part 1: consent, app closed, one notification for several journeys, quiet hours, all paused
#   Part 2: after a restart of the Sandbox, the task has to act by itself (up to 35 minutes)
param([string]$Source = 'C:\DevLaunch-Test\app', [string]$ResultDir = 'C:\Results', [switch]$AfterRestart, [switch]$SkipRestart)
$ErrorActionPreference = 'Stop'
if ($env:USERNAME -ne 'WDAGUtilityAccount') {
  Write-Host 'This test changes learning data and Windows tasks. It runs only inside Windows Sandbox.' -ForegroundColor Red
  exit 2
}
$app = Join-Path $env:LOCALAPPDATA 'Programs\DevLaunch'
$database = Join-Path $env:LOCALAPPDATA 'DevLaunch\devlaunch.db'
$taskName = 'DevLaunch Learning Reminder'
$appId = 'DevLaunch.Desktop'
$local = 'C:\DevLaunchReminderTest'
$report = Join-Path $ResultDir 'reminder-test.md'
$script:failed = 0

function Test-Step([string]$Name, [scriptblock]$Check) {
  try { $ok = [bool](& $Check); $detail = '' } catch { $ok = $false; $detail = " ($($_.Exception.Message))" }
  if (-not $ok) { $script:failed++ }
  $line = "$(if ($ok) { 'PASSED' } else { 'FAILED' })  $Name$detail"
  Write-Host $line -ForegroundColor $(if ($ok) { 'Green' } else { 'Red' })
  Add-Content $report "- $line" -Encoding UTF8
}
function Set-Scenario([string]$Name) {
  Clear-Notifications
  $out = & (Join-Path $app 'assets\runtime\node.exe') --no-warnings (Join-Path $local 'scenario.mjs') $app $database $Name
  if ($LASTEXITCODE -ne 0) { throw "Scenario $Name failed" }
  $out
}
function Get-State { Set-StrictMode -Off; (& (Join-Path $app 'assets\runtime\node.exe') --no-warnings (Join-Path $local 'scenario.mjs') $app $database 'state') | ConvertFrom-Json }
function Get-Notifications {
  [void][Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
  @([Windows.UI.Notifications.ToastNotificationManager]::History.GetHistory($appId))
}
function Clear-Notifications {
  try {
    [void][Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
    [Windows.UI.Notifications.ToastNotificationManager]::History.Clear($appId)
  } catch {}
}
function Invoke-Task {
  Start-ScheduledTask -TaskName $taskName
  Start-Sleep -Seconds 3
  for ($i = 0; $i -lt 60 -and (Get-ScheduledTask -TaskName $taskName).State -ne 'Ready'; $i++) { Start-Sleep -Seconds 1 }
  (Get-ScheduledTaskInfo -TaskName $taskName).LastTaskResult
}
function Test-AppClosed { -not (Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object { $_.CommandLine -like '*index.js*' }) }
function Get-Script([string]$Name, [string]$Argument) {
  $p = Start-Process powershell.exe -Wait -PassThru -WindowStyle Hidden -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$(Join-Path $app $Name)`" $Argument"
  $p.ExitCode
}
function Complete-Test {
  Add-Content $report "`nResult: $(if ($script:failed) { "$script:failed step(s) FAILED" } else { 'all steps of this part PASSED' })" -Encoding UTF8
  Write-Host "`nSaved in $report"
}

if (-not $AfterRestart) {
  New-Item -ItemType Directory -Force $app, $local, $ResultDir | Out-Null
  Copy-Item "$Source\*" $app -Recurse -Force
  Copy-Item (Join-Path $PSScriptRoot '*') $local -Force
  Set-Content $report "# Reminder test, part 1`n`n$((Get-CimInstance Win32_OperatingSystem).Caption) $([Environment]::OSVersion.Version), $(Get-Date -Format 'yyyy-MM-dd HH:mm')`n" -Encoding UTF8

  [void](Set-Scenario 'due')
  Test-Step 'Without consent there is no Windows task' { -not (Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue) }
  Test-Step 'Turning reminders on creates the task' { (Get-Script 'reminder-task.ps1' '-Enable') -eq 0 -and (Get-ScheduledTask -TaskName $taskName) }
  Test-Step 'DevLaunch is closed during these tests' { Test-AppClosed }

  Test-Step 'App closed: the task runs without an error' { (Invoke-Task) -eq 0 }
  Test-Step 'App closed: Windows accepted the notification' { (Get-State).lastResult -eq 'shown' }
  Test-Step 'Several journeys: exactly one notification' { (Get-Notifications).Count -eq 1 }
  Test-Step 'Several journeys: it is about the main one, not the paused one' { (Get-Notifications)[0].Content.GetXml() -like '*Data Science*' }
  Test-Step 'A second check shows nothing new' { [void](Invoke-Task); (Get-State).unanswered -eq 1 -and (Get-Notifications).Count -eq 1 }

  [void](Set-Scenario 'quiet')
  Test-Step 'Quiet hours: no notification' { [void](Invoke-Task); (Get-Notifications).Count -eq 0 -and (Get-State).unanswered -eq 0 }
  [void](Set-Scenario 'paused')
  Test-Step 'All journeys paused: no notification' { [void](Invoke-Task); (Get-Notifications).Count -eq 0 }
  [void](Set-Scenario 'due')
  Test-Step 'After the quiet hours the reminder comes' { [void](Invoke-Task); (Get-Notifications).Count -eq 1 }
  Test-Step 'A link with a wrong code cannot turn reminders off' { [void](Get-Script 'open-link.ps1' ('devlaunch://disable?n=' + '0' * 32)); (Get-State).enabled }
  Complete-Test
  if ($SkipRestart) { exit $script:failed }

  # Part 2 starts by itself after signing in
  [void](Set-Scenario 'due')
  $command = "powershell.exe -NoExit -ExecutionPolicy Bypass -File $local\reminder-test.ps1 -AfterRestart -ResultDir $ResultDir"
  Set-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\RunOnce' -Name 'DevLaunchReminderTest' -Value $command
  Write-Host "`nLook at the notification now, then press Enter. The Sandbox will restart; your PC will not." -ForegroundColor Cyan
  [void](Read-Host)
  Restart-Computer -Force
  exit 0
}

if (-not (Test-Path $ResultDir)) { $ResultDir = $local; $report = Join-Path $local 'reminder-test.md' }
Add-Content $report "`n# Part 2, after the restart, $(Get-Date -Format 'HH:mm')`n" -Encoding UTF8
Test-Step 'The task survived the restart' { Get-ScheduledTask -TaskName $taskName }
Test-Step 'DevLaunch was not started' { Test-AppClosed }
Write-Host 'Now the task has to act by itself. This takes up to 35 minutes. Do not start DevLaunch.' -ForegroundColor Cyan
for ($i = 0; $i -lt 210 -and (Get-State).unanswered -eq 0; $i++) { Start-Sleep -Seconds 10 }
Test-Step 'After the restart the reminder came by itself' { (Get-State).lastResult -eq 'shown' }
Test-Step 'Only one notification for the whole pause' { (Get-State).unanswered -eq 1 }
Write-Host 'Click "Continue learning" on the notification. DevLaunch should open the lesson. Then press Enter.' -ForegroundColor Cyan
$answer = Read-Host 'Did the right lesson open? (y/n)'
Test-Step 'The button opened the lesson (answered by the tester)' { $answer -eq 'y' }
Test-Step 'Turning reminders off removes the task and the link' {
  [void](Get-Script 'reminder-task.ps1' '-Disable')
  -not (Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue) -and -not (Test-Path 'HKCU:\Software\Classes\devlaunch')
}
Complete-Test
