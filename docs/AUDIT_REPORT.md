# DevLaunch — Phase 2 Engineering Audit Report

## Scope
Full inspection of `packages/shared`, `apps/server`, and `apps/web` against production readiness, Windows native integration, security, hardware intelligence, and UX completeness.

## Findings & Action Plan

| Feature / Area | Current Status | Identified Problem | Required Improvement | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **Windows Hardware Detection** | Partial | `detectLocalHardware` falls back to `Unknown GPU` and `50 GB / 256 GB` storage when PowerShell CIM is restricted in sandbox. | Use Node `fs.statfsSync` for real disk space without needing PowerShell; add multi-method GPU detection + clear `detectedAutomatically` accuracy. | High |
| **Installer -> Inventory Sync** | Incomplete | `approveAndRunJob` verifies via CLI and marks job `completed`, but does not update `installed_tool_status` in SQLite. | Immediately upsert `installed_tool_status` on successful verification and display `postInstallSteps` in UI. | High |
| **Installer Pre-Checks & Dedup** | Incomplete | Duplicate jobs can be queued for the same tool; `winget` availability is not checked before queuing/running; `web` tools run `Start-Process`. | Prevent duplicate active queue items, pre-check `winget` availability, and handle `web` tools as browser links instead of shell processes. | High |
| **Environment Doctor** | Partial | Only checks Python, Node, Git, PostgreSQL, Winget, and RAM. Missing Conda, Jupyter, npm, MySQL, Java, Docker, CUDA, PATH quality, env vars, disk space, and package conflicts. | Expand `doctorService.ts` to cover all 14 diagnostic categories with safe, user-approved repairs and post-repair verification. | High |
| **Security & Validation** | Needs Hardening | LLM API keys stored in plaintext in SQLite `app_settings`; several `POST`/`PATCH` endpoints lack strict enum/URL/payload validation; `POST /api/doctor/fix` lacks audit logging and post-fix verification. | Encrypt LLM API keys at rest (AES-256-GCM with server-local key), validate all inputs (URLs, enums, IDs), and log + verify every diagnostic fix. | Critical |
| **Software Catalog Honesty** | Partial | Tools lack `maintained` and `recipeVerified` flags to distinguish verified vs catalog-referenced packages. | Add `maintained` and `recipeVerified` metadata to `SoftwareTool` and display verification badges in UI. | Medium |
| **Frontend Error Handling & Polish** | Partial | Several pages lack `try/catch` error banners on fetch/actions; `ToolkitsPage` lacks a Tool Details drawer, sorting, and shared-tool indicators; `UpdatesPage` lacks a "Queue Update" action; `KnowledgePage` lacks category/bookmark filters. | Add unified error/loading states across all 14 sections, Tool Details modal, sorting, Knowledge filters, and actionable Updates button. | Medium |
| **Automated Test Coverage** | Minimal | Only 7 integration tests exist; missing unit tests for hardware tiers, security/encryption, input validation, installer state machine, doctor checks, and failure scenarios. | Expand test suite to 20+ unit, integration, security, and failure-mode tests. | High |
