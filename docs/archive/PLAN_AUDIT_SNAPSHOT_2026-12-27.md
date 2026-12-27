# Archive: learning platform audit and plan, snapshot of 27 December 2026 (evening)

**Historical. Do not use the numbers or statuses below.** This is a frozen copy of the Claude Doc "DevLaunch learning platform: audit and plan" taken before it was consolidated. It keeps everything that was removed from the live plan, for reference:

- the audit of version 1.0.1 (10 written roadmaps and 35 template roadmaps, 46 projects, 26 links, the problems found in the code and the gaps against the brief),
- the first implementation status table ("the other 44 disciplines: not started"), the seven batches for the 44 disciplines and the size estimate,
- the Data Science batch report of 26 December 2026,
- two older status updates of 27 December 2026 (including "21 of 463 addresses opened", commit `6a55143` and last push `0411db9`) and the first link-verification summary.

Current figures are in `DEVLAUNCH_1.1.0_PROGRESS.md`. The architecture, rules and decisions that are still valid were kept in the live plan.

---


# DevLaunch learning platform: audit and plan

·

Data Science is written in full and waits for its first real learner; the other 44 disciplines are not started. It has 27 modules, 11 projects and 20 checked resources. No discipline counts as complete yet.

All 45 disciplines get the same depth and pass the same checks. Work goes in batches, and each discipline stays marked “in preparation” until it passes. Version 1.1.0 also adds a learning companion with reminders. The audit below describes version 1.0.1.


## What version 1.0.1 contains

Ten disciplines have written roadmaps. The other 35 share one template: only the stage names differ.

| Content | Written (10 disciplines) | Template (35 disciplines) |
|---|---|---|
| Stages | 32 | 154 |
| Description, assignment and checkpoint | Specific to each stage | One sentence pattern, repeated 154 times |
| Hours per stage | Estimated one by one | 20 for every stage |
| Tools per stage | Chosen for the stage | VS Code, Git and Python everywhere, including Chemical Engineering |
| Course or documentation links | On all 32 stages | None |
| Quizzes or graded work | None | None |

There are 46 projects, of which 5 are written and 41 come from a template. The library holds 26 links across 15 disciplines, so 30 disciplines have none. The tool catalogue has 27 tools.


### All 45 disciplines

Stages are shown in brackets. The written roadmaps are still short: five of them have only two stages.

| Group | Written | Template |
|---|---|---|
| Data and AI | Data Science (7), Machine Learning (4) | Data Analytics (4), Artificial Intelligence (5), Deep Learning (5), Computer Vision (4), Natural Language Processing (4), Generative AI (5) |
| Software and design | Web Development (4), Game Development (2), UI/UX Design (2) | Software Engineering (5), Frontend (5), Backend (5), Full Stack (5), Mobile (5), Blockchain (4), QA and Testing (4) |
| Infrastructure and data platforms | None | DevOps (5), Cloud Computing (5), Networking (5), Systems Administration (4), IT Support (4), Database Administration (4), Data Engineering (5), Big Data (4) |
| Security | Cybersecurity (4) | Ethical Hacking (5), Digital Forensics (4) |
| Electrical and embedded | Electrical Engineering (3), Embedded Systems (2) | Electronics (4), Internet of Things (4), Computer Engineering (4), Telecommunications (4) |
| Mechanical and robotics | Mechanical Engineering (2) | Mechatronics (4), Robotics (5), Automation (4), Aerospace (4) |
| Civil, process and life sciences | Civil Engineering (2) | Environmental (4), Chemical (4), Biomedical (4), Industrial (4) |


### Problems found in the code

- Content updates miss existing users. The updater refreshes only the 10 written roadmaps and never adds new projects. I confirmed this on a test database: without a fix, a user who upgrades would not see any of the new content for the 35 template disciplines.
- A third of the course links are hidden. 12 of the 35 links attached to stages never appear, because the page looks only in the current discipline’s library. None of Machine Learning’s four stages shows a link.
- Progress and content share the same table rows. Rewriting a stage therefore risks a learner’s status and notes.
- One click completes a stage. Prerequisites are shown but not checked, and a completed stage counts its skills as covered.
- Roadmaps lead nowhere in the app. They have no links to Toolkits, the Installation Center, the Environment Doctor or Project Lab.
- The AI Assistant cannot see learning progress. It gets hardware, installed tools and the chosen field, but not the current stage or project.
- One recommended tool is missing. Civil Engineering names LibreCAD, which is not in the tool catalogue.


### What can be reused

The field descriptions, career lists, the 32 written stages, the 5 written projects, the tool catalogue with its approval-based installer, Project Lab’s stage tracking, bookmarks, backups and the activity history all stay in use.


## Gaps against the brief

