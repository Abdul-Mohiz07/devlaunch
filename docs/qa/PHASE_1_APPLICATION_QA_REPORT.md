# DevLaunch Phase 1: application QA and accessibility audit

Date: 2026-12-27. Branch `feature/learning-1.1.0`, starting commit `8163265`. Nothing was committed, pushed, merged or deployed. The public website was not touched. No curriculum content was changed. All tests ran against throwaway databases in temporary folders; no real DevLaunch database was opened.

**How it was tested.** The built app (server plus web) was started on a Linux cloud machine and driven by Playwright with Google Chrome. This is a real browser against the real running server, but it is **Linux, not Windows**. Anything that depends on Windows (winget, PowerShell, scheduled tasks, notifications, the installer, NVDA/Narrator, real hardware) is listed under "Requires manual Windows testing".

## A. Executive summary

**Condition: good for a pre-release build.** Every one of the 14 areas loads, navigates, survives a refresh and a restart, and shows no console errors or failed requests in normal use. Layout, axe-core and keyboard checks are clean across 6 viewport sizes. Learner progress survived a server restart, a hard kill during writes, a backup restore, and simulated server errors. Secrets never appeared in the interface, network responses, storage, activity history, export, database or server log. No installation or command ran without approval.

**Main problems found (all fixed, all small):**
- Six pages reported a failed load as an *empty* state ("No activity recorded yet", "installation queue is empty"), which tells a learner nothing exists when the truth is the server failed.
- The Environment Manager did nothing, with no message, when the profile name was empty.
- The server accepted any text as an environment package name or profile name (no length limit; shell characters such as `;` and `$(...)` stored in the export manifest).
- Refreshing the browser sent the learner back to the Overview from any other page.

**Critical remaining risks:** none at P0 or P1. The largest untested areas are Windows-only: real installs, reminders and deep links, screen readers. The browser Back button leaves the app (P3, documented, not changed).

## B. Section-by-section QA

"Tested" means opened, used, checked for console errors, failed requests, overflow, axe violations, keyboard operation and refresh behaviour, at all 6 viewports and both colour-scheme settings (168 page checks, 0 problems), plus the interactions listed.

| # | Area | Status | What was tested | Findings | Fix |
|---|---|---|---|---|---|
| 1 | Overview | Tested | Load, readiness figures, quick actions, API-failure behaviour | Shows 0% readiness when the API fails, with no message (P3, not changed) | none |
| 2 | Field Explorer | Tested | Load, 45 disciplines, selection, keyboard, 6 viewports | None | none |
| 3 | My Career Paths | Tested | Load, switching, 6 viewports | None | none |
| 4 | Toolkits | Tested | Load, tool list, filters, error banner, offline | None | none |
| 5 | Installation Center | Tested (Linux, no installs) | Queue, command preview, approval wait, cancel, bad and injection-style ids, missing job | Failed load showed "queue is empty" | QA-001 |
| 6 | Environment Doctor | Partly tested | Quick scan ran on Linux and returned results; hardware detection API | Windows checks (winget, PATH, aliases) not run. Complete Audit and Field scan not run. Fixes were not executed (unknown ids are refused) | none |
| 7 | Environment Manager | Tested | Create, delete, empty name, unsafe package names | Silent empty-name failure, unvalidated names | QA-002, QA-003 |
| 8 | Software Updates | Partly tested | Page, "Check Local Versions" runs without error | Needs winget, so real update results are untested | none |
| 9 | Learning Center | Tested | All 45 disciplines, modules, exercises, assessment, notes, study time, progress, restart (see journeys) | Failed first load showed a message with no page heading | QA-001 |
| 10 | Project Lab | Tested | 13 projects, instructions, status, checklist, invalid repo URL | None | none |
| 11 | Knowledge Center | Tested | Filters, bookmarks, search, links | Failed load showed an empty list | QA-001 |
| 12 | AI Assistant | Tested with a local mock provider | Unconfigured, success, provider 500, unreachable, key handling | None. Real Gemini/OpenAI calls were not made | none |
| 13 | Activity History | Tested | Entries, content, no secrets | Failed load showed "No activity recorded yet" | QA-001 |
| 14 | Settings | Partly tested | Hardware save, AI provider save, persistence after restart; export and backup create/restore through the API | The reminders form, "Send a test" notification, Feedback and **Delete Personal Data were not exercised** (the last was left alone on purpose) | none |

## C. User journey results

All journeys ran as scripted browser sessions (`apps/web/qa/phase1/journeys.py`, 50 checks, 50 pass).

