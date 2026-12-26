export default {
  goal: 'Protect accounts and data, prove with tests that a site works, and find out by measurement why it is slow.',
  modules: [
    {
      key: 'auth',
      title: 'Accounts, sessions and permissions',
      why: 'Behind the login lie the names, numbers and orders of your client\'s customers, and a mistake here cannot be undone.',
      hours: 10,
      after: ['database', 'server'],
      objectives: ['Store passwords so that a stolen database does not reveal them', 'Keep people logged in with a safe session cookie', 'Check on every request what this person may see', 'Plan password reset and logout'],
      topics: ['Authentication and authorization', 'Password hashing', 'Sessions', 'Cookie attributes', 'Access control', 'Password reset', 'Second factor'],
      terms: {
        'Authentication': 'Finding out who somebody is.',
        'Authorization': 'Deciding what this person is allowed to do.',
        'Hash': 'A value calculated from an input in such a way that the input cannot be calculated back.',
        'Salt': 'Random data that is mixed into each password before hashing, so equal passwords give different hashes.',
        'Session': 'The time in which a server recognizes the same visitor over many requests.',
        'Cookie': 'A small text that a server gives to the browser and that comes back with later requests.',
        'Token': 'A long random value that proves something, for example that somebody has received a mail.',
      },
      lesson: [
        ['Do you need passwords at all?', [
          'Every password you store is a duty. A shop can often do without: let guests order, and send a link to the status of the order. For the three people of an office, the login of a mail provider that they already use may be enough. If you need own accounts, use the tested solution of your framework or a well-kept library. This module shows how it works inside, so that you can judge and configure it.',
          'Keep two questions apart. Authentication asks who you are. Authorization asks what you may do. Most leaks in small sites come from the second question, because nobody asked it.',
        ]],
        ['Hash slowly, and with salt', [
          'Never store the password itself. Store the result of a slow function such as Argon2id or scrypt. Ordinary hashes like SHA-256 are made for speed, so an attacker with a stolen table can try billions of passwords per second. scrypt needs a lot of memory and time for each attempt, here about 134 megabytes.',
          'The program hashes the same password twice. The salts differ, so the hashes differ, and nobody can see that two people chose the same one. Checking works by hashing the input with the stored salt. timingSafeEqual compares without telling by its duration how many characters were right.',
        ], { lang: 'javascript', code: `
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
const cost = { N: 2 ** 17, r: 8, p: 1, maxmem: 2 ** 28 };

function hash(password, salt = randomBytes(16)) {
  return { salt, key: scryptSync(password, salt, 32, cost) };
}
function matches(password, stored) {
  return timingSafeEqual(hash(password, stored.salt).key, stored.key);
}
const first = hash('mango tree at noon');
const second = hash('mango tree at noon');
console.log('same hash:', first.key.equals(second.key));
console.log(matches('mango tree at noon', first), matches('mango', first));
` }],
        ['The cookie is the key to the house', [
          'HTTP forgets you after each answer. So after the login the server creates a long random token, stores its hash with the user and an end time, and sends the token as a cookie. Whoever has the cookie is logged in, so protect it well.',
          'HttpOnly hides it from JavaScript, so foreign script cannot read it. Secure sends it only over encrypted connections. SameSite=Lax keeps it out of most requests that start on other sites. Create a new token at every login, and delete the session on the server at logout. Deleting only the cookie leaves a stolen copy valid.',
        ], { lang: 'http', code: `
HTTP/1.1 303 See Other
Location: /inbox
Set-Cookie: __Host-session=k3J...9xQ; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800
` }],
        ['Ask at every door', [
          'Bilal is logged in and opens /orders/17. He changes the address to /orders/18 and sees the order of Ayesha. The login worked perfectly, and still the data leaked. A hidden button does not help either, since everybody can type an address.',
          'So the server checks each request: does this user have a right to this row? The best place is one function or the query itself, with "AND customer_id = $2". For foreign orders, answer 404, so that nobody learns which numbers exist.',
        ], { lang: 'javascript', code: `
const orders = [{ id: 17, owner: 'bilal' }, { id: 18, owner: 'ayesha' }];

function readOrder(user, id) {
  if (!user) return 401;
  const order = orders.find((o) => o.id === id);
  const allowed = order && (order.owner === user.name || user.role === 'staff');
  return allowed ? 200 : 404;
}
const bilal = { name: 'bilal', role: 'customer' };
console.log(readOrder(null, 17), readOrder(bilal, 17), readOrder(bilal, 18));
console.log(readOrder({ name: 'sana', role: 'staff' }, 18), readOrder(bilal, 99));
` }],
        ['The side doors', [
          'Attackers prefer the reset function to the login. Answer "If this address is known, we have sent a mail" in every case, or the form reveals who is a customer. The token in the mail is random, works once and ends after a short time, such as 30 minutes. After the change, end all other sessions.',
          'Slow down repeated wrong logins, by account and by address. Ask for length and not for special characters, and allow password managers to paste. Accounts of administrators need a second factor, because their loss opens everything.',
        ]],
      ],
      example: 'A courier service printed addresses such as /parcel/20417 on its slips. By counting upwards, a pupil read the names of all customers of the day, although every page stood behind a login.',
      resources: {
        'owasp-cheatsheets': 'Read the sheets on password storage, session management and authorization.',
        'mdn-reference': 'Look up Set-Cookie and read the meaning of every attribute.',
      },
      exercises: [
        ['Write a table with the roles visitor, customer, staff and administrator, and with every route of your inbox. Fill in who may do what.', 'No field is empty. For each "no" there is a test that receives 401, 403 or 404.'],
        ['Add accounts for the staff to your inbox, with a slow hash and sessions in the database.', 'After logout, an old copy of the cookie no longer opens the inbox. You tried it with Postman.'],
        ['Measure how long one hash takes on your computer with N = 2 ** 14 and 2 ** 17.', 'You have both times and can say how many guesses per second one processor core could make in each case.', 'performance.now() before and after ten hashes, divided by ten, is exact enough.'],
      ],
      tools: ['nodejs', 'postgresql', 'postman', 'vscode'],
      skills: ['Authentication', 'Access control', 'Session handling'],
      quiz: [
        { q: 'A logged-in customer changes a number in the address and sees the invoice of a stranger. What is missing?', a: ['A check on the server whether the invoice belongs to this user', 'A longer password for each customer', 'An encrypted connection between the browser and the server'], why: 'The person was recognized correctly, but nobody asked about permission. Encryption protects the way and not the choice of the row.' },
        { q: 'Why is SHA-256 alone a bad choice for passwords?', a: ['It is so fast that stolen hashes can be guessed in masses', 'It can be calculated backwards with a secret key', 'It gives a different result on every computer'], why: 'Nobody can calculate it back, but guessing works well when each attempt costs almost nothing. scrypt and Argon2id make every attempt expensive.' },
        { q: 'What does the attribute HttpOnly do?', a: ['Scripts on the page cannot read the cookie', 'The cookie is sent only over unencrypted connections', 'The cookie is deleted when the window is closed'], why: 'The name is misleading. It means that only HTTP requests carry the cookie and that JavaScript does not see it.' },
        { q: 'One hash takes 0.25 seconds on one core. How many hours does a list of 1,000,000 common passwords take for one account on that core?', n: 69.4, tol: 0.1, unit: 'h', calc: '1000000 * 0.25 / 3600', why: '250,000 seconds are 69.4 hours. With a fast hash, the same list would take less than a second. Because of the salt, the work starts again for each account.' },
        { q: 'A reset form says "No account with this address". What is the problem?', a: ['Strangers can find out who is a customer', 'Customers with two addresses cannot reset their password', 'The message is too short for a screen reader'], why: 'For a clinic or a lawyer, this fact alone is sensitive. Give the same answer in both cases, and write the difference into the mail.' },
      ],
      projects: ['member-area'],
      completion: ['Your inbox has roles, and each forbidden action is covered by a test', 'You can explain what a thief of your database could do and what not', 'You scored at least 70% in the assessment'],
      bridge: 'The front door is locked, but input, uploads and foreign code offer other ways into the house.',
      replaces: ['web-m4'],
    },
    {
      key: 'security',
      title: 'Close the common holes in a site',
      why: 'Programs search the whole internet for known mistakes day and night, so even a small bakery site is attacked.',
      hours: 9,
      after: ['auth'],
      objectives: ['Find places where foreign text becomes code', 'Protect actions against requests from other sites', 'Set security headers and test them', 'Handle uploads, packages and secrets with care'],
      topics: ['Threat list', 'Cross-site scripting', 'Escaping', 'Cross-site request forgery', 'Content Security Policy', 'Uploads', 'Dependencies'],
      terms: {
        'XSS': 'Cross-site scripting: foreign code runs in your page and acts as the visitor.',
        'CSRF': 'Cross-site request forgery: a foreign page makes the browser of a logged-in user send a request to your site.',
        'Escaping': 'Replacing signs that have a special meaning, so that they are shown and not executed.',
        'CSP': 'Content Security Policy: a header that tells the browser from where scripts and other files may come.',
        'Dependency': 'Foreign code that your project needs to work.',
      },
      lesson: [
        ['Think like a careful owner', [
          'Before you search for holes, ask what is worth protecting. For the travel agency these are passport data, the inbox and the good name of the domain. Then follow each input to the place where it is used: forms, addresses, uploads, cookies and answers of other services.',
          'Test only what belongs to you, or what the owner has allowed in writing, with dates and limits. Even a harmless scan of a foreign site can be a crime. For practice there are free labs that are made to be attacked.',
        ]],
        ['Text must stay text', [
          'On the server you often build HTML from strings. Then a name such as <b>Ali</b> changes the page, and a script element would run for every reader. Escaping replaces five signs. The browser shows them again as normal characters, but it no longer treats them as code.',
          'Template engines and React escape by default. So look for the exceptions: innerHTML, dangerouslySetInnerHTML and template signs for "raw" output. Escaping depends on the place. Inside an href, a text that starts with "javascript:" is dangerous without any special sign. Allow only addresses that begin with https: or mailto:.',
        ], { lang: 'javascript', code: `
const signs = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text) => text.replace(/[&<>"']/g, (c) => signs[c]);
console.log(escape('<b>Ali & "Sons"</b>'));

function safeLink(address) {
  try {
    const { protocol } = new URL(address);
    return ['https:', 'mailto:'].includes(protocol) ? address : '#';
  } catch {
    return '#';
  }
}
console.log(safeLink('https://example.com/a'), safeLink('javascript:alert(1)'));
` }],
        ['Who really pressed the button?', [
          'A staff member is logged in to the inbox and visits another site. That site contains a hidden form which sends "delete enquiry 17" to your server. The browser may add the session cookie, and your server believes that the staff member did it. This is CSRF.',
          'SameSite=Lax blocks the cookie in most such cases, provided that GET requests never change anything. As a second wall, compare the Origin header of every changing request with your own address. Frameworks also offer a secret token in each form. Switch it on, and do not remove it because a test fails.',
        ], { lang: 'javascript', code: `
const own = 'https://inbox.example.com';
function mayChange(request) {
  if (['GET', 'HEAD'].includes(request.method)) return true;
  return request.origin === own;
}
console.log(mayChange({ method: 'POST', origin: own }));
console.log(mayChange({ method: 'POST', origin: 'https://prizes.example' }));
console.log(mayChange({ method: 'POST' }));
` }],
        ['Tell the browser what to refuse', [
          'Headers form a second line of defence. The first one is broken into two lines here, but it is sent as one. This policy allows scripts only from your own address. If a comment smuggles a script into the page, the browser refuses to run it. frame-ancestors forbids other sites to show yours in a frame. Strict-Transport-Security keeps browsers on https for the given number of seconds.',
          'Start a CSP in report mode with the header Content-Security-Policy-Report-Only. The console then lists what would be blocked, such as a map or a video. Change the site or allow these sources, and switch the policy on afterwards.',
        ], { lang: 'http', code: `
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self';
  frame-ancestors 'none'; form-action 'self'
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
` }],
        ['Files and code of other people', [
          'An upload form accepts whatever is sent. Limit the size, check the first bytes of the file and not only its name, and choose a new random name yourself. Store files where the server never executes them. Passport copies belong behind the login and must be deleted when they are no longer needed.',
          'Each package brings its own packages. "npm audit" compares them with known problems. Judge the result: a hole in a tool that runs only on your computer is less urgent than one in the code that reads requests. The best protection is a short list of dependencies.',
        ]],
      ],
      example: 'The gallery of a wedding hall accepted files named photo.php.jpg. An old server setting executed them, and the site sent advertising mails for a week. Random names and a folder without execution would have stopped it.',
      resources: {
        'owasp-top10': 'Read the current list, and note for each entry whether your inbox could be affected.',
        'portswigger-paths': 'Practise in the closed labs on cross-site scripting and access control.',
        'owasp-cheatsheets': 'Use the sheets on cross-site scripting, CSRF and file upload as a checklist.',
      },
      exercises: [
        ['Draw the inbox with all inputs and all places of output. Mark where foreign text is used in HTML, in an address, in a query and in a mail.', 'Every arrow has a protection written next to it, and you have found at least one that was missing.'],
        ['Set a CSP for your shop site and your inbox, first in report mode.', 'The final policy contains no unsafe-inline for scripts, and the console shows no message on any page.', 'Move scripts from the HTML into files. That solves most messages.'],
        ['Write a request in Postman that deletes an enquiry with a valid cookie but a foreign Origin header.', 'The server refuses with 403, and the enquiry is still there.'],
      ],
      tools: ['nodejs', 'postman', 'vscode', 'burpsuite'],
      otherTools: ['A closed practice lab'],
      skills: ['Web security basics', 'Secure output', 'Risk assessment'],
      quiz: [
        { q: 'A guest book escapes texts when they are shown. An entry contains <script>. What do visitors see?', a: ['The characters <script> as normal text', 'An empty entry, because the script was removed', 'A message box, because the database still contains the script'], why: 'Escaping changes the output and not the stored text. The browser shows the signs and runs nothing.' },
        { q: 'Why must a GET request never delete anything?', a: ['Links, previews and foreign pages can trigger it without any intention', 'GET requests are not allowed to contain an id', 'The browser repeats each GET request until it receives an answer'], why: 'SameSite=Lax still sends the cookie when somebody follows a link. A search robot or a preview could also open such addresses.' },
        { q: 'npm audit reports a high risk in a package that only your build tool uses. What do you do?', a: ['Read the description, judge whether it can be reached, and plan the update', 'Switch off the public site at once and inform all customers', 'Ignore it for good, because build tools are never attacked'], why: 'The rating does not know your use. An immediate shutdown would be too much, but tools on your computer can be attacked as well.' },
        { q: 'An upload accepts files whose name ends in .jpg. Why is this not enough?', a: ['The name is chosen by the sender and says nothing about the content', 'Photos from modern phones never end in .jpg', 'A browser cannot send the name of a file'], why: 'Anybody can rename a file. Check the content, choose the name yourself and store it where nothing is executed.' },
        { q: 'You notice a possible hole in the site of a hotel where you are a guest. What is right?', a: ['Report what you saw to the hotel, without testing further', 'Try how far you get, so that the report is complete', 'Publish it, because the hotel then has to react quickly'], why: 'Without written permission you may not continue. Describe what you noticed by chance, and leave the rest to the owner.' },
      ],
      projects: ['member-area'],
      completion: ['Your own projects send the four headers from the lesson', 'You can show for each input of your inbox where it is made safe', 'You scored at least 70% in the assessment'],
      bridge: 'You have repaired a lot by hand, and nobody would notice if the next change broke it again.',
      replaces: [],
    },
    {
      key: 'testing',
      title: 'Test what the client would notice',
      why: 'A form that has silently failed since the last update costs more than all the tests you could have written.',
      hours: 9,
      after: ['security'],
      objectives: ['Decide which parts deserve a test', 'Write fast tests for rules and borders', 'Test the most important way through the site in a real browser', 'Run all tests automatically before each release'],
      topics: ['Risk list', 'Unit tests', 'Browser tests', 'Time in tests', 'Continuous integration', 'Unstable tests'],
      terms: {
        'Unit test': 'A small, fast test of one function without browser, network or database.',
        'End-to-end test': 'A test in which a program uses the finished site like a visitor.',
        'Assertion': 'A line that states what must be true and fails the test if it is not.',
        'Continuous integration': 'A server that builds and tests every change automatically.',
        'Flaky test': 'A test that sometimes passes and sometimes fails without any change in the code.',
      },
      lesson: [
        ['Start with the expensive failures', [
          'You will never test everything. So ask the client: what would hurt you by tomorrow evening? For the salon: nobody can book, two people get the same time, prices are wrong. These three deserve tests. The colour of the footer does not.',
          'Test rules such as prices and free times with many small tests, because they are fast and exact. Test the connection of the parts with a few browser tests, because they are slow. For a small site, 40 of the first kind and 5 of the second are a good start.',
        ]],
        ['A test that finds the border', [
          'Node has a test runner built in. The script writes a function and its tests and runs them. The shop promises free delivery from 5,000 rupees on. The author wrote > where >= was needed. The value 5,000 reveals it: the test expected 0 and got 250.',
          'Name tests like sentences of the owner: "5000 is delivered free". When one fails, you know which promise is broken. Repair the function and not the test. For each bug that a customer reports, write the failing test first and then the repair.',
        ], { lang: 'bash', code: `
cat > fee.mjs <<'END'
export const fee = (n) => (n < 500 ? null : n > 5000 ? 0 : 250);
END
cat > fee.test.mjs <<'END'
import test from 'node:test';
import assert from 'node:assert/strict';
import { fee } from './fee.mjs';
test('499 is not delivered', () => assert.equal(fee(499), null));
test('4999 costs 250', () => assert.equal(fee(4999), 250));
test('5000 is delivered free', () => assert.equal(fee(5000), 0));
END
node --test --test-reporter=spec | grep -oE '(pass|fail) [0-9]+$|250 !== 0'
` }],
        ['Time is an input', [
          'The page says "open now" from 10:00 to 20:00. Your test passes in the afternoon and fails at night. Worse, the server runs in UTC, and Karachi is five hours ahead. Hand the time over as a value and name the time zone. Then a test can choose any moment.',
          'The three moments are 9:59, 10:00 and 20:00 in Karachi. The shop is closed, open and closed again. The same trick works for chance and for foreign services: hand them over, and the test hands over a tame version.',
        ], { lang: 'javascript', code: `
function isOpen(now) {
  const hour = Number(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi', hour: '2-digit', hourCycle: 'h23',
  }).format(now));
  return hour >= 10 && hour < 20;
}
for (const utc of ['04:59', '05:00', '15:00']) {
  console.log(utc, isOpen(new Date(\`2026-11-06T\${utc}:00Z\`)));
}
` }],
        ['A robot books an appointment', [
          'Playwright controls a real browser. The test opens the page, chooses a service and a time, and expects the confirmation. It finds elements by role and visible name, as a screen reader does. So the test also notices when a button loses its name.',
          'Do not write fixed pauses such as "wait 3 seconds". They are too long on good days and too short on bad ones. expect waits until the text appears, up to a limit. The code needs an installed browser and is only shown.',
        ], { lang: 'typescript', run: false, code: `
import { test, expect } from '@playwright/test';

test('a customer books a haircut', async ({ page }) => {
  await page.goto('/book');
  await page.getByLabel('Haircut').check();
  await page.getByRole('button', { name: '10:30' }).click();
  await page.getByLabel('Your name').fill('Test Customer');
  await page.getByLabel('Mobile number').fill('0300 1234567');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('status')).toContainText('10:30');
});
` }],
        ['Let a server insist', [
          'Tests that somebody must remember to start are forgotten in the week before a festival. GitHub Actions runs this file after each push. If a step fails, the change gets a red cross, and a rule for the main branch can forbid the merge.',
          'A test that fails now and then without reason is worse than none, because the team learns to ignore red. Repair it on the same day or delete it. The usual causes are fixed pauses, shared test data and the clock.',
        ], { lang: 'yaml', code: `
name: check
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm test
      - run: npm run build
` }],
      ],
      example: 'After an update, the calendar of a driving school offered Sunday lessons for nine days. The new test asks for free times on a Sunday and expects an empty list, and it has caught the same mistake once more since then.',
      resources: {
        'vitest': 'Read the getting started guide if your project already uses Vite.',
        'github-docs': 'Look for the introduction to GitHub Actions and to protected branches.',
        'fullstackopen': 'Use the part on testing for exercises with components and servers.',
      },
      exercises: [
        ['Ask the owner of a site, or play the owner, for the five worst failures. Write for each whether a unit test, a browser test or a monthly look is the right protection.', 'Every failure has exactly one protection and a sentence with the reason.'],
        ['Write tests for the slot finder of your salon: exact fit, one minute too short, a break, closing time and Sunday.', 'Change one comparison in the function on purpose. At least one test turns red each time, in five of five attempts.'],
        ['Add the workflow to your repository and forbid merging with failing tests.', 'A pull request with a broken test cannot be merged, and you have a screenshot of it.', 'Look for rules or branch protection in the settings of the repository.'],
      ],
      tools: ['nodejs', 'git', 'vscode'],
      otherTools: ['Playwright', 'GitHub Actions'],
      skills: ['Automated testing', 'Risk thinking', 'Continuous integration'],
      quiz: [
        { q: 'Which failure of a salon site deserves the first browser test?', a: ['A customer cannot finish a booking', 'The logo is two pixels too far to the left on wide screens', 'The page with the history of the salon loads slowly'], why: 'It costs money at once and involves many parts working together. The other two are annoying but not urgent.' },
        { q: 'A test for "open now" fails every night. What is the right repair?', a: ['Hand the time to the function and test with fixed moments', 'Run the tests only during the opening hours of the shop', 'Repeat the test until it passes, up to ten times in a row'], why: 'The hidden clock makes the result depend on the hour. With fixed moments you can even test the last minute before closing.' },
        { q: 'A rule says: free delivery from 5,000 on. Which values test the border best?', a: ['4999 and 5000', '1000 and 9000', '0 and 5001'], why: 'The mistake > instead of >= shows only at 5,000 itself. The values far away pass with both versions.' },
        { q: 'A browser test waits 3 seconds and then looks for the confirmation. It fails about once per week. What do you change?', a: ['Wait for the confirmation text itself, with an upper limit', 'Increase the pause to 10 seconds, so that the slowest day is covered', 'Delete the confirmation from the page, because it cannot be tested reliably'], why: 'Waiting for the thing itself is faster on good days and patient on bad ones. A longer pause slows down every run and will still fail one day.' },
        { q: '45 unit tests take 20 ms each, 6 browser tests take 8 s each. How many seconds does the whole run take, one after the other?', n: 48.9, tol: 0.05, unit: 's', calc: '45 * 0.020 + 6 * 8', why: '0.9 + 48 = 48.9 seconds. The few browser tests need almost all of the time, so keep their number small.' },
      ],
      projects: ['member-area'],
      completion: ['Each push to your repository starts the tests', 'The most important way through your site is tested in a real browser', 'You scored at least 70% in the assessment'],
      bridge: 'The site is now right and safe, but on a cheap phone it may still take eight seconds to appear.',
      replaces: [],
    },
    {
      key: 'performance',
      title: 'Find out why a page is slow',
      why: 'Visitors leave slow pages, and clients pay well for somebody who measures instead of guessing.',
      hours: 9,
      after: ['testing'],
      objectives: ['Read the three Core Web Vitals and their limits', 'Follow the loading of the largest element step by step', 'Reduce pictures, scripts and fonts in the right order', 'Set caching rules that never show an old version'],
      topics: ['Core Web Vitals', 'Lab and field data', 'Largest element', 'Compression', 'Long tasks', 'Layout shifts', 'Caching'],
      terms: {
        'LCP': 'Largest Contentful Paint: the time until the largest visible picture or text block has appeared.',
        'INP': 'Interaction to Next Paint: how long the page takes to show a reaction to a click or key.',
        'CLS': 'Cumulative Layout Shift: a score for how much visible content jumps around.',
        'Field data': 'Measurements from real visitors on their own devices.',
        'Cache': 'A store for copies that saves asking the server again.',
        'Long task': 'Work that blocks the browser for more than 50 milliseconds.',
      },
      lesson: [
        ['Measure at the visitors', [
          'On your computer every site is fast. So measure two things. Lab tests such as Lighthouse run under fixed conditions and help you to compare before and after. Field data come from real visitors and tell you whether there is a problem.',
          'Google calls a page good when 75% of the visits stay within three limits: LCP up to 2.5 seconds, INP up to 200 milliseconds and CLS up to 0.1. The mean hides the unlucky ones. In the example it is 2.4 and looks fine. Yet the 75th percentile is 3.1, so the page misses the limit.',
        ], { lang: 'javascript', code: `
const lcp = [1.1, 1.2, 1.4, 1.5, 1.8, 2.0, 2.6, 2.9, 3.1, 3.4, 3.6, 4.2];
const mean = lcp.reduce((sum, v) => sum + v, 0) / lcp.length;
const sorted = lcp.toSorted((a, b) => a - b);
const p75 = sorted[Math.ceil(0.75 * sorted.length) - 1];
console.log(mean.toFixed(1), p75);
` }],
        ['Follow the largest element', [
          'On a shop page the largest element is usually the photo at the top. Its time has four parts: until the server answers, until the browser discovers the photo, the download, and the drawing. Open the waterfall in the Network panel and see which part is the longest.',
          'Often the photo is discovered late, because a script inserts it or CSS mentions it. Put it into the HTML as img. Do not write loading="lazy" on it, because this delays exactly the most important picture. Use lazy loading for the pictures further down. fetchpriority="high" moves the main picture to the front of the queue.',
        ], { lang: 'html', code: `
<img src="/img/front-800.avif" width="800" height="450"
     srcset="/img/front-400.avif 400w, /img/front-800.avif 800w"
     sizes="100vw" fetchpriority="high" alt="Oven with fresh bread">

<img src="/img/cake-400.avif" width="400" height="300"
     loading="lazy" alt="Lemon cake, sold by the slice">
` }],
        ['Send fewer bytes', [
          'Text such as HTML, CSS and JavaScript shrinks a lot when the server compresses it, because words repeat. The program builds a list of 500 products and compresses it with two methods that browsers understand. Check in the Network panel whether the answer has the header content-encoding. Many cheap hosts have it switched off.',
          'Photos are already compressed, so there the size and the format matter. AVIF and WebP usually need clearly fewer bytes than JPEG for the same look. First cut the picture to the width in which it is shown. That often saves more than any format.',
        ], { lang: 'javascript', code: `
import { brotliCompressSync, gzipSync } from 'node:zlib';
let html = '';
for (let i = 1; i <= 500; i++) {
  html += \`<li class="product"><a href="/p/\${i}">Item \${i}</a>\` +
    \`<span class="price">Rs \${i * 35}</span></li>\\n\`;
}
const kb = (data) => (data.length / 1000).toFixed(1) + ' kB';
console.log('plain ', kb(html));
console.log('gzip  ', kb(gzipSync(html)));
console.log('brotli', kb(brotliCompressSync(html)));
` }],
        ['Scripts block, late things jump', [
          'While JavaScript runs, the page cannot react. A chat window, two statistics tools and an advertising script can keep a cheap phone busy for seconds. Record a visit in the Performance panel with the processor slowed down four times, and look for long tasks. Then ask the client for each foreign script who uses its results. Deleting one is the fastest repair there is.',
          'Layout shifts have three usual causes: pictures without width and height, banners that push the content down, and fonts with other widths than the replacement. Reserve the room before the thing arrives.',
        ]],
        ['Cache without fear', [
          'On the second visit, the browser should load almost nothing. The problem: how does it learn about a new version? Build tools put a fingerprint of the content into the file name. A changed file has a new name, so the old one may be kept for a year.',
          'The HTML names these files and must stay fresh. no-cache does not mean "do not store". It means "ask before use". If nothing has changed, the server answers with 304 and sends no content. For pages with personal data use no-store.',
        ], { lang: 'http', code: `
GET /assets/app-B7x2kQ.js
Cache-Control: public, max-age=31536000, immutable

GET /offers/
Cache-Control: no-cache
ETag: "offers-41"
` }],
      ],
      example: 'A cake shop needed 9 seconds on a phone. The top photo weighed 5.4 megabytes and was loaded lazily by a slider with five more photos. One photo of 90 kilobytes without a slider brought it to 2.1 seconds.',
      resources: {
        'webdev': 'Read the articles on the three Core Web Vitals and how to improve each one.',
        'mdn-reference': 'Look up Cache-Control and check the difference between no-cache and no-store.',
        'nginx-docs': 'Look for the parts on compression and on serving static files.',
      },
      exercises: [
        ['Measure three sites with Lighthouse, five times each, on the mobile setting. Use the middle value and not the best.', 'You have a table with LCP and CLS, and you know how much the values differ between equal runs.'],
        ['Take the slowest of your own pages and make one change at a time. Measure after each.', 'Your table shows at least four changes with their effect, among them one that brought nothing.', 'Write down the size of the page as well, because it varies less than the time.'],
        ['Record a click on a menu in the Performance panel with a processor slowed down four times.', 'You can point to the longest task and name the file in which it starts.'],
      ],
      tools: ['nodejs', 'vscode'],
      otherTools: ['Lighthouse', 'Performance panel of the browser', 'Squoosh'],
      skills: ['Performance measurement', 'Image optimization', 'HTTP caching'],
      quiz: [
        { q: 'The LCP values of eight visits, sorted, are 1.2, 1.5, 1.9, 2.0, 2.2, 2.4, 3.0 and 5.0 s. What is the 75th percentile (the 6th of 8 values)?', n: 2.4, tol: 0.01, unit: 's', calc: 'sorted([1.2,1.5,1.9,2.0,2.2,2.4,3.0,5.0])[ceil(0.75*8)-1]', why: '0.75 x 8 = 6, so the sixth value counts: 2.4. The page stays below 2.5, although one visit took 5 seconds.' },
        { q: 'The photo at the top of a page has loading="lazy". What is the effect?', a: ['The most important picture starts later than necessary', 'The picture is shown in a lower quality on slow connections', 'The picture is loaded first, because it is at the top of the page'], why: 'Lazy pictures wait until the browser knows the layout. This is good further down and harmful for the largest element at the top.' },
        { q: 'A script file is named app-B7x2kQ.js, with a fingerprint of its content. Which rule fits?', a: ['Keep it for a year, because a new version gets a new name', 'Do not store it at all, because scripts change often', 'Ask the server before each use, because the name could be old'], why: 'The content behind this name never changes. The page that mentions the name is the one that must be fresh.' },
        { q: 'Text jumps down when a banner appears two seconds after loading. Which value becomes worse, and what helps?', a: ['CLS, and reserving the room for the banner', 'INP, and a faster server for the banner', 'LCP, and a smaller font for the text'], why: 'CLS measures unexpected jumps. With reserved room the banner may come late without moving anything.' },
        { q: 'The client wants "100 points" in a lab test, but real visitors wait 4 seconds. What do you explain?', a: ['The lab uses one fixed device, and real phones and networks are what counts', 'The real values are wrong, because visitors have too many windows open', 'Both values are the same thing, measured on different days of the week'], why: 'A lab result is for comparing changes. The field shows whether visitors have a problem, and here they do.' },
      ],
      projects: ['speed-rescue'],
      completion: ['You have improved one page and can say which change brought how much', 'Your own site compresses text and has sensible caching rules', 'You scored at least 70% in the assessment'],
      bridge: 'Everything works in your test area, and now the site must move to the real domain without breaking mail, links or search results.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'member-area',
      title: 'A login area with roles, tests and a security report',
      hours: 28,
      problem: 'A sports club wants a member area: members see their fees and courses, trainers see their groups, and the office sees everything. Extend your server into such a system, and then examine it as a critical outsider.',
      useCase: 'Clubs, schools and practices hold personal data of hundreds of people and seldom have anybody who checks the access rules.',
      skills: ['Authentication', 'Access control', 'Automated testing', 'Web security basics'],
      tools: ['nodejs', 'postgresql', 'postman', 'git', 'burpsuite'],
      otherTools: ['Playwright', 'GitHub Actions', 'OWASP cheat sheets'],
      materials: 'The code of your enquiry inbox as a base. Invented data: 200 members, 6 trainers, 12 groups and one year of fees. Everything runs on your own computer.',
      requires: ['auth', 'security', 'testing'],
      steps: [
        ['Write the table of rights', 'List all routes in rows and the four roles in columns. Fill in every field, also for "own data only". This table is the plan for your tests.'],
        ['Build login and sessions', 'Use a slow hash, a session table and a cookie with all protective attributes. Members receive an invitation by mail, so there is no open registration.'],
        ['Enforce the rights', 'Write one function that decides, and call it in every route. Add the owner to each query, so that a forgotten check finds nothing.'],
        ['Turn the table into tests', 'Generate one test per field of the table, at least 60. Each one sends a request as a role and compares the status code.'],
        ['Add the browser tests', 'Test login, a payment of a fee marked by the office, and logout in a real browser. Include the case of an expired session.'],
        ['Harden the edges', 'Set headers, check the origin of changing requests, limit logins, and build a reset with a token that works once.'],
        ['Examine it', 'Wait two days. Then test your own system for two hours with a list: foreign ids, changed roles, scripts in names, old cookies, repeated reset links.'],
        ['Write the report', 'Describe each finding with way, effect, severity and repair. Also state what you did not test. Repair the serious ones and test again.'],
      ],
      deliverables: ['The repository with a passing workflow', 'The table of rights and the tests created from it', 'The security report of 3 to 5 pages', 'A list of open risks for the client'],
      expected: 'A member who changes numbers in the address sees nothing foreign. All tests run after each push, and the report names at least five checked attacks, with at least one real finding from your first version.',
      rubric: [
        ['Access rules', 30, 'All fields of the table are tested, and no foreign data is reachable'],
        ['Accounts', 20, 'Slow hash, safe cookie, logout on the server, reset with a token for single use'],
        ['Tests', 20, 'At least 60 request tests and 3 browser tests run automatically and are stable in 20 runs'],
        ['Protection of the edges', 15, 'CSP without unsafe-inline for scripts, origin check, limits for logins'],
        ['Report', 15, 'Findings can be reproduced, severity has a reason, limits of the test are stated'],
      ],
      mistakes: ['Only the menu hides forbidden pages. Call each address directly with the cookie of a member.', 'Tests log in as administrator, because it is easy. Then they prove nothing about the other roles.', 'The reset link stays valid after use. Open it a second time.'],
      extensions: ['Add a second factor with one-time codes for the office', 'Add a record of who has looked at which member'],
      documentation: 'A README, the table of rights, a guide for lost access and the security report.',
      portfolio: 'Show one finding of your own report: the request, the effect, the repair and the test that now guards it.',
      interview: 'Explain the difference between authentication and authorization with a mistake that you made yourself.',
      safety: 'Test only your own system on your own computer. Use no real members, and never reuse a real password.',
    },
    {
      key: 'speed-rescue',
      title: 'Rescue a slow page and prove it',
      hours: 14,
      problem: 'A page needs eight seconds on a normal phone. Find the causes by measurement, repair them in order of their effect, and write a report that an owner without technical knowledge understands.',
      useCase: 'Owners of shops and news sites hear "your site is slow" and receive offers for a complete rebuild, although four repairs would often be enough.',
      skills: ['Performance measurement', 'Image optimization', 'HTTP caching', 'Writing for clients'],
      tools: ['nodejs', 'vscode', 'git'],
      otherTools: ['Lighthouse', 'Performance panel of the browser', 'A cheap phone'],
      materials: 'A page that is slow on purpose. Build it from your shop site: a photo of 5 megabytes, a slider with 6 photos, 3 font files, a script that calculates for 2 seconds, and a server without compression. Or use a real site with written permission.',
      requires: ['performance', 'server'],
      steps: [
        ['Fix the conditions', 'Define phone profile, network profile and the number of runs, for example 7 runs with the middle value. Write them down before the first measurement.'],
        ['Take the first picture', 'Measure LCP, CLS, the total size, the number of requests and the longest task. Save the raw results.'],
        ['Find the causes', 'Read the waterfall and the recording. Write a list of causes with the estimated gain and the effort for each.'],
        ['Set a budget', 'Agree on limits, for example 300 kilobytes in total, 100 kilobytes of JavaScript and an LCP of 2.5 seconds on your profile.'],
        ['Repair one by one', 'Start with the best relation of gain and effort. Make one commit and one series of measurements per repair.'],
        ['Check for damage', 'Compare the look before and after, and test the page with the keyboard. A faster page that has lost its menu is no success.'],
        ['Guard the result', 'Write a small script that fails when the built files exceed the budget, and run it with your tests.'],
        ['Report to the owner', 'Write two pages: what visitors noticed, what was changed, what it brought, and what makes the page slow again.'],
      ],
      deliverables: ['The raw measurements before, between and after', 'The repository with one commit per repair', 'The budget script', 'The report of two pages for the owner'],
      expected: 'LCP falls from about eight to less than 2.5 seconds on the same profile, and the page is at least 80% lighter. The table shows honestly which repair had almost no effect.',
      rubric: [
        ['Method', 30, 'Same conditions, several runs, middle values, one change at a time'],
        ['Effect', 25, 'LCP below 2.5 seconds, CLS below 0.1, budget kept'],
        ['Causes', 20, 'Each cause is shown in a waterfall or a recording, and none is only guessed'],
        ['No damage', 10, 'Look and functions are the same or better, tested with the keyboard'],
        ['Report', 15, 'An owner understands it without help and knows what to avoid'],
      ],
      mistakes: ['The best of ten runs is reported. Use the middle value for both, before and after.', 'Five changes are made at once, and nobody knows which one helped. Look at your commits.', 'The cache is still on during the test. Tick "Disable cache", and test the second visit separately.'],
      extensions: ['Collect LCP and INP from real visitors with a few lines of script and a small table', 'Repeat the measurement on a real cheap phone, and explain the difference'],
      documentation: 'The conditions, the raw data, the table of repairs and the budget, so that somebody can repeat everything in a year.',
      portfolio: 'Show the two loading sequences side by side, with a sentence for each repair and its number.',
      interview: 'Name the repair that brought most and the one that brought nothing, and say what you had expected before.',
      safety: 'Never run load tests against a site that is not yours, and change a real site only with a backup and permission.',
    },
  ],
};