Most of the platform has to be built, and nearly all of the teaching content has to be written.

| Requirement | Today | Needed |
|---|---|---|
| Levels | 2 to 7 stages, no Orientation or Expert level | Six levels in every discipline |
| Modules | 186 stages | About 20 to 25 modules per discipline |
| Resource details | Title, type, level, free or not | Provider, duration, language, five cost types, certificate, prerequisites, outcome, date checked |
| Projects | 46, mostly template | At least 9 per discipline, with steps, deliverables and a scoring rubric |
| Assessments | None | One per module, suited to the discipline |
| Career guidance | A list of job titles | Role pages and a Job Readiness Checklist |
| Progress | Status, notes and an exercise counter | Scores, evidence, time spent, level gates |
| Connections | None from a roadmap | Toolkits, installer, Doctor, Project Lab, Knowledge Center, AI Assistant |
| Checks | None on content | Automatic validation, plus link checks |


## Architecture

Lessons move into files that ship with the app, and the database keeps only what the learner does. That fixes the update problem and protects progress.

[Diagram: learning platform architecture · content, progress, service, app]

This extends the current learning service and pages. It does not add a second learning system, a new framework or a new runtime dependency.


### Content model

| Item | Holds |
|---|---|
| Discipline | Introduction, prerequisites, starting point, career roles, specializations, readiness checklist |
| Level | Six fixed levels, each with a goal and a gate |
| Module | Objectives, explanation, topics, resources, exercises, tools, skills, hours, completion criteria, next module |
| Resource | Shared library entry with cost, certificate, prerequisites and the date it was checked |
| Project | Problem, steps, deliverables, rubric, common mistakes, extensions, interview notes |
| Assessment | Questions with explanations, or a practical task with a marking guide |

Modules are never shared between disciplines. Resources can be: two disciplines may both use a Python course, with different exercises.


### Progress rules

- Three kinds of evidence: self-reported, assessment passed, and project scored. Only the last two count as demonstrated skills.
- A level opens when the required modules are assessed and one project from the level before is scored with its rubric.
- Experienced learners can take a placement check instead of starting at Level 0.
- Everything can be read early. A locked level shows what is missing, and content stays open for review and repetition.
- Self-scored projects say so. The app cannot judge a bridge design or a security report, so it never presents a self-score as verified.


### Moving existing progress

- Make an automatic backup before the change.
- Map each old stage to its new modules with an explicit list, checked by a test.
- Mark old completions as “completed earlier, not assessed”. Notes move with them.
- Keep the old tables untouched, and keep older backups restorable.


### Validation

The build fails on a missing link, duplicate module, unknown prerequisite, circular order, project without steps or rubric, module without completion criteria, unknown tool, or repeated sentence patterns across disciplines. The last check is there to stop templates returning.


## Learning companion

The companion remembers where a learner stopped and offers the next step. It never blames anyone for a missed day.


### Profile and dashboard

| Part | State on the branch |
|---|---|
| Several journeys, one primary, pause and resume | Built |
| Weekly goal of 5, 10, 15 or own hours | Built |
| Time left, calculated from real module hours | Built |
| Last seven days, without streaks or penalties | Built |
| Repeatable assessments, best result kept | Built |
| Preferred study days | Built; reminders follow them |
| Skill level and placement check | Built |
| Lesson search, bookmarks, history, upcoming milestones | Built |


### Reminders

- Consent first. Reminders are off until the learner turns them on in Settings.
- Works when DevLaunch is closed. A Windows task for the current user checks every 30 minutes, so it continues after a restart. It needs no administrator rights by design.
- 24 hours by default. Any learning activity restarts the clock. Interval, repeat, snooze and quiet hours can be changed.
- Never a pile of messages. After a long absence the learner gets one reminder. After three without a reaction, DevLaunch stays silent until they study again.
- Paused and completed journeys are left out.
- Opens the right lesson. The notification offers Continue learning, Remind me later and Turn off reminders. Its link accepts only known page addresses and one-time codes.
- Private. The check reads the local database and sends nothing to the internet.
- Leaves with the app. Turning reminders off or uninstalling removes the task.

The reminder rules pass their automatic tests. The real Windows notification, task and link are not tested yet. A Sandbox test without an installer is ready: it covers a closed app, a restart, quiet hours and several journeys.


## Content strategy

DevLaunch writes its own explanations, exercises, projects and questions, and links to outside courses. It never copies course material.


### Free means free

Course access has changed recently, so every cost label is checked on the provider’s own page.

| Provider | What is really free | Label in DevLaunch |
|---|---|---|
| CS50x | The course and a CS50 certificate; the edX certificate is paid | Completely free |
| freeCodeCamp | Course, exam and certificate; a new version came out in December 2025 | Completely free |
| edX audit | Videos and readings for a limited time; no graded work or certificate | Free to audit |
| Coursera | Only the first module of nearly every course since August 2025 | Paid, free preview |
| TryHackMe | Selected rooms; full learning paths need a paid plan | Freemium, link to free rooms only |

