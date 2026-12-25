# Changelog

## Unreleased — Critical fixes from the v1.0.0 audit
- Uninstall removes only DevLaunch's own files. Setup uses a `DevLaunch` subfolder when the chosen folder already holds other files.
- The app opens in its own Edge window: the launcher now looks in `Program Files (x86)`.
- Setup, launch and uninstall stop a recorded process only if it is the DevLaunch server.
- Tools checked with `Test-Path` are no longer marked verified when their files are missing.
- The installation queue continues after a failed, cancelled or timed-out job, and asks for approval again after a restart.
- The command preview shows the exact command that runs, including `--silent --disable-interactivity`.
- Backups now include learning status, exercises, project stages, bookmarks and feedback, and restore onto the current profile. Older backups still restore.
- Deleting personal data also clears learning status, project stages, feedback, bookmarks and custom environments. Backup files are kept.
- An unreadable AI key or a failing request no longer stops the server.
- Added 9 regression tests (`apps/server/src/regression.test.ts`).

## v1.0.0 — Final Stable Release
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
