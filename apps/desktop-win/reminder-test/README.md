# Reminder test (DevLaunch __VERSION__)

This folder holds plain app files, not an installer. The test runs only inside Windows Sandbox and refuses to run anywhere else. Your own DevLaunch and its data are not touched.

1. Double-click `Start-Reminder-Test.wsb` and wait for the window with the folder `test`.
2. Double-click `Run-Reminder-Test.cmd`. The first part takes about two minutes.
3. Look for the notification in the lower right corner, then press Enter. Only the Sandbox restarts.
4. After the restart the test continues by itself. Wait up to 35 minutes, and do not start DevLaunch.
5. When the notification appears, click **Continue learning** and answer the question in the test window.
6. Close the Sandbox. The report is in `results\reminder-test.md`.

If the Sandbox is empty after the restart, your version of Windows cannot keep it over a restart. Part 1 is still valid, and part 2 counts as not tested.
