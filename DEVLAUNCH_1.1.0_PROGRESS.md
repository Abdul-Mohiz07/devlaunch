# DevLaunch 1.1.0 learning platform: progress

This is the **one authoritative status page**. `SESSION_CHECKPOINT.md` (what to do next) and the plan document ("DevLaunch learning platform: audit and plan", a Claude Doc) repeat only the headline numbers and must agree with this file. Older reports are in `docs/archive/`.

Last updated: 2026-12-27 (after the link verification pass and the documentation cleanup).

## Where the work lives
- Branch `feature/learning-1.1.0`. It has never been merged into `main`. No release, no installer, public website untouched.
- Remote: everything up to and including the link-verification results was pushed to `origin/feature/learning-1.1.0` on 2026-12-27 (normal fast-forward, `dcd8e93..d501130`). The documentation cleanup commit that follows is local only until the owner approves a push. `origin/main` has not moved (`a0c4201`).
- Run `git status -sb` and `git log origin/feature/learning-1.1.0..HEAD` for the live state. Do not trust a hash written in a document.

## Seven separate states
A higher state never follows from a lower one. Only the first four are done.

### 1. Content generated: done
45 of 45 disciplines, six levels each.

| Scope | Modules | Projects | Quiz questions | Exercises |
|---|---:|---:|---:|---:|
| All 45 disciplines | 898 | 239 | 3,278 | 1,637 |
| Data Science (written as TypeScript) | 27 | 11 | 127 | 85 |
| The other 44 (JSON files in `apps/server/src/curriculum/content/`) | 871 | 228 | 3,151 | 1,552 |

Source: `docs/curriculum/CATALOGUE.md`, generated from the app's own data by `apps/server/content-tools/catalogue.mjs`. The "228 projects, 3,151 questions, 1,552 exercises" figures count the 44 data-file disciplines only; add Data Science for the total of 239, 3,278 and 1,637. Editions: **full** = Data Science, DevOps, Networking, Web Development (25 to 27 modules; 5 questions per module in the last three); **compact** = the other 41 (mostly 18 to 25 modules, about 3 questions per module). Authoring sources: `docs/curriculum/source/`.

### 2. Content integrated: done
All 45 are served by the app. The Learning Center and every discipline page state which edition a path is; the numbers in that notice come from the data.

### 3. Automated checks passed (Linux, 2026-12-27): done
- Server: 163 tests, 162 pass, 0 fail, 1 skipped. The skipped test ("continues the queue after a failure and never verifies missing files") needs Windows PowerShell and stays NOT TESTED.
- Web: 15 tests pass (4 files). Lint clean. TypeScript and production builds pass.
- Curriculum validation (inside `npm test`) passes. Structure audit (`docs/curriculum/AUDIT.md`): 45 disciplines, 0 problems.
- Browser run on a real server with Chrome (`apps/web/qa-browser.py`): 174 checks pass. Link run (`apps/web/qa-links.py`): 378 checks pass (all 898 modules, 239 project links, 1,920 lesson resource anchors). axe-core: 0 violations on 34 pages. This is an automated scan, not proof of accessibility compliance.
- Linux results are not Windows results. Never report a Windows test as passed from them.

### 4. Resources opened in a real browser: done as far as possible
Record: `docs/curriculum/resource-verification.json` (readable form `RESOURCE_VERIFICATION.md`, tool `apps/server/content-tools/verify-resources.mjs`). 463 library addresses, 976 uses by a discipline, 1,920 lesson links.
- `status` is set **only** when a person or agent opened the page and read its title or text. An HTTP answer, a redirect or an automated request never sets it (`automated` is a separate field).
- VERIFIED_REDIRECT means the original address led somewhere that was opened and read. It does **not** mean the original destination still exists or is the intended page. The final address and what it showed are in each record's evidence.
- Only the first page of each address was read. Free or paid was judged only where the page said so in its title. The pages were opened in the built-in browser on the owner's laptop on 2026-12-27 and recorded with `apply-opened.mjs` (evidence in `docs/curriculum/opened-pages-2026-12-27.tsv`).

| Group | VERIFIED_OPEN | VERIFIED_REDIRECT | BROKEN | UNVERIFIED |
|---|---:|---:|---:|---:|
| Library resources (463 addresses) | 376 | 78 | 0 | 9 |
| Other addresses (110 tool, download, certification, tutorial pages; `other-urls-opened-2026-12-27.tsv`) | 66 | 39 | 1 (fixed, see below) | 4 |

The 21 addresses opened on 2026-12-26 are preserved unchanged (checked by script: 0 records changed).

