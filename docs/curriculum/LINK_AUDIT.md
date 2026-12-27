# Link audit before the push (2026-12-27)

## External addresses
- Clickable addresses in the product: **573 unique** (463 library resources, 110 more from tool and career pages). Syntax check (`link-syntax.mjs`): **0 problems**, all https, no spaces, no local addresses. The list is `all-urls.txt`. 31 further web addresses appear only inside lesson text or code samples; they are not links.
- Network check (`check-urls.mjs`): **NOT RUN against real sites.** The environment I worked in blocks the course sites, and I did not try to find out which hosts work. So there are **0 opened, 0 redirected, 0 broken, 0 restricted and 0 timed out recorded** and no replacement was made. Nothing was marked verified.
- Status of the library: VERIFIED_OPEN 21 (opened by an earlier session on 2026-12-26), UNVERIFIED 442. The 110 non-library addresses have no status yet.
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
Pages were opened in a real browser pane on the owner's laptop (not a plain HTTP request) and the title and text were compared with the resource. 79 library addresses were recorded this way (`opened-pages-2026-12-27.tsv`, applied with `apply-opened.mjs`): 56 VERIFIED_OPEN and 23 VERIFIED_REDIRECT (the final address is in each record's evidence). A page counted only when its title or text matched the intended course or documentation. The pass stopped when the laptop's browser bridge disconnected; the rest are still UNVERIFIED, none was marked from an HTTP answer. Only the first page of each address was read, so a link deeper in a course is not covered, and "free" or "paid" was not judged from these pages.
