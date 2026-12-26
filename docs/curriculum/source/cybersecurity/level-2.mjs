export default {
  goal: 'Protect data, networks, servers, web applications and mailboxes with well-chosen measures, and prove with a check that they work.',
  modules: [
    {
      key: 'crypto-in-use',
      title: 'Choose the right cryptography for the job',
      why: 'Cryptography rarely fails because of the mathematics. It fails because somebody took the wrong tool or lost the key.',
      hours: 8,
      after: ['passwords'],
      objectives: ['Match a task with encryption, signature, checksum or password hash', 'Encrypt data so that every change is noticed', 'Explain what a certificate proves and what it does not prove', 'Recognise the typical mistakes with keys and nonces'],
      topics: ['Authenticated encryption', 'Key pairs and signatures', 'Certificates and TLS', 'Nonces', 'Key storage'],
      terms: {
        'Symmetric encryption': 'Encryption in which the same secret key locks and opens the data.',
        'Key pair': 'Two keys that belong together: a private one that stays secret and a public one that everybody may know.',
        'Digital signature': 'A value made with the private key, which proves who approved the data and that nobody changed it.',
        'Certificate': 'A signed file that says which public key belongs to which name, and until when.',
        'Certificate authority': 'An organisation that checks who controls a name and then signs its certificate.',
        'Nonce': 'A value that may be used only once with the same key.',
        'TLS': 'The protocol that turns HTTP into HTTPS and protects many other connections.',
      },
      lesson: [
        ['One key, and an alarm for changes', [
          'Two offices exchange payment files. They need secrecy, and they must notice a changed amount. AES-GCM gives both. The key has 256 bits, and every message gets a new nonce of 12 bytes. The text of 15 bytes grows to 31, because 16 bytes are a check value.',
          'Then the program flips a single bit, as an attacker on the line might do. The receiver does not get a wrong amount. He gets an error and no data at all. Older ways of encrypting lack this check. So always ask for "authenticated encryption".',
        ], { lang: 'python', code: `
import os
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
key = AESGCM.generate_key(bit_length=256)
nonce = os.urandom(12)                      # new for every message
box = AESGCM(key).encrypt(nonce, b"pay 500 to Sana", None)
print(len(b"pay 500 to Sana"), "->", len(box), "bytes")
print(AESGCM(key).decrypt(nonce, box, None))
changed = bytes([box[0] ^ 1]) + box[1:]     # flip one single bit
try:
    AESGCM(key).decrypt(nonce, changed, None)
except InvalidTag:
    print("changed on the way, refused")
` }],
        ['Two keys, and a proof of origin', [
          'A maker sends updates to 10,000 cameras. With one shared key, a thief who opens one camera could sign updates for all of them. With a key pair, the maker signs with the private key, and each camera holds only the public one. It can check, but it cannot sign.',
          'The second file in the output has extra content, so the old signature no longer fits. A signature hides nothing. Everybody can read the update. It only answers two questions: who approved this, and is it unchanged?',
        ], { lang: 'python', code: `
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
private = Ed25519PrivateKey.generate()      # stays with the maker
public = private.public_key()               # is built into every device
update = b"firmware 2.1"
signature = private.sign(update)
for data in (update, b"firmware 2.1 + spy"):
    try:
        public.verify(signature, data)
        print("install:", data.decode())
    except InvalidSignature:
        print("refuse: ", data.decode())
` }],
        ['What a certificate says', [
          'TLS combines these tools. The two sides agree on a fresh key, the server proves itself with a signature, and AES-GCM or a similar method protects the data. But whose public key is it? The certificate answers this. An authority signed it after it had checked who controls the name.',
          'A browser therefore checks three things: the signature of the authority, the name and the dates. A valid certificate does not mean that the site is honest. A phishing site can have one too. The program watches three servers. One must be renewed within 9 days, and one shows the wrong name.',
        ], { lang: 'python', code: `
from datetime import date
certificates = {"shop.example": (["shop.example", "www.shop.example"], date(2026, 5, 2)),
                "mail.example": (["mail.example"], date(2026, 3, 19)),
                "vpn.example": (["old-vpn.example"], date(2026, 11, 30))}
today = date(2026, 3, 10)
for host, (names, end) in certificates.items():
    days = (end - today).days
    problem = "wrong name" if host not in names else "renew now" if days < 30 else "ok"
    print(f"{host:14}{days:4} days  {problem}")
` }],
        ['Why a nonce is used once', [
          'Many methods mix the text with a stream of bytes made from key and nonce. If two messages share both, they share the stream. The program XORs the two encrypted messages. The stream cancels itself out, and zeros appear wherever both texts are equal.',
          'Whoever knows the first message can now read the second one, without the key. Use a random nonce from the library and never a fixed value from an example on the internet.',
        ], { lang: 'python', code: `
def xor(a, b):
    return bytes(x ^ y for x, y in zip(a, b))
stream = bytes.fromhex("9f1c3ad7520be4886a71c0")     # made from key and nonce
first, second = xor(b"pay 500 now", stream), xor(b"pay 900 now", stream)
print(xor(first, second).hex())        # the stream has cancelled itself out
print(xor(xor(first, second), b"pay 500 now"))
` }],
        ['Where it breaks in real life', [
          'Reviews find the same mistakes again and again. A key sits in the Git repository. A test switched off the certificate check with "verify=False", and the line stayed. Somebody calls Base64 encryption. The backup is encrypted, and the only key lies on the same disk.',
          'So decide three things before you encrypt: who may use the key, where it is stored, and how you replace it when it leaks.',
        ]],
      ],
      example: 'A clinic sends lab results as encrypted ZIP files and writes the password into the same email. A reviewer notes that this protects against nobody who can read the mailbox.',
      resources: {
        'owasp-cheatsheets': 'Read the page on cryptographic storage and compare its advice on algorithms and on key storage with this lesson.',
      },
      exercises: [
        ['Write a program that encrypts a file with AES-GCM and stores the nonce in front of the result. Decrypt it again, then change one byte with an editor and try once more.', 'The first attempt gives a file with the same SHA-256 value as the original, and the second one stops with an error.'],
        ['Look at the certificates of five websites that you use. Note names, authority, start and end.', 'You have a table with the days that remain, and you can say how long each certificate is valid in total.', 'In the browser, click the symbol next to the address. On the command line: openssl s_client -connect example.org:443 -servername example.org'],
        ['Search one of your own older projects for keys and passwords, also in the Git history.', 'You have a list of findings, or a note with the commands that found nothing.', '"git log -p | grep -i password" is a simple start. A secret that was ever pushed must be replaced, not only deleted.'],
      ],
      tools: ['python'],
      otherTools: ['OpenSSL', 'Python package cryptography'],
      skills: ['Applied cryptography', 'Certificates', 'Key management'],
      quiz: [
        { q: 'A server encrypts 2 million messages a day. Each one gets 12 bytes for the nonce and 16 bytes for the check value. How many megabytes per day are added? (1 MB = 1,000,000 bytes)', n: 56, unit: 'MB', calc: '2e6 * (12 + 16) / 1e6', why: '28 bytes per message x 2,000,000 = 56,000,000 bytes = 56 MB. Protection against changes is cheap.' },
        { q: 'A company wants every customer to be able to check that a program really comes from it. What does it need?', a: ['A signature with its private key, and a published public key', 'AES-GCM with one key that all customers receive', 'A checksum on the same server as the download'], why: 'With a shared key every customer could sign as well. A checksum next to the file is replaced together with the file.' },
        { q: 'A false shop has a valid certificate and shows the lock symbol. How is this possible?', a: ['The certificate only proves control of the name, not honesty', 'The authority was broken into, because false shops never get a certificate', 'The browser shows the lock before it has checked the certificate'], why: 'The owner of the false name can prove that he controls it. The lock says that the line is protected, up to whoever is at the other end.' },
        { q: 'A program uses AES-GCM with a fixed nonce of twelve zeros. What is the consequence?', a: ['Two messages under the same key can reveal each other', 'None, because the key is still secret and has 256 bits', 'The messages can no longer be decrypted by the receiver'], why: 'Same key and same nonce give the same stream, as in the lesson. With AES-GCM the protection against changes breaks as well.' },
        { q: 'A key for the payment service was pushed to a public repository ten minutes ago. What do you do first?', a: ['Replace the key at the payment service and block the old one', 'Delete the commit, because ten minutes are too short for anybody to notice', 'Make the repository private and keep the key, since it is hidden again'], why: 'Programs search public repositories all the time. Only a blocked key is harmless. Cleaning the history comes afterwards.' },
      ],
      projects: ['repair-web-app'],
      completion: ['Your file encryption notices a single changed byte', 'You can say for four tasks which tool fits and why', 'You scored at least 70% in the assessment'],
      bridge: 'Encrypted data is useless to a listener, but an attacker who reaches the server itself needs no listening, so now you limit who can reach what.',
      replaces: [],
    },
    {
      key: 'firewalls-and-scans',
      title: 'Close what nobody needs: firewalls, zones and port scans',
      why: 'An attacker who gets into one device will try to reach the next, and the network decides how far he comes.',
      hours: 9,
      after: ['packets', 'linux-rights'],
      objectives: ['Read the result of a port scan in your own lab', 'Write firewall rules in the right order with a refusal at the end', 'Divide a small network into zones', 'Compare open ports with a list of what is wanted'],
      topics: ['Port scan', 'Rule order', 'Default deny', 'Zones', 'Outgoing traffic'],
      terms: {
        'Firewall': 'A device or program that lets traffic pass or drops it according to rules.',
        'Default deny': 'The principle that everything is refused unless a rule allows it.',
        'Zone': 'A part of the network whose machines need the same protection.',
        'Port scan': 'A test that asks many ports of a machine whether somebody answers.',
        'Attack surface': 'Everything that an outsider can reach and try.',
        'Lateral movement': 'The way of an attacker from the first machine to others in the same network.',
      },
      lesson: [
        ['See your server from outside', [
          'A machine knows which programs listen. A scan shows which ones can really be reached. Nmap sends packets to the ports and reads the answers that you know from the capture: SYN-ACK means open, RST means closed, silence means filtered.',
          'With "-sV", Nmap also asks the program for its name and version. Here port 8080 surprises you. A developer started a test page and forgot it. "-p-" checks all 65,535 ports instead of the 1,000 most common ones. Scan only addresses in your lab or in your written scope.',
        ], { lang: 'text', code: `
$ nmap -sV -p- 192.168.56.20
PORT     STATE    SERVICE  VERSION
22/tcp   open     ssh      OpenSSH 9.6p1 Ubuntu
443/tcp  open     ssl/http nginx 1.24.0
3306/tcp filtered mysql
8080/tcp open     http     Werkzeug httpd 3.0.1 (Python 3.12)
Not shown: 65531 closed tcp ports (reset)
` }],
        ['The first match wins', [
          'Most firewalls read their rules from top to bottom and stop at the first one that fits. So the order is part of the meaning. The program tests two lists with the same three rules. Guests in 10.0.30.0/24 should reach nothing.',
          'In the wrong order, the broad rule "everybody may use port 443" comes first, and the guest gets in. In the right order, the ban for guests stands above it. The third column shows an office PC that tries SSH. No rule allows it, so the last line of the function drops it. That is default deny.',
        ], { lang: 'python', code: `
from ipaddress import ip_address, ip_network
def decide(rules, source, port):
    for action, network, rule_port in rules:
        if ip_address(source) in ip_network(network) and rule_port in (port, "any"):
            return action
    return "drop"                                # nothing fits: refuse
guests = ("drop", "10.0.30.0/24", "any")
web = ("accept", "10.0.0.0/16", 443)
admin = ("accept", "10.0.99.0/24", 22)
for name, rules in (("wrong order", [web, guests, admin]), ("right order", [guests, web, admin])):
    print(name, decide(rules, "10.0.30.8", 443), decide(rules, "10.0.10.5", 443),
          decide(rules, "10.0.10.5", 22))
` }],
        ['Zones stop the walk', [
          'In a flat network with 60 devices, a hacked printer can talk to the payroll server. Divide it by need of protection: office PCs, servers, guests, printers and cameras, and one small zone for administration. Between the zones stands a firewall.',
          'Now write the allowed paths as sentences. "Office PCs reach the file server on port 445." "Only the administration zone reaches SSH." Five zones have 5 x 4 = 20 possible directions, and a small firm usually needs fewer than ten. Everything else stays closed. The printer can still print, but it can no longer look around.',
        ]],
        ['Rules on the server, also outwards', [
          'A server also gets its own rules, because the attacker may already be in the same zone. This sample for nftables drops by default. It accepts answers to existing connections, SSH from the administration zone, and HTTPS from everybody.',
          'The second half is often forgotten. A web server has to answer, but it rarely has to open new connections by itself. If it may only ask the DNS server and the update server, stolen data and control signals have no easy way out.',
        ], { lang: 'text', code: `
table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    iif "lo" accept
    meta l4proto { icmp, ipv6-icmp } accept
    ip saddr 10.0.99.0/24 tcp dport 22 accept
    tcp dport 443 accept
  }
  chain output {
    type filter hook output priority 0; policy drop;
    ct state established,related accept
    oif "lo" accept
    ip daddr 10.0.10.2 udp dport 53 accept      # DNS server
    ip daddr 10.0.10.9 tcp dport 443 accept     # update server
  }
}
` }],
        ['Compare wanted and real', [
          'A scan becomes useful when you know what should be open. Keep that list in a file. The program compares it with a scan and prints only differences: a forgotten test page, a printer with two extra services, and a device that nobody registered. Port 445 belongs to Windows file sharing, so it is probably a computer. Run this every week, and each new door becomes visible within seven days.',
        ], { lang: 'python', code: `
wanted = {"server1": {22, 443}, "db1": {22, 5432}, "printer": {9100}}
found = {"server1": {22, 443, 8080}, "db1": {22, 5432}, "printer": {23, 80, 9100},
         "10.0.10.77": {445}}
for host, ports in found.items():
    if host not in wanted:
        print(host, "is not in the inventory, open:", sorted(ports))
    elif ports - wanted[host]:
        print(host, "has extra ports:", sorted(ports - wanted[host]))
` }],
      ],
      example: 'A hotel moves its door locks and cameras out of the guest network. When a guest brings an infected laptop in summer, it finds only the way to the internet.',
      resources: {
        'nmap-docs': 'Read the parts on port states and on version detection in the reference guide, and explain each state with packets from your own capture.',
      },
      exercises: [
        ['Scan server1 from watch1 with "nmap -sV" and compare the result with "ss -tulpn" on the server itself.', 'You can explain every difference, for example a service that listens only on 127.0.0.1.'],
        ['Activate a firewall on server1 that allows only SSH from watch1. Scan again.', 'All other ports are now filtered, and your SSH session still works.', 'With ufw: "sudo ufw allow from ADDRESS to any port 22 proto tcp", then "sudo ufw enable". Take a snapshot first.'],
        ['Draw zones for a school with 40 PCs, a server with marks, a guest Wi-Fi, 12 cameras and one administrator. Write the allowed paths as sentences.', 'You have at most ten sentences, and no path leads from guests or cameras to the server with marks.'],
      ],
      tools: ['nmap', 'python', 'virtualbox'],
      otherTools: ['nftables or ufw'],
      skills: ['Network segmentation', 'Firewall rules', 'Port scanning in own networks'],
      quiz: [
        { q: 'A network has 7 zones. How many directed paths between two different zones must you decide about?', n: 42, unit: 'paths', calc: '7 * 6', why: 'Each of the 7 zones can start connections to 6 others: 7 x 6 = 42. Default deny closes all that you do not name.' },
        { q: 'The rules are: 1. accept port 443 from everywhere, 2. drop everything from 203.0.113.7. The address 203.0.113.7 opens port 443. What happens?', a: ['It is accepted, because rule 1 fits first', 'It is dropped, because a ban is always stronger than a permission', 'It is accepted the first time and dropped at the second attempt'], why: 'The firewall stops at the first match. To block the address, its rule has to stand above the broad permission.' },
        { q: 'A scan from the office shows port 5432 as filtered. The administrator sees the database listening on this port. What explains both?', a: ['A firewall between the office and the server drops the packets', 'The database has crashed but still keeps its port open', 'The scan was too fast, so the port must be tested by hand'], why: 'Filtered means no answer. The program listens, but something in between throws the packets away, which is what a zone border should do.' },
        { q: 'Why should a web server not be allowed to open any connection to the internet?', a: ['A program placed there by an attacker could not call home or send data out', 'The server would get faster, because outgoing connections cost most of its bandwidth', 'Visitors could not reach the site otherwise, since both directions share one port'], why: 'Answers to visitors belong to existing connections and stay allowed. New connections outwards are rare for a web server, and useful for an intruder.' },
        { q: 'Your weekly comparison reports a new device with port 445 open in the server zone. What comes first?', a: ['Find out what it is and who connected it, before you change the list', 'Add it to the list of wanted devices, so that the report is clean again', 'Scan it with every available tool until you find a weakness'], why: 'An unknown device is a question for the owner of the zone. Adding it without an answer makes the list worthless.' },
      ],
      projects: ['hardened-server'],
      completion: ['Your server refuses all ports except those on your list, and a scan proves it', 'You can explain why the order of rules matters', 'You scored at least 70% in the assessment'],
      bridge: 'Port 443 has to stay open for visitors, so attackers go through it, and the application behind it must defend itself.',
      replaces: ['sec-m3'],
    },
    {
      key: 'web-weaknesses',
      title: 'Find and repair common web weaknesses',
      why: 'A web application is reachable by the whole world, and a single careless line can open its database.',
      hours: 10,
      after: ['packets', 'passwords'],
      objectives: ['Explain injection, cross-site scripting and missing access checks with one example each', 'Repair each of them in code', 'Set cookies and headers that limit the damage', 'Test a practice application with permission and write a finding'],
      topics: ['SQL injection', 'Cross-site scripting', 'Access control', 'Sessions and cookies', 'Writing a finding'],
      terms: {
        'SQL injection': 'An attack in which typed text becomes part of a database command.',
        'Cross-site scripting': 'An attack in which text from one user runs as a script in the browser of another, short XSS.',
        'Access control': 'The check whether this user may do this action with this record.',
        'Session': 'The memory of a website that you are logged in, usually kept with a cookie.',
        'Cookie': 'A small value that the browser stores for a site and sends back with every request.',
        'CSRF': 'An attack in which a foreign page makes your browser send a request to a site where you are logged in.',
        'Finding': 'A described weakness with evidence, consequence and repair.',
      },
      lesson: [
        ['When text becomes a command', [
          'A form asks for a customer name, and the program glues it into an SQL command. Somebody types a quotation mark and an extra condition. The printed command shows the result: the condition \'1\'=\'1\' is always true, so the database returns the orders of everybody.',
          'The last line sends the command and the value separately. The database now looks for a customer with this strange name and finds nobody. This is the repair. Filtering single characters is not, because there is always another way to write them.',
        ], { lang: 'python', code: `
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (customer TEXT, item TEXT)")
db.executemany("INSERT INTO orders VALUES (?, ?)",
               [("sana", "lamp"), ("omar", "desk"), ("zoya", "ring")])
typed = "x' OR '1'='1"                       # what somebody enters into the form
glued = f"SELECT item FROM orders WHERE customer = '{typed}'"
print(glued)
print(db.execute(glued).fetchall())
print(db.execute("SELECT item FROM orders WHERE customer = ?", (typed,)).fetchall())
` }],
        ['When text becomes a script', [
          'A comment under a product goes to every visitor. If it contains a script tag and the page prints it unchanged, the browser of each visitor runs it. The script acts inside their session and can order, delete or read.',
          'The second line of the output shows the repair. The sign < becomes "&lt;", and the browser displays the text instead of running it. Template engines such as Jinja in Flask can do this for you. Look for the places where somebody switched it off, for example with the filter "safe".',
        ], { lang: 'python', code: `
import html
comment = "Nice lamp! <script>alert('hello')</script>"
print("<p>" + comment + "</p>")
print("<p>" + html.escape(comment) + "</p>")
` }],
        ['The check that is simply missing', [
          'Sana opens /invoice/1041 and sees her invoice. Then she changes the number to 1042. The first function checks only that the invoice exists, and shows her the one of Omar. No special tool is needed. Broken access control stands at the top of the OWASP list for this reason: it is frequent and easy to use.',
          'The second function asks on every request whether the record belongs to the user. It gives the same answer for "not yours" and "does not exist", so nobody can count the invoices. A hidden button is no protection, because the address still works.',
        ], { lang: 'python', code: `
invoices = {1041: ("sana", 120), 1042: ("omar", 999)}
def show_wrong(user, number):
    return invoices[number]
def show_right(user, number):
    invoice = invoices.get(number)
    if invoice is None or invoice[0] != user:
        return "404 not found"
    return invoice
print(show_wrong("sana", 1042))
print(show_right("sana", 1042), "|", show_right("sana", 1041), "|", show_right("sana", 7))
` }],
        ['A second layer in the browser', [
          'The session cookie is the key to an account. HttpOnly hides it from scripts. Secure sends it only through HTTPS. SameSite=Lax keeps the browser from sending it with forms on foreign pages, which stops most CSRF attacks. The policy in the second line allows scripts only from your own server.',
          'These headers do not repair a hole. They make sure that one mistake does not cost everything.',
        ], { lang: 'text', code: `
Set-Cookie: session=4f0c91d2...; HttpOnly; Secure; SameSite=Lax; Path=/
Content-Security-Policy: default-src 'self'
Strict-Transport-Security: max-age=31536000
` }],
        ['From a trick to a finding', [
          'Practise on Juice Shop, a shop that is broken on purpose, inside your closed lab. A tool such as Burp Suite stands between browser and server and shows each request, so you can change one value and send it again.',
          'A trick helps nobody until somebody can repair it. Write five parts: the title, the exact steps, what an attacker gains, how to repair it, and how to test the repair. Show as little as possible. One foreign invoice proves the point, and nobody needs a thousand.',
        ]],
      ],
      example: 'A tester changes one number in the address of a parcel service and sees the address of a stranger. She stops there, writes the five parts, and the developers add the missing check on the same day.',
      resources: {
        'juice-shop': 'Install it in your closed lab and solve tasks of the two easiest levels about access control, injection and XSS.',
        'owasp-cheatsheets': 'Read the pages on preventing SQL injection and cross-site scripting, and find the rule that your own code breaks.',
      },
      exercises: [
        ['Extend the SQL example with a login query that checks name and password. Show that the glued version lets you in without a password, then repair it.', 'The same typed text gives a login in the first version and a refusal in the second one.', 'Work only with the database in memory.'],
        ['Find one access problem in Juice Shop, using a normal account and the requests in Burp Suite. Write it as a finding with five parts.', 'Another person repeats it in less than five minutes with your steps.', 'Look at the number in the request that loads your shopping basket.'],
        ['Check the cookies and headers of a site that you run or of your own test page. Which of the attributes from the lesson are missing?', 'You have a table with cookie, attribute, present or not, and consequence.', 'The developer tools of the browser show them in the network tab.'],
      ],
      tools: ['burpsuite', 'python', 'docker-desktop'],
      otherTools: ['OWASP Juice Shop'],
      skills: ['Web application security', 'Secure coding', 'Writing findings'],
      quiz: [
        { q: 'Invoices have the numbers 1001 to 9000. A page without an access check answers 4 requests per second. After how many minutes has a thief copied all of them? Round to one decimal.', n: 33.3, tol: 0.1, unit: 'min', calc: '8000 / 4 / 60', why: '9000 - 1001 + 1 = 8,000 invoices. 8,000 / 4 = 2,000 s, and 2,000 / 60 = 33.3 minutes.' },
        { q: 'Which change really repairs an SQL injection?', a: ['Sending the value separately from the command, with a placeholder', 'Removing every quotation mark and the word OR from the input', 'Limiting the input field to 20 characters in the browser'], why: 'Filters can be avoided, and limits in the browser are ignored by anybody who sends the request directly. A placeholder never lets text become a command.' },
        { q: 'A normal user does not see the button "delete user". The address /admin/delete?id=7 works for him anyway. What is missing?', a: ['A check on the server, for every request, whether this user may do it', 'A longer address that nobody can guess', 'A second question "are you sure?" before the user is deleted'], why: 'Hiding is not a permission. The server must decide for each request whether this user may do this.' },
        { q: 'A comment contains a script, and the page shows it as visible text instead of running it. Which step made the difference?', a: ['The page escaped the comment when it printed it', 'The cookie had the attribute HttpOnly', 'The connection used HTTPS with a valid certificate'], why: 'Escaping turns < into a harmless sign. HttpOnly only protects the cookie if a script does run, and HTTPS delivers a bad script just as safely.' },
        { q: 'During an allowed test you find a page that shows foreign customer records. How do you prove it?', a: ['With one record, hidden in part, and the exact steps that lead to it', 'With a copy of all records, so that nobody can doubt the finding', 'With no record at all, only with the sentence that the page is insecure'], why: 'One example with steps convinces a developer. A complete copy would be a data leak of its own, caused by you.' },
      ],
      projects: ['repair-web-app'],
      completion: ['You repaired an injection, an XSS and a missing check in code', 'You have a finding that another person could repeat', 'You scored at least 70% in the assessment'],
      bridge: 'Clean code still runs on a server with settings, and many break-ins need no flaw in the code, only a default that nobody changed.',
      replaces: ['sec-m3'],
    },
    {
      key: 'hardening',
      title: 'Harden a server and prove it with a check',
      why: 'Systems are delivered so that they work for everybody, and somebody has to turn off what this one server does not need.',
      hours: 9,
      after: ['linux-rights', 'firewalls-and-scans'],
      objectives: ['Turn a security recommendation into a testable setting', 'Read an SSH configuration correctly, including its order', 'Change settings without locking yourself out', 'Detect when a server drifts away from its baseline'],
      topics: ['Baseline', 'SSH settings', 'Automatic checks', 'Safe changes', 'Drift and exceptions'],
      terms: {
        'Hardening': 'Removing and limiting everything that a system does not need for its task.',
        'Baseline': 'The agreed list of settings that every system of one kind must have.',
        'Benchmark': 'A published baseline, for example the CIS Benchmarks for many systems.',
        'Drift': 'The slow difference between the agreed state and the real one.',
        'Least privilege': 'The principle that a person or program gets only the rights that the task needs.',
        'Patch': 'A small update that repairs a flaw in a program.',
      },
      lesson: [
        ['Five moves, always in this order', [
          'First list what the server is for. "Shows our website and accepts SSH from two administrators" is enough. Second, remove what does not serve this purpose: programs, accounts, services. What is gone needs no patch and cannot be attacked.',
          'Third, limit the rest: rights, addresses, login methods. Fourth, switch on automatic security updates. Fifth, write down the result as a baseline. You do not have to invent the list. The CIS Benchmarks describe hundreds of settings for common systems, with the reason for each. Take 20 that you understand instead of 300 that you copy.',
        ]],
        ['Read a configuration as the program reads it', [
          'SSH reads its file from top to bottom, and for most settings the first value counts. The sample contains "PasswordAuthentication yes" and further down "no". An administrator added the last line and believed that he was safe. Passwords still work.',
          'The script reads the file by the same rule and compares it with four wanted values. Only one of four is right. One setting is not in the file at all, so the default of the program applies, and that may change with a new version. On a real server, "sudo sshd -T" prints the values that are really active. Check those, because other files may be included.',
        ], { lang: 'python', code: `
config = """# server1
Port 22
PasswordAuthentication yes
PermitRootLogin no
X11Forwarding yes
PasswordAuthentication no"""
wanted = {"permitrootlogin": "no", "passwordauthentication": "no",
          "x11forwarding": "no", "maxauthtries": "3"}
real = {}
for line in config.splitlines():
    if line.strip() and not line.startswith("#"):
        name, value = line.split(None, 1)
        real.setdefault(name.lower(), value)     # the first value counts
good = 0
for name, value in wanted.items():
    good += real.get(name) == value
    print("ok  " if real.get(name) == value else "FAIL", name, "is", real.get(name, "not set"))
print(f"{good} of {len(wanted)} = {good / len(wanted):.0%}")
` }],
        ['Do not lock yourself out', [
          'You are about to forbid passwords for SSH, and your key does not work yet. After the restart nobody gets in. Professionals follow a routine. Test the key in a second window. Change the file. Let the program check it with "sshd -t". Restart the service, and keep the first window open. Log in from a third window. Only then close the others.',
          'Change one thing at a time. If a website stops after ten changes, you do not know which one it was. And write the way back next to every change before you make it.',
        ], { lang: 'bash', run: false, code: `
sudo cp /etc/ssh/sshd_config /root/sshd_config.before     # the way back
sudoedit /etc/ssh/sshd_config
sudo sshd -t && sudo systemctl restart ssh                # restart only if valid
sudo sshd -T | grep -E 'passwordauthentication|permitrootlogin'
` }],
        ['Settings do not stay', [
          'In April somebody opens the database port for a test and creates the account "temp1". Nobody removes them. That is drift. The program compares two dated states and prints only differences. Each line needs an answer: who, why, until when.',
          'Some differences are justified. An old machine in the workshop speaks only an outdated protocol. Then write an exception with a reason, an owner, a replacement measure and an end date. An exception without an end date is a silent change of the rule.',
        ], { lang: 'python', code: `
january = {"ports": {22, 443}, "admins": {"sana"}, "packages": {"nginx", "openssh-server"}}
april = {"ports": {22, 443, 3306}, "admins": {"sana", "temp1"},
         "packages": {"nginx", "openssh-server"}}
for part in january:
    new, gone = april[part] - january[part], january[part] - april[part]
    if new or gone:
        print(f"{part}: new {sorted(new)}, gone {sorted(gone)}")
` }],
      ],
      example: 'An auditor asks a hosting company for proof that root cannot log in directly on 140 servers. The administrator runs a check of 20 lines on all of them and hands over a table instead of a promise.',
      resources: {
        'osquery': 'Read the introduction and the table list, and write three queries that you would run on every server once a day.',
      },
      exercises: [
        ['Write a baseline of 15 settings for your lab server. For each one: the setting, the wanted value, the reason and the command that shows the real value.', 'Every line can be tested with a command whose output is clearly right or wrong.'],
        ['Switch SSH on server1 to keys only, following the routine of the lesson.', '"sshd -T" shows passwordauthentication no, a login with a password is refused, and you never lost access.', 'Create the key on watch1 with "ssh-keygen -t ed25519" and copy it with "ssh-copy-id".'],
        ['Extend the checking script so that it reads the output of "sudo sshd -T" from a file and returns the exit code 1 if anything fails.', '"echo $?" shows 0 on a good server and 1 after you changed one value.', 'Use sys.exit(1).'],
      ],
      tools: ['python', 'virtualbox', 'git'],
      otherTools: ['OpenSSH', 'osquery'],
      skills: ['System hardening', 'Configuration checks', 'Safe change'],
      quiz: [
        { q: 'A check of 25 settings on 40 servers finds 130 wrong values. What percentage of all values is right?', n: 87, unit: '%', tol: 0.01, calc: '(1 - 130 / (25 * 40)) * 100', why: '25 x 40 = 1,000 values, 130 are wrong, 870 are right: 87%. The percentage says nothing about which values are the dangerous ones.' },
        { q: 'sshd_config contains "PermitRootLogin yes" in line 10 and "PermitRootLogin no" in line 80. What applies?', a: ['yes, because the first value counts', 'no, because the last line overwrites the earlier one', 'no, because the stricter value always wins in a security program'], why: 'SSH takes the first value that it finds. Verify it with "sudo sshd -T" instead of reading the file by eye.' },
        { q: 'A package with a web interface is installed on a database server and is switched off. The team wants to keep it "just in case". What do you recommend?', a: ['Remove it, and note how to install it again when it is needed', 'Keep it, because a program that is switched off can never be used', 'Keep it and hide its folder, so that nobody finds it by accident'], why: 'It still needs patches, and an intruder or a restart may start it. Installing it again takes a minute.' },
        { q: 'You must change the login method on a server in another city. Which preparation matters most?', a: ['A second open session and a tested way back to the old settings', 'A quiet hour at night, when few people use the server', 'A copy of the new file for all other servers, to save time'], why: 'If the new method fails, only an existing session or another way in helps you. The hour alone does not bring you back.' },
        { q: 'A machine in production needs an outdated protocol for another year. What makes an exception acceptable?', a: ['Reason, owner, replacement measure and end date', 'The approval of the maker, who says that the machine is safe', 'A note in the ticket system that the rule does not apply here'], why: 'An exception is a decision about a risk. Somebody has to own it, reduce it, for example with a separate zone, and look at it again.' },
      ],
      projects: ['hardened-server'],
      completion: ['Your check prints ok or FAIL for 15 settings of your own server', 'You changed the SSH login without losing access', 'You scored at least 70% in the assessment'],
      bridge: 'The servers are now in order, so the easiest way in leads again through a person who reads an email.',
      replaces: [],
    },
    {
      key: 'email-and-people',
      title: 'Stop deception by email with technology and with people',
      why: 'An email can carry any sender name, and a person under time pressure has seconds to decide whether it is true.',
      hours: 7,
      after: ['crypto-in-use', 'python-logs'],
      objectives: ['Read the header of an email and say who really sent it', 'Explain SPF, DKIM and DMARC in one sentence each', 'Recognise names that only look right', 'Plan training that is measured by reports, not by blame'],
      topics: ['Mail headers', 'SPF, DKIM and DMARC', 'Lookalike names', 'Payment fraud', 'Awareness and reporting'],
      terms: {
        'Header': 'The lines in front of a message that show sender, receiver, stations and test results.',
        'SPF': 'A DNS entry that lists which servers may send mail for a domain.',
        'DKIM': 'A signature that the sending domain adds to each mail.',
        'DMARC': 'A DNS entry that says what a receiver should do when neither SPF nor DKIM fits the visible sender.',
        'Spear phishing': 'Phishing that is written for one person, with details from his or her work.',
        'Lookalike domain': 'A name that differs from a real one by a letter or two.',
      },
      lesson: [
        ['The name on the envelope', [
          'An email has two senders, like a letter. One stands on the envelope and is used by the servers. The other stands on the paper and is the only one that the reader sees. Nobody forces them to be equal.',
          'The program reads both. The reader sees "bank.example". The envelope says "mailer-77.example", and answers would go to a third name. SPF says "pass", but it only checked the envelope. An attacker passes this test with his own domain. Then DMARC compares, finds that the names do not match, and reports a failure.',
        ], { lang: 'python', code: `
from email import message_from_string
from email.utils import parseaddr
mail = message_from_string("""Return-Path: <bounce@mailer-77.example>
Authentication-Results: mx.shop.example; spf=pass smtp.mailfrom=mailer-77.example;
 dkim=none; dmarc=fail header.from=bank.example
From: "Your Bank" <service@bank.example>
Reply-To: help@bank-service.example
Subject: Please confirm your account

Click here.""")
domain = lambda field: parseaddr(mail[field])[1].split("@")[1]
print("shown to the reader:", domain("From"))
print("checked by SPF:     ", domain("Return-Path"))
print("answers go to:      ", domain("Reply-To"))
print("DMARC failed:       ", "dmarc=fail" in mail["Authentication-Results"])
` }],
        ['Three entries that protect your name', [
          'You cannot stop others from writing your name on a letter. But you can help receivers to refuse it. SPF lists your mail servers. DKIM publishes the public key for your signatures. DMARC says what should happen if nothing fits: p=none only watches, p=quarantine moves the mail to the spam folder, p=reject refuses it.',
          'Start with "none" and read the reports for a few weeks. You will find a newsletter service or an old scanner that also sends in your name. Repair those first. Then become strict step by step. A domain that never sends mail gets "v=spf1 -all" and p=reject at once.',
        ], { lang: 'text', code: `
shop.example.                TXT  "v=spf1 ip4:203.0.113.25 -all"
k1._domainkey.shop.example.  TXT  "v=DKIM1; k=rsa; p=MIIBIjANBgkqh..."
_dmarc.shop.example.         TXT  "v=DMARC1; p=quarantine; rua=mailto:dmarc@shop.example"
` }],
        ['Names that only look right', [
          'All three entries protect your exact name. They do not help against a similar one that an attacker has registered. The program compares three names that look nearly equal on a screen. In the second one, the letter "a" comes from the Cyrillic alphabet. The computer sees another name, and its technical form starts with "xn--". In the third one, the digit 1 replaces the letter l.',
          'So people should not have to judge letters. Give them a rule that works without good eyes: open the bank through your own bookmark, never through a link.',
        ], { lang: 'python', code: `
real = "example.com"
for seen in ("example.com", "ex\\u0430mple.com", "examp1e.com"):
    print(seen == real, seen.encode("idna").decode())
` }],
        ['Payment fraud is a process problem', [
          'The most expensive emails contain no link and no attachment. "Our bank account has changed, please use the new one." The mailbox of the supplier may really be hacked, so the sender is genuine and every technical test passes.',
          'Only a process helps. Each change of an account is confirmed by phone, with the number from the old contract and not from the email. Two people approve payments above a limit. And the director has said in public that nobody gets into trouble for asking, not even when the mail is "from him" and "very urgent".',
        ]],
        ['Measure warnings, not guilt', [
          'After a test mail to 60 people, 15% clicked and 7% typed a password. Many companies look only at this. The better numbers are the reports. The first one came after 6 minutes. With it, the security team can delete the mail from all mailboxes before most people have read it.',
          'So train one habit: report, with one button, also when you already clicked. Whoever is shamed for a click will hide the next one. Say thank you, and show a week later what the report has prevented.',
        ], { lang: 'python', code: `
from statistics import median
sent, clicked, typed = 60, 9, 4
reports = [6, 8, 9, 15, 22, 40, 41, 65, 90, 120, 180, 200, 240, 300]   # minutes
print(f"clicked {clicked / sent:.0%}, password typed {typed / sent:.0%}, "
      f"reported {len(reports) / sent:.0%}")
print("first warning after", reports[0], "min, half of the reports after", median(reports), "min")
` }],
      ],
      example: 'An accountant gets a genuine-looking mail about a new bank account and calls the supplier on the old number. The supplier learns through this call that somebody has been reading his mailbox for three weeks.',
      resources: {
        'attack': 'Open the technique "Phishing" (T1566), read its variants and note two mitigations and two detections that fit a small company.',
        'security-101': 'Look for the explanation of social engineering and collect three feelings that such messages use.',
      },
      exercises: [
        ['Open the full header of three emails in your own mailbox: one from a friend, one newsletter and one from the spam folder. Compare From, Return-Path and Authentication-Results.', 'You have a table with the domains and the results for SPF, DKIM and DMARC, and one sentence of judgement per mail.', 'Most mail programs have a menu entry such as "Show original" or "View source". Do not click links in the spam mail.'],
        ['Look up the SPF and DMARC entries of five organisations that you know.', 'You can say for each one whether a receiver is asked to refuse false mails.', 'Use "dig TXT example.org" and "dig TXT _dmarc.example.org", or "nslookup -type=TXT" on Windows.'],
        ['Write a half-page guide for your family or a small office: what to do with a suspicious message, and what to do after a wrong click.', 'It has at most six sentences, names one person to call, and contains no technical word without an explanation.'],
      ],
      tools: ['python'],
      otherTools: ['dig or nslookup'],
      skills: ['Email security', 'Phishing analysis', 'Security awareness'],
      quiz: [
        { q: 'A test mail goes to 240 people. 30 click, and 84 report it. How many percent report it?', n: 35, unit: '%', tol: 0.01, calc: '84 / 240 * 100', why: '84 / 240 = 0.35 = 35%. The share of clicks is 12.5%, but the reports decide how fast the team can react.' },
        { q: 'A phishing mail shows "From: service@bank.example" and the result "spf=pass". How can that be?', a: ['SPF checked the domain on the envelope, which belongs to the attacker', 'The bank was hacked, because SPF can only pass for its own servers', 'The mail server of the receiver is broken and marks every mail as passed'], why: 'SPF looks at the envelope sender. Only DMARC connects the result with the name that the reader sees.' },
        { q: 'You set up DMARC for a company with many departments. How do you begin?', a: ['With p=none, and read the reports before you become stricter', 'With p=reject, because half measures only confuse attackers', 'Without any entry, until all departments have confirmed their servers by letter'], why: 'The reports show forgotten senders. Being strict from the first day would refuse your own invoices.' },
        { q: 'The mailbox of a supplier is hacked, and a mail from there asks for payment to a new account. Which measure helps?', a: ['A call to the number from the contract', 'DMARC with p=reject on your own domain, because it stops false senders', 'A careful look at the sender address before the payment'], why: 'The mail really comes from the supplier, so all sender checks pass. Only a second, independent way reveals the fraud.' },
        { q: 'An employee reports: "I clicked and typed my password ten minutes ago." What is the right reaction?', a: ['Thank him, change the password and end all open sessions', 'Send him to a two-hour training before his account is used again', 'Wait whether something happens, because most stolen passwords are never used'], why: 'Ten minutes are a head start that only an honest report gives. Punishment would cost you the next report.' },
      ],
      projects: [],
      completion: ['You can point to the line in a header that proves a false sender', 'You wrote a guide that a person without technical knowledge understands', 'You scored at least 70% in the assessment'],
      bridge: 'You have built good barriers, but some attacks will pass them, and to notice this you need logs from everywhere in one place.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'hardened-server', title: 'Harden a server and show the difference in numbers', hours: 14,
      problem: 'A small association wants to run its website on a Linux server that somebody set up in ten minutes. You measure how open it is, harden it step by step without breaking the site, and prove the result with a check that anybody can repeat.',
      useCase: 'Hosting companies, banks and public offices harden each new server against a baseline and must show the evidence to auditors.',
      skills: ['Linux hardening', 'Firewall rules', 'Bash or Python checks', 'Change notes'], tools: ['virtualbox', 'nmap', 'python', 'git'], otherTools: ['nginx', 'OpenSSH', 'nftables or ufw'],
      materials: 'Your lab server with Ubuntu Server, nginx and one simple web page. Before you start, make it careless on purpose: password login for SSH, a user "test" with sudo rights, a second web service on port 8080, a script that everybody can write, and a database that listens on all addresses. All software is free.',
      requires: ['firewalls-and-scans', 'hardening'],
      steps: [
        ['Take the first measurement', 'Take a snapshot. From watch1, scan all ports with version detection. On the server, collect accounts, sudo members, SUID files, listening services, waiting updates and "sshd -T" into dated files.'],
        ['Write the baseline', 'Write 25 testable settings in a table: number, setting, wanted value, reason, command. Cover accounts, SSH, services, files, updates, firewall and logs.'],
        ['Write the check', 'Write a script that tests all 25 settings, prints ok or FAIL with the real value, and gives a percentage. Run it on the careless server. Expect less than 40%.'],
        ['Remove', 'Delete the user "test", the second web service and packages without a purpose. After each step, load the website and run the check again.'],
        ['Limit', 'Allow SSH only with keys and only from watch1. Bind the database to 127.0.0.1. Repair file permissions. Follow the routine with a second open session.'],
        ['Filter', 'Write firewall rules for both directions with default deny. Outgoing traffic may reach only DNS, time and the update servers. Test that an update still works and that another connection fails.'],
        ['Survive a restart', 'Restart the server. The website, the firewall and all settings must still be in place. Run the check and the scan again.'],
        ['Hand over', 'Write the change log and two exceptions with owner, replacement measure and end date. Let another person run your check.'],
      ],
      deliverables: ['The baseline with 25 settings', 'The checking script in a Git repository', 'Scan and check results before and after', 'The change log with the way back for each change'],
      expected: 'The check rises from below 40% to at least 92%, the scan shows only the ports 22 and 443 or 80, and the website works after a restart.',
      rubric: [
        ['Effect', 30, 'At least 23 of 25 settings pass after a restart, and the scan shows no unexpected port'],
        ['Quality of the check', 25, 'The script reads real values, finds a change that a second person makes, and returns an exit code'],
        ['Reasons', 20, 'Each setting has a reason that names the attack it makes harder'],
        ['Change discipline', 25, 'One change per entry, each with date, test and way back, and no loss of access'],
      ],
      mistakes: ['The check reads the configuration file although another value is active. Ask the running program, for example with "sshd -T"', 'Outgoing rules forget DNS, and updates fail days later. Test an update directly after the change', 'All changes are made in one evening and the website is down. Return to the snapshot and go one by one'],
      extensions: ['Let the check run daily and send you only differences', 'Apply the same baseline to a second server with a script or with Ansible, and compare the time'],
      documentation: 'Keep baseline, script, results and change log in one repository, so that every number can be traced to a commit.',
      portfolio: 'Put the results before and after side by side, and link to the script. Remove real addresses if the server is not a lab machine.',
      interview: 'Explain one setting that you left open on purpose, and the risk that you accepted with it.',
      safety: 'Practise in the lab first. On a real server, get the agreement of the owner, a backup and a time window.',
    },
    {
      key: 'repair-web-app', title: 'Break and repair a small web application of your own', hours: 18,
      problem: 'A workshop takes repair orders through a small web application that was written in a hurry. You rebuild it with six typical weaknesses, prove each one with an automatic test, repair it, and explain the repairs to the owner.',
      useCase: 'Security engineers in software teams do this every week: reproduce a report, write a failing test, repair the code and make sure that the hole cannot return.',
      skills: ['Web security', 'Python and Flask', 'Security tests', 'Writing findings'], tools: ['python', 'git', 'burpsuite', 'vscode'], otherTools: ['Flask', 'pytest', 'SQLite'],
      materials: 'Python with Flask and pytest, and a database with 50 invented customers and 200 invented orders from your own script. The application has about 250 lines: registration, login, own orders, comments, and an administration page.',
      requires: ['web-weaknesses', 'crypto-in-use', 'passwords'],
      steps: [
        ['Build the careless version', 'Write the application with six weaknesses: SQL glued from text, comments without escaping, orders without an owner check, passwords as plain SHA-256, a session cookie without attributes, and an unlimited number of logins. Bind it to 127.0.0.1 only.'],
        ['Prove each weakness by hand', 'Use the browser and Burp Suite. Note for each one the request, the answer and what an attacker gains. Use only harmless proofs, for example a visible text or one foreign order.'],
        ['Write six failing tests', 'Write one pytest test per weakness that describes the right behaviour. All six must fail now.'],
        ['Repair one by one', 'Use placeholders, escaping in the template, an owner check in one central function, scrypt with a salt, cookie attributes and a limit of 5 failed logins in 15 minutes. One commit per repair, with the test that now passes.'],
        ['Move the old passwords', 'Existing users must still be able to log in. Replace the old hash after the next successful login, and show with a test that both kinds work during the change.'],
        ['Search for relatives', 'Look for the same pattern elsewhere in the code. A missing owner check rarely stands alone. Test every address with a normal user, an administrator and without login, and put the result into a table.'],
        ['Let somebody attack', 'Give the repaired version to a friend for one hour, on your lab network and with a written permission. Note what he or she finds.'],
        ['Write the report', 'Write six findings with the five parts and a summary of half a page that the owner of the workshop understands.'],
      ],
      deliverables: ['The Git history with one commit per repair', 'At least 15 tests, six of which failed before the repair', 'The access table with all addresses and three roles', 'The report with six findings and a summary'],
      expected: 'The same six proofs that worked in the first version fail in the last one, all old users can still log in, and the tests run in a few seconds.',
      rubric: [
        ['Proofs', 20, 'All six weaknesses are shown with exact steps and harmless data'],
        ['Repairs', 35, 'Causes are repaired, not symptoms: placeholders instead of filters, one central check instead of many copies'],
        ['Tests', 25, 'Each repair has a test that failed before, and the access table is covered by tests'],
        ['Report', 20, 'The summary has no jargon, and each finding says how to test the repair'],
      ],
      mistakes: ['The order page is repaired, but the PDF of the same order is still open. Go through the list of all addresses', 'The login limit counts per user only, so a stranger can block anybody. Combine user and address, and keep the pause short', 'The tests use the names of the seeded users in many places and break easily. Create the data inside each test'],
      extensions: ['Add an upload of photos and think through size, type, name and storage place', 'Add a content security policy without inline scripts and repair what breaks'],
      documentation: 'The README warns that the first commit is insecure on purpose and explains how to start the application on 127.0.0.1.',
      portfolio: 'Show one repair as a pair: the failing test, the changed lines and the passing test. Employers read this faster than a long report.',
      interview: 'Describe why you moved the old passwords step by step, and what you would do with users who never log in again.',
      safety: 'Never put the careless version on the internet. Use the attack steps only on your own application.',
    },
  ],
};
