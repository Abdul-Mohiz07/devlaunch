# Known limitations: DevLaunch __VERSION__

## Of this version

- **Not validated on Windows.** This package exists to do that.
- **Unsigned installer.** Windows can warn that the publisher is unknown.
- **No progress display.** Setup shows nothing while it unpacks, which can take up to a minute.
- **User data stays after uninstalling**, in `%LOCALAPPDATA%\DevLaunch`. This is intended.
- **Uninstall while the app is open** stops the server, but the open window stays until you close it, and an empty program folder can remain. Close DevLaunch first.
- **Uninstalling 1.0.0 with its own uninstaller is unsafe** when it was installed in a folder with other files. Upgrading first replaces that uninstaller.
- **No update check** for DevLaunch itself until a release address exists.

## Of Windows Sandbox

- **No `winget`.** Installing tools, cancelling an installation and finding updates cannot be tested here. They need a normal Windows test machine or virtual machine.
- **No real graphics card.** A virtual or "Basic" display adapter is correct here. Check graphics detection on real hardware later.
- **No network** in the prepared Sandbox, so real answers from an AI provider cannot be tested. Never enter a real key.
- **No OneDrive.** Only the automatic test covers a redirected Desktop.
- **Pretend tools.** VS Code and KiCad are test data: one small `.cmd` file and one registry entry. They prove the detection method, not the detection of the real products.
