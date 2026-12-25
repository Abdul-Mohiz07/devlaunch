@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0windows-validation.ps1" -Installer "%~dp0..\DevLaunch-Setup-__VERSION__.exe" -OldInstaller "%~dp0..\previous-version\DevLaunch-Setup-1.0.0.exe" -ResultDir C:\Results\automatic
pause
