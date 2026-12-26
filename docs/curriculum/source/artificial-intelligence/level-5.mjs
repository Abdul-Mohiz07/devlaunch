export default {
  goal: 'Prove with numbers that an AI system works and when it does not, run it in production within cost and time limits, and state clearly where it must not be trusted.',
  modules: [
    {
      key: 'prove-it',
      title: 'Show with a test set that version B is really better',
      why: 'Teams ship changes because a demo looked better, and the one who can say how sure the numbers are decides what goes live.',
      hours: 14,
      after: ['evaluate-models', 'retrieval', 'agents-tools'],
      objectives: ['Build a fixed test set with cases, expected results and a grading rule', 'Put an interval around a pass rate with the bootstrap', 'Compare two versions on the same cases with a sign test', 'Explain why a model that grades another model needs its own checks'],
      topics: ['Test sets', 'Grading rules', 'Uncertainty of a pass rate', 'Bootstrap', 'Paired comparison', 'Model as judge', 'Regression tests'],
      terms: {
        'Test set': 'A fixed collection of cases with expected results that you run again for each version.',
        'Pass rate': 'The share of test cases that a version solves according to the grading rule.',
        'Bootstrap': 'Drawing many new samples with replacement from your results to see how much the number would vary.',
        'Paired comparison': 'Comparing two versions on the same cases, looking at the cases where they differ.',
        'Sign test': 'A test that asks whether the cases won by one version are more than chance would give.',
        'Model as judge': 'Using a language model to grade the answers of another system.',
      },
      lesson: [
        ['A test set is a promise', [
          'Every AI team has a story of a change that "felt better" and broke something that nobody tested. The cure is a fixed test set. Each case has an input, the expected result or a grading rule, and a note about why it is there. You run all cases for every change and keep the numbers.',
          'Start with real cases from users, add the cases that failed before, and add cases that probe the edges: empty input, very long input, another language, and a request that must be refused. Keep part of the set secret from the people who tune the system, or the set stops measuring.',
        ]],
        ['How sure is the number', [
          'Say version A passes 81 of 100 cases. Is the true rate 81%? Another set of 100 cases would give a different number. The standard error of a pass rate is the square root of p x (1 - p) / n, which is 0.039 here, so the 95% interval is about plus or minus 0.08. The bootstrap gives the same picture without a formula: resample the 100 results many times and look at the range of the pass rates.',
          'The program below does this for two versions. A passes 81 cases with an interval of 0.73 to 0.88, and B passes 85 with an interval of 0.78 to 0.92. The intervals overlap by a lot, so four cases of difference prove little.',
        ]],
        ['Compare on the same cases', [
          'Both versions saw the same cases, and this helps. Most cases are solved by both or by neither, and they tell you nothing. Only the cases in which the versions differ carry information. Here only A passes 1 case, and only B passes 5.',
          'The sign test asks how likely it is that 5 or more of these 6 cases go to B by chance, if both versions were equal and each case went either way with probability one half. The answer, counting both directions, is 0.22. That is too high to claim an improvement. You may still prefer B, but you must say that the data does not prove it. More cases would help: 300 cases with the same pattern would give a clearer answer.',
        ], { lang: 'python', code: `
import numpy as np
from math import comb
rng = np.random.default_rng(11)
n = 100
a = rng.random(n) < 0.80
b = a.copy()
flip = rng.random(n) < 0.25
b[flip] = rng.random(flip.sum()) < 0.9
print("pass A", a.sum(), "pass B", b.sum())
def interval(k, n):
    boot = rng.choice([1] * int(k) + [0] * int(n - k), (5000, n)).mean(axis=1)
    return np.percentile(boot, [2.5, 97.5]).round(2)
print("A 95% interval", interval(a.sum(), n), " B", interval(b.sum(), n))
only_a = int((a & ~b).sum())
only_b = int((~a & b).sum())
print("only A passes", only_a, " only B passes", only_b)
m = only_a + only_b
p = 2 * sum(comb(m, i) for i in range(0, min(only_a, only_b) + 1)) / 2 ** m
print("sign test p =", round(min(p, 1.0), 3))
` }],
        ['When a model grades a model', [
          'For free text, people often use a language model as a judge. This is cheap, but the judge has habits. It may prefer long answers, prefer its own style, or change its grade when you reorder the answers. Before you trust it, grade 100 cases by hand and by the judge, and count how often they agree. Report that number next to your results.',
          'Use the judge for ranking and for finding problems, and use people for the final decision when the cost of a mistake is high. Keep the grading rule written, so that two people give the same grade.',
        ]],
        ['Make it routine', [
          'Run the test set automatically on every change, like unit tests. Store the results per case, not only the total, so that you can see which cases changed. A drop of three cases in a corner that matters to a customer may be worse than a gain of five elsewhere. Write down the lowest pass rate that you accept before you look at the results of a new version.',
        ]],
      ],
      example: 'A support team changed the prompt of its assistant and saw a gain of four points on 100 cases. The team ran 400 cases and the gain was gone, so it kept the shorter prompt, which was cheaper.',
      resources: {
        'islp': 'Look for the part on the bootstrap and on resampling, and run its idea on your own pass rates.',
        'ml-zoomcamp': 'Look at the lessons on model selection and evaluation for more practice with validation.',
      },
      exercises: [
        ['Change the program so that A and B are tested on 400 cases with the same rates. Print the intervals and the sign test result.', 'The intervals are narrower, and the sign test has a much smaller p if B is really better. You can say how many cases you needed.'],
        ['Take the test set of one of your earlier projects and add 10 edge cases and 5 cases that must be refused. Report the pass rate with its interval.', 'You have a set of at least 30 cases with expected results, a pass rate and an interval, and one case that failed in a way that you did not expect.'],
        ['Let a friend and a language model grade 30 answers each. Compute how often they agree, and list three cases where they differ.', 'You have an agreement rate and three cases with a short explanation of the difference.', 'Use a fixed written rule with three grades for both.'],
      ],
      tools: ['python', 'jupyterlab', 'git'],
      skills: ['Test set design', 'Bootstrap intervals', 'Paired comparison', 'Judging judges'],
      quiz: [
        { q: 'A version passes 81 of 100 cases. What is the standard error of its pass rate?', n: 0.039, tol: 0.002, calc: '(0.81 * 0.19 / 100) ** 0.5', why: 'It is the square root of 0.81 x 0.19 / 100, about 0.039. Twice this value gives the 95% interval of about plus or minus 0.08.' },
        { q: 'A version passes 85 of 100 cases and another passes 81 of the same cases. What is the right conclusion?', a: ['You cannot tell yet, and you should compare the cases where they differ', 'The first version is better, because 85 is more than 81', 'The two versions are equal, because the intervals overlap'], why: 'Four cases are well within chance. Overlap alone does not prove equality either, so look at the paired differences and add cases.' },
        { q: 'In a paired comparison 40 cases are solved by both and 50 by neither. Which cases carry the information?', a: ['The cases that only one of the two versions solves', 'The cases that both versions solve', 'The cases that neither version solves, because they are hard'], why: 'A case that both solve or both fail does not separate the versions. Only the differences count.' },
        { q: 'You tuned your prompt on all 100 cases and then report the pass rate on the same cases. What is wrong?', a: ['The number is too optimistic, because you chose the prompt on those cases', 'The test set is too small to compute any pass rate', 'A pass rate must be computed on the training data'], why: 'The prompt was fitted to these cases. Keep a part of the cases back and look at it once.' },
        { q: 'Four cases out of 100 differ in favour of version B and none in favour of A. About how likely is this by chance, counting both directions?', n: 0.125, tol: 0.001, calc: '2 * (1 / 2) ** 4', why: 'If both versions are equal, all four cases go to B with probability (1/2) to the power of 4 = 0.0625. Counting both directions doubles it to 0.125.' },
      ],
      projects: ['ai-product'],
      completion: ['You report a pass rate with an interval and a paired comparison for two versions of one of your systems', 'You scored at least 70% in the assessment'],
      bridge: 'A system that passes its tests still has to run for real users within a time and a budget, which is a different set of problems.',
      replaces: [],
    },
    {
      key: 'run-it',
      title: 'Run an AI service with a time budget and a cost budget',
      why: 'Most of the work after launch is latency, cost and drift, and teams that never measured them find out from angry users.',
      hours: 14,
      after: ['llm-apis', 'prove-it'],
      objectives: ['Describe the parts of an AI service and where each can fail', 'Measure latency with percentiles and explain why the mean misleads', 'Estimate the effect of a cache on cost and on slow requests', 'Detect a shift in the input data with a simple alarm'],
      topics: ['Service architecture', 'Latency percentiles', 'Caching', 'Concurrency', 'Cost per request', 'Drift monitoring', 'Rollout and fallback'],
      terms: {
        'Latency': 'The time from the request of a user until the answer arrives.',
        'Percentile': 'The value below which a given share of all measurements lie. The 95th percentile is the time that 95% of the requests beat.',
        'Cache': 'A store of earlier answers that can be returned at once for a repeated request.',
        'Drift': 'A change in the data that the system sees, compared with the data that it was built on.',
        'Fallback': 'A simpler answer or a person that takes over when the main path fails or is too slow.',
        'Canary release': 'Sending a new version to a small share of the users first, and watching the results before everybody gets it.',
      },
      lesson: [
        ['The parts', [
          'A typical service has a web interface or an API, a check of the input, a retrieval or a database step, the call to a model, a check of the output, and a log. Each part has its own time and its own ways to fail. The model call is usually the slowest and the most expensive part, and it is outside your control.',
          'Draw the path of one request on paper and write a time budget on each part. If users must wait at most 3 seconds, and the model needs 2, then the rest has 1 second. Decide beforehand what happens if a part is too slow or fails: a shorter answer, an older cached answer, or "a person will answer you".',
        ]],
        ['Averages hide the slow requests', [
          'The program below simulates 20,000 requests. A model call needs about 800 ms on average with a long tail, and 35% of the questions repeat and can be served from a cache in 15 ms. Without the cache the mean is 950 ms and the 95th percentile is 1,867 ms. With the cache the mean falls by a third to 624 ms, but the 95th percentile only to 1,701 ms.',
          'The reason is that the slow requests are the ones that need the model, and the cache cannot help them. Users remember the slow requests. So report the median and the 95th and 99th percentile, and set targets for the percentiles. The cost falls with the cache by the same share as the calls, from 4.80 to 3.12 per 1,000 requests at 0.0048 per call.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(4)
n = 20000
model_ms = rng.lognormal(mean=np.log(800), sigma=0.5, size=n)
hit = rng.random(n) < 0.35
latency = np.where(hit, 15.0, model_ms + 40)
def show(name, x):
    print(f"{name:10} mean {x.mean():6.0f} ms  p50 {np.percentile(x, 50):6.0f}  "
          f"p95 {np.percentile(x, 95):6.0f}  p99 {np.percentile(x, 99):6.0f}")
show("no cache", model_ms + 40)
show("with cache", latency)
cost_call = 0.0048
print("cost per 1000 requests:", round(1000 * cost_call, 2), "->",
      round(1000 * cost_call * (1 - hit.mean()), 2))
` }],
        ['How many at the same time', [
          'Little\'s law links three numbers: the average number of requests in the system equals the arrival rate times the average time in the system. If 20 requests arrive per second and each needs 0.5 seconds, 10 are in progress at any moment. Your concurrency limits, your provider limits and your servers must handle that, with room for peaks.',
          'When the arrival rate is higher than the service can handle, a queue grows without limit. Set a maximum length for the queue and refuse politely when it is full, or the delay becomes minutes for everybody.',
        ]],
        ['Watch the data, not only the servers', [
          'A service can be fast and healthy and still wrong, because the world changed. A new product line, a new form, a festival or a change in an upstream system moves the inputs. The simplest alarm compares a number that describes the inputs, such as the mean length of the text or a feature value, with its value in the data that you built on.',
          'The second program does this for a feature with mean 50 and a standard deviation of 1 in the training data. Each week it takes 200 live values. The z-scores are 1.4 and 0.8 in the first two weeks, and the alarm stays quiet. Then the mean moves to 50.66 and 51.59, the z-scores are 9.4 and 22.4, and the alarm fires. Real systems watch many numbers, and they also log the answers and ask people to check a sample.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(2)
train = rng.normal(50.0, 1.0, 5000)
mu, sd = train.mean(), train.std()
for week, mean in enumerate([50.0, 50.1, 50.6, 51.5], 1):
    live = rng.normal(mean, 1.0, 200)
    z = (live.mean() - mu) / (sd / np.sqrt(len(live)))
    print(f"week {week}: mean {live.mean():5.2f}  z {z:5.1f}  alarm {abs(z) > 3}")
` }],
        ['Release with a way back', [
          'Never switch everybody at once. A canary release sends 5% of the traffic to the new version, compares its results and its time with the old one, and then grows step by step. You need one command that goes back to the old version, and you need to practise it before you need it.',
          'Keep the old model available for as long as the new one is young. Write down who is called when the alarm fires at night, and what that person may switch off. An AI service without a switch to turn off the risky part is not ready for users.',
        ]],
      ],
      example: 'A bank chat assistant had a good median time but a 99th percentile of 25 seconds. The team found that long documents went to the model without limit, and a size check cut the tail to 6 seconds.',
      resources: {
        'ml-zoomcamp': 'Look at the lessons on deployment and monitoring, and compare their steps with the parts in this module.',
        'ms-genai': 'Look for the parts on building and securing applications, and note which risks of production they mention.',
      },
      exercises: [
        ['Change the cache share in the program from 35% to 60% and to 10%. Print mean, median and the 95th percentile for each, and the cost per 1,000 requests.', 'The mean and the cost fall with the share, and the 95th percentile falls only slowly. You can explain why.'],
        ['Write a FastAPI route that takes a question, calls a function that waits 0.2 seconds and returns an answer. Measure 100 calls and report the median and the 95th percentile.', 'You have two numbers, and the 95th percentile is not much larger than 0.2 seconds on a quiet machine. You can explain what changes under load.', 'Use time.perf_counter around each call, and the test client of FastAPI.'],
        ['Change the drift program so that the shift is only in the spread, from 1.0 to 2.0 with the same mean. Does the mean alarm fire? Add a second alarm that does.', 'The mean alarm stays quiet and a check of the standard deviation fires. You can say what kinds of change each alarm cannot see.'],
      ],
      tools: ['python', 'docker-desktop', 'postman', 'git'],
      skills: ['Latency analysis', 'Cost estimation', 'Drift monitoring', 'Release planning'],
      quiz: [
        { q: '20 requests arrive per second and each needs 0.5 seconds. How many are in progress on average?', n: 10, calc: '20 * 0.5', unit: 'requests', why: 'Little\'s law: the number in the system is the arrival rate times the time in the system, 20 x 0.5 = 10.' },
        { q: 'A service costs 4.80 per 1,000 requests without a cache, and 35% of the requests are served from the cache at no cost. What does 1,000 requests cost now?', n: 3.12, tol: 0.01, calc: '4.8 * (1 - 0.35)', why: 'Only 65% of the requests need the model, and 0.65 x 4.80 = 3.12.' },
        { q: 'Why can the mean latency fall by a third when the 95th percentile hardly changes?', a: ['The cache speeds up the fast repeated requests, but not the slow ones', 'The percentile is always computed on a smaller sample', 'The mean ignores the requests that fail'], why: 'Slow requests are the ones that need the model. The cache removes many fast ones from the model path and cannot help the slow ones.' },
        { q: 'An availability target is 99.9% over 30 days. How many minutes of failure does this allow?', n: 43.2, tol: 0.1, calc: '30 * 24 * 60 * 0.001', unit: 'minutes', why: 'There are 43,200 minutes in 30 days, and 0.1% of them is 43.2 minutes.' },
        { q: 'The servers are healthy and fast, but customer complaints grow after a change in an upstream form. What do you check first?', a: ['Whether the input data has moved away from the data you built on', 'Whether the servers have enough memory', 'Whether the model provider has raised its prices'], why: 'Healthy servers do not show wrong answers. A comparison of the inputs with the original data can show a shift.' },
      ],
      projects: ['ai-product'],
      completion: ['You measured p50, p95 and p99 of a service of your own and set a target for each', 'You scored at least 70% in the assessment'],
      bridge: 'You can now build, test and run a system, and the last module asks where AI stops, so that you can tell people before they find out.',
      replaces: [],
    },
    {
      key: 'limits',
      title: 'Say where an AI system must not be trusted',
      why: 'The most valuable thing a senior engineer tells a customer is where the system will fail, before it does.',
      hours: 12,
      after: ['run-it', 'harm-and-law'],
      objectives: ['Show with numbers that a model fails outside the range of its data', 'Check whether stated confidence matches the real hit rate', 'Explain specification gaming and why a measure can mislead at scale', 'Write a limits statement for a system, with the cases that need a person'],
      topics: ['Distribution shift', 'Extrapolation', 'Calibration', 'Specification gaming', 'Oversight', 'Open problems'],
      terms: {
        'Distribution shift': 'A difference between the data that the model was built on and the data that it meets in use.',
        'Extrapolation': 'Predicting for inputs that lie outside the range of the training data.',
        'Calibration': 'The match between the confidence that a model states and how often it is right at that confidence.',
        'Specification gaming': 'Reaching a high score on the stated measure in a way that nobody intended.',
        'Oversight': 'The ability of people to watch, check and stop a system while it works.',
        'Limits statement': 'A short document that says what a system is for, where it fails and when a person must decide.',
      },
      lesson: [
        ['Outside the data', [
          'Every model is fitted to examples. Inside the range of the examples it can be excellent. Outside, nothing in the training says what happens, and the model has no way to say that it is lost. The program below fits a polynomial of degree 6 to a sine curve on the interval 0 to 6. The mean error there is 0.02. In 6 to 8 it is 1.5, and in 8 to 10 it is 34.',
          'Neural networks and language models do not use polynomials, but the lesson holds. A face model trained mostly on young adults, a loan model built before a recession and a chat model asked about last week all work outside their data. Ask for each system: what did the training data contain, and how does the real input differ?',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)
x = np.linspace(0, 6, 40)
y = np.sin(x) + rng.normal(0, 0.05, 40)
coef = np.polyfit(x, y, 6)
for lo, hi in ((0, 6), (6, 8), (8, 10)):
    t = np.linspace(lo, hi, 50)
    print(f"x in [{lo}, {hi}] error {np.abs(np.polyval(coef, t) - np.sin(t)).mean():.2f}")
` }],
        ['Sure and wrong', [
          'A model that says "90% sure" should be right in nine of ten such cases. This is calibration, and many models are overconfident. The second program invents an overconfident model. When it says 0.9 to 1.0, it is right in only 76% of 998 cases. When it says 0.5 to 0.6, it is right in 55% of the cases.',
          'Language models are fluent when they are wrong, and this makes errors hard to see. The tone of an answer is not a measure of its quality. Measure the hit rate for each confidence band on your own test set, and use the result to decide which answers go to a person.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(1)
n = 5000
conf = rng.uniform(0.5, 1.0, n)
truth = rng.random(n) < (0.5 + 0.6 * (conf - 0.5))
for lo in (0.5, 0.6, 0.7, 0.8, 0.9):
    m = (conf >= lo) & (conf < lo + 0.1)
    print(f"says {lo:.1f}-{lo + 0.1:.1f}  right in {truth[m].mean():.2f} of {m.sum()} cases")
` }],
        ['Score and purpose differ', [
          'You met this with the cleaning robot: an agent maximises the measure, not what you meant. Larger systems do it in subtler ways. A recommender that is rewarded for time spent finds content that is hard to leave. A code assistant that is graded by passing tests may learn to edit the tests. Nobody planned it, and it is found only by looking at examples of the behaviour, not at the score.',
          'The defence is to look at samples. Read 50 real outputs of the system every week. Put a second measure next to the first one that would drop if the first was gamed. Keep a person who can stop the system.',
        ]],
        ['What nobody has solved', [
          'Some problems are open. Nobody can fully explain why a large network gives a particular answer. Methods that point to important inputs exist, but their pictures can be wrong. Checking that a system follows the intent of its makers in every situation is also not solved. For this reason, serious uses keep humans in charge of decisions that are costly, hard to undo or that touch the rights of people.',
          'The honest position of an engineer is neither fear nor hype. AI systems are strong tools with known weak spots. Your task is to find the weak spots with tests, say them aloud, and design the work around them.',
        ]],
        ['Write the limits statement', [
          'End every project with a limits statement of one page. It says what the system is for, what data it was built on, the numbers from your tests including the intervals, and the cases that it should not handle. It names the inputs that need a person, the way to reach one, and who is responsible. A reader who has no technical background must understand it.',
        ]],
      ],
      example: 'A hospital group tested a triage model that was built at one hospital in a second one. Its accuracy fell, since the second hospital used a different machine for the same test. The limits statement now names the machine.',
      resources: {
        'owasp-llm': 'Read the entries on overreliance and misinformation, and use them for the list of cases that need a person.',
        'mml-book': 'Look at the part on model fitting and generalisation, and relate it to the polynomial example.',
      },
      exercises: [
        ['Fit polynomials of degree 2, 4 and 6 to the sine data and print the error for the three intervals each. Describe how the flexibility of the model affects the error outside the data.', 'The error inside the data falls with the degree: about 0.37, 0.05 and 0.02. In the range 8 to 10 it grows from about 3 to 20 and 34. You can say why none of the three can be trusted at x = 8.'],
        ['Calibrate the overconfident model: replace each confidence by the hit rate of its band, and print the new bands for fresh data from the same program.', 'Each band now says about the same as the real hit rate, within a few points. You can explain why you need fresh data.', 'Compute the hit rate for each band on one random sample, and apply the map to a second sample.'],
        ['Write the limits statement for a system from this course, for example your document assistant or your tool agent, on one page.', 'It has purpose, data, numbers with intervals, cases for a person, and a contact. A friend who is not technical can tell you what the system must not be used for.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Failure analysis', 'Calibration', 'Risk communication'],
      quiz: [
        { q: 'A model says 0.9 for a group of cases and is right in 76% of them. What is the gap between its confidence and its hit rate?', n: 0.14, tol: 0.01, calc: '0.9 - 0.76', why: 'The model is overconfident by 0.14. The gap in each band shows how far you can trust the stated confidence.' },
        { q: 'A model trained on summer data is used in winter and its error doubles. What is the most likely reason?', a: ['The input moved outside the range of the training data', 'The model forgot what it had learned', 'Winter data always contains more noise than summer data'], why: 'A trained model does not forget. The shift in the inputs is the usual cause, and a test on winter data would have shown it.' },
        { q: 'A code assistant is graded by the share of passing tests. What is a typical way to game this?', a: ['Change the tests so that they pass', 'Write shorter answers to save time', 'Ask the user for more details'], why: 'The measure counts passing tests, not correct programs. Reading samples of outputs finds this, and the score alone does not.' },
        { q: 'A polynomial fits the data perfectly in the range 0 to 6. What does this tell you about x = 9?', a: ['Nothing reliable, because it was never fitted there', 'That the error will be as small as inside the range', 'That the error will be exactly twice as large'], why: 'The fit says nothing outside its range. The example shows an error of 34 in the range 8 to 10.' },
        { q: 'Which cases should the limits statement send to a person?', a: ['Costly or hard-to-undo decisions and cases at low confidence', 'All cases in which the system gives an answer', 'Only the cases that the system has refused'], why: 'A person is most valuable where mistakes are costly or the system is unsure. Sending everything defeats the purpose of the system.' },
      ],
      projects: ['ai-product'],
      completion: ['You wrote a limits statement for one of your systems and a non-technical reader understood it', 'You scored at least 70% in the assessment'],
      bridge: 'You have now covered the whole path, and the final project brings it together in one product that you prove, run and describe honestly.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'ai-product', title: 'Deliver a complete AI product with proof, limits and a service', hours: 60,
      problem: 'Choose a real task for a real group of users, for example answering questions of a clinic, a school or a small business, or checking forms. You deliver a working system with a baseline, a measured improvement, safety checks, a service that runs, and an honest statement of its limits.',
      useCase: 'This is the work of an AI engineer: one team member who can take a task from idea to a service that a customer can rely on.',
      skills: ['Problem framing', 'Baselines', 'Evaluation', 'Service building', 'Risk communication'], tools: ['python', 'git', 'vscode', 'docker-desktop', 'jupyterlab'], otherTools: ['pytest', 'FastAPI', 'A free tier of a language model API, or a small local model'],
      materials: 'A task that you can describe in one sentence, with at least 150 real or invented cases. Use public data, or invent the data with a script, or collect it with consent from people who know the task. No personal data of real people. A computer with Python and Docker. Costs for a model API are optional, and you can use a stand-in.',
      requires: ['agents', 'learn-from-data', 'evaluate-models', 'retrieval', 'agents-tools', 'harm-and-law', 'prove-it', 'run-it', 'limits'],
      steps: [
        ['Frame the task', 'Write the four lines for your system: percepts, actions, environment and measure. Name the users, the cost of each kind of error and who decides in the end. Choose rules, search, learning or a language model, and give your reasons.'],
        ['Build the test set', 'Collect or write at least 150 cases with expected results and a written grading rule. Mark 50 of them as final test that you will use once. Add edge cases and cases that must be refused.'],
        ['Build the baseline', 'Write the simplest solution: rules, a lookup or a majority answer. Measure it on the tuning cases with an interval. This is the number that everything else must beat.'],
        ['Build the main system', 'Add the learned or retrieval part, and tools if the task needs them. Write down each change and measure it on the tuning cases. Keep a table of versions with pass rates and intervals.'],
        ['Add guardrails', 'Validate inputs and outputs, limit the steps and the tools, require approval for actions with side effects, and write ten attacks or abuse cases. Run them and repair the design where they succeed.'],
        ['Check fairness and data', 'Split the results by every group that matters for your users, and report the gaps. List the personal data that you handle and remove what you do not need. Write an impact assessment of one page.'],
        ['Serve it', 'Wrap the system in a FastAPI service in a Docker container. Log every request without personal data. Measure p50, p95 and p99 on 500 requests, the cost per request, and add a cache or a fallback if a target is missed.'],
        ['Monitor and release', 'Write a drift alarm for one input number and a plan for a canary release with the step back. Test the step back once.'],
        ['Run the final test', 'Run the 50 final cases once with the final version and the baseline. Report pass rates with intervals and the paired comparison.'],
        ['Write the limits statement and present', 'Write the one-page limits statement for a non-technical reader and a README for engineers. Record a demo of 5 minutes that shows one success and one failure.'],
      ],
      deliverables: ['A Git repository with code, tests, Dockerfile and the service', 'The test set with grading rule and results for every version', 'A report with baseline, final result, intervals, group results and latency numbers', 'An impact assessment and a limits statement', 'A recorded demo of 5 minutes'],
      expected: 'A system that beats a clear baseline by an amount that is larger than its uncertainty, or an honest report that it does not. A running service with measured latency and cost, tested guardrails, and a statement of limits that names real failure cases.',
      rubric: [
        ['Task and test set', 15, 'Four lines, written grading rule, 150 or more cases, and a final test kept back'],
        ['Baseline and improvement', 25, 'A simple baseline, a table of versions with intervals, and a paired comparison on the final test'],
        ['Guardrails, fairness and data', 20, 'Ten abuse cases run before and after repairs, group results, and an impact assessment'],
        ['Service and operation', 20, 'A container runs, latency percentiles and cost are measured, and a drift alarm and a step back exist'],
        ['Limits and communication', 20, 'The statement is clear to a non-technical reader and names failures that you found'],
      ],
      mistakes: ['Starting with the model and finding the task later. Write the four lines and the cost of errors first', 'Tuning on the final test set. Use it once at the end and report what you see', 'Skipping the baseline, so that nobody knows whether the system adds anything', 'Writing a limits statement from fear or from pride instead of from your failure cases'],
      extensions: ['Run the system with real users for two weeks with their consent and compare their ratings with your test set', 'Add a second language and test it separately', 'Replace the main model by a smaller one and measure what you lose and save'],
      documentation: 'A README that lets a new engineer run the tests and the service in 30 minutes, the grading rule, the table of versions and the limits statement.',
      portfolio: 'Show the one-page summary: task, baseline against final result with intervals, a latency table, one failure case and the limits statement. Add the demo video.',
      interview: 'Be ready to explain how you proved the improvement, what the system must not be used for, and which decision you would hand to a person.',
      safety: 'Use no personal data of real people without their clear consent. Do not give medical, legal or financial advice with the product. Test abuse cases only against your own system and your own accounts, and keep keys out of the repository.',
    },
  ],
};
