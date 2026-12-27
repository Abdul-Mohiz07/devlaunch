import { m, proj, lvl, nr } from '../_h.mjs';
export default {
  index: {
    introduction: ['Digital forensics is the careful work of finding, preserving and explaining digital evidence. Courts, employers and incident teams rely on the results, so the method matters as much as the answer: every step must be documented, repeatable and respectful of the privacy of the people involved.', 'You learn evidence handling and chain of custody, hashes, imaging, file systems, file signatures and carving, metadata, artifacts of Windows and Linux, timelines, log correlation, network and memory analysis, incident response, reporting and testimony. All practice uses files that you create yourself or published practice images, never data of real people.'],
    whoFor: 'Learners who want to work in forensics or incident response, security analysts who need evidence skills, and IT staff who may be asked to preserve data.',
    prerequisites: 'Basic computer skills and some comfort with the command line. Python is introduced with small samples.',
    start: 'Begin with "Evidence and chain of custody". Skipping it is the most common reason that evidence is rejected.',
    equipment: 'A computer with 16 to 32 GB of memory and free disk space for practice images. Work only on your own files or published practice images; never examine a device or account without legal authority.',
    careers: [
      { title: 'Digital forensics analyst', stage: 'entry', does: 'Acquires and examines devices and documents findings within the law. Reachable after the Advanced level.', skills: ['Imaging', 'File systems', 'Artifacts', 'Reporting'], tools: ['python', 'wireshark'], interview: ['What is chain of custody and why does it matter?', 'How do you prove an image is unchanged?'] },
      { title: 'DFIR specialist', stage: 'middle', does: 'Investigates security incidents and collects evidence while the response is under way. Reachable after the Advanced level.', skills: ['Incident response', 'Memory analysis', 'Log correlation'], tools: ['python', 'wireshark'], interview: ['What do you collect first on a live system and why?'] },
      { title: 'Threat investigator', stage: 'senior', does: 'Reconstructs how attackers worked and turns findings into detections. Reachable after the Expert level.', skills: ['Timelines', 'Detection rules', 'Reporting'], tools: ['python'], interview: ['How do you separate fact from inference in a timeline?'] },
    ],
    career: { overview: 'Forensic skills are needed by police services, companies, consultancies and incident response teams. Employers value care, honesty about uncertainty and clear writing more than tool lists. Certifications cost money and vary by region, so check each issuer. Tools change quickly, so the skill is to understand what a tool does and to validate it.', entryRoutes: ['Publish case write-ups from practice images with every step documented', 'Move from IT support or security operations into evidence work', 'Practise with published challenges and compare your findings with the solutions', 'Take a recognised entry certification after hands-on practice'], portfolio: ['A case write-up with chain of custody, hashes and a timeline', 'A Python tool that carves files by signature, validated on a test image', 'A report that separates facts, inferences and limits'], certifications: [['giac-gcfe', 'Shows computer forensic examination knowledge; the exam costs money, so check the issuer.'], ['giac-certifications', 'Lists the GIAC security certifications; the exams cost money, so check the issuer.'], ['comptia-security', 'Named from general knowledge and not checked online. Look at the issuer site before you pay.']] },
    readiness: ['I can explain chain of custody and legal limits', 'I can prove integrity with hashes', 'I can explain how an image is made without changing the source', 'I can recover files by signature from a self-made image', 'I can read common Windows and Linux artifacts', 'I can build a timeline and mark facts and inferences', 'I can correlate logs from several sources', 'I can write a report that a court or manager can use'],
    specializations: ['Incident response', 'Memory and malware analysis', 'Network forensics', 'Mobile and cloud forensics'],
  },
  levels: [
    lvl('You understand evidence, the law and integrity, and can make a safe copy.', [
      m('evidence-custody-law', 'Evidence, chain of custody and legal limits', 'Evidence is useful only if it was collected lawfully and its history can be shown.', ['Define digital evidence and its volatility', 'Record chain of custody', 'State legal and privacy limits'], { 'Chain of custody': 'A record of who held the evidence, when and why.', 'Volatile data': 'Data that is lost when power is removed.', 'Authority': 'The legal right to examine a device or account.' },
        'Digital evidence can change by being looked at, so the examiner records every action and every person who handled it. Volatile data such as memory is more fragile than data on a disk, and the order of collection follows that. Examine only what you are authorised to examine, keep personal data that is irrelevant to the case out of your notes and ask a lawyer about the rules of your country, because this lesson is not legal advice.', 'The sample builds a chain of custody log and checks it for gaps.',
        `
log = [("2026-12-20 09:00", "ana", "seized laptop", "locker A"), ("2026-12-20 11:30", "ana", "transfer to lab", "lab 2"), ("2026-12-22 08:15", "bo", "imaged", "lab 2"), ("2026-12-23 10:00", "cy", "removed from lab", "unknown")]
for i, (t, who, what, where) in enumerate(log, 1):
    print(i, t, who, what, where, "<- GAP: location unknown" if where == "unknown" else "")
`, ['Write the chain of custody form fields for a case and fill one in for a USB stick of your own.', 'No step is without a person and a time.'],
        [['A chain of custody has 4 entries and 1 has an unknown location. How many are complete?', 3, 0, '4 - 1', 'Four minus one.'], ['Which data is most volatile?', 'Memory', 'A printed page', 'A backed-up disk', 'It is lost when power is removed.'], ['May you examine a device without authority?', 'No', 'Yes, if curious', 'Yes, if it is old', 'Authority is required.']],
        { tools: ['python'], skills: ['Chain of custody', 'Legal awareness'], example: 'A laptop is left on a desk for a day, and the defence argues that anyone could have changed it, so the evidence is rejected.', resources: { ghidra: 'Read how analysts inspect programs in a lab', 'security-101': 'Read the basics of security and privacy', autopsy: 'See how a case is organised in a forensic tool' } }),
      m('hashes-integrity', 'Hashes and integrity', 'A hash is the fingerprint that proves a copy equals the original and has not changed since.', ['Explain a cryptographic hash', 'Compute and compare hashes', 'Describe collisions and why MD5 alone is weak'], { 'Hash': 'A fixed-size fingerprint of data.', 'Integrity': 'The assurance that data has not changed.', 'Collision': 'Two different inputs with the same hash.' },
        'A hash function turns any data into a short fingerprint, and a change of a single bit changes the fingerprint completely. Compute a hash of the original and of the copy and compare them, then record both in the notes. Prefer SHA-256, because MD5 and SHA-1 have known collision attacks, and some labs record two algorithms.', 'The sample hashes a file and shows that one changed byte changes the hash.',
        `
import hashlib
data = bytes(range(256)) * 100
h1 = hashlib.sha256(data).hexdigest()
changed = bytearray(data); changed[1000] ^= 1
h2 = hashlib.sha256(bytes(changed)).hexdigest()
diff = sum(a != b for a, b in zip(h1, h2))
print(h1[:16], h2[:16], "| characters differing of 64:", diff, "| md5:", hashlib.md5(data).hexdigest()[:12])
`, ['Create a small file, hash it, copy it and verify the copy.', 'You record the hash and the time.'],
        [['A SHA-256 hash has 64 hexadecimal characters. How many bits is that?', 256, 0, '64 * 4', 'Each hex character is four bits.'], ['What does a changed hash show?', 'The data changed', 'The file is old', 'The disk is full', 'Even one bit changes the fingerprint.'], ['Why prefer SHA-256 over MD5?', 'MD5 has known collision attacks', 'MD5 is longer', 'SHA-256 is slower to type', 'Collisions weaken proof.']],
        { tools: ['python'], skills: ['Hashing', 'Integrity checks'], example: 'An image is copied to a second disk and the hashes match, which is recorded and later shown in court.', resources: { cyberchef: 'Try hashes in a browser with your own data', exiftool: 'See metadata tools that complement hashes' } }),
      m('imaging-write-blockers', 'Imaging and write blockers', 'The first rule is not to change the original, so you work on a verified copy.', ['Explain a forensic image', 'Describe a write blocker', 'Verify an image against the source'], { 'Forensic image': 'A bit-for-bit copy of a storage device.', 'Write blocker': 'A device or setting that stops writes to the source.', 'Acquisition': 'The process of making the copy.' },
        'A forensic image copies every sector, including deleted data and unused space, so it is more than copying the files. A hardware write blocker or a read-only setting stops the system from writing to the source while you read it. After copying, hash the source and the image, and compare; keep the original sealed and examine only the copy. Time and size also matter: copying a 1 TB disk at 100 MB per second takes about three hours.', 'The sample images a self-made file in blocks and verifies the copy.',
        `
import hashlib, os, tempfile
src = os.path.join(tempfile.mkdtemp(), "source.bin"); open(src, "wb").write(os.urandom(1_000_000))
img = src + ".img"; h_src = hashlib.sha256(); h_img = hashlib.sha256()
with open(src, "rb") as f, open(img, "wb") as o:
    while chunk := f.read(65536):
        h_src.update(chunk); o.write(chunk); h_img.update(chunk)
print("equal:", h_src.hexdigest() == hashlib.sha256(open(img, "rb").read()).hexdigest(), "| size:", os.path.getsize(img))
print("1 TB at 100 MB/s:", round(1e6 / 100 / 3600, 1), "hours")
`, ['Write the acquisition steps for a USB stick of your own, including the hash before and after.', 'The source is never mounted for writing.'],
        [['Imaging 1 TB at 100 MB per second takes how many hours (1 decimal)?', 2.8, 0.05, '1e6 / 100 / 3600', 'Size over speed, in hours.'], ['What does a write blocker prevent?', 'Writes to the source', 'Reading', 'Hashing', 'The original must stay unchanged.'], ['What do you do after imaging?', 'Compare the hashes', 'Delete the source', 'Format the image', 'Matching hashes prove the copy.']],
        { tools: ['python'], skills: ['Imaging', 'Verification'], example: 'An examiner plugs a drive into a normal computer, which changes timestamps on it, and a write blocker would have avoided this.', resources: { autopsy: 'Read the guide on adding data sources', sleuthkit: 'See the command-line tools for images' }, replaces: ['digital-forensics-m2'] }),
    ]),
    lvl('You can read file systems, recover files by signature and use metadata.', [
      m('file-systems-deleted', 'File systems, deleted files and slack space', 'A deleted file often still exists on disk, and knowing how file systems work explains why.', ['Describe clusters and a file table', 'Explain why deleted data can remain', 'Define slack space'], { 'Cluster': 'The smallest unit of space that a file system allocates.', 'File table': 'The list that maps file names to their clusters.', 'Slack space': 'Unused space at the end of the last cluster of a file.' },
        'A file system stores a table of names and the clusters that hold each file. Deleting a file usually marks the entry and clusters as free and leaves the contents until they are overwritten. A file of 5,000 bytes in 4,096-byte clusters uses two clusters, so 3,192 bytes of slack remain at the end and may hold older data. Files in the examples are made by you; never examine other people data without authority.', 'The sample models a tiny file table and shows the effect of deletion.',
        `
cluster = 4096
disk = {i: b"" for i in range(8)}; table = {}
def write(name, data):
    n = -(-len(data) // cluster); free = [c for c in disk if all(c not in v for v in table.values())][:n]
    for k, c in enumerate(free): disk[c] = data[k * cluster:(k + 1) * cluster]
    table[name] = free
write("a.txt", b"A" * 5000); write("b.txt", b"B" * 3000)
print("slack of a.txt:", len(table["a.txt"]) * cluster - 5000)
del table["a.txt"]                                    # delete: only the table entry goes
print("data still on disk:", sum(len(v) for v in disk.values() if v.startswith(b"A")), "bytes of A")
`, ['Compute the slack for five file sizes with a cluster of 4,096 bytes.', 'You say which size wastes most.'],
        [['A 5,000-byte file uses 4,096-byte clusters. How many bytes of slack remain?', 3192, 0, '2 * 4096 - 5000', 'Two clusters minus the size.'], ['What usually happens on deletion?', 'The entry is marked free', 'The data is erased at once', 'The disk is formatted', 'Contents remain until overwritten.'], ['Why can slack matter?', 'It may hold older data', 'It is faster', 'It is encrypted', 'Leftovers can remain.']],
        { tools: ['python'], skills: ['File systems', 'Deleted data'], example: 'A user deletes a document, and an examiner still finds its clusters because nothing overwrote them yet.', resources: { sleuthkit: 'Read about file system analysis', autopsy: 'See deleted files in a case view' }, replaces: ['digital-forensics-m1'] }),
      m('signatures-carving', 'File signatures and carving', 'When the file table is gone, the first bytes of a file still tell what type it is, and files can be carved out.', ['Recognise magic numbers', 'Carve files from raw bytes', 'Validate the carved result'], { 'Magic number': 'A byte pattern at the start of a file that identifies its type.', 'Carving': 'Recovering files from raw data without a file table.', 'Footer': 'A byte pattern that marks the end of a file type.' },
        'A PNG image starts with the bytes 89 50 4E 47 and a JPEG with FF D8 FF and ends with FF D9. A carving program searches raw data for such headers and footers and cuts out what lies between. Fragmented files are hard to carve and results must be validated, for example by opening them and comparing hashes. The sample builds its own disk blob, so no personal data is involved.', 'The sample hides two small files in random bytes and carves them out.',
        `
import os, hashlib
os.urandom(1)
jpg = b"\\xff\\xd8\\xff\\xe0" + b"JFIF-demo-data" * 10 + b"\\xff\\xd9"
png = b"\\x89PNG\\r\\n\\x1a\\n" + b"png-demo-data" * 12 + b"IEND\\xaeB\\x60\\x82"
blob = os.urandom(300) + jpg + os.urandom(200) + png + os.urandom(100)
def carve(blob, head, tail):
    out, i = [], 0
    while (s := blob.find(head, i)) != -1:
        e = blob.find(tail, s)
        if e == -1: break
        out.append(blob[s:e + len(tail)]); i = e + len(tail)
    return out
found = carve(blob, b"\\xff\\xd8\\xff", b"\\xff\\xd9") + carve(blob, b"\\x89PNG", b"IEND\\xaeB\\x60\\x82")
print(len(found), [hashlib.sha256(f).hexdigest()[:8] for f in found], found[0] == jpg, found[1] == png)
`, ['Extend the carver to a third file type of your own making and test it on a blob that you build.', 'You verify with hashes.'],
        [['A blob contains 2 files and a carver finds both. What is the recovery rate in percent?', 100, 0, '2 / 2 * 100', 'Found over present.'], ['What is a magic number?', 'Bytes at the start that identify the type', 'A password', 'A disk size', 'Headers name the type.'], ['Why validate carved files?', 'Results can be wrong or fragmented', 'It is a rule', 'Files are secret', 'Carving can cut the wrong range.']],
        { tools: ['python'], skills: ['File signatures', 'Carving'], example: 'A formatted card still holds photos, and carving by header and footer recovers most of them.', resources: { sleuthkit: 'See the tools for recovery', cyberchef: 'Look at bytes of your own files' } }),
      m('metadata-exif', 'Metadata in files and documents', 'Files carry hidden details such as time, device and software, and these help an investigation and can also expose privacy.', ['Read basic metadata', 'Explain time stamps and time zones', 'Treat personal metadata with care'], { 'Metadata': 'Data about data, such as who created a file and when.', 'EXIF': 'Camera information stored in image files.', 'Time zone offset': 'The difference between local time and UTC.' },
        'Images store the camera model, the time and sometimes the location, and documents store the author and the program. Times can be in local time or UTC, and mixing them breaks timelines, so convert every time to UTC and note the original. Metadata can be edited, so treat it as a clue and not as proof, and remove personal metadata from files that you share. ExifTool reads many formats.', 'The sample converts times from different zones to UTC and orders them.',
        `
from datetime import datetime, timezone, timedelta
items = [("photo", "2026-12-20 18:05:00", 5), ("doc saved", "2026-12-20 13:10:00", 0), ("email sent", "2026-12-20 18:20:00", 5)]   # local text time, hours ahead of UTC
utc = sorted((datetime.strptime(t, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone(timedelta(hours=o))).astimezone(timezone.utc), n) for n, t, o in items)
for t, n in utc: print(t.strftime("%H:%M UTC"), n)
`, ['Create a document and a photo of your own, read their metadata and list what a stranger could learn.', 'You decide what to remove before sharing.'],
        [['A time of 18:05 at 5 hours ahead of UTC is which hour in UTC?', 13, 0, '18 - 5', 'Subtract the offset.'], ['Why convert to UTC?', 'Times from different zones can be compared', 'It makes files smaller', 'It encrypts them', 'One scale avoids mistakes.'], ['Is metadata proof?', 'No, it can be edited', 'Yes, always', 'Only for images', 'Treat it as a clue.']],
        { tools: ['python'], skills: ['Metadata', 'Time handling'], example: 'A photo posted online contains the location of a home, and removing the metadata before posting protects the family.', resources: { exiftool: 'Read the tag guide', 'security-101': 'Read about privacy habits' } }),
    ]),
    lvl('You can read common Windows, Linux and browser artifacts and parse mail headers.', [
      m('windows-artifacts', 'Windows artifacts: event logs, registry and prefetch', 'Windows records what happens in many places, and each place answers a different question.', ['Name the main Windows artifacts', 'Read a login event log record', 'Explain what execution traces show and do not show'], { 'Event log': 'A record of system and security events.', 'Registry': 'The database of settings of Windows.', 'Prefetch': 'Files that record the start of programs.' },
        'The security event log records logons, with an event number, a time and an account, and the registry stores settings such as recently used files and installed software. Prefetch files record that a program was run, how many times and when, which shows execution but not who ran it or why. Combine artifacts, and say what each one proves, because one trace alone is rarely enough. Use only your own practice systems or published images.', 'The sample counts failed and successful logons from a small log excerpt.',
        `
events = [("2026-12-20 08:00", 4624, "ana"), ("2026-12-20 08:03", 4625, "root"), ("2026-12-20 08:03", 4625, "root"), ("2026-12-20 08:04", 4625, "root"), ("2026-12-20 08:06", 4624, "ana"), ("2026-12-20 23:40", 4624, "svc-backup")]
from collections import Counter
c = Counter((e[1], e[2]) for e in events)
print("successful:", sum(v for (code, _), v in c.items() if code == 4624), "failed:", sum(v for (code, _), v in c.items() if code == 4625), "| night logon:", [e for e in events if e[0][11:13] >= "22"])
`, ['Describe which artifact would answer: "was this program run, and when?" and what it cannot answer.', 'You name two sources.'],
        [['Event 4625 appears 3 times and 4624 appears 3 times. How many logon events are there?', 6, 0, '3 + 3', 'Add the counts.'], ['What does a prefetch file show?', 'That a program was run', 'Who read the mail', 'The disk size', 'It records execution traces.'], ['Why combine artifacts?', 'One trace is rarely enough', 'It is shorter', 'It is a rule of Windows', 'Corroboration strengthens findings.']],
        { tools: ['python'], skills: ['Windows artifacts', 'Event logs'], example: 'A login at 23:40 from a service account is found next to a new scheduled task, and together they raise a question that one alone would not.', resources: { sysinternals: 'See tools that show system activity', artifacts: 'Browse the catalogue of artifacts', hayabusa: 'Look at how event log rules are written' } }),
      m('linux-artifacts', 'Linux artifacts: logs, history and persistence', 'Linux keeps traces in logs and configuration, and knowing the usual places is half of the examination.', ['Find authentication and system logs', 'Read shell history with caution', 'List places where programs start automatically'], { 'Authentication log': 'A log of logins and privilege changes.', 'Cron': 'A scheduler that runs commands at set times.', 'Persistence': 'A way that a program keeps running after a restart.' },
        'On Linux, logins and sudo use appear in the authentication log, and services write to the journal. Shell history can show commands, but it is easy to edit or disable, so absence proves nothing. Programs that start automatically live in cron entries, service units and start-up scripts, and an unexpected one deserves attention. Document the path and the time of each file you read.', 'The sample finds unusual cron entries in a list.',
        `
cron = ["0 2 * * * /usr/local/bin/backup.sh", "*/5 * * * * /tmp/.x/update", "30 3 * * 1 /usr/bin/apt-get update"]
for line in cron:
    cmd = line.split(None, 5)[5]
    odd = cmd.startswith("/tmp/") or "/." in cmd
    print("REVIEW" if odd else "ok    ", cmd)
`, ['List five locations on a Linux machine where a program can start automatically.', 'You say how each can be checked.'],
        [['Three cron entries exist and one is odd. How many are normal?', 2, 0, '3 - 1', 'Three minus one.'], ['Does empty shell history prove nothing was run?', 'No, it can be disabled or cleared', 'Yes', 'Only on Fridays', 'Absence of a trace is not proof.'], ['What is persistence?', 'Surviving a restart', 'A fast disk', 'A password', 'It keeps programs running.']],
        { tools: ['python', 'virtualbox'], skills: ['Linux artifacts', 'Persistence review'], example: 'A cron entry in a temporary folder runs every five minutes and is the first sign that a lab machine was changed.', resources: { osquery: 'Query system state as tables', artifacts: 'See Linux artifact descriptions' } }),
      m('browser-mail-artifacts', 'Browser history and email headers', 'Browsing records and message headers answer who, when and from where, within limits.', ['Read browser history tables', 'Parse email headers', 'Explain the limits of header evidence'], { 'Browser history': 'A database of visited pages with times.', 'Email header': 'Lines that record the route and sender of a message.', 'Received line': 'A header added by each mail server on the route.' },
        'Browsers store history in small databases with times in special formats that must be converted. Email headers contain Received lines added by each server, read from bottom to top for the route, and fields such as From and Message-ID can be forged, so the examiner trusts the lines that were added by servers that are known and checks them against logs. Browsing records are very private: collect only what the case needs.', 'The sample parses a test header and orders the route.',
        `
header = """Received: from mx2.example.net by inbox.example.org; Sat, 20 Dec 2026 12:07:00 +0000
Received: from relay.example.net by mx2.example.net; Sat, 20 Dec 2026 12:06:55 +0000
Received: from [10.1.1.8] by relay.example.net; Sat, 20 Dec 2026 12:06:50 +0000
From: "Bank" <alerts@example.net>
Message-ID: <abc@example.net>"""
hops = [l for l in header.splitlines() if l.startswith("Received:")][::-1]
for i, h in enumerate(hops, 1): print(i, h.split("by")[0].replace("Received: from ", "").strip(), "->", h.split("by")[1].split(";")[0].strip())
`, ['Write down which header lines an attacker can forge and which are added by the receiving server.', 'You give one check for each.'],
        [['A message has 3 Received lines. How many servers are on the route including the first?', 3, 0, '3', 'One line per hop.'], ['In which order do you read Received lines for the route?', 'From bottom to top', 'From top to bottom', 'Alphabetically', 'The latest hop is added on top.'], ['Why collect only needed browsing data?', 'It is very private', 'It is small', 'It is always public', 'Privacy limits apply.']],
        { tools: ['python'], skills: ['Browser artifacts', 'Email headers'], example: 'A message looks like it came from a bank, but the lowest Received line shows a private address, which is a clue and not yet proof.', resources: { artifacts: 'See browser artifact descriptions', cyberchef: 'Decode timestamp formats' } }),
    ], [proj('case-from-practice-image', 'A case write-up from a self-made practice image', 'Create a practice image with a few files and events, acquire and hash it, recover a deleted file and a carved image, read metadata and artifacts and write a case note with custody, hashes and findings.', 'It shows the full basic workflow and the habits of a careful examiner.', ['Acquisition', 'Recovery', 'Documentation'], ['python'],
      ['Create the practice data: A folder with documents, an image and a log that you generate yourself.', 'Acquire and hash: Make the image and record both hashes and the time.', 'Write the custody record: Who handled it, when and where, with no gaps.', 'Recover and carve: Find a deleted file and a hidden image and validate them.', 'Read the traces: Metadata and log entries with all times converted to UTC.', 'Write the case note: Facts, inferences and limits in separate sections.'], ['The image hashes', 'The custody record', 'The case note'], 'A second examiner can repeat your steps and get the same hashes and files.',
      [['Integrity is shown', 25, 'Hashes match.'], ['Recovery is validated', 25, 'Hashes of recovered files.'], ['Custody is complete', 20, 'No gaps.'], ['Facts and inferences are separate', 30, 'Clear sections.']], ['Mixing facts and guesses', 'Working on the original'], ['Add a second image to compare'], 'Publish the case note without personal data.', 'Explain how you prove your copy is exact.', 'Python.')]),
    lvl('You can build timelines, correlate logs and read network traffic.', [
      m('timelines', 'Timelines', 'A timeline puts events from many sources in one order, and it is the main way to see what happened.', ['Normalise times to UTC', 'Merge events from several sources', 'Mark facts and inferences'], { 'Timeline': 'A list of events ordered by time.', 'Normalisation': 'Converting data to one common format.', 'Super timeline': 'A timeline that merges many artifact types.' },
        'Collect events from the file system, logs, browser records and other artifacts and convert all times to UTC with the source noted. Sort them, and look for bursts, gaps and sequences, such as a download followed by a new program and then a connection. Mark each line as an observed fact or an inference, because a timeline invites stories, and the story must stay behind the evidence. Tools such as Plaso build large timelines automatically.', 'The sample merges three sources into one timeline and finds the burst.',
        `
from datetime import datetime
fs = [("2026-12-20 12:01:10", "fs", "file created downloads/setup.exe")]
logs = [("2026-12-20 12:01:40", "log", "process started setup.exe"), ("2026-12-20 12:02:05", "log", "outbound connection 203.0.113.5:443")]
browser = [("2026-12-20 12:00:55", "browser", "visited download page")]
rows = sorted(fs + logs + browser, key=lambda r: datetime.fromisoformat(r[0]))
prev = None
for t, s, e in rows:
    dt = datetime.fromisoformat(t); gap = (dt - prev).total_seconds() if prev else 0; prev = dt
    print(t, f"{s:8}", e, f"(+{int(gap)}s)")
`, ['Build a timeline of at least ten events from your own practice data and mark each as fact or inference.', 'Every line has a source.'],
        [['Events at 12:00:55, 12:01:10 and 12:01:40 span how many seconds?', 45, 0, '40 + 5', 'From first to last.'], ['Why mark inferences?', 'The story must stay behind the evidence', 'It is shorter', 'It hides errors', 'Readers must see what is proven.'], ['Which time standard do you use?', 'UTC', 'Local time of the examiner', 'Any', 'It avoids confusion.']],
        { tools: ['python'], skills: ['Timeline analysis', 'Normalisation'], example: 'A timeline shows a download, a new process and an outbound connection within one minute, which focuses the whole examination.', resources: { plaso: 'Read how large timelines are built', timesketch: 'See collaborative timeline analysis' }, replaces: ['digital-forensics-m4'] }),
      m('log-correlation', 'Log correlation and detection rules', 'One log rarely tells the whole story, but several that agree do.', ['Join logs by user and time', 'Write a simple detection rule', 'Handle clock differences'], { 'Correlation': 'Linking events from different sources that belong together.', 'Detection rule': 'A pattern that flags suspicious events.', 'Clock skew': 'A difference between the clocks of two systems.' },
        'Join events by user, address and time window across the logs of a firewall, a server and an application. Systems may disagree on the time by seconds or minutes, so find the offset first from an event that both logged. A detection rule describes a pattern such as five failed logins followed by a success within ten minutes. Rule formats like Sigma let teams share such rules.', 'The sample finds a failed-then-success pattern in a combined log.',
        `
events = [(0, "ana", "fail"), (20, "ana", "fail"), (40, "ana", "fail"), (60, "ana", "fail"), (80, "ana", "fail"), (120, "ana", "success"), (400, "bo", "success")]   # seconds, user, result
def rule(ev, fails=5, window=600):
    out = []
    for t, u, r in ev:
        if r == "success":
            recent = [1 for t2, u2, r2 in ev if u2 == u and r2 == "fail" and 0 <= t - t2 <= window]
            if len(recent) >= fails: out.append((t, u))
    return out
print("alerts:", rule(events))
`, ['Write one rule in plain words for your practice data and test it on data with and without the pattern.', 'It fires only on the pattern.'],
        [['A rule needs 5 failures and the user has 5 failures and then a success. How many alerts fire?', 1, 0, '1', 'The success after five failures.'], ['What is clock skew?', 'A difference between system clocks', 'A slow disk', 'A wrong password', 'Times from systems differ.'], ['What should you do first about skew?', 'Find the offset from a shared event', 'Ignore it', 'Delete logs', 'Alignment comes before joining.']],
        { tools: ['python'], skills: ['Log correlation', 'Detection rules'], example: 'A successful login after many failures from one address is found by joining the web log and the authentication log.', resources: { sigma: 'Read the rule format', chainsaw: 'See rules applied to event logs' } }),
      m('network-forensics', 'Network forensics', 'Packet captures and flow logs show what really crossed the network, and they cannot be edited on the host.', ['Read a packet capture at a high level', 'Summarise conversations', 'Explain the limits of encrypted traffic'], { 'Packet capture': 'A recording of network traffic.', 'Flow': 'A summary of a conversation between two addresses.', 'DNS query': 'A request that turns a name into an address.' },
        'A capture records packets with times, addresses, ports and content, and a flow summary shows who talked to whom and how much. With encryption you usually see addresses, sizes, times and names in DNS or handshake data, not the content. Unusual patterns include regular small connections to one address and large uploads at night. Capture only on networks that you own or are authorised to monitor, and treat the capture as private data.', 'The sample summarises a small flow list and flags a large upload.',
        `
flows = [("10.0.0.5", "203.0.113.9", 443, 120_000), ("10.0.0.5", "198.51.100.2", 53, 900), ("10.0.0.7", "203.0.113.9", 443, 48_000_000), ("10.0.0.5", "203.0.113.9", 443, 130_000)]
from collections import defaultdict
tot = defaultdict(int)
for s, d, p, b in flows: tot[(s, d)] += b
for k, v in sorted(tot.items(), key=lambda x: -x[1]): print(k, round(v / 1e6, 2), "MB", "<- large upload: review" if v > 10e6 else "")
`, ['Capture ten minutes of your own lab traffic and list the three busiest conversations.', 'You note which are expected.'],
        [['Flows of 120,000 and 130,000 bytes between one pair total how many KB?', 250, 0, '(120000 + 130000) / 1000', 'Add the bytes, then divide.'], ['What do you usually see in encrypted traffic?', 'Addresses, sizes and times', 'Passwords', 'The content', 'Content is hidden.'], ['Where may you capture?', 'Only on networks you own or may monitor', 'Anywhere', 'At a café', 'Authorisation is required.']],
        { tools: ['wireshark', 'python'], skills: ['Packet analysis', 'Flow summaries'], example: 'A host sends 48 MB to one address at night and a review of the flow shows that a backup job was reconfigured.', resources: { 'wireshark-docs': 'Read the user guide', zeek: 'See how network logs are produced' }, replaces: ['digital-forensics-m3'] }),
    ]),
    lvl('You can examine memory, cloud and mobile sources and run a first response.', [
      m('memory-forensics', 'Memory forensics', 'Memory holds what is running right now, including things that never reach the disk.', ['Explain what a memory image contains', 'List what to look for', 'State the order of volatility'], { 'Memory image': 'A copy of the contents of RAM.', 'Process list': 'The programs that were running.', 'Order of volatility': 'The order in which data should be collected, from most to least fragile.' },
        'A memory image contains the running processes, network connections, loaded libraries and sometimes keys and passwords. Collect memory first on a live system, because it is lost at shutdown, then the disk. In analysis, compare the process list with what is normal: odd parent-child relations and programs started from temporary folders deserve attention. Tools such as Volatility read an image; practise only with published images.', 'The sample compares a process list with a simple baseline.',
        `
baseline = {"init": "system", "sshd": "init", "nginx": "init", "cron": "init"}
seen = [("init", "system"), ("sshd", "init"), ("nginx", "init"), ("cron", "init"), ("kworker2", "bash"), ("bash", "sshd")]
for name, parent in seen:
    if name not in baseline: print("NOT IN BASELINE:", name, "parent", parent)
    elif baseline[name] != parent: print("PARENT DIFFERS:", name, parent)
`, ['Write the order of volatility for a laptop and a phone in your own words.', 'Memory comes before disk.'],
        [['A baseline has 4 processes and 6 are seen. How many are not in the baseline?', 2, 0, '6 - 4', 'Seen minus baseline.'], ['What is collected first on a live system?', 'Memory', 'The disk', 'The paper manual', 'It is the most volatile.'], ['What can memory hold that disks do not?', 'Running state and keys', 'Old photos', 'The manual', 'Data that never reached the disk.']],
        { tools: ['python'], skills: ['Memory analysis', 'Order of volatility'], example: 'A program that exists only in memory is found because the process list shows a parent that makes no sense.', resources: { volatility: 'Read the documentation and use published images', yara: 'See pattern rules for files and memory' }, replaces: [] }),
      m('cloud-mobile-sources', 'Cloud and mobile sources', 'Much evidence today lives in accounts and phones, and access depends on law and cooperation.', ['Describe cloud log sources', 'Explain challenges of mobile devices', 'State the legal route to data'], { 'Audit log': 'A log of actions in an account.', 'Encryption by default': 'Devices that keep data encrypted until the owner signs in.', 'Legal process': 'A formal request that authorises access to data.' },
        'Cloud services keep audit logs of sign-ins and actions, and the owner or the provider under legal process can export them. Phones encrypt data by default, so examination depends on legal access to the device while it is open for use or data from the account, and the method must be recorded precisely because it may change the device. Both raise strong privacy concerns, so follow the law and policy strictly. This lesson is an overview and not legal advice.', 'The sample summarises a small audit log by user and action.',
        `
audit = [("ana", "login", "10.0.0.5"), ("ana", "download", "10.0.0.5"), ("bo", "login", "203.0.113.77"), ("bo", "share-externally", "203.0.113.77"), ("bo", "download", "203.0.113.77")]
from collections import Counter
print(Counter(a for _, a, _ in audit), "| external sharing by:", [u for u, a, _ in audit if a == "share-externally"])
`, ['List the log sources of one cloud account that you own and the time they are kept.', 'You note which would be lost soonest.'],
        [['An audit log has 5 entries and 2 are downloads. How many are not downloads?', 3, 0, '5 - 2', 'Five minus two.'], ['Why are phones hard to examine?', 'Data is encrypted by default', 'They are small', 'They are old', 'Access needs legal and technical routes.'], ['What authorises provider data?', 'Legal process', 'A friendly email', 'Curiosity', 'Providers need lawful requests.']],
        { tools: ['python'], skills: ['Cloud evidence', 'Mobile overview'], example: 'A leak is traced to a file shared with an outside address, and the audit log gives the time, the account and the address.', resources: { velociraptor: 'See endpoint collection at scale', osquery: 'Query endpoints for state' } }),
      m('incident-response-triage', 'Incident response and malware triage as a concept', 'During an incident you must stop damage and keep evidence at the same time.', ['Follow the phases of incident response', 'Collect volatile data safely', 'Triage a suspicious file at concept level'], { 'Containment': 'Limiting the spread of an incident.', 'Triage': 'Quick sorting to decide what needs attention first.', 'Indicator': 'A trace such as a hash or address that points to an incident.' },
        'Incident response moves through preparation, detection, containment, eradication, recovery and lessons learned. Contain by isolating the system from the network and not by turning it off, so memory is kept, then collect volatile data and take images. Triage of a suspicious file means hashing it, checking it against known indicators and examining it only in an isolated lab, never on a normal computer. This path does not teach writing or running malware.', 'The sample checks files against a list of known-bad hashes.',
        `
import hashlib
known_bad = {hashlib.sha256(b"sample-bad-content").hexdigest()}
files = {"report.docx": b"hello", "setup.exe": b"sample-bad-content", "notes.txt": b"meeting"}
for n, c in files.items(): print(n, "MATCH known bad" if hashlib.sha256(c).hexdigest() in known_bad else "no match")
`, ['Write a one-page first response card for a suspected incident that includes who to call and what not to do.', 'It says not to power off.'],
        [['Three files are hashed and one matches. How many do not match?', 2, 0, '3 - 1', 'Three minus one.'], ['How do you contain a suspected system?', 'Isolate it from the network', 'Turn it off at once', 'Delete files', 'Memory must be preserved.'], ['Where do you examine a suspicious file?', 'In an isolated lab', 'On your work computer', 'On a phone', 'Isolation protects others.']],
        { tools: ['python', 'virtualbox'], skills: ['Incident response', 'Triage'], example: 'A team powers off an infected server, loses the memory and cannot show which program ran.', resources: { attack: 'Map observed behaviour to techniques', yara: 'Write pattern rules for known indicators' } }),
    ], [proj('incident-timeline-case', 'An incident case with memory, logs and a timeline', 'Using a published practice dataset or your own simulated one, build a timeline from logs and a network summary, apply a detection rule, write a first response card and a report that separates facts from inferences.', 'It shows incident-response thinking with evidence discipline.', ['Timelines', 'Correlation', 'Reporting'], ['python', 'wireshark'],
      ['Choose the data: A published practice dataset or a simulation that you generate.', 'Normalise the times: Convert all sources to UTC and note the offset.', 'Build the timeline: Merge at least three sources and mark each line fact or inference.', 'Apply a detection rule: Write and test a rule on data with and without the pattern.', 'Write the response card: Containment steps and what not to do.', 'Write the report: Findings, limits and what would change your conclusion.'], ['The timeline', 'The rule and its tests', 'The report'], 'Facts, inferences and limits are separate and the rule is tested on both kinds of data.',
      [['Timeline is correct', 25, 'UTC and sources.'], ['Rule is tested', 25, 'Positive and negative.'], ['Report separates facts', 30, 'Clear sections.'], ['Response card is usable', 20, 'Short and clear.']], ['Skipping time normalisation', 'Stating guesses as facts'], ['Add a second rule'], 'Publish the report without real data.', 'Explain how you handled clock differences.', 'Python and Wireshark.')]),
    lvl('You can anticipate anti-forensics, write reports, give testimony and run a quality laboratory.', [
      m('anti-forensics-awareness', 'Anti-forensics awareness', 'People can hide or destroy traces, and an examiner must know the signs without assuming guilt.', ['Name the classes of anti-forensics', 'Recognise signs such as cleared logs and time changes', 'Reason about the absence of evidence'], { 'Anti-forensics': 'Actions that hide, change or destroy digital evidence.', 'Secure deletion': 'Overwriting data so that it cannot be recovered.', 'Timestomping': 'Changing file times to mislead.' },
        'Techniques include clearing logs, securely deleting files, encrypting data, hiding data in other files and changing time stamps. Signs are gaps in logs, times that disagree between sources and tools that wipe data. Absence of a trace is not proof of innocence or guilt, because many ordinary actions also leave nothing. Report what you found, what you could not find and what you cannot conclude.', 'The sample finds a time stamp that cannot be right.',
        `
files = [("a.doc", "2026-12-01 10:00", "2026-12-01 10:05", "2026-12-01 10:05"), ("b.xls", "2026-12-10 09:00", "2026-11-01 09:00", "2026-12-10 09:00"), ("c.txt", "2026-12-12 08:00", "2026-12-12 08:00", "2026-12-12 08:30")]   # created, modified, record changed
for n, c, mo, ch in files:
    print(n, "modified BEFORE created: review" if mo < c else "ok")
`, ['List three ordinary reasons for an empty log and three signs that point to deliberate clearing.', 'You say what else you would check.'],
        [['A file was modified before it was created in 1 of 3 files. How many look consistent?', 2, 0, '3 - 1', 'Three minus one.'], ['Does a missing trace prove innocence?', 'No', 'Yes', 'Only for logs', 'Absence can have many causes.'], ['What do you report about what you could not find?', 'That it was not found and what that allows', 'Nothing', 'A guess', 'Limits belong in the report.']],
        { tools: ['python'], skills: ['Anti-forensics', 'Critical reasoning'], example: 'A log is empty between two times, and a second source shows activity in that window, which turns a gap into a finding.', resources: { attack: 'See defence evasion techniques for detection ideas', plaso: 'See timelines that expose time inconsistencies' } }),
      m('reporting-testimony', 'Reporting and giving testimony', 'The report and the way you explain it decide whether the work is understood and trusted.', ['Structure a forensic report', 'Separate facts, opinion and limits', 'Prepare to explain to non-experts'], { 'Expert opinion': 'A conclusion that rests on specialist knowledge.', 'Limitation': 'Something that restricts what can be concluded.', 'Reproducibility': 'The ability of another examiner to get the same result.' },
        'A report states the question, the authority, the items examined with their hashes, the methods and tools with versions, the findings with the evidence and the limits. Keep facts, interpretations and opinions apart and say how sure you are. If you give testimony, answer only what you are asked, explain in plain words and say when you do not know. Another examiner should be able to repeat your work from the report.', 'The sample checks a report outline for missing parts.',
        `
needed = ["question", "authority", "items and hashes", "methods and tools", "findings", "limits", "conclusion"]
report = {"question": "...", "items and hashes": "...", "findings": "...", "conclusion": "..."}
print("missing:", [n for n in needed if n not in report])
`, ['Write the findings of your practice case in two versions: one for a lawyer and one for a child.', 'Both are correct.'],
        [['A report needs 7 parts and has 4. How many are missing?', 3, 0, '7 - 4', 'Seven minus four.'], ['What must a report include about limits?', 'What could not be concluded', 'Nothing', 'Jokes', 'Readers must know the boundaries.'], ['What do you do when you do not know an answer?', 'Say so', 'Guess', 'Change the subject', 'Honesty protects the work.']],
        { tools: ['python'], skills: ['Report writing', 'Testimony'], example: 'A strong technical report loses its value in court because the examiner cannot explain a hash to the jury, and a plain-language summary fixes it.', resources: { autopsy: 'See how reports are generated from cases', 'security-101': 'Review how to explain security simply' } }),
      m('lab-quality-validation', 'Laboratory quality and tool validation', 'Results are only as good as the tools and the process, so both are tested and documented.', ['Validate a tool against known data', 'Document procedures and training', 'Handle privacy and storage of evidence'], { 'Validation': 'Testing that a tool gives correct results on data with a known answer.', 'Standard operating procedure': 'A written description of how to do a task.', 'Retention': 'How long evidence and notes are kept.' },
        'Before you trust a tool, test it on a data set where you know the right answer and record the result, and repeat after each update. Write procedures so that different examiners work the same way, record who is trained for what, and store evidence securely with access limited and logged. Delete data when the retention period ends, and keep personal data to the minimum that the case needs.', 'The sample validates the carver idea against known planted files.',
        `
truth = {"photo1": 3, "photo2": 2, "doc": 1}            # planted files per type
found = {"photo1": 3, "photo2": 1, "doc": 1}            # tool result
tp = sum(min(found[k], truth[k]) for k in truth); fn = sum(truth[k] - min(found[k], truth[k]) for k in truth)
print("recall:", round(tp / (tp + fn), 2), "| missed:", fn, "-> tool needs a note in the limits section")
`, ['Plant ten known files in a test image, run a tool and compute what it found and missed.', 'You write the limits for the tool.'],
        [['A tool finds 5 of 6 planted files. What is the recall in percent (round)?', 83, 1, '5 / 6 * 100', 'Found over planted.'], ['Why validate a tool?', 'To know its error rate', 'To make it faster', 'To rename it', 'Users must know what it misses.'], ['What do you do with data after retention ends?', 'Delete it securely', 'Keep it forever', 'Share it', 'Minimisation protects people.']],
        { tools: ['python'], skills: ['Tool validation', 'Quality and privacy'], example: 'An update of a tool changes how it parses a log, and a validation run on known data finds the change before it affects a case.', resources: { artifacts: 'See how artifact knowledge is documented', sleuthkit: 'Check tool behaviour against known images' } }),
    ], [proj('forensic-capstone', 'A complete forensic examination with a validated tool and a report', 'Take a self-made image with planted events and files through the whole process: custody, acquisition, recovery, timeline, anti-forensics check, tool validation and a report for a lawyer and a manager.', 'It is the capstone that proves repeatable, honest forensic work.', ['Process', 'Validation', 'Reporting'], ['python'],
      ['Plant the scenario: Create an image with known files, deleted items and one altered time stamp.', 'Run the process: Custody, acquisition, hashes and recovery.', 'Validate your tool: Compare what it found with the planted truth.', 'Build the timeline: Normalise times and find the altered one.', 'Write the report: Facts, inferences, limits and a plain-language summary.', 'Peer check: Ask a colleague to repeat a key step from your report.'], ['The scenario and truth table', 'The report', 'The validation table'], 'Your tool results are compared with the truth, the altered time is found and a colleague repeats a step.',
      [['Process is documented', 25, 'Custody and hashes.'], ['Tool is validated', 25, 'Recall and misses.'], ['Findings are correct', 30, 'Truth matched.'], ['Report is honest', 20, 'Limits clear.']], ['Trusting a tool without testing it', 'Hiding limits'], ['Add a second examiner review'], 'Publish the report and truth table.', 'Explain what your tool missed and why.', 'Python.')]),
  ],
};
