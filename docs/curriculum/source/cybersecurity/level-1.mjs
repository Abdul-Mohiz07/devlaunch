export default {
  goal: 'Read logs, network captures, Linux and Windows machines well enough to say what is normal and what is not, and store passwords correctly.',
  modules: [
    {
      key: 'python-logs',
      title: 'Let Python read a log for you',
      why: 'A server writes thousands of lines per day, and an analyst who can count and filter them with a short program finds in minutes what others never see.',
      hours: 8,
      after: ['closed-lab'],
      objectives: ['Take one line of a log apart', 'Count events per address with a dictionary', 'Pick fields from text with a regular expression', 'Find a successful login that follows many failures'],
      topics: ['Splitting text', 'Loops and conditions', 'Dictionaries and counters', 'Regular expressions', 'Untrusted text'],
      terms: {
        'Log': 'A file in which a program writes down what happens, usually one event per line.',
        'Variable': 'A name for a value, so that the program can use it again.',
        'List': 'Several values in a fixed order, which you count from 0.',
        'Loop': 'A part of a program that repeats, for example once for every line.',
        'Dictionary': 'A collection that finds a value by its key, for example the number of failures by address.',
        'Regular expression': 'A pattern that describes how a piece of text looks, short regex.',
      },
      lesson: [
        ['One line holds several facts', [
          'A Linux server writes a line for every login attempt through SSH, the usual way to control it from far away. The line below says when, on which machine, which program, what happened, for which user and from which address.',
          'The method split() cuts the text at the spaces and gives a list of 14 words. Python counts from 0, so words[2] is the third word, the time. The address has no fixed place in every kind of line. That is why the program searches for the word "from" and takes the word after it.',
        ], { lang: 'python', code: `
line = "Mar 14 02:11:09 web1 sshd[812]: Failed password for root from 203.0.113.7 port 50122 ssh2"
words = line.split()
print(len(words), "words")
print(words[2])
print(words[words.index("from") + 1])
` }],
        ['Count over many lines', [
          'One failed login means nothing. Everybody mistypes a password. Many failures from one address mean that somebody is guessing. So the loop visits each line, the condition keeps only failures, and the counter adds 1 for the address at the end of the line.',
          'The result shows three failures for 203.0.113.7 and one for 192.168.56.10. With a real file you replace the text by "with open(\'auth.log\', errors=\'replace\') as log:". The option "errors" keeps the program alive when a line contains broken characters, and attackers do send those.',
        ], { lang: 'python', code: `
from collections import Counter
log = """02:11:09 Failed password for root from 203.0.113.7
02:11:12 Failed password for root from 203.0.113.7
02:12:40 Accepted password for sana from 192.168.56.10
02:13:01 Failed password for admin from 203.0.113.7
02:15:30 Failed password for sana from 192.168.56.10""".splitlines()
failed = Counter()
for line in log:
    if "Failed password" in line:
        failed[line.split()[-1]] += 1
print(failed.most_common())
` }],
        ['Pick the fields with a pattern', [
          'Real lines differ. For an unknown account, SSH writes "invalid user test" instead of the name alone. A regular expression describes all forms at once. Each pair of round brackets catches one field. "\\d+" means one or more digits, and "(?:invalid user )?" means that these words may be there or not.',
          'Now every line gives the same three fields: result, user and address. This step has a name, parsing. After parsing you can sort, count and compare without thinking about the text again.',
        ], { lang: 'python', code: String.raw`
import re
log = ["Failed password for root from 203.0.113.7 port 50122 ssh2",
       "Failed password for invalid user test from 198.51.100.4 port 40100 ssh2",
       "Accepted publickey for sana from 192.168.56.10 port 51510 ssh2"]
pattern = re.compile(r"^(Failed|Accepted) \w+ for (?:invalid user )?(.*) from ([\d.]+) port \d+")
for line in log:
    result, user, address = pattern.search(line).groups()
    print(f"{result:9}{user:6}{address}")
` }],
        ['The attacker writes in your log', [
          'The user name in a failed login comes from the attacker. He can type anything, also "x from 10.0.0.5". A careless pattern takes the first address in the line. If a script then blocks this address, the attacker has used your defence to block your own colleague.',
          'The careful pattern is tied to the end of the line, where only the server writes. Keep this rule for your whole career: text in a log is data from outside, not truth.',
        ], { lang: 'python', code: String.raw`
import re
line = "Failed password for invalid user x from 10.0.0.5 from 203.0.113.7 port 50122 ssh2"
careless = re.search(r"from ([\d.]+)", line).group(1)
careful = re.search(r" from ([\d.]+) port \d+ ssh2$", line).group(1)
print(careless, "is what the attacker wants you to block")
print(careful, "is where the login came from")
` }],
        ['From numbers to a finding', [
          'Guessing alone is noise. Every server on the internet sees it all day. The dangerous case is a success after many failures. The last program remembers the failures per address and reports only this case. Sana failed once and then logged in, so she is not reported. The other address failed six times first.',
        ], { lang: 'python', code: `
events = [("203.0.113.7", "Failed")] * 6 + [("192.168.56.10", "Failed"),
          ("192.168.56.10", "Accepted"), ("203.0.113.7", "Accepted")]
failures = {}
for address, result in events:
    if result == "Failed":
        failures[address] = failures.get(address, 0) + 1
    elif failures.get(address, 0) >= 5:
        print("look at", address, "- success after", failures[address], "failures")
` }],
      ],
      example: 'After a weekend, an administrator has 38,000 lines in the login log. A program of 15 lines reduces them to two addresses with a success after many failures, and one of the two belongs to nobody in the company.',
      resources: {
        'cs50p': 'Work through the parts on conditionals, loops, file input and regular expressions. They cover everything that this module uses.',
      },
      exercises: [
        ['Extend the counting program so that it also counts failures per user name. Which name is tried most often?', 'For the five sample lines the result is root 2, admin 1, sana 1.', 'The name is the fourth word from the beginning if you count the time as word 0.'],
        ['Read the login log of your lab server with "with open(...)" and print the first ten parsed lines. Newer Ubuntu versions write the date as 2026-03-14T02:11:09, so adjust your code if needed.', 'Every printed line has a result, a user and an address, and lines that do not fit the pattern are counted, not silently dropped.', 'The file is /var/log/auth.log. pattern.search() returns None when a line does not fit.'],
        ['Change the last program so that it reports a success only if the five failures happened within ten minutes before it.', 'Six failures spread over a whole day give no report, and six within two minutes do.', 'Store the times of the failures in a list and remove the old ones.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Python for logs', 'Regular expressions', 'Log analysis'],
      quiz: [
        { q: 'What does this print?', lang: 'python', code: `parts = "sana;203.0.113.7;failed".split(";")\nprint(parts[1])`, prints: true, a: ['203.0.113.7', 'sana', 'failed'], why: 'Python counts from 0. parts[0] is "sana", so parts[1] is the address.' },
        { q: 'How many failures does this program count for the address ending in .7?', lang: 'python', code: `log = ["fail .7", "ok .7", "fail .9", "fail .7", "fail .77"]\nprint(sum(line == "fail .7" for line in log))`, n: 2, why: 'Only two lines are exactly "fail .7". The line with .77 is a different address, which a search with "in" would have counted by mistake.' },
        { q: 'A script blocks every address that appears after the first "from" in a failed login. What is the danger?', a: ['An attacker can put a false address into the user name', 'The script gets slow, because it has to search every line for a word', 'Addresses change every day, so blocking has no effect at all'], why: 'The user name is chosen by the attacker. If it contains "from 10.0.0.5", the script blocks an innocent machine.' },
        { q: 'One address has 4,000 failed logins and no success. Another has 7 failures and then a success at 03:12. Which one do you examine first?', a: ['The one with 7 failures, because somebody is now inside', 'The one with 4,000 failures, because the number is far higher', 'Both later, because failed logins are normal on every server'], why: 'The 4,000 attempts did not work. The other address may already use an account on the machine.' },
        { q: 'Your program finds no suspicious line in a log of 50,000 lines. It also prints "skipped: 31,000". What do you conclude?', a: ['The pattern does not fit most lines, so the result says little', 'The server is safe, because nothing suspicious was found', 'The skipped lines are empty and can be ignored'], why: 'A program can only find what it can read. Always count what you skip, and look at a few of these lines.' },
      ],
      projects: ['login-log'],
      completion: ['Your program reads the login log of your own server and reports skipped lines', 'You can explain each part of the regular expression', 'You scored at least 70% in the assessment'],
      bridge: 'A log tells you what a program chose to write down, and the network shows what was really sent.',
      replaces: [],
    },
    {
      key: 'packets',
      title: 'Read TCP/IP, DNS and HTTP in a capture',
      why: 'Attackers can delete logs on a machine that they control, but their packets still have to cross your network.',
      hours: 9,
      after: ['closed-lab', 'python-logs'],
      objectives: ['Describe a connection with five facts', 'Recognise an open, a closed and a filtered port from the packets', 'Explain what DNS, HTTP and HTTPS reveal to somebody who listens', 'Write display filters for Wireshark'],
      topics: ['Addresses and ports', 'TCP handshake', 'DNS', 'HTTP and HTTPS', 'Wireshark filters'],
      terms: {
        'IP address': 'The number that identifies a computer in a network, for example 192.168.56.20.',
        'Port': 'A number from 0 to 65535 that says which program on a computer should get the data.',
        'TCP': 'The protocol that first opens a connection and then repeats lost packets.',
        'UDP': 'A simpler protocol that sends single packets without opening a connection.',
        'DNS': 'The service that finds the IP address for a name.',
        'Capture': 'A recording of packets, usually a file that ends in .pcap or .pcapng.',
        'HTTPS': 'HTTP inside an encrypted connection.',
      },
      lesson: [
        ['Five facts name a conversation', [
          'A capture of ten minutes easily has 20,000 packets. Nobody reads them one by one. You group them into conversations. Five facts name each one: the address and port of the sender, the address and port of the receiver, and the protocol. In Wireshark, the menu "Statistics" and then "Conversations" does this for you.',
          'The server side has a well-known port: 53 for DNS, 80 for HTTP, 443 for HTTPS, 22 for SSH. The client side has a high, random one. In the list below, look at the last line. Why does a laptop send 48 MB to an unknown address at night, and receive almost nothing back? That is a question for an analyst.',
        ], { lang: 'text', code: `
from                  to                  protocol     sent    received
192.168.56.10:51320   192.168.56.1:53     UDP         74 B       90 B
192.168.56.10:50122   192.168.56.20:80    TCP        1.2 kB     38 kB
192.168.56.10:50388   198.51.100.66:443   TCP         48 MB     61 kB
` }],
        ['Three packets open a connection', [
          'TCP starts with a greeting. The client sends a packet with the mark S, for SYN. An open port answers SA, for SYN and ACK together. The client confirms with A. Then data may flow.',
          'The program builds these packets with the library Scapy, without sending them. For port 80 you see S, SA, A. For port 23 the server answers RA, a reset: nobody listens there, so the port is closed. If no answer comes at all, a firewall usually throws the packets away, and the port is called filtered. One address that sends an S to hundreds of ports is scanning.',
        ], { lang: 'python', code: `
from scapy.all import IP, TCP
client, server = "192.168.56.10", "192.168.56.20"
opened = [IP(src=client, dst=server)/TCP(sport=50122, dport=80, flags="S"),
          IP(src=server, dst=client)/TCP(sport=80, dport=50122, flags="SA"),
          IP(src=client, dst=server)/TCP(sport=50122, dport=80, flags="A")]
refused = [IP(src=client, dst=server)/TCP(sport=50123, dport=23, flags="S"),
           IP(src=server, dst=client)/TCP(sport=23, dport=50123, flags="RA")]
for name, packets in (("port 80", opened), ("port 23", refused)):
    print(name, [str(p[TCP].flags) for p in packets])
` }],
        ['Names come before addresses', [
          'Before a program contacts a server by name, it asks DNS. The question below has 36 bytes. You can read the name in them, because classic DNS is not encrypted. The numbers in front, such as \\x06, give the length of the next part.',
          'For a defender, this is a diary of the machine. Malware also needs to find its server, so a strange name in the DNS log is often the first trace. If a browser uses encrypted DNS, this view disappears, and companies therefore usually set their own DNS server.',
        ], { lang: 'python', code: `
from scapy.all import DNS, DNSQR
question = DNS(id=7, rd=1, qd=DNSQR(qname="update.example.com", qtype="A"))
raw = bytes(question)                 # what really goes over the cable
print(len(raw), "bytes:", raw[12:32])
print(DNS(raw).qd[0].qname.decode())
` }],
        ['What a listener can read', [
          'HTTP sends plain text. This request opens the settings page of a printer. The login looks scrambled, but it is only Base64, a way to write bytes with letters. It has no key. One line of Python turns it back into the name and the password.',
          'HTTPS encrypts the content. A listener still sees both addresses, the time, the amount of data and in most cases the name of the server. That is enough to notice the 48 MB from the first section, but not enough to read them.',
        ], { lang: 'python', code: `
import base64
request = """GET /admin HTTP/1.1
Host: printer.lab
Authorization: Basic YWRtaW46c3VtbWVyMjQ="""
for line in request.splitlines():
    if line.startswith("Authorization: Basic "):
        print(base64.b64decode(line.split()[-1]).decode())
` }],
        ['Ask Wireshark precise questions', [
          'A display filter hides everything that you did not ask for. Start wide with one address, then narrow it. When you find an interesting packet, right-click and choose "Follow", then "TCP Stream", to read the whole exchange. Write the filter into your notes. A finding that nobody can repeat is only an opinion.',
        ], { lang: 'text', code: `
ip.addr == 192.168.56.20                      everything from or to this machine
dns.flags.response == 0                       only DNS questions
tcp.flags.syn == 1 && tcp.flags.ack == 0      only the first packet of a connection
http.request.method == "POST"                 forms that were sent without encryption
ip.src == 192.168.56.10 && !(tcp.port == 443) what this client does besides HTTPS
` }],
      ],
      example: 'The log of a web server ends at 23:40 because the attacker deleted it. The capture from the switch still shows the connections of the next four hours, with addresses, times and amounts of data.',
      resources: {
        'wireshark-docs': 'Read the parts on capturing, on display filters and on following a stream, and keep the page about filters open while you work.',
      },
      exercises: [
        ['Capture your own browser while you open one website with HTTPS. Find the DNS question, the first three TCP packets and the server name in the first TLS message.', 'You can give the packet numbers of all of them, and the time order is DNS, TCP, TLS.', 'The filter "tls.handshake.type == 1" shows the first TLS message. If no DNS appears, the browser uses encrypted DNS or a saved answer.'],
        ['On your lab network, start "python3 -m http.server 8000" on server1, load a page from watch1 and capture it. Follow the stream.', 'You can read the request and the whole page in clear text.'],
        ['Connect from watch1 to three ports of server1: one open, one closed and one that its firewall drops. Compare the packets.', 'You see SA, RA and silence with repeated S packets.', 'On Ubuntu, "sudo ufw deny 8081" drops packets silently once ufw is active. Allow SSH before you activate it.'],
      ],
      tools: ['wireshark', 'python'],
      otherTools: ['Scapy'],
      skills: ['Packet analysis', 'TCP/IP', 'DNS and HTTP', 'Wireshark'],
      quiz: [
        { q: 'A capture shows one address that sends SYN packets to 1,000 ports of a server. 3 ports answer SYN-ACK, 947 answer RST, and the rest stay silent. How many ports are filtered?', n: 50, unit: 'ports', calc: '1000 - 3 - 947', why: '1,000 - 3 - 947 = 50 ports gave no answer, which points to a firewall that drops the packets.' },
        { q: 'A login page uses plain HTTP inside the office. A colleague says: "The password is Base64, so it is protected." What do you answer?', a: ['Base64 has no key, so anybody can turn it back', 'He is right as long as the traffic stays inside the building', 'Base64 is fine, but the password should have more than 12 characters'], why: 'Base64 is a way of writing, not encryption. Everybody who can capture the packet reads the password.' },
        { q: 'Which information does a listener still get from an HTTPS connection to a clinic?', a: ['The address of the server, the time and the amount of data', 'The names of the pages that the patient opened on the site', 'Nothing at all, because every packet is encrypted from start to end'], why: 'HTTPS hides content and page names. The outside of the packets must stay readable, or the routers could not deliver them.' },
        { q: 'Which display filter shows only attempts to open a TCP connection?', a: ['tcp.flags.syn == 1 && tcp.flags.ack == 0', 'tcp.flags.syn == 1, because every connection starts with it', 'tcp.port == 80 && ip.addr == 192.168.56.20'], why: 'The answer of the server also carries SYN, together with ACK. Without the second condition you would count both sides.' },
        { q: 'At 03:00 a laptop asks DNS for a name that nobody in the company knows, every 60 seconds. What is the best next step?', a: ['Find out which program on the laptop asks', 'Delete the DNS log so that the name is not opened by mistake', 'Ignore it, because a DNS question does not transfer any data'], why: 'A regular question at night comes from a program, not from a person. The program tells you whether it is an updater or malware.' },
      ],
      projects: ['traffic-diary'],
      completion: ['You can draw the three packets of a TCP greeting from memory', 'You found a DNS question, a TCP greeting and a TLS start in your own capture', 'You scored at least 70% in the assessment'],
      bridge: 'You can see who talks to whom, but to learn which program is responsible you have to look at the machine itself.',
      replaces: ['sec-m1'],
    },
    {
      key: 'linux-rights',
      title: 'Find out who can do what on a Linux machine',
      why: 'Most servers and many cloud machines run Linux, and one wrong permission there can turn a small login into full control.',
      hours: 9,
      after: ['closed-lab'],
      objectives: ['List the accounts that can log in and those with full power', 'Read and set file permissions', 'Find files that anybody can change or that run with the rights of another user', 'Say which programs listen on the network, and where an attacker would hide a way back'],
      topics: ['Accounts and root', 'Permissions', 'SUID files', 'Listening services', 'Places for persistence'],
      terms: {
        'root': 'The account with the number 0, which may do everything on a Linux system.',
        'sudo': 'A command that lets a normal user run one command as root, and writes this into the log.',
        'Shell': 'The program that reads your typed commands, for example bash.',
        'Permission': 'The right to read, write or execute a file, given to the owner, a group and all others.',
        'SUID': 'A mark on a program file that makes it run with the rights of its owner.',
        'Service': 'A program that runs in the background and waits for work, for example a web server.',
        'Persistence': 'Everything that an attacker leaves behind to come back after a restart.',
      },
      lesson: [
        ['Accounts, and who is root', [
          'Linux keeps its accounts in the file /etc/passwd. Seven fields per line are divided by colons. The third is the user number, and the last is the program that starts at login. The number 0 means full power, whatever the name says.',
          'The script reads a small copy with the tool awk. "$3 == 0" picks lines with the number 0. It finds root and also "backup2". A second account with number 0 is almost always wrong. The account www-data has "nologin", so nobody can open a session with it. That is right for a web server.',
        ], { lang: 'bash', code: `
cat > passwd.txt <<'END'
root:x:0:0:root:/root:/bin/bash
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
sana:x:1000:1000:Sana:/home/sana:/bin/bash
backup2:x:0:1001::/home/backup2:/bin/bash
END
echo "full power:"; awk -F: '$3 == 0 {print "  " $1}' passwd.txt
echo "can log in:"; awk -F: '$7 !~ /nologin|false/ {print "  " $1}' passwd.txt
` }],
        ['Three groups, three rights', [
          'Every file has an owner, a group and "all others". Each of them may read (r = 4), write (w = 2) and execute (x = 1). You add the values. So 640 means: the owner reads and writes, 4 + 2, the group only reads, 4, and others get nothing, 0.',
          'A file with salaries should be 640. With 644 every account on the server can read it, also the web server if somebody breaks into it. With 666 everybody can change it. The script prints the long form that "ls -l" shows.',
        ], { lang: 'bash', code: `
touch salaries.csv
for mode in 644 640 666; do
  chmod $mode salaries.csv
  echo "$mode  $(stat -c '%A' salaries.csv)"
done
` }],
        ['Search for the dangerous ones', [
          'Nobody checks 200,000 files by hand. The command find does it. "-perm -0002" finds files that all others may write. If root runs such a script every night, anybody can add a line to it and becomes root by tomorrow.',
          '"-perm -4000" finds programs with the SUID mark. They run with the rights of their owner, no matter who starts them. The command passwd needs this, because it must change a protected file. A strange program with this mark in /tmp or in a home folder needs an explanation. On a real server, compare the list with the one from a fresh system.',
        ], { lang: 'bash', code: `
mkdir -p srv/app && cd srv/app
touch app.py config.ini run.sh helper
chmod 644 app.py; chmod 666 config.ini; chmod 755 run.sh; chmod 4755 helper
echo "anybody can change:"; find . -type f -perm -0002
echo "runs with the owner's rights:"; find . -type f -perm -4000
` }],
        ['Who listens on the network', [
          'The command "sudo ss -tulpn" lists the programs that wait for connections. The address in front of the port matters most. 127.0.0.1 can be reached only from the machine itself. 0.0.0.0 means that every network can reach it.',
          'In the sample, SSH is open to all, which may be intended. The database listens only locally, which is good. The third line is the problem: a Python program waits on port 4444. Note the process number, then look at its file and its parent with "ps -o pid,ppid,user,lstart,cmd -p 2217".',
        ], { lang: 'text', code: `
$ sudo ss -tulpn                       (shortened)
tcp LISTEN 0.0.0.0:22       users:(("sshd",pid=812,fd=3))
tcp LISTEN 127.0.0.1:5432   users:(("postgres",pid=940,fd=5))
tcp LISTEN 0.0.0.0:4444     users:(("python3",pid=2217,fd=4))
` }],
        ['Where somebody would stay', [
          'An intruder wants to survive a restart. On Linux there are only a few usual places: new accounts, extra keys for SSH, scheduled jobs and new services. Go through them in the same order each time. Compare with a list from a day when the machine was healthy, because "new" is easier to see than "bad".',
        ], { lang: 'text', code: `
last -n 10                                   recent logins
sudo ls -l /home/*/.ssh/authorized_keys      keys that open the machine
sudo crontab -l ; ls -l /etc/cron.d          scheduled jobs
systemctl list-unit-files --state=enabled    services that start with the system
` }],
      ],
      example: 'A web server sends spam. The administrator finds a job in /etc/cron.d that nobody wrote, dated two days before the first complaint, and this date tells her where to continue in the logs.',
      resources: {
        'linux-journey': 'Do the parts on the command line, users, permissions and processes, and type every command in your lab machine.',
      },
      exercises: [
        ['On your lab server, list all accounts that can log in, all members of the group sudo and all SUID files. Save the three lists with the date.', 'You have three files that you can compare again in a month, and you can explain every account.', '"getent group sudo" shows the members of the group.'],
        ['Create a folder in which two users of a group can write, but all others cannot even look. Test it with three accounts.', 'The third account gets "Permission denied" for ls and for cat.', 'The folder needs the mode 770 and the right group.'],
        ['Add a harmless scheduled job, a new account and an extra SSH key to your lab server. Wait a day, then find all three using only the commands of this lesson.', 'You find each change and its date, and the machine is clean again after you removed them.', 'Take a snapshot first.'],
      ],
      tools: ['virtualbox'],
      otherTools: ['bash', 'find, ss and awk'],
      skills: ['Linux administration', 'File permissions', 'Bash', 'Checking a system for changes'],
      quiz: [
        { q: 'Owner: read, write and execute. Group: read and execute. Others: nothing. What is the permission as a three-digit number?', n: 750, calc: '(4+2+1)*100 + (4+1)*10 + 0', why: 'Owner 4 + 2 + 1 = 7, group 4 + 1 = 5, others 0.' },
        { q: 'root runs /opt/backup.sh every night. The file has the permission 757. What is the problem?', a: ['Every user can change the script that root will execute at night', 'The group cannot write, so the backup will fail one day', 'The file is executable, and scripts should never be executable'], why: 'The last 7 gives write permission to all others. Whoever adds a line to the script gets it executed with full power.' },
        { q: 'A database listens on 0.0.0.0:5432, but only a program on the same server uses it. What do you change?', a: ['Let it listen on 127.0.0.1 only, so that no network can reach it', 'Move it to another port, so that nobody finds it any more', 'Nothing, because the database asks for a password anyway'], why: 'Nobody outside needs the port, so it should not be reachable. A scan finds any other port within minutes, and a password can be guessed.' },
        { q: 'Which line of /etc/passwd deserves your attention first?', a: ['mail2:x:0:8::/var/mail:/bin/bash', 'www-data:x:33:33::/var/www:/usr/sbin/nologin', 'omar:x:1004:1004:Omar:/home/omar:/bin/bash'], why: 'The number 0 gives "mail2" the same power as root, and the shell allows a login. The other two are normal.' },
        { q: 'You find a program with the SUID mark in /tmp that belongs to root. Why is this alarming?', a: ['Anybody who starts it acts as root, and an intruder may have left it', 'Files in /tmp disappear at the next restart, so data could be lost', 'It fills the disk, because SUID programs are never deleted automatically'], why: 'SUID means that the program runs with the rights of its owner. An intruder who was root once can leave such a file to become root again.' },
      ],
      projects: ['login-log'],
      completion: ['You have a dated list of accounts, SUID files and listening services of your server', 'You found your own three hidden changes', 'You scored at least 70% in the assessment'],
      bridge: 'The desks of most companies run Windows, which answers the same questions in other places.',
      replaces: ['sec-m2'],
    },
    {
      key: 'windows-traces',
      title: 'Read accounts, startup entries and events on Windows',
      why: 'Many attacks begin on a Windows desk, and the traces are there if you know the numbers of the events and the places where programs start.',
      hours: 8,
      after: ['linux-rights', 'python-logs'],
      objectives: ['List administrators and explain why daily work needs a normal account', 'Read the permissions of a folder', 'Tell a story from security events', 'Check the places from which programs start by themselves'],
      topics: ['Administrators', 'Access control lists', 'Security events', 'Logon types', 'Autostart places', 'PowerShell'],
      terms: {
        'PowerShell': 'The command line of Windows, whose commands return objects with named fields.',
        'Administrator': 'An account that may change everything on a Windows computer.',
        'Access control list': 'The list on a file or folder that says who may do what, short ACL.',
        'Event ID': 'The number that Windows gives to one kind of event, for example 4625 for a failed logon.',
        'Registry': 'The database in which Windows and its programs keep their settings.',
        'Scheduled task': 'A program that Windows starts at a certain time or at a certain event.',
      },
      lesson: [
        ['Who is an administrator here?', [
          'A program runs with the rights of the person who starts it. If Bilal works as administrator and opens a bad attachment, the attachment is administrator too. It can then switch off the virus scanner. With a normal account it can still reach his files, but it does not own the machine.',
          'The first command below lists the members of the administrators group. The second one shows active accounts with their last logon. Look for people who left, and for accounts named "test". Then give everybody a normal account for daily work, and a second account for administration.',
        ], { lang: 'powershell', code: `
Get-LocalGroupMember -Group "Administrators"
Get-LocalUser | Where-Object Enabled | Select-Object Name, LastLogon
` }],
        ['Read a list of rights', [
          'Windows does not use three groups as Linux does. Each folder has a list with as many entries as you like. The command icacls prints it. F means full control, M means modify, RX means read and execute. The marks (OI)(CI) say that files and folders inside inherit the entry.',
          'Here the accounting group may modify the payroll folder, which is right. But "BUILTIN\\Users" may read it, and that is every account on the machine. Remove this entry. Always give rights to groups, not to single people. Otherwise nobody remembers later why Bilal can read something.',
        ], { lang: 'text', code: String.raw`
C:\> icacls D:\Payroll
D:\Payroll SHOP\Accounting:(OI)(CI)(M)
           BUILTIN\Administrators:(OI)(CI)(F)
           BUILTIN\Users:(OI)(CI)(RX)
` }],
        ['Seven events tell a story', [
          'Windows numbers its events. Learn a few by heart: 4624 is a logon, 4625 a failed one, 4720 a new account, 4732 a new member in a local group, and 1102 means that somebody cleared the security log.',
          'The program translates an export. Three failures from an address on the internet, then a success, then a new account that joins a group, and four minutes later the log is cleared. No single event proves an attack. The order does. The logon type helps as well: 2 is a person at the keyboard, 3 comes over the network, 10 is a remote desktop. Failed remote desktop logons usually appear as type 3, because Windows checks the password before it opens the desktop.',
        ], { lang: 'python', code: `
import csv, io
export = """time,id,account,logon_type,source
22:41:02,4625,office1,3,203.0.113.7
22:41:05,4625,office1,3,203.0.113.7
22:41:09,4625,office1,3,203.0.113.7
22:41:31,4624,office1,10,203.0.113.7
22:44:10,4720,helpdesk2,,
22:44:52,4732,helpdesk2,,
22:46:03,1102,office1,,"""
meaning = {"4625": "failed logon", "4624": "logon", "4720": "account created",
           "4732": "added to a local group", "1102": "security log cleared"}
for row in csv.DictReader(io.StringIO(export)):
    print(row["time"], f"{meaning[row['id']]:24}{row['account']:10}{row['source']}".rstrip())
` }],
        ['What starts by itself', [
          'Malware on Windows also wants to survive a restart. It uses services, scheduled tasks, the startup folder or a registry entry under "Run". The free tool Autoruns from Sysinternals shows all of these places in one window.',
          'Hide the entries that are signed by Microsoft, and about 20 to 40 remain on a normal PC. Three signs deserve a closer look: no valid signature, a path in a Temp or AppData folder, and a name that almost looks like a Windows program, such as "svch0st.exe". One sign alone is not a proof. Some honest programs also live in AppData.',
        ]],
        ['Is the protection switched on?', [
          'Before you search for clever attacks, check the simple things. The first command shows whether the scanner of Windows is active and how many days old its signatures are. The second shows the firewall for each kind of network. The third lists the latest updates. If a value is wrong, ask why. People switch protection off for a test and forget it, and attackers do it on purpose.',
        ], { lang: 'powershell', code: `
Get-MpComputerStatus | Select-Object RealTimeProtectionEnabled, AntivirusSignatureAge
Get-NetFirewallProfile | Select-Object Name, Enabled
Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 3
` }],
      ],
      example: 'A help desk removes 60 old members from the administrators group of office PCs. In the next month, a bad attachment is opened again, but it cannot install its service and the scanner reports it.',
      resources: {
        'sysinternals': 'Read the pages about Autoruns and Process Explorer, start both on your own PC and find the program behind one entry that you do not know.',
      },
      exercises: [
        ['List the administrators, the active accounts and the state of the firewall on a Windows PC that you own. Write one sentence of judgement for each result.', 'Every administrator has a reason, and all three firewall profiles are on.', 'If you have no Windows PC, use an evaluation version of Windows in a virtual machine.'],
        ['Type a wrong password three times on your own PC, then log in. Find these events in the Event Viewer under "Windows Logs", "Security".', 'You see three events 4625 and at least one 4624, and you can read the logon type of each.', 'In an administrator PowerShell: Get-WinEvent -FilterHashtable @{LogName="Security"; Id=4625} -MaxEvents 5'],
        ['Open Autoruns, hide the Microsoft entries and explain five of the remaining ones: publisher, path and purpose.', 'You know for each entry which program you would lose if you switched it off.', 'Only look. Do not delete entries on a PC that you need.'],
      ],
      tools: ['python'],
      otherTools: ['PowerShell', 'Event Viewer', 'Sysinternals Autoruns'],
      skills: ['Windows security', 'Event log analysis', 'PowerShell', 'Finding autostart entries'],
      quiz: [
        { q: 'The story in the lesson: first failure at 22:41:02, log cleared at 22:46:03. How many seconds did the attacker need for everything?', n: 301, unit: 's', calc: '(46 - 41) * 60 + (3 - 2)', why: '5 minutes and 1 second are 301 s. An alarm that is read the next morning comes too late to stop such an attack.' },
        { q: 'A PC reports event 1102 at 02:30. Nobody from the IT team was working. What does it mean?', a: ['Somebody cleared the security log, so secure the PC and look at other sources', 'The log was full, and Windows made space for new events by itself', 'An update was installed during the night and restarted the machine'], why: 'Windows overwrites old events when the log is full, without event 1102. This number needs an account that cleared the log on purpose.' },
        { q: 'Bilal opens a bad attachment. Why does it matter that he works with a normal account?', a: ['The program cannot change the system or stop the scanner', 'The program cannot read any of his files, so nothing can be stolen', 'The program cannot start, because normal accounts must not run attachments'], why: 'It runs with his rights. His own files are still in danger, but the system stays protected, unless there is another flaw.' },
        { q: 'Which entry in Autoruns do you examine first?', a: ['svch0st.exe in C:\\Users\\Bilal\\AppData\\Local\\Temp without a signature', 'A printer service in C:\\Windows\\System32 that is signed by Microsoft', 'An update task of a browser, because it starts several times every day'], why: 'It combines three signs: a name that imitates a Windows program, a temporary folder and no signature.' },
        { q: 'Event 4624 with logon type 10 appears at 04:10 on the PC of the accountant. What happened?', a: ['Somebody opened a remote desktop session from another computer', 'The accountant sat at the keyboard and typed the password', 'A shared folder of this PC was opened from another computer'], why: 'Type 10 stands for a remote desktop. The keyboard would be type 2, and a shared folder type 3.' },
      ],
      projects: [],
      completion: ['You know the five event numbers of the lesson without looking', 'You found your own failed logon in the event log', 'You scored at least 70% in the assessment'],
      bridge: 'Both systems trust whoever knows the password, so the next question is how a password should be stored and what helps when it is stolen.',
      replaces: [],
    },
    {
      key: 'passwords',
      title: 'Store passwords so that a theft hurts less',
      why: 'Databases with passwords get stolen, and the way they were stored decides whether the thieves can log in the same evening or never.',
      hours: 7,
      after: ['python-logs'],
      objectives: ['Explain why a service stores a hash and not the password', 'Add a salt and use a slow function correctly', 'Estimate how long guessing takes', 'Choose rules and a second factor that help real people'],
      topics: ['Hash functions', 'Salt', 'Slow password hashing', 'Length and block lists', 'One-time codes and passkeys'],
      terms: {
        'Hash': 'A value of fixed length that is calculated from data and cannot be calculated backwards.',
        'Salt': 'A random value that is stored with each password hash and makes equal passwords look different.',
        'Brute force': 'Trying many passwords until one fits.',
        'Second factor': 'A second proof besides the password, for example a code from a phone.',
        'Password manager': 'A program that creates and stores a different random password for every service.',
        'Passkey': 'A login with a key pair on your device, which works only for the real website.',
      },
      lesson: [
        ['A service should not know your password', [
          'A service only has to check a password. It does not have to know it. So it stores a hash, a kind of fingerprint. At login it calculates the hash again and compares. Nobody can calculate backwards from the hash. But anybody can guess forwards: take a common password, hash it and look whether the value appears.',
          'The output shows a second weakness. Sana and Zoya have the same hash, so they have the same password. A thief who finds one gets both.',
        ], { lang: 'python', code: `
import hashlib
people = {"sana": "Lahore2024", "omar": "blue-Kettle7", "zoya": "Lahore2024"}
for name, password in people.items():
    print(name, hashlib.sha256(password.encode()).hexdigest()[:24])
` }],
        ['Salt, and a slow function', [
          'The solution has two parts. First, a salt: 16 random bytes for each user, stored next to the hash. The same password now gives two different hashes, and the thief must attack every user separately. The salt is not secret.',
          'Second, a function that is slow on purpose. SHA-256 is made for speed, which helps the thief. The function scrypt needs 16 MiB of memory for every single guess with these settings. Argon2id is a newer function of the same kind. Do not write your own. Use the library, and compare with "compare_digest", which always takes the same time.',
        ], { lang: 'python', code: `
import hashlib, hmac, os
def store(password):
    salt = os.urandom(16)
    return salt, hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
def check(password, salt, stored):
    again = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return hmac.compare_digest(again, stored)
salt1, hash1 = store("Lahore2024")
salt2, hash2 = store("Lahore2024")
print("same password, same hash:", hash1 == hash2)
print(check("Lahore2024", salt1, hash1), check("lahore2024", salt1, hash1))
print(128 * 8 * 2**14 // 2**20, "MiB of memory for every guess")
` }],
        ['How long does guessing take?', [
          'Count the possibilities and divide by the speed. Assume 10 billion guesses per second for a fast hash on graphics cards, and 10,000 for a slow one. Eight small letters give 26 to the power of 8, about 209 billion. The fast case takes 21 seconds, the slow one 242 days.',
          'Now compare the last two lines. Five random words are easier to remember than ten random characters, and they are stronger. But the calculation holds only for random choices. "Lahore2024" has ten characters and falls in the first second, because it follows a pattern that every guessing program tries.',
        ], { lang: 'python', code: `
def nice(s):
    for unit, size in (("years", 31_536_000), ("days", 86_400), ("s", 1)):
        if s >= size:
            return f"{s / size:,.0f} {unit}"
choices = {"8 small letters": 26**8, "10 letters and digits": 62**10,
           "5 random words of 7776": 7776**5}
for name, count in choices.items():
    print(f"{name:24}{nice(count / 1e10):>10}{nice(count / 1e4):>20}")
` }],
        ['Rules that help people', [
          'Old rules demanded a capital letter, a digit and a new password every 90 days. People answered with "Summer2024!" and then "Summer2025!". Better rules are simple. Demand length. Refuse passwords that are already on lists of stolen ones. Change a password only when there is a reason, for example a theft.',
          'The program shows such a check. And because nobody can remember 80 different passwords, give people a password manager.',
        ], { lang: 'python', code: `
known = {"password", "123456", "qwerty123", "lahore2024", "welcome1"}
def problem(password, user):
    if password.lower() in known:
        return "on the list of stolen passwords"
    if len(password) < 12:
        return "shorter than 12 characters"
    if user.lower() in password.lower():
        return "contains the user name"
for p in ("Lahore2024", "sana-loves-tea-2024", "copper tractor violin moss"):
    print(p, "->", problem(p, "sana") or "accepted")
` }],
        ['The second factor', [
          'Phone apps calculate a code from a shared secret and the current time. The code changes every 30 seconds, as the output shows between second 59 and 60. A stolen password alone is then useless.',
          'But a false login page can ask for the code as well and use it at once. A passkey resists this. Your device signs an answer only for the real web address, so a false page gets nothing. Use passkeys or security keys for administrators first.',
        ], { lang: 'python', code: `
import hmac, struct
def code(secret, unix_time):
    counter = struct.pack(">Q", unix_time // 30)
    digest = hmac.new(secret, counter, "sha1").digest()
    start = digest[-1] & 15
    number = struct.unpack(">I", digest[start:start + 4])[0] & 0x7FFFFFFF
    return f"{number % 1_000_000:06d}"
secret = b"12345678901234567890"       # public test value, never use it
for t in (59, 60, 89, 90):
    print(t, code(secret, t))
` }],
      ],
      example: 'A shop loses its customer database. The passwords were stored with a salt and a slow function, so the shop has time to inform its customers and to reset the accounts before most hashes are guessed.',
      resources: {
        'owasp-cheatsheets': 'Read the page on password storage and note which function and which settings it recommends today.',
        'keepassxc': 'Follow the first steps, create a database with a passphrase of five words and move three of your accounts into it.',
      },
      exercises: [
        ['Write a small program that registers users in a JSON file and checks their login. Store the salt and the hash in hexadecimal.', 'The file contains no password, two users with the same password have different hashes, and a wrong password is refused.', 'Use salt.hex() for writing and bytes.fromhex() for reading.'],
        ['Measure how many scrypt hashes your computer can calculate in 10 seconds with n = 2**14, and how many SHA-256 hashes.', 'SHA-256 is faster by a factor of many thousands, and you can say what this means for a thief.', 'Use time.perf_counter() before and after a loop.'],
        ['Switch on a second factor for your own email account and store the backup codes in a safe place outside the phone.', 'You can log in with a backup code while the phone is switched off.', 'Email comes first, because every other password can be reset through it.'],
      ],
      tools: ['python'],
      otherTools: ['KeePassXC'],
      skills: ['Password storage', 'Authentication', 'Estimating attack effort'],
      quiz: [
        { q: 'A PIN has 6 digits. A thief can try 5,000 PINs per second on a stolen hash. After how many seconds has he tried all of them?', n: 200, unit: 's', calc: '10**6 / 5000', why: 'There are 10 to the power of 6, so 1,000,000 PINs. 1,000,000 / 5,000 = 200 s. A PIN is only safe if the device limits the number of attempts.' },
        { q: 'Why does each user get a different salt?', a: ['So that one calculated guess cannot be compared with all users at once', 'So that the hash can be turned back into the password when a user forgets it', 'So that the thief cannot read the hashes without knowing the secret salt'], why: 'With one salt per user, every guess has to be repeated for every user. The salt is stored openly next to the hash, and nothing turns a hash back.' },
        { q: 'A web shop can send you your old password by email when you forget it. What does this tell you?', a: ['The shop can read the passwords of all customers, and so can a thief', 'The shop uses a very strong hash that can be reversed quickly', 'The shop has a good service, because the password never leaves it'], why: 'A hash cannot be reversed. Whoever can send the password has stored it in readable form, or encrypted with a key that can be stolen too.' },
        { q: 'Which protection still works when a user types everything into a perfect copy of the login page?', a: ['A passkey, because it is tied to the real web address', 'A code from an app, because it is valid for only 30 seconds', 'A long passphrase, because nobody can guess it in time'], why: 'The false page passes password and code on within seconds. The passkey signs only for the genuine address and stays silent.' },
        { q: 'Which rule should a company drop?', a: ['A new password every 90 days without a reason', 'At least 12 characters for every account', 'Refusing passwords that appear on lists of stolen ones'], why: 'Forced changes lead to small variations of the same password. Length and block lists prevent guesses that really happen.' },
      ],
      projects: [],
      completion: ['Your login program stores salt and scrypt hash and passes a test with a wrong password', 'Your own email account has a second factor', 'You scored at least 70% in the assessment'],
      bridge: 'Hashing is one tool of cryptography, and the next level shows the others: hiding data, proving who sent it and noticing changes.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'traffic-diary', title: 'Explain every connection of your laptop for ten minutes', hours: 8,
      problem: 'A computer that does nothing still talks to dozens of servers. You record ten quiet minutes of your own machine and find out who it talks to, which program is responsible and what you cannot explain.',
      useCase: 'An analyst who does not know the normal traffic of a PC cannot see the strange part, so teams record a baseline like this for each kind of machine.',
      skills: ['Packet analysis', 'DNS', 'Building a baseline', 'Clear writing'], tools: ['wireshark', 'python'], otherTools: ['ss or Resource Monitor'],
      materials: 'Your own computer with Wireshark. Expect a file of 5 to 100 MB. Use only your own machine and your own connection, and filter for its address.',
      requires: ['python-logs', 'packets'],
      steps: [
        ['Prepare a quiet machine', 'Close all programs, restart, wait five minutes and note the address of the machine. Write down what you expect: the operating system, the virus scanner, a cloud drive.'],
        ['Record ten minutes', 'Capture on the active network card for ten minutes without touching the computer. In parallel, save the list of open connections with their programs every minute, with "ss -tunp" on Linux or "netstat -bno" in an administrator window on Windows.'],
        ['List the conversations', 'Export the TCP and UDP conversations from Wireshark as CSV. Sort them by bytes sent. Load the file with Python and print the ten largest.'],
        ['Add the names', 'Match every outside address with a DNS answer or a TLS server name from the same capture. Mark addresses that were contacted without any name.'],
        ['Add the program', 'Use your minute lists to connect address and port with a program. Aim for at least 80% of all conversations.'],
        ['Judge', 'Give each conversation one of three labels: explained, probable, unexplained. For the unexplained ones, write what you would check next. Do not guess.'],
        ['Draw the timeline', 'Draw connections per minute as a simple chart. Mark anything that repeats at a fixed interval and find its cause.'],
        ['Clean and store', 'Delete the raw capture or keep it encrypted. It contains private data. Replace your own address in the report.'],
      ],
      deliverables: ['A table with all conversations, name, program, bytes and label', 'A chart of connections per minute', 'A report of two pages with the three most interesting findings and the filters that show them'],
      expected: 'A table with 20 to 150 conversations. Most belong to the operating system, the browser and a cloud drive. One or two repeat every few minutes, and at least one surprises you.',
      rubric: [
        ['Coverage', 30, 'At least 80% of the conversations have a program and a name, and the rest is listed openly'],
        ['Repeatable evidence', 25, 'Every finding has a display filter or a command with which another person gets the same result'],
        ['Judgement', 25, 'Labels follow from evidence, and no unexplained line is presented as an attack or as harmless without a reason'],
        ['Presentation', 20, 'Table, chart and text agree, and a reader without Wireshark understands the report'],
      ],
      mistakes: ['The browser was still open, so the diary is full of advertising servers. Repeat with a clean start', 'An address is looked up only on the internet today, although it had another name during the capture. Use the DNS answers in the capture first', 'The raw file is uploaded to a public repository. It contains your visited sites, so check the repository before each push'],
      extensions: ['Repeat with a phone that shares your lab connection, and compare the number of servers', 'Write a script that compares a new capture with this one and prints only new names'],
      documentation: 'Write down the date, the operating system with its version, the length of the capture and all filters.',
      portfolio: 'Show the table with your own address replaced, the chart, and one finding from question to answer.',
      interview: 'Tell the story of one connection that you could not explain at first, and which step solved it.',
      safety: 'Record only your own device. Capturing the traffic of other people without permission is illegal in most countries.',
    },
    {
      key: 'login-log', title: 'Find the one real intrusion in 5,000 login lines', hours: 10,
      problem: 'A server has been under guessing attacks for a week, and one attempt succeeded. You write a tool that reads the login log, separates noise from danger, and hands you the one session that matters.',
      useCase: 'Hosting companies, universities and small firms receive exactly this kind of log after a customer says "something is wrong with our server".',
      skills: ['Python', 'Regular expressions', 'Log investigation', 'Testing'], tools: ['python', 'vscode', 'git', 'virtualbox'], otherTools: ['OpenSSH server'],
      materials: 'Your lab server with SSH, and a log file of 5,000 lines that your own script creates. The script hides one intrusion at a random time from a random address and writes the truth into a second file that you open only at the end.',
      requires: ['python-logs', 'linux-rights'],
      steps: [
        ['Collect real lines', 'Create at least 40 login attempts from watch1 to server1: wrong passwords, unknown users, a correct password and a login with a key. Copy the lines from the log. They are your reference for the format.'],
        ['Write the generator', 'Write make_log.py. It produces 5,000 lines in the same format over 7 days: 60 guessing addresses, 6 normal users with typing mistakes, and one guessing address that succeeds. Store the truth in truth.json without printing it.'],
        ['Write the parser', 'Turn each line into time, result, method, user, address and port. Count the lines that do not fit. For the real lines the number must be 0.'],
        ['Summarise', 'Print failures per address, per user and per hour. Show the ten largest of each in a table.'],
        ['Find the danger', 'Report every success that follows five or more failures from the same address within one hour. Add successes from addresses that never appeared before for this user.'],
        ['Rebuild the session', 'For the suspicious address, print a timeline from the first attempt to the last line. State when the attacker got in and with which account.'],
        ['Check yourself', 'Open truth.json and compare. Then run the generator with 20 different random seeds and count in how many cases the tool finds the intrusion, and how many innocent users it reports.'],
        ['Write the finding', 'Write one page for the owner of the server: what happened, how sure you are, what should be done today and what this week.'],
      ],
      deliverables: ['The Git repository with generator, parser and report tool', 'Tests with at least 10 log lines, two of them with tricks in the user name', 'The result over 20 seeds as a table', 'The one-page finding'],
      expected: 'The tool finds the intrusion in at least 19 of 20 runs and reports fewer than two innocent users per run. The page names the account, the address and the time of the first success.',
      rubric: [
        ['Correct parsing', 25, 'All real lines are read, tricky user names do not change the address, and skipped lines are counted'],
        ['Detection', 30, 'At least 19 of 20 intrusions are found with fewer than two false reports per run'],
        ['Tests and code', 20, 'The tests run with one command, and functions are short and named after what they do'],
        ['Finding for the owner', 25, 'One page without jargon, with facts, certainty and actions in order of urgency'],
      ],
      mistakes: ['The search looks only for "root". Count all user names first, because attackers also try names such as "admin" or "oracle"', 'The times are compared as text across a change of month. Turn them into datetime objects', 'The generator and the parser share one pattern, so the same error hides in both. Test the parser with the real lines'],
      extensions: ['Add slow guessing, one attempt every 30 minutes, and see whether your tool still finds it', 'Read the real log of a public server that you own, and remove the addresses before you show it'],
      documentation: 'The README explains the format, how to create the data, how to run the tool and which cases it misses.',
      portfolio: 'Show the README, the timeline of the intrusion and the table with 20 runs. The missed case is as interesting as the hits.',
      interview: 'Explain your limit of five failures in one hour, and what would change with 3 or with 50.',
      safety: 'Try passwords only against your own lab server.',
    },
  ],
};
