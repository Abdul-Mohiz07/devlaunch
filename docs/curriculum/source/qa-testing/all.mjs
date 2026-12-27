import { m, proj, lvl, js, nr } from '../_h.mjs';
const T = ['python', 'vscode'];
export default {
  index: {
    introduction: ['Quality assurance and testing is the work of finding out whether software does what people need and of making that check cheap and repeatable. A good tester thinks like a user, a developer and an attacker, and writes down what they find so that others can act on it.', 'You start with test thinking: classes, boundaries, tables and states. Then you write bug reports and test cases, test APIs, automate checks with pytest and Playwright, run them in a pipeline and measure performance. The last levels deal with flaky tests, risk-based planning, strategy and testing of data and machine learning.'],
    whoFor: 'Beginners who want a way into software work, developers who want to test better, and manual testers who want to move to automation.',
    prerequisites: 'Basic computer skills. Programming is introduced in level three, in Python.',
    start: 'Begin with "What quality means". If you already test, take the placement check.',
    equipment: 'Any computer with 8 GB of memory. Python, pytest, Node.js and Playwright are free. No graphics card is needed.',
    careers: [
      { title: 'QA engineer', stage: 'entry', does: 'Designs test cases, tests features by hand and reports bugs clearly. Reachable after the Foundation level.', skills: ['Test design', 'Bug reports', 'SQL basics', 'API testing'], tools: ['postman', 'vscode'], interview: ['How do you test a login form?', 'What is a boundary value?'] },
      { title: 'QA automation engineer', stage: 'middle', does: 'Builds and maintains automated tests and runs them in a pipeline. Reachable after the Advanced level.', skills: ['Python', 'pytest', 'Playwright', 'CI'], tools: ['python', 'nodejs'], interview: ['How do you deal with a flaky test?', 'What belongs in an end-to-end test?'] },
      { title: 'Software development engineer in test', stage: 'middle', does: 'Writes test tools and frameworks and works with developers on testable design. Reachable after the Expert level.', skills: ['Programming', 'Test architecture', 'Performance testing'], tools: ['python', 'git'], interview: ['How do you design a test strategy for a new service?'] },
    ],
    career: { overview: 'Every software team needs people who protect quality. Testing is a way into the industry for people without a degree and a route to developer, security and product roles. Employers look at how you think and at a public portfolio of test plans, bug reports and automation. Certifications from the testing board are recognised but cost money.', entryRoutes: ['Test open-source software and write good bug reports', 'Build a public automation project against a demo site', 'Join a small team as a junior tester or intern', 'Move from support or operations into testing'], portfolio: ['A test plan and test cases for a real feature', 'An automated suite for a demo application with a pipeline', 'A performance test report with percentiles and a conclusion'], certifications: [['istqb-certifications', 'Recognised in many countries and useful for entry roles. The exams cost money, so check the issuer first.'], ['psm', 'Optional if you work in Scrum teams. It covers process, not testing, and costs money; check the issuer first.']] },
    readiness: ['I can design tests with equivalence classes and boundaries', 'I can write a bug report that a developer can act on', 'I can test an API with a tool and with code', 'I can write pytest tests with fixtures', 'I can write a stable browser test with Playwright', 'I can run tests in a pipeline and read a failure', 'I can compute percentiles from a performance test', 'I can explain risk-based planning and a test strategy'],
    specializations: ['Test automation', 'Performance engineering', 'Security testing', 'Quality leadership'],
  },
  levels: [
    lvl('You can say what quality means and design tests with classes and boundaries.', [
      m('what-quality-means', 'What quality means', 'Quality is fitness for the people who use the software, and testing is how you gather evidence about it.', ['Define quality from a user view', 'Explain that testing shows presence of bugs, not their absence', 'List test levels'], { 'Quality': 'How well the software meets the needs of its users.', 'Defect': 'A flaw in the software that can cause a failure.', 'Test level': 'The scope of a test, from unit to system.' },
        'Testing cannot prove that software has no bugs. It gives evidence about risk, and the work is to choose the checks that tell you most. Tests happen at levels: a unit test checks one function, an integration test checks parts together and a system test checks the whole product. Cheap tests run often and expensive ones run less often.', 'The sample counts how many bugs different test levels would catch in a small history.',
        `
bugs = [("unit", 14), ("integration", 6), ("system", 3), ("found by users", 2)]
total = sum(n for _, n in bugs)
for level, n in bugs: print(level, n, round(n / total * 100), "%")
`, ['Write three quality needs of a banking app from the view of a user.', 'Each need can be checked by a test.'],
        [['A team found 14, 6, 3 and 2 bugs. How many were found before users?', 23, 0, '14 + 6 + 3', 'The first three levels.'], ['Can testing prove that there are no bugs?', 'No, it gives evidence about risk', 'Yes, if enough tests pass', 'Only for small programs', 'Tests can show bugs but not their absence.'], ['Which test level checks one function?', 'Unit test', 'System test', 'Acceptance test', 'Unit tests have the smallest scope.']],
        { tools: T, skills: ['Quality concepts', 'Test levels'], example: 'A team has 5,000 passing tests, and users still cannot log in with a plus sign in the email. The tests never checked that case.', resources: { 'swe-google': 'Read the chapter on testing overview', 'github-docs': 'Learn how issues work' } }),
      m('equivalence-boundaries', 'Equivalence classes and boundary values', 'You cannot test every input, so you test one value from each class and the edges where bugs live.', ['Split inputs into classes', 'Choose boundary values', 'Count the tests a rule needs'], { 'Equivalence class': 'A group of inputs that the software should treat the same way.', 'Boundary value': 'A value at the edge of a class.', 'Oracle': 'The way to know the expected result.' },
        'If an age field accepts 18 to 65, there are three classes: below 18, from 18 to 65 and above 65. Pick one typical value from each and the boundaries 17, 18, 65 and 66, because off-by-one mistakes are common there. This gives a handful of tests that find most bugs.', 'The sample tests a rule at the boundaries.',
        `
def eligible(age): return 18 < age < 65          # a bug: should be 18 <= age <= 65
cases = {17: False, 18: True, 40: True, 65: True, 66: False}
for age, expected in cases.items(): print(age, "OK" if eligible(age) == expected else "FAIL (got " + str(eligible(age)) + ")")
`, ['Design the tests for a field that accepts 1 to 100 items and list the values.', 'Your list contains 0, 1, 100 and 101.'],
        [['A field accepts 18 to 65. How many boundary values do you test (both sides of both edges)?', 4, 0, '2 * 2', 'Two edges with two values each.'], ['Why test boundaries?', 'Off-by-one errors are common there', 'They are the easiest', 'Classes are not needed', 'Bugs cluster at the edges.'], ['How many tests of the sample fail?', 2, 0, '2', 'The values 18 and 65 are wrongly refused.']],
        { tools: T, skills: ['Equivalence classes', 'Boundary analysis'], example: 'A discount applies to orders over 100, and the boundary test with exactly 100 finds that the rule uses more than where the manual says at least.', resources: { 'openstax-statistics': 'Review basic ideas of sampling', 'js-testing': 'See best practices for test design' }, replaces: ['qa-testing-m1'] }),
      m('tables-states', 'Decision tables and state transitions', 'Rules with several conditions and features with modes need structured tests, and tables and diagrams show the missing cases.', ['Write a decision table', 'Derive tests from a table', 'Model states and transitions'], { 'Decision table': 'A table of conditions and the resulting actions.', 'State transition': 'A change from one state to another.', 'Coverage': 'The share of cases that tests reach.' },
        'A shipping rule that depends on membership, order size and country has several conditions. A decision table lists every combination and the result, and each column becomes a test. For something with modes, such as an order that is new, paid, shipped or cancelled, draw the states and the allowed moves and test each move and some forbidden ones.', 'The sample generates all combinations and shows the missing rule.',
        `
from itertools import product
def shipping(member, big, domestic):
    if member and domestic: return "free"
    if big and not domestic: return "express"
    return "standard" if domestic else None
for member, big, dom in product([True, False], repeat=3): print(member, big, dom, "->", shipping(member, big, dom))
`, ['Find the combinations that return None and decide what the rule should say.', 'The table now has a result for every row.'],
        [['Three yes or no conditions give how many combinations?', 8, 0, '2 ** 3', 'Two choices three times.'], ['What turns each column of the table into a test?', 'Its conditions and expected action', 'Its colour', 'Its width', 'A column is one rule with an expected result.'], ['Which test follows from states?', 'Try to ship a cancelled order', 'Change the font', 'Print the page', 'Forbidden moves are tested too.']],
        { tools: T, skills: ['Decision tables', 'State testing'], example: 'A table shows that non-members with big foreign orders have no rule at all, a gap that nobody had noticed.', resources: { 'swe-google': 'Read about test design in practice' } }),
    ]),
    lvl('You can find bugs by exploring, report them clearly and test with SQL and APIs.', [
      m('exploratory-bug-reports', 'Exploratory testing and bug reports', 'A good report saves the developer an hour, and exploring finds the bugs that scripts never think of.', ['Run a timed exploration with a charter', 'Write a reproducible bug report', 'Rate severity and priority'], { 'Charter': 'A short mission for an exploration session.', 'Severity': 'How bad the effect of a bug is.', 'Priority': 'How soon it should be fixed.' },
        'Exploratory testing is learning, designing and running tests at the same time, in a session of about an hour with a charter such as explore the checkout with unusual addresses. A good report has a clear title, the exact steps, the expected and the actual result, the environment and evidence such as a screenshot or log. Severity is the impact and priority is the business order, and they can differ.', 'The sample checks a report for missing parts.',
        `
report = {"title": "Checkout fails", "steps": ["Add item", "Pay with card"], "expected": "Order confirmed", "actual": "", "environment": "Chrome 126, Windows 11", "evidence": None}
missing = [k for k, v in report.items() if not v]
print("missing:", missing)
`, ['Explore a website for 30 minutes with a charter and write one report.', 'A colleague can reproduce the bug from your steps.'],
        [['How many parts of the sample report are missing?', 2, 0, '2', 'The actual result and the evidence.'], ['What is the difference between severity and priority?', 'Impact versus order of fixing', 'They are the same', 'Colour versus size', 'A typo on the home page can be low severity and high priority.'], ['What does a charter give?', 'A focus for the session', 'The final result', 'The code', 'It guides the exploration.']],
        { tools: ['vscode', 'postman'], skills: ['Exploratory testing', 'Bug reporting'], example: 'A report says it does not work. A second one lists steps, expected and actual and is fixed in ten minutes.', resources: { 'juice-shop': 'Explore a practice web shop', 'github-docs': 'Write issues with templates' } }),
      m('sql-for-testers', 'SQL for testers', 'Many checks need the data behind the screen, and a few queries let you verify results and prepare data.', ['Select and filter rows', 'Join two tables', 'Check data with counts'], { 'Query': 'A request for data from a database.', 'Join': 'Combining rows of two tables by a shared value.', 'Orphan row': 'A row that points to something that no longer exists.' },
        'After a test action, check the database, not only the screen: was the order saved with the right total and status? A join shows orders with their customers, and a left join with a null check finds orphan rows. Run queries on a test database, never on production data, and only read unless a test needs setup.', 'The sample finds orders without a customer.',
        `
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("create table customers(id integer primary key, name text); create table orders(id integer primary key, customer_id int, total real); insert into customers values (1,'Sara'),(2,'Ali'); insert into orders values (1,1,20),(2,2,35),(3,9,12);")
print(db.execute("select o.id, o.total from orders o left join customers c on c.id = o.customer_id where c.id is null").fetchall())
print(db.execute("select c.name, sum(o.total) from orders o join customers c on c.id = o.customer_id group by c.name order by c.name").fetchall())
`, ['Write a query that counts orders per customer and one that finds duplicate emails.', 'Both run on your practice data.'],
        [['Orders of Sara total 20 and 35 for Ali. How many orders are orphans in the sample?', 1, 0, '1', 'Order 3 points to a missing customer.'], ['Why check the database after a test action?', 'The screen can look right with wrong saved data', 'It is faster', 'Screens are always wrong', 'Stored data is the real result.'], ['Where may you run queries?', 'On a test database', 'On production', 'On a customer machine', 'Never risk real data.']],
        { tools: ['python', 'dbeaver'], skills: ['SQL', 'Data verification'], example: 'A payment page shows success, but a query reveals that the order was saved twice, which the screen test would never find.', resources: { 'python-tutorial': 'Practise Python and SQLite basics' } }),
      m('api-testing-basics', 'Testing an API', 'Most logic lives behind the interface, and testing the API directly is faster and more stable than clicking.', ['Read a request and response', 'Check status, headers and body', 'Test errors and limits'], { 'Endpoint': 'An address that offers an operation.', 'Status code': 'A number that reports the result.', 'Schema check': 'A check that the response has the agreed fields and types.' },
        'For each endpoint, test the normal case, missing and wrong inputs, limits and permissions. Check the status code, the headers and the body against a schema, because a renamed field breaks clients. A tool such as Postman lets you try requests by hand, and code lets you repeat them. The sample is a local server with two tests so it needs no network.', 'The sample starts a tiny server and checks a good and a bad request.',
        `
import threading, json, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, HTTPServer
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        ok = self.path == "/users/7"
        self.send_response(200 if ok else 404); self.send_header("Content-Type", "application/json"); self.end_headers()
        self.wfile.write(json.dumps({"id": 7, "name": "Sara"} if ok else {"error": "not found"}).encode())
    def log_message(self, *a): pass
srv = HTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}"
r = urllib.request.urlopen(base + "/users/7"); body = json.load(r); print(r.status, sorted(body))
try: urllib.request.urlopen(base + "/users/9")
except urllib.error.HTTPError as e: print(e.code, json.load(e))
srv.shutdown()
`, ['Add a test for a user id that is not a number and decide the right status code.', 'You expect a 400 or 404 and document why.'],
        [['Which status code do you expect for a missing user?', '404', '200', '500', '404 means that the resource does not exist.'], ['Why check the body against a schema?', 'A renamed field breaks clients', 'It makes tests slower', 'Bodies never change', 'The contract includes the field names and types.'], ['How many fields does the success body have?', 2, 0, '2', 'The id and the name.']],
        { tools: ['postman', 'python'], skills: ['API testing', 'Status codes'], example: 'A mobile app crashes when the server returns a number as text. A schema check in the API tests catches it before release.', resources: { 'openapi-learn': 'Describe and check APIs with OpenAPI', 'python-tutorial': 'Read about the standard library' }, replaces: ['qa-testing-m2'] }),
    ], [proj('test-plan-feature', 'A test plan, cases and bug reports for a real feature', 'Choose a real feature such as a signup form, write a test plan with classes, boundaries and a decision table, execute it and report three bugs with evidence.', 'This is the first portfolio item of a tester.', ['Test design', 'Exploratory testing', 'Bug reporting', 'API checks'], ['postman', 'vscode'],
      ['Read the feature: List what it should do and what could go wrong.', 'Design the tests: Use classes, boundaries and one decision table.', 'Run an exploration: One 45 minute session with a charter.', 'Check the API and data: Test at least two endpoints and one query.', 'Report bugs: Write three reproducible reports with severity and priority.', 'Summarise: One page with coverage, risks and what you did not test.'], ['The test plan', 'The test cases', 'The bug reports', 'The summary'], 'A developer can reproduce each bug from your steps and the plan lists what was not tested.',
      [['Test design is sound', 30, 'Classes, boundaries, table.'], ['Reports are reproducible', 30, 'Steps, evidence, rating.'], ['Data and API checks are included', 20, 'Beyond the screen.'], ['Gaps are stated', 20, 'What was not tested.']], ['Reports without steps', 'Claiming full coverage'], ['Add accessibility checks'], 'Publish the plan and reports without private data.', 'Explain how you chose your test cases.', 'A demo application and a spreadsheet or editor.')]),
    lvl('You can automate checks with pytest and Playwright in a way that stays stable.', [
      m('pytest-fixtures', 'Automation with pytest and fixtures', 'Automated checks run every time at no cost, and fixtures keep setup and cleanup out of the test.', ['Write a pytest test', 'Use a fixture for setup', 'Parametrize one test over many cases'], { 'Fixture': 'Code that prepares and cleans up what a test needs.', 'Parametrize': 'Running one test with many inputs.', 'Assertion': 'A check that fails the test when false.' },
        'A test has three parts: arrange the data, act and assert the result. A fixture creates the data and removes it afterwards, so tests do not depend on each other. Parametrizing runs the same test over a table of inputs, which turns your boundary list into code, and failures show which input broke.', 'The sample is the same rule tested with unittest-style subtests in plain Python.',
        `
import unittest
def fee(n): return 0 if n < 5 else (2 if n <= 10 else 5)
class T(unittest.TestCase):
    def test_boundaries(self):
        for n, want in [(0, 0), (4, 0), (5, 2), (10, 2), (11, 5)]:
            with self.subTest(n=n): self.assertEqual(fee(n), want)
r = unittest.TextTestRunner(verbosity=0).run(unittest.defaultTestLoader.loadTestsFromTestCase(T)); print(r.wasSuccessful(), r.testsRun)
`, ['Rewrite the sample with pytest parametrize and run it with pytest.', 'The same five cases run and report separately.'],
        [['A parametrized test has five rows. How many cases run?', 5, 0, '5', 'One per row.'], ['What is a fixture for?', 'Setup and cleanup of test data', 'Making tests slower', 'Skipping tests', 'It keeps tests independent.'], ['What are the three parts of a test?', 'Arrange, act, assert', 'Read, write, quit', 'Plan, ship, sell', 'Prepare data, run, check.']],
        { tools: ['python', 'vscode'], skills: ['pytest', 'Test structure'], example: 'Tests share one database row and fail when run in a different order. Fixtures that create their own data remove the dependency.', resources: { 'pytest-docs': 'Read the guide on fixtures and parametrization', 'python-tutorial': 'Review Python basics' } }),
      m('playwright-stable', 'Stable browser tests with Playwright', 'Browser tests are the slowest and most fragile, so they use roles, auto-waiting and few steps.', ['Find elements by role and name', 'Rely on auto-waiting, not sleeps', 'Keep one purpose per test'], { 'Locator': 'A way to find an element on the page.', 'Auto-waiting': 'The tool waits until an element is ready before it acts.', 'Page object': 'A class that hides the details of a page.' },
        'Find elements by their role and visible name, as a user does, not by long paths that break after a redesign. Playwright waits until an element is visible and enabled, so a fixed sleep is almost always a mistake. Keep each test to one purpose, use API calls for setup, and put page details in a page object, so a change of the page needs one edit. The code is shown and not run by the course checks.', 'The test below signs in and checks the greeting.',
        nr('python', `
from playwright.sync_api import Page, expect

def test_login_shows_greeting(page: Page):
    page.goto("https://example.test/login")
    page.get_by_label("Email").fill("sara@example.test")
    page.get_by_label("Password").fill("correct horse")
    page.get_by_role("button", name="Sign in").click()
    expect(page.get_by_role("heading", name="Welcome, Sara")).to_be_visible()
`), ['Write one test of your own for a demo site and check that it passes five times in a row.', 'It passes every time without a sleep.'],
        [['Why avoid fixed sleeps?', 'They are slow and still unreliable', 'They are free', 'They are required', 'The tool waits for the right condition.'], ['How many steps does the sample test check as a result?', 1, 0, '1', 'One assertion: the heading is visible.'], ['What does a page object hide?', 'The details of a page', 'The test results', 'The browser', 'A page change needs one edit.']],
        { tools: ['nodejs', 'python'], skills: ['Playwright', 'Locators'], example: 'A test uses a path through ten divs and fails after every redesign. A locator by role and name survives.', resources: { 'playwright-docs': 'Read the best practices guide', 'selenium-docs': 'Compare with Selenium', 'cypress-docs': 'Compare with Cypress' }, replaces: ['qa-testing-m3'] }),
      m('test-data-flaky', 'Test data and flaky tests', 'A test that fails at random destroys trust, so you find the cause instead of re-running.', ['Isolate test data', 'List causes of flakiness', 'Quantify a flaky rate'], { 'Flaky test': 'A test that sometimes passes and sometimes fails without a code change.', 'Test double': 'A fake part that replaces a real one.', 'Seed': 'A start value that makes random data repeatable.' },
        'Typical causes are shared data, timing, order dependence, real clocks and outside services. Give each test its own data, fix the random seed, replace the clock and outside calls with fakes and wait for conditions. Measure the flaky rate: a test that fails 2 times in 50 runs has a rate of 4%, and with 200 such tests almost every run has a failure.', 'The sample computes how flaky tests add up.',
        `
p = 0.01
for n in (10, 100, 300): print(n, "tests with 1% flake each -> chance of a clean run:", round((1 - p) ** n * 100, 1), "%")
`, ['Find the slowest and the flakiest test in a project of yours and write the likely cause.', 'You can name a fix for each.'],
        [['A test fails 2 times in 50 runs. What is its flaky rate in percent?', 4, 0, '2 / 50 * 100', 'Failures divided by runs.'], ['Why fix the random seed?', 'Data becomes repeatable', 'Tests get longer', 'Seeds are random', 'The same input shows the same result.'], ['What is the main harm of flaky tests?', 'People stop trusting failures', 'They use memory', 'They look nice', 'Real failures get ignored.']],
        { tools: ['python'], skills: ['Test data', 'Flakiness'], example: 'A suite of 300 tests with 1% flakiness fails in 95% of runs, and the team stops reading failures until the flakiest tests are fixed.', resources: { 'swe-google': 'Read the chapter on flaky tests', 'pytest-docs': 'See fixtures and markers' } }),
    ]),
    lvl('You can run tests in a pipeline and measure performance with percentiles.', [
      m('ci-pipeline-tests', 'Tests in a pipeline', 'A test that nobody runs protects nothing, so tests run on every change and block a bad one.', ['Describe stages of a test pipeline', 'Run fast tests first', 'Keep reports and artifacts'], { 'Continuous integration': 'Running checks automatically on every change.', 'Quality gate': 'A rule that stops a release when it fails.', 'Artifact': 'A saved file from a run such as a report or screenshot.' },
        'On each push, the pipeline installs, runs lint and unit tests first because they are quick, then API tests and a few browser tests. A quality gate stops a merge when tests fail. Save reports, screenshots and traces of failed browser tests, so a failure can be diagnosed without re-running. Run slow suites at night.', 'The file below describes a test pipeline for a pull request and is only shown, because the checks cannot run a hosted pipeline.',
        nr('bash', `
name: tests
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pip install -r requirements.txt
      - run: pytest -q tests/unit tests/api
      - run: pytest -q tests/e2e --screenshot=only-on-failure
      - uses: actions/upload-artifact@v4
        if: failure()
        with: { name: reports, path: test-results/ }
`), ['Write the stages of your own pipeline and the time each takes.', 'Fast checks come first.'],
        [['Stages take 1, 3 and 12 minutes. How long until the first failure is seen if the fast one fails?', 1, 0, '1', 'The first stage fails first.'], ['Why run fast tests first?', 'Feedback arrives sooner', 'They are more important', 'They cost money', 'A quick failure saves waiting.'], ['What do you save from a failed browser test?', 'Screenshots and traces', 'Nothing', 'The monitor', 'They show what happened.']],
        { tools: ['git', 'python'], skills: ['CI', 'Quality gates'], example: 'A suite runs only on the laptop of one tester. When a pipeline runs it on every pull request, a broken change is caught in minutes.', resources: { 'github-docs': 'Read the Actions documentation', allure: 'Create readable reports' }, replaces: ['qa-testing-m4'] }),
      m('performance-percentiles', 'Performance tests and percentiles', 'The average hides the slow requests that users remember, so performance is reported with percentiles.', ['Compute the median and the 95th percentile', 'Explain throughput and latency', 'Design a load test'], { 'Latency': 'The time a request takes.', 'Percentile': 'The value below which a share of results fall.', 'Load test': 'A test that applies a planned amount of traffic.' },
        'Ten requests take 80 to 120 milliseconds and one takes 2,000, so the average looks acceptable while one user in eleven waits two seconds. The median and the 95th and 99th percentiles show this. A load test raises traffic in steps, records latency and errors and finds the point where they rise. Tools such as k6 run these tests from a script.', 'The sample computes the mean and percentiles.',
        `
import math
lat = sorted([82, 90, 95, 88, 91, 85, 120, 87, 93, 2000])
pct = lambda p: lat[math.ceil(p / 100 * len(lat)) - 1]
print("mean:", sum(lat) / len(lat), "| median:", pct(50), "| p95:", pct(95))
`, ['Run a small load test against a local server and report p50 and p95.', 'The report shows both numbers and the error count.'],
        [['Ten requests take 2,000 ms once and 90 ms nine times. What is the mean in ms?', 281, 0.5, '(2000 + 9 * 90) / 10', 'Add and divide by ten.'], ['Which statistic shows slow outliers best?', 'The 95th percentile', 'The mean', 'The minimum', 'It shows what the slowest users see.'], ['What does a load test find?', 'The point where latency and errors rise', 'Spelling errors', 'Colours', 'It measures behaviour under traffic.']],
        { tools: ['python', 'nodejs'], skills: ['Performance testing', 'Percentiles'], example: 'A report says the average is 140 ms, but the 99th percentile is 3 seconds, and the cause is a slow database query for large accounts.', resources: { 'k6-docs': 'Write a load test script', webdev: 'Read about performance metrics' } }),
      m('security-accessibility-tests', 'Security and accessibility checks', 'Testers add two kinds of checks that users never forgive: broken access and unusable pages.', ['Run basic security checks on a practice app', 'Run an automated accessibility check', 'Know what automation misses'], { 'Injection': 'Input that is run as code by mistake.', 'Broken access control': 'A user reaches data that belongs to someone else.', 'Automated accessibility check': 'A tool that finds some problems such as missing labels.' },
        'Security tests start with the list of common risks: injection, broken access and weak sessions. On a practice app such as Juice Shop, try one user reading the data of another and look for input that is echoed unescaped. Automated accessibility tools find only a part of the problems, such as missing labels and low contrast, so a keyboard walk-through and a screen reader check remain necessary.', 'The sample checks the contrast of text and background colours.',
        `
lin = lambda c: ((c / 255 + 0.055) / 1.055) ** 2.4 if c / 255 > 0.03928 else c / 255 / 12.92
lum = lambda r, g, b: 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
ratio = lambda a, b: (max(lum(*a), lum(*b)) + 0.05) / (min(lum(*a), lum(*b)) + 0.05)
print(round(ratio((0, 0, 0), (255, 255, 255)), 1), round(ratio((150, 150, 150), (255, 255, 255)), 2))
`, ['Test a practice app for one access control flaw and one accessibility flaw and report both.', 'Both reports have steps and impact.'],
        [['Black text on white has a contrast ratio of what?', 21, 0, '(1 + 0.05) / (0 + 0.05)', 'The highest possible ratio.'], ['Can automation find every accessibility problem?', 'No, manual checks are also needed', 'Yes', 'Only on phones', 'Tools find only some issues.'], ['What is broken access control?', 'A user reaches data of another user', 'A slow page', 'A wrong colour', 'The server did not check ownership.']],
        { tools: ['python', 'burpsuite'], skills: ['Security testing', 'Accessibility testing'], example: 'A tester changes an order number in the address and sees another customer order, a flaw that no functional test had tried.', resources: { 'owasp-top10': 'Use the list as a checklist', wcag: 'Use the success criteria', 'owasp-wstg': 'Read the web security testing guide' } }),
    ], [proj('automation-suite', 'An automated suite with API, browser tests and a pipeline', 'Build an automated suite for a demo application with API tests, a small set of browser tests, a pipeline and a performance report.', 'It is the portfolio piece that employers ask for in automation roles.', ['pytest', 'Playwright', 'CI', 'Performance'], ['python', 'nodejs'],
      ['Choose the application: Pick a demo site or API with a login and a list.', 'Write API tests: Cover success, errors and permissions.', 'Write browser tests: Three stable tests of the key paths.', 'Add the pipeline: Run on every change and save reports.', 'Run a load test: Report p50 and p95 and the error rate.', 'Write the report: Describe the flaky tests you found and fixed.'], ['The repository', 'The pipeline', 'The load test report'], 'The suite passes ten runs in a row in the pipeline and the report explains one flaky test.',
      [['Tests are stable', 30, 'Ten green runs.'], ['Pipeline is useful', 25, 'Fast first, reports saved.'], ['Performance is reported with percentiles', 20, 'p50, p95, errors.'], ['Documentation is clear', 25, 'Readme and report.']], ['Sleeps in browser tests', 'Reporting only the average'], ['Add accessibility checks'], 'Publish the repository and the report.', 'Explain how you found and fixed a flaky test.', 'Python, Node.js and a demo application.')]),
    lvl('You can plan by risk, test beyond the screen and measure what matters.', [
      m('risk-based-planning', 'Risk-based planning', 'You never have time to test everything, so you test first what is most likely to fail and most costly if it does.', ['Score risks by likelihood and impact', 'Order test effort by risk', 'Explain what you leave untested'], { 'Risk': 'The chance of a problem times its impact.', 'Test strategy': 'The overall approach to testing a product.', 'Regression': 'A bug in something that worked before.' },
        'List the features and score the likelihood of failure, for example new code and complex rules are likely, and the impact, for example payment is high and a help page is low. Multiply the two and test in that order. Say openly what you leave untested and why, so the team accepts the risk knowingly.', 'The sample ranks features by risk score.',
        `
features = {"payment": (4, 5), "login": (3, 5), "profile photo": (3, 2), "help page": (1, 1), "search": (4, 3)}
for k, (p, i) in sorted(features.items(), key=lambda x: -x[1][0] * x[1][1]): print(k, p * i)
`, ['Score ten features of a product you know and list what you would not test.', 'Your list has reasons.'],
        [['Payment has likelihood 4 and impact 5. What is its risk score?', 20, 0, '4 * 5', 'Likelihood times impact.'], ['What do you test first?', 'The highest risk', 'The easiest feature', 'The oldest feature', 'Effort goes where failure is likely and costly.'], ['Why state what is untested?', 'The team accepts risk knowingly', 'It looks bad', 'It is a secret', 'Hidden gaps cause surprises.']],
        { tools: ['vscode'], skills: ['Risk analysis', 'Test strategy'], example: 'With two days before release, a tester skips the profile photo and spends the time on payment, where an error would cost real money.', resources: { 'swe-google': 'Read about testing at scale' } }),
      m('property-contract-mutation', 'Property, contract and mutation testing', 'Three advanced ideas find bugs that examples miss: random inputs, agreements between services and checking whether your tests can fail.', ['Write a property test', 'Explain a contract test', 'Explain mutation testing'], { 'Property': 'A rule that holds for all inputs, such as reversing twice gives the original.', 'Contract test': 'A test that two services agree on their messages.', 'Mutation testing': 'Changing the code on purpose to see whether tests notice.' },
        'A property test generates many inputs and checks a rule, and it often finds an edge case that no one listed. A contract test checks that a consumer and a provider agree on a message, so a change on one side fails a test and not production. Mutation testing makes small changes to the code, such as turning a plus into a minus, and a test suite that does not fail has a gap.', 'The sample runs a property test and a tiny mutation check.',
        `
import random
random.seed(5)
def dedupe(xs): return list(dict.fromkeys(xs))
ok = all(len(set(dedupe(x))) == len(dedupe(x)) and set(dedupe(x)) == set(x) for x in ([random.randint(0, 5) for _ in range(random.randint(0, 12))] for _ in range(500)))
print("property holds on 500 random lists:", ok)
def add(a, b): return a + b
mutant = lambda a, b: a - b
tests = [lambda f: f(2, 3) == 5, lambda f: f(0, 0) == 0]
print("tests that catch the mutant:", sum(not t(mutant) for t in tests), "of", len(tests))
`, ['Add a test that catches the mutant that the second test missed.', 'All mutants are caught.'],
        [['Two tests exist and one catches the mutant in the sample. How many miss it?', 1, 0, '2 - 1', 'The zero case cannot tell plus from minus.'], ['What does a property test do?', 'Checks a rule over many generated inputs', 'Tests one input', 'Reads the code', 'It looks for an input that breaks the rule.'], ['What does a contract test protect?', 'The agreement between services', 'The colours', 'The database size', 'A change on one side fails a test early.']],
        { tools: ['python'], skills: ['Property testing', 'Mutation testing'], example: 'A property test finds that sorting a list with a missing value crashes, a case no example test had.', resources: { 'hypothesis-docs': 'Learn property-based testing', 'pytest-docs': 'Combine with fixtures' } }),
      m('metrics-that-mislead', 'Metrics that mislead', 'Numbers such as the count of tests or bugs can drive the wrong behaviour, so you choose measures that show real quality.', ['Explain why test counts mislead', 'Use escape rate and time to detect', 'Report honestly to managers'], { 'Escape rate': 'The share of bugs found by users instead of by tests.', 'Defect density': 'Bugs per size of the product.', 'Vanity metric': 'A number that looks good and tells nothing.' },
        'A rising number of tests says nothing about quality, and a target of fewer bugs reported invites hiding them. Better measures are the escape rate, the time from a change to a failure signal and the time to fix. Report the trend, the risks and the confidence you have, and show where the data is weak.', 'The sample computes the escape rate.',
        `
found_before = 46; found_by_users = 9
rate = found_by_users / (found_before + found_by_users)
print("escape rate:", round(rate * 100, 1), "%")
`, ['Choose three measures for a team of your choice and write how each could be gamed.', 'You propose a guard against each.'],
        [['46 bugs were found before release and 9 by users. What is the escape rate in percent?', 16.4, 0.1, '9 / 55 * 100', 'Nine out of 55.'], ['Why is the count of tests a weak measure?', 'It says nothing about their value', 'It is too small', 'It is exact', 'Many weak tests do not make quality.'], ['What should a report show besides numbers?', 'Risks and confidence', 'Only colours', 'Only the count', 'Context makes numbers useful.']],
        { tools: ['vscode'], skills: ['Metrics', 'Reporting'], example: 'A manager rewards testers for bug counts and receives hundreds of trivial reports while serious flaws wait. Measuring escapes changes behaviour.', resources: { 'swe-google': 'Read about measuring engineering work', 'openstax-statistics': 'Review rates and proportions' } }),
    ], [proj('test-strategy-risk', 'A test strategy and risk assessment for a product', 'Write a test strategy for a product with a risk table, a test pyramid plan, measures and a plan for automation, then show two property tests and one mutation check.', 'It proves that you can think at the level of a team lead.', ['Strategy', 'Risk analysis', 'Advanced test techniques'], ['python', 'vscode'],
      ['Describe the product: List users, features and what failure costs.', 'Build the risk table: Score likelihood and impact for each feature.', 'Plan the pyramid: Decide which tests belong on each level and why.', 'Choose measures: Pick three measures and describe how they could be gamed.', 'Prove two techniques: Write two property tests and one mutation check.', 'Write the strategy: Five pages that a team can use on Monday.'], ['The strategy', 'The risk table', 'The test examples'], 'The strategy names what is not tested and the examples find at least one real weakness.',
      [['Risk analysis is sound', 30, 'Scores and reasons.'], ['Strategy is practical', 25, 'A team could use it.'], ['Advanced tests work', 25, 'Property and mutation.'], ['Measures are honest', 20, 'Gaming risks named.']], ['A strategy with no risk list', 'Measuring test counts'], ['Add a rollout plan'], 'Publish the strategy without private data.', 'Defend your risk scores.', 'A product description and Python.')]),
    lvl('You can test data and machine learning and lead quality in a team.', [
      m('testing-data-ml', 'Testing data and machine learning', 'Data and models fail quietly, so tests check the data, the metrics and the behaviour on groups.', ['Write checks for data quality', 'Compare a model with a baseline', 'Test behaviour on a group'], { 'Data validation': 'Automatic checks of types, ranges and missing values.', 'Baseline': 'A simple model used for comparison.', 'Drift': 'A change in data over time.' },
        'Data tests check types, ranges, missing values and duplicates before training or reporting. A model is tested against a simple baseline and against slices of the data, such as groups, because a good average can hide a bad result for a group. Monitor for drift after release, because the world changes and quiet failures follow.', 'The sample validates a table and compares group accuracy.',
        `
rows = [{"age": 34, "income": 52000, "group": "A", "ok": 1}, {"age": -3, "income": 48000, "group": "B", "ok": 0}, {"age": 51, "income": None, "group": "A", "ok": 1}]
bad = [r for r in rows if r["age"] is None or not 0 <= r["age"] <= 120 or r["income"] is None]
print("bad rows:", len(bad))
pred = {"A": [1, 1, 1, 0], "B": [1, 0, 0, 0]}; true = {"A": [1, 1, 1, 0], "B": [1, 1, 1, 0]}
for g in pred: print(g, sum(p == t for p, t in zip(pred[g], true[g])) / 4)
`, ['Write five checks for a data file of your own and run them.', 'Each check has a clear failure message.'],
        [['A model has accuracy 1.0 for group A and 0.5 for group B with equal sizes. What is the overall accuracy?', 0.75, 0, '(1.0 + 0.5) / 2', 'Average of the two equal groups.'], ['Why test slices?', 'An average can hide a bad group', 'Slices are faster', 'Averages are exact', 'Problems can hide inside the total.'], ['What is drift?', 'The data changes over time', 'A broken test', 'A slow page', 'The model meets data unlike its training data.']],
        { tools: ['python'], skills: ['Data testing', 'Model testing'], example: 'A scoring model works well on average but refuses most applicants from one region, a flaw that a slice test shows at once.', resources: { 'hypothesis-docs': 'Generate data for checks', 'pytest-docs': 'Use fixtures for data tests' } }),
      m('leading-quality', 'Leading quality in a team', 'Quality is built by the whole team, and a lead helps developers test, shortens feedback and makes problems visible.', ['Coach developers in testing', 'Shorten the feedback loop', 'Run a useful bug review'], { 'Shift left': 'Testing earlier, for example in requirements and code review.', 'Definition of done': 'The shared list of what finished means.', 'Retrospective': 'A meeting to learn from the last period.' },
        'A tester who only finds bugs at the end is late. Join the discussion of requirements, ask what could go wrong and help developers write tests. Agree on a definition of done that includes tests and review. In a retrospective ask which bugs escaped and why, and change one practice at a time, so you can see what helped.', 'The sample computes how fast feedback arrives before and after a change.',
        `
before = {"commit to result (min)": 95, "bugs found after merge": 14}
after = {"commit to result (min)": 18, "bugs found after merge": 5}
for k in before: print(k, before[k], "->", after[k], f"({round((before[k] - after[k]) / before[k] * 100)}% less)")
`, ['Write a definition of done for a team that includes four quality items.', 'Each item can be checked.'],
        [['Feedback time falls from 95 to 18 minutes. How many minutes is saved?', 77, 0, '95 - 18', 'Subtract the two times.'], ['What does shift left mean?', 'Testing earlier', 'Testing later', 'Moving the desk', 'Quality work starts in requirements.'], ['Why change one practice at a time?', 'You can see what helped', 'It is cheaper', 'Teams dislike change', 'Several changes hide the cause.']],
        { tools: ['vscode'], skills: ['Quality leadership', 'Coaching'], example: 'A tester joins refinement and asks what happens when the payment times out, and the story gets a clear rule before any code is written.', resources: { 'swe-google': 'Read about team practice', 'github-docs': 'See review and checks features' } }),
      m('test-career-portfolio', 'Building your portfolio and career in testing', 'A portfolio of clear thinking and working automation beats a list of tool names.', ['Choose portfolio pieces', 'Write a case study', 'Prepare for a test interview'], { 'Case study': 'A write-up of a problem, your approach and the result.', 'Test charter': 'A short mission for exploration.', 'Pairing': 'Two people working on one task together.' },
        'Show one test plan, one bug report set, one automation project with a pipeline and one performance report. For each, write a case study: the situation, what you did, what you found and what you would change. In interviews you may get a test design exercise on a simple object, such as a coffee machine, and the interviewer wants to hear your questions, classes, risks and priorities.', 'The sample is a small checklist for a portfolio.',
        `
portfolio = {"test plan": True, "bug reports": True, "automation repo with pipeline": True, "performance report": False, "case studies written": False}
print("missing:", [k for k, v in portfolio.items() if not v])
`, ['Write the case study of one of your projects in 300 words.', 'It states a result and one thing you would change.'],
        [['A portfolio has five items and two are missing. How many are done?', 3, 0, '5 - 2', 'Three of five are done.'], ['What does an interviewer want in a design exercise?', 'Your questions, classes and priorities', 'A memorised list', 'A long silence', 'The thinking is the product.'], ['What belongs in a case study?', 'Situation, action, result and a lesson', 'Only the tool names', 'Only screenshots', 'It tells a story with evidence.']],
        { tools: ['git', 'vscode'], skills: ['Portfolio', 'Interviewing'], example: 'A candidate answers a coffee machine question with questions about users, risks and boundaries and receives an offer over others who listed tests at random.', resources: { 'swe-google': 'Read about engineering culture', 'github-docs': 'Publish your work' } }),
    ], [proj('quality-program', 'A quality programme for a small product with data checks and a portfolio case study', 'Design and run a quality programme for a small product: risk table, pipeline, data and model checks, a performance report and a case study of what you changed.', 'This closes the path and gives you a story for interviews.', ['Quality strategy', 'Data testing', 'Leadership', 'Communication'], ['python', 'git'],
      ['Frame the product: Describe users, risks and the current state of testing.', 'Set up the base: Pipeline, unit and API tests and a performance check.', 'Add data and model checks: Five data checks and one slice test.', 'Improve one practice: Change one team practice and measure the effect.', 'Run a retrospective: Write what escaped and why with numbers.', 'Write the case study: Situation, actions, results and lessons in 600 words.'], ['The repository', 'The measurements', 'The case study'], 'The case study shows a measured improvement and names a failure.',
      [['Quality programme is complete', 30, 'Pipeline, tests, checks.'], ['One change is measured', 25, 'Before and after.'], ['Data checks are real', 20, 'Failures are caught.'], ['Case study is honest', 25, 'Includes a failure.']], ['Changing many things at once', 'Hiding failures in the story'], ['Present it as a talk'], 'Publish the case study and code.', 'Tell the story in three minutes.', 'Python, Git and a small product.')]),
  ],
};