| Journey | Result |
|---|---|
| A New learner | PASS. Onboarding on an empty database, discipline chosen, toolkit listed, roadmap opened, module opened, 3 of 3 exercises ticked, 5-question assessment submitted with corrections shown, progress recorded (best score, attempt, exercises) |
| B Returning learner | PASS. Server stopped and restarted on the same database: no onboarding, progress identical, notes and study time kept, discipline remembered, reload keeps the session |
| C Project learning | PASS. 13 projects, instructions with steps, deliverables and scoring, status change saved, checklist tick, invalid repository URL refused with a message |
| D Environment tools | PASS on Linux. Doctor quick scan and hardware detection worked; environment profile created and deleted; software-update check ran. Windows-specific checks are NOT TESTED |
| E Installation Center | PASS with no installation performed. A queued job waits in `awaiting_approval`, shows the command, stays unchanged for 3 seconds, and cancels cleanly. Unknown tool id: 404 with a clear error. `git; calc.exe`: 400. Approving a missing job: 404. **Approve was never pressed.** |
| F AI Assistant | PASS. Unconfigured: local guidance. Success: provider answer shown. Provider error: "The AI provider could not be used (...)" plus local guidance. The key was sent only as a bearer header to the configured host. It was absent from the prompt body, settings, history, activity, export, profile and dashboard responses, browser storage, DOM, console, database and server log. A provider's error body is not echoed |
| G Settings and history | PASS. Hardware setting and AI provider settings persist across a restart; activity history lists events and contains no key or chat text; export contains neither key nor session token |

## D. Accessibility results

- **axe-core:** 0 violations on 168 page states (14 areas, 6 viewports, 2 colour-scheme settings), plus 34 pages in the existing suite and a WCAG 2.2 AA plus best-practice run on Settings. This is an automated scan, not proof of compliance.
- **Keyboard only:** the first Tab stop is a working "Skip to main content" link that moves focus into `main`. In all 14 areas every Tab stop inside the page (19 to 70 per page) shows a visible focus indicator. The navigation dialog opens by keyboard, keeps focus inside, and Escape closes it and returns focus to the button. The command palette opens with Ctrl+K and selects by keyboard. The AI conversation is a labelled `log` region.
- **Colour schemes:** the app is dark-only; a light system setting changes nothing (checked, same layout and results).
- **Screen reader: NOT TESTED.** No NVDA or Narrator is available here. Remaining for Windows: read the Overview, Learning Center module (headings, exercise checkboxes, assessment form and its result message), Installation Center approval step, and the AI conversation with NVDA and Narrator; check announcements of saved notes, errors and the reconnect dialog; check high contrast mode and 200 percent zoom.

## E. Responsive testing

1920×1080, 1440×900, 1366×768, 1024×768, 768×1024 and 390×844. For each viewport and all 14 areas: no horizontal scroll, no element sticking out of the viewport, exactly one `h1`, no broken images, sidebar replaced by a "Open navigation" dialog below 1024 px that works. Screenshots at 390 (Installation Center, Toolkits), 768 (Settings), 1024 (Learning Center) and 1920 (Overview) were inspected. No overlap or cut-off was found. Mobile widths below 390 and browser zoom were not tested.

## F. Performance findings

Measured in Chrome on a cloud machine, so absolute numbers are indicative only.
- Cold load: DOMContentLoaded 48 ms, first contentful paint 84 ms, 7 requests, 555 KB transferred. One JavaScript file of 426 KB (about 118 KB gzip).
- Section switch: 26 to 50 ms of work per navigation. API requests per section: 0 to 2 (Settings: 4). No section fires more than 4.
- 56 navigations through all sections: JavaScript heap 9.6 MB to 9.9 MB; 293 DOM nodes at the end; no long tasks (over 50 ms) recorded.
- No bottleneck was found, so nothing was optimised and no dependency was added.

## G. Defects and fixes

| ID | Sev | Defect | Cause | Files | Regression test | Verified |
|---|---|---|---|---|---|---|
| QA-001 | P2 | A failed load looked like "nothing here": Activity History said "No activity recorded yet", Installation Center "queue is empty", Knowledge Center showed an empty list, Learning Center showed bare text with no heading | The loads had no error handling; empty state was the default | `SystemPages.tsx`, `InstallerPage.tsx`, `LearningPages.tsx`, `learning/MyLearning.tsx` | `errorStates.test.tsx` (3 tests) | Browser, API forced to 500: each page shows an alert with the reason and keeps its heading |
| QA-002 | P3 | Environment Manager: Create Profile with an empty name did nothing and said nothing | Early `return` | `SystemPages.tsx` | `errorStates.test.tsx` (1 test) | Browser: "Enter a name for the profile." |
| QA-003 | P3 | Server accepted unlimited-length profile names, unlimited package lists and package names with `;`, `$()`, backticks, quotes or newlines, written into the export manifest the learner later runs | No validation in `POST /api/environments` | `apps/server/src/app.ts` | `envProfiles.test.ts` (4 tests) | API 400 with a clear message; browser shows it; usual names (`scikit-learn`, `torch>=2.0`, `@types/node`, `uvicorn[standard]`) still work |
| QA-004 | P3 | Refreshing the page returned to the Overview from every other page | Current page kept only in memory | `App.tsx`, new `lib/section.ts` | `section.test.ts` (4 tests) | Browser reload on Toolkits, Project Lab, Settings and Learning Center keeps the page (the lesson or project inside the Learning Center still resets to its start) |