The current Web Development link points to the 2022 version of the freeCodeCamp course and needs replacing.


### How a resource gets in

- Open the page and confirm the title, provider and content.
- Check the cost, certificate and sign-up on the provider’s page.
- Record the date checked. Anything that cannot be confirmed is labelled “unverified”, or left out.
- Re-check every link before each release with a script. Learners can report a broken link in the app.


### Assessments

| Type | Used for | Marked by |
|---|---|---|
| Quiz | Concepts in every discipline | The app |
| Calculation with a tolerance | Engineering, statistics, networking | The app |
| Coding or query exercise | Computing disciplines | Tests or expected output that the learner runs |
| Practical task, drawing or simulation | Engineering, design, labs | The learner, against a marking guide |

The app will not run learners’ code itself, for safety. Security exercises use only the learner’s own virtual machines or labs that give permission.


### Quality gate

One gate applies to all 45 disciplines. The app itself refuses to call a discipline complete without:

- six levels, at least 18 modules (the target is 20 to 25) and at least 9 projects
- an assessment and exercises in every module
- resources with cost, certificate and date checked
- at least two career roles and a readiness checklist
- for the 12 engineering disciplines that need it, the name of a qualified human reviewer
- a trial by a real learner, with name and date

Before that, code samples are run and their output compared, links are opened, and the outline is compared with university curricula or professional guidance.


## Implementation plan

The engine came first. Data Science is finished next because it tests the format, and the other 44 follow at the same standard.

| Step | Finished when | State |
|---|---|---|
| 1. Engine: content files, checks, progress, upgrade | Old progress survives an upgrade test | Built and tested |
| 2. Learning Center | Works by keyboard and on small screens | Built and tested |
| 3. Reminders | The Windows Sandbox test passes | Built; not tested on Windows |
| 4. Data Science | All six levels pass the gate and you have tried it | All six levels written; your trial is open |
| 5. The other 44 disciplines | Each batch passes the gate | Not started |
| 6. Rest of the companion | Every row in its table is built | Built |
| 7. Release check | Upgrade, uninstall and reminders pass in the Sandbox | Not started |


### Batches for the other 44

The catalogue in the app decides the list and the names. Data and AI has 8 disciplines there, not the 7 in the brief’s heading, which makes the total 45.

| Batch | Disciplines | Count |
|---|---|---|
| 1. Data and AI | Data Analytics, Machine Learning, Artificial Intelligence, Deep Learning, Computer Vision, Natural Language Processing, Generative AI | 7 |
| 2. Software and design | Software Engineering, Web, Frontend, Backend, Full Stack, Mobile, Game Development, Blockchain, Quality Assurance and Testing, UI/UX Design | 10 |
| 3. Infrastructure and data platforms | DevOps, Cloud, Networking, Systems Administration, IT Support, Database Administration, Data Engineering, Big Data | 8 |
| 4. Security | Cybersecurity, Ethical Hacking, Digital Forensics | 3 |
| 5. Electrical and embedded | Electrical, Electronics, Embedded Systems, Internet of Things, Computer Engineering, Telecommunications | 6 |
| 6. Mechanical and robotics | Mechanical, Mechatronics, Robotics, Automation, Aerospace | 5 |
| 7. Civil, process and life sciences | Civil, Environmental, Chemical, Biomedical, Industrial | 5 |


### Size of the work

At the brief’s minimums, the full platform holds about 900 to 1,125 modules, 405 projects and as many assessments as modules. This takes many working sessions. Finished disciplines can ship while the others are clearly marked “in preparation”.


## Batch reports


### Data Science, 26 December 2026

| Level | Modules | Projects | Questions | Exercises | Study hours | Project hours |
|---|---|---|---|---|---|---|
| Orientation | 2 | 1 | 9 | 6 | 4 | 3 |
| Beginner | 6 | 2 | 28 | 19 | 29 | 14 |
| Foundation | 6 | 2 | 29 | 20 | 35 | 26 |
| Intermediate | 5 | 2 | 25 | 15 | 34 | 28 |
| Advanced | 5 | 2 | 23 | 15 | 36 | 36 |
| Expert | 3 | 2 | 13 | 10 | 24 | 85 |
| Total | 27 | 11 | 127 | 85 | 162 | 192 |

Every module has an assessment of 4 or 5 questions with explanations, and every project has a scoring rubric.

