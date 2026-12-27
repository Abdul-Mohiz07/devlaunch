# Link audit before the push (2026-12-27)

> **Current results are in the section "Browser pass, 2026-12-27 (evening)" below and in `DEVLAUNCH_1.1.0_PROGRESS.md` section 4.** The first section describes the state before that pass (automated checks only, nothing opened); its counts are historical.

## External addresses
- Clickable addresses in the product: **573 unique** (463 library resources, 110 more from tool and career pages). Syntax check (`link-syntax.mjs`): **0 problems**, all https, no spaces, no local addresses. The list is `all-urls.txt`. 31 further web addresses appear only inside lesson text or code samples; they are not links.
- Network check (`check-urls.mjs`): **NOT RUN against real sites.** The environment I worked in blocks the course sites, and I did not try to find out which hosts work. So there are **0 opened, 0 redirected, 0 broken, 0 restricted and 0 timed out recorded** and no replacement was made. Nothing was marked verified.
- Status of the library at that time (historical): VERIFIED_OPEN 21, UNVERIFIED 442. Superseded by the browser pass below.
- The checker was tested against a local test server: it reports ANSWERED, ANSWERED_REDIRECTED, NOT_FOUND, REFUSED (401/403/429), TOO_MANY_REDIRECTS (10 hops), TIMEOUT and DNS_FAILURE correctly. It never writes a VERIFIED status. A page that answers is not a verified course, and a YouTube page that answers is not a verified video.

## What to run on your Windows computer
1. `npm run build`, then `node apps/server/content-tools/link-syntax.mjs` (refreshes `all-urls.txt`).
2. `node apps/server/content-tools/check-urls.mjs` (about 573 requests; writes `docs/curriculum/url-check.json`).
3. Open the pages that answered, starting with the 25 most used in `RESOURCE_VERIFICATION.md`, and record each: `node apps/server/content-tools/verify-resources.mjs mark <id> VERIFIED_OPEN "<what you saw>"`. Use PAID, ACCESS_RESTRICTED, BROKEN or TIMEOUT where they apply, and `--replacement=<address>` only for an address you opened yourself.
4. For YouTube, open the video and check that it plays.

## Internal links (real server, real Chrome, `apps/web/qa-links.py`)
378 checks passed, 0 failed.
- All 45 discipline pages open. Every one of the 898 modules was reached by following the Next button through its discipline, each showing its own title and no error. All 239 project links open.
- All 1,920 resource anchors in lessons are https, open in a new tab, and carry `noopener`.
- Lesson to Toolkits and to Environment Manager hand-offs open. All 12 main sections load. 1,165 navigation actions in all.
- Reminder deep links (`learn/<field>` and `learn/<field>/<module>`) open the lesson area. Ten malformed or unknown forms (unknown field or module, capitals, `..`, `javascript:`, 500 characters, empty) never gave a blank page or an error.

## Failure behaviour
- Connection off: the app shows a message, is not blank, and recovers when the connection returns.
- A link to a site that is down, times out, refuses access or loops: it opens in its own tab. The DevLaunch tab stays intact. Progress is stored by the local server, so it is unaffected.
- A malformed or script address in the data: **fixed in this audit.** Before, such an address would have been put straight into a link. Now `extLink` only creates links for http(s) addresses and keeps the others inert with a short explanation. 9 unit tests cover it.
- Not covered: embedding a page in a frame (the app does not embed external pages, so there is nothing to fail), and the Windows launcher opening the default browser (needs the Windows tests).

## Browser pass, 2026-12-27 (evening)
Pages were opened in a real browser pane on the owner's laptop (not a plain HTTP request). The title and, for pages with a blank or generic title, the page text were compared with the resource. Only the first page of each address was read, so a link deeper in a course is not covered. "Free" or "paid" was not judged except where the page itself says so in its title (OpenStax, NetAcad); nothing was marked PAID.

**Library resources (463):** 454 recorded (`opened-pages-2026-12-27.tsv`, applied with `apply-opened.mjs`): 376 VERIFIED_OPEN and 78 VERIFIED_REDIRECT (the final address is in each record's evidence). 0 BROKEN, 0 PAID, 0 ACCESS_RESTRICTED. **9 stay UNVERIFIED** because the page did not show content to my browser:
- monai.io: my browser refused to load it (cause unknown; a stored copy exists, but that is not an opened page).
- pygame.org: HTTP 502 on `/news`, seen twice.
- phaser.io and allaboutcircuits.com (2 addresses): a Cloudflare "verify you are not a bot" page. It was not solved.
- osha.gov (2 addresses): HTTP 403 "request could not be satisfied".
- fhwa.dot.gov (2 addresses): HTTP 500, seen twice.
These need a look from the owner's Windows computer.

Notes in the evidence of some records: the five NCEES FE specification PDFs open, but three say "effective January 2014" and two say "July 2020", so they may be old editions. Hugging Face (audio course, transformers docs) was rate-limited at first and opened on a retry.

**Other addresses (110: tool, download, certification and tutorial pages):** 106 opened and recorded in `other-urls-opened-2026-12-27.tsv` (this list is separate from the library record): 66 VERIFIED_OPEN, 39 VERIFIED_REDIRECT, 1 BROKEN. 4 not opened: docs.octave.org (2 addresses, refused by my browser) and analog.com LTspice (2 addresses, HTTP 403 "Access Denied"). Findings:
- **BROKEN, fixed:** the DBeaver tutorial link `dbeaver.com/docs/dbeaver/User-Guide/` showed "404 Page not found". It was replaced by the DBeaver "Guides & Tutorials" page that was opened and read (`dbeaver.com/docs/dbeaver/`). No address was guessed.
- Moved: `docs.conda.io/en/latest/miniconda.html` (and its `#windows-installers` anchor) now lands on an Anaconda page titled "Anaconda Distribution vs. Miniconda", which is a comparison page and not the installer list. The Miniconda tool entry may want a better link (owner decision).
- Moved: `kaggle.com/docs/notebooks` now goes to the Kaggle notebooks listing, not a documentation page.
