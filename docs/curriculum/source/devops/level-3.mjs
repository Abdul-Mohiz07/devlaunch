export default {
  goal: 'Create servers and a small cluster from files, run a service on it that repairs itself, and notice trouble from its measurements.',
  modules: [
    {
      key: 'infrastructure-as-code',
      title: 'Describe infrastructure in files and read the plan',
      why: 'A server that somebody clicked together exists once, and a server in a file can be reviewed, repeated and built again after a disaster.',
      hours: 9,
      after: ['compose'],
      objectives: ['Describe resources in a declarative file', 'Explain how a plan is calculated from file, state and reality', 'Protect the state file', 'Find the dangerous line in a long plan'],
      topics: ['Declarative files', 'Providers and resources', 'Plan and apply', 'State', 'Drift', 'Replacement'],
      terms: {
        'Infrastructure as code': 'Servers, networks and databases are described in text files, and a tool creates them.',
        'Declarative': 'You describe the result that you want, and not the steps to it.',
        'Provider': 'A plug-in that knows how to talk to one platform, for example a cloud or Docker.',
        'Resource': 'One thing that the tool manages, such as a server or a network.',
        'State': 'The file in which the tool remembers which real thing belongs to which line.',
        'Drift': 'A difference between the files and reality, usually after a change by hand.',
        'Module': 'A group of resources with inputs that you can use several times.',
      },
      lesson: [
        ['Server 3 is different', [
          'Three web servers were set up by hand, by two people, over one year. Server 3 loses connections, and nobody knows why. Somebody once changed a setting there at night. This is drift, and with clicked servers you cannot even see it.',
          'With infrastructure as code you write the wanted result into a file and keep it in Git. Terraform and its open relative OpenTofu read the file, compare it with reality and make only the missing changes. A pull request then shows who wants a new server and why. The commands here are for OpenTofu, "tofu". Terraform uses the same words.',
        ]],
        ['A file that you can run at home', [
          'You need no cloud account to learn this. The provider in the sample creates containers on your own PC. The variable is a map with two names and ports, and "for_each" makes one container for each entry. The container refers to the image, so the tool knows that the image comes first.',
          'Three commands do the work. "tofu init" downloads the provider, "tofu plan" shows what would happen, and "tofu apply" does it after your yes. Add a third entry to the map, and the next plan contains exactly one new container.',
        ], { lang: 'hcl', code: `
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}
variable "ports" {
  type    = map(number)
  default = { blue = 8081, green = 8082 }
}
resource "docker_image" "web" {
  name = "nginx:1.28"
}
resource "docker_container" "web" {
  for_each = var.ports
  name     = "web-\${each.key}"
  image    = docker_image.web.image_id
  ports {
    internal = 80
    external = each.value
  }
}
` }],
        ['How a plan is made', [
          'A plan is a comparison. This small program does it for three resources. The network is equal, so nothing happens. The server has another size, which the platform can change in place. The disk should move to another zone. That is impossible for an existing disk, so it is deleted and created again. The old address is no longer in the file and disappears.',
          'Note the word "replace". For a web server it is harmless. For a disk with data it is a catastrophe.',
        ], { lang: 'python', code: `
wanted = {"network": {"range": "10.0.0.0/16"}, "server": {"size": "large", "zone": "a"},
          "disk": {"gb": 100, "zone": "b"}}
real = {"network": {"range": "10.0.0.0/16"}, "server": {"size": "small", "zone": "a"},
        "disk": {"gb": 100, "zone": "a"}, "old_address": {"ip": "203.0.113.7"}}
fixed = {"zone", "range"}                    # cannot be changed on a living resource
for name in sorted(wanted.keys() | real.keys()):
    if name not in real:
        print("+  create ", name)
    elif name not in wanted:
        print("-  delete ", name)
    elif wanted[name] != real[name]:
        keys = {k for k in wanted[name] if wanted[name][k] != real[name][k]}
        print("-/+ replace" if keys & fixed else "~  change ", name, sorted(keys))
` }],
        ['The state is the memory', [
          'How does the tool know that "server" in your file is machine i-0ab3 in the cloud? It writes the pair into the state file. Lose the state, and it wants to create everything a second time. The state can also contain passwords in plain text, so it never belongs into Git.',
          'A team keeps it in a shared store with versions, encryption and a lock. The lock matters: if two people apply at the same time, both work with an old memory. Split large systems into several states, for example network, database and application. Then a mistake in one cannot delete the others.',
        ]],
        ['Read the plan from the end', [
          'The last line gives the balance. Here somebody only renamed a database, and the plan wants to destroy 1. Search for "destroy" and "must be replaced" first, and look at the line with "forces replacement". It names the guilty attribute.',
          'Add "prevent_destroy = true" in a lifecycle block to everything that holds data. The tool then refuses such a plan. Let the pipeline print the plan into each pull request, and apply exactly this saved plan after the approval.',
        ], { lang: 'text', code: `
  # aws_db_instance.orders must be replaced
-/+ resource "aws_db_instance" "orders" {
      ~ db_name           = "shop" -> "orders" # forces replacement
        instance_class    = "db.t4g.medium"
    }

Plan: 1 to add, 0 to change, 1 to destroy.
` }],
      ],
      example: 'A reviewer reads "1 to destroy" in a pull request with the title "small rename". The database of the orders would have been empty after lunch.',
      resources: {
        'opentofu-docs': 'Read the introduction, then the pages about resources, state and the plan command.',
      },
      exercises: [
        ['Run the sample file with OpenTofu. Add a third port, look at the plan, and apply it.', 'The plan says "1 to add, 0 to change, 0 to destroy".', 'Docker must be running. Start with an empty folder.'],
        ['Delete one container by hand with "docker rm -f" and run "tofu plan" again.', 'The plan wants to create exactly this container. You have seen drift and its repair.'],
        ['Rename the resource "web" in your file to "shop" and look at the plan. Then add a "moved" block and plan again.', 'Without the block everything would be destroyed and created. With it, the plan reports no such change.', 'Look up "refactoring" in the documentation.'],
      ],
      tools: ['docker-desktop', 'git', 'vscode'],
      otherTools: ['OpenTofu or Terraform', 'LocalStack'],
      skills: ['Infrastructure as code', 'Plan review', 'State handling'],
      quiz: [
        { q: 'A plan ends with "2 to add, 1 to change, 2 to destroy", although you only wanted to change a tag. What do you do?', a: ['Stop and search the plan for the attribute that forces the replacement', 'Apply it, because adding 2 and destroying 2 leaves the same number', 'Delete the state file, so that the tool starts from zero'], why: 'Two resources would be built again. For servers this may be fine, for databases it deletes data. Without the state, the tool would try to create everything twice.' },
        { q: 'Why does a team keep the state in a shared store with a lock?', a: ['So that two people cannot change the same infrastructure at the same time with an old state', 'So that plans are calculated on a fast server and not on the slow PC of a single engineer', 'So that everybody can correct wrong entries by hand'], why: 'Both would start from the same memory, and the second write would overwrite the first. Editing by hand is the last resort and not the purpose.' },
        { q: 'Somebody opened a port by hand in the cloud console. The file does not contain it. What does the next plan show for this resource?', a: ['A change that closes the port again', 'No change, because the port was opened outside the tool', 'An error, because the tool detects a foreign user'], why: 'The tool reads the real settings and compares them with the file. The file wins, so a lasting change must go into the file.' },
        { q: 'A map with 4 regions is used in "for_each" for a module with 3 servers and 1 network. How many resources does the plan create?', n: 16, calc: '4 * (3 + 1)', why: 'Each region gets the complete module: 4 x (3 + 1) = 16. One wrong entry in a map can therefore cost a lot of money.' },
        { q: 'Which part of this setup may safely go into a public Git repository?', a: ['The files with resources and variable names', 'The state file, because it only contains numbers of machines', 'The file with the values for the production passwords'], why: 'The state can contain passwords and addresses in plain text. Resource files are meant to be read, as long as no secret value stands in them.' },
      ],
      projects: ['rebuild-server'],
      completion: ['You destroyed your practice setup and built it again from the files', 'You find the forced replacement in a plan within a minute', 'You scored at least 70% in the assessment'],
      bridge: 'The machines exist now, but they are empty, and somebody has to install and set up the same things on all of them.',
      replaces: ['devops-m5'],
    },
    {
      key: 'configuration-management',
      title: 'Set up forty servers with one playbook',
      why: 'Many companies run machines that will never become containers, and these need the same settings today, tomorrow and after an update.',
      hours: 8,
      after: ['infrastructure-as-code'],
      objectives: ['Write a playbook with tasks, a template and a handler', 'Predict which tasks report "changed" in a second run', 'Roll a change out in groups and calculate its duration', 'Choose between image, infrastructure tool and configuration tool'],
      topics: ['Inventory', 'Playbooks', 'Templates', 'Handlers', 'Rolling changes', 'Check mode'],
      terms: {
        'Ansible': 'A tool that sets up machines over SSH, without a program installed on them beforehand except Python.',
        'Inventory': 'The list of machines, sorted into groups such as web and db.',
        'Playbook': 'A YAML file that says which tasks run on which group.',
        'Task': 'One wanted property, for example "this package is installed".',
        'Template': 'A text file with gaps that are filled with values for each machine.',
        'Handler': 'A task that runs only when another task changed something.',
        'Role': 'A folder with tasks, templates and defaults for one purpose, made to be reused.',
      },
      lesson: [
        ['Forty logins are no plan', [
          'A setting must change on 40 servers. By hand, you need four hours, and server 27 gets a typing error. With a loop in Bash you are quicker, but you do not know what happens if server 12 is already changed or does not answer.',
          'Ansible connects over SSH from your PC or from a pipeline. The inventory lists the machines in groups. A playbook describes their wanted state. Ansible reports for each machine and each task whether it was "ok", "changed" or "failed".',
        ]],
        ['A playbook, read slowly', [
          'The play works on the group "web" and uses root rights through "become". It installs NGINX, writes a file from a template, and makes sure that the service runs. "state: present" is a result, not an action, so a second run installs nothing.',
          'The handler reloads NGINX only if the file has changed. All handlers run at the end of the play. One thing is still missing here: a task that runs "nginx -t" after the template. It tests the new configuration and stops the play before a broken file is loaded.',
        ], { lang: 'yaml', code: `
- name: Set up the web servers
  hosts: web
  become: true
  serial: 5
  max_fail_percentage: 0
  tasks:
    - name: Install NGINX
      ansible.builtin.apt: { name: nginx, state: present, update_cache: true }
    - name: Write the proxy settings
      ansible.builtin.template:
        src: shop.conf.j2
        dest: /etc/nginx/conf.d/shop.conf
        mode: "0644"
      notify: Reload NGINX
    - name: Start NGINX now and at boot
      ansible.builtin.service: { name: nginx, state: started, enabled: true }
  handlers:
    - name: Reload NGINX
      ansible.builtin.service: { name: nginx, state: reloaded }
` }],
        ['Why the second run is quiet', [
          'Each module first looks, and acts only if something differs. The sample does this for one file on two servers. In the first run web2 has an old value and is changed. In the second run both are "ok".',
          'This silence is a test. If a task reports "changed" at each run, it is not idempotent. Often it is a "shell" task, about which Ansible knows nothing. Use a proper module, or tell the task with "creates" or "changed_when" how to recognize its result.',
        ], { lang: 'python', code: `
files = {"web1": "workers=8", "web2": "workers=2"}
def ensure(host, wanted):
    if files[host] == wanted:
        return "ok"
    files[host] = wanted
    return "changed"
for run in (1, 2):
    results = {host: ensure(host, "workers=8") for host in sorted(files)}
    reload = [h for h, r in results.items() if r == "changed"]
    print(f"run {run}: {results}, handler runs on {reload}")
` }],
        ['One template, many machines', [
          'Templates use the language Jinja2, and the sample uses the same library. The text in double braces is replaced, and the loop writes one line per server. When a third API server joins the inventory, the proxies learn about it at the next run.',
          'Values can come from group files, host files and the command line, and later sources win over earlier ones. Keep them in as few places as possible. Otherwise you search half an hour for the origin of a number.',
        ], { lang: 'python', code: `
from jinja2 import Template
template = Template("""upstream api {
{%- for host in hosts %}
    server {{ host.ip }}:{{ port }} max_fails={{ host.fails | default(3) }};
{%- endfor %}
}""")
hosts = [{"ip": "10.0.1.11"}, {"ip": "10.0.1.12", "fails": 1}]
print(template.render(hosts=hosts, port=8000))
` }],
        ['Roll out in groups', [
          'If all 40 servers restart together, the shop is off. "serial: 5" works on five at a time, and "max_fail_percentage: 0" stops after the first group with a failure. With 3 minutes per group, 8 groups need 24 minutes, and 35 of 40 servers always work.',
          'Try a change first with "--check --diff", which shows differences without writing, and then with "--limit web1". As a rule of thumb: OpenTofu creates machines, Ansible sets them up, and containers carry the application. The more you put into images, the shorter your playbooks become.',
        ]],
      ],
      example: 'A security update for SSH must reach 120 machines on the same day. The playbook has one task and runs in groups of ten. The report shows 119 machines changed, and one that had been switched off for months without anybody noticing.',
      resources: {
        'ansible-docs': 'Read the getting started part up to the first playbook, and then the page about check mode and about rolling updates.',
      },
      exercises: [
        ['Create two virtual machines, write an inventory, and run the playbook of this lesson with your own template.', 'The first run reports changes, and the second one reports "changed=0" for both machines.', 'Ansible does not run directly on Windows as the controlling side. Use WSL for this.'],
        ['Change a setting by hand on one machine. Run the playbook with "--check --diff", then without.', 'The first command shows the difference and changes nothing. The second one repairs it.'],
        ['Put a mistake into the template and add a task that tests the configuration before the reload.', 'The playbook stops with an error, and the website still answers with the old settings.', '"nginx -t" returns a code that is not 0 for a broken configuration.'],
      ],
      tools: ['virtualbox', 'git', 'python'],
      otherTools: ['Ansible', 'Jinja2'],
      skills: ['Ansible', 'Configuration management', 'Rolling changes'],
      quiz: [
        { q: 'A playbook works on 60 servers with "serial: 12", and each group takes 4 minutes. How many minutes does the rollout take?', n: 20, calc: 'ceil(60 / 12) * 4', unit: 'min', why: '60 / 12 = 5 groups, and 5 x 4 = 20 minutes. During this time at least 48 servers keep working.' },
        { q: 'A task reports "changed" in every run, although nothing differs. What is the usual reason?', a: ['It runs a shell command, and Ansible cannot see whether it was needed', 'The machine is too slow, so Ansible assumes a change', 'The inventory contains the machine in two groups'], why: 'Modules such as apt compare before they act. For a free command you must say how to recognize the finished state.' },
        { q: 'The template did not change, but NGINX must be reloaded because a colleague edited a file by hand. Does the handler run?', a: ['No, because no task of this play reported a change', 'Yes, because handlers run at the end of every play', 'Yes, because Ansible watches all files of the service'], why: 'A handler needs a notification from a changed task. If the colleague edited the managed file itself, the template task would restore it and then notify the handler.' },
        { q: 'You are unsure what a playbook will do on production. What is the safest first step?', a: ['Run it with --check --diff and --limit for a single server', 'Run it on all servers at night, when nobody is working on them', 'Set "serial: 1" and watch the first ten servers'], why: 'Check mode writes nothing and shows the differences. With "serial: 1" the first server is changed for real.' },
        { q: 'A company runs its applications in containers. What is left for Ansible?', a: ['The host itself, for example users, updates, the container engine and monitoring agents', 'Copying the source code into each running container after every merge into the main branch', 'Nothing at all, since containers replace every kind of setup'], why: 'Somebody must still prepare the machines below. Files that are copied into a running container are lost at the next start.' },
      ],
      projects: ['rebuild-server'],
      completion: ['Your second run reports no change', 'A broken template cannot stop your web server', 'You scored at least 70% in the assessment'],
      bridge: 'Servers and settings are reproducible, but you still decide by hand which container runs where, and a cluster takes over this decision.',
      replaces: [],
    },
    {
      key: 'kubernetes-workloads',
      title: 'Let Kubernetes keep your containers running',
      why: 'When a machine dies at night, a cluster starts your service on another one before anybody has found the phone.',
      hours: 10,
      after: ['configuration-management'],
      objectives: ['Explain the control loop behind Kubernetes', 'Write a Deployment and a Service', 'Find out why a pod does not start', 'Calculate how many pods run during an update'],
      topics: ['Control loop', 'Pods and Deployments', 'Services and labels', 'Pod faults', 'Rolling update'],
      terms: {
        'Cluster': 'Several machines that work together as one place for containers.',
        'Node': 'One machine of the cluster.',
        'Pod': 'The smallest unit in Kubernetes: one container, or a few that belong closely together.',
        'Deployment': 'An object that keeps a wanted number of equal pods running and updates them.',
        'Service': 'A fixed name and address in front of a changing group of pods.',
        'Label': 'A pair of name and value on an object, by which others select it.',
        'Manifest': 'The YAML file that describes an object for the cluster.',
      },
      lesson: [
        ['A loop that never finishes', [
          'You do not tell Kubernetes to start a container. You tell it that three pods of version 1.4.2 should exist. Controllers compare this wish with reality again and again and act on the difference.',
          'The sample plays three rounds. First one pod is missing, because its node died. Then somebody raises the wish to 4. In the last round everything is right, and nothing happens. The same loop handles a crash, a larger number and a new version. Nobody has to write a rule for each case.',
        ], { lang: 'python', code: `
pods, serial = ["shop-1", "shop-2"], 3        # shop-3 died with its node
def reconcile(wanted):
    global serial
    actions = []
    while len(pods) < wanted:
        serial += 1
        pods.append(f"shop-{serial}")
        actions.append(f"start shop-{serial}")
    while len(pods) > wanted:
        actions.append(f"stop {pods.pop()}")
    return actions or "nothing to do"
print("wanted 3:", reconcile(3))
print("wanted 4:", reconcile(4))
print("wanted 4:", reconcile(4))
` }],
        ['Two manifests for one web service', [
          'The Deployment describes the pods under "template" and asks for three of them. The Service gives them one name. In the same namespace, other pods simply call http://shop. Traffic goes to one of the ready pods.',
          'Pods get new names and addresses all the time, so never write a pod address into a setting. "kubectl apply -f shop.yaml" sends the file, and "kubectl get pods" shows the result. For practice, "kind create cluster" builds a complete cluster inside Docker on your PC.',
        ], { lang: 'yaml', code: `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 3
  selector:
    matchLabels: { app: shop }
  template:
    metadata:
      labels: { app: shop }
    spec:
      containers:
        - name: shop
          image: registry.example/shop:1.4.2
          ports: [{ containerPort: 8000 }]
          envFrom: [{ configMapRef: { name: shop-settings } }]
---
apiVersion: v1
kind: Service
metadata:
  name: shop
spec:
  selector: { app: shop }
  ports: [{ port: 80, targetPort: 8000 }]
` }],
        ['Labels are the glue', [
          'The Service does not know the Deployment. It only looks for pods with the label app=shop. If the selector says "app: shop" and the pods say "app: shop-api", the Service has no targets. Everything looks healthy, and every call fails.',
          '"kubectl get endpointslices" shows the addresses behind a Service. An empty list has two usual reasons: the labels do not match, or no pod is ready. This check takes ten seconds and saves long searches in the network.',
        ]],
        ['Read the state of a pod', [
          '"Pending" means that no node fits, for example because memory is missing. "ImagePullBackOff" points to a wrong image name or a missing login. "CrashLoopBackOff" means that the program starts and dies, and the cluster waits longer each time.',
          'The search always goes the same way. "kubectl describe pod" shows the events, which help in the first two cases. "kubectl logs --previous" shows the last words of the crashed container. Here a setting is missing, and the program says so.',
        ], { lang: 'text', code: `
$ kubectl get pods
NAME                    READY   STATUS             RESTARTS      AGE
shop-6d4b9c7f5d-2xk8p   0/1     CrashLoopBackOff   5 (48s ago)   4m
shop-6d4b9c7f5d-9rq4m   0/1     CrashLoopBackOff   5 (51s ago)   4m
$ kubectl logs shop-6d4b9c7f5d-2xk8p --previous
DB_HOST is missing
` }],
        ['An update without a gap', [
          'A new image tag starts a rolling update. Two limits control it, both 25% by default. "maxSurge" says how many extra pods may exist and is rounded up. "maxUnavailable" says how many may be missing and is rounded down.',
          'With 3 pods, one extra pod may start, and none may be missing. With 10 pods, the number stays between 8 and 13. So your nodes need room for the extra ones, and for a while two versions answer side by side. "kubectl rollout undo deployment/shop" goes back.',
        ], { lang: 'python', code: `
from math import ceil, floor
for replicas in (3, 4, 10):
    surge = ceil(replicas * 0.25)
    missing = floor(replicas * 0.25)
    print(f"{replicas:2} pods: at least {replicas - missing} ready,"
          f" at most {replicas + surge} in total")
` }],
      ],
      example: 'A node loses its power supply at 02:10. Kubernetes marks it as not ready, and after some minutes it starts the lost pods elsewhere. The team reads about it at breakfast.',
      resources: {
        'kubernetes-docs': 'Do the tutorial on the basics, then read the concept pages on Deployments and Services.',
        'kind': 'Follow the quick start and learn how to load your own image into the practice cluster.',
      },
      exercises: [
        ['Create a cluster with kind and run your own image with three copies. Delete one pod and watch.', 'A pod with a new name appears within seconds, and the number returns to 3.', 'Use "kind load docker-image" and "kubectl get pods --watch".'],
        ['Break the label in the Service on purpose. Find the fault only with kubectl.', 'You can show the empty list of addresses and explain it.'],
        ['Produce the states Pending, ImagePullBackOff and CrashLoopBackOff, one after the other. Write down the event or log line that gives the reason.', 'You have three lines that a colleague could understand without the cluster.', 'A request for 1,000 GB of memory leads to Pending.'],
        ['Update your image to a new version while a loop calls the service ten times per second. Count the failed calls.', 'You have a number. If it is not 0, keep it, because the next module explains the reason.'],
      ],
      tools: ['docker-desktop', 'git', 'vscode'],
      otherTools: ['kind', 'kubectl'],
      skills: ['Kubernetes', 'YAML manifests', 'Pod diagnosis'],
      quiz: [
        { q: 'A Deployment has 8 replicas and the default limits for updates. How many pods can exist at most during an update?', n: 10, calc: '8 + ceil(8 * 0.25)', why: '25% of 8 is 2 extra pods, so 10. At the same time at least 6 must be available.' },
        { q: 'You delete a pod of a Deployment by hand. What happens?', a: ['The controller notices that one is missing and starts a new pod', 'The Deployment lowers its wanted number by one, because you decided so', 'The pod comes back with the same name and the same local files'], why: 'The wish is still the old number. The new pod has another name and starts from the image, without the local files of the old one.' },
        { q: 'All pods are "Running", but calls to the Service fail. What do you look at first?', a: ['Whether the Service has any addresses behind it', 'Whether the image has the newest version', 'Whether the nodes have enough free disk space for the image'], why: 'A selector that does not match, or pods that are not ready, leave the Service empty. Full disks would show up as pods that do not start.' },
        { q: 'A pod is in ImagePullBackOff. Which command shows the reason?', a: ['kubectl describe pod, with the events at the end', 'kubectl logs --previous, with the last lines of the program', 'kubectl rollout undo, which reports the difference'], why: 'The program never started, so there is no log. The events contain the answer of the registry, for example "not found".' },
        { q: 'Why does the web program call http://shop and not the address of a pod?', a: ['Pods come and go with new addresses, while the name of the Service stays', 'Pod addresses can only be reached from outside the cluster', 'Names are resolved faster than addresses'], why: 'Each restart and each update creates new pods. The Service follows them through the label.' },
      ],
      projects: ['cluster-resilience'],
      completion: ['Your service runs in a cluster with three copies', 'You find the reason of a broken pod in under five minutes', 'You scored at least 70% in the assessment'],
      bridge: 'Kubernetes restarts what crashes, but it cannot know when your program is stuck, not ready or too greedy, unless you tell it.',
      replaces: ['devops-m5'],
    },
    {
      key: 'probes-and-limits',
      title: 'Tell the cluster what your service needs',
      why: 'Wrong health checks and missing limits turn small problems into complete failures, and they are among the commonest faults in clusters.',
      hours: 9,
      after: ['kubernetes-workloads'],
      objectives: ['Choose the right probe for starting, serving and hanging', 'Set requests and limits from measurements', 'Explain slow answers through a processor limit', 'Calculate the number of pods that an autoscaler wants'],
      topics: ['Startup, readiness and liveness', 'Requests and limits', 'CPU throttling', 'OOM kill', 'Scheduling', 'Autoscaling'],
      terms: {
        'Probe': 'A regular question of the cluster to a container: are you well?',
        'Readiness': 'The pod can take requests now.',
        'Liveness': 'The program is not stuck; if this fails, the container is restarted.',
        'Request': 'The amount of processor and memory that a pod reserves on its node.',
        'Limit': 'The amount that a container may use at most.',
        'Millicore': 'One thousandth of a processor core, so 500m is half a core.',
        'Autoscaler': 'A controller that changes the number of pods according to a measurement.',
      },
      lesson: [
        ['Three questions with three consequences', [
          'The readiness probe decides about traffic. If it fails, the pod gets no requests, but keeps running. The liveness probe decides about life: after three failures the container is restarted. The startup probe holds both back until a slow program has started, here up to 30 x 2 = 60 seconds.',
          'The classic mistake is a liveness probe that asks the database. The database is slow for 30 seconds, all pods fail the check, and the cluster restarts all of them. A small problem has become a complete failure. /livez must only prove that the process itself answers.',
        ], { lang: 'yaml', code: `
containers:
  - name: shop
    image: registry.example/shop:1.4.2
    startupProbe:
      httpGet: { path: /livez, port: 8000 }
      periodSeconds: 2
      failureThreshold: 30
    readinessProbe:
      httpGet: { path: /readyz, port: 8000 }
      periodSeconds: 5
      failureThreshold: 2
    livenessProbe:
      httpGet: { path: /livez, port: 8000 }
      periodSeconds: 10
      failureThreshold: 3
    resources:
      requests: { cpu: 250m, memory: 256Mi }
      limits: { memory: 384Mi }
` }],
        ['Say no before you leave', [
          'This Go program shows what the pod should do at a stop. As long as it works, /readyz answers 200. After SIGTERM it answers 503, but it still finishes running requests.',
          'One gap remains. Removing the pod from the Service takes a moment, and new requests can arrive after SIGTERM. So a program should keep accepting for a few seconds before it closes. This explains most of the failed calls that you counted during the update in the last module. By default, Kubernetes waits 30 seconds before it uses SIGKILL.',
        ], { lang: 'go', code: `
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
)

var stopping atomic.Bool

func readyz(w http.ResponseWriter, r *http.Request) {
	if stopping.Load() {
		http.Error(w, "stopping", http.StatusServiceUnavailable)
		return
	}
	fmt.Fprintln(w, "ready")
}

func main() {
	server := httptest.NewServer(http.HandlerFunc(readyz))
	defer server.Close()
	for _, state := range []bool{false, true} {
		stopping.Store(state) // a real program sets this on SIGTERM
		answer, err := http.Get(server.URL)
		if err != nil {
			panic(err)
		}
		answer.Body.Close()
		fmt.Println("stopping:", state, "-> status", answer.StatusCode)
	}
}
` }],
        ['Two limits, two characters', [
          'Too much memory is deadly: the container is killed with the reason OOMKilled and code 137. Too much processor time only slows it down. Linux counts in periods of 100 ms. A limit of 500m allows 50 ms per period, and then the container has to wait for the next one.',
          'A request needs 120 ms of processor time in one thread. With the limit of 500m it is ready after 220 ms, and with 200m only after 520 ms. The average load looks low, and yet everything is slow. Therefore many teams set a memory limit for each container, but a processor request without a limit.',
        ], { lang: 'python', code: `
def finish_ms(work_ms, limit_millicores, period=100):
    quota = limit_millicores / 1000 * period    # ms of work allowed per period
    now = 0
    while work_ms > quota:
        work_ms -= quota
        now += period
    return now + work_ms
for limit in (1000, 500, 200):
    print(f"limit {limit:4}m: 120 ms of work take {finish_ms(120, limit):.0f} ms")
` }],
        ['Requests are seats, not people', [
          'The scheduler looks only at requests. A node offers 3,800m after the share of the system. Pods with a request of 500m fit 7 times, and the eighth stays "Pending". This happens even if the real use is only 60m per pod and the node is almost idle.',
          'So measure for a week. A good start is a processor request near the usual use at busy times. For memory, take the highest value plus a reserve of about 20%. Requests that are too high cost real money, because you pay for the empty seats.',
        ]],
        ['How many copies are enough?', [
          'The Horizontal Pod Autoscaler uses one formula: current pods x measured value / target value, rounded up. The percentages refer to the request, so without a request it cannot work. With 4 pods at 90% and a target of 60%, it wants 6.',
          'It ignores differences below 10%. It reacts after a delay, so it does not catch a jump within seconds. Keep a reserve for this. And check that your database can take the connections of the largest allowed number.',
        ], { lang: 'python', code: `
from math import ceil
def wanted(pods, value, target, tolerance=0.1):
    ratio = value / target
    return pods if abs(ratio - 1) <= tolerance else ceil(pods * ratio)
for pods, value in ((4, 90), (6, 63), (6, 25)):
    print(f"{pods} pods at {value}% (target 60%): {wanted(pods, value, 60)} pods")
` }],
      ],
      example: 'Answers take 900 ms although the processors are 20% busy. The graph of throttled periods explains it: each request runs into a limit of 200m. The team removes the limit, and the time drops to 180 ms.',
      resources: {
        'kubernetes-docs': 'Read the task pages about probes and about resources for containers, and the page about horizontal autoscaling.',
      },
      exercises: [
        ['Add all three probes to your service. Give it a hidden address that makes it hang, and watch the restart.', '"kubectl describe pod" shows the failed probe, and the restart counter rises by 1.', 'With periodSeconds 10 and failureThreshold 3, the restart needs about 30 seconds.'],
        ['Repeat the update test of the last module with a readiness probe and a clean stop. Count the failed calls again.', 'The number is 0, or clearly smaller than before.', 'A preStop hook with a sleep of 5 seconds closes the remaining gap.'],
        ['Set a memory limit of 100 Mi and let the program use 200 MB.', 'The last state shows OOMKilled with exit code 137.'],
        ['Calculate for your own pods how many fit on a node with 2 cores and 4 GB, once by processor and once by memory.', 'The smaller number counts, and you can say which resource is the bottleneck.'],
      ],
      tools: ['docker-desktop', 'python'],
      otherTools: ['kind', 'kubectl', 'Go'],
      skills: ['Health checks', 'Resource planning', 'Autoscaling'],
      quiz: [
        { q: 'Five pods run at 84% of their processor request, and the target is 60%. How many pods does the autoscaler want?', n: 7, calc: 'ceil(5 * 84 / 60)', why: '5 x 84 / 60 = 7.0. Afterwards each pod carries about 60% again.' },
        { q: 'A container has a limit of 250m and must do 90 ms of work in one thread, with periods of 100 ms. After how many ms is it finished?', n: 315, calc: '3 * 100 + (90 - 3 * 25)', unit: 'ms', why: 'It may work 25 ms per period. After three periods 75 ms are done. The last 15 ms run at the start of the fourth period: 300 + 15 = 315 ms.' },
        { q: 'The payment partner is down, and all pods of the shop restart again and again. What is probably wrong?', a: ['The liveness probe also checks the partner, although a restart cannot help there', 'The memory limit is too low, because waiting requests need no memory', 'The number of replicas is too small for the traffic'], why: 'Liveness must depend only on the process itself. Other parts of the shop could have worked without the partner.' },
        { q: 'Nodes are 15% busy, but new pods stay "Pending" with "Insufficient cpu". What do you do?', a: ['Compare requests with the measured use and lower the requests', 'Buy a faster processor for each node', 'Raise the limits of all pods, so that they get more processor time'], why: 'The scheduler counts reserved amounts and not real use. Limits play no role in its decision.' },
        { q: 'Which probe should fail while a pod loads its cache for 20 seconds after an update?', a: ['The readiness probe, so that no requests arrive yet', 'The liveness probe, so that the pod is started again', 'None, because users should see that something is happening'], why: 'The pod is healthy, but not ready. A restart would throw the half-filled cache away and start from zero.' },
      ],
      projects: ['cluster-resilience'],
      completion: ['An update of your service loses no request', 'Your requests come from measurements and not from an example on the internet', 'You scored at least 70% in the assessment'],
      bridge: 'You have used words such as "measured use" several times, and now you build the system that delivers these measurements.',
      replaces: ['devops-m5'],
    },
    {
      key: 'metrics-and-alerts',
      title: 'Measure a service and call people only when it matters',
      why: 'Without measurements you learn about a failure from a customer, and with too many alarms you learn to ignore them.',
      hours: 9,
      after: ['probes-and-limits'],
      objectives: ['Choose between counter, gauge and histogram', 'Calculate a rate from a counter that starts again', 'Read a percentile from buckets', 'Write an alert about a symptom, with a duration and instructions'],
      topics: ['Metric types', 'Rates', 'Histograms and percentiles', 'Alert rules', 'Labels and cost'],
      terms: {
        'Metric': 'A number that is measured again and again, with a name and labels.',
        'Prometheus': 'A program that collects metrics from services every few seconds and stores them.',
        'Counter': 'A metric that only rises, for example the number of requests.',
        'Gauge': 'A metric that rises and falls, for example the used memory.',
        'Histogram': 'A metric that counts how many values fell below fixed borders.',
        'Percentile': 'The border below which a given share of the values lies; p95 covers 95%.',
        'Time series': 'One metric with one exact combination of labels, followed over time.',
      },
      lesson: [
        ['What a service should tell you', [
          'Prometheus visits each service, usually every 15 to 60 seconds, and reads the page /metrics. It is plain text. Each line has a name, labels in braces and a number. A counter ends with "_total" by custom and only rises.',
          'Start with four signals for each service: traffic, errors, duration, and how full its resources are. They answer almost every first question at night. The sample shows two of them. The shop has served 9,000 good and 45 failed payments since its last start.',
        ], { lang: 'text', code: `
# HELP http_requests_total Requests served since the start
# TYPE http_requests_total counter
http_requests_total{route="/pay",code="200"} 9000
http_requests_total{route="/pay",code="500"} 45
# TYPE process_resident_memory_bytes gauge
process_resident_memory_bytes 2.14e+08
` }],
        ['A counter is only useful as a rate', [
          'The value 9,045 says nothing. You want requests per second. The function "rate" in PromQL, the query language of Prometheus, calculates it: "rate(http_requests_total[5m])". It takes the increase and divides it by the time.',
          'One detail makes it clever. After a restart the counter begins at 0. The sample has such a restart between minute 2 and 3. Last minus first gives a negative number. If you treat a fall as a new start, you get the right 8.1 requests per second.',
        ], { lang: 'python', code: `
samples = [(0, 1000), (60, 1600), (120, 2200), (180, 150), (240, 750)]
increase = 0
for (_, before), (_, now) in zip(samples, samples[1:]):
    increase += now - before if now >= before else now    # a fall means a restart
seconds = samples[-1][0] - samples[0][0]
print("last minus first:", (samples[-1][1] - samples[0][1]) / seconds, "per second")
print("with the restart:", increase / seconds, "per second")
` }],
        ['The average hides the angry customers', [
          'A histogram counts how many requests were faster than each border. Of 1,000 requests, 900 needed at most 0.25 s, and 960 at most 0.5 s. The 950th must lie between these two. Prometheus assumes that the values are spread evenly there, and so does the program.',
          'The average is 0.14 s and looks great. But p95 is 0.46 s, so 5% of the requests take longer. A user whose page needs 20 requests meets at least one slow request in 64% of the cases. Place borders close to your target, because the estimate is only as fine as the buckets.',
        ], { lang: 'python', code: `
buckets = [(0.1, 700), (0.25, 900), (0.5, 960), (1.0, 990), (2.5, 1000)]
total, total_seconds = 1000, 142.0
def quantile(q):
    rank, low, below = q * total, 0.0, 0
    for high, count in buckets:
        if count >= rank:
            return low + (high - low) * (rank - below) / (count - below)
        low, below = high, count
print(f"average {total_seconds / total:.3f} s")
for q in (0.5, 0.95, 0.99):
    print(f"p{q * 100:.0f} {quantile(q):.3f} s")
` }],
        ['Wake somebody for a symptom', [
          'Ask of each alarm: does a user feel it, and must a person act now? "Processor at 90%" fails both. The server may simply be well used. "More than 2% of payments fail" passes.',
          'The rule divides the rate of failed requests by the rate of all requests. "for: 5m" means that the condition must hold for five minutes, so a short hiccup wakes nobody. The runbook link leads to the first steps. Everything that can wait until the morning becomes a ticket instead of a call.',
        ], { lang: 'yaml', code: `
groups:
  - name: shop
    rules:
      - alert: PaymentsFail
        expr: |
          sum(rate(http_requests_total{route="/pay",code=~"5.."}[5m]))
            / sum(rate(http_requests_total{route="/pay"}[5m])) > 0.02
        for: 5m
        labels: { severity: page }
        annotations:
          summary: "More than 2% of payments fail"
          runbook: https://wiki.example/runbooks/payments-fail
` }],
        ['Every label multiplies', [
          'Prometheus stores one time series for each combination of labels. With 5 methods, 40 routes, 8 codes and 30 pods you get up to 48,000 series. That is fine for one server.',
          'Now somebody adds the user number as a label, with 10,000 users. The product is 480 million, and the memory of Prometheus is full within minutes. Labels are for a small, known set of values. A user number, an order number or a full address with parameters belongs into a log line.',
        ]],
      ],
      example: 'A team deletes 61 of its 80 alarms after counting them for a month, because nobody had ever acted on them. In the next failure, the one important message is no longer buried between the others.',
      resources: {
        'prometheus-docs': 'Read the pages about metric types, about histograms and about alerting practice.',
      },
      exercises: [
        ['Add a counter and a histogram for requests to your service with a Prometheus client library. Let Prometheus collect them.', 'The page /metrics shows both, and "rate(http_requests_total[1m])" follows your test traffic.', 'The Prometheus server runs as a container. Add it to your Compose file.'],
        ['Build a dashboard with one row per signal: traffic, errors, p95 and memory. No more than eight graphs.', 'A colleague can say in ten seconds whether the service is well.'],
        ['Write an alert for your service, cause the problem, and measure the time until it fires.', 'The time is a little more than the value of "for", and the alert disappears after the repair.'],
      ],
      tools: ['docker-desktop', 'python'],
      otherTools: ['Prometheus', 'Grafana', 'Alertmanager'],
      skills: ['Prometheus', 'Alert design', 'Percentiles'],
      quiz: [
        { q: 'A counter shows 5,000 at the start, 5,900 after 5 minutes, and there was no restart. What is the rate per second?', n: 3, calc: '(5900 - 5000) / 300', unit: 'per second', why: '900 requests in 300 seconds are 3 per second.' },
        { q: 'A metric has the labels route (25 values), code (6 values) and pod (12 values). How many time series can it create?', n: 1800, calc: '25 * 6 * 12', why: '25 x 6 x 12 = 1,800. A new label with 100 values would make 180,000 of them.' },
        { q: 'A histogram has 800 requests up to 0.2 s and 1,000 up to 0.4 s, and 1,000 in total. What does Prometheus estimate for p90, in seconds?', n: 0.3, tol: 0.001, unit: 's', calc: '0.2 + 0.2 * (900 - 800) / (1000 - 800)', why: 'The 900th value lies halfway between 800 and 1,000, so halfway between 0.2 and 0.4 s.' },
        { q: 'Which alarm should wake a person at night?', a: ['4% of the orders have failed for ten minutes', 'One of six nodes uses 92% of its processor', 'A pod was restarted once at 01:40, and the service kept answering'], why: 'Customers lose orders, and waiting makes it worse. High use and a single restart are what the cluster is built for.' },
        { q: 'The average answer time is fine, but support gets complaints about slowness. What do you look at?', a: ['The 95th and 99th percentile, split by route', 'The average over a longer period, for example a month', 'The number of requests per second, because more traffic means more complaints'], why: 'A few very slow requests vanish in the average. Percentiles show them, and the route shows where they are.' },
      ],
      projects: ['cluster-resilience'],
      completion: ['One dashboard shows the four signals of your service', 'You have at least one tested alert with a runbook', 'You scored at least 70% in the assessment'],
      bridge: 'You can run and watch one service, and with ten services in three environments the same YAML files begin to multiply.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'rebuild-server', title: 'Destroy your servers and rebuild them with two commands', hours: 20,
      problem: 'Many teams say that their infrastructure is in code, and few have ever tried to rebuild it. You describe three machines with a load balancer in files, destroy everything, and rebuild it against the clock.',
      useCase: 'This is how a company moves to another provider, creates a second environment, or recovers from an attack.',
      skills: ['Infrastructure as code', 'Configuration management', 'Reproducible setups'], tools: ['git', 'docker-desktop', 'virtualbox', 'vscode'], otherTools: ['OpenTofu', 'Ansible'],
      materials: 'A PC with 16 GB of memory. Create three machines as virtual machines, or as containers with an SSH server if memory is short. LocalStack can stand in for cloud services. A real cloud account is not needed. If you use one, set a budget alarm first and destroy everything after each session.',
      requires: ['infrastructure-as-code', 'configuration-management'],
      steps: [
        ['Draw the target', 'Draw one load balancer and two application servers, with networks, ports and who may talk to whom. Only the load balancer is reachable from outside.'],
        ['Create the machines', 'Describe network and machines in OpenTofu with variables for number and size. Changing one number from 2 to 3 must add exactly one server.'],
        ['Hand over the addresses', 'Let OpenTofu write the inventory for Ansible. No address may be typed by hand anywhere.'],
        ['Set up the machines', 'Write a role for the base (users, updates, time, firewall), one for the load balancer and one for the application. A second run must report 0 changes.'],
        ['Destroy and rebuild', 'Destroy everything and rebuild it three times. Measure from the first command to the first correct answer of the service. Remove each manual step that you find.'],
        ['Simulate drift', 'Change three things by hand: a port, a package and a setting. Show for each one which tool notices it and which does not.'],
        ['Roll out a change', 'Change a setting on the application servers one after the other, while a loop sends 10 requests per second. Count the failures.'],
        ['Review a dangerous plan', 'Write a change that would replace a server with data. Show the plan, protect the resource, and show that the tool now refuses.'],
      ],
      deliverables: ['A repository with OpenTofu files, Ansible roles and a README', 'A table with three rebuild times', 'A report on drift: three changes and who noticed them', 'The dangerous plan with your comments'],
      expected: 'Two commands lead from nothing to a working service, typically in 5 to 15 minutes. The second Ansible run shows changed=0. The rolling change loses no more than a few requests, and you can explain each of them.',
      rubric: [
        ['Complete rebuild', 35, 'Three rebuilds with two commands each, without a manual step, and with measured times'],
        ['Idempotence', 20, 'A second run changes nothing on any machine'],
        ['Clean structure', 20, 'Variables instead of copies, no address typed by hand, no secret in Git'],
        ['Understanding of drift and plans', 25, 'The report says correctly which tool sees which change, and the dangerous plan is explained line by line'],
      ],
      mistakes: ['Repairing a machine by hand during the rebuild and forgetting to write it down. Then the next rebuild fails at the same place', 'Putting the state file into Git, although it can contain passwords', 'Starting Ansible before SSH answers. Wait for the port instead of using a fixed pause'],
      extensions: ['Build a second environment from the same files with other variables', 'Replace the application role by a container and compare the length of the playbooks'],
      documentation: 'The README contains the two commands, the drawing, the variables, and the time of your last rebuild with its date.',
      portfolio: 'Show a recording of the rebuild at higher speed, with the clock visible.',
      interview: 'Explain what still had to be done by hand in the first rebuild, and why a second environment is now cheap.',
      safety: 'If you use a real cloud, forgotten machines cost money every hour. Destroy everything after each session and check the bill page.',
    },
    {
      key: 'cluster-resilience', title: 'Attack your own cluster and count the lost requests', hours: 22,
      problem: 'Everybody says that Kubernetes repairs itself. You run a service on a practice cluster with constant traffic, cause eight failures, and measure what the users would have felt.',
      useCase: 'Reliability teams run such experiments before a large sale or a move, because assumptions about failures are often wrong.',
      skills: ['Kubernetes operation', 'Load tests', 'Metrics and alerts'], tools: ['docker-desktop', 'git', 'python'], otherTools: ['kind', 'kubectl', 'k6', 'Prometheus', 'Grafana'],
      materials: 'A cluster with kind: one control node and three worker nodes, which needs about 8 GB of memory. Your own service with a database. k6 creates the traffic, for example 20 requests per second for 10 minutes.',
      requires: ['kubernetes-workloads', 'probes-and-limits', 'metrics-and-alerts'],
      steps: [
        ['Build the starting point', 'Run three copies of the service, without probes and limits at first. Collect metrics and show traffic, errors and p95 on one page.'],
        ['Measure the healthy state', 'Send 20 requests per second for 10 minutes. Note error rate, p50, p95 and the use of processor and memory. This is your comparison.'],
        ['Write down your expectations', 'Plan eight failures and guess the lost requests for each: delete a pod, stop a node, restart the database, a faulty image, a memory leak, a hanging program, a rolling update, and double traffic.'],
        ['Cause them one by one', 'Run each failure under traffic. Note failed requests, seconds until recovery, and whether an alert fired. Let the system rest for 3 minutes in between.'],
        ['Improve the service', 'Add probes, requests, a memory limit, a clean stop, and a rule that keeps two copies during maintenance. Spread the copies over the nodes. One pull request per improvement.'],
        ['Repeat all eight', 'Run the same failures again and compare. At least five should be clearly better.'],
        ['Explain what stays', 'Describe the failures that still cost requests, what it would take to avoid them, and whether that is worth it for this service.'],
      ],
      deliverables: ['Manifests in a repository, with one pull request per improvement', 'A table with eight failures: expected, before, after', 'A dashboard and at least two tested alerts', 'Two pages with explanation and remaining risks'],
      expected: 'Before the changes, an update costs for example 60 of 12,000 requests, and a hanging program is never repaired. Afterwards the update costs 0, and the hanging pod is replaced after about 30 seconds. The single database remains the weakest point.',
      rubric: [
        ['Clean measurement', 30, 'Same traffic in every run, with failed requests and recovery time in numbers for all eight failures'],
        ['Effective improvements', 30, 'At least five failures are clearly better, and each improvement can be traced to a pull request'],
        ['Observation', 20, 'The dashboard shows each failure, and two alerts fired at the right time'],
        ['Judgement', 20, 'Remaining risks are named, with an effort and a reason for accepting or changing them'],
      ],
      mistakes: ['Running the load test from the same exhausted PC and blaming the cluster. Watch the use of your PC during the test', 'Changing five things at once. Then you do not know which one helped', 'Deleting a node object instead of stopping the node. With kind, stop its container with Docker to simulate a real failure'],
      extensions: ['Add network delays between service and database and find the point at which users notice them', 'Let a script choose the failure at random and see whether your alerts name the right cause'],
      documentation: 'Store the scripts for each failure next to the results, with versions of kind, Kubernetes and k6.',
      portfolio: 'Show the table "expected, before, after". The wrong guesses make it interesting.',
      interview: 'Tell which failure surprised you most, what the graph looked like, and which change had the largest effect.',
      safety: 'Attack only your own practice cluster. Load tests against systems of others can cause damage and can be illegal.',
    },
  ],
};
