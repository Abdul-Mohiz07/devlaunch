import { m, proj, lvl, js, nr } from '../_h.mjs';
const T = ['virtualbox', 'vscode'];
export default {
  index: {
    introduction: ['Systems administrators keep the servers and services of an organisation running: accounts, storage, networks, updates, backups and the many small things that users only notice when they fail. The work rewards patience, written procedures and a habit of testing before trusting.', 'You start with how an operating system works and the Linux command line, then users and permissions, services, storage, networking, scripting in Bash and PowerShell, Windows Server and directories, virtualization, monitoring, backups and automation. Practice happens in virtual machines on your own computer, never on a production system.'],
    whoFor: 'Learners who want to run servers, support staff who want to move into infrastructure, and developers who need to understand where their code runs.',
    prerequisites: 'Comfort with using a computer. No programming is assumed; scripting is introduced step by step.',
    start: 'Begin with "How a computer runs programs". If you already use a Linux shell, take the placement check.',
    equipment: 'A computer with 8 to 16 GB of memory and virtualization enabled in the firmware, VirtualBox and a Linux image. Windows Server practice uses an evaluation image where the licence allows it; check the terms.',
    careers: [
      { title: 'Systems administrator', stage: 'entry', does: 'Maintains servers, accounts, updates and backups, and answers incidents. Reachable after the Intermediate level.', skills: ['Linux', 'Windows Server', 'Scripting', 'Backups'], tools: ['virtualbox', 'vscode'], interview: ['How do you grant a user access safely?', 'How do you know a backup works?'] },
      { title: 'Linux administrator', stage: 'entry', does: 'Runs Linux servers, services and automation, and hardens them. Reachable after the Intermediate level.', skills: ['Bash', 'systemd', 'Networking', 'Security basics'], tools: ['python'], interview: ['Walk me through diagnosing a full disk.'] },
      { title: 'Infrastructure engineer', stage: 'middle', does: 'Builds and automates infrastructure with code, monitoring and capacity planning. Reachable after the Advanced level.', skills: ['Automation', 'Virtualization', 'Monitoring', 'Capacity planning'], tools: ['docker-desktop', 'python'], interview: ['How do you keep 50 servers consistent?'] },
    ],
    career: { overview: 'Every organisation with computers needs people who keep them running, and the role often grows into cloud, security or reliability engineering. Employers look for hands-on skill, documentation and calm troubleshooting. Entry-level certifications are common and cost money, so check each issuer before paying.', entryRoutes: ['Start in IT support and take over server tasks', 'Build a home lab in virtual machines and document it', 'Earn an entry-level vendor-neutral certification after practice', 'Volunteer for the systems of a club or a school'], portfolio: ['A documented lab with a directory, file server and backups', 'Scripts that automate account creation and report on disk use', 'A recovery test with measured restore time'], certifications: [['comptia-certifications', 'Vendor-neutral IT credentials at several levels. The exams cost money; check the issuer and choose the level that fits.'], ['cisco-ccna', 'Useful when the job includes networking. It costs money; check the issuer first.'], ['hashicorp-terraform-associate', 'For roles that manage infrastructure as code; the exam costs money.']] },
    readiness: ['I can explain processes, memory, files and services', 'I can manage users, groups and permissions on Linux and Windows', 'I can read logs and fix a service that will not start', 'I can calculate RAID capacity and plan storage', 'I can write a safe Bash or PowerShell script', 'I can join machines to a directory and apply policies', 'I can apply the 3-2-1 backup rule and test a restore', 'I can document a change with a rollback plan'],
    specializations: ['Cloud and DevOps', 'Security operations', 'Windows enterprise administration', 'Site reliability engineering'],
  },
  levels: [
    lvl('You can explain how an operating system runs programs and use the command line.', [
      m('how-os-runs-programs', 'How a computer runs programs', 'Administrators fix problems faster when they know what the system does with processes, memory and files.', ['Describe a process and its states', 'Explain memory and swap', 'Explain the file system tree'], { 'Process': 'A running program with its own memory.', 'Kernel': 'The core of the operating system that controls hardware.', 'Swap': 'Disk space used when memory is full.' },
        'The kernel starts processes, gives each some memory and shares the processor between them. When memory runs out, the system moves data to swap on the disk, which is much slower, so a server that swaps heavily feels frozen. Files are organised in a tree that starts at one root, and devices and settings appear as files as well.', 'The sample reads the state of the processes and memory of the machine that runs it.',
        `
import os
print("processes visible:", len([d for d in os.listdir("/proc") if d.isdigit()]) > 0)
mem = dict(l.split(":") for l in open("/proc/meminfo").read().splitlines()[:3])
kb = {k: int(v.split()[0]) for k, v in mem.items()}
print("memory used share of total:", round((1 - kb["MemAvailable"] / kb["MemTotal"]) * 100) in range(0, 101))
`, ['List the processes on a practice machine and find the one that uses the most memory.', 'You name its owner and command.'],
        [['A server has 16 GB of memory and 4 GB are available. What share is in use in percent?', 75, 0, '(16 - 4) / 16 * 100', 'Used memory over total.'], ['Why is swap slow?', 'It uses the disk instead of memory', 'It uses the network', 'It is encrypted', 'Disks are far slower than memory.'], ['Where does the file tree start?', 'At the root', 'At the desktop', 'At the network', 'All paths descend from one root.']],
        { tools: ['virtualbox', 'python'], skills: ['Operating systems', 'Processes and memory'], example: 'A web server becomes very slow at noon, and the administrator sees that swap use is high, which points to too little memory and not to a network problem.', resources: { 'linux-journey': 'Follow the first steps', 'ostep-projects': 'See projects on operating systems for deeper study' }, replaces: ['systems-administration-m1'] }),
      m('linux-shell-basics', 'The Linux shell', 'The shell is the main tool of an administrator, and a few commands and habits cover most daily work.', ['Navigate and inspect files', 'Search text with grep and pipes', 'Use manual pages and history'], { 'Pipe': 'A connection from the output of one command to the input of the next.', 'Redirect': 'Sending output to a file.', 'Manual page': 'Built-in documentation for a command.' },
        'Move with cd and list with ls, read files with cat and less and search them with grep. A pipe joins commands, so counting lines that contain an error is a short chain. Use the manual page and the help option before you search the web, and think before you run a command with a recursive delete. A careful administrator first lists what a pattern matches.', 'The sample does the work of a small pipeline in Python.',
        `
log = ["ok start", "error disk full", "ok request", "error timeout", "ok request", "error disk full"]
errors = [l for l in log if "error" in l]
from collections import Counter
print(len(errors), Counter(errors).most_common())
`, ['Write the shell pipeline that prints each distinct error with its count, sorted.', 'It uses grep, sort and uniq.'],
        [['A log has six lines and three contain error. How many do not?', 3, 0, '6 - 3', 'Six minus three.'], ['What does a pipe do?', 'Sends output to the next command', 'Deletes files', 'Starts a server', 'It chains commands together.'], ['What should you do before a recursive delete?', 'List what the pattern matches', 'Run it as administrator at once', 'Reboot', 'A careful check prevents data loss.']],
        { tools: ['virtualbox'], skills: ['Shell', 'Text processing'], example: 'An administrator finds the one failing service in a 200 MB log in seconds with grep and a count.', resources: { 'linux-journey': 'Practise the commands', 'command-line-art': 'Collect tips for the shell', 'missing-semester': 'Study the shell lecture' } }),
    ]),
    lvl('You can manage users, services and storage on a Linux server.', [
      m('users-permissions-linux', 'Users, groups and permissions', 'Access control starts with who owns a file and who may read, write or run it.', ['Read a permission string', 'Compute the numeric mode', 'Apply least privilege with groups'], { 'Owner and group': 'The user and the group that a file belongs to.', 'Mode': 'The permission bits for owner, group and others.', 'sudo': 'A command that runs another command with higher rights after a check.' },
        'A file has permissions for the owner, the group and others, each made of read (4), write (2) and execute (1). So rw-r----- is 6 for the owner, 4 for the group and 0 for others, written 640. Give access through groups instead of single users, avoid mode 777 and use sudo for single commands, not a permanent administrator login.', 'The sample converts permission strings to numbers.',
        `
def mode(s): return "".join(str(sum(v for c, v in zip(s[i:i+3], (4, 2, 1)) if c != "-")) for i in (0, 3, 6))
for s in ("rwxr-xr-x", "rw-r-----", "rwxrwxrwx", "rw-------"): print(s, mode(s))
`, ['Create a group, add two users and a shared folder where only the group can write.', 'A third user cannot write there.'],
        [['What number is rwx for the owner?', 7, 0, '4 + 2 + 1', 'Read, write and execute.'], ['What mode is rw-r-----?', '640', '777', '444', 'Six for the owner, four for the group, zero for others.'], ['Why avoid mode 777?', 'Everyone can change the file', 'It is too short', 'It is slow', 'It gives all users write access.']],
        { tools: ['virtualbox'], skills: ['Permissions', 'Access control'], example: 'A web folder with mode 777 is changed by a compromised script. Mode 750 with the right group would have blocked the change.', resources: { 'linux-journey': 'Study users and permissions', 'missing-semester': 'See the security lecture' } }),
      m('services-systemd', 'Services and logs with systemd', 'Servers run services, and an administrator must start, stop and diagnose them and read their logs.', ['Start and enable a service', 'Read a unit file', 'Diagnose a failed service from its log'], { 'Service': 'A background program that provides a function.', 'Unit file': 'A description of how systemd runs a service.', 'Journal': 'The central log of systemd.' },
        'A unit file says what to run, as which user, when to start and how to restart it. Enabling a service starts it at boot, and starting it runs it now. When a service fails, read its status and the last lines of its journal first: most failures come from a wrong path, a wrong permission or a port that is already in use. The unit file below is shown and not run.', 'The unit describes a small service that restarts on failure.',
        nr('ini', `
[Unit]
Description=Report service
After=network.target

[Service]
User=report
ExecStart=/usr/bin/python3 /opt/report/app.py
Restart=on-failure

[Install]
WantedBy=multi-user.target
`), ['Create a simple service in a virtual machine and break it on purpose in two ways.', 'You find each cause from the journal.'],
        [['A service restarts at most five times a minute. How many restarts is that per hour?', 300, 0, '5 * 60', 'Five times sixty.'], ['What does enabling a service do?', 'Starts it at boot', 'Deletes it', 'Hides it', 'It sets up the start at boot.'], ['Where do you look first for a failed service?', 'Its status and journal', 'The mouse settings', 'The wallpaper', 'They show the error.']],
        { tools: ['virtualbox'], skills: ['systemd', 'Troubleshooting'], example: 'A service fails after an update because its working folder has a wrong owner. The journal line names it.', resources: { 'systemd-docs': 'Read the service documentation', 'linux-journey': 'See the section on services' }, replaces: ['systems-administration-m2'] }),
      m('storage-raid-capacity', 'Storage, file systems and RAID', 'Disks fail, so you plan for it and you must be able to calculate usable space and the cost of redundancy.', ['Compute usable capacity for RAID levels', 'Explain what RAID does and does not protect', 'Read disk use'], { 'RAID': 'A way to combine disks for speed or redundancy.', 'Parity': 'Extra data that lets the array rebuild a lost disk.', 'File system': 'The structure that organises data on a disk.' },
        'RAID 0 stripes data for speed and has no redundancy. RAID 1 mirrors disks, RAID 5 uses the space of one disk for parity and survives one failure, and RAID 6 uses two disks and survives two. RAID protects against a disk failure and not against deletion, corruption or fire, so it is not a backup. Watch free space, because a full disk stops many services.', 'The sample computes usable space for each level.',
        `
def usable(level, n, size):
    return {"0": n * size, "1": size, "5": (n - 1) * size, "6": (n - 2) * size, "10": n // 2 * size}[level]
for lvl in ("0", "1", "5", "6", "10"): print("RAID", lvl, "with 6 x 4 TB:" if lvl not in ("1",) else "mirror 6 x 4 TB:", usable(lvl, 6, 4), "TB")
`, ['Plan the storage for 12 TB of data with growth of 30 percent a year for three years.', 'Your plan names the RAID level and the total disks.'],
        [['Six 4 TB disks in RAID 5. How many TB are usable?', 20, 0, '(6 - 1) * 4', 'One disk of parity.'], ['Six 4 TB disks in RAID 6. How many TB are usable?', 16, 0, '(6 - 2) * 4', 'Two disks of parity.'], ['Is RAID a backup?', 'No, deletion is copied to all disks', 'Yes, always', 'Only RAID 0', 'Mirrors repeat every change, including mistakes.']],
        { tools: ['virtualbox', 'python'], skills: ['Storage', 'RAID'], example: 'A file server with RAID 5 loses one disk and keeps working, but the same night an administrator deletes a share by mistake, and only a backup helps.', resources: { 'linux-journey': 'Read about disks and file systems', 'ostep-projects': 'See file system projects' } }),
    ]),
    lvl('You can secure remote access and write safe scripts for Linux and Windows.', [
      m('server-networking-ssh', 'Networking and SSH on a server', 'You reach and secure servers over the network, so addresses, ports and key-based SSH are daily tools.', ['Read an address and a route', 'List listening ports', 'Set up key-based SSH login'], { 'Port': 'A number that identifies a service on a machine.', 'SSH': 'An encrypted way to log in to a remote machine.', 'Key pair': 'A private and a public key used instead of a password.' },
        'Every service listens on a port, such as 22 for SSH and 443 for secure web. List the listening ports and close what you do not need. Log in with SSH keys: keep the private key on your machine, put the public key on the server, and then disable password login. Restrict who can reach port 22 with a firewall.', 'The sample checks the ports that are open on this machine and flags the unexpected ones.',
        `
import socket
expected = {22, 443}
def is_open(port):
    s = socket.socket(); s.settimeout(0.2)
    try: return s.connect_ex(("127.0.0.1", port)) == 0
    finally: s.close()
test = [22, 80, 443, 3306]
print({p: is_open(p) for p in test}, "| unexpected open ports would be flagged:", [p for p in test if is_open(p) and p not in expected])
`, ['Set up key login to a virtual machine and then turn off password login.', 'A password attempt is refused.'],
        [['Which port does SSH use by default?', 22, 0, '22', 'SSH listens on 22.'], ['Why use keys instead of passwords?', 'Guessing a key is far harder', 'Keys are shorter', 'Passwords are illegal', 'A private key is not sent over the network.'], ['What should you do with unneeded open ports?', 'Close them', 'Open more', 'Ignore them', 'Each open port is a possible way in.']],
        { tools: ['virtualbox', 'python'], skills: ['SSH', 'Network services'], example: 'A test database listens on all addresses with a default password, and an attacker finds it in a scan. Closing the port and binding to localhost ends the risk.', resources: { 'nmap-docs': 'Learn to scan your own lab', 'wireshark-docs': 'Look at traffic in a lab', iperf: 'Measure throughput in a lab' } }),
      m('bash-safe-scripts', 'Bash scripts that are safe to run', 'A script repeats your decisions at speed, so it must fail early, quote its variables and report what it did.', ['Write a script with strict mode', 'Quote variables', 'Handle errors and log actions'], { 'Exit code': 'A number that tells whether a command succeeded.', 'Quoting': 'Putting variables in quotes so spaces do not split them.', 'Idempotent': 'Safe to run more than once.' },
        'Start a script with strict settings so that an error stops it, an unset variable is an error and a failure inside a pipe is seen. Quote variables, because a name with a space can turn a delete of one folder into a delete of two. Make scripts idempotent, so running them twice gives the same result, and print what they do. The script below is shown and checked with a linter on your machine.', 'The sample shows a safe cleanup script.',
        nr('bash', `
#!/usr/bin/env bash
set -euo pipefail

dir="\${1:?usage: cleanup.sh DIR}"
[[ -d "$dir" ]] || { echo "not a directory: $dir" >&2; exit 1; }
count=$(find "$dir" -type f -name '*.tmp' -mtime +7 | wc -l)
echo "removing $count old temporary files from $dir"
find "$dir" -type f -name '*.tmp' -mtime +7 -delete
`), ['Run a linter on a script of yours and fix every finding.', 'The linter reports no warnings.'],
        [['A script removes files older than 7 days. A file is 10 days old. Is it removed (1 = yes, 0 = no)?', 1, 0, '1', 'Ten days is more than seven.'], ['What does strict mode do?', 'Stops the script on an error', 'Speeds it up', 'Hides output', 'Failures are not ignored.'], ['Why quote variables?', 'Names with spaces do not split', 'It makes them shorter', 'It is a style only', 'Unquoted values are split by spaces.']],
        { tools: ['virtualbox', 'vscode'], skills: ['Bash', 'Safe scripting'], example: 'A cleanup script with an unquoted variable deletes a parent folder when the name is empty. Strict mode and a check stop it.', resources: { shellcheck: 'Check scripts for mistakes', 'missing-semester': 'Study shell scripting' } }),
      m('powershell-admin', 'PowerShell for administration', 'PowerShell passes objects, not text, so you can filter and report on the machine with short, readable commands.', ['Use cmdlets and the pipeline', 'Filter and select properties', 'Test with WhatIf before changing'], { 'Cmdlet': 'A PowerShell command in the form Verb-Noun.', 'Object pipeline': 'A pipeline that passes objects with properties.', 'WhatIf': 'A switch that shows what would happen without doing it.' },
        'A command such as Get-Service returns objects, and you filter them with Where-Object and choose columns with Select-Object. Many commands that change things accept WhatIf, which prints the plan, so try it first. Run scripts with the least rights needed and sign or review scripts before they run in production. The sample is shown and not run, because the checks use Linux.', 'The command lists stopped services that should start automatically.',
        nr('powershell', `
Get-Service |
  Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } |
  Select-Object Name, Status, StartType |
  Sort-Object Name

Get-ChildItem C:\\Logs -Filter *.log |
  Where-Object LastWriteTime -lt (Get-Date).AddDays(-30) |
  Remove-Item -WhatIf
`), ['Write a command that lists the ten largest files in a folder and test it with WhatIf where it changes anything.', 'The output shows names and sizes.'],
        [['A folder has 120 log files and 45 are older than 30 days. How many remain after a cleanup?', 75, 0, '120 - 45', 'The old ones are removed.'], ['What does WhatIf do?', 'Shows what would happen', 'Runs faster', 'Hides errors', 'It previews the change.'], ['What does the pipeline pass in PowerShell?', 'Objects', 'Only text', 'Pictures', 'Objects keep their properties.']],
        { tools: ['vscode'], skills: ['PowerShell', 'Automation'], example: 'An administrator previews a bulk change with WhatIf and sees that it would affect 400 accounts, not 40, and fixes the filter before running it.', resources: { 'powershell-docs': 'Read the getting started guide', winget: 'See package management on Windows' }, replaces: ['systems-administration-m3'] }),
    ], [proj('home-lab-linux', 'A documented Linux server lab with services, storage and SSH', 'Build a virtual Linux server that runs a web service and a file share, with groups, key-based SSH, a firewall and a short runbook.', 'It is the first portfolio piece of an administrator.', ['Linux', 'Services', 'Permissions', 'Documentation'], ['virtualbox', 'vscode'],
      ['Plan the lab: Write what runs, who uses it and what must be protected.', 'Install and update: Create the machine and apply updates.', 'Create access: Users, groups and a shared folder with least privilege.', 'Run services: A web service as a systemd unit with restart and logs.', 'Secure it: SSH keys, a firewall that allows only needed ports and a port scan from outside.', 'Write the runbook: Steps to rebuild it and what to check when it fails.'], ['The virtual machine notes', 'The unit and firewall files', 'The runbook'], 'Another person can rebuild the lab from your runbook and a scan shows only the allowed ports.',
      [['Access is least privilege', 25, 'Groups and modes.'], ['Services are robust', 25, 'Restart and logs.'], ['Security is verified', 25, 'Scan result.'], ['Runbook is usable', 25, 'Rebuild steps.']], ['Using mode 777', 'No record of what was changed'], ['Add a second server'], 'Publish the runbook without private details.', 'Explain how you would find out why the web service failed.', 'VirtualBox and a Linux image.')]),
    lvl('You can run directory services, virtual machines and monitoring.', [
      m('directory-dns-dhcp', 'Directories, DNS and DHCP', 'Identity and name services tie a network together: users sign in once, names resolve and addresses are handed out.', ['Explain what a directory does', 'Explain DNS records and DHCP leases', 'Plan a DHCP scope'], { 'Directory': 'A central database of users, groups and machines.', 'DNS': 'The system that turns names into addresses.', 'DHCP lease': 'A temporary address given to a device.' },
        'A directory such as Active Directory stores users and groups, and joined machines let people sign in with one account and receive policies. DNS records map names to addresses, and many sign-in problems are really DNS problems. DHCP gives each device an address for a lease time from a scope, and the scope must be larger than the number of devices, with some addresses reserved for servers.', 'The sample plans a DHCP scope with the standard library.',
        `
import ipaddress
net = ipaddress.ip_network("192.168.10.0/24")
hosts = list(net.hosts()); servers = hosts[:20]; pool = hosts[20:-5]
print("usable:", len(hosts), "| servers:", len(servers), "| dhcp pool:", len(pool), "| devices 180 fit:", 180 <= len(pool))
`, ['Plan the address ranges for an office with 120 devices and 10 servers.', 'The pool leaves at least 20 percent free.'],
        [['A /24 has 254 usable hosts. 20 are for servers and 5 are reserved. How many are in the pool?', 229, 0, '254 - 20 - 5', 'Subtract the reserved ranges.'], ['What does DNS do?', 'Turns names into addresses', 'Encrypts disks', 'Backs up files', 'Name lookup.'], ['Why reserve addresses for servers?', 'Servers need stable addresses', 'To save money', 'DHCP forbids servers', 'Others depend on their address.']],
        { tools: ['virtualbox'], skills: ['Directory services', 'DNS and DHCP'], example: 'Sign-in fails for a whole branch and the cause is a DNS server that went down, not the directory itself.', resources: { 'windows-server-docs': 'Read about directory and DNS roles', 'nmap-docs': 'Check services in a lab' } }),
      m('virtualization-containers-admin', 'Virtualization and containers for administrators', 'Virtual machines and containers let you use hardware well, and capacity maths shows how far you can go.', ['Compare machines and containers', 'Plan CPU and memory overcommit', 'Take and restore snapshots carefully'], { 'Hypervisor': 'Software that runs virtual machines.', 'Overcommit': 'Giving virtual machines more resources in total than the host has.', 'Snapshot': 'A saved state of a virtual machine.' },
        'A hypervisor shares one host between many virtual machines. CPU can be overcommitted because machines are rarely busy at once, but memory should not be, because swapping hurts everyone. A snapshot is not a backup and grows over time, so delete old ones. Containers share the kernel and start in seconds, which suits many small services.', 'The sample checks whether a plan fits a host.',
        `
host = {"cores": 16, "ram_gb": 128}
vms = [(4, 16)] * 5 + [(8, 32)] * 2 + [(2, 8)] * 4
cpu = sum(c for c, _ in vms); ram = sum(r for _, r in vms)
print("vcpu:", cpu, "ratio:", round(cpu / host["cores"], 2), "| ram:", ram, "of", host["ram_gb"], "->", "fits" if ram <= host["ram_gb"] * 0.9 else "too much")
`, ['Plan the virtual machines for a small office and compute the host that you need.', 'Memory is not overcommitted.'],
        [['Five machines of 16 GB, two of 32 GB and four of 8 GB need how many GB of memory?', 176, 0, '5 * 16 + 2 * 32 + 4 * 8', 'Add the groups.'], ['Why should memory not be overcommitted?', 'Swapping slows every machine', 'It costs more electricity', 'It is not possible', 'Hosts that swap become slow.'], ['Is a snapshot a backup?', 'No, it lives with the machine', 'Yes, always', 'Only for containers', 'If the host fails, the snapshot fails too.']],
        { tools: ['virtualbox', 'docker-desktop'], skills: ['Virtualization', 'Capacity planning'], example: 'A host runs 40 machines and swaps all day, and moving some to a second host brings the response times back.', resources: { 'docker-docs': 'Learn containers', 'k3s-docs': 'Try a lightweight cluster in a lab' } }),
      m('monitoring-logs-alerts', 'Monitoring, logs and alerts', 'A good alert tells a person something that needs action, and the rest belongs on a dashboard.', ['Choose metrics for a server', 'Write an alert with a threshold and a duration', 'Centralise logs'], { 'Metric': 'A number that is measured regularly.', 'Threshold': 'The value at which an alert starts.', 'Alert fatigue': 'People ignoring alerts because there are too many.' },
        'Watch CPU, memory, disk, network and the services that matter, and alert on what needs action, for example a disk that will be full in four hours, not a short CPU spike. Add a duration to avoid false alarms. Central logs let you search across machines and survive the loss of one. Review alerts regularly and remove those that nobody acts on.', 'The sample predicts when a disk will be full.',
        `
used = [610, 630, 652, 676, 700]      # GB at the last five days, disk of 800 GB
rate = (used[-1] - used[0]) / (len(used) - 1)
print("growth per day:", rate, "GB | days until full:", round((800 - used[-1]) / rate, 1))
`, ['Write three alerts for a server and what the person should do when each fires.', 'Each alert is followed by a clear action.'],
        [['The disk grows 22.5 GB a day and has 100 GB free. In how many days is it full (1 decimal)?', 4.4, 0.05, '100 / 22.5', 'Free space over daily growth.'], ['Why add a duration to an alert?', 'Short spikes do not wake people', 'It is required by law', 'It saves disk', 'False alarms are reduced.'], ['What is alert fatigue?', 'People ignore too many alerts', 'A tired server', 'A slow network', 'Noise hides real problems.']],
        { tools: ['python', 'docker-desktop'], skills: ['Monitoring', 'Alerting'], example: 'An alert at 90 percent disk use fires every night for a log that is rotated, so the team changes it to a growth-based alert.', resources: { 'prometheus-docs': 'Learn metrics and alerts', 'grafana-docs': 'Build dashboards', osquery: 'Query the state of machines like a database' }, replaces: ['systems-administration-m4'] }),
      m('web-servers-certificates', 'Web servers and certificates', 'Most services you run are reached through a web server, and expired certificates are one of the most common avoidable outages.', ['Explain a reverse proxy', 'Describe what a certificate proves', 'Track certificate expiry'], { 'Reverse proxy': 'A server that forwards requests to other servers.', 'Certificate': 'A signed document that ties a name to a public key.', 'Expiry': 'The date after which a certificate is no longer valid.' },
        'A web server such as Nginx can serve files or forward requests to an application, and it often ends the encrypted connection. A certificate proves that the key belongs to the name, and it is signed by an authority that clients trust. Every certificate expires, so automate renewal and watch the dates, because an expired certificate stops users at once.', 'The sample finds certificates that expire soon.',
        `
from datetime import date
certs = {"www": date(2027, 1, 20), "api": date(2027, 3, 2), "mail": date(2026, 12, 31)}
today = date(2026, 12, 27)
for n, d in certs.items(): print(n, (d - today).days, "days", "-> RENEW" if (d - today).days < 30 else "")
`, ['Write a check that warns 30 days before expiry and test it with a short-lived test certificate.', 'The warning fires on time.'],
        [['A certificate expires on day 90 and today is day 62. How many days remain?', 28, 0, '90 - 62', 'Subtract the dates.'], ['What does a certificate prove?', 'The key belongs to the name', 'The server is fast', 'The disk is safe', 'A trusted authority signed it.'], ['Why automate renewal?', 'Expired certificates stop users', 'It saves disk', 'It changes names', 'People forget dates.']],
        { tools: ['virtualbox'], skills: ['Web servers', 'Certificates'], example: 'A company site goes down on a holiday because a certificate expired, and a 30-day alert would have caught it.', resources: { 'nginx-docs': 'Read the beginner guide', 'systemd-docs': 'See how services restart' } }),
    ], [proj('automation-scripts', 'Scripts for accounts and reports, with a test and safety checks', 'Write a Bash or PowerShell script that creates accounts from a list and another that reports disk use and old files, with dry-run, logging and tests on a virtual machine.', 'It shows that you can automate safely.', ['Scripting', 'Safety', 'Reporting'], ['virtualbox', 'vscode'],
      ['Define the tasks: Write inputs, outputs and what must never happen.', 'Write the account script: Read a list, validate it and create accounts idempotently.', 'Add a dry run: Show what would change and log every action.', 'Write the report script: Disk use, largest folders and old files.', 'Test on a clean machine: Run twice and check the result is the same.', 'Review with a linter: Fix all warnings and write a short guide.'], ['The scripts', 'The test log', 'A short guide'], 'Running the script twice causes no change on the second run and the dry run lists every planned action.',
      [['Scripts are safe', 30, 'Strict mode and checks.'], ['Dry run and logs exist', 25, 'Every action recorded.'], ['Tests are repeatable', 25, 'Second run is quiet.'], ['Guide is clear', 20, 'Usage and risks.']], ['No dry run', 'Hard-coded paths'], ['Add email reports'], 'Publish the scripts and guide.', 'Explain how you prevent deleting the wrong folder.', 'VirtualBox and an editor.')]),
    lvl('You can keep systems patched and consistent and protect data with backups.', [
      m('patching-config-management', 'Patching and configuration management', 'Fifty servers that were changed by hand drift apart, so changes are described as code and applied the same way everywhere.', ['Plan a patch cycle with testing and rollback', 'Describe configuration as code', 'Detect configuration drift'], { 'Patch': 'An update that fixes flaws or bugs.', 'Configuration management': 'Describing and enforcing the desired state of machines by code.', 'Drift': 'Differences between machines that should be the same.' },
        'Apply patches first to a test group, watch for problems and then roll out in waves with a rollback plan, and apply urgent security patches faster. A tool such as Ansible describes the desired state in files and applies it over SSH, and running it again changes nothing if the state is right. Compare machines regularly to find drift, which causes the it works on one server problem.', 'The sample finds drift in package versions.',
        `
fleet = {"web1": {"nginx": "1.24", "openssl": "3.0.13"}, "web2": {"nginx": "1.24", "openssl": "3.0.13"}, "web3": {"nginx": "1.22", "openssl": "3.0.11"}}
ref = fleet["web1"]
for n, pk in fleet.items(): print(n, [k for k in ref if pk[k] != ref[k]] or "in line")
`, ['Write the three waves of a patch plan for twelve servers and the rollback step.', 'The first wave is a test group.'],
        [['One of three servers differs from the reference. What share of the fleet has drifted in percent (1 decimal)?', 33.3, 0.1, '1 / 3 * 100', 'One out of three.'], ['Why patch a test group first?', 'Problems show up with limited impact', 'It is slower', 'Patches are optional', 'A bad patch hits fewer machines.'], ['What does running a configuration tool twice show?', 'The second run changes nothing', 'It doubles the changes', 'It fails', 'The desired state is already reached.']],
        { tools: ['python', 'virtualbox'], skills: ['Patching', 'Configuration management'], example: 'A patch breaks a service on the test group, and the other 40 servers are never touched until the cause is found.', resources: { 'ansible-docs': 'Read the getting started guides', 'windows-server-docs': 'See the update guidance' } }),
      m('backups-321', 'Backups and the 3-2-1 rule', 'Backups are only real when you can restore from them, and the 3-2-1 rule protects against many failures.', ['Apply the 3-2-1 rule', 'Compute backup size and time', 'Test a restore'], { '3-2-1 rule': 'Keep three copies on two media, with one copy offsite.', 'Full and incremental': 'A full copy of everything and a copy of changes since the last one.', 'Restore test': 'A trial restore that proves the backup works.' },
        'Keep three copies of the data on two different kinds of media and one copy somewhere else, so a fire, a ransomware attack or a mistake does not remove all of them. Full backups are large, and incremental backups are small but need the chain to restore. The time to copy is size divided by speed, and the restore time decides how long users wait. Test restores on a schedule and record the time.', 'The sample computes a backup plan.',
        `
data_gb = 800; change = 0.03; speed_mb_s = 100
full_h = data_gb * 1000 / speed_mb_s / 3600
inc_gb = data_gb * change
print("full:", round(full_h, 1), "h | incremental per day:", inc_gb, "GB (", round(inc_gb * 1000 / speed_mb_s / 60, 1), "min ) | week of 1 full + 6 incr:", data_gb + 6 * inc_gb, "GB")
`, ['Restore three files from a backup to a different folder and measure the time.', 'The restored files match the originals by hash.'],
        [['Backups of 800 GB at 100 MB per second take how many hours (1 decimal)?', 2.2, 0.05, '800 * 1000 / 100 / 3600', 'Size over speed, in hours.'], ['What does the 3-2-1 rule say?', 'Three copies, two media, one offsite', 'One copy, one place', 'Two copies, one disk', 'Variety protects against different failures.'], ['What proves a backup works?', 'A restore test', 'Its size', 'A green icon', 'Only restoring shows it.']],
        { tools: ['virtualbox', 'python'], skills: ['Backups', 'Restore testing'], example: 'Ransomware encrypts a file server and its mounted backup. An offline copy from the third location restores the data.', resources: { 'linux-journey': 'Review file tools', 'google-sre-emergency': 'Read about handling incidents' } }),
      m('hardening-security', 'Hardening and security basics', 'Most intrusions use known weaknesses, so a short checklist applied to every server removes a large part of the risk.', ['Apply a hardening checklist', 'Use least privilege and updates', 'Read authentication logs'], { 'Hardening': 'Reducing the ways a system can be attacked.', 'Attack surface': 'The set of places an attacker could try.', 'Brute force': 'Trying many passwords.' },
        'Remove software and accounts that you do not use, apply updates, restrict administrator rights, allow only needed ports and log in with keys or multi-factor. Read the authentication log: many failed logins from one address point to a guessing attack, and a block after a few failures, with an alert, limits it. Keep a baseline so that changes stand out.', 'The sample finds suspicious addresses in a log.',
        `
from collections import Counter
fails = ["203.0.113.9"] * 40 + ["198.51.100.4"] * 3 + ["203.0.113.50"] * 25
for ip, n in Counter(fails).most_common():
    print(ip, n, "-> block and alert" if n >= 10 else "-> watch")
`, ['Run a hardening checklist of ten items on a virtual machine and fix three findings.', 'You record before and after.'],
        [['An address has 40 failed logins in a short time. How many failed logins in total are in the sample?', 68, 0, '40 + 3 + 25', 'Add the three groups.'], ['What reduces the attack surface?', 'Removing unused software and ports', 'Adding more tools', 'Opening more ports', 'Fewer exposed parts give fewer chances.'], ['What does a baseline help with?', 'Seeing unexpected changes', 'Faster disks', 'Longer passwords', 'Differences stand out against it.']],
        { tools: ['virtualbox', 'python'], skills: ['Hardening', 'Log analysis'], example: 'A server with password login and a weak account is guessed within a day, while a twin with keys only is untouched.', resources: { wazuh: 'Explore host monitoring in a lab', 'cs50-cybersecurity': 'Review security basics' } }),
    ], [proj('monitored-patched-fleet', 'A small fleet with monitoring, patch waves and configuration as code', 'Build three virtual servers, define their configuration as code, monitor disk and services, simulate a patch wave and detect drift.', 'It shows the mid-level skills of consistency and visibility.', ['Configuration management', 'Monitoring', 'Patching'], ['virtualbox', 'python'],
      ['Define the desired state: Packages, users and one service as code.', 'Apply to three servers: Run it twice and show that the second run changes nothing.', 'Add monitoring: Disk growth, a service check and one alert with a duration.', 'Simulate drift: Change one server by hand and detect it.', 'Run a patch wave: Test group first, then the rest, with a rollback note.', 'Write the report: What drifted, what alerts fired and what you changed.'], ['The configuration files', 'The monitoring setup', 'The patch plan', 'The report'], 'The second run is quiet, drift is found and the patch plan names a rollback.',
      [['Configuration is idempotent', 30, 'Second run quiet.'], ['Monitoring is useful', 25, 'Actionable alert.'], ['Drift is detected', 20, 'Shown.'], ['Patch plan is safe', 25, 'Waves and rollback.']], ['Manual changes that are not recorded', 'Alerts without actions'], ['Add a fourth server'], 'Publish the files and report.', 'Explain how you would patch 200 servers.', 'VirtualBox, Python and an automation tool.')]),
    lvl('You can plan recovery, change and capacity for a whole environment.', [
      m('dr-change-capacity', 'Disaster recovery, change management and capacity', 'Planned changes, written recovery steps and honest capacity numbers are what keep a small team out of trouble.', ['Write a change with a rollback', 'State RPO and RTO for a system', 'Forecast capacity'], { 'Change request': 'A written plan for a change with impact and rollback.', 'RTO': 'The longest accepted time to restore service.', 'Capacity planning': 'Forecasting how much resource will be needed.' },
        'Write every change down with what, why, when, the expected impact, the test and the rollback. For each system, agree how much data may be lost and how long recovery may take, and then check whether backups and procedures meet them. Forecast capacity from trends, add a margin and plan purchases before a limit is reached, not after.', 'The sample forecasts when a pool will be full.',
        `
usage = [52, 56, 61, 66, 72]            # percent used, one point per month
growth = (usage[-1] - usage[0]) / (len(usage) - 1)
months = (85 - usage[-1]) / growth      # alarm at 85 percent
print("growth per month:", growth, "points | months until 85 percent:", round(months, 1))
`, ['Write a change request for a real update on a lab machine with a rollback you tried.', 'The rollback works in the lab.'],
        [['Usage rises 5 points a month and is at 72. In how many months does it reach 87?', 3, 0, '(87 - 72) / 5', 'Fifteen points at five a month.'], ['What must every change include?', 'A rollback plan', 'A surprise', 'A new password for everyone', 'You must be able to undo it.'], ['Why forecast capacity?', 'To buy before the limit', 'To look busy', 'It is optional', 'Late purchases cause outages.']],
        { tools: ['python'], skills: ['Change management', 'Capacity planning'], example: 'A forecast shows that storage will be full in four months, and the purchase is approved in time, while last year the same disk filled at a bad moment.', resources: { 'google-sre-book': 'Read about change and release', 'google-sre-workbook': 'See practical examples' } }),
      m('high-availability', 'High availability for servers', 'Important services run on more than one machine so that a single failure does not stop them.', ['Compute availability of redundant parts', 'Explain failover and quorum', 'Find single points of failure'], { 'Single point of failure': 'A part whose failure stops the whole service.', 'Failover': 'Switching to a standby when the active part fails.', 'Quorum': 'The majority of nodes needed to make decisions.' },
        'Two independent servers that each work 99 percent of the time give about 99.99 percent when either can serve. A cluster needs a majority to avoid two halves that both think they are in charge, so clusters usually have an odd number of nodes. List every part in the path, including power, network and the database, and find those that exist only once.', 'The sample computes combined availability.',
        `
def parallel(a, n): return 1 - (1 - a) ** n
def serial(*p):
    r = 1
    for x in p: r *= x
    return r
web = parallel(0.99, 2); db = parallel(0.995, 2)
print(round(web * 100, 3), round(db * 100, 3), "total:", round(serial(web, db, 0.9999) * 100, 3), "%")
`, ['Draw a service path of yours and mark each single point of failure.', 'You propose a fix for the worst one.'],
        [['Two servers of 99 percent each in parallel give which availability in percent?', 99.99, 0.001, '(1 - 0.01 ** 2) * 100', 'Both must fail together.'], ['A cluster has 5 nodes. How many are needed for a majority?', 3, 0, '5 // 2 + 1', 'More than half.'], ['What is a single point of failure?', 'A part with no backup', 'A fast server', 'A password', 'Its failure stops the service.']],
        { tools: ['python'], skills: ['High availability', 'Failure analysis'], example: 'Two web servers share one power strip and one switch, so they fail together despite the redundancy.', resources: { 'google-sre-book': 'Read about reliability', 'k3s-docs': 'Try a small cluster in a lab' } }),
      m('documentation-runbooks', 'Documentation and runbooks', 'A system that only one person understands is a risk, so procedures are written down and kept current.', ['Write a runbook that another person can follow', 'Keep an inventory', 'Review documents after incidents'], { 'Runbook': 'A set of steps for a routine task or a known problem.', 'Inventory': 'A list of systems, owners and versions.', 'Postmortem': 'A review of an incident without blame.' },
        'A good runbook says when to use it, what to check first, the exact steps, how to confirm success and how to undo the change. Keep an inventory with owner, purpose and version of every system, and review it regularly. After an incident write down what happened, why it was possible and which changes will prevent it, focusing on the system and not on a person.', 'The sample checks that every runbook has the required sections.',
        `
required = ["when to use", "steps", "verify", "rollback"]
books = {"restart-web": ["when to use", "steps", "verify", "rollback"], "restore-db": ["when to use", "steps"], "add-user": ["steps", "verify"]}
for n, secs in books.items(): print(n, "missing:", [r for r in required if r not in secs] or "none")
`, ['Write a runbook for restoring a file from backup and ask a colleague to follow it without help.', 'They succeed, or you fix the gaps.'],
        [['A runbook needs four sections and restore-db has two. How many are missing?', 2, 0, '4 - 2', 'Four minus two.'], ['Why write a rollback section?', 'Changes may need to be undone', 'It makes the page longer', 'It is a rule of Linux', 'Every change can fail.'], ['What does a postmortem focus on?', 'The system, not blame', 'The person', 'The price', 'Blame hides causes.']],
        { tools: ['vscode'], skills: ['Documentation', 'Runbooks'], example: 'The only administrator is ill and a colleague restores a server from the runbook in an hour.', resources: { glpi: 'See asset and ticket management', 'google-sre-workbook': 'Read about postmortems' } }),
    ], [proj('recovery-and-hardening', 'A hardened server with a tested restore and a recovery plan', 'Harden a virtual server, back it up with the 3-2-1 rule, destroy and restore it, record the time and write a recovery plan with RPO and RTO.', 'It closes the path with proof that you can protect and recover systems.', ['Hardening', 'Backups', 'Recovery'], ['virtualbox', 'python'],
      ['Baseline the server: Record services, ports, users and updates.', 'Harden it: Apply a checklist and record every change.', 'Back it up: Use the 3-2-1 rule and write where each copy is.', 'Destroy and restore: Rebuild from backup and time the restore.', 'Write the recovery plan: RPO, RTO, steps and the people to call.', 'Review the result: Compare the measured time with the targets.'], ['The checklist', 'The backup and restore log', 'The recovery plan'], 'The restored server works and the measured time is compared with the target.',
      [['Hardening is documented', 25, 'Before and after.'], ['Backups follow the rule', 25, 'Three copies, two media, one away.'], ['Restore is measured', 30, 'Real time.'], ['Plan is usable', 20, 'Clear steps.']], ['Backups that were never restored', 'No record of changes'], ['Add an automated restore test'], 'Publish the plan and logs without secrets.', 'Explain what you would do in the first hour of a ransomware attack.', 'VirtualBox and Python.')]),
  ],
};
