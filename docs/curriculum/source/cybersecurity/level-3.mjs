export default {
  goal: 'Notice an attack in the logs, judge weaknesses and suspicious files, lead a small incident to its end, and bring systems back.',
  modules: [
    {
      key: 'log-collection',
      title: 'Collect logs that answer questions later',
      why: 'After an attack you can only ask the logs that you decided to keep months earlier.',
      hours: 8,
      after: ['python-logs', 'windows-traces', 'hardening'],
      objectives: ['Choose log sources by the questions that they answer', 'Put events from different clocks into one order', 'Bring different formats into one form', 'Calculate the storage and notice a source that falls silent'],
      topics: ['Log sources', 'UTC and clock errors', 'Normalisation', 'Storage and retention', 'Silent sources'],
      terms: {
        'SIEM': 'A system that collects logs from everywhere, searches them and raises alerts.',
        'Agent': 'A small program on a computer that sends its events to the central system.',
        'Normalisation': 'Giving the same field the same name in all sources, for example "user" everywhere.',
        'UTC': 'The common world time without summer time, to which every local time can be converted.',
        'NTP': 'The protocol with which computers set their clocks by a common source.',
        'Retention': 'How long you keep data before you delete it.',
      },
      lesson: [
        ['Begin with the questions', [
          'Somebody will ask you: "Which computers did this account use on Tuesday?" Or: "Did data leave the house?" Write down ten such questions first, and choose the sources afterwards. Logins answer the first one. Firewall or proxy records answer the second.',
          'Six sources cover most cases: logins, started programs, DNS, outgoing connections, changes by administrators, and alerts of the virus scanner. Each event needs five things: when, who, from where, what, and with which result. Two things must never be in a log: passwords and whole documents. Logs describe people, so tell them what you collect, and delete it on time.',
        ]],
        ['One clock for everything', [
          'The mail server in Karachi writes local time, five hours ahead of UTC. The firewall writes UTC. The cloud counts the seconds since 1970. Read side by side, the login seems to happen at 11:05 and the VPN connection at 06:04. In truth 14 seconds lie between them.',
          'The program converts all three and sorts them. First the VPN opened, then the login came, then a file was shared. Store UTC everywhere and show local time only on the screen. And let all machines set their clocks by the same NTP source. A clock that is wrong by four minutes turns cause and effect around.',
        ], { lang: 'python', code: `
from datetime import datetime, timezone
seen = [("mail server", "2026-03-02T11:05:12+05:00", "login sana"),
        ("firewall", "2026-03-02 06:04:58 UTC", "vpn opened"),
        ("cloud", 1772431530, "file shared")]
def utc(value):
    if isinstance(value, int):
        return datetime.fromtimestamp(value, timezone.utc)
    return datetime.fromisoformat(value.replace(" UTC", "+00:00")).astimezone(timezone.utc)
for source, value, what in sorted(seen, key=lambda e: utc(e[1])):
    print(utc(value).strftime("%H:%M:%S"), f"{source:12}{what}")
` }],
        ['One name for each field', [
          'Linux writes "for root from 203.0.113.7". Windows writes a field called TargetUserName. If every source keeps its own words, each question must be asked four times. Normalisation gives both events the same fields. Now one search for the address finds the attempt on the server and the one on PC-14, 28 seconds later.',
          'Keep the original line as well. A parser has errors, and you want to be able to read again what the machine really said.',
        ], { lang: 'python', code: String.raw`
import json, re
ssh = ("2026-03-02T06:05:12+00:00 web1 sshd[812]: Failed password for root "
       "from 203.0.113.7 port 50122 ssh2")
windows = {"TimeCreated": "2026-03-02T06:05:40Z", "Computer": "PC-14", "Id": 4625,
           "TargetUserName": "sana", "IpAddress": "203.0.113.7"}
m = re.match(r"(\S+) (\S+) sshd.*(Failed|Accepted) \w+ for (\S+) from (\S+)", ssh)
events = [{"time": m[1][:19] + "Z", "host": m[2], "user": m[4], "source": m[5],
           "action": "login", "ok": m[3] == "Accepted"},
          {"time": windows["TimeCreated"], "host": windows["Computer"],
           "user": windows["TargetUserName"], "source": windows["IpAddress"],
           "action": "login", "ok": windows["Id"] == 4624}]
for e in events:
    print(json.dumps(e))
` }],
        ['How much disk does this need?', [
          'Multiply events per second, bytes per event and 86,400 seconds per day. The 120 PCs send half an event per second each, so 60 x 900 bytes x 86,400 = 4.67 GB per day. The firewall alone writes 9.07 GB. After 90 days all sources together reach 1,684 GB.',
          'Text compresses well. With an assumed factor of 8, about 211 GB remain, which fits on a cheap disk. Many intrusions are discovered only after weeks, so 7 days are too short. If space is limited, drop the least useful events instead of the oldest days.',
        ], { lang: 'python', code: `
sources = {"120 PCs": (120 * 0.5, 900), "8 servers": (8 * 12, 600), "firewall": (350, 300)}
total = 0
for name, (per_second, size) in sources.items():
    gb = per_second * size * 86_400 / 1e9
    total += gb
    print(f"{name:10}{gb:6.2f} GB per day")
print(f"90 days: {total * 90:,.0f} GB, compressed about {total * 90 / 8:,.0f} GB")
` }],
        ['Silence is an event', [
          'An intruder with administrator rights deletes the local log or stops the agent. So send events away at once, to a machine that the administrators of the other servers cannot change. Then watch the amount. The program compares the last hour with the usual one. The database server sends nothing, and PC-14 sends fourteen times its usual amount. Both deserve a look.',
        ], { lang: 'python', code: `
usual = {"web1": 5200, "db1": 900, "dc1": 21000, "pc14": 640}      # events per hour
last_hour = {"web1": 5010, "dc1": 20400, "pc14": 9100}
for host, normal in usual.items():
    now = last_hour.get(host, 0)
    if now < normal * 0.2:
        print(host, "is silent:", now, "instead of", normal)
    elif now > normal * 5:
        print(host, "is very loud:", now, "instead of", normal)
` }],
      ],
      example: 'An insurance company wants to know whether a stolen account opened customer files in May. The access log was kept for 14 days, and it is August, so 9,000 customers have to be informed as a precaution.',
      resources: {
        'wazuh': 'Read the overview of the parts (agent, server, indexer, dashboard) and the page about collecting log data.',
      },
      exercises: [
        ['Write ten questions that you would ask after an attack on your college or company. Name for each one the source and the field that answers it.', 'At least two questions have no source yet, and you can say what it would take to add one.'],
        ['Extend the normalisation with a third format, for example the access log of your nginx server. Keep the original line in a field "raw".', 'All three sources can be searched with one condition such as e["source"] == "203.0.113.7".', 'An nginx line starts with the address, and the time stands in square brackets.'],
        ['Measure how many lines and bytes your lab server writes in one hour. Calculate the space for 200 such servers and 180 days.', 'Your result has a unit, and you state the assumed compression factor separately.', '"journalctl --since -1h | wc" prints lines, words and bytes.'],
      ],
      tools: ['python'],
      otherTools: ['journald or rsyslog', 'Wazuh'],
      skills: ['Log management', 'Data normalisation', 'Capacity planning'],
      quiz: [
        { q: 'A proxy writes 80 events per second with 500 bytes each. How many GB does it write in 30 days? (1 GB = 10^9 bytes, round to one decimal)', n: 103.7, tol: 0.1, unit: 'GB', calc: '80 * 500 * 86400 * 30 / 1e9', why: '80 x 500 = 40,000 bytes per second. x 86,400 = 3.456 GB per day, x 30 = 103.7 GB.' },
        { q: 'A login at 14:20 in Karachi (UTC+5) and a file access at 09:21 UTC belong to the same account. How far apart are they?', a: ['One minute, because 14:20 in Karachi is 09:20 UTC', 'About five hours, because 14:20 and 09:21 are far apart', 'They cannot be compared, because the zones differ'], why: 'Subtract the five hours first. Only times in the same zone can be compared, and any fixed offset can be converted.' },
        { q: 'You can afford only two log sources in a small office with cloud mail. Which pair tells you most about stolen accounts?', a: ['Logins to the cloud and changes to mail rules', 'The temperature of the server room and the paper level of the printer', 'All packets of the office network, stored for one day'], why: 'Stolen accounts show themselves through strange logins and through rules that hide mail. Packets of the office do not contain logins from elsewhere.' },
        { q: 'The database server has sent no events for two hours, but customers can still order. What do you do?', a: ['Check the agent and who touched it, because silence can be part of an attack', 'Wait until tomorrow, because the shop is working and nobody has complained', 'Raise the limit, so that the monitoring stops reporting quiet servers'], why: 'A working shop proves only that the database runs. A stopped agent is either a fault or a trace, and both need a person.' },
        { q: 'Why should the administrators of the web servers not be able to delete events in the central log?', a: ['Whoever steals such an account could also remove its own traces', 'Administrators would otherwise read their own mistakes and repair them in secret', 'Deleting events takes so long that the web servers would become slow'], why: 'The rule is not about distrust of colleagues. It assumes that one of their accounts can be stolen.' },
      ],
      projects: ['detection-pack'],
      completion: ['Three sources share the same field names and UTC in your own collection', 'You calculated the storage of a real source and compared it with a measurement', 'You scored at least 70% in the assessment'],
      bridge: 'The events are now in one place and in one form, but nobody reads millions of them, so a rule has to raise its hand.',
      replaces: [],
    },
    {
      key: 'detection-rules',
      title: 'Write a detection rule and measure it',
      why: 'A rule that never fires is useless, and one that fires all day is worse, because people stop looking.',
      hours: 10,
      after: ['log-collection'],
      objectives: ['Turn a method of attackers into a condition on log fields', 'Write a rule over time, not only over one event', 'Read and write a small Sigma rule', 'Calculate how many alerts are real, and test a rule like software'],
      topics: ['Indicators and behaviour', 'Time windows', 'Sigma', 'Base rate', 'Rule tests'],
      terms: {
        'Alert': 'A message that a rule has found something which a person should check.',
        'False positive': 'An alert although nothing bad happened.',
        'False negative': 'An attack that no rule has reported.',
        'Indicator': 'A concrete trace of a known attack, for example an address or the hash of a file.',
        'Password spraying': 'Trying one common password with many accounts, so that no account gets locked.',
        'ATT&CK': 'A public collection of the methods of real attackers, each with a number such as T1110.',
      },
      lesson: [
        ['Hunt the habit, not the hat', [
          'A report names the address and the file hash of an attacker. You can search for both today. Tomorrow he rents another server and changes one byte, and your rule is blind. Such indicators are cheap to use and cheap to avoid.',
          'His habits are harder to change. He must log in, start programs, stay after a restart and move data. ATT&CK describes these methods and gives them numbers. So choose one method, find out which log shows it, and describe what normal use looks like. The rule is the difference between both.',
        ]],
        ['A rule with a memory', [
          'Password spraying (T1110.003) avoids the usual alarm. Each account sees only one failure. The trace appears only when you group by address: many different users within a short time.',
          'The function keeps a window of ten minutes per address and reports when six different users have failed. It finds 198.51.100.9 at 08:04:10. The nine failures of Omar from one PC do not count, because it is always the same user. With a window of two minutes, the last line is empty. The attacker needs only to be a little slower than your window.',
        ], { lang: 'python', code: `
from datetime import datetime, timedelta
names = ["ali", "sana", "omar", "zoya", "bilal", "hina", "adil", "noor"]
start = datetime(2026, 3, 2, 8, 0)
events = [(start + timedelta(seconds=50 * i), "198.51.100.9", u) for i, u in enumerate(names)]
events += [(start + timedelta(seconds=20 * i), "192.168.1.30", "omar") for i in range(9)]
def spraying(events, users=6, minutes=10):
    window = {}
    for time, address, user in sorted(events):
        recent = [e for e in window.get(address, []) if time - e[0] <= timedelta(minutes=minutes)]
        window[address] = recent + [(time, user)]
        if len({u for _, u in window[address]}) == users:
            yield time.strftime("%H:%M:%S"), address
print(list(spraying(events)))
print(list(spraying(events, users=6, minutes=2)))
` }],
        ['Sigma: one rule for many systems', [
          'Every SIEM has its own query language. Sigma describes a rule in YAML, and converters translate it. This rule finds an office program that starts a command line, a typical step after somebody has opened a bad document.',
          'Read the condition last. It combines the named blocks: parent and child must fit, and the one known exception must not. The field "falsepositives" is for the colleague at night who has to decide within minutes.',
        ], { lang: 'yaml', code: String.raw`
title: Office Program Starts a Command Line
status: experimental
description: Word or Excel starts a shell, as after opening a bad document
tags: [attack.execution, attack.t1059]
logsource:
  category: process_creation
  product: windows
detection:
  selection_parent:
    ParentImage|endswith: ['\WINWORD.EXE', '\EXCEL.EXE']
  selection_child:
    Image|endswith: ['\powershell.exe', '\cmd.exe']
  filter_labels:
    CommandLine: 'cmd.exe /c C:\Tools\label.cmd'
  condition: all of selection_* and not filter_labels
falsepositives:
  - Old macros that print labels
level: high
` }],
        ['Why good rules drown you', [
          'A rule finds 90% of all attacks and is wrong in only 0.1% of normal events. That sounds excellent. But a company has a million events per day, and perhaps ten of them belong to an attack. So 0.1% are 1,000 false alerts, next to 9 real ones. Less than 1% of the alerts are worth reading.',
          'The second line gives up a little: it finds only 80%, but is wrong a hundred times less often. Now 44% of the alerts are real, and people take them seriously. When attacks are rare, the false-positive rate decides.',
        ], { lang: 'python', code: `
events, attacks = 1_000_000, 10          # per day
for found, false_rate in ((0.90, 0.001), (0.80, 0.00001)):
    true_alerts = attacks * found
    false_alerts = (events - attacks) * false_rate
    share = true_alerts / (true_alerts + false_alerts)
    print(f"{true_alerts:.0f} real, {false_alerts:.0f} false, {share:.1%} of the alerts are real")
` }],
        ['Treat a rule like code', [
          'Each rule gets tests: at least one event that must raise an alert and two that must not. They run after every change. Here the exception names the full command. An exception for all of "cmd.exe" would also pass the tests, and it would open a wide door. Keep rules in Git, and write why each exception exists.',
        ], { lang: 'python', code: String.raw`
def suspicious(event):
    office = event["parent"].lower().endswith(("winword.exe", "excel.exe"))
    shell = event["image"].lower().endswith(("powershell.exe", "cmd.exe"))
    return office and shell and event["command"] != r"cmd.exe /c C:\Tools\label.cmd"
word, excel, desk = "WINWORD.EXE", "EXCEL.EXE", "explorer.exe"
tests = [("Word starts PowerShell", word, "powershell.exe", "powershell -enc SQBFA", True),
         ("admin opens a shell", desk, "powershell.exe", "powershell", False),
         ("known label printer", excel, "cmd.exe", r"cmd.exe /c C:\Tools\label.cmd", False)]
for name, parent, image, command, expected in tests:
    result = suspicious({"parent": parent, "image": image, "command": command})
    print("pass" if result == expected else "FAIL", name)
` }],
      ],
      example: 'A team receives 400 alerts per day for "PowerShell was started". After it asks only for PowerShell that an office program starts, three remain per week, and one of them is a real attack.',
      resources: {
        'sigma': 'Read the page about the structure of a rule, then open three rules for process creation and explain each condition in your own words.',
        'attack': 'Open the technique T1110 with its variants and read the part on detection. Compare it with the function in this lesson.',
      },
      exercises: [
        ['Write a Sigma rule for a new member in the group of administrators (event 4732). Fill in description, exceptions and level.', 'The YAML is valid, and a colleague can say from the text alone what he should check.', 'The log source is product windows, service security.'],
        ['Extend the spraying function with slow attackers: 6 users in 24 hours, but only from outside addresses that had no success in the last 30 days.', 'Your test data contains a slow attack that is found and an office with many users behind one address that is not reported.'],
        ['Calculate for a rule with 95% detection and 0.01% false alerts how many alerts per day are real with 5 million events and 20 attacks.', '19 real and about 500 false alerts, so 3.7% are real.', 'Change the first line of the third program.'],
      ],
      tools: ['python', 'git', 'vscode'],
      otherTools: ['Sigma'],
      skills: ['Detection engineering', 'Sigma rules', 'ATT&CK', 'Alert quality'],
      quiz: [
        { q: 'A rule sees 2,000,000 normal events per day and raises a false alert for 0.005% of them. How many false alerts per day are that?', n: 100, unit: 'alerts', tol: 0.01, calc: '2000000 * 0.005 / 100', why: '0.005% is 0.00005. 2,000,000 x 0.00005 = 100. A tiny rate still fills the day of one analyst.' },
        { q: 'Which rule is hardest for an attacker to avoid?', a: ['An office program starts a command line and that connects to the internet', 'A file has the SHA-256 value from yesterday\'s report', 'A connection goes to the address 198.51.100.9'], why: 'Hash and address change within minutes. The chain of steps belongs to his method, and changing it costs him work.' },
        { q: 'Twelve accounts have one failed login each between 08:00 and 08:06, all from one address. What do you see?', a: ['Password spraying, because one address tries many accounts', 'Twelve people who mistyped their password after the weekend', 'Brute force against one account, because there are twelve attempts'], why: 'Single mistakes come from different addresses. One address with many names and few attempts per name is the pattern of spraying.' },
        { q: 'A rule reports the backup program every night. How do you write the exception?', a: ['For this program, on this server, with this account and command', 'For all programs that start between 01:00 and 05:00', 'For the whole server, since it only makes backups'], why: 'An attacker would be glad about a free server or free hours. Describe the known case as narrowly as you can.' },
        { q: 'A new rule has raised no alert for three months. What does this prove?', a: ['Nothing until you trigger the behaviour in a test and see the alert', 'That there was no such attack, because the rule watched all the time', 'That the rule is well written, because it causes no false alerts'], why: 'Perhaps the log source has been missing since a change. A harmless test event shows whether the whole chain works.' },
      ],
      projects: ['detection-pack'],
      completion: ['You wrote one Sigma rule and one rule with a time window, both with tests', 'You can explain why a rule with 99.9% correct decisions may be useless', 'You scored at least 70% in the assessment'],
      bridge: 'Rules tell you when somebody uses a weakness, and it is cheaper to know your weaknesses first and to close the right ones.',
      replaces: [],
    },
    {
      key: 'vulnerability-management',
      title: 'Decide which weaknesses to repair first',
      why: 'A scan of 200 machines returns thousands of findings, and your team can repair perhaps fifty per week.',
      hours: 9,
      after: ['firewalls-and-scans', 'hardening', 'one-attack'],
      objectives: ['Read a CVSS vector and calculate its score', 'Combine severity, real use, reach and value into an order', 'Set deadlines and handle exceptions', 'Recognise false findings and prove a repair'],
      topics: ['CVE and CVSS', 'KEV and EPSS', 'Priorities', 'Deadlines', 'Verification'],
      terms: {
        'CVE': 'A public number for one known vulnerability, for example in the form CVE-2026-12345.',
        'CVSS': 'A method that gives a vulnerability a severity from 0 to 10.',
        'KEV': 'A public list by the American agency CISA of vulnerabilities that attackers really use.',
        'EPSS': 'An estimate of how likely a vulnerability is to be used in the next 30 days.',
        'Authenticated scan': 'A scan that logs in to the machine and reads the installed versions.',
        'Backport': 'A repair that a Linux distribution builds into an older version without changing the main version number.',
      },
      lesson: [
        ['A circle, not a list', [
          'A scan is one step of five: know your systems, find weaknesses, rate them, repair them, verify the repair. Then it starts again. The first step decides the rest. A server that is missing from the inventory is missing from the scan, and it is usually the oldest one.',
          'Scan with a login wherever you may. From outside, a scanner guesses versions from the greeting of a service. With a login it reads the package list, finds far more and guesses less. The login account is itself a risk. Give it only the rights it needs, and watch its use.',
        ]],
        ['What a score contains', [
          'CVSS describes a weakness with letters. AV:N means that it can be reached over the network, PR:N that no account is needed, UI:N that nobody has to click. C, I and A give the loss of confidentiality, integrity and availability. The program calculates the formula of version 3.1 for the common case in which the damage stays in one system (S:U).',
          'The first vector has everything against you: 9.8. The second needs a local account and drops to 7.8. The third needs a click and reveals only a little: 4.3. A new version 4.0 exists as well, so always write the version next to the number.',
        ], { lang: 'python', code: `
from math import ceil
AV = {"N": .85, "A": .62, "L": .55, "P": .2}; AC = {"L": .77, "H": .44}
PR = {"N": .85, "L": .62, "H": .27}; UI = {"N": .85, "R": .62}
CIA = {"H": .56, "L": .22, "N": 0}
def score(vector):                                    # version 3.1, scope unchanged
    v = dict(part.split(":") for part in vector.split("/"))
    loss = 1 - (1 - CIA[v["C"]]) * (1 - CIA[v["I"]]) * (1 - CIA[v["A"]])
    reach = 8.22 * AV[v["AV"]] * AC[v["AC"]] * PR[v["PR"]] * UI[v["UI"]]
    return 0 if loss == 0 else ceil(round(min(6.42 * loss + reach, 10) * 10, 4)) / 10
print(score("AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H"))
print(score("AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H"))
print(score("AV:N/AC:L/PR:N/UI:R/S:U/C:L/I:N/A:N"))
` }],
        ['Severity is not urgency', [
          'The score does not know your company. It says how bad a weakness is, not whether somebody uses it or whether your machine can be reached. Three questions are missing. Is it used in real attacks? The KEV list and the EPSS estimate help here. Can an attacker reach it from the internet? And what stands on this machine?',
          'The program adds points for all of them. The formula is homemade. Its weights are open to debate in your team, and that is its advantage. The result turns the list around. The test PC with 9.8 falls to the last place, because it stands in a closed lab. The VPN gateway with 8.1 comes first.',
        ], { lang: 'python', code: `
findings = [  # name, score, on the KEV list, EPSS, reachable from, value of the system
    ("test PC, old library", 9.8, False, 0.02, "closed lab", 1),
    ("VPN gateway, login bypass", 8.1, True, 0.91, "internet", 3),
    ("payroll server, local flaw", 7.8, False, 0.04, "office", 3),
    ("web shop, file reading", 7.5, False, 0.46, "internet", 2),
    ("printer, weak setting", 5.3, False, 0.01, "office", 1)]
reach = {"internet": 3, "office": 2, "closed lab": 0}
def urgency(f):
    return (3 if f[2] else 3 * f[3]) * 2 + reach[f[4]] * 1.5 + f[5] + f[1] / 5
for f in sorted(findings, key=urgency, reverse=True):
    print(f"{urgency(f):5.1f}  {f[0]:28} score {f[1]}")
` }],
        ['Deadlines that people can keep', [
          'Agree on few classes. For example: used in attacks and reachable from the internet, 3 days. High urgency, 14 days. The rest, with the monthly updates. Give each finding one owner with a name, not "IT".',
          'Sometimes no patch exists, or the machine must not stop. Then reduce the danger in another way: switch off the affected function, close the port, move the machine into its own zone, or watch it with a rule. Write this down as an exception with an end date.',
        ]],
        ['Do not trust the scanner, and prove the repair', [
          'Scanners make mistakes. The classic one concerns Linux. Ubuntu builds the repair into the old version, so the greeting still says "OpenSSH 9.6p1". The scanner sees the old number and reports a hole that is closed. Compare the full package version with the security notice of the distribution.',
          'After a repair, scan again. "Installed" is not "active": a library is replaced on the disk, but the old one stays in memory until the service restarts.',
        ], { lang: 'bash', run: false, code: `
dpkg -l openssh-server | tail -1          # the full version, with the part after the dash
apt changelog openssh-server | grep CVE   # which holes this package has repaired
sudo needrestart -r l                     # services that still use old files
` }],
      ],
      example: 'A hospital has 6,200 open findings. The team sorts by reach and real use, finds eleven that matter this week, and closes nine of them in two evenings.',
      resources: {
        'trivy': 'Scan a container image and one of your own projects, and look at the column that names the version with the repair.',
      },
      exercises: [
        ['Calculate the score for a weakness that needs the local network (AV:A), no account and no click, and only stops the service (C:N, I:N, A:H).', 'The program prints 6.5.', 'The vector is AV:A/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H.'],
        ['Scan your lab server with login, or list the waiting security updates. Sort five findings with your own weights and defend the order in five sentences.', 'At least one finding has a lower score than the one below it, and you can say why.'],
        ['Find a package on your server whose version number is older than the newest one of the maker. Prove that a known hole is still closed.', 'You can show the line of the changelog that names the CVE.'],
      ],
      tools: ['python', 'nmap', 'docker-desktop'],
      otherTools: ['Trivy'],
      skills: ['Vulnerability management', 'CVSS', 'Prioritisation', 'Verification of repairs'],
      quiz: [
        { q: 'A team starts with 420 open findings. Each week 35 new ones arrive and 56 are closed. After how many weeks is the list empty?', n: 20, unit: 'weeks', calc: '420 / (56 - 35)', why: 'The list shrinks by 21 per week. 420 / 21 = 20. If the team closes fewer than 35 per week, the list grows for ever.' },
        { q: 'Weakness A: score 9.8, no known attacks, only in a closed lab. Weakness B: score 7.5, on the KEV list, on the public web server. Which one comes first?', a: ['B, because it is used in real attacks and can be reached from outside', 'A, because 9.8 is critical and critical findings always come first', 'Both together, because all findings above 7 have the same deadline'], why: 'The score measures the possible damage of a weakness in general. Real use and reach say what will happen to you.' },
        { q: 'A scanner reports an old OpenSSH version on Ubuntu. The system has all updates. What do you check?', a: ['The full package version, and whether its changelog names the hole', 'Whether the scanner can be switched off for Linux servers', 'How to install the newest version from the source code of the maker'], why: 'Distributions repair old versions without a new main number. Your own build would no longer get automatic updates.' },
        { q: 'There is no patch yet for a hole in the web interface of a machine that must keep running. What do you do today?', a: ['Allow access to the interface only from the administration zone and watch it', 'Nothing, because without a patch every measure would be useless', 'Mark the finding as solved and open it again when the patch arrives'], why: 'If an attacker cannot reach the interface, he cannot use the hole. The finding stays open with an end date.' },
        { q: 'A patched library still appears as vulnerable in the running service. What is the usual reason?', a: ['The service was not restarted and still uses the old file', 'The patch was damaged during the download', 'The scanner needs 24 hours until it recognises a new version'], why: 'A running program keeps the library that it loaded at the start. Only a restart brings the repaired one into memory.' },
      ],
      projects: ['lab-assessment'],
      completion: ['You can explain each letter of a CVSS vector', 'You sorted real findings with a reason that is not only the score', 'You scored at least 70% in the assessment'],
      bridge: 'When a weakness was open for too long, a strange file may already lie on the machine, and you must judge it without starting it.',
      replaces: [],
    },
    {
      key: 'malware-triage',
      title: 'Judge a suspicious file without running it',
      why: 'A user sends you an attachment and asks whether it is dangerous, and a wrong double-click would answer the question the hard way.',
      hours: 9,
      after: ['windows-traces', 'detection-rules', 'closed-lab'],
      objectives: ['Sort malware by what it does', 'Recognise a file by its content instead of its name', 'Use readable text and entropy as hints', 'Write a YARA rule and test it against clean files'],
      topics: ['Kinds of malware', 'File signatures', 'Entropy and packing', 'Readable strings', 'YARA', 'Safe handling'],
      terms: {
        'Malware': 'Software that is made to do harm.',
        'Ransomware': 'Malware that encrypts files and demands money, often after stealing a copy.',
        'Infostealer': 'Malware that collects passwords, cookies and wallets, sends them away and often disappears.',
        'Command and control': 'The server from which an attacker sends orders to infected machines, short C2.',
        'Static analysis': 'Examining a file without running it.',
        'Entropy': 'A measure of how random data looks, from 0 to 8 bits per byte.',
        'Packed': 'Compressed or encrypted so that the real program appears only when it runs.',
      },
      lesson: [
        ['Ask what it does', [
          'Names such as virus or trojan say little. Ask about four abilities instead. How does it arrive: attachment, stolen password, open hole? How does it stay: task, service, registry? Whom does it call? What does it want: encrypt, steal, send spam, calculate?',
          'A worm spreads without help. A trojan pretends to be useful. Ransomware wants to be noticed at the end. An infostealer wants the opposite. It may be gone after one minute, but the session cookies that it took still work elsewhere. So cleaning the PC is not enough. All sessions and passwords of this user must be ended and changed.',
        ]],
        ['Do not believe the name', [
          'A file name is only a label. The first bytes say more, because each format begins in a fixed way. The program finds that "invoice.pdf" starts with MZ, the mark of a Windows program. An honest invoice is never a program.',
          'It also prints the start of the SHA-256 value. With the full value you can ask public databases whether somebody already knows the file, without giving the file away. An upload is another matter. Others may be able to download it, and an attacker may notice that you found him. Never upload internal documents.',
        ], { lang: 'python', code: String.raw`
import hashlib
kinds = {b"MZ": "Windows program", b"%PDF": "PDF", b"PK\x03\x04": "ZIP or Office file",
         b"\x7fELF": "Linux program", b"\x89PNG": "PNG picture"}
files = {"invoice.pdf": b"MZ\x90\x00 harmless sample", "report.docx": b"PK\x03\x04 sample",
         "photo.png": b"\x89PNG sample"}
for name, data in files.items():
    kind = next((k for start, k in kinds.items() if data.startswith(start)), "unknown")
    print(f"{name:12} {kind:19} {hashlib.sha256(data).hexdigest()[:16]}")
` }],
        ['How random does it look?', [
          'Normal programs contain text, tables and repeated patterns. Packed ones look like noise. Entropy measures this. Zeros give 0, plain text about 3.7, compressed data almost 8.',
          'A program with a large section above roughly 7.2 is probably packed. That is a hint and not a verdict, because installers and games are compressed too. Together with a missing signature and a strange origin, the hint gains weight.',
        ], { lang: 'python', code: `
import random, zlib
from collections import Counter
from math import log2
def entropy(data):
    n = len(data)
    return -sum(c / n * log2(c / n) for c in Counter(data).values())
random.seed(1)
words = "server login file user date error open close read write".split()
text = " ".join(random.choices(words, k=20_000)).encode()
for name, data in (("only zeros", bytes(5000)), ("plain text", text),
                   ("compressed text", zlib.compress(text)),
                   ("random bytes", random.randbytes(50_000))):
    print(f"{name:16}{abs(entropy(data)):.2f} bits per byte")
` }],
        ['Read what the author left behind', [
          'Even a compiled program contains readable text. The program picks all runs of eight or more printable characters from an invented sample. Four lines tell a story: a Windows library, a web address, the registry key for autostart and a threat to the user.',
          'Each line leads to the next search. Which PC asked DNS for update.example? Who has this registry entry? But remember that an author can also plant false text to mislead you.',
        ], { lang: 'python', code: String.raw`
import re
data = (b"MZ\x90\x07\x00Kernel32.dll\x00\x02http://update.example/gate\x00\x9f\x03"
        b"Software\\Microsoft\\Windows\\CurrentVersion\\Run\x00ab\x00your files are locked\x04")
for found in re.findall(rb"[ -~]{8,}", data):
    print(found.decode())
` }],
        ['Find it again with YARA', [
          'YARA turns such observations into a rule. This one wants the MZ mark at position 0, a size below 2 MB and two of the three texts. One text alone would also fit honest programs. Test each rule against a folder with thousands of clean files before you use it on real machines.',
          'Handle samples only in the closed lab, inside a ZIP with a password, with a name that nobody starts by accident. To test a scanner you need no real malware. The harmless EICAR test file exists for this.',
        ], { lang: 'text', code: String.raw`
rule Training_Locker {
  strings:
    $note = "your files are locked" ascii wide nocase
    $run  = "CurrentVersion\\Run" ascii wide
    $gate = /https?:\/\/[a-z0-9.\-]+\/gate/
  condition:
    uint16(0) == 0x5A4D and filesize < 2MB and 2 of them
}
` }],
      ],
      example: 'A receptionist forwards "booking.pdf.exe". In ten minutes the analyst knows the type, the hash and one web address, and a search in the DNS log shows a second PC that asked for the same name yesterday.',
      resources: {
        'yara': 'Read the part on writing rules, especially strings and conditions, and run the rule of this lesson on a text file that you made yourself.',
      },
      exercises: [
        ['Write a program that walks through a folder and lists all files whose first bytes do not fit their extension. Try it on your download folder.', 'It finds a test file that you renamed from .png to .pdf, and it reports the unknown types separately.'],
        ['Calculate the entropy of ten files of different kinds: text, program, photo, ZIP, encrypted file from the cryptography module.', 'You have a sorted table and can explain why photo and encrypted file look alike.'],
        ['Write a YARA rule for a harmless program that you wrote yourself. Test it on this program and on 1,000 other files.', 'It finds your program, also after a new compilation with a small change, and nothing else.', '"yara -r rule.yar folder" searches a folder with its subfolders.'],
      ],
      tools: ['python', 'virtualbox'],
      otherTools: ['YARA'],
      skills: ['Static file analysis', 'YARA rules', 'Safe handling of samples'],
      quiz: [
        { q: 'A file consists of only four different bytes, each equally frequent. What is its entropy in bits per byte?', n: 2, unit: 'bits per byte', tol: 0.001, calc: '-4 * 0.25 * log2(0.25)', why: 'Four equally likely values need log2(4) = 2 bits. Random data with all 256 values would reach 8.' },
        { q: 'A user calls: a program flashed up for a second after he opened an attachment, and now everything looks normal. The scanner finds nothing. What do you assume?', a: ['An infostealer may have run, so end his sessions and change his passwords', 'Nothing happened, because damage would be visible on the screen by now', 'It was ransomware that failed, so a restart is enough'], why: 'This kind of malware works in a minute and leaves. What it stole works from any other computer.' },
        { q: 'A program has a section with an entropy of 7.8. What may you conclude?', a: ['It is packed or encrypted, which needs a closer look', 'It is malware, because honest programs always stay below 5', 'It is damaged, because random data cannot be executed'], why: 'Many honest installers are packed too. Origin, signature and behaviour must be added to the picture.' },
        { q: 'You found a suspicious document with customer data. How do you check it with a public service?', a: ['Search for its SHA-256 value only, and keep the document inside the company', 'Upload the document, because the service deletes it after the scan', 'Rename the document before the upload, so that nobody finds it'], why: 'The hash reveals nothing about the content. An upload may give the data to others, whatever the file is called.' },
        { q: 'A YARA rule contains only the text "CurrentVersion\\\\Run". What will happen on office PCs?', a: ['It reports many honest programs, because they start by themselves too', 'It reports nothing, because this text is always encrypted in malware', 'It reports only ransomware, because the key belongs to its autostart'], why: 'Chat programs, updaters and drivers use the same key. A useful rule combines several independent marks.' },
      ],
      projects: ['incident-report'],
      completion: ['You judged three harmless practice files by type, hash, entropy and text', 'Your YARA rule was tested on clean files', 'You scored at least 70% in the assessment'],
      bridge: 'You can judge one file, but a real attack touches many machines and people at once, and that needs a plan.',
      replaces: [],
    },
    {
      key: 'incident-response',
      title: 'Handle an incident from the first alert to the report',
      why: 'In the first hour people do things that destroy evidence or warn the attacker, unless the steps are clear beforehand.',
      hours: 10,
      after: ['log-collection', 'malware-triage'],
      objectives: ['Decide how serious an alert is', 'Build a timeline from several sources', 'Contain an attack without destroying evidence', 'Write a report that separates facts from assumptions'],
      topics: ['Phases and roles', 'Triage', 'Timeline', 'Containment', 'Evidence', 'Report and lessons'],
      terms: {
        'Incident': 'An event that harms the security of data or systems, or is about to do so.',
        'Triage': 'The quick decision how urgent something is and who takes care of it.',
        'Containment': 'Steps that stop an attack from spreading.',
        'Eradication': 'Removing everything that the attacker left behind, including the way in.',
        'Dwell time': 'The time between the first access of the attacker and the discovery.',
        'Chain of custody': 'The written record of who had a piece of evidence, when and for what.',
        'Playbook': 'A prepared list of steps for one kind of incident.',
      },
      lesson: [
        ['Before it burns', [
          'Good response starts months earlier. Who decides at 02:00 whether the web shop goes offline? Who speaks with customers and with the authorities? Where is the phone list if the mail server is the victim? Write the answers on one page and print it.',
          'The work itself has phases: detect and analyse, contain, remove, recover, learn. They overlap. While one person examines PC-14, another may already find FILE1. One person leads and does nothing else. A second one writes the log of all actions, with times in UTC.',
        ]],
        ['Ten minutes for a first judgement', [
          'An alert arrives. Answer four questions. Is it real, or a known false alarm? Which systems and accounts are involved? Is it still going on? What would be the worst result within a day?',
          'Then choose a level. One PC with a blocked file is low. A working login of an attacker is high, even if only one account is affected. An attacker on the server that manages all accounts is the highest level, and you wake people. Upgrade early. It is easier to send people home than to explain why you waited.',
        ]],
        ['One timeline for all sources', [
          'The scanner raised an alert on Wednesday at 08:15. That is not the beginning. The program sorts six entries from five sources, and the story turns around: the first step was an attachment on Monday at 09:41, on another machine.',
          'The attacker was inside for almost 47 hours before anybody noticed. This is the dwell time. The team then needed 50 minutes until both machines were isolated. Look also at the gap between Monday 09:44 and Wednesday 02:10. More than 40 hours without an entry do not mean that nothing happened. They tell you where to search next.',
        ], { lang: 'python', code: `
from datetime import datetime as dt
events = [("PC-14", "2026-03-02 09:41", "user opens invoice.zip"),
          ("alert", "2026-03-04 08:15", "scanner reports a tool on FILE1"),
          ("FILE1", "2026-03-04 02:10", "logon with the account of bilal"),
          ("PC-14", "2026-03-02 09:43", "new task 'Updater' is created"),
          ("team", "2026-03-04 09:05", "PC-14 and FILE1 are isolated"),
          ("proxy", "2026-03-02 09:44", "PC-14 contacts files.example every 5 min")]
events.sort(key=lambda e: e[1])
for source, time, what in events:
    print(time[5:], f"{source:7}{what}")
at = {what: dt.fromisoformat(time) for _, time, what in events}
first, alert, stop = (next(t for w, t in at.items() if key in w)
                      for key in ("opens", "scanner", "isolated"))
print("unnoticed:", alert - first, "| from alert to isolation:", stop - alert)
` }],
        ['Stop it, and keep the traces', [
          'The reflex is to switch the PC off. But running programs, open connections and keys exist only in memory. Isolate the machine instead: take it off the network and leave the power on. Save the memory first, then the disk, because the memory changes faster.',
          'Find out the extent before you act on single points. If you clean one of three machines, you only warn the attacker. Then act on all of them within the same hour, and end the open sessions of the accounts, not only the passwords. Every copy gets a hash and an entry in the custody list. In the sample, the last copy came back changed, so it cannot serve as evidence any more.',
        ], { lang: 'python', code: `
import hashlib
log = [("09:20", "omar", "disk image of PC-14 taken", b"image-bytes"),
       ("11:05", "sana", "copy received for analysis", b"image-bytes"),
       ("15:40", "sana", "copy returned", b"image-bytes!")]
start = hashlib.sha256(log[0][3]).hexdigest()
for time, person, what, data in log:
    same = hashlib.sha256(data).hexdigest() == start
    print(time, f"{person:5}{what:28}", "same" if same else "CHANGED")
` }],
        ['A report that people can use', [
          'The first page is for the management: what happened, what it means, what is done, what they must decide. Technical details follow behind it. Mark each statement as a fact or an assumption. "Bilal\'s account opened 212 files on FILE1" is a fact with a log line. "The attacker probably copied them" is an assumption, because the outgoing traffic was not recorded.',
          'Within two weeks, meet and ask what helped, what was missing and what will change. Do not look for a guilty person. "Bilal clicked" teaches nothing. "An attachment could create a scheduled task, and nobody saw it for two days" gives you two things to repair.',
        ]],
      ],
      example: 'A lawyer asks a firm two weeks after an attack when exactly the customer data was accessed. The team can answer in five minutes, because one person wrote down every step in UTC from the first hour.',
      resources: {
        'attack': 'Assign a technique to each line of the timeline in this lesson, and use the pages to find out which traces you would look for in the gap.',
      },
      exercises: [
        ['Write a playbook of one page for "a user typed the password on a false page": first ten minutes, first hour, first day.', 'A colleague who has never done it can follow the steps, and ending the open sessions is one of them.'],
        ['Take the timeline of the lesson. Write three hypotheses for the gap of 40 hours and name for each one the log that would confirm or refute it.', 'Each hypothesis can be proven wrong by a concrete entry.'],
        ['Play an incident with two friends for 45 minutes: one invents events and gives a new one every five minutes, one leads, one writes. Then swap the roles.', 'You have a written log with times, and a list of three things that you would prepare better.', 'Start with "The accountant cannot open any file".'],
      ],
      tools: ['python'],
      otherTools: ['Any shared notebook that also works without the company network'],
      skills: ['Incident response', 'Triage', 'Evidence handling', 'Incident reports'],
      quiz: [
        { q: 'First access: 3 March, 22:30 UTC. Alert: 7 March, 04:30 UTC. Isolation: 7 March, 06:00 UTC. What is the dwell time in hours?', n: 78, unit: 'h', calc: '3 * 24 + 6', why: 'From 3 March 22:30 to 6 March 22:30 are 72 h, and 6 more to 04:30 make 78 h. The isolation belongs to another number, the reaction time.' },
        { q: 'A PC is probably controlled by an attacker right now. What do you do with it first?', a: ['Take it off the network, leave it running and save the memory', 'Pull the power cable, so that the attacker cannot do anything more', 'Run a full scan of the virus scanner and wait for the result'], why: 'Without power, everything in memory is lost. A scan changes many files and lets the attacker continue.' },
        { q: 'Four machines are infected. You have found and understood one so far. What is the danger of cleaning it at once?', a: ['The attacker is warned and changes his tools on the other three', 'The user cannot work until the machine has been installed again', 'The other machines will be infected faster as soon as one is missing'], why: 'As long as he feels safe, you can learn the extent. An exception is damage that is happening now, such as encryption. Then you stop it immediately.' },
        { q: 'Which sentence belongs to the facts in a report?', a: ['The account opened 212 files between 02:14 and 02:31 UTC, according to the file server log', 'The attacker was a professional group from abroad', 'No data has left the company, since nobody noticed anything'], why: 'It has a source, a number and a time. The other two are guesses, and the last one confuses missing evidence with evidence.' },
        { q: 'An attacker used a stolen session of a cloud mailbox. The user changes the password. Why is this not enough?', a: ['The open session may stay valid until somebody ends it for all devices', 'The attacker knows the new password as well, because it is similar', 'The mailbox has to be deleted and created again in such cases'], why: 'A session is a separate key. End all sessions, then check mail rules, connected apps and second factors that the attacker may have added.' },
      ],
      projects: ['incident-report'],
      completion: ['You have a playbook, a timeline and one page of report from a played incident', 'You can explain why the power stays on', 'You scored at least 70% in the assessment'],
      bridge: 'The attacker is out, but the files are still encrypted, and now it matters whether the backups survived.',
      replaces: ['sec-m4'],
    },
    {
      key: 'backup-recovery',
      title: 'Prove that you can come back after ransomware',
      why: 'Attackers look for the backups first, and a backup that was never restored is only a hope.',
      hours: 7,
      after: ['hardening', 'incident-response'],
      objectives: ['Set a limit for lost data and for lost time together with the owners', 'Plan copies that an administrator account cannot delete', 'Calculate how long a restore takes', 'Test a restore and put systems into the right order'],
      topics: ['RPO and RTO', 'The 3-2-1 rule', 'Unchangeable copies', 'Restore time', 'Restore tests', 'Order of recovery'],
      terms: {
        'RPO': 'The largest acceptable loss of data, measured in time (recovery point objective).',
        'RTO': 'The longest acceptable time until a system works again (recovery time objective).',
        'Immutable backup': 'A copy that nobody can change or delete before a fixed date, not even an administrator.',
        'Offline copy': 'A copy without any connection to the network, for example a disk in a safe.',
        'Restore': 'Bringing data back from a backup.',
        'Dependency': 'A system that must run before another one can work.',
      },
      lesson: [
        ['Two limits, set by the owner', [
          'A shop makes its backup every night at 02:00. At 17:00 the database breaks. All orders of 15 hours are gone. Is that acceptable? Only the owner of the shop can say. The largest acceptable loss is the RPO. If the answer is one hour, the shop needs hourly copies.',
          'The second limit is the RTO: how long may the shop be closed? Both limits cost money, and shorter ones cost more. So ask for each system separately. The shop may need 1 hour and 4 hours. For the photo archive, one day and one week are fine.',
        ]],
        ['Copies that the attacker cannot reach', [
          'An old rule says 3-2-1: three copies, on two kinds of storage, one of them in another place. It protects against fire and broken disks. Ransomware changed the picture. The attacker has the account of an administrator, and he deletes the backups before he encrypts anything. A network drive that is always connected is encrypted together with the rest.',
          'So one copy must be out of reach: offline, or immutable for 30 days. The backup system needs its own accounts, separate from the normal administration, with a second factor. The backup server fetches the data itself. The other servers get no right to delete there.',
        ]],
        ['How long does it really take?', [
          'The backup of 4 TB lies in the cloud, and the line has 200 Mbit/s. The program multiplies the data by 8 to get bits and divides by the usable speed. The result is 55.6 hours, more than two days. If the RTO is 24 hours, this plan has failed already on paper.',
          'Over the office network it takes 14.8 hours, from a local disk 7.4. Then come installing, testing and mistakes. A sensible design keeps a local copy for speed and a distant one for the worst case.',
        ], { lang: 'python', code: `
data_tb = 4
lines = (("internet line", 200, 0.8), ("office network", 1000, 0.6), ("local disk", 1600, 0.75))
for name, mbit, usable in lines:
    hours = data_tb * 1e12 * 8 / (mbit * 1e6 * usable) / 3600
    print(f"{name:15}{hours:6.1f} h")
` }],
        ['A green tick is not a restore', [
          'The backup program reports "successful" every night. It copied something. Whether the copy can be used, only a restore shows. The program compares a restored folder with a list of hashes from a healthy day. One file is fine, one is different, one is missing.',
          'In a real case, "different" needs a second look. Data changes every day, so test with files that should not change, and start the application as well. Also choose the right day. If the attacker came in on 2 March, the copy of 3 March brings his back door with it. Restore data from the latest copy, and systems from a clean installation.',
        ], { lang: 'python', code: String.raw`
import hashlib
def listing(files):
    return {name: hashlib.sha256(data).hexdigest() for name, data in files.items()}
saved = listing({"orders.db": b"8213 rows", "prices.csv": b"lamp;40", "logo.png": b"pixels"})
restored = listing({"orders.db": b"8213 rows", "prices.csv": b"\x91\x07\xee"})
for name in saved:
    if name not in restored:
        print(f"{name:11}missing")
    else:
        print(f"{name:11}{'ok' if restored[name] == saved[name] else 'different'}")
` }],
        ['What comes first', [
          'Everybody wants the web shop back first. But the shop needs its database, the database needs the login service, and that needs DNS. The program sorts the systems by these dependencies and adds the hours. If all work runs in parallel where possible, the shop is ready after 12 hours.',
          'The list often reveals a circle: the passwords for the backup system are stored on the encrypted file server. Print them and put them into the safe.',
        ], { lang: 'python', code: `
from graphlib import TopologicalSorter
needs = {"DNS": [], "login service": ["DNS"], "database": ["DNS", "login service"],
         "file server": ["login service"], "web shop": ["database", "payment link"],
         "payment link": ["DNS"]}
hours = {"DNS": 1, "login service": 4, "database": 5, "file server": 6,
         "web shop": 2, "payment link": 1}
ready = {}
for system in TopologicalSorter(needs).static_order():
    ready[system] = max((ready[n] for n in needs[system]), default=0) + hours[system]
for system, hour in sorted(ready.items(), key=lambda x: x[1]):
    print(f"after {hour:2} h  {system}")
` }],
      ],
      example: 'An engineering office finds its network drive with all backups encrypted. A disk that the secretary changes every Friday and takes to the bank saves everything except four days of work.',
      resources: {
        'attack': 'Read the techniques "Data Encrypted for Impact" (T1486) and "Inhibit System Recovery" (T1490), and check which of the listed steps your own backup would survive.',
      },
      exercises: [
        ['Set RPO and RTO for five systems of your college, family business or household, and write one sentence of reason for each.', 'Not all values are equal, and you know who agreed to them.'],
        ['Back up a folder of your lab server, delete it and restore it. Compare with a list of hashes and stop the time.', 'All files are ok, and you have a measured time per GB.', '"sha256sum" can write a list for a whole folder together with "find -type f".'],
        ['Calculate the restore time for your own most important data over your internet line. Compare it with the time that you could wait.', 'You state data in GB, the measured speed and the assumed share that is usable.'],
      ],
      tools: ['python', 'virtualbox'],
      otherTools: ['An external disk', 'Any backup program, for example restic or BorgBackup'],
      skills: ['Backup design', 'Recovery planning', 'Restore testing'],
      quiz: [
        { q: 'You must restore 900 GB over a line of 500 Mbit/s, of which 80% is usable. How many hours does it take?', n: 5, unit: 'h', tol: 0.01, calc: '900e9 * 8 / (500e6 * 0.8) / 3600', why: '900 GB = 7,200,000 Mbit. Divided by 400 Mbit/s that is 18,000 s, or 5 hours.' },
        { q: 'A clinic can lose at most 30 minutes of its appointments. What does this number tell the technician?', a: ['How often copies must be made, here at least every half hour', 'How long the restore may take before the clinic opens again', 'How long old copies must be kept before they may be deleted'], why: 'It is the RPO. The time until the system works again is the RTO, and the age of the oldest copy is the retention.' },
        { q: 'Which copy survives an attacker who has the account of the main administrator?', a: ['A copy that is locked for 30 days in a system with separate accounts', 'A second copy on a network drive that only administrators can open', 'A snapshot on the same server, because ransomware cannot see it'], why: 'Everything that this account can delete is lost. Snapshots and drives are usually the first targets.' },
        { q: 'The attacker entered on 2 March and encrypted on 9 March. How do you restore the web server?', a: ['Install the system freshly and take only checked data from the latest good copy', 'Restore the whole server from 8 March, because this copy is the newest', 'Remove the encryption program and continue with the same system'], why: 'Copies between 2 and 9 March may contain the back door. The data is needed, the possibly changed system is not.' },
        { q: 'The backup report has been green for two years, and nobody has ever restored anything. What do you say to the management?', a: ['We do not know whether we can recover, and I propose a test this month', 'We are safe, because 700 successful reports are strong evidence', 'We should buy a second backup program that checks the first one'], why: 'The report shows that a program ran. Only a restore on another machine shows that a company can work with the result.' },
      ],
      projects: ['incident-report'],
      completion: ['You restored a folder, checked it by hashes and know the time per GB', 'You can name a copy that a stolen administrator account cannot delete', 'You scored at least 70% in the assessment'],
      bridge: 'You master single attacks on known systems, and the advanced level turns to attackers who try to look like normal traffic and normal users.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'lab-assessment', title: 'Assess three lab machines and write a repair plan', hours: 20,
      problem: 'A small company, played by your lab, asks for a vulnerability assessment. You agree on a written scope, examine three machines, remove false findings, and deliver a plan that tells the company what to do in which week.',
      useCase: 'Consultants and internal teams sell exactly this product. Its value lies in the order and the reasons, not in the length of the scanner output.',
      skills: ['Vulnerability assessment', 'Prioritisation', 'Web testing', 'Report writing'], tools: ['nmap', 'virtualbox', 'docker-desktop', 'burpsuite', 'git'], otherTools: ['Trivy', 'OWASP Juice Shop'],
      materials: 'Three machines in your closed lab: the hardened server from the last level, a second Linux server whose updates are at least three months old, and a machine with Juice Shop in a container. All of it is free. You need 8 GB of memory if you start two machines at a time.',
      requires: ['closed-lab', 'vulnerability-management', 'web-weaknesses'],
      steps: [
        ['Write the scope', 'Write one page: three addresses, start and end, allowed methods, no tests that stop a service, a contact person, and what happens with the collected data. Let a friend play the customer and sign.'],
        ['Take the inventory', 'Find all hosts, ports and versions with Nmap. Note purpose, owner and value (1 to 3) of each machine. Compare the scan with the port list on the machine.'],
        ['Collect weaknesses', 'On both Linux servers, list missing security updates with a login. Scan the container image with Trivy. Test the web shop by hand for access control, injection and XSS, at most five findings.'],
        ['Remove false findings', 'Check at least 15 findings one by one: is the function used, is the repair already in the package, can the port be reached? Keep a list of rejected ones with the reason.'],
        ['Rate', 'Give each remaining finding a CVSS score with version and vector, the reach, the value of the system and a note about real use. Compute an order with your own documented formula.'],
        ['Plan four weeks', 'Assume that the company has 12 hours of work per week. Estimate the effort of each repair and fill the weeks. Combine findings that one update solves.'],
        ['Repair and verify', 'Repair the first five entries yourself. Scan again and show the state before and after.'],
        ['Present', 'Explain the result to the friend in ten minutes: the three most important points first, then the plan. Note which questions he or she asked.'],
      ],
      deliverables: ['The signed scope', 'The report with a summary page, 10 to 20 rated findings and the list of rejected ones', 'The four-week plan with hours and owners', 'Scans before and after the five repairs'],
      expected: 'The raw output has 100 or more lines, the report about 15 findings, and the plan about 6 actions, because one update often closes many holes at once.',
      rubric: [
        ['Scope and safety', 15, 'No action outside the signed scope, and the log of the test shows it'],
        ['Correct findings', 30, 'Each finding can be repeated, and at least 15 raw findings were checked, with reasons for the rejected ones'],
        ['Order', 30, 'The order uses reach, real use and value, and at least one finding stands above another with a higher score for a stated reason'],
        ['Plan and language', 25, 'The plan fits into 12 hours per week, and the summary page can be read without technical knowledge'],
      ],
      mistakes: ['The scanner output is pasted into the report. Write your own sentence for each finding, or leave it out', 'All findings above 9 stand at the top, although some cannot be reached. Add the reach before you sort', 'The second scan runs before the service was restarted and still shows the hole. Restart, then scan'],
      extensions: ['Repeat the assessment after four weeks and draw the number of open findings per week', 'Add a Windows machine and compare how its missing updates are found'],
      documentation: 'Keep scope, raw results, decisions and report in separate folders, so that raw data can be deleted after the agreed time.',
      portfolio: 'Show the summary page, one finding and the plan. State clearly that the company is invented and the machines are your own.',
      interview: 'Explain one finding that you rejected and one that you moved up against its score.',
      safety: 'Stay inside your lab and your scope. Scans can stop fragile devices, so never test machines that control something physical.',
    },
    {
      key: 'detection-pack', title: 'Build a tested set of ten detection rules', hours: 20,
      problem: 'A company collects logs, but nobody has rules for them. You choose ten methods of attackers, write one rule for each, test every rule with good and bad events, and measure how many false alerts a normal week would bring.',
      useCase: 'Detection engineers maintain such a collection like software, with versions, tests and reviews, and new colleagues learn from it how the team thinks.',
      skills: ['Detection engineering', 'Sigma', 'Testing', 'ATT&CK'], tools: ['python', 'git', 'virtualbox', 'vscode'], otherTools: ['Sigma', 'Sysmon or auditd'],
      materials: 'Logs from your own lab: the Linux server, and if possible a Windows machine with Sysmon. Add one week of normal events, at least 50,000 lines, recorded in your lab or created by a script with a fixed seed.',
      requires: ['log-collection', 'detection-rules'],
      steps: [
        ['Choose ten methods', 'Pick ten techniques from ATT&CK that leave traces in logs you really have. Include at least one each for login, persistence, execution, deleted logs and data leaving the network. Note the number and the log source.'],
        ['Bring the events into one form', 'Write a small reader that turns your sources into JSON lines with the same field names and UTC. Reject and count lines that do not fit.'],
        ['Trigger each behaviour', 'Create the traces yourself in the lab with harmless actions: a new account, a scheduled job, a cleared log, many failed logins, a program started from a temporary folder. Save the events as positive examples.'],
        ['Write the rules', 'Write eight rules in Sigma and two in Python with a time window. Each has a description, a level, known false alarms and two sentences for the analyst: what to check first, and what to do if it is real.'],
        ['Write the tests', 'Each rule gets at least two events that must match and three that must not, including one attempt to avoid the rule. All tests run with one command.'],
        ['Measure the noise', 'Run all rules over the normal week. Count alerts per rule and day. Improve every rule with more than five alerts per day, and note what you gave up for it.'],
        ['Draw the coverage', 'Make a table: technique, rule, log source, tested on, known gap. Mark five important techniques that you do not cover, with the missing log source.'],
      ],
      deliverables: ['A Git repository with ten rules, events and tests', 'A table with alerts per rule before and after the tuning', 'The coverage table with five open gaps', 'A README that explains how to add a rule'],
      expected: 'All tests pass with one command, the ten rules together raise fewer than 15 alerts per day in the normal week, and each of your triggered behaviours is found.',
      rubric: [
        ['Rules', 30, 'Ten rules describe behaviour and not only fixed names or hashes, and each has a text for the analyst'],
        ['Tests', 25, 'At least 50 test events, and the attempt to avoid a rule is documented, whether it was caught or not'],
        ['Noise', 25, 'Alerts per day are measured before and after tuning, and every exception is narrow and explained'],
        ['Honest coverage', 20, 'Gaps are listed with the reason, and nothing is called covered without a test'],
      ],
      mistakes: ['The rule matches the exact command of your own test. Change the command slightly and look whether it still matches', 'The normal week contains only empty nights. Add updates, backups and an administrator at work', 'An exception for a whole server removes the noise and the view. Limit it to program, account and command'],
      extensions: ['Convert the Sigma rules for a real SIEM such as the one in the final project', 'Let a friend attack your lab with permission, and count which steps the rules saw'],
      documentation: 'Every rule file answers four questions: what is searched, why it matters, what it misses, and who changed it last.',
      portfolio: 'Link the repository and show one rule from the first noisy version to the last one with its numbers.',
      interview: 'Describe a rule that you made less sensitive on purpose, and how you decided that this was right.',
      safety: 'Trigger behaviour only on your own lab machines and only with harmless actions. No real malware is needed.',
    },
    {
      key: 'incident-report', title: 'Investigate a staged incident and report it', hours: 22,
      problem: 'A friend, or a script that you wrote a week earlier, leaves the traces of an attack in your lab: a guessed password, a new account, a scheduled job, copied files and a deleted log. You start with a single alert and must find out what happened, stop it, recover and report.',
      useCase: 'Every response team trains with staged cases, because the first real one is a bad moment to learn the order of steps.',
      skills: ['Incident response', 'Timeline analysis', 'Evidence handling', 'Report writing'], tools: ['virtualbox', 'wireshark', 'python', 'git'], otherTools: ['YARA'],
      materials: 'Two lab machines, central log collection on a third one or on the host, and a packet capture of the lab network that runs during the staged attack. Prepare 8 to 12 traces, all harmless, with a sealed list of the truth. The "stolen" data is a folder with 300 invented customer files.',
      requires: ['incident-response', 'backup-recovery', 'malware-triage'],
      steps: [
        ['Prepare the ground', 'Set all clocks by one source, start the central logs and the capture, make a backup of both machines and write your one-page plan with roles and phone numbers. Verify that the logs arrive.'],
        ['Stage the attack', 'Let a friend carry out the traces over two days, or start your script with random times. The file with the truth stays closed. Include one trace on a machine that the alert does not mention.'],
        ['Triage the alert', 'Begin with one alert, for example a new administrator. Write within ten minutes: real or not, affected systems, still active or not, level, next step.'],
        ['Collect evidence', 'Save memory or at least the process and connection lists, then logs and disk image or snapshot. Calculate hashes and start the custody list.'],
        ['Build the timeline', 'Join logs of both machines, central logs and capture into one table in UTC. Give each line a source and mark gaps. Assign a technique from ATT&CK to each step of the attacker.'],
        ['Contain and remove', 'Decide what you block, in which order and why. Remove account, job and files, close the way in, and check that nothing comes back after a restart.'],
        ['Recover', 'Restore the customer files, compare hashes, and note RPO and RTO as they really were.'],
        ['Report and learn', 'Write the report: one page for the management, then timeline, evidence, open questions. Open the sealed list and count what you missed. Add three improvements with owner and date.'],
      ],
      deliverables: ['The incident log with all actions and times', 'The timeline with sources, at least 15 lines', 'The custody list with hashes', 'The report with one page for the management', 'The comparison with the truth'],
      expected: 'You find at least 80% of the staged traces, including the one on the second machine, and you can say for each missed trace which log would have shown it.',
      rubric: [
        ['Investigation', 30, 'At least 80% of the traces are found, and every statement points to a line of evidence'],
        ['Evidence and order', 20, 'Volatile data was saved first, hashes are recorded, and no step destroyed a trace without a written reason'],
        ['Containment and recovery', 25, 'The way in is closed, nothing returns after a restart, and the restored files are verified'],
        ['Report', 25, 'Facts and assumptions are separated, and a manager can take the needed decisions from page one'],
      ],
      mistakes: ['The investigation stops at the first explanation. Search for the same account and address on every other machine', 'The deleted log is treated as a dead end. Use the central copy, the capture and the file times', 'The report is written at the end from memory. Fill the log during the work, with the time next to each action'],
      extensions: ['Repeat with a friend who invents his own traces, and give him a time limit too', 'Turn three observations into detection rules and run them over the saved logs'],
      documentation: 'Keep the evidence read-only and work on copies. Write each command that produced a finding next to the finding.',
      portfolio: 'Publish the report and the comparison with the truth. A missed trace with a good explanation shows more than a perfect result.',
      interview: 'Tell the case in three minutes: the alert, the turning point, the decision that you would take differently today.',
      safety: 'Use only invented customer data and harmless traces in your own lab.',
    },
  ],
};
