export default {
  goal: 'Solve games, constraint puzzles, logic problems, plans and uncertain situations with classic algorithms that you write yourself and can explain.',
  modules: [
    {
      key: 'games',
      title: 'Choose a move against an opponent',
      why: 'Whenever another agent works against you, from game bots to security simulations, a plain search is not enough and you need to reason about the reply.',
      hours: 9,
      after: ['informed-search'],
      objectives: ['Write minimax for a two-player game with values of +1, 0 and -1', 'Add alpha-beta pruning and show that the answer does not change', 'Count the nodes that pruning saves', 'Limit the depth and judge positions with an evaluation function'],
      topics: ['Game tree', 'Minimax', 'Alpha-beta pruning', 'Move order', 'Depth limit', 'Evaluation function'],
      terms: {
        'Game tree': 'The tree of all positions that can follow from the present one, move by move.',
        'Minimax': 'A method in which you pick the move that is best when the opponent always answers with the move that is worst for you.',
        'Utility': 'The number at the end of a game that says how good the result is for a player, for example +1 for a win.',
        'Pruning': 'Skipping a part of the tree because it cannot change the final decision.',
        'Alpha-beta': 'Minimax with pruning. Alpha is the best value that the maximising player can already force, beta the same for the minimiser.',
        'Evaluation function': 'A formula that guesses the value of a position when the program cannot search to the end.',
      },
      lesson: [
        ['Think in two directions', [
          'In the search of the last level one agent chose all actions. In a game the opponent chooses every second action, and the opponent wants the opposite result. You can only predict a good move if you assume that the other side plays its best too.',
          'Take a pile of 5 sticks. Each player removes 1, 2 or 3 sticks, and the player who takes the last stick wins. Say it is your turn with 4 sticks left. Take 3, and the opponent faces 1 stick and wins. Take 1, and the opponent faces 3 sticks and wins. But with 4 sticks you can take 2, leaving 2, and the opponent cannot win. The correct plan came from looking at replies.',
        ]],
        ['Minimax on a real game', [
          'Minimax gives every end position a utility: +1 if X wins, -1 if O wins, 0 for a draw. X tries to make the value large and is called the maximiser. O tries to make it small. A position inside the tree gets the largest value of its children if X is to move, and the smallest if O is to move.',
          'The program below plays tic-tac-toe from the empty board. A board is a string of nine characters. The first call prints 0, because the game is a draw if both sides play well. It needed 549,946 positions to learn this. The second call shows alpha-beta, which has the same answer.',
        ], { lang: 'python', code: `
LINES = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]
nodes = 0
def winner(b):
    for i, j, k in LINES:
        if b[i] != "." and b[i] == b[j] == b[k]:
            return b[i]
def value(b, player, prune, alpha=-2, beta=2):
    global nodes
    nodes += 1
    if winner(b):
        return 1 if winner(b) == "X" else -1
    if "." not in b:
        return 0
    best = -2 if player == "X" else 2
    for i in range(9):
        if b[i] != ".":
            continue
        v = value(b[:i] + player + b[i+1:], "O" if player == "X" else "X", prune, alpha, beta)
        if player == "X":
            best = max(best, v)
            alpha = max(alpha, best)
        else:
            best = min(best, v)
            beta = min(beta, best)
        if prune and alpha >= beta:
            break
    return best
for prune in (False, True):
    nodes = 0
    print("alpha-beta" if prune else "minimax", value("." * 9, "X", prune), nodes)
` }],
        ['Why alpha-beta may skip positions', [
          'Alpha-beta carries two numbers down the tree. Alpha is the best value that X can already force, and beta is the best that O can force. When alpha reaches beta, the player above would never allow this position, because it already has a better choice somewhere else. The remaining moves are skipped.',
          'The result is not an approximation. The values are exactly the same, and only 18,297 of the 549,946 positions were visited. The saving depends on move order. If the best moves come first, the cut happens early. Real programs try captures and threats before quiet moves for this reason.',
        ]],
        ['Stop early and guess', [
          'Chess has so many positions that no program reaches the end of the game. The program searches to a fixed depth, for example six moves, and then uses an evaluation function. A simple one counts material: 9 points for a queen, 5 for a rook, 3 for a bishop or a knight, and 1 for a pawn. A strong one adds many more features.',
          'An evaluation function is a guess, and the search makes the guess better, because it looks at positions after the forcing moves. A common mistake is to measure only material at depth one. The program then happily gives away a rook in order to take a pawn, and it does not see the reply.',
        ]],
        ['Where minimax does not fit', [
          'Minimax assumes perfect information and strict opposition. A card game with hidden cards needs probabilities. A game with chance, such as backgammon, needs an average over the dice. Games with a huge number of moves, such as Go, led to Monte Carlo tree search and to learned evaluations. The tree idea stays, but exact search does not.',
        ]],
      ],
      example: 'A mobile game studio uses a depth-limited alpha-beta player as the "easy", "medium" and "hard" opponent of a board game. Only the depth changes: two, four and six moves.',
      resources: {
        'aima-python': 'Find the game-playing code and compare its minimax and alpha-beta functions with yours.',
      },
      exercises: [
        ['Solve the stick game with 1 to 12 sticks, taking 1, 2 or 3 per turn, by recursion. List the pile sizes in which the player to move loses.', 'The losing sizes are 4, 8 and 12. A pile that is a multiple of 4 is lost against a perfect opponent.', 'A position is won if at least one move leads to a lost position for the opponent.'],
        ['Change the tic-tac-toe program so that it returns the best move for X in the position "XX.OO....". Then check by hand that your move is right.', 'The program plays 2, which wins at once.', 'Collect the pairs of move and value in a list and return the maximum.'],
        ['Run the pruning version again, but try the moves in the order 4, 0, 2, 6, 8, 1, 3, 5, 7. Compare the node counts.', 'The count is different from 18,297 and the value is still 0. You can say why: the order changes the cuts, not the result.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Minimax', 'Alpha-beta pruning', 'Evaluation functions'],
      quiz: [
        { q: 'A game tree has 10 moves in every position. A program looks 4 moves ahead for one player. How many end positions does the full tree contain at depth 4?', n: 10000, calc: '10 ** 4', unit: 'positions', why: 'Each of the four levels multiplies by 10, so there are 10 x 10 x 10 x 10 = 10,000 positions.' },
        { q: 'Alpha-beta pruning is added to a correct minimax program. What happens to the chosen move?', a: ['It stays the same, and fewer positions are visited', 'It may become slightly worse, but the program is faster', 'It gets better because more depth is possible'], why: 'Pruning removes only parts that cannot change the result. Depth is a different step: you may afford more of it, but pruning alone does not change the answer.' },
        { q: 'A stick pile has 9 sticks, each player takes 1 to 3, and the last stick wins. What should the player to move do?', a: ['Take 1 and leave 8', 'Take 3 and leave 6', 'Take 2 and leave 7'], why: 'Pile sizes that are multiples of 4 are lost for the player to move. Leaving 8 puts the opponent in such a position.' },
        { q: 'Why does a chess program need an evaluation function?', a: ['It cannot search to the end of the game', 'It has no way to count the pieces on the board', 'Minimax is wrong for games with many moves'], why: 'Minimax is right, but the tree is far too large. The program stops at a depth and guesses.' },
        { q: 'In which situation does the plain minimax not fit?', a: ['A card game in which you do not see the cards of the opponent', 'A board game with 9 squares, two players and a full view of the board', 'A game in which every move is made in turn'], why: 'Hidden cards break the assumption of perfect information. The other two cases fit minimax well.' },
      ],
      projects: ['connect-four-player'],
      completion: ['Your alpha-beta function gives the same value as minimax on 20 positions', 'You scored at least 70% in the assessment'],
      bridge: 'Games are one kind of puzzle, and many real tasks such as timetables have no opponent but many rules that must hold together.',
      replaces: [],
    },
    {
      key: 'constraints',
      title: 'Solve a puzzle with rules that must all hold',
      why: 'Timetables, rosters, seat plans and delivery slots are constraint problems, and a good solver turns days of manual work into seconds.',
      hours: 9,
      after: ['informed-search'],
      objectives: ['Write a problem as variables, domains and constraints', 'Implement backtracking and count the assignments that it tries', 'Add forward checking and the most constrained variable first', 'Explain when a constraint problem has no solution'],
      topics: ['Variables and domains', 'Constraints', 'Backtracking', 'Forward checking', 'Variable order', 'Local repair'],
      terms: {
        'Variable': 'A thing that needs a value, for example the time slot of one exam.',
        'Domain': 'The set of values that a variable may take.',
        'Constraint': 'A rule about the values of one or more variables, for example two exams of the same students must not share a slot.',
        'Backtracking': 'Assigning values one by one and going back to the last choice as soon as a rule is broken.',
        'Forward checking': 'After each choice, removing the values that this choice makes impossible from the domains of the other variables.',
        'Consistent': 'Said of an assignment that breaks no constraint.',
      },
      lesson: [
        ['A different way to describe a problem', [
          'In search the state was a place in a story. In a constraint problem the state is a table with blanks. A school has 22 exams and 4 time slots. Two exams that share a student must be in different slots. The variables are the exams, the domain of each one is the 4 slots, and every pair of exams with a shared student is a constraint.',
          'This description has no actions and no path. Only the final table matters. That lets a solver use the structure: it can see which blank is most difficult, and which value is already impossible.',
        ]],
        ['Backtracking', [
          'The simplest method fills the exams in a fixed order. Each exam receives the first slot that does not clash with exams that are already placed. If no slot is left, the program undoes the previous choice and tries the next slot there. This is depth-first search in which every step is checked immediately.',
          'The program below builds a random clash graph with 22 exams and 78 clashes. It solves it with plain backtracking and with a smarter version. The smarter one removes slots from the neighbours after each choice, and it always picks the exam that has the fewest slots left. Both find a valid table. The plain version needed 405 placements, and the smart one only 31.',
        ], { lang: 'python', code: `
import random
random.seed(4)
n, slots = 22, 4
nb = {i: set() for i in range(n)}
for i in range(n):
    for j in range(i + 1, n):
        if random.random() < 0.3:
            nb[i].add(j)
            nb[j].add(i)
def solve(smart):
    tried = [0]
    def go(assign, dom):
        if len(assign) == n:
            return assign
        free = [v for v in range(n) if v not in assign]
        v = min(free, key=lambda x: len(dom[x])) if smart else free[0]
        for s in (sorted(dom[v]) if smart else range(slots)):
            if not smart and any(assign.get(u) == s for u in nb[v]):
                continue
            tried[0] += 1
            new, ok = dict(dom), True
            if smart:
                for u in nb[v] - set(assign):
                    new[u] = dom[u] - {s}
                    ok = ok and bool(new[u])
            if ok:
                result = go({**assign, v: s}, new)
                if result:
                    return result
        return None
    result = go({}, {v: set(range(slots)) for v in range(n)})
    return result, tried[0]
print(sum(len(x) for x in nb.values()) // 2, "clashes")
for smart in (False, True):
    table, tried = solve(smart)
    ok = all(table[a] != table[b] for a in nb for b in nb[a])
    print("smart" if smart else "plain", "valid:", ok, "placements:", tried)
` }],
        ['Two ideas that save work', [
          'Forward checking turns a future failure into a present one. If a choice leaves some other exam with an empty domain, the program knows at once that the choice is wrong. Plain backtracking would only find out after it filled many other blanks.',
          'The most constrained variable first rule says: place the exam with the fewest legal slots next. It sounds backwards, but it makes failures show up near the top of the search, where they cost little. When you must break ties, take the variable that clashes with most others.',
        ]],
        ['No solution, and large problems', [
          'If you reduce the slots to 3, the solver may return None. That is an answer: no valid table exists, or it must try every possibility to prove this. Constraint problems are hard in general, and a solver can be slow on a bad case. In practice you can then relax a rule and pay a penalty for breaking it.',
          'For very large problems, such as the roster of a hospital, people use local repair. Start with a full table that breaks some rules. Move one exam to another slot if this reduces the number of clashes. Stop after a fixed number of steps. This gives no proof, but it finds good tables fast.',
        ]],
      ],
      example: 'A university department builds its exam table with a solver. The old method by hand took two days and left 11 students with two exams at the same time. The solver takes a few seconds.',
      resources: {
        'aima-python': 'Look at the constraint satisfaction code and find the places where it chooses the variable and filters the domains.',
      },
      exercises: [
        ['Colour a map of six regions with three colours. Write the neighbours as a dictionary and solve it with the plain backtracking idea.', 'No two neighbours have the same colour, and your check function confirms it for all pairs.', 'Use a list of pairs and test each new colour against the colours of all neighbours that have one.'],
        ['Solve the same exam problem with 3 slots instead of 4. Report the result and the number of placements.', 'Either you get a table that your check function accepts, or None. In both cases you can say how many placements were tried.'],
        ['Extend the smart solver to prefer, among equal choices, the exam with most clashes. Compare the placements on five different seeds.', 'You have a table with five rows for plain and smart versions, and the numbers differ from seed to seed.', 'Use the tuple (len(dom[x]), -len(nb[x])) as the sorting key.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Modelling constraints', 'Backtracking', 'Forward checking'],
      quiz: [
        { q: 'A timetable has 8 classes and 5 rooms. How many ways are there to give each class one room if clashes are ignored?', n: 390625, calc: '5 ** 8', unit: 'assignments', why: 'Each of the 8 classes has 5 choices. 5 to the power of 8 is 390,625.' },
        { q: 'What is forward checking?', a: ['Removing impossible values from the other variables after a choice', 'Looking at the complete final table of values before the search starts', 'Trying all values for all variables at the same time'], why: 'It prunes the domains of the unplaced variables. An empty domain shows an error early.' },
        { q: 'Why does the most constrained variable first rule help?', a: ['Failures show up high in the search, where they cost little', 'The variable with few values is always set to the correct value', 'It removes the need to check the constraints later'], why: 'The rule does not guarantee the correct value. It changes only when a failure becomes visible.' },
        { q: 'The solver returns None for a timetable. What is the sensible next step?', a: ['Check whether a rule can be relaxed or a slot added', 'Run the same solver again and again until it finally finds a table', 'Remove the check that reported the failure'], why: 'A full search that fails is a proof that no table exists. The model must change, not the number of tries.' },
        { q: 'A table has 3 exams in slot 1 and 2 of them share a student. What does a check function report?', a: ['The table breaks a constraint and is not valid', 'The table is valid because the third exam is free', 'Only the exams of the second slot can be judged'], why: 'One broken pair is enough. A valid table needs all constraints to hold.' },
      ],
      projects: ['exam-timetable'],
      completion: ['You solved a problem with 20 or more variables and your checker confirms the result', 'You scored at least 70% in the assessment'],
      bridge: 'Constraints state what is allowed, but a program that must explain and derive new facts needs a way to write knowledge itself.',
      replaces: [],
    },
    {
      key: 'logic',
      title: 'Store knowledge and derive new facts',
      why: 'Rule engines in banks, insurers and technical help desks derive decisions from written knowledge that experts can read and change.',
      hours: 8,
      after: ['constraints'],
      objectives: ['Write facts and rules in propositional logic', 'Check by truth table whether a fact follows from a knowledge base', 'Implement forward chaining for rules with one conclusion', 'Explain what a rule base can and cannot do'],
      topics: ['Propositions', 'Implication', 'Models and entailment', 'Truth tables', 'Forward chaining', 'Limits of rules'],
      terms: {
        'Proposition': 'A statement that is either true or false, for example "the power is off".',
        'Knowledge base': 'A collection of statements that the program holds to be true.',
        'Implication': 'A rule "if A then B". It is false only when A is true and B is false.',
        'Model': 'One assignment of true or false to all propositions.',
        'Entailment': 'A statement follows from the knowledge base if it is true in every model in which the knowledge base is true.',
        'Forward chaining': 'Applying all rules whose conditions are known, again and again, until nothing new appears.',
      },
      lesson: [
        ['Write what you know', [
          'A help desk for home internet has three symptoms and some knowledge. If the router light is off, the power or the router is broken. If the light is on and no page loads, the line or the provider is faulty. Experts say this in every call. Logic lets a program hold it and answer questions.',
          'In propositional logic every statement has a short name. P means "the power is off", L means "the router light is off". The rule "if the power is off, then the light is off" is written P implies L. A knowledge base is a list of such facts and rules.',
        ]],
        ['Check by trying every world', [
          'A model gives each name the value true or false. With three names there are 8 models. The knowledge base is true in some of them. A statement follows from the knowledge base when it is true in all of those. This is entailment, and a program checks it by counting.',
          'The program below has the rules "P implies L" and "L implies not O" for O meaning "online". It knows P is true. It tests all 8 models. Only one satisfies the knowledge base, and in it O is false. So "not online" follows. The statement "light off" follows too. A statement like "the cable is cut" would be undecided.',
        ], { lang: 'python', code: `
from itertools import product
names = ["P", "L", "O"]
def kb(m):
    return (not m["P"] or m["L"]) and (not m["L"] or not m["O"]) and m["P"]
models = [dict(zip(names, v)) for v in product([True, False], repeat=3)]
good = [m for m in models if kb(m)]
print(len(models), "models,", len(good), "satisfy the knowledge base")
print("L follows:", all(m["L"] for m in good))
print("not O follows:", all(not m["O"] for m in good))
print("O follows:", all(m["O"] for m in good))
` }],
        ['A faster way for rules', [
          'Checking all models needs 2 to the power of n steps for n names. For 30 names this means more than a billion models. If the rules have a simple form, "A and B imply C", there is a quick method: forward chaining. Start with the known facts, fire every rule whose conditions are all known, add the conclusions, and repeat until nothing changes.',
          'The next program holds five rules for a help desk. It starts with three facts and finds the advice in two rounds. Each round only adds facts, so the program must stop. Forward chaining is complete for rules of this form. It will find every fact that follows.',
        ], { lang: 'python', code: `
rules = [({"no_page", "light_on"}, "line_problem"), ({"light_off"}, "power_or_router"),
         ({"line_problem", "neighbour_ok"}, "call_provider"),
         ({"power_or_router", "plug_ok"}, "router_broken"),
         ({"line_problem", "neighbour_down"}, "wait_for_repair")]
known = {"no_page", "light_on", "neighbour_ok"}
for round_no in range(1, 5):
    new = {c for conds, c in rules if conds <= known and c not in known}
    if not new:
        break
    known |= new
    print("round", round_no, "adds", sorted(new))
print("call the provider:", "call_provider" in known)
` }],
        ['What rules cannot do', [
          'A rule base explains its answer. It can show every rule that fired, and an expert can repair a wrong rule. But it only knows what people wrote, it cannot handle "probably", and it needs a name for every single case. "The car of Ali is red" and "the car of Sana is red" are two propositions. First-order logic fixes this with variables, at the price of harder search.',
          'Early expert systems failed less from bad reasoning than from the cost of writing and updating thousands of rules. Today, rules are used where the law or a standard demands an explanation, and they often sit around a learned model as a safety net.',
        ]],
      ],
      example: 'A telecom company keeps a rule base for its first-line help desk. Each rule has an owner and a date, so that auditors can see why a customer was told to wait.',
      resources: {
        'aima-python': 'Find the logic part and compare its knowledge base class with the set of rules in this lesson.',
        'ocw-ai-101': 'Look for a lecture on logic and knowledge and note one example that differs from the help desk.',
      },
      exercises: [
        ['Add to the truth-table program the name C for "the cable is cut" and the rule "C implies not O". Does "C" follow? Does "not C" follow?', 'Neither follows: both the cases with and without a cable cut remain in the satisfied models.'],
        ['Add three rules of your own to the forward chaining program and a fact that fires them in a chain of at least three rounds.', 'The output shows one line for each round, and the final fact depends on the first rule that fired.'],
        ['Write five rules for a topic you know, such as a bicycle that does not move. Mark one rule that is only true "most of the time".', 'You can explain what the program would do wrongly if the uncertain rule was used as a firm one.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Propositional logic', 'Forward chaining', 'Knowledge representation'],
      quiz: [
        { q: 'A knowledge base has 12 propositions. How many models does a truth-table check have to examine?', n: 4096, calc: '2 ** 12', unit: 'models', why: 'Each name is true or false. Twelve names give 2 to the power of 12, which is 4,096 models.' },
        { q: 'The rule "if the power is off, the light is off" is known. The light is off. What can you conclude?', a: ['Nothing certain about the power', 'The power is off, because the light is off', 'The power is on, because the rule was not used'], why: 'Other causes can switch the light off. Concluding the cause from the effect is a common error with implications.' },
        { q: 'A statement is true in some models of the knowledge base and false in others. What does this show?', a: ['The knowledge base does not decide it', 'The statement follows from the knowledge base', 'The knowledge base contains a mistake'], why: 'Entailment needs truth in all models. A split result means that more knowledge is needed.' },
        { q: 'Why does forward chaining always stop?', a: ['Every round adds new facts, and there are only finitely many', 'The rules are sorted by their importance before the loop starts', 'It stops when it finds the first conclusion'], why: 'Each round must add at least one fact that was not known, or the loop ends. With n names, there are at most n rounds.' },
        { q: 'When is a rule base a better choice than a learned model?', a: ['An expert can write the decision down and must be able to justify it', 'The input is a photo with millions of pixels and no clear rule', 'Nobody can say how the decision is made'], why: 'Rules shine when knowledge is explicit and explanations are required. Photos and unclear decisions suit learning.' },
      ],
      projects: ['exam-timetable'],
      completion: ['Your forward chaining program prints its rounds for a rule base of your own', 'You scored at least 70% in the assessment'],
      bridge: 'Logic knows only true and false, but the world gives noisy evidence, and the next step is to reason with degrees of belief.',
      replaces: [],
    },
    {
      key: 'planning',
      title: 'Plan a series of actions to reach a goal',
      why: 'Warehouse robots, workflow engines and game characters need an ordered list of actions that gets from a situation to a goal.',
      hours: 9,
      after: ['logic', 'informed-search'],
      objectives: ['Describe actions by preconditions, additions and deletions', 'Search for a plan with breadth-first and A* search', 'Write an admissible heuristic that counts missing goals', 'Say why a plan can fail in the real world'],
      topics: ['States as sets of facts', 'Actions with effects', 'Plan search', 'Heuristics for planning', 'Replanning'],
      terms: {
        'Precondition': 'A fact that must be true before an action can run.',
        'Effect': 'What an action changes: facts that it adds and facts that it deletes.',
        'Plan': 'A list of actions that leads from the start state to a state in which the goal holds.',
        'Heuristic': 'A quick estimate of the remaining cost to the goal.',
        'Admissible': 'Said of a heuristic that never estimates more than the true remaining cost.',
        'Replanning': 'Making a new plan after reality differed from what the plan expected.',
      },
      lesson: [
        ['Actions with a before and after', [
          'In search problems you wrote a function that returned the states after an action. In planning the actions are described in a small language that the planner can inspect. A state is a set of true facts. An action has preconditions, a set of facts to add and a set of facts to delete.',
          'A warehouse robot has three rooms: store, lab and office. The action "move from store to lab" needs the fact "robot at store", adds "robot at lab" and deletes "robot at store". The action "pick parcel 1 in the lab" needs both the robot and the parcel in the lab. It deletes the parcel in the room and adds that the robot holds it.',
        ]],
        ['A planner in 30 lines', [
          'The planner below generates all legal actions from a state and searches with a queue, as in breadth-first search. The goal is that parcel 1 is in the office and parcel 2 in the store. The robot starts in the store with parcel 1, and parcel 2 is in the lab.',
          'The shortest plan has 7 actions, and the search found 47 states on the way. The robot first walks to the lab and picks up parcel 2. It returns to the store and picks up parcel 1 as well. It drops parcel 2 there, which completes the first goal. Then it carries parcel 1 to the office. Nobody wrote this order down. The planner derived it from the action descriptions.',
        ], { lang: 'python', code: `
from collections import deque
rooms = ["store", "lab", "office"]
def actions(s):
    for a in rooms:
        for b in rooms:
            if a != b and ("robot", a) in s:
                yield f"go {a}>{b}", s - {("robot", a)} | {("robot", b)}
    for p in (1, 2):
        for r in rooms:
            if ("robot", r) in s and ("p%d" % p, r) in s:
                yield f"pick p{p} in {r}", s - {("p%d" % p, r)} | {("holds", p)}
            if ("robot", r) in s and ("holds", p) in s:
                yield f"drop p{p} in {r}", s - {("holds", p)} | {("p%d" % p, r)}
start = frozenset({("robot", "store"), ("p1", "store"), ("p2", "lab")})
goal = {("p1", "office"), ("p2", "store")}
def plan(start):
    frontier, parent = deque([start]), {start: None}
    while frontier:
        s = frontier.popleft()
        if goal <= s:
            steps = []
            while parent[s]:
                s, name = parent[s]
                steps.append(name)
            return steps[::-1], len(parent)
        for name, new in actions(s):
            new = frozenset(new)
            if new not in parent:
                parent[new] = (s, name)
                frontier.append(new)
steps, seen = plan(start)
print(len(steps), "actions, states found:", seen)
print(steps)
` }],
        ['A heuristic that counts goals', [
          'To guide the search, count the goal facts that do not hold yet. Each action adds at most one parcel fact in this world, so you need at least as many actions as there are missing goals. The estimate never overshoots and is admissible, so A* with it still finds a shortest plan.',
          'The estimate is weak, because it ignores the walking. Better heuristics relax the problem, for example by ignoring all deletions and counting the steps of the easier problem. Planners such as Fast Downward use ideas of this kind, and they solve problems with many thousands of facts.',
        ]],
        ['Plans meet reality', [
          'A plan is correct for the model. The door may be closed, or a parcel may be missing. A real agent runs the first action, looks at the world again, and plans anew when the state differs. This loop is called replanning, and it is cheaper than a detailed plan for every possible failure.',
          'Planning languages such as PDDL describe actions in a standard text format, so that a planner written by someone else can solve your problem. You will meet them if you work on robots, logistics or workflow systems.',
        ]],
      ],
      example: 'A hospital pharmacy robot plans the order in which it collects medicine boxes for one ward. It replans after every box, because a box can be missing from its shelf.',
      resources: {
        'fast-downward': 'Read the planning tutorial and find the part that describes states, actions and goals in text form.',
        'aima-python': 'Open the planning code and compare its action description with the one in this lesson.',
      },
      exercises: [
        ['Run the planner and print the length of the plan and the number of states. Then change the goal so that parcel 2 is in the office as well.', 'The new plan is longer than before, and you can count the extra go, pick and drop actions.'],
        ['Add a third parcel in the office, which must end in the lab. Predict the number of actions before you run the program.', 'Your prediction is close to the result, and you can explain the difference if there is one.'],
        ['Change the action "go" so that the robot can walk only from store to lab and from lab to office, but not back. What happens?', 'The planner returns None, because a parcel in the lab has to go back to the store. You can explain this in one sentence.', 'Use an allowed list of pairs in the function.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Action modelling', 'Plan search', 'Heuristic design'],
      quiz: [
        { q: 'A robot has 3 rooms and 2 parcels. Each parcel is in a room or in the hand of the robot, and the robot can hold both. How many different states exist?', n: 48, calc: '3 * 4 * 4', unit: 'states', why: 'The robot has 3 positions. Each parcel has 3 rooms plus the hand, which makes 4 positions. So 3 x 4 x 4 = 48.' },
        { q: 'What does an action in a planner contain?', a: ['Preconditions, facts to add and facts to delete', 'A cost, a probability of success and a time limit', 'A list of all actions that may follow it'], why: 'These three parts let the planner decide when an action may run and what changes. Costs can be added, but the three parts are the core.' },
        { q: 'A heuristic gives an estimate of 5 for a state whose true remaining cost is 7. Is it admissible, if this holds for all states?', a: ['Yes, it does not overestimate', 'No, because it differs from the true cost', 'Only if the estimate is zero at the goal'], why: 'Admissible means never larger than the true cost. An estimate that is too low is allowed, but then A* searches more.' },
        { q: 'The robot opens a door and finds a parcel missing. What does replanning do?', a: ['It makes a new plan from the state that it now sees', 'It repeats the old plan again and again until the parcel appears', 'It deletes the goal that cannot be reached'], why: 'The plan was made for a model that is no longer true. A new plan starts from the real state.' },
        { q: 'Why does the heuristic "count the goal facts that are missing" never overestimate here?', a: ['Each action can add at most one goal fact', 'Moving never changes a goal fact', 'Goal facts are added in order of their number'], why: 'If an action could add two goal facts, the count could be too high. In this world a drop adds one parcel fact.' },
      ],
      projects: ['exam-timetable'],
      completion: ['Your planner solves your own world with at least three kinds of actions', 'You scored at least 70% in the assessment'],
      bridge: 'Plans assume that actions work as described, and in the real world outcomes are uncertain, so the next module counts probabilities.',
      replaces: [],
    },
    {
      key: 'probability',
      title: 'Update beliefs with Bayes rule',
      why: 'Spam filters, fault diagnosis, medical screening and fraud checks all turn noisy evidence into a probability, and wrong arithmetic here causes real harm.',
      hours: 10,
      after: ['logic'],
      objectives: ['Calculate a posterior probability with Bayes rule from counts', 'Explain why a good test can still give mostly false alarms for a rare event', 'Build a small Bayesian network and answer questions by enumeration', 'Say what independence assumptions the network makes'],
      topics: ['Probability and conditional probability', 'Bayes rule', 'Base rates', 'Bayesian networks', 'Enumeration', 'Independence'],
      terms: {
        'Prior': 'The probability of something before you see the new evidence.',
        'Likelihood': 'How probable the evidence is if the thing is true.',
        'Posterior': 'The probability of something after you have seen the evidence.',
        'Base rate': 'How common something is in the whole group, before any test.',
        'Bayesian network': 'A diagram of variables with arrows from causes to effects, and a small probability table at each one.',
        'Conditional probability': 'The probability of one thing if you already know another, written P(A | B).',
      },
      lesson: [
        ['A good test, a rare fault', [
          'A bank checks 10,000 card payments. 1% are fraud, so 100 are fraud and 9,900 are fine. The fraud rule flags 90% of the real fraud and 5% of the fine payments. How likely is a flagged payment to be fraud? Many people say 90%. Count to see the truth.',
          'The rule flags 90 of the 100 frauds. It also flags 5% of 9,900, which is 495 fine payments. A flagged payment is fraud in 90 out of 585 cases, about 15%. The rule is good, and most alarms are still false, because fraud is rare. The number that decides is the base rate.',
        ]],
        ['Bayes rule', [
          'The count you just did is Bayes rule. P(fraud | flag) = P(flag | fraud) x P(fraud) / P(flag). The top is the likelihood times the prior. The bottom is the probability of a flag in total, which adds the frauds and the fine payments. The result is the posterior.',
          'You can use the rule again and again. After the flag, the posterior 15% becomes the new prior for the next piece of evidence, for example "the card was used abroad an hour ago". Each piece of evidence changes the belief, and the order does not matter if the pieces are independent given the cause.',
        ]],
        ['A network of causes', [
          'A Bayesian network holds several variables. Storm S causes a power cut O. A power cut makes neighbours call C. Each variable needs a table that gives its probability for each case of its parents. Here S is true with 0.1. O is true with 0.5 in a storm and 0.02 without one. C is true with 0.9 after a cut and 0.05 without.',
          'The program multiplies the tables along the arrows for every case of S, O and C, and adds the cases that match the question. The prior chance of a cut is only 6.8%, yet after the calls it is 57%. The chance of a storm rises from 10% to 44%. If you also know that a storm is raging, the cut becomes almost certain, at 95%.',
        ], { lang: 'python', code: `
from itertools import product
pS = {True: 0.1, False: 0.9}
pO = {True: 0.5, False: 0.02}            # P(cut | storm), P(cut | no storm)
pC = {True: 0.9, False: 0.05}            # P(calls | cut), P(calls | no cut)
def joint(s, o, c):
    po = pO[s] if o else 1 - pO[s]
    pc = pC[o] if c else 1 - pC[o]
    return pS[s] * po * pc
def ask(want, **given):
    top = bottom = 0.0
    for s, o, c in product([True, False], repeat=3):
        case = {"s": s, "o": o, "c": c}
        if all(case[k] == v for k, v in given.items()):
            p = joint(s, o, c)
            bottom += p
            if all(case[k] == v for k, v in want.items()):
                top += p
    return top / bottom
print("P(cut | calls)  =", round(ask({"o": True}, c=True), 3))
print("P(storm | calls) =", round(ask({"s": True}, c=True), 3))
print("P(cut | calls, storm) =", round(ask({"o": True}, c=True, s=True), 3))
` }],
        ['Pitfalls', [
          'Enumeration adds up 2 to the power of n cases, so it works only for small networks. Larger networks use smarter exact methods or sampling. The arrows also carry a claim. If the calls depend only on the cut, then the storm tells you nothing more about the calls once you know the cut. If that is false in your world, the network is wrong, however neat the arithmetic.',
          'Most people mix up P(A | B) with P(B | A). A doctor who knows "most people with the illness test positive" does not yet know "most people who test positive have the illness". The base rate connects them.',
        ]],
      ],
      example: 'An engineer at a power company adds the evidence "many customers call from one street" to a network of faults. The belief in a transformer failure rises sharply, because such calls are rare without a failure.',
      resources: {
        'mml-book': 'Look for the part on probability and Bayes rule, and use it to check the fraud example.',
        'ms-ml': 'Find a lesson with a classifier that uses probabilities and see where a prior appears.',
      },
      exercises: [
        ['A disease affects 2 in 1,000 people. A test finds 95% of sick people and wrongly flags 3% of healthy people. Use counts for 100,000 people to find P(sick | positive).', 'About 6%: 190 sick people flagged, plus 2,994 healthy ones, so 190 of 3,184.', 'First count how many are sick, then how many of each group are flagged.'],
        ['Change the prior of the storm in the network to 0.5 and run it again. Describe what changes and what stays.', 'The belief in a cut rises, and the chain from the cut to the calls does not change. You can explain both in words.'],
        ['Add a variable "street dark" D with P(D | cut) = 0.95 and P(D | no cut) = 0.01 to the network, and ask for P(cut | calls, dark).', 'The answer is larger than P(cut | calls), and you can explain why a second independent piece of evidence helps.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Bayes rule', 'Bayesian networks', 'Reasoning about base rates'],
      quiz: [
        { q: 'A fraud rule flags 90% of frauds and 5% of fine payments. One payment in 100 is fraud. What share of flagged payments is fraud?', n: 0.154, tol: 0.005, calc: '0.9 * 0.01 / (0.9 * 0.01 + 0.05 * 0.99)', why: 'Flagged frauds are 0.009 of all payments, flagged fine ones 0.0495. The share is 0.009 / 0.0585, about 15%.' },
        { q: 'Why is P(sick | positive) usually much lower than P(positive | sick) for a rare illness?', a: ['Healthy people are so many that their false alarms outnumber the real cases', 'The test is much less reliable for sick people than for healthy people', 'Positive tests are rare, so each one is unlikely to be right'], why: 'The sick group is small. Even a small false alarm rate on the large healthy group gives many wrong flags.' },
        { q: 'In the network storm to cut to calls, you already know that the cut happened. What does the storm add to your belief about the calls?', a: ['Nothing, if the calls depend only on the cut', 'It lowers the chance that people call, because storms keep people at home', 'It doubles the chance that people call'], why: 'That is the claim of the arrows. If you doubt it, add an arrow from the storm to the calls.' },
        { q: 'A network has 10 yes or no variables. How many cases does enumeration add up at most?', n: 1024, calc: '2 ** 10', unit: 'cases', why: 'Each variable has two values, so there are 2 to the power of 10 cases. At 30 variables this is already over a billion.' },
        { q: 'A new piece of evidence arrives. What do you use as the prior?', a: ['The posterior from the previous evidence', 'The base rate of the whole population again', 'The likelihood of the new evidence'], why: 'Beliefs are updated step by step. Going back to the base rate would throw away what you learned.' },
      ],
      projects: [],
      completion: ['You can compute a posterior by counts for a case that you invented', 'You scored at least 70% in the assessment'],
      bridge: 'You can now reason once with uncertain facts, but an agent must decide again and again with uncertain results, which leads to the next level.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'connect-four-player', title: 'Build a Connect Four player with five levels', hours: 16,
      problem: 'A game studio wants an opponent for Connect Four that can be set to five strengths. You write the game, a depth-limited alpha-beta player with an evaluation function, and measure how the strength grows with depth.',
      useCase: 'Game studios and learning apps give players an opponent of adjustable strength, and the same search ideas drive planners in other fields.',
      skills: ['Minimax', 'Alpha-beta pruning', 'Evaluation functions', 'Experiment design'], tools: ['python', 'git', 'vscode'], otherTools: ['pytest'],
      materials: 'Your computer with Python. The board has 6 rows and 7 columns. You write all code and no download is needed. About 200 games of a few seconds each are enough.',
      requires: ['games', 'informed-search'],
      steps: [
        ['Write the game', 'Represent the board as a list of 7 columns. Write functions for legal moves, dropping a piece and the winner test for four in a row. Test five known positions by hand, including a diagonal win.'],
        ['Play at random', 'Write a player that picks a random legal move. Let two of them play 100 games and check that first and second player win about equally often.'],
        ['Add an evaluation', 'Score a position by counting windows of four cells. Give points for three of your own pieces and an empty cell, and subtract points for the same pattern of the opponent. Give a small bonus for the middle column.'],
        ['Write minimax with depth', 'Search to depth d and return the evaluation at the limit. A win found earlier must score higher than a win found later.'],
        ['Add alpha-beta', 'Order moves from the middle outward. Check on 50 positions that the result equals that of plain minimax, and compare the node counts.'],
        ['Make five levels', 'Level 1 is depth 1, up to level 5 with depth 5. Let each level play 20 games against every other level, half as first player.'],
        ['Measure the strength', 'Make a table of wins, draws and losses for each pair. Time the average move at each depth.'],
        ['Find the weakness', 'Play against level 3 yourself and find a trap that works. Write down why the evaluation fails to see it.'],
      ],
      deliverables: ['A Git repository with the game, the players and tests', 'The table of results for five levels', 'A note about the trap that you found and why the evaluation missed it'],
      expected: 'Higher levels beat lower ones in most games, and the average time per move grows by a clear factor for each extra level. Alpha-beta visits far fewer nodes than plain minimax, with identical values.',
      rubric: [
        ['Game rules', 20, 'All five hand tests pass, including a diagonal win and a full column'],
        ['Search', 30, 'Alpha-beta gives the same value as minimax on 50 positions and visits fewer nodes'],
        ['Evaluation', 20, 'The function is explained, and a change of weights changes the play in a way that you can show'],
        ['Experiment', 20, 'Each pair of levels plays 20 games with sides swapped, and times are given'],
        ['Analysis', 10, 'The trap is shown with a board and explained by the evaluation'],
      ],
      mistakes: ['Letting the stronger level always move first. Swap the sides in half of the games', 'Using the evaluation of the player to move without changing its sign. The two sides must see the same board with opposite values', 'Testing only against the random player. A weak opponent hides a bad evaluation'],
      extensions: ['Add a time limit and iterative deepening', 'Cache positions that were seen before in a dictionary and measure the saving', 'Tune three weights of the evaluation with 100 games each'],
      documentation: 'A README with the rules, how to run a match, and the table of results. State the random seeds.',
      portfolio: 'Show the five-level table and a small picture of the trap position with your explanation.',
      interview: 'Explain why alpha-beta does not change the result, and how move order changes the speed.',
    },
    {
      key: 'exam-timetable', title: 'Make an exam timetable for a school of 600 students', hours: 24,
      problem: 'A school has 40 exams, 600 students and 6 time slots in 3 rooms of limited size. Many students sit more than one exam. You model this as a constraint problem, solve it, and handle rules that people add later.',
      useCase: 'Schools, universities and training centres make such tables every term, and each manual attempt takes days.',
      skills: ['Constraint modelling', 'Backtracking and repair', 'Knowledge as rules', 'Explaining decisions'], tools: ['python', 'git', 'jupyterlab'], otherTools: ['A spreadsheet program'],
      materials: 'Invent the data with a script and a fixed seed: 600 students, each with 4 to 6 subjects out of 40, and 3 rooms with 120, 150 and 200 seats. Do not use real names or marks. You need no download.',
      requires: ['constraints', 'logic', 'planning'],
      steps: [
        ['Create the data', 'Write a generator with a seed. Print the number of students per exam and the number of pairs of exams that share at least one student.'],
        ['Write the checker first', 'A function takes a table and lists every broken rule: clashes, rooms that are too small, and an exam in two places. Test it with a table that you break on purpose.'],
        ['Write the solver', 'Use backtracking with forward checking and the most constrained exam first. Stop after 60 seconds and report whether it finished.'],
        ['Add rules', 'Add three rules from a text file: exams of the same year not in the same slot, a teacher with two exams not in consecutive slots, and one exam only in slot 1 or 2. Write them as data, not as code in the solver.'],
        ['Handle impossible cases', 'Reduce the slots to 4 and see what happens. Make the program print which rules block it, by dropping one rule at a time.'],
        ['Add local repair', 'Start from a table with a few clashes and move exams to reduce the clashes. Compare time and quality with the exact solver on five seeds.'],
        ['Explain the table', 'For one student print the schedule, and for one exam print the rule that kept it from the neighbouring slot.'],
        ['Report', 'Write a page for the head teacher: how the table was made, what is guaranteed, and which rules cost most to keep.'],
      ],
      deliverables: ['A Git repository with generator, checker and solver', 'A rules file that people without code can edit', 'The result table for five seeds with time and clashes', 'A one-page report for a non-technical reader'],
      expected: 'Exact solver and checker agree on every table. Without extra rules, solutions come in seconds. With all rules, some seeds fail or take much longer, and your repair method gives a table with few clashes. Dropping rules shows which ones cause the failures.',
      rubric: [
        ['Model and data', 15, 'The generator is seeded, and the counts of exams, pairs and seats are printed'],
        ['Checker', 20, 'It reports each broken rule by name and passes a test with deliberate errors'],
        ['Solver', 30, 'It finds valid tables for most seeds within the limit and uses forward checking'],
        ['Rules and explanation', 20, 'Rules are read from a file, and failures are explained by the blocking rule'],
        ['Report', 15, 'A reader without code can see what is promised and what is not'],
      ],
      mistakes: ['Writing the solver before the checker. Then nobody can tell whether a table is valid', 'Putting the rules into the code of the solver. A new rule should need a new line in the file only', 'Reporting only the average time. A few hard seeds decide whether the school can rely on the program'],
      extensions: ['Add a penalty for exams of one student on consecutive days and minimise it', 'Let a user lock one exam into a slot and solve the rest', 'Compare with an integer programming solver such as the one in the pulp library'],
      documentation: 'Describe each rule in one line of plain language, with an example of a table that breaks it.',
      portfolio: 'Show a small table, one student schedule and the explanation of a blocked rule.',
      interview: 'Be ready to explain why the checker came first and what forward checking does for a failure that comes late.',
    },
  ],
};
