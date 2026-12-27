# DevLaunch 1.1.0 learning platform: progress

Branch: `feature/learning-1.1.0` (never merged into main, no release, no installer, website untouched).
Last updated: 2026-12-27.

## In the app: 45 of 45 disciplines have written content
Data Science is the full-depth reference (TypeScript, 27 modules). The other 44 are the compact edition: six levels, 18 to 25 modules each, at least 3 questions per module with answers and explanations, at least 2 projects, checked resources, at least 2 career roles with readiness guidance. All are in `apps/server/src/curriculum/content/<id>.json` and passed the compiler (code run, numbers recalculated, depth, style, cross-discipline copy check).

Totals, compact edition (44 disciplines): 871 modules, 228 projects, 3151 quiz questions, 1552 exercises, 956 resource links in lessons (443 shared resource entries). Data Science adds 27 modules on top.

Generated but not integrated: none. Incomplete: none in content. "Written" does not mean "reviewed".

## Checks (Linux only)
`npm test`: 156 tests, 155 pass, 0 fail, 1 skipped. `npm run lint`: clean. `npm run build`: passes. Catalogue regenerated (`docs/curriculum/CATALOGUE.md`).
Windows reminder test and the rc.3 Sandbox package: NOT TESTED. Browser/axe QA (`lc4.py`) not re-run since the 18-module batch.

## Honest status
No discipline is "complete": human review and learner trial are open. The twelve engineering disciplines need a qualified reviewer; constants, tables and limits there are illustrative. Many resources are "link found, page not opened"; prices and exam fees are unverified (pages seen: 750 of 956 links checked). Solidity, Godot, Kotlin, Playwright, Terraform, PowerShell and systemd samples are shown, not run.

## Still open in the app
Visible "compact edition" notice in the UI, install-missing-tool button, Toolkits and Environments deep links, `getOverview` performance, browser/axe QA re-run. No installer until the Windows tests pass.
