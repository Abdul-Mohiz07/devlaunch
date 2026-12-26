export default {
  goal: 'Write tested Python programs that describe a small world and search it for the best route.',
  modules: [
    {
      key: 'python-steps',
      title: 'Write your first decisions in Python',
      why: 'Every agent in this path is a Python program, and the core of an agent is a function that turns a percept into an action.',
      hours: 9,
      after: ['three-ways'],
      objectives: ['Store facts in variables and calculate with them', 'Write a function that chooses between several actions', 'Repeat steps with "while" and "for"', 'Read an error message and find the line that caused it'],
      topics: ['Variables and types', 'Functions', 'if, elif, else', 'while and for', 'Error messages'],
      terms: {
        'Variable': 'A name for a value, so that you can use the value again later.',
        'Type': 'The kind of a value, for example whole number (int), decimal number (float), text (str) or truth value (bool).',
        'Function': 'A named piece of program that takes values and returns a result.',
        'Condition': 'An expression that is either True or False.',
        'Loop': 'A part of the program that is repeated.',
        'Traceback': 'The message that Python prints when it stops because of a mistake.',
      },
      lesson: [
        ['Give names to facts', [
          'A delivery robot has 64% battery, and the customer lives 12 streets away. One street costs 3%. Can it drive there and back? In Python you store each fact under a name and calculate with the names. The robot needs 12 x 3 x 2 = 72%, so the comparison prints False.',
          'Every value has a type. Text stands in quotes, numbers do not. The last line shows why this matters: "6" + "4" glues two texts together and gives 64, while 6 + 4 gives 10. The sign // divides without the rest, and % gives only the rest.',
        ], { lang: 'python', code: `
battery = 64                # percent
distance = 12               # streets to the customer
needed = distance * 3 * 2   # 3 percent per street, there and back
print("needs", needed, "percent, enough:", battery >= needed)
print(battery / 10, battery // 10, battery % 10)
print("6" + "4", 6 + 4)
` }],
        ['A function that decides', [
          'The brain of a simple agent is one function. It receives the percept in brackets and returns an action. Python checks the conditions from top to bottom and stops at the first one that is true. The indented lines belong to the condition above them.',
          'The order is part of the decision. With 8% battery the robot calls for help, although 2 streets would cost only 6%. The safety rule stands first, so it wins. Move it to the end, and the robot delivers the parcel and stops on the road back.',
        ], { lang: 'python', code: `
def choose(battery, has_parcel, distance):
    if battery <= 10:
        return "call for help"
    elif battery < distance * 3:
        return "charge"
    elif has_parcel:
        return "deliver"
    else:
        return "fetch parcel"

print(choose(64, True, 12))
print(choose(30, True, 12))
print(choose(8, True, 2))
print(choose(64, False, 12))
` }],
        ['Repeat until something is true', [
          'An agent acts many times, so it needs a loop. "while" repeats its lines as long as the condition holds. This robot starts with 40% and drives street by street. After 11 streets only 7% are left. It charges to 100%, drives the last street and arrives with 97%.',
          'Two mistakes are typical here. If you forget the line that counts the streets, the condition stays true for ever. Stop such a program with Ctrl+C. And one equals sign stores a value, while two equals signs compare: "street = 12" and "street == 12" are different things.',
        ], { lang: 'python', code: `
battery = 40
street = 0
while street < 12:
    if battery < 10:
        print("after", street, "streets:", battery, "percent, charging")
        battery = 100
    battery = battery - 3
    street = street + 1
print("arrived with", battery, "percent")
` }],
        ['Go through a list', [
          'A day has several trips. A list holds them in order, in square brackets. "for" takes one element after the other and gives it the name "streets". The pattern in this program appears everywhere in AI: start with a first candidate, look at all others, and replace it whenever a better one appears.',
          'Here the best value is the longest trip, 14 streets. In later modules it will be the cheapest route or the strongest move in a game. The four trips use 120% in total, so the robot has to charge at least once during the day.',
        ], { lang: 'python', code: `
trips = [12, 5, 9, 14]
used = 0
longest = trips[0]
for streets in trips:
    used = used + streets * 3
    if streets > longest:
        longest = streets
print(len(trips), "trips use", used, "percent, the longest has", longest, "streets")
` }],
        ['Read the message from the bottom', [
          'Your programs will fail many times a day, and this is normal. Start with the last line of the traceback. Here it says that text and a whole number (int) cannot be added. Then read the line number and look at the small arrows under the code.',
          'The cure is str(needed), which turns the number into text, or a comma inside print. Do not change lines at random. Say in your own words what Python expected and what it got, and only then repair it.',
        ], { lang: 'text', code: `
Traceback (most recent call last):
  File "robot.py", line 4, in <module>
    print("charge first, needs " + needed)
          ~~~~~~~~~~~~~~~~~~~~~~~^~~~~~~~
TypeError: can only concatenate str (not "int") to str
` }],
      ],
      example: 'The control program of a warehouse robot contains hundreds of such functions, and the first condition in most of them is a safety check.',
      resources: {
        'cs50p': 'Watch the parts on functions, conditionals and loops, and solve the small problems that belong to them.',
        'think-python': 'Read the opening parts up to loops when you want a slower explanation with more exercises.',
      },
      exercises: [
        ['Extend "choose" with a fourth value "raining". In rain, one street costs 4% instead of 3%.', 'choose(40, True, 12, False) returns "deliver" and choose(40, True, 12, True) returns "charge".', 'Calculate the cost for one street first and store it under its own name.'],
        ['Write a function that takes a list of temperatures from a server room and returns how many are above 30.', 'The list [28, 31, 30, 35, 29] gives 2, and an empty list gives 0.'],
        ['Simulate a lift: it starts at floor 0 and gets the list [3, 1, 4]. Print every floor that it passes on the way.', 'It passes 3 + 2 + 3 = 8 floors in total and ends on floor 4.', 'Use a while loop inside a for loop.'],
        ['Break the program from the second section in five ways: a missing colon, a wrong name, a wrong indentation, a missing bracket and text instead of a number. Write down each message.', 'You have five messages and one short sentence for each that says what it means.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Python basics', 'Reading error messages'],
      quiz: [
        { q: 'What does this program print?', lang: 'python', code: `battery = 50
for street in range(3):
    battery = battery - 4
print(battery)`, prints: true, a: ['38', '46', '42'], why: 'range(3) repeats the line three times, so 50 - 12 = 38. The print line is not indented and therefore runs only once, after the loop.' },
        { q: 'A robot has 90% battery and must keep a reserve of 10%. It uses 3% per street and has to come back. How many full streets away may the customer live?', n: 13, calc: 'floor((90 - 10) / (3 * 2))', unit: 'streets', why: '80% are available, and every street of distance costs 6%. 80 / 6 = 13.3, so 13 full streets.' },
        { q: 'A program prints "TypeError: can only concatenate str (not "int") to str". What happened?', a: ['Text was added to a number', 'A name was used before it got a value', 'A text was longer than Python allows'], why: '"Concatenate" means to join texts. A name without a value would give a NameError.' },
        { q: 'In "choose", somebody moves the check "battery <= 10" to the last place. What changes with 8% battery, a parcel and 2 streets?', a: ['The robot delivers', 'It still calls for help, because that rule is the most important one', 'Python reports an error, because the order is wrong'], why: 'Python takes the first true condition. 8 is not below 6, and the robot has a parcel, so "deliver" comes first. Importance exists only as order.' },
        { q: 'A while loop with the condition "street < 12" never ends. What is the most likely reason?', a: ['Nothing inside the loop changes "street"', 'The number 12 is too large for a while loop', 'The condition should be written with two equals signs'], why: 'The condition is checked again before each round. If its value cannot change, it stays true.' },
      ],
      projects: ['cleaning-robot'],
      completion: ['You wrote "choose" again from memory, and it gives the same four answers', 'You scored at least 70% in the assessment'],
      bridge: 'Your robot knows a few numbers, but no map, and for a map you need better containers than single variables.',
      replaces: ['artificial-intelligence-m1'],
    },
    {
      key: 'world-as-data',
      title: 'Represent a world as data',
      why: 'An algorithm can only reason about what is written down, so the way you store the world decides what your agent is able to do.',
      hours: 9,
      after: ['python-steps'],
      objectives: ['Store a map in a list of texts and read single cells', 'Write a function that returns the reachable neighbours of a cell', 'Choose between list, tuple, dictionary and set', 'Avoid the mistake of changing a state by accident'],
      topics: ['Grids', 'Rows and columns', 'Dictionaries', 'Sets', 'Tuples as states', 'Memory of an agent'],
      terms: {
        'List': 'An ordered collection that can be changed.',
        'Tuple': 'An ordered collection that cannot be changed, written in round brackets.',
        'Dictionary': 'A collection that finds a value by its key, like a phone book.',
        'Set': 'A collection without order and without duplicates that answers "is it in there?" very quickly.',
        'Index': 'The position of an element, counted from 0.',
        'State': 'A complete description of the situation, as far as the agent needs it.',
      },
      lesson: [
        ['A map made of text', [
          'The simplest map is a list of texts. Each text is one row. A dot is free floor, # is a wall, S is the start and G the goal. You can check such a map with your own eyes, and that saves hours.',
          'world[3][7] means row 3, column 7, and Python counts from 0. So this map has the rows 0 to 3 and the columns 0 to 7. The row comes first. In mathematics you are used to x before y, so this is the most frequent mistake with grids. Decide on (row, column) once and never mix.',
        ], { lang: 'python', code: `
world = ["S..#....",
         ".#.#.##.",
         ".#...#..",
         "...#...G"]
print(len(world), "rows,", len(world[0]), "columns")
print("row 0, column 3:", world[0][3])
print("row 3, column 7:", world[3][7])
print(sum(row.count(".") for row in world), "free cells")
` }],
        ['What can the agent do from here?', [
          'An agent does not need the whole map to act. It needs the answer to one question: which cells can I reach in one step? The function tries the four directions and keeps only cells that are inside and not a wall. From the start there are two, and from the middle of the map three.',
          'The check "inside" must come before the look at the cell. Python accepts negative positions and counts them from the end, so world[-1] is the last row. Without the check, your robot leaves the map at the top and appears at the bottom. No error message will warn you.',
        ], { lang: 'python', code: `
world = ["S..#....", ".#.#.##.", ".#...#..", "...#...G"]
def neighbours(cell):
    r, c = cell
    result = []
    for dr, dc in [(-1, 0), (0, 1), (1, 0), (0, -1)]:
        nr, nc = r + dr, c + dc
        inside = 0 <= nr < len(world) and 0 <= nc < len(world[0])
        if inside and world[nr][nc] != "#":
            result.append((nr, nc))
    return result
print(neighbours((0, 0)))
print(neighbours((2, 2)))
print("last row by accident:", world[-1])
` }],
        ['Dictionaries for facts, sets for memory', [
          'A dictionary connects a key with a value. parcel["to"] gives the target, and get("price", ...) gives a spare answer if the key does not exist. Later you will store with each cell from where the agent reached it.',
          'A set answers a yes-or-no question: have I been here before? Five visits are added below, but only three different cells remain. For 10,000 cells, a list would be compared element by element. A set computes from the cell where to look, so its size hardly matters.',
        ], { lang: 'python', code: `
parcel = {"id": 17, "from": (0, 0), "to": (3, 7)}
parcel["weight"] = 2.5
print(parcel["to"], parcel.get("price", "no price"))
visited = set()
for cell in [(0, 0), (0, 1), (0, 0), (0, 2), (0, 1)]:
    visited.add(cell)
print(len(visited), (0, 2) in visited, (3, 3) in visited)
` }],
        ['States must not change behind your back', [
          'An agent that thinks ahead asks "what would happen if ...?" It needs the old state and the new one side by side. With lists this fails easily. "imagined = real" creates no copy, only a second name for the same list. The thought changes the world.',
          'Use tuples for states. A tuple cannot be changed, so you have to build a new one. It has a second advantage: tuples can be stored in sets and used as keys of dictionaries, and lists cannot.',
        ], { lang: 'python', code: `
real = ["robot", "free", "free"]
imagined = real
imagined[0] = "free"
print("list: ", real)
real = ("robot", "free", "free")
imagined = ("free",) + real[1:]
print("tuple:", real, imagined)
` }],
        ['Memory pays off', [
          'Now an experiment. One robot walks from S to G by chance. The second one also uses chance, but prefers cells that it has not seen, and it needs only a set for that. Each robot walks 1,000 times.',
          'The average falls from 168 steps to 48. That is a large gain for one line of memory. The shortest way has only 14 steps, though, and you can count them on the map. How a program finds this way is the topic of the search module.',
        ], { lang: 'python', code: `
import random
world = ["S..#....", ".#.#.##.", ".#...#..", "...#...G"]
def neighbours(r, c):
    cells = [(r - 1, c), (r, c + 1), (r + 1, c), (r, c - 1)]
    return [(a, b) for a, b in cells if 0 <= a < 4 and 0 <= b < 8 and world[a][b] != "#"]
def walk(memory):
    cell, seen, steps = (0, 0), {(0, 0)}, 0
    while cell != (3, 7):
        options = neighbours(*cell)
        fresh = [n for n in options if n not in seen]
        cell = random.choice(fresh if memory and fresh else options)
        seen.add(cell)
        steps += 1
    return steps
random.seed(1)
for memory in (False, True):
    print("memory:", memory, " average steps:", round(sum(walk(memory) for _ in range(1000)) / 1000))
` }],
      ],
      example: 'Robot vacuum cleaners keep a grid of their home with free, blocked and unknown cells, and the app shows you a coloured version of it.',
      resources: {
        'think-python': 'Read the parts on lists, dictionaries and tuples, and do the exercises about changing a list by accident.',
        'cs50p': 'Repeat the part on data that is read from files, because your maps will soon be files.',
      },
      exercises: [
        ['Write a function that finds the position of any sign in a map and returns it as a tuple, or None if the sign is missing.', 'For the map of the lesson, "G" gives (3, 7) and "X" gives None.'],
        ['Add mud cells "~" that take three steps to cross. Change "neighbours" so that it returns pairs of cell and cost.', 'A muddy neighbour appears as ((1, 2), 3) and a normal one as ((0, 1), 1).'],
        ['Count the shortest way from S to G in the map of the lesson by hand. Then draw a map with 6 rows and 10 columns in which the shortest way has more than 20 steps.', 'You find 14 steps for the lesson map. A friend counts the same length as you on the new one.', 'Write the numbers 0, 1, 2 ... into the cells, always starting from the last number.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Data structures', 'Modelling a state', 'Grid worlds'],
      quiz: [
        { q: 'What does this program print?', lang: 'python', code: `world = ["S.#",
         "..G",
         "#.."]
print(world[1][2], world[2][1])`, prints: true, a: ['G .', '. G', '# G'], why: 'The first number is the row and the second the column, both counted from 0. Row 1 is "..G", and its element 2 is G.' },
        { q: 'A map has 40 rows and 25 columns, and 180 cells are walls. How many free cells does it have?', n: 820, calc: '40 * 25 - 180', unit: 'cells', why: '40 x 25 = 1,000 cells, minus 180 walls.' },
        { q: 'What does this program print?', lang: 'python', code: `plan = ["left", "up"]
test = plan
test.append("up")
print(len(plan), len(test))`, prints: true, a: ['3 3', '2 3', '2 2'], why: '"test = plan" only gives the same list a second name. Whoever changes "test" also changes "plan".' },
        { q: 'A robot must know whether it has been at a cell before, a million times per run. Which container fits best?', a: ['A set of (row, column) tuples', 'A list of (row, column) tuples, sorted by the time of the visit', 'One long text that contains all cells'], why: 'A set finds a member without going through all elements. A list becomes slower with every cell that you add.' },
        { q: 'A robot at row 0 moves up and suddenly stands in the last row. No error appears. What is missing?', a: ['A check that the row is not below 0', 'A wall sign in every cell of row 0', 'A second list for the last row'], why: 'Position -1 is allowed in Python and means the last element. The check "0 <= nr" catches it.' },
      ],
      projects: ['cleaning-robot'],
      completion: ['Your "neighbours" function gives the right cells for a corner, an edge and the middle of a map', 'You scored at least 70% in the assessment'],
      bridge: 'Your programs are now long enough to hide mistakes, so the next step is a way of working that finds them.',
      replaces: ['artificial-intelligence-m1'],
    },
    {
      key: 'reliable-code',
      title: 'Write code that others can trust',
      why: 'An AI program often gives a result that looks reasonable even when it is broken, so tests and saved versions are the only way to know.',
      hours: 8,
      after: ['world-as-data'],
      objectives: ['Split a program into functions and test each one', 'Find mistakes with random test cases', 'Repeat a random experiment exactly', 'Save versions with Git and keep the libraries of a project apart'],
      topics: ['Functions with one job', 'assert and pytest', 'Random tests', 'Seeds', 'Git', 'Virtual environments'],
      terms: {
        'Test': 'A small program that checks another program against a known result or rule.',
        'Exception': 'An error that Python raises and that your program can catch and handle.',
        'Seed': 'The start number of a random generator. The same seed gives the same random numbers.',
        'Commit': 'A saved version of all files in Git, with a short message.',
        'Repository': 'A folder whose history is recorded by Git.',
        'Virtual environment': 'A separate place for the libraries of one project.',
      },
      lesson: [
        ['One job for each function', [
          'A function with one job can be tested alone. This one turns streets into minutes. "assert" checks a statement and stops the program if it is false. Test a normal case, the smallest case and a case that must be refused. A speed of zero makes no sense, so the function raises an exception with a clear text.',
          'Silence would be worse. If the function returned 0 minutes for a speed of zero, a planner would love this route. For real projects, write the checks into functions whose names start with "test_" and run the program "pytest". It finds and runs all of them.',
        ], { lang: 'python', code: `
def minutes_needed(streets, speed):
    """Minutes for a trip. speed is in streets per minute."""
    if speed <= 0:
        raise ValueError("speed must be above zero")
    return streets / speed
assert minutes_needed(12, 4) == 3
assert minutes_needed(0, 4) == 0
try:
    minutes_needed(12, 0)
except ValueError as error:
    print("refused:", error)
print("all tests passed")
` }],
        ['Let chance look for mistakes', [
          'You test what you think of, and your mistakes sit where you did not think. So let the computer invent cases. You do not need the right answer for each one. A rule that must always hold is enough, for example "the robot never leaves the map".',
          'The program tries up to 1,000 random moves, and case number 7 breaks the rule. From column 0 the robot goes left to column -1. The author remembered the upper edge and forgot the left one. Add exactly this case to your fixed tests, and repair the function after that.',
        ], { lang: 'python', code: `
import random
def step(cell, move):
    r, c = cell
    if move == "right": c += 1
    if move == "left": c -= 1
    if move == "down": r += 1
    if move == "up" and r > 0: r -= 1
    return (r, c) if r < 4 and c < 8 else cell
random.seed(3)
for case in range(1000):
    cell = (random.randrange(4), random.randrange(8))
    move = random.choice(["up", "down", "left", "right"])
    new = step(cell, move)
    if not (0 <= new[0] < 4 and 0 <= new[1] < 8):
        print("case", case, "breaks the rule:", cell, move, new)
        break
` }],
        ['Make chance repeatable', [
          'Many AI programs use random numbers. Your robot needs 168 steps today and 173 tomorrow. Did your change make it worse, or was it chance? You cannot tell unless both runs use the same random numbers. A seed fixes them. The first two calls below have the same seed and give the same average of 100 dice.',
          'A seed is for repeating, not for winning. Somebody who tries 50 seeds and shows the best result has only measured luck. Report the average over several seeds and say how many you used.',
        ], { lang: 'python', code: `
import random
def average_of_dice(seed):
    dice = random.Random(seed)
    return sum(dice.randint(1, 6) for _ in range(100)) / 100
print(average_of_dice(5), average_of_dice(5), average_of_dice(6))
` }],
        ['Save every version that works', [
          'Git records the history of a folder. After each small step that works, you make a commit with a message. If something breaks later, "git diff" shows what you changed since the last commit. "git log" lists the messages, the newest first.',
          'The sample creates a repository, saves one version, changes the file and saves again. Write messages that say what the change does. "Robot looks for walls first" helps in three months, and "update 2" does not. Never commit passwords or keys. They stay in the history even if you delete the file.',
        ], { lang: 'bash', code: `
git init -q robot && cd robot
git config user.name "Student" && git config user.email "student@example.com"
echo 'print("drive")' > robot.py
git add robot.py && git commit -q -m "Robot drives one street"
echo 'print("look, then drive")' > robot.py
git diff | tail -n 2
git commit -q -a -m "Robot looks for walls first"
git log --format="%s"
` }],
        ['Give each project its own libraries', [
          'Projects need extra libraries, and two projects may need different versions of the same one. A virtual environment keeps them apart. These commands create it, switch it on and write the list of versions into a file. They need the internet, so nothing is printed here. On Windows, the second line is .venv\\Scripts\\activate.',
          'Commit the file requirements.txt, but not the folder .venv. Another person can then rebuild the same surroundings with "pip install -r requirements.txt". A project that runs only on your computer is not finished.',
        ], { lang: 'bash', run: false, code: `
python -m venv .venv
source .venv/bin/activate
pip install pytest numpy
pip freeze > requirements.txt
` }],
      ],
      example: 'A team celebrated a planner that saved 12% of the driving time. A random test showed that it sometimes dropped a customer from the list, and that was where the saving came from.',
      resources: {
        'cs50p': 'Watch the parts on exceptions and unit tests. The course uses pytest as well.',
        'think-python': 'Look for the advice on debugging that closes each part, and collect the tips that you did not know.',
      },
      exercises: [
        ['Repair "step" from the second section and let the random test run through all 1,000 cases.', 'The program prints nothing about a broken rule, also with the seeds 4, 5 and 6.', 'Check both edges of each direction in one single condition.'],
        ['Write a random test for your "neighbours" function: every neighbour must be inside, free, and exactly one step away.', 'The test passes for 500 random maps. It fails as soon as you add a deliberate mistake.'],
        ['Put your programs from the last two modules into a Git repository with at least five commits. Delete a function, save the file, and bring it back with Git.', '"git log" shows five clear messages, and the function is back.', '"git restore file.py" brings back the version of the last commit.'],
        ['Run the random walk of the last module with ten different seeds and note the ten averages.', 'You can say how far the averages lie apart, and you no longer call a difference of a few steps an improvement.'],
      ],
      tools: ['python', 'git', 'vscode'],
      otherTools: ['pytest'],
      skills: ['Testing', 'Version control', 'Repeatable experiments'],
      quiz: [
        { q: 'Your three written tests pass, but the random test fails in case 212. What do you do first?', a: ['Save this case as a fixed test, then repair the function', 'Change the seed until the random test passes as well', 'Ignore it, because 1 of 212 cases is below one percent'], why: 'The case is a real mistake. As a fixed test it proves the repair and guards against a return. Another seed only hides it.' },
        { q: 'A mistake appears in 2% of all random worlds. How many worlds must you test on average until it shows up for the first time?', n: 50, calc: '1 / 0.02', unit: 'worlds', why: '1 / 0.02 = 50. Sometimes you need many more, so test a thousand and not fifty.' },
        { q: 'What does this program print?', lang: 'python', code: `def steps(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])
print(steps((1, 1), (4, 5)), steps((4, 5), (1, 1)))`, prints: true, a: ['7 7', '7 -7', '5 5'], why: '3 rows plus 4 columns make 7. abs removes the sign, so the way back has the same length. That is a good rule for a random test.' },
        { q: 'A student reports 41 steps for a new robot "with seed 17", and the old robot had 48. What do you ask?', a: ['How both robots do on average over many seeds', 'Whether seed 17 is also a prime number for the old robot', 'Why the student did not choose a seed with an even better result'], why: 'One seed is one throw of the dice. Only the average over many seeds, the same ones for both, shows a real difference.' },
        { q: 'Your project worked in the evening and fails in the morning after some changes. Which step finds the reason fastest?', a: ['Look at "git diff" against the last working commit', 'Install all libraries again and hope that the versions match', 'Rewrite the newest function from the beginning'], why: 'The difference between working and broken is exactly your changes, and Git shows them line by line.' },
      ],
      projects: ['cleaning-robot', 'route-planner'],
      completion: ['Your repository has tests that fail when you break a function on purpose', 'You scored at least 70% in the assessment'],
      bridge: 'You can now build a world and trust your code, so it is time to let a program find its way through that world.',
      replaces: ['artificial-intelligence-m1'],
    },
    {
      key: 'blind-search',
      title: 'Find a way by searching in order',
      why: 'Many tasks that look different, from puzzles to robot paths, become the same task once you write them as states and actions.',
      hours: 9,
      after: ['reliable-code'],
      objectives: ['Describe a problem by start, actions, results and goal', 'Write breadth-first search with a queue and rebuild the path', 'Explain how depth-first search differs and what that costs', 'Estimate the number of states before you start'],
      topics: ['State space', 'Frontier', 'Breadth-first search', 'Depth-first search', 'Rebuilding the path', 'Growth'],
      terms: {
        'State space': 'All states that can be reached from the start, with the actions between them.',
        'Frontier': 'The states that were found but not yet examined.',
        'Breadth-first search': 'A search that examines the oldest state of the frontier first, short BFS.',
        'Depth-first search': 'A search that examines the newest state of the frontier first, short DFS.',
        'Queue': 'A container in which the element that came first also leaves first.',
        'Branching factor': 'The average number of actions that are possible in a state.',
      },
      lesson: [
        ['A puzzle becomes a map', [
          'You have a can for 3 litres, a can for 5 litres and a tap. You need exactly 4 litres. Where is the "map" here? The state is the content of both cans, for example (0, 5). There are six actions: fill, empty or pour over, for each of the two cans.',
          'Four things define a search problem: the start state, the possible actions, the result of each action, and a test for the goal. Here the start is (0, 0), and the goal is any state with 4 litres in the large can. Once you have written this down, one and the same program solves cans, mazes and sliding puzzles.',
        ]],
        ['Search in rings', [
          'Breadth-first search examines the start, then everything one action away, then everything two actions away. The states that wait for their turn stand in the frontier. It is a queue: new ones join at the end, and the next one is taken from the front.',
          'Take small streets as an example. From A you reach B and C, from B you reach D, and from C you reach D and E. The frontier develops like this: [A], [B, C], [C, D], [D, E], [E]. D is found twice, from B and from C, but it enters the queue only once. Because the rings grow evenly, the first path that arrives has the fewest steps.',
        ]],
        ['The complete program', [
          'The dictionary "parent" does two jobs. It remembers which states are already known, and for each one it stores the previous state and the action. When the goal is reached, the program walks back along the parents and turns the list round.',
          'BFS finds six steps after examining 13 states: fill 5, pour into 3, empty 3, pour, fill 5, pour. Check it with a pencil. With one changed word, frontier.pop(), the program takes the newest state instead. This is depth-first search. It examined fewer states here, but its plan has 8 steps.',
        ], { lang: 'python', code: `
from collections import deque
def pour(state):
    a, b = state                              # litres in the 3 l and the 5 l can
    ab, ba = min(a, 5 - b), min(b, 3 - a)     # what fits when we pour over
    return {"5 into 3": (a + ba, b - ba), "3 into 5": (a - ab, b + ab),
            "empty 3": (0, b), "empty 5": (a, 0), "fill 5": (a, 5), "fill 3": (3, b)}
def search(start, is_goal, results, newest_first=False):
    frontier, parent, examined = deque([start]), {start: None}, 0
    while frontier:
        state = frontier.pop() if newest_first else frontier.popleft()
        examined += 1
        if is_goal(state):
            path = []
            while parent[state]:
                state, action = parent[state]
                path.append(action)
            return path[::-1], examined
        for action, new in results(state).items():
            if new not in parent:
                parent[new] = (state, action)
                frontier.append(new)
    return None, examined
for mode in (False, True):
    path, examined = search((0, 0), lambda s: s[1] == 4, pour, mode)
    print("DFS" if mode else "BFS", len(path), "steps,", examined, "states:", path)
print("6 litres:", search((0, 0), lambda s: s[1] == 6, pour))
` }],
        ['When there is no solution', [
          'The last line of the output asks for 6 litres in a can of 5. The search returns None after 16 states. That is a proof, not a failure: the program has examined every state that can be reached, and none of them is a goal.',
          'Without the memory of known states, the program would fill and empty the same can for ever. A program that never ends and a task without a solution look the same from outside. So print the number of examined states now and then.',
        ]],
        ['Count before you start', [
          'A robot with 3 useful choices per step has 3 to the power of 20, about 3.5 billion, different walks of 20 steps. On a map of 100 x 100 cells there are only 10,000 states, however. Different walks end at the same cell, and we examine each cell once.',
          'So count states, not walks. If the robot also has to collect 5 parcels, the state must say which ones it has. Each parcel is collected or not, which gives 2 x 2 x 2 x 2 x 2 = 32 cases, and 320,000 states in total. With 20 parcels it would be more than 10 billion. That is too much for blind search, and you need better ideas.',
        ]],
      ],
      example: 'Test engineers use breadth-first search to find the shortest series of clicks that brings an app into a broken screen, because a short series is easier to repair.',
      resources: {
        'aima-python': 'Open the search part and compare the class for problems with your four items: start, actions, result and goal.',
        'ms-ai': 'Look for examples of searching through possibilities in the early lessons, and name state and action in each one.',
      },
      exercises: [
        ['Use the function "search" to solve the map with S and G from the module about worlds.', 'BFS returns 14 steps, and the path never touches a wall.', 'The state is the cell. Let the function return a dictionary such as {"up": (r - 1, c)}.'],
        ['Farmer, wolf, goat and cabbage want to cross a river. The boat carries the farmer and at most one of them. Wolf and goat, or goat and cabbage, must not stay alone. Solve it with BFS.', 'The shortest plan has 7 crossings and starts with the goat.', 'The state is a tuple with four sides, for example (0, 0, 0, 0). Remove forbidden states in the function that creates results.'],
        ['Take the frontier example with the streets A to E. Write down the frontier for depth-first search and the order in which the places are examined.', 'If the newest place is taken first, the order is A, C, E, D, B.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['State-space modelling', 'Breadth-first search', 'Estimating growth'],
      quiz: [
        { q: 'What does this program print?', lang: 'python', code: `from collections import deque
roads = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": [], "E": ["F"], "F": []}
frontier, known, order = deque(["A"]), {"A"}, ""
while frontier:
    place = frontier.popleft()
    order += place
    for new in roads[place]:
        if new not in known:
            known.add(new)
            frontier.append(new)
print(order)`, prints: true, a: ['ABCDEF', 'ACEFDB', 'ABDCEF'], why: 'popleft takes the oldest place, so the search goes ring by ring. ACEFDB would be the order with pop, which is depth-first.' },
        { q: 'A robot moves on a map of 10 x 10 cells and has to collect 3 parcels in any order. How many states must a search distinguish at most?', n: 800, calc: '100 * 2 ** 3', unit: 'states', why: 'Each of the 100 cells can be combined with 2 x 2 x 2 = 8 cases of collected parcels.' },
        { q: 'BFS returns None after 5,000 states. What do you know, if the program is right?', a: ['No series of actions leads to the goal', 'The goal lies more than 5,000 steps away', 'Depth-first search might still find a way'], why: 'The frontier became empty, so every reachable state was examined. The order of the search does not matter then.' },
        { q: 'Why does the first path that BFS finds have the fewest steps?', a: ['All states with fewer steps were examined before', 'The queue sorts the paths by their length in metres', 'It compares all paths to the goal and keeps the best'], why: 'The search grows in rings. It counts steps only. If steps have different costs, this promise no longer helps.' },
        { q: 'Every state has 4 new actions. How many states are there in the ring that is exactly 6 steps away, if none repeats?', n: 4096, calc: '4 ** 6', unit: 'states', why: '4 x 4 x 4 x 4 x 4 x 4 = 4,096. The last ring alone is larger than all rings before it together.' },
      ],
      projects: ['cleaning-robot', 'route-planner'],
      completion: ['You wrote breadth-first search without looking at the lesson, and it solves the cans', 'You scored at least 70% in the assessment'],
      bridge: 'Breadth-first search counts steps, but roads have different lengths, and it also searches in the direction that leads away from the goal.',
      replaces: [],
    },
    {
      key: 'informed-search',
      title: 'Reach the goal with less searching',
      why: 'Route planners, game characters and warehouse robots all use descendants of A*, because it finds the cheapest way and skips most of the map.',
      hours: 10,
      after: ['blind-search'],
      objectives: ['Find the cheapest way with uniform-cost search', 'Calculate the total of cost and estimate for a place by hand', 'Check whether an estimate is safe', 'Decide when a faster but worse answer is acceptable'],
      topics: ['Costs', 'Priority queue', 'Uniform-cost search', 'Heuristic', 'A*', 'Weighted A*'],
      terms: {
        'Path cost': 'The sum of the costs of all steps on a path, for example minutes or rupees.',
        'Priority queue': 'A container that always gives you the smallest element next.',
        'Uniform-cost search': 'A search that always examines the place with the lowest cost so far.',
        'Heuristic': 'A quick estimate of how much is still missing from a state to the goal.',
        'A*': 'A search that always examines the state with the smallest sum of cost so far and estimate.',
        'Admissible': 'Said of a heuristic that never says more than the true remaining cost.',
      },
      lesson: [
        ['Few steps are not always cheap', [
          'From the hostel to the college there is a way with two steps: over the bridge directly, 9 + 14 = 23 minutes. Breadth-first search would choose it. The way through market, bridge and station has four steps, but takes 4 + 3 + 6 + 5 = 18 minutes.',
          'Uniform-cost search repairs this with one change. The frontier is no longer sorted by age but by the cost so far, and the cheapest place is examined next. When the goal is taken from the frontier, its path is the cheapest one, because everything cheaper was examined before. Note the word "taken". When the goal is only added, a better way may still be waiting.',
        ]],
        ['A little knowledge about the direction', [
          'Uniform-cost search knows nothing about the goal. It also examines the farm, the lake and the hill behind the hostel, simply because they are near. A person with a map would not do that. The person sees that these places lie in the wrong direction.',
          'A* adds this knowledge as an estimate for the rest of the way. We take the minutes in a straight line, as if there were a road through the air. For the market this gives cost 4 plus estimate 11, together 15. For the farm it gives 3 + 16 = 19. The farm is nearer, but the market looks better. A* examines the state with the smallest total.',
        ]],
        ['One program for both', [
          'With all estimates set to zero, the program is uniform-cost search. With the straight-line minutes it is A*. Both return 18 minutes. The first one examines all 8 places, the second one only the 5 on the best way. The module "heapq" keeps the smallest entry of the frontier at the front.',
          'Each entry begins with the total, because Python compares tuples from left to right. A place may enter the frontier several times with different costs. The line with "continue" skips the later, more expensive copies.',
        ], { lang: 'python', code: `
import heapq
roads = {"Hostel": {"Market": 4, "Farm": 3, "Bridge": 9},
         "Market": {"Hostel": 4, "Bridge": 3, "Station": 11},
         "Farm": {"Hostel": 3, "Lake": 4}, "Lake": {"Farm": 4, "Hill": 5}, "Hill": {"Lake": 5},
         "Bridge": {"Hostel": 9, "Market": 3, "Station": 6, "College": 14},
         "Station": {"Market": 11, "Bridge": 6, "College": 5},
         "College": {"Bridge": 14, "Station": 5}}
air = {"Hostel": 14, "Market": 11, "Farm": 16, "Lake": 19, "Hill": 21,
       "Bridge": 9, "Station": 4, "College": 0}      # minutes in a straight line
def cheapest(start, goal, estimate):
    frontier, done = [(estimate[start], 0, start, [start])], []
    while frontier:
        total, cost, place, path = heapq.heappop(frontier)
        if place in done:
            continue
        done.append(place)
        if place == goal:
            return cost, path, done
        for new, minutes in roads[place].items():
            g = cost + minutes
            heapq.heappush(frontier, (g + estimate[new], g, new, path + [new]))
for name, estimate in (("uniform", dict.fromkeys(roads, 0)), ("A*", air)):
    cost, path, done = cheapest("Hostel", "College", estimate)
    print(f"{name}: {cost} minutes, examined {len(done)}: {', '.join(done)}")
print(" > ".join(path))
` }],
        ['The estimate must never be too high', [
          'Suppose the estimate for the market were 25 instead of 11. Its total would be 29, and A* would first take the direct way over the bridge with 23 minutes. The answer is wrong, and no message warns you. An estimate that is too low costs time. One that is too high can cost the best path.',
          'A safe estimate comes from an easier problem. In the air there are no detours, so the straight line cannot be longer than the road. On a grid without diagonal steps, count rows plus columns and ignore the walls. For minutes, divide the straight distance by the highest speed that exists, not by the average speed.',
        ]],
        ['Pay a little length for much speed', [
          'The program searches a map of 60 x 60 cells with random walls. Weight 0 is uniform-cost search and weight 1 is A*. Both find 118 steps, and A* examines about half of the cells. With weight 1.5 the estimate is deliberately too large. The path has 120 steps, but only 248 cells were examined.',
          'Weight 3 is hardly faster, and the path grows to 136 steps. A game with 200 moving characters will gladly take a path that is 2% longer. A truck that drives the same route every day will not. Write down which of the two you are building.',
        ], { lang: 'python', code: `
import heapq, random
random.seed(2)
N, goal = 60, (59, 59)
wall = {(r, c) for r in range(N) for c in range(N) if random.random() < 0.25}
wall -= {(0, 0), goal}
def search(weight):
    def h(cell):
        return weight * (abs(cell[0] - goal[0]) + abs(cell[1] - goal[1]))
    frontier, cost, done = [(h((0, 0)), (0, 0))], {(0, 0): 0}, set()
    while frontier:
        total, cell = heapq.heappop(frontier)
        if cell == goal:
            return cost[cell], len(done)
        if cell in done:
            continue
        done.add(cell)
        r, c = cell
        for new in ((r + 1, c), (r, c + 1), (r - 1, c), (r, c - 1)):
            g = cost[cell] + 1
            inside = min(new) >= 0 and max(new) < N
            if inside and new not in wall and g < cost.get(new, 10**9):
                cost[new] = g
                heapq.heappush(frontier, (g + h(new), new))
for weight in (0, 1, 1.5, 3):
    steps, examined = search(weight)
    print(f"weight {weight:3}: {steps} steps, {examined:4} cells examined")
` }],
      ],
      example: 'A warehouse with 60 robots plans a new path whenever a robot is blocked. The planner has a few milliseconds, so it accepts paths that are up to 10% longer than the best one.',
      resources: {
        'aima-python': 'Run the example with the road map in the search part and compare how many places A* and uniform-cost search examine.',
        'nature-of-code': 'Read about agents that steer towards a target, to see what movement without any planning looks like.',
      },
      exercises: [
        ['Follow A* for the hostel example on paper. Write down the frontier with cost, estimate and total after each step.', 'Your examined places are Hostel, Market, Bridge, Station, College with the totals 14, 15, 16, 17 and 18.'],
        ['Set the estimate for the market to 25 and run the program. Explain the result to a friend.', 'The program returns 23 minutes, although a way with 18 minutes exists.'],
        ['Allow diagonal steps on the grid with cost 1.4. Show with one example that rows plus columns is no longer a safe estimate, and find a safe one.', 'From (0, 0) to (3, 3) the true cost is 4.2, but rows plus columns says 6. Your new estimate says 4.2 or less.', 'Take as many diagonal steps as possible and go straight for the rest.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['A* search', 'Designing heuristics', 'Judging speed against quality'],
      quiz: [
        { q: 'The frontier holds P (cost 12, estimate 9), Q (cost 15, estimate 4) and R (cost 8, estimate 14). Which place does A* examine next?', a: ['Q', 'R', 'P'], why: 'The totals are 21, 19 and 22. R has the lowest cost so far, and uniform-cost search would take it, but A* looks at the sum.' },
        { q: 'A robot stands at row 3, column 4 and wants to reach row 10, column 1, without diagonal steps. What is the safe estimate of rows plus columns?', n: 10, calc: 'abs(10 - 3) + abs(1 - 4)', unit: 'steps', why: '7 rows and 3 columns. Walls can only make the real way longer, so the estimate is safe.' },
        { q: 'A planner needs an estimate for the remaining minutes on roads. Which one is safe?', a: ['Straight distance divided by the highest speed limit', 'Straight distance divided by the average speed of last week', 'The time that the same trip took yesterday evening'], why: 'Nobody can arrive faster than on a straight line at top speed. The other two can be larger than the true minimum, for example at night.' },
        { q: 'In the grid experiment, A* examined 1,411 cells and uniform-cost search 2,713. How many percent fewer are that?', n: 48, tol: 0.5, unit: '%', calc: '(2713 - 1411) / 2713 * 100', why: '1,302 cells were saved. 1,302 / 2,713 = 0.48. The two paths have exactly the same length.' },
        { q: 'A colleague multiplies the estimate by 3 and reports: "The search is 14 times faster." What should you check?', a: ['How much more the found paths cost', 'Whether the frontier is still a priority queue', 'Whether the start and the goal were swapped'], why: 'A larger weight makes the search greedy and gives up the promise of the cheapest path. In the lesson the path became 15% longer.' },
      ],
      projects: ['route-planner'],
      completion: ['Your A* finds the same cost as uniform-cost search on 100 random maps', 'You scored at least 70% in the assessment'],
      bridge: 'So far nobody worked against your agent, and the next level starts with an opponent who does.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'cleaning-robot', title: 'Compare four cleaning robots in 200 random rooms', hours: 14,
      problem: 'A maker of cleaning robots wants to know how much memory and planning are worth. You build a simulated room and four robots with growing abilities, and measure all of them in the same 200 rooms.',
      useCase: 'Robot makers test control programs in simulation first, because a thousand virtual rooms cost nothing.',
      skills: ['Simulation', 'Agent design', 'Fair comparison', 'Testing'], tools: ['python', 'git', 'vscode'], otherTools: ['pytest'],
      materials: 'Your computer with Python and Git. You create all rooms yourself: 12 x 12 cells, 20% furniture, 30 dirty cells. No download is needed.',
      requires: ['python-steps', 'world-as-data', 'reliable-code', 'blind-search'],
      steps: [
        ['Generate rooms', 'Write a function that creates a room from a seed. Use breadth-first search from the start cell and place dirt only on cells that can be reached. Print one room as text and check it by eye.'],
        ['Write the simulation', 'One step costs one unit of battery. The robot perceives only its own cell and the four neighbours. The actions are up, down, left, right, suck and stop. A run ends after 400 steps or with "stop".'],
        ['Test the room', 'Write five fixed tests and one random test: the robot never enters furniture, never leaves the room, and dirt never appears by itself.'],
        ['Build the first two robots', 'Robot 1 moves by chance and sucks when it sees dirt. Robot 2 does the same, but prefers neighbours that it has never visited.'],
        ['Build the third robot', 'Robot 3 keeps its own map. When all neighbours are known, it uses breadth-first search on its map to walk to the nearest free cell that it has not visited.'],
        ['Build the fourth robot', 'Robot 4 is your own idea, for example one that avoids turns, or one that returns to the charger with its last 10% of battery. Write down in advance what you expect.'],
        ['Run the experiment', 'Let every robot clean the same 200 rooms. Record the share of dirt that is gone after 100, 200 and 400 steps, and the step at which the room was clean.'],
        ['Write the result', 'Make one table with averages and the worst room of each robot. Look at the worst room of robot 3 step by step and explain it.'],
      ],
      deliverables: ['A Git repository with the simulation, four robots and tests', 'A table with results for 200 rooms', 'One page about the worst room and about your own idea'],
      expected: 'A clear order: chance is far behind, memory helps a lot, and the robot with a map cleans almost every room within 400 steps. Your own idea may win or lose. Both are fine if the numbers show it.',
      rubric: [
        ['Correct simulation', 30, 'All tests pass, and the random test covers at least 1,000 steps'],
        ['Robots', 30, 'Four robots work with the same percepts, and robot 3 never uses hidden knowledge of the room'],
        ['Fair experiment', 25, 'All robots clean the same 200 rooms, and average and worst case are reported'],
        ['Explanation', 15, 'The worst room is explained with the path of the robot, not with a guess'],
      ],
      mistakes: ['Giving the robot the full room by accident. Pass only the percept to the function that decides', 'Using new random rooms for each robot. Create the 200 seeds once and use them for all', 'Counting only the average. A robot that gets stuck in one room of twenty is hard to sell'],
      extensions: ['Let the wheels fail in 5% of the moves and see which robot suffers most', 'Put two robots into the same room and find out whether they need fewer steps together', 'Draw the path as a coloured picture with matplotlib'],
      documentation: 'A README with one command that repeats the whole experiment, the seeds and the rules of the simulation.',
      portfolio: 'Show the table and a small picture of one path for robots 1 and 3 in the same room.',
      interview: 'Explain which percepts the robot has and how you made sure that it does not cheat.',
    },
    {
      key: 'route-planner', title: 'Plan the best routes in your own town', hours: 20,
      problem: 'Map apps do not know that a lane floods in the monsoon or that a gate closes at ten. You build a route planner for at least 60 real places, with your own knowledge about the roads, and check it by travelling.',
      useCase: 'Delivery services, ambulances and school buses need local knowledge that general maps do not contain.',
      skills: ['A* search', 'Modelling costs', 'Collecting data', 'Validation in the field'], tools: ['python', 'git', 'jupyterlab'], otherTools: ['A phone with a stopwatch', 'matplotlib'],
      materials: 'A list of 60 places and about 100 roads between them. Write it by hand from a paper map, or use an export of a small area from openstreetmap.org. OpenStreetMap data is free, but you must name the source.',
      requires: ['reliable-code', 'blind-search', 'informed-search'],
      steps: [
        ['Define the area', 'Choose an area that you know, about 2 to 4 km wide. Define a place as a crossing or an important building, and give each one a short name, a latitude and a longitude.'],
        ['Collect the roads', 'Write a table with from, to, length in metres, kind of road, and remarks such as "one way" or "floods". Check with breadth-first search that every place can be reached from every other.'],
        ['Turn roads into minutes', 'Define a speed for each kind of road and for walking, bicycle and motorbike. Measure at least three real trips and correct the speeds with them.'],
        ['Build the planner', 'Write A* with a priority queue. The estimate is the straight distance divided by the highest speed in your table. Print the route as a list of names with minutes.'],
        ['Test it', 'Compare A* with uniform-cost search on 200 random pairs of places. The minutes must be equal. Test one-way streets separately, in both directions.'],
        ['Add conditions', 'Let the user choose "monsoon", "night" and "avoid main roads". Each condition changes costs or removes roads. Show one pair of places for which the route changes.'],
        ['Check by travelling', 'Travel five planned routes and stop the time. Calculate the mean error in percent, and find the road with the largest error.'],
        ['Draw the map', 'Plot all roads in grey and the chosen route in colour. A stranger should recognise your area.'],
      ],
      deliverables: ['The road table with its source and the date', 'The planner with tests and three conditions', 'A plot of three routes', 'A table with planned and real minutes for five trips'],
      expected: 'A program that answers in less than a second and whose times are within about 25% of the real ones after the correction. In at least one case it suggests a better way than the one that you normally take, or it shows why your habit is right.',
      rubric: [
        ['Data', 25, 'At least 60 places and 100 roads, everything can be reached, one-way streets are marked and the source is named'],
        ['Algorithm', 30, 'A* gives the same cost as uniform-cost search on 200 pairs, and the estimate is explained as safe'],
        ['Conditions', 20, 'Three conditions work, and one example shows a changed route'],
        ['Check in reality', 25, 'Five trips are measured, the mean error is given, and the largest error is explained'],
      ],
      mistakes: ['Mixing degrees and metres. One degree of latitude is about 111 km, and a degree of longitude is shorter the farther you are from the equator', 'Using the average speed in the estimate. A* then sometimes misses the best route, and the comparison in step 5 shows it', 'Entering every road only once and forgetting the way back. Create both directions in the program unless a road is marked as one way'],
      extensions: ['Visit six places in the best order and return to the start', 'Let the speed depend on the hour, with your own measurements for the morning and the evening', 'Show the route in a small web page'],
      documentation: 'Describe how you measured the speeds, which places are missing and when the data was collected.',
      portfolio: 'Show the map with the route for dry weather and the route for the monsoon side by side.',
      interview: 'Be ready to prove that your estimate never overshoots, and to tell what the real trips taught you.',
      safety: 'Do not use the phone while you ride or cross roads. Do not photograph military or police buildings, and do not measure at night alone.',
    },
  ],
};
