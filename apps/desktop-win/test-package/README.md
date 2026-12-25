# DevLaunch __VERSION__: Windows Sandbox test package

**This version has not been validated on Windows. Run the installer only inside Windows Sandbox, never on your own Windows.**

## Start

1. Close any open Windows Sandbox window.
2. Double-click `Start-Sandbox.wsb` in this folder. A clean Sandbox opens and shows this package as `C:\DevLaunch-Test`.
3. Inside the Sandbox, follow `TEST_CHECKLIST.md`.
4. Write each result into the checklist on your own PC. The Sandbox sees this package read-only.
5. Copy screenshots and anything worth keeping into `C:\Results` in the Sandbox. That is the `results` folder here. Everything else disappears when you close the Sandbox.

`Start-Sandbox.wsb` contains the full path of this folder. If you move the folder, open the file in Notepad and correct both `HostFolder` lines.

The Sandbox has no network. This keeps the test isolated: nothing you type into the AI settings can leave it.

## Check the installer first

In PowerShell, on your PC or in the Sandbox, in this folder:

```powershell
Get-FileHash .\DevLaunch-Setup-__VERSION__.exe -Algorithm SHA256
```

The result must be:

```
__SHA256__
```

## Files

| File | Purpose |
| --- | --- |
| `DevLaunch-Setup-__VERSION__.exe` | The installer to test |
| `DevLaunch-Setup-__VERSION__.exe.sha256` | Its checksum |
| `Start-Sandbox.wsb` | Opens the prepared Sandbox |
| `TEST_CHECKLIST.md` | The 15 scenarios |
| `KNOWN_LIMITATIONS.md` | What to expect, and what this test cannot show |
| `RELEASE_NOTES.md` | Changes since 1.0.0 |
| `BUILD_VERIFICATION.md` | How this file was built and checked |
| `previous-version\DevLaunch-Setup-1.0.0.exe` | Only for the upgrade test. It has known critical defects: never use it outside the Sandbox. |
| `tools\Prepare-Test-Data.cmd` | Creates disposable folders and two pretend tools |
| `tools\Show-State.cmd` | Shows servers, windows and installed files at any moment |
| `tools\Run-Automatic-Test.cmd` | Optional: checks most scenarios by itself |

The tools stop immediately if they are started outside Windows Sandbox.

## Optional automatic test

Use a fresh Sandbox, before installing anything by hand. Double-click `tools\Run-Automatic-Test.cmd` and leave the mouse alone for a few minutes. The report appears in `results\automatic\windows-validation.md`. It does not replace the manual test.

## If something fails

Send back:

- the scenario number, and what you saw, with a screenshot,
- the text from `tools\Show-State.cmd`,
- `C:\Users\WDAGUtilityAccount\AppData\Local\DevLaunch\logs\server-stderr.log`, if it exists.

**If the installer does not open at all**, stop there and report the exact message. That is the one part that could not be tried before you received it (see `BUILD_VERIFICATION.md`).
