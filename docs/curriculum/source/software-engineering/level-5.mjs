export default {
  goal: 'You can design a change before building it, run a service against a reliability target, and keep an old code base healthy while leading others without formal authority.',
  modules: [
    {
      key: 'design-doc-estimate',
      title: 'Write a design document and estimate honestly',
      why: 'A short design document finds the expensive mistakes while they still cost a day, and an honest estimate with a range keeps a team trusted.',
      hours: 4,
      objectives: ['Write a design document with goals, non-goals, options and a decision', 'Compare two designs with the same criteria', 'Give an estimate as a range with assumptions', 'Split work so each piece can be finished and shown'],
      terms: {
        'Design document': 'A short text that states a problem, the options and the chosen solution before the code is written.',
        'Non-goal': 'Something the design deliberately does not try to solve.',
        'Three-point estimate': 'An estimate made of a best case, a likely case and a worst case.',
        'Vertical slice': 'A thin piece of work that goes through all layers and can be demonstrated.',
      },
      lesson: [
        ['What goes into the document', [
          'Start with the problem in two sentences and who feels it. Then list goals, and write non-goals just as carefully, because they stop a review from drifting into other topics. Add two or three real options with their costs, and state which one you choose and why.',
          'Keep it to two pages. The reader should be able to disagree with a specific sentence, so avoid wording that nobody can argue against.',
        ]],
        ['Estimate with a range', [
          'People are good at saying how long a task takes if nothing goes wrong, and poor at the rest. Ask for three numbers and combine them. A common weighting counts the likely case four times: (best + 4 x likely + worst) / 6.',
          'The range tells the reader how much you know. A task of "3 to 15 days" shows that something is unclear, and the right reaction is a small experiment, not a longer meeting.',
        ], { lang: 'python', code: `
def estimate(best, likely, worst):
    return (best + 4 * likely + worst) / 6

tasks = {"import file": (1, 2, 4), "search index": (2, 5, 12), "login": (1, 3, 8)}
total = 0
for name, (b, l, w) in tasks.items():
    e = estimate(b, l, w)
    total += e
    print(f"{name}: {e:.1f} days (range {b} to {w})")
print(f"total about {total:.1f} days")
` }],
        ['Cut work into slices', [
          'Plan pieces that go from the screen to the database and can be shown on their own. After the first slice the team has a working path, and the estimate for the next one improves because it is based on what happened.',
        ]],
      ],
      example: 'Two engineers disagree about a queue or a database table for a job list. A two-page document compares them on cost, failure behaviour and effort, and the reviewers choose in one meeting.',
      exercises: [
        ['Write a design document of one page for a feature you know. Include two non-goals and two options.', 'A reader can name the chosen option, the rejected option and one thing the design does not do.'],
        ['Estimate three tasks with best, likely and worst values and compute the weighted total.', 'Each task has three numbers and the total is computed with the weighting shown.'],
      ],
      tools: ['vscode', 'git'],
      skills: ['Design documents', 'Estimation'],
      quiz: [
        { q: 'What is the purpose of a non-goal?', a: ['It limits the review to what the design really tries to solve', 'It lists tasks that were forgotten', 'It records bugs found in testing'], why: 'A non-goal says what is out of scope, so the review does not drift.' },
        { q: 'Best case 2 days, likely 5 days, worst case 14 days. What is the weighted estimate in days?', n: 6, tol: 0.1, calc: '(2 + 4 * 5 + 14) / 6', why: '(2 + 20 + 14) / 6 = 6 days.' },
        { q: 'Why plan vertical slices?', a: ['Each slice works end to end and can be shown', 'Each layer is finished completely before the next one starts', 'It removes the need for testing'], why: 'A slice goes through all layers, so it gives early feedback and a better basis for the next estimate.' },
      ],
      completion: ['You wrote a design document with goals, non-goals and two options', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'reliability-slo',
      title: 'Run a service against a reliability target',
      why: 'Users judge software by whether it works when they need it, so teams agree on a target and measure it.',
      hours: 4,
      objectives: ['Define an SLI and an SLO for a service', 'Compute an error budget in minutes', 'Write a blameless postmortem with actions', 'Decide between new features and reliability work using the budget'],
      terms: {
        'SLI': 'A measured value that describes service quality, such as the share of requests that succeed.',
        'SLO': 'The target for an SLI over a period, for example 99.9% of requests succeed in 30 days.',
        'Error budget': 'The amount of failure the SLO still allows in the period.',
        'Postmortem': 'A written review of an incident that finds causes and actions without blaming people.',
      },
      lesson: [
        ['Measure what users feel', [
          'Pick an SLI that a user would notice: the share of requests answered correctly within a set time. Server load or memory use may explain a fault, but they are not what the user experiences.',
          'The SLO is the promise for a period. 99.9% over 30 days leaves 0.1% of the time for failures. In minutes that is 30 x 24 x 60 x 0.001, about 43 minutes.',
        ], { lang: 'python', code: `
def budget_minutes(slo_percent, days=30):
    return days * 24 * 60 * (1 - slo_percent / 100)

for slo in (99.0, 99.9, 99.99):
    print(f"{slo}% over 30 days allows {budget_minutes(slo):.1f} minutes of failure")
used = 31
print("budget left at 99.9% after", used, "minutes:", round(budget_minutes(99.9) - used, 1))
` }],
        ['Use the budget to decide', [
          'While budget is left, the team may ship features and take some risk. When it is spent, reliability work comes first until the next period. This turns an argument about taste into a rule that everybody agreed to before the incident.',
        ]],
        ['Learn from incidents', [
          'A postmortem lists a timeline, the impact, the causes and the actions with owners and dates. It asks "what made the mistake easy?" and not "who made it?". An action such as "be more careful" is too vague; "add a check in the deploy script" is something that can be done.',
        ]],
      ],
      example: 'A checkout service has used 38 of its 43 error-budget minutes in 12 days. The team pauses a risky release and fixes a flaky dependency, and the rest of the month passes without a breach.',
      exercises: [
        ['Choose an SLI and an SLO for a service you know and compute the error budget in minutes for 30 days.', 'The SLI describes what users feel and the budget in minutes is computed correctly.'],
        ['Write a blameless postmortem for an incident you know, with at least three actions, each with an owner.', 'Each action is specific and checkable, and no sentence blames a person.'],
      ],
      tools: ['python', 'docker-desktop'],
      skills: ['SLOs and error budgets', 'Postmortems'],
      quiz: [
        { q: 'How many minutes of failure does a 99.9% SLO allow in 30 days (rounded)?', n: 43, tol: 0.5, calc: '30 * 24 * 60 * 0.001', why: '30 x 24 x 60 = 43,200 minutes; 0.1% of that is about 43 minutes.' },
        { q: 'The error budget is spent. What does the rule say?', a: ['Reliability work comes before new features', 'Release faster to win the time back', 'Raise the SLO target'], why: 'The budget exists so the team stops taking risk when failures have used it up.' },
        { q: 'Which postmortem action is checkable?', a: ['Add a validation step to the deploy script by Friday', 'Be more careful with releases', 'Ask everybody to pay attention'], why: 'A concrete action with an owner and a date can be verified; vague advice cannot.' },
      ],
      completion: ['You computed an error budget and used it to make a decision', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'debt-and-leadership',
      title: 'Improve old code and lead without authority',
      why: 'Most jobs mean working in code that others wrote years ago, and the main lever for improvement is often persuasion, not rank.',
      hours: 4,
      objectives: ['Pin down legacy behaviour with characterization tests', 'Rank technical debt by cost and risk', 'Write a proposal that a busy manager can accept', 'Give a code review comment that helps'],
      terms: {
        'Characterization test': 'A test that records what old code does now, so a change can be checked against it.',
        'Technical debt': 'A shortcut in the code that makes later changes slower or riskier.',
        'Strangler approach': 'Replacing an old part piece by piece while the system keeps running.',
        'Influence without authority': 'Getting a change accepted through evidence and trust, not through rank.',
      },
      lesson: [
        ['Pin down what the code does', [
          'Before you change old code, record its present behaviour, including odd behaviour. A characterization test feeds input and stores whatever comes out. If a later change alters an output, you see it at once and decide whether it was a bug or a feature someone relies on.',
        ], { lang: 'python', code: `
def legacy_price(qty, member):
    p = qty * 10
    if qty > 5: p = p - 5
    if member: p = p * 0.9
    return round(p, 2)

recorded = {(1, False): 10, (6, False): 55, (6, True): 49.5, (0, True): 0}
for (qty, member), expected in recorded.items():
    assert legacy_price(qty, member) == expected, (qty, member)
print("behaviour is pinned down: all", len(recorded), "cases match")
` }],
        ['Choose which debt to pay', [
          'List the problems and give each an estimate of how often it slows the team and how risky a failure would be. Pay the debt that sits in code you change every week before the one in code nobody touches.',
          'Replace in small steps. Put the new piece beside the old one, move one caller at a time, and delete the old piece when no caller is left.',
        ]],
        ['Lead with evidence', [
          'A proposal with a measured cost persuades better than an opinion: "builds take 14 minutes and run 40 times a week, which is about 9 hours of waiting". Offer a small first step and a way to stop. In reviews, say what you saw, why it matters and what you suggest, and praise what is good.',
        ]],
      ],
      example: 'A pricing function has no tests and nobody dares to touch it. An engineer records its outputs for 40 inputs, refactors with the safety net, and finds two cases where the old rule disagrees with the written policy.',
      exercises: [
        ['Take a function without tests and write a characterization test with at least five inputs.', 'The test passes on the unchanged code and fails if you change one rule.'],
        ['Write a half-page proposal for one improvement with its measured cost and a small first step.', 'The proposal contains a number from real measurement and a step that can be stopped.'],
      ],
      tools: ['python', 'git'],
      skills: ['Legacy code', 'Technical leadership'],
      quiz: [
        { q: 'What does a characterization test record?', a: ['What the code does now', 'What the code should do according to the spec', 'How fast the code runs'], why: 'It pins down present behaviour, so any change in output is visible.' },
        { q: 'A build takes 14 minutes and runs 40 times a week. How many hours of waiting is that per week (rounded)?', n: 9, tol: 0.5, calc: '14 * 40 / 60', why: '14 x 40 = 560 minutes, which is about 9.3 hours.' },
        { q: 'Which debt do you pay first?', a: ['Code that changes weekly and breaks often', 'Code nobody has touched for years', 'The code you like least'], why: 'The cost of debt appears each time the code is changed, so frequent change and risk decide.' },
      ],
      completion: ['You pinned down the behaviour of an old function with tests', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      key: 'service-with-slo',
      title: 'Design and build a small service with a reliability target',
      hours: 16,
      problem: 'A club needs a service for booking equipment. You write the design document, build the service with tests and a pipeline, define an SLO, and write down what you would do when it is breached.',
      useCase: 'Backend and platform engineers regularly turn a loose request into a documented, tested and measured service.',
      skills: ['Design documents', 'APIs', 'Testing', 'CI/CD', 'SLOs'],
      tools: ['python', 'docker-desktop', 'git', 'postgresql'],
      materials: 'A computer with Python and Docker; a Git repository for the code and the documents.',
      steps: [
        ['Write the design document', 'Two pages with problem, goals, non-goals, two options and the decision.'],
        ['Slice the work', 'Plan three vertical slices with three-point estimates, and keep a log of the real time.'],
        ['Build the first slice', 'Implement booking with an API, a database and tests that run in the pipeline.'],
        ['Add the pipeline', 'Run tests, lint and a security check on every push, and block a merge when they fail.'],
        ['Define the SLO', 'Pick an SLI, set a target and compute the error budget; add a simple check that measures it.'],
        ['Rehearse an incident', 'Break the service on purpose, write a blameless postmortem with three actions.'],
      ],
      deliverables: ['The design document', 'The repository with tests and pipeline', 'The SLO definition with measurement', 'The postmortem of the rehearsal'],
      expected: 'A reviewer can read the design, start the service, run the tests and see the SLO measured, and the estimates are compared with real times.',
      rubric: [['Design document is clear and argues a decision', 20, 'Goals, non-goals and two options with a reasoned choice.'], ['Code is tested and the pipeline blocks bad changes', 30, 'Tests cover the main paths and the pipeline fails on a broken test.'], ['SLO and error budget are defined and measured', 25, 'SLI reflects user experience and the budget is computed.'], ['Incident rehearsal produces specific actions', 25, 'A timeline, causes and three checkable actions.']],
      mistakes: ['Writing code before the design is agreed', 'Choosing an SLI that users cannot feel', 'Writing postmortem actions that are only wishes'],
      extensions: ['Add a second option for storage and compare both with measurements'],
      documentation: 'Keep the design document and postmortem in the repository next to the code.',
      portfolio: 'Publish the repository with the documents; the design and postmortem show your judgement better than the code alone.',
      interview: 'Explain why you chose the SLI, what you would do at 80% budget use, and which estimate was most wrong and why.',
    },
  ],
};
