export default {
  goal: 'Explain how a wish becomes working software, and write, run and repair a small program yourself.',
  modules: [
    {
      key: 'first-look',
      title: 'Follow one wish until it is working software',
      why: 'Typing code is only one part of this job, and the other parts make sense only when you have seen where they fit.',
      hours: 4,
      after: [],
      objectives: ['Name the steps between a wish and software that people use', 'Find the gaps in a rule that sounds complete', 'Read a program of eight lines and say what it prints', 'Explain how software engineering differs from programming'],
      topics: ['Requirements', 'A first look at code', 'Rules that change', 'The circle of work', 'Release'],
      terms: {
        'Program': 'A list of instructions that a computer carries out exactly as they are written.',
        'Code': 'The text of a program, written by people in a programming language.',
        'Requirement': 'A statement about what the software must do, clear enough to be checked.',
        'Test': 'A comparison between what a program does and what it should do.',
        'Bug': 'A mistake in software that makes it behave differently from what was intended.',
        'Release': 'The moment when a new version of the software goes to its users.',
      },
      lesson: [
        ['A wish is not yet a task', [
          'The librarian of a college says: "Students may keep a book for 14 days. After that, each day costs 5 rupees. Can you write a program for it?" The wish sounds complete. But a student brings a book back on day 14. Is it late already? Another one was ill for three months. Does he really pay for 76 days?',
          'A program cannot guess. If you do not ask, you decide these cases yourself, often without noticing it, and the first angry student finds your decision. So you ask. The librarian answers that day 14 is free, that day 15 costs 5 rupees, and that nobody pays more than 200. These answers are now a requirement, because you can check them.',
        ]],
        ['The same rule as code', [
          'Here is the rule in the language Python. The word "def" gives a piece of code a name, in this case "fine". It receives the number of days, and the indented lines say what to do with it. First they count the late days. If there are none, the answer is 0. Otherwise it is 5 rupees per day, but at most 200.',
          'The last two lines try five cases. Compare them with the words of the librarian. Day 14 costs nothing, and day 15 costs 5. After 90 days the calculation gives 76 x 5 = 380, and the limit reduces it to 200. You have just done a test.',
        ], { lang: 'python', code: `
def fine(days):
    late = days - 14
    if late <= 0:
        return 0
    return min(late * 5, 200)

for days in (10, 14, 15, 20, 90):
    print(days, "days:", fine(days), "rupees")
` }],
        ['Then the rule changes', [
          'A year later, the loan period becomes 7 days. In this short program you change one number. In real software, the 14 also stands in the reminder message, in the yearly report and on the website. Somebody corrects three places and forgets the fourth. Now the message promises 14 days, and the desk charges from day 8.',
          'Each part still works as its author wrote it. The software as a whole is wrong. Programming makes code work today. Software engineering keeps it correct while many people change it for years. That is why this path teaches history, tests, reviews and design next to code.',
        ]],
        ['The circle of work', [
          'The work runs in a circle. Somebody has a wish. You ask until you can write down examples. You change the code in one small step. A machine repeats all old and new examples. A colleague reads your change. The new version goes to the users. You watch how it behaves, and the next wish arrives.',
          'Keep the circle short. Suppose that you misunderstood the librarian. If you show her the result after two days, two days of work are lost. After six months, you have built six months on a mistake. Most methods in this path are ways to learn earlier that something is wrong.',
        ]],
        ['What fills the day', [
          'New people are surprised how much of the day is reading. You read code that others wrote, error messages, and questions from users. Before you add three lines, you often read three hundred. So write code for the person who reads it next. After half a year, that person is you.',
        ]],
      ],
      example: 'A bank asks for "a transfer limit of 50,000 per day". The developer asks whether a day starts at midnight or 24 hours after the first transfer, and the bank finds out that two departments had different answers.',
      resources: {
        'swe-google': 'Read the opening part, where the authors compare a short program with code that has to live for years.',
        'ossu-cs': 'Look only at the list of subjects, to see what a full degree in computing contains. You do not need to start any course now.',
      },
      exercises: [
        ['Calculate on paper what the library program answers for 13, 16, 54 and 55 days.', 'The answers are 0, 10, 200 and 200. The last one shows the limit at work.', 'Follow the indented lines one by one, and write down the value of "late".'],
        ['Take a real rule from your surroundings, for example the bus fare or the rules for attendance. Write five examples with the right answer, two of them exactly at a border.', 'You found at least two cases that the written rule does not decide.'],
        ['Read the notes about new versions of an app that you use. Sort five entries: a repair, a new wish, or a change that came from outside, such as a new law or a new phone.', 'Each entry has one label and one sentence that explains your choice.'],
      ],
      tools: [],
      skills: ['Reading requirements', 'Reading simple code'],
      quiz: [
        { q: 'A student returns a book after 27 days. How many rupees does the library program charge?', n: 65, unit: 'rupees', calc: 'min((27 - 14) * 5, 200)', why: '27 - 14 = 13 late days, and 13 x 5 = 65. This is below the limit of 200.' },
        { q: 'A gym says: "Members under 18 pay half." Which question do you need before you write code?', a: ['On which day does the age count?', 'Which programming language does the gym want for the program?', 'How many of the members are under 18 at the moment?'], why: 'Somebody turns 18 in the middle of a paid month. Without an answer you would decide this case yourself. The other two questions do not change the rule.' },
        { q: 'The desk charges the right amount, but the reminder message still names the old loan period. What went wrong?', a: ['One rule stood in two places, and only one was changed', 'Nothing, because both programs do exactly what their authors once wrote', 'The students did not read the new rule at the desk'], why: 'Users see the software as one thing. It is wrong when its parts contradict each other, even if no single part is broken.' },
        { q: 'What does this program print?', lang: 'python', code: `
def ticket(age):
    if age < 12:
        return 100
    return 250

print(ticket(12))`, prints: true, a: ['250', '100', 'Nothing, because the rule does not mention 12'], why: '12 is not smaller than 12, so the first return is skipped. Borders like this one are where rules are misunderstood most often.' },
        { q: 'Why do you show users an unfinished version after a few days?', a: ['A misunderstanding then costs days, not months', 'They can look for spelling mistakes while you program the remaining parts', 'It proves to the customer that the team is busy'], why: 'The early version is a question to the user: is this what you meant? The answer is worth most while little has been built on it.' },
      ],
      projects: ['written-rule'],
      completion: ['You can explain the library program line by line to somebody else', 'You scored at least 70% in the assessment'],
      bridge: 'You can read a small program now, but you have not run one on your own computer, and that needs a few tools.',
      replaces: [],
    },
    {
      key: 'first-program',
      title: 'Write, run and repair your first program',
      why: 'You will repeat the steps write, run, read the error and repair thousands of times, so they must feel natural early.',
      hours: 6,
      after: ['first-look'],
      objectives: ['Move between folders in a terminal and run a program there', 'Store values under names and calculate with them', 'Tell text and numbers apart', 'Use an error message to find the faulty line'],
      topics: ['Terminal and folders', 'Variables', 'Text and numbers', 'Error messages', 'Small steps'],
      terms: {
        'Terminal': 'A window in which you type commands and read the answers as text.',
        'Directory': 'Another word for a folder.',
        'Editor': 'A program for writing code, for example Visual Studio Code.',
        'Variable': 'A name that stands for a value, such as price for 40.',
        'String': 'A value that is text, written between quotation marks.',
        'Integer': 'A whole number without a decimal point.',
        'Traceback': 'The report that Python prints when a program stops with an error.',
      },
      lesson: [
        ['A terminal is a conversation', [
          'Programmers start most tools with text. In a terminal you type a command, press Enter and read the answer. The commands below create a folder, go into it, write two lines into a file and show them. "mkdir" means make directory, "cd" means change directory, "ls" lists a folder, and "cat" shows a file.',
          'The terminal always stands in one folder. If it says "No such file or directory", you are usually in the wrong one. On Windows, use the program Git Bash, which comes with the installation of Git. Then the commands of this path work there too.',
        ], { lang: 'bash', code: `
mkdir tea-stall
cd tea-stall
printf 'chai 40\\nsamosa 30\\n' > prices.txt
ls
cat prices.txt
` }],
        ['Names for values', [
          'Write the next lines in your editor, save them as bill.py, and type "python bill.py" in the terminal. On some systems the command is "python3". Python carries out the lines from top to bottom. The sign = stores the value on the right under the name on the left.',
          'The second total surprises many people. The cups changed to 5, but the total is still 120. Line 3 calculated it once and stored the result. A cell in a spreadsheet follows its sources. A variable does not. To get 200, you have to calculate again.',
        ], { lang: 'python', code: `
price = 40
cups = 3
total = price * cups
print("Total:", total)
cups = 5
print("Total:", total)
` }],
        ['Text that looks like a number', [
          'A value has a type. "40" in quotation marks is a string, so it is text. 40 without them is an integer. This matters because everything that a user types, and everything that you read from a file, arrives as text.',
          'Multiply the text by 3, and Python repeats it three times. No error appears, only a bill of 404,040 rupees. The function int() turns text into a whole number, and str() turns a number into text. Convert values as soon as they enter your program.',
        ], { lang: 'python', code: `
typed = "40"
print(typed * 3)
print(int(typed) * 3)
print("Total: " + str(int(typed) * 3) + " rupees")
` }],
        ['Read an error from the bottom', [
          'Sooner or later Python stops and prints a traceback. Beginners look away. Read it instead, and start at the last line. The sample writes a small program into a file, feeds it the text 40, and shows the end of the report.',
          'The last line names the problem: Python cannot join a string and an integer with a plus sign. The lines above show the place, with the line itself. Now you know what is wrong and where. The function input() delivered text, so the repair is int(input()).',
        ], { lang: 'bash', code: `
printf 'price = input()\\nprint(price + 10)\\n' > bill.py
echo 40 | python3 bill.py 2>&1 | tail -n 3
` }],
        ['Two lines, then run', [
          'Do not write fifty lines before you run them. After two or three new lines, save the file, start the program and look at the result. If something breaks, the cause is almost surely in the lines that you just wrote. If you see an old result, check first whether you saved the file. That mistake happens to professionals as well.',
        ]],
      ],
      example: 'A shop imported prices from a file as text and sorted them. The list started with 100, 1000 and 20, because text is compared letter by letter, and nobody noticed until a customer asked for the cheapest item.',
      resources: {
        'python-tutorial': 'Work through the informal introduction about numbers and text, and type every example yourself.',
        'missing-semester': 'Look for the part that introduces the shell, and try its first commands in your own terminal.',
      },
      exercises: [
        ['Install Python, Git and Visual Studio Code. Create a folder, write a program that prints your name and today\'s date as text, and start it from the terminal.', 'The terminal shows your line, and "ls" shows the file.', 'If the command "python" is not found, try "python3", or open a new terminal after the installation.'],
        ['Write a program that asks for a price and a number of pieces, and prints the total. If the total is above 500, subtract 50.', 'For 100 and 5 it prints 500, and for 100 and 6 it prints 550.', 'Use int(input("Price: ")) and an if with an indented line below it.'],
        ['Cause three different errors on purpose: use a name that does not exist, leave out a closing bracket, and add text to a number. Write down the last line of each report.', 'You find NameError, SyntaxError and TypeError, and can say what each one means.'],
      ],
      tools: ['python', 'vscode', 'git'],
      skills: ['Terminal basics', 'Python basics', 'Reading error messages'],
      quiz: [
        { q: 'What does this program print?', lang: 'python', code: `
a = 2
b = a
a = 7
print(b)`, prints: true, a: ['2', '7', '9'], why: 'Line 2 stores the value that a has at that moment. The later change of a does not reach b.' },
        { q: 'What does this program print?', lang: 'python', code: `print("5" + "5")`, prints: true, a: ['55', '10', 'A TypeError, because of the quotation marks'], why: 'Both values are strings, and the plus sign joins strings. Without quotation marks the result would be 10.' },
        { q: 'You type "python bill.py", and the answer is "No such file or directory". What do you check first?', a: ['Whether the terminal stands in the folder of the file', 'Whether line 1 of the program contains a mistake that stops it', 'Whether Python must be installed again'], why: 'The message says that the file was not found, so Python started but never saw a line of the program. Use "ls" to look into the current folder.' },
        { q: 'A traceback ends with: NameError: name \'totl\' is not defined. What is the likely cause?', a: ['A name is spelled differently in two places', 'The variable contains text, but the program needs a number there', 'The file was not saved in the right folder'], why: 'Python knows total but not totl. A wrong type would give a TypeError, and a missing file would give another message.' },
        { q: 'You changed the price in the editor, but the program still prints the old total. What is the most likely reason?', a: ['The file was not saved', 'Python remembers the old total until you restart the computer', 'The price must be written as text, in quotation marks'], why: 'Python reads the file from the disk each time. An unsaved change exists only in the editor.' },
      ],
      projects: ['written-rule'],
      completion: ['You can create a folder, write a program in it and run it without looking anything up', 'You found the cause of an error by reading its last line', 'You scored at least 70% in the assessment'],
      bridge: 'Your programs handle single values so far, but real data comes in long lists, and for that you need collections and loops.',
      replaces: ['software-engineering-m1'],
    },
  ],
  projects: [
    {
      key: 'written-rule', title: 'Turn a written fee rule into a program that others trust', hours: 5,
      problem: 'Parking places, libraries, hostels and couriers print their fees on a sheet of paper. The sheet looks clear until two people calculate different amounts. You take one real sheet, find its gaps, and write a program whose answers another person has checked.',
      useCase: 'Billing, tax and insurance software consists of hundreds of such rules, and each one started as a sentence that somebody understood in a wrong way.',
      skills: ['Finding gaps in a rule', 'First program', 'Checking by example'], tools: ['python', 'vscode'], otherTools: ['Paper and pencil'],
      materials: 'One written fee rule with at least three conditions, for example a photo of a parking sign with prices per hour, a daily limit and a free time. If you find none, use this one: first 30 minutes free, then 40 rupees for each started hour, at most 300 rupees per day. All software is free.',
      requires: ['first-look', 'first-program'],
      steps: [
        ['Copy the rule', 'Write the rule down word for word. Mark each number and each word that can be understood in two ways, such as "started hour", "from" or "until".'],
        ['Collect open questions', 'Write at least four questions that the text does not answer. Ask the person who applies the rule. If nobody can answer, decide yourself, and mark the answer as your own assumption.'],
        ['Make a table of examples', 'Calculate 12 cases by hand. At least 5 of them lie exactly at a border or one step beside it, for example 30, 31, 60 and 90 minutes.'],
        ['Write the program', 'Write a function that receives the minutes and returns the fee. Store each number of the rule under a name at the top of the file. The whole program needs fewer than 40 lines.'],
        ['Compare all cases', 'Let the program print the 12 cases with the expected and the calculated fee side by side. Correct the program, or your table, until all agree. Note for each difference who was wrong, you or the program.'],
        ['Give it to a stranger', 'Ask one person to calculate three new cases from the sheet without your help. Compare the results with your program, and discuss each difference.'],
        ['Change the rule', 'Raise the price and shorten the free time. Count how many lines you had to touch. If there were more than two, move the numbers to the top.'],
      ],
      deliverables: ['The rule with your marks and the list of questions and answers', 'The program with the 12 examples', 'Half a page about the differences that you found, and who was wrong'],
      expected: 'With the parking rule above, 30 minutes cost 0. For 31 minutes the text allows two readings: the hours may count from the arrival or from the end of the free time. Your notes name the chosen reading, and the program prints 12 lines in which both fees agree.',
      rubric: [
        ['Questions about the rule', 30, 'Four or more real gaps were found, and each has an answer or a marked assumption'],
        ['Choice of examples', 25, '12 cases, at least 5 at or beside a border, calculated by hand before the program ran'],
        ['Program', 25, 'All 12 cases agree, and each number of the rule stands in one place only'],
        ['Report', 20, 'It names each difference, its cause, and the result of the test with another person'],
      ],
      mistakes: ['Running the program first and copying its answers into the table. Then the table can never show a mistake, so calculate by hand before you start it', 'Treating each hour as begun or finished without asking. Compare 60 and 61 minutes to see what your program really does', 'Writing the price into several lines. The last step makes this visible at once'],
      extensions: ['Add a second type of vehicle with its own prices, without copying the function', 'Read the minutes from the keyboard, and answer politely when somebody types a word instead of a number'],
      documentation: 'Keep the photo or the text of the rule next to the program, together with the date. Rules change, and a reader must know which version you followed.',
      portfolio: 'Show the sheet, the four questions and the table. The questions are more interesting than the code.',
      interview: 'Tell which sentence of the rule had two meanings, how you found out, and what the difference would have cost a customer.',
      safety: 'Do not photograph people or number plates, and ask before you take pictures on private ground.',
    },
  ],
};
