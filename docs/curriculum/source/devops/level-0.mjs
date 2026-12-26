export default {
  goal: 'Explain why changes wait on their way to the users, measure this waiting, and give a Linux machine its first commands.',
  modules: [
    {
      key: 'flow-of-change',
      title: 'Follow one change from the keyboard to the user',
      why: 'Every tool of this path removes one delay or one risk on this route, so you need to see the whole route first.',
      hours: 4,
      after: [],
      objectives: ['Name the stations between a finished change and its users', 'Calculate the lead time and the share of real work in it', 'Explain with numbers why small releases are safer than large ones', 'Describe a team with four measures of delivery'],
      topics: ['Development and operations', 'Lead time', 'Batch size', 'Four measures of delivery', 'Learning without blame'],
      terms: {
        'Production': 'The systems that real users work with, in contrast to test systems.',
        'Operations': 'The work of keeping software running: servers, updates, monitoring and repair.',
        'Deployment': 'Putting a new version of the software on the servers.',
        'Release': 'Making a new version or function available to users.',
        'Lead time': 'The time that a change needs from the keyboard until users have it.',
        'Batch size': 'The number of changes that travel together in one release.',
        'Change failure rate': 'The share of deployments that cause a fault and need a repair.',
      },
      lesson: [
        ['Nine days for one word', [
          'A developer in an online shop corrects one word on the payment page. Typing takes 5 minutes. The customers see the new word 9 days later. Nobody was lazy. The change waited for a colleague to read it, for a tester, for the weekly release, and for the one person who may touch the server.',
          'DevOps is an answer to this waiting. The people who write software (development) and the people who run it (operations) share one goal: useful changes reach the users quickly, and the service stays up. They remove waiting and give the repeated steps to machines. It is a way of working first. The tools come second.',
        ]],
        ['Work is short, waiting is long', [
          'The program adds up the route of this change. For each step it lists the minutes of work and the hours of waiting before it.',
          'The real work takes 2.3 hours, which is 1.1% of the lead time. A faster typist would change nothing. The largest block is the 96 hours before the weekly release. A team that releases every day removes most of it. So measure first, and then improve the longest wait.',
        ], { lang: 'python', code: `
steps = [  # name, minutes of work, hours of waiting before it
    ("write the change", 5, 0), ("review", 10, 26), ("test by hand", 45, 70),
    ("weekly release", 60, 96), ("copy to the server", 20, 22),
]
work = sum(minutes for _, minutes, _ in steps) / 60
wait = sum(hours for _, _, hours in steps)
print(f"work {work:.1f} h, waiting {wait} h")
print(f"lead time {(work + wait) / 24:.1f} days")
print(f"share of real work {work / (work + wait):.1%}")
` }],
        ['Why fewer releases make it worse', [
          'After a bad release, many teams decide to release less often. Then more changes travel together. Suppose that 2 of 100 changes contain a fault. The code calculates the chance that a release contains at least one.',
          'With 40 changes, more than every second release breaks something, and 40 suspects are waiting for you. With one change, you know the culprit at once and can take it back in minutes. The number of faults per year stays the same. But each one is small, and you find it quickly.',
        ], { lang: 'python', code: `
for changes in (1, 5, 40):
    risk = 1 - 0.98 ** changes
    print(f"{changes:2} changes: {risk:.0%} chance of a fault")
` }],
        ['Four numbers for a team', [
          'The research group DORA made four measures popular. Deployment frequency counts deployments. Lead time is the wait of a change. Change failure rate is the share of deployments that need a repair. Time to restore says how long users suffer after a failure.',
          'The sample shows four weeks of one team. The first two results describe speed, the last two stability. Always read all four together. A team that looks only at speed soon breaks things faster.',
        ], { lang: 'python', code: `
from statistics import mean, median
# hours from commit to users, minutes to repair (0 = nothing broke)
deployments = [(5, 0), (20, 0), (8, 35), (30, 0), (6, 0), (11, 85), (7, 0), (9, 0)]
repairs = [r for _, r in deployments if r > 0]
print(len(deployments) / 4, "deployments per week")
print(median(h for h, _ in deployments), "hours lead time (median)")
print(f"{len(repairs) / len(deployments):.0%} change failure rate")
print(mean(repairs), "minutes to restore")
` }],
        ['Ask about the process, not the person', [
          'Somebody deletes the wrong folder on a server. If the team looks for a guilty person, the next one will hide a mistake, and nobody learns from it. Ask instead why one command could delete that folder, and why nobody noticed for an hour.',
          'This habit is part of DevOps from the first day. The answers become improvements: a script instead of typed commands, a test, an alarm, a backup that somebody has tried out. The following levels build exactly these parts, one after the other.',
        ]],
      ],
      example: 'A bank team wants to buy a faster build server. The route shows that a build takes 12 minutes and the approval meeting takes place every second Tuesday, so the team changes the meeting first.',
      resources: {
        'swe-google': 'Read the part on continuous delivery and look for its arguments for small batches.',
      },
      exercises: [
        ['Take a process that you know, for example a corrected mark at your college or a repair order. List every step with its work time and its waiting time, and calculate the share of real work.', 'Your list has at least five steps, and the share of work is a percentage below 100 that you can explain.', 'Ask one person who takes part in the process. Waiting times are usually longer than you think.'],
        ['Change the risk program so that it uses 5 faults per 100 changes. Find the largest release that still has less than a 20% chance of a fault.', 'The answer is 4 changes: 18.5%. With 5 changes the chance is already 22.6%.'],
        ['Invent a log of ten deployments for a team that is fast but unstable, and another for one that is slow but stable. Calculate the four measures for both.', 'The first team has the better frequency and lead time, the second one the better failure rate.'],
      ],
      tools: ['python'],
      skills: ['Flow analysis', 'Delivery measures', 'Blameless thinking'],
      quiz: [
        { q: 'A change needs 3 hours of work and reaches the users 60 hours after the start. What share of the lead time is real work, in percent?', n: 5, calc: '3 / 60 * 100', unit: '%', why: '3 / 60 = 0.05. The other 95% is waiting, and that is where improvement pays.' },
        { q: 'On average 3 of 100 changes contain a fault. What is the chance, in percent, that a release with 10 changes contains at least one?', n: 26.3, tol: 0.5, calc: '(1 - 0.97 ** 10) * 100', unit: '%', why: 'All ten are fine with a chance of 0.97 to the power of 10 = 0.737. The rest, 26.3%, is the chance of at least one fault. Adding ten times 3% gives a slightly wrong 30%.' },
        { q: 'A change waits 8 days for a review, 1 day for tests and 2 days for the release. What do you improve first?', a: ['Agree that every review starts within one day', 'Buy a faster server so that the tests finish in half the time', 'Collect more changes per release, so that fewer releases are needed'], why: 'The review is the longest wait. Halving the test time saves half a day at most, and larger releases add waiting and risk.' },
        { q: 'A team deploys ten times a day, and every second deployment causes a fault. What do you conclude?', a: ['It is fast but unstable, so it needs better checks', 'It is an excellent team, because deployment frequency is the main measure', 'It should deploy once a month, because rare releases contain fewer faults'], why: 'Speed and stability belong together. Rare releases do not reduce the number of faults, they only pack more of them together.' },
        { q: 'A colleague stopped the wrong server during maintenance. Which question helps the team most in the review?', a: ['Why did both servers look the same in the tool?', 'Who gave the colleague access, and who approved the maintenance that evening?', 'Has this colleague made similar mistakes in the past?'], why: 'The question about the tool leads to a change that protects everybody. Questions about people make the next person hide a mistake.' },
      ],
      projects: ['release-diary'],
      completion: ['You can draw the route of a change with work and waiting times from memory', 'You can explain the four measures to somebody outside IT', 'You scored at least 70% in the assessment'],
      bridge: 'You know which steps should run on machines, and almost all of these machines run Linux and take typed commands, so you learn that language next.',
      replaces: [],
    },
    {
      key: 'linux-shell',
      title: 'Give a Linux server its first commands',
      why: 'Servers, containers and pipelines have no windows and buttons, so the command line is where you will work every day.',
      hours: 7,
      after: ['flow-of-change'],
      objectives: ['Move through the file system of a Linux server and find configuration and logs', 'Answer a question about a log file by joining small commands', 'Read and set file permissions', 'Avoid the commands that destroy data by accident'],
      topics: ['Shell and commands', 'Directory tree', 'Pipes', 'Permissions', 'Redirection'],
      terms: {
        'Shell': 'The program that reads your typed commands and starts them, usually Bash.',
        'Path': 'The address of a file, for example /etc/hosts.',
        'Pipe': 'The sign | that passes the output of one command to the next one.',
        'Permission': 'The right to read, write or run a file, given to the owner, the group and all others.',
        'Root': 'The administrator account of Linux, which may do everything.',
        'Log': 'A file in which a program writes down what it did and when.',
        'Exit code': 'The number that a program returns at its end; 0 means success.',
      },
      lesson: [
        ['A machine without a screen', [
          'A server stands in a data centre, and nobody sits in front of it. You connect over the network and type. On Windows, "wsl --install" gives you an Ubuntu Linux in a window. On a Mac or another PC, use a virtual machine in VirtualBox.',
          'A command has a name, options and arguments: in "ls -F shop", "ls" lists files, "-F" marks folders, and "shop" is the folder. All files hang in one tree that starts at "/". Settings are in /etc, logs in /var/log, and your own files in /home. The sample builds a small tree and looks at it.',
        ], { lang: 'bash', code: `
mkdir -p shop/config shop/logs
echo "port=8080" > shop/config/app.conf
touch shop/logs/access.log
ls -F shop
cat shop/config/app.conf
find shop -type f | sort
` }],
        ['Join small commands into an answer', [
          'Someone asks: "Which address calls us most often, and which page fails?" You do not open the log and count. You join tools with pipes. "cut" takes one column, "sort" puts equal lines next to each other, "uniq -c" counts them, and "sort -rn" shows the largest number first.',
          'Read the result from the left: 10.0.0.5 made 3 of the 6 calls. "grep" keeps only lines that end with 500, the code for a server error. Both failures concern /pay. The same line works for six calls and for six million.',
        ], { lang: 'bash', code: `
cat > access.log <<'END'
10.0.0.5 /cart 200
10.0.0.8 /pay 500
10.0.0.5 /cart 200
10.0.0.9 /pay 500
10.0.0.5 /home 200
10.0.0.8 /pay 200
END
cut -d' ' -f1 access.log | sort | uniq -c | sort -rn
echo "--- failed requests"
grep ' 500$' access.log | cut -d' ' -f2 | sort | uniq -c
` }],
        ['Who may read this file?', [
          'Every file has an owner and a group. Permissions exist three times: for the owner, for the group and for everybody else. Each time they consist of read (4), write (2) and execute (1). You add the numbers. So 640 means: the owner has 4 + 2 = 6, the group has 4, others have nothing.',
          'The file in the sample contains a password. After "chmod 600", only the owner can read it. When a web server reports "Permission denied", do not type 777, which lets everybody change the file. Find out which user the program runs as, and give this user what it needs.',
        ], { lang: 'bash', code: `
echo "db_password=example" > app.env
chmod 640 app.env
stat -c '%A %a %n' app.env
chmod 600 app.env
stat -c '%A %a %n' app.env
` }],
        ['Where the output goes', [
          'The sign ">" writes output into a file and replaces the old content without asking. ">>" adds to the end. In the sample, "first" is lost. Many configuration files have died this way.',
          'Error messages travel on a second channel, which "2>" catches. A command also returns an exit code. "ls" returns 2 here, because the file does not exist, and "||" runs the next command only after a failure. Pipelines later use this number to decide whether a change may continue.',
        ], { lang: 'bash', code: `
echo "first" > note.txt
echo "second" > note.txt
echo "third" >> note.txt
cat note.txt
ls missing.txt 2> errors.txt || echo "ls failed with exit code $?"
wc -l < errors.txt
` }],
        ['Three habits that save servers', [
          'There is no recycle bin. "rm -r folder" removes everything at once. So first run "ls" with the same path, look, and only then replace "ls" with "rm". Use "sudo", which runs one command as root, only when a normal user is refused, and not as a habit.',
          'Press Tab to complete names, because a completed path has no typing error. And read the manual on the machine itself: "man chmod" or "chmod --help". It describes exactly the version that is installed there.',
        ]],
      ],
      example: 'At night a disk alarm rings. The engineer on duty types one line with du, sort and head, sees a log folder of 38 GB, and knows the cause after 20 seconds.',
      resources: {
        'linux-journey': 'Work through the parts about the command line, text and permissions, and type every example yourself.',
        'missing-semester': 'Do the part about the shell, including its exercises at the end.',
      },
      exercises: [
        ['Extend the log to 20 lines with at least three codes, for example 200, 404 and 500. Print how often each code appears, with the most frequent one first.', 'The numbers add up to 20.', 'The code is the third column, so start with "cut -d\' \' -f3".'],
        ['Create a script file with one echo line and try to start it with ./hello.sh. Give it the missing permission and start it again.', 'The first attempt says "Permission denied", the second one prints your line.', 'Execute is worth 1. "chmod 755" is usual for programs that everybody may run.'],
        ['Look through /etc and /var/log on your Linux system. Find the file with the name of the Linux version, and the largest file in the log folder.', '"cat /etc/os-release" shows the version, and you can name the size of the largest log.', 'Try "ls -lhS /var/log". Some files need sudo.'],
        ['Explain what 750 means for the owner, the group and others. Then set it on a folder and check the letters with "ls -ld".', 'The letters are drwxr-x---.'],
      ],
      tools: ['virtualbox', 'vscode'],
      otherTools: ['Windows Subsystem for Linux', 'Ubuntu'],
      skills: ['Linux command line', 'Log analysis with pipes', 'File permissions'],
      quiz: [
        { q: 'A file has the permission 640. A program runs as a user who is neither the owner nor in the group. What happens when it opens the file for reading?', a: ['It is refused', 'It can read the file, but not change it', 'It can read the file as long as the owner is logged in'], why: 'The last digit counts for all others, and it is 0. The 4 in the middle helps only members of the group.' },
        { q: 'What does this print?', lang: 'bash', code: `echo "a" > list.txt
echo "b" >> list.txt
echo "c" > list.txt
wc -l < list.txt`, prints: true, a: ['1', '3', '2'], why: 'The last ">" replaces the whole file, so only the line with c is left.' },
        { q: 'You want to count how often each address appears in a log. Why do you need "sort" before "uniq -c"?', a: ['uniq only joins equal lines that follow each other', 'uniq accepts only numbers, and sort turns addresses into numbers', 'Without sort the largest number would not stand at the top'], why: 'uniq compares a line only with the line before it. The second sort, after counting, is the one that puts the largest number first.' },
        { q: 'A web server cannot read its configuration. A colleague suggests "chmod 777". What do you do?', a: ['Find the user of the web server and give this user read access', 'Agree, because 777 solves every permission problem on the server', 'Run the web server as root, so that permissions no longer matter'], why: '777 lets every account change the file, and a web server with root rights gives an attacker the whole machine. Read access for one user is enough.' },
        { q: 'Which digit gives read and execute, but not write?', n: 5, calc: '4 + 1', why: 'Read is 4 and execute is 1, together 5. Write would add 2.' },
      ],
      projects: ['release-diary'],
      completion: ['You answer a question about a log file with one line of joined commands', 'You can read any three-digit permission aloud', 'You scored at least 70% in the assessment'],
      bridge: 'You can look around on a server, but a program that you start by hand ends when you leave, so the next step is to turn it into a service.',
      replaces: ['devops-m1'],
    },
  ],
  projects: [
    {
      key: 'release-diary', title: 'Measure how a real project ships its changes', hours: 6,
      problem: 'Teams argue about whether they are fast, and hardly anybody has measured it. You take a public open source project, follow ten of its changes from the first proposal to the release, and find out where they wait.',
      useCase: 'A DevOps engineer who joins a team starts with exactly this: a drawing of the route and four numbers, before suggesting any tool.',
      skills: ['Flow analysis', 'Working with delivery measures', 'Writing a short report'], tools: ['python'], otherTools: ['A spreadsheet program', 'A browser'],
      materials: 'A public project on GitHub with at least 10 releases in the last two years and with merged pull requests. Everything can be read without an account. Record 10 releases and 10 pull requests in a table.',
      requires: ['flow-of-change', 'linux-shell'],
      steps: [
        ['Choose a project', 'Pick a program that you know or use. Check on its releases page that there are at least 10 releases with dates, and that the notes of each release name pull requests.'],
        ['Record the releases', 'Write the last 10 releases into a table: version, date, and number of changes in the notes. Calculate the days between two releases and take the median.'],
        ['Follow ten changes', 'Choose 10 merged pull requests from at least 3 different releases. Note four dates for each one: opened, first comment by somebody else, merged, released.'],
        ['Calculate the waiting', 'Use Python or the spreadsheet to calculate three spans per change: until the first comment, until the merge, until the release. Give the median and the longest value of each span.'],
        ['Look for failures', 'Find releases that were followed by a small repair release within 7 days. Read the notes to see whether they repair the release before. Estimate the change failure rate from your 10 releases.'],
        ['Draw the route', 'Draw one line with four stations and write the median times on it. Mark the longest wait in a colour.'],
        ['Suggest one improvement', 'Suggest one change to the process that would shorten the longest wait. Say which of your numbers should become smaller, and what could become worse.'],
      ],
      deliverables: ['A table with 10 releases and 10 changes, with links', 'A drawing of the route with median times', 'One page with four numbers, the longest wait and one suggestion'],
      expected: 'A page that a stranger understands in two minutes. A typical result: a release every 24 days, a first comment after 2 days, a merge after 6, and another 13 days of waiting for the release.',
      rubric: [
        ['Complete data', 30, 'Ten releases and ten changes with all dates, and every row has a link for checking'],
        ['Correct calculation', 25, 'Medians and longest values are right and can be repeated from the table'],
        ['Honest failure rate', 20, 'The text says which releases were counted as repairs and why, and names doubtful cases'],
        ['Conclusion', 25, 'The suggestion attacks the longest wait and names the number that should change'],
      ],
      mistakes: ['Using the average when one change waited for a year. Take the median and mention the extreme case', 'Choosing only small changes, which are merged quickly. Take pull requests of different size', 'Reading a repair release as a sign of a bad team. A repair after 3 hours can be a very good sign'],
      extensions: ['Do the same for a second project and explain the difference', 'Compare the waiting time of changes below 50 lines with that of changes above 500 lines'],
      documentation: 'Write down the date of your research and how you chose the ten changes, so that somebody else can repeat it.',
      portfolio: 'Show the drawing and the four numbers. Name the project politely and do not judge its volunteers.',
      interview: 'Explain which wait was the longest, how you measured it, and why you would start there.',
    },
  ],
};
