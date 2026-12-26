export default {
  goal: 'Apply design patterns and functional ideas with restraint, write safe concurrent code, design security into a system, automate integration and delivery, and describe an architecture with its trade-offs in a design document.',
  modules: [
    {
      key: 'patterns-fp',
      title: 'Design patterns with restraint, and functional design',
      why: 'Patterns give a team a shared vocabulary for common solutions, and functional ideas remove whole groups of bugs, but both do harm when they are used for show.',
      hours: 8,
      after: ['clean-refactor', 'classes-objects'],
      objectives: ['Replace a chain of conditions with the strategy pattern', 'Decouple a producer from its listeners with an observer', 'Write pure functions and avoid changing shared data', 'Decide when a pattern is not worth its cost'],
      topics: ['Strategy', 'Observer', 'Pure functions', 'Immutability', 'Composition of functions', 'Rule of three'],
      terms: {
        'Design pattern': 'A named and proven way to organise code for a problem that comes up again and again.',
        'Strategy': 'A pattern in which the changing part of an algorithm is passed in as an object or a function.',
        'Observer': 'A pattern in which an object announces events and others subscribe to them.',
        'Pure function': 'A function whose result depends only on its arguments and which changes nothing outside.',
        'Side effect': 'Any change that a function makes outside its own result, such as writing a file.',
        'YAGNI': 'The advice "you are not going to need it": do not build for a need that does not exist yet.',
      },
      lesson: [
        ['Patterns are names, not goals', [
          'A pattern is a name for a solution that many programmers found independently. When a colleague says "make that a strategy", you both know the structure without a drawing. That is the value. The risk is the beginner who has just learned ten patterns and sees ten places to use them. The code becomes longer, and nothing is simpler.',
          'Use a pattern when it removes pain that you can point at, such as a growing chain of if and elif or a class that must know too many others. Without such pain, the plain code is the better design.',
        ]],
        ['Strategy: pass in the part that changes', [
          'A courier offers standard and express delivery, and soon a third option. If one function contains an if for each option, every new option changes it. With a strategy, each option is a small function with the same shape, and the caller chooses one. The Java sample defines an interface with one method, so a lambda can implement it. The express fee is built from the standard fee plus 50.',
          'The output shows both options for 300 and 800 grams: standard costs 60 and 110, and express costs 110 and 160. Adding a third option adds one line, and no old code changes. In Python or JavaScript you would simply pass a function, and the pattern disappears into the language.',
        ], { lang: 'java', code: `
import java.util.*;

public class Main {
    interface Fee { int of(int grams); }

    public static void main(String[] args) {
        Fee standard = g -> g <= 500 ? 60 : 110;
        Fee express = g -> standard.of(g) + 50;
        Map<String, Fee> options = new LinkedHashMap<>();
        options.put("standard", standard);
        options.put("express", express);
        for (var e : options.entrySet()) {
            Fee fee = e.getValue();
            System.out.println(e.getKey() + ": " + fee.of(300) + ", " + fee.of(800));
        }
    }
}
` }],
        ['Observer: announce, do not call', [
          'When an order is placed, the system must send an email, update the stock and write a log line. If the order code calls all three, it must know them all, and each new reaction changes it. In the observer pattern, the order object keeps a list of listeners and calls each one with the event. It does not know what they do.',
          'In the sample, two listeners subscribe. The first prepares an email text, and the second writes an audit entry. Placing one order triggers both. The price is that the flow is harder to follow, because the code that runs is not visible at the call. Use it for real extension points, and not for a call that always has exactly one receiver.',
        ], { lang: 'python', code: `
class Orders:
    def __init__(self):
        self.listeners = []

    def subscribe(self, listener):
        self.listeners.append(listener)

    def place(self, item):
        for listener in self.listeners:
            listener(item)

outbox = []
audit = []
orders = Orders()
orders.subscribe(lambda item: outbox.append("email: " + item + " is on its way"))
orders.subscribe(lambda item: audit.append("order " + item))
orders.place("chai")
print(outbox, audit)
` }],
        ['Pure functions and data that does not change', [
          'A pure function gives the same result for the same arguments and changes nothing else. It is easy to test, because you need no setup. It is easy to reason about, because nothing hidden can change its result. Functions that change their arguments are a source of the shared-list errors that you met in Level 1.',
          'In the sample, apply_discount builds a new list. The original prices are still 100 and 250 after the call. Combine small pure functions into larger ones, and keep the impure parts, such as reading files and printing, at the edge of the program. Python does not force this, but the habit pays off in programs of every size.',
        ], { lang: 'python', code: `
def apply_discount(prices, rate):
    return [round(price * (1 - rate), 2) for price in prices]

original = [100, 250]
discounted = apply_discount(original, 0.10)
print(discounted, original)
` }],
        ['Restraint', [
          'Wait for the third case before you build a general solution. The first time, write the plain code. The second time, copy it and note the likeness. The third time, you know what really varies, and you can extract it. This is the rule of three. An abstraction built from one example nearly always has the wrong shape.',
          'Beware of layers that only pass calls through, factories that create one kind of object, and interfaces with one implementation that will never have a second. They cost reading time and give nothing. Every pattern must pay for itself in the code that you can now delete or change more easily.',
        ]],
      ],
      example: 'A team built a plug-in system for report formats before they had a second format. Two years later, the only format was still the first one, and new developers spent days to learn a framework that held 14 files for one report.',
      resources: {
        'swe-google': 'Look for the part on how a codebase grows, and on why simple designs are easier to change.',
        'python-tutorial': 'Read the section on lambda expressions and on list comprehensions, and write the discount function in your own way.',
      },
      exercises: [
        ['Add a third delivery option "same day" to the Java sample, with the standard fee times two. Check that no existing line changes except the registration.', 'The output has a third line with 120 and 220.', 'Write the option as a lambda that calls standard.of.'],
        ['Add a third listener to the Python sample that counts how many orders were placed. Then change the code so that one failing listener does not stop the others.', 'The counter shows 1 after one order, and an error in one listener still lets the others run.', 'Wrap each call in try and except Exception.'],
        ['Find a function in your own code that changes its argument. Rewrite it so that it returns a new value, and show with a print that the argument stays the same.', 'The printed argument is the same before and after the call.', 'Build a new list with a comprehension.'],
      ],
      tools: ['python', 'vscode'],
      otherTools: ['Java 17 or newer (free OpenJDK)'],
      skills: ['Design patterns', 'Functional design', 'Avoiding over-engineering'],
      quiz: [
        { q: 'A function chooses between four delivery fees with if and elif, and a fifth is planned. Which pattern fits the pain?', a: ['Strategy, with one small function for each fee', 'Observer, so that each fee listens for the event', 'Singleton, so that only one fee exists'], why: 'The part that changes is the way to calculate a fee, and strategy passes that part in. Observer is for announcing events, and singleton does not address the chain of conditions.' },
        { q: 'A standard fee of 110 rupees gets 50 rupees extra for express. What does an express parcel of 800 grams cost?', n: 160, unit: 'rupees', calc: '110 + 50', why: 'An 800 gram parcel costs 110 in the standard class, and express adds 50, so 160 rupees.' },
        { q: 'What does this program print?', lang: 'python', code: `
def add_tax(prices):
    prices.append(0)
    return prices

a = [10, 20]
b = add_tax(a)
print(len(a))`, prints: true, a: ['3', '2', '0'], why: 'The function changed its argument, so a also grew. A pure version would build a new list and leave a at 2 items.' },
        { q: 'You have one report format and a colleague wants a plug-in framework for formats that might come later. What do you answer?', a: ['Wait until a second real format appears, then extract what differs', 'Build it now, because it is cheaper than a later change', 'Build it, but without tests, so it stays flexible'], why: 'A general design made from one example usually has the wrong shape. The second and third cases show what really varies.' },
        { q: 'What is the main cost of the observer pattern?', a: ['The code that runs after an event is not visible at the place of the call', 'Listeners cannot be removed again once they are added', 'It needs a special language feature that Python does not offer'], why: 'The caller does not know the listeners, which makes the flow harder to follow and to debug. The pattern is easy in Python.' },
      ],
      projects: ['job-runner'],
      completion: ['You replaced a chain of conditions by a set of small functions with the same shape', 'You can explain why a pure function is easier to test than one that changes shared data', 'You scored at least 70% in the assessment'],
      bridge: 'Your designs assume that one thing happens at a time, and real services handle many requests together, which brings a new kind of error.',
      replaces: ['software-engineering-m1'],
    },
    {
      key: 'concurrency',
      title: 'Concurrency without data races',
      why: 'Servers, apps and tools do many things at once, and concurrency bugs are rare, hard to reproduce and expensive.',
      hours: 8,
      after: ['patterns-fp', 'complexity-sorting'],
      objectives: ['Explain a lost update by writing out the order of the steps', 'Protect shared data with a lock and say what the lock costs', 'Recognise the conditions for a deadlock and avoid it', 'Choose between threads, processes and async code for a task'],
      topics: ['Concurrency and parallelism', 'Race conditions', 'Locks', 'Deadlock', 'Queues', 'Async code'],
      terms: {
        'Thread': 'A line of execution inside a program, which shares memory with the other threads.',
        'Race condition': 'A bug whose result depends on the timing of two or more threads.',
        'Lock': 'An object that lets only one thread at a time enter a protected part of the code.',
        'Deadlock': 'A state in which threads wait for each other forever.',
        'Async': 'A style in which one thread switches between tasks while they wait, for example for a network reply.',
        'Atomic': 'Done completely or not at all, with no other thread able to see the middle.',
      },
      lesson: [
        ['Concurrent is not the same as parallel', [
          'Concurrency means that several tasks are in progress during the same time. Parallelism means that they run at the same instant on several processor cores. A single core can run a concurrent program by switching quickly. The switch can happen between any two steps, and this is where the bugs come from.',
          'In CPython, the usual Python, a lock inside the interpreter lets only one thread run Python code at a time. So threads do not speed up heavy calculation. They help when programs wait, for disk and network. For calculation, use several processes. Java threads do run in parallel, and the same errors appear there.',
        ]],
        ['The lost update', [
          'Two people withdraw from the same account of 100 rupees. The first withdraws 30, the second 50. Each code reads the balance, subtracts and writes it back. If both read before either writes, both see 100. One writes 70, and the other writes 50. The result is 50 instead of 20, and 30 rupees have appeared from nowhere.',
          'The sample plays this order out in a fixed way, using two generators that stop after the read. Real threads can switch at any step, so the bug appears only now and then. This is the difficulty of race conditions: the same program is right a thousand times and wrong once.',
        ], { lang: 'python', code: `
balance = 100

def withdraw(amount):
    global balance
    seen = balance
    yield
    balance = seen - amount

first, second = withdraw(30), withdraw(50)
next(first)
next(second)
for step in (first, second):
    try:
        next(step)
    except StopIteration:
        pass
print("balance", balance, "but expected", 100 - 30 - 50)
` }],
        ['A lock makes the steps atomic', [
          'A lock lets one thread at a time pass through the guarded block. The read and the write now form one unit, and no other thread can step in between. The sample starts four threads that each add 1 to a shared counter 10,000 times. With the lock, the final number is always 40,000.',
          'Locks have a price. Threads wait, so a large locked block removes the benefit of threads. Keep the locked part short, and never call slow code inside it, such as a network request. Better still, avoid sharing. If each thread works on its own data and the results are joined at the end, no lock is needed.',
        ], { lang: 'python', code: `
import threading
from concurrent.futures import ThreadPoolExecutor

total = 0
lock = threading.Lock()

def add_many(n):
    global total
    for _ in range(n):
        with lock:
            total += 1

with ThreadPoolExecutor(4) as pool:
    list(pool.map(add_many, [10_000] * 4))
print(total)
` }],
        ['Deadlock and message passing', [
          'A deadlock needs two locks. Thread A holds lock 1 and waits for lock 2. Thread B holds lock 2 and waits for lock 1. Nobody can go on. The usual cure is a fixed order: all code takes lock 1 before lock 2. Also avoid holding a lock while you wait for something else.',
          'A calmer design passes messages. One part of the program puts jobs into a queue, and workers take them out. The queue is safe for many threads, so you need no lock around the data. Each job belongs to one worker at a time. Many services follow this model, from a small task runner to large message systems.',
        ]],
        ['Async code for waiting', [
          'A web server that calls three other services spends nearly all of its time waiting. With async code, one thread starts all three calls and continues when each reply arrives. The keyword await marks the places where a task may pause. In the sample, three tasks each wait 0.2 seconds. Together they need about 0.2 seconds, not 0.6, and the check against 0.4 prints True.',
          'Async code is cooperative. A task that calculates for a long time and never awaits blocks all the others. Do not mix blocking calls into async code. Choose by the work: async for many waits, threads for blocking libraries, processes for calculation.',
        ], { lang: 'python', code: `
import asyncio
import time

async def fetch(name, delay):
    await asyncio.sleep(delay)
    return name

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(fetch("a", 0.2), fetch("b", 0.2), fetch("c", 0.2))
    print(results, time.perf_counter() - start < 0.4)

asyncio.run(main())
` }],
      ],
      example: 'A ticket system sold the last seat of a train twice. The check and the sale were two separate steps, and under the load of the morning rush, two requests slipped between them.',
      resources: {
        'python-tutorial': 'Look up the standard library pages for threading, queue and asyncio, and read the first example on each page.',
        'system-design': 'Look for the parts on asynchronism and on queues, and note which problems they are used for.',
      },
      exercises: [
        ['Write the lost update with two real threads and a time.sleep(0.001) between read and write. Run it 20 times, then fix it with a lock.', 'The broken version loses updates in most runs. The fixed one gives the right balance in all runs.', 'Put the whole read, wait and write inside the lock.'],
        ['Write a producer that puts 20 numbers into a queue and three workers that square them. Collect the results and print them sorted.', 'The output holds the 20 squares in order, and no number is lost.', 'Use None as a signal for the workers to stop.'],
        ['Write a program that fetches three simulated pages with asyncio.sleep, and compare the time with a version that waits one after the other.', 'The async version takes about a third of the time.', 'Use time.perf_counter around both.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Concurrency', 'Locks and queues', 'Async programming'],
      quiz: [
        { q: 'Two threads each add 1 to a counter, and the counter is 10. Both read 10 before either writes. What is the final value?', n: 11, calc: '10 + 1', why: 'Both write 11, so one update is lost. With correct locking the result would be 12.' },
        { q: 'A program must calculate a heavy function on 8 files with CPython. Which choice speeds it up on an 8-core machine?', a: ['Use several processes', 'Use eight threads', 'Use async and await'], why: 'The interpreter lets one thread run Python code at a time, so threads do not help with calculation. Async helps with waiting, not with computing.' },
        { q: 'What does this program print?', lang: 'python', code: `
from queue import Queue

q = Queue()
for n in (1, 2, 3):
    q.put(n)
print(q.get(), q.get())`, prints: true, a: ['1 2', '3 2', '2 3'], why: 'A queue is first in, first out, so the first two numbers that were put in come out first.' },
        { q: 'Thread A takes lock 1 and then lock 2. Thread B takes lock 2 and then lock 1. What can happen?', a: ['Deadlock, if each holds one lock and waits for the other', 'Nothing, because a lock cannot be taken twice', 'The program becomes slower but always finishes'], why: 'Each thread waits for a lock that the other one holds. A fixed order for all locks removes the problem.' },
        { q: 'A service waits for three other services, each for about 300 ms, and calculates almost nothing. Which approach reduces the total time most?', a: ['Start the three calls at once with async code or threads', 'Move the service to a machine with more cores', 'Call the services in order but with a shorter timeout'], why: 'The time is spent waiting. Calls that run together need about 300 ms instead of 900 ms. More cores do not shorten a wait.' },
      ],
      projects: ['job-runner'],
      completion: ['You wrote out a lost update step by step and fixed it with a lock', 'You wrote a queue with several workers that loses no job', 'You scored at least 70% in the assessment'],
      bridge: 'Your programs now run safely in parallel, and the next question is whether an attacker can make them do something that you never intended.',
      replaces: ['software-engineering-m5'],
    },
    {
      key: 'security-design',
      title: 'Build security into the design',
      why: 'Most successful attacks use ordinary design mistakes, and fixing them in a finished system costs far more than avoiding them.',
      hours: 8,
      after: ['sql-databases', 'http-apis'],
      objectives: ['Draw a small system and list its threats with a simple method', 'Store passwords so that a leak of the database does not reveal them', 'Check on the server that a user may see the data that they ask for', 'Keep secrets out of code, logs and repositories'],
      topics: ['Threat modelling', 'Password storage', 'Authorisation', 'Output escaping', 'Secrets', 'Dependencies'],
      terms: {
        'Threat model': 'A short analysis of what could go wrong in a system and who might make it happen.',
        'Authentication': 'Checking who a user is, for example with a password.',
        'Authorisation': 'Checking what a known user is allowed to do.',
        'Hash': 'A one-way fingerprint of data that cannot be turned back into the data.',
        'Salt': 'A random value that is added to each password before hashing.',
        'Least privilege': 'Giving each person and each program only the rights that the task needs.',
      },
      lesson: [
        ['Think like the attacker, on paper', [
          'A threat model answers four questions. What are we building? What can go wrong? What do we do about it? Did we do a good job? Draw the parts of the booking service: the phone, the server, the database and the admin. Mark where data crosses a boundary, for example from the internet into the server. Then ask for each crossing: could somebody pretend to be another person, change data, deny an action, read data they should not, overload the system, or gain more rights?',
          'These six questions are known as STRIDE. A free tool, OWASP Threat Dragon, helps you draw the diagram and keep the list. The result is a list of threats with a decision for each one: prevent, reduce, accept or hand to somebody else. It is a document of an hour, not a project of weeks.',
        ]],
        ['Passwords are never stored', [
          'If the database leaks, plain passwords expose the users on all their other sites, because many people reuse them. Store only a slow, salted hash. The salt is random for each user, so equal passwords give different hashes. The slowness makes guessing expensive for an attacker who has the leaked data.',
          'The sample uses PBKDF2 from the standard library with a fixed salt, to make its output repeatable. In a real system the salt comes from os.urandom for each user. The hash has 32 bytes. The comparison uses compare_digest, which takes the same time for any input. The right password matches, and the wrong one does not. The number of rounds changes over time, so look up the current advice in the OWASP cheat sheets.',
        ], { lang: 'python', code: `
import hashlib
import hmac

def hash_password(password, salt, rounds=100_000):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, rounds)

salt = b"demo-salt-16bytes"
stored = hash_password("correct horse", salt)
print(len(stored))
print(hmac.compare_digest(stored, hash_password("correct horse", salt)))
print(hmac.compare_digest(stored, hash_password("wrong", salt)))
` }],
        ['Check the owner on the server', [
          'A user opens /invoices/17. What stops them from changing the number to 18 and reading the invoice of another customer? Only a check on the server. Hiding the link or using long numbers is not protection. This flaw, called broken access control, is at the top of the OWASP list of web risks.',
          'The sample stores three invoices with owners. The function refuses to return an invoice that belongs to somebody else, and it answers with the same message as for a missing invoice, so the caller learns nothing about which ids exist. Put this check in one place that every route uses. Do not copy it into each route, because one forgotten copy is a hole.',
        ], { lang: 'python', code: `
invoices = {17: ("sara", 450), 18: ("ali", 120), 19: ("sara", 80)}

def get_invoice(user, invoice_id):
    owner, amount = invoices.get(invoice_id, (None, None))
    if owner != user:
        return "404 not found"
    return f"200 amount {amount}"

print(get_invoice("sara", 17), get_invoice("sara", 18), get_invoice("sara", 99))
` }],
        ['Escape output, trust no input', [
          'Treat all data from outside as hostile until it is checked: form fields, headers, file names, and data from other services. Validate on the server, with a list of what is allowed rather than a list of what is forbidden. When you put text into a page, escape it. A comment that contains a script tag must be shown as text, not run. Most web frameworks do this by default, and the danger starts when you switch it off.',
          'Never build a command or a query from text, as in the SQL lesson. Use parameters. The same idea applies to shell commands and file paths. Keep logs free of passwords and personal data.',
        ]],
        ['Secrets and dependencies', [
          'A key in the source code is a published key. Keep secrets in the environment of the running system or in a secret store, and keep a sample file with fake values in the repository. Give each program only the rights that it needs. A reporting job needs read access, not the right to delete tables.',
          'Your program contains far more foreign code than your own, through its libraries. A weakness in a library becomes your weakness. Keep a list of dependencies, update them regularly, and read the security notes of the tools that you use. Report weaknesses that you find to the owner, and test only systems that you own or have written permission for.',
        ]],
      ],
      example: 'A startup stored a database backup in a public storage folder, and a search engine for open folders listed it. The backup held password hashes without salt, and many were cracked within a day.',
      resources: {
        'owasp-top10': 'Read the list of the most important risks and find the entries on broken access control and on injection.',
        'owasp-cheatsheets': 'Look for the cheat sheet on password storage and read the current advice on the hash function and its settings.',
        'threat-dragon': 'Install or open the tool, and draw the diagram of your booking service with its trust boundaries.',
      },
      exercises: [
        ['Draw your booking service with Threat Dragon or on paper. Mark three trust boundaries and write two threats for each, with the decision to prevent, reduce, accept or transfer.', 'You have six threats with decisions, and at least one of each of the six STRIDE types appears.', 'Start from the arrows that cross a boundary.'],
        ['Add a login to a small service that you wrote. Store a salted hash, and write tests for a correct password, a wrong one and an empty one.', 'No plain password appears in the database or in any log.', 'Use a new random salt for each user.'],
        ['Write a test that logs in as one user and asks for the data of another user. It must get the same reply as for data that does not exist.', 'The test passes, and the reply gives no hint of the other id.', 'Put the check in one function that all routes call.'],
      ],
      tools: ['python', 'vscode'],
      otherTools: ['OWASP Threat Dragon (free)'],
      skills: ['Threat modelling', 'Secure password storage', 'Access control'],
      quiz: [
        { q: 'Why do two users with the same password get different stored hashes in a good system?', a: ['Each hash uses its own random salt', 'The hash function changes with the time of day', 'The server encrypts the second one with another key'], why: 'The salt is mixed into the hash, so equal passwords give different results. This also stops attackers from using prepared tables of common hashes.' },
        { q: 'A user changes the number in /invoices/17 to 18 and sees the invoice of a stranger. What is the cause?', a: ['The server does not check who owns the invoice', 'The numbers of the invoices are too short', 'The browser caches the page for too long'], why: 'This is broken access control. Longer numbers only make guessing harder. The server must check the owner on every request.' },
        { q: 'What does this program print?', lang: 'python', code: `
import html

print(html.escape("<b>hi</b>"))`, prints: true, a: ['&lt;b&gt;hi&lt;/b&gt;', '<b>hi</b>', 'hi'], why: 'Escaping turns the angle brackets into text codes, so a browser shows the tags as text and does not run them.' },
        { q: 'A repository for a project holds a file with a database password, and the repository is private. What is the right step?', a: ['Replace the password, remove it from the code and use the environment', 'Leave it, because the repository is private', 'Rename the file so that it is harder to find'], why: 'Private repositories are copied, shared and sometimes made public. A password in history must be treated as known, so it is changed.' },
        { q: 'A threat model lists a threat that costs too much to prevent and is very unlikely. What are the sensible options?', a: ['Accept it and write the decision down, or hand it to a partner', 'Delete it from the list so that nobody asks about it', 'Ignore it until it happens and then decide'], why: 'A written decision to accept a risk is part of the method. A hidden or forgotten risk cannot be reviewed later.' },
      ],
      projects: ['secure-ci-pipeline'],
      completion: ['You have a threat list with a decision for each entry for a system that you built', 'You can show why a leaked database does not reveal passwords in your design', 'You scored at least 70% in the assessment'],
      bridge: 'A design that is secure and tested still fails if the tests are run only when somebody remembers, and automation solves that.',
      replaces: ['software-engineering-m4'],
    },
    {
      key: 'ci-cd',
      title: 'Continuous integration and safe delivery',
      why: 'Teams that merge small changes often and ship them automatically find problems early and recover quickly.',
      hours: 8,
      after: ['git-teams', 'test-design'],
      objectives: ['Write a pipeline that builds and tests every change', 'Run the same checks locally that the pipeline runs', 'Roll out a change to a share of the users and take it back', 'Keep a pipeline fast and its secrets safe'],
      topics: ['Continuous integration', 'Pipeline as code', 'Fail fast', 'Feature flags', 'Canary and rollback', 'Pipeline hygiene'],
      terms: {
        'Continuous integration': 'Merging small changes into the main branch often, with an automatic build and test of each one.',
        'Pipeline': 'The automatic sequence of steps that turns a change into a tested version.',
        'Artifact': 'A file that the pipeline produces, such as a package or a container image.',
        'Feature flag': 'A switch in the code that turns a feature on for some users and off for others.',
        'Canary release': 'A rollout to a small share of users first, to watch for problems.',
        'Rollback': 'Returning to the previous version after a failed release.',
      },
      lesson: [
        ['Integrate early and often', [
          'The older way was that each developer worked for weeks and merged at the end. The merge brought conflicts and surprises, and nobody knew which change broke the build. Continuous integration reverses this. Everybody merges small changes into the main branch at least daily, and a server builds and tests each change at once. The main branch is always green, and a red build is repaired first.',
          'CI is a practice and a tool. If the team lets the build stay red for days, the best server does not help. The tests must be quick, because a build that takes an hour gets ignored. Aim for a result in about ten minutes.',
        ]],
        ['The pipeline is a file in the repository', [
          'A pipeline is described in a file that lives next to the code. In GitHub Actions it is a YAML file in .github/workflows. The sample runs on every push and pull request. It checks out the code, installs Python, installs the packages and runs the tests. If any step returns an error, the run stops and the pull request shows a red mark.',
          'Because the file is in the repository, a change of the pipeline is reviewed like code. Pin the versions of your tools and of the actions that you use, so that a new release of a tool does not break the build overnight. This file is shown and checked for mistakes, but it is not run here, because it needs a hosting service.',
        ], { lang: 'yaml', code: `
name: ci
on:
  push:
    branches: [main]
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - run: python -m pytest -q
` }],
        ['Fail fast and run it on your own machine', [
          'Put the quick and likely failures first. A syntax check takes a second, and a long integration test takes minutes, so run the syntax check first. If a step fails, the later steps are skipped. The script in the sample shows this with set -e, which stops at the first failing command. You can run the same script on your laptop before you push, so the server only confirms what you know.',
          'The sample creates a tiny program and a check script. The first run passes all three steps and ends with exit code 0. Then the program is broken on purpose. The second run stops at the compile step, never reaches the next steps, and ends with exit code 1. A pipeline reads exactly this exit code.',
        ], { lang: 'bash', code: `
printf 'print("ok")\\n' > app.py
cat > check.sh <<'EOF'
set -e
echo "step 1: compile"; python3 -m py_compile app.py
echo "step 2: run"; python3 app.py
echo "step 3: done"
EOF
sh check.sh; echo "exit code $?"
printf 'print("ok"\\n' > app.py
sh check.sh 2>/dev/null; echo "exit code $?"
` }],
        ['Release in small, reversible steps', [
          'Passing tests do not prove that the release is good for real users. So ship carefully. A feature flag lets you deploy code that is switched off, and then turn it on for 1 percent of the users, then 10, then all. A canary release sends a share of the traffic to the new version and watches the error rate. If it grows, you turn the flag off or go back to the old version, and no new deployment is needed.',
          'The sample decides by hashing the user id into a bucket from 0 to 99. A user is in the rollout if the bucket is below the percentage. The same user always gets the same answer, and everybody in the 10 percent group is also in the 50 percent group. Build once, deploy the same artifact to every environment, and keep the previous version ready for a rollback.',
        ], { lang: 'python', code: `
import zlib

def enabled(user_id, percent):
    return zlib.crc32(user_id.encode()) % 100 < percent

users = [f"user{i}" for i in range(1000)]
print(sum(enabled(u, 10) for u in users), sum(enabled(u, 50) for u in users))
print(all(enabled(u, 50) for u in users if enabled(u, 10)))
` }],
        ['Keep the pipeline healthy', [
          'Treat the pipeline as part of the product. Cache downloaded packages so that builds are faster. Run independent jobs side by side. Repair or remove flaky tests at once, because a team that reruns builds until they pass has stopped trusting them. Store secrets in the secret store of the service, never in the file, and give the pipeline only the rights that it needs. A pipeline that can deploy to production is an attractive target.',
          'Measure it. Note how long the pipeline takes, how often it fails for reasons that are not in the code, and how long a change needs from merge to production. These numbers tell you where the work goes, and they are the base for the metrics of the next level.',
        ]],
      ],
      example: 'A team released on Fridays with a canary of 5 percent. A bug in the payment form raised the error rate, the alert fired after four minutes, and they switched the flag off. Fewer than 200 customers saw the bug.',
      resources: {
        'github-docs': 'Look for the pages on workflows and on the syntax of a workflow file, and write the first workflow for one of your projects.',
        'twelve-factor': 'Read the points on build, release and run, and on configuration in the environment.',
        'command-line-art': 'Look for the section on shell scripts and exit codes, which the pipeline steps rely on.',
      },
      exercises: [
        ['Add a workflow file to one of your repositories that installs the requirements and runs your tests. Push it and read the result of the first run.', 'The run page shows a green mark for the main branch, and a red one when you push a failing test on a branch.', 'Check the YAML indentation first if the run does not start.'],
        ['Write a script check.sh with three steps for your project, for example the formatter, the tests and a build. Add a failing step on purpose and show that the script stops.', 'The script ends with a non-zero exit code at the failing step.', 'Use set -e at the top.'],
        ['Add a feature flag with a percentage to a small program. Show that the same user always gets the same answer, and that the share is near the target for 10,000 users.', 'The share is within one percent of the target.', 'Use a stable hash, not the random function.'],
      ],
      tools: ['git', 'python', 'docker-desktop', 'vscode'],
      skills: ['Continuous integration', 'Pipelines as code', 'Feature flags', 'Release strategies'],
      quiz: [
        { q: 'A pipeline needs 10 minutes per run. A team of 8 people each merge 5 times a day. How many minutes of pipeline time does the team use per day, if each merge runs once?', n: 400, calc: '8 * 5 * 10', why: '8 people x 5 merges = 40 runs, and 40 x 10 minutes = 400 minutes. Slow pipelines add up, so teams run jobs in parallel and cache packages.' },
        { q: 'What is the main benefit of a canary release?', a: ['Problems show up for few users, and the rollout can stop early', 'The tests run faster on the production machines', 'No rollback is ever needed again'], why: 'A small share of traffic limits the harm. A rollback is still necessary, and the canary only makes it rare and early.' },
        { q: 'What does this program print?', lang: 'python', code: `
import zlib

def enabled(user_id, percent):
    return zlib.crc32(user_id.encode()) % 100 < percent

print(enabled("user7", 0), enabled("user7", 100))`, prints: true, a: ['False True', 'True True', 'False False'], why: 'A bucket from 0 to 99 is never below 0, and always below 100. So 0 percent is off and 100 percent is on for every user.' },
        { q: 'Tests fail on a pull request once in ten runs, with no code change. What should the team do?', a: ['Find the cause of the flaky test and fix or remove it', 'Rerun until green, because most runs pass', 'Turn off the tests for pull requests'], why: 'Reruns teach the team to ignore red builds, and the real failures get lost among them. Flaky tests must be repaired.' },
        { q: 'Where should the deploy password of a pipeline be stored?', a: ['In the secret store of the CI service', 'In the workflow file, with the other settings', 'In a text file in the repository with a hard name'], why: 'The file is in the repository, so everyone with read access sees the secret. A secret store keeps it apart and hides it in logs.' },
      ],
      projects: ['secure-ci-pipeline'],
      completion: ['You have a workflow file that runs your tests on every pull request', 'You can describe how a change reaches users in small, reversible steps', 'You scored at least 70% in the assessment'],
      bridge: 'Single services can now be tested, secured and delivered, and the next step is to design a system of several parts and to write that design down.',
      replaces: ['software-engineering-m5'],
    },
    {
      key: 'architecture-docs',
      title: 'Architecture styles, trade-offs and design documents',
      why: 'Architecture decisions are the ones that are most expensive to reverse, so they need numbers, alternatives and a written record.',
      hours: 9,
      after: ['sql-databases', 'concurrency', 'patterns-fp'],
      objectives: ['Compare a monolith, a modular monolith and services for a given team and load', 'Separate the core of a program from its database and network with ports', 'Estimate load and storage with simple arithmetic', 'Write a design document and a decision record that a colleague can challenge'],
      topics: ['Quality attributes', 'Monolith and services', 'Ports and adapters', 'Back-of-envelope estimates', 'Design documents', 'Decision records'],
      terms: {
        'Architecture': 'The main parts of a system, how they are connected and the rules for changing them.',
        'Quality attribute': 'A property such as speed, availability, security or ease of change that the design must achieve.',
        'Monolith': 'A system that is built and deployed as one unit.',
        'Port': 'An interface that the core of a program defines for something that it needs from outside.',
        'Design document': 'A short text that describes a planned change, the alternatives and the reasons for the choice.',
        'ADR': 'An architecture decision record: a short note about one decision, its context and its consequences.',
      },
      lesson: [
        ['Decisions are trade-offs', [
          'There is no best architecture, only one that fits a situation. Every choice improves one quality and costs another. Splitting a system into many services lets teams deploy on their own, but it adds network calls, partial failures and the work to run all those parts. A single deployable program is simple to run and to debug, but all teams share one release.',
          'Start with the qualities that matter most, written as numbers: how many requests, how fast, how much downtime per month, how many developers. Then compare options against these numbers. "It scales" is not an argument. "It handles 230 requests per second at peak with one database" is.',
        ]],
        ['Monolith, modules and services', [
          'A small team usually does best with a modular monolith: one deployable program with clear modules, each with a defined interface and its own tables. The boundaries are enforced in code. If one module later needs to scale alone or to be owned by another team, it can be moved into a service along a line that already exists.',
          'Microservices pay off at the scale of many teams and very different loads. Before that, they mostly add cost: a network between every pair of parts, data that is spread across databases, and the need for monitoring and deployment automation. Choose them for a reason that you can name, and not because large companies use them.',
        ]],
        ['Ports and adapters', [
          'The core of the booking logic should not know whether the data lives in SQLite or in a server database, or whether a payment arrives from one provider or another. The core defines a port, which is an interface for what it needs. An adapter implements it for a real technology. In tests you use a simple in-memory adapter.',
          'The sample defines the port Seats and a core function that books a seat. The adapter is a plain set in memory. The core function refuses a second booking of seat 5. Replacing the adapter by a database one changes no line of the core. This costs a little structure up front, and it pays when the technology changes or when you want fast tests.',
        ], { lang: 'typescript', code: `
interface Seats {
  isTaken(seat: number): boolean;
  take(seat: number): void;
}

function book(seats: Seats, seat: number): string {
  if (seats.isTaken(seat)) return "refused";
  seats.take(seat);
  return "booked";
}

class MemorySeats implements Seats {
  private taken = new Set<number>();
  isTaken(seat: number) { return this.taken.has(seat); }
  take(seat: number) { this.taken.add(seat); }
}

const seats = new MemorySeats();
console.log(book(seats, 5), book(seats, 5), book(seats, 6));
` }],
        ['Estimate before you design', [
          'Rough arithmetic rules out bad designs in minutes. Take 2 million bookings per day. A day has 86,400 seconds, so the average is about 23 requests per second. Traffic is not even. If the peak is ten times the average, you plan for about 230 per second. A single well-tuned database server can handle that, so a cluster would be a premature cost.',
          'Storage works the same way. If a booking takes 300 bytes, a year holds about 219 GB. That fits on one disk. State your assumptions, because the result is only as good as they are. Revisit the numbers when real traffic arrives.',
        ], { lang: 'python', code: `
bookings_per_day = 2_000_000
average_rps = bookings_per_day / 86_400
peak_rps = average_rps * 10
bytes_per_booking = 300
gigabytes_per_year = bookings_per_day * 365 * bytes_per_booking / 1e9
print(round(average_rps, 1), round(peak_rps), round(gigabytes_per_year))
` }],
        ['Write it down', [
          'A design document is written before a big change. It states the problem, the goals and non-goals, the proposed design, the alternatives that were rejected and why, and the risks. Colleagues read it and challenge it. This is cheaper than finding the flaw in the code. Keep it to a few pages, and put diagrams and numbers in it.',
          'An architecture decision record is shorter. It holds the title, the context, the decision and the consequences, and it stays in the repository. A year later, a new colleague asks why the system uses one database, and the record answers. The sample shows the format. Never delete an old record. If you change a decision, write a new one that replaces it.',
        ], { lang: 'text', code: `
ADR 4: Use one PostgreSQL database for all modules
Status: accepted
Context: 3 developers, about 230 requests per second at peak, 219 GB of data per year.
Decision: One database. Each module owns its tables and offers an interface to the others.
Consequences: Simple operations and transactions across modules.
  One module cannot be scaled alone. We review this when the peak passes 1,000 requests per second.
` }],
      ],
      example: 'A company split its application into 40 services for a team of 12 people. Most changes touched four services at once, and releases took longer than before. Two years later, they merged most of them again.',
      resources: {
        'system-design': 'Look for the parts on back-of-the-envelope estimates and on the trade-offs between consistency and availability.',
        'swe-google': 'Look for the part on design documents and on how large teams decide about changes in shared code.',
      },
      exercises: [
        ['Take your booking service and estimate load and storage for a city with 500,000 students who book 4 times a year. Write down each assumption.', 'You have a table with average and peak requests per second and a yearly volume in GB.', 'Assume that the peak is ten times the average.'],
        ['Rewrite one part of a project of yours so that its core receives a port instead of a database object. Write a test with a memory adapter.', 'The core needs no database, and its test runs in milliseconds.', 'Start with the smallest function that touches the database.'],
        ['Write a design document of two pages for a change that you would like to make to a project, with two rejected alternatives. Let a classmate find two weaknesses.', 'The document has all sections, and the partner\'s comments are listed with your answers.', 'Write the non-goals first.'],
      ],
      tools: ['python', 'vscode'],
      otherTools: ['A drawing tool for diagrams, such as draw.io or pen and paper'],
      skills: ['Architecture', 'Capacity estimation', 'Design documents', 'Ports and adapters'],
      quiz: [
        { q: 'A service gets 5 million requests per day. What is the average number of requests per second?', n: 58, tol: 0.5, calc: '5_000_000 / 86_400', why: 'A day has 86,400 seconds, and 5,000,000 divided by 86,400 is about 57.9. The peak is usually several times higher.' },
        { q: 'A team of 5 people must deliver a booking system in three months and expects 200 requests per second at peak. Which architecture is the most sensible start?', a: ['A modular monolith with one database', 'About twenty microservices, so each part scales alone', 'A different database for each table'], why: 'The load is moderate, and the team is small. A monolith with clear modules is cheap to run, and boundaries can become services later.' },
        { q: 'A booking takes 400 bytes. How many gigabytes do 2,000,000 bookings per day need in a year?', n: 292, tol: 1, unit: 'GB', calc: '2_000_000 * 365 * 400 / 1e9', why: '2,000,000 x 365 x 400 bytes = 292 billion bytes, which is 292 GB. It fits on one disk.' },
        { q: 'What does this program print?', lang: 'typescript', code: `
const taken = new Set<number>([5]);
console.log(taken.has(5), taken.has(6));`, prints: true, a: ['true false', 'false false', 'true true'], why: 'Seat 5 is in the set and seat 6 is not.' },
        { q: 'Why do teams keep decision records in the repository?', a: ['Later readers learn why a choice was made and when to revisit it', 'The compiler reads them to check the design', 'They replace the need for tests of the decision'], why: 'Code shows what was built, not why. A record keeps context and consequences next to the code. Tests and records serve different goals.' },
      ],
      projects: ['job-runner', 'secure-ci-pipeline'],
      completion: ['You wrote an estimate with stated assumptions and a decision record that uses it', 'You can compare a modular monolith with services for a real case', 'You scored at least 70% in the assessment'],
      bridge: 'Your design now exists on paper and in tested code, and the last level asks how it behaves in production, how old systems are kept alive and how a team works together.',
      replaces: ['software-engineering-m4'],
    },
  ],
  projects: [
    {
      key: 'job-runner', title: 'Build a job runner with workers, retries and safe shutdown', hours: 24,
      problem: 'A school sends thousands of emails and SMS messages for results and fees. You build a program that takes jobs from a queue, runs them in parallel with a limited number of workers, retries failed jobs with waiting times, and stops cleanly without losing jobs. Several kinds of jobs must be possible without changing the core.',
      useCase: 'Every web product has background work such as emails, reports and image processing, and a reliable runner is the part that nobody notices until it fails.',
      skills: ['Concurrency', 'Strategy pattern', 'Testing with fakes', 'Failure handling'],
      tools: ['python', 'git', 'vscode'],
      otherTools: [],
      materials: 'Python only. A fake sender that fails in a pattern that you choose (for example every third call) stands in for the email service, and a fake clock replaces real waiting in tests. Generate 500 invented jobs with ids and fake addresses such as user17@example.test. No real messages are sent.',
      requires: ['patterns-fp', 'concurrency', 'test-design', 'architecture-docs'],
      steps: [
        ['Write the design note', 'Write a page with the goals, the non-goals, the main parts (queue, workers, retry rule, store of results) and two rejected alternatives. State the numbers that you design for, for example 500 jobs, 4 workers, 3 tries.'],
        ['Define the job and the handler', 'Each job has an id, a kind and data. A handler is a function for one kind, registered by name, so that a new kind needs one new function and no change of the runner.'],
        ['Build the queue and the workers', 'Use queue.Queue and a fixed number of worker threads. Each worker takes a job, calls its handler and records success or failure under the job id in a dictionary protected by a lock.'],
        ['Add retries with waiting times', 'A failed job returns to the queue with a waiting time that doubles after each try, from 1 second up to a limit. After 3 failed tries, it goes to a dead list with the last error. The waiting time comes from the clock object, so tests need no real sleeping.'],
        ['Make the handlers safe to repeat', 'Give each job an idempotency key and let the fake sender remember the keys that it has delivered. Test that a job that is retried after a timeout is delivered once only.'],
        ['Stop cleanly', 'Add a stop signal. Workers finish the current job, put unfinished jobs into a file, and exit. On the next start, the runner reads that file first. Test with a stop in the middle of 100 jobs.'],
        ['Test the race and the failures', 'Write at least 15 tests: handler registration, retry timing with the fake clock, the dead list, the repeat safety and a run of 500 jobs with 4 workers where every job ends in exactly one result.'],
        ['Measure and write the results', 'Run 500 jobs with 1, 2, 4 and 8 workers with a fake handler that waits 0.05 seconds. Record the total times in a table, and explain where more workers stop helping.'],
      ],
      deliverables: ['The design note with numbers and rejected alternatives', 'The runner with at least 15 passing tests', 'The table of times for 1, 2, 4 and 8 workers and a short explanation', 'The saved stop file from a stop in the middle of a run and the proof that a restart completes the jobs'],
      expected: 'With the fake sender that fails on every third call, all 500 jobs end as delivered or in the dead list, with none lost and none delivered twice. The run time for 500 jobs of 0.05 seconds falls roughly in proportion to the number of workers at first, and then flattens.',
      rubric: [
        ['Correctness', 30, 'Every job ends in exactly one result in 20 repeated runs, and repeated jobs are not delivered twice'],
        ['Concurrency design', 20, 'Shared data is protected, locks are held briefly, and no deadlock appears in the tests'],
        ['Retries and shutdown', 20, 'Waiting times double up to the limit, the dead list holds the last error, and a restart completes interrupted work'],
        ['Tests', 20, 'At least 15 tests, with a fake clock, no real sleeping, and a repeatable failure pattern'],
        ['Design note and measurement', 10, 'Numbers, rejected alternatives and an honest explanation of the table'],
      ],
      mistakes: ['Sleeping in the test for the real waiting time. Use a fake clock, or the suite takes minutes', 'Updating the results dictionary without a lock because the test passed twice. Run the test many times and add the lock', 'Retrying forever. Count the tries and send the job to the dead list', 'Losing the job that a worker held when the stop signal came. Write unfinished work to the file before the worker exits'],
      extensions: ['Add priorities, so that fee reminders pass before newsletters', 'Replace the threads with asyncio and compare the code size and the times'],
      documentation: 'The README holds the design note, how to start and stop the runner, the retry rules, and the table of times with the machine described.',
      portfolio: 'Show the dead list, the stop and restart demonstration and the table. These show that you thought about failure and not only about the normal case.',
      interview: 'Explain what happens to a job whose worker is stopped in the middle, and how you made sure that a retry cannot send a message twice.',
      safety: 'Use fake addresses and a fake sender only. Never connect the project to a real mail or SMS service for a test, and never use real contact data.',
    },
    {
      key: 'secure-ci-pipeline', title: 'Put your booking service under a secure, automatic pipeline', hours: 16,
      problem: 'Your booking service from Level 3 is tested by hand and has never been reviewed for security. You add a threat model, repair the weaknesses that you find, and build a pipeline that runs the checks on every pull request and blocks a merge when they fail.',
      useCase: 'Companies expect each change to be tested and checked automatically, and an engineer who can set this up for a small service is useful in the first week.',
      skills: ['Threat modelling', 'Secure coding', 'CI pipelines', 'Release practice'],
      tools: ['python', 'git', 'vscode', 'postman'],
      otherTools: ['GitHub account (free tier) and OWASP Threat Dragon'],
      materials: 'Your own booking-api repository, a free GitHub account, GitHub Actions on a private or public repository, and the free tools pytest and a formatter such as ruff or black. No real data and no real secrets: use fake values in an example configuration file.',
      requires: ['http-apis', 'security-design', 'ci-cd', 'architecture-docs'],
      steps: [
        ['Draw the system and list the threats', 'Draw the service with Threat Dragon or on paper, with three trust boundaries. List at least 10 threats across the six STRIDE kinds, and give each one a decision and an owner.'],
        ['Test for the top three threats', 'Choose the three most serious threats and write a failing test for each, for example a user who reads the booking of another user, a missing size limit for a request, and a booking without a login.'],
        ['Repair them', 'Change the code until the three tests pass. Put the access check in one function, add the limit, and require a login. Commit each repair with the threat number in the message.'],
        ['Remove secrets from the repository', 'Search the history of your repository for keys and passwords. Move every setting into environment variables, and add an example file with fake values. Add the real file name to .gitignore.'],
        ['Write the pipeline', 'Create a workflow that installs pinned requirements, runs the formatter check, runs all tests and fails if any step fails. Put the fast checks first. Pin the versions of the actions that you use.'],
        ['Add the dependency check', 'Add a step that lists the installed packages with their versions and a scheduled weekly run of the tests, so that a broken update shows quickly. Write down which tool you would use to check packages for known weaknesses, and why.'],
        ['Protect the main branch', 'Turn on the rule that a pull request needs a green check and one review. Open three pull requests from a branch, one that fails a test, one that fails the format check and one that is good. Record the results with screenshots.'],
        ['Add a flag and a rollback note', 'Hide a new endpoint behind a percentage flag. Write the runbook of one page: how to turn the flag off, how to return to the last version, and who is told.'],
      ],
      deliverables: ['The threat list with decisions and the diagram', 'Three failing tests that now pass, with the commits that repaired them', 'The workflow file and the screenshots of the three pull requests', 'The runbook page for rollback'],
      expected: 'A pull request with a failing test or a wrong format cannot be merged, and a good one shows green checks within a few minutes. The threat list covers all six kinds, three threats have a test, and no real secret remains in the files or in new commits.',
      rubric: [
        ['Threat model', 25, 'At least 10 threats of all six kinds, each with a decision and an owner, on a diagram with trust boundaries'],
        ['Repairs and tests', 25, 'Three threats with failing tests that now pass, and the access check in one place'],
        ['Pipeline', 25, 'Runs on every pull request, fails fast, pins versions, and blocks the merge when red'],
        ['Secrets and history', 15, 'No real secret in the files, an example file with fake values, and a note on what was removed'],
        ['Release safety', 10, 'A flag, a one-page runbook and a clear way back'],
      ],
      mistakes: ['Writing a threat list without decisions. A list that nobody acts on is not a model', 'Deleting a secret from the latest version and thinking that it is gone. It stays in the history, so replace the secret', 'Putting the long tests first, so that a typo costs ten minutes to find. Order by speed', 'Using unpinned versions, so that the build breaks without any change of your code'],
      extensions: ['Add a check that no file in the repository matches a pattern for a key', 'Add a staging deployment on a free service and a smoke test after it'],
      documentation: 'The README holds the threat list, how the pipeline works, how to run the same checks locally, and the runbook.',
      portfolio: 'Show the three pull requests with their results and the threat list. A reader sees at once that you work as a team would.',
      interview: 'Describe one threat that you found in your own code, how you proved it with a test, and how the pipeline keeps it from coming back.',
      safety: 'Test only your own service. Do not try the attacks on any system that you do not own, and do not publish real keys, even old ones.',
    },
  ],
};
