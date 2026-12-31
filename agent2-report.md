# Agent 2 — Frontend Diagnostic Report

**Branch:** `feature/learning-1.1.0` (HEAD: `b288cae`)  
**Scope:** React frontend (`apps/web/src/`) — UI, navigation, data fetching, error handling, bug patterns  
**Date:** 2026-12-31

---

## Test Results

| Suite | Result |
|-------|--------|
| Vitest (web) | **23/23 passed** (6 test files) |
| ESLint | **Clean** (0 errors, 0 warnings on key files) |

---

## Verified Fixes (from prior work)

### FIX-V1: ExploreFieldsPage onNavigate prop
- **File:** `apps/web/src/pages/ExploreFieldsPage.tsx`
- **Status:** VERIFIED CORRECT
- Props interface declares `onNavigate: (s: NavSection) => void` (line 12)
- Destructured in component (line 20)
- Used to navigate to careers after adding field (line 53): `onNavigate('careers')`
- Used in clickable badge button (line 182): `onClick={() => onNavigate('careers')}`
- App.tsx passes `onNavigate={changeSection}` (line 188) ✓
- Also passes `onOpenLearning={openLearning}` (line 189) ✓

### FIX-V2: CareerPathsPage onNavigate prop
- **File:** `apps/web/src/pages/CareerPathsPage.tsx`
- **Status:** VERIFIED CORRECT
- Props interface declares both `onNavigate` and `onOpenLearning` (lines 11-12)
- Both used in component (lines 59, 72) ✓
- App.tsx passes both props correctly (lines 197-199) ✓

---

## Defect Register

### FE-001: Missing error handling — UpdatesPage.load()
- **Severity:** LOW
- **File:** `apps/web/src/pages/SystemPages.tsx`, lines 165-168
- **Description:** `load()` calls `api.getTools()` without try/catch. If the API call fails, the promise rejection is unhandled. The page has no error state to display.
- **Evidence:** `const load = async () => { const res = await api.getTools(); ... }` — no try/catch wrapper.
- **Impact:** If the server is momentarily unresponsive when navigating to Updates, the page shows no error message and the promise rejection goes to the console. The global `apiFetch` retry (for GET on network error) partially mitigates this.
- **Pre-existing:** Yes, not introduced by any recent changes.

### FE-002: Missing error handling — DoctorPage.loadReports()
- **Severity:** LOW
- **File:** `apps/web/src/pages/DoctorPage.tsx`, lines 16-19
- **Description:** `loadReports()` calls `api.getDoctorReports()` without try/catch. No error state displayed.
- **Evidence:** `const loadReports = async () => { const res = await api.getDoctorReports(); setReports(res.reports); }`
- **Pre-existing:** Yes.

### FE-003: Missing error handling — DoctorPage.handleFix()
- **Severity:** LOW
- **File:** `apps/web/src/pages/DoctorPage.tsx`, lines 36-41
- **Description:** `handleFix()` calls `api.applyDoctorFix()` and `handleScan()` without try/catch. If the fix API call fails, the error is unhandled.
- **Pre-existing:** Yes.

### FE-004: Missing error handling — SettingsPage.loadBackups() / loadFeedback()
- **Severity:** LOW
- **File:** `apps/web/src/pages/SystemPages.tsx`, lines 481-489
- **Description:** Both `loadBackups()` and `loadFeedback()` call API methods without try/catch. Called in useEffect (line 493-494).
- **Pre-existing:** Yes.

### FE-005: Missing error handling — SettingsPage.handleSaveHardware()
- **Severity:** LOW
- **File:** `apps/web/src/pages/SystemPages.tsx`, lines 497-501
- **Description:** `handleSaveHardware()` calls `api.updateHardware()` without try/catch. If it fails, the user sees no feedback.
- **Pre-existing:** Yes.

---

## Findings Summary

### No defects found in:
- **Routing/Navigation:** All 14 NavSection values match between Layout type, App.tsx switch, and sidebar. All pages receive correct props. `changeSection()` logic is sound — saves section, resets scroll, manages learning view state.
- **API client (`api.ts`):** Base URL is relative (no hardcoded ports/hosts). Session token properly read from URL fragment and stored in sessionStorage. Token sent via `X-DevLaunch-Token` header. Error handling in `apiFetch` is robust — retries GETs on network errors after server reconnection, throws meaningful errors for non-GET failures.
- **Connection handling (`connection.ts`):** Server reconnection logic is solid. Uses `navigator.locks` to prevent duplicate connections across tabs. State machine (`connected` → `reconnecting` → `stopped`) is correct.
- **Data fetching:** No hardcoded URLs or ports anywhere in frontend. All `.map()` calls either use safe patterns (`(arr || []).map(...)`) or operate on state that's always initialized to arrays.
- **Security:** Token never exposed in URL after initial read (fragment cleared with `replaceState`). No localStorage leaks of sensitive data.

### Architecture notes (not defects):
- Heavy use of `any` types throughout — common in rapid development, not a runtime risk.
- `apiFetch` auto-retries GET requests after server restart, which is excellent for desktop reliability.
- Learning center uses a stale-closure guard pattern (`let current = true; return () => { current = false; }`) consistently — prevents state updates after unmount.

---

## Severity Summary

| Severity | Count | Category |
|----------|-------|----------|
| HIGH | 0 | — |
| MEDIUM | 0 | — |
| LOW | 5 | All pre-existing missing try/catch on non-critical pages |
| TOTAL | 5 | |

## Recommendation

All 5 findings are LOW severity, pre-existing, and not introduced by recent changes. They represent missing error handling on secondary pages (Updates, Doctor, Settings). The core app flow (Dashboard, Explore, Careers, Learning, Toolkits, Installer) has proper error handling throughout.

**No blocking issues for Windows Sandbox validation.**
