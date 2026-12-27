export default {
  goal: 'Model a problem with classes, choose data structures by the work they cause, work on shared code with branches, and turn a wish into stories with checkable criteria.',
  modules: [
    {
      key: 'classes-objects',
      title: 'Model things with classes and objects',
      why: 'Classes keep data and the rules for that data in one place, which is how large programs stay understandable.',
      hours: 7,
      after: ['collections', 'first-tests'],
      objectives: ['Write a class with fields and methods in Python and in Java', 'Protect a rule inside the class so that outside code cannot break it', 'Prefer composition to inheritance, and say when inheritance fits', 'Store money as whole units and explain why floating point fails'],
      topics: ['Classes and objects', 'Invariants', 'Encapsulation', 'Composition', 'Inheritance', 'Value objects'],
      terms: {
        'Class': 'A plan that says which data an object holds and which operations it offers.',
        'Object': 'One concrete thing made from a class, with its own data.',
        'Method': 'A function that belongs to a class and works on the data of one object.',
        'Invariant': 'A rule about an object that must be true at all times, such as stock never below zero.',
        'Encapsulation': 'Hiding the data of an object, so that it changes only through methods that keep its rules.',
        'Composition': 'Building an object from other objects that it holds, instead of inheriting from them.',
      },
      lesson: [
        ['Data and its rules belong together', [
          'A small shop keeps stock in a dictionary: {"rice": 10}. Any part of the program can write a negative number into it, and nobody notices until a report shows minus 3 sacks. A class puts the data and the rules into one place. Every change must go through its methods, and the methods refuse a change that would break a rule.',
          'The rule that always holds is an invariant. For a stock item it says that the quantity is never below zero. You decide the invariant first, and then you write the methods so that none of them can break it. The method __init__ runs when an object is created, and self is the object that the method works on.',
        ]],
        ['Let the class refuse', [
          'The class Stock below has a name and a quantity. The method remove checks the rule before it changes anything. If the request is too large, it raises a ValueError with a message that says what is left. The first call removes 4 of 10 sacks. The second call asks for 7 of the 6 that remain, so it fails and the quantity stays 6.',
          'Python does not hide names. A leading underscore, as in _quantity, is only a sign that outside code should not touch it. Java enforces this with the word private. In both languages the idea is the same. Outside code asks, and the object decides.',
        ], { lang: 'python', code: `
class Stock:
    def __init__(self, name, quantity):
        self.name = name
        self._quantity = quantity

    def remove(self, amount):
        if amount > self._quantity:
            raise ValueError(f"only {self._quantity} left")
        self._quantity -= amount

    @property
    def quantity(self):
        return self._quantity

rice = Stock("rice", 10)
rice.remove(4)
print(rice.quantity)
try:
    rice.remove(7)
except ValueError as error:
    print("Error:", error, "so quantity is", rice.quantity)
` }],
        ['The same class in Java', [
          'Java is used in many banks, in Android and in large company systems. It needs more words, but you can see the structure. The type of each field is written down, the fields are private, and methods have a return type. The class below does the same as the Python one. It prints 6, and then the error text.',
          'The sample runs as one file. The class Stock sits inside Main to keep the file short. In a real project, each class has its own file. Notice that the compiler already refuses to assign a text to quantity, which in Python you would find only when the program runs.',
        ], { lang: 'java', code: `
public class Main {
    static class Stock {
        private final String name;
        private int quantity;

        Stock(String name, int quantity) {
            this.name = name;
            this.quantity = quantity;
        }

        void remove(int amount) {
            if (amount > quantity) {
                throw new IllegalArgumentException("only " + quantity + " left");
            }
            quantity -= amount;
        }

        int quantity() { return quantity; }
    }

    public static void main(String[] args) {
        Stock rice = new Stock("rice", 10);
        rice.remove(4);
        System.out.println(rice.quantity());
        try {
            rice.remove(7);
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}
` }],
        ['Build from parts, inherit with care', [
          'A warehouse is not a kind of stock item. It has stock items. This relation is composition, and you write it by holding the objects in a field. Inheritance means "is a kind of", for example a RefrigeratedStock that is a Stock with a temperature limit. It ties the child to every detail of the parent, so a later change of the parent can break all children.',
          'A good test is to ask whether the child can be used everywhere that the parent is used, without surprise. A square that inherits from a rectangle fails this test, because setting the width of a rectangle should not change its height. When in doubt, hold an object in a field and hand work to it.',
        ]],
        ['Money is not a floating point number', [
          'Computers store decimals in binary, and most decimal fractions have no exact binary form. The sample adds 0.1 and 0.2 and gets 0.30000000000000004. A bill with such values will sooner or later differ from a hand calculation by a paisa. Store money as a whole number of the smallest unit, so 40 rupees are 4000 paise.',
          'A small immutable class for an amount is a value object. It has no identity beyond its value, and it cannot be changed after creation. Two amounts of 4000 paise are equal. This removes a whole group of errors where one part of the program changes an amount that another part still uses.',
        ], { lang: 'python', code: `
from dataclasses import dataclass

print(0.1 + 0.2)

@dataclass(frozen=True)
class Money:
    paise: int

    def plus(self, other):
        return Money(self.paise + other.paise)

print(Money(4000).plus(Money(3050)), Money(4000) == Money(4000))
` }],
      ],
      example: 'An online shop let any part of its code write to the stock number. A promotion script set it to 0 for a test and was never switched off, so the website showed 300 products as sold out for a weekend.',
      resources: {
        'python-tutorial': 'Read the chapter on classes, and pay attention to the difference between a class and an object.',
        'swe-google': 'Look for the part on how code is read more often than it is written, and think about what that means for class names.',
      },
      exercises: [
        ['Write a class called Wallet with the methods deposit and spend. Spending more than the balance must raise an error, and the balance must stay as it was. Test both cases.', 'A test that spends too much fails to change the balance, and a normal spend reduces it.', 'Keep the balance in paise as an integer.'],
        ['Write the Java version of Wallet in one file and run it with the command java Main.java.', 'It prints the balance and the error text of the refused spend.', 'Make the field private and the check the first line of the method.'],
        ['Take a program that you wrote earlier, in which a dictionary is changed from many places. Move the changes into a class with methods. Count in how many places the rule is now written.', 'The rule stands in one method only.', 'List all lines that wrote to the dictionary before you start.'],
      ],
      tools: ['python', 'vscode'],
      otherTools: ['Java 17 or newer (free OpenJDK)'],
      skills: ['Object-oriented design', 'Invariants', 'Python and Java classes'],
      quiz: [
        { q: 'A stock item holds 6 sacks and a user asks to remove 7. What should the class do?', a: ['Refuse with an error, and leave the quantity at 6', 'Remove 6, set the quantity to 0, and say nothing about the missing one', 'Remove 7 and let the quantity become minus 1'], why: 'A change that would break the invariant must not happen. The caller can then decide what to do, and the data stays consistent.' },
        { q: 'A price is 40 rupees and 50 paise. How many paise does a value object store?', n: 4050, unit: 'paise', calc: '40 * 100 + 50', why: '40 rupees are 4000 paise, and 4000 + 50 = 4050. The whole number has no rounding problem.' },
        { q: 'What does this program print?', lang: 'python', code: `
class Counter:
    def __init__(self):
        self.n = 0
    def add(self):
        self.n += 1

a = Counter()
b = a
b.add()
print(a.n)`, prints: true, a: ['1', '0', '2'], why: 'The names a and b refer to one object. The call through b increased the field that a shows.' },
        { q: 'A Warehouse needs to count its Stock items. Which design is better?', a: ['The Warehouse holds a list of Stock objects', 'The Warehouse inherits from Stock and adds its own fields', 'The Stock class holds the whole warehouse'], why: 'A warehouse is not a kind of stock item, it has stock items. Inheritance would force the warehouse to carry fields and rules that do not belong to it.' },
        { q: 'Why do many teams make value objects immutable?', a: ['Nobody can change an amount that another part of the program still uses', 'Immutable objects always take less memory than mutable ones, in every program', 'Python and Java do not allow changing objects with numbers'], why: 'A change through one reference is visible through all of them. An object that cannot change cannot surprise its other users.' },
      ],
      projects: ['autocomplete-index'],
      completion: ['You have a class with an invariant and a test that tries to break it', 'You can explain the same class in Python and Java', 'You scored at least 70% in the assessment'],
      bridge: 'Your objects now guard their data, and the next question is how much work a program does when the data grows to a million items.',
      replaces: ['software-engineering-m1'],
    },
    {
      key: 'complexity-sorting',
      title: 'Count the work: complexity, searching and sorting',
      why: 'A program that is fast with 100 test items can be unusable with 100,000 real ones, and complexity tells you in advance.',
      hours: 7,
      after: ['collections', 'control-functions'],
      objectives: ['Count the steps of a search instead of timing it once', 'Name the growth of linear, logarithmic, n log n and quadratic work', 'Find a hidden nested loop and replace it with a set', 'Say when the best, the worst and the average case differ'],
      topics: ['Counting steps', 'Big O notation', 'Linear and binary search', 'Nested loops', 'Sorting', 'Best and worst case'],
      terms: {
        'Complexity': 'A statement about how the work of an algorithm grows when the input grows.',
        'Big O': 'A way to write the growth with the dominant term only, for example O(n squared).',
        'Algorithm': 'A fixed procedure with clear steps that solves a problem.',
        'Linear': 'Growing in the same proportion as the input: double the data, double the work.',
        'Logarithmic': 'Growing very slowly: doubling the data adds one more step.',
        'Worst case': 'The input for which an algorithm does the most work.',
      },
      lesson: [
        ['Count steps, not seconds', [
          'Time depends on the machine, on other programs and on luck. Steps do not. To find a number in a list, the simple way is to look at each item from the start. For a list of 1,000,000 items and a target at the end, this needs 1,000,000 steps. This is linear work, written O(n), where n is the size of the input.',
          'If the list is sorted, you can do better. Look at the middle item. If the target is larger, forget the lower half, otherwise forget the upper half. Each step halves the remaining list. This is binary search. The sample counts the steps of both methods for the last number of a list of one million. The first needs 1,000,000 steps and the second needs 20, because 2 to the power of 20 is a little over one million.',
        ], { lang: 'python', code: `
def linear(items, target):
    steps = 0
    for item in items:
        steps += 1
        if item == target:
            break
    return steps

def binary(items, target):
    low, high, steps = 0, len(items) - 1, 0
    while low <= high:
        steps += 1
        mid = (low + high) // 2
        if items[mid] == target:
            return steps
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return steps

data = list(range(1_000_000))
print(linear(data, 999_999), binary(data, 999_999))
` }],
        ['What happens when the data doubles', [
          'Big O keeps only the part that dominates for large input. An algorithm with 3n + 50 steps is O(n), because the 50 stops to matter. The common classes, from fast to slow, are O(1), O(log n), O(n), O(n log n), O(n squared). With n = 1,000,000, O(n) means a million steps, O(n log n) about 20 million, and O(n squared) a million million, which is days of work.',
          'Learn the doubling test. If you double n, O(n) takes twice as long. O(n squared) takes four times as long. O(log n) takes one more step. When a program that was fine at 1,000 items becomes unusable at 10,000, suspect a square.',
        ]],
        ['A nested loop hides a square', [
          'You want to know whether a list of customer ids holds a duplicate. The first idea compares every pair with two loops. For n = 1,000 this is 1,000 x 999 / 2 = 499,500 comparisons. For n = 100,000 it is almost five billion. The second idea walks the list once and keeps the ids seen so far in a set. Looking into a set takes about one step, so the work is O(n).',
          'The cost of the second method is memory. It stores all ids that it has seen. This trade between time and memory is one of the most common decisions in engineering. Here the memory is cheap and the time is not.',
        ], { lang: 'python', code: `
def duplicate_slow(items):
    comparisons = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            comparisons += 1
            if items[i] == items[j]:
                return True, comparisons
    return False, comparisons

def duplicate_fast(items):
    seen = set()
    for item in items:
        if item in seen:
            return True
        seen.add(item)
    return False

ids = list(range(1000))
print(duplicate_slow(ids))
print(duplicate_fast(ids))
` }],
        ['Sorting and the best and worst case', [
          'Insertion sort takes each item and moves it left until it sits in the right place. On a list that is already sorted, nothing moves. On a list in reverse order, every item travels all the way, which is n(n-1)/2 moves. The sample counts moves for 200 numbers in reverse order, and then for 400. Doubling the input multiplies the work by four.',
          'Built-in sorts, such as Python sorted, use algorithms of O(n log n) in the worst case. For 400 items that is a few thousand steps, not 79,800. So you rarely write a sort yourself. You use the built-in one, and you need to know what it costs. Insertion sort still has a place: for tiny or nearly sorted lists it is very fast, and some library sorts use it for small parts.',
        ], { lang: 'python', code: `
def insertion_sort(items):
    items = list(items)
    moves = 0
    for i in range(1, len(items)):
        value = items[i]
        j = i - 1
        while j >= 0 and items[j] > value:
            items[j + 1] = items[j]
            j -= 1
            moves += 1
        items[j + 1] = value
    return items, moves

print(insertion_sort(range(200, 0, -1))[1])
print(insertion_sort(range(400, 0, -1))[1])
print(insertion_sort(range(1, 201))[1])
` }],
        ['Complexity is a guide, not a verdict', [
          'Big O hides constant factors. An O(n log n) method with a heavy step can lose to an O(n squared) method for 20 items. Memory access, the cache of the processor and the cost of one step matter too. So use complexity to find the method that does not explode, then measure with the real data.',
          'Do not optimise a function that runs once on 50 items. Find the place where the program spends its time with a profiler first. Python offers cProfile for this. Many slow programs lose their time in one or two lines, and a better data structure there is worth more than a clever trick everywhere.',
        ]],
      ],
      example: 'A school portal checked each new registration number against all old ones in a list. It worked in the test with 300 pupils. On registration day with 40,000 requests, the checks took minutes, and a set solved it.',
      resources: { 'ocw-algorithms-2011': 'Study algorithms in depth.',
        'ods': 'Look for the parts on array-based lists and on sorting, and compare their costs with the table of this lesson.',
        'ocw-algorithms': 'Look for the lectures on asymptotic notation and on sorting, and watch one of them with the examples of this lesson in mind.',
      },
      exercises: [
        ['Change the duplicate functions so that they work on 2,000 and 4,000 numbers. Count the comparisons of the slow one and check the doubling rule.', 'The slow version needs 1,999,000 and then 7,998,000 comparisons, about four times as many.', 'Use n(n-1)/2 to verify your count.'],
        ['Write a binary search that returns the position, or -1 if the number is missing. Test with an empty list, one item, and a target below and above all items.', 'All four cases give the right answer without an error.', 'The loop ends when low is larger than high.'],
        ['Time two versions of the duplicate check with time.perf_counter on 20,000 numbers. Write down both times, and say which line of the slow version causes the difference.', 'The fast version is faster by a large factor, and you can name the inner loop.', 'Do not print inside the loops.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Algorithm analysis', 'Binary search', 'Choosing between time and memory'],
      quiz: [
        { q: 'A binary search runs on a sorted list of 1,000,000 items. What is the largest number of steps that it needs?', n: 20, tol: 1, calc: '(1_000_000).bit_length()', why: 'Each step halves the list, and 2 to the power of 20 is 1,048,576, which is above one million. So 20 steps are enough.' },
        { q: 'How many pairs does a nested loop compare for a list of 1,000 items, if each pair is compared once?', n: 499500, calc: '1000 * 999 // 2', why: 'The first item meets 999 others, the second 998, and so on. The sum is n(n-1)/2 = 499,500.' },
        { q: 'A function takes 2 seconds for 10,000 items and 8 seconds for 20,000 items. What growth does this suggest?', a: ['Quadratic, because doubling the input made the time four times as long', 'Linear, because the time grew with the input', 'Logarithmic, because the time did not simply double when the input doubled'], why: 'Linear growth would give 4 seconds. A factor of four for a factor of two is the sign of n squared.' },
        { q: 'What does this program print?', lang: 'python', code: `
def steps(n):
    count = 0
    for i in range(n):
        for j in range(n):
            count += 1
    return count

print(steps(30))`, prints: true, a: ['900', '60, because 30 plus 30 is added', '30, which is the size of the range'], why: 'The inner loop runs 30 times in each of the 30 rounds of the outer loop, so 30 x 30 = 900.' },
        { q: 'A teammate rewrites a function from O(n squared) to O(n log n), and the function runs on at most 15 items. What do you advise?', a: ['Measure first, because with 15 items the old version may be as fast and simpler', 'Accept it at once, because a better class of growth is always faster in practice, for any size', 'Reject it, because O(n log n) is hard to read'], why: 'Growth matters for large input. For tiny input the constant factors and the simplicity of the code decide.' },
      ],
      projects: ['autocomplete-index'],
      completion: ['You can count the steps of a nested loop and predict what happens when n doubles', 'You replaced a list search with a set lookup in a program and measured the gain', 'You scored at least 70% in the assessment'],
      bridge: 'You know what a search costs, and now you need to see how stacks, queues, hash tables and trees are built to make it cheap.',
      replaces: ['software-engineering-m2'],
    },
    {
      key: 'data-structures',
      title: 'Stacks, queues, hash tables and trees',
      why: 'These four structures sit inside compilers, browsers, databases and schedulers, and choosing the right one often decides how simple a solution is.',
      hours: 8,
      after: ['complexity-sorting', 'classes-objects'],
      objectives: ['Use a stack to check nested brackets', 'Use a queue to find the shortest route in a graph', 'Explain how a hash table finds a key and what a collision is', 'Build a binary search tree and say why its shape matters'],
      topics: ['Stack', 'Queue', 'Hash table', 'Binary search tree', 'Graphs and breadth-first search', 'Choosing a structure'],
      terms: {
        'Stack': 'A collection where the last item added is the first one taken out.',
        'Queue': 'A collection where the first item added is the first one taken out.',
        'Hash function': 'A function that turns a key into a number, used to choose a slot.',
        'Collision': 'The case that two different keys land in the same slot of a hash table.',
        'Tree': 'A structure of nodes where each node has children, and the top one is called the root.',
        'Graph': 'Points that are connected by lines, such as places and roads.',
      },
      lesson: [
        ['A stack remembers what is still open', [
          'A stack gives back items in the opposite order. The last plate that you put on the pile is the first that you take. Programs use stacks for the undo function, for the calls of functions, and for matching brackets. A text such as f(a[1]) + {x} is correct, and f(a[1)] is not, even if both have the same number of brackets.',
          'The method is simple. Push each opening bracket. For each closing bracket, take the top item and check that it matches. At the end the stack must be empty. The sample prints True for the correct text, False for the crossed one, False for two brackets that were never closed, and True for an empty text.',
        ], { lang: 'python', code: `
def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

for s in ["f(a[1]) + {x}", "f(a[1)]", "((", ""]:
    print(repr(s), balanced(s))
` }],
        ['A queue serves in order of arrival', [
          'A queue gives items back in the order of arrival, like people at a ticket window. A print server, a task scheduler and a web server all keep queues. In Python use collections.deque. Its popleft takes the first item in one step. With an ordinary list, pop(0) must move all other items one place, so it costs O(n).',
          'A queue also solves the question of the shortest route. Put the start place in the queue with distance 0. Take a place out, and add each neighbour that you have not seen, with distance plus one. Places with fewer hops come out first. This is breadth-first search. In the sample, the route from A to F needs 3 hops. From F there is no road at all, so the function returns None.',
        ], { lang: 'python', code: `
from collections import deque

roads = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"],
         "D": ["F"], "E": ["F"], "F": []}

def hops(start, goal):
    queue = deque([(start, 0)])
    seen = {start}
    while queue:
        place, dist = queue.popleft()
        if place == goal:
            return dist
        for nxt in roads[place]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append((nxt, dist + 1))
    return None

print(hops("A", "F"), hops("F", "A"))
` }],
        ['How a hash table finds a key', [
          'A dictionary does not search. It calculates. A hash function turns the key into a number, and the number modulo the table size gives a slot. To find the key, you go to the same slot. This takes about one step, however many entries there are.',
          'Two keys can land in the same slot. This is a collision, and tables handle it, for example with a short list in each slot. The sample uses a very simple function, the sum of the letter codes modulo 8. The words samosa and lassi both land in slot 4. Real functions spread keys much better, and real tables grow when they get full. If many keys collide, the work for a lookup grows towards O(n).',
        ], { lang: 'python', code: `
def slot(key, size=8):
    return sum(ord(c) for c in key) % size

table = [[] for _ in range(8)]
for name in ["chai", "samosa", "pakora", "lassi", "jalebi"]:
    table[slot(name)].append(name)
for i, bucket in enumerate(table):
    if bucket:
        print(i, bucket)
` }],
        ['A tree keeps data sorted', [
          'A binary search tree stores a key in each node. Smaller keys go to the left child, larger ones to the right. To find a key you start at the root and go left or right at each node. In a balanced tree this halves the remaining data at each step, so the work is O(log n). The sample builds a tree from seven keys and prints them in sorted order by visiting left, node, right.',
          'The shape matters. If you insert 10, 20, 30 and so on in sorted order, each key goes to the right, and the tree becomes a line of height 7. A search then needs 7 steps, which is no better than a list. Databases use trees that rebalance themselves. The lesson for you is that the same structure can be fast or slow, depending on the order of the data.',
        ], { lang: 'python', code: `
class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None

def insert(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    else:
        node.right = insert(node.right, key)
    return node

def inorder(node):
    return [] if node is None else inorder(node.left) + [node.key] + inorder(node.right)

def height(node):
    return 0 if node is None else 1 + max(height(node.left), height(node.right))

def build(keys):
    root = None
    for k in keys:
        root = insert(root, k)
    return root

mixed = build([40, 20, 60, 10, 30, 50, 70])
line = build([10, 20, 30, 40, 50, 60, 70])
print(inorder(mixed), height(mixed), height(line))
` }],
        ['Choose by the operations you need', [
          'Ask which operations the program does most. Last in, first out suggests a stack. Order of arrival suggests a queue. Lookup by key suggests a hash table, and lookup in sorted order or in a range suggests a tree. For "all keys between 100 and 200", a hash table is poor, since it keeps no order, while a tree walks that range directly.',
          'Most of the time, the built-in structures of your language are the right choice. You study how they work so that you can predict their cost, and so that you can read the documentation of a database index.',
        ]],
      ],
      example: 'A text editor team implemented undo with a stack of commands. When they added redo, they kept a second stack, and every new edit emptied the redo stack, which matched what users expect.',
      resources: { 'rust-book': 'Read a safe systems language book.',
        'ods': 'Look for the parts on hash tables and binary search trees, and compare their pictures with the samples above.',
        'ocw-algorithms': 'Find the lectures on hashing and on search trees, and follow one example by hand.',
      },
      exercises: [
        ['Extend the bracket checker so that it also reports the position of the first wrong bracket. Test it with four texts.', 'For f(a[1)] it reports position 5, counted from 0.', 'Store the position together with the bracket in the stack.'],
        ['Add a new road to the map of the lesson so that A reaches F in two hops. Check the answer with the function.', 'The function returns 2.', 'Add "F" to the list of a place that A can reach in one hop.'],
        ['Add a search function to the tree and count how many nodes it visits to find 50 in the balanced tree, and in the line tree.', 'It visits 3 nodes in the balanced tree and 5 in the line tree.', 'Count one visit for each node that is compared.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Stacks and queues', 'Hash tables', 'Trees and graphs'],
      quiz: [
        { q: 'A binary search tree is built from the keys 10, 20, 30, 40, 50, 60, 70 in this order. How many comparisons does a search for 70 need?', n: 7, calc: '7', why: 'Each key was inserted to the right of the previous one, so the tree is a line. The search for the last key walks through all 7 nodes.' },
        { q: 'You process jobs in the order in which they arrive. Which structure fits?', a: ['A queue', 'A stack', 'A binary search tree'], why: 'First in, first out is the definition of a queue. A stack would serve the newest job first, and a tree keeps keys sorted, which is not the question.' },
        { q: 'What does this program print?', lang: 'python', code: `
stack = []
for item in [1, 2, 3]:
    stack.append(item)
print(stack.pop(), stack.pop())`, prints: true, a: ['3 2', '1 2', '3 1'], why: 'The last item added comes out first, so the pops return 3 and then 2.' },
        { q: 'Two keys land in the same slot of a hash table. What does this mean for the lookups?', a: ['The table must handle the collision, and lookups of those keys cost a little more', 'The table has silently lost one of the two keys, and cannot find the other one any more', 'The hash function is wrong, and the table cannot be used'], why: 'Collisions are normal in every hash table. Tables keep both keys, for example in a short list, and a good function keeps those lists short.' },
        { q: 'You need all products with a price from 100 to 200 rupees, in order of price. Which structure fits best?', a: ['A search tree sorted by price', 'A hash table with the price as key', 'A stack of products'], why: 'A tree keeps the keys in order and can walk a range directly. A hash table has no order, so you would have to look at all entries.' },
      ],
      projects: ['autocomplete-index'],
      completion: ['You can implement a stack, a queue and a tree from memory in a short program', 'You can explain a collision with the sample of this lesson', 'You scored at least 70% in the assessment'],
      bridge: 'You can pick structures for a task, and now you need to share the code of such a project with other people without overwriting their work.',
      replaces: ['software-engineering-m2'],
    },
    {
      key: 'git-teams',
      title: 'Branches, merges and pull requests',
      why: 'Teams change the same code at the same time, and branches with reviewed pull requests are how they avoid breaking each other.',
      hours: 7,
      after: ['git-history'],
      objectives: ['Create a branch for one change and merge it back', 'Read a merge conflict and resolve it', 'Open and describe a small pull request', 'Explain when to merge and when to rebase'],
      topics: ['Branches', 'Merging', 'Conflicts', 'Pull requests', 'Remotes', 'Rebase'],
      terms: {
        'Branch': 'A movable name for a line of commits, used to work on one change apart from the rest.',
        'Merge': 'Joining the commits of one branch into another.',
        'Conflict': 'The case that two branches changed the same lines, so Git cannot decide alone.',
        'Remote': 'A copy of the repository on another computer, for example on GitHub.',
        'Pull request': 'A request to merge a branch, which gives others a place to read and discuss the change.',
        'Rebase': 'Replaying your commits on top of a newer base, which rewrites them.',
      },
      lesson: [
        ['A branch is a safe place for one idea', [
          'In a team, nobody works directly on the main line. You create a branch, for example add-samosa, make your commits there, and merge it back when it is finished and reviewed. While you work, the main branch stays stable, and a colleague can work on another branch at the same time.',
          'Keep branches short. A branch that lives for three weeks will meet many changes of others, and the merge will hurt. Aim for a day or two, and a change that a reviewer can read in 15 minutes. Name the branch after the purpose, not after yourself.',
        ]],
        ['Merge two lines of work', [
          'The sample creates a branch add-samosa with one commit. Meanwhile, main receives its own commit with a readme file. The two commits touch different files, so Git joins them with a merge commit. The log with --first-parent follows only the main line. It shows the merge, the readme and the first commit, and the work of the branch sits inside the merge.',
          'The merge commit has two parents. This keeps the full history, including the information that a feature was developed apart. Some teams prefer a straight line without merge commits. We come to that in the section on rebase.',
        ], { lang: 'bash', code: `
git init -q -b main shop
cd shop
G="git -c user.name=Asha -c user.email=asha@example.com"
printf 'chai 40\\n' > prices.txt
git add .
$G commit -q -m "Add price list"
git switch -q -c add-samosa
printf 'samosa 30\\n' >> prices.txt
$G commit -q -am "Add samosa"
git switch -q main
printf 'Prices in rupees\\n' > README.txt
git add .
$G commit -q -m "Add readme"
$G merge -q --no-edit add-samosa
git log --first-parent --format='%s'
` }],
        ['A conflict is a question from Git', [
          'Now both branches change the price of chai in the same line, to 45 on one and to 50 on the other. Git cannot know which one is right, so it stops and writes both versions into the file between markers. The part after the line of seven less-than signs is yours. The part after the equals signs is from the other branch.',
          'You edit the file, keep the right text, remove the three marker lines, add the file and commit. The important step is to talk to the author of the other change. A conflict is not an error of Git. It shows that two people made decisions about the same line, and a person must decide.',
        ], { lang: 'bash', code: `
git init -q -b main shop
cd shop
G="git -c user.name=Asha -c user.email=asha@example.com"
printf 'chai 40\\n' > prices.txt
git add .
$G commit -q -m "Add price list"
git switch -q -c ali
printf 'chai 45\\n' > prices.txt
$G commit -q -am "Ali raises the price"
git switch -q main
printf 'chai 50\\n' > prices.txt
$G commit -q -am "Asha raises the price"
$G merge ali > /dev/null 2>&1 || true
cat prices.txt
` }],
        ['The pull request is a conversation', [
          'You push the branch to a remote, such as GitHub, and open a pull request. The title says what changes. The description says why, how you tested it, and what the reviewer should look at. A good pull request is small, and its description lets a person who was not in the room understand it.',
          'Reviewers write comments on single lines, and you answer or change the code and push again. The checks of the project run on the branch. When the review is approved and the checks are green, somebody merges. Read comments as questions about the code, not about you. The goal is that the main branch holds only code that two people have understood.',
        ]],
        ['Rebase and the rule of shared history', [
          'The command git rebase main, run on your branch, takes your commits and replays them on top of the newest main. The result is a straight history without a merge commit. But the replayed commits are new commits with new identities. If a colleague already based work on the old ones, you have created a confusing situation for them.',
          'The rule is simple. Rewrite only commits that you have not shared. For shared branches, merge. Whichever way your team chooses, use it consistently, and never push a rewritten history to a shared branch without telling the others.',
        ]],
      ],
      example: 'Two developers fixed the same bug on two branches without telling each other. The conflict showed it in minutes, and they kept the simpler fix and deleted the other. Without branches they would have found the double work in production.',
      resources: {
        'pro-git': 'Read the part on basic branching and merging, and the part on distributed workflows, and repeat the commands in a test folder.',
        'github-docs': 'Look for the pages on creating a pull request and on reviewing changes in a pull request.',
        'eng-practices': 'Read how to write a change description, and compare it with the last commit message that you wrote.',
      },
      exercises: [
        ['Make a repository with a text file. Create two branches that change the same line, merge them, resolve the conflict by hand, and commit.', 'git log --first-parent shows the merge, and the file contains no marker lines.', 'Search the file for the characters of the markers before you commit.'],
        ['Fork or create a repository on GitHub with a partner. Each of you makes a branch and a pull request, and you review each other\'s pull request with at least two comments.', 'Both pull requests are merged, and each has a description with a reason and a test note.', 'If you work alone, create two accounts only if the rules of the site allow it, or ask a friend.'],
        ['Take a branch with five commits and use git rebase main to replay it on a newer main. Compare git log before and after.', 'The history is a straight line, and the commit messages are the same.', 'Do this only on a practice repository.'],
      ],
      tools: ['git', 'vscode'],
      skills: ['Branching', 'Conflict resolution', 'Pull requests'],
      quiz: [
        { q: 'Two branches both changed line 3 of the same file. What does Git do at the merge?', a: ['It stops, marks both versions in the file, and waits for a person', 'It keeps the version of the branch that is merged in, without a message', 'It keeps the version with more characters'], why: 'Git cannot know which change is right. It writes both versions between markers, and a person decides, ideally after talking to the other author.' },
        { q: 'A pull request changes 2,400 lines in 38 files, and the description says "new stuff". What is the main problem?', a: ['It is too big and too vague to review well', 'Pull requests with more than 30 files are rejected by GitHub', 'The author should have used rebase instead of a pull request'], why: 'Reviewers find fewer problems in very large changes. A small change with a clear description gets better feedback.' },
        { q: 'You ran git rebase on a branch that a colleague has already pulled. What is the risk?', a: ['Your commits have new identities, and your colleague\'s copy no longer matches', 'The rebase deleted the whole history on the remote, and nothing can be recovered', 'Git cannot merge anything in this repository any more, and it must be created again'], why: 'Rebase creates new commits. Others who base work on the old ones must repair their history. Rewrite only unshared commits.' },
        { q: 'How many parents does a merge commit have?', n: 2, calc: '2', why: 'A merge commit joins the lines of two branches, so it points to the last commit of each. Ordinary commits have one parent.' },
        { q: 'Why should a branch live only a day or two?', a: ['Others change the main line meanwhile, and a late merge brings many conflicts', 'Git deletes all branches that are older than a week without asking anybody', 'Old branches use much more disk space than new ones, which slows down the work'], why: 'Differences grow with time. A short branch meets few other changes, so its merge is small and easy to review.' },
      ],
      projects: ['autocomplete-index'],
      completion: ['You have resolved a merge conflict on your own and committed the result', 'You opened a pull request with a description that a stranger understands', 'You scored at least 70% in the assessment'],
      bridge: 'You can now share code, but a team still needs to agree on what to build, and for that a wish must become a story with a test.',
      replaces: ['software-engineering-m3'],
    },
    {
      key: 'requirements-stories',
      title: 'Requirements, user stories and acceptance criteria',
      why: 'Most failed projects did not fail in the code, they built the wrong thing, and clear requirements are the cheapest protection.',
      hours: 6,
      after: ['first-tests'],
      objectives: ['Write a user story with a reader, a goal and a reason', 'Write acceptance criteria as concrete examples', 'Turn the criteria into an executable test table', 'Write a requirement about speed or reliability that can be measured'],
      topics: ['User stories', 'Acceptance criteria', 'Examples as tests', 'Non-functional requirements', 'Scope', 'A small backlog'],
      terms: {
        'Stakeholder': 'A person who is affected by the software or decides about it, such as a user or a client.',
        'User story': 'A short note in the form "As a person, I want a goal, so that a reason".',
        'Acceptance criterion': 'A condition that must hold before the story counts as done, written as an example.',
        'Non-functional requirement': 'A requirement about how well the system works, such as speed, availability or security.',
        'Scope': 'The list of what is part of the work and what is not.',
        'Backlog': 'The ordered list of the work that is still to be done.',
      },
      lesson: [
        ['Ask until you can write examples', [
          'A hostel manager says: "Students who are away should not pay for meals." This sentence does not contain an answer to any real case. Away for one day or for ten? Does the student announce it before, or after? Are the first three meals charged anyway because the cook has bought the food? You will find the answers only if you ask for examples.',
          'Ask the person for a case in numbers. "Sara leaves on Monday after breakfast and returns on Thursday for dinner. What does she pay?" The answer to this question is more valuable than a page of rules, because it can be checked. Collect five or six such cases, and the rule appears from them.',
        ]],
        ['A story with a reason', [
          'A user story has the form: As a student, I want to announce my absence, so that I do not pay for meals that I do not eat. The part after "so that" matters most. It tells the team what the real goal is, so that they can find a simpler way. Perhaps the student need not announce anything, because the card reader at the dining hall counts the meals.',
          'A story is a reminder for a conversation, not a contract. It is short on purpose. The details come from the talk with the user, and they are written as acceptance criteria below the story. A good story is small enough to finish in a few days, and it gives the user something that they can use.',
        ]],
        ['From criteria to a test table', [
          'Acceptance criteria are examples with an expected result. For the hostel, a student eats 3 meals a day. The first two days of an absence are still charged, because the cook has already bought the food. Each further day is free. The table in the sample holds the cases, and a loop checks all of them.',
          'Writing the table also finds holes. What happens at exactly 2 days? The table says that both days are charged. A reader of the story can now see the rule and challenge it before the code exists. The sample prints a line for each case and ends with a count of the passed ones.',
        ], { lang: 'python', code: `
def meals_charged(days_away, meals_per_day=3):
    return min(days_away, 2) * meals_per_day

cases = [(0, 0), (1, 3), (2, 6), (3, 6), (5, 6)]
passed = 0
for days, expected in cases:
    got = meals_charged(days)
    passed += got == expected
    print(days, "days away:", got, "meals charged, expected", expected)
print(passed, "of", len(cases), "passed")
` }],
        ['Requirements about quality', [
          'Some requirements are not features. "The search must be fast" cannot be tested. "95 percent of searches return in under 2 seconds with 10,000 books in the catalogue" can. The same goes for availability, security, and ease of use. State a number, a condition and a way to measure it.',
          'These requirements shape the design more than features do. A system that must work offline in a village with a weak connection is built differently from one that always has a network. Ask about them early. They are expensive to add later.',
        ]],
        ['Say what is not included', [
          'Write down what you will not do. "This version does not handle guests." Without it, every reader fills the gaps with their own hope, and the project grows in silence. A short list of out-of-scope items is a protection for you and for the client.',
          'Collect stories in a backlog and order them by the value for the user and by risk. Start with the story that teaches you most, often the one with the greatest uncertainty. A small first version in front of real users answers more questions than a month of planning.',
        ]],
      ],
      example: 'A hospital asked for "a faster appointment system". The developers measured and found that booking took 40 seconds because of three screens of optional questions. Removing the questions gave the speed, and no new software was needed.',
      resources: {
        'swe-google': 'Look for the part on the difference between what users ask for and what they need, and on the cost of changing requirements late.',
        'twelve-factor': 'Read the introduction, which names the practical requirements of services that are deployed often, and compare them with your own list of quality requirements.',
      },
      exercises: [
        ['Interview a person about a rule that they apply at work or at home. Write the story, five examples with results, and two questions that they could not answer at once.', 'The examples give the answer for each case and include two border cases.', 'Ask for a case that went wrong in the past.'],
        ['Rewrite three vague wishes as testable requirements: "The site should be fast", "The app must be secure", "The report must be easy to read". Give numbers, conditions and a way to measure each one.', 'Each requirement can be answered with yes or no after a measurement.', 'Ask: who measures, with which data, and how?'],
        ['Write the acceptance criteria of the hostel story as a table, and then change the rule so that only the first day of an absence is charged. Find out which rows change.', 'You can name the rows that change and the rows that stay.', 'Try to change only one number in the code.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Eliciting requirements', 'User stories', 'Acceptance testing'],
      quiz: [
        { q: 'A hostel charges 60 rupees for a meal and 3 meals a day. A student is away for 5 days. The first 2 days are charged and the other days are free. What is the charge?', n: 360, unit: 'rupees', calc: '2 * 3 * 60', why: '2 charged days x 3 meals x 60 rupees = 360 rupees. The 3 free days cost nothing.' },
        { q: 'Which requirement can be tested?', a: ['95 percent of searches finish in under 2 seconds with 10,000 books', 'The search must be fast and comfortable for all users on every device', 'The search should feel comfortable on a phone'], why: 'It names a number, a share and the size of the data. The other two cannot be answered with yes or no.' },
        { q: 'A story says "As an admin, I want a report". What is missing?', a: ['The goal that the report serves, which decides what it must show', 'A deadline in the form of a date for the first release to the users', 'The name of the programming language'], why: 'Without a reason, the team can only guess the content. A "so that" clause gives a goal, and the goal decides the details.' },
        { q: 'A client adds a request for a new feature during the second week. What helps most to keep the project under control?', a: ['A written scope with out-of-scope items and an ordered backlog', 'Saying yes to all requests and asking the team to work longer hours', 'Starting the project again with a new plan'], why: 'A scope list lets you compare a new request with the agreed work and decide what to move down. Silence only hides the cost.' },
        { q: 'The criteria say that days after the second one are free, and your table has a row for exactly 2 days with a full charge. Why is that row useful?', a: ['It shows the border and lets the owner confirm the rule', 'It repeats the first row of the table, so it can safely be removed', 'It tests the programming language, not the rule'], why: 'Borders are where people disagree. A row on each side of a border turns a hidden question into a visible one.' },
      ],
      projects: ['autocomplete-index'],
      completion: ['You have a story with at least five examples that a client confirmed', 'You can write one quality requirement that can be measured', 'You scored at least 70% in the assessment'],
      bridge: 'You can find out what to build and check it with examples, and the next level asks how to build it so that it stays readable and testable.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'autocomplete-index', title: 'Build a search-as-you-type index and prove which method scales', hours: 18,
      problem: 'A shop site has 20,000 product names, and customers should see up to 8 suggestions after each letter that they type. You build three versions: a plain list scan, a sorted list with binary search, and a prefix tree. You measure the steps and the time of each, and you decide which one to use.',
      useCase: 'Search boxes in shops, editors and phone keyboards must answer within a fraction of a second, and the way to get there is the choice of the data structure.',
      skills: ['Classes', 'Data structures', 'Complexity', 'Branches and pull requests', 'Tests'],
      tools: ['python', 'git', 'vscode'],
      otherTools: [],
      materials: 'Invented data only. A generator script of your own builds 20,000 unique names from two lists of syllables with a fixed random seed. Nothing is downloaded. A second person, or a second account that you control, is needed for the pull request step.',
      requires: ['classes-objects', 'complexity-sorting', 'data-structures', 'git-teams', 'requirements-stories'],
      steps: [
        ['Write the story and the criteria', 'Write one story and at least eight acceptance examples, for example the prefix "ba" returns the first 8 names in alphabetical order, and the prefix "zzz" returns an empty list. Save them as a test file before any code exists.'],
        ['Generate the names', 'Write generate.py with a fixed seed. It creates 20,000 unique lowercase names and stores them in a text file. Run it twice and check that the file is identical.'],
        ['Define the class interface', 'Write a base class or a protocol with suggest(prefix, limit) that returns a list. Both the tests and the measurement code use only this method.'],
        ['Version one: scan', 'Implement ScanIndex, which goes through the whole list and keeps the matches. Count how many names it looks at for each query. It must pass all criteria.'],
        ['Version two: sorted list', 'Implement SortedIndex with the module bisect. It finds the first name with the prefix, then reads on until the prefix ends or the limit is reached. Make a feature branch for it and open a pull request for review.'],
        ['Version three: prefix tree', 'Implement TrieIndex, in which each node holds the children by letter. Walk down the prefix, then collect up to the limit in alphabetical order. Test it with the same criteria.'],
        ['Measure and compare', 'Run 1,000 random prefixes of length 1 to 4 against each version. Record the average steps and the total time. Put the numbers in a table, and draw your conclusion in three sentences.'],
        ['Review and merge', 'Let a second person review the pull request with at least three comments. Resolve one conflict that you plant on purpose by changing the same line in two branches. Merge and tag the result.'],
      ],
      deliverables: ['The three index classes with the shared interface', 'A test file with at least 12 tests, including all acceptance examples', 'A results table with steps and times for the three versions', 'The pull request with review comments and its description'],
      expected: 'The scan looks at all 20,000 names for every query. The sorted list needs about 15 steps to find the start, since 2 to the power of 15 is 32,768, and then reads at most 8 names. The tree needs one step for each letter of the prefix. All three give identical answers.',
      rubric: [
        ['Correctness', 25, 'All three versions return identical lists for the 1,000 random prefixes'],
        ['Measurement', 25, 'Steps and times are recorded for each version, with the machine and the data size stated'],
        ['Design and tests', 20, 'One interface, no copied code between versions, at least 12 tests with border cases'],
        ['Collaboration', 15, 'A reviewed pull request, a resolved conflict, small commits with clear messages'],
        ['Conclusion', 15, 'The choice is explained with the numbers, including memory use and the cost of building the index'],
      ],
      mistakes: ['Timing a single query and drawing conclusions. Run 1,000 queries and compare steps as well as time', 'Using the output of one version as the expected result of the others. Define the expected lists from the criteria first', 'Forgetting that the sorted list and the tree must treat capital letters in the same way. Decide on lowercase and test it', 'Building the index inside the timing loop. The cost of building is separate and belongs in its own row'],
      extensions: ['Add a limit of 3 typo corrections with a simple edit distance, and measure what it costs', 'Rank the suggestions by a popularity count, and keep the tree fast'],
      documentation: 'A README with the story, the criteria, the results table and a short decision note on which version you would ship, and why.',
      portfolio: 'Show the table of steps and the three-sentence conclusion first. Employers like a decision that is backed by a measurement.',
      interview: 'Explain why the sorted list needs only about 15 steps to find the start, and under which conditions you would still choose the simple scan.',
      safety: 'Use invented names only. Do not copy real product lists or personal data into the repository.',
    },
  ],
};
