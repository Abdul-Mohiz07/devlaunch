export default {
  goal: 'Lead the reaction to a failure, prove where your software comes from, survive the loss of everything, and offer all this to other teams as a platform with a known price.',
  modules: [
    {
      key: 'incident-response',
      title: 'Lead an incident from the alarm to the review',
      why: 'In a serious failure, unclear roles often cost more time than the technical fault itself.',
      hours: 8,
      after: ['service-levels', 'deployment-strategies'],
      objectives: ['Declare an incident and give out roles', 'Reduce the damage before you know the cause', 'Calculate the times of an incident and find the longest part', 'Write a review that leads to real changes', 'Judge the load of on-call duty with numbers'],
      topics: ['Roles', 'Severity', 'Mitigation first', 'Timeline', 'Review without blame', 'On-call load'],
      terms: {
        'Incident': 'An event that harms users or will soon do so, and needs a coordinated reaction.',
        'Severity': 'A level that says how bad an incident is and who must be called.',
        'Incident commander': 'The person who leads the reaction and decides, but does not repair.',
        'Mitigation': 'An action that ends the harm for users, even if the cause remains.',
        'Postmortem': 'A written review after an incident, with timeline, causes and tasks.',
        'On-call': 'Being reachable at agreed times to react to alarms.',
      },
      lesson: [
        ['Three roles in the first five minutes', [
          'Six engineers join a call, all search, and two of them restart the same database at the same time. This happens without roles. So name three. The commander leads, decides and keeps the overview. One or more people repair, and only they touch the system. One person informs customers and managers at fixed times.',
          'In a small team one person may hold two roles, but say it aloud. Declare an incident early. Calling one off after ten minutes is cheap. Agree on severity levels beforehand, for example: level 1 means that customers cannot pay, and everybody is called.',
        ]],
        ['Stop the bleeding, then look for the cause', [
          'The first question is not "why?" but "what changed?". In this protocol a release went out nine minutes before the alarm. The commander takes it back at once, although nobody understands the fault yet. Users are fine at 14:31. The cause is found on the next day.',
          'Other quick measures are: switch off a feature flag, move traffic away, add capacity, or show a simple page. Write each action into the channel with the time before you do it. This protects against double work, and the timeline writes itself.',
        ], { lang: 'text', code: `
14:03  release 1.8.0 reaches all pods
14:12  alarm: PayBudgetBurnsFast, 31% of payments fail
14:16  Bilal takes the call, declares level 1, Sana is commander
14:19  Sana: release 1.8.0 is the only change today, we go back now
14:20  Omar: rollback started
14:24  Hina: status page updated, next message at 14:45
14:31  error rate below 0.1%, Sana: we watch for 20 minutes
14:52  incident closed, review on Thursday, owner Bilal
` }],
        ['Where did the time go?', [
          'The program splits the 28 minutes of harm. The alarm needed 9 minutes, and the repair 11. A second look helps more than the sum: with a burn rate alarm on a shorter window, or a canary, the first part would shrink most.',
          'The harm also has a price. With 200 payments per minute and 31% failures, 1,736 payments failed. Compare this with the error budget of the month. A service with 8 million payments and a target of 99.9% may lose 8,000, so this one incident used 22%.',
        ], { lang: 'python', code: `
def minutes(text):
    hours, mins = text.split(":")
    return int(hours) * 60 + int(mins)
times = [("fault begins", "14:03"), ("alarm", "14:12"), ("person reacts", "14:16"),
         ("measure chosen", "14:20"), ("users are fine", "14:31")]
for (_, before), (name, now) in zip(times, times[1:]):
    print(f"until {name:15}{minutes(now) - minutes(before):3} min")
harm = minutes(times[-1][1]) - minutes(times[0][1])
failed = harm * 200 * 0.31
print(f"{harm} min of harm, {failed:.0f} failed payments,"
      f" {failed / 8000:.0%} of the budget")
` }],
        ['A review that changes something', [
          '"Human error" ends the thinking too early. Bilal released a version with a wrong setting. Why did the test not notice it? Why did it reach all pods at once? Why did the alarm take nine minutes? Usually several weak points had to come together, and each one is a chance.',
          'Good tasks are concrete: "The pipeline checks the setting against staging, owner Omar, until 12 May". "Be more careful" is not a task. Choose the three with the largest effect and finish them. Publish the review inside the company, so that other teams learn from it.',
        ]],
        ['Nobody can be on duty for ever', [
          'Count the calls. The sample shows one week. Of 14 calls, 5 needed an action, and 6 came at night. Many teams aim for no more than about two real incidents per shift, because each one needs time for care and for a review.',
          'Every call without an action is a fault in the alarm. Change its limit, turn it into a ticket, or delete it. A team that cannot sleep makes mistakes, and then its best people leave.',
        ], { lang: 'python', code: `
calls = [  # alarm, calls in the week, needed an action, at night
    ("disk above 80%", 6, 0, 3), ("payments fail", 2, 2, 1),
    ("pod restarted", 3, 0, 2), ("certificate", 1, 1, 0), ("queue grows", 2, 2, 0),
]
total = sum(c[1] for c in calls)
useful = sum(c[2] for c in calls)
print(f"{useful} of {total} calls were useful ({useful / total:.0%}),"
      f" {sum(c[3] for c in calls)} at night")
for name, count, acted, _ in calls:
    if acted == 0:
        print(f"change or delete: {name} ({count} calls)")
` }],
      ],
      example: 'During a failure, a manager asks every five minutes how long it will take. The communicator promises a message every 20 minutes, also without news, and the repair team can finally work in peace.',
      resources: {
        'google-sre-workbook': 'Read the parts on incident response and on the culture of postmortems, and compare their example with your own review.',
      },
      exercises: [
        ['Play an incident with three people. One causes a fault in your practice cluster, the others take the roles. Write the protocol live.', 'Afterwards you can calculate four time spans from the protocol, without asking anybody.', 'The person who caused the fault answers questions of "customers".'],
        ['Write a review of this game with timeline, effect in numbers, at least three contributing causes, and three tasks with owner and date.', 'No sentence blames a person, and each task can be checked with yes or no.'],
        ['List all alarms of your project. Write behind each one what a person must do, and delete those without an answer.', 'Each remaining alarm has a runbook with a first command.'],
      ],
      tools: ['python', 'git'],
      otherTools: ['A chat channel', 'A status page'],
      skills: ['Incident command', 'Postmortems', 'On-call design'],
      quiz: [
        { q: 'Errors start at 09:05, the alarm fires at 09:11, the rollback starts at 09:23, and users are fine at 09:29. How many minutes passed from the alarm to the end of the harm?', n: 18, calc: '29 - 11', unit: 'min', why: '09:29 - 09:11 = 18 minutes. The harm itself lasted 24 minutes, and 6 of them passed before the alarm.' },
        { q: 'Five minutes before the failure a release went out. Nobody knows whether it is the cause, and a rollback takes 3 minutes. What does the commander decide?', a: ['Roll back now and search for the cause afterwards', 'Read the changes of the release first, so that the rollback is not in vain', 'Wait for the developer who wrote the release'], why: 'The rollback is quick, safe and probably right. If it does not help, you have lost 3 minutes and excluded one cause.' },
        { q: 'The commander is also the best database expert. The database is the problem. What should happen?', a: ['Hand over the command to somebody else, aloud, and then repair', 'Lead and repair at the same time, because nobody else can do it', 'Stay silent about it and give hints to the others'], why: 'Whoever looks deep into one system loses sight of the whole. A clear handover takes ten seconds.' },
        { q: 'Which task from a review is worth the most?', a: ['The pipeline refuses a release without a memory limit, owner Hina, until Friday', 'All engineers will pay more attention to memory limits from now on', 'We discuss memory limits in one of the next meetings, together with all other settings'], why: 'It changes the system, has an owner and a date, and can be checked. Attention fades after two weeks.' },
        { q: 'An alarm rang 20 times this month and nobody ever had to act. What do you do?', a: ['Turn it into a ticket or delete it', 'Keep it, since it could be right one day', 'Send it to more people, so that somebody reacts'], why: 'It trains people to ignore the phone. If the condition can lead to harm, write an alarm for the harm.' },
      ],
      projects: ['small-platform'],
      completion: ['You led one practice incident and wrote its review', 'Every alarm of your project has a first action', 'You scored at least 70% in the assessment'],
      bridge: 'You are ready for faults from inside, and now you look at dangers that arrive with the software of others.',
      replaces: [],
    },
    {
      key: 'supply-chain',
      title: 'Prove where your software comes from',
      why: 'Your service consists mostly of code written by strangers, and an attacker who changes one part of it reaches you without touching your servers.',
      hours: 9,
      after: ['secrets', 'image-build', 'helm-and-gitops'],
      objectives: ['Find out through which chain a library came in', 'Answer within minutes whether a weak version runs somewhere', 'Sign an image and refuse an unsigned one', 'Close the usual gaps of a pipeline'],
      topics: ['Transitive dependencies', 'Pinned versions', 'SBOM', 'Signatures', 'Provenance', 'Pipeline rights'],
      terms: {
        'Supply chain': 'Everything and everybody that takes part between source code and running software.',
        'Transitive dependency': 'A library that you use only because another library needs it.',
        'SBOM': 'A list of all parts of a software package, with versions.',
        'Signature': 'A value that proves who approved a file and that nobody has changed it since.',
        'Provenance': 'A signed statement about where, from which source and how something was built.',
        'Admission control': 'A check in the cluster that accepts or refuses objects before they run.',
      },
      lesson: [
        ['You did not choose most of it', [
          'The sample service names two libraries. Behind them stand five more. In real projects a list of 20 often leads to several hundred. The search shows by which way "parser" came in, and so which of your direct libraries must be updated.',
          'Two real cases show the danger. In March 2024 a hidden back door was found in the compression library xz. In March 2025 somebody took over the GitHub action tj-actions/changed-files and moved its version tags to a changed commit, which wrote secrets into build logs. Users had not changed a line.',
        ], { lang: 'python', code: `
needs = {"shop": ["web", "mail"], "web": ["router", "templates"], "router": ["parser"],
         "templates": ["escape"], "mail": ["tls"], "parser": [], "escape": [], "tls": []}
def path(start, goal):
    ways = [[start]]
    for way in ways:                     # the list grows while we read it
        if way[-1] == goal:
            return " -> ".join(way)
        ways += [way + [n] for n in needs[way[-1]]]
print("named by you:", len(needs["shop"]))
print("really used: ", len(needs) - 1)
print("parser came by:", path("shop", "parser"))
` }],
        ['Which of our services is affected?', [
          'A weakness in a common library becomes public on a Friday afternoon. The question is always the same: where do we use it? Without lists, this costs days. A software bill of materials, short SBOM, is made for each image at build time and stored with it.',
          'The sample asks three lists for a version below 2.17.1. One service is affected, and a second one is already repaired. Look only at images that really run. A weakness in an image that nobody has started for a year can wait.',
        ], { lang: 'python', code: `
running = {
    "shop:1.4.2": {"logger": "2.14.0", "web": "5.1.0"},
    "mail:0.9.1": {"logger": "2.17.1"},
    "report:3.0.0": {"web": "5.1.0"},
}
def number(version):
    return tuple(int(part) for part in version.split("."))
for image, parts in running.items():
    version = parts.get("logger")
    if version is None:
        state = "does not contain it"
    else:
        state = "UPDATE NOW" if number(version) < number("2.17.1") else "is repaired"
    print(f"{image:13} {version or '-':7} {state}")
` }],
        ['Sign it, and check before the start', [
          'A checksum shows that a file changed. It does not show who made it, because an attacker can calculate a new one. A signature needs the private key. The sample signs a description and checks it with the public key. After one changed letter, the check fails.',
          'For images, Cosign does this work. It can sign without a stored key: the CI job proves its identity with the OIDC token that you know, and gets a certificate for some minutes. The other half is the check. A rule in the cluster refuses every image without the signature of your pipeline. A signature that nobody checks is worth nothing.',
        ], { lang: 'bash', code: `
openssl genpkey -algorithm ed25519 -out private.pem
openssl pkey -in private.pem -pubout -out public.pem
echo "shop 1.4.2, built from commit 3f9c2a" > image.txt
openssl pkeyutl -sign -rawin -inkey private.pem -in image.txt -out image.sig
check() {
  openssl pkeyutl -verify -rawin -pubin -inkey public.pem \\
    -in image.txt -sigfile image.sig > /dev/null 2>&1 && echo "start" || echo "refuse"
}
echo "original: $(check)"
sed -i 's/3f9c2a/3f9c2b/' image.txt
echo "changed:  $(check)"
` }],
        ['The pipeline is a target too', [
          'Whoever controls the build controls the result. The workflow shows three protections. The rights are empty at the top, and each job gets only what it needs. The foreign action is named by its full commit, because a tag can be moved. The publishing job runs only on main.',
          'Pull requests from strangers contain code of strangers. Such a run must not see secrets and must not use a machine that lives on afterwards. In GitHub, be careful with the event "pull_request_target", since it runs with the rights of your repository.',
        ], { lang: 'yaml', code: `
name: publish
on:
  push:
    branches: [main]
permissions: {}
jobs:
  image:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      id-token: write
    steps:
      # v4.2.2, take the current commit from the releases page
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683
      - run: ./scripts/build-and-push.sh
      - run: ./scripts/sign-by-digest.sh
` }],
        ['How much proof is enough?', [
          'Provenance answers the question "which source and which builder made this?". The SLSA framework describes levels for it. At the first level such a statement exists. At the second it is signed by a hosted build service. At the third the build is well separated, so that a job cannot forge its own statement.',
          'Start with cheap steps: lock files with checksums, updates by a bot in small requests, an SBOM per image, and signatures. Wait some days before you take a brand new version of a library, unless it repairs a weakness that affects you. Many bad packages are discovered within days.',
        ]],
      ],
      example: 'After the news about a logging library, one company needs nine days to find all affected programs. Another one searches its stored lists and has the answer, 7 of 212 services, before lunch.',
      resources: {
        'trivy': 'Read how to create an SBOM for an image and how to scan the SBOM later without the image.',
        'github-docs': 'Look for the security hardening guide for Actions, and compare it with your own workflows.',
      },
      exercises: [
        ['Create SBOMs for two of your images. Write a program that finds all images with a given library below a given version.', 'The program finds a library that you know is inside, and compares 1.10 and 1.9 correctly.', 'Trivy can write the formats CycloneDX and SPDX as JSON.'],
        ['Check all workflows of your repositories: rights, foreign actions, secrets, events. Pin each foreign action to a commit.', 'A list shows each action with its commit and version, and no job has more rights than it needs.'],
        ['Sign an image with Cosign and verify it. Then push a changed image under the same tag and verify again.', 'The second check fails, because the signature belongs to the digest and not to the tag.'],
      ],
      tools: ['git', 'docker-desktop', 'python'],
      otherTools: ['Trivy', 'Cosign', 'Kyverno'],
      skills: ['Supply chain security', 'SBOM', 'Artifact signing'],
      quiz: [
        { q: 'Your project names 12 libraries. Each needs 4 others, and each of these needs 3 more, all different. How many libraries do you use in total?', n: 204, calc: '12 + 12 * 4 + 12 * 4 * 3', why: '12 + 48 + 144 = 204. You chose only 6% of them yourself.' },
        { q: 'An attacker replaces a file on the download page together with its checksum. What would have helped?', a: ['A signature, because the attacker does not have the private key', 'A longer checksum, for example SHA-512 instead of the shorter SHA-256', 'A second copy of the checksum on the same page'], why: 'Everybody can calculate checksums. They protect against accidents, and only a comparison with a trusted source protects against intent.' },
        { q: 'A workflow uses "some/action@v3". The owner account is taken over. What can happen?', a: ['The tag v3 is moved, and your next run executes foreign code', 'Nothing, because version 3 is already published and cannot change', 'Your run fails, because GitHub notices the new owner'], why: 'A tag is a movable name. A full commit always means the same content.' },
        { q: 'Your images are signed, but any image can start in the cluster. How large is the gain?', a: ['Small, because nobody checks the signatures', 'Full, because attackers avoid signed images', 'Half, because at least the images from your own pipeline are safe'], why: 'An attacker simply starts an unsigned image. Only a rule at the entrance makes the signature effective.' },
        { q: 'A pull request from an unknown person changes the build script. Why must this run have no access to secrets?', a: ['The changed script runs in your pipeline and could send the secrets away', 'Unknown people are not allowed to read the source code of the project', 'Runs with secrets are slower than runs without them'], why: 'Code from the request is executed before anybody has read it. Review first, and use secrets only after the merge.' },
      ],
      projects: ['trusted-images'],
      completion: ['You can say within minutes where a given library runs', 'An unsigned image does not start in your cluster', 'You scored at least 70% in the assessment'],
      bridge: 'Prevention lowers the chance of a catastrophe but never to zero, so you also need a proven way back from nothing.',
      replaces: [],
    },
    {
      key: 'disaster-recovery',
      title: 'Come back after everything is gone',
      why: 'A deleted database or an encrypted data centre ends some companies, and the difference is a restore that somebody has practised.',
      hours: 9,
      after: ['incident-response'],
      objectives: ['Agree on RPO and RTO in hours and money', 'Design backups that survive an attacker', 'Prove a backup by restoring it', 'Calculate the real recovery time, and find circles in the order of the start'],
      topics: ['RPO and RTO', 'Backup design', 'Restore tests', 'Recovery time', 'Start order', 'Cost of protection'],
      terms: {
        'RPO': 'Recovery point objective: how much data, measured in time, may be lost at most.',
        'RTO': 'Recovery time objective: how long the service may be down at most.',
        'Replica': 'A second copy of a database that follows each change at once.',
        'Point-in-time recovery': 'Restoring a database to any chosen moment, with a base copy and its change log.',
        'Immutable backup': 'A backup that nobody can change or delete before a fixed date.',
        'Failover': 'Switching to a second system after the first one has failed.',
      },
      lesson: [
        ['Two questions for the owner of the data', [
          'How much work may be lost? And how long may it take? The answers are the RPO and the RTO. They are business decisions, because each smaller number costs more.',
          'A disk dies at 17:30. The sample shows what three methods lose, for a shop with 90 orders per hour. The nightly copy from 02:00 loses 15.5 hours and 1,395 orders. If the owner says "at most ten minutes", only the continuous change log fits. The discussion becomes short as soon as orders stand in the table instead of technical terms.',
        ], { lang: 'python', code: `
failure = 17.5                                  # 17:30
methods = {"every night at 02:00": failure - 2,
           "every hour, on the hour": failure - int(failure),
           "change log every 5 minutes": 5 / 60}      # worst case
for name, hours in methods.items():
    print(f"{name:27}{hours:5.2f} h lost, {hours * 90:5.0f} orders")
` }],
        ['A copy is not yet a backup', [
          'A replica follows each change within a second, also the command that deletes all orders. It protects against a dead machine, not against a mistake or an attacker. For that you need older states.',
          'A proven rule is 3-2-1: three copies, on two kinds of storage, one of them in another place. Today add a fourth demand. One copy must be immutable, in an account whose keys do not lie in the normal environment. Attackers who demand money search for the backups first.',
        ]],
        ['Only a restore proves anything', [
          'The sample makes a backup, notes the number of orders and their sum, destroys the original and restores it. Only when both values agree does it report success. A file that exists, or a job that ended with 0, proves nothing about the content.',
          'Run such a test automatically every week, on a separate machine, with the newest real backup. Alarm if the test did not run. And measure the duration, because it grows with your data.',
        ], { lang: 'python', code: `
import os, sqlite3
def facts(name):
    with sqlite3.connect(name) as db:
        return db.execute("SELECT count(*), sum(amount) FROM orders").fetchone()
def copy(source, target):
    a, b = sqlite3.connect(source), sqlite3.connect(target)
    a.backup(b)
    a.close(), b.close()
with sqlite3.connect("shop.db") as db:
    db.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, amount INTEGER)")
    rows = [(n * 7,) for n in range(500)]
    db.executemany("INSERT INTO orders (amount) VALUES (?)", rows)
before = facts("shop.db")
copy("shop.db", "backup.db")
os.remove("shop.db")                            # the disaster
copy("backup.db", "shop.db")
print("before:", before, " after:", facts("shop.db"))
print("restore proven" if facts("shop.db") == before else "BACKUP IS USELESS")
` }],
        ['Add up the honest time', [
          'The database has 600 GB, and the storage delivers 120 MB per second. The copy alone needs 83 minutes. Many plans stop here. But first somebody must notice the failure, decide, and create a machine. Afterwards the change log is replayed, and somebody checks the data.',
          'The sum is more than three hours, although the plan said "about one hour". If the owner accepts only one hour, the method must change: smaller databases, copies of the disk inside the platform, or a second system that is already running.',
        ], { lang: 'python', code: `
copy_min = 600_000 / 120 / 60                   # MB / (MB per s) / 60
steps = [("notice and decide", 25), ("create machine and network", 15),
         ("copy 600 GB", copy_min), ("replay the change log", 40),
         ("check the data", 20), ("switch the traffic", 10)]
for name, minutes in steps:
    print(f"{name:28}{minutes:4.0f} min")
total = sum(minutes for _, minutes in steps)
print(f"{'total':28}{total:4.0f} min = {total / 60:.1f} h")
` }],
        ['What must start first?', [
          'After a total loss, services wait for each other. The program sorts them and finds a circle: the secret store needs the login service, which needs the database, which needs a password from the secret store. In daily work nobody notices, because everything is always running.',
          'Break such circles on purpose, for example with a sealed emergency password on paper. Keep the plan, the phone numbers and the keys in a place that does not depend on the lost systems. A recovery plan in a wiki that is down helps nobody.',
        ], { lang: 'python', code: `
from graphlib import CycleError, TopologicalSorter
needs = {"network": [], "database": ["network", "secrets"], "login": ["database"],
         "secrets": ["login"], "shop": ["database", "login"]}
try:
    print(list(TopologicalSorter(needs).static_order()))
except CycleError as error:
    print("circle:", " / ".join(sorted(set(error.args[1]))))
needs["secrets"] = ["network"]                  # opened with a key from the safe
print("order:", " -> ".join(TopologicalSorter(needs).static_order()))
` }],
      ],
      example: 'A company tests its recovery for the first time and fails after four hours: the backups are encrypted, and the only key lies on the server that is supposed to be lost. The key now also lies in a bank safe.',
      resources: {
        'kubernetes-docs': 'Read the page about operating etcd, especially the parts about backup and restore of the cluster state.',
        'google-sre-workbook': 'Look for the parts on managing risk and on preparing for failures, and note which practice drills are described.',
      },
      exercises: [
        ['Write a weekly restore test for the database of your project, which compares row counts and one sum per table.', 'The test reports success, and it fails when you damage the backup on purpose.', 'Cut the file in half with "head -c" to damage it.'],
        ['Delete your complete practice cluster and rebuild it from Git and the backup. Stop the time for each step.', 'The service shows the old data, and you have a table with the minutes per step.'],
        ['Draw the start order of all parts of your project, including registry, DNS and secrets. Search for circles.', 'Each arrow means "needs for the start", and you can name an emergency way for each circle.'],
      ],
      tools: ['python', 'postgresql', 'docker-desktop'],
      otherTools: ['pg_dump', 'Velero'],
      skills: ['Backup design', 'Restore tests', 'Recovery planning'],
      quiz: [
        { q: 'Backups run every 6 hours and take 30 minutes until they are safely stored. How many hours of data can you lose in the worst case?', n: 6.5, calc: '6 + 0.5', unit: 'h', why: 'Just before the next backup is safe, the last usable one shows the state of 6.5 hours ago.' },
        { q: 'A database of 900 GB must be back within 2 hours. All other steps need 45 minutes. How many MB per second must the restore reach at least (1 GB = 1,000 MB)?', n: 200, tol: 0.5, unit: 'MB/s', calc: '900000 / ((120 - 45) * 60)', why: '75 minutes remain, or 4,500 seconds. 900,000 MB / 4,500 s = 200 MB/s.' },
        { q: 'A wrong script deletes half of all customers at 11:00. There is a replica that follows within one second, and a change log. What do you do?', a: ['Restore to the state of 10:59 from the base copy and the change log', 'Switch to the replica, because it is only one second behind', 'Repeat the script backwards on the replica, and then copy the result to the main database'], why: 'The replica has deleted the customers as well. Only a method with older states brings them back.' },
        { q: 'What is the strongest proof that a backup works?', a: ['A restored copy whose contents were compared with known values', 'A green mark from the backup program every night for a year', 'A file whose size grows a little every day'], why: 'The green mark says that the program ended. Whether the data can be read again shows only in the restore.' },
        { q: 'An attacker has the administrator rights of your cloud account. Which copy is most likely to survive?', a: ['An immutable copy in a separate account with other keys', 'A daily snapshot in the same account, kept for a whole year', 'A replica in another region of the same account'], why: 'With administrator rights, everything in the account can be deleted. Another region protects against a fire, not against stolen rights.' },
      ],
      projects: ['small-platform'],
      completion: ['You rebuilt your project from Git and a backup, with measured times', 'The restore test runs every week without you', 'You scored at least 70% in the assessment'],
      bridge: 'You can build, protect and recover one system, and the last step is to offer this to many teams without becoming their bottleneck.',
      replaces: [],
    },
    {
      key: 'platform-and-cost',
      title: 'Build a platform that teams choose, and know its price',
      why: 'If each team solves delivery, monitoring and security alone, the company pays for the same work ten times.',
      hours: 10,
      after: ['supply-chain', 'disaster-recovery'],
      objectives: ['Find work that is worth automating', 'Turn a short request into a complete service with good defaults', 'Check rules automatically and explain them', 'Divide costs fairly and calculate the price per order', 'Choose savings by their effect'],
      topics: ['Toil', 'Paved road', 'Self-service', 'Policy as code', 'Unit cost', 'Savings'],
      terms: {
        'Platform engineering': 'Building internal tools with which other teams deliver and run their software themselves.',
        'Toil': 'Manual, repeated work that grows with the service and leaves nothing lasting behind.',
        'Paved road': 'A supported standard way that is easier than any other, but not forced on anybody.',
        'Self-service': 'A team gets what it needs without a ticket and without waiting for a person.',
        'Policy as code': 'Rules that a program checks automatically, for example at each pull request.',
        'Unit cost': 'The cost per useful thing, for example per 1,000 orders.',
        'Rightsizing': 'Fitting reserved resources to the real use.',
      },
      lesson: [
        ['Count the tickets first', [
          'Fourteen teams ask the DevOps group for new databases, access rights and pipelines. The group has become the new bottleneck, and the waiting from the first module is back. Look at the tickets and calculate. A new test database takes 40 minutes of work, is requested 22 times a month, and makes a team wait for two days.',
          'That is 176 hours of work per year. If automation takes 60 hours, it pays for itself after about four months. A yearly task of three hours is not worth it. The number that convinces most is another one: 528 days of waiting in one year.',
        ]],
        ['A short request, a complete service', [
          'A platform team treats the other teams as customers. A team writes five lines. The program adds what experience has taught: three copies, a memory limit, probes, an owner and an alarm. The team can overwrite a value, as "copies" shows, but it does not have to know all of them.',
          'This is a paved road. It is optional, well maintained and simply the easiest way. Measure it by adoption. If only 3 of 14 teams use it, do not force the others. Ask them what is missing.',
        ], { lang: 'python', code: `
DEFAULTS = {"copies": 3, "memory_mb": 256, "probe": "/livez", "slo": 99.5}
def service(request):
    missing = {"name", "team", "image"} - request.keys()
    if missing:
        raise ValueError(f"please add: {', '.join(sorted(missing))}")
    full = DEFAULTS | request
    full["alert_to"] = f"oncall-{full['team']}"
    return full
result = service({"name": "invoice", "team": "finance",
                  "image": "invoice:2.1.0", "copies": 2})
print(result)
try:
    service({"name": "test"})
except ValueError as error:
    print("refused:", error)
` }],
        ['Rules that explain themselves', [
          'Some things are not optional: no container as root, no image without a fixed version, and an owner for everything. Check them in the pull request, where a repair costs a minute. Check them again at the entrance of the cluster. Tools such as Kyverno or Open Policy Agent do this.',
          'A good rule says what is wrong and how to repair it. Introduce it in two steps. First it only warns for some weeks, and you see how many services it would hit. Then it refuses. And there must be a way to ask for an exception that ends on a date.',
        ], { lang: 'python', code: `
rules = [
    (lambda s: ":" in s["image"] and not s["image"].endswith(":latest"),
     "use a fixed version, for example invoice:2.1.0"),
    (lambda s: s.get("user", 0) != 0, "do not run as root, set user to 10001"),
    (lambda s: "team" in s, "name the team that owns the service"),
]
services = [{"name": "invoice", "image": "invoice:2.1.0", "user": 10001,
             "team": "finance"},
            {"name": "export", "image": "export:latest", "team": "finance"}]
for s in services:
    problems = [text for passes, text in rules if not passes(s)]
    print(s["name"], "accepted" if not problems else "refused")
    for text in problems:
        print("  -", text)
` }],
        ['Who uses what, and for what result?', [
          'The cluster costs 6,000 dollars per month and has 100 cores. The program divides the bill by reserved cores. The search team reserves 40 and uses 9. And 20 cores belong to nobody. Show this unused part openly instead of hiding it in the shares.',
          'The total alone says little. Last quarter the bill rose from 4,200 to 6,000 dollars, and management was alarmed. But the orders rose from 2.1 to 4 million. So 1,000 orders now cost 1.50 instead of 2.00 dollars. The system has become cheaper, not dearer.',
        ], { lang: 'python', code: `
bill, cores = 6_000, 100
teams = {"shop": (30, 24), "search": (40, 9), "finance": (10, 6)}   # reserved, used
for name, (reserved, used) in teams.items():
    print(f"{name:8}{reserved * bill / cores:6.0f} dollars, uses {used / reserved:.0%}")
free = cores - sum(reserved for reserved, _ in teams.values())
print(f"{'nobody':8}{free * bill / cores:6.0f} dollars")
for name, cost, orders in (("before", 4_200, 2_100_000), ("now", 6_000, 4_000_000)):
    print(f"{name}: {cost / orders * 1000:.2f} dollars per 1,000 orders")
` }],
        ['Save where it counts', [
          'Sort ideas by effect and risk. Test systems that run only on workdays from 8 to 20 o\'clock need 60 of 168 hours, so 64% of their cost disappears. If the search team halves its reserve, 20 cores become free, worth 1,200 dollars per month.',
          'A long contract with 40% discount pays off only if you use the machines more than 60% of the time. So reduce first, and sign afterwards. Never save on backups, on measurements or on the reserve for a failure without telling the owner of the risk. One hour of failure can cost more than a year of savings.',
        ]],
      ],
      example: 'A platform team is proud of 30 functions, but only four teams use the platform. After ten interviews it deletes half of them and shortens the start of a new service from three days to 20 minutes. One year later, eleven of fourteen teams use it.',
      resources: {
        'finops': 'Read the principles and the parts about allocation and about unit economics.',
        'swe-google': 'Read the part on compute as a service for the view of a very large platform.',
      },
      exercises: [
        ['Write down all repeated manual steps of your projects for two weeks. Calculate for each one the yearly hours and the effort to automate it.', 'A sorted table shows which one to automate first and which never.'],
        ['Extend the generator of this lesson so that it writes real Kubernetes manifests. Test it with three requests, one of them faulty.', 'The two good ones start in your practice cluster, and the faulty one gets a message that a beginner understands.', 'yaml.safe_dump writes the files. The app/team labels belong to every object.'],
        ['Take the reserved and the used resources of your cluster. Calculate the share of each service with an invented price, and suggest one rightsizing.', 'The shares and the unused part add up to the total bill.'],
      ],
      tools: ['python', 'git', 'docker-desktop'],
      otherTools: ['Kyverno', 'OpenCost'],
      skills: ['Platform engineering', 'Policy as code', 'Cost control'],
      quiz: [
        { q: 'A manual task takes 25 minutes and occurs 36 times a month. Automation takes 45 hours. After how many months has it paid for itself?', n: 3, calc: '45 / (25 * 36 / 60)', unit: 'months', why: '25 x 36 = 900 minutes, or 15 hours per month. 45 / 15 = 3 months, without counting the waiting time of the others.' },
        { q: 'The bill rises from 3,000 to 3,900 dollars, and the orders rise from 1.0 to 1.5 million. By how many percent does the cost per order fall?', n: 13.3, tol: 0.1, unit: '%', calc: '(1 - (3900 / 1.5) / (3000 / 1.0)) * 100', why: 'Per million orders it was 3,000 and is now 2,600 dollars. 400 / 3,000 = 13.3% less.' },
        { q: 'Only 4 of 15 teams use the new platform. What is the best next step?', a: ['Talk to the other teams and remove what holds them back', 'Make the platform a duty for everybody from next month', 'Add more functions until every team finds something'], why: 'An internal product must win its users too. Force hides the reasons, and more functions make the start even harder.' },
        { q: 'A new rule would refuse 38 of 120 running services. How do you introduce it?', a: ['Warn first, help the teams with the repair, and refuse from an announced date', 'Switch it on at once for all 120 services, because security cannot wait for slow teams', 'Leave the 38 services out for ever and apply it only to new ones'], why: 'A sudden stop would hit urgent repairs of these teams. An endless exception, on the other hand, keeps the risk.' },
        { q: 'Which measure would you refuse, even though it saves money?', a: ['Deleting the backup copy in the second location', 'Switching off test systems at night and at weekends', 'Lowering a request of 4 cores for a service that never uses more than 0.5'], why: 'The copy protects the company against total loss. The other two reduce waste, and an error there is repaired in minutes.' },
      ],
      projects: ['small-platform'],
      completion: ['A new service starts on your platform from a request of five lines', 'You know the monthly cost per service and the unused share', 'You scored at least 70% in the assessment'],
      bridge: 'No module is missing after this one: the final project now shows whether all parts hold together under your own hands.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'trusted-images', title: 'Refuse every image whose origin you cannot prove', hours: 24,
      problem: 'In most clusters, any image from the internet can start. You build a chain from the commit to the running pod in which each link is signed and checked, and then try to smuggle ten bad images past it.',
      useCase: 'Banks, public offices and software makers must show their customers how a program came into being, and more contracts ask for it.',
      skills: ['Supply chain security', 'Signing', 'Policy as code', 'Vulnerability handling'], tools: ['git', 'docker-desktop', 'python'], otherTools: ['GitHub Actions', 'Cosign', 'Trivy', 'Kyverno', 'kind'],
      materials: 'Two services of your own with their pipelines, a public practice repository, a registry and a practice cluster. All attacks use harmless images that only print a line.',
      requires: ['supply-chain', 'image-build', 'helm-and-gitops', 'secrets'],
      steps: [
        ['Draw the chain', 'Draw every station from the PC of the developer to the pod: repository, runner, foreign actions, base image, libraries, registry, deployment repository, cluster. Write at each one who can change something there.'],
        ['Tighten the pipeline', 'Set empty rights as default, pin all foreign actions to commits, and lock all libraries with checksums. Runs for requests from outside get no secrets.'],
        ['Create the proofs', 'Create for each image an SBOM and a statement about its origin, and sign all of it with the identity of the pipeline. No private key may be stored anywhere.'],
        ['Guard the entrance', 'Write rules for the cluster: only images from your registry, named by digest, signed by exactly your workflow on main, and not as root. Let them warn first and then refuse.'],
        ['Try ten attacks', 'Try among others: an unsigned image, an image signed by another repository, one built from a branch, a moved tag, a public image, a root container, and a changed SBOM. Record who stopped it.'],
        ['Answer an alarm', 'Choose a library in your images and pretend that all versions up to yours are dangerous. Measure the time until you have the list of running services, and until the repaired version runs.'],
        ['Write down the limits', 'Explain which attacks the chain does not stop, for example bad code that a colleague has approved. Suggest one protection for the two worst.'],
      ],
      deliverables: ['A drawing of the chain with rights and risks', 'Pipelines and cluster rules in Git', 'A table with ten attacks and the station that stopped them', 'A log of the library alarm with times', 'A page about the remaining risks'],
      expected: 'At least 9 of 10 attacks are stopped, and each refusal names its reason. The list of affected services takes less than 5 minutes, and the repaired version runs within an hour.',
      rubric: [
        ['Complete chain', 25, 'Each station has rights, risk and protection, and no foreign action is named by a tag'],
        ['Working proofs', 25, 'Another person verifies the origin of a running image with the commands from the README'],
        ['Effective refusal', 25, 'At least 9 of 10 attacks are stopped, with a message that helps the reader'],
        ['Speed in an alarm', 15, 'List in under 5 minutes, repair in under 60, both shown in the log'],
        ['Honest limits', 10, 'At least three attacks that are not stopped are described correctly'],
      ],
      mistakes: ['Checking only that some signature exists. Check who signed it, or a stranger can sign too', 'Signing a tag and moving it later. Sign and start by digest', 'Shutting out the parts of the cluster itself with the new rule. Start with one namespace and warnings'],
      extensions: ['Build the same source twice on two machines and find out why the images differ', 'Publish a short report for customers with SBOM and origin for each release'],
      documentation: 'The README explains to a customer in one page how to verify an image, and to a colleague what to do when the rule refuses something.',
      portfolio: 'Show the table of attacks and one refusal message. Leave out details of real systems.',
      interview: 'Explain the difference between "signed" and "signed by the right workflow", with one of your attacks as the example.',
      safety: 'Use only your own accounts, registry and cluster. The attacks need no harmful code, a harmless image proves the same.',
    },
    {
      key: 'small-platform', title: 'Run a small platform for four weeks and hand it over', hours: 60,
      problem: 'Now everything comes together. You build a platform on which other people deliver their services, promise a service level, run it for four weeks, survive a planned disaster, and hand it over to somebody who has never seen it.',
      useCase: 'This is the job of a platform or SRE team in small format, including the parts that tutorials leave out: users, promises, tiredness and handover.',
      skills: ['Platform engineering', 'Reliability', 'Incident command', 'Disaster recovery', 'Cost control', 'Technical writing'],
      tools: ['git', 'docker-desktop', 'python', 'postgresql', 'vscode'], otherTools: ['OpenTofu', 'k3s or kind', 'Helm', 'Argo CD', 'Prometheus', 'Grafana', 'k6'],
      materials: 'One PC with 16 GB of memory that may run for four weeks, or a small rented server with k3s. Three services: two of your own and one from a friend or an open source project. Two people who help for some hours, one as a user and one for the handover. Use only invented data.',
      requires: ['platform-and-cost', 'disaster-recovery', 'incident-response', 'supply-chain', 'deployment-strategies'],
      steps: [
        ['Ask your users', 'Interview two people who write software about how they deliver today. Write one page: what the platform offers, what it does not, and three numbers by which you will judge it.'],
        ['Build the base from files', 'Create machines, cluster, delivery, monitoring and secrets from Git. One documented command sequence rebuilds everything except the data.'],
        ['Pave the road', 'A request of at most ten lines leads to a running service with address, probes, limits, dashboard, alarm and backup. The goal is less than 30 minutes for a newcomer, measured with a real person.'],
        ['Make a promise', 'Define a service level for the platform and for each service, with error budgets and a policy. Run a check from outside every minute.'],
        ['Operate for four weeks', 'Keep constant traffic of about 5 requests per second. Release at least 12 changes, two of them updates of the platform itself. Keep a diary of alarms, hours of work and used budget.'],
        ['Hold a game day', 'Let a helper cause three failures without a warning. Lead each one as an incident with a protocol, and write one complete review with tasks that you really finish.'],
        ['Lose everything', 'Destroy the complete environment, including the disks. Restore it from Git and from the backup in another place. Compare the measured RPO and RTO with your promise.'],
        ['Settle the bill', 'Calculate the cost of each service with real or assumed prices, the unused share, and the cost per 1,000 requests. Carry out one saving and show its effect.'],
        ['Hand it over', 'Give the platform to the second helper with the documentation alone. The person must deliver a change, find the cause of an alarm and restore a database, while you stay silent and take notes.'],
      ],
      deliverables: ['All repositories, with a drawing of the architecture and the reasons for five decisions', 'An operating report over four weeks with service levels, alarms, releases and hours', 'Protocols of three incidents and one complete review', 'A recovery report with measured RPO and RTO', 'A cost report with one saving', 'Notes from the handover'],
      expected: 'A newcomer brings a service online in under 30 minutes. The report shows for example 99.7% against a target of 99.5%, 14 releases of which one was taken back, and a recovery from nothing in 95 minutes with 6 minutes of lost data. The helper solves at least two of the three tasks without a question.',
      rubric: [
        ['Usability', 20, 'A real newcomer brings a service online in under 30 minutes with the documentation only'],
        ['Reliability over four weeks', 25, 'Complete measurements from outside, a budget calculation, and decisions that follow the policy'],
        ['Incidents and recovery', 25, 'Three protocols, one review with finished tasks, and a full recovery with measured RPO and RTO'],
        ['Security and cost', 15, 'No permanent secret in Git, signed images, and a bill that adds up, with one proven saving'],
        ['Handover', 15, 'At least two of three tasks are solved without help, and the gaps that were found are closed'],
      ],
      mistakes: ['Choosing twelve tools because companies use them. Each one must be operated for four weeks, so start with the fewest', 'Watching the platform with a monitoring that runs only on the platform. When it falls, everything is silent, so check from outside', 'Keeping the backup on the same PC. The disaster step must destroy this PC in thought and the disks in practice', 'Postponing the documentation to the last week. Write each page on the day when you needed it'],
      extensions: ['Move the platform to another provider within one day and report what was tied to the old one', 'Offer a temporary environment for each pull request that deletes itself after two days', 'Add a second node group and update the cluster version without a failed request'],
      documentation: 'Three guides for three readers: one page for users, runbooks for the person on duty, and decision records for the successor.',
      portfolio: 'Make the operating report the centre and not the list of tools. Show one graph of the error budget over four weeks, with your releases and incidents marked in it.',
      interview: 'Prepare three stories of two minutes each: the worst incident, a decision that you would take differently today, and what the handover showed about your documentation.',
      safety: 'If you rent servers, set a budget alarm and delete them at the end. Do not store personal data of real people, and make sure that the services can be reached only by those who should.',
    },
  ],
};
