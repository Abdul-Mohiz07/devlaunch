export default {
  goal: 'Find attackers who hide in normal traffic, protect cloud accounts and company identities, and discover design flaws before a system is built.',
  modules: [
    {
      key: 'network-hunting',
      title: 'Find hidden connections in network records',
      why: 'An intruder who uses normal programs raises no virus alert, but he still has to call home and carry his loot away.',
      hours: 10,
      after: ['packets', 'detection-rules', 'incident-response'],
      objectives: ['Explain when flow records are better than full packets', 'Find regular calls with a simple statistic', 'Recognise data that leaves inside DNS questions', 'Compare each machine with its own past', 'Write a small Suricata rule'],
      topics: ['Flow records and Zeek', 'Beacons', 'DNS tunnels', 'Exfiltration', 'Suricata rules', 'Hypotheses'],
      terms: {
        'Flow record': 'One line per connection with addresses, ports, duration and bytes, but without the content.',
        'Sensor': 'A machine that sees a copy of the traffic and writes records or alerts.',
        'Beacon': 'A regular short call of an infected machine to the server of the attacker.',
        'Jitter': 'A random change of the pause between calls, which hides the regular pattern.',
        'Exfiltration': 'Carrying stolen data out of a network.',
        'Threat hunting': 'Searching for attackers without an alert, guided by a hypothesis.',
      },
      lesson: [
        ['Keep the diary, not the film', [
          'Full packets of a busy line with 1 Gbit/s fill more than 10 TB per day. A flow record needs about 200 bytes per connection, so you can keep months. Zeek writes such records: conn.log for connections, dns.log for questions, ssl.log for encrypted ones with the server name. The content is missing, but most of it is encrypted anyway.',
          'The place of the sensor decides what you see. Behind the router that hides internal addresses, all PCs look like one. Put it on the inside, and add a second one between the office and the servers. Otherwise you never see an attacker who moves from PC to server.',
        ]],
        ['A heart that beats too regularly', [
          'Infected machines ask their server for orders, for example every five minutes. People do not work like this. The program calculates the pauses between connections and divides their spread by their mean. A person reading news gets 1.34. A perfect timer gets 0.00.',
          'Attackers add jitter. With a random change of up to 20%, the value is still only 0.12, far away from a person. But the first line is an honest update service. Regular does not mean bad. Next, ask how old the name is, how many machines contact it, and which program does it. A name that one single PC calls all night deserves your time.',
        ], { lang: 'python', code: `
import random
from statistics import mean, pstdev
random.seed(3)
def machine(pause, jitter, n=40):
    t, out = 0, []
    for _ in range(n):
        t += pause * random.uniform(1 - jitter, 1 + jitter)
        out.append(t)
    return out
person, t = [], 0
for _ in range(40):
    t += random.choice([2, 3, 5, 8, 400, 900])
    person.append(t)
for name, seen in (("updates.example", machine(300, 0.0)),
                   ("cdn-77.example", machine(300, 0.2)), ("news.example", person)):
    gaps = [b - a for a, b in zip(seen, seen[1:])]
    print(f"{name:16} every {mean(gaps):4.0f} s, variation {pstdev(gaps) / mean(gaps):.2f}")
` }],
        ['Letters inside the address', [
          'A firewall blocks everything except DNS. An attacker can still send data: he puts it into the name that he asks for. The question travels through your own DNS server to his. The program groups questions by the last two parts of the name.',
          'Both domains get 120 questions. But the shop has 3 different names with 3 letters, and the other has 120 different ones with 42 characters. Long names that never repeat are the sign. Some honest services do the same, for example virus scanners that look up hashes, so keep a short list of known ones.',
        ], { lang: 'python', code: `
import hashlib
from collections import defaultdict
queries = ["www.shop.example", "ftp.shop.example", "img.shop.example"] * 40
queries += [f"{hashlib.sha256(str(i).encode()).hexdigest()[:40]}.t.odd.example"
            for i in range(120)]
groups, count = defaultdict(set), defaultdict(int)
for q in queries:
    parts = q.split(".")
    parent = ".".join(parts[-2:])
    groups[parent].add(".".join(parts[:-2]))
    count[parent] += 1
for parent, names in groups.items():
    length = sum(map(len, names)) / len(names)
    print(f"{parent:14}{count[parent]} questions, {len(names):3} different, {length:.0f} characters")
` }],
        ['Compare a machine with itself', [
          'The backup server sends 80 GB every day, and PC-14 sends 910 MB. A fixed limit would report the wrong one. So compare each machine with its own past. The program takes the median of six days and the typical distance from it. The median ignores single strange days better than the mean does.',
          'For PC-14, today is 348 typical distances away. For the backup server it is 0.2. A holiday or a new project can also cause a jump. The number gives you an order for your questions, not a verdict.',
        ], { lang: 'python', code: `
from statistics import median
sent_mb = {"PC-03": [40, 55, 38, 61, 47, 52, 44], "PC-14": [35, 42, 39, 44, 37, 40, 910],
           "BACKUP": [82000, 79500, 80100, 81200, 80800, 79900, 80600]}
for host, days in sent_mb.items():
    usual = median(days[:-1])
    spread = median(abs(d - usual) for d in days[:-1])
    distance = (days[-1] - usual) / max(spread, 1)
    print(f"{host:7}usual {usual:7,.0f} MB, today {days[-1]:6,} MB, distance {distance:6.1f}")
` }],
        ['From a hunt to a rule', [
          'A hunt starts with a sentence that can be wrong: "If somebody controls a PC, it calls one rare name at regular times." You name the data, search, and write down the result, also when you find nothing. If the search was useful, turn it into a rule that runs by itself.',
          'For a known pattern, Suricata reads the traffic and reports at once. The rule below says: DNS from our network to anywhere, name contains "odd.example". Each rule needs its own number (sid) and a version (rev).',
        ], { lang: 'text', code: `
alert dns $HOME_NET any -> any any (msg:"LAB question for odd.example"; \\
  dns.query; content:"odd.example"; nocase; endswith; \\
  classtype:trojan-activity; sid:1000001; rev:1;)
` }],
      ],
      example: 'A hunter lists all names that only one computer contacted last week. Among 90 of them is a "weather" service that a laptop in accounting calls every 10 minutes, also on Sunday.',
      resources: {
        'zeek': 'Read the parts about conn.log and dns.log, and mark the fields that the three programs of this lesson would need.',
        'suricata': 'Read how a rule is built and which keywords exist for DNS and TLS.',
      },
      exercises: [
        ['Run Zeek on a capture from your lab ("zeek -r file.pcap") and calculate the variation of the pauses for each pair of address and name.', 'You have a sorted list, and you can explain the five most regular entries.', 'Use only pairs with at least 10 connections.'],
        ['Change the jitter in the program to 0.5 and 0.9. When does the statistic stop helping, and what else could you measure?', 'You state both values and name at least one other feature, for example equal amounts of data per call.'],
        ['Write a hypothesis, the data source, the search and the possible honest explanations for "an attacker uses remote desktop between office PCs".', 'The search has a clear result that would prove the hypothesis wrong.', 'Which PCs normally accept connections on port 3389?'],
      ],
      tools: ['wireshark', 'python'],
      otherTools: ['Zeek', 'Suricata'],
      skills: ['Network monitoring', 'Threat hunting', 'Zeek and Suricata', 'Baselines'],
      quiz: [
        { q: 'Each DNS question can carry 30 bytes of stolen data. How many questions does a thief need for a file of 6 MB (6,000,000 bytes)?', n: 200000, unit: 'questions', calc: '6000000 / 30', why: '6,000,000 / 30 = 200,000 questions. This number is why DNS tunnels are easy to see if anybody counts questions per machine.' },
        { q: 'A PC contacts a name exactly every 3,600 seconds. 180 other PCs do the same at different minutes. What is the most likely explanation?', a: ['An update or monitoring program that is installed on all PCs', 'A worm, because so many machines behave in the same way', 'A person who looks at the same page every hour'], why: 'Regular and common points to installed software. Verify it once with the program name, then add it to the known list.' },
        { q: 'Where do you place a sensor to see an attacker who moves from an office PC to the file server?', a: ['Between the office network and the servers', 'In front of the router on the line to the provider', 'On the file server, but only on its internet connection'], why: 'This traffic never leaves the company. A sensor at the border of the network does not see it.' },
        { q: 'The file server sent 4 GB to the internet yesterday. Usually it is 4 GB per day, with small differences. What does the comparison with its past say?', a: ['Nothing unusual, although a slow theft could still hide in it', 'It is an attack, because a file server should never send anything out', 'The measurement is wrong, because two equal days cannot happen'], why: 'The method finds changes. Something that was wrong from the first day looks normal, so ask once why this server sends data at all.' },
        { q: 'You hunted for beacons for two days and found none. What belongs in your notes?', a: ['Hypothesis, data, time range, search and what it could not see', 'Only the sentence that the network is clean', 'Nothing, because a hunt without a finding has no result'], why: 'The next hunter needs to know what was checked and what was not, for example a network part without a sensor.' },
      ],
      projects: ['beacon-hunt'],
      completion: ['You found a regular call that you created yourself in your lab', 'You wrote down one hunt with hypothesis, data and result', 'You scored at least 70% in the assessment'],
      bridge: 'In your own network you own every cable, but in the cloud there is no cable to listen to, and a single setting replaces the whole firewall.',
      replaces: [],
    },
    {
      key: 'cloud-security',
      title: 'Check a cloud account for the mistakes that matter',
      why: 'In the cloud, one wrong line in a policy can show a database to the whole world within seconds.',
      hours: 9,
      after: ['hardening', 'log-collection', 'web-weaknesses'],
      objectives: ['Say which part the provider protects and which part you must protect', 'Decide by hand and by program whether a policy allows an action', 'Find public storage, open ports and old keys in an inventory', 'Reduce the risk of a container image'],
      topics: ['Shared responsibility', 'Access policies', 'Configuration checks', 'Keys and roles', 'Containers', 'Audit logs'],
      terms: {
        'Shared responsibility': 'The split of duties: the provider protects the platform, you protect what you put on it and how you set it.',
        'IAM': 'The system of a cloud that decides which identity may do what, short for identity and access management.',
        'Policy': 'A text with rules that allow or deny actions on resources.',
        'Role': 'A set of rights that a person or a machine takes on for a limited time.',
        'Container image': 'A package with a program and everything that it needs to run.',
        'Audit log': 'The record of all calls to the management interface of a cloud.',
      },
      lesson: [
        ['Who protects what', [
          'The provider guards the building, the hardware and the software that shares it out. You decide who may log in, what is public and whether anybody reads the logs. If you rent a virtual machine, you also install its updates. If you rent a finished database, the provider does that, but you still choose the password and who can reach it.',
          'Everything is controlled by calls to one interface. Whoever has a key with enough rights can copy the disk of a server from another continent, without ever touching the server. So identity is the new wall.',
        ]],
        ['Read a policy like a machine', [
          'Most cloud policies follow the same logic. Without a rule, everything is refused. An "Allow" opens. A "Deny" always wins, no matter where it stands. This is different from a firewall list, where the order decides.',
          'The program uses a simplified policy with an invented storage service. Reading a price list is allowed. The payroll file also fits "shop/*", but the Deny refuses it. Deleting is refused because no rule mentions it. When you review real policies, look first for a star in the action together with a star in the resource. This combination makes somebody an administrator, whatever the role is called.',
        ], { lang: 'python', code: `
from fnmatch import fnmatchcase
policy = [{"Effect": "Allow", "Action": "storage:Get*", "Resource": "shop/*"},
          {"Effect": "Allow", "Action": "storage:Put*", "Resource": "shop/images/*"},
          {"Effect": "Deny", "Action": "*", "Resource": "shop/payroll/*"}]
def allowed(action, resource):
    fits = [p["Effect"] for p in policy
            if fnmatchcase(action, p["Action"]) and fnmatchcase(resource, p["Resource"])]
    return "Deny" not in fits and "Allow" in fits
for action, resource in (("storage:GetObject", "shop/prices.csv"),
                         ("storage:GetObject", "shop/payroll/may.csv"),
                         ("storage:DeleteObject", "shop/prices.csv"),
                         ("storage:PutObject", "shop/images/lamp.png")):
    print("yes" if allowed(action, resource) else "no ", action, resource)
` }],
        ['Four checks on the whole account', [
          'A cloud can list everything that you own. So a program can check all of it every day. This one looks for public storage, administration ports that are open to the internet, old keys and things without an owner.',
          'The product pictures are public on purpose and carry a mark that says so. The backup files are public by mistake, and "encrypted: True" does not help. The storage decrypts the files for everybody who may read them. Fix the public backups first. Somebody may already be copying them, so look into the access log as well.',
        ], { lang: 'python', code: `
resources = [
    {"id": "backup-files", "type": "storage", "public": True, "encrypted": True, "owner": "it"},
    {"id": "product-pics", "type": "storage", "public": True, "encrypted": True,
     "owner": "web", "tag": "public-ok"},
    {"id": "vm-7", "type": "machine", "open": [("0.0.0.0/0", 443), ("0.0.0.0/0", 22)],
     "owner": None},
    {"id": "deploy-key", "type": "key", "age_days": 512, "owner": "web"}]
def problems(r):
    if r["type"] == "storage" and r["public"] and r.get("tag") != "public-ok":
        yield "everybody can read it"
    for network, port in r.get("open", []):
        if network == "0.0.0.0/0" and port in (22, 3389, 5432):
            yield f"port {port} is open to the internet"
    if r.get("age_days", 0) > 90:
        yield f"key is {r['age_days']} days old"
    if not r["owner"]:
        yield "nobody owns it"
for r in resources:
    for p in problems(r):
        print(f"{r['id']:13}{p}")
` }],
        ['Keys that run away', [
          'A long-lived key works from everywhere until somebody blocks it. It lands in a repository, in a chat or in a build log. Prefer roles: the machine gets a key that expires after a short time and renews itself.',
          'Roles have a weak spot too. The virtual machine fetches its key from an internal address, 169.254.169.254. If a web application loads any address that a visitor types, he can ask it for this one. This flaw is called SSRF. Let the application load only from a fixed list of hosts, and switch on the protected version of this service, which demands a special request first. If a key has leaked: block it, read in the audit log what it did, then look for new users and machines.',
        ]],
        ['Small images, few rights', [
          'A container shares the kernel with its host. It separates programs, but less strictly than a virtual machine. Two habits help most. Use a small base image, because a tool that is not inside needs no patch and helps no intruder. And do not run as root.',
          'Write secrets never into the image. Each line creates a layer, and a file that a later line deletes can still be read in the earlier one. Scan images when you build them, and again every week, because new holes in old images become known all the time.',
        ], { lang: 'dockerfile', code: `
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
RUN useradd --no-create-home runner
USER runner
CMD ["python", "app.py"]
` }],
      ],
      example: 'A start-up gets a bill that is thirty times higher than usual. A key in an old public repository had started machines in a region that nobody watched, and the audit log shows the first call eleven days earlier.',
      resources: {
        'trivy': 'Read the part on finding wrong configurations, and scan the Dockerfile of this lesson and one with "USER root".',
        'owasp-cheatsheets': 'Read the pages on server-side request forgery and on container security, and note three rules that a program could check.',
      },
      exercises: [
        ['Extend the policy with a role that may only delete files in "shop/tmp/". Write six test calls, three of which must be refused.', 'All six results are as expected, also for a file in payroll.'],
        ['Add two checks to the inventory program: machines without a backup and storage without an access log. Sort the output by urgency.', 'The public backup stands above the missing log, and the order comes from the program and not from your hand.'],
        ['Build the image of the lesson with a small program and compare it with one on the full "python:3.12" image: size and number of known holes.', 'You have a table with both values for both images, and you know which holes have a repair.', 'Use "docker image ls" and "trivy image NAME".'],
      ],
      tools: ['docker-desktop', 'python'],
      otherTools: ['Trivy'],
      skills: ['Cloud security', 'Access policies', 'Configuration checks', 'Container security'],
      quiz: [
        { q: 'An account has 60 roles. A review finds that each role uses on average 14 of its 200 allowed actions. How many percent of the rights are unused?', n: 93, unit: '%', tol: 0.01, calc: '(1 - 14 / 200) * 100', why: '14 / 200 = 7% are used, so 93% only help an attacker. The list of used actions is the draft of a better policy.' },
        { q: 'Rule 1 denies all actions on "hr/*". Rule 2, further down, allows reading "hr/news.txt". Can the file be read?', a: ['No, because a Deny always wins, wherever it stands', 'Yes, because the second rule is more precise than the first one', 'Yes, because the last matching rule decides, as in many firewalls'], why: 'In this logic order and precision do not matter. To make the exception possible, the Deny itself has to leave the file out.' },
        { q: 'A storage area is public by mistake, but "encrypted at rest". What does the encryption do for you here?', a: ['It does not stop visitors, because the service decrypts for everybody who may read', 'It protects the data, because visitors only get unreadable bytes', 'It slows visitors down, so that you have time to react'], why: 'Encryption at rest helps when a disk is stolen from the data centre. Access is decided by the policy, and that says "everybody".' },
        { q: 'Which question belongs to the customer when he rents a finished database service?', a: ['Who can reach the database and with which account', 'Which version of the operating system runs on the server below', 'Whether the fans of the data centre are checked regularly'], why: 'System and building are the task of the provider. Access, data and logs remain yours in every model.' },
        { q: 'A password was copied into an image by mistake, and the next line of the Dockerfile deletes the file. Is it safe?', a: ['No, the earlier layer still contains it, so replace the password', 'Yes, because the finished container does not show the file any more', 'Yes, as long as the image is smaller than before'], why: 'Anybody who has the image can open each layer. Build it again without the secret, and treat the password as public.' },
      ],
      projects: ['clinic-threat-model'],
      completion: ['Your program finds all four kinds of mistakes in an inventory with 30 entries', 'You can explain the difference between Deny in a policy and order in a firewall', 'You scored at least 70% in the assessment'],
      bridge: 'Cloud and office usually share one login service, and whoever controls that service controls everything.',
      replaces: [],
    },
    {
      key: 'identity-at-scale',
      title: 'Protect identity in a company network',
      why: 'In most large attacks, the turning point is the moment when the attacker gets the account of an administrator.',
      hours: 10,
      after: ['windows-traces', 'passwords', 'detection-rules', 'network-hunting'],
      objectives: ['Explain how a central login works and why it is the main target', 'Draw attack paths as a graph and find the best place to cut', 'Detect the theft of service passwords in the logs', 'Check a login token correctly', 'Organise the life of an account from the first to the last day'],
      topics: ['Directory and Kerberos', 'Attack paths', 'Service accounts', 'Tokens', 'Joiner, mover, leaver'],
      terms: {
        'Active Directory': 'The Windows service that manages the users, computers and groups of a company.',
        'Domain controller': 'A server that runs this service and checks all logins.',
        'Kerberos': 'The login protocol in which a server hands out tickets instead of sending passwords around.',
        'Service account': 'An account that a program uses, not a person.',
        'Tiering': 'Separating administrators by levels, so that the highest accounts never log in to normal PCs.',
        'Token': 'A signed text that proves for a short time who you are and what you may do.',
        'Single sign-on': 'One login that opens many applications, short SSO.',
      },
      lesson: [
        ['One service that knows everybody', [
          'In a company with 800 people nobody creates 800 accounts on each server. A directory does it, in the Windows world Active Directory. At login, Sana proves her password once and gets a ticket. With it she asks for further tickets, one for the file server and one for mail. The servers never see her password. This protocol is called Kerberos.',
          'It is elegant, and it creates one place of total power. The domain controller holds the secrets of all accounts. Treat it like a bank vault: its own zone, few administrators, no web browser, and separate backups.',
        ]],
        ['Attackers think in paths', [
          'Bilal is not an administrator. But the help desk is logged on to his PC, and traces of its login stay in the memory. The help desk manages the file server, and there somebody with the highest account left a session open. Four harmless facts form a road. A fifth makes it shorter: PC-14 and the file server share one local administrator password.',
          'The program stores such facts as a graph and searches for the shortest way. Then it removes one connection at a time. Without the shared local password, a detour is still open. Without the last session, the way is closed for everybody. So the best repair often stands at the end of the path. Highest accounts must never log in to normal servers. That is tiering.',
        ], { lang: 'python', code: `
import networkx as nx
g = nx.DiGraph()
for a, b, why in [("bilal", "PC-14", "works here"),
                  ("PC-14", "SRV-FILE", "same local admin password"),
                  ("PC-14", "helpdesk", "is logged on"), ("helpdesk", "SRV-FILE", "manages it"),
                  ("SRV-FILE", "domain admin", "left a session"),
                  ("bilal", "SRV-PRINT", "prints")]:
    g.add_edge(a, b, why=why)
path = nx.shortest_path(g, "bilal", "domain admin")
print(" > ".join(path))
for a, b in zip(path, path[1:]):
    h = g.copy()
    h.remove_edge(a, b)
    print(f"without '{g[a][b]['why']}': way open =", nx.has_path(h, "bilal", "domain admin"))
` }],
        ['Programs with weak passwords', [
          'Any user may ask for a ticket to any service. A part of this ticket is encrypted with a key made from the password of the service account. An attacker collects such tickets and guesses at home, without a failed login anywhere. This is called Kerberoasting. A password from 2014 with nine characters does not survive it.',
          'Give services long random passwords that the system changes by itself. Windows offers managed service accounts for this. And watch event 4769. The program finds 14 requests with the old encryption type 0x17 in one minute from one account. Sana, who works normally, needs three tickets in an hour.',
        ], { lang: 'python', code: `
from collections import defaultdict
# second, account, requested service, encryption type (0x17 = old RC4, 0x12 = AES)
events = [(10, "sana", "files", "0x12"), (400, "sana", "mail", "0x12"),
          (3000, "sana", "print", "0x12")]
events += [(900 + i * 2, "bilal", f"svc-{i}", "0x17") for i in range(14)]
per_minute = defaultdict(set)
for second, account, service, kind in events:
    if kind == "0x17":
        per_minute[account, second // 60].add(service)
for (account, minute), services in per_minute.items():
    if len(services) >= 5:
        print(f"minute {minute}: {account} asked for {len(services)} old-style tickets")
` }],
        ['Tokens for web applications', [
          'With single sign-on, the login service gives the browser a signed token. The application must check five things: the expected algorithm, the signature, for whom it was made, whether it is still valid, and only then the name.',
          'The program refuses three tokens. One is too old. One was made for the wiki, not for the shop. The last claims to be "admin" and says that it needs no signature. Libraries that believed this field caused real holes. Use a tested library in practice, and tell it which algorithm and which receiver you expect.',
        ], { lang: 'python', code: `
import base64, hmac, json
b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=")
raw = lambda t: base64.urlsafe_b64decode(t + b"=" * (-len(t) % 4))
key = b"known only to the login service and the shop"
def make(sub, aud, exp, alg="HS256"):
    claims = {"sub": sub, "aud": aud, "exp": exp}
    body = b64(json.dumps({"alg": alg}).encode()) + b"." + b64(json.dumps(claims).encode())
    return body + b"." + (b64(hmac.digest(key, body, "sha256")) if alg == "HS256" else b"")
def check(token, now):
    head, claims, signature = token.split(b".")
    if json.loads(raw(head))["alg"] != "HS256":
        return "refused: wrong algorithm"
    if not hmac.compare_digest(hmac.digest(key, head + b"." + claims, "sha256"), raw(signature)):
        return "refused: signature"
    c = json.loads(raw(claims))
    if c["aud"] != "shop":
        return "refused: made for " + c["aud"]
    return "refused: too old" if now > c["exp"] else "welcome " + c["sub"]
print(check(make("sana", "shop", 1000), now=900))
print(check(make("sana", "shop", 1000), now=1001))
print(check(make("sana", "wiki", 1000), now=900))
print(check(make("admin", "shop", 1000, alg="none"), now=900))
` }],
        ['The life of an account', [
          'People join, change departments and leave. The second event is the forgotten one. After ten years, a colleague has the rights of five departments. Connect the directory with the personnel system, so that an account ends on the last working day. Let each manager confirm the rights of the team twice a year.',
          'Give the highest rights only for hours and with a reason. And keep two emergency accounts with long passwords in a safe. Every use of them raises an alarm.',
        ]],
      ],
      example: 'A review finds a service account "scan2012" with the highest rights and a password that is eleven years old. The scanner was thrown away long ago, and removing the account cuts nine attack paths at once.',
      resources: {
        'attack': 'Read the technique "Steal or Forge Kerberos Tickets" (T1558) with its mitigations, and mark which ones cost no money.',
        'owasp-cheatsheets': 'Look for the pages on authentication and on JSON Web Tokens, and compare their checks with the function in this lesson.',
      },
      exercises: [
        ['Add ten more facts to the graph, among them a second way to the domain administrator. Find the single connection whose removal closes the most ways.', 'The program lists all simple paths before and after the cut.', 'nx.all_simple_paths(g, start, goal) gives you all of them.'],
        ['Write six tests for the token check: valid, too old, wrong receiver, changed name, changed signature, algorithm "none".', 'Only the first one is accepted, and each refusal has the right reason.', 'Decode the middle part, change it, encode it again and keep the old signature.'],
        ['Write a program that reads a list of accounts with last login, department and status in the personnel system. Report accounts that are active although the person has left, and those without a login for 90 days.', 'Emergency accounts are treated separately and do not appear in the list for deletion.'],
      ],
      tools: ['python'],
      otherTools: ['Active Directory in an evaluation version of Windows Server (optional)'],
      skills: ['Identity security', 'Attack path analysis', 'Token validation', 'Access reviews'],
      quiz: [
        { q: 'A company has 640 active accounts and 512 employees. Each employee has one account, 22 accounts belong to services, and 2 are for emergencies. How many accounts nobody can explain?', n: 104, unit: 'accounts', calc: '640 - 512 - 22 - 2', why: '640 - 512 - 22 - 2 = 104. Block them first and delete them after a waiting time, because some may belong to forgotten services.' },
        { q: 'Why must an administrator of the domain never log in to a normal office PC?', a: ['Traces of the login stay there and can be stolen by whoever controls the PC', 'The PC would become slower, because administrators load many tools', 'The login would lock the account of the person who usually works there'], why: 'An attacker with rights on the PC waits for exactly this. One login is enough to give him the whole company.' },
        { q: 'A user asks for tickets to 40 services within two minutes, all with the old RC4 encryption. What do you do first?', a: ['Treat the account as stolen and check the passwords of the 40 services', 'Raise the limit, because users open many programs in the morning', 'Restart the domain controller, so that the tickets become invalid'], why: 'Nobody needs 40 services in two minutes. The tickets are already outside, so weak service passwords have to be changed now.' },
        { q: 'An application checks signature and expiry of a token, but not for whom it was made. What can happen?', a: ['A token for a harmless application opens this one as well', 'The token can be changed without anybody noticing', 'The token never expires, because the receiver is part of the date'], why: 'The signature is genuine, because the same service signed it. Only the field for the receiver shows that it was meant for somebody else.' },
        { q: 'A colleague moves from accounting to sales. What is usually forgotten?', a: ['To remove the old rights, because nobody misses them', 'To give the new rights, so that she cannot work for weeks', 'To create a second account for the new department'], why: 'Missing rights are reported on the first day. Rights that are too many disturb nobody, except the auditor and the attacker.' },
      ],
      projects: ['clinic-threat-model'],
      completion: ['You found the best cut in a graph with at least 15 facts', 'Your token check refuses all five wrong tokens', 'You scored at least 70% in the assessment'],
      bridge: 'You now repair weaknesses that others built in, and it would be cheaper to find them while the system is still a drawing.',
      replaces: [],
    },
    {
      key: 'threat-modelling',
      title: 'Find design flaws before the code is written',
      why: 'No scanner finds a missing approval step or a trust that was never justified, but an hour with a drawing often does.',
      hours: 8,
      after: ['web-weaknesses', 'cloud-security', 'crypto-in-use'],
      objectives: ['Draw a system with its trust boundaries', 'Ask the six STRIDE questions at the right places', 'Compare defences with an attack tree', 'Turn a threat into a requirement and a test'],
      topics: ['Data flow diagram', 'Trust boundaries', 'STRIDE', 'Attack trees', 'Requirements and tests'],
      terms: {
        'Threat model': 'A description of what you build, what can go wrong and what you do about it.',
        'Data flow diagram': 'A drawing of people, programs, stores and the data that moves between them.',
        'Trust boundary': 'A line in the drawing where data comes from somebody who is trusted less.',
        'STRIDE': 'Six kinds of threats: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.',
        'Repudiation': 'Somebody denies an action, and nobody can prove it.',
        'Attack tree': 'A tree with the goal of an attacker at the top and the ways to it below.',
      },
      lesson: [
        ['Four questions and a drawing', [
          'A threat model answers four questions. What are we building? What can go wrong? What do we do about it? Was that good enough? You need three people who know the system, one hour and a wall.',
          'Take a clinic that wants online appointments. Patients use a web app. It writes into a database. A job sends reminders through an SMS company. Draw these parts and an arrow for each flow of data. Then draw the trust boundaries: between patient and app, between app and database, between your job and the foreign company. Attacks happen where an arrow crosses such a line.',
        ]],
        ['Six questions for each part', [
          'STRIDE gives you a question for each kind of threat. Can somebody pretend to be another? Change data? Deny an action? See too much? Stop the service? Get more rights than intended? Not each question fits each part. A data flow has no rights that somebody could gain, but it can be read, changed or stopped.',
          'The program applies the usual table to the clinic. Nine parts give 32 questions, and that is an hour of work. The most valuable answers are often short: "The SMS contains the name of the department. Everybody who sees the phone knows that the patient goes to the cancer unit."',
        ], { lang: 'python', code: `
kinds = {"outside": "SR", "process": "STRIDE", "store": "TRID", "flow": "TID"}
app = {"patient": "outside", "SMS company": "outside", "web app": "process",
       "reminder job": "process", "appointments": "store", "patient to web app": "flow",
       "web app to appointments": "flow", "reminder job to appointments": "flow",
       "reminder job to SMS company": "flow"}
total = 0
for name, kind in app.items():
    total += len(kinds[kind])
    print(f"{name:30}{' '.join(kinds[kind])}")
print(total, "questions")
` }],
        ['Which defence changes something?', [
          'An attack tree starts with the goal: read the patient file of another person. Below stand the ways. With OR, the attacker takes the cheapest. With AND, he needs all parts, so you add. The numbers are rough estimates of his effort, not facts.',
          'Without protection, guessing passwords costs 20. A limit for failed logins makes guessing expensive, but phishing for 100 remains. Only the second factor lifts the cheapest way to 1,600. The tree also shows what to do next. Bribing somebody now costs 3,000 and the backup 2,900. More work on the login alone would soon change nothing.',
        ], { lang: 'python', code: `
def cost(node):
    if isinstance(node, (int, float)):
        return node
    kind, *parts = node
    return min(map(cost, parts)) if kind == "OR" else sum(map(cost, parts))
def tree(second_factor, limit):
    guess = 5000 if limit else 20
    login = ("OR", 100, guess)                       # phishing or guessing
    if second_factor:
        login = ("AND", login, 1500)                 # and pass the second factor
    return ("OR", login, 3000, ("AND", 400, 2500))   # or bribe, or steal and open the backup
for second, limit in ((False, False), (False, True), (True, True)):
    print(f"second factor {str(second):5}  login limit {str(limit):5}  "
          f"cheapest way {cost(tree(second, limit))}")
` }],
        ['Four answers to a threat', [
          'For each threat you choose one of four answers. Remove it: the SMS says only "You have an appointment tomorrow", and the problem is gone. Reduce it: a login limit. Hand it over: the SMS company signs a contract about data protection, although your responsibility towards the patients stays. Or accept it, with a name and a date.',
          'Removing is the best answer and the most forgotten one. Data that you never collect cannot be stolen. Ask at each field of the form why you need it.',
        ]],
        ['A threat becomes a test', [
          'A model that ends as a picture on the wall protects nobody. Write each accepted measure as a requirement that can be checked, and each requirement as a test. The OWASP standard ASVS has a large collection of such sentences.',
          'Repeat the four questions when the design changes. If the clinic adds a chat assistant with a language model, a new boundary appears. Text from patients can then contain instructions for the assistant. It must never have more rights than the patient who writes to it.',
        ], { lang: 'text', code: `
Threat        A patient changes the number in the address and sees a foreign appointment.
Requirement   Every request for an appointment checks that it belongs to the logged-in person.
Test          Log in as A, ask for an appointment of B, expect 404 and a line in the log.
Owner, date   Hina, before the first release
` }],
      ],
      example: 'During a one-hour session a nurse mentions that the front desk calls patients to confirm their birth date. The team notices that anybody could make this call, and changes the procedure before a line of code exists.',
      resources: {
        'threat-dragon': 'Draw the clinic system with its boundaries, and let the tool collect the threats for each element.',
        'owasp-asvs': 'Search the parts on access control and on sessions, and pick five requirements that fit the clinic.',
      },
      exercises: [
        ['Draw an application that you use or built, with at least two trust boundaries. Answer the STRIDE questions for the two most exposed parts.', 'You have at least ten concrete threats, each with a subject, an action and a harm.', 'Write "a stranger can order in the name of Sana", not "spoofing".'],
        ['Build an attack tree for "somebody reads my private emails" with at least six ways and rough costs. Find the cheapest way and the cheapest defence that changes it.', 'The program shows the cheapest way before and after your defence.'],
        ['Turn five threats of the clinic into requirement, test and owner.', 'Each test has a clear result, so that two people would judge it in the same way.'],
      ],
      tools: ['python'],
      otherTools: ['OWASP Threat Dragon'],
      skills: ['Threat modelling', 'Secure design', 'Security requirements'],
      quiz: [
        { q: 'To open a safe an attacker must steal a key (cost 300) AND learn a code (cost 700). Or he drills it open (cost 1,200). You double the cost of learning the code. What is the cheapest way now?', n: 1200, calc: 'min(300 + 2 * 700, 1200)', why: 'Key and code now cost 300 + 1,400 = 1,700. Drilling for 1,200 becomes the cheapest way, so more work on the code brings nothing.' },
        { q: 'A doctor claims that he never changed a prescription, and the system cannot show who did it. Which kind of threat is this?', a: ['Repudiation, because nobody can prove who did it', 'Tampering, because the prescription may be different now', 'Information disclosure, because somebody has seen the prescription'], why: 'The problem is the missing proof. Personal accounts and a log that nobody can change solve it.' },
        { q: 'The form of the clinic asks for the religion of the patient, and nobody knows why. What is the best answer?', a: ['Remove the field, because data that is not collected cannot leak', 'Encrypt the field with its own key and limit the access to doctors', 'Accept the risk and describe the field in the privacy notice'], why: 'Without a purpose there is no reason to carry the risk. The other answers cost effort for data that nobody needs.' },
        { q: 'Where do you start when time allows only half of the STRIDE questions?', a: ['At flows that cross a trust boundary, for example from the patient to the app', 'At the database, because all data ends there', 'At the part that the team built first, because its code is the oldest'], why: 'Data from less trusted sources enters there. The database is important too, but most attacks reach it through such a crossing.' },
        { q: 'A model lists the threat "injection" and the measure "write secure code". What is wrong with it?', a: ['Nobody can test it, and nobody is responsible for it', 'Injection does not belong in a threat model but in a code review', 'The measure is too expensive for a small team'], why: 'A useful measure names place and rule, for example "all database access uses placeholders, checked in the build", with an owner.' },
      ],
      projects: ['clinic-threat-model'],
      completion: ['You led a one-hour session and have a drawing, threats and tests from it', 'You can show with a tree why one defence matters more than another', 'You scored at least 70% in the assessment'],
      bridge: 'You can now find, build and repair, and the last level asks how a team does all of this every day, with limited people and money.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'beacon-hunt', title: 'Hunt for a silent caller in a week of network records', hours: 24,
      problem: 'One of your lab machines calls a server at irregular pauses and sends a little data each time, hidden in a week of normal traffic. No alert tells you which one. You find it with statistics, prove it with packets, and turn the hunt into a rule.',
      useCase: 'Hunting teams in larger companies work through such questions week by week, because careful attackers do not trigger ready-made rules.',
      skills: ['Threat hunting', 'Zeek logs', 'Statistics on logs', 'Suricata rules'], tools: ['python', 'virtualbox', 'wireshark', 'jupyterlab', 'git'], otherTools: ['Zeek', 'Suricata'],
      materials: 'Two or three lab machines and captures of at least 24 hours of normal lab traffic, which you extend to 7 days with a script. The caller is a harmless script of your own: a web request with a few invented bytes to your own lab server, with pauses of 10 minutes and 40% jitter. A friend chooses the machine and the name.',
      requires: ['network-hunting', 'detection-rules'],
      steps: [
        ['Create the background', 'Record normal use: updates, browsing in the lab, file copies, a backup at night. Convert it with Zeek. Use a script to extend conn.log and dns.log to 7 days with at least 30,000 connections and 20 machines.'],
        ['Hide the caller', 'Let the friend add two callers without telling you the details: the one from the materials, and a harmless monitoring program with a fixed pause. Keep the truth sealed.'],
        ['Write three hypotheses', 'Write one about regular calls, one about rare names and one about amounts of data. State for each the fields, the calculation and the honest explanations that you expect.'],
        ['Calculate', 'For each pair of machine and name compute the number of calls, the variation of the pauses, the bytes in both directions, the first day and how many machines use the name. Put it into one table.'],
        ['Rank and check', 'Combine the features into a score. Look at the ten highest pairs by hand and write one line of judgement for each. Decide when you stop.'],
        ['Prove it', 'Open the packets of the best candidate, find the process on the machine and describe exactly what is sent.'],
        ['Turn it into a rule', 'Write one Suricata rule for the known name and one statistical rule that would also find another name. Run both over the week and count false alerts.'],
        ['Stress the method', 'Raise the jitter to 60% and 90% and lower the calls to one every two hours. Draw a chart that shows when your method loses the caller.'],
      ],
      deliverables: ['A notebook or script that computes the table from Zeek logs', 'The three hypotheses with results, also the wrong ones', 'Both rules with their false alerts per day', 'A chart about the limits of the method'],
      expected: 'The hidden caller stands among the first five of several hundred pairs, the monitoring program is recognised and explained, and the chart shows honestly where the method fails.',
      rubric: [
        ['Method', 30, 'Hypotheses were written before the search, and each can be proven wrong'],
        ['Result', 25, 'The caller is found and proven with packets and process, and the honest program is told apart'],
        ['Rules', 20, 'Both rules work on the week, with fewer than three false alerts per day'],
        ['Limits', 25, 'The chart covers at least three jitter values and two pauses, and the text names the next feature to try'],
      ],
      mistakes: ['Long breaks at night destroy the statistic. Use the median of the pauses or calculate per day', 'Everything from the update servers stands at the top. Subtract names that most machines use', 'The hunter knows the answer and tunes the score to it. Let somebody else choose the machine and keep the truth sealed'],
      extensions: ['Hide the data in DNS questions instead and repeat the hunt', 'Compare your score with a simple anomaly model from a machine learning library'],
      documentation: 'Keep a hunting diary: date, question, query, result, next step. It must be readable for somebody who continues in a month.',
      portfolio: 'Show the table with the ten candidates and the chart with the limits. Explain in one paragraph why the honest program was not the answer.',
      interview: 'Explain why regular traffic is not automatically bad, and which second feature convinced you.',
      safety: 'The caller must stay harmless and may only reach your own lab server. Do not use tools that are built to control foreign machines.',
    },
    {
      key: 'clinic-threat-model', title: 'Design a safe booking system for a clinic', hours: 26,
      problem: 'A clinic with three doctors wants online appointments with reminders by SMS, hosted in the cloud. There is only an idea so far. You draw the system, find what can go wrong, design the protection, and deliver checks that the later team can run.',
      useCase: 'Security architects join projects at this point, and their findings are cheap to repair because nothing has been built.',
      skills: ['Threat modelling', 'Secure cloud design', 'Access control design', 'Security requirements'], tools: ['python', 'git'], otherTools: ['OWASP Threat Dragon'],
      materials: 'A description that you write yourself: 3 doctors, 2 people at the front desk, 4,000 patients, 60 appointments per day, one SMS company, one cloud account. All data is invented. You need no paid cloud account, because the configuration is checked as files.',
      requires: ['threat-modelling', 'cloud-security', 'identity-at-scale'],
      steps: [
        ['Interview', 'Talk with somebody who has worked at a front desk, or play the interview with a friend. Note who needs which data and what happens when the system is down for a day.'],
        ['Draw the system', 'Draw parts, flows and at least four trust boundaries. Mark each flow with its data and mark health data in a different colour.'],
        ['Find threats', 'Ask the STRIDE questions and write at least 30 concrete threats. Include two that come from inside, for example a curious employee, and two that concern the SMS company.'],
        ['Rate and answer', 'Give likelihood and damage from 1 to 5. Choose for each threat to remove, reduce, hand over or accept. Remove at least three by collecting less data.'],
        ['Design identities', 'Write the roles for doctor, front desk, patient, reminder job and administrator as a table of actions. Write the policies as JSON, with refusal as the default.'],
        ['Write the configuration', 'Describe network zones, storage, keys, logs and backups in a machine-readable inventory of 15 to 25 entries, with RPO and RTO.'],
        ['Write the checks', 'Write a program that tests policies and inventory against at least 20 rules, for example no public storage, no access from the front desk to medical notes, no key older than 90 days. Plant five mistakes and show that they are found.'],
        ['Defend the design', 'Present it for 15 minutes to two people who try to break it with questions. Add what they found and note what you still accept, with a reason.'],
      ],
      deliverables: ['The drawing with boundaries', 'The threat table with at least 30 entries, ratings and answers', 'Role table, policies and inventory', 'The checking program with tests', 'Ten requirements with tests for the developers'],
      expected: 'The design collects less data than the first idea, the front desk cannot read medical notes, a stolen reminder job cannot change appointments, and the program finds all five planted mistakes.',
      rubric: [
        ['Drawing and threats', 25, 'All flows are drawn, and at least 30 threats name subject, action and harm'],
        ['Answers', 25, 'Measures fit the rating, at least three threats are removed, and accepted ones have a reason'],
        ['Least privilege', 25, 'Every role has only the actions of its work, and tests prove at least ten refusals'],
        ['Checks and requirements', 25, 'At least 20 rules run automatically, find the planted mistakes and give no false alarm on the good design'],
      ],
      mistakes: ['The table lists words such as "hacking" and "malware". Rewrite each line as a sentence about this clinic', 'The reminder job gets the rights of the web app because it is easier. It needs to read a phone number and a time, nothing more', 'Availability is forgotten. Ask what the front desk does on the morning when the cloud is not reachable'],
      extensions: ['Add a chat assistant that answers questions about opening hours, and extend the model with its new boundary', 'Build a small prototype of the access rules and test it with the role table'],
      documentation: 'Keep the model in the repository next to the checks, with a date and a list of changes that require a new session.',
      portfolio: 'Show the drawing, five threats from question to test, and the report of the checking program before and after a planted mistake.',
      interview: 'Explain which data you talked the clinic out of collecting, and how you argued.',
      safety: 'Use no real patient data. A real clinic must follow the health and data protection laws of its country and needs qualified advice.',
    },
  ],
};
