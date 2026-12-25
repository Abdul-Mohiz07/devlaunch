# Website audit (reference only)

Findings from reading https://devlaunchweb.vercel.app/ on 25 December 2026. The website is read-only for this project. These notes are for a separate, future project and nothing here has been changed on the site.

| Issue | Where | Correct information |
| --- | --- | --- |
| Says uninstalling deletes local data | Privacy | The database in `%LOCALAPPDATA%\DevLaunch` is kept |
| Internal launch notes are public | Privacy, Security | Remove "Open items to confirm before launch" |
| "Download DevLaunch" leads to a page without a download | Every page | No release is published yet |
| No contact channel | Contact, Security | An address is needed before release |
| Says update checks can contact GitHub and vendors | Privacy | The app asks `winget`; its own update check is off until a release address is set |
| Refers to a data folder shown in Settings | Privacy, installation guide | Settings does not show it |
| Lists 24 disciplines, claims about 45 | Disciplines | The app has exactly 45 |
| Tool labels cover the headline and text at about 1,200 px | Home | Layout fix |
| Counters read 0 until they scroll into view | Home | Render the final numbers in the page |
| Section names differ from the app | Home preview | "Explore Fields" and "My Career Paths" |
