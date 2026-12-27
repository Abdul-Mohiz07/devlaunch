# DevLaunch 1.1.0 learning platform: progress

Branch: `feature/learning-1.1.0` (never merged into main, no release, no installer, website untouched).
Last updated: 2026-12-27.

## In the app: 28 of 45 disciplines
Data Science is the full-depth reference (TypeScript, 27 modules). The other 27 are the compact edition: six levels, 18 modules (3 to 4 per level, Orientation may have 2), at least 3 questions per module with answers and explanations, at least 2 projects, 3 to 5 or more checked resources, at least 2 career roles with readiness guidance. All are written to `apps/server/src/curriculum/content/<id>.json` and passed the compiler (code run, numbers recalculated, depth, style, cross-discipline copy check).

Compact edition, in the app: Networking, Web Development, Mechanical Engineering, DevOps, Cybersecurity, Machine Learning, Artificial Intelligence, Data Analytics, Software Engineering, Electrical Engineering, Civil Engineering, Deep Learning, Computer Vision, Natural Language Processing, Generative AI, Frontend, Backend, Full Stack, Mobile, Game Development, Blockchain, QA and Testing, UI/UX Design, Cloud Computing, Systems Administration, Database Administration, IT Support.

Latest batch of 10 (Full Stack, Mobile, Game, Blockchain, QA, UI/UX, Cloud, Systems Administration, IT Support, Database Administration): 180 modules, about 40 projects, 540 questions. All 10 written and integrated.

## Not written yet: 17 disciplines
data-engineering, big-data, ethical-hacking, digital-forensics, electronics-engineering, embedded-systems, internet-of-things, computer-engineering, telecommunications, mechatronics, robotics, automation, aerospace-engineering, environmental-engineering, chemical-engineering, biomedical-engineering, industrial-engineering.

## Checks (Linux only)
`npm test`: 139 tests, 138 pass, 0 fail, 1 skipped. `npm run lint`: clean. Build: passes.
Windows reminder test and the rc.3 Sandbox package: NOT TESTED. Browser/axe QA not re-run since the 18-module batch.

## Honest status
No discipline is "complete": human review and learner trial are open. The twelve engineering disciplines need a qualified reviewer. Many resources are "link found, page not opened"; prices are unverified; Solidity, Godot, Kotlin, Playwright, Terraform, PowerShell and systemd samples are shown, not run. Facts come from memory where not marked.
