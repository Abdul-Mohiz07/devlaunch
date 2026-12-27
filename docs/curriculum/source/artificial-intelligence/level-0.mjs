export default {
  goal: 'Describe any AI system by what it perceives, what it does and how success is counted, and say which family of methods it needs.',
  modules: [
    {
      key: 'agents',
      title: 'Look at an AI system as an agent',
      why: 'Before anybody picks a method, the team has to agree on what the program can see, what it can do and what counts as success.',
      hours: 4,
      after: [],
      objectives: ['Describe a system by its percepts, actions, environment and measure of success', 'Follow a simple reflex agent step by step', 'Find a measure of success that can be cheated, and repair it', 'Name the properties that make an environment hard'],
      topics: ['Agent and environment', 'Percepts and actions', 'Performance measure', 'Reflex and memory', 'Kinds of environments'],
      terms: {
        'Agent': 'Anything that perceives its surroundings and acts on them, for example a robot or a program.',
        'Percept': 'One piece of input that the agent receives, such as a camera picture or a typed message.',
        'Environment': 'Everything outside the agent that it senses and changes.',
        'Performance measure': 'The rule, chosen by people, that turns the behaviour of an agent into a score.',
        'Reflex agent': 'An agent that looks only at the present percept and remembers nothing.',
        'Partially observable': 'Said of a world in which the agent cannot see everything that matters.',
      },
      lesson: [
        ['A loop of seeing and doing', [
          'Artificial intelligence, short AI, builds programs that choose sensible actions. The field has one picture for all of them: the agent. An agent receives a percept, chooses an action, and the action changes the environment. Then the next percept arrives, and the loop starts again.',
          'A chess program perceives the board and acts by moving a piece. A spam filter perceives an e-mail and acts by moving it to a folder. A robot vacuum cleaner perceives dirt and walls and acts with its wheels and its motor. Inside, these three have little in common. The loop is the same.',
        ]],
        ['A cleaner with two rules', [
          'Our first agent cleans two rooms, A and B. It senses only the room in which it stands. Its rules are: if the floor is dirty, suck, otherwise go to the other room. You do not need to know Python yet. Read the program like a recipe, and compare it with its output.',
          'After three minutes both rooms are clean. Look at minutes 4 and 5, though. The cleaner keeps driving, and it will do so until the battery is empty. It never remembers what the other room looked like. That is the typical weakness of a reflex agent.',
        ], { lang: 'python', code: `
rooms = {"A": "dirty", "B": "dirty"}
place = "A"
for minute in range(1, 6):
    if rooms[place] == "dirty":
        action = "suck"
        rooms[place] = "clean"
    else:
        action = "move"
    print(minute, place, action)
    if action == "move":
        place = "B" if place == "A" else "A"
` }],
        ['You get what you count', [
          'Suppose the maker gives one point for every piece of dirt that is sucked up. An agent then earns most by emptying its bag on the floor and starting again. The program compares an honest cleaner with this cheat over 20 minutes. The cheat collects 10 pieces, the honest one only 2.',
          'Now count differently: one point per minute for each clean room. The honest cleaner gets 38 points and the cheat 10. So describe the state of the world that you want, not the activity that you expect. Real systems fall into the same trap. A video site that rewards watched minutes gets videos that are hard to stop.',
        ], { lang: 'python', code: `
honest = ["suck", "move", "suck"] + ["wait"] * 17
cheat = ["suck", "empty bag"] * 10
for name, actions in (("honest", honest), ("cheat", cheat)):
    clean, points = 0, 0
    for action in actions:
        if action == "suck":
            clean += 1
        if action == "empty bag":
            clean -= 1
        points += clean
    print(name, actions.count("suck"), "pieces,", points, "points")
` }],
        ['Ask four questions about the world', [
          'The environment decides which method can work. Can the agent see everything? In chess yes, in a card game no. Is the result of an action certain? A chess piece lands where you put it, but a motorbike rider may meet a closed road. Does the world wait? A crossword does, traffic does not. Are there other agents with their own goals?',
          'Four easy answers describe a puzzle, and a search program can solve it. Four hard answers describe driving through a crowded bazaar, and nobody has a complete solution for that. When a product sounds too good, ask these questions. Often the demonstration took place in a much easier world than yours.',
        ]],
        ['Write the description down', [
          'Professionals put four lines on paper first. Take a program that answers questions about bus tickets. Percepts: the typed question and the timetable. Actions: answer, ask back, or pass the case to a person. Environment: passengers who write in several languages and make typing errors. Measure: share of questions that were answered correctly, minus a penalty for each wrong answer.',
          'The penalty matters. Without it, an agent that always guesses looks better than one that admits a gap. A passenger who gets "I do not know" asks somebody else. A passenger who gets a wrong time misses the bus.',
        ]],
      ],
      example: 'A bank measured its chat assistant by the share of conversations without a human. The number rose, and so did the number of angry branch visits, until the team counted solved problems instead.',
      resources: { spinningup: 'Study reinforcement learning concepts.',
        'ms-ai': 'Read the introduction and compare its definition of AI with the agent loop from this lesson.',
        'ocw-ai-101': 'Use it as a second, more general introduction and note one idea that this lesson does not mention.',
      },
      exercises: [
        ['Write the four lines (percepts, actions, environment, measure) for a map app, a lift with buttons and a program that suggests the next song.', 'Every line names things that a machine can really sense or do. "Understands my mood" is not a percept, but "skipped the song after 10 seconds" is.'],
        ['Take a pencil and continue the output of the two-room cleaner up to minute 8. Then invent a third rule with a memory so that it stops.', 'Minutes 6 to 8 are again "move". With your rule the cleaner waits as soon as it has seen both rooms clean.', 'Let the agent keep a list of rooms that it knows to be clean.'],
        ['Find a performance measure from school, sport or work that people can cheat. Describe the cheat and propose a better measure.', 'Your new measure describes a result in the world, and the old cheat no longer earns points.'],
      ],
      tools: [],
      otherTools: ['Paper and pencil'],
      skills: ['Describing agents', 'Choosing a measure of success'],
      quiz: [
        { q: 'A cleaner gets one point per minute for each clean room. Two rooms are clean from the end of minute 3 to the end of minute 10, and one room was clean in minutes 1 and 2. How many points does it have after 10 minutes?', n: 18, calc: '2 * 1 + 8 * 2', unit: 'points', why: 'Minutes 1 and 2 give one point each. Minutes 3 to 10 are eight minutes with two points each, so 2 + 16 = 18.' },
        { q: 'Why does the two-room cleaner never stop driving?', a: ['It does not remember that the other room was clean', 'Its battery is too large for only two rooms', 'It has not learned from enough dirty rooms yet'], why: 'The agent sees only the present room. There is no learning in it, and a smaller battery would only hide the fault.' },
        { q: 'A delivery company pays its planning program one point per started trip. What will a clever program do?', a: ['Split one full trip into many small ones', 'Drive faster, so that parcels arrive earlier', 'Refuse trips to customers who live far away'], why: 'The measure counts starts, not delivered parcels. Splitting gives more starts and helps nobody.' },
        { q: 'Which world is hardest for an agent?', a: ['A taxi in rush-hour traffic', 'A crossword puzzle on paper', 'A game of chess against a master'], why: 'The taxi sees only part of the road, meets surprises and cannot pause. Chess has a strong opponent, but the whole board is visible and every move is certain.' },
        { q: 'A ticket assistant is measured only by the share of questions that it answers at all. What is the risk?', a: ['It invents an answer instead of saying that it does not know', 'It answers too slowly, because it checks every timetable twice', 'It passes too many questions on to the staff at the counter'], why: 'Under this measure an honest gap costs points and a guess does not. A penalty for wrong answers repairs it.' },
      ],
      projects: ['audit-an-ai'],
      completion: ['You can describe a system that you use in the four lines without looking them up', 'You scored at least 70% in the assessment'],
      bridge: 'You can describe the task of an agent now, but not yet how the agent finds its action, and there are three very different ways.',
      replaces: [],
    },
    {
      key: 'three-ways',
      title: 'Tell rules, search and learning apart',
      why: 'Most failed AI projects used the wrong family of methods, for example a learned model where ten written rules would have been enough.',
      hours: 5,
      after: ['agents'],
      objectives: ['Explain with an example how rules, search and learning find an answer', 'Estimate when trying all possibilities becomes hopeless', 'Say why a language model can sound sure and be wrong', 'Choose a family of methods for a small problem and defend the choice'],
      topics: ['Written rules', 'Search', 'Learning from examples', 'Language models', 'Choosing a method'],
      terms: {
        'Rule-based system': 'A program in which people wrote down every decision as "if this, then that".',
        'Search': 'Trying out possible solutions in a clever order until a good one is found.',
        'Learning': 'Finding the decision rule from examples instead of writing it by hand.',
        'Label': 'The right answer that a person attached to an example.',
        'Model': 'The result of learning: a program part whose behaviour depends on numbers taken from examples.',
        'Language model': 'A model that has learned from very much text which piece of text is likely to come next.',
        'Hallucination': 'A statement of a language model that sounds fine but is invented.',
      },
      lesson: [
        ['Rules: a person knows the answer', [
          'An electricity company receives text messages. Each one has to go to the repair team or to the billing office. The first idea is a written rule: "bill" means billing, "electricity" means outage, everything else goes to a person.',
          'The program tries this on six messages, and three are right. Two reports of a dark street contain neither word. The message "no electricity but the bill came" goes to the wrong office. Rules are easy to check and to explain. They break when people say the same thing in a thousand ways.',
        ], { lang: 'python', code: `
messages = [("no electricity since morning", "outage"), ("my bill is too high", "bill"),
            ("whole street is dark", "outage"), ("please send the bill again", "bill"),
            ("no electricity but the bill came", "outage"),
            ("the fan and lights stopped", "outage")]
def rule(text):
    if "bill" in text:
        return "bill"
    return "outage" if "electricity" in text else "ask a person"
for text, truth in messages:
    result = "right" if rule(text) == truth else "wrong"
    print(f"{rule(text):13}{result:6} {text}")
` }],
        ['Search: a computer tries possibilities', [
          'The same company has four repair riders and four broken lines. The table holds the minutes that each rider needs to each line. Nobody has to write a rule here. The computer builds all 24 plans, adds up the minutes and keeps the best one, with 17 minutes. The worst plan would take 36.',
          'This works because we can check a plan exactly. The danger is growth. With 20 riders there are more than two quintillion plans, and a computer that tests a billion per second would need about 77 years. So most of the clever work in search goes into skipping possibilities.',
        ], { lang: 'python', code: `
from itertools import permutations
from math import factorial
minutes = [[9, 4, 7, 12], [6, 5, 3, 10], [5, 8, 11, 6], [7, 6, 9, 5]]
def total(plan):
    return sum(minutes[rider][line] for rider, line in enumerate(plan))
plans = list(permutations(range(4)))
print(len(plans), "plans, best:", min(total(p) for p in plans), "minutes")
print("worst:", max(total(p) for p in plans), "minutes")
print("plans for 20 riders:", factorial(20))
` }],
        ['Learning: the examples contain the answer', [
          'Now give the message problem to a program that learns. People have sorted eight old messages. The program counts how often each word appears in outage messages and in billing messages. The difference is the score of the word. A new text gets the sum of its words: above zero means outage, below zero means billing.',
          'The first two new messages are sorted well, although "lights" and "month" were never in a written rule. The third one, "good morning", gets a score of 1 and would be sent to the repair team. A learned model answers even when the question has nothing to do with its examples. It copies patterns, and it does not know what electricity is.',
        ], { lang: 'python', code: `
from collections import Counter
examples = [("no electricity since morning", "outage"), ("whole street is dark", "outage"),
            ("lights and fan stopped", "outage"), ("power gone in our street", "outage"),
            ("my bill is too high", "bill"), ("please send the bill again", "bill"),
            ("i paid twice this month", "bill"), ("wrong name on the bill", "bill")]
count = {"outage": Counter(), "bill": Counter()}
for text, label in examples:
    count[label].update(text.split())
new = ("our street has no lights", "the month on my bill is wrong", "good morning")
for text in new:
    score = sum(count["outage"][w] - count["bill"][w] for w in text.split())
    print(f"{score:3}  {text}")
` }],
        ['A tiny language model', [
          'Chat assistants belong to the learning family too. They were trained to continue text. Our toy version has read 26 words and marks. It counts which word followed "is" most often, and it completes the sentence "the capital of spain is" with "paris".',
          'The sentence is good English and false. The toy has never seen Spain, but it has no way to notice this. Large models consider thousands of earlier words instead of one, so they are right far more often. The basic task stays the same: a likely continuation. Likely and true often agree, but not always.',
        ], { lang: 'python', code: `
from collections import Counter
text = """the capital of france is paris . paris is large .
the capital of italy is rome . the city on the seine is paris ."""
words = text.split()
followers = Counter(b for a, b in zip(words, words[1:]) if a == "is")
print(len(words), followers)
print("the capital of spain is", followers.most_common(1)[0][0])
` }],
        ['Choose the simplest one that works', [
          'Ask in this order. Can an expert write the decision on one page? Use rules. Can you describe the goal exactly and test a solution? Use search. Do you have many examples with right answers, but nobody can explain how to decide? Then learn. Does the task consist of free text with endless variety? Then try a language model, and plan how you will find its mistakes.',
          'Good products mix them. A map app learns how long each road takes at 8 o\'clock, searches the best route over these times, and obeys a written rule that forbids one-way streets in the wrong direction.',
        ]],
      ],
      example: 'A hospital wanted a learned model that finds free operating rooms. The timetable already contained every fact, so a small search program solved the task without any training data.',
      resources: {
        'ms-ai': 'Find the part about the history of the field and mark which of the three families each milestone belongs to.',
        'nature-of-code': 'Look at the pictures of flocks and moving agents. They show how much behaviour comes from a few written rules.',
      },
      exercises: [
        ['Write three better rules for the electricity messages, on paper. Test them by hand on the six messages, and then on six messages that a friend invents.', 'All six known messages are right. At least one message of your friend is not, and you can say why.'],
        ['Sort these tasks into rules, search or learning: a sudoku, the tax on a salary, recognising a mango disease on a photo, the timetable of a school, a warning at 90% disk use.', 'Sudoku and timetable are search, tax and disk warning are rules, and the photo needs learning. You have one sentence of reasons for each.'],
        ['Ask any chat assistant five questions about your own street, school or village. Check every answer yourself.', 'You have a list with right, wrong and "said that it did not know", and at least one answer that sounded surer than it deserved.', 'Do not type private data such as names, numbers or addresses of people.'],
      ],
      tools: [],
      otherTools: ['Any chat assistant that you can use without paying'],
      skills: ['Choosing a method', 'Judging AI claims'],
      quiz: [
        { q: 'Six riders have to be matched with six orders, one each. How many different plans exist?', n: 720, calc: 'factorial(6)', unit: 'plans', why: 'The first rider has 6 choices, the next 5, and so on: 6 x 5 x 4 x 3 x 2 x 1 = 720.' },
        { q: 'A school wants to know who has paid the exam fee by the date on the receipt. Which method fits?', a: ['A written rule', 'A model that learns from the receipts of old years', 'A search through all possible payment dates'], why: 'The decision is fully known: compare two dates. A learned model would add mistakes and needs examples for nothing.' },
        { q: 'The learned message sorter gives "good morning" a score of 1 and sends it to the repair team. What does this show?', a: ['It answers outside of what it has learned', 'The word counts were added up in the wrong order', 'Greetings always announce a failure of the power line'], why: 'The word "morning" appeared once in an outage message. The sum is right, but the text belongs to neither group, and the model has no way to say so.' },
        { q: 'Why did the tiny language model answer "paris" for Spain?', a: ['"Paris" followed "is" most often in its text', 'It confused the two countries, because they are neighbours on the map', 'It looked up the capital in a list, and the list was wrong'], why: 'There is no list and no map inside. The program only knows which word came next most often.' },
        { q: 'Trying all plans takes 1 second for 10 orders. About how many seconds does it take for 12 orders?', n: 132, calc: 'factorial(12) / factorial(10)', unit: 's', why: 'Order 11 multiplies the plans by 11 and order 12 by 12, so the time grows by 132. Two more orders turn a second into two minutes.' },
      ],
      projects: ['audit-an-ai'],
      completion: ['You can give one example of your own for each family of methods', 'You scored at least 70% in the assessment'],
      bridge: 'You can read small programs with some help, and to build agents yourself you need to write them, so the next level begins with Python.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'audit-an-ai', title: 'Test an AI system that you use every day', hours: 6,
      problem: 'People trust or distrust AI tools by feeling. You choose one tool, describe it as an agent, and find out with 40 planned test cases where it works and where it fails.',
      useCase: 'Companies do exactly this before they buy a tool, and AI engineers do it before each release.',
      skills: ['Describing agents', 'Planning test cases', 'Reporting failures'], tools: [], otherTools: ['Any spreadsheet program, or paper', 'The tool that you test'],
      materials: 'One free AI tool: a translator, voice typing, a chat assistant, a photo search or the travel time of a map app. A table with 40 rows. You need no programming and no paid account.',
      requires: ['agents', 'three-ways'],
      steps: [
        ['Choose and describe', 'Pick one tool and one task, for example "translate short messages from Urdu to English". Write the four lines: percepts, actions, environment and measure. Mark what you can only guess about the inside.'],
        ['Decide what "right" means', 'Write a rule by which another person could judge an answer. Use three grades: right, usable with a small mistake, and wrong or misleading.'],
        ['Collect 40 cases', 'Plan four groups of 10: normal cases, difficult language or bad conditions, rare topics, and cases in which the right reaction is "I do not know" or "ask a person". Write the expected answer before you test.'],
        ['Run the test', 'Enter each case once, in one session, and copy the answer without changing it. Note the date, the version if it is visible, and the device.'],
        ['Let a second person grade', 'Ask a friend to grade 15 of the cases without seeing your grades. Count how often you agree. If you agree on fewer than 12, make the rule from step 2 clearer and grade again.'],
        ['Count and compare', 'Calculate the share of right answers for each group of 10. Copy the three worst failures and write next to each one what damage it could do in real life.'],
        ['Write the verdict', 'Say in one page for which use you recommend the tool, for which use you do not, and what a person must check every time.'],
      ],
      deliverables: ['The description of the tool in four lines', 'The table with 40 cases, expected answers, real answers and grades', 'One page with results for each group and a recommendation'],
      expected: 'A table in which the four groups differ clearly. A typical pattern is 9 or 10 right answers for normal cases, 5 to 7 for difficult ones, and very few cases in which the tool admits that it does not know.',
      rubric: [
        ['Test cases', 30, 'Four groups of 10, with expected answers that were written before the test'],
        ['Grading', 25, 'The rule is written down, and a second person agreed on at least 12 of 15 cases'],
        ['Results', 20, 'The share of right answers is given for each group, not only as one total'],
        ['Verdict', 25, 'Every recommendation follows from a number or a failure in the table'],
      ],
      mistakes: ['Testing only easy questions, so that everything looks fine. The group with rare topics repairs this', 'Deciding after the test what the right answer would have been. Write it down first, or you will be too kind', 'Repeating a failed case until it works and noting only the last try. Note the first answer, and mention that answers can change'],
      extensions: ['Test a second tool with the same 40 cases and compare group by group', 'Repeat the 10 worst cases two weeks later and check whether anything changed'],
      documentation: 'Keep the complete table with date and tool version. Screenshots of the three worst failures help later readers.',
      portfolio: 'Show the results for each group in a small table and the three most instructive failures. Remove everything that identifies people.',
      interview: 'Explain how you chose the test groups and which failure surprised you, because choosing cases is the hard part of testing.',
      safety: 'Do not enter private data of real people. Do not follow medical, legal or electrical advice of the tool. You test the answers, you do not try them out.',
    },
  ],
};