| Check | Result |
|---|---|
| 77 code samples in lessons print exactly the output shown | Passed |
| 11 questions with code have the right answer | Passed |
| 20 resources opened, all free to use | Passed; two offer a separate certificate that may cost money |
| Guessing: the longest option is right in 27 of 98 choice questions | Passed; it was 74 before the correction |
| Links, order, repeated sentences, rubrics | Passed |
| Comparison with a published university curriculum | Open |
| Trial by a real learner | Open |
| Human review | Not required for this discipline, but welcome |


## Decisions and risks


### Decisions

| Decision | Choice | State |
|---|---|---|
| Release order | 1.0.1 first; 1.1.0 on its own branch | Agreed |
| Quality | The same standard for all 45 | Agreed |
| Unfinished disciplines | Keep the current roadmap, marked “in preparation” | Agreed |
| Level locks | Lock the achievement, not the reading | Built this way; tell me if you disagree |
| Paid resources | Free first; a paid one only when no free one is good enough | Built this way; tell me if you disagree |
| Expert review | A lecturer or professional reads each engineering group | You need to find the reviewers |


### Risks

- Accuracy in engineering and security. Mistakes in structural, electrical or chemical content can be unsafe. AI-assisted content needs a qualified human reader before it is presented as reliable.
- Links break. Providers change prices and addresses, so links need a check before every release.
- Missing tools. The catalogue has 27 tools. Many disciplines need others, and each one needs a tested install recipe. Until then, modules link to the official download page.
- Quantity against quality. 45 thin roadmaps would repeat today’s problem, so a batch waits until the one before it passes.


## Update, 27 December 2026: where the plan stands now

This section replaces any older status above. All 45 disciplines have written, integrated content on branch feature/learning-1.1.0 (latest local commit 6a55143; last push 0411db9; nothing pushed since).

| State | Result |
|---|---|
| Content generated | 45 of 45 disciplines, 898 modules, 3,151 questions, 1,552 exercises, 228 projects (the 44 data-file disciplines) |
| Content integrated | 45 of 45; every path states its edition (full: Data Science, DevOps, Networking, Web Development; compact: the other 41) |
| Automated checks | Server 162 pass, 1 skipped (needs Windows PowerShell); web 7 pass; lint, build, curriculum audit clean; browser run 174 checks pass; axe 0 violations on 34 pages |
| Resources verified | 21 of 463 addresses opened and read; 442 UNVERIFIED; no page could be opened from this session |
| Human review | None. Twelve engineering disciplines need a qualified reviewer |
| Learner trials | None |
| Windows tests | NOT TESTED: reminder, deep links, rc.3 Sandbox, tool installs |

Tool installation: of 27 tools, 14 install and check by recipe, 10 are guided with manual steps, 3 run in the browser. None has run on Windows. The install button now skips installed tools and queues a missing prerequisite; every job still waits for approval.

Next steps, in order: run the link checker on a computer with internet and record each opened page; run the Windows checklist (docs/WINDOWS_TEST_CHECKLIST.md); arrange engineering review and a learner trial; test with a screen reader. No installer, merge or release until the Windows tests pass.


## Update, 27 December 2026 (evening): link verification

Of 463 library resources, 454 were opened and read in a real browser on 27 December and recorded: 376 VERIFIED_OPEN and 78 VERIFIED_REDIRECT. 0 are BROKEN, PAID or ACCESS_RESTRICTED. 9 stay UNVERIFIED. Only the first page of each address was read, and free or paid was not judged except where a page says so in its title. Of 110 other addresses (tool, download and certification pages), 106 were opened (66 open, 39 redirect, 1 broken) and 4 were not.

| Address | Why it could not be checked |
|---|---|
| monai.io | The browser refused to load it (cause unknown) |
| pygame.org | HTTP 502, seen twice |
| phaser.io | Cloudflare bot check, not solved |
| allaboutcircuits.com/textbook/ and its PLC chapter | Cloudflare bot check, not solved |
| osha.gov (2 addresses) | HTTP 403 |
| fhwa.dot.gov (2 addresses) | HTTP 500, seen twice |
| docs.octave.org (2 addresses) | The browser refused to load them |
| analog.com LTspice (2 addresses) | HTTP 403 “Access Denied” |

These 13 addresses need a look from a Windows computer.

Destination flags for the owner: the old Miniconda page now lands on an Anaconda “Distribution vs. Miniconda” comparison page, not the installer list. kaggle.com/docs/notebooks now goes to the notebooks listing, not documentation. The five NCEES FE exam specification PDFs open, but three say effective January 2014 (Mechanical, Electrical and Computer, Industrial and Systems) and two say July 2020 (Chemical, Other Disciplines), so they may be old editions.

One broken link was fixed: the DBeaver tutorial address showed a 404 page, and it now points to the DBeaver Guides & Tutorials page, which was opened and read. Earlier verification records were preserved.
