# Test checklist: DevLaunch __VERSION__

Do everything inside Windows Sandbox. The scenarios are in the order that saves time, and keep their numbers from the test plan.

Mark each result as **PASSED**, **FAILED**, **NOT TESTED** or **BLOCKED**.

Tester: ______  Date: ______  Checksum matches: ______

## Before you start

Run `C:\DevLaunch-Test\tools\Prepare-Test-Data.cmd`. It creates `C:\DevLaunchTest` with disposable files and two pretend tools.

## Sandbox session 1

### 1. Fresh installation

1. Double-click `DevLaunch-Setup-__VERSION__.exe`. Note any Windows warning, word for word.
2. Click **Cancel**. Nothing may be installed.
3. Start it again, keep all settings and click **Install**.

Unpacking can take up to a minute with nothing on screen.

Expected: the setup window shows version __VERSION__. A message says that DevLaunch was installed, and names the folder.

Result: ______

### 2. Default installation directory

Run `tools\Show-State.cmd`.

Expected: the folder is `C:\Users\WDAGUtilityAccount\AppData\Local\Programs\DevLaunch`. The version is __VERSION__. DevLaunch is on the Desktop, in the Start menu and in Settings > Apps > Installed apps.

Result: ______

### 4. Successful first launch

Double-click **DevLaunch** on the Desktop. Finish the welcome steps with the name `Sandbox Tester`, the field **Data Science**, and **Auto-Detect** for the hardware.

Expected: the welcome screen appears within about 20 seconds, then the Overview page. There is no "could not load" message.

Result: ______

### 5. Own Edge window

Expected: DevLaunch has its own window, without an address bar or tabs. It is not a tab in a normal browser.

Result: ______

### 6. Second launch

Leave DevLaunch open and start it again from the Desktop. Then run `Show-State.cmd`.

Expected: a second DevLaunch window may open, and it works. `Servers running` is still **1**.

Result: ______

### 8. Tool detection

1. Open **Toolkits** and choose **Detect Installed**.
2. Open **Software Updates** and choose **Check Local Versions**.

Expected: Visual Studio Code 1.95.3 is found through "the tool itself", and KiCad 8.0.5 through "Windows installed apps". Both are the pretend tools. Nothing else is listed, except software that is really in the Sandbox. Every entry says "Updates not checked", because `winget` is missing here.

Result: ______

### 9. Environment Doctor

Open **Environment Doctor** and run **Quick Scan**, then **Complete Audit**.

Expected: both finish. Python, Git and `winget` are reported as missing, which is correct in a clean Sandbox. Nothing claims to have repaired anything.

Result: ______

### 10. AI settings

**Use only this invented key: `test-key-not-real-123`**

1. In **Settings**, enter the key for Gemini and choose **Save AI Settings**.
2. Leave Settings and come back. The key itself is not shown.
3. Ask the **AI Assistant** a question. Without a network it must say that the provider could not be used, and give local guidance. The key must not appear in the answer.
4. In Settings, change the provider to OpenAI-compatible, enter the API address `https://example.com/v1`, leave the key empty and save. A message must say that the previous key was removed.
5. Try the API address `http://example.com/v1`. It must be refused.

Result: ______

### 11. Backup and restore

1. In **Learning Roadmaps**, complete the first stage and set the second to in progress.
2. In **Settings**, choose **Create Backup**.
3. In **Learning Roadmaps**, change both stages back.
4. In **Settings**, choose **Restore** for that backup.
5. Go back to **Learning Roadmaps**.
6. In **Settings**, choose **Delete Personal Data**. Set up a new profile named `Second`. The roadmap must be empty.
7. Restore the backup again.

Expected: after both restores, the first stage is completed and the second is in progress. After step 7 the name is `Sandbox Tester` again.

Result: ______

### 7. Closing and process cleanup

Close all DevLaunch windows. Wait 10 seconds and run `Show-State.cmd`.

Expected: `Servers running`, `Launchers running` and `DevLaunch windows` are all **0**, and `Session files` is **none**. DevLaunch then starts normally again.

Result: ______

### 13. Uninstallation

Close DevLaunch. Uninstall it from Settings > Apps > Installed apps. Run `Show-State.cmd`.

Expected: the program folder, both shortcuts and the entry in Settings are gone. The database is still there: DevLaunch keeps user data on purpose.

Result: ______

### 3. Custom installation directory

1. Start the installer. Enter `C:\DevLaunchTest\My Projects` as the folder.
2. Install, start DevLaunch once, and close it.

Expected: DevLaunch installs into `C:\DevLaunchTest\My Projects\DevLaunch`, a folder of its own, because `My Projects` already holds files. Your earlier profile is still there.

Result: ______

### 15. Uninstallation without deleting unrelated files

1. Create a text file named `my-notes.txt` in `C:\DevLaunchTest\My Projects\DevLaunch`.
2. Uninstall DevLaunch.

Expected: `keep-me.txt` and the folder `photos` in `My Projects` are untouched. `my-notes.txt` is still there. All DevLaunch files are gone.

Result: ______

## Sandbox session 2

Close the Sandbox and start it again with `Start-Sandbox.wsb`, so that it is clean.

### 12. Upgrade installation

1. Install `previous-version\DevLaunch-Setup-1.0.0.exe` with the default settings.
2. Start it. Version 1.0.0 opens in a normal browser tab: that is one of its known defects. Set up the name `Upgrade Tester` and the field **Robotics**, and complete one roadmap stage.
3. Close the browser. Do not restart the Sandbox: 1.0.0 leaves a hidden process behind, and the new version must cope with it.
4. Install `DevLaunch-Setup-__VERSION__.exe` with the default settings.
5. Start DevLaunch.

Expected: it opens in its own window and does **not** say "DevLaunch is already running". Settings > Apps shows one DevLaunch entry with version __VERSION__. `Show-State.cmd` shows 1 server.

Result: ______

### 14. User data preservation after upgrade

Expected: the name is `Upgrade Tester`, the field is Robotics, and the completed stage is still completed. No welcome screen appears.

Result: ______

## Summary

| Scenarios | PASSED | FAILED | NOT TESTED | BLOCKED |
| --- | --- | --- | --- | --- |
| 15 | | | | |

Notes:
