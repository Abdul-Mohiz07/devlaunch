# Troubleshooting Guide

## 1. Windows SmartScreen shows "Windows protected your PC"
`DevLaunch-Setup-<version>.exe` is currently **unsigned** (no Authenticode certificate). Verify the file's SHA-256 checksum against `DevLaunch-Setup-<version>.exe.sha256` using:
```powershell
Get-FileHash DevLaunch-Setup-<version>.exe -Algorithm SHA256
```
If the hash matches, click **More info > Run anyway**.

## 2. "Python is not recognized" after installing Python
Windows includes a Microsoft Store alias for `python.exe`. Open **Windows Settings > Apps > Advanced app settings > App execution aliases** and turn **Off** the Microsoft Store `python.exe` and `python3.exe` aliases, then restart your terminal.

## 3. Winget installation fails or stalls
- Ensure **App Installer** is up to date in the Microsoft Store.
- Run **Environment Doctor > Complete Audit** to verify Winget is reachable.
- If a download stalls, click **Cancel** or **Retry** in the Installation Center, or use the tool's **Official Site** link to download manually.

## 4. Restoring User Data
DevLaunch stores your SQLite database and settings in `%LOCALAPPDATA%\DevLaunch\devlaunch.db`. Open **Settings > Database Backup & Restore** to create or restore timestamped JSON snapshots.
