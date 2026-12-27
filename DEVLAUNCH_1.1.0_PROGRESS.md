# DevLaunch 1.1.0 learning platform: progress

Branch: `feature/learning-1.1.0` (never merged into main, no release, no installer, website untouched).
Last updated: 2026-12-27 (completion and verification pass).

Each line below belongs to one of seven separate states. A higher state never follows from a lower one.

## 1. Content generated
45 of 45 disciplines. 898 modules (Data Science 27, the other 44 disciplines 871), 228 projects in the 44 written as data files, 3,151 quiz questions and 1,552 exercises in those 44. Full-depth edition: Data Science, DevOps, Networking and Web Development (checked by the full rules). Compact edition: the other 41. Source files are kept in `docs/curriculum/source/`.

## 2. Content integrated
All 45 are served by the app. The Learning Center and every discipline page say which edition a path is (task done in this pass). The numbers in that notice come from the data.

## 3. Automated checks passed (Linux, 2026-12-27)
- Server: 163 tests, 162 pass, 0 fail, 1 skipped. The skipped test ("continues the queue after a failure and never verifies missing files") needs Windows PowerShell (`powershell.exe`), which Linux does not have. It stays NOT TESTED.
- Web: 7 tests pass. Lint: clean. TypeScript build: passes. Production build: passes.
- Curriculum validation (every file, in `npm test`): passes. Structure audit (`docs/curriculum/AUDIT.md`): 45 disciplines, 0 problems. Catalogue regenerated.
- Browser run with a real server and Chrome (`apps/web/qa-browser.py`): 174 checks pass, 0 fail. It covers all 14 sections at 1320 and 390 px width, all 45 discipline pages (edition note, six levels), a module with exercises, progress after reload, keyboard focus indicators, the skip link, an empty-name form and a server error. axe-core scanned 34 pages and found 0 violations. This is an automated scan. It is not proof of accessibility compliance: Narrator/NVDA, high contrast and zoom have not been tried.
- Installation: 6 new tests for support levels and the install plan. Progress and migration: the existing tests that keep released ids and learner progress pass.

## 4. Resources verified
463 different addresses, 976 uses by a discipline, 1,920 links from lessons (`docs/curriculum/RESOURCE_VERIFICATION.md`). Updated 2026-12-27 evening.
- Method: each page was opened in a real browser on the owner's laptop and its title or text read. An HTTP answer alone never set a status. Only the first page of each address was read; free or paid was not judged.
- Library: VERIFIED_OPEN 376, VERIFIED_REDIRECT 78, UNVERIFIED 9, BROKEN 0, PAID 0, ACCESS_RESTRICTED 0. The 21 addresses opened on 2026-12-26 are preserved.
- Other addresses (110 tool, download, certification and tutorial pages, outside the library record): 106 opened (66 open, 39 redirect, 1 broken), 4 not opened. See `docs/curriculum/other-urls-opened-2026-12-27.tsv` and `docs/curriculum/LINK_AUDIT.md`.
- **13 unverified addresses (for the owner's Windows computer):**
  - monai.io: browser refused to load it (cause unknown)
  - pygame.org: HTTP 502 twice
  - phaser.io: Cloudflare bot check, not solved
  - allaboutcircuits.com/textbook/ and its PLC chapter: Cloudflare bot check, not solved
  - osha.gov (2 addresses): HTTP 403
  - fhwa.dot.gov (2 addresses): HTTP 500 twice
  - docs.octave.org (2 addresses): browser refused to load them
  - analog.com LTspice (2 addresses): HTTP 403 "Access Denied"
- **Destination relevance flags:** (1) Miniconda: the old page now lands on an Anaconda "Distribution vs. Miniconda" comparison page, not the installer list. (2) Kaggle: `kaggle.com/docs/notebooks` now goes to the notebooks listing, not documentation. Owner decision on better links.
- **Possibly outdated:** the five NCEES FE exam specification PDFs open, but three say effective January 2014 (Mechanical, Electrical and Computer, Industrial and Systems) and two say July 2020 (Chemical, Other Disciplines). Check against the current NCEES page.
- **Fixed:** the DBeaver tutorial link (`dbeaver.com/docs/dbeaver/User-Guide/`) showed a 404 page. It now points to the DBeaver "Guides & Tutorials" page (`dbeaver.com/docs/dbeaver/`), which was opened and read. No address was guessed.

## 5. Human review
None. The twelve engineering disciplines (electrical, electronics, mechanical, civil, mechatronics, robotics, automation, aerospace, biomedical, chemical, environmental, industrial) need a qualified reviewer. Their constants, limits, formulas and safety text are illustrative. No reviewer has approved anything.

## 6. Learner trials
None. No real learner has worked through any path.

## 7. Windows tests
NOT TESTED: learning reminder, notification deep links, rc.3 Sandbox package, and the new tool installation on Windows. Checklist: `docs/WINDOWS_TEST_CHECKLIST.md`. No installer was built.

## Installation support of the 27 tools
Level 1, DevLaunch installs and checks (approval first): 14. Level 2, guided with manual steps: 10. Level 3, download and manual steps only: 0. Level 4, nothing to install (browser tools): 3. These levels describe what the reviewed recipes do. None has run on Windows. Tools named in lessons that are not among the 27 are recommended only.

## Changed in this pass
Edition notice; install plan (skips installed tools, adds a missing prerequisite such as Python for JupyterLab, clear messages); support level per tool shown in Toolkits; lesson links to Toolkits and Environments open for the lesson's own discipline; the overview downloads about 600 KB less at start; the resource verification record and checker; the curriculum audit script; the browser test; the Windows checklist.

## Still open
Human review, learner trials and Windows tests (above); checking the 13 unverified addresses from Windows, the Miniconda and Kaggle links, the NCEES editions; deeper content for the compact paths; Narrator/NVDA testing.
