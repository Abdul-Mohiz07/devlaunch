import { m, proj, lvl, js, nr } from '../_h.mjs';
const T = ['python', 'vscode'];
export default {
  index: {
    introduction: ['Cloud computing means renting computing, storage and services over the internet instead of buying machines. It lets a team start in minutes and grow with demand, and it moves many decisions from buying hardware to designing for cost, security and failure.', 'This path is neutral between Amazon Web Services, Microsoft Azure and Google Cloud. You learn the ideas that every provider shares: regions, identity, networks, storage, compute, serverless, containers, infrastructure as code, monitoring and recovery. Practice uses local tools, emulators and free tiers with budgets, because a forgotten resource can produce a surprise bill.'],
    whoFor: 'Learners who want to become cloud engineers, developers who deploy applications, and system administrators who move to the cloud.',
    prerequisites: 'Basic computer skills and some programming help. Level one covers networking and Linux basics.',
    start: 'Begin with "What the cloud is and is not". If you already deploy applications, take the placement check.',
    equipment: 'A computer with 8 to 16 GB of memory, Docker, Python and a terminal. A cloud account is optional: use local emulators first, and if you create an account, set a budget and alerts before anything else.',
    careers: [
      { title: 'Cloud engineer', stage: 'entry', does: 'Builds and operates cloud infrastructure with code, monitors it and keeps cost under control. Reachable after the Intermediate level.', skills: ['Linux', 'Networking', 'Infrastructure as code', 'Identity'], tools: ['docker-desktop', 'git'], interview: ['Explain the shared responsibility model.', 'How do you give a service least privilege?'] },
      { title: 'Cloud architect', stage: 'senior', does: 'Designs systems for availability, security and cost and reviews the designs of others. Reachable after the Expert level.', skills: ['Architecture', 'Resilience', 'Cost modelling'], tools: ['python'], interview: ['Design a system with a recovery time of one hour.'] },
      { title: 'Cloud security specialist', stage: 'middle', does: 'Reviews identity, network and data protection and responds to findings. Reachable after the Advanced level.', skills: ['IAM', 'Encryption', 'Logging', 'Compliance'], tools: ['python'], interview: ['How do you find over-privileged roles?'] },
    ],
    career: { overview: 'Nearly every company runs some part of its systems in the cloud, so skills here are in demand. Employers like to see infrastructure written as code, a clear cost explanation and an understanding of security, not only console clicking. Provider certifications are widely recognised but cost money and change over time, so check the issuer.', entryRoutes: ['Build and document two small cloud projects with code in a public repository', 'Start in IT support, systems administration or development and move to cloud', 'Earn one associate-level certification after hands-on practice', 'Contribute to open-source infrastructure tools'], portfolio: ['A three-tier application defined as code with a diagram and a cost estimate', 'A serverless project with monitoring and a budget alert', 'A recovery test with measured recovery time'], certifications: [['hashicorp-terraform-associate', 'Shows basic knowledge of Terraform. The exam costs money, so check the issuer first.'], ['google-associate-cloud-engineer', 'An associate-level exam for one provider; practice on that provider first and check the price.'], ['cncf-cka', 'For roles that run Kubernetes. It is a practical exam; check the issuer and the cost.']] },
    readiness: ['I can explain regions, zones and shared responsibility', 'I can write a least-privilege policy and test it', 'I can design a network with subnets and compute the address ranges', 'I can estimate monthly cost from usage', 'I can calculate availability and an error budget', 'I can define infrastructure as code and review a plan', 'I can run a service in a container and in a serverless function', 'I can state an RPO and RTO and test a recovery'],
    specializations: ['Cloud security', 'Platform and Kubernetes engineering', 'FinOps and cost engineering', 'Site reliability engineering'],
  },
  levels: [
    lvl('You can say what the cloud is, how a request travels there and how Linux and networks fit in.', [
      m('what-cloud-is', 'What the cloud is and is not', 'The cloud is other peoples computers with an API and a price, and knowing that explains most of its trade-offs.', ['Define the cloud with its main properties', 'Explain shared responsibility', 'Name regions and zones'], { 'Cloud': 'Computing resources that you rent on demand through an interface.', 'Region': 'A geographic area with several data centres.', 'Shared responsibility': 'The split of security duties between provider and customer.' },
        'The cloud offers on-demand self-service, pay by use and elastic capacity. The provider secures the buildings, hardware and the base platform, and you secure your data, identities and configuration. Resources live in regions, and a region has several zones that fail separately, so spreading over zones keeps a service running when one zone fails.', 'The sample computes the monthly cost of renting a server compared with buying one, with made-up round numbers.',
        `
buy = 3000; years = 4; ops_per_month = 60          # purchase, lifetime, power and care per month
rent_per_hour = 0.10; hours = 730
print("buy per month:", round(buy / (years * 12) + ops_per_month, 2), "| rent always on:", round(rent_per_hour * hours, 2), "| rent 8h on weekdays:", round(rent_per_hour * 8 * 22, 2))
`, ['Compute the break-even where renting costs as much as owning for your own numbers.', 'You can explain what the model leaves out.'],
        [['A server costs 0.10 per hour and runs 730 hours. What is the monthly cost?', 73, 0, '0.10 * 730', 'Rate times hours.'], ['Who secures the customer data in the cloud?', 'The customer', 'Only the provider', 'Nobody', 'The customer controls the data and its access.'], ['Why spread a service over zones?', 'One zone failure does not stop it', 'It is cheaper', 'It is required by law', 'Zones fail separately.']],
        { tools: T, skills: ['Cloud concepts', 'Shared responsibility'], example: 'A startup rents servers for a launch week and releases them, paying for seven days instead of buying machines it would not need again.', resources: { 'system-design': 'Read the introduction', 'azure-docs': 'See the fundamentals of one provider' } }),
      m('linux-for-cloud', 'Linux and the command line for cloud work', 'Most cloud servers run Linux, and the shell is the tool for everything from files to logs.', ['Navigate files and read logs', 'Use permissions and processes', 'Pipe commands together'], { 'Shell': 'A program that runs commands that you type.', 'Permission': 'A rule about who can read, write or run a file.', 'Pipe': 'Sending the output of one command to the input of another.' },
        'A server often has only a terminal. You list files, read logs, search with grep and count with a pipe, for example counting how many requests returned an error. File permissions have three parts, owner, group and others, each with read, write and execute, written as numbers such as 640. A private key must be readable only by its owner.', 'The sample reads a log and counts errors, as a pipeline would.',
        `
log = """10.0.0.5 GET /index 200
10.0.0.7 GET /api 500
10.0.0.5 POST /api 201
10.0.0.9 GET /api 500
10.0.0.7 GET /index 200"""
rows = [l.split() for l in log.splitlines()]
print("errors:", sum(1 for r in rows if r[3].startswith("5")), "| by ip:", {ip: sum(1 for r in rows if r[0] == ip) for ip in sorted({r[0] for r in rows})})
mode = 0o640; print(oct(mode), "owner rw, group r, others none")
`, ['Write the shell pipeline that does the same as the sample on a real log file.', 'Your command prints the count of errors.'],
        [['Permission 640 gives the owner read and write. How many numeric parts does it have?', 3, 0, '3', 'Owner, group and others.'], ['Why must a private key be readable only by its owner?', 'Others could steal it', 'It runs faster', 'The shell requires it', 'Anyone who reads it can act as the owner.'], ['How many errors are in the sample log?', 2, 0, '2', 'Two lines have a 5xx code.']],
        { tools: T, skills: ['Linux', 'Command line'], example: 'A server runs out of disk, and a tester finds a 20 GB log file in minutes with du, sort and head.', resources: { 'linux-journey': 'Learn the basics step by step', 'go-tour': 'Read a language common in cloud tools' }, replaces: ['cloud-computing-m1'] }),
      m('ip-subnets-cloud', 'IP addresses and subnets', 'Every cloud network is built from address ranges, and a few calculations decide how many machines fit.', ['Read CIDR notation', 'Compute the size of a subnet', 'Split a network into subnets'], { 'CIDR': 'A way to write an address range such as 10.0.0.0/16.', 'Subnet': 'A smaller part of a network.', 'Private address': 'An address that is not reachable from the public internet.' },
        'The number after the slash tells how many bits are fixed, so a /16 has 65,536 addresses and a /24 has 256. Providers reserve a few addresses in each subnet, so fewer are usable. Plan the ranges so that they do not overlap with other networks that you may connect later, and keep private ranges such as 10.0.0.0/8 for internal use.', 'The sample splits a range with the standard library.',
        `
import ipaddress
net = ipaddress.ip_network("10.0.0.0/16")
subs = list(net.subnets(new_prefix=20))
print(net.num_addresses, len(subs), subs[0], subs[0].num_addresses)
print(ipaddress.ip_address("10.0.5.9") in subs[0], ipaddress.ip_network("10.0.0.0/24").overlaps(ipaddress.ip_network("10.0.0.128/25")))
`, ['Plan a network with a public, an application and a database subnet in each of two zones.', 'The six ranges do not overlap.'],
        [['How many addresses has a /24 network?', 256, 0, '2 ** (32 - 24)', 'Eight host bits give 256.'], ['Into how many /20 subnets can a /16 be split?', 16, 0, '2 ** (20 - 16)', 'Four more bits.'], ['Why avoid overlapping ranges?', 'Networks that overlap cannot be connected', 'It saves cost', 'It is a law', 'Routing needs unique ranges.']],
        { tools: ['python'], skills: ['IP addressing', 'Subnetting'], example: 'A company uses the same range at the office and in the cloud, and the two cannot be linked until one network is renumbered.', resources: { cnp3: 'Read about addressing in the networking text', 'linux-journey': 'Review network commands' } }),
    ]),
    lvl('You can place compute, storage and databases and estimate what they cost.', [
      m('compute-options', 'Choosing compute: machines, containers or functions', 'The same program can run on a virtual machine, in a container or as a function, and each choice trades control against effort and cost.', ['Compare virtual machines, containers and functions', 'Choose by load pattern', 'Explain a cold start'], { 'Virtual machine': 'A full computer that is simulated and rented.', 'Container': 'A packaged process with its libraries.', 'Function': 'Code that runs on demand without a server that you manage.' },
        'A virtual machine gives full control and needs patching and capacity planning. A container starts faster and uses fewer resources, and an orchestrator runs many of them. A function runs only when called and costs nothing when idle, but it has time limits and a start delay called a cold start. Steady load favours machines or containers, and spiky or rare load favours functions.', 'The sample compares monthly cost for a steady and a spiky load.',
        `
vm = 0.05 * 730                       # always on
def fn(req, ms=200, per_gb_s=0.0000167, mem=0.5, per_million=0.20): return req * ms / 1000 * mem * per_gb_s + req / 1e6 * per_million
for req in (100_000, 5_000_000, 100_000_000): print(f"{req:>11,} req/month: function {fn(req):8.2f} vs vm {vm:.2f}")
`, ['Find the monthly request count at which the function costs as much as the machine in your numbers.', 'You report the number and name one thing the model leaves out.'],
        [['A machine costs 0.05 per hour for 730 hours. What is the monthly cost?', 36.5, 0.01, '0.05 * 730', 'Rate times hours.'], ['Which load suits a function best?', 'Rare or spiky requests', 'Constant heavy load', 'A database', 'You pay nothing when idle.'], ['What is a cold start?', 'A delay when a new instance starts', 'A cooling problem', 'A password reset', 'The first call after idle is slower.']],
        { tools: ['docker-desktop', 'python'], skills: ['Compute choice', 'Cost modelling'], example: 'A report job runs 10 minutes a day. As a function it costs a few cents a month, while a machine would run all day.', resources: { 'docker-docs': 'Learn containers', 'twelve-factor': 'Read the principles for cloud applications' } }),
      m('storage-classes', 'Storage types and classes', 'Data lives in block, file or object storage, and the class you pick decides price, speed and durability.', ['Compare block, file and object storage', 'Choose a class by access pattern', 'Compute a storage bill'], { 'Object storage': 'Storage for files accessed by name over an interface.', 'Durability': 'The chance that data is not lost over time.', 'Lifecycle rule': 'A rule that moves or deletes data as it ages.' },
        'Block storage is a disk for a machine, file storage is a shared folder and object storage holds large numbers of files cheaply with high durability. Frequently used data stays in a fast class, and old data moves to a cheaper class with slower or costlier access by a lifecycle rule. Remember that downloading data out of the cloud can have its own charge.', 'The sample costs a year of data with and without a lifecycle rule, using illustrative prices.',
        `
gb = 5000; hot, cold = 0.023, 0.004                # illustrative price per GB-month
months = 12
no_rule = gb * hot * months
rule = sum(gb * (hot if m < 3 else cold) for m in range(months))
print(round(no_rule), round(rule), f"saving {round((1 - rule / no_rule) * 100)}%")
`, ['Write a lifecycle rule in words for a bucket of logs and name what you keep for a year.', 'Old data moves to a cheaper class and then expires.'],
        [['5,000 GB at 0.023 per GB-month cost how much per month?', 115, 0, '5000 * 0.023', 'Size times price.'], ['Which storage fits millions of photos?', 'Object storage', 'A single disk', 'Memory', 'It scales cheaply for files.'], ['What does a lifecycle rule do?', 'Moves or deletes data as it ages', 'Encrypts data', 'Speeds up disks', 'It saves cost over time.']],
        { tools: ['python'], skills: ['Storage', 'Cost control'], example: 'A company keeps five years of logs in the fastest class. A lifecycle rule to a cold class saves most of the bill.', resources: { finops: 'Read the framework for cost', 'system-design': 'See storage choices in designs' }, replaces: ['cloud-computing-m2'] }),
      m('managed-databases', 'Managed databases and backups', 'A managed database removes patching and backups from your list, but you still choose the engine, size and recovery settings.', ['Choose a relational or key-value store', 'Explain replicas and backups', 'Compute the storage and cost of a table'], { 'Managed service': 'A service where the provider runs the software.', 'Replica': 'A copy of a database that follows the primary.', 'Point-in-time recovery': 'Restoring a database to a chosen moment.' },
        'Use a relational database when you need joins and transactions, and a key-value store for simple, very fast lookups at scale. A replica serves reads and takes over if the primary fails, and automated backups with point-in-time recovery let you undo a mistake. Test a restore, because a backup that has never been restored is only a hope.', 'The sample estimates the size of a table and a year of backups.',
        `
rows = 20_000_000; row_bytes = 180; index_factor = 1.4
size_gb = rows * row_bytes * index_factor / 1e9
print("table with indexes:", round(size_gb, 1), "GB | 7 daily backups kept:", round(size_gb * 7, 1), "GB worst case")
`, ['Compute the storage of your own data model and the retention that you need.', 'You state the recovery point that this gives.'],
        [['20 million rows of 180 bytes without indexes are how many GB?', 3.6, 0.05, '20_000_000 * 180 / 1e9', 'Rows times bytes.'], ['What does a replica provide?', 'Read capacity and a failover target', 'More tables', 'A backup of the code', 'It follows the primary.'], ['What proves a backup works?', 'A tested restore', 'Its size', 'Its name', 'Only a restore confirms it.']],
        { tools: ['python', 'postgresql'], skills: ['Managed databases', 'Backups'], example: 'A developer drops a table by mistake, and point-in-time recovery restores it to five minutes earlier.', resources: { 'system-design': 'Read about databases and replication', 'azure-docs': 'See managed database options' } }),
    ], [proj('first-cloud-design', 'A cost and network design for a small web application', 'Design the network, compute, storage and database for a small web application on paper and with code checks, including an address plan, a cost estimate and a budget.', 'It shows that you think about cost and structure before clicking.', ['Networking', 'Compute choice', 'Cost modelling'], ['python', 'vscode'],
      ['Describe the application: List users, traffic, data size and availability needs.', 'Plan the network: Compute address ranges for two zones and three tiers.', 'Choose services: Pick compute, storage and database types with reasons.', 'Estimate cost: Build a table with usage, price and monthly cost.', 'Set protection: Write a budget and three alert thresholds.', 'Review: Find the three biggest cost drivers and one saving for each.'], ['The diagram', 'The address plan', 'The cost table'], 'Another person can follow your reasoning and the cost table adds up from the stated assumptions.',
      [['Network plan is correct', 25, 'No overlaps.'], ['Choices are reasoned', 25, 'Trade-offs shown.'], ['Cost estimate is transparent', 30, 'Assumptions listed.'], ['Budget and alerts defined', 20, 'Thresholds.']], ['No budget alert', 'Forgetting data transfer costs'], ['Compare two providers'], 'Publish the design and the table.', 'Explain your three largest cost drivers.', 'Python and a diagram tool.')]),
    lvl('You can control access, secure data and write infrastructure as code.', [
      m('iam-least-privilege', 'Identity and least privilege', 'Most cloud breaches involve identity, and giving only the rights that are needed is the main defence.', ['Describe users, roles and policies', 'Write an allow and deny rule', 'Evaluate whether a request is permitted'], { 'Identity': 'A user, group or service that can act.', 'Policy': 'A document that lists allowed and denied actions.', 'Least privilege': 'Granting only what is needed.' },
        'A policy says which identities may perform which actions on which resources. A deny overrides an allow, and anything not allowed is denied by default. Give services roles with a short-lived credential instead of fixed keys, and avoid wildcards such as allow all actions on all resources. Review unused rights regularly.', 'The sample evaluates a request against a small policy list.',
        `
policies = [("allow", "storage:read", "bucket/reports/*"), ("allow", "storage:write", "bucket/uploads/*"), ("deny", "storage:*", "bucket/reports/secret/*")]
import fnmatch
def permitted(action, resource):
    allowed = False
    for effect, a, r in policies:
        if fnmatch.fnmatch(action, a) and fnmatch.fnmatch(resource, r):
            if effect == "deny": return False
            allowed = True
    return allowed
print(permitted("storage:read", "bucket/reports/q1"), permitted("storage:read", "bucket/reports/secret/x"), permitted("storage:write", "bucket/reports/q1"))
`, ['Write a policy for a service that only reads one folder and test two forbidden requests.', 'Both forbidden requests are refused.'],
        [['How many of the three requests in the sample are permitted?', 1, 0, '1', 'Only the first read.'], ['What does a deny do against an allow?', 'It overrides the allow', 'It is ignored', 'It adds rights', 'An explicit deny wins.'], ['Why prefer roles over fixed keys?', 'Credentials are short lived', 'Keys are shorter', 'Roles cost less', 'A leak is useful for a short time only.']],
        { tools: ['python'], skills: ['IAM', 'Least privilege'], example: 'A build server holds a key with administrator rights, and a leak of the key gives an attacker the whole account. A role limited to one folder would have limited the damage.', resources: { 'azure-docs': 'Read about identity and roles', trivy: 'Scan for misconfigurations' }, replaces: ['cloud-computing-m3'] }),
      m('data-protection', 'Encryption, keys and logging', 'Data must be protected at rest and in transit, and logs must show who did what.', ['Explain encryption at rest and in transit', 'Describe key management', 'Turn on audit logging'], { 'Encryption at rest': 'Data is stored in encrypted form.', 'Encryption in transit': 'Data is encrypted while it travels.', 'Audit log': 'A record of who performed which action.' },
        'Use TLS for all traffic and encryption at rest with keys that a key service manages and rotates. Keep keys separate from the data and limit who can use them. Turn on audit logs for the account and ship them to a store that administrators cannot easily change, because during an incident you need to see what happened.', 'The sample checks a configuration list for gaps.',
        `
resources = [{"name": "uploads", "encrypted": True, "public": False, "logging": True}, {"name": "backups", "encrypted": False, "public": False, "logging": True}, {"name": "site", "encrypted": True, "public": True, "logging": False}]
for r in resources:
    issues = [k for k, bad in (("not encrypted", not r["encrypted"]), ("public", r["public"] and r["name"] != "site"), ("no logging", not r["logging"])) if bad]
    print(r["name"], issues or "ok")
`, ['Write a checklist of ten settings for a storage bucket and run it on a test bucket.', 'You fix at least one finding.'],
        [['A checklist has ten items and seven pass. How many findings are there?', 3, 0, '10 - 7', 'Ten minus seven.'], ['Why keep keys separate from data?', 'Stolen data stays unreadable', 'It is faster', 'Keys are large', 'The attacker needs both.'], ['Why ship logs to a protected store?', 'Attackers cannot erase their traces', 'Logs are secret', 'It is cheaper', 'Trustworthy records matter in an incident.']],
        { tools: ['python'], skills: ['Encryption', 'Audit logging'], example: 'A public storage bucket exposes backups for months, and an automatic check for public access would have flagged it on day one.', resources: { trivy: 'Scan infrastructure code and images', 'google-sre-emergency': 'Read about incident response' } }),
      m('network-security-lb', 'Network security and load balancing', 'Traffic should reach only what must be public, and a load balancer is the usual single front door.', ['Explain security groups and default deny', 'Place tiers in public and private subnets', 'Describe health checks on a load balancer'], { 'Security group': 'A set of rules that allow traffic to a resource.', 'Public subnet': 'A subnet with a route to the internet.', 'Health check': 'A regular test that a target can serve requests.' },
        'Put the load balancer in a public subnet and keep application servers and databases in private subnets. Allow only the ports that are needed and only from the tier before, for example the database accepts traffic only from the application tier. The load balancer checks each target and sends traffic only to healthy ones, and terminates the encrypted connection.', 'The sample checks rules against a tier plan.',
        `
rules = [("internet", "lb", 443), ("lb", "app", 8080), ("app", "db", 5432), ("internet", "db", 5432)]
allowed_paths = {("internet", "lb"), ("lb", "app"), ("app", "db")}
print([r for r in rules if (r[0], r[1]) not in allowed_paths], "break the tier plan")
`, ['Write the allowed paths for your own three tiers and check a rule list against them.', 'The database has no path from the internet.'],
        [['Four rules exist and one breaks the plan. How many follow it?', 3, 0, '4 - 1', 'Four minus one.'], ['Where should a database live?', 'In a private subnet', 'In a public subnet', 'On the load balancer', 'It should not be reachable from the internet.'], ['What does a health check do?', 'Removes failing targets from rotation', 'Encrypts traffic', 'Creates backups', 'The balancer sends traffic to healthy targets only.']],
        { tools: ['python'], skills: ['Network security', 'Load balancing'], example: 'A database port is open to the world for a test and stays open for a year. A rule that allows only the application tier would have closed it.', resources: { cnp3: 'Read about network layers', 'azure-docs': 'See virtual network concepts' } }),
    ]),
    lvl('You can write infrastructure as code, run containers and react to events.', [
      m('infrastructure-as-code', 'Infrastructure as code', 'Writing infrastructure as files makes it repeatable, reviewable and testable, and a plan shows changes before they happen.', ['Describe infrastructure in declarative code', 'Read a plan', 'Manage state and drift'], { 'Declarative': 'You describe the target and the tool finds the steps.', 'Plan': 'A preview of what a change will create, update or delete.', 'Drift': 'Differences between the code and the real infrastructure.' },
        'Tools such as Terraform and OpenTofu describe resources in files, compare them with the recorded state and print a plan before changing anything. Review the plan like code: look for deletions and replacements. Keep state in a shared, locked place, never store secrets in the code and detect drift by running the plan regularly. The example below is shown and not run.', 'The configuration below describes a storage bucket and a budget variable.',
        nr('hcl', `
variable "env" { type = string }

resource "storage_bucket" "logs" {
  name          = "app-logs-\${var.env}"
  force_destroy = false
  versioning    = true
  lifecycle_rule {
    age_days = 90
    action   = "archive"
  }
}
`), ['Write a plan description of what would change if you renamed a resource and explain the risk.', 'You see that a rename can replace and delete.'],
        [['A plan shows 2 to create, 1 to change and 1 to destroy. How many actions are there?', 4, 0, '2 + 1 + 1', 'Add the numbers.'], ['Why read the plan before applying?', 'It shows deletions and replacements', 'It speeds up apply', 'It hides cost', 'Surprises are visible first.'], ['What is drift?', 'Real infrastructure differs from the code', 'Fast growth', 'A slow network', 'Manual changes cause it.']],
        { tools: ['vscode', 'git'], skills: ['Infrastructure as code', 'Plan review'], example: 'A team recreates a whole test environment from code in twenty minutes after a mistake, where manual setup took days.', resources: { 'terraform-docs': 'Read the language and state guides', 'opentofu-docs': 'See the open source alternative' }, replaces: ['cloud-computing-m4'] }),
      m('containers-orchestration', 'Containers and orchestration', 'Containers package a service, and an orchestrator keeps the right number of them running.', ['Describe an image and a deployment', 'Explain desired state and self-healing', 'Set resource requests and limits'], { 'Orchestrator': 'A system that runs and heals many containers.', 'Desired state': 'The description of what should be running.', 'Resource limit': 'The most CPU or memory a container may use.' },
        'You tell the orchestrator that three copies of an image should run, and it starts them, replaces any that fail and spreads them over machines. Requests tell it how much a container needs to be placed, and limits stop one container from starving others. Rolling updates replace copies one by one, so the service stays available.', 'The sample simulates self-healing toward a desired count.',
        `
desired = 3; running = 3
events = ["crash", "crash", "heal", "heal", "heal"]
for e in events:
    running += -1 if e == "crash" else 0
    if running < desired: running += 1 if e == "heal" else 0
    print(e, "-> running", running)
`, ['Write the desired state of a service with three replicas and a rolling update.', 'It never has fewer than two copies serving.'],
        [['A deployment wants 3 copies and 1 crashes. How many does the orchestrator start?', 1, 0, '3 - 2', 'It replaces the missing one.'], ['Why set limits?', 'One container cannot starve the others', 'Limits speed up images', 'They are required to start', 'Shared machines need fair use.'], ['Why update with a rolling update?', 'The service stays available', 'It is cheaper', 'It avoids testing', 'Copies are replaced one at a time.']],
        { tools: ['docker-desktop', 'vscode'], skills: ['Containers', 'Orchestration'], example: 'A node fails at night, and the orchestrator restarts its containers on other nodes before anyone wakes up.', resources: { 'kubernetes-docs': 'Read the concepts', kind: 'Run a practice cluster locally', helm: 'See packaging of deployments' }, replaces: ['cloud-computing-m5'] }),
      m('serverless-events', 'Serverless functions and events', 'Functions react to events such as a file upload or a message, and design for retries and limits makes them reliable.', ['Describe an event-driven design', 'Handle duplicate events safely', 'Respect time and memory limits'], { 'Event': 'A message that something happened.', 'Idempotent handler': 'A handler that gives the same result when an event is delivered twice.', 'Timeout': 'The longest run time of a function.' },
        'A file upload can trigger a function that makes a thumbnail, with no server to run. Events are usually delivered at least once, so the handler must cope with duplicates, for example by recording the id of what it has processed. Functions have a time limit, so long work is split into steps or handed to a queue, and failed events go to a dead-letter queue for inspection.', 'The sample processes events with a duplicate and a failure.',
        `
done, dead, out = set(), [], []
events = [{"id": "e1", "n": 4}, {"id": "e2", "n": -1}, {"id": "e1", "n": 4}, {"id": "e3", "n": 9}]
for e in events:
    if e["id"] in done: continue
    try:
        if e["n"] < 0: raise ValueError("bad")
        out.append(e["n"] ** 2); done.add(e["id"])
    except ValueError: dead.append(e["id"])
print(out, "dead letters:", dead)
`, ['Describe the events, the handler and the dead-letter queue for a thumbnail service.', 'A repeated event creates only one thumbnail.'],
        [['Four events arrive, one is a duplicate and one fails. How many are processed successfully?', 2, 0, '4 - 1 - 1', 'Duplicates are skipped and failures go aside.'], ['Why must handlers be idempotent?', 'Events can be delivered more than once', 'Handlers are slow', 'Events are secret', 'Duplicates would repeat the effect.'], ['What is a dead-letter queue for?', 'Inspecting events that kept failing', 'Storing code', 'Making backups', 'Failed events are kept for a person to examine.']],
        { tools: ['python'], skills: ['Serverless', 'Event-driven design'], example: 'An image function is called twice for one upload and sends two emails. A processed-id record removes the duplicate.', resources: { localstack: 'Emulate cloud services locally', 'twelve-factor': 'Read about stateless processes' } }),
    ], [proj('iac-three-tier', 'A three-tier application defined as code with checks', 'Define a network, a compute tier and a database for a small application as code, validate it with a plan and a scanner, and document the cost and recovery.', 'Employers look for exactly this combination of design and code.', ['Infrastructure as code', 'IAM', 'Security checks'], ['vscode', 'git'],
      ['Draw the design: Three tiers, two zones, and the data flow.', 'Write the code: Network, compute and database as files with variables.', 'Add least privilege: A role per tier with only the needed actions.', 'Scan and plan: Run a scanner and read the plan for risky changes.', 'Estimate cost: Add a table and a budget with alerts.', 'Clean up: Write the steps to destroy all resources and test them locally.'], ['The repository', 'The plan output', 'The cost table', 'The cleanup notes'], 'A reviewer can read the plan and the scan result, and the destroy steps leave nothing running.',
      [['Code is clear and parameterised', 25, 'Variables, no secrets.'], ['Least privilege is applied', 25, 'Roles per tier.'], ['Scan and plan are reviewed', 25, 'Findings handled.'], ['Cost and cleanup are defined', 25, 'No surprise bill.']], ['Secrets in code', 'Forgetting to destroy resources'], ['Add a second environment'], 'Publish the repository without account details.', 'Explain one risky line in your plan.', 'A code editor, a scanner and optionally an emulator.')]),
    lvl('You can scale a service, watch it and keep its cost under control.', [
      m('scaling-availability', 'Scaling and availability', 'A service scales by adding copies, and its availability is a number that you can compute and promise.', ['Compute availability of serial and parallel parts', 'Convert availability to downtime', 'Explain horizontal scaling and load balancing'], { 'Availability': 'The share of time a service works.', 'Load balancer': 'A component that spreads requests over copies.', 'Error budget': 'The amount of failure that a target allows.' },
        'Parts in a chain multiply their availability, and parallel copies fail only when all fail. A target of 99.9 percent allows about 43 minutes of downtime in a month, and 99.99 percent allows about 4. A load balancer spreads traffic and removes unhealthy copies, and horizontal scaling adds copies when load grows. Each extra nine costs much more.', 'The sample computes availability and downtime.',
        `
chain = 0.999 * 0.999 * 0.9995
pair = 1 - (1 - 0.99) ** 2
print("chain:", round(chain * 100, 3), "% | two copies of 99%:", round(pair * 100, 2), "%")
for a in (0.99, 0.999, 0.9999): print(a, "->", round((1 - a) * 30 * 24 * 60, 1), "min per month")
`, ['Compute the availability of a design with a load balancer, two application copies and one database.', 'The database limits the result.'],
        [['A service has an availability of 99.9 percent. How many minutes of downtime are allowed in a 30-day month (1 decimal)?', 43.2, 0.1, '0.001 * 30 * 24 * 60', 'One part in a thousand of the minutes.'], ['Two independent copies each have 99 percent. What is the combined availability in percent?', 99.99, 0.001, '(1 - 0.01 ** 2) * 100', 'Both must fail at once.'], ['What does a load balancer do?', 'Spreads requests and removes unhealthy copies', 'Stores files', 'Encrypts data', 'It routes only to healthy targets.']],
        { tools: ['python'], skills: ['Availability', 'Scaling'], example: 'A team promises 99.99 percent but depends on a database with 99.9 percent, and the maths shows the promise cannot be kept.', resources: { 'google-sre-book': 'Read about service level objectives', 'system-design': 'Study scaling patterns' } }),
      m('monitoring-observability', 'Monitoring and observability', 'You cannot run what you cannot see, so metrics, logs and traces with alerts on user impact are part of the design.', ['Name the golden signals', 'Write an alert on user impact', 'Compute a burn rate'], { 'Metric': 'A number measured over time.', 'Trace': 'The path of one request through services.', 'Burn rate': 'How fast the error budget is used.' },
        'Watch latency, traffic, errors and saturation. Alert when users are affected, for example when the error rate exceeds the target for several minutes, not on every spike. The burn rate compares the current error rate with the allowed rate: a burn rate of 10 means the monthly budget will be gone in three days. Traces show which service slows a request.', 'The sample computes a burn rate.',
        `
slo = 0.999; allowed = 1 - slo
errors, requests = 90, 30000
rate = errors / requests
print("error rate:", rate, "| burn rate:", round(rate / allowed, 1), "-> budget gone in", round(30 / (rate / allowed), 1), "days")
`, ['Write two alerts for a service of yours and the numbers at which they fire.', 'Both tie to what users feel.'],
        [['An error rate of 0.003 against an allowed 0.001 gives which burn rate?', 3, 0, '0.003 / 0.001', 'Current rate over allowed rate.'], ['What does a burn rate of 3 mean for a 30-day budget?', 'It is gone in about 10 days', 'It lasts 90 days', 'Nothing', 'Thirty divided by three.'], ['Why alert on user impact?', 'Other alerts create noise', 'It is simpler', 'Servers cannot be measured', 'Alerts must lead to action.']],
        { tools: ['python', 'docker-desktop'], skills: ['Monitoring', 'SLOs'], example: 'A slow database affects one in twenty requests. A latency alert on the 95th percentile fires while averages still look fine.', resources: { 'prometheus-docs': 'Learn metrics and alerting', opentelemetry: 'See traces and logs', 'google-sre-workbook': 'Read about alerting on SLOs' } }),
      m('cost-budgets-alerts', 'Cost monitoring, budgets and alerts', 'A cloud bill can grow quietly, so budgets, alerts and a habit of cleaning up are part of every project.', ['Set a budget with alert thresholds', 'Find the biggest cost drivers', 'Plan cleanup of experiments'], { 'Budget': 'A spending limit with alerts.', 'Cost driver': 'A resource or usage that causes a large share of the bill.', 'Forecast': 'An estimate of the month end spending from the pace so far.' },
        'Set a budget before you create anything, with alerts at 50, 80 and 100 percent of it, and send them to a person who reads them. Look at the bill by service and by tag to find the drivers, and delete test resources after every session. A forecast multiplies the spending so far by the days in the month divided by the days elapsed, and it helps to find a surprise early.', 'The sample forecasts the month end bill.',
        `
spent, day, days = 42.0, 9, 30
forecast = spent / day * days
budget = 100
print("forecast:", round(forecast, 2), "| of budget:", round(forecast / budget * 100), "%", "-> ALERT" if forecast > budget * 0.8 else "")
`, ['Set up a budget with three thresholds for a test account, or write them as a plan if you have no account.', 'Alerts go to a mailbox that you read.'],
        [['42 spent in 9 days. What is the forecast for 30 days?', 140, 0, '42 / 9 * 30', 'Daily pace times 30.'], ['When should you set a budget?', 'Before creating resources', 'After the first bill', 'Never', 'Alerts protect from the start.'], ['What should you do after a practice session?', 'Delete the resources', 'Leave them on', 'Increase the budget', 'Idle resources cost money.']],
        { tools: ['python'], skills: ['Cost control', 'Budgets'], example: 'A student leaves a large database running over a holiday, and a budget alert at 50 percent would have caught it on day two.', resources: { finops: 'Read the principles of cost management', localstack: 'Practise locally at no cost' } }),
    ], [proj('serverless-monitored', 'A serverless and container service with monitoring, a budget and a load test', 'Run a small service as a container and as a function locally or in a free tier, add metrics and an alert, and compare cost and speed.', 'It shows that you can choose and operate more than one style.', ['Containers', 'Serverless', 'Monitoring', 'Cost'], ['docker-desktop', 'python'],
      ['Build the service: One small API with a health route.', 'Package it twice: As a container and as a function handler.', 'Add metrics: Request count, errors and latency.', 'Load test: Apply load and record the 95th percentile for both.', 'Compare cost: Compute the monthly cost of each at three traffic levels.', 'Write the decision: Which style for which traffic, with numbers.'], ['The code', 'The metrics', 'The comparison table', 'The decision note'], 'The table shows where the cost lines cross and the alert fires in a test.',
      [['Both styles work', 25, 'Local or free tier.'], ['Metrics and alert are useful', 25, 'User impact.'], ['Comparison is quantitative', 30, 'Cost and latency.'], ['Decision is honest', 20, 'Assumptions named.']], ['Comparing without the same load', 'Leaving resources running'], ['Add tracing'], 'Publish the repository and table.', 'Explain at what traffic you would switch styles.', 'Docker, Python and a load tool.')]),
    lvl('You can design for failure, review architectures and govern cost and security at scale.', [
      m('disaster-recovery', 'Disaster recovery: RPO and RTO', 'A recovery plan is only real when its targets are numbers and it has been tested.', ['Define RPO and RTO', 'Choose a recovery strategy for a target', 'Test a recovery'], { 'RPO': 'Recovery point objective: the most data you can lose, measured in time.', 'RTO': 'Recovery time objective: the longest time to restore service.', 'Failover': 'Switching to a standby system.' },
        'If backups run every hour, you may lose up to an hour of data, so the RPO is one hour. If restoring takes three hours, the RTO is three hours. Strategies range from backup and restore, cheap and slow, through a standby that is kept warm, to active copies in two regions, costly and fast. Pick the cheapest strategy that meets the targets and test it on a schedule.', 'The sample checks strategies against targets.',
        `
strategies = {"backup and restore": (24, 8, 1), "warm standby": (1, 0.5, 3), "active in two regions": (0.01, 0.05, 6)}   # RPO h, RTO h, relative cost
need_rpo, need_rto = 2, 1
ok = {k: v[2] for k, v in strategies.items() if v[0] <= need_rpo and v[1] <= need_rto}
print("meet the targets:", ok, "-> cheapest:", min(ok, key=ok.get))
`, ['Set an RPO and RTO for a system of yours and run a restore test, timing it.', 'The measured time is compared with the target.'],
        [['Backups run every 4 hours. What is the worst-case RPO in hours?', 4, 0, '4', 'Data since the last backup can be lost.'], ['What does RTO measure?', 'The time to restore service', 'The size of the backup', 'The price', 'It is the allowed outage.'], ['Which strategy is usually cheapest?', 'Backup and restore', 'Active in two regions', 'Warm standby', 'It has the slowest recovery.']],
        { tools: ['python'], skills: ['Disaster recovery', 'Resilience'], example: 'A company finds in a test that restoring takes nine hours, while the promise was two, and changes its design before a real incident.', resources: { 'google-sre-book': 'Read the chapters on reliability', 'system-design': 'See replication and failover' } }),
      m('architecture-review-finops', 'Architecture reviews and cost governance', 'Reviews catch weak designs early, and cost governance keeps spending visible and owned.', ['Review a design against pillars', 'Tag resources and allocate cost', 'Find savings from usage data'], { 'Architecture review': 'A structured examination of a design against quality goals.', 'Tag': 'A label on a resource such as team or project.', 'Rightsizing': 'Matching resource size to real use.' },
        'A review asks about reliability, security, performance, cost and operations for each part of the design, and records risks with owners. Tag every resource with owner and project so that a bill can be split and unknown items can be traced. Rightsizing compares the size of a machine with its real use, and a machine at 8 percent CPU is a candidate for a smaller size.', 'The sample finds rightsizing candidates.',
        `
fleet = {"web-1": (2, 55), "web-2": (2, 48), "batch-1": (8, 6), "db-1": (4, 62), "test-1": (4, 3)}   # vCPU, average CPU %
for n, (cpu, use) in fleet.items(): print(n, cpu, "vCPU", use, "%", "-> smaller size?" if use < 15 else "")
saving = sum(c * 0.03 * 730 * 0.5 for n, (c, u) in fleet.items() if u < 15)
print("estimated saving per month:", round(saving, 2))
`, ['Review a design of yours with five questions and record two risks with owners.', 'Each risk has a date to be handled.'],
        [['Machines at 6 percent and 3 percent CPU are candidates. How many machines in the fleet are?', 2, 0, '2', 'batch-1 and test-1.'], ['Why tag resources?', 'To trace and split costs', 'To make them faster', 'To encrypt them', 'Unlabelled spending has no owner.'], ['What does rightsizing do?', 'Matches size to real use', 'Doubles capacity', 'Removes backups', 'It reduces waste.']],
        { tools: ['python'], skills: ['Architecture review', 'FinOps'], example: 'A monthly report by tag shows that test environments cost more than production, and a shutdown schedule saves a quarter of the bill.', resources: { finops: 'Read the framework principles', 'system-design': 'Use the primer as a review guide' } }),
      m('migration-hybrid-sustainability', 'Migration, hybrid cloud and sustainability', 'Moving existing systems is mostly a planning problem, and some workloads stay on premises for good reasons.', ['Name migration strategies', 'Explain hybrid and data gravity', 'Consider energy and region choice'], { 'Rehost': 'Moving a system as it is.', 'Refactor': 'Changing a system to use cloud services.', 'Data gravity': 'The way large data attracts the services that use it.' },
        'Rehosting is the fastest and keeps the old design, refactoring costs more and gains more, and retiring a system avoids the move altogether. Hybrid setups keep some data on premises for law or latency and connect it securely. Moving terabytes takes time: 10 terabytes over a 1 gigabit link needs more than a day at best. Regions and efficient sizing also affect energy use.', 'The sample estimates data transfer time.',
        `
tb = 10; link_gbps = 1; efficiency = 0.7
hours = tb * 8 * 1000 / link_gbps / efficiency / 3600
print("transfer time:", round(hours, 1), "hours =", round(hours / 24, 1), "days")
`, ['Classify five systems of an organisation as retire, rehost or refactor with a reason each.', 'At least one is retired.'],
        [['10 TB is how many gigabits (1 TB = 8,000 gigabits)?', 80000, 0, '10 * 8000', 'Terabytes times 8,000.'], ['Which strategy keeps the old design?', 'Rehost', 'Refactor', 'Retire', 'It moves the system as it is.'], ['Why keep some data on premises?', 'Law or latency may require it', 'It is always cheaper', 'Clouds cannot store data', 'Rules and physics differ by case.']],
        { tools: ['python'], skills: ['Migration', 'Hybrid cloud'], example: 'A company retires three unused systems before the move and cuts the migration scope by a fifth.', resources: { 'google-sre-book': 'Read about change management', 'azure-docs': 'See migration guides of one provider' } }),
    ], [proj('resilient-architecture', 'A resilient, reviewed architecture with a recovery test and cost governance', 'Design a system with an availability target, an RPO and RTO, a review record and cost tags, and test a recovery of a local copy.', 'It is the architect-level capstone.', ['Resilience', 'Architecture review', 'Cost governance'], ['python', 'docker-desktop'],
      ['State the targets: Write availability, RPO, RTO and a budget.', 'Design the system: Draw it with zones, replicas and backups.', 'Compute the numbers: Availability of the design and the cost per month.', 'Run a recovery test: Restore a local database from backup and time it.', 'Review the design: Record five risks with owners and dates.', 'Write the decision record: Why this design and what it gives up.'], ['The design', 'The calculations', 'The recovery test', 'The review record'], 'The measured recovery time is compared with the target and the review record has owners.',
      [['Targets are numbers', 20, 'Availability, RPO, RTO.'], ['Design meets the targets', 30, 'Calculated.'], ['Recovery is tested', 25, 'Measured time.'], ['Review is real', 25, 'Risks with owners.']], ['Targets without tests', 'Ignoring the cost of resilience'], ['Add a second region on paper'], 'Publish the design and the test notes.', 'Explain why your design is not more resilient.', 'Python, Docker and a diagram tool.')]),
  ],
};
