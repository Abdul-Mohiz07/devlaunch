# Shows one notification. The text comes from the environment, never from a command line.
$ErrorActionPreference = 'Stop'
$appId = 'DevLaunch.Desktop'

function New-ReminderXml($Data) {
  $e = { param($Text) [System.Security.SecurityElement]::Escape([string]$Text) }
  $button = { param($Label, $Link) "<action content=`"$(& $e $Label)`" arguments=`"devlaunch://$(& $e $Link)`" activationType=`"protocol`"/>" }
  $actions = if ($Data.nonce) {
    (& $button 'Continue learning' $Data.link) + (& $button 'Remind me later' "snooze?n=$($Data.nonce)") + (& $button 'Turn off reminders' "disable?n=$($Data.nonce)")
  } else { & $button 'Open DevLaunch' 'open' }
  "<toast launch=`"devlaunch://$(& $e $Data.link)`" activationType=`"protocol`"><visual><binding template=`"ToastGeneric`">" +
    "<text>$(& $e $Data.title)</text><text>$(& $e $Data.body)</text></binding></visual><actions>$actions</actions></toast>"
}

$data = $env:DEVLAUNCH_REMINDER | ConvertFrom-Json
[void][Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
[void][Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime]
$sender = "HKCU:\Software\Classes\AppUserModelId\$appId"
if (-not (Test-Path $sender)) {
  New-Item -Path $sender -Force | Out-Null
  Set-ItemProperty -Path $sender -Name DisplayName -Value 'DevLaunch'
}
$notifier = [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($appId)
if ([string]$notifier.Setting -like 'Disabled*') { [string]$notifier.Setting; exit 3 }
$xml = New-Object Windows.Data.Xml.Dom.XmlDocument
$xml.LoadXml((New-ReminderXml $data))
$toast = New-Object Windows.UI.Notifications.ToastNotification $xml
$toast.Tag = 'learning' # a newer reminder replaces the older one in the notification list
$notifier.Show($toast)
exit 0
