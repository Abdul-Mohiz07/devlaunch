export default {
  goal: 'Run a service on a Linux server, find out why it does not answer, automate the repeated work, and keep all of it in Git.',
  modules: [
    {
      key: 'services',
      title: 'Keep a program running when nobody is watching',
      why: 'Users arrive at night too, so a program must start by itself, survive a crash and stop without losing work.',
      hours: 7,
      after: ['linux-shell'],
      objectives: ['Explain what happens to a process that receives SIGTERM or SIGKILL', 'Write a systemd unit for your own program', 'Recognize a service that restarts all the time', 'Find the cause of a failure in the journal, the disk and the load'],
      topics: ['Processes and signals', 'systemd units', 'Restart rules', 'Clean stop', 'Journal, disk and load'],
      terms: {
        'Process': 'A running program with its own number, the PID.',
        'Service': 'A program that runs in the background and waits for work.',
        'Signal': 'A short message from the system to a process, for example "please stop".',
        'systemd': 'The program that starts and watches the services on most Linux servers.',
        'Unit file': 'A small text file that tells systemd how to run a service.',
        'Journal': 'The collected messages of all services, read with journalctl.',
        'Load average': 'How many processes were running or waiting on average in the last 1, 5 and 15 minutes.',
      },
      lesson: [
        ['How a process ends', [
          'If you start a program in an SSH window and close the window, the program usually ends too. Before you change that, look at how processes stop. Linux sends them signals. SIGTERM asks a process to finish. SIGKILL ends it at once, without a chance to react.',
          'The sample starts a program in the background and asks it to stop. The exit code is 143, and that is 128 + 15, because SIGTERM has the number 15. SIGKILL is number 9, so it gives 137. Remember 137. You will see it when a container uses too much memory.',
        ], { lang: 'bash', code: `
sleep 60 &
kill $!          # $! is the PID of the last background process
wait $!
echo "exit code $?"
` }],
        ['Describe the service in a unit file', [
          'systemd takes over the watching. You save this text as /etc/systemd/system/shop.service. "User" makes sure that the program does not run as root. "EnvironmentFile" holds the settings. "Restart" starts the program again after a crash, here after a pause of 5 seconds.',
          'Then run "systemctl daemon-reload" and "systemctl enable --now shop". The word "enable" starts the service at every boot, and "--now" also starts it immediately. "systemctl status shop" shows the state and the last messages.',
        ], { lang: 'text', code: `
[Unit]
Description=Shop API
Wants=network-online.target
After=network-online.target

[Service]
User=shop
EnvironmentFile=/etc/shop/app.env
ExecStart=/usr/bin/python3 /opt/shop/app.py
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
` }],
        ['A restart is not a repair', [
          'Suppose the password in app.env is wrong. The program dies at once, waits 5 seconds and tries again. That makes 720 starts per hour, all night long. systemd gives up only after more than 5 starts within 10 seconds, and with this pause the limit is never reached.',
          'Each look at the status shows a service that has "just started". So ask for the counter: "systemctl show shop -p NRestarts". A number that grows means that something is broken, even if the page sometimes loads.',
        ]],
        ['Stop without losing work', [
          'Every deployment stops the old version. At "systemctl stop", systemd sends SIGTERM and waits 90 seconds by default. Then it sends SIGKILL. A good program uses this time. It accepts no new work, finishes the current order and closes its connections.',
          'The sample sends the signal to itself during the third round. Orders 1 and 2 are saved, no half order is left, and the program ends by its own decision. Without the handler it would simply die in the middle.',
        ], { lang: 'python', code: `
import os, signal
stopping = False
def on_term(signum, frame):
    global stopping
    stopping = True
    print("SIGTERM received, no new orders")
signal.signal(signal.SIGTERM, on_term)
for order in range(1, 6):
    if order == 3:
        os.kill(os.getpid(), signal.SIGTERM)   # as "systemctl stop" does
    if stopping:
        break
    print("order", order, "saved")
print("connections closed, exit")
` }],
        ['Read the journal, then the machine', [
          'Here the shop accepts no orders. The journal names the reason: no space is left. "df" confirms a full disk, and "du" finds 31 GB of old logs. The load of 0.31 shows that the processor has nothing to do with it.',
          'Compare the load with the number of cores. A load of 8 on 4 cores means that about half of the processes have to wait. And if "df" says full but "du" finds nothing, a running process still holds a deleted file. Restart that service, and the space comes back.',
        ], { lang: 'text', code: `
$ journalctl -u shop --since today -p err
Mar 04 09:14:02 web1 shop[812]: ERROR cannot write order 5521: No space left on device
$ df -h /var
Filesystem  Size  Used Avail Use% Mounted on
/dev/sda2    40G   40G     0 100% /var
$ sudo du -xh /var | sort -h | tail -3
31G   /var/log/shop
31G   /var/log
39G   /var
$ uptime
 09:16:40 up 212 days,  load average: 0.31, 0.28, 0.30
` }],
      ],
      example: 'A payment service is "sometimes slow". NRestarts shows 4,100 restarts since Monday, because the program crashes whenever a certain customer pays, and each crash costs the others 5 seconds.',
      resources: {
        'linux-journey': 'Read the parts about processes, about systemd and about logging, and compare the commands with those of your own machine.',
      },
      exercises: [
        ['Write a program that prints the time every 10 seconds, and turn it into a service with the unit file of this lesson. Restart the machine.', 'After the restart, "systemctl status" shows "active (running)" without your help, and the journal contains new lines.', 'Python holds back its output. Start it with "python3 -u", so that lines appear in the journal at once.'],
        ['Kill your service with "kill -9" and watch what happens. Then stop it with "systemctl stop".', 'After kill -9 a new PID appears a few seconds later. After systemctl stop the service stays off.', 'systemd knows that you wanted the stop, so it does not restart.'],
        ['Put a wrong path into ExecStart, reload and start. Find the reason with journalctl only, and repair it.', 'You found a line that names the missing file, and you needed no other tool.'],
      ],
      tools: ['python', 'virtualbox'],
      otherTools: ['systemd', 'journalctl'],
      skills: ['Service management', 'Reading logs', 'Fault finding on Linux'],
      quiz: [
        { q: 'A program ends with exit code 137. Which signal number ended it?', n: 9, calc: '137 - 128', why: 'Codes above 128 mean "ended by a signal". 137 - 128 = 9, and 9 is SIGKILL.' },
        { q: 'A service dies directly after every start. The unit file says RestartSec=10. About how many starts happen in one hour?', n: 360, tol: 5, calc: '3600 / 10', why: '3,600 s / 10 s = 360. The usual limit of 5 starts in 10 seconds never stops this, because the starts are too far apart.' },
        { q: 'Your program works when you start it by hand. As a service it reports "Permission denied" for a file in your home folder. Why?', a: ['The service runs as another user, who may not read your home folder', 'systemd can only read files that end with .service', 'The file is locked, because you opened it before'], why: 'The line User=shop changes the account. Put the file into a folder such as /etc/shop and give the user shop the right to read it.' },
        { q: 'A disk of 40 GB holds 25 GB, and the logs grow by 0.9 GB per day. After how many days is the disk 85% full?', n: 10, tol: 0.1, unit: 'days', calc: '(40 * 0.85 - 25) / 0.9', why: '85% of 40 GB is 34 GB. 9 GB are left until then, and 9 / 0.9 = 10 days. That is enough time to delete old logs automatically.' },
        { q: 'During a deployment, two customers lose their orders each time. The journal shows that the old version ends with code 137. What is the most likely cause?', a: ['The program does not react to SIGTERM and is killed after the waiting time', 'The new version starts too early and deletes the orders of the old one', 'The disk is full, so the last orders cannot be written'], why: '137 means SIGKILL. systemd sends it when a process ignores SIGTERM for too long. A handler that finishes the current order solves the problem.' },
      ],
      projects: ['fault-book', 'server-watchdog'],
      completion: ['Your own program survives a restart of the machine as a service', 'You found a planted fault with journalctl, df and systemctl alone', 'You scored at least 70% in the assessment'],
      bridge: 'The service runs on its server, but users reach it through a network, and there the next group of faults is waiting.',
      replaces: ['devops-m1'],
    },
    {
      key: 'network-checks',
      title: 'Find out why a service does not answer',
      why: '"The site is down" can mean a wrong name, a closed port, an expired certificate or a crashed program, and each one has another repair.',
      hours: 7,
      after: ['services'],
      objectives: ['Test the four stages name, port, encryption and answer in the right order', 'Tell "refused" from "timeout" and say what each one means', 'Read a time breakdown from curl', 'Plan a move to a new address without an interruption'],
      topics: ['DNS and TTL', 'Ports', 'Refused and timeout', 'HTTP status codes', 'TLS certificates'],
      terms: {
        'IP address': 'The number under which a machine can be reached, for example 203.0.113.10.',
        'DNS': 'The directory that turns names such as shop.example into addresses.',
        'TTL': 'How many seconds others may remember a DNS answer before they ask again.',
        'Port': 'A number that selects one program on a machine, for example 443 for encrypted web traffic.',
        'HTTP status code': 'A three-digit number in every web answer that says how the request went.',
        'TLS certificate': 'A digital document that proves the name of a server and has an end date.',
        'Reverse proxy': 'A server that accepts requests and passes them on to programs behind it.',
      },
      lesson: [
        ['Four questions, always in this order', [
          'A browser needs four things from a shop. The name must lead to an address. A program must listen at the port. The encrypted connection must start. The program must send a sensible answer. Each stage needs the one before it.',
          'So test in this order and stop at the first failure. "dig +short shop.example" shows the address. "nc -zv shop.example 443" tests the port. "curl -v https://shop.example" shows encryption and answer. After three commands you know which team has to act.',
        ]],
        ['Names are remembered', [
          'DNS answers carry a time to live, the TTL. A computer that asked once uses the old answer until this time is over. You move the shop to a new server at 12:00, and the TTL is 3,600 seconds. The sample shows when three computers notice the move.',
          'The one that asked at 11:55 still goes to the old server until 12:55. So lower the TTL to 60 seconds at least one day before a move, and keep the old server running for a while. Afterwards raise the TTL again.',
        ], { lang: 'python', code: `
def clock(minutes):
    return f"{minutes // 60:02}:{minutes % 60:02}"
move, ttl = 12 * 60, 3600 // 60          # both in minutes
for asked in (11 * 60 + 5, 11 * 60 + 40, 11 * 60 + 55):
    expires = asked + ttl
    print(f"asked {clock(asked)}, old address until {clock(expires)},"
          f" {max(0, expires - move)} min too long")
` }],
        ['Refused or timeout?', [
          'The program opens a real port, tests it, closes it and tests again. "Refused" is an answer: the machine is there, but no program listens at this port. The service is stopped, or it uses another port.',
          'A timeout is silence. A firewall drops the packets, the address is wrong, or the machine is off. There is one more trap. A program that listens on 127.0.0.1 accepts only connections from its own machine. Check it on the server with "ss -ltnp". For access from outside it must say 0.0.0.0 or the address of the server.',
        ], { lang: 'python', code: `
import socket
def check(host, port):
    try:
        with socket.create_connection((host, port), timeout=2):
            return "open"
    except ConnectionRefusedError:
        return "refused"
    except TimeoutError:
        return "timeout"
server = socket.create_server(("127.0.0.1", 0))   # 0 = any free port
port = server.getsockname()[1]
print("program listens:", check("127.0.0.1", port))
server.close()
print("program stopped:", check("127.0.0.1", port))
` }],
        ['The answer has a number and a duration', [
          'Codes from 200 mean success, and 301 or 302 send you elsewhere. Codes from 400 blame the request, for example 404 for a page that does not exist. Codes from 500 blame the server. 502 means that the reverse proxy got no usable answer from the program behind it. 504 means that it waited too long.',
          'curl also measures. All times count from the start, so subtract. Name, connection and encryption are ready after 0.058 s. The first byte comes after 2.310 s. The program itself needed 2.252 s, and the network is innocent.',
        ], { lang: 'text', code: `
$ curl -sS -o /dev/null https://shop.example/cart \\
  -w '%{http_code} %{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer}\\n'
200 0.004 0.021 0.058 2.310
` }],
        ['Certificates end on a fixed date', [
          'A certificate that ran out stops every browser, although the program is healthy. The sample creates a certificate for 20 days and asks whether it is still valid in 30 days. It is not, so the check returns an error code, and the message appears.',
          'Tools such as Certbot renew certificates automatically. Still, run a separate check every day from outside. It also catches the case in which the renewal worked, but nobody told the web server to load the new file.',
        ], { lang: 'bash', code: `
openssl req -x509 -newkey rsa:2048 -nodes -days 20 -subj "/CN=shop.example" \\
  -keyout key.pem -out cert.pem 2> /dev/null
openssl x509 -in cert.pem -noout -checkend $((30 * 86400)) \\
  || echo "ALARM: fewer than 30 days left"
` }],
      ],
      example: 'Customers see 502, and the web team suspects the network. On the server, "ss -ltnp" shows that the program listens on port 8081 since the last update, while the proxy still asks port 8080.',
      resources: {
        'linux-journey': 'Read the parts about network basics, DNS and troubleshooting.',
      },
      exercises: [
        ['Start "python3 -m http.server 8080 --bind 127.0.0.1" in a virtual machine. Try to open it from the machine itself and from your PC. Then bind it to 0.0.0.0.', 'With 127.0.0.1 only the machine itself gets an answer. With 0.0.0.0 your PC gets one too.', 'Find the address of the virtual machine with "ip addr". Choose the network type "bridged" or "host-only" in VirtualBox.'],
        ['Measure three websites with the curl line of this lesson. Calculate for each one how long the server itself needed.', 'You subtracted the fourth value from the fifth, and all results are positive.', 'The name time_appconnect is 0 for pages without encryption.'],
        ['Look up five known names with "dig" and note the TTL. Repeat the first lookup after 20 seconds.', 'The TTL of the second answer is smaller, because your resolver counts down the remembered answer.'],
        ['Write a script that takes a host name and reports the days until its certificate ends.', 'For a test certificate with 20 days it reports 19 or 20.', '"openssl s_client -connect host:443 -servername host" fetches the certificate, and "openssl x509 -noout -enddate" reads the date.'],
      ],
      tools: ['python', 'virtualbox', 'wireshark'],
      otherTools: ['curl', 'dig', 'OpenSSL'],
      skills: ['Network diagnosis', 'DNS changes', 'Certificate checks'],
      quiz: [
        { q: 'A connection to port 5432 of a database server ends at once with "Connection refused". What do you check first?', a: ['Whether the database runs and listens on this address', 'Whether a firewall silently drops the packets on the way', 'Whether the DNS name exists in the directory'], why: 'Refused is a quick answer from the machine itself, so name and route work. A firewall that drops packets would cause a long wait instead.' },
        { q: 'curl reports: name 0.010, connect 0.050, appconnect 0.130, first byte 0.900 (all in seconds from the start). How long did the program need for its answer, in seconds?', n: 0.77, tol: 0.005, unit: 's', calc: '0.900 - 0.130', why: 'The request leaves after the encryption is ready at 0.130 s. 0.900 - 0.130 = 0.770 s, which includes one trip over the network.' },
        { q: 'You plan to move a site tomorrow evening. The TTL of its name is 86,400 seconds. What do you do today?', a: ['Lower the TTL to about one minute, so that old answers are gone before the move', 'Raise the TTL, so that nobody asks during the move', 'Nothing, because the new address spreads at the moment of the change'], why: '86,400 seconds are one day. Others may use the old answer for that long, so the lower value must be published more than a day before the move.' },
        { q: 'Users see the status 504 from the reverse proxy. What does it tell you?', a: ['The program behind the proxy did not answer in time', 'The user typed an address that does not exist', 'The certificate of the proxy has expired, so it refuses to forward requests'], why: '504 is a gateway timeout. The proxy itself works. Look at the program behind it, or at the database that the program waits for.' },
        { q: 'A certificate is valid for 90 days and is renewed 30 days before its end. How many failed daily renewal attempts can you survive before users notice?', n: 30, tol: 1, calc: '90 - 60', why: 'The first attempt happens on day 60, and the certificate ends on day 90. An alarm at 20 remaining days leaves enough time for a repair by hand.' },
      ],
      projects: ['fault-book', 'server-watchdog'],
      completion: ['You name the broken stage of an unreachable service within five minutes', 'You can explain refused and timeout to a colleague', 'You scored at least 70% in the assessment'],
      bridge: 'You now type the same checks again and again, and the next module turns them into scripts that you can trust.',
      replaces: ['devops-m1'],
    },
    {
      key: 'bash-scripts',
      title: 'Write scripts that stop at the first mistake',
      why: 'A script repeats your work a thousand times without you, and it also repeats your mistakes.',
      hours: 8,
      after: ['network-checks'],
      objectives: ['Make a script stop when a step fails', 'Handle file names with spaces and empty variables safely', 'Write scripts that can run twice without damage', 'Decide when Python is the better choice'],
      topics: ['Exit codes', 'set -euo pipefail', 'Quoting', 'Idempotent steps', 'Locks and clean-up', 'Python for data'],
      terms: {
        'Script': 'A file with commands that the shell runs one after the other.',
        'Variable': 'A name that stands for a value, in Bash read with a dollar sign.',
        'Quoting': 'Putting quotation marks around a variable, so that its value stays in one piece.',
        'Idempotent': 'Running it a second time changes nothing and does no harm.',
        'Lock': 'A sign that says "somebody is already working here", so that a second run waits or stops.',
        'Trap': 'A command that Bash runs at the end of a script, even after an error.',
      },
      lesson: [
        ['The script that lied', [
          'Both scripts copy a database into a backup folder that does not exist. The first one prints an error, goes on, and reports "backup finished" with exit code 0. Every monitoring tool believes it. You find out on the day when you need the backup.',
          'The second script starts with "set -euo pipefail". The "e" stops the script at the first failed command. It ends with code 1 and never claims success. Put this line at the top of each script that you write.',
        ], { lang: 'bash', code: `
cat > unsafe.sh <<'END'
cp orders.db backup/orders.db
echo "backup finished"
END
{ echo "set -euo pipefail"; cat unsafe.sh; } > safe.sh
bash unsafe.sh 2> /dev/null; echo "unsafe: exit code $?"
bash safe.sh   2> /dev/null; echo "safe:   exit code $?"
` }],
        ['Spaces, empty values and hidden failures', [
          'Without quotes, Bash cuts a value at every space. The file "march report.csv" becomes two arguments. With quotes it stays one. The second line shows a typing error in a variable name. Bash uses an empty text, and "delete $TARGT/cache" turns into "delete /cache". The "u" in the set line stops the script here.',
          'The last two lines look at a pipe. Normally only its final command decides the result, so a failed "grep" is hidden behind "wc". With "pipefail" the whole pipe fails.',
        ], { lang: 'bash', code: `
count() { echo "$# argument(s)"; }
file="march report.csv"
count $file
count "$file"
bash -c  'TARGET=/srv/shop; echo "delete $TARGT/cache"'
bash -uc 'TARGET=/srv/shop; echo "delete $TARGT/cache"' 2> /dev/null || echo "stopped"
grep ERROR missing.log 2> /dev/null | wc -l && echo "looks fine"
bash -c 'set -o pipefail; grep ERROR missing.log 2> /dev/null | wc -l' || echo "failure seen"
` }],
        ['Run it three times', [
          'A script often breaks in the middle, and you start it again. So each step should describe a result, not an action. "mkdir -p" accepts a folder that exists. "ln -sfn" sets a link, whether it was there or not. "add_line" looks before it writes.',
          'After three runs, the setting stands in the file once, and the link points to v2. Such steps are called idempotent. The whole idea of configuration tools and of Kubernetes rests on this property.',
        ], { lang: 'bash', code: `
touch app.conf
add_line() { grep -qxF "$1" "$2" || echo "$1" >> "$2"; }
for run in 1 2 3; do
  mkdir -p release/v2
  ln -sfn v2 release/current
  add_line "port=8080" app.conf
done
echo "lines: $(wc -l < app.conf), current: $(readlink release/current)"
` }],
        ['One at a time, and tidy afterwards', [
          'Cron, the classic timetable of Linux, starts your job every 5 minutes. One day the job needs 7 minutes, and two copies write into the same file. "flock" prevents this: the second copy finds the lock and leaves. A systemd timer does not start a service that is still running, but a start by hand can still collide.',
          'The job works in a temporary folder from "mktemp". The trap removes this folder at the end, after success and after an error. Before you trust a script, let ShellCheck read it. It finds missing quotes better than any colleague.',
        ], { lang: 'bash', code: `
job() {
  (
    flock -n 9 || { echo "$1: already running, skipped"; exit 0; }
    work=$(mktemp -d) && trap 'rm -rf "$work"' EXIT
    echo "$1: working"; sleep 1
  ) 9> job.lock
}
job first &
sleep 0.3
job second
wait
` }],
        ['When Bash is the wrong tool', [
          'Bash is good at starting programs. It is bad at data. As soon as you need lists inside lists, JSON or calculations with decimals, change to Python. A script with more than about 100 lines is another sign.',
          'The rule about exit codes stays the same. This check reads a report and finds one full disk. In a real script, the last line would be "sys.exit(code)", so that the caller notices the problem.',
        ], { lang: 'python', code: `
import json
report = json.loads('[{"host": "web1", "disk": 91}, {"host": "web2", "disk": 40}]')
full = [r["host"] for r in report if r["disk"] > 85]
for host in full:
    print(f"{host}: disk is more than 85% full")
code = 1 if full else 0
print("exit code", code)
` }],
      ],
      example: 'A night job had reported success for four months. On the day of a disk failure the team found 120 empty backup files, because the dump command had failed in front of a pipe to gzip.',
      resources: {
        'shellcheck': 'Paste each of your scripts into the page, and read the explanation behind every warning.',
        'missing-semester': 'Do the part about shell scripting, especially the exercises on variables and exit codes.',
      },
      exercises: [
        ['Write a backup script that packs a folder with tar, checks the archive with "tar -tf", and keeps only the newest 7 archives.', 'After ten runs there are exactly 7 files, and the script ends with an error if the folder is missing.', 'Put date and time into the file name, so that sorting by name is sorting by age.'],
        ['Take the script from the first exercise and run ShellCheck on it. Repair every warning, or write a comment that explains why it does not matter.', 'ShellCheck reports nothing any more.'],
        ['Write a Python script that reads a JSON list of services with their response times, and ends with code 1 if one of them is above 500 ms.', '"echo $?" shows 1 for a slow list and 0 for a fast one.', 'Use json.load(sys.stdin), so that other programs can pipe data into the script.'],
      ],
      tools: ['python', 'vscode'],
      otherTools: ['Bash', 'ShellCheck'],
      skills: ['Bash scripting', 'Python scripting', 'Safe automation'],
      quiz: [
        { q: 'What does this print?', lang: 'bash', code: `false | true
echo $?`, prints: true, a: ['0', '1', 'false'], why: 'Without pipefail, only the last command of the pipe counts, and "true" succeeds. This is how a failed dump in front of gzip stays unnoticed.' },
        { q: 'A script contains rm -rf "$DIR/tmp", and DIR is empty because of a typing error. Which setting would have stopped it?', a: ['set -u, which treats an unknown variable as an error', 'set -e, which stops as soon as rm deletes something', 'Single quotation marks around the path'], why: 'The rm command would succeed, so "set -e" sees no failure. Single quotes would pass the letters $DIR unchanged and never delete the right folder.' },
        { q: 'Which step is idempotent?', a: ['Copy app.conf to /etc/shop/app.conf', 'Append the line "port=8080" to app.conf', 'Add one more server to the group'], why: 'Copying the same file again gives the same result. Appending adds a second line, and adding one more server grows the group with every run.' },
        { q: 'Cron starts a report every 10 minutes. The report normally takes 4 minutes, today it takes 25. What happens without a lock?', a: ['Several copies run at the same time and slow each other down', 'Cron stops the first copy before it starts the next one, so data is lost', 'Cron waits until the first copy has finished'], why: 'Cron starts a new copy no matter what the old one does. More copies make each copy slower, and the problem grows.' },
        { q: 'You must read 300 JSON files, join them and calculate averages. Which tool do you choose?', a: ['Python, because it handles nested data and numbers directly', 'Bash with grep and cut, because it is installed on every server', 'Bash with one long line of sed'], why: 'JSON has nested parts and changing line breaks. Text tools that work line by line fail on it sooner or later.' },
      ],
      projects: ['server-watchdog'],
      completion: ['Every script of yours starts with set -euo pipefail and passes ShellCheck', 'You ran each script twice in a row without damage', 'You scored at least 70% in the assessment'],
      bridge: 'Your scripts are now worth keeping, and you need a history that shows who changed what and lets you go back.',
      replaces: ['devops-m2'],
    },
    {
      key: 'git-workflow',
      title: 'Bring small changes into one main branch',
      why: 'In DevOps the repository is the starting point of every deployment, so its history must be clean enough to repair a failure at night.',
      hours: 8,
      after: ['bash-scripts'],
      objectives: ['Record a change with a message that explains the reason', 'Resolve a merge conflict on purpose and not by luck', 'Take back a bad change without rewriting shared history', 'Find the commit that broke something by halving the history'],
      topics: ['Commits', 'Branches', 'Conflicts', 'Pull requests', 'Revert', 'Bisect'],
      terms: {
        'Repository': 'A folder whose complete history is kept by Git.',
        'Commit': 'One saved state of all files, with author, time and message.',
        'Branch': 'A movable name that points to a commit, used to work separately from the others.',
        'Merge': 'Joining the changes of two branches.',
        'Conflict': 'Two branches changed the same lines, and Git asks you to decide.',
        'Pull request': 'A proposal to merge a branch, with a place for review and automatic checks.',
        'Tag': 'A fixed name for one commit, for example v1.4.0.',
      },
      lesson: [
        ['A commit answers the question why', [
          'You type three commands for almost every change. "git add" selects what belongs to it, "git commit" saves it, and "git push" sends it to the server. The difference between lines is visible later in any case. The reason is not, unless you write it down.',
          'Compare "update config" with "Raise timeout to 30 s, because the bank answers slowly in the evening". Someone who searches for the cause of a fault at 3 a.m. is glad about the second one. Keep a commit small enough that one sentence describes it.',
        ]],
        ['Two people, one line', [
          'The sample creates a repository with one setting. On the branch "faster" the timeout becomes 10. Meanwhile, somebody sets it to 60 on "main". The merge stops, because Git cannot know which value is right.',
          'The file now shows both versions. Between "<<<<<<<" and "=======" stands your side, below it the other one. Do not simply take your own. Ask why the other side changed it, write the right line, remove the marks, and commit. Then test again, because neither of the two tested the mixture.',
        ], { lang: 'bash', code: `
git init -q -b main shop && cd shop
git config user.name "Sana" && git config user.email "sana@example.com"
echo "timeout=30" > app.conf && git add . && git commit -q -m "Add settings"
git switch -q -c faster
echo "timeout=10" > app.conf && git commit -q -a -m "Fail faster when the bank hangs"
git switch -q main
echo "timeout=60" > app.conf && git commit -q -a -m "Give slow reports more time"
git merge faster > /dev/null || echo "Git needs a decision:"
cat app.conf
` }],
        ['Short branches, early review', [
          'A branch that lives for three weeks collects conflicts, because "main" moves on. Many DevOps teams work trunk-based. They merge into "main" at least once a day, and unfinished functions stay switched off in the code.',
          'A pull request carries the change into "main". A colleague reads it, and machines run the tests. Keep it below about 200 changed lines. A reader finds real faults in 100 lines, but only nods at 2,000. Protect "main" in the settings of the platform, so that nobody can push past the review.',
        ]],
        ['Take back, but do not erase', [
          'The second of these changes is bad and already on "main". "git revert" creates a new commit that does the opposite. The history stays complete, and the third change survives. The file "search" is empty again, as after the first commit.',
          '"git reset" moves the branch back instead, as if the commits had never existed. On your own unpushed branch this is fine. On a shared branch it pulls the ground away from everybody who built on it.',
        ], { lang: 'bash', code: `
git init -q -b main shop && cd shop
git config user.name "Sana" && git config user.email "sana@example.com"
touch search cart && git add . && git commit -q -m "Add empty search and cart"
echo "slow query" > search && git commit -q -a -m "Search in all fields"
echo "new button" > cart   && git commit -q -a -m "Add button to cart"
git revert --no-edit HEAD~1 > /dev/null
git log --format='%s'
echo "search: '$(cat search)', cart: '$(cat cart)'"
` }],
        ['Halve the history', [
          'A price is wrong, and it was right 15 commits ago. "git bisect" jumps to the middle, runs your check, and throws away the half that cannot contain the cause. The check here is a "grep" that succeeds for a price written in digits.',
          'Among 16 commits, 4 checks find change 11. For 1,000 commits you would need about 10. This works only if each commit runs on its own, which is one more reason for small, complete commits.',
        ], { lang: 'bash', code: `
git init -q -b main shop && cd shop
git config user.name "Sana" && git config user.email "sana@example.com"
for n in $(seq 1 16); do
  if [ "$n" -lt 11 ]; then echo "price=10" > price; else echo "price=ten" > price; fi
  echo "$n" > version && git add . && git commit -q -m "Change $n"
done
git bisect start HEAD HEAD~15 > /dev/null
git bisect run grep -q "price=[0-9]" price > ../bisect.log 2>&1
git show -s --format='first bad commit: %s' refs/bisect/bad
echo "checks: $(grep -c '^running' ../bisect.log)"
` }],
      ],
      example: 'After an update, invoices show a wrong tax. The engineer reverts the merge, customers are fine after eight minutes, and the developers look for the cause on the next morning without pressure.',
      resources: {
        'pro-git': 'Read the parts on basic branching and merging, and on undoing things, with a practice repository open next to the book.',
        'github-docs': 'Look for the pages about pull requests and about protecting a branch, and set both up for one repository.',
      },
      exercises: [
        ['Put all your scripts so far into one repository on GitHub. Use one commit per script and write the reason into each message.', '"git log --oneline" reads like a list of decisions, not like "update, update, fix".'],
        ['Create the conflict of this lesson with your own two files, and resolve it. Merge a branch that conflicts in two places.', '"git status" is clean, no conflict marks are left, and "git log --graph --oneline" shows both branches.', 'Search for forgotten marks with "git grep \'<<<<<<<\'".'],
        ['Protect the main branch of your repository, so that it only accepts pull requests. Try to push directly.', 'The server rejects the direct push with a message about a protected branch.', 'If your plan does not offer it for private repositories, use a public practice repository.'],
        ['Build a repository with 40 commits by script, hide one bad commit, and let a friend find it with bisect.', 'The friend needs 5 or 6 checks.'],
      ],
      tools: ['git', 'vscode'],
      otherTools: ['GitHub'],
      skills: ['Git', 'Code review', 'Trunk-based development'],
      quiz: [
        { q: 'A bad commit is on the shared main branch, and three colleagues have already built on it. How do you remove its effect?', a: ['git revert, which adds a commit with the opposite change', 'git reset to the commit before it, followed by a forced push', 'Delete the repository and clone it again'], why: 'Revert keeps the history that the others already have. A forced push after reset would make their branches and yours disagree.' },
        { q: 'You search for a fault among 500 commits with git bisect. About how many checks do you need?', n: 9, tol: 1, calc: 'ceil(log2(500))', why: 'Each check halves the rest: 500, 250, 125 and so on. 2 to the power of 9 is 512, so 9 checks are enough.' },
        { q: 'A merge reports a conflict in one file. What does this say about the two changes?', a: ['Both sides changed the same place, and a person must decide', 'One of the two changes contains a fault, and Git has found it', 'One author worked on an old version of Git'], why: 'Git compares lines, not meaning. Both changes may be fine on their own. The reverse is also true: a merge without conflict can still be wrong.' },
        { q: 'A pull request changes 1,900 lines in 45 files. What is the best answer of a reviewer?', a: ['Ask for several smaller requests that each do one thing', 'Approve it, because the automatic tests are green', 'Read only the largest file, since most faults are in there'], why: 'Nobody reads 1,900 lines with care. Small requests are read properly, merged sooner, and can be reverted one by one.' },
        { q: 'Your team merges long branches once a month, and the week after is always chaos. Which change helps most?', a: ['Merge small parts into main every day and keep unfinished functions switched off', 'Give one person the job of resolving all conflicts at the end of the month', 'Forbid two people to work on the same file'], why: 'The chaos comes from the amount that meets at once. Daily merges bring the same conflicts in tiny portions, while everybody still remembers the reason.' },
      ],
      projects: ['server-watchdog'],
      completion: ['You resolved a conflict and reverted a commit without looking up the commands', 'Your main branch is protected', 'You scored at least 70% in the assessment'],
      bridge: 'Changes now arrive in small, reviewed pieces, and from here on a machine should test every single one.',
      replaces: ['devops-m2'],
    },
  ],
  projects: [
    {
      key: 'fault-book', title: 'Break a server in ten ways and write the repair book', hours: 10,
      problem: 'Most beginners meet their first real fault at the worst moment. You build a small server in a virtual machine, damage it in ten different ways, and write down how each fault looks and how to find it.',
      useCase: 'On-call teams keep such pages, called runbooks, so that a tired person can repair a known fault at night.',
      skills: ['Fault finding', 'Linux administration', 'Writing runbooks'], tools: ['virtualbox', 'python'], otherTools: ['Ubuntu Server', 'curl', 'journalctl'],
      materials: 'One virtual machine with Ubuntu Server, 2 GB of memory and 15 GB of disk, with a snapshot of the healthy state. A small web program that saves text to a file is enough as a service. All software is free.',
      requires: ['services', 'network-checks'],
      steps: [
        ['Build the healthy server', 'Install the machine, run your web program as a systemd service on port 8080 behind a reverse proxy on port 80, and take a snapshot. Note how a healthy answer looks in curl.'],
        ['Collect ten faults', 'Choose ten faults from at least five groups: service stopped, wrong port, wrong permission, full disk, wrong name in /etc/hosts, expired certificate, blocked port, missing file, wrong setting, program that crashes in a loop.'],
        ['Write a script per fault', 'Each script creates one fault in the virtual machine. Give the scripts numbers instead of telling names, so that you cannot guess the fault from the name.'],
        ['Hunt with a clock', 'Let a friend or a random number choose a script. Start from the symptom that a user would report. Write down each command and the time until you know the cause. The limit is 20 minutes.'],
        ['Write the page', 'For each fault write: what the user sees, the command that proves the cause, the repair, and the check that everything works again. One page per fault at most.'],
        ['Hunt a second time', 'Restore the snapshot and repeat all ten in a new random order one week later, now with your pages. Compare the times.'],
        ['Draw the search tree', 'Draw one page that leads from "the site does not open" to the right runbook with at most five questions.'],
      ],
      deliverables: ['Ten fault scripts in a Git repository', 'Ten runbook pages with symptom, proof, repair and check', 'A table with the times of both rounds', 'A search tree on one page'],
      expected: 'A second person can take the tree and the pages and repair a fault that they have never seen. The median time of the second round is less than half of the first one, for example 4 minutes instead of 11.',
      rubric: [
        ['Variety of faults', 20, 'Ten faults from at least five groups, and none of them can be found by the same first command alone'],
        ['Proof of the cause', 30, 'Each page contains a command whose output proves the cause, not only a guess that helped'],
        ['Usable pages', 30, 'A second person repaired at least two faults with the pages alone'],
        ['Measured progress', 20, 'Times of both rounds are in a table, with an honest comment on faults that stayed slow'],
      ],
      mistakes: ['Restarting everything until it works. Then you do not know the cause, and the page is worthless', 'Creating faults on your own PC instead of the virtual machine. Work only with a snapshot that you can restore', 'Writing pages from memory a day later. Copy the commands while you hunt'],
      extensions: ['Combine two faults, which is common in reality, and see whether your tree still works', 'Swap fault scripts with another learner and hunt the faults of a stranger'],
      documentation: 'Write the version of Ubuntu and of the web server into the first lines, because messages differ between versions.',
      portfolio: 'Show the search tree and the best two pages. Explain how you proved the cause in each case.',
      interview: 'Describe one fault that misled you, which command finally proved the cause, and what you do differently since then.',
      safety: 'Run the fault scripts only in your own virtual machine. A script that fills a disk or blocks ports does real damage elsewhere.',
    },
    {
      key: 'server-watchdog', title: 'Write a health check that a night shift can trust', hours: 14,
      problem: 'A small company learns about failures from its customers. You write a check that looks at one server every five minutes, reports only real problems, and proves with tests that it notices them.',
      useCase: 'Small teams without a monitoring system use such checks, and larger teams use the same logic inside their monitoring agents.',
      skills: ['Bash or Python scripting', 'systemd timers', 'Testing of scripts'], tools: ['git', 'python', 'virtualbox'], otherTools: ['Bash', 'ShellCheck', 'systemd'],
      materials: 'The virtual machine of the fault book, or any Linux system of your own with a web service. Six checks: disk, memory, service state, web answer, certificate and age of the newest backup.',
      requires: ['services', 'network-checks', 'bash-scripts', 'git-workflow'],
      steps: [
        ['Define six limits', 'Write a settings file with one limit per check, for example disk 85%, web answer below 1 second with status 200, certificate at least 21 days, backup younger than 26 hours. Give a reason for each limit in a comment.'],
        ['Write one function per check', 'Each function prints one line with name, state (OK, WARN or FAIL), value and limit, and returns 0, 1 or 2. A check that cannot run must report FAIL, not OK.'],
        ['Join them', 'The main program runs all six checks, even if one fails, and ends with the worst code. Use a lock and a time limit of 30 seconds for the whole run.'],
        ['Avoid false alarms', 'Send a message only when a check fails three times in a row, and one more when it recovers. Keep the last states in a file under /var/lib. A message may be a line in a file or a mail to yourself.'],
        ['Run it as a timer', 'Create a service unit and a timer unit that starts it every 5 minutes. The user of the service must not be root. Check with "systemctl list-timers".'],
        ['Prove that it notices', 'Write a test script that causes each of the six problems and checks that the right line appears. At least 8 test cases, including one healthy run.'],
        ['Watch it for three days', 'Let it run for 72 hours. Count runs, warnings and false alarms, and adjust at most two limits with a reason.'],
        ['Publish it', 'Merge everything through pull requests with ShellCheck and tests passing, and tag the result as v1.0.0.'],
      ],
      deliverables: ['A repository with the check, settings, units and tests, tagged v1.0.0', 'A test report with 8 or more cases', 'A page with the results of 72 hours: runs, alarms, false alarms'],
      expected: 'About 864 runs in 72 hours, each shorter than 5 seconds. Stopping the web service leads to exactly one message after 10 to 15 minutes and one more after the repair.',
      rubric: [
        ['Correct checks', 30, 'All six problems are noticed in the tests, and a check that cannot run counts as a failure'],
        ['Quiet operation', 20, 'One message per problem and one per recovery, with no more than one false alarm in 72 hours'],
        ['Safe code', 25, 'No warnings from ShellCheck, a lock, a time limit, and no root rights without a reason'],
        ['Tests', 15, 'At least 8 cases that run with one command'],
        ['Documentation', 10, 'Another person installs the check in 15 minutes with the README'],
      ],
      mistakes: ['Reporting OK because the check itself crashed. Test what happens when curl is not installed', 'Sending a message at every run. After one night nobody reads them any more', 'Checking the website only from the server itself. A blocked port stays invisible, so add one check from another machine'],
      extensions: ['Write the states in the text format of Prometheus, so that you can use them in a later project', 'Check three servers from one place and print one table'],
      documentation: 'The README explains each limit, the meaning of the codes 0, 1 and 2, and how to silence the check during maintenance.',
      portfolio: 'Show the test that stops the service, and the two messages that follow. A short screen recording is enough.',
      interview: 'Explain how you avoided false alarms, and which failure your check still cannot see.',
    },
  ],
};
