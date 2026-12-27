# Session checkpoint, 2026-12-27 (after the link verification pass and documentation cleanup)

The full status is in `DEVLAUNCH_1.1.0_PROGRESS.md`. This file only says where things stand and what to do next. If the two ever disagree, the progress file wins.

**Branch:** `feature/learning-1.1.0`. Everything up to the link-verification results is pushed to `origin/feature/learning-1.1.0` (`d501130`). The documentation cleanup commit after it is local and not pushed. `origin/main` is untouched (`a0c4201`). Verify with `git status -sb`.

**Headline numbers:** 45 of 45 disciplines written and integrated; 898 modules; 239 projects (228 in the 44 data-file disciplines plus 11 in Data Science); 3,278 questions (3,151 in the 44); 1,637 exercises (1,552 in the 44). Links: library 376 open, 78 redirect, 9 unverified; other addresses 66 open, 39 redirect, 4 unverified, 1 broken and fixed. Human review, learner trials and Windows tests: none done.

**Next, in order (all need a person or a machine this session lacks):**
1. On the owner's Windows computer, open the 13 unverified addresses (monai.io, pygame.org, phaser.io, allaboutcircuits.com x2, osha.gov x2, fhwa.dot.gov x2, docs.octave.org x2, analog.com LTspice x2) and record them. Reasons: `DEVLAUNCH_1.1.0_PROGRESS.md` section 4. Also decide on the Miniconda and Kaggle links and check the five NCEES PDFs.
2. Windows tests from `docs/WINDOWS_TEST_CHECKLIST.md` (reminder, deep links, rc.3 Sandbox, tool installs). Rebuild the reminder test folder first.
3. Qualified review of the twelve engineering disciplines; a learner trial of at least Data Science.
4. Screen-reader (Narrator or NVDA) and high-contrast checks.
5. Push only after confirming the remote and the working tree, and only if the owner says so.

**Do not:** touch the website, merge, release, build an installer, push unasked, rewrite finished disciplines.
