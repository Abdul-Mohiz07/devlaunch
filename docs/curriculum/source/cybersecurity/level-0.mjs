export default {
  goal: 'Explain how a typical attack unfolds, say where it could have been stopped, and own a closed lab in which you may practise.',
  modules: [
    {
      key: 'one-attack',
      title: 'Follow one attack from the email to the damage',
      why: 'Every tool in this path answers one step of an attack, so you first need to see a whole attack from start to end.',
      hours: 4,
      after: [],
      objectives: ['Sort a security problem into confidentiality, integrity or availability', 'Tell a vulnerability, a threat and a risk apart', 'Retell an attack as a timeline with hours', 'Name one barrier, one alarm and one reaction for each step'],
      topics: ['Confidentiality, integrity, availability', 'Phishing', 'Vulnerability, threat and risk', 'Layers of defence', 'Prevent, detect, respond'],
      terms: {
        'Confidentiality': 'Only the people who are allowed to read something can read it.',
        'Integrity': 'Data is correct, and nobody has changed it without permission.',
        'Availability': 'Data and systems work when somebody needs them.',
        'Phishing': 'A message that pretends to come from a trusted sender, so that you give away a password or money.',
        'Vulnerability': 'A weakness that somebody could use, for example a login without a second check.',
        'Threat': 'A person or an event that could cause harm.',
        'Risk': 'How likely a harm is, combined with how bad it would be.',
      },
      lesson: [
        ['Three things that can go wrong', [
          'A printing shop with 14 employees stores orders, invoices and customer addresses. If a stranger reads this data, confidentiality is lost. If somebody changes it, for example the bank account on an invoice, integrity is lost. If nobody can open it when it is needed, availability is lost.',
          'Security people sort every problem into these three, because the sorting decides the remedy. Encryption keeps strangers from reading, but it does not bring back a deleted file. A backup brings the file back, but it does not help when the addresses are already for sale.',
        ]],
        ['Fourteen days in one mailbox', [
          'On a Monday morning, Bilal in accounting gets an email. It says that his mailbox is full, and it shows a button. The page behind the button looks like his normal login page, but it belongs to a stranger. Bilal types his password. This trick is called phishing. No machine was broken. A person was deceived.',
          'The program measures every step from the first login of the attacker. After 4 minutes a new mail rule hides all messages with the word "invoice", so Bilal sees no questions from customers. After 75 hours, a customer receives a false invoice. It takes 335 hours, almost 14 days, until somebody notices.',
        ], { lang: 'python', code: `
from datetime import datetime
steps = [("password typed into the false page", "2026-03-02 09:20"),
         ("first login by the attacker", "2026-03-02 11:05"),
         ("rule hides mails with 'invoice'", "2026-03-02 11:09"),
         ("false invoice sent to a customer", "2026-03-05 14:30"),
         ("customer asks about the new account", "2026-03-16 10:00")]
start = datetime.fromisoformat(steps[1][1])
for name, when in steps:
    hours = (datetime.fromisoformat(when) - start).total_seconds() / 3600
    print(f"{hours:7.1f} h  {name}")
` }],
        ['Weakness, threat and risk', [
          'Three words are often mixed up. The vulnerability is the weak spot: a login that needs only a password. The threat is the group that collects passwords for money. The risk joins both with the damage. It asks how likely the harm is and how bad it would be.',
          'A simple score helps you to compare. Give both parts 1 to 5 points and multiply. A stolen mailbox gets 4 x 4 = 16. A flood in the shop gets 1 x 5 = 5. An old printer that shows its settings to everybody gets 3 x 1 = 3. The numbers are rough. Still, they force you to say why you start with the mailbox.',
        ]],
        ['One barrier is never enough', [
          'Every barrier lets something through, so you build several. The program sends 1,000 phishing mails to a company. The mail filter stops 90%, and 100 mails arrive. Of these, 20% fool the reader, which gives 20 lost passwords. A second factor, such as a code on the phone, stops 95% of the logins that follow. One account is lost.',
          'Without the second factor it would be 20. The calculation assumes that the barriers work independently. In reality one clever trick may pass two of them, for example a false page that also asks for the code. So the real result is worse than the product, but still far better than one barrier.',
        ], { lang: 'python', code: `
mails = 1_000
reach_inbox = mails * (1 - 0.90)        # the mail filter stops 90%
give_password = reach_inbox * 0.20      # 20% of the readers are fooled
taken_over = give_password * (1 - 0.95) # the second factor stops 95%
print(round(reach_inbox), round(give_password), round(taken_over))
print(round(give_password), "accounts lost without the second factor")
` }],
        ['Prevent, detect, respond', [
          'Most attackers want money and try the same trick on thousands of companies. Your work against them has three parts. You prevent: a second factor would have stopped the login. You detect: a login from an unusual country, followed by a new mail rule, is a clear alarm on the first day. You respond: block the account, remove the rule, warn the customers and call the bank.',
          'Take three questions into every story that you read. Which door was open? What could somebody have seen? What will be different next time?',
        ]],
      ],
      example: 'An analyst sees a new mail rule that moves everything with "payment" into an unused folder. She calls the owner of the mailbox, who knows nothing about it, and the account is blocked before the first false invoice leaves.',
      resources: {
        'security-101': 'Look for the parts on confidentiality, integrity and availability and on common threats, and compare them with the story of the printing shop.',
      },
      exercises: [
        ['Take a report about an attack from a newspaper. Write it as a timeline with at least five steps, and mark for each step whether confidentiality, integrity or availability was hurt.', 'Every step has a time or an order, and you marked facts that the report does not give with "unknown".'],
        ['List six things that could go wrong with your own phone and email. Give each one 1 to 5 points for likelihood and for damage, multiply, and sort the list.', 'You can defend the first place with one sentence about likelihood and one about damage.', 'Think of loss, theft, a broken screen, a stolen password and an app that reads your contacts.'],
        ['Change the program with the 1,000 mails: the filter stops 97%, and there is no second factor. Compare the lost accounts with the result in the lesson.', 'The program shows 30 mails in the inbox and 6 lost accounts.'],
      ],
      tools: ['python'],
      skills: ['Security basics', 'Risk thinking', 'Reading attack reports'],
      quiz: [
        { q: 'A campaign sends 2,000 phishing mails. The filter stops 92%. Of the readers, 25% give their password. The second factor stops 90% of the logins. How many accounts are lost?', n: 4, tol: 0.01, unit: 'accounts', calc: '2000 * 0.08 * 0.25 * 0.10', why: '2,000 x 0.08 = 160 mails arrive, 160 x 0.25 = 40 passwords are lost, and 10% of these logins succeed: 4.' },
        { q: 'Somebody secretly changes 30 prices in the database of a shop. Everything still runs, and nobody outside saw any data. What was hurt?', a: ['Integrity, because the data is no longer correct', 'Confidentiality, because a stranger was in the database', 'Availability, because the prices cannot be used'], why: 'The data is no longer correct. The story says that nobody read data, and the shop still works.' },
        { q: 'A server runs a program with a known flaw. Nobody is attacking it at the moment. What is the flaw?', a: ['A vulnerability, because it is a weak spot that could be used', 'A threat, because somebody could attack at any time', 'An incident that has to be reported today'], why: 'The flaw is the weak spot. The threat is whoever could use it, and an incident begins when something harmful happens.' },
        { q: 'Which moment in the story of the printing shop was the best early chance to notice the attack?', a: ['The new mail rule right after a login from abroad', 'The question of the customer, because customers know their invoices best', 'The false invoice, because it leaves the company and can be checked there'], why: 'Rule and login happened on the first day and are rarely seen together in normal work. The other two moments came days later, when the damage was done.' },
        { q: 'Three barriers each stop 90% of all attacks. On paper, 1 of 1,000 gets through. Why is it often more in reality?', a: ['One trick can pass several barriers together', 'Percentages must be added, so 270% of the attacks are stopped', 'Barriers get weaker when a company has more than one of them'], why: 'The product is only right if the barriers fail independently. A false login page that asks for password and code defeats two at once.' },
      ],
      projects: [],
      completion: ['You can retell the attack on the printing shop in two minutes and name one barrier, one alarm and one reaction', 'You scored at least 70% in the assessment'],
      bridge: 'You know what an attack looks like, and to study one safely you now need a place where nothing real can break.',
      replaces: [],
    },
    {
      key: 'closed-lab',
      title: 'Build a closed lab and stay inside the law',
      why: 'The commands of attackers and defenders are the same, so only permission and a closed lab make your practice legal and harmless.',
      hours: 5,
      after: ['one-attack'],
      objectives: ['Decide whether a test is allowed, and say what a written permission contains', 'Plan virtual machines for the memory that you have', 'Choose the right network mode for a machine that is weak on purpose', 'Check a download with SHA-256'],
      topics: ['Written permission', 'Virtual machines', 'Network modes', 'Snapshots', 'Checksums'],
      terms: {
        'Virtual machine': 'A complete computer that exists only as a program and a few files on your real computer, short VM.',
        'Host': 'The real computer on which the virtual machines run.',
        'Host-only network': 'A network that connects only the virtual machines and the host, without a way to the internet.',
        'Snapshot': 'A saved state of a virtual machine to which you can return in seconds.',
        'Checksum': 'A short value calculated from a file, which changes when even one byte changes.',
        'Scope': 'The exact list of systems, times and methods that a permission covers.',
      },
      lesson: [
        ['Permission decides', [
          'A tool that lists the open ports of a computer is harmless in your lab. The same command against the server of a bank can bring you to court. In Pakistan the Prevention of Electronic Crimes Act of 2016 punishes access without permission, in India the Information Technology Act of 2000. Most other countries have similar laws. "I only looked" is not an excuse.',
          'Professionals work with a written permission. It names the systems with their addresses, the dates and hours, the allowed methods and a person to call in an emergency. The owner of the systems signs it. A friend in the IT department cannot give it, and silence is not a yes.',
        ]],
        ['A computer inside your computer', [
          'A virtual machine is a computer made of software. VirtualBox gives it a part of your memory and one large file as its disk. Inside runs a normal Linux or Windows that knows nothing about your photos. If you break it, you delete a file.',
          'Memory is the limit. Keep about 4 GB for the host. On a laptop with 8 GB, 4 GB remain: 1 GB for a small Linux server without a desktop, 2 GB for a Linux with a desktop from which you work, and 1 GB as a reserve. With 16 GB you can add a Windows machine with 4 GB later. Close the browser on the host before you start all of them.',
        ]],
        ['Four ways to connect it', [
          'The network mode decides who can reach the machine. With NAT, the VM can open connections to the internet, but nobody outside can start one to the VM. Use it for updates. With "bridged", the VM stands in your home network like another laptop. Never use this for a machine that is weak on purpose, because everybody in the Wi-Fi could reach it.',
          'With "host-only", the VMs see each other and the host, and nothing else. This is the normal state of your lab. With "internal network", they do not even see the host. So the order is: install and update with NAT, switch to host-only, then start the practice.',
        ]],
        ['Check what you download', [
          'A system image comes from the internet, and you give it a computer. Makers publish a checksum next to the file. You calculate it again and compare. The example uses a tiny file. The first check says OK. Then one byte is added, and the same check fails.',
          'Take the checksum from the page of the maker, not from the site that offered the file. Otherwise an attacker changes both. On Windows, the command "certutil -hashfile image.iso SHA256" prints the same value.',
        ], { lang: 'bash', code: `
printf 'pretend this is a 2 GB system image' > image.iso
sha256sum image.iso > published.txt      # normally copied from the maker's page
sha256sum -c published.txt
printf 'X' >> image.iso                  # one byte is added on the way
sha256sum -c published.txt 2>/dev/null || echo "do not use this file"
` }],
        ['Prove that it is closed', [
          'Do not believe a setting. Test it from inside the VM, and write down what you expect before you press Enter. The table shows a closed lab. Lab addresses in VirtualBox usually start with 192.168.56. If the ping to the internet answers, a second network card is probably still active.',
          'Then switch off shared folders and the shared clipboard, because both are bridges to your host. Take a snapshot with the name "clean". From now on you can make every mistake once and go back.',
        ], { lang: 'text', code: `
test from the VM                 expected        result
ping 192.168.56.102 (other VM)   answers         answers
ping 192.168.56.1   (host)       answers         answers (*)
ping 192.168.1.1    (router)     no answer       "Network is unreachable"
ping 1.1.1.1        (internet)   no answer       "Network is unreachable"
(*) the Windows firewall of the host may block this one
` }],
      ],
      example: 'A student scans the network of his college "to help". The administrator sees 60,000 connection attempts and calls the police. With one signed page and a time window, the same scan would have been a welcome test.',
      resources: {
        'juice-shop': 'Read the introduction to see what a target looks like that was built to be attacked. Do not install it yet.',
        'security-101': 'Look for the parts that explain the ideas behind access and trust, and note three words that are new to you.',
      },
      exercises: [
        ['Write a one-page permission for a test of the Wi-Fi router of your family: systems, dates, methods, contact person and signature.', 'A stranger could read it and say for any action whether it is allowed.', 'Also write what is forbidden, for example changing settings or reading the traffic of other people.'],
        ['Draw a memory plan for your computer with two virtual machines. Add the disk space: 15 GB for a server and 25 GB for a machine with a desktop.', 'The sum of all memory values, with 4 GB for the host, is not larger than what your computer has.'],
        ['Download any program that has a published SHA-256 value, calculate the checksum and compare it.', 'All 64 characters are equal. Comparing only the first four is not enough.', 'On Linux use "sha256sum file", on macOS "shasum -a 256 file".'],
      ],
      tools: ['virtualbox'],
      otherTools: ['Any free Linux image, for example Ubuntu Server'],
      skills: ['Virtual labs', 'Legal and safe testing', 'File verification'],
      quiz: [
        { q: 'Your laptop has 16 GB of memory. You keep 4 GB for the host. A Windows VM needs 4 GB, and each Linux server needs 1.5 GB. How many Linux servers can run next to the Windows VM?', n: 5, unit: 'servers', calc: 'floor((16 - 4 - 4) / 1.5)', why: '16 - 4 - 4 = 8 GB remain. 8 / 1.5 = 5.33, so five servers fit.' },
        { q: 'You want to run a web shop that is full of holes on purpose. Which network mode is right while you practise?', a: ['Host-only, so that only your own machines can reach it', 'Bridged, because then your phone can open the shop as well', 'NAT, because the shop should load updates while you attack it'], why: 'Bridged puts the weak machine into your home network. Practice needs only the lab machines.' },
        { q: 'A friend works in a small company and tells you on the phone: "Sure, scan our server tonight." What do you do?', a: ['Ask for a written permission from the owner, and wait for it', 'Scan only slowly, so that the server does not suffer', 'Scan it, because an employee agreed to it'], why: 'Only the owner, or somebody with that authority, can allow it, and it has to be provable. How gentle the scan is does not matter.' },
        { q: 'The checksum of your download differs from the published one. What is the right next step?', a: ['Delete the file and load it again from the maker', 'Install it in a VM, because there it cannot do any harm', 'Change the published value in your notes, since makers often forget to update it'], why: 'A broken download is the harmless explanation, a changed file the bad one. Both are solved by a fresh copy and a new check.' },
        { q: 'Why do you switch off the shared clipboard and shared folders before you open suspicious files in a VM?', a: ['They are a way from the VM to the host', 'They use memory that the VM needs for the analysis', 'They change the checksum of the files that you want to examine'], why: 'A VM only protects the host if there is no open path between them. Shared folders let a program in the VM change files on your real disk.' },
      ],
      projects: ['closed-lab-build'],
      completion: ['Two virtual machines reach each other but not the internet, and you have written proof', 'You can say in one sentence who may allow a test', 'You scored at least 70% in the assessment'],
      bridge: 'Your lab is ready, and it already writes logs that nobody reads, so next you learn enough Python to read them.',
      replaces: ['sec-m2'],
    },
  ],
  projects: [
    {
      key: 'closed-lab-build', title: 'Build a closed lab and prove that it is closed', hours: 6,
      problem: 'You need a place where you can attack, break and repair machines without touching anybody else. You build two virtual machines, close the network around them, and collect evidence that nothing gets out.',
      useCase: 'Security teams, malware analysts and trainers all work in separated labs, and an auditor asks them for exactly this evidence.',
      skills: ['Virtualisation', 'Network separation', 'Writing evidence'], tools: ['virtualbox'], otherTools: ['Ubuntu Server image', 'A Linux image with a light desktop, for example Xubuntu'],
      materials: 'A computer with at least 8 GB of memory and 50 GB of free disk space, VirtualBox, and two Linux images of about 2 to 4 GB each. All of it is free. With 4 GB of memory, build only the server and use the host as the second machine.',
      requires: ['one-attack', 'closed-lab'],
      steps: [
        ['Write the plan', 'Write one page with the name, memory, disk size, purpose and network mode of both machines. Call them "server1" (1 GB, 15 GB disk) and "watch1" (2 GB, 25 GB disk). Add three rules, for example "never bridged".'],
        ['Verify the images', 'Download both images from the makers and compare the SHA-256 values. Keep a screenshot or the text of both checks.'],
        ['Install with NAT', 'Install both systems with the network mode NAT. Create a normal user with a password that you use nowhere else. Install all updates, and on server1 also the SSH server.'],
        ['Close the network', 'Shut both machines down and change the only network card to "host-only". Switch off shared folders, the shared clipboard and drag and drop. Start them again and note the new addresses.'],
        ['Test from inside', 'Run eight tests from the VMs: the other VM, the host, the home router, two addresses on the internet, one web page by name, one DNS question and an update. Write the expected result first and the real result next to it.'],
        ['Test from outside', 'Try to reach server1 from a phone in your Wi-Fi. It must fail. If you have no second device, explain with the addresses why it cannot work.'],
        ['Practise the way back', 'Take a snapshot called "clean" of both machines. Delete a system folder on server1, confirm that the machine is broken, and return to the snapshot. Note the time that this takes.'],
      ],
      deliverables: ['The plan with a drawing of the lab', 'A test table with ten or more lines, each with expected and real result', 'Proof of the two checksum checks', 'A short note about the return to the snapshot'],
      expected: 'Two machines that log in to each other by SSH while every test towards the home network and the internet fails. The return to the snapshot takes less than two minutes.',
      rubric: [
        ['Separation', 35, 'All tests to the outside fail, and the test table shows expected and real results for each of them'],
        ['Documentation', 25, 'Another student can rebuild the lab from your page without asking you'],
        ['Verified sources', 15, 'Both images were compared with values from the makers, over the full length'],
        ['Recovery', 25, 'Snapshots exist for both machines, and the return was tested and timed'],
      ],
      mistakes: ['A second network card with NAT stays active, so the lab is open. Look at the list of cards inside the VM with "ip addr"', 'The host gets too little memory and everything becomes slow. Give the VMs less, or start only one', 'The updates are forgotten before the network is closed. Switch to NAT, update, switch back and repeat the tests'],
      extensions: ['Add a third machine with a different Linux and extend the plan and the tests', 'Rebuild the lab with the mode "internal network" and describe what changes for the host'],
      documentation: 'Keep plan, drawing and test table in one folder or Git repository. You will add to it in every later project.',
      portfolio: 'Show the drawing and the test table. They prove that you work in a separated environment and that you test your own claims.',
      interview: 'Explain why you did not trust the network setting, and which test would have shown an open lab first.',
      safety: 'Test only your own machines. Never set a machine that is weak on purpose to "bridged", not even for a minute.',
    },
  ],
};
