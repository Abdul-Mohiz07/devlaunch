# Phase 2: Windows test plan

Everything here needs a real Windows 10 or 11 (x64) machine. It was **not** run during Phase 2, because no Windows environment was available to Claude (see the report, section 2). Run it in Windows Sandbox, not on your everyday Windows. It extends `docs/WINDOWS_TEST_CHECKLIST.md` and the Sandbox package checklist (`apps/desktop-win/test-package/TEST_CHECKLIST.md`); do those first.

**Build what you test.** These steps check the Phase 2 changes, so build a local test installer from this branch (`npm run dist:win`) and put it in a Sandbox package (`node apps/desktop-win/scripts/make-test-package.mjs`, see `apps/desktop-win/test-package/README.md`). It is a test build: keep it on your PC and do not publish it. Do not use an older package or the 1.0.0 installer. No installer was built in Phase 2.

**Record for every step:** Windows edition and build (`winver`), pass or fail, and a screenshot of anything unexpected. Copy `%LOCALAPPDATA%\DevLaunch\logs` out of the Sandbox before closing it.

## 1. Script tests on Windows PowerShell 5.1 (5 minutes)

In the Sandbox, from the repository copy:

```
powershell -NoProfile -ExecutionPolicy Bypass -File apps\desktop-win\tests\installer-scripts.tests.ps1
```

Expected: `All script checks passed` (44 checks). Phase 2 ran them only in PowerShell 7 on Linux.

## 2. Uninstaller explains user data (new in Phase 2)

1. Install, open DevLaunch, complete onboarding, tick one exercise, close DevLaunch.
2. Settings > Apps > Installed apps > DevLaunch > Uninstall.
3. Expected: a dialog asks *Remove DevLaunch from this computer?* and names `%LOCALAPPDATA%\DevLaunch` as the place where progress stays. No console window appears.
4. Choose **No**. Expected: nothing is removed; DevLaunch still starts.
5. Uninstall again and choose **Yes**. Expected: a final dialog says DevLaunch was removed and progress was kept; `%LOCALAPPDATA%\DevLaunch\devlaunch.db` still exists; the program folder is gone.
6. Reinstall. Expected: DevLaunch opens with the same learner and the ticked exercise.

Note: an installation made before this change keeps its old uninstall entry (console window, no question) until it is upgraded once.

## 3. Startup failure message (new in Phase 2)

1. Install and open DevLaunch once, then close it.
2. Copy `%LOCALAPPDATA%\DevLaunch\devlaunch.db` somewhere safe in the Sandbox.
3. Replace `devlaunch.db` with a damaged file: `Set-Content $env:LOCALAPPDATA\DevLaunch\devlaunch.db 'not a database'`, and delete `devlaunch.db-wal` and `devlaunch.db-shm` if present.
4. Start DevLaunch from the Start Menu.
5. Expected: one dialog saying the progress file is damaged and was not changed, naming the data folder, the `backups` folder (if it exists) and `logs\server-stderr.log`. No stack trace in the dialog.
6. Check: the damaged file is still there, unchanged. Put the copy from step 2 back; DevLaunch opens normally.
7. Port conflict is not testable this way (the launcher picks a free port each time); skip it.

## 4. Installer results with real winget (changed in Phase 2)

Use **one small package** only. In the Sandbox winget may need App Installer first (see the package README).

| Case | How | Expected job result |
|---|---|---|
| Normal install | Install VS Code or Git from the Installation Center, approve | `completed`, verified, version shown |
| Already installed | Run the same install again | not reported as a failure; verified |
| Package not found | Not reachable from the UI with built-in recipes; check with `winget install --id DevLaunch.DoesNotExist -e`, `echo $LASTEXITCODE` | `-1978335212` (0x8A150014). DevLaunch now calls this "could not find this package", no longer "already installed" |
| No network | Disconnect the Sandbox network (`Disable-NetAdapter`), install | `failed` with "internet connection" text, code shown |
| Cancel | Start an install, press Cancel while it downloads | `cancelled`; no winget process left (`Get-Process winget`) |
| Restart required | Only if a package asks for a restart (Docker Desktop usually does; it needs virtualization, which Sandbox lacks) | job text says Windows must restart; after restart, Retry verifies |

Never approve an installation on your own Windows for this test.

## 5. Reminder task repair (new in Phase 2)

1. Turn on learning reminders in Settings > Learning Reminders.
2. In PowerShell: `Get-ScheduledTask -TaskName 'DevLaunch Learning Reminder'`. Expected: it exists.
3. Remove it: `Unregister-ScheduledTask -TaskName 'DevLaunch Learning Reminder' -Confirm:$false`.
4. Close and reopen DevLaunch. Wait 10 seconds.
5. Expected: the task exists again, and `logs` contains no error about it. Settings no longer shows "The Windows task is missing".
6. Turn reminders off, restart DevLaunch. Expected: the task is not created.

Also confirm the repeating trigger has no end: `(Get-ScheduledTask 'DevLaunch Learning Reminder').Triggers[0].Repetition` — `Duration` should be empty (indefinite). This was not checked on Windows yet.

## 6. Interrupted installation (new in Phase 2)

1. Start setup and, while it is copying files, end it in Task Manager (`powershell.exe` running `install-devlaunch.ps1`).
2. Run setup again with the same folder.
3. Expected: it installs into the same folder (not `...\DevLaunch\DevLaunch`), and DevLaunch starts.

## 7. Environment Doctor accuracy

Compare each Doctor line with the truth in a terminal:

| Doctor check | Truth command |
|---|---|
| Python | `where.exe python`, `python --version` (in a fresh Sandbox only the Store alias exists: the Doctor must say Python is missing) |
| pip | `python -m pip --version` |
| Node, npm | `node --version`, `npm --version` |
| Git | `git --version` |
| winget | `winget --version` |
| Java | `java -version` |
| Disk, RAM, CPU | Task Manager > Performance |
| GPU | Sandbox has a virtual adapter: DevLaunch must not claim CUDA |

If you have an NVIDIA PC, run only the read-only Doctor scan there (no installs): the GPU line should name the card and must not say TensorFlow can use it on Windows.

## 8. Restart and permissions

1. Sign out and back in (Sandbox loses everything on restart, so a real PC restart needs a separate test PC or VM). Expected: progress kept; reminder task still present.
2. Confirm nothing asked for administrator rights during install, launch, reminders or uninstall.
3. SmartScreen: note exactly what Windows shows when the downloaded `.exe` is opened (the installer is unsigned).

## 9. Accessibility on Windows

Narrator (Win+Ctrl+Enter) and, if possible, NVDA on: onboarding, one lesson with a quiz, the Installation Center approval dialog. Then Windows high contrast (Settings > Accessibility > Contrast themes) and 200 percent display scaling. Note anything that cannot be read, reached or seen.
