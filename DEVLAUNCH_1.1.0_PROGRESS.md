# DevLaunch 1.1.0 learning platform: progress

Branch: `feature/learning-1.1.0` (never merged into main, no release, no installer, website untouched).
Last updated: 2026-12-26.

## Finished and shipped inside the app (8 of 45)
Each has six levels, written to `apps/server/src/curriculum/content/<id>.json`, passed the compiler (code run, numbers recalculated, depth, style, copy check):

| Discipline | Modules | Projects | Questions | Resources |
|---|---|---|---|---|
| Data Science (TypeScript, the quality gate) | 27 | 11 | 127 | 20 |
| Networking | 25 | 11 | 125 | 20 |
| Web Development | 25 | 11 | 125 | 25 |
| Mechanical Engineering | 25 | 11 | 125 | 20 |
| DevOps | 25 | 11 | 125 | 20 |
| Cybersecurity | 25 | 11 | 125 | 20 |
| Machine Learning | 25 | 11 | 125 | 20 |
| Artificial Intelligence | 25 | 10 | 125 | 19 |

Status of all eight: not complete. Human review and learner trial are still open. The twelve engineering disciplines also need a qualified reviewer. Nobody has been named and nothing was approved.

## Drafts in progress (not in the app, only in `docs/curriculum/source/<id>/`)
Each passed `--partial`. All were stopped on request and no file is broken.
- Civil Engineering: levels 0-3
- Data Analytics: levels 0-4
- Electrical Engineering: levels 0-4
- Software Engineering: levels 0-4
- Deep Learning: levels 0-2
- Computer Vision: nothing written yet

## Not started (31)
Natural Language Processing, Generative AI, Frontend, Backend, Full Stack, Mobile, Game Development, Blockchain, QA and Testing, UI/UX, Cloud Computing, Systems Administration, IT Support, Database Administration, Data Engineering, Big Data, Ethical Hacking, Digital Forensics, Electronics, Embedded Systems, Internet of Things, Computer Engineering, Telecommunications, Mechatronics, Robotics, Automation, Aerospace, Environmental, Chemical, Biomedical, Industrial.

## Tests (Linux only)
- Server: 117 of 118 passed, 1 skipped by design (no unused-resource check while disciplines are missing). Web: 7 of 7. Lint passed. Browser and accessibility check of the integration pages passed with no problems.
- NOT TESTED: Windows reminder test, rc.3 Windows Sandbox package, any real Windows function. No 1.1.0 installer may be built until they pass.

## Known issues and risks
- Drafts were written by parallel authors who cannot see each other. Copied sentences are only found when `--write` runs.
- Facts given from memory need a second reader: engineering table values, legal deadlines, dataset details, one GitHub commit hash in DevOps. Several samples (Docker, PowerShell, router configs, HTML) were never executed. Urdu text in Web Development needs an Urdu reader.
- 12 engineering disciplines: reviewer needed (electrical, electronics, mechanical, civil, mechatronics, robotics, automation, aerospace, biomedical, chemical, environmental, industrial).
- Resources: many are "link found, page not opened". Web budget was exhausted. Cost is "unverified" unless a page said otherwise.
- Not built yet in the app: independent second-reader pass, module page "install missing tool with approval" button (shows state and links only), AI assistant checked only through `learningSummary` test.

## Resume without repeating work
1. `cd /tmp/pub` (or restore from the branch) and `git log -1`. Authors' sources are in `docs/curriculum/source/<id>/`; copy them back to `/root/work/content/<id>/` if the workspace is gone.
2. Never rewrite a finished level. Check a draft with `DEVLAUNCH_CONTENT_LIBS=/root/work/tools node apps/server/content-tools/compile.mjs /root/work/content/<id> --partial`.
3. Prompts for each discipline: `/root/work/prompts/<id>.md` (copies of the rules are in `docs/curriculum/AUTHORING.md`). Tell the writer which level files exist and to write only the missing ones.
4. When a discipline passes without `--partial`, run with `--write`, then `npm test`, `node apps/server/content-tools/catalogue.mjs`, and commit.
5. Run at most six writers at the same time. Twenty hit the usage limit.

## Files changed in this phase
`packages/shared/src/curriculum.ts`; `apps/server/content-tools/*`; `apps/server/src/curriculum/*` (loader, validator, resources, content JSON, released-ids.json); `apps/server/src/services/learningCenter.ts`; `apps/server/src/learningRoutes.ts`; `apps/server/src/app.ts`; `apps/server/src/db/queries.ts`; tests `curriculum.test.ts`, `learning.test.ts`; web pages under `apps/web/src/pages/` and `components/CommandPalette.tsx`; `docs/curriculum/`.
