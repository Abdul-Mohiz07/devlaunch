export default {
  goal: 'Test every change on a machine, build one package from it, and run that package in containers on any computer.',
  modules: [
    {
      key: 'continuous-integration',
      title: 'Let a machine check every change',
      why: 'A person forgets a test on Friday evening, and a pipeline does not, so it can say no before the users notice anything.',
      hours: 8,
      after: ['git-workflow'],
      objectives: ['Explain what a pipeline does with exit codes', 'Write a workflow that checks each pull request', 'Shorten a pipeline by finding its longest chain', 'Calculate how much damage unreliable tests do'],
      topics: ['Pipeline stages', 'Workflow files', 'Required checks', 'Parallel jobs', 'Flaky tests'],
      terms: {
        'Continuous integration': 'Merging small changes often and testing each one automatically, short CI.',
        'Pipeline': 'A fixed chain of automatic steps that every change passes through.',
        'Job': 'A group of steps that runs on one machine; several jobs can run at the same time.',
        'Runner': 'The machine that executes the jobs of a pipeline.',
        'Unit test': 'A quick test of one small part of a program, without network or database.',
        'Linter': 'A tool that reads code and reports typical mistakes without running it.',
        'Flaky test': 'A test that sometimes fails although nothing is wrong.',
      },
      lesson: [
        ['A pipeline is a loop with a strict rule', [
          'A CI system waits for a change, takes a fresh machine, copies the repository onto it and runs commands one after the other. Its only rule is the exit code. Zero means "go on", and anything else means "stop".',
          'This program does the same in a few lines. The syntax of price.py is fine. The test expects 60 for three items at 20 each, but the code adds instead of multiplying. So the loop stops, and the package is never built. A faulty version that does not exist cannot reach a customer.',
        ], { lang: 'python', code: `
import pathlib, subprocess, sys
pathlib.Path("price.py").write_text("def total(n, each): return n + each\\n")
pathlib.Path("test_price.py").write_text(
    "from price import total\\nassert total(3, 20) == 60, 'three items cost 60'\\n")
steps = [("syntax", "-m py_compile price.py"), ("test", "test_price.py"),
         ("package", "-m zipfile -c shop.zip price.py")]
for name, command in steps:
    result = subprocess.run([sys.executable, *command.split()],
                            capture_output=True, text=True)
    print(f"{name:7} exit code {result.returncode}")
    if result.returncode != 0:
        print("stopped:", result.stderr.strip().splitlines()[-1])
        break
` }],
        ['The same loop as a workflow file', [
          'In GitHub Actions, the pipeline is a file in the folder .github/workflows. "on" names the events: every pull request, and every push to main. "uses" takes a ready-made step, and "run" executes a command. "ruff" is a linter, and "pytest" runs the tests.',
          'Two lines are often forgotten. "permissions" limits what the job may do in the repository, here only reading. "timeout-minutes" ends a hanging job. Finally, mark the check as required in the rules of the main branch. Without this, a red result is only a suggestion.',
        ], { lang: 'yaml', code: `
name: checks
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: pip
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: pytest
` }],
        ['Ten minutes is a long time', [
          'If the answer takes 40 minutes, people start something else and collect changes in the meantime. Try to stay below ten. Put the quickest checks first, and run independent jobs side by side.',
          'The sample adds up a pipeline with six jobs. One after the other they need 25 minutes. In parallel, only the longest chain counts: build, integration and publish, together 16. To get faster, shorten a job on this chain. Two minutes less for the unit tests would change nothing.',
        ], { lang: 'python', code: `
jobs = {  # name: (minutes, jobs that must finish first)
    "lint": (1, []), "unit": (5, []), "build": (4, []), "scan": (3, ["build"]),
    "integration": (10, ["build"]), "publish": (2, ["lint", "unit", "scan", "integration"]),
}
def finish(name):
    minutes, needs = jobs[name]
    return minutes + max((finish(n) for n in needs), default=0)
print("one after the other:", sum(m for m, _ in jobs.values()), "min")
print("in parallel:        ", max(finish(n) for n in jobs), "min")
` }],
        ['Tests that cry wolf', [
          'A flaky test fails now and then without a fault, for example because it waits exactly one second for a slow answer. A rate of 0.1% sounds harmless. With 400 such tests, the chance of a clean run is 0.999 to the power of 400, which is 67%. So every third run is red for no reason.',
          'People then press "run again" without reading. One day the red result is real, and they press it too. Move a flaky test out of the required checks on the same day, write a task with a name on it, and repair or delete it within a week.',
        ]],
        ['When main is red', [
          'Two changes can be green on their own and break together. Therefore the pipeline also runs on main after the merge. If it turns red there, everybody is blocked, so the repair comes before all other work. Usually the quickest repair is "git revert".',
          'Keep the pipeline runnable at home. Put the commands into a script or a Makefile, and let the workflow call it. Then you can repeat a failure on your own PC, and you do not depend on one provider.',
        ]],
      ],
      example: 'A team merges eight times a day. The pipeline stops about one change per day, mostly for a forgotten test file, and each stop costs four minutes instead of a call from a customer.',
      resources: {
        'github-docs': 'Read the introduction to Actions and the part about workflow syntax, and look up each key of the sample.',
        'pytest-docs': 'Follow the first steps, then read about fixtures, which prepare data for a test.',
      },
      exercises: [
        ['Create a repository with one Python function and three tests. Add the workflow of this lesson and open a pull request that breaks a test.', 'The pull request shows a red check, and the merge is blocked after you marked the check as required.', 'Look at the actions marketplace for the current major version of each action.'],
        ['Split your workflow into the jobs lint, test and package. "package" may start only after the other two.', 'The overview of the run shows two parallel jobs and a third one behind them.', 'The key is called "needs".'],
        ['Write a test that fails at random in 5% of its runs. Start it 100 times in a loop and count the failures.', 'You count roughly 5 failures, and you can say why the count differs each time.'],
      ],
      tools: ['git', 'python', 'vscode'],
      otherTools: ['GitHub Actions', 'pytest', 'Ruff'],
      skills: ['Continuous integration', 'Workflow files', 'Test strategy'],
      quiz: [
        { q: 'A pipeline has the jobs build (6 min), then unit tests (4 min) and browser tests (15 min) in parallel, then publish (2 min). How many minutes does it take?', n: 23, calc: '6 + max(4, 15) + 2', unit: 'min', why: 'Only the longest chain counts: 6 + 15 + 2 = 23. The unit tests are finished long before.' },
        { q: 'You have 250 tests, and each fails without reason in 0.2% of its runs. What percentage of the runs is red without a fault?', n: 39.4, tol: 0.5, unit: '%', calc: '(1 - 0.998 ** 250) * 100', why: '0.998 to the power of 250 is 0.606, so 39.4% of the runs contain at least one false failure.' },
        { q: 'A step prints many error messages but ends with exit code 0. What does the pipeline do?', a: ['It goes on, because only the exit code counts', 'It stops, because it reads the messages', 'It repeats the step until no messages appear'], why: 'A CI system does not understand text. A script that hides a failure behind code 0 makes the check useless.' },
        { q: 'All checks are green in a pull request, and main turns red after the merge. How can this happen?', a: ['Another change was merged in the meantime, and only the two together break something', 'The pipeline on main always uses older versions of the tests than the pull request does', 'The merge itself deletes test files'], why: 'The branch was tested with the state of main at that time. This is why main gets its own run after each merge.' },
        { q: 'The checks of a team take 45 minutes. Which effect do you expect first?', a: ['People collect several changes per pull request', 'More faults are found, because long tests are thorough', 'People review each other more often while they wait'], why: 'Waiting makes each request expensive, so people make fewer and larger ones. You saw in the first module what large batches do.' },
      ],
      projects: ['refusing-pipeline'],
      completion: ['A pull request with a broken test cannot be merged in your repository', 'You know the longest chain of your pipeline in minutes', 'You scored at least 70% in the assessment'],
      bridge: 'The pipeline knows that a change is good, and next it must turn the change into one file that travels unchanged to production.',
      replaces: ['devops-m4'],
    },
    {
      key: 'artifacts',
      title: 'Build once and know exactly what you built',
      why: 'If the tested file and the installed file are not the same file, your tests prove nothing about production.',
      hours: 6,
      after: ['continuous-integration'],
      objectives: ['Explain why you must not build again for each environment', 'Choose the next version number after a change', 'Prove with a checksum that a file is unchanged', 'Keep settings outside the package', 'Plan how long builds are kept'],
      topics: ['Artifacts', 'Semantic versioning', 'Checksums', 'Configuration by environment', 'Retention'],
      terms: {
        'Artifact': 'A finished file that a build produces, for example a package or a container image.',
        'Registry': 'A store from which servers fetch artifacts by name and version.',
        'Environment': 'One complete place where the software runs, for example test, staging or production.',
        'Semantic versioning': 'Version numbers of the form major.minor.patch with a fixed meaning.',
        'Checksum': 'A short value calculated from a file, which changes when the file changes.',
        'Environment variable': 'A named value that a process receives from outside when it starts.',
      },
      lesson: [
        ['One file for all stations', [
          'Some teams build three times: for test, for staging and for production. Between the builds, a library on the internet gets a new version. Production then runs a mixture that nobody has tested.',
          'Build once instead, right after the merge. Store the result in a registry and move this same file from station to station. Promotion then means "install version 1.4.2 there too", and takes seconds. If something fails, version 1.4.1 is still in the store.',
        ]],
        ['What a version number promises', [
          'Semantic versioning gives each part a meaning. A repair raises the last number, 1.9.2 to 1.9.3. A new function that breaks nothing raises the middle one. A change that forces users to adapt raises the first one, and the numbers behind it return to 0.',
          'Scripts often sort versions as text, and the program shows what goes wrong. As text, 1.10.0 stands before 1.9.3, because "1" comes before "9". A script that picks the last entry installs the older version. Compare the parts as numbers.',
        ], { lang: 'python', code: `
versions = ["1.9.3", "1.10.0", "1.2.0"]
as_text = sorted(versions)
as_numbers = sorted(versions, key=lambda v: [int(part) for part in v.split(".")])
print("text:   ", as_text, "newest:", as_text[-1])
print("numbers:", as_numbers, "newest:", as_numbers[-1])
` }],
        ['Is it really the same file?', [
          'The sample packs one program twice. Only the file date differs, and yet the archives are not equal. With a fixed date, owner and order, both archives match byte for byte. Such a build is reproducible: anybody can repeat it and compare.',
          'Then a checksum is stored next to the archive. Somebody adds one line to the file, and the check fails. Note the commit in every artifact as well, so that you can answer "which source code runs there?" without searching.',
        ], { lang: 'bash', code: `
echo 'print("shop 1.4.2")' > app.py
tar -cf a.tar app.py
touch -d "2030-01-01" app.py
tar -cf b.tar app.py
cmp -s a.tar b.tar || echo "same program, different archive"
fixed="--sort=name --mtime=2026-01-01 --owner=0 --group=0 --numeric-owner"
tar $fixed -cf c.tar app.py
touch app.py
tar $fixed -cf d.tar app.py
cmp -s c.tar d.tar && echo "identical archives"
sha256sum c.tar > c.sha256
echo "extra line" >> c.tar
sha256sum -c c.sha256 2> /dev/null || echo "do not install this"
` }],
        ['Settings stay outside', [
          'The same file runs everywhere, but each environment has its own database and port. So the package must not contain these values. The process receives them at the start, usually as environment variables. Here one program runs twice and connects to two databases.',
          'The last line forgets the setting. The program stops at once with a clear message. That is much better than a hidden default, which could connect a test system to the real database.',
        ], { lang: 'bash', code: `
cat > app.py <<'END'
import os, sys
db = os.environ.get("DB_HOST")
if not db:
    sys.exit("DB_HOST is missing")
print("version 1.4.2 connects to", db)
END
DB_HOST=db.staging.example python3 app.py
DB_HOST=db.prod.example python3 app.py
python3 app.py 2>&1 || echo "refused to start"
` }],
        ['How much history do you keep?', [
          'A team builds 12 times a day, and each artifact has 240 MB. After 90 days the store holds 12 x 240 MB x 90 = 259 GB, and somebody pays for it. Most of these builds never went anywhere.',
          'A simple rule helps. Keep every build for 14 days, which needs 40 GB, and keep everything that ever ran in production for a year or longer. Never delete a version that is still running somewhere. The day on which you need it again is a bad day.',
        ]],
      ],
      example: 'Production shows a fault that nobody can repeat on staging. The checksums differ, because a release script had built the package again, with a newer library from the same morning.',
      resources: {
        'twelve-factor': 'Read the pages on config and on build, release, run, and check one of your programs against them.',
      },
      exercises: [
        ['Let your pipeline from the last module build one archive after the tests. Put the version and the commit into the file name, and store it with a checksum.', 'You can download the archive from the run, and "sha256sum -c" accepts it.', 'The variable GITHUB_SHA contains the commit.'],
        ['Take a small program with a fixed database name or port in the code. Move the setting into an environment variable, and stop with a message if it is missing.', 'You run the same file twice at the same time on two ports.'],
        ['Decide the next version for five changes: a corrected calculation, a new optional field, a removed field, a faster query, a renamed address of the API. Start from 2.3.1 each time.', '2.3.2, 2.4.0, 3.0.0, 2.3.2, 3.0.0.'],
      ],
      tools: ['git', 'python'],
      otherTools: ['tar', 'sha256sum'],
      skills: ['Artifact management', 'Versioning', 'Configuration management'],
      quiz: [
        { q: 'Version 3.7.4 is installed. You remove a field from the API that customers use. What is the next version?', a: ['4.0.0', '3.8.0', '3.7.5'], why: 'Customers must change their programs, so it is a breaking change. The first number rises and the others return to 0.' },
        { q: 'A pipeline builds 20 artifacts per day with 150 MB each and keeps them for 30 days. How many GB does it store (1 GB = 1,000 MB)?', n: 90, calc: '20 * 150 * 30 / 1000', unit: 'GB', why: '20 x 150 MB = 3,000 MB per day. Times 30 days gives 90 GB.' },
        { q: 'Staging works, and production fails with the "same" version. How do you find out quickest whether both run the same file?', a: ['Compare the checksums of the two installed artifacts', 'Compare the version numbers that both programs print', 'Build the version again and see whether it works'], why: 'Two different builds can carry the same version number. The checksum depends on the content. A new build adds a third variant.' },
        { q: 'What does this print?', lang: 'python', code: `print(max(["2.9", "2.10", "2.1"]))`, prints: true, a: ['2.9', '2.10', '2.1'], why: 'Text is compared sign by sign, and "9" is larger than "1". As versions, 2.10 would be the newest.' },
        { q: 'A program uses a built-in default database if the setting is missing. Why is this dangerous?', a: ['A forgotten setting stays unnoticed, and data may land in the wrong database', 'Default values make a program slower at every start, because it has to compare them', 'The checksum of the artifact changes in each environment'], why: 'A program that refuses to start is repaired in a minute. A program that writes to the wrong place may be noticed after days.' },
      ],
      projects: ['refusing-pipeline'],
      completion: ['Your pipeline builds exactly one artifact per merge, with version and checksum', 'The same artifact runs with two different settings', 'You scored at least 70% in the assessment'],
      bridge: 'An archive still needs the right Python, the right libraries and the right folders on the server, and a container packs all of these too.',
      replaces: ['devops-m4'],
    },
    {
      key: 'containers',
      title: 'Put a program and its surroundings into a container',
      why: 'Containers are the standard package of modern operations: what runs on your PC runs in the same way on the server.',
      hours: 8,
      after: ['artifacts'],
      objectives: ['Explain the difference between a container, an image and a virtual machine', 'Write a Dockerfile and run the result', 'Say where data goes when a container is removed', 'Limit memory and processor time, and stop a container cleanly'],
      topics: ['Images and containers', 'Dockerfile', 'Ports', 'Volumes', 'Limits and signals'],
      terms: {
        'Image': 'A read-only package with a program and all files that it needs.',
        'Container': 'A running process that sees only the files and network of its image.',
        'Dockerfile': 'A text file with the steps that build an image.',
        'Layer': 'The file changes of one build step; an image is a stack of layers.',
        'Kernel': 'The core of the operating system, which controls memory, processor and devices.',
        'Volume': 'A storage place outside the container that survives its removal.',
        'Port mapping': 'The rule that connects a port of the host with a port in the container.',
      },
      lesson: [
        ['A process with a narrow view', [
          'A virtual machine contains a complete operating system with its own kernel. A container does not. It is an ordinary process on the host, and Linux restricts its view. Namespaces give it its own list of processes, files and network. Control groups limit how much memory and processor time it gets.',
          'So a container starts in less than a second. The price is the shared kernel. The walls are thinner than those of a virtual machine, and a Linux container needs a Linux kernel. On Windows and macOS, Docker Desktop quietly runs a small Linux machine for this.',
        ]],
        ['From Dockerfile to running service', [
          'Each line of the Dockerfile adds something. FROM takes a ready image with Python. COPY brings your files, RUN executes a command during the build, and CMD names the program that starts later. EXPOSE is only a note for the reader. It opens nothing.',
          '"docker build -t shop:1.4.2 ." creates the image. "docker run -d -p 8080:8000 --name shop shop:1.4.2" starts it. Read the ports from left to right: 8080 on your PC leads to 8000 in the container. If the page stays empty, check that the program listens on 0.0.0.0. Inside a container, 127.0.0.1 means only the container itself.',
        ], { lang: 'dockerfile', code: `
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
EXPOSE 8000
CMD ["python", "app.py"]
` }],
        ['Layers, and why your data vanished', [
          'All containers of an image share its read-only layers. Each container gets one thin layer on top for its own changes. A Python ChainMap behaves in the same way: it looks from top to bottom, and it writes only into the top one.',
          'The container changes a setting and saves an order. The image still has the old setting. When you remove the container, its top layer goes with it, and a new container knows nothing about the order. Data that must stay belongs into a volume, for example "-v shop-data:/data".',
        ], { lang: 'python', code: `
from collections import ChainMap
base = {"/bin/python": "3.12", "/etc/app.conf": "debug=off"}
app = {"/app/app.py": "version 1.4.2"}
container = ChainMap({}, app, base)              # {} is the writable layer
container["/etc/app.conf"] = "debug=on"
container["/data/order-1"] = "2 cables"
print("container sees:", container["/etc/app.conf"])
print("image keeps:   ", base["/etc/app.conf"])
new = ChainMap({}, app, base)                    # removed and started again
print("order after a new start:", new.get("/data/order-1"))
` }],
        ['Limits protect the neighbours', [
          'Without limits, one container with a memory leak can take all the memory of the host. Linux then kills some process, perhaps the database next to it. "--memory 300m --cpus 0.5" sets walls. A process that needs more than 300 MB is killed, and "docker ps -a" shows exit code 137, which you know from the services module.',
          'Plan with these numbers. A server with 8 GB, of which 1.5 GB belong to the system, has room for 6,500 / 300 = 21 such containers.',
        ]],
        ['Start one program, and stop it well', [
          'The program from CMD has the process number 1 in its container. "docker stop" sends it SIGTERM, waits 10 seconds and then uses SIGKILL. Write CMD with square brackets, as above. Without them, a shell becomes number 1, and it may not pass the signal on. The container then needs the full 10 seconds at each stop and loses its running work.',
          'Run one service per container, and let it write its log to the normal output. "docker logs shop" shows it. Need a look inside? "docker exec -it shop sh" opens a shell. Never repair something there by hand, because the next start forgets it.',
        ]],
      ],
      example: 'Two services on one server need different versions of the same library. For two years nobody dared to update either of them. In two images, each one brings its own version, and the question disappears.',
      resources: {
        'docker-docs': 'Follow the introduction up to your own first image, and read the page about volumes.',
      },
      exercises: [
        ['Write a Dockerfile for a small web program of yours, build it and open the page through port 8080.', '"docker ps" shows the mapping 0.0.0.0:8080->8000/tcp, and the browser shows your page.'],
        ['Save a file inside the container, remove the container with "docker rm -f", and start a new one. Repeat it with a volume.', 'The file is gone the first time and still there the second time.', 'Create it with "docker exec shop sh -c \'echo hello > /data/note\'".'],
        ['Limit a container to 100 MB and let a Python program fill a list until it dies.', '"docker inspect" shows OOMKilled true and exit code 137.', 'bytearray(10_000_000) takes about 10 MB each time.'],
        ['Measure "time docker stop" for a program that handles SIGTERM and for one that ignores it.', 'The first stops at once, the second takes about 10 seconds.'],
      ],
      tools: ['docker-desktop', 'python', 'vscode'],
      otherTools: ['Docker Engine on Linux'],
      skills: ['Docker', 'Container operation', 'Resource limits'],
      quiz: [
        { q: 'You start "docker run -p 9000:80 web". Which address opens the page on your PC?', a: ['localhost:9000', 'localhost:80', 'localhost:9080'], why: 'The left number belongs to the host, the right one to the container. Port 80 on your PC is not touched.' },
        { q: 'A database runs in a container without a volume. You replace it with a newer image. What happens to the data?', a: ['It is lost with the writable layer of the old container', 'It moves to the new container, because both have the same name', 'It is stored in the image, so the new version still has it'], why: 'Data lives in the thin layer of the container that you removed. Images never change at run time. Use a volume before the first real entry.' },
        { q: 'A server has 16 GB of memory. The system needs 2 GB. How many containers with a limit of 512 MB fit, if you use 1 GB = 1,024 MB?', n: 28, calc: '(16 - 2) * 1024 // 512', why: '14 GB = 14,336 MB, and 14,336 / 512 = 28. In practice, leave some room for peaks and for updates.' },
        { q: 'A container answers inside with curl, but not through the mapped port. What is the most likely cause?', a: ['The program listens on 127.0.0.1 in the container and not on 0.0.0.0', 'The Dockerfile contains no EXPOSE line, so Docker blocks the port', 'The image is too large for port mapping'], why: '127.0.0.1 accepts only visitors from the same container. EXPOSE is only documentation, so -p works without it.' },
        { q: 'Why does a container start much faster than a virtual machine?', a: ['It uses the running kernel of the host and only starts a process', 'It keeps the whole operating system in memory all the time, ready to be copied', 'Its files are compressed, so there is less to read'], why: 'No operating system has to boot. The other side is that all containers depend on the same kernel.' },
      ],
      projects: ['three-part-stack'],
      completion: ['Your own service runs from an image that you built', 'You can say for every file in the container whether it survives a new start', 'You scored at least 70% in the assessment'],
      bridge: 'The first image works, but it is probably large, slow to build and runs as root, so you improve all three next.',
      replaces: ['devops-m3'],
    },
    {
      key: 'image-build',
      title: 'Make images small, quick to build and safe',
      why: 'An image is built hundreds of times and copied to many servers, and each needless file in it costs time and can contain a weakness.',
      hours: 7,
      after: ['containers'],
      objectives: ['Order the steps of a Dockerfile so that the cache helps', 'Use two stages to leave build tools behind', 'Explain why a deleted file is still in the image', 'Run without root and let a scanner decide about a release'],
      topics: ['Build cache', 'Multi-stage builds', 'Layers and secrets', 'Running without root', 'Scanning and digests'],
      terms: {
        'Build cache': 'Finished layers that Docker uses again when nothing in front of them changed.',
        'Multi-stage build': 'A Dockerfile with several FROM lines, in which only the last stage becomes the image.',
        'Base image': 'The image on which yours is built, named after FROM.',
        'Digest': 'The checksum of an image, which names exactly one content.',
        'Image tag': 'A readable name such as 3.12-slim that can point to another image tomorrow.',
        'CVE': 'A public number for one known weakness in a program.',
      },
      lesson: [
        ['The order decides the waiting time', [
          'Docker goes through the steps from the top. A step whose input did not change comes from the cache. After the first changed step, everything behind it runs again. Your code changes many times a day, and the list of libraries perhaps once a week.',
          'The program compares two orders after a change in the code. If all files are copied first, the installation of 80 seconds runs again. If only requirements.txt is copied first, the installation stays in the cache, and the build takes 5 seconds. Same steps, other order.',
        ], { lang: 'python', code: `
def rebuild(steps, changed):
    seconds, dirty = 0, False
    for _, cost, inputs in steps:
        dirty = dirty or changed in inputs
        seconds += cost if dirty else 0
    return seconds
all_first = [("COPY . .", 2, ["code", "libraries"]), ("pip install", 80, []),
             ("prepare files", 3, [])]
list_first = [("COPY requirements.txt", 1, ["libraries"]), ("pip install", 80, []),
              ("COPY . .", 2, ["code", "libraries"]), ("prepare files", 3, [])]
print("everything first:  ", rebuild(all_first, "code"), "s")
print("library list first:", rebuild(list_first, "code"), "s")
` }],
        ['Leave the workshop behind', [
          'To build a Go program you need a compiler and many libraries. To run it you need one file. This Dockerfile has two stages. The first one compiles. The second one starts from an almost empty base and takes only the finished program.',
          'The Go image has several hundred megabytes, and the result often has less than 30. There is no shell and no package manager in it, so an intruder finds no tools. For Python the same idea works with a virtual environment that you copy into a slim image.',
        ], { lang: 'dockerfile', code: `
FROM golang:1.24 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /shop ./cmd/shop

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /shop /shop
USER nonroot
ENTRYPOINT ["/shop"]
` }],
        ['Deleted is not gone', [
          'Each step adds a layer, and a later layer can only hide a file from an earlier one. In the sample, the third step deletes the archive of 300 MB. The container does not show it any more, but everybody who downloads the image still downloads it. Download, unpack and delete within one RUN line.',
          'The same applies to passwords. A key that you copy and then delete can be read from the lower layer. Use a build secret for this, or do that work in the first stage. A .dockerignore file keeps .git and .env out from the beginning.',
        ], { lang: 'python', code: `
steps = [("base image", 120, 120), ("download archive", 300, 300),
         ("unpack, delete archive", 90, -210)]       # MB added, change of visible MB
stored = sum(added for _, added, _ in steps)
visible = sum(change for _, _, change in steps)
print(f"visible in the container: {visible} MB")
print(f"stored and downloaded:    {stored} MB")
print(f"with one RUN line:        {120 + 90} MB")
` }],
        ['Take away what it does not need', [
          'By default, the process in a container is root. If it breaks out through a hole in the kernel, it is root on the host. Add a line such as "USER 10001" to the Dockerfile. The program then cannot use ports below 1024 on some systems, so choose 8000.',
          'At the start you can take away more: "docker run --read-only --cap-drop ALL --security-opt no-new-privileges". Try it with your service. If it needs to write temporary files, give it only that place with "--tmpfs /tmp".',
        ]],
        ['Scan, decide, rebuild', [
          'Trivy compares the packages in an image with lists of known weaknesses. The raw list is long. A useful gate asks two questions: is it serious, and is there a repair? The sample stops the release because of one entry. The critical one without a repair becomes a task, not a red light for weeks.',
          'New weaknesses appear in old images, so rebuild every week even without a change. Name the base image by its digest and let a bot propose new ones. A tag can move over night. A digest cannot.',
        ], { lang: 'python', code: `
findings = [  # package, severity, version with the repair
    ("libssl", "HIGH", "3.0.15"), ("zlib", "CRITICAL", None),
    ("tar", "LOW", "1.35"), ("perl-base", "MEDIUM", None),
]
serious = [f for f in findings if f[1] in ("HIGH", "CRITICAL")]
block = [name for name, _, fixed in serious if fixed]
watch = [name for name, _, fixed in serious if not fixed]
print("block the release:", block)
print("write a task:     ", watch)
print("exit code", 1 if block else 0)
` }],
      ],
      example: 'A shop scales up on a sale day. New servers need four minutes, because each one first downloads an image of 2.1 GB. After a change to two stages the image has 140 MB, and the servers help after 40 seconds.',
      resources: {
        'docker-docs': 'Read the pages on build best practices, on multi-stage builds and on build secrets.',
        'trivy': 'Follow the first example and scan an image of your own. Then find the option that sets the exit code.',
      },
      exercises: [
        ['Build your image from the last module three times: unchanged, after a change in the code, and after a change in requirements.txt. Note the times.', 'The first build is almost instant, the second takes a few seconds, and only the third installs the libraries.', 'Lines with CACHED show which steps were skipped.'],
        ['Reduce your image by at least 40%. Use a slim base, two stages and a .dockerignore file.', '"docker images" shows both sizes, and the service still passes its tests.', '"docker history shop:1.4.2" shows the size of each layer.'],
        ['Run the container without root, read-only and without capabilities.', '"docker exec shop id" shows a number that is not 0, and writing to /app fails. If your image has no shell tools, check the user with "docker inspect".'],
        ['Scan your image and a base image that is two years old. Compare the number of HIGH and CRITICAL findings with a repair.', 'The old image has clearly more, although nobody touched it.'],
      ],
      tools: ['docker-desktop', 'python'],
      otherTools: ['Trivy'],
      skills: ['Image optimization', 'Container security', 'Vulnerability scanning'],
      quiz: [
        { q: 'An image has a base of 80 MB. One RUN line downloads 200 MB of build tools, the next compiles a program of 15 MB, and the last deletes the tools. How large is the image in MB?', n: 295, calc: '80 + 200 + 15', unit: 'MB', why: 'The last layer only hides the tools. 80 + 200 + 15 = 295 MB. With two stages it would be 95 MB.' },
        { q: 'Every small change in the code leads to a new installation of all libraries. What do you change?', a: ['Copy the list of libraries and install them before copying the code', 'Put the installation at the end, because the last steps are always cached', 'Use a larger base image that contains more libraries'], why: 'Everything behind the first changed step runs again. The rarely changed step must stand in front of the often changed one.' },
        { q: 'You copied a private key into an image by mistake and deleted it in the next line. The image is already public. What now?', a: ['Treat the key as stolen: replace it, then build a clean image', 'Nothing, because the key is not visible in the running container', 'Delete the tag from the registry and use the same key again'], why: 'Anyone can unpack the lower layer, and somebody may have downloaded it already. Only a new key helps.' },
        { q: 'What is the advantage of naming a base image by its digest?', a: ['You get exactly the same content in every build, until you change it yourself', 'You always get the newest version of the base image, with all repairs already included', 'The download is smaller, because a digest is shorter'], why: 'A tag such as "latest" may point to something else tomorrow. The other side is that you must update the digest regularly.' },
        { q: 'A scanner reports 212 findings, and the team has switched it off. What do you suggest?', a: ['Block only serious findings that have a repair, and shrink the base image', 'Leave it off, because containers are separated from the host and cannot do harm', 'Block every finding, so that nobody can ignore security'], why: 'A gate that is always red gets bypassed. Fewer packages remove most findings, and a clear limit makes the rest manageable.' },
      ],
      projects: ['three-part-stack', 'refusing-pipeline'],
      completion: ['Your image is at least 40% smaller than the first version', 'It runs without root, and the pipeline scans it', 'You scored at least 70% in the assessment'],
      bridge: 'One good container is ready, but a real application also has a database and a proxy, and they must find each other.',
      replaces: ['devops-m3'],
    },
    {
      key: 'compose',
      title: 'Start a whole application with one command',
      why: 'A new colleague should work after ten minutes and not after two days of installing, and Compose describes the complete setup in one file.',
      hours: 7,
      after: ['image-build'],
      objectives: ['Describe several containers, their network and their data in one file', 'Tell a started service from a ready one', 'Let a program wait for its database with growing pauses', 'Put a reverse proxy in front, and say when Compose is no longer enough'],
      topics: ['Compose files', 'Service names', 'Health checks', 'Retry with pauses', 'Reverse proxy', 'Volumes and backup'],
      terms: {
        'Compose file': 'A YAML file that describes several containers which belong together.',
        'YAML': 'A text format in which indentation shows what belongs to what.',
        'Health check': 'A command that tells whether a service can really work.',
        'Backoff': 'Waiting longer after each failed attempt.',
        'Jitter': 'A small random part in a waiting time, so that not everybody comes at once.',
        'Upstream': 'The program behind a proxy that does the real work.',
      },
      lesson: [
        ['Three services, one file', [
          'This file describes a proxy, an API and a database. "docker compose up -d" creates a private network and starts all three. Each service is reachable under its name. The API connects to the host "db", and you never write an address.',
          'The restart line brings a crashed container back, also after a restart of the machine. Only the proxy publishes a port. The database stays invisible from outside, which is the easiest protection there is. The password comes from an .env file next to it, and this file belongs into .gitignore.',
        ], { lang: 'yaml', code: `
services:
  proxy:
    image: nginx:1.28
    ports: ["8080:80"]
    volumes: ["./nginx.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on: [api]
    restart: unless-stopped
  api:
    build: .
    restart: unless-stopped
    environment:
      DATABASE_URL: postgresql://shop:\${DB_PASSWORD}@db:5432/shop
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:17
    restart: unless-stopped
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes: ["db-data:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shop"]
      interval: 5s
      retries: 10
volumes:
  db-data:
` }],
        ['Started does not mean ready', [
          'A database process exists after a second, but at the first start it still creates its files for a while. An API that connects too early gets "connection refused" and dies. The health check asks "pg_isready" every 5 seconds, and "service_healthy" holds the API back until the answer is yes.',
          'This helps only at the start. If the database restarts at noon, nobody holds the API back. So the program itself must be able to wait.',
        ]],
        ['Wait longer after each failure', [
          'The usual method doubles the pause: 0.5 s, 1 s, 2 s, 4 s, up to a maximum. The sample database is ready after 6 seconds, and the fifth attempt succeeds at 7.5 s. Quick at first, patient later.',
          'If 50 copies of the API all wait exactly 4 seconds, they hit the database at the same moment and knock it over again. Real programs therefore use a random time between zero and the calculated pause. This is called jitter. And set an end: after some minutes, give up with a clear error.',
        ], { lang: 'python', code: `
def connect(now):
    if now < 6.0:                     # the database needs 6 s to start
        raise ConnectionError
    return "connected"
now, pause = 0.0, 0.5                 # a simulated clock, so nobody has to wait
for attempt in range(1, 9):
    try:
        print(f"{now:4.1f} s  attempt {attempt}: {connect(now)}")
        break
    except ConnectionError:
        print(f"{now:4.1f} s  attempt {attempt}: failed, wait {pause} s")
        now += pause                  # real code: a random part of the pause
        pause = min(pause * 2, 8)
` }],
        ['One door for all visitors', [
          'NGINX receives every request on port 80 and passes it to "api". It can also handle encryption, large uploads and several copies of the API. The two header lines tell the API who the visitor was. Otherwise every request seems to come from the proxy.',
          'A trap from practice: NGINX looks up the name "api" when it starts. If you create the API container again, it can get another address, and the proxy answers 502. "docker compose restart proxy" repairs it.',
        ], { lang: 'nginx', code: `
server {
    listen 80;
    location / {
        proxy_pass http://api:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 10s;
    }
}
` }],
        ['What Compose does not do', [
          '"docker compose down" removes the containers and keeps the volume. With "-v" it deletes your data as well. Make a backup first: "docker compose exec -T db pg_dump -U shop shop > shop.sql". Load it into an empty database to check it.',
          'Compose works on one machine. If this machine fails, everything fails. An update also stops a service for a moment. For an internal tool with 50 users, this is perfectly fine. When you need several machines or updates without a gap, you need an orchestrator such as Kubernetes.',
        ]],
      ],
      example: 'A new developer types two commands and sees the shop with test data after six minutes. The old guide had 14 pages, and step 9 had been wrong for a year.',
      resources: {
        'docker-docs': 'Read the Compose quickstart and the page about the order of starting services.',
      },
      exercises: [
        ['Start the three services of this lesson with your own API. Save an entry, run "down" and "up", and read the entry again.', 'The entry is still there, and "docker compose ps" shows the database as healthy.'],
        ['Stop only the database for one minute while you send a request every second. Improve the API until it recovers without a restart.', 'Requests fail during the minute and succeed again within 10 seconds after the database is back.', '"docker compose stop db" and "docker compose start db" do this.'],
        ['Write a backup with pg_dump, delete the volume, and restore everything.', 'The number of rows in each table is the same as before.'],
      ],
      tools: ['docker-desktop', 'postgresql', 'python'],
      otherTools: ['Docker Compose', 'NGINX'],
      skills: ['Docker Compose', 'Reverse proxy', 'Resilient start'],
      quiz: [
        { q: 'A program waits 1 s after the first failure and doubles the pause each time. How many seconds have passed when the sixth attempt starts, if an attempt itself takes no time?', n: 31, calc: '1 + 2 + 4 + 8 + 16', unit: 's', why: 'Five pauses lie before the sixth attempt: 1 + 2 + 4 + 8 + 16 = 31.' },
        { q: 'The API container must reach the database container in the same Compose project. Which address do you write?', a: ['db:5432, the service name with the port in the container', 'localhost:5432, because both run on the same machine', '0.0.0.0:5432, because this address reaches every container'], why: 'In the API container, localhost means the API container itself. Compose provides a DNS entry for each service name.' },
        { q: 'A colleague runs "docker compose down -v" on the test server to restart it cleanly. What is lost?', a: ['The volumes, and with them the content of the database', 'Only the log output of the containers', 'The images, which must be built again'], why: 'The option -v removes the volumes of the project. Without it the data survives.' },
        { q: 'After a power cut, 80 clients try to reconnect in the same second, again and again, and the server fails each time. What helps?', a: ['Growing pauses with a random part, so that the attempts spread out', 'A fixed pause of 5 seconds for all clients, so that the server can rest', 'More attempts per second until one succeeds'], why: 'With a fixed pause all 80 come back together after 5 seconds. Only a random part spreads them.' },
        { q: 'Which of these is a good reason to move from Compose to Kubernetes?', a: ['The service must survive the failure of a whole machine', 'The application has more than two containers', 'The team wants to use YAML files'], why: 'Compose handles many containers well, but only on one machine. More machines need something that distributes the work.' },
      ],
      projects: ['three-part-stack'],
      completion: ['A stranger starts your application with one command', 'You restored a database from a backup', 'You scored at least 70% in the assessment'],
      bridge: 'The application is described in a file now, while the server beneath it is still made by hand, so that comes next.',
      replaces: ['devops-m3'],
    },
  ],
  projects: [
    {
      key: 'refusing-pipeline', title: 'Build a pipeline that refuses bad changes', hours: 16,
      problem: 'A pipeline that has never said no proves nothing. You build one for a small web service, and then attack it with twelve bad changes to see which ones get through.',
      useCase: 'Teams rely on such a pipeline when they deploy several times a day without a separate test department.',
      skills: ['Continuous integration', 'Test design', 'Artifact management'], tools: ['git', 'python', 'docker-desktop'], otherTools: ['GitHub Actions', 'pytest', 'Ruff', 'Trivy'],
      materials: 'A small web service of your own with at least three addresses and a database, for example a list of tools that people can borrow. A public repository, in which standard runners cost nothing at the time of writing. Check the current rules of your provider.',
      requires: ['continuous-integration', 'artifacts', 'containers', 'image-build'],
      steps: [
        ['Write the service with tests', 'Write at least 15 unit tests and 3 tests that use a real database in a container. All of them must run with one command on your PC.'],
        ['Build the fast part', 'Create a job for linter and unit tests that answers within 2 minutes. Mark it as a required check of the main branch.'],
        ['Add the slow part', 'Create jobs for the image, for the database tests and for the scan. Run them in parallel where possible, and stay below 8 minutes in total.'],
        ['Publish one artifact', 'After a merge, push one image to a registry. Its tag contains the commit, and the version appears at the address /version of the service.'],
        ['Write twelve attacks', 'Prepare 12 branches with one fault each: wrong calculation, deleted test, unused import, broken Dockerfile, old library with a known weakness, missing setting, secret in the code, slow query, and four of your own.'],
        ['Count the escapes', 'Open a pull request for each branch. Record which job stopped it and after how many minutes. Expect that some get through.'],
        ['Close three holes', 'Choose three faults that escaped and add a check for each one. Explain which faults a pipeline cannot find at all.'],
        ['Measure the noise', 'Start the unchanged pipeline 20 times. Every red run is a false alarm, so find its reason and remove it.'],
      ],
      deliverables: ['A repository with service, tests and workflow', 'A table with the 12 attacks, the job that stopped them, and the time', 'An image in a registry that shows its commit at /version', 'A page about the faults that still get through'],
      expected: 'The table shows 9 or more of 12 attacks stopped, most of them within 2 minutes. Twenty runs without a change are all green. The image at the end can be traced to one commit.',
      rubric: [
        ['Protection', 30, 'At least 9 of the 12 attacks are stopped, and none of the stopped ones can be merged'],
        ['Speed', 20, 'First answer within 2 minutes, complete result within 8 minutes, both shown in the run list'],
        ['Reliability', 15, '20 of 20 runs without a change are green'],
        ['Traceable artifact', 20, 'One image per merge, and /version names the commit from which it was built'],
        ['Honest analysis', 15, 'The page names faults that no check finds, and suggests how else to notice them'],
      ],
      mistakes: ['Marking no check as required. Then the red cross is decoration, so try to merge a broken branch', 'Building the image a second time for the release. Move the tested image instead', 'Writing attacks after the checks, so that all of them are caught. Write them down first'],
      extensions: ['Measure how much of the code your tests execute, and find a fault in a part that counts as covered', 'Run the same commands with a second CI provider and note what had to change'],
      documentation: 'The README shows the jobs as a drawing with minutes and explains how to run every check on your own PC.',
      portfolio: 'Show the table of attacks. Few beginners can say what their pipeline does not find.',
      interview: 'Talk about one attack that got through, why it did, and what the new check costs in minutes.',
    },
    {
      key: 'three-part-stack', title: 'Package an application that a stranger starts in five minutes', hours: 18,
      problem: 'Many projects run only on the PC of their author. You package an application with proxy, API and database so well that a stranger starts it with one command, and that it survives a set of planned failures.',
      useCase: 'Small companies run internal tools in this way, and development teams use it to give everybody the same surroundings.',
      skills: ['Docker', 'Docker Compose', 'Container security', 'Backup and restore'], tools: ['docker-desktop', 'postgresql', 'git'], otherTools: ['NGINX', 'Trivy'],
      materials: 'An open source web application without containers, or your own service from the pipeline project. It needs a database with at least 10,000 rows of invented data, which you create with a script. 8 GB of free disk is enough.',
      requires: ['containers', 'image-build', 'compose'],
      steps: [
        ['Write the images', 'Build the image of the API in two stages, without root, below 200 MB. Note size and build time of your first and of your last version.'],
        ['Join the services', 'Describe proxy, API and database in one Compose file. Only the proxy has a published port. Every service has a memory limit and a health check.'],
        ['Fill it with data', 'Write a script that creates 10,000 rows with a fixed random seed. Running it twice must not create 20,000.'],
        ['Survive six failures', 'Test these cases while a script sends 5 requests per second: kill the API, kill the database, restart the proxy, fill the memory of the API, remove all containers, restart the machine. Note the failed requests and the seconds until recovery.'],
        ['Back up and restore', 'Write two scripts, one for a backup and one for a restore into an empty volume. Compare the row counts of all tables automatically.'],
        ['Harden it', 'Make the file system of the API read-only and drop its capabilities. Scan all three images and handle serious findings that have a repair.'],
        ['Let a stranger try', 'Give the repository to somebody who has only Docker installed. Watch without helping, and note each place where the person stops. Repair these places.'],
      ],
      deliverables: ['A repository with Dockerfiles, Compose file, scripts and README', 'A table with six failures, failed requests and recovery times', 'A log of a restore with equal row counts', 'Notes from the test with a stranger'],
      expected: 'The stranger sees the application in less than five minutes. The service recovers from each of the six failures without a hand, typically within 5 to 30 seconds. The image has less than 200 MB, often a third of the first version.',
      rubric: [
        ['Start by a stranger', 25, 'One command, under five minutes, without a question to the author'],
        ['Recovery', 30, 'All six failures are measured, and the service recovers from each one without manual work'],
        ['Images', 20, 'Below 200 MB, no root, read-only, and no serious finding with an available repair'],
        ['Data safety', 25, 'The restore into an empty volume was carried out, and the counts of all tables agree'],
      ],
      mistakes: ['Putting the .env file with passwords into Git. Commit an example file with invented values instead', 'Testing a crash with "docker kill". Docker takes this as your own wish and does not start the container again, so let the program itself crash', 'Publishing the database port "for a moment". Use "docker compose exec db psql" instead'],
      extensions: ['Run three copies of the API behind the proxy, and measure how many requests fail while you stop one', 'Build the image for a second processor type, for example for a Raspberry Pi'],
      documentation: 'The README has three parts: start in one command, settings with their meaning, and what to do if something fails.',
      portfolio: 'Show the table of failures with the times. It says more than a list of tools.',
      interview: 'Explain which failure took longest to recover from, what you changed, and why this setup would still not survive the loss of the machine.',
    },
  ],
};
