# Changelog

## v1.1.0-alpha.1 — In development on `feature/learning-1.1.0`, no installer yet
### Learning Center
- Lessons ship with the app, and progress is stored apart from them, so an update can no longer skip or overwrite either.
- Data Science: all six levels, 27 modules, 11 projects and 20 checked resources. It stays marked "in preparation" until a real learner has worked through it. The other 44 disciplines keep their earlier roadmap, with the same label.
- Placement check: up to 32 questions, level by level. It suggests where to begin and opens those levels. Skipped modules stay "not assessed".
- Search through all lessons and projects, a library with filters for type, difficulty, provider, cost, discipline and certificate, saved items, a learning history, and upcoming milestones with dates calculated from your weekly goal.
- Study days: reminders come only on the days that were chosen.
- A module is complete with a passed assessment and finished exercises. A level is achieved with its modules and one self-scored project. Everything can be read early.
- Progress from 1.0 is kept as "completed earlier, not assessed".
- Projects go to Project Lab, tools to the Installation Center with the usual approval, and the AI Assistant sees recorded progress only.
- Backups (version 3) include learning. Versions 1 and 2 still restore.
- Before the first start of every new version, DevLaunch makes a checked copy of the database (`backups/before-<version>.db`). If that fails, the upgrade does not start.
- A list of released lesson ids makes sure that no later version drops something with progress on it.
- A test refuses content with unknown links, missing steps, wrong order or repeated sentences.
### Learning reminders
- Off until the learner turns them on. Interval, repeat, snooze and quiet hours can be set.
- A Windows task for the current user checks every 30 minutes, also when DevLaunch is closed. It shows at most one reminder, stays silent after three unanswered ones, and is removed when reminders are turned off or DevLaunch is uninstalled.
- Not tested on Windows yet. `apps/desktop-win/reminder-test` holds a test for Windows Sandbox that needs no installer.
### Fixed
- Course links in the earlier roadmaps that belong to another field were hidden (12 of 35).

## v1.0.1-rc.3 — Release candidate, not published
Not validated on Windows yet: see `docs/WINDOWS_VALIDATION.md`.

- The launcher starts the server again when it stops or hangs, with the same port and token. After five restarts in two minutes it gives up with a message.
- Pages report that they are open (`/api/presence`), and the launcher keeps the server running while one is.
- Pages wait for the server and carry on, instead of showing "Failed to fetch". Loading is repeated; a change that was being sent is not, so nothing is installed twice.
- A page whose DevLaunch was closed says so, and says how to open it again.
- Windows test: ends the server by force and checks that the window reconnects.

## v1.0.1-rc.2 — Release candidate, not published, replaced before it was tested
- The launcher follows Edge when Edge restarts itself, as it does when DevLaunch is started with administrator rights. rc.1 stopped waiting too early and shut down its local server.
- `logs/launcher.log` records which Edge process DevLaunch waits for. It never holds the address or token.
- Windows test: counts a single server correctly, no longer takes the 1.0.0 browser tab for the new window, checks that DevLaunch is still open after 25 seconds, and saves the process list.

## v1.0.1-rc.1 — Release candidate, not published
First run in Windows Sandbox on 2026-12-25: 21 passed, 4 failed (launch and second launch).

Not validated on Windows yet: see `docs/WINDOWS_VALIDATION.md`.

### Critical fixes
- Uninstall removes only files that DevLaunch installed, using a recorded file list. Setup uses a `DevLaunch` subfolder when the chosen folder already holds other files.
- The app opens in its own Edge window: the launcher now looks in `Program Files (x86)`.
- Setup, launch and uninstall stop a recorded process only if it is the DevLaunch server.
- Tools checked with `Test-Path` are no longer marked verified when their files are missing.
- Backups include learning status, exercises, project stages, bookmarks and feedback, and restore onto the current profile. Older backups still restore; damaged ones are refused.
- Deleting personal data also clears learning status, project stages, feedback, bookmarks and custom environments. Backup files are kept.
- An unreadable AI key or a failing request no longer stops the server.
- The installation queue continues after a failed, cancelled or timed-out job. Cancelling also stops `winget`.
- The command preview is exactly the command that runs. If the command changed since it was shown, approval is asked for again.
- Shortcuts work when the Desktop is redirected to OneDrive.
- Upgrading stops the hidden launcher that 1.0.0 leaves running, which would otherwise keep the new version from opening.
- Setup and launch failures show a message instead of failing silently.