**The 13 unverified addresses** (all need a look from the owner's Windows computer):

| Address | Why it could not be checked |
|---|---|
| monai.io | The browser refused to load it (cause unknown). A stored copy exists but is not an opened page |
| pygame.org | HTTP 502 on `/news`, seen twice |
| phaser.io | Cloudflare "verify you are not a bot" check, not solved |
| allaboutcircuits.com/textbook/ and its PLC chapter | Cloudflare check, not solved |
| osha.gov (2 addresses) | HTTP 403 "request could not be satisfied" |
| fhwa.dot.gov (2 addresses) | HTTP 500, seen twice |
| docs.octave.org (2 addresses) | The browser refused to load them (cause unknown) |
| analog.com LTspice (2 addresses) | HTTP 403 "Access Denied" |

The first five rows (9 addresses) are library resources; docs.octave.org and analog.com (4 addresses) are other addresses.

**Broken link, fixed:** the DBeaver tutorial address (`dbeaver.com/docs/dbeaver/User-Guide/`) showed "404 Page not found". It now points to `dbeaver.com/docs/dbeaver/` ("Guides & Tutorials"), which was opened and read (`apps/server/src/db/seedTools.ts`). No address was guessed. Evidence: `docs/curriculum/LINK_AUDIT.md`.

**Destination flags (owner decision):**
- Miniconda: the old `docs.conda.io/en/latest/miniconda.html` now lands on an Anaconda page "Distribution vs. Miniconda", a comparison, not the installer list.
- Kaggle: `kaggle.com/docs/notebooks` now goes to the notebooks listing, not documentation.

**Possibly outdated:** the five NCEES FE exam specification PDFs open, but three say effective January 2014 (Mechanical, Electrical and Computer, Industrial and Systems) and two say July 2020 (Chemical, Other Disciplines). Check against the current NCEES page.

Also known: the Web Development library entry for freeCodeCamp Responsive Web Design points to the 2022 course path (`/learn/2022/responsive-web-design/`). It opened, but check whether a newer version replaces it.

### 5. Human review: not started
The twelve engineering disciplines (electrical, electronics, mechanical, civil, mechatronics, robotics, automation, aerospace, biomedical, chemical, environmental, industrial) need a qualified reviewer (a lecturer or professional). Their constants, limits, formulas and safety text are illustrative until then. No reviewer has approved anything.

### 6. Learner trials: not started
No real learner has worked through any path. At minimum Data Science needs one, with name and date recorded.

### 7. Windows tests: not started
NOT TESTED: learning reminder (task, notification, restart, quiet hours), notification deep links, the rc.3 Sandbox package, tool installation. Checklist: `docs/WINDOWS_TEST_CHECKLIST.md` (sections A to E). No installer was built. Never claim any of these passed from Linux results.

## Installation support of the 27 tools
Level 1, DevLaunch installs and checks (approval first): 14. Level 2, guided with manual steps: 10. Level 3, download and manual steps only: 0. Level 4, nothing to install (browser tools): 3. None has run on Windows. The install button skips installed tools, queues a missing prerequisite, and every job still waits for approval.

## Remaining work, in order
1. Owner, on Windows: open the 13 unverified addresses and record them (`verify-resources.mjs mark`, or a TSV and `apply-opened.mjs`). Decide on the Miniconda and Kaggle links. Check the NCEES editions.
2. Windows tests from `docs/WINDOWS_TEST_CHECKLIST.md`. Rebuild the reminder test folder first (`node apps/desktop-win/scripts/make-reminder-test.mjs`).
3. Qualified review of the twelve engineering disciplines; a learner trial of at least Data Science.
4. Screen-reader (Narrator or NVDA), high-contrast and zoom checks.
5. Optional, after review: deeper content for the compact paths.
6. Only after 1 to 4: decide about an installer, a merge into `main` or a release. Each needs the owner's explicit approval.

## Safety rules for anyone continuing
Do not push, merge, release, deploy or build an installer without the owner's explicit approval. Never touch the public website or its repository. Never rewrite finished disciplines. Never mark a resource verified from an HTTP answer.

## Where everything is
| Need | File |
|---|---|
| What to do next | `SESSION_CHECKPOINT.md` |
| Design, rules, decisions, risks | Claude Doc "DevLaunch learning platform: audit and plan" |
| Counts per discipline | `docs/curriculum/CATALOGUE.md`, `AUDIT.md` |
| Authoring rules | `docs/curriculum/AUTHORING.md` |
| Resource record and method | `docs/curriculum/RESOURCE_VERIFICATION.md`, `resource-verification.json` |
| Link audit (internal and external) | `docs/curriculum/LINK_AUDIT.md` |
| Windows tests | `docs/WINDOWS_TEST_CHECKLIST.md`, `docs/WINDOWS_VALIDATION.md` |
| Retired history | `docs/archive/` |
