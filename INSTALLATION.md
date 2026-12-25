# DevLaunch Installation Guide

## Option 1: Standalone Windows Desktop Installer (Recommended)
1. Locate `apps/desktop-win/dist-installer/DevLaunch-Setup-<version>.exe` (and optional `.sha256` checksum).
2. Double-click the installer to launch the Setup Wizard.
3. Choose your installation directory (defaults to `%LOCALAPPDATA%\Programs\DevLaunch`; per-user install, no administrator privileges required).
4. Finish setup and launch **DevLaunch** from the Start Menu or Desktop shortcut.

### System Requirements (Windows Desktop Edition)
- **OS**: Windows 10 or Windows 11 (64-bit / x64).
- **Node.js**: **Bundled** (`v24.19.0` x64) inside the application (`assets\runtime\node.exe`). You do **not** need Node.js or npm installed globally.
- **Browser Runtime**: Uses Microsoft Edge (`msedge.exe --app=...`) for the native-style window (preinstalled on Windows 10/11; falls back to your default browser if Edge is absent).
- **Internet & Winget**:
  - **Works 100% offline**: Field catalog, software database, hardware detection, installed inventory, roadmaps, Project Lab, Environment Doctor, backups, and installation history.
  - **Requires internet / Winget**: Installing new third-party software via `winget`, opening external documentation links, or calling external cloud LLM APIs.

### Upgrading from Earlier Versions
- Run the new `DevLaunch-Setup-<version>.exe` installer pointing to your existing installation directory (default `%LOCALAPPDATA%\Programs\DevLaunch`).
- The installer automatically stops any running DevLaunch server, updates application binaries and shortcuts, runs SQLite schema migrations, and preserves `%LOCALAPPDATA%\DevLaunch\devlaunch.db`.
- Your SQLite database (`devlaunch.db`), encrypted API settings, logs, and backups are stored in `%LOCALAPPDATA%\DevLaunch` (outside the installation directory).
- Uninstalling via **Windows Settings > Apps > Installed apps > DevLaunch > Uninstall** removes the application files, shortcuts, and registry entry while **preserving `%LOCALAPPDATA%\DevLaunch`**.
- Reinstalling or upgrading over an existing installation preserves your database and settings automatically.

## Option 2: Running from Source (Developers)
```powershell
npm ci
npm run build
npm run dev:server
npm run dev:web
```
Open the link that `dev:server` prints. It contains the session token for that run; without it the server refuses requests.