### Security
- Every request to the local server needs a random token that only the DevLaunch window receives. Host and origin are checked too, so other websites and local web apps cannot read data or start installations.
- Invalid JSON gets a clear 400 answer, and errors no longer show internal details.
- AI settings are validated. A saved key is only sent to the provider it was entered for; changing the address removes it.
- The Gemini key is sent in a header instead of the web address, and redirects are refused.

### Detection
- npm, VS Code, Conda and other `.cmd` tools are detected, and all 23 installable tools have a detection rule.
- Updates come from `winget`. Without an answer, DevLaunch says that updates were not checked. The fixed version list is gone.
- Web apps no longer count as installed software.
- All graphics cards are found, with their real memory where the driver reports it. The dedicated card is used for recommendations.
- An 8 GB PC is no longer treated as having 7.8 GB.

### Usability
- Full keyboard use of quick search, visible focus, labels for all controls, better contrast and layouts down to 320 px.
- Settings has hardware detection, an API address for OpenAI-compatible providers, and a button to remove the saved key.

### Engineering
- One version number, in the root `package.json`. `npm test` and `npm run lint` work from the root.
- Test files are no longer packaged. Existing installers are never overwritten.

## v1.0.0 — Built, never published
*Superseded by v1.0.1: this build has critical defects and must not be distributed.*
- Completed final repository, security, and 14-section UI/error-handling audit across all workspaces.
- Verified all 45 seeded CS/IT and Engineering disciplines have introductions, toolkits, roadmaps, and practical projects.
- Added `RELEASE_NOTES.md`, `SYSTEM_REQUIREMENTS.md`, and `TROUBLESHOOTING.md` for end users.
- Verified Scenarios A–F, isolated backup/restore, standalone bundled Node.js boot, and `DevLaunch-Setup-1.0.0.exe` packaging.

## v0.9.0 — Phase 11: Release Candidate & Final Product Polish
- Added 8 verified Advanced learning resources across Deep Learning, Cybersecurity, Backend, Game Dev, Embedded Systems, Mechanical, Civil, and UI/UX.
- Added consistent, actionable empty states with "Clear All Filters" in Knowledge Center.
- Restricted Express CORS to `localhost` / `127.0.0.1` origins and added a global JSON error handler.
- Completed full 14-section QA, Scenarios A–E regression tests, and `DevLaunch-Setup-0.9.0.exe` Release Candidate packaging.

## v0.8.0 — Phase 10: Learning Intelligence
- Upgraded Learning Roadmaps to 7-stage discipline-specific paths with prerequisites, learning objectives, exercises, linked projects, and verified free/official resources.
- Added 3-state progress tracking (`not_started`, `in_progress`, `completed`), exercise counters, and explicit-confirmation roadmap reset (`POST /api/roadmaps/reset`).
- Added Skill Gap Analysis (`coveredSkills`, `inProgressSkills`, `missingSkills`, `stageProgress`) and rule-based Next Best Learning Action (`GET /api/learning/intelligence`).
- Connected Project Lab milestones (`completedStages`) and Knowledge Center difficulty filters (`beginner`, `intermediate`, `advanced`).
- Enhanced Overview dashboard with Current Stage, Covered Skills count, and Recommended Next Learning Action.

## v0.7.0 — Phase 9: Recommendation Intelligence & Quality Assurance
- Implemented 6-dimension transparent recommendation scoring (`careerRelevance`, `hardwareCompatibility`, `installationAvailability`, `userPreference`, `experienceFit`, `learningValue`).
- Expanded hardware compatibility outcomes: `optimal`, `compatible`, `limited`, `cloud_recommended`, `insufficient_resources`, `unsupported_os`, and `unknown`.
- Added plain-language recommendation explanations ("Why you need it", "Can your laptop run it?", "Alternative", "Next step", and score breakdown in Tool Details).
- Added `Kaggle Notebooks` cloud option for Data Science and Machine Learning and non-destructive catalog sync for existing databases.
- Added `section` and `toolId` linking to local SQLite `beta_feedback` with additive schema migration.
- Added simulated hardware matrix tests (Profiles A, B, C, D) and priority-discipline audit tests.

