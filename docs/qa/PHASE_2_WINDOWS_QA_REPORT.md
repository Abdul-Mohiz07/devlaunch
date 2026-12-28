# DevLaunch Phase 2: Windows QA, reliability and production readiness

Date: 2026-12-28. Branch `feature/learning-1.1.0`, HEAD `8163265` (same as `origin`). Nothing was committed, pushed, merged, built as an installer or released. The Phase 1 changes, which were still uncommitted, were kept; Phase 2 adds to them. No curriculum content was changed. Every test used a throwaway database in a temporary folder; no real DevLaunch database was opened.

## 1. Executive summary

**No Windows testing was possible in Phase 2.** Claude's own machine is Linux, and the shell that reaches the user's PC (`mohiz-ryzen`) is a Linux virtual machine, not Windows. Running anything on the user's own Windows was ruled out (standing instruction: test only in Windows Sandbox). So this phase is a code audit plus Linux tests of the cross-platform parts, with every Windows-only behaviour written up as reproducible Sandbox steps in `docs/qa/PHASE_2_WINDOWS_TEST_PLAN.md`.

**Found and fixed (6 issues, all with regression tests):**
- **P1, installer results:** DevLaunch read winget code `0x8A150014` as "already installed". The official winget list says it means *No packages found*. The real already-installed codes (`0x8A150061`, `0x8A15010D`) were missing, and "restart required" results were reported as plain failures. Failures showed only a number.
- **P2, damaged database:** startup stopped with "backend exited unexpectedly (exit code 1)" and a stack trace in the log; nothing told the learner their data was intact or where the safety copies are.
- **P2, uninstall:** no confirmation, and the only statement about user data was printed to a console window that closes immediately.
- **P2, GPU claim:** a working NVIDIA driver was reported as "CUDA-accelerated local PyTorch/TensorFlow workflows are supported on this GPU". TensorFlow 2.10 was the last release with GPU support on native Windows, and a driver does not prove framework support.
- **P2, reminders:** if the Windows task disappeared (uninstall and reinstall), reminders stopped silently until the learner opened Settings.
- **P3, interrupted installation:** running setup again after an interrupted first install put a second copy in `...\DevLaunch\DevLaunch` and left the half-copied files.

**Production-readiness: NOT READY FOR RELEASE.** The code audit found no data-loss or security defect left open, and automated checks pass, but none of the Windows behaviour that decides whether a beginner can install and use DevLaunch alone (installer, real winget installs, notifications, detection accuracy, screen readers) has run on Windows in this phase.

## 2. Environment and Windows versions tested

