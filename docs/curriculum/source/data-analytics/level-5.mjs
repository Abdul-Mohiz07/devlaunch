export default {
  goal: 'You can turn an analysis into a decision, keep the data behind it trustworthy and private, and give other people numbers that mean the same thing for everybody.',
  modules: [
    {
      key: 'decision-memo',
      title: 'Write the one-page decision memo',
      why: 'An analysis changes nothing until a person with authority reads it and chooses; the memo is the product, not the workbook.',
      hours: 4,
      objectives: ['Open with the decision and the recommendation, not with the method', 'Give one number with its range and its limits', 'Name what you did not check', 'Cut every chart that does not support the decision'],
      terms: {
        'Decision memo': 'A single page that states a choice, the evidence for it and the risk.',
        'Range': 'The lowest and highest value that the data still allows for a number.',
        'Caveat': 'A known weakness of the data or the method that the reader must keep in mind.',
        'Recommendation': 'The action you suggest, stated so that someone can say yes or no to it.',
      },
      lesson: [
        ['Start with the decision', [
          'A manager has five minutes. The first line must say what she can choose and what you advise: "Keep the Saturday shift in the east shop; cut it in the west shop." The method comes last, for those who want to check you.',
          'Write the decision as a sentence with a verb. "Analysis of weekend sales" is a topic. "Close the west shop on Saturdays" is a decision, and the reader knows at once whether the page concerns her.',
        ]],
        ['A number needs a range', [
          'One figure looks more certain than it is. The program takes eight Saturdays of sales in the west shop and states the average with a rough range that comes from the spread of those weeks. A reader who sees "between 380 and 540" asks for more weeks. A reader who sees "460" stops asking.',
          'Put the range next to the number in the same sentence, and say in words what would change your advice. If the lower end is still above the cost of opening, the range supports the advice.',
        ], { lang: 'python', code: `
import statistics as st
saturday = [410, 455, 520, 380, 470, 440, 530, 445]   # sales in the west shop, per Saturday
mean = st.mean(saturday)
half = 1.96 * st.stdev(saturday) / len(saturday) ** 0.5
print(f"average {mean:.0f}, range {mean - half:.0f} to {mean + half:.0f}")
cost = 400
print("range stays above the cost of opening:", mean - half > cost)
` }],
        ['Say what you did not check', [
          'A short list of limits makes the memo more credible. Write three kinds: data you did not have, such as foot traffic; assumptions you made, such as no holiday in the period; and questions that need a test, not more analysis.',
          'Then cut. Every chart must answer a question the reader would ask. A chart that only shows you worked hard goes to the appendix, and the appendix is a separate page.',
        ]],
      ],
      example: 'An analyst sends a 12-slide deck about weekend sales and hears nothing for two weeks. She rewrites it as one page with the decision first, a range and three limits, and the owner answers the same day.',
      exercises: [
        ['Take any analysis you made earlier and write its first sentence as a decision with a verb. Then write the range of its main number next to it.', 'The first sentence names a choice a person can accept or refuse, and the number has a range in the same sentence.'],
        ['List three things you did not check in that analysis, one of each kind: missing data, an assumption, a question that needs a test.', 'Each item is specific enough that another person could check it.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Decision memos', 'Communicating uncertainty'],
      quiz: [
        { q: 'Where does the recommendation stand in a decision memo?', a: ['In the first lines, before any method', 'At the end, after all the charts', 'In an appendix for interested readers'], why: 'The reader may stop after a few lines, so the recommendation must be there.' },
        { q: 'Eight Saturdays have an average of 456 and a half-width of 40 for the range. What is the lower end of the range?', n: 416, tol: 0.5, calc: '456 - 40', why: 'The lower end is the average minus the half-width: 456 - 40 = 416.' },
        { q: 'A chart does not help any decision on the page. What do you do with it?', a: ['Move it to a separate appendix page', 'Keep it in the memo to show effort', 'Shrink it until nobody notices it'], why: 'The memo has room only for evidence that supports the decision; the rest can wait in an appendix.' },
      ],
      completion: ['You can state a decision, its main number with a range, and three limits on one page', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'quality-and-privacy',
      title: 'Check data quality and protect people in the data',
      why: 'One wrong join or one leaked name can cost more than a month of good analysis, so checks and privacy rules belong into the routine.',
      hours: 4,
      objectives: ['Write quality rules for completeness, uniqueness, validity and freshness', 'Run the rules on every refresh and list the failures', 'Replace direct identifiers by pseudonyms', 'Hide groups that are too small to be anonymous'],
      terms: {
        'Data quality rule': 'A test that a column or table must pass, such as "the order id is never empty".',
        'Pseudonym': 'A code that replaces a name or a number, so rows can still be linked without showing the person.',
        'Small-group suppression': 'Hiding a figure when the group behind it has too few members to be anonymous.',
        'Data owner': 'The person who decides who may use a data set and for what.',
      },
      lesson: [
        ['Rules that run every time', [
          'Four questions cover most faults. Is the value there? Is it unique where it must be? Is it valid, for example a date in the past? Is it fresh? Write each as a small test and run all of them after every refresh.',
          'The program applies four rules to a few order rows and prints each failure with its row. A report that silently shows wrong numbers is worse than a report that says "refresh failed".',
        ], { lang: 'python', code: `
from datetime import date
orders = [
    {"id": 1, "customer": "A17", "date": date(2026, 3, 2), "amount": 120},
    {"id": 2, "customer": None,  "date": date(2026, 3, 3), "amount": 80},
    {"id": 2, "customer": "B04", "date": date(2027, 1, 1), "amount": -5},
]
seen = set()
for r in orders:
    if r["customer"] is None: print(r["id"], "customer is empty")
    if r["id"] in seen: print(r["id"], "id appears twice")
    seen.add(r["id"])
    if r["date"] > date(2026, 12, 31): print(r["id"], "date lies in the future")
    if r["amount"] < 0: print(r["id"], "amount is negative")
` }],
        ['Protect the people behind the rows', [
          'Analysts often need to link rows for one customer but not to know who she is. Replace the phone number by a code made with a secret salt and a hash. The same number gives the same code, and nobody can turn the code back into the number without the salt.',
          'The salt is kept apart from the data, in the place where access is controlled. A hash without a salt can be guessed for phone numbers, because there are too few possible values.',
        ], { lang: 'python', code: `
import hashlib
SALT = b"keep-this-outside-the-data"
def pseudonym(phone):
    return hashlib.sha256(SALT + phone.encode()).hexdigest()[:10]
print(pseudonym("0300-1234567"), pseudonym("0300-1234567") == pseudonym("0300-1234567"))
` }],
        ['Small groups give people away', [
          'A table of "average salary by department and age band" may contain a cell with one person. Everybody who knows that person can read the salary. Many organisations hide any cell with fewer than five people.',
          'Name an owner for each data set. The owner decides who may see it, and the analyst asks before using it for a new purpose.',
        ]],
      ],
      example: 'A report shows 4,100 orders, but the refresh read the same file twice. A uniqueness rule on the order id stops the refresh and the analyst fixes the file before anybody sees the wrong total.',
      exercises: [
        ['Write four quality rules for a table you know, one of each kind, and run them in a small script or a spreadsheet formula.', 'Every rule prints or marks its failures with the row, and you have run all four.'],
        ['Take a table with a department column and a salary column and mark every department with fewer than five people.', 'Small departments are marked and their salaries are not shown in the final table.'],
      ],
      tools: ['python', 'postgresql'],
      skills: ['Data quality rules', 'Pseudonymisation'],
      quiz: [
        { q: 'A refresh loads the same order file twice. Which rule finds it first?', a: ['Uniqueness of the order id', 'Freshness of the load date', 'Validity of the amount column'], why: 'Every order id would appear twice, so a uniqueness test on that column fails at once.' },
        { q: 'Why add a secret salt before hashing phone numbers?', a: ['Phone numbers can be guessed and hashed, so the salt blocks that', 'The hash would otherwise be too long to store', 'The salt makes the code readable for analysts'], why: 'There are so few possible numbers that an attacker can hash them all; a secret salt makes that useless.' },
        { q: 'A group has 3 people and the rule hides groups below 5. Is the average of that group shown?', a: ['No, it is hidden', 'Yes, because averages are safe', 'Yes, if the name is removed'], why: 'With three people, others can often work out one person\'s value, so the cell is hidden.' },
      ],
      completion: ['You ran quality rules on a table and listed the failures', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'shared-metrics',
      title: 'Define metrics once for everybody',
      why: 'When sales, marketing and finance each count "active customers" in their own way, meetings are spent on whose number is right instead of what to do.',
      hours: 4,
      objectives: ['Write a metric definition with formula, filters, grain and owner', 'Show how two plausible definitions give different numbers', 'Keep one definition in one place and version it', 'Explain the definition to a non-technical user'],
      terms: {
        'Metric definition': 'The exact rule for a number: what is counted, over which period, with which filters.',
        'Grain': 'The level of detail of one row, such as one order or one customer per month.',
        'Metric dictionary': 'A shared list of metrics with their definitions and owners.',
        'Self-service analytics': 'Business users answer their own questions from agreed data and metrics.',
      },
      lesson: [
        ['Two honest numbers for one name', [
          'Marketing says an active customer bought in the last 30 days. Finance says it is any customer with a paid order in the calendar month. Both are reasonable, and they differ by hundreds of customers on some days.',
          'The program defines both on the same small order table in SQLite and prints the two counts. Only a written definition decides which one a dashboard shows.',
        ], { lang: 'python', code: `
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("create table orders(customer text, day text)")
rows = [("a","2026-03-02"),("a","2026-03-28"),("b","2026-02-20"),("c","2026-03-10"),("d","2026-02-27")]
db.executemany("insert into orders values (?,?)", rows)
q30 = "select count(distinct customer) from orders where day > date('2026-03-31','-30 day')"
last30 = db.execute(q30).fetchone()[0]
month = db.execute("select count(distinct customer) from orders where day >= '2026-03-01'").fetchone()[0]
print("last 30 days:", last30, "| calendar month:", month)
` }],
        ['One home, one version', [
          'Write each metric as an entry: name, plain-language meaning, formula, filters, grain, owner and the date of the last change. Keep the entry in one place that every dashboard reads, such as a shared view or a measure in the model.',
          'When the definition changes, add a new version with a date and tell the people who use it. Old reports then keep their meaning, and new ones are clearly marked.',
        ]],
        ['Let others ask their own questions', [
          'Self-service works when users can pick from agreed metrics and agreed dimensions, and cannot invent their own join. Give them a short guide with three example questions and the common traps, such as double counting after a join.',
          'The analyst then spends time on new questions and on checking, not on re-exporting the same table every Monday.',
        ]],
      ],
      example: 'A company holds a weekly meeting where marketing and finance report different customer counts. A metric dictionary with a single "active customer" definition ends the argument, and the meeting turns to what to do about the drop.',
      exercises: [
        ['Choose a metric from your own work and write its entry: meaning, formula, filters, grain, owner and date.', 'Another person can compute the same number from your entry without asking you.'],
        ['Invent a second reasonable definition for the same metric and compute both on a small table.', 'You can name the rows on which the two definitions disagree.'],
      ],
      tools: ['python', 'powerbi'],
      skills: ['Metric definitions', 'Self-service analytics'],
      quiz: [
        { q: 'Orders: customer a on 2 and 28 March, b on 20 Feb, c on 10 March, d on 27 Feb. How many different customers bought in March?', n: 2, tol: 0, calc: 'len({"a","c"})', why: 'Only a and c have an order in March, so there are 2 different customers.' },
        { q: 'What does the grain of a table say?', a: ['What one row stands for', 'How many rows the table has', 'Which column is the primary key'], why: 'The grain is the level of detail of one row, such as one order or one customer per month.' },
        { q: 'A metric definition changes. What is the safest way?', a: ['Add a dated new version and tell the users', 'Overwrite the old definition quietly', 'Let every dashboard keep its own copy'], why: 'Old reports then keep their meaning, and users know which version a new report uses.' },
      ],
      completion: ['You wrote a complete metric entry that another person can reproduce', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      key: 'analytics-capstone',
      title: 'A decision pack for a small business',
      hours: 14,
      problem: 'A small chain of four shops has two years of order data and cannot decide which shop to expand and which one to close. You deliver a decision pack that the owner can act on.',
      useCase: 'Analysts in retail, services and small companies are hired to turn messy order tables into one clear recommendation.',
      skills: ['SQL', 'Quality checks', 'Metric definitions', 'Decision memo'],
      tools: ['postgresql', 'powerbi', 'python'],
      materials: 'Order data for four shops, from a public retail data set or one you invent with at least 20,000 rows, and a database or spreadsheet to hold it.',
      steps: [
        ['Write the question', 'Write the decision the owner must take in one sentence and list the three numbers that would change your advice.'],
        ['Check the data', 'Run completeness, uniqueness, validity and freshness rules on the order table and write down every failure and what you did about it.'],
        ['Define the metrics', 'Write a metric entry for revenue, margin and active customers, with formula, filters, grain and owner.'],
        ['Analyse by shop', 'Compare the shops by month with SQL, and look at the seasonal pattern before you compare totals.'],
        ['Build the dashboard', 'Build a one-page dashboard that shows the three numbers and a ranking of the shops, with a clear title for each chart.'],
        ['Write the memo', 'Write the one-page decision memo: decision first, main number with range, three limits and the next test.'],
      ],
      deliverables: ['The cleaned data and the quality report', 'The metric dictionary', 'A one-page dashboard', 'The decision memo'],
      expected: 'The memo gives a recommendation with a range, and a reader who has not seen your work can repeat the main number from the metric dictionary.',
      rubric: [['Data quality is checked and failures are explained', 25, 'All four kinds of rule are run and every failure has an answer.'], ['Metrics are defined once and clearly', 20, 'Each metric has formula, filters, grain and owner.'], ['The analysis is correct and shows seasonality', 25, 'Numbers can be reproduced and months are compared fairly.'], ['The memo supports a decision', 30, 'A clear recommendation with a range and limits fits on one page.']],
      mistakes: ['Comparing a full year of one shop with part of a year of another', 'Showing a single number without any range', 'Leaving duplicated order rows in the data'],
      extensions: ['Add a forecast for the next quarter with a stated range'],
      documentation: 'Explain each rule, definition and filter in a README next to the data, so a colleague can run it again.',
      portfolio: 'Publish the memo, the dashboard screenshot and the metric dictionary with an invented or public data set.',
      interview: 'Be ready to explain why you chose your main number, what its range means and what would make you change your advice.',
    },
  ],
};