## v0.6.0 — Phase 8: Beta Feedback & Career Intelligence
- Fixed AI Assistant local fallback numbered list formatting (`1.`, `2.`, `3.`) and added clean inline markdown/code rendering in `AiAssistantPage`.
- Added intelligent toolkit personalization (`scoreToolForUser`) factoring in experience level, hardware tier, RAM/VRAM constraints, cloud fallbacks, and installed status.
- Added local SQLite Beta Feedback system (`GET`/`POST`/`DELETE /api/feedback`) and UI in Settings.
- Enriched Knowledge Center with official documentation across Mechanical, Civil, Embedded, Game Dev, and UI/UX disciplines.
- Improved beginner onboarding explanations across all 3 setup steps.

## v0.5.0 — Phase 7: Public Beta Release
- Added automatic crash-recovery on startup for `installation_jobs` interrupted mid-flight (`validating`, `downloading`, `installing`, `verifying`), marking them `failed` so users can safely **Retry**.
- Added `schema_migrations` table to track database schema upgrades across versions.
- Added SHA-256 release checksum generation (`DevLaunch-Setup-0.5.0.exe.sha256`) and Authenticode signing guidance in `SECURITY.md`.
- Completed full 14-section desktop GUI validation, upgrade testing, and recovery testing.

## v0.4.2 — Phase 6: Standalone Desktop Runtime & Production Readiness
- Bundled standalone **Node.js v24.19.0 (x64)** runtime inside the Windows desktop package (`assets/runtime/node.exe`), eliminating the global Node.js/npm prerequisite.
- Updated `launch-desktop.ps1` to prefer the bundled runtime, emit `DEVLAUNCH_BUNDLED_RUNTIME`, and cleanly manage single-instance Mutex and server PIDs.
- Hardened `install-devlaunch.ps1` and `uninstall.ps1` to stop running servers before upgrade/uninstall, register `EstimatedSize`, and preserve `%LOCALAPPDATA%\DevLaunch` user data.
- Added strict `toolIds` validation in `/api/install/queue` and `bundledRuntime` status in `/api/health`.

## v0.4.1 — Phase 5: Release Validation & Installation Reliability
- Upgraded installation job lifecycle to `queued`, `awaiting_approval`, `validating`, `downloading`, `installing`, `verifying`, `completed`, `failed`, `cancelled`, and `timed_out`.
- Added `POST /api/install/jobs/:id/retry` and UI **Retry** button for failed/cancelled/timed-out jobs.
- Handled Winget already-installed exit codes (`0x8A15002B` / `0x8A150014`) cleanly by proceeding to CLI verification, and refreshed Windows `PATH` from Registry before verifying.
- Added single-instance Mutex guard and orphaned-server PID cleanup to `launch-desktop.ps1`.
- Implemented SemVer comparison in `/api/app/update-check`.

## v0.4.0 — Phase 4: Productization & Windows Desktop Release
- Added Windows Desktop application (`apps/desktop-win`) embedding `@devlaunch/server` and `@devlaunch/web` with zero manual server setup.
- Configured NSIS Windows installer (`DevLaunch Setup 0.4.0.exe`) with wizard, directory selection, Start Menu/Desktop shortcuts, and uninstaller.
- Added Tauri v2 desktop project scaffold (`apps/desktop/src-tauri`).
- Added Global Command Palette (`Ctrl+K` / `⌘K`), online/offline status indicator, and `/api/app/update-check`.
- Completed product documentation (`README.md`, `INSTALLATION.md`, `USER_GUIDE.md`, `DEVELOPER_GUIDE.md`, `SECURITY.md`, `CONTRIBUTING.md`).

## v0.3.0 — Phase 3: Real-World Validation
- Fixed AMD Radeon `(TM)` integrated GPU classification.
- Enriched all 45+ technical fields with tailored toolkits.
- Added timestamped SQLite JSON Backup & Restore with path-traversal protection.

## v0.2.0 — Phase 2: Engineering Audit & Security Hardening
- Added AES-256-GCM encryption for LLM API keys and strict input validation.
- Expanded Environment Doctor with `pip check`, Conda, Jupyter, PostgreSQL/MySQL ports, Docker daemon, CUDA, Winget, and PATH diagnostics.
- Added job deduplication, `winget` pre-checks, `installed_tool_status` sync, and Tool Details modal.

## v0.1.0 — Phase 1: MVP Foundation
- Built monorepo, SQLite schema, 45+ fields, hardware evaluation, Windows installer engine, roadmaps, Project Lab, and 14-section dark-first UI.
