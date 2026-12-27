export default {
  goal: 'You can say whether a problem needs a learned model, and you can score a simple rule with a few lines of Python.',
  modules: [
    {
      key: 'needs-learning',
      title: 'Decide whether a problem needs a learned model',
      why: 'The cheapest model is the one that you never build, and somebody has to notice this before the work starts.',
      hours: 5,
      after: [],
      objectives: ['Explain the difference between a written rule and a learned rule', 'Name the example, the features and the label in a real task', 'Estimate whether a model would earn more than it costs', 'Recognize problems that should not be solved with machine learning'],
      topics: ['Rules and learned limits', 'Features and labels', 'Regression, classification, ranking, clustering', 'Value and cost of a model', 'Reasons to say no'],
      terms: {
        'Example': 'One case from the past that a model learns from, such as one pump, one payment or one order.',
        'Feature': 'Something you know about an example before the answer is known, such as the vibration of a pump.',
        'Label': 'The right answer for an example, such as "failed" or "did not fail".',
        'Model': 'A calculation with adjustable numbers that turns features into a prediction.',
        'Training': 'The search for the numbers that make a model fit the examples well.',
        'Prediction': 'The answer that a trained model gives for a case whose label is not known yet.',
      },
      lesson: [
        ['A limit from the manual, or a limit from the past', [
          'A water company measures how strongly its pumps vibrate, in millimetres per second. The manual says: raise an alarm above 7. The company also knows which of 12 pumps failed in the following week. In the program, 1 means "failed". You do not need to understand every line yet.',
          'The program tries every measured value as a limit and counts the mistakes. The limit from the manual is wrong for 3 pumps. The limit 4.8, found in the data, is wrong for only one. This is machine learning in its smallest form. You chose the form of the rule, "alarm above a limit", and the data chose the number.',
        ], { lang: 'python', code: `
vibration = [2.1, 2.8, 3.0, 3.4, 3.9, 4.4, 4.8, 5.2, 5.5, 6.1, 6.6, 7.4]
failed    = [0,   0,   0,   0,   0,   0,   0,   1,   0,   1,   1,   1]

def mistakes(limit):
    wrong = 0
    for value, truth in zip(vibration, failed):
        alarm = 1 if value > limit else 0
        if alarm != truth:
            wrong = wrong + 1
    return wrong

print("rule from the manual, 7.0:", mistakes(7.0))
best = min(vibration, key=mistakes)
print("learned limit:", best, "mistakes:", mistakes(best))
` }],
        ['Words that you will use every day', [
          'Each pump is an example. The vibration is a feature: you know it before the week begins. "Failed" is the label: you learn it only afterwards. Training is the search for the best limit, and the finished rule with its number 4.8 is the model.',
          'Check the order in time first. A repair bill also "predicts" failure perfectly, but it arrives after the failure. A feature must exist at the moment when you need the prediction.',
        ]],
        ['Four kinds of tasks', [
          'A delivery service shows all four. "How many minutes will this order take?" asks for a number, which is regression. "Is this payment fraud?" asks for a category, which is classification. "In which order should the restaurants appear?" is ranking. "Which customers behave alike?" has no labels at all and is clustering.',
          'Tasks with labels are called supervised, and tasks without labels unsupervised. Most paid work is supervised, so the first question is always where the labels come from.',
        ]],
        ['Count the money before you build', [
          'A wallet app processes 2,000 transfers a day, and 20 of them are fraud. One fraud costs 4,000 rupees on average. Written rules already stop 8 of the 20. You hope that a model stops 14, with the same number of false alarms.',
          'The gain is 6 frauds a day, so 6 x 4,000 = 24,000 rupees a day, or 720,000 in 30 days. If people and servers for the model cost 900,000 a month, the answer today is no. At twice the number of transfers, the gain is 1,440,000, and the answer changes.',
          'Notice that the comparison was not "model against nothing". It was "model against the rules that already run".',
        ]],
        ['When to say no', [
          'Do not learn what is already written down. A tax rate or a shipping fee comes from a table, and a model would only copy it with errors. Do not learn from 12 examples what 12,000 people depend on. The pump program above shows an idea, not a safe alarm.',
          'Stop as well when nobody can say what the right label is, or when a mistake cannot be repaired and no person checks the answer. Write such reasons down. A clear "no" after two days is a good result.',
        ]],
      ],
      example: 'A parcel company wanted a model that reads house numbers from customer notes. A look at 200 notes showed that 170 followed one of three patterns, so three text rules went live in the same week.',
      resources: { streamlit: 'Share a model as a small web app.', 'ms-ml': 'Read the introduction on what machine learning is and on fairness, and skip the code for now.' },
      exercises: [
        ['Eight payments of 200, 450, 900, 1,500, 2,200, 3,000, 4,800 and 7,000 rupees have the labels 0, 0, 0, 1, 0, 1, 1, 1, where 1 means fraud. Find on paper the limit "more than x is fraud" with the fewest mistakes.', 'The limits 900 and 2,200 both give one mistake. No limit gives zero, because 2,200 is genuine and 1,500 is fraud.', 'Try each amount as the limit and count false alarms and missed frauds separately.'],
        ['Choose three apps on your phone. For one learned function in each, write down the example, two features, the label, and when the label becomes known.', 'None of your features is known only after the label, and each label could be collected without asking a person every time, or you noted who would have to ask.'],
        ['For a problem from your family, school or job, estimate the gain per month of a model that is 20% better than the present way. Then estimate its cost.', 'Your sheet shows the number of cases, the value of one better decision, the product, and a sentence that says "build" or "do not build".'],
      ],
      tools: ['google-colab'],
      skills: ['Problem framing', 'Cost and benefit estimates', 'ML vocabulary'],
      quiz: [
        { q: 'A shop wants to predict which orders will be returned. Which column must not be a feature?', a: ['The date of the refund', 'The size of the ordered shoes', 'The number of earlier orders by this customer'], why: 'The refund happens after the return, so it is unknown when the prediction is needed. The other two are known at the time of the order.' },
        { q: 'In the pump program, the limits 4.8 and 5.5 both make one mistake: 4.8 gives a false alarm and 5.5 misses a failure. How do you choose?', a: ['Compare the cost of a useless check with the cost of a failure', 'Take 5.5, because a higher limit is always more careful', 'Take the average, because both limits are equally good'], why: 'The number of mistakes is equal, but the mistakes are not. A missed failure usually costs far more than a wasted visit.' },
        { q: 'Rules stop 30 of 50 frauds a day. A model would stop 42. One fraud costs 2,500 rupees. What is the extra gain per day in rupees?', n: 30000, tol: 0, unit: 'rupees', calc: '(42 - 30) * 2500', why: 'Only the 12 additional frauds count: 12 x 2,500 = 30,000. The rules would have stopped the other 30 anyway.' },
        { q: 'A telecom company wants to sort its customers into groups with similar behaviour, but nobody has defined such groups. What kind of task is this?', a: ['Clustering, which works without labels', 'Classification, because each customer gets a category', 'Regression, because the behaviour is measured in numbers'], why: 'Classification needs examples whose right category is known. Here no such labels exist.' },
        { q: 'A city asks for a model that calculates the fee for a parking permit. The fee depends on the zone and the length of the car and stands in a table. What do you suggest?', a: ['Look the fee up in the table', 'Train a regression model on old invoices', 'Collect more invoices first, and train the model a year later'], why: 'The rule is known and exact. A model could only imitate the table and would sometimes be wrong.' },
      ],
      projects: ['scam-labels'],
      completion: ['You can name the example, features and label for three tasks without help', 'Your estimate for one problem ends with a clear "build" or "do not build"', 'You scored at least 70% in the assessment'],
      bridge: 'You can judge a problem on paper, but you cannot yet run the experiment yourself, so the next step is a working computer and a first scored rule.',
      replaces: [],
    },
    {
      key: 'first-score',
      title: 'Set up Python and score your first rule',
      why: 'Every later experiment repeats the same small routine: a clean environment, a number to beat, and a saved version of the code.',
      hours: 7,
      after: ['needs-learning'],
      objectives: ['Create a separate environment for each project', 'Use variables, lists, a loop and a condition', 'Compare the accuracy of a rule with a lazy baseline', 'Save a version of your code with Git'],
      topics: ['Virtual environments', 'Variables and lists', 'Loops and conditions', 'Accuracy and baseline', 'Git commits'],
      terms: {
        'Virtual environment': 'A folder with its own Python packages, so that two projects cannot disturb each other.',
        'Package': 'Code that others wrote and that you install, such as scikit-learn.',
        'Variable': 'A name that stands for a value in a program.',
        'List': 'Several values in a fixed order, written in square brackets.',
        'Accuracy': 'The share of predictions that are right.',
        'Baseline': 'The score of a very simple answer, which every model must beat.',
        'Commit': 'A saved state of a project in Git, with a short message.',
      },
      lesson: [
        ['One project, one environment', [
          'Install Python 3.12 from python.org or through DevLaunch. Open a terminal, which is a window for typed commands. The commands below create a folder, make an environment called .venv in it, switch it on and install the packages of this path.',
          'On Linux and macOS, the activation line is "source .venv/bin/activate". If Windows PowerShell refuses to run scripts, use the older Command Prompt. When the environment is active, its name stands in front of the line. Environments matter in this field, because a model saved with one version of scikit-learn may fail to load with another.',
        ], { lang: 'powershell', code: `
mkdir late-orders
cd late-orders
python -m venv .venv
.venv\\Scripts\\activate
pip install numpy pandas scikit-learn matplotlib jupyterlab
` }],
        ['Values and lists', [
          'Save the next lines as first.py and start them with "python first.py". A name on the left of = receives the value on the right. Square brackets hold a list. Here it contains the delivery times of five orders.',
          'The program prints the number of orders and their mean, 29.2 minutes. Counting starts at 0, so minutes[0] is the first value, 22, and minutes[-1] is the last, 30. A comparison gives True or False: 35 is more than the promised 30.',
        ], { lang: 'python', code: `
minutes = [22, 35, 41, 18, 30]
promise = 30
print(len(minutes), sum(minutes) / len(minutes))
print(minutes[0], minutes[-1])
print(minutes[1] > promise)
` }],
        ['Repeat, decide, count', [
          'Ten orders were late (1) or on time (0), and it rained (1) or not (0). Your rule says: orders are late when it rains. The word "for" repeats the indented lines for each pair of values. The word "if" runs its part only when both are equal, so hits counts the right answers.',
          'The rule is right in 8 of 10 cases. Its accuracy is 0.8.',
        ], { lang: 'python', code: `
late = [0, 1, 1, 0, 0, 1, 0, 0, 0, 0]
rain = [0, 1, 0, 0, 1, 1, 0, 0, 0, 0]
hits = 0
for truth, wet in zip(late, rain):
    if wet == truth:
        hits = hits + 1
print("rain rule:", hits / len(late))
print("always on time:", late.count(0) / len(late))
` }],
        ['Beat the lazy answer', [
          'Is 0.8 good? Seven of the ten orders were on time, so somebody who always says "on time" reaches 0.7 without looking at the weather. The rule adds only 0.1. If 98% of all orders were on time, a score of 0.97 would be worse than doing nothing.',
          'Write the baseline down before you train anything. For a number instead of a category, the lazy answer is the mean: predict 29.2 minutes for every order and measure how wrong that is. Many proud results disappear in this comparison.',
        ]],
        ['Save the state that worked', [
          'Git keeps the history of a folder. Create a file named .gitignore in your editor and write .venv into it, because that large folder can be created again at any time. "git add" chooses files, and "git commit" saves them with a message. Make a commit whenever a score changes, and put the score into the message. Later you can return to exactly that code.',
        ], { lang: 'bash', run: false, code: `
git init
pip freeze > requirements.txt
git add .gitignore first.py requirements.txt
git commit -m "Rain rule: accuracy 0.8, baseline 0.7"
` }],
      ],
      example: 'A team in a delivery company noticed that its model scored 0.91 and the answer "always on time" scored 0.92. The baseline had never been written down, and three weeks of work had to be explained.',
      resources: {
        'cs50p': 'Follow the parts on variables, conditionals and loops, and solve the first exercises of each.',
        'pro-git': 'Read the introduction and the part on recording changes, and try every command in a test folder.',
      },
      exercises: [
        ['Create the environment, run the rain program and make a commit that names both scores.', '"git log" shows your message, and "git status" does not list the .venv folder.', 'If Git asks who you are, set user.name and user.email with "git config --global".'],
        ['Add the list weekend = [0, 1, 1, 0, 0, 0, 0, 0, 0, 1] and score the rule "late on weekends".', 'The rule is right in 8 of 10 cases, the same as the rain rule.'],
        ['Now predict "late" only if it rains and it is a weekend. Then try "or" instead of "and".', '"and" gives 0.8 and "or" gives 0.8 as well. Write down which orders each rule gets wrong, because they differ.', 'Use: guess = 1 if wet and free else 0'],
        ['Delete a bracket, an indentation and a quotation mark, one after the other, and read each error message.', 'For each of the three you can point to the line number and say in your own words what Python complains about.', 'Read the last line of the message first.'],
      ],
      tools: ['python', 'vscode', 'git', 'jupyterlab'],
      skills: ['Python basics', 'Virtual environments', 'Git basics', 'Baselines'],
      quiz: [
        { q: 'What does this program print?', lang: 'python', code: `
hits = 0
for truth, guess in zip([1, 0, 1, 1], [1, 1, 1, 0]):
    if truth == guess:
        hits = hits + 1
print(hits)
`, prints: true, a: ['2', '3', '4'], why: 'The pairs are (1,1), (0,1), (1,1) and (1,0). Only the first and the third are equal.' },
        { q: 'Of 500 loans, 460 were paid back. What accuracy does the answer "always paid back" reach?', n: 0.92, tol: 0.001, calc: '460 / 500', why: '460 of 500 is 0.92. A model for these loans has to be compared with this number, not with 0.5.' },
        { q: 'Why does each project get its own virtual environment?', a: ['So that package versions of one project cannot break another', 'Because Python programs run faster inside an environment', 'So that the program can run without an installed Python'], why: 'An environment separates packages. It changes neither the speed nor the need for Python itself.' },
        { q: 'A colleague reports an accuracy of 0.95 for a model that finds broken bottles. What do you ask first?', a: ['How many bottles are broken', 'Which computer trained the model', 'How many lines of code the program has'], why: 'If only 4% are broken, "never broken" already reaches 0.96, and the model is worse than the lazy answer.' },
        { q: 'Which entry belongs in .gitignore?', a: ['The .venv folder with the installed packages', 'The requirements.txt file with the versions', 'The first.py program that calculates the score'], why: 'The packages can be installed again from requirements.txt. The program and the list of versions are what you must keep.' },
      ],
      projects: ['scam-labels'],
      completion: ['A program that you typed yourself prints a score and a baseline', 'Your project folder has at least two commits', 'You scored at least 70% in the assessment'],
      bridge: 'Your rule was written by hand and lives in one long script; next you learn to pack a learner into functions and a class.',
      replaces: ['ml-m1'],
    },
  ],
  projects: [
    {
      key: 'scam-labels',
      title: 'Label 150 messages and beat a written rule',
      hours: 7,
      problem: 'Mobile users receive messages that promise prizes or ask for codes. Create your own small labelled data set, write a rule by hand, let a program learn a limit, and find out which of the two is better on messages that neither has seen.',
      useCase: 'Every supervised project starts with labels, and teams that write a poor labelling guide pay for it during all later steps.',
      skills: ['Labelling', 'Python loops', 'Baselines', 'Honest testing'],
      tools: ['python', 'git', 'vscode'],
      otherTools: ['Any spreadsheet program'],
      materials: '150 short messages, 75 of each kind. Take them from the SMS Spam Collection of the UCI Machine Learning Repository, which has 5,574 messages in one text file and is free. You may add your own messages if you replace every name, number and code. About 5 MB of disk space.',
      requires: ['needs-learning', 'first-score'],
      steps: [
        ['Write the labelling guide', 'Define in at most one page what counts as a scam. Add five border cases, such as advertising from a real shop, and decide each of them.'],
        ['Draw the messages', 'Choose 75 messages of each kind at random and mix them. Hide the original label in a separate file, so that you cannot see it while you label.'],
        ['Label twice', 'Label all 150 yourself. Ask a second person to label 50 of them with your guide only. Count how often you agree, and improve the guide where you do not.'],
        ['Lock away the test part', 'Give every message a random number. The first 100 are for learning. Save the other 50 in a file called test.csv and do not open it again before the last step.'],
        ['Write a rule by hand', 'Without counting anything, write down one rule, for example "contains a link or the word prize". Program it as a loop with a condition.'],
        ['Let the program find a limit', 'Calculate two numbers for each learning message: its length and its number of digits. Try every value as a limit, as in the pump example, and keep the limit with the fewest mistakes.'],
        ['Score everything once', 'Calculate the accuracy of the lazy baseline, the written rule and the learned limit on the 50 test messages. Count false alarms and missed scams separately.'],
        ['Explain the errors', 'Read every message that the best rule got wrong. Sort these messages into two or three groups and give each group a name.'],
      ],
      deliverables: ['The labelling guide with its border cases', 'learn.csv and test.csv with labels, free of personal data', 'A Python program that prints all scores', 'A one-page report with the table of scores and the error groups'],
      expected: 'A table with three rows and three columns: accuracy, false alarms, missed scams. Because half of the messages are scams, the lazy baseline is near 0.5. The number of digits usually separates the two kinds much better than most people expect.',
      rubric: [
        ['Labels', 30, 'The guide decides at least five border cases, and the agreement on 50 messages is reported as a number'],
        ['Honest test', 25, 'The 50 test messages were used once, and the history in Git shows the rule before the test score'],
        ['Program', 25, 'It runs from start to end with one command and prints the baseline, the rule and the learned limit'],
        ['Errors', 20, 'Every wrong message was read, and the groups are named with at least one example each'],
      ],
      mistakes: ['Changing the rule after looking at the test messages: the score is then no longer a test, so draw 50 new messages', 'Labelling while the original label is visible: you will agree with it too often', 'Leaving phone numbers or codes of real people in the file: replace them before the first commit'],
      extensions: ['Combine two limits with "or" and see whether the errors change', 'Repeat the learning step with only 20 messages, five times with different ones, and note how much the limit moves'],
      documentation: 'A README of half a page: where the messages come from, how to run the program, the table of scores, and what you would label differently next time.',
      portfolio: 'Show the labelling guide next to the table of scores. Few beginners show how their labels were made, and employers notice it.',
      interview: 'Tell how often you and the second person agreed, what you changed in the guide, and why the agreement limits the best score that any model could reach.',
      safety: 'Never open links from scam messages, and do not publish private messages of other people.',
    },
  ],
};
