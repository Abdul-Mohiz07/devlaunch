export default {
  goal: 'Write small Python programs with decisions, loops, functions and collections, read and write files, keep a history with Git and protect your functions with automatic tests.',
  modules: [
    {
      key: 'control-functions',
      title: 'Decisions, loops and functions',
      why: 'Every program is built from choices, repetition and named pieces, and clear functions are the first thing a reviewer looks at.',
      hours: 6,
      after: ['first-program'],
      objectives: ['Choose between cases with if, elif and else in the right order', 'Write a function that returns a value instead of printing it', 'Repeat work over a list with a for loop and a running total', 'Explain why a name inside a function is not visible outside'],
      topics: ['if, elif and else', 'Functions and return values', 'for loops', 'Running totals', 'Local names', 'Default values'],
      terms: {
        'Condition': 'An expression that is either True or False, such as grams <= 500.',
        'Function': 'A named piece of code that receives inputs and gives back an answer.',
        'Parameter': 'The name inside a function for a value that the caller hands over.',
        'Return value': 'The answer that a function hands back to the code that called it.',
        'Loop': 'A way to carry out the same lines again for each item or until a condition changes.',
        'Scope': 'The part of a program in which a name can be used.',
      },
      lesson: [
        ['A decision with if, elif and else', [
          'A courier charges by weight. A parcel up to 500 grams costs 60 rupees. Up to 2000 grams it costs 110. A heavier parcel costs 110 plus 40 for each started kilogram above 2. A program for this rule must choose between three cases. The word "if" chooses by a condition, "elif" adds another condition, and "else" takes everything that is left.',
          'Python tests the conditions from top to bottom and uses the first one that is true. So the order matters. If you tested "grams <= 2000" first, a parcel of 300 grams would cost 110. Write the smallest limit first. Also look at the sign <=. A parcel of exactly 500 grams belongs to the cheap class, and the sign < would put it into the wrong one.',
        ]],
        ['Put the rule into a function', [
          'A function is a named piece of code. You define it once with the word "def", and you call it as often as you like. The parameter grams is the name for the value that the caller hands over. The word "return" hands the answer back.',
          'Beginners often use print where they need return. A function that only prints shows the answer on the screen, but the program cannot use it. With return you can write price(300) + price(800) and get a number. The sample also uses math.ceil, which rounds up. A parcel of 3500 grams is 1500 grams above the limit, which counts as 2 started kilograms. So it costs 110 + 2 x 40 = 190.',
        ], { lang: 'python', code: `
import math

def price(grams):
    if grams <= 500:
        return 60
    elif grams <= 2000:
        return 110
    else:
        extra_kg = math.ceil((grams - 2000) / 1000)
        return 110 + 40 * extra_kg

print(price(300), price(500), price(501), price(2000), price(3500))
` }],
        ['Repeat with a loop', [
          'A shop sends five parcels today. A for loop takes the items of a list one after the other and runs the indented lines for each of them. The variable total starts at 0 before the loop, and each round adds one price to it. This pattern is called a running total.',
          'Check the result by hand. The prices are 60, 110, 150, 110 and 190, and they add up to 620. The parcel of 2500 grams costs 150, because 500 grams above the limit count as one started kilogram. If the program prints 190 at the end, the line total = cost probably sits in the loop. It must read total += cost, which means "add to the old value".',
        ], { lang: 'python', code: `
import math

def price(grams):
    if grams <= 500:
        return 60
    elif grams <= 2000:
        return 110
    return 110 + 40 * math.ceil((grams - 2000) / 1000)

parcels = [300, 800, 2500, 1200, 3500]
total = 0
for grams in parcels:
    cost = price(grams)
    print(grams, "g:", cost)
    total += cost
print("Total:", total)
` }],
        ['Where names live', [
          'A name that you create inside a function exists only while that function runs. This is called local scope. It protects you, because two functions can both use the name tax without disturbing each other. It also means that a value must leave the function through return.',
          'In the sample, the function calculates 18 percent tax on 100 rupees and returns 118.0. The second print tries to use the name tax outside. Python answers with a NameError, and the text of the message names the missing word. When you see this error, first ask whether you wanted the value from a function. Then return it and store it in a variable at the place where you call the function.',
        ], { lang: 'python', code: `
def add_tax(amount):
    tax = amount * 0.18
    return amount + tax

print(add_tax(100))
try:
    print(tax)
except NameError as error:
    print("Error:", error)
` }],
        ['Small functions with clear names', [
          'A good function does one job, and its name says which one. The name price says more than calc2. Give a parameter a default value, for example def price(grams, express=False), when most callers need the same choice. Keep the number of parameters small. If a function needs six of them, it probably does two jobs.',
          'Before you write a function, write one example call and the result that you expect. If you cannot do that, you do not yet know what the function should do, and more code will not help.',
        ]],
      ],
      example: 'A courier company corrected a tariff bug that had been live for a month. The code used "less than" where the tariff said "up to". Every parcel of exactly 500 grams had been charged in the next class.',
      resources: {
        'python-tutorial': 'Read the parts on if statements, for statements and defining functions, and type the examples yourself.',
        'freecodecamp': 'Use the interactive exercises on functions and loops when you want more practice in the browser.',
      },
      exercises: [
        ['Write a function discount(total) that gives 10 percent off from 1000 rupees, and 20 percent off from 5000 rupees. Print the result for 999, 1000, 4999 and 5000.', 'The results are 999, 900, about 4499.1 and 4000. The border values 1000 and 5000 already get the lower price.', 'Test the largest limit first, or use and to give each case a range.'],
        ['Write a loop that goes through the list [4, 8, 15, 16, 23, 42] and prints the sum and how many numbers are larger than 10.', 'The sum is 108 and the count is 4.', 'Use two variables that start at 0 before the loop.'],
        ['Change the courier function so that it receives a second value, the number of kilometres, and adds 5 rupees for each started 10 km. Test it with three cases that you calculated by hand.', 'All three hand results agree with the program.', 'Use math.ceil again, and keep the old tariff in its own function.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Control flow', 'Writing functions', 'Reading simple loops'],
      quiz: [
        { q: 'A parcel weighs 4200 grams. The tariff is 110 rupees up to 2000 grams plus 40 for each started kilogram above. What does it cost?', n: 230, unit: 'rupees', calc: '110 + 40 * -(-(4200 - 2000) // 1000)', why: 'The part above 2000 grams is 2200 grams, which is 3 started kilograms. So the price is 110 + 3 x 40 = 230.' },
        { q: 'A price function tests "grams <= 2000" first and "grams <= 500" second. What is the result for a parcel of 300 grams?', a: ['It gets the price of the 2000 gram class, because the first true condition wins', 'It gets the price of the 500 gram class, because Python looks for the closest limit first', 'Python reports an error, because two of the conditions are true at the same time'], why: '300 is also smaller than 2000, and Python stops at the first true condition. The conditions may overlap, and then their order decides.' },
        { q: 'What does this program print?', lang: 'python', code: `
def double(x):
    return x * 2

print(double(double(3)))`, prints: true, a: ['12', '6, the value of the inner call only', '9, which is 3 times 3'], why: 'The inner call gives 6, and the outer call doubles it to 12.' },
        { q: 'A function calculates a total and prints it. Another part of the program needs the total for a bill. What is the best repair?', a: ['Replace print with return, and print where the function is called', 'Make the function print the total twice, so the bill part sees it', 'Move the whole function into the bill part of the program'], why: 'A printed value goes only to the screen. A returned value can be stored and used in more calculations, and the caller decides what to print.' },
        { q: 'The loop prints a correct price for each parcel, but the final total shows only the last price. What is the likely mistake?', a: ['The line says total = cost inside the loop instead of total += cost', 'The loop runs one time too often, so that one price is counted twice in the total', 'The list of parcels should have been sorted before the loop started to run'], why: 'The sign = replaces the old value in each round. The sign += adds to it, and this builds the sum.' },
      ],
      projects: ['statement-ledger'],
      completion: ['You can write a function with a hand-calculated example and a loop around it', 'You can say what a NameError means and how to repair it', 'You scored at least 70% in the assessment'],
      bridge: 'Your loops handled one list of numbers, but real data has labels, such as a name next to each mark, and that needs dictionaries and sets.',
      replaces: ['software-engineering-m1'],
    },
    {
      key: 'collections',
      title: 'Lists, dictionaries and sets for real data',
      why: 'Most programs spend their time storing, finding and counting things, and the container that you choose decides how simple the code becomes.',
      hours: 6,
      after: ['control-functions'],
      objectives: ['Store ordered values in a list and sort them without changing the original', 'Count and group items with a dictionary', 'Use a set to remove duplicates and compare groups', 'Explain why two names can point to the same list'],
      topics: ['Lists', 'Dictionaries', 'Sets', 'Sorting', 'Counting', 'Copies and references'],
      terms: {
        'List': 'An ordered collection of values that you can change.',
        'Dictionary': 'A collection that finds a value by its key, for example a price by the name of the item.',
        'Key': 'The label under which a dictionary stores a value.',
        'Set': 'A collection without order that holds each value only once.',
        'Index': 'The position of an item in a list, counted from 0.',
        'Reference': 'A link to a value in memory, so that two names can reach the same object.',
      },
      lesson: [
        ['A list keeps order', [
          'A teacher has five marks: 62, 48, 91, 75 and 48. A list stores them in this order, and the first item has the index 0. The index -1 means the last item. The functions len, max and sum work on a whole list, so the mean is sum divided by len.',
          'The function sorted returns a new list in ascending order and leaves the old one as it was. The method append changes the list itself. This difference causes many errors. If you want to keep the original order, use sorted. If you write marks.sort(), the original list is changed, and the function returns None.',
        ], { lang: 'python', code: `
marks = [62, 48, 91, 75, 48]
print(len(marks), max(marks), sum(marks) / len(marks))
print(sorted(marks))
print(marks[0], marks[-1])
` }],
        ['A dictionary finds by name', [
          'A tea stall wants to know which item sells best. The orders come as a list of names. A dictionary can count them: the key is the item, and the value is the number so far. The method get(item, 0) returns the stored number, or 0 if the item has not been seen yet.',
          'Searching a list means looking at every item. A dictionary jumps to the key almost directly, and this stays fast also with a million entries. The call max(counts, key=counts.get) asks for the key whose value is the largest. The argument key tells max what to compare.',
        ], { lang: 'python', code: `
orders = ["chai", "samosa", "chai", "chai", "pakora", "samosa"]
counts = {}
for item in orders:
    counts[item] = counts.get(item, 0) + 1
print(counts)
print(max(counts, key=counts.get))
` }],
        ['A set holds each value once', [
          'Two classes have attended a workshop. Which students came to both? A set answers this directly. The sign & gives the common members, the sign | gives all of them, and the sign - gives the members of the first set that are not in the second. A set has no order, so the sample sorts each answer before printing it.',
          'Converting a list to a set also removes duplicates. This is the quickest way to count different values, for example how many different customers placed orders today. Remember that you lose the order and that the items must not be lists, because they cannot be changed.',
        ], { lang: 'python', code: `
monday = {"ali", "sara", "omar"}
tuesday = {"sara", "zoya"}
print(sorted(monday & tuesday))
print(sorted(monday | tuesday))
print(sorted(monday - tuesday))
` }],
        ['Choose the container by the question', [
          'Ask what you will do most often. If the order matters or you need the item at a position, use a list. If you find values by a name, use a dictionary. If you only ask whether something is present, or you need to remove duplicates, use a set. A pair that must not change, such as a latitude and a longitude, fits a tuple.',
          'Beginners often keep two lists side by side, one with names and one with marks. This breaks as soon as one of them is sorted alone. A dictionary from name to mark cannot lose the connection.',
        ]],
        ['Two names, one list', [
          'The line b = a does not copy a list. It gives the same list a second name. A change through b is visible through a. This is a reference, and it is a common source of errors when a function changes a list that the caller still needs.',
          'In the sample, b.append(3) changes what a shows. The method copy makes a new list, and now c can change without touching a. For lists that contain other lists, copy is not deep enough. Then you need copy.deepcopy, or you avoid changing the data at all.',
        ], { lang: 'python', code: `
a = [1, 2]
b = a
b.append(3)
print(a)
c = a.copy()
c.append(4)
print(a, c)
` }],
      ],
      example: 'A food delivery team counted orders per district with two parallel lists. After one list was sorted for a report, every district showed the count of another one, and the error stayed unnoticed for a week.',
      resources: {
        'python-tutorial': 'Read the sections on lists, dictionaries and sets, and note which operations change the object and which return a new one.',
        'ods': 'Look only at the introduction to the list and set interfaces, to see what the common operations are called in other languages.',
      },
      exercises: [
        ['Count how often each word appears in the sentence "to be or not to be that is the question". Print the word with the highest count.', 'The words "to" and "be" appear twice. Your program names one of them.', 'Use split() to cut the text into words.'],
        ['Take the list [3, 7, 3, 9, 7, 1] and print the sorted list without duplicates, and the number of different values.', 'The list is [1, 3, 7, 9] and the count is 4.', 'Convert to a set, then call sorted on the set.'],
        ['Write a function that receives a list and returns a new list without changing the old one. For example, it returns the list with all values doubled. Prove with a print that the old list is the same.', 'The old list is unchanged after the call.', 'Build the new list with a loop and append.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Choosing data structures', 'Counting with dictionaries', 'Avoiding shared-list errors'],
      quiz: [
        { q: 'A list holds the marks 62, 48, 91, 75 and 48. What is the mean?', n: 64.8, tol: 0.01, calc: '(62 + 48 + 91 + 75 + 48) / 5', why: 'The sum is 324, and 324 divided by 5 students gives 64.8.' },
        { q: 'You need to know quickly whether a username is already taken, among 500,000 names. Which container fits best?', a: ['A set of the names', 'A list of the names in the order of registration', 'Two lists, one for names and one for numbers'], why: 'A set answers "is it present" almost directly. A list is searched item by item, and that gets slow with many names.' },
        { q: 'What does this program print?', lang: 'python', code: `
a = [1, 2]
b = a
b.append(3)
print(len(a))`, prints: true, a: ['3', '2', '5'], why: 'The names a and b point to the same list. The append through b changed it for both.' },
        { q: 'You sort a list of marks with marks.sort() and then print the result of that call. What do you see?', a: ['None, because the method sorts the list itself and returns nothing', 'The sorted list, because sorting and handing the result back is the purpose of the call', 'A new list with the same marks, still in the old order as before'], why: 'Methods that change a list in place return None. The function sorted returns a new list instead.' },
        { q: 'You count words with counts[word] = counts[word] + 1 and the program stops with a KeyError at the first word. What is missing?', a: ['A start value for words that are not yet in the dictionary', 'A sort of all the words in alphabetical order before the counting starts', 'A conversion of the whole dictionary into a list before the loop'], why: 'A new word has no entry yet. Use counts.get(word, 0) + 1, which gives 0 for words that were not seen.' },
      ],
      projects: ['statement-ledger'],
      completion: ['You can count and group data with a dictionary without a copied recipe', 'You can say when a change to a list is visible under a second name', 'You scored at least 70% in the assessment'],
      bridge: 'Your data lives only while the program runs, and the next step is to read it from files and to survive bad lines.',
      replaces: ['software-engineering-m2'],
    },
    {
      key: 'files-errors',
      title: 'Read files, parse text and handle bad input',
      why: 'Real data comes from files and users, and it is often wrong, so a program must read it carefully and fail in a way that people can understand.',
      hours: 6,
      after: ['collections'],
      objectives: ['Read and write text files with a with block', 'Parse a CSV file and report the lines that cannot be used', 'Catch an expected exception without hiding other mistakes', 'Save and load a structure as JSON'],
      topics: ['Files and the with block', 'CSV', 'Exceptions', 'Validation', 'JSON', 'Useful error messages'],
      terms: {
        'Exception': 'An object that Python raises when something goes wrong, which stops the program unless it is caught.',
        'CSV': 'A text format where each line is a row and commas separate the columns.',
        'JSON': 'A text format for numbers, text, lists and dictionaries that many programs understand.',
        'Parsing': 'Turning text into values that a program can use, such as numbers.',
        'Validation': 'Checking that input is acceptable before the program uses it.',
        'Encoding': 'The rule that maps characters to bytes in a file, such as UTF-8.',
      },
      lesson: [
        ['Open, use and close', [
          'A program reads a file with open. The with block closes the file at its end, even if an error happens inside. Without it you can leave files open, and on Windows an open file cannot be moved or deleted. Always write with open(name, "w", encoding="utf-8") for text. The encoding makes sure that names with accents or Urdu and Hindi letters survive.',
          'Writing with "w" erases the old content of the file. Use "a" to add at the end. Check the mode before you run a program on a file that you cannot replace.',
        ]],
        ['Parse a CSV and survive a bad row', [
          'A shop exports its sales as a CSV file with the columns item, qty and price. Some lines are broken: one has the word "two" for the quantity, and another has no item name. The program must not stop at the first problem, and it must not hide the problem either.',
          'The module csv reads each row into a dictionary with the column names as keys. The function parse_row converts the values and raises a ValueError for an empty item. The loop catches the error, prints the line number and the reason, and goes on. The header is line 1, so counting starts at 2. At the end the total is 120 + 125 = 245 rupees from the two good rows.',
        ], { lang: 'python', code: `
import csv

with open("sales.csv", "w", encoding="utf-8") as f:
    f.write("item,qty,price\\nchai,3,40\\nsamosa,two,30\\npakora,5,25\\n,2,10\\n")

def parse_row(row):
    if not row["item"]:
        raise ValueError("empty item")
    return row["item"], int(row["qty"]), int(row["price"])

total = 0
with open("sales.csv", encoding="utf-8") as f:
    for number, row in enumerate(csv.DictReader(f), start=2):
        try:
            item, qty, price = parse_row(row)
        except ValueError as error:
            print("line", number, "skipped:", error)
            continue
        total += qty * price
print("Total:", total)
` }],
        ['Catch what you expect', [
          'An except block should name the one error that you can handle. The bare form "except:" catches everything, including your own typing mistakes, and the program then goes on with wrong data. A bug that is hidden is worse than a bug that stops the program.',
          'The function average divides by the number of values. An empty list gives ZeroDivisionError. The caller knows what to do in this case and says so. The sample prints a message. If the code contained a misspelled name, the NameError would still reach the screen, because it is not caught.',
        ], { lang: 'python', code: `
def average(values):
    return sum(values) / len(values)

try:
    print(average([]))
except ZeroDivisionError:
    print("no values to average")
` }],
        ['JSON keeps structure', [
          'A list of dictionaries cannot be written into a plain text file without a format. JSON is the common choice. The function json.dumps turns a structure into text, and json.loads turns the text back. The result has the same lists, numbers and strings.',
          'JSON knows only a few types: text, numbers, true, false, null, lists and objects. A date or a set must be converted first, for example to text. The sample shows that the marks come back as a list of numbers, so the second mark is 48.',
        ], { lang: 'python', code: `
import json

data = {"student": "Sara", "marks": [62, 48]}
text = json.dumps(data)
print(text)
back = json.loads(text)
print(back["marks"][1])
` }],
        ['Check input at the border', [
          'Check data where it enters the program, once. After that, the rest of the code can trust it. A good error message says which line, which value and what was expected. "Invalid input" helps nobody. "line 3: quantity must be a whole number, got two" lets the person repair the file in a minute.',
        ]],
      ],
      example: 'A school office exported marks to a CSV file with a comma as the decimal sign, so 7,5 was split into two columns. The import program read every following column shifted by one and printed wrong grades, until somebody added a check of the column count.',
      resources: {
        'python-tutorial': 'Read the sections on reading and writing files, and on errors and exceptions, and run the examples.',
        'command-line-art': 'Look for the part on basic file handling in the shell, and try the commands for looking into files.',
      },
      exercises: [
        ['Write a program that creates the file sales.csv from this lesson, reads it, and prints the total of the valid rows. Add a third bad line with a negative quantity, and skip it with a message.', 'The program prints your messages and then a total that counts only the valid rows.', 'Raise ValueError in parse_row if the quantity is below 1.'],
        ['Save a list of three dictionaries, each with a name and a score, as JSON in a file. Read the file in a second program and print the best name.', 'The second program prints the right name without having the list in its code.', 'Use json.dump and json.load with a file object.'],
        ['Run a program that opens a file that does not exist. Read the error. Then catch FileNotFoundError and print a message that tells the user which file is missing.', 'The program prints a clear sentence and does not show a traceback.', 'Put only the open call in the try block.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['File handling', 'Error handling', 'Parsing and validation'],
      quiz: [
        { q: 'A file has 40 lines of sales data, and 3 lines cannot be parsed. The other lines have a value of 15 rupees each. What total does a program print that skips bad lines? The header is not counted in the 40.', n: 555, unit: 'rupees', calc: '(40 - 3) * 15', why: 'There are 37 good lines, and 37 x 15 = 555 rupees. The bad lines are reported and skipped.' },
        { q: 'Why is "except:" without an error name a bad habit?', a: ['It also catches your own mistakes, and the program goes on with wrong data', 'It makes the program slower, because Python must check every possible error in each line', 'It is forbidden by the language, and Python refuses to run the file at all'], why: 'The bare form catches every exception, including typing mistakes that you want to see. Name the error that you know how to handle.' },
        { q: 'What does this program print?', lang: 'python', code: `
import json

print(json.loads(json.dumps([1, "2", 3.5]))[1])`, prints: true, a: ['2', '1', '3.5'], why: 'The list goes through JSON and comes back unchanged. The item at index 1 is the text 2.' },
        { q: 'You open a file with "w" to add one line at the end of a log. What happens to the old lines?', a: ['They are erased, because "w" starts a new empty file', 'They stay in the file, and the new line is added after them at the end', 'Python asks the user whether the old lines should be kept or erased'], why: 'Mode "w" truncates the file. Mode "a" appends. The mistake is easy to make and cannot be undone without a backup.' },
        { q: 'A user uploads a CSV with a missing price in row 7. Which error message helps most?', a: ['Row 7: the price is empty, a whole number is expected', 'Invalid file, check it and upload it again after a while', 'Error 400: the request has failed because of a problem in the data'], why: 'A good message names the place, the problem and the expectation. The short messages force the user to search the whole file.' },
      ],
      projects: ['statement-ledger'],
      completion: ['You can read a CSV file and report every bad line with its number', 'You can name the error that you catch, and say why', 'You scored at least 70% in the assessment'],
      bridge: 'You can now build a useful program in a few files, but one wrong edit can destroy yesterday\'s working version, and that is what version control prevents.',
      replaces: [],
    },
    {
      key: 'git-history',
      title: 'Keep the history of your work with Git',
      why: 'Git lets you try changes without fear, find out when something broke, and share work, and every employer expects you to use it.',
      hours: 6,
      after: ['first-program'],
      objectives: ['Create a repository and record changes in commits with clear messages', 'Read the state of the working folder with git status and git diff', 'Undo an unwanted change before it is committed', 'Keep generated files and secrets out of the repository'],
      topics: ['Repository', 'Staging and commit', 'status, diff and log', 'Undoing changes', '.gitignore', 'Commit messages'],
      terms: {
        'Repository': 'A folder together with the complete history of its files, kept by Git.',
        'Commit': 'A saved snapshot of the project with a message and an author.',
        'Staging area': 'The place where you collect the changes that the next commit will contain.',
        'Working tree': 'The files in your folder as they are right now.',
        'HEAD': 'The name for the commit that you are currently standing on.',
        'Diff': 'The list of lines that differ between two versions.',
      },
      lesson: [
        ['Why history helps', [
          'Without version control, people save files as report_final, report_final2 and report_really_final. Nobody knows what differs between them. Git records every state that you choose to keep, and it can tell what changed, when, and why. If something breaks on Friday, you can compare it with Thursday.',
          'Git has three places. The working tree holds your files. The staging area holds the changes that you have picked for the next commit. The repository holds all commits. The command git add moves a change into staging, and git commit writes the staged changes into the repository.',
        ]],
        ['Make a repository and two commits', [
          'The sample creates a folder, starts a repository, and records two commits. The -c options give a name and an email for this one call. You will set them once with git config on your own machine. The command git log with a format shows one line per commit, the newest first.',
          'Write a message that finishes the sentence "This commit will ...". "Add fee rule for late books" is useful. "update" and "fix stuff" tell nothing when you search the history in a year. Make a commit for one idea. A commit that holds a new feature, a rename of five files and a repair is hard to read and impossible to undo in parts.',
        ], { lang: 'bash', code: `
git init -q -b main shop
cd shop
printf 'chai 40\\n' > prices.txt
git add prices.txt
git -c user.name=Asha -c user.email=asha@example.com commit -q -m "Add price list"
printf 'samosa 30\\n' >> prices.txt
git -c user.name=Asha -c user.email=asha@example.com commit -q -am "Add samosa price"
git log --format='%s'
` }],
        ['Look before you commit', [
          'Two commands show the state of the working tree. The command git status says which files are changed, staged or new. The command git diff shows the changed lines, with a minus before removed lines and a plus before added ones. Read the diff before every commit. You will find forgotten debug prints and files that do not belong.',
          'In the sample, the price of chai changes from 40 to 45. The short status shows M for modified, and the diff shows the old line and the new line. This is also how you review your own work.',
        ], { lang: 'bash', code: `
git init -q -b main shop
cd shop
printf 'chai 40\\n' > prices.txt
git add prices.txt
git -c user.name=Asha -c user.email=asha@example.com commit -q -m "Add price list"
printf 'chai 45\\n' > prices.txt
git status --short
git diff | tail -n 3
` }],
        ['Undo before you commit', [
          'If you have changed a file and want the last committed version back, use git restore with the file name. The change in the working tree is lost, and Git cannot bring it back, because it was never saved. If you have staged a file and want to take it out of the staging area, use git restore --staged.',
          'Once a change is committed, it is safe. Even a mistaken commit can be repaired by a new commit that reverses it. This is the reason to commit often in small steps.',
        ], { lang: 'bash', code: `
git init -q -b main shop
cd shop
printf 'chai 40\\n' > prices.txt
git add prices.txt
git -c user.name=Asha -c user.email=asha@example.com commit -q -m "Add price list"
printf 'chai 4000\\n' > prices.txt
git restore prices.txt
cat prices.txt
` }],
        ['Files that do not belong', [
          'Do not commit generated files, such as __pycache__ folders or build output. Do not commit passwords, keys or tokens. A file named .gitignore lists the patterns that Git should skip. A secret that was once committed stays in the history, even after you delete the file, and you must treat it as published and replace it.',
        ]],
      ],
      example: 'A student pushed a project with a database password in a config file. Within minutes, an automatic scanner on a public hosting site found it. She had to change the password and could not simply delete the file, because the history still held it.',
      resources: {
        'pro-git': 'Read the part on the basics of recording changes to the repository, and repeat each command in a test folder.',
        'github-docs': 'Look for the quickstart on creating a repository, so that you know how to put your local project online later.',
      },
      exercises: [
        ['Turn your fee program from Level 0 into a repository. Make three commits, each with a message that finishes "This commit will ...".', 'git log shows three lines with readable messages.', 'Make a real change between the commits, such as a new test case.'],
        ['Change a file, look at git diff, and then use git restore. Check with git status that the folder is clean again.', 'The status prints nothing in the short form.', 'Do this in a test folder first.'],
        ['Create a .gitignore for a Python project with the entries __pycache__/ and *.csv. Add a CSV file and check that git status does not list it.', 'The file does not appear in the status.', 'The file name must be .gitignore with the dot at the start.'],
      ],
      tools: ['git', 'vscode'],
      skills: ['Git basics', 'Commit hygiene', 'Reading diffs'],
      quiz: [
        { q: 'You edited a file and want the last committed version back. The change was not staged. Which command does it?', a: ['git restore followed by the file name', 'git commit followed by the name of the file and a message', 'git log followed by the name of the file that you changed'], why: 'The restore command replaces the file with the version from the last commit. The commit command would save your unwanted change.' },
        { q: 'A teammate asks why you committed 14 changes in one commit called "update". What is the main problem?', a: ['Nobody can understand it or undo a single idea from it', 'Git refuses commits that contain more than ten changes', 'The commit is stored twice and wastes disk space'], why: 'A commit should hold one idea with a message that explains it. Large mixed commits make review, search and undo difficult.' },
        { q: 'After "git add prices.txt" you change prices.txt again and run "git commit". Which version is committed?', a: ['The version from the moment of git add', 'The newest version that is now in the working folder', 'Both versions, saved as two separate commits in a row'], why: 'A commit takes what is staged. The later edit stays in the working tree until you add the file again.' },
        { q: 'You committed an API key by mistake and deleted the file in the next commit. What is the safe conclusion?', a: ['The key is in the history, so you must replace it', 'The key is gone, because the new commit removed the file', 'The key is safe, because only you can see the history'], why: 'Old commits keep the file. Anyone who has a copy of the repository can read the key, so you must create a new one.' },
        { q: 'What does the line starting with a plus sign mean in the output of git diff?', a: ['The line was added in the new version', 'The line was removed from the old version', 'The line contains an error that Git found'], why: 'A plus marks an added line and a minus marks a removed one. A changed line shows as one removed and one added line.' },
      ],
      projects: ['statement-ledger'],
      completion: ['You have a repository with at least three meaningful commits', 'You can use git diff and git restore without help', 'You scored at least 70% in the assessment'],
      bridge: 'You can save versions of your work, but you still check by hand whether the program works, and that gets slower with each new feature.',
      replaces: ['software-engineering-m3'],
    },
    {
      key: 'first-tests',
      title: 'Check your functions with automatic tests',
      why: 'A test turns "I think it works" into a statement that a machine repeats in a second after every change.',
      hours: 6,
      after: ['control-functions', 'git-history'],
      objectives: ['Write a test with an expected result for a function', 'Choose test cases at the borders of a rule', 'Run a test suite with pytest and read a failure', 'Prove that a test can fail by breaking the code on purpose'],
      topics: ['Assertions', 'Test cases', 'Border values', 'pytest', 'Failing tests', 'Test names'],
      terms: {
        'Assertion': 'A statement that must be true, and the program stops with an error if it is not.',
        'Test case': 'One input together with the result that you expect for it.',
        'Test suite': 'The whole collection of tests of a project.',
        'pytest': 'A Python tool that finds the functions named test_something and runs them.',
        'Regression': 'A feature that worked before and is broken by a later change.',
        'Border value': 'A value at the edge of a rule, such as the last day that is still free.',
      },
      lesson: [
        ['An assertion is a question with an answer', [
          'The library rule says that day 14 is free and that each later day costs 5 rupees up to 200. You can try the function by hand, but you will not repeat 20 cases after every change. An assertion does it for you. The line assert fine(14) == 0 means "this must be true". If it is false, Python stops with an AssertionError, and the text after the comma tells the reader what went wrong.',
          'The sample checks four cases that you calculated before you looked at the program. Writing the expected result first is the important part. If you copy the output of the program into the test, the test can never find a mistake.',
        ], { lang: 'python', code: `
def fine(days):
    late = days - 14
    return 0 if late <= 0 else min(late * 5, 200)

assert fine(14) == 0, "day 14 must be free"
assert fine(15) == 5
assert fine(50) == 180
assert fine(90) == 200
print("all checks passed")
` }],
        ['Test at the borders', [
          'Most mistakes sit at the edges of a rule: the last free day, the first paid day, the limit, zero, and one past the limit. A test list for the fine function should contain 13, 14, 15, 53, 54 and 90. The values 54 and 55 are interesting, because 40 late days cost exactly 200, and 41 would cost 205 without the limit.',
          'Also test things that should not happen. What does the function do with -3 days? The rule says nothing. That is a question for the librarian, and the answer becomes a new test. Tests are a precise form of the requirements.',
        ]],
        ['Can the test fail?', [
          'A test that has never failed has not proved anything. After you write it, break the code on purpose: change <= to < in the function, and see whether a test turns red. This idea is the start of mutation testing, and you can do it by hand.',
          'The sample runs the same checks against two versions of the function. The wrong version uses < and gives 5 for day 14. The check for day 14 catches it. Without that test, the error would reach the readers.',
        ], { lang: 'python', code: `
def fine_ok(days):
    late = days - 14
    return 0 if late <= 0 else min(late * 5, 200)

def fine_wrong(days):
    late = days - 14
    return 0 if late < 0 else min((late + 1) * 5, 200)

for name, fine in (("ok", fine_ok), ("wrong", fine_wrong)):
    try:
        assert fine(14) == 0, "day 14 must be free"
        print(name, "passed")
    except AssertionError as error:
        print(name, "failed:", error)
` }],
        ['pytest finds and runs your tests', [
          'You do not need to write the loop yourself. Put functions with names that start with test_ into a file called test_something.py. Run the command python -m pytest in the folder, and pytest collects all of them, runs them, and prints one line with the result. For a failure it shows the line, the values on both sides of the comparison, and the file.',
          'The sample writes a small module and a test file, runs pytest and keeps only the last line without its time. Three tests pass. Run the command after each small change. If a test fails after your edit, the cause is in the lines that you just touched.',
        ], { lang: 'bash', code: `
cat > fees.py <<'EOF'
def fine(days):
    late = days - 14
    return 0 if late <= 0 else min(late * 5, 200)
EOF
cat > test_fees.py <<'EOF'
from fees import fine

def test_last_free_day():
    assert fine(14) == 0

def test_first_paid_day():
    assert fine(15) == 5

def test_limit():
    assert fine(90) == 200
EOF
python3 -m pytest -q 2>&1 | tail -n 1 | sed 's/ in .*//'
` }],
        ['What a good test looks like', [
          'Give each test one reason to fail, and a name that says it: test_last_free_day tells you the failing rule without opening the file. Keep a test independent of the others, so that it does not need them to run first. Do not test the language itself, for example that 1 + 1 is 2.',
          'Commit tests together with the code. When a user reports a bug, first write a test that fails because of it, then repair the code until it passes. The bug can then never return without notice.',
        ]],
      ],
      example: 'A team changed a rounding rule in a price function. One old test of a 10 percent discount failed within seconds, and the developer found that the invoices of customers with two items would have been 1 paisa too low.',
      resources: {
        'pytest-docs': 'Read the getting started part, and run the first test example in your own folder.',
        'eng-practices': 'Look for the part about tests in a change, and note what reviewers expect to find there.',
      },
      exercises: [
        ['Write tests for the courier price function from the first module of this level. Use at least 8 cases, 4 of them at borders. Use calculated expected values.', 'All tests pass, and you can explain each border.', 'The borders are 500, 501, 2000 and 2001 grams.'],
        ['Break your function on purpose in three ways: change a sign, change a number, remove a branch. Run the tests after each change.', 'At least one test fails each time. If none fails, add a test for that case.', 'Use git restore to go back after each experiment.'],
        ['Think of a bug report: "A parcel of 0 grams costs 60 rupees". Write a test that shows what you think the right answer is, and decide with a classmate who plays the customer.', 'You have a test with a decision, and you wrote down who decided.', 'The decision might be to reject the input with a ValueError.'],
      ],
      tools: ['python', 'git', 'vscode'],
      skills: ['Writing unit tests', 'Border value analysis', 'Using pytest'],
      quiz: [
        { q: 'The library fine is 5 rupees for each late day, up to 200. What does a test at the limit expect for a book that is 41 late days over the free period?', n: 200, unit: 'rupees', calc: 'min(41 * 5, 200)', why: '41 x 5 = 205, which is above the limit, so the fine is 200. This is a case that only a border test finds.' },
        { q: 'A developer runs the program, copies its output for five inputs and pastes it into the test as the expected values. What is wrong with this?', a: ['A mistake in the program is now also in the tests, so nothing can fail', 'The tests become too long to read, and nobody wants to maintain them later on', 'pytest cannot compare numbers that came from a program'], why: 'A test needs an independent expected value, from the rule or a hand calculation. Otherwise it only confirms what the program does.' },
        { q: 'A test suite has been green for months. You change a < to <= in the code and all tests stay green. What does this show?', a: ['No test covers the border where the sign matters', 'The change was harmless', 'The tests are very good, because they are stable'], why: 'A change that no test notices points to a gap. Add a test with a value exactly on that border.' },
        { q: 'What does this program print?', lang: 'python', code: `
def fine(days):
    late = days - 14
    return 0 if late <= 0 else min(late * 5, 200)

print(fine(13), fine(15))`, prints: true, a: ['0 5', '0 0', '-5 5'], why: 'Day 13 gives late = -1, which is not above 0, so the fine is 0. Day 15 gives late = 1 and 5 rupees.' },
        { q: 'A user reports a bug in your function. What should you do first?', a: ['Write a failing test that shows the bug, and then repair the code', 'Repair the code first, then check by hand that the user is happy with it', 'Delete the old tests, because they did not find it'], why: 'The failing test proves that you understood the bug. After the repair it guards against the return of the same bug.' },
      ],
      projects: ['statement-ledger'],
      completion: ['You have a test file with border cases for one of your functions', 'You broke a function on purpose and saw a test fail', 'You scored at least 70% in the assessment'],
      bridge: 'You can build and check small programs alone, and the next level uses classes to model things and measures how much work an algorithm needs.',
      replaces: ['software-engineering-m3'],
    },
  ],
  projects: [
    {
      key: 'statement-ledger', title: 'Read a wallet statement and report where the money went', hours: 14,
      problem: 'A student keeps a statement of a mobile wallet as a CSV file with about 150 lines, and some lines are broken. You write a program that reads the file, sorts each payment into a category, and prints the total for each category and each month. A second reader must be able to trust the totals.',
      useCase: 'Accounting tools, expense apps and banking back offices all start by reading a messy export and turning it into totals that people can check.',
      skills: ['Files and CSV', 'Dictionaries', 'Functions', 'Tests', 'Git'],
      tools: ['python', 'git', 'vscode'],
      otherTools: [],
      materials: 'Invented data only. You generate the file yourself with a small script of your own: 150 lines with the columns date, description and amount in rupees, spread over 3 months, with about 8 lines that are broken on purpose (a missing amount, a date like 31-02, a word instead of a number). No real bank data and no real names.',
      requires: ['control-functions', 'collections', 'files-errors', 'git-history', 'first-tests'],
      steps: [
        ['Create the repository', 'Make a folder with git init and add a .gitignore that skips __pycache__ and the generated CSV. Commit it with a first message.'],
        ['Generate the invented statement', 'Write generate.py with a fixed list of descriptions such as "bus pass", "tea stall" and "mobile load". Write 150 lines in the format 2025-03-07,tea stall,-45. Add 8 broken lines at known places and note their line numbers.'],
        ['Write the parser', 'Write parse_line, which returns a date, a text and an integer amount, and raises ValueError with a readable reason for a broken line. Test it with at least 6 cases, three of them broken, before you use it.'],
        ['Read the file and report the bad lines', 'Read all lines with csv.DictReader and print each rejected line with its number and reason. The number of rejected lines must equal the 8 that you planted.'],
        ['Add categories', 'Store a dictionary from a word to a category, for example "tea" to food. Write category_of(text) that returns "other" for unknown words. Test it with a description that has capital letters.'],
        ['Total by month and category', 'Use a dictionary whose key is a pair of month and category. Print one line for each pair, sorted by month and then by amount. Check three totals by hand with a calculator.'],
        ['Check that the totals add up', 'Write a test that the sum of all category totals equals the sum of all accepted amounts. Add a test with a file of 5 lines whose result you calculated on paper.'],
        ['Save the result and the history', 'Write the totals into a JSON file. Make commits in small steps, with at least 8 commits in total, each with a clear message.'],
      ],
      deliverables: ['The repository with at least 8 commits', 'generate.py, the parser, the report and a test file with at least 12 tests', 'A short README with the command that runs everything and what the output means', 'The JSON file with the totals'],
      expected: 'The program prints exactly 8 rejected lines with reasons, then a table of totals such as "2025-03 food -1230". The sum of all categories equals the sum of the accepted amounts, and the tests pass with one command.',
      rubric: [
        ['Correctness of the totals', 30, 'Three totals that you calculated by hand agree, and the check of the sum passes'],
        ['Handling bad lines', 25, 'All 8 planted lines are reported with number and reason, and no good line is lost'],
        ['Tests', 20, 'At least 12 tests, with border cases for dates and amounts, expected values from hand calculation'],
        ['Code structure', 15, 'Each function does one job, names say what it does, and no category is written in two places'],
        ['History and README', 10, 'At least 8 clear commits, and a stranger can run the program from the README'],
      ],
      mistakes: ['Skipping a broken line silently, so that the totals are wrong without a sign. Count the rejected lines and compare with the planted number', 'Using the output of the program as expected values in the tests. Calculate three results by hand first', 'Storing the amounts as text and adding them as text. Convert at the border, in parse_line', 'Committing the generated CSV or a huge JSON file. Add them to .gitignore'],
      extensions: ['Add a command line argument for the month that should be reported', 'Detect lines that appear twice with the same date, text and amount, and report them as possible duplicates'],
      documentation: 'The README names the input format, the categories, the command to run the program, and the command to run the tests. Write down the assumption about what happens to a line that matches two categories.',
      portfolio: 'Show the rejected-lines report and the test output next to the totals. A reader sees at once that you thought about bad data.',
      interview: 'Explain how you made sure that no line was lost, and which test would have caught the mistake of a missing month.',
      safety: 'Use invented data. A real statement contains private information about you and about other people, and it must not go into a public repository.',
    },
  ],
};
