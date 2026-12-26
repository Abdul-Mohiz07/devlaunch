# Turns learning reminders on or off in Windows, for the current user only and without administrator rights.
#   -Enable   creates the scheduled task, the devlaunch: link and the notification sender
#   -Disable  removes all three
#   -Status   prints the notification setting and whether the task exists
param([switch]$Enable, [switch]$Disable, [switch]$Status)
$ErrorActionPreference = 'Stop'
$taskName = 'DevLaunch Learning Reminder'
$appId = 'DevLaunch.Desktop'
$sender = "HKCU:\Software\Classes\AppUserModelId\$appId"
$protocol = 'HKCU:\Software\Classes\devlaunch'

if ($Status) {
  $setting = 'Unknown'
  try {
    [void][Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
    $setting = [string][Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($appId).Setting
  } catch {}
  $task = if (Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue) { 'installed' } else { 'missing' }
  "$setting $task"
  exit 0
}

if ($Disable) {
  Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
  Remove-Item $sender, $protocol -Recurse -Force -ErrorAction SilentlyContinue
  exit 0
}

if ($Enable) {
  New-Item -Path $sender -Force | Out-Null
  Set-ItemProperty -Path $sender -Name DisplayName -Value 'DevLaunch'

  # conhost --headless runs a console program without a window flashing up
  $conhost = Join-Path $env:SystemRoot 'System32\conhost.exe'
  $handler = Join-Path $PSScriptRoot 'open-link.ps1'
  New-Item -Path "$protocol\shell\open\command" -Force | Out-Null
  Set-ItemProperty -Path $protocol -Name '(default)' -Value 'URL:DevLaunch'
  Set-ItemProperty -Path $protocol -Name 'URL Protocol' -Value ''
  Set-ItemProperty -Path "$protocol\shell\open\command" -Name '(default)' -Value "`"$conhost`" --headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$handler`" `"%1`""

  $node = Join-Path $PSScriptRoot 'assets\runtime\node.exe'
  $check = Join-Path $PSScriptRoot 'assets\server\reminder.js'
  $action = New-ScheduledTaskAction -Execute $conhost -Argument "--headless `"$node`" --no-warnings `"$check`""
  # A repeating trigger instead of "at logon", which Windows can refuse without administrator rights. After a restart
  # the next check comes within 30 minutes of signing in, and one check shows at most one reminder.
  $trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(30) -RepetitionInterval (New-TimeSpan -Minutes 30)
  $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 2)
  Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Description 'Reminds you to continue learning. Turn it off in DevLaunch under Settings > Learning Reminders.' -Force | Out-Null
  exit 0
}
