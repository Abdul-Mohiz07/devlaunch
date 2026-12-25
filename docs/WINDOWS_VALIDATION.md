# Windows validation

Version 1.0.1-rc.1 has **not** been validated on Windows. It must not be released as stable until every row below is PASSED on a real Windows system.

## Run the automatic test

It runs in Windows Sandbox, a clean temporary Windows that disappears when you close it. Your own PC is not changed.

1. Turn on Windows Sandbox once: open "Turn Windows features on or off", tick **Windows Sandbox**, restart. It needs Windows 10/11 Pro, Enterprise or Education.
2. In the project folder, build the installer. This needs Node.js 22 or later on Windows:
   ```powershell
   npm ci
   npm run dist:win
   ```
3. Start the test:
   ```powershell
   npm run test:windows
   ```
4. Read `windows-test-results\windows-validation.md`. The folder also holds a screenshot of the app window and the server log.

**On Windows Home**, use a virtual machine instead, for example in VirtualBox. Copy the installers and `windows-validation.ps1` into it, then run:

```powershell
powershell -ExecutionPolicy Bypass -File .\windows-validation.ps1 -Installer .\DevLaunch-Setup-1.0.1-rc.1.exe -OldInstaller .\DevLaunch-Setup-1.0.0.exe -ResultDir .\results -ThisMachineIsDisposable
```

Never use `-ThisMachineIsDisposable` on a PC you use. The script refuses to start outside Windows Sandbox without it, and refuses if DevLaunch is already installed.

## What it checks

| Area | Automatic check | Result |
| --- | --- | --- |
| Fresh installation | Files, file list, registration, shortcuts | NOT TESTED |
| Custom installation folder | A folder with other files gets a `DevLaunch` subfolder | NOT TESTED |
| Application launch | The local server starts and refuses requests without the session token | NOT TESTED |
| Edge application window | Own window, Edge in app mode | NOT TESTED |
| Second launch | Reuses the running server | NOT TESTED |
| Upgrade | 1.0.0 to this version, old files removed | NOT TESTED |
| Uninstallation | Only DevLaunch's own files are removed | NOT TESTED |
| User data preservation | Profile and database survive upgrade and uninstall | NOT TESTED |
| Process cleanup | Closing the window stops the server; other programs are left alone | NOT TESTED |
| OneDrive Desktop | Shortcut created and removed on a redirected Desktop | NOT TESTED |

## Check by hand

These need a person, a network or real hardware.

- [ ] Run the setup `.exe` by double-clicking it: the window appears, Browse works, Cancel changes nothing.
- [ ] Windows SmartScreen: note the exact warning for the unsigned installer.
- [ ] Settings > Apps > DevLaunch > Uninstall works.
- [ ] Settings > Auto-Detect Hardware: compare every graphics card and its memory with Task Manager.
- [ ] Software Updates > Check Local Versions: compare with `winget list` and `winget upgrade`.
- [ ] Environment Doctor: npm is reported as working.
- [ ] Install one small tool with `winget`, then cancel another during its download. No `winget` process may remain.
- [ ] Keyboard only: open a section with Ctrl+K, the arrow keys and Enter.
- [ ] Windows Narrator reads the menu, forms and search results sensibly.
