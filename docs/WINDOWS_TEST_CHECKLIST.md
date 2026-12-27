# Windows test checklist for the 1.1.0 branch

Status of everything on this page: **NOT TESTED**. None of it can be tested on Linux. Nothing here has passed on Windows.
Results are PASSED, FAILED, NOT TESTED or BLOCKED. Write what you saw, word for word, next to any FAILED.

## What exists (checked on Linux, 2026-12-27)

| Artifact | Where | Present | Note |
|---|---|---|---|
| Reminder test folder (app files, no installer) | `DevLaunch-Reminder-Test-1.1.0-alpha.1/` (ignored by git) | yes | Built on 2026-12-26 from an earlier commit. Rebuild it first so it holds the current app: move the old folder away, then `node apps/desktop-win/scripts/make-reminder-test.mjs`. |
| Reminder test script and Sandbox file | `apps/desktop-win/reminder-test/` (`reminder-test.ps1`, `Run-Reminder-Test.cmd`, `Start-Reminder-Test.wsb`) | yes | The generator copies these. |
| Reminder and toast scripts | `apps/desktop-win/installer-files/` (`reminder-task.ps1`, `reminder-toast.ps1`, `open-link.ps1`) | yes | |
| rc.3 Sandbox package sources | `apps/desktop-win/test-package/` (`Start-Sandbox.wsb`, `TEST_CHECKLIST.md`, `KNOWN_LIMITATIONS.md`, `tools/`), `apps/desktop-win/tests/run-in-sandbox.ps1` | yes | |
| rc.3 installer `.exe` | `apps/desktop-win/dist-installer/` | **no** | It is built on Windows only: `npm ci` then `npm run dist:win`. Linux cannot build it. |
| Validation procedure | `docs/WINDOWS_VALIDATION.md` | yes | |

I will not build an installer or a release without your permission.

## A. Windows learning reminder (Sandbox, about 40 minutes)

1. Turn on Windows Sandbox once (Windows 10/11 Pro, Enterprise or Education), restart.
2. Rebuild the reminder test folder as above, copy it to a normal folder on Windows.
3. Double-click `Start-Reminder-Test.wsb`, then `Run-Reminder-Test.cmd` in the window that opens.
4. Press Enter at the notification, wait for the restart, wait up to 35 minutes, do not start DevLaunch.
5. When the toast appears click **Continue learning** and answer the question in the test window.
6. Close the Sandbox and read `results\reminder-test.md`.

| # | Check | Result |
|---|---|---|
| A1 | A scheduled task for the reminder is created | NOT TESTED |
| A2 | The first notification appears in the lower right corner | NOT TESTED |
| A3 | The reminder survives a Sandbox restart | NOT TESTED |
| A4 | The toast appears at the set time without DevLaunch running | NOT TESTED |
| A5 | **Continue learning** opens the right lesson (deep link) | NOT TESTED |
| A6 | A paused journey sends no reminder | NOT TESTED |
| A7 | The task is removed on uninstall | NOT TESTED |

If the Sandbox is empty after the restart, that Windows version cannot keep it over a restart. Part 1 is still valid and part 2 stays NOT TESTED.

## B. Notification deep links

| # | Check | Result |
|---|---|---|
| B1 | A link to a lesson opens DevLaunch on that lesson | NOT TESTED |
| B2 | A link to a project opens that project | NOT TESTED |
| B3 | The link works when DevLaunch is already running (no second window, no second server) | NOT TESTED |
| B4 | A link with an unknown id shows a clear message, not a blank page | NOT TESTED |

## C. rc.3 Sandbox package

Follow `docs/WINDOWS_VALIDATION.md`, then `test-package/TEST_CHECKLIST.md`. Rows to fill: fresh installation, custom folder, launch, Edge app window, second launch, upgrade from 1.0.0, uninstall, user data preserved. All NOT TESTED. rc.3 must not become stable until every row is PASSED on real Windows.

## D. New in this branch: installing tools on Windows (not in the rc.3 package)

Use a disposable Windows. Every install must wait for you to press Approve.

| # | Check | Result |
|---|---|---|
| D1 | Installation Center shows the exact command before you approve | NOT TESTED |
| D2 | Level 1 tool (for example Git): install, then the check passes and the version shows | NOT TESTED |
| D3 | Level 2 tool (for example PostgreSQL): installs, post-install steps are shown, the check explains a missing PATH | NOT TESTED |
| D4 | JupyterLab with Python missing: Python is queued first, both wait for approval | NOT TESTED |
| D5 | A tool that is already installed is not queued again; the message says so | NOT TESTED |
| D6 | Cancel and retry of a job work | NOT TESTED |
| D7 | A failed install shows a readable error and a way forward | NOT TESTED |
| D8 | Browser tools (Colab, Kaggle, Onshape) open the site after approval and show no "Prepare Install" button in the Toolkit | NOT TESTED |
| D9 | The lesson page "Prepare installation" button leads to the Installation Center with the right jobs | NOT TESTED |

## E. Everything else worth a look on Windows

Edition notice readable at 100 and 150 percent scaling; keyboard use and Narrator on the Learning Center; high-contrast mode.
