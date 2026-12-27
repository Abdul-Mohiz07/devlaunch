import { m, proj, lvl, js, sql, nr } from '../_h.mjs';
const T = ['vscode', 'nodejs'];
export default {
  index: {
    introduction: ['Full stack developers build a product from the screen to the database and out to the internet. The skill is not knowing every tool in depth but understanding how the layers connect: what the browser sends, what the server checks, what the database stores and what happens when a part fails.', 'You grow one small product through the whole path: shared types, a React interface, an API, PostgreSQL, authentication, tests, deployment and monitoring. This path links to Frontend and Backend Development for depth in each layer.'],
    whoFor: 'Learners who want to deliver whole features, small-team developers, and frontend or backend developers who want to cover the other side.',
    prerequisites: 'Basic programming in JavaScript, TypeScript or Python. The first level covers what you need about the web and Git.',
    start: 'Begin with "One request, all layers". If you already ship small apps, take the placement check.',
    equipment: 'A computer with 8 to 16 GB of memory, Node.js, Git, VS Code and a free PostgreSQL install or SQLite. No graphics card is needed.',
    careers: [
      { title: 'Full stack engineer', stage: 'entry', does: 'Builds features across interface, API and database in a small team, with tests and deployment. Reachable after the Intermediate level.', skills: ['TypeScript', 'React', 'REST APIs', 'SQL'], tools: ['nodejs', 'postgresql', 'git'], interview: ['Trace a click on Save through every layer.', 'Where do you validate input and why there?'] },
      { title: 'Product engineer', stage: 'middle', does: 'Owns a product area from idea to measurement, choosing the smallest change that tests an assumption. Reachable after the Advanced level.', skills: ['Product thinking', 'Testing', 'Delivery', 'Metrics'], tools: ['vscode', 'git'], interview: ['How do you cut a feature to a first version?', 'How do you know a release worked?'] },
      { title: 'Software developer', stage: 'entry', does: 'Works on application code in a team, fixes bugs and reviews changes. Reachable after the Foundation level.', skills: ['Git', 'Debugging', 'Code review'], tools: ['git', 'vscode'], interview: ['Describe how you debug a failing request.'] },
    ],
    career: { overview: 'Small companies and start-ups hire full stack developers because one person can deliver a feature alone. Employers look for a deployed product with tests and a clear explanation of the choices. Work samples count more than certificates.', entryRoutes: ['Ship one complete product with users and a public repository', 'Join a start-up or agency as a junior or intern', 'Freelance small business sites and tools, then grow in scope', 'Contribute to an open-source web application'], portfolio: ['A deployed product with sign-in, database and tests', 'A multi-user feature with roles and a measured performance fix', 'A short architecture note with the trade-offs you made'], certifications: [['psm', 'Optional, if you want to work in Scrum teams. It covers process, not coding, and costs money; check the issuer first.']] },
    readiness: ['I can trace one user action through browser, API and database', 'I can share types and validation between client and server', 'I can build forms with loading, error and success states', 'I can design tables and migrations for a feature', 'I can add sign-in and protect each route and resource', 'I can write unit, API and browser tests', 'I can deploy with a pipeline and read logs', 'I can explain an architecture decision and its cost'],
    specializations: ['Frontend engineering', 'Backend and platform engineering', 'Product engineering', 'Mobile development'],
  },
  levels: [
    lvl('You can follow one request through every layer and keep work safe in Git.', [
      m('request-all-layers', 'One request, all layers', 'Every bug in a web product lives in one layer, and you find it faster if you can name the layer a request is in.', ['Name the layers a request crosses', 'Read a request and its response', 'Place a bug in a layer'], { 'Client': 'The browser code that the user sees.', 'Server': 'The program that answers requests.', 'Database': 'The store that keeps data between requests.' },
        'A click in the browser becomes an HTTP request to the server. The server checks the input, asks the database for data and returns a response, and the client shows it. A wrong number on the screen can come from the display code, from the response or from the stored data, and you find out by looking at each step in order.', 'The sample plays the three layers as three functions so you can see what each one does with the data.',
        `
db = {7: {"name": "Sara", "points": 41}}
def server(path):
    uid = int(path.split("/")[-1])
    return db.get(uid) or {"error": "not found"}
def client(path):
    r = server(path)
    return r["name"] + " has " + str(r["points"]) + " points" if "name" in r else "No such user"
print(client("/users/7"), "|", client("/users/9"))
`, ['Add a second user to the database and a third path, and trace each result by hand first.', 'Your prediction matches the output.'],
        [['A page shows the wrong name but the response from the server is right. Which layer holds the bug?', 'The client display code', 'The database', 'The network cable', 'The data was right when it arrived, so only display code can be wrong.'], ['Which layer keeps data between requests?', 'The database', 'The browser tab only', 'The CSS file', 'Servers forget their variables between restarts, a database keeps data.'], ['In the sample, how many users does the database hold?', 1, 0, '1', 'Only user 7 is stored.']],
        { tools: T, skills: ['Layers', 'Debugging'], example: 'A user sees points that are 10 too high. The response is right, so the bug is in the code that adds a bonus on screen.', resources: { 'mdn-learn': 'Learn how the web works', 'missing-semester': 'Practise the command line' } }),
      m('git-flow', 'Git for a small team', 'Every change must be saved, reviewed and undoable, and Git is how teams do it.', ['Make commits with clear messages', 'Use branches and pull requests', 'Resolve a simple conflict'], { 'Commit': 'A saved snapshot of the project with a message.', 'Branch': 'A separate line of work that can be merged later.', 'Merge conflict': 'Two changes to the same lines that Git cannot combine alone.' },
        'Work on a branch, make small commits whose messages say why, and open a pull request so someone can read the change before it reaches the main branch. A conflict is not a failure: Git marks both versions and you choose the right result and commit it.', 'The sample builds a repository with a branch and merges it, in a temporary folder.',
        `
import subprocess, tempfile, os
d = tempfile.mkdtemp(); run = lambda *a: subprocess.run(a, cwd=d, capture_output=True, text=True).stdout.strip()
run("git", "init", "-q", "-b", "main"); run("git", "config", "user.email", "a@b.c"); run("git", "config", "user.name", "T")
open(d + "/a.txt", "w").write("one\\n"); run("git", "add", "."); run("git", "commit", "-qm", "Add a.txt")
run("git", "checkout", "-qb", "feature"); open(d + "/a.txt", "a").write("two\\n"); run("git", "commit", "-qam", "Add second line")
run("git", "checkout", "-q", "main"); run("git", "merge", "-q", "feature")
print(run("git", "log", "--oneline").count("\\n") + 1, "commits;", open(d + "/a.txt").read().split())
`, ['Create a branch in a practice repository, change a file and merge it with a pull request on a hosting site.', 'The history shows your branch and a merged request.'],
        [['A repository has two commits on main and one on a branch merged by fast-forward. How many commits does the log show?', 3, 0, '2 + 1', 'The branch commit joins the two on main.'], ['What belongs in a commit message?', 'What changed and why', 'Only the date', 'Nothing', 'Messages help reviewers and your future self understand the change.'], ['What happens on a merge conflict?', 'You choose the right text and commit', 'Git deletes both versions', 'The server restarts', 'Git marks both versions and waits for your decision.']],
        { tools: ['git', 'vscode'], skills: ['Git', 'Collaboration'], example: 'Two developers edit the same line of a config. Git marks both, they agree on one value and commit the result.', resources: { 'pro-git': 'Read the chapters on branching', 'github-docs': 'Follow the pull request guide' }, replaces: ['full-stack-development-m1'] }),
      m('json-contracts', 'JSON and API contracts', 'Client and server agree on the shape of the data, and writing that shape down prevents the most common integration bugs.', ['Read and write JSON', 'Describe a response shape', 'Detect a contract violation'], { 'JSON': 'A text format for structured data.', 'Contract': 'The agreed shape of requests and responses.', 'Schema': 'A formal description of allowed data.' },
        'A contract says which fields exist, their types and which are optional. If the server renames a field the client breaks silently. A small check of every response against the contract turns a silent bug into a clear error in tests.', 'The sample checks two responses against a contract.',
        `
import json
contract = {"id": int, "name": str, "points": int}
def check(data):
    return [k for k, t in contract.items() if not isinstance(data.get(k), t)]
print(check(json.loads('{"id": 7, "name": "Sara", "points": 41}')))
print(check(json.loads('{"id": "7", "name": "Sara"}')))
`, ['Add an optional field "email" to the contract and make the check allow it to be missing.', 'A response without email passes, and a number as email fails.'],
        [['The second response breaks how many fields of the contract?', 2, 0, '2', 'The id has the wrong type and points is missing.'], ['Why write the contract down?', 'Both sides can check against the same shape', 'It makes JSON shorter', 'Browsers require it', 'A shared description turns silent breaks into visible errors.'], ['Which is valid JSON text for a number field?', '41', 'forty-one', '41,', 'JSON numbers are written as plain digits.']],
        { tools: T, skills: ['JSON', 'Contracts'], example: 'The server renames points to score. A contract test fails in the pipeline before users see a blank number.', resources: { 'openapi-learn': 'Describe an API with OpenAPI', 'mdn-learn': 'Practise with JSON and fetch' } }),
    ]),
    lvl('You can build a React interface with typed data and a small API with a database behind it.', [
      m('shared-types', 'TypeScript types shared by both sides', 'One type used by client and server removes a whole class of mismatch bugs.', ['Define a shared type', 'Validate data at runtime', 'Explain why types alone do not protect the server'], { 'Static type': 'A type checked while you write code.', 'Runtime validation': 'Checking real data when it arrives.', 'Monorepo': 'One repository with several packages.' },
        'Put types in a shared package that both client and server import. Types vanish at runtime, so the server must still validate incoming data, because a client can send anything. Define the rule once and derive both the type and the check from it.', 'The sample defines one rule and uses it for validation on the server side.',
        js(`
const rule = { name: (v) => typeof v === "string" && v.length >= 2, qty: (v) => Number.isInteger(v) && v > 0 };
const validate = (body) => Object.keys(rule).filter((k) => !rule[k](body[k]));
console.log(validate({ name: "Tea", qty: 3 }), validate({ name: "T", qty: 0 }));
`), ['Add a rule for price that must be a number of at least 0 and test three inputs.', 'Bad values are listed by field name.'],
        [['Why must the server validate even if the client uses types?', 'A client can send any data', 'Types run slower', 'Servers cannot read types', 'Types are removed at runtime and do not stop bad requests.'], ['In the sample, how many fields fail for the second body?', 2, 0, '2', 'Both name and qty break their rules.'], ['What is the benefit of one shared rule?', 'Client and server never disagree', 'Faster typing', 'Smaller images', 'Both sides use the same definition.']],
        { tools: T, skills: ['TypeScript', 'Validation'], example: 'A form allows a name of one letter but the server refuses it. A shared rule removes the mismatch and the confusing error.', resources: { 'typescript-handbook': 'Read the handbook on object types' }, replaces: ['full-stack-development-m2'] }),
      m('react-forms-states', 'Forms and request states in React', 'A form is where users meet your API, so loading, errors and success must all be visible.', ['Control a form with state', 'Show all four request states', 'Prevent a double submit'], { 'Controlled input': 'An input whose value is held in state.', 'Request state': 'Idle, loading, error or done.', 'Double submit': 'The same form sent twice by fast clicks.' },
        'Keep the status of the request in one variable and disable the button while it is loading, which stops double submits. Show the server error next to the field it names. After success, clear the form or move on, and tell the user what happened.', 'The sample is a reducer for the form state that you can run and test.',
        js(`
function form(s, a) {
  if (a === "submit") return s.status === "loading" ? s : { ...s, status: "loading" };
  if (a === "ok") return { status: "done" };
  if (a === "fail") return { status: "error" };
  return s;
}
let s = { status: "idle" };
for (const a of ["submit", "submit", "fail", "submit", "ok"]) { s = form(s, a); console.log(a, "->", s.status); }
`), ['Add a "reset" action and check that it returns to idle only from error or done.', 'The reducer ignores reset while loading.'],
        [['The user clicks submit twice at once. How many requests does the reducer start?', 1, 0, '1', 'The second submit is ignored while loading.'], ['Where should a server error for the email field appear?', 'Next to the email field', 'Only in the console', 'On a blank page', 'Users need to see which field to fix.'], ['Why disable the button while loading?', 'To prevent a double submit', 'To change its colour', 'To save memory', 'A second click would send the same data again.']],
        { tools: T, skills: ['React', 'Forms'], example: 'A payment button charged a customer twice on a slow network. Disabling it while loading and using a request key stopped it.', resources: { 'react-docs': 'Read the pages on forms and state', fullstackopen: 'Build forms in Part 2' } }),
      m('api-and-db', 'An API on top of a database', 'The API turns requests into database operations, and keeping that link simple makes the product easy to change.', ['Map routes to queries', 'Use parameters in queries', 'Return the right status codes'], { 'Route': 'A method and path that maps to code.', 'Parameterized query': 'A query that sends values separately from the SQL.', 'Status code': 'A number that reports the result of a request.' },
        'Each route does three things: check the input, run one or two queries with parameters and return data with the right status, such as 201 for created and 404 for missing. Never join user input into SQL text, because that opens the door to injection.', 'The sample is a tiny route handler on SQLite.',
        `
import sqlite3
db = sqlite3.connect(":memory:"); db.execute("create table todos(id integer primary key, title text not null, done int default 0)")
def create(title):
    if not title or len(title) > 80: return 400, {"error": "bad title"}
    cur = db.execute("insert into todos(title) values (?)", (title,)); return 201, {"id": cur.lastrowid}
def read(i):
    r = db.execute("select id, title, done from todos where id = ?", (i,)).fetchone()
    return (200, dict(zip(("id", "title", "done"), r))) if r else (404, {"error": "missing"})
print(create("Buy tea"), read(1), read(5), create(""))
`, ['Add a route that marks a todo as done and returns 404 for a missing id.', 'The new route follows the same pattern and codes.'],
        [['Which status code fits a created todo?', '201', '404', '500', '201 means that a resource was created.'], ['What stops SQL injection?', 'Parameterized queries', 'Longer titles', 'Bigger servers', 'Values travel separately from the SQL text.'], ['How many of the four calls in the sample return a 2xx code?', 2, 0, '2', 'The create and the first read succeed.']],
        { tools: ['python', 'postgresql'], skills: ['API design', 'SQL'], example: 'A todo app builds SQL by joining strings. One user types a quote and breaks the page, and parameters fix it.', resources: { 'express-docs': 'See routing and handlers', 'postgres-tutorial': 'Practise queries' }, replaces: ['full-stack-development-m3'] }),
    ], [proj('todo-product', 'A full todo product with shared types and tests', 'Build a todo application with a React interface, an API, a database, shared validation and automated tests, and describe the contract.', 'It shows the connection between layers, which is the core of the role.', ['React', 'APIs', 'SQL', 'Validation', 'Testing'], T,
      ['Plan the contract: List routes, fields, rules and status codes.', 'Build the database and API: Add tables, parameterized queries and validation.', 'Build the interface: Add a form and list with all request states.', 'Share the rules: Use one validation module on both sides.', 'Test: Write API tests and one test of the form logic.', 'Document: Write a readme with the contract and how to run it.'], ['The code', 'The tests', 'The contract and readme'], 'A todo can be created, listed and completed in the browser, and the tests pass.',
      [['Contract is clear and checked', 25, 'Documented and tested.'], ['Layers are connected correctly', 30, 'Validation shared, correct codes.'], ['All states are shown', 20, 'Loading, error, empty, done.'], ['Tests are meaningful', 25, 'Success and failure covered.']], ['Validating only in the browser', 'Ignoring errors'], ['Add due dates'], 'Publish the repository with the readme.', 'Explain what happens from click to database row.', 'Node.js and SQLite or PostgreSQL.')]),
    lvl('You can sign users in, protect data and test the whole flow.', [
      m('auth-flow', 'Sign-in across the layers', 'Authentication touches every layer, and a gap in any one of them breaks the whole.', ['Store passwords as salted slow hashes', 'Protect routes and resources on the server', 'Keep tokens out of risky places'], { 'Session': 'A server-side record linked to a browser by a cookie.', 'Salted hash': 'A password hash made with a random value per user.', 'Ownership check': 'A test that the logged-in user owns the resource.' },
        'The password is hashed with a slow function and a unique salt before storage. After sign-in the server sets a cookie with the HttpOnly and Secure flags, so scripts cannot read it. On every request the server checks who the user is and whether this user owns the resource, because hiding a button in the interface protects nothing.', 'The sample hashes a password and checks ownership.',
        `
import hashlib, hmac, os
salt = os.urandom(16)
h = hashlib.pbkdf2_hmac("sha256", b"secret-pass", salt, 100_000)
ok = hmac.compare_digest(h, hashlib.pbkdf2_hmac("sha256", b"secret-pass", salt, 100_000))
notes = {1: {"owner": 7, "text": "mine"}}
def read(user, nid): n = notes.get(nid); return 403 if n and n["owner"] != user else (200 if n else 404)
print(ok, read(7, 1), read(8, 1), read(8, 2))
`, ['Add a delete route and test it with the owner, another user and no user.', 'Only the owner can delete.'],
        [['User 8 asks for the note of user 7. Which code is returned in the sample?', 403, 0, '403', 'The user is known but not allowed.'], ['Why is hiding a button not security?', 'The server still accepts the request', 'Buttons are heavy', 'Users never click', 'Anyone can send the request directly.'], ['What do HttpOnly cookies prevent?', 'Scripts reading the cookie', 'Sending the cookie', 'Using HTTPS', 'The browser hides the cookie from page scripts.']],
        { tools: T, skills: ['Authentication', 'Authorization'], example: 'A shop shows an admin button only to admins, but the admin route has no check. Anyone who types the address can use it.', resources: { 'owasp-cheatsheets': 'Read the authentication cheat sheet', 'owasp-top10': 'See broken access control' }, replaces: ['full-stack-development-m4'] }),
      m('test-pyramid', 'Tests from unit to browser', 'Fast tests catch most bugs and a few browser tests prove the main paths still work.', ['Choose what to test at each level', 'Write an API test with a test database', 'Keep browser tests few and stable'], { 'Unit test': 'A test of one small function.', 'Integration test': 'A test of several parts working together.', 'End-to-end test': 'A test that drives the real interface.' },
        'Write many unit tests for rules, some API tests that use a fresh database, and a handful of browser tests for sign-in and the key purchase path. Browser tests are slow and break easily, so find elements by role and name and keep their number small.', 'The sample runs unit and integration style checks with the standard library.',
        `
import unittest, sqlite3
def total(items): return sum(p * q for p, q in items)
class T(unittest.TestCase):
    def test_unit(self): self.assertEqual(total([(5, 2), (3, 1)]), 13)
    def test_db(self):
        db = sqlite3.connect(":memory:"); db.execute("create table t(x)"); db.execute("insert into t values (4)")
        self.assertEqual(db.execute("select sum(x) from t").fetchone()[0], 4)
r = unittest.TextTestRunner(verbosity=0).run(unittest.defaultTestLoader.loadTestsFromTestCase(T))
print("passed:", r.wasSuccessful(), r.testsRun)
`, ['List the tests of one feature and sort them into unit, API and browser.', 'Most are unit tests and only the key path is in the browser.'],
        [['Which tests should be the fewest?', 'Browser end-to-end tests', 'Unit tests', 'Tests of pure functions', 'They are slow and fragile, so keep them for key paths.'], ['Items cost 5 (x2) and 3 (x1). What is the total?', 13, 0, '5 * 2 + 3', 'Ten plus three.'], ['Why use a fresh test database?', 'Tests do not depend on each other', 'It is faster to type', 'Databases need it', 'Shared data makes tests order dependent.']],
        { tools: T, skills: ['Testing'], example: 'A checkout bug is caught by a unit test of the discount rule in one second, while the browser test of the same case takes a minute.', resources: { 'playwright-docs': 'Write browser tests', vitest: 'Run fast unit tests' } }),
      m('files-realtime', 'Uploads and live updates', 'Files and live data are where simple request and response stops being enough.', ['Validate an upload by size and type', 'Explain polling and server-sent events', 'Keep live data consistent'], { 'Upload': 'A file sent from the client to the server.', 'Polling': 'Asking the server repeatedly for news.', 'Event stream': 'A connection on which the server pushes updates.' },
        'Check size and type of an upload on the server, store files outside the code folder under a new random name and never run them. For live data, polling is simple and wasteful, and an event stream pushes updates as they happen. After a lost connection the client must ask for what it missed.', 'The sample checks uploads against rules.',
        `
ALLOWED = {"image/png", "image/jpeg"}; MAX = 2 * 1024 * 1024
def check(name, mime, size):
    if mime not in ALLOWED: return "type not allowed"
    if size > MAX: return "too large"
    return "ok"
print(check("a.png", "image/png", 500_000), "|", check("b.exe", "application/x-msdownload", 10), "|", check("c.jpg", "image/jpeg", 3_000_000))
`, ['Add a rule that file names are replaced by a random name before saving.', 'The saved name never contains the user name.'],
        [['How many megabytes is the upload limit in the sample (1 MB = 1024 * 1024 bytes)?', 2, 0, '2', 'The limit is 2 megabytes.'], ['Why rename uploaded files?', 'User names can be harmful or clash', 'Names are too short', 'Browsers need it', 'Random names avoid path tricks and overwrites.'], ['What does an event stream do?', 'The server pushes updates to the client', 'The client polls every second', 'It uploads files', 'Updates arrive without repeated asking.']],
        { tools: T, skills: ['Uploads', 'Real-time'], example: 'A profile photo upload accepts a script renamed as a picture. Checking type by content and storing under a random name prevents the attack.', resources: { 'mdn-reference': 'Look up file and stream APIs', 'owasp-cheatsheets': 'Read the file upload cheat sheet' } }),
    ]),
    lvl('You can deploy a product, deliver changes automatically and see problems in production.', [
      m('docker-deploy', 'Containers and configuration', 'The product must run the same on every machine, and settings must come from the environment.', ['Describe image and container', 'Read configuration from the environment', 'List what a deployment needs'], { 'Image': 'A packaged file system with a start command.', 'Environment variable': 'A setting passed to a program at start.', 'Health check': 'A route that tells whether the service works.' },
        'Package the server in a container, pass the database address and keys as environment variables and add a health route that checks the database. A deployment needs the image, the settings, the database and a way to roll back.', 'The sample reads settings and fails early when one is missing.',
        `
import os
os.environ.setdefault("PORT", "8000")
def config():
    missing = [k for k in ("PORT", "DATABASE_URL") if k not in os.environ]
    if missing: raise SystemExit("missing settings: " + ", ".join(missing))
    return {k: os.environ[k] for k in ("PORT", "DATABASE_URL")}
try: config()
except SystemExit as e: print(e)
`, ['Write a list of the settings of your product and mark which are secret.', 'No secret is stored in the repository.'],
        [['How many settings are missing in the sample?', 1, 0, '1', 'DATABASE_URL is not set.'], ['Where do secrets belong?', 'In the environment or a secret store', 'In the repository', 'In the image name', 'Code and images are copied widely.'], ['What does a health check tell?', 'Whether the service and its database work', 'The colour theme', 'The price', 'Platforms use it to restart failing services.']],
        { tools: ['docker-desktop', 'vscode'], skills: ['Containers', 'Configuration'], example: 'A deploy fails because a key was only set on the laptop. Failing early with a clear message saves an hour.', resources: { 'docker-docs': 'Follow the getting started guide', 'twelve-factor': 'Read about config' }, replaces: ['full-stack-development-m5'] }),
      m('ci-cd', 'Pipelines and safe releases', 'A pipeline runs the same checks every time and makes release a routine, not an event.', ['List the stages of a pipeline', 'Explain a rollback and a small release', 'Write a simple pipeline file'], { 'Pipeline': 'Automatic steps that run on every change.', 'Rollback': 'Returning to the previous working version.', 'Feature flag': 'A switch that turns a feature on or off without a deploy.' },
        'On each change the pipeline installs, lints, tests and builds. Only a green result may deploy. Small releases are easier to debug, and a rollback plan and a feature flag limit the damage of a bad change.', 'The pipeline file below is shown and not run by the course checks.',
        nr('bash', `
name: ci
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npm run lint
      - run: npm test
`), ['Write the stages of the pipeline for your product and what blocks a release.', 'Failed tests stop the deploy.'],
        [['A pipeline has install, lint, test and build. How many stages is that?', 4, 0, '4', 'Four stages.'], ['What does a feature flag allow?', 'Turning a feature off without a deploy', 'Faster typing', 'Free hosting', 'The flag switches behaviour at run time.'], ['Why prefer small releases?', 'A fault is easier to find and undo', 'They cost less', 'Users like waiting', 'Few changes mean few suspects.']],
        { tools: ['git', 'nodejs'], skills: ['CI/CD'], example: 'A team deploys once a month with 200 changes and cannot find the bug. Daily releases with a pipeline cut the search to a few commits.', resources: { 'github-docs': 'Read the Actions guide', 'eng-practices': 'See how reviews work at scale' } }),
      m('observe-prod', 'Logs, errors and metrics in production', 'You cannot fix what you cannot see, so a product needs logs, error reports and a few numbers.', ['Write structured logs', 'Name the golden signals', 'Alert on user pain'], { 'Log': 'A record of an event.', 'Error rate': 'The share of requests that fail.', 'Latency': 'The time a request takes.' },
        'Write one JSON line per event with a request id. Watch four signals: traffic, errors, latency and saturation. Alert on what users feel, like a rising error rate, not on every spike of CPU. Never log passwords or tokens.', 'The sample computes the error rate and a 95th percentile.',
        `
import math
lat = [80, 90, 85, 400, 95, 88, 92, 1200, 87, 91]
codes = [200]*8 + [500, 500]
lat.sort(); p95 = lat[math.ceil(0.95 * len(lat)) - 1]
print("p95:", p95, "ms; error rate:", codes.count(500) / len(codes))
`, ['Pick two alerts for your product and write the number at which they fire.', 'Both alerts relate to what users feel.'],
        [['2 of 10 requests fail. What is the error rate?', 0.2, 0, '2 / 10', 'Two divided by ten.'], ['Why alert on user pain?', 'Spikes that nobody feels waste attention', 'Alerts are free', 'Servers cannot be watched', 'Alerts should lead to action.'], ['What must never appear in logs?', 'Passwords and tokens', 'Request ids', 'Status codes', 'Logs are widely readable.']],
        { tools: T, skills: ['Observability'], example: 'A checkout slows to 6 seconds for a day. An alert on latency of the checkout route catches it in minutes.', resources: { webdev: 'Read about performance measurement', 'system-design': 'See monitoring in system design' } }),
    ], [proj('shipped-product', 'A deployed multi-user product with a pipeline and monitoring', 'Take your product to production: sign-in, roles, tests, a container, a pipeline and basic monitoring.', 'Employers want proof that you can run what you build.', ['Authentication', 'Testing', 'Deployment', 'Monitoring'], ['docker-desktop', 'nodejs'],
      ['Add users: Sign-in with hashed passwords and ownership checks.', 'Add tests: Cover rules, routes and one browser path.', 'Containerize: Write the Dockerfile and a health route.', 'Add the pipeline: Lint, test and build on each push.', 'Deploy: Put it online with settings in the environment.', 'Monitor: Add structured logs and two alerts.'], ['The live product', 'The pipeline file', 'A short runbook'], 'The product is online, a failed test blocks a release and a log search finds one request.',
      [['Access control is correct', 30, 'Ownership verified on the server.'], ['Pipeline blocks bad changes', 25, 'Demonstrated.'], ['Monitoring is useful', 20, 'Two alerts tied to users.'], ['Runbook is clear', 25, 'Deploy and rollback steps.']], ['Secrets in the repository', 'No rollback plan'], ['Add a staging environment'], 'Publish the link, repository and runbook.', 'Explain how you would roll back a bad release.', 'A free hosting account and Docker.')]),
    lvl('You can design for several customers, keep each layer secure and make performance decisions with numbers.', [
      m('multi-tenant', 'Many customers in one database', 'A product for several companies must never show one company the data of another.', ['Add a tenant id to tables', 'Filter every query by tenant', 'Test isolation'], { 'Tenant': 'One customer organisation using the product.', 'Row-level security': 'A database rule that limits rows by user.', 'Isolation test': 'A test that proves one tenant cannot see another.' },
        'Every table carries a tenant id and every query filters on it, ideally enforced by the database or one shared function so that no one forgets. A test that logs in as tenant A and asks for a record of tenant B must fail.', 'The sample compares an unsafe and a safe query.',
        `
import sqlite3
db = sqlite3.connect(":memory:"); db.execute("create table docs(id integer primary key, tenant int, title text)")
db.executemany("insert into docs(tenant, title) values (?, ?)", [(1, "A plan"), (2, "B plan")])
unsafe = db.execute("select title from docs where id = 2").fetchall()
safe = db.execute("select title from docs where id = ? and tenant = ?", (2, 1)).fetchall()
print("unsafe:", unsafe, "safe:", safe)
`, ['Write an isolation test for one route and run it as the wrong tenant.', 'The test expects 404 or 403.'],
        [['In the sample, how many rows does the safe query return for tenant 1 asking for id 2?', 0, 0, '0', 'The record belongs to tenant 2.'], ['Where should the tenant filter be enforced?', 'In one shared place, ideally the database', 'In each page by hand', 'Only in the interface', 'One shared rule is hard to forget.'], ['What does an isolation test prove?', 'One tenant cannot read another', 'The page is fast', 'Passwords are strong', 'It tries the forbidden access.']],
        { tools: ['postgresql', 'nodejs'], skills: ['Multi-tenancy', 'Data isolation'], example: 'A report endpoint forgot the tenant filter and showed all companies the totals of everyone. A shared query function and a test closed the hole.', resources: { 'postgres-manual': 'Read about row-level security', 'owasp-top10': 'See broken access control' } }),
      m('cross-layer-perf', 'Performance across layers', 'A slow page can be slow in the network, the server, the query or the browser, and the fix depends on measuring first.', ['Split a request time into parts', 'Find the biggest part', 'Choose a fix for that part'], { 'Waterfall': 'A chart of the steps of a page load in time.', 'N plus one': 'One query for a list and one more for each item.', 'Payload': 'The data that travels in a response.' },
        'Measure the time of each part: network, server, database, rendering. Fix the biggest part first. A common database cause is the N plus one pattern, where a list of 50 items makes 51 queries, and a join or one batch query makes it 1 or 2.', 'The sample counts queries for the two patterns.',
        `
import sqlite3
db = sqlite3.connect(":memory:"); calls = {"n": 0}
db.set_trace_callback(lambda s: calls.__setitem__("n", calls["n"] + 1))
db.execute("create table a(id integer primary key)"); db.execute("create table b(a_id int, v int)")
db.executemany("insert into a values (?)", [(i,) for i in range(1, 51)]); db.executemany("insert into b values (?, 1)", [(i,) for i in range(1, 51)])
calls["n"] = 0
for (i,) in db.execute("select id from a").fetchall(): db.execute("select v from b where a_id = ?", (i,)).fetchall()
n1 = calls["n"]; calls["n"] = 0
db.execute("select a.id, b.v from a join b on b.a_id = a.id").fetchall()
print("n+1:", n1, "join:", calls["n"])
`, ['Measure the time of one page of your product and list the parts in order of size.', 'You name the biggest part and one fix.'],
        [['A list of 50 items makes one query for the list and one for each item. How many queries is that?', 51, 0, '1 + 50', 'One plus fifty.'], ['What do you do first for a slow page?', 'Measure which part is slowest', 'Rewrite the interface', 'Buy a bigger server', 'Fixing without measuring wastes time.'], ['What does a join do in the sample?', 'Gets all data in one query', 'Deletes rows', 'Adds a cache', 'One query replaces many.']],
        { tools: ['postgresql', 'nodejs'], skills: ['Performance', 'Database queries'], example: 'A dashboard takes 4 seconds. Measuring shows 3.4 seconds in 200 queries, and one join cuts it to 0.5.', resources: { webdev: 'Study loading performance', 'postgres-manual': 'Read about EXPLAIN' } }),
      m('arch-decisions', 'Architecture decisions and estimates', 'Choices have costs, and writing down why you chose helps the team and your future self.', ['Write a short decision record', 'Compare two options by criteria', 'Give an estimate as a range'], { 'Decision record': 'A short note on a choice, the options and the reasons.', 'Trade-off': 'What you give up for what you gain.', 'Estimate range': 'A low and high guess instead of one number.' },
        'A decision record lists the context, the options, the choice and what you accept as a cost. Give estimates as a range, such as 3 to 6 days, and say what could move the result. A weighted score makes a comparison explicit, but the weights are a judgement that the team should discuss.', 'The sample scores two options.',
        `
w = {"cost": 3, "speed": 2, "skill": 4}
opts = {"monolith": {"cost": 5, "speed": 3, "skill": 5}, "microservices": {"cost": 2, "speed": 4, "skill": 2}}
for k, v in opts.items(): print(k, sum(w[c] * v[c] for c in w))
`, ['Write a decision record for one real choice in your product and give an estimate range for the next feature.', 'The record names a cost that you accept.'],
        [['The monolith scores 5, 3 and 5 on weights 3, 2 and 4. What is its total?', 41, 0, '3 * 5 + 2 * 3 + 4 * 5', '15 + 6 + 20.'], ['Why give an estimate as a range?', 'It shows uncertainty honestly', 'It is shorter', 'Managers dislike numbers', 'A single number hides risk.'], ['What belongs in a decision record?', 'Options, choice and accepted costs', 'Only the final tool name', 'Nothing', 'Reasons stay valuable after the team changes.']],
        { tools: ['vscode'], skills: ['Architecture', 'Estimation'], example: 'A team picks microservices for a three-person project and spends half its time on deployment. A record of the criteria would have favoured a monolith.', resources: { 'system-design': 'Read the design primer', 'eng-practices': 'See review and design practice' } }),
    ], [proj('multi-tenant-saas', 'A multi-tenant product with isolation tests and a performance report', 'Extend the product to several organisations with roles, prove isolation by tests, measure and fix one performance problem and write two decision records.', 'This is the portfolio piece for product engineer roles.', ['Multi-tenancy', 'Testing', 'Performance', 'Architecture'], ['postgresql', 'nodejs'],
      ['Add tenants: Add a tenant id and a shared filter.', 'Add roles: Add admin and member roles and check them on each route.', 'Prove isolation: Write tests that fail when the filter is missing.', 'Measure: Find the slowest page and record its parts.', 'Fix and compare: Apply one fix and record before and after.', 'Write decisions: Write two short decision records with the options and the cost.'], ['The code', 'The isolation tests', 'A before and after table', 'Two decision records'], 'Tests fail when a tenant filter is removed and the table shows a measured gain.',
      [['Isolation is proven', 30, 'Tests fail without the filter.'], ['Performance work is measured', 25, 'Before and after.'], ['Roles are enforced', 20, 'Server side.'], ['Decisions are honest', 25, 'Costs named.']], ['Filtering only in the interface', 'Optimizing without measuring'], ['Add audit logs'], 'Publish the repository, table and records.', 'Explain how you proved that tenants cannot see each other.', 'PostgreSQL and Node.js.')]),
    lvl('You can lead a feature from idea to measured result and work well in a team.', [
      m('product-thinking', 'From idea to a first version', 'Most features fail because they solve no real problem, so a developer who tests the idea early saves weeks.', ['Write a problem statement', 'Cut a feature to a testable first version', 'Choose a success measure'], { 'Hypothesis': 'A guess that you can test, such as users finish more if the form is shorter.', 'Minimum version': 'The smallest change that tests the idea.', 'Success metric': 'A number that shows whether it worked.' },
        'Start with the user problem and a guess about what helps. Build the smallest version that tests it, decide before the release which number counts as success, and look at it afterwards. A change that does not move the number is information, not failure.', 'The sample compares conversion of two versions and the size of the difference.',
        `
a_n, a_c, b_n, b_c = 500, 40, 500, 55
pa, pb = a_c / a_n, b_c / b_n
import math
se = math.sqrt(pa*(1-pa)/a_n + pb*(1-pb)/b_n)
print(round(pa, 3), round(pb, 3), "difference:", round(pb - pa, 3), "+-", round(1.96 * se, 3))
`, ['Write a hypothesis and a success number for one feature of your product.', 'The number can be measured with data you already have.'],
        [['Version A converts 40 of 500. What share is that?', 0.08, 0, '40 / 500', 'Forty divided by five hundred.'], ['What is a minimum version for?', 'Testing an idea cheaply', 'Showing all features', 'Avoiding users', 'It answers the question with the least work.'], ['When should you pick the success number?', 'Before the release', 'After the results', 'Never', 'Choosing afterwards invites bias.']],
        { tools: ['vscode'], skills: ['Product thinking', 'Experiments'], example: 'A team spends a month on a dark theme that nobody asked for, while a two-day change to the signup form would have doubled completion.', resources: { 'eng-practices': 'Read about small changes', 'laws-of-ux': 'See patterns that guide product choices' } }),
      m('team-practice', 'Reviews, estimates and working in a team', 'Code is read more often than written, and a team works well when changes are small and feedback is kind and specific.', ['Write a good pull request', 'Review for correctness first', 'Handle disagreement with evidence'], { 'Pull request': 'A proposed change with a description.', 'Review': 'A colleague reads the change before it merges.', 'Definition of done': 'The agreed list of what finished means.' },
        'Keep a pull request small and describe what, why and how you tested. As a reviewer, check correctness and risks first, then clarity, and leave style to tools. Disagree with an example or a measurement, not with the person. A shared definition of done, such as tests added and docs updated, avoids surprises.', 'The sample lists the size of three changes and flags the ones that are too large to review well.',
        `
changes = {"fix-typo": 12, "add-login": 340, "rewrite-api": 2100}
for name, lines in changes.items(): print(name, lines, "lines ->", "ok" if lines <= 400 else "split it")
`, ['Review one change of your own as if it came from a colleague and write three comments.', 'Comments are specific and name a risk or a question.'],
        [['How many of the three changes in the sample are small enough?', 2, 0, '2', 'Only the rewrite is over 400 lines.'], ['What does a reviewer check first?', 'Correctness and risks', 'Colour of the code', 'The length of names', 'Style is left to tools.'], ['Why agree on a definition of done?', 'Everyone knows when work is finished', 'It makes work longer', 'It hides tasks', 'A shared list avoids missing tests or docs.']],
        { tools: ['git'], skills: ['Code review', 'Teamwork'], example: 'A 2,000 line pull request gets approved after a glance. Three smaller ones would each have been reviewed properly and one would have been caught.', resources: { 'eng-practices': 'Read how to write and review changes', 'github-docs': 'See review features' } }),
      m('security-layers', 'Security across all layers', 'An attacker needs only the weakest layer, so each layer needs its own defence.', ['List a defence for each layer', 'Explain defence in depth', 'Run a short review before release'], { 'Defence in depth': 'Several layers of protection, so one failure is not fatal.', 'Least privilege': 'Only the rights that are needed.', 'Dependency audit': 'A check for known flaws in libraries.' },
        'In the browser, escape output and set a content security policy. In the API, validate input, check access and limit request rates. In the database, use parameters and an account with minimal rights. In the pipeline, scan dependencies and keep secrets out of code. A short checklist before each release catches the common mistakes.', 'The sample runs a small review checklist.',
        `
checks = {"output escaped": True, "access checked on server": True, "parameterized SQL": True, "secrets in repo": False, "dependencies audited": True}
bad = [k for k, v in checks.items() if (v if k != "secrets in repo" else not v) is False]
print("fix before release:", bad)
`, ['Write a ten-line security checklist for your product and run it.', 'You fix at least one finding.'],
        [['A system has four layers with one defence each. An attacker beats one. How many defences remain?', 3, 0, '4 - 1', 'The other three still stand.'], ['What is least privilege for a database account?', 'Only the rights the service needs', 'Administrator rights', 'No password', 'Limited rights limit damage.'], ['Where must secrets never be stored?', 'In the repository', 'In a secret store', 'In the environment', 'Repositories are copied widely and keep history.']],
        { tools: ['vscode', 'nodejs'], skills: ['Security review'], example: 'A leaked key in a public repository is used within hours. A scanner in the pipeline would have blocked the commit.', resources: { 'owasp-top10': 'Use it as a review checklist', 'owasp-cheatsheets': 'Read the cheat sheets for each layer' } }),
    ], [proj('capstone-launch', 'A launched product with metrics, a team-style workflow and a review', 'Run your product like a small team: issues, small pull requests, a release with a flag, a success metric and a security review, then write what you learned.', 'It shows that you can lead a feature from idea to result.', ['Product thinking', 'Teamwork', 'Security', 'Delivery'], ['git', 'nodejs'],
      ['Frame the feature: Problem, hypothesis and success number.', 'Build in small changes: At least five reviewed pull requests.', 'Release behind a flag: Turn it on for a few users first.', 'Review security: Run your checklist and fix findings.', 'Measure: Compare the number before and after.', 'Write the review: What worked, what did not, what next.'], ['The release', 'The pull request history', 'The measurement', 'A one-page review'], 'The review reports an honest result, including a failure, and the history shows small reviewed changes.',
      [['Feature is framed with a measure', 25, 'Hypothesis and number.'], ['Workflow is professional', 25, 'Small, reviewed changes.'], ['Security review is real', 25, 'Findings fixed.'], ['The review is honest', 25, 'Result and lessons.']], ['Picking the metric afterwards', 'Huge pull requests'], ['Run a second experiment'], 'Publish the repository, history and review.', 'Explain how you decided what to build first and what you would cut.', 'Your product and a repository.')]),
  ],
};