No schema change, no architecture change, no existing test touched.

## H. Test results

| Check | Before (baseline) | After |
|---|---|---|
| Server tests (node:test) | 163 total, 162 pass, 0 fail, 1 skipped | 167 total, 166 pass, 0 fail, 1 skipped (+4 new) |
| Web tests (vitest) | 4 files, 15 pass | 6 files, 23 pass (+8 new) |
| The skipped test | needs Windows PowerShell | unchanged, NOT TESTED |
| TypeScript (shared, server, web) | clean | clean |
| ESLint | clean | clean |
| Production build | passes | passes |
| Curriculum audit | 45 disciplines, 0 problems | unchanged |
| Existing browser suite `qa-browser.py` | 174 pass, 0 fail, axe 34 pages clean | 174 pass, 0 fail, axe 34 pages clean |
| Existing link suite `qa-links.py` | 378 pass | 378 pass (898 modules, 239 projects, 1,920 anchors) |
| Database integrity (`integrity_check`, `foreign_key_check`) | n/a | ok after the journeys and after a SIGKILL during writes |
| Newly added QA scripts (`apps/web/qa/phase1/`) | n/a | sweep 168 states, 0 problems; journeys 50/50; AI and security 24/24; data safety 10/10; keyboard, errors and performance 38/38 plus 1 known limitation |

Other checks passed: invalid JSON gives 400; oversized username refused; unknown ids give 404; HTML in a username is shown as text (no script runs); API without a token gives 401, with a wrong token 401/403; foreign `Host` and `Origin` headers give 403; security headers (CSP, nosniff, frame, referrer, resource policy) present; a corrupt database file stops the server with a readable error and the file is left untouched; backup create and restore round-trip works and refuses path traversal; a hard kill during writes leaves an intact database with notes preserved.

## I. Outstanding issues

**Must fix before release:** none found.

**Should fix before release:**
- The browser Back button leaves the app (it goes to the page before DevLaunch). The app does not use history entries per section (QA-005, P3). Fixing it means adding history handling to navigation, so it was documented and not changed.
- Overview, Environment Doctor and Software Updates give no message when their data request fails (Overview shows 0% readiness). Server loss is covered by the reconnect dialog, so this only matters for server errors (QA-006, P3).

**Can be addressed later:**
- The Doctor and Installer do not mention that the last scan was run on a different operating system (no issue on Windows).
- Lesson or project position inside the Learning Center is not kept on refresh (only the section is).
- Dark-only theme: a light theme is not implemented.
- The Doctor's fix endpoint returns HTTP 200 with `ok: false` for an unknown fix id; it is safely refused but a 4xx would be more conventional.

**Requires manual Windows testing:**
- Everything in `docs/WINDOWS_TEST_CHECKLIST.md` (reminders, deep links, rc.3 Sandbox, tool installs).
- Environment Doctor on Windows (winget, PATH, Microsoft Store python alias, GPU detection) and Software Updates with real winget.
- Approving a real install, and cancelling one that is running.
- NVDA and Narrator, high contrast, 200 percent zoom.
- A real Gemini or OpenAI key against the real provider (here only a local mock provider and an unreachable address were used).
- Default-browser launch from the shortcut, and window sizes smaller than 390 px.
- The 13 unverified external addresses (see `DEVLAUNCH_1.1.0_PROGRESS.md`).

## J. Release-readiness assessment

**READY FOR FURTHER WINDOWS TESTING.**

Automated and Linux browser evidence is strong, but the product's riskiest parts (installs, reminders, Windows detection, assistive technology) have not run on Windows, there has been no human review of the engineering disciplines, and no learner trial.

## Reproducing

```
npm run build
export AXE=node_modules/axe-core/axe.min.js CHROME=/usr/bin/google-chrome QA_OUT=/tmp/qa-out
python3 apps/web/qa/phase1/sweep.py        # 14 areas x 6 viewports x 2 colour schemes, axe, overflow, console, network
python3 apps/web/qa/phase1/journeys.py     # journeys A to G
python3 apps/web/qa/phase1/ai_sec.py       # AI provider (local mock), secrets, API security probes
python3 apps/web/qa/phase1/data_safety.py  # kill during writes, backup/restore, corrupt database
python3 apps/web/qa/phase1/kbd_perf.py     # keyboard, focus, dialogs, performance, API-failure behaviour
```
All of them use a throwaway database and port 4790.
