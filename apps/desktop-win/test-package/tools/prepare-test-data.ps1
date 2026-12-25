# Creates disposable test data inside Windows Sandbox
$ErrorActionPreference = 'Stop'
if ($env:USERNAME -ne 'WDAGUtilityAccount') {
  Write-Host 'Stopped: this tool only runs inside Windows Sandbox. Nothing was changed.' -ForegroundColor Red
  exit 1
}

$root = 'C:\DevLaunchTest'
New-Item -ItemType Directory -Force "$root\tools", "$root\My Projects\photos" | Out-Null
Set-Content "$root\My Projects\keep-me.txt" 'This file is not part of DevLaunch and must survive uninstalling.'
Set-Content "$root\My Projects\photos\photo.txt" 'This file is not part of DevLaunch and must survive uninstalling.'

# A pretend Visual Studio Code: a .cmd file on PATH, like the real one
Set-Content "$root\tools\code.cmd" "@echo off`r`necho 1.95.3`r`necho pretend-build`r`necho x64" -Encoding ASCII
$userPath = "$([Environment]::GetEnvironmentVariable('Path', 'User'))"
if ($userPath -notlike "*$root\tools*") {
  [Environment]::SetEnvironmentVariable('Path', "$userPath;$root\tools".TrimStart(';'), 'User')
}

# A pretend KiCad: an entry in Windows' list of installed apps
$key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\DevLaunchTest-KiCad'
New-Item -Path $key -Force | Out-Null
Set-ItemProperty $key -Name DisplayName -Value 'KiCad 8.0'
Set-ItemProperty $key -Name DisplayVersion -Value '8.0.5'
Set-ItemProperty $key -Name InstallLocation -Value "$root\tools"

Write-Host "Test data is ready in $root" -ForegroundColor Green