| Environment | Used for |
|---|---|
| Linux cloud machine, Node 24 (repo's `node:sqlite`), Chrome via Playwright in Phase 1 | Server tests, startup and security probes, performance |
| PowerShell 7.5.4 for Linux (official GitHub release, in a temporary folder) | Parsing all `.ps1` files and running `installer-scripts.tests.ps1` |
| User's PC `mohiz-ryzen`, Windows (win32 x64) | **Not used for testing.** Only its connected folder was listed: it holds an older checkout on `main` (`a0c4201`), not this branch |

**Windows versions tested: none.** Windows PowerShell 5.1, winget, Task Scheduler, notifications, Edge app mode, SmartScreen, Narrator/NVDA, high contrast and scaling were not available.

## 3. Tests passed

- Server suite: **176 tests, 175 passed, 0 failed, 1 skipped** (the skipped test needs `powershell.exe`). Phase 1 baseline was 167.
- Web suite: 23 of 23. Lint clean. Typecheck clean (server and web). Production build succeeds.
- PowerShell script tests: **44 of 44** under PowerShell 7 on Linux (39 existing, 5 new). All 9 `.ps1` files parse without errors.
- Security probes against the running server: no token → 401; foreign `Host` header → 403; cross-site `Origin` POST → 403; no CORS headers; four path-traversal forms only return the app page.
- Damaged database: the file is left byte-for-byte unchanged and nothing is created beside it (regression test).
- Stability: 12,600 API requests; memory settled at 174–179 MB with no continuing growth.

## 4. Tests failed

None of the automated tests fail after the fixes. Before the fixes, the behaviours in section 14 were wrong (they were found by reading code and by probes, not by failing tests).

## 5. Tests not performed

Everything that needs Windows. The full list with steps is in `PHASE_2_WINDOWS_TEST_PLAN.md`: installation and first launch, Start Menu and desktop shortcuts, upgrade and reinstall, uninstall dialog, startup failure dialog, real winget installs (success, already installed, no network, cancel, restart required), interrupted setup, reminder task and toasts (including after sign-out), deep links, Environment Doctor accuracy against real tools, non-admin use, SmartScreen, Narrator/NVDA, high contrast, 200 percent scaling, and a real AI provider key (no credentials were supplied).

## 6. Windows compatibility findings (from code)

- Binds to `127.0.0.1` only, with a random port chosen by the launcher and a 64-character session token; a named mutex prevents a second instance. Sound.
- The launcher prefers the bundled `node.exe` and falls back to a system Node only if it is missing.
- Everything is per-user (`HKCU`, `%LOCALAPPDATA%`, a user-level scheduled task); nothing requires administrator rights by design. Untested on Windows.
- Edge app mode is used when Edge exists; otherwise the default browser, with a longer close delay.

## 7. Installer and uninstaller findings

- **Data preservation is designed in:** setup never touches `%LOCALAPPDATA%\DevLaunch`; the server takes a verified safety copy (`backups\before-<version>.db`, integrity-checked, written as `.part` then renamed) before the first start of a new version; uninstall removes only files listed in the install manifest. Existing tests cover these.
- Fixed: uninstall now asks first and names the data folder (issue PH2-003). The uninstall entry no longer opens a console window.
- Fixed: interrupted setup is resumed in place (PH2-006).
- Remaining: there is no signed installer, so SmartScreen will warn (documented in `SECURITY.md`). An installer interrupted mid-copy leaves a mixed old/new program folder until setup runs again; data is not affected.

## 8. Software installation findings

- Commands come only from built-in recipes (no API changes them); the approved command is re-checked before it runs; all 23 winget IDs are plain package names; one installation runs at a time; cancel stops the whole process tree; a 3-minute silence watchdog stops stalled installs.
- Success is reported only after a separate verification command passes. Good.
- Fixed PH2-001: exit codes now follow the official winget list, both signed and unsigned forms, with plain messages (no internet, disk full, checksum mismatch, blocked by policy, needs administrator, package not found, program in use). Restart-required results are verified and, if not yet usable, tell the learner to restart and retry.
- Not testable on Linux: Linux exit codes stop at 255, so the full job path with winget's large codes needs Windows (test plan step 4).

## 9. Database and persistence findings

- WAL mode, 5-second busy timeout, transactions around multi-row writes. Phase 1 showed progress surviving restarts, hard kills during writes and a backup restore.
- Migrations are additive (`ALTER TABLE ... ADD COLUMN` after checking the columns) and are preceded by the verified safety copy.
- Fixed PH2-002: a damaged or locked database, a read-only data folder, a failed safety copy or a busy port now stop startup with exit code 3 and one plain sentence, which the launcher shows together with the data folder, the safety-copy folder and the log path. The file is never modified or replaced. Tested on Linux: the damaged database and the busy port. The locked, read-only and safety-copy cases are recognised from SQLite's error text and were not reproduced.
- Not done: automatic recovery from a damaged database. Restoring a safety copy is deliberately left to the learner (or support), because choosing the wrong copy would lose newer progress.

## 10. Notification and reminder findings

- Reminders work without DevLaunch open: a per-user scheduled task runs the bundled `reminder.js` every 30 minutes, which decides whether to show one toast. Off by default; quiet hours; snooze; stops after unanswered reminders; duplicate toasts replace each other (`Tag = 'learning'`).
- Notification links accept only fixed forms (`open`, `continue/<module>`, `snooze` and `disable` with a 32-hex nonce); anything else is refused.
- Fixed PH2-005: if reminders are on but the task is missing, DevLaunch recreates it at startup. It does nothing when reminders are off or outside Windows.
- Unverified: whether the repeating trigger created without `-RepetitionDuration` repeats indefinitely on every Windows build (test plan step 5). If the learner reinstalls into a *different* folder, the task is recreated with the new paths only when DevLaunch next starts.

## 11. AI security findings

- AES-256-GCM is implemented correctly: random 12-byte nonce for each value, authentication tag checked, a damaged value or replaced key returns nothing instead of throwing. Phase 1 confirmed the key never appears in the interface, responses, storage, activity, exports, database or log.
- **Limitation (PH2-007, P2, not changed):** the encryption key is a plain file `.devlaunch.key` next to the database. On Windows the `0o600` mode has no effect, so the key is protected only by the user profile's permissions. Encryption therefore protects the key in copies of the database (backups, exports), not against other software running as the same user. Recommended: protect the key with Windows DPAPI (`CurrentUser` scope). This changes how existing keys are read, so it needs a migration and Windows testing; it was not done here.
- No real provider was tested (no credentials supplied). Phase 1 used a local mock and an unreachable address for failure cases.

## 12. Accessibility findings

No new testing in this phase: Phase 1 covered keyboard use, focus, axe-core and six viewports in Chrome. Narrator, NVDA, Windows high contrast and 200 percent scaling still need Windows (test plan step 9). The new dialogs are standard Windows message boxes, which screen readers read.

## 13. Performance findings (Linux, not Windows)

- Server ready in 135 ms with an existing database, 246 ms when creating a new one (includes seeding).
- Typical API responses 1–9 ms (fields, tools, roadmaps, projects, activity, learning overview, dashboard).
- Memory: 93 MB at start, 174–179 MB after 6,000–12,600 requests, no continuing growth.
- Not measured: Windows startup including PowerShell and Edge, Installation Center during a real install, disk use over weeks.

## 14. Bugs discovered and fixes applied

| ID | Sev. | Area | Reproduction | Expected | Actual (before) | Fix and test |
|---|---|---|---|---|---|---|
| PH2-001 | P1 | Installation Center | winget returns `0x8A150014` (No packages found), or `0x8A150061` / `0x8A15010D` (already installed), or `0x8A150109` / MSI 3010 (restart required) | Correct result and a message a beginner can act on | `0x8A150014` treated as already installed; real already-installed codes and restart codes reported as "Installer exited with code N" | `classifyInstallExit` in `installerService.ts`, codes from the official list; 4 tests in `installSupport.test.ts` |
| PH2-002 | P2 | Startup / data | Replace `devlaunch.db` with a damaged file and start | Plain reason, data untouched, where the safety copies are | "backend exited unexpectedly (exit code 1)", stack trace in log | `index.ts` reports `DEVLAUNCH_STARTUP_ERROR:` and exits 3; `launch-desktop.ps1` `Get-StartupFailureMessage`; `startup.test.ts` + 4 PowerShell checks |
| PH2-003 | P2 | Uninstaller | Uninstall from Windows Settings | Confirmation that says data is kept and where | No confirmation; data note printed to a console that closes | `uninstall.ps1` Yes/No dialog (No is default) and final dialog; uninstall entry runs hidden. Windows test plan step 2 |
| PH2-004 | P2 | Environment Doctor | Full scan on a PC with an NVIDIA driver | Only what was detected | "CUDA-accelerated local PyTorch/TensorFlow workflows are supported on this GPU" | Wording and two concrete checks in `doctorService.ts`; `doctorGpu.test.ts` |
| PH2-005 | P2 | Reminders | Reminders on, remove the scheduled task, restart DevLaunch | Task recreated | Reminders stop silently | `repairReminderTask` in `learningRoutes.ts`, called at startup; 3 tests in `reminders.test.ts` |
| PH2-006 | P3 | Installer | End setup while copying, run it again | Finishes in the same folder | Installs into `...\DevLaunch\DevLaunch` | `.devlaunch-installing` marker in `install-devlaunch.ps1` (removed on success and by uninstall); 1 PowerShell check |

## 15. Remaining risks and open issues

| ID | Sev. | Issue | Recommendation |
|---|---|---|---|
| PH2-007 | P2 | AI key's encryption key is a plain file in the user profile | Use DPAPI with a migration; test on Windows |
| PH2-008 | P2 | No Windows run of anything in this report | Run `PHASE_2_WINDOWS_TEST_PLAN.md` in Sandbox before any release |
| PH2-009 | P3 | Older installations keep the old uninstall entry (console, no question) until upgraded once | Accept; disappears after the next upgrade |
| PH2-010 | P3 | Scheduled task repetition without an explicit duration not verified on Windows | Check in Sandbox; if it ends, add `-RepetitionDuration` with a long span |
| PH2-011 | P3 | The connected Windows folder holds an old `main` checkout; the 1.1.0 work, including the uncommitted Phase 1 and 2 changes, exists only in Claude's cloud workspace | Commit to the feature branch (after approval) and pull it on the PC; the cloud copy is kept for at most 30 days |
| Phase 1 | P3 | Browser Back leaves the app (QA-005); three pages give no message on server errors (QA-006) | Unchanged |

Unchanged from earlier phases: no professional review of engineering disciplines, no learner trial, 13 unverified external links, unsigned installer.

## 16. Evidence

- Startup probes: damaged database → exit 3, `DEVLAUNCH_STARTUP_ERROR: Your DevLaunch progress file could not be opened because it is damaged. It was not changed or deleted.`; occupied port → exit 3, `Another program is using port 4795. Start DevLaunch again.`; SHA-256 of the damaged file identical before and after.
- winget codes: checked against `doc/windows/package-manager/winget/returnCodes.md` in `microsoft/winget-cli` (0x8A150014 = APPINSTALLER_CLI_ERROR_NO_APPLICATIONS_FOUND).
- TensorFlow: tensorflow.org/install/pip states TensorFlow 2.10 was the last release supporting GPU on native Windows.
- Screenshots: none in this phase (nothing visual changed except Windows dialogs, which could not be shown without Windows).

## 17. Final production-readiness assessment

**NOT READY FOR RELEASE. Ready for the Windows Sandbox pass in `PHASE_2_WINDOWS_TEST_PLAN.md`.**

The code paths that protect learner data are careful and now explain themselves, the local server's access controls hold, and installation results are now classified correctly. What is missing is evidence on Windows: until the installer, winget installs, reminders, detection and screen-reader steps pass in Sandbox, DevLaunch cannot be called dependable for a beginner working without help.

## Files changed in Phase 2

Modified: `apps/server/src/index.ts`, `apps/server/src/learningRoutes.ts`, `apps/server/src/services/installerService.ts`, `apps/server/src/services/doctorService.ts`, `apps/server/src/installSupport.test.ts`, `apps/server/src/reminders.test.ts`, `apps/desktop-win/installer-files/install-devlaunch.ps1`, `apps/desktop-win/installer-files/launch-desktop.ps1`, `apps/desktop-win/installer-files/uninstall.ps1`, `apps/desktop-win/tests/installer-scripts.tests.ps1`.

New: `apps/server/src/startup.test.ts`, `apps/server/src/doctorGpu.test.ts`, `docs/qa/PHASE_2_WINDOWS_QA_REPORT.md`, `docs/qa/PHASE_2_WINDOWS_TEST_PLAN.md`.

Still uncommitted from Phase 1 (unchanged here): `apps/server/src/app.ts`, four web pages, `App.tsx`, `section.ts` and its test, `errorStates.test.tsx`, `envProfiles.test.ts`, `apps/web/qa/`, `docs/qa/PHASE_1_APPLICATION_QA_REPORT.md`.
