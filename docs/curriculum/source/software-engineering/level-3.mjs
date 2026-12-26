export default {
  goal: 'Write readable code and improve it in safe steps, design tests of several kinds, find bugs by method, review the work of others, store data correctly in a database and offer it through a clear HTTP interface.',
  modules: [
    {
      key: 'clean-refactor',
      title: 'Clean code and refactoring in safe steps',
      why: 'Code is read far more often than it is written, and refactoring lets you improve it without breaking what already works.',
      hours: 7,
      after: ['classes-objects', 'first-tests'],
      objectives: ['Name values and functions so that a reader needs no comment', 'Split a long function into parts that each do one job', 'Pin down the old behaviour with tests before you change the code', 'Name the common code smells and the refactoring that removes each'],
      topics: ['Naming', 'Small functions', 'Magic numbers', 'Characterization tests', 'Code smells', 'Small safe steps'],
      terms: {
        'Refactoring': 'Changing the structure of code without changing what it does.',
        'Code smell': 'A sign in the code, such as a very long function, that often points to a deeper problem.',
        'Magic number': 'A number in the code whose meaning is not clear from the place where it stands.',
        'Characterization test': 'A test that records what the code does today, so that a change can be compared with it.',
        'Duplication': 'The same idea written in two or more places, so that a change must be made twice.',
        'Technical debt': 'The extra cost of future changes that comes from shortcuts taken today.',
      },
      lesson: [
        ['Code for the next reader', [
          'Look at the function below. It works, and it calculates the total of an invoice. But what are l and c? What is the 0.1 and what is the 0.18? The author knew this on the day of writing. Everybody else must guess, and a wrong guess in a billing function costs money.',
          'Clean code does not mean beautiful code. It means that the next reader understands it quickly and changes it safely. The tools are simple: names that say what a value is, functions that do one thing, and numbers with a name. If you need a comment to explain what a line does, try first to change the name.',
        ], { lang: 'python', code: `
def f(l, c):
    t = 0
    for i in l:
        t = t + i[0] * i[1]
    if c == 1:
        t = t - t * 0.1
    elif c == 2:
        t = t - t * 0.2
    t = t + t * 0.18
    return round(t, 2)

print(f([(40, 3), (25, 2)], 1))
` }],
        ['Pin the behaviour down first', [
          'Never refactor code that has no tests. You would change the structure and hope that the result stays the same. First write characterization tests. Call the old code with several inputs and note what it returns. These are not tests of what is right. They record what is. If the old code has a bug, you will see it later, and then you fix it in a separate step.',
          'For the invoice, take lines of price and quantity, and the customer classes 0, 1 and 2. The line [(40, 3), (25, 2)] costs 170 rupees. Class 1 gets 10 percent off, which gives 153. Then 18 percent tax makes 180.54. These values become your safety net.',
        ]],
        ['Change the structure in small steps', [
          'Now rename and split. Each step is small, and you run the tests after each one. The new version has a name for the tax rate, a table for the discounts, and two functions with one job each. The old function stays in the file for one moment, and the sample compares both on four cases. If all four agree, the refactoring did not change the behaviour.',
          'Do not mix refactoring with new features in one commit. When a test fails, you must know whether the structure or the behaviour caused it. Commit after each green step. If a step goes wrong, you can go back to the last commit and lose only minutes.',
        ], { lang: 'python', code: `
TAX_RATE = 0.18
DISCOUNT = {0: 0.0, 1: 0.10, 2: 0.20}

def subtotal(lines):
    return sum(price * quantity for price, quantity in lines)

def invoice_total(lines, customer_class):
    discounted = subtotal(lines) * (1 - DISCOUNT[customer_class])
    return round(discounted * (1 + TAX_RATE), 2)

def old(l, c):
    t = 0
    for i in l:
        t = t + i[0] * i[1]
    if c == 1:
        t = t - t * 0.1
    elif c == 2:
        t = t - t * 0.2
    t = t + t * 0.18
    return round(t, 2)

cases = [([(40, 3), (25, 2)], c) for c in (0, 1, 2)] + [([], 0)]
print([invoice_total(*case) for case in cases])
print(all(invoice_total(*case) == old(*case) for case in cases))
` }],
        ['Smells and their cures', [
          'A smell is a hint, not a proof. A function longer than a screen often does several jobs, so split it. A function with seven parameters wants an object that groups them. The same block in three places wants one function. A long chain of if and elif on a type often wants a table, as the discount above, or a class for each type.',
          'Comments that repeat the code, such as "add one to i", should go. Comments that explain why are valuable, for example "the bank rounds half up, not to even". Also look for names that lie. A function called get_user that also writes to the database will surprise every caller.',
        ]],
        ['When not to refactor', [
          'Do not improve code that you do not need to touch. Do not rewrite a working module from scratch because you dislike its style. Rewrites are slower than expected, and they lose the small repairs that the old code had collected over the years. Improve the places where you work, and leave the area a little cleaner than you found it.',
          'Agree on the size with your team. A refactoring of three files fits into a normal review. A change of forty files needs a plan, and often a separate branch that lives for a short time only.',
        ]],
      ],
      example: 'A team found that the discount for students was written in five places, and two of them used 10 percent while the others used 15. A refactoring into one function exposed the difference, and the business had to decide which one was right.',
      resources: {
        'swe-google': 'Look for the part on how code lives for a long time, and what that means for readability and for changes to shared code.',
        'eng-practices': 'Read the part on what reviewers look for, especially about design, naming and complexity.',
      },
      exercises: [
        ['Take a function of at least 20 lines from your own earlier projects. Write five characterization tests, then rename every variable so that no comment is needed.', 'All five tests pass before and after the renaming.', 'Rename one name at a time and run the tests after each change.'],
        ['Find a number in your code that you could not explain to a stranger. Give it a name at the top of the file, and use the name everywhere.', 'The number now appears once in the file, with a name that tells its meaning.', 'Search for the number to find every place.'],
        ['Split the invoice function of this lesson further, so that a new customer class "3" with 30 percent discount needs only one new line of data. Add the test first.', 'The new class works by adding one line, and the old tests still pass.', 'The discount table is the place to change.'],
      ],
      tools: ['python', 'git', 'vscode'],
      skills: ['Refactoring', 'Naming', 'Characterization tests'],
      quiz: [
        { q: 'An invoice has lines worth 170 rupees. Class 2 customers get 20 percent off, and then 18 percent tax is added. What is the total, rounded to two decimals?', n: 160.48, tol: 0.01, unit: 'rupees', calc: 'round(170 * 0.8 * 1.18, 2)', why: '170 x 0.8 = 136, and 136 x 1.18 = 160.48. The discount is applied before the tax.' },
        { q: 'You want to restructure a function that has no tests. What do you do first?', a: ['Write tests that record what it does today', 'Rewrite it, and test the new version afterwards', 'Add comments to each line, so that you understand it'], why: 'Without a record of the old behaviour you cannot tell whether a change was safe. Comments explain the code but do not protect you.' },
        { q: 'What does this program print?', lang: 'python', code: `
RATE = {0: 0.0, 1: 0.1}

def net(total, cls):
    return total * (1 - RATE[cls])

print(net(200, 1))`, prints: true, a: ['180.0', '20.0', '200.0'], why: 'Class 1 gets 10 percent off, so 200 x 0.9 = 180.0. The value 20.0 would be the discount itself.' },
        { q: 'A pull request contains a new feature and the renaming of 40 variables in unrelated functions. Why is this a problem?', a: ['A failing test cannot be traced to either the new behaviour or the structure change', 'Renaming is not allowed in a pull request with a feature', 'The reviewer cannot see the names that were changed'], why: 'Mixed changes hide the cause of a failure and make the review longer. Refactoring and new behaviour belong into separate commits.' },
        { q: 'Which comment is worth keeping?', a: ['The bank rounds half up here, so do not use round() with its default', 'Add the tax to the total variable on this line', 'Loop over all the lines of the invoice and go on'], why: 'It explains a reason that the code cannot show. The other two only repeat what a reader sees at once.' },
      ],
      projects: ['refactor-rescue'],
      completion: ['You refactored a function with a safety net of tests and no test changed its result', 'You can name five smells and the cure for each', 'You scored at least 70% in the assessment'],
      bridge: 'You can protect old behaviour with examples, but real systems also have parts that you cannot call freely, such as clocks, networks and databases, and these need other kinds of tests.',
      replaces: ['software-engineering-m1'],
    },
    {
      key: 'test-design',
      title: 'Design tests: fakes, integration and properties',
      why: 'A test suite that is slow or unreliable gets ignored, so how you design the tests decides whether they protect the team.',
      hours: 8,
      after: ['clean-refactor'],
      objectives: ['Choose between unit, integration and end-to-end tests for a given risk', 'Replace a clock or a service with a fake to make a test repeatable', 'Test code against a real in-memory database', 'State a property and let a tool search for a counterexample'],
      topics: ['Test pyramid', 'Fakes and stubs', 'Integration tests', 'Property-based testing', 'Flaky tests', 'Test coverage'],
      terms: {
        'Unit test': 'A test of one small piece of code, without a network, a database or a clock.',
        'Integration test': 'A test of several parts working together, such as code and a database.',
        'Fake': 'A simple replacement for a real part, such as a clock that you can set to any day.',
        'Property': 'A statement that must hold for all inputs, such as "sorting does not change the length".',
        'Flaky test': 'A test that sometimes passes and sometimes fails without any change in the code.',
        'Coverage': 'The share of lines that a test run executes, which says nothing about whether the results are checked.',
      },
      lesson: [
        ['Many fast tests, a few slow ones', [
          'Tests differ in cost. A unit test runs in a millisecond and points at one function. An integration test needs a database or a service, and takes longer. An end-to-end test drives the whole system, for example through a browser with a tool such as Playwright, and takes seconds and breaks for many reasons.',
          'A healthy suite has many unit tests, fewer integration tests and very few end-to-end tests. This shape is called the test pyramid. Ask which risk each test covers. A rounding rule is a unit test. The fact that the order is really stored is an integration test. The fact that a customer can complete a purchase is an end-to-end test, and you need only a handful of those.',
        ]],
        ['Replace what you cannot control', [
          'A function that reads the current date is hard to test, because the answer changes every day. Give the code a clock as a parameter. In production you hand over the real one. In a test you hand over a fake clock that returns the day that you choose. This is dependency injection, and it needs no tool, only a parameter.',
          'The sample is a library that charges 5 rupees for each day after day 14. The fake clock lets the tests run the same on every machine, at every date. The same idea works for a payment service, an email sender or a random number generator.',
        ], { lang: 'python', code: `
class FakeClock:
    def __init__(self, today):
        self.today = today

class Library:
    def __init__(self, clock):
        self.clock = clock

    def fine(self, borrowed_on):
        late = self.clock.today - borrowed_on - 14
        return max(late, 0) * 5

for today in (10, 14, 20):
    print("day", today, "fine", Library(FakeClock(today)).fine(0))
` }],
        ['Test the real database', [
          'A fake database can lie. It accepts a query that the real one would refuse. For code that stores data, an integration test with a real engine is worth its cost. SQLite can live in memory and starts in a millisecond, so these tests stay fast. The sample stores two orders and asks for the total of one customer. If the SQL has a typo, this test fails, and a fake would never notice.',
          'Make every test start with a fresh database, so that tests do not depend on each other. A test that works only when another test ran first is a source of confusing failures.',
        ], { lang: 'python', code: `
import sqlite3

def total_for(db, customer):
    row = db.execute("SELECT COALESCE(SUM(amount), 0) FROM orders WHERE customer = ?",
                     (customer,)).fetchone()
    return row[0]

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (customer TEXT, amount INTEGER)")
db.executemany("INSERT INTO orders VALUES (?, ?)", [("sara", 250), ("sara", 90), ("ali", 40)])
print(total_for(db, "sara"), total_for(db, "nobody"))
` }],
        ['Properties and counterexamples', [
          'Examples test the cases that you thought of. A property states something that must hold for every input, and a tool such as Hypothesis tries hundreds of generated inputs, including ugly ones. Then it shrinks a failing input to the smallest one that still fails.',
          'Suppose you claim that a list never contains a duplicate after it was built from user input. The sample asks Hypothesis for a list of integers that does contain a duplicate. It answers with [0, 0], the simplest possible case. You did not have to invent it. Good properties for sorting are: the length stays the same, the result is ordered, and the items are the same ones.',
        ], { lang: 'python', code: `
from hypothesis import find, strategies as st

counterexample = find(st.lists(st.integers()), lambda xs: len(set(xs)) != len(xs))
print(counterexample)
` }],
        ['Flaky tests and false comfort', [
          'A flaky test fails once in twenty runs. Teams start to rerun the pipeline until it is green, and then they also ignore the real failures. Typical causes are the real clock, random numbers without a seed, tests that share data, and waiting for a fixed time instead of waiting for a condition. Repair or delete a flaky test at once.',
          'Coverage tells you which lines were run, not whether anything was checked. A test without an assertion gives full coverage and no protection. Use coverage to find code that no test touches, and use your judgement and the break-it-on-purpose check to decide whether the tests are good.',
        ]],
      ],
      example: 'A payment team had a test that failed only on the last day of a month, because it used the real date to build an expiry. It was found after nine months, when a release was blocked on a 31st.',
      resources: {
        'pytest-docs': 'Look for the part on fixtures, which give each test a fresh database or a fresh fake in a clean way.',
        'hypothesis-docs': 'Read the quickstart and try the first property on a function of your own.',
        'playwright-docs': 'Look at the introduction to see what a browser test looks like, and note how few of them a project needs.',
      },
      exercises: [
        ['Take a function of yours that uses the current time or a random number. Change it so that the time or the random generator is a parameter, and write three tests.', 'The tests give the same result on every run and on every day.', 'For random numbers, pass a generator that you created with a fixed seed.'],
        ['Write an integration test for a function that saves a record to SQLite and reads it back. Each test must start with a new empty database.', 'The tests pass in any order, and each one runs in under a second.', 'Create the database inside a helper function, not at the top of the file.'],
        ['Write a Hypothesis test for your sort or search function from Level 2 with three properties.', 'The tests pass for 100 generated examples. Then break the function on purpose and see a counterexample.', 'Properties for search: if the item is found, the position holds it.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Test design', 'Dependency injection', 'Property-based testing'],
      quiz: [
        { q: 'A test uses the real date and fails only on the last day of each month. What is the best repair?', a: ['Pass a clock into the code and use a fake clock in the test', 'Run the test only on days that are not the end of a month', 'Add a retry, so that a failing test runs a second time'], why: 'The root cause is a dependency that the test cannot control. Retries and calendar rules hide the problem and leave a blind spot.' },
        { q: 'A suite has 600 unit tests, 40 integration tests and 6 end-to-end tests. What does this shape suggest?', a: ['It follows the pyramid, so most feedback is fast and cheap', 'It is wrong, because every test should drive the whole system', 'It is wrong, because there are too few end-to-end tests to count'], why: 'Fast tests at the base and a few slow ones at the top give quick feedback. End-to-end tests are costly and break for many reasons.' },
        { q: 'What does this program print?', lang: 'python', code: `
class FakeClock:
    def __init__(self, today):
        self.today = today

def late(clock, borrowed):
    return max(clock.today - borrowed - 14, 0)

print(late(FakeClock(20), 0), late(FakeClock(10), 0))`, prints: true, a: ['6 0', '6 -4', '20 10'], why: 'On day 20 the book is 6 days late. On day 10 the difference is -4, and max turns it into 0.' },
        { q: 'A function is covered 100 percent by tests that call it and never check the result. What does this show?', a: ['The lines run, but nothing proves that the results are right', 'The function is fully protected against mistakes', 'The tests are wrong, because coverage cannot reach 100 percent'], why: 'Coverage only counts executed lines. Without assertions a test cannot fail, so it does not protect.' },
        { q: 'Sorting must keep the length of a list. Which test checks this as a property?', a: ['For many generated lists, the sorted list has the same length as the input', 'The list [3, 1, 2] gives [1, 2, 3]', 'The sort function is faster than a loop with swaps'], why: 'A property is stated for all inputs and is checked on generated ones. A single example checks one case, and speed is not a property of the result.' },
      ],
      projects: ['booking-api'],
      completion: ['You have a test that uses a fake clock and a test that uses an in-memory database', 'You wrote one property test and saw it find a counterexample', 'You scored at least 70% in the assessment'],
      bridge: 'Tests tell you that something is wrong, and the next skill is finding where, and then letting others read your repair.',
      replaces: ['software-engineering-m3'],
    },
    {
      key: 'debug-review',
      title: 'Find bugs by method and review code with care',
      why: 'Debugging and reviewing take up much of a working week, and a method turns both from guessing into steady progress.',
      hours: 7,
      after: ['test-design', 'git-teams'],
      objectives: ['Reproduce a bug, narrow it down and prove the cause before changing code', 'Find the commit that introduced a bug with git bisect', 'Read a stack trace and a log line for the place of the failure', 'Write review comments that are specific, kind and about the code'],
      topics: ['Reproduction', 'Narrowing down', 'git bisect', 'Reading traces and logs', 'Code review', 'Giving and taking feedback'],
      terms: {
        'Reproduce': 'To make a bug happen on purpose with a short, repeatable set of steps.',
        'Hypothesis': 'A guess about the cause that you can test with one experiment.',
        'Bisect': 'To find a point in history by repeatedly halving the range of commits.',
        'Stack trace': 'The list of function calls that were active when an error happened.',
        'Log': 'A record of events that a program writes while it runs.',
        'Reviewer': 'The person who reads a change before it is merged and gives feedback.',
      },
      lesson: [
        ['Debugging is an experiment', [
          'Guessing and changing lines until the error disappears is slow, and it often hides the bug instead of removing it. Work like a scientist. First reproduce the bug, with steps that anybody can repeat. Then state a hypothesis, for example "the average is wrong when the list has two items". Run one experiment that can prove it false. Repeat until the hypothesis holds and you can explain the cause in one sentence.',
          'Then write a test that fails because of this cause, and repair the code until it passes. If you cannot explain why your change repairs the bug, you have not found the cause yet.',
        ]],
        ['Narrow the range', [
          'The function below should return the mean of the last 3 values of a list, but for a list of 5 values it returns a wrong number. Check the pieces. Print the slice, the length and the sum. The slice has the three values 30, 40 and 50, so the sum is 120 and the mean is 40. But the code divides by the whole length of the list, which is 5, and gives 24.',
          'Halving the problem is the fastest way. Is the input right? Is the middle result right? Is the output right? Each check removes half of the code from the search. A debugger lets you stop at a line and look at values, and printing is just as good for a short program. Remove the prints afterwards.',
        ], { lang: 'python', code: `
def recent_mean(values, window=3):
    recent = values[-window:]
    return sum(recent) / len(values)

data = [10, 20, 30, 40, 50]
print(data[-3:], sum(data[-3:]))
print(recent_mean(data))
` }],
        ['Find the commit with git bisect', [
          'A bug that worked last month and fails today was introduced by one commit among many. Bisect finds it by halving. You tell Git one good and one bad commit, and a script that exits with 0 for good and with 1 for bad. With 100 commits between them, it needs about 7 runs.',
          'In the sample, a file holds a price. A later commit changes it to a wrong value, and the check script looks for the right one. After the run, the reference refs/bisect/bad names the first bad commit, and the sample prints its message. Real projects use their test command as the script.',
        ], { lang: 'bash', code: `
git init -q -b main shop
cd shop
G="git -c user.name=Asha -c user.email=asha@example.com"
for i in 1 2 3 4 5 6; do
  echo "step $i" > step.txt
  if [ $i -ge 4 ]; then echo "price=45" > price.txt; else echo "price=40" > price.txt; fi
  git add .
  $G commit -q -m "Change number $i"
done
git bisect start HEAD HEAD~5 > /dev/null
git bisect run grep -q "price=40" price.txt > /dev/null
git log -1 --format=%s refs/bisect/bad
git bisect reset > /dev/null 2>&1
` }],
        ['Read what the system tells you', [
          'A stack trace lists the calls from the newest to the oldest in some languages, and the other way round in others. Find the lines that belong to your code, not to the library, and start there. The message names the type of the error and often the value that caused it.',
          'Logs add the history. A good log line has a time, a level, an event and the ids that you need to follow one request, for example "order 4711 payment refused, code 05". Never write passwords, card numbers or whole personal records into a log, because logs are copied and kept for a long time.',
        ]],
        ['Review as a colleague', [
          'A review has two goals. It finds problems that the author cannot see, and it spreads knowledge about the code. Read the description first, then the tests, then the code. Ask whether the change does what it says, whether it is covered, and whether you could maintain it. Leave style questions to a formatter.',
          'Write comments about the code, not the person. "This loop may read past the end when the list is empty" helps. "You forgot the empty case" starts a quarrel. Mark what is a must and what is a taste. As an author, thank the reviewer, and answer each comment with a change or a reason. A review that finishes in a day keeps the team moving.',
        ]],
      ],
      example: 'A team spent two days on a billing error that appeared at random. A colleague asked for the exact steps of one failure, and the steps showed that it happened only for customers with two addresses.',
      resources: {
        'missing-semester': 'Look for the lecture on debugging and profiling, and try one of the tools on a program of your own.',
        'eng-practices': 'Read the part on how to write code review comments, and the part on handling pushback.',
      },
      exercises: [
        ['Repair the recent_mean function of this lesson and write the test that failed first. Then explain the cause in one sentence.', 'The mean of the last three values of [10, 20, 30, 40, 50] is 40.', 'Divide by the length of the slice.'],
        ['Make a practice repository with ten commits, where one commit breaks a test. Find it with git bisect run and your test command.', 'Bisect names the right commit in at most 4 steps.', 'Record the commit by its message, not by the hash.'],
        ['Read three small merged pull requests of an open source project. Write the comments that you would give for each, without posting anything.', 'Each pull request has at least two comments, one of them about a test or a missing case.', 'Choose projects that mark issues for beginners, and read only.'],
      ],
      tools: ['python', 'git', 'vscode'],
      skills: ['Debugging method', 'git bisect', 'Code review'],
      quiz: [
        { q: 'There are 100 commits between a good and a bad version. How many commits must bisect test in the worst case?', n: 7, calc: '(100).bit_length()', why: 'Each test halves the range, and 2 to the power of 7 is 128, which is above 100. So 7 tests are enough.' },
        { q: 'A bug appears sometimes. What is the best first step?', a: ['Find steps or data that make it happen every time', 'Change code near the error until it stops', 'Wait for it to appear again and look then'], why: 'Without reproduction you cannot tell whether a change helped. A bug that you can trigger on demand can be narrowed down quickly.' },
        { q: 'What does this program print?', lang: 'python', code: `
values = [10, 20, 30, 40, 50]
recent = values[-3:]
print(sum(recent) / len(recent))`, prints: true, a: ['40.0', '24.0', '30.0'], why: 'The last three values add up to 120, and dividing by 3 gives 40.0. Dividing by the length 5 of the whole list would give 24.0.' },
        { q: 'Which review comment is most useful?', a: ['This loop reads past the end when the list is empty. Can you add a test for it?', 'This code is confusing, please rewrite it', 'You never think about empty input'], why: 'It names the place, the problem and a next step, and it speaks about the code. The others give no direction or attack the author.' },
        { q: 'A log line says "Error". What information is most urgently missing?', a: ['The event, the time and an id to follow the request', 'The name of the developer who wrote the line', 'The colour of the message in the console'], why: 'A log must tell what happened, when, and to which request. Without an id you cannot join the lines of one request.' },
      ],
      projects: ['code-review-clinic'],
      completion: ['You found the cause of a bug with a written hypothesis and an experiment', 'You wrote review comments that name the place, the problem and a way forward', 'You scored at least 70% in the assessment'],
      bridge: 'Most programs keep data, and the next module shows how to store it so that it stays correct when many things happen at once.',
      replaces: ['software-engineering-m3'],
    },
    {
      key: 'sql-databases',
      title: 'Databases for engineers: SQL, keys, indexes and transactions',
      why: 'Almost every product stores data in a relational database, and wrong design or careless queries are among the most common causes of slow and unsafe systems.',
      hours: 9,
      after: ['collections', 'test-design'],
      objectives: ['Design tables with primary keys, foreign keys and constraints', 'Combine and summarise data with JOIN and GROUP BY', 'Read a query plan and decide whether an index helps', 'Use a transaction so that a group of changes happens completely or not at all', 'Pass user values to a query with parameters, never by joining text'],
      topics: ['Tables and constraints', 'JOIN and GROUP BY', 'Indexes', 'Query plans', 'Transactions', 'Injection and parameters'],
      terms: {
        'Primary key': 'The column or columns that identify each row of a table uniquely.',
        'Foreign key': 'A column that must match a key of another table.',
        'Index': 'An extra structure that lets the database find rows without reading the whole table.',
        'Transaction': 'A group of changes that is saved completely or not at all.',
        'Constraint': 'A rule that the database enforces, such as NOT NULL or CHECK.',
        'SQL injection': 'An attack in which input is treated as part of the query text.',
      },
      lesson: [
        ['Let the database enforce the rules', [
          'Application code has bugs, and several applications can write to one database. Therefore important rules belong into the database as constraints. A primary key forbids two rows with the same identity. NOT NULL forbids empty values. CHECK limits the range, and a foreign key forbids an enrolment for a course that does not exist.',
          'The sample creates two tables, inserts four enrolments and asks for the number of students and the average mark of each course. The average ignores the NULL mark of Omar, who is counted as a student but has no mark yet. So Databases has 2 students with an average of 73.0, and Networks has 2 students with an average of 71.0. Know how NULL behaves. It is not zero, it means unknown.',
        ], { lang: 'sql', code: `
CREATE TABLE course (id INTEGER PRIMARY KEY, title TEXT NOT NULL UNIQUE);
CREATE TABLE enrolment (
  student TEXT NOT NULL,
  course_id INTEGER NOT NULL REFERENCES course(id),
  mark INTEGER CHECK (mark BETWEEN 0 AND 100),
  PRIMARY KEY (student, course_id)
);
INSERT INTO course VALUES (1, 'Databases'), (2, 'Networks');
INSERT INTO enrolment VALUES ('Sara', 1, 82), ('Ali', 1, 64), ('Sara', 2, 71), ('Omar', 2, NULL);
SELECT c.title, COUNT(*) AS students, ROUND(AVG(e.mark), 1) AS average
FROM enrolment e JOIN course c ON c.id = e.course_id
GROUP BY c.title ORDER BY c.title;
` }],
        ['An index trades space for speed', [
          'Without an index, the database reads every row to find the rows of one customer. This is a scan, and it costs O(n). An index on the column is a tree that leads straight to the matching rows. The cost is that every insert must also update the index, and the index takes space. Index the columns that you use in WHERE, JOIN and ORDER BY on large tables, and not every column.',
          'Never guess, ask the database. The command EXPLAIN QUERY PLAN shows how SQLite will run a query. In the sample, 10,000 orders belong to 500 customers. Before the index, the plan says that the table is scanned. After the index, the plan says that it searches using the index idx_orders_customer.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer INTEGER, total INTEGER);
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 10000)
INSERT INTO orders SELECT i, i % 500, i % 97 FROM n;
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer = 42;
CREATE INDEX idx_orders_customer ON orders(customer);
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer = 42;
` }],
        ['A transaction is all or nothing', [
          'A transfer of money has two steps: add to one account and subtract from another. If the program stops between them, money appears or vanishes. A transaction groups the steps. If any step fails, all steps are undone. Many databases promise four properties for this, called ACID: atomic, consistent, isolated and durable.',
          'In the sample, Sara sends 200 to Ali, which works. Then Ali tries to send 900 to Sara. The first update succeeds, but the second would put Ali below zero, and the CHECK rule refuses it. The with block rolls back the first update as well. Both accounts end with 300, and the second call reports that it was refused.',
        ], { lang: 'python', code: `
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE account (name TEXT PRIMARY KEY, balance INTEGER CHECK (balance >= 0))")
db.executemany("INSERT INTO account VALUES (?, ?)", [("sara", 500), ("ali", 100)])
db.commit()

def transfer(src, dst, amount):
    try:
        with db:
            db.execute("UPDATE account SET balance = balance + ? WHERE name = ?", (amount, dst))
            db.execute("UPDATE account SET balance = balance - ? WHERE name = ?", (amount, src))
        return "ok"
    except sqlite3.IntegrityError:
        return "refused"

print(transfer("sara", "ali", 200), transfer("ali", "sara", 900))
print(db.execute("SELECT name, balance FROM account ORDER BY name").fetchall())
` }],
        ['Never build queries from text', [
          'If you build a query by joining a user\'s text into it, the user can change the query. This is SQL injection, and it is one of the oldest and most damaging web flaws. The input x\' OR \'1\'=\'1 turns "the user with this name" into "every user".',
          'The sample runs on invented data. The unsafe query returns both rows, and the query with a parameter returns none, because the parameter is always treated as a value, never as code. The rule is simple. Write the query with question marks or named placeholders, and pass the values separately.',
        ], { lang: 'python', code: `
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (name TEXT, secret TEXT)")
db.executemany("INSERT INTO users VALUES (?, ?)", [("sara", "s1"), ("ali", "s2")])
name = "x' OR '1'='1"
unsafe = db.execute("SELECT name FROM users WHERE name = '" + name + "'").fetchall()
safe = db.execute("SELECT name FROM users WHERE name = ?", (name,)).fetchall()
print(len(unsafe), len(safe))
` }],
        ['Design for change', [
          'Store each fact once. If the course title is written in every enrolment, one correction must touch hundreds of rows, and one will be missed. Put it in the course table and refer to it by id. This is normalisation. Do not take it to the extreme. A reporting table that repeats values on purpose is fine if you know why.',
          'Change the schema with migrations, which are small numbered scripts that are kept in Git and applied in order. Test them on a copy of real-sized data before production. Adding a column is easy. Changing the type of a column on a table with 50 million rows may lock it for a long time.',
        ]],
      ],
      example: 'A shop added an index on a column that was updated on every page view. The queries became faster, but the writes slowed so much that the site timed out in the evening, and the team removed the index.',
      resources: {
        'owasp-cheatsheets': 'Look for the cheat sheet on query parameterization, and compare its examples with the injection sample above.',
        'owasp-top10': 'Find the entry about injection and read how it is described.',
        'system-design': 'Look for the part on databases, and note the differences between relational and other stores.',
      },
      exercises: [
        ['Create the two tables of this lesson, add a third table for teachers with a foreign key from course, and write a query that shows the title and teacher of each course.', 'The query returns one row for each course, and an insert with a wrong teacher id is refused.', 'Use PRAGMA foreign_keys = ON in SQLite.'],
        ['Fill a table with 100,000 rows and time a query without and with an index. Print the plan each time.', 'The plan changes from a scan to a search, and the time falls clearly.', 'Use time.perf_counter around the call.'],
        ['Write the transfer function again with a bug: do the two updates without a transaction and stop after the first. Show that money is lost, then repair it.', 'The sum of all balances is wrong in the broken version and constant in the repaired one.', 'Raise an exception between the two updates.'],
      ],
      tools: ['python', 'dbeaver', 'postgresql'],
      otherTools: ['SQLite (comes with Python)'],
      skills: ['SQL', 'Schema design', 'Transactions', 'Injection prevention'],
      quiz: [
        { q: 'A table holds 100,000 orders. A query needs the orders of one customer, and each customer has 50 orders. About how many rows does a scan read, compared with an index lookup that returns the matching rows?', n: 100000, calc: '100000', why: 'A scan reads every row, so 100,000. An index goes straight to the 50 matching rows. That is the reason for indexes on columns used in WHERE.' },
        { q: 'A transfer subtracts from one account and then the server crashes before it adds to the other. What protects the data?', a: ['Doing both updates in one transaction, so that a crash undoes the first', 'Subtracting after the addition, so the order is safer', 'Running the transfer twice and comparing the results'], why: 'A transaction is all or nothing. Changing the order only moves the problem, and repetition could duplicate the transfer.' },
        { q: 'What does the average of the marks 80, 60 and NULL give in SQL?', n: 70, calc: '(80 + 60) / 2', why: 'AVG ignores NULL. So it divides by the 2 known marks, not by 3, and the result is 70.' },
        { q: 'A search box builds the query as "SELECT * FROM books WHERE title = \'" + text + "\'". What is the repair?', a: ['Use a placeholder in the query and pass the text as a parameter', 'Remove the quotation marks from the text before it is joined', 'Allow only users who are logged in to use the box'], why: 'A parameter is never treated as code. Removing characters is unreliable, and a login does not stop a logged-in user from attacking.' },
        { q: 'Why can an index on a column that changes on every request hurt?', a: ['Each write must also update the index, so writes become slower', 'Indexes make all reads slower on small tables', 'The database refuses to update indexed columns'], why: 'An index is a second structure that must be kept in step. For columns that change often, the cost of writing can outweigh the gain in reading.' },
      ],
      projects: ['booking-api'],
      completion: ['You have designed three linked tables with constraints and written a join with a group', 'You showed with a query plan that an index changes the search', 'You scored at least 70% in the assessment'],
      bridge: 'Data is stored safely now, and the next step is to offer it to other programs in a form that does not break when you change it.',
      replaces: ['software-engineering-m4'],
    },
    {
      key: 'http-apis',
      title: 'Design a clear HTTP API',
      why: 'An API is a promise to other programmers, and a badly designed one keeps causing support work for years after the code is finished.',
      hours: 8,
      after: ['sql-databases'],
      objectives: ['Model resources and choose methods and status codes for them', 'Validate input and return errors that tell the client what to fix', 'Make a retried request safe with an idempotency key', 'Change an API without breaking existing clients'],
      topics: ['Resources and methods', 'Status codes', 'Validation', 'Idempotency', 'Pagination', 'Versioning'],
      terms: {
        'API': 'The set of operations that a program offers to other programs.',
        'HTTP method': 'The verb of a request, such as GET to read and POST to create.',
        'Status code': 'A three-digit number in the reply that says whether the request worked, such as 201 or 404.',
        'Idempotent': 'Describes an operation that has the same effect when you repeat it as when you do it once.',
        'Pagination': 'Returning a long list in pages instead of all at once.',
        'Contract': 'The agreed shape of requests and replies that clients rely on.',
      },
      lesson: [
        ['Resources, methods and codes', [
          'Think in nouns. A booking system has rooms and bookings. A URL names one of them, such as /rooms/3. The method says what to do: GET reads, POST creates, PUT replaces, DELETE removes. The reply carries a status code. 200 means success, 201 means created, 400 means the request is wrong, 404 means not found, 409 means a conflict, and 500 means that the server failed.',
          'The code is part of the contract. A client that receives 200 with an error text inside breaks, because it checks the code first. Use 4xx when the client can fix the request, and 5xx when the server has a problem. Never send 500 for bad input.',
        ]],
        ['A handler you can test', [
          'The sample is a small service in TypeScript. TypeScript adds types to JavaScript, and the checker finds mistakes before the program runs. The function handle takes a method, a path and a body, and returns a status and a body. Because it needs no network, a test can call it directly.',
          'It validates the input. A room needs a text name and a whole number of seats, at least 1. Otherwise the reply is 400 with a message that says what to fix. A created room gets the code 201 and its id. Reading an unknown id gives 404, not an empty 200. The output has four lines, one for each call.',
        ], { lang: 'typescript', code: `
type Reply = { status: number; body: unknown };
const rooms = new Map<number, { id: number; name: string; seats: number }>();
let nextId = 1;

function handle(method: string, path: string, body?: any): Reply {
  if (method === "POST" && path === "/rooms") {
    if (typeof body?.name !== "string" || !Number.isInteger(body?.seats) || body.seats < 1) {
      return { status: 400, body: { error: "name must be text, seats a whole number from 1" } };
    }
    const room = { id: nextId++, name: body.name, seats: body.seats };
    rooms.set(room.id, room);
    return { status: 201, body: room };
  }
  const match = path.match(/^\\/rooms\\/(\\d+)$/);
  if (method === "GET" && match) {
    const room = rooms.get(Number(match[1]));
    return room ? { status: 200, body: room } : { status: 404, body: { error: "room not found" } };
  }
  return { status: 404, body: { error: "unknown path" } };
}

const calls: [string, string, any?][] = [
  ["POST", "/rooms", { name: "Lab 1", seats: 30 }],
  ["POST", "/rooms", { name: "Lab 2", seats: 0 }],
  ["GET", "/rooms/1"],
  ["GET", "/rooms/9"],
];
for (const [m, p, b] of calls) console.log(m, p, JSON.stringify(handle(m, p, b)));
` }],
        ['Safe retries', [
          'Networks fail in the middle. A phone sends "book seat 5", loses the connection and does not know whether the server received it. The app will try again. If the request is a plain POST, the seat may be booked twice, or the second try may fail with a conflict although the first one worked.',
          'The cure is an idempotency key. The client creates a unique key for each intended action and sends it with the request. The server stores the reply under this key. A repeated request with the same key returns the stored reply and does nothing new. In the sample, the second call repeats the key k1 and gets the stored reply. A new key k2 for the same seat gets 409, and the number of booked seats stays 1. GET, PUT and DELETE are idempotent by definition, and POST is not.',
        ], { lang: 'typescript', code: `
const replies = new Map<string, string>();
const booked = new Set<number>();

function book(key: string, seat: number): string {
  const earlier = replies.get(key);
  if (earlier) return earlier;
  const reply = booked.has(seat) ? "409 seat taken" : "201 booked";
  booked.add(seat);
  replies.set(key, reply);
  return reply;
}

console.log(book("k1", 5), "|", book("k1", 5), "|", book("k2", 5), "|", booked.size);
` }],
        ['Long lists and changes over time', [
          'A list of 2 million bookings cannot go out in one reply. Return a page, for example 50 items, and a way to get the next one. A cursor, which is a marker for the last item that was sent, is stable when new items arrive. A page number is simple, but the pages shift when items are added.',
          'Clients that you do not control will use your API for years. Adding a field is safe. Removing or renaming a field, or changing its meaning, breaks them. Announce the change, offer the new form next to the old one, put a version in the path or in a header, and remove the old form only when the logs show that nobody uses it.',
        ]],
        ['Write the contract down', [
          'Describe each endpoint with an example request and reply, and list the error codes. A format such as OpenAPI turns this description into documentation and into checks for the server. Write the contract first, show it to a client developer, and only then code. Errors found in a document cost minutes, and errors found in a released API cost months.',
        ]],
      ],
      example: 'A mobile team renamed a field from "name" to "fullName" in a reply. Older versions of the app, which users had not updated, showed empty names for weeks, because the server had no versions.',
      resources: {
        'typescript-handbook': 'Read the part about everyday types, and compare the types in the sample with what you read.',
        'mdn-learn': 'Look for the part on how the web works and on HTTP, to see requests and replies in the browser tools.',
        'twelve-factor': 'Look at the points about configuration and about treating other services as attached resources, because they shape how an API is deployed.',
      },
      exercises: [
        ['Add a DELETE /rooms/{id} call to the handler. Decide what it returns for a room that does not exist, and write down why.', 'Your four calls give 204 or 200 for a delete, and 404 or 204 for the repeat. The reason is written down.', 'Think about whether a repeated DELETE should be an error.'],
        ['Design the API of a library: books, members and loans. List the URLs, methods and status codes for five operations, with one example of a request and a reply.', 'Each operation has a method, a path, a code for success and at least one code for failure.', 'Use nouns in the paths.'],
        ['Write down a change to your API that removes a field. List the steps by which you would deliver it to old clients without breaking them.', 'The list has at least four steps and a date for each.', 'Include a way to measure that nobody uses the old field.'],
      ],
      tools: ['nodejs', 'postman', 'vscode'],
      skills: ['API design', 'Input validation', 'Idempotency', 'TypeScript basics'],
      quiz: [
        { q: 'A client asks for /rooms/9, and there is no such room. Which reply is the right one?', a: ['404 with a message that the room was not found', '200 with an empty body, because the request worked', '500, because the server could not find it'], why: 'The request was well formed, but the resource does not exist. A 200 hides the problem, and 500 would mean a failure of the server.' },
        { q: 'A phone retries "book seat 5" three times after a network error, each with the same idempotency key. How many seats are booked, if the server works correctly?', n: 1, calc: '1', why: 'The first request books the seat. The repeats find the key and return the stored reply without a new booking.' },
        { q: 'What does this program print?', lang: 'typescript', code: `
const pageSize = 50;
const total = 2_000_000;
console.log(Math.ceil(total / pageSize));`, prints: true, a: ['40000', '4000', '400000'], why: '2,000,000 divided by 50 is 40,000 pages. This is one reason to use a cursor, so that clients need not count pages.' },
        { q: 'You want to rename a field in a reply that mobile apps in the field use. What is the safe approach?', a: ['Return both fields for a while, announce the change and remove the old one later', 'Rename it now and update the server and the app together', 'Rename it and send status 400 to old apps, so that users update'], why: 'Old apps cannot change at once. Both fields together give them time, and logs show when the old one can go.' },
        { q: 'Which method is not idempotent by definition?', a: ['POST that creates a new booking each time it is sent', 'PUT that replaces a room with a full description', 'DELETE that removes a room by its id'], why: 'Sending a POST twice can create two bookings. PUT and DELETE leave the same state after the first and after the second call.' },
      ],
      projects: ['booking-api'],
      completion: ['You have written the contract for an API with at least five operations and their codes', 'You made a booking operation safe for retries', 'You scored at least 70% in the assessment'],
      bridge: 'You can now build one program that stores data and offers it to others, and the next level asks how such programs are structured so that they can grow.',
      replaces: ['software-engineering-m4'],
    },
  ],
  projects: [
    {
      key: 'refactor-rescue', title: 'Rescue an old program with tests and small steps', hours: 12,
      problem: 'Every programmer has an old program that works but that nobody wants to touch. You take such a program, pin down its behaviour with tests, and improve its structure in small committed steps, without changing the results. A reader of your history must be able to see each step.',
      useCase: 'Most professional work is the change of existing code, and this skill decides whether a team can still add features to a ten-year-old system.',
      skills: ['Refactoring', 'Characterization tests', 'Git history', 'Code smells'],
      tools: ['python', 'git', 'vscode'],
      otherTools: [],
      materials: 'Your own statement-ledger project from Level 1, or another program of 100 to 250 lines that you wrote at least a month ago. If you have none, write a deliberately untidy invoice program of about 120 lines with single-letter names, a long function and copied code. No downloads are needed.',
      requires: ['clean-refactor', 'test-design', 'git-history'],
      steps: [
        ['List the smells', 'Read the whole program and write a list of at least 8 problems: unclear names, magic numbers, functions longer than 30 lines, copied blocks, mixed jobs. Number them and rank them by the damage that they do.'],
        ['Choose inputs for the safety net', 'Prepare at least 12 inputs, including empty input, a border value and one bad record. Run the old program on each and save the outputs in files.'],
        ['Write the characterization tests', 'Write a test file that runs the program on the 12 inputs and compares the results with the saved ones. All tests must pass before the first change. Commit them as the first commit.'],
        ['Rename and name the numbers', 'Rename the variables and functions that confuse, and give names to magic numbers. Run the tests after each rename, and make a commit for each group of renames.'],
        ['Split the long functions', 'Cut each function that does more than one job into parts of at most 20 lines. Each part gets a name that says its job. Commit after each cut.'],
        ['Remove duplicated code', 'Find each block that stands twice or more. Replace the copies with one function, and check that a change of rule now needs one edit only.'],
        ['Fix one bug in a separate step', 'If a characterization test recorded a wrong result, change the expected value deliberately in its own commit with a message that explains the bug. Do not mix this with structure changes.'],
        ['Write the before and after note', 'Count the lines of the longest function, the number of duplicated blocks and the number of tests before and after. Write half a page that describes what became easier.'],
      ],
      deliverables: ['The repository with at least 12 small commits that each keep the tests green', 'The test file with at least 12 characterization tests', 'The list of smells with a mark for each one that was fixed', 'The half page before and after note with numbers'],
      expected: 'The program gives identical results on all 12 inputs before and after, except for the one bug that you fixed on purpose. The longest function becomes at most 20 lines, and each repeated rule stands in one place.',
      rubric: [
        ['Safety net', 25, 'At least 12 tests, all green before the first change, with a border value and a bad record'],
        ['Small safe steps', 25, 'At least 12 commits, each green, none that mixes structure and behaviour'],
        ['Quality of the result', 25, 'Clear names, no function over 20 lines, no copied blocks, named constants'],
        ['Bug handled apart', 10, 'A recorded wrong result is repaired in its own commit with an explanation'],
        ['Reflection', 15, 'The note gives numbers before and after and says honestly what is still unclear'],
      ],
      mistakes: ['Starting to change code before the tests exist. Reset to the last green commit and write the tests first', 'Fixing a bug in the middle of a refactoring step. Then a red test has two possible causes, so separate them', 'Making one huge commit at the end. History should show each idea, so use git add -p to split a large change', 'Choosing inputs that all follow the normal path. Add empty input, a border and a broken record'],
      extensions: ['Add type hints to the public functions and check them with a type checker', 'Write a property test for one function with Hypothesis and let it search for a case that you did not expect'],
      documentation: 'A README note that lists the old smells, the order of the refactoring and the command that runs the tests. Name the commit where the tests became green.',
      portfolio: 'Show the history. A page with the first and the last version of the worst function next to each other is more convincing than any statement.',
      interview: 'Tell how you decided what to change first, how you knew that nothing broke, and what you left alone on purpose.',
      safety: 'Do not refactor code that belongs to an employer or a client without their permission, and do not put it into a public repository.',
    },
    {
      key: 'code-review-clinic', title: 'Run a code review clinic with real changes', hours: 8,
      problem: 'You learn to review by doing it. You read merged changes of a public project to practise on, then you review a partner\'s change and let your own be reviewed, and finally you write down what you learned about giving and taking feedback.',
      useCase: 'Reviews are how teams keep quality and share knowledge, and a good reviewer is valued more than a fast typist.',
      skills: ['Code review', 'Feedback', 'Reading unfamiliar code', 'Pull requests'],
      tools: ['git', 'vscode'],
      otherTools: ['A GitHub account'],
      materials: 'Five small merged pull requests (under 150 changed lines) from a public open source project in a language that you know, found by browsing the closed pull requests with the label for beginners. A partner who also takes part. Nothing is posted on the public project.',
      requires: ['debug-review', 'git-teams', 'clean-refactor'],
      steps: [
        ['Make a checklist', 'Write a checklist of 10 questions that you ask in each review, for example: does the change do what the description says, is the empty case handled, is there a test, can the name be understood. Take ideas from the Google guide on reviewing.'],
        ['Review five public changes', 'For each of the five merged pull requests, read the description, then the tests, then the code. Write the comments that you would give, at least 3 each, in a file. Do not post them.'],
        ['Compare with the real review', 'Open the real discussion of each pull request. Mark which of your comments the reviewers also made, and which of theirs you missed. Count both numbers.'],
        ['Prepare your own change', 'Each partner prepares a pull request of 50 to 150 lines in a small shared practice repository: a feature with a test. The description says what, why and how it was tested.'],
        ['Review the partner\'s change', 'Write at least 6 comments with the place, the problem and a suggestion. Mark each as must or taste. Include at least one thing that you found good.'],
        ['Answer the review', 'Answer each comment with a change or a reason. Push the changes, and ask the reviewer to look again. Merge when both agree.'],
        ['Write the retrospective', 'Write one page: what you missed in the public reviews, what surprised you in your own review, and three rules for your future reviews.'],
      ],
      deliverables: ['The checklist of 10 questions', 'The file with comments on five public changes and the comparison with the real reviews', 'The practice repository with two merged pull requests and their discussions', 'The one page retrospective'],
      expected: 'You find that most of your first comments are about style, while the experienced reviewers ask about missing cases and tests. By the last pull request, your comments name behaviour, and the retrospective lists the change.',
      rubric: [
        ['Quality of the comments', 30, 'Each comment names place, problem and suggestion, marks must or taste, and speaks about the code'],
        ['Comparison with real reviews', 20, 'Counts of matched and missed points, with a reason for each miss'],
        ['Your own pull request', 20, 'The description answers what, why and how tested, and the change has a test'],
        ['Handling feedback', 15, 'Every comment is answered with a change or a reason, in a polite tone'],
        ['Retrospective', 15, 'Three concrete rules for future reviews, drawn from the exercise'],
      ],
      mistakes: ['Writing comments about the person, such as "you always forget". Rewrite them to describe the code', 'Reviewing style that a formatter can fix. Use a tool, and spend your attention on behaviour and tests', 'Posting comments on a public project as practice. That wastes the time of the maintainers, so keep your notes private', 'Approving a change that you did not run. Check out the branch and run the tests at least once'],
      extensions: ['Add a pre-merge check to the practice repository that runs the tests on each pull request', 'Review a pull request in a language that you know less well, and write down what makes it harder'],
      documentation: 'Keep the checklist in the practice repository as a file, so that reviewers can use it for later changes.',
      portfolio: 'Show the checklist, one review with the answers, and the retrospective. It proves that you can work with others on code.',
      interview: 'Describe a review comment that you got and how it changed your code, and a comment that you gave and why you phrased it that way.',
      safety: 'Read public repositories only. Do not post practice comments on real projects, and do not copy private code of an employer into the practice repository.',
    },
    {
      key: 'booking-api', title: 'Build and test a booking service that never double-books', hours: 30,
      problem: 'A coaching centre sells seats in classes of at most 30 students, and today the staff use a paper register and two phones. You build a small service with a database and an HTTP interface where students book and cancel seats. Two requests for the last seat must never both succeed, and a retried request must not book twice.',
      useCase: 'Ticketing, clinic appointments and exam registration all share this problem: limited places, many requests at once, and unreliable networks.',
      skills: ['API design', 'SQL', 'Transactions', 'Integration tests', 'Idempotency'],
      tools: ['python', 'git', 'vscode', 'postman'],
      otherTools: ['SQLite (comes with Python)', 'Flask or FastAPI (free Python packages)'],
      materials: 'Python with Flask or FastAPI, SQLite, and pytest. All are free. Invented classes and students only, and at least 5 classes and 60 students in the test data that your script generates. No real names or phone numbers.',
      requires: ['test-design', 'sql-databases', 'http-apis', 'debug-review'],
      steps: [
        ['Write the contract', 'Write a document with the stories and the API: classes, students and bookings, with paths, methods, example bodies and status codes. Include 201, 400, 404 and 409. Ask one person to read it.'],
        ['Design the schema', 'Write the tables for class, student and booking with primary keys, foreign keys and a unique constraint on student and class together. Put capacity in the class table. Write the schema as a numbered migration file.'],
        ['Build the booking rule in one transaction', 'Write the function that counts the bookings of a class and inserts a new one inside one transaction. It refuses with a clear error when the class is full. Test it with the last seat.'],
        ['Add the HTTP layer', 'Expose the operations with Flask or FastAPI. Validate all input and return errors in one JSON shape with a message. No raw SQL text may be built from request values.'],
        ['Make requests safe to repeat', 'Add an idempotency key header to the booking call. Store the reply under the key, and return it for a repeated request. Test that three identical requests create one booking.'],
        ['Test the race for the last seat', 'Write a test that starts at least 20 threads that all book the last seat of a class. Exactly one must succeed, and the others must get 409. Repair the code until this holds in 50 repeated runs.'],
        ['Add listing with pages', 'Add a list of bookings with a cursor and a page size of at most 50. Test it with 120 bookings, and check that no booking appears twice or is missed.'],
        ['Check the whole service', 'Write at least 25 tests in total, with fakes where time matters. Add the output of the plan of your most used query and one index that you can justify. Write a README with the commands.'],
      ],
      deliverables: ['The contract document and the migration file', 'The service with at least 25 passing tests, including the race test', 'The README with commands, the error format and the decision about the index', 'A Postman collection or a script with 8 example calls'],
      expected: 'With 20 simultaneous requests for the last seat, exactly one gets 201 and the other 19 get 409. A repeated request with the same key returns the same reply, and the database holds one booking. The list shows every booking once, in order, across pages.',
      rubric: [
        ['Correctness under concurrency', 25, 'The race test passes in 50 runs, and no class ever has more bookings than seats'],
        ['API contract', 20, 'The documented codes and bodies match the real replies, and errors share one shape'],
        ['Database design', 20, 'Constraints enforce the rules, there is a migration, and the index choice is backed by a plan'],
        ['Tests', 20, 'At least 25 tests of three kinds, independent of each other and fast'],
        ['Safety and repeat requests', 15, 'Parameters in all queries, no secrets in logs, and idempotency keys work'],
      ],
      mistakes: ['Checking the free seats in one query and inserting in another without a transaction. Two requests can both see one free seat', 'Returning 200 with an error text inside. Clients check the code, so use 400, 404 and 409', 'Using the real clock in tests for cancellation deadlines. Pass a fake clock', 'Letting tests share one database file. Create a fresh in-memory database for each test'],
      extensions: ['Add a waiting list that promotes the first student when a seat is cancelled', 'Add a second version of the booking reply and keep the old one working for clients that have not changed'],
      documentation: 'The README holds the contract, how to run the service and the tests, and a short section on the rule against double booking and the test that proves it.',
      portfolio: 'Show the race test and its result first. It proves that you understand concurrency problems at the level of the database.',
      interview: 'Explain how the transaction and the unique constraint together prevent double booking, and what would go wrong if you checked and inserted in two steps.',
      safety: 'Use invented persons only. Do not run the service on a public address with real data, and do not store phone numbers or identity numbers.',
    },
  ],
};
