export default {
  goal: 'Study how users move through steps and come back over time, judge differences and experiments with their uncertainty, and produce a simple seasonal forecast with a measured error.',
  modules: [
    {
      key: 'funnel-cohort',
      title: 'Measure a funnel and the retention of cohorts',
      why: 'Marketing and product teams ask where people drop out and whether new users come back, and both questions need counts of distinct users with a clear definition.',
      hours: 8,
      after: ['sql-windows', 'kpi-definitions'],
      objectives: ['Count distinct users per step of a funnel and calculate step and overall conversion', 'Define a cohort and build a retention table with SQL', 'Read a retention table, including incomplete cohorts', 'State the definition of retention that a report uses'],
      topics: ['Funnel steps', 'Distinct users', 'Step and overall conversion', 'Cohorts', 'Retention table', 'Definitions of retention'],
      terms: {
        'Funnel': 'A series of steps that a user should take, such as visit, sign up, add to cart and buy, with the number of users at each step.',
        'Conversion rate': 'The share of users at one step who reach the next step, or the last step.',
        'Cohort': 'A group of users who share a start, such as the month in which they signed up.',
        'Retention': 'The share of a cohort that is active again in a later period.',
        'Churn': 'The share of users who stop being active, which is 100% minus retention.',
        'Attribution': 'The rule that decides which channel or campaign gets credit for a conversion.',
      },
      lesson: [
        ['A funnel counts people, not events', [
          'A shop has 1,000 visitors in a week. Of them, 300 sign up, 120 add something to the cart, and 45 buy. These are counts of distinct users per step. A visitor who opens the cart ten times counts once. If you count events, you get a conversion above 100% for some steps, and the funnel is meaningless.',
          'The code builds the four groups so that each one is a subset of the one before. The step conversion rates are 30.0%, 40.0% and 37.5%. The overall conversion is 4.5%. Both views matter. The overall figure tells how well the whole site works, and the step figures tell where a change would help.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(3)
visit = np.arange(1000)
signup = rng.choice(visit, 300, replace=False)
cart = rng.choice(signup, 120, replace=False)
buy = rng.choice(cart, 45, replace=False)
steps = [("visit", visit), ("signup", signup), ("cart", cart), ("buy", buy)]
for (a, x), (b, y) in zip(steps, steps[1:]):
    print(a, "->", b, len(x), len(y), round(100 * len(y) / len(x), 1))
print("overall", round(100 * len(buy) / len(visit), 1))
` }],
        ['Where is the leak, and is it real?', [
          'The largest relative loss is between visit and signup, since only 30% continue. The largest loss in people is also there, 700 of 1,000. That does not mean that this step is the one to fix. Many visitors have no interest at all, and no page could convert them. Compare with an earlier week, with another channel, or with a similar site before you judge a step.',
          'Split the funnel by a segment such as device or source. If mobile users convert at 3% and desktop users at 8%, the mobile checkout is a candidate for a closer look. Add the counts, because a rate from 40 users is weak. Also define the time window: users who signed up on Monday and bought on Friday are in or out depending on whether the window is one day or seven.',
        ]],
        ['Define the cohort and the activity', [
          'A cohort is a group that started at the same time, usually in the month of the first purchase or the sign-up. Define two things in writing. First, the event that starts the cohort. Second, the event that counts as being active in a later month, such as any order or any login. Without these, two analysts will build two tables.',
          'The tables below hold twelve users. Six signed up in January and six in February. The activity table has one row for each user and each month in which the user was active. A user who is active in January and March but not in February is still part of the cohort, and counts as active in March.',
        ]],
        ['The retention table in SQL', [
          'Join users to their activity, group by cohort and month, and count distinct users. Divide by the size of the cohort to get a percentage. In January, all six users are active by definition. In February, three of the six come back, which is 50.0%. In March, again three, but they are not all the same users, since user 5 returned after a gap.',
          'The February cohort has only two months of data. Its first month is 100%, and the second is 50.0%. Never compare the latest month of a young cohort with the same age of an older cohort without saying how old each is. Read the table along the age of the cohort, and not along the calendar.',
        ], { lang: 'sql', code: `
CREATE TABLE users (user_id INTEGER, cohort TEXT);
INSERT INTO users VALUES (1,'2026-01'),(2,'2026-01'),(3,'2026-01'),(4,'2026-01'),(5,'2026-01'),
 (6,'2026-01'),(7,'2026-02'),(8,'2026-02'),(9,'2026-02'),(10,'2026-02'),(11,'2026-02'),(12,'2026-02');
CREATE TABLE activity (user_id INTEGER, month TEXT);
INSERT INTO activity VALUES (1,'2026-01'),(1,'2026-02'),(1,'2026-03'),(2,'2026-01'),(2,'2026-02'),
 (3,'2026-01'),(4,'2026-01'),(4,'2026-02'),(4,'2026-03'),(5,'2026-01'),(5,'2026-03'),(6,'2026-01'),
 (7,'2026-02'),(7,'2026-03'),(8,'2026-02'),(9,'2026-02'),(9,'2026-03'),(10,'2026-02'),
 (11,'2026-02'),(11,'2026-03'),(12,'2026-02');
SELECT u.cohort, a.month, COUNT(DISTINCT a.user_id) AS active,
  ROUND(100.0 * COUNT(DISTINCT a.user_id) /
  (SELECT COUNT(*) FROM users x WHERE x.cohort = u.cohort), 1) AS retention
FROM users u JOIN activity a ON a.user_id = u.user_id
GROUP BY u.cohort, a.month ORDER BY u.cohort, a.month;
` }],
        ['Which retention do you mean?', [
          'There are two common definitions. Classic retention counts users who are active in exactly month N. Rolling retention counts users who are active in month N or later. For the January cohort in February, classic retention is 3 of 6, or 50.0%. Rolling retention is 4 of 6, or 66.7%, because user 5 skipped February but came back in March.',
          'Both are valid, and they answer different questions. Classic shows how many are active in a given month, and rolling shows how many are lost for good. Write the definition under the table. Report small cohorts with counts, and draw the table as a heat map with the age of the cohort in the columns. A flat curve after the first drop shows a loyal core. A curve that keeps falling shows a product that people leave.',
        ]],
      ],
      example: 'A subscription app saw retention of the newest cohort fall from 40% to 30%. The newest cohort was only three weeks old, and the older ones were compared at the age of three months.',
      resources: {
        'seaborn-docs': 'Look up the heat map example and draw your retention table with the age of the cohort in the columns.',
        'ocw-analytics-edge': 'Look for the parts that use data to support a business decision. Choose one and name the funnel or the cohort that you would build.',
      },
      exercises: [
        ['Run the funnel code with your own counts, for example 2,000 visitors, 500 signups, 150 carts and 60 purchases. Calculate the step and the overall rates by hand and compare.', 'The step rates are 25.0%, 30.0% and 40.0%, and the overall rate is 3.0%.'],
        ['Write two sentences about the funnel of this lesson: one for a manager and one for the owner of the checkout page. Use numbers with their base.', 'Each sentence names a step and says how many users it concerns.'],
        ['Create the users and activity tables in SQLite and reproduce the retention table. Add a column with the cohort size.', 'The January cohort shows 6, 3 and 3 active users, and the February cohort shows 6 and 3.'],
        ['Calculate the rolling retention for the January cohort in February and in March, from the table of activity.', 'You get 4 of 6 in February and 3 of 6 in March, which is 66.7% and 50.0%.', 'A user counts if active in that month or any later month.'],
      ],
      tools: ['python', 'dbeaver'],
      otherTools: ['SQLite (a free database that is one file)'],
      skills: ['Funnel analysis', 'Cohort retention', 'Defining metrics'],
      quiz: [
        { q: 'A funnel has 1,000 visitors, 300 signups, 120 carts and 45 purchases. What is the overall conversion from visit to purchase in percent?', n: 4.5, tol: 0.01, unit: '%', calc: '45 / 1000 * 100', why: '45 divided by 1,000 is 0.045, so 4.5%.' },
        { q: 'Of 300 signups, 120 add to the cart. What is the step conversion in percent?', n: 40, tol: 0.01, unit: '%', calc: '120 / 300 * 100', why: 'The base of a step rate is the users at the step before it, not the visitors, so 120 of 300 gives 40%.' },
        { q: 'A funnel report shows 140% conversion from cart to checkout. What is the most likely cause?', a: ['Events were counted, not distinct users', 'Checkout works better than the cart', 'The funnel needs more visitors'], why: 'A user who starts checkout three times creates three events. Counting distinct users keeps each step a subset of the one before.' },
        { q: 'The January cohort has 6 users, and 3 are active in February. What is the classic retention in percent?', n: 50, tol: 0.01, unit: '%', calc: '3 / 6 * 100', why: 'Three of six is 50%. The cohort size is the base, and this does not change when users return later.' },
        { q: 'The newest cohort shows a retention of 30% in its first month after signup. The older cohorts show 40% at the age of three months. What do you conclude?', a: ['Nothing yet, because the ages are different and need to be compared at the same age', 'The product has become worse, because 30% is below 40%', 'The older cohorts were more loyal by nature, and nothing can change'], why: 'Retention usually falls with age. Compare cohorts at the same age, and say how old each one is.' },
      ],
      projects: ['funnel-cohort'],
      completion: ['You count distinct users in every funnel', 'You write the definition of retention under every table', 'You scored at least 70% in the assessment'],
      bridge: 'You can now find a gap between groups or between cohorts, and the next question is whether the gap is larger than chance.',
      replaces: [],
    },
    {
      key: 'compare-groups',
      title: 'Judge a difference with its margin of error',
      why: 'Managers act on small differences between shops, campaigns and months, and most of those can be explained by chance or by a mix of groups.',
      hours: 8,
      after: ['spread', 'funnel-cohort'],
      objectives: ['Put an interval around a rate and a difference', 'Use a bootstrap interval for a median difference', 'Recognize a reversal caused by group mix', 'Separate a difference that is real from one that matters'],
      topics: ['Interval of a rate', 'Difference of rates', 'Bootstrap', 'Simpson\'s paradox', 'Many slices', 'Practical size'],
      terms: {
        'Margin of error': 'The distance from an estimate to the end of its interval, such as plus or minus 4.5 percentage points.',
        'Confidence interval': 'A range built so that a method like it covers the true value in about 95 of 100 repeated samples.',
        'Statistically significant': 'A difference that would be unusual if there were no real difference, by a rule fixed beforehand.',
        'Practical size': 'How large a difference is in business terms, such as rupees or minutes, whatever its p-value.',
        'Simpson\'s paradox': 'A reversal where a trend in every group disappears or flips when the groups are added together.',
        'Segment': 'A part of the data defined by an attribute, such as device, city or customer type.',
      },
      lesson: [
        ['How far can a rate be off?', [
          'A promotion mail went to 40 customers, and 12 bought. That is 30%. A second mail went to 400 customers, and 120 bought, also 30%. The rates are the same, but the evidence is not. For a rate p from n cases, the standard error is the square root of p times (1 - p) divided by n. A 95% interval is the rate plus or minus 1.96 standard errors.',
          'For 12 of 40, the interval runs from 15.8% to 44.2%. For 120 of 400, it runs from 25.5% to 34.5%. The first campaign could have a true rate of 20% or of 40%. This formula is an approximation that works when there are enough successes and failures, say at least ten of each.',
        ], { lang: 'python', code: `
for x, n in ((12, 40), (120, 400)):
    p = x / n
    se = (p * (1 - p) / n) ** 0.5
    print(x, n, round(100 * (p - 1.96 * se), 1), round(100 * (p + 1.96 * se), 1))
` }],
        ['A difference needs its own interval', [
          'To compare two depots, put an interval around the difference. Depot A has a median delivery time of 34 minutes in 14 deliveries, depot B has 40.5 minutes in 14 deliveries. B looks 6.5 minutes slower. A bootstrap draws deliveries again, with repeats, from each depot many times, and calculates the difference of medians each time.',
          'The middle 95% of these differences runs from -5.5 to 20.5 minutes. The interval contains zero, so B could be slower by 20 minutes or faster by 5. With 14 deliveries per depot the data cannot tell. The honest sentence is: "B looks slower, but the sample is too small to say, and a month of data would settle it."',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(5)
a = np.array([22, 25, 27, 28, 30, 31, 33, 35, 38, 41, 44, 47, 52, 58])
b = np.array([26, 29, 31, 33, 35, 36, 39, 42, 45, 49, 54, 60, 68, 95])
diffs = [np.median(rng.choice(b, len(b))) - np.median(rng.choice(a, len(a))) for _ in range(5000)]
print(np.median(b) - np.median(a), np.percentile(diffs, [2.5, 97.5]))
` }],
        ['The mix can reverse the story', [
          'A shop tests a new page against the old one. On desktop, the old page converts 30% and the new one 32%. On mobile, the old page converts 10% and the new one 11%. The new page wins in both groups. Yet over all visitors, the old page converts 16.0% and the new one only 13.1%.',
          'How can this happen? The new page was shown to only 100 desktop visitors and 900 mobile visitors, while the old page was shown to 300 desktop and 700 mobile visitors. Mobile converts less, and the new page had more mobile traffic. This is Simpson\'s paradox. The comparison is only fair when the groups have the same mix, as when the page is shown at random. If the mix differs, compare within the segment, or weight the segments.',
        ], { lang: 'python', code: `
import pandas as pd
df = pd.DataFrame({"page": ["old", "old", "new", "new"], "device": ["desktop", "mobile"] * 2,
    "visitors": [300, 700, 100, 900], "buyers": [90, 70, 32, 99]})
df["rate"] = (100 * df["buyers"] / df["visitors"]).round(1)
print(df.to_string(index=False))
total = df.groupby("page")[["visitors", "buyers"]].sum()
print((100 * total["buyers"] / total["visitors"]).round(1).to_string())
` }],
        ['Many slices, and what a result is worth', [
          'If you cut the data by city, device, hour and product, you create hundreds of small groups, and some will differ from the rest by chance alone. With 20 slices at the usual limit of 5%, you expect about one false alarm. Write down the slices that you plan to look at before you look. Treat other findings as ideas to test on new data.',
          'Last, ask whether a difference matters. A gain of 0.1 percentage points in conversion is statistically clear with two million visitors, and may be worth less than the cost of the change. A gain of 3 points from a pilot with 60 customers may be worth a bigger test. Translate each difference into rupees or minutes per month, and show the interval in the same units.',
        ]],
      ],
      example: 'A regional manager praised a store because its customer rating had risen by 0.4 points. The rating came from 11 reviews, and the interval around it covered values both above and below last year.',
      resources: {
        'openintro-stats': 'Read the parts on confidence intervals for a proportion and for a difference of two proportions. Check one example by code.',
        'think-stats': 'Read the chapter on estimation and hypothesis testing by resampling, and run the code for one example.',
      },
      exercises: [
        ['Calculate by hand and by code the 95% interval for 30 buyers out of 150 mails. Then calculate it for 300 out of 1,500.', 'Both rates are 20.0%. The first interval is about 13.6% to 26.4%, and the second one is about 18.0% to 22.0%.'],
        ['Repeat the bootstrap of the lesson with 5,000 draws and a different seed. Then add 14 more deliveries per depot that you invent with the same pattern. Compare the two intervals.', 'The second interval is narrower, and its centre may move.'],
        ['Use the table of the lesson. Calculate the overall rates with a weighted average of the segment rates, using the same weights for both pages, such as 50% desktop and 50% mobile.', 'The old page gets 20.0% and the new page 21.5%, so the new page wins when the mix is the same.'],
        ['List five slices of your own data that you would look at before an analysis, and the one that you would add only after seeing a surprise. Explain how the two lists are used differently.', 'Your first list is written down beforehand, and the surprise is treated as an idea to be tested on new data.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: [],
      skills: ['Intervals', 'Bootstrap', 'Segment analysis', 'Practical significance'],
      quiz: [
        { q: '120 of 400 customers bought, which is 30%. What is the standard error of this rate in percentage points, to one decimal?', n: 2.3, tol: 0.1, unit: 'points', calc: '(0.3 * 0.7 / 400) ** 0.5 * 100', why: 'The standard error is the square root of 0.3 x 0.7 / 400, which is 0.0229, so about 2.3 points. The 95% margin is 1.96 times that.' },
        { q: 'The interval for a difference of median delivery times runs from -5.5 to 20.5 minutes. What do you say?', a: ['The data is consistent with no difference, so the depots cannot be told apart yet', 'Depot B is slower by 6.5 minutes, and that is certain', 'Depot B is faster, because the interval has a negative end'], why: 'An interval that contains zero means that a difference of zero is plausible. The sample size is too small for a clear answer.' },
        { q: 'A new page wins on desktop and on mobile, but loses overall. What is the most likely reason?', a: ['The two pages got a different mix of desktop and mobile visitors', 'The new page is broken for a small group of users', 'The conversion rate was calculated with too many decimals'], why: 'When the mix differs, the total is a weighted average with different weights. This is Simpson\'s paradox, and it is solved by comparing within segments.' },
        { q: 'The old page has 160 buyers out of 1,000 visitors, the new page has 131 out of 1,000. What is the overall conversion of the new page in percent?', n: 13.1, tol: 0.05, unit: '%', calc: '131 / 1000 * 100', why: '131 divided by 1,000 is 13.1%. The old page is at 16.0%, even though the new page wins in both segments.' },
        { q: 'You test 40 different slices of the data and find one with a "significant" difference at the 5% level. What do you do?', a: ['Treat it as an idea and test it again on new data', 'Report it as the main finding of the study', 'Remove the other 39 slices from the report'], why: 'With 40 slices, about two false alarms are expected. A finding from a search needs confirmation before it is used.' },
      ],
      projects: ['ab-readout'],
      completion: ['You show an interval or a count next to every difference', 'You check the mix of segments before you compare totals', 'You scored at least 70% in the assessment'],
      bridge: 'The cleanest way to avoid mix problems is to assign the groups at random, and that is what an experiment does, which needs its own care.',
      replaces: [],
    },
    {
      key: 'experiments',
      title: 'Read an A/B test and run experiments with stakeholders',
      why: 'Teams change pages and prices by test, and the analyst decides whether the result can be believed and what the team should do.',
      hours: 8,
      after: ['compare-groups'],
      objectives: ['Agree on the metric, the size of the change and the decision rule before the test', 'Check that the split of users is as planned', 'Read the result as a difference with an interval', 'Explain why stopping when it looks good is wrong'],
      topics: ['Test plan', 'Sample size rule of thumb', 'Sample ratio check', 'Reading the result', 'Peeking', 'Guardrail metrics'],
      terms: {
        'A/B test': 'An experiment in which users are assigned at random to the current version or to a changed version.',
        'Primary metric': 'The one number that decides the test, agreed before it starts.',
        'Guardrail metric': 'A number that must not get worse, such as the refund rate or the page load time.',
        'Sample ratio mismatch': 'A split of users that differs from the planned split by more than chance would explain, which points to a fault.',
        'Peeking': 'Looking at the result many times and stopping as soon as it looks good.',
        'Minimum detectable effect': 'The smallest change that the test is designed to find, and that the business cares about.',
      },
      lesson: [
        ['Write the plan before the test', [
          'A test plan fits on one page. It names the change, the group of users, the primary metric with its definition, the guardrail metrics, the smallest effect that matters, the planned number of users, the duration, and the rule for the decision. Everyone who can decide signs it, so nobody can move the goal after the result.',
          'Include what happens in each case. If the result is clearly positive, roll out. If it is clearly negative, stop. If the interval includes zero and the effect that matters, extend the test or accept that the change makes no visible difference. Write the plan in plain words, and give the people who decide an example of each outcome.',
        ]],
        ['How many users do you need?', [
          'A rough rule for a test of two proportions with 80% power and a 5% level is n = 16 x p x (1 - p) / d squared per group, where p is the current rate and d is the smallest difference that matters. For a rate of 5% and a difference of 0.5 points, that is 16 x 0.05 x 0.95 / 0.005 squared, which is 30,400 users per group.',
          'This is a rule of thumb for planning, and a statistician may use a more exact tool. The message is stable. Small effects on low rates need many users. If a shop has 2,000 visitors a week, a test of 0.5 points would take about 30 weeks in two groups. Then it is better to test a bigger change, or to choose a metric that is more frequent.',
        ]],
        ['Check the split, then read the result', [
          'Control and variant each got 10,000 visitors, as planned. Control had 500 buyers, which is 5.0%, and the variant had 560, which is 5.6%. The difference is 0.6 points, a relative gain of 12%. The standard error of the difference is 0.32 points, so the 95% interval runs from about -0.02 to +1.22 points.',
          'The test is on the edge. The p-value is 0.058, and the interval contains zero by a hair. The right sentence is: "The variant is probably better. The gain could be anywhere between nothing and 1.2 points, and a longer test would narrow it." A yes or no hides this. Show the interval and the size of the cost of waiting.',
        ], { lang: 'python', code: `
from math import sqrt
from scipy.stats import norm
n1 = n2 = 10000
x1, x2 = 500, 560
p1, p2 = x1 / n1, x2 / n2
se = sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
diff = p2 - p1
print(round(100 * diff, 2), round(100 * (diff - 1.96 * se), 2), round(100 * (diff + 1.96 * se), 2))
pooled = (x1 + x2) / (n1 + n2)
z = diff / sqrt(pooled * (1 - pooled) * 2 / n1)
print(round(z, 2), round(2 * (1 - norm.cdf(z)), 3))
` }],
        ['Is the split what you planned?', [
          'Before you read the result, check the number of users in each group. If the plan was 50 to 50 and the data shows 10,000 and 10,600, that looks small but is not. A chi-square test gives a value of 17.5, and a chance split would show such a gap only about 3 times in 100,000. This is a sample ratio mismatch.',
          'It means that something in the assignment or the logging is broken, for example the variant crashes for some browsers, so that these users are never counted. A result from such a test cannot be trusted, however good it looks. Report the mismatch, find the cause with the engineers, and rerun the test.',
        ], { lang: 'python', code: `
from scipy.stats import chisquare
observed = [10000, 10600]
stat, p = chisquare(observed)
print(round(stat, 1), p < 0.001)
` }],
        ['Peeking and stakeholders', [
          'Many teams look at the result every day and stop when the p-value drops below 0.05. This inflates the false alarms. In a simulation of 2,000 tests in which both groups are identical, a single look at the end finds a "winner" in 4.7% of the tests. If you stop at the first of ten looks that shows 5%, a winner appears in 19.7% of them.',
          'So fix the duration in advance and read the result at the end, or use a method that is built for repeated looks. Talk with the stakeholders in plain language. Explain that a test is a bet with known odds, show the interval, and discuss the cost of each mistake. Check the guardrails, such as refunds and page speed, before you recommend a roll-out.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(11)
sims, n, looks = 2000, 2000, 10
a = rng.random((sims, n)) < 0.05
b = rng.random((sims, n)) < 0.05
any_hit = np.zeros(sims, dtype=bool)
for k in range(1, looks + 1):
    m = n * k // looks
    pa, pb = a[:, :m].mean(1), b[:, :m].mean(1)
    pool = (pa + pb) / 2
    z = np.abs(pb - pa) / np.sqrt(pool * (1 - pool) * 2 / m)
    any_hit |= z > 1.96
    if k == looks:
        print("final look only:", round(float((z > 1.96).mean()) * 100, 1))
print("any of ten looks:", round(float(any_hit.mean()) * 100, 1))
` }],
      ],
      example: 'A team stopped a test on day 4 because the variant was "significant" and rolled it out. After a month, the conversion was back at the old level, and the logs showed that the test had also run during a holiday sale.',
      resources: {
        'causal-brave': 'Read the opening chapters on why randomization helps. Note how the book separates a difference from a cause.',
        'openstax-statistics': 'Read the parts on hypothesis tests for two proportions. Compare the formula with the code of this lesson.',
      },
      exercises: [
        ['Write a one-page test plan for a change of your choice, for example a shorter checkout form. Fill in every item named in the lesson.', 'A colleague can say what the primary metric is and which result leads to a roll-out.'],
        ['Use the rule of thumb to calculate the users per group for a current rate of 10% and a smallest effect of 1 point.', 'You get 16 x 0.10 x 0.90 / 0.01 squared = 14,400 per group.'],
        ['Run the code of the lesson with 500 of 10,000 against 580 of 10,000. State the interval and your recommendation in two sentences.', 'The difference is 0.8 points, and the interval starts above zero, so the sentence says that the variant is better by a margin of about 0.2 to 1.4 points.', 'Use the same formula for the standard error.'],
        ['Run the peeking simulation with 5 looks and then with 20 looks. Describe how the share of false winners changes.', 'The share rises with the number of looks, and the final-look-only value stays near 5%.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: [],
      skills: ['Reading A/B tests', 'Test planning', 'Experiment communication'],
      quiz: [
        { q: 'A test has a current rate of 5% and the smallest effect that matters is 0.5 points. By the rule n = 16 x p x (1 - p) / d squared, how many users does each group need?', n: 30400, tol: 100, unit: 'users', calc: '16 * 0.05 * 0.95 / 0.005 ** 2', why: '16 x 0.05 x 0.95 = 0.76, and d squared is 0.000025. So 0.76 / 0.000025 is 30,400 per group.' },
        { q: 'Control has 500 buyers of 10,000 and the variant has 560 of 10,000. What is the difference in percentage points?', n: 0.6, tol: 0.01, unit: 'points', calc: '(560 - 500) / 10000 * 100', why: '5.6% minus 5.0% is 0.6 percentage points. As a relative change it is 12%.' },
        { q: 'The plan said 50 to 50, and the data has 10,000 and 10,600 users. What do you do?', a: ['Report a sample ratio mismatch and look for the cause before reading the result', 'Read the result, since 600 users are a small difference', 'Delete 600 random users from the larger group and go on'], why: 'The gap is much larger than chance explains. Deleting users hides the fault, and the result of a broken test is not safe.' },
        { q: 'The interval for the gain of a variant runs from -0.02 to +1.22 points. Which sentence is the most honest?', a: ['The variant is probably better, but the gain could be close to nothing, and more data would narrow it', 'The variant did not work, because the interval includes zero', 'The variant wins by 0.6 points, which is certain'], why: 'The interval shows what is plausible. It sits almost entirely above zero, so a clear no is as wrong as a clear yes.' },
        { q: 'Why is it wrong to stop a test on the first day when the p-value is below 0.05?', a: ['Repeated looks raise the chance of a false winner far above 5%', 'The test runs faster when it is stopped early', 'The p-value is only valid for tests that run at least a year'], why: 'Each look is a new chance for a random swing to cross the line. With ten looks, about one in five identical groups gives a false winner.' },
      ],
      projects: ['ab-readout', 'seasonal-forecast'],
      completion: ['You write a test plan before you read any data', 'You report a result as an interval with a recommendation', 'You scored at least 70% in the assessment'],
      bridge: 'Tests answer a question about one change, while the plan for staff and stock needs an estimate of what demand will be, and demand has a seasonal shape.',
      replaces: [],
    },
    {
      key: 'seasonal-forecast',
      title: 'Find seasonality and make a simple forecast with a measured error',
      why: 'Staff, stock and cash plans need a number for next month, and a simple seasonal forecast that is tested on past data beats a guess.',
      hours: 8,
      after: ['compare-groups', 'sql-windows'],
      objectives: ['Calculate seasonal indices and read a seasonal pattern', 'Build a naive and a seasonal naive forecast', 'Measure the error on months that were held back', 'Report a forecast as a range with its assumptions'],
      topics: ['Trend and season', 'Seasonal index', 'Naive forecasts', 'Holdout test', 'Mean absolute error', 'Ranges and assumptions'],
      terms: {
        'Seasonality': 'A pattern that repeats at a fixed interval, such as high sales every December.',
        'Trend': 'The long movement of a series upward or downward, apart from the seasonal pattern.',
        'Seasonal index': 'The average of a month divided by the overall average, so 1.30 means 30% above an average month.',
        'Naive forecast': 'A forecast that repeats the last known value.',
        'Holdout': 'The last months of the data, which you keep out of the forecast to test it afterwards.',
        'Mean absolute error': 'The average of the sizes of the errors, in the unit of the data.',
      },
      lesson: [
        ['Look for a pattern before a model', [
          'The series has 36 monthly sales figures for three years of a shop that sells winter goods. Plot it, with the year as colour and the month on the horizontal axis. If the lines run in parallel, with a peak in November and December and a low in February, the pattern is seasonal. If each line is higher than the one before it, there is a trend.',
          'A tool such as a forecast needs this reading first. Check for events that break the pattern: a promotion, a shop closure, a change in the product range. Mark such months, and decide whether to keep them. A forecast based on a month with a closure learns a false pattern.',
        ]],
        ['Seasonal indices', [
          'A seasonal index says how much a calendar month differs from the average. Calculate the average of each month over the years, and divide it by the average of all months. The result for the sample data runs from 0.69 in February to 1.59 in December, with 1.31 for November. A December is therefore about 59% above an average month.',
          'Use the indices to read the data and to compare. A fall of 10% from November to January is normal, and the indices give the normal size. When a month differs a lot from the index for its place, you have something to explain. The indices are only a summary of the years that you used, so say how many years you have.',
        ], { lang: 'python', code: `
import numpy as np
y = np.array([101, 89, 103, 106, 134, 146, 136, 134, 121, 132, 175, 208,
              108, 97, 118, 129, 140, 151, 152, 139, 136, 149, 189, 233,
              115, 114, 136, 133, 141, 160, 170, 157, 149, 166, 205, 253])
index = y.reshape(3, 12).mean(axis=0) / y.mean()
print(np.round(index, 2))
` }],
        ['Simple forecasts to beat', [
          'Test a forecast against a simple rival. The naive forecast repeats the last value. The seasonal naive forecast uses the value of the same month last year. A third method corrects the seasonal naive one for growth: multiply last year\'s value by the ratio of this year\'s months so far to the same months last year.',
          'Keep the last six months back. Train on the first 30 months. The six held-back values are 170, 157, 149, 166, 205 and 253. The naive forecast repeats 160 and is wrong by 28.0 on average. The seasonal naive forecast, with the values of last year, is wrong by 17.0. The seasonal forecast with a growth factor of 1.075 is wrong by 4.7.',
        ], { lang: 'python', code: `
import numpy as np
y = np.array([101, 89, 103, 106, 134, 146, 136, 134, 121, 132, 175, 208,
              108, 97, 118, 129, 140, 151, 152, 139, 136, 149, 189, 233,
              115, 114, 136, 133, 141, 160, 170, 157, 149, 166, 205, 253])
train, test = y[:30], y[30:]
naive = np.repeat(train[-1], 6)
seasonal = y[18:24]
growth = train[24:30].sum() / train[12:18].sum()
scaled = np.round(seasonal * growth)
for name, f in (("naive", naive), ("seasonal", seasonal), ("scaled", scaled)):
    print(name, round(float(np.abs(test - f).mean()), 1))
print(round(float(growth), 3))
` }],
        ['Measure the error honestly', [
          'The mean absolute error is the average size of the miss, in the unit of the data. An error of 4.7 on a monthly level of about 190 is about 2.5%. Report both, and compare the methods on the same held-back months. A method that wins on six months may win by luck, so use several periods if you have the data.',
          'Never judge a forecast by how well it fits the past. A method that has seen the data always fits it. Judge it on months that it has not seen. Use the past errors to give a range. If a typical miss is 5 on a level of 190, then "between 180 and 200" is a more honest plan than one exact number.',
        ]],
        ['Use the forecast in a plan', [
          'Write the assumptions next to the number: no change in the product range, no promotion, the same opening hours. A forecast is conditional on these. If a promotion is planned, add its effect from past promotions and show it as a separate line, so that the manager can remove it.',
          'Review the forecast every month. Put the forecast and the actual side by side, and watch whether the errors are all in one direction. If you are always too low, the growth is stronger than you assumed. This is also the point to stop. Anything beyond a seasonal method with growth, such as machine learning with many inputs, is the field of the data scientist.',
        ]],
      ],
      example: 'A bakery chain planned flour orders on last month\'s sales. A seasonal forecast tested on the last six months cut the typical miss from 18% to 6%, and the waste at the end of the festival month fell.',
      resources: {
        'fpp-python': 'Read the chapters on simple forecasting methods and on evaluating forecast accuracy. Reproduce the naive and seasonal naive methods on your own data.',
      },
      exercises: [
        ['Use the 36 values of the lesson. Calculate the seasonal indices with a spreadsheet or with code and name the three highest months.', 'December is 1.59, November is 1.31, and June and July are about 1.05.'],
        ['Hold back the last six months and forecast them with the naive and the seasonal naive method. Calculate the mean absolute error of each.', 'You get 28.0 for the naive method and 17.0 for the seasonal naive method.'],
        ['Add the growth factor to the seasonal forecast. State the factor and the new error.', 'The factor is 1.075 and the error is 4.7.', 'The factor is the sum of months 25 to 30 divided by the sum of months 13 to 18.'],
        ['Write the forecast for the next three months as a range, with the assumptions listed. Give the error that you used for the range.', 'Each month has a low and a high value, and the assumptions are written next to them.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['A spreadsheet program'],
      skills: ['Seasonality', 'Forecast testing', 'Planning ranges'],
      quiz: [
        { q: 'The held-back values are 170, 157, 149, 166, 205 and 253. A naive forecast repeats 160. What is the mean absolute error, to one decimal?', n: 28, tol: 0.1, unit: '', calc: '(abs(170-160) + abs(157-160) + abs(149-160) + abs(166-160) + abs(205-160) + abs(253-160)) / 6', why: 'The misses are 10, 3, 11, 6, 45 and 93. They add up to 168, and 168 divided by 6 is 28.0.' },
        { q: 'December has a seasonal index of 1.59. What does it say?', a: ['December sells on average 59% more than an average month', 'December sells 1.59 items more than other months', 'December is the 1.59th best month of the year'], why: 'An index is a ratio to the average month. A value of 1.59 means 59% above it.' },
        { q: 'Why do you test a forecast on months that were held back?', a: ['A method always fits the months it has seen, and the test shows how it does on new months', 'The held-back months are easier to forecast', 'Spreadsheet programs need a separate sheet for a test'], why: 'A good fit on past data says little about the future. The holdout imitates the real use, in which the future is not known.' },
        { q: 'The first six months of this year add up to 799 and the same six months of last year to 743. What is the growth factor, to three decimals?', n: 1.075, tol: 0.001, unit: '', calc: '799 / 743', why: '799 divided by 743 is 1.0754. Last year\'s values are multiplied by it to carry the growth into the forecast.' },
        { q: 'A forecast of 190 has a typical error of about 5. What is the best way to give it to a planner?', a: ['As a range of roughly 180 to 200 with the assumptions', 'As the exact value 190, since this is the best guess', 'As a range from 0 to 400, so that it cannot be wrong'], why: 'A narrow range based on the measured error is honest and still useful. A huge range is true but gives the planner nothing to use.' },
      ],
      projects: ['seasonal-forecast'],
      completion: ['You test every forecast on held-back months', 'You give a range and the assumptions next to a forecast', 'You scored at least 70% in the assessment'],
      bridge: 'You can now describe, compare and forecast, and the last level asks whether people can trust your numbers, protect the data, and use your work without you.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'funnel-cohort', title: 'Study the funnel and retention of a subscription shop', hours: 24,
      problem: 'A small subscription shop for tea boxes has lost momentum. The owner thinks that "people sign up but do not stay". You build the funnel from visit to first payment and the retention table of the sign-up cohorts, split by acquisition channel, and say where the owner should look first.',
      useCase: 'Marketing and product analysts in subscription, app and e-commerce companies answer exactly this question every quarter, and they must also say which channel brings customers who stay.',
      skills: ['Funnel analysis', 'Cohort retention', 'SQL', 'Segmentation', 'Communication'], tools: ['python', 'dbeaver'], otherTools: ['SQLite (a free database that is one file)'],
      materials: 'You generate the data with a script and a fixed seed: 20,000 visits over 12 months with a channel (search, social, email, referral), 2,400 sign-ups, 1,300 first payments and monthly payment records until each customer cancels. Let channels differ, for example referral customers stay longer. Plant mistakes: 80 repeated payment rows, 25 payments before the sign-up date, and one month with no payment records.',
      requires: ['funnel-cohort', 'compare-groups', 'sql-windows'],
      steps: [
        ['Generate and describe the data', 'Write the generator and store the tables in SQLite. For each table state the grain and the key. Check the planted mistakes only after your own checks.'],
        ['Clean and reconcile', 'Remove repeated payment rows, list payments before sign-up and the month with no data, and decide how to handle each. Reconcile the number of sign-ups and payments with the control counts of the generator.'],
        ['Write the definitions', 'Write a definition sheet for the funnel steps, the time window to first payment, the cohort, and the retention. State classic or rolling retention, and why.'],
        ['Build the funnel', 'Count distinct users per step for all traffic and for each channel. Calculate step and overall rates with counts and 95% intervals for the overall rate of each channel.'],
        ['Build the retention table', 'Build the cohort table with SQL, with the cohort month in rows and the age in months in columns. Mark the cells of incomplete months. Draw it as a heat map.'],
        ['Compare the channels', 'Compare the retention at month 3 across channels with an interval for each. Check whether the mix of cohorts differs by channel, so that a comparison would be unfair.'],
        ['Check the claim', 'Write what the data says about the claim "people sign up but do not stay", with numbers and intervals, including the step where users are lost most.'],
        ['Write the brief', 'Write a one-page brief for the owner. Start with the answer, add the funnel, the heat map and one recommendation to test. State what the data cannot show.'],
      ],
      deliverables: ['The generator, the cleaning log and the SQL files', 'The definition sheet', 'The funnel with intervals and the retention heat map', 'The channel comparison', 'The one-page brief'],
      expected: 'The cleaned counts match the control counts. The funnel and retention tables are consistent with your definitions, incomplete cohorts are marked, and the channel comparison shows intervals. The brief names one step to examine first and one test to run.',
      rubric: [
        ['Data work and definitions', 25, 'Planted mistakes are found and counts reconcile, and every term is defined in writing'],
        ['Funnel and cohort tables', 25, 'Distinct users, same-age comparison and marked incomplete cells'],
        ['Uncertainty and fairness', 25, 'Intervals appear next to the rates, and the mix of cohorts is checked before channels are compared'],
        ['Brief', 25, 'The answer comes first, the recommendation is testable, and the limits of the data are stated'],
      ],
      mistakes: ['Counting events and not users in the funnel. Check that every step is a subset of the one before', 'Comparing the newest cohort with older ones at a different age. Compare at the same age and mark partial cells', 'Naming a channel the winner because of a small cohort. Show the count and the interval'],
      extensions: ['Add a rolling retention table and compare the two definitions', 'Estimate the revenue per customer by channel after six months and compare the channels in rupees'],
      documentation: 'Keep the generator seed, the cleaning log, the definition sheet and the SQL files in a folder, and write which definitions you changed and why.',
      portfolio: 'Show the heat map, the funnel with intervals and the brief. Explain in two sentences how you made the comparison between cohorts fair.',
      interview: 'Explain the difference between classic and rolling retention, and which one you would use for a monthly subscription.',
    },
    {
      key: 'ab-readout', title: 'Plan and read a checkout experiment with stakeholders', hours: 18,
      problem: 'An online shop wants to test a shorter checkout form. You write the test plan with the product manager, calculate the sample size, read a simulated result with all necessary checks, and write a recommendation that the manager can decide on.',
      useCase: 'Product and growth teams run many tests, and an analyst who can plan them, check them and explain them is trusted with the decisions.',
      skills: ['Experiment design', 'Sample size', 'Statistical reading', 'Stakeholder communication'], tools: ['python'], otherTools: ['A text editor or a document for the plan'],
      materials: 'No outside data is needed. You write a simulation that creates 60,000 users per group over 4 weeks with a base conversion of about 4%, a true lift that you choose and keep secret in a file, a mobile and a desktop segment, a refund flag and a page load time. Plant mistakes: a logging fault that drops 4% of variant users on one browser, and a promotion week.',
      requires: ['compare-groups', 'experiments'],
      steps: [
        ['Write the plan', 'Write a one-page plan with the change, the users, the primary metric, two guardrail metrics, the smallest effect of interest, the duration and the decision rule. Ask a classmate in the role of the product manager to challenge it.'],
        ['Calculate the sample size', 'Use the rule of thumb and, if you wish, an exact calculation. Compare the duration that follows with the traffic of the shop, and change the smallest effect or the duration if necessary. Write why.'],
        ['Simulate the test', 'Write the simulation with the secret effect, the two segments, the refund flag and the load time. Include the logging fault and the promotion week. Store the true settings in a separate file.'],
        ['Check the split', 'Count the users per group and per day, and test the split with a chi-square test. Find the fault by looking at browsers. Decide how to proceed, and write the decision.'],
        ['Read the result', 'Calculate the difference of the primary metric with a 95% interval, overall and per segment. Check the mix of the segments in both groups before you combine them.'],
        ['Check guardrails and the promotion', 'Compare the refund rate and the load time. Repeat the main result without the promotion week and note whether the conclusion changes.'],
        ['Simulate the peeking problem', 'Run your analysis as if you had looked after every week, and say what you would have decided after each week. Compare with the planned end.'],
        ['Write the recommendation', 'Write half a page for the product manager. Give the answer, the interval in rupees per month, the risks and the next step. Compare your claim with the secret true effect.'],
      ],
      deliverables: ['The test plan', 'The simulation code and the sample size note', 'The checks for split, segments, guardrails and promotion', 'The weekly peeking table', 'The recommendation and its comparison with the true effect'],
      expected: 'You detect the sample ratio mismatch and trace it to one browser, your interval covers the true effect after the repair or you explain why not, and the recommendation does not claim more than the interval allows.',
      rubric: [
        ['Plan', 20, 'All items are present, the decision rule is written down before the data, and a second person has challenged it'],
        ['Checks', 30, 'The split fault and the promotion week are found and handled, and the guardrails are compared'],
        ['Reading the result', 30, 'Intervals are used, segments are weighted fairly, and the claim matches the interval'],
        ['Communication', 20, 'The recommendation is clear, short, and states the risk of each choice'],
      ],
      mistakes: ['Reading the result before you check the split. A mismatch makes the result unsafe', 'Declaring a win because the point estimate is positive. Look at the interval', 'Changing the metric after seeing the data. The plan fixes the metric first'],
      extensions: ['Add a second variant and correct for the extra comparison', 'Estimate the cost of waiting another two weeks against the risk of a wrong decision'],
      documentation: 'Keep the plan with its date, the code, the secret settings, the checks and the recommendation in one folder.',
      portfolio: 'Show the plan and the recommendation, and write one paragraph on the fault that the check caught.',
      interview: 'Explain how you would tell a product manager that the test is inconclusive, and what you would offer instead.',
    },
    {
      key: 'seasonal-forecast', title: 'Forecast demand for a shop and plan the staff', hours: 20,
      problem: 'A chain of three clothing shops wants to plan staff hours for the next quarter. You study three years of monthly sales, find the seasonal pattern, build and test simple forecasts, and give the manager a range of staff hours for each month with the assumptions.',
      useCase: 'Retail and operations analysts forecast demand for staffing, stock and cash every quarter, and a tested simple method is the base for the plan.',
      skills: ['Seasonality', 'Forecast testing', 'Planning', 'Communication'], tools: ['python'], otherTools: ['A spreadsheet program'],
      materials: 'You generate the data with a script and a fixed seed: 3 shops, 36 months, a yearly pattern with a festival peak, a growth that differs by shop, and noise. Plant mistakes: one shop closed for renovation for 6 weeks, one month with a double-counted import, and one shop with only 30 months of history.',
      requires: ['seasonal-forecast', 'compare-groups', 'dashboard-design'],
      steps: [
        ['Generate and look', 'Write the generator and draw one line chart per shop with the year as colour. Mark the closure and the double count by eye before you check them.'],
        ['Repair the data', 'Fix the double-counted month, mark the closure months, and decide how to treat them in the pattern. Write each decision with its reason.'],
        ['Seasonal indices', 'Calculate the indices for each shop and compare them. Check whether the shops share the same pattern, and decide whether to use one index or three.'],
        ['Build three forecasts', 'Build the naive, the seasonal naive and the seasonal naive with a growth factor for each shop. Hold back the last six months for the test.'],
        ['Measure the errors', 'Calculate the mean absolute error and the error as a share of the level for each method and shop. Pick the method for each shop, and write why.'],
        ['Make the forecast and the range', 'Forecast the next three months for each shop. Build a range from the measured errors and list the assumptions, such as no promotion and the same opening hours.'],
        ['Translate into staff hours', 'Assume that one staff hour serves a fixed amount of sales that you state. Turn the forecast range into hours per month and shop, and show the low, mid and high case.'],
        ['Present and review', 'Make a one-page plan for the manager with a chart and the table of hours. Add a monthly review sheet that compares forecast with actual and records the miss.'],
      ],
      deliverables: ['The generator and the data repair log', 'The seasonal indices and the three forecasts per shop', 'The error table', 'The staff hours table with low, mid and high', 'The one-page plan and the review sheet'],
      expected: 'The growth-corrected seasonal method beats the naive one on each shop that has three years of data. The range comes from measured errors, and the plan lists assumptions. The shop with a short history is treated with a clear warning.',
      rubric: [
        ['Data repair', 20, 'Both mistakes and the short history are found and handled with a written reason'],
        ['Forecasts and tests', 30, 'Three methods are compared on a holdout, with errors in the same units'],
        ['Range and assumptions', 25, 'The range is based on measured error, and assumptions are written down'],
        ['Plan and review', 25, 'Hours are derived transparently, the one-page plan is readable, and the review sheet is usable'],
      ],
      mistakes: ['Judging the forecast by its fit to the past. Use only the held-back months for the error', 'Treating the closure months as normal. They lower the seasonal index, so mark or exclude them', 'Giving one exact number per month. Give a range from the errors'],
      extensions: ['Add a promotion effect from past promotions as a separate line', 'Compare your simple method with a moving average and with a simple smoothing method from the book'],
      documentation: 'Keep the data repair log, the code, the error table and the assumptions list together, with the date of each forecast.',
      portfolio: 'Show the line charts, the error table and the plan. State the method that won and the error that it made.',
      interview: 'Explain why a simple seasonal method is often a strong base, and what you would need before you used anything more complex.',
    },
  ],
};
