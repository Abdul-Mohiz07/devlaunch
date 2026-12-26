export default {
  goal: 'Deliver to several environments from Git, protect the secrets, explain slow requests, and release at a speed that the users can bear.',
  modules: [
    {
      key: 'helm-and-gitops',
      title: 'Let the cluster follow a Git repository',
      why: 'With ten services in three environments, nobody can say any more what runs where, unless one repository gives the answer.',
      hours: 9,
      after: ['metrics-and-alerts'],
      objectives: ['Turn repeated manifests into a chart with values', 'Predict the result when several value files are combined', 'Explain why the cluster pulls changes instead of the pipeline pushing them', 'Promote and take back a version through Git'],
      topics: ['Helm charts', 'Values and overrides', 'GitOps', 'Self-healing', 'Promotion and rollback'],
      terms: {
        'Helm': 'A tool that creates Kubernetes manifests from templates and installs them as one unit.',
        'Chart': 'A Helm package with templates and default values.',
        'Values file': 'A YAML file with the settings for one environment.',
        'GitOps': 'A Git repository holds the wanted state, and a program in the cluster follows it.',
        'Argo CD': 'A program that compares a cluster with a Git repository and removes differences.',
        'Sync': 'Bringing the cluster to the state that is written in Git.',
        'Self-heal': 'Taking back changes that somebody made by hand in the cluster.',
      },
      lesson: [
        ['Three copies drift apart', [
          'The shop runs in test, staging and production. The manifests are the same except for the number of pods, the address and the memory. If you copy the files, somebody adds a probe to staging and forgets production.',
          'A Helm chart keeps the common part once and leaves gaps for the rest. The gaps are filled from values. "helm template shop ./chart -f values-production.yaml" prints the finished manifests without touching a cluster. Let the pipeline print this for every pull request, because reviewers understand the result better than the template.',
        ], { lang: 'text', code: `
# chart/templates/deployment.yaml (a part of it)
spec:
  replicas: {{ .Values.replicas }}
  template:
    spec:
      containers:
        - name: shop
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          resources:
            {{- toYaml .Values.resources | nindent 12 }}
` }],
        ['Which value wins?', [
          'Helm starts with values.yaml in the chart. Each file after "-f" is laid over it, and later files win. The program follows the same rules. Maps are joined key by key, so the memory request survives although production sets only the limit.',
          'Lists are different. They are replaced as a whole. The chart has two hosts, production names one, and the other is gone. Many people learn this from a missing address in production. Use maps with names where others should be able to change single entries.',
        ], { lang: 'python', code: `
def merge(base, over):
    result = dict(base)
    for key, value in over.items():
        both = isinstance(value, dict) and isinstance(result.get(key), dict)
        result[key] = merge(result[key], value) if both else value
    return result
chart = {"replicas": 1, "memory": {"request": "256Mi", "limit": "384Mi"},
         "hosts": ["shop.example", "www.shop.example"]}
production = {"replicas": 6, "memory": {"limit": "512Mi"}, "hosts": ["shop.example"]}
for key, value in merge(chart, production).items():
    print(key, "=", value)
` }],
        ['Pull instead of push', [
          'A pipeline that runs "kubectl apply" needs a key to production. Whoever takes over the pipeline owns the cluster. And if somebody changes the cluster by hand, the pipeline does not notice.',
          'GitOps turns the direction round. Argo CD runs in the cluster, reads the repository every few minutes and applies the differences. The pipeline needs no access to the cluster at all. "selfHeal" takes back manual changes, and "prune" deletes objects that disappeared from Git. Switch on "prune" only when you trust your repository.',
        ], { lang: 'yaml', code: `
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: shop-production
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://git.example/platform/deployments.git
    targetRevision: main
    path: shop
    helm:
      valueFiles: [values.yaml, values-production.yaml]
  destination:
    server: https://kubernetes.default.svc
    namespace: shop
  syncPolicy:
    automated: { prune: true, selfHeal: true }
` }],
        ['One line moves a version', [
          'Keep the source code and the deployment files in two repositories. The pipeline of the code builds the image shop:1.5.0. Then it opens a pull request in the second repository that changes one line, the image tag for staging. After the tests, another request changes the same line for production.',
          'To go back, revert this commit. The history answers three questions at once: what ran on Tuesday at 14:00, who approved it, and what changed. An auditor will ask exactly these.',
        ]],
        ['When two masters fight', [
          'Git says 3 pods. The autoscaler raises the number to 7 at noon. Argo CD sees a difference and sets it back to 3, and the autoscaler raises it again. Each value may have only one owner. Leave "replicas" out of the manifest when an autoscaler controls it.',
          'In an emergency somebody will change the cluster by hand, and self-healing takes it back within minutes. So practise the quick way through Git, or pause the automatic sync for this one application. Write into the runbook who may do this, and how it is switched on again.',
        ]],
      ],
      example: 'A cluster is damaged beyond repair. The team creates a new one, installs Argo CD and points it to the repository. Forty services come back in the right version without anybody searching for old commands.',
      resources: {
        'helm': 'Read the getting started part of the chart template guide, and the page about values files.',
        'argocd': 'Follow the getting started page with a practice cluster, then read about automated sync.',
      },
      exercises: [
        ['Turn the manifests of your service into a chart with value files for staging and production. Compare both results with "helm template" and "diff".', 'The diff shows only lines that you wanted to be different.'],
        ['Install Argo CD in your practice cluster and let it follow a repository. Scale the Deployment by hand to 5.', 'With self-heal the number returns to the value from Git, usually within seconds.', 'Your repository must be reachable from the cluster. A public practice repository is the simplest way.'],
        ['Promote a new version to production through a pull request, then take it back with a revert.', 'The history of the application in Argo CD shows three states, each with a commit.'],
      ],
      tools: ['git', 'docker-desktop', 'vscode'],
      otherTools: ['Helm', 'Argo CD', 'kind'],
      skills: ['Helm', 'GitOps', 'Environment promotion'],
      quiz: [
        { q: 'A chart has the list ports: [80, 443]. The file for production contains ports: [8443]. Which ports does production get?', a: ['Only 8443', '80, 443 and 8443', '8443 and 443, because the first entry is replaced'], why: 'Helm joins maps but replaces lists as a whole. If you need all three, the production file must name all three.' },
        { q: 'What is the main security gain when the cluster pulls its state from Git?', a: ['The pipeline needs no credentials for the cluster', 'The manifests are encrypted on their way to the cluster', 'Nobody can read the manifests except the cluster'], why: 'A stolen pipeline then cannot talk to the cluster directly. It could still propose a change, but there the review stands in the way.' },
        { q: 'An engineer fixes a fault with "kubectl edit" at night. Ten minutes later the fault is back. Why?', a: ['Self-healing restored the state from Git, which still contains the fault', 'Kubernetes forgets manual changes when a pod is restarted', 'The change was stored only on the PC of the engineer'], why: 'In GitOps the repository is the truth. The repair must go there, even at night. Without such a tool, a change by kubectl edit would last.' },
        { q: 'Fifteen services run in 4 environments, and each has 6 manifests as copied files. How many files must you edit to add one label to every manifest?', n: 360, calc: '15 * 4 * 6', why: '15 x 4 x 6 = 360. With one common chart it is a handful of templates, and nobody can forget one.' },
        { q: 'Argo CD and an autoscaler change the same number again and again. What is the clean solution?', a: ['Remove the number of replicas from Git, so that only the autoscaler decides', 'Let Argo CD check only once a day, so that the autoscaler wins most of the time', 'Set the number in Git to the highest value that the autoscaler may choose'], why: 'Two controllers with different wishes never come to rest. Checking less often only slows the fight down.' },
      ],
      projects: ['canary-delivery'],
      completion: ['You promoted and reverted a version without kubectl apply', 'You can predict the merged values of two files on paper', 'You scored at least 70% in the assessment'],
      bridge: 'Everything about your service is in Git now, except the one thing that must never be there in plain text.',
      replaces: ['devops-m5'],
    },
    {
      key: 'secrets',
      title: 'Handle passwords and keys that will leak one day',
      why: 'Stolen credentials open doors without any clever attack, and most of them were simply lying in a repository or a log.',
      hours: 8,
      after: ['helm-and-gitops'],
      objectives: ['Explain why deleting a secret from Git does not help', 'Replace stored keys by short-lived tokens', 'Change a password without an interruption', 'React in the right order when a secret has leaked'],
      topics: ['Leaks in history', 'Encoding and encryption', 'Short-lived tokens', 'Rotation', 'Reaction to a leak'],
      terms: {
        'Secret': 'Any value that opens a door: a password, a key or a token.',
        'Rotation': 'Replacing a secret by a new one and switching the old one off.',
        'Token': 'A digital ticket that proves who you are, often only for some minutes.',
        'OIDC': 'A standard with which one system confirms an identity to another one, without a shared password.',
        'Encryption at rest': 'Data is encrypted where it is stored.',
        'Least privilege': 'Everybody gets only the rights that are needed for the work.',
      },
      lesson: [
        ['Deleted, and still there', [
          'Somebody commits a file with a password, notices it, and removes it in the next commit. The folder looks clean. But Git keeps the history, and one command shows the line again. In a public repository, programs of strangers find such lines within minutes.',
          'So the order after a leak is fixed. First create a new secret and switch off the old one. Then check in the logs whether somebody used it. Cleaning the history comes last, because copies may exist everywhere.',
        ], { lang: 'bash', code: `
git init -q -b main shop && cd shop
git config user.name "Sana" && git config user.email "sana@example.com"
echo "code" > app.py && echo "DB_PASSWORD=example-4711" > .env
git add . && git commit -q -m "First version"
git rm -q .env && git commit -q -m "Remove the password"
echo "files now: $(ls -A | grep -v '^.git$')"
echo "found in the history:"
git log -p --all | grep '^+DB_'
` }],
        ['Encoded is not encrypted', [
          'A Kubernetes Secret looks unreadable. It is only base64, a way to write any bytes with ordinary letters, and everybody can turn it back. So a Secret manifest does not belong into Git as it is.',
          'Two ways are common. An external store such as Vault or a cloud service holds the value, and an operator copies it into the cluster. Or a tool such as SOPS or Sealed Secrets encrypts the file, and only the cluster has the key. In both cases, switch on encryption at rest for the cluster database, and limit who may read Secrets.',
        ], { lang: 'bash', code: `
secret=$(printf 'example-4711' | base64)
echo "in the manifest: $secret"
echo "read by anybody: $(printf '%s' "$secret" | base64 -d)"
` }],
        ['The best key is one that you do not have', [
          'A pipeline with a permanent cloud key is a treasure for thieves. With OIDC, the CI system gives each job a signed token that says which repository and branch it comes from. The cloud checks the signature and these facts, and lends rights for a short time, often for one hour or less.',
          'The program shows only the check of the facts. The first job runs on the main branch of the right repository. The second one comes from a branch, the third from a stranger. A common mistake is a rule that accepts any branch, or even any repository of the provider.',
        ], { lang: 'python', code: `
rule = {"aud": "cloud.example", "sub": "repo:shop/api:ref:refs/heads/main"}
jobs = [
    {"aud": "cloud.example", "sub": "repo:shop/api:ref:refs/heads/main"},
    {"aud": "cloud.example", "sub": "repo:shop/api:ref:refs/heads/test"},
    {"aud": "cloud.example", "sub": "repo:stranger/api:ref:refs/heads/main"},
]
for token in jobs:                    # the signature was checked before
    ok = all(token.get(name) == value for name, value in rule.items())
    print("15 minutes of access" if ok else "refused", "for", token["sub"])
` }],
        ['Change it while everything runs', [
          'If you replace the password in the database first, all clients with the old one fail. If you change the clients first, they fail too. The way out is an overlap in which both are valid.',
          'The sample counts failing clients at each step. With one valid password, up to 3 fail. With an overlap it is always 0. For databases this usually means two users, and you switch between them. A rotation that you have practised is also your fastest reaction to a leak.',
        ], { lang: 'python', code: `
def failing(plan):
    return [sum(client not in valid for client in clients) for valid, clients in plan]
sudden = [({"old"}, ["old"] * 3), ({"new"}, ["old"] * 3),
          ({"new"}, ["new", "old", "old"]), ({"new"}, ["new"] * 3)]
overlap = [({"old"}, ["old"] * 3), ({"old", "new"}, ["old"] * 3),
           ({"old", "new"}, ["new", "old", "old"]), ({"old", "new"}, ["new"] * 3),
           ({"new"}, ["new"] * 3)]
print("one password:", failing(sudden))
print("two in turn: ", failing(overlap))
` }],
        ['Find them before others do', [
          'Three nets catch most leaks. A check on your PC looks at each commit before it is made. The platform refuses a push with known key formats. A weekly job scans the whole history. Gitleaks and Trivy can do the first and the last.',
          'Logs are the forgotten place. A program that prints its complete settings at the start also prints the password. The same happens with "set -x" in a script. Look into the output of your own pipeline and search for a known part of a test secret.',
        ]],
      ],
      example: 'A cloud key in a public repository was used after 14 minutes to start expensive machines. Since then, the pipeline of this team has no key at all, only tokens that end after 15 minutes.',
      resources: {
        'kubernetes-docs': 'Read the page about Secrets and the good practices for them.',
        'github-docs': 'Look for the pages about OpenID Connect in Actions and about secret scanning.',
      },
      exercises: [
        ['Search all your repositories so far with a secret scanner, including the history. Replace everything that it finds.', 'A second scan finds nothing new, or you can explain each finding as a test value.'],
        ['Store a password for your cluster in encrypted form in Git, with SOPS or Sealed Secrets. Let the service use it.', 'The file in Git is unreadable, and the pod starts with the right value.', 'Keep the private key outside the repository, and write down where it is.'],
        ['Rotate the database password of your Compose project while a loop sends 5 requests per second.', 'The loop reports no failure.', 'Create a second database user with the same rights.'],
      ],
      tools: ['git', 'docker-desktop', 'python'],
      otherTools: ['Gitleaks', 'SOPS', 'Trivy'],
      skills: ['Secret management', 'Rotation', 'Workload identity'],
      quiz: [
        { q: 'A production key was pushed to a public repository two minutes ago. What is the first step?', a: ['Create a new key and switch the old one off', 'Rewrite the history and force the push', 'Make the repository private until the meeting on the next day'], why: 'Somebody may have copied it already. Only a dead key is harmless. Cleaning the history is tidy, but it protects nothing.' },
        { q: 'A colleague says: "The Secret manifest may go into Git, because its content is encrypted." What do you answer?', a: ['It is only base64, and anybody can turn it back with one command', 'That is true as long as the repository is private', 'That is true, because only the cluster knows the key for base64'], why: 'Base64 has no key at all. A private repository still has many readers and copies.' },
        { q: 'Which rule for the cloud role of a pipeline is the safest?', a: ['Only jobs from the main branch of this one repository', 'All jobs of the CI provider, since they are signed', 'All branches of the repository, so that tests can deploy too'], why: 'The signature proves only that the provider made the token. Strangers can use the same provider, and any branch can contain unreviewed code.' },
        { q: 'A stolen permanent key is noticed after 60 days on average. A token lives 30 minutes. By which factor does the token shorten the time in which a thief can use it?', n: 2880, calc: '60 * 24 * 60 / 30', why: '60 days are 86,400 minutes, and 86,400 / 30 = 2,880. The thief must also steal it at the right moment.' },
        { q: 'You rotate a database password. In which order do you work?', a: ['Allow the new one, switch the clients over, block the old one', 'Block the old one, allow the new one, switch the clients over', 'Switch the clients over, allow the new one, block the old one'], why: 'Only with an overlap is there never a client with an invalid password. Before blocking, check in the logs that nobody uses the old one.' },
      ],
      projects: ['canary-delivery', 'trusted-images'],
      completion: ['No repository of yours contains a valid secret, including the history', 'You rotated a password under traffic without a failure', 'You scored at least 70% in the assessment'],
      bridge: 'The service is protected and delivered, and when it becomes slow, you need to see inside a single request.',
      replaces: [],
    },
    {
      key: 'logs-and-traces',
      title: 'Follow one slow request through five services',
      why: 'A metric says that something is slow, but only a trace shows where, and only a log line says why.',
      hours: 9,
      after: ['secrets'],
      objectives: ['Write logs that a machine can search', 'Find the service that uses up the time in a trace', 'Explain how a trace crosses the border between two services', 'Calculate the amount of data and choose what to keep'],
      topics: ['Structured logs', 'Spans and traces', 'Context propagation', 'Sampling', 'From alarm to cause'],
      terms: {
        'Structured log': 'A log line with named fields, usually as JSON.',
        'Trace': 'The complete way of one request through all services.',
        'Span': 'One piece of work in a trace, with a start, an end and a parent.',
        'Trace ID': 'The number that all spans and log lines of one request share.',
        'Sampling': 'Keeping only a part of the traces.',
        'OpenTelemetry': 'An open standard with libraries for metrics, logs and traces.',
        'Observability': 'How well you can explain the inner state of a system from its data.',
      },
      lesson: [
        ['Write for a machine that searches', [
          'The line "payment failed for order 5521 after 3 tries" is nice to read and hard to count. Write the same facts as fields. Then a tool can filter and group without guessing.',
          'The sample asks: which partner causes the failures, and how slow is it? "jq" keeps only the errors, groups them and calculates the average. Bank B fails twice, with 3,050 ms each on average, close to a time limit of 3 seconds. Write one line per event, use the same names in all services, and never log passwords, card numbers or whole messages.',
        ], { lang: 'bash', code: `
cat > shop.log <<'END'
{"level":"info","event":"payment","bank":"A","ms":120,"trace":"a1"}
{"level":"error","event":"payment","bank":"B","ms":3050,"trace":"b2"}
{"level":"info","event":"payment","bank":"B","ms":180,"trace":"c3"}
{"level":"error","event":"payment","bank":"B","ms":3050,"trace":"d4"}
{"level":"error","event":"payment","bank":"A","ms":90,"trace":"e5"}
END
jq -s -r 'map(select(.level == "error")) | group_by(.bank)[]
  | "bank \\(.[0].bank): \\(length) failed, \\(map(.ms) | add / length) ms"' shop.log
` }],
        ['Who used up the time?', [
          'A trace consists of spans. Each span knows its parent. The checkout took 1,240 ms, but it mostly waited for others. So subtract the children from each span. What remains is its own time.',
          'The own times point to the database: 45 small queries of 20 ms, one after the other, make 900 ms. No single query is slow, so a list of slow queries would show nothing. This pattern is called N+1. One query that fetches all 45 prices at once solves it.',
        ], { lang: 'python', code: `
spans = [  # name, parent, milliseconds, how many of them
    ("checkout", None, 1240, 1), ("prices", "checkout", 980, 1),
    ("SELECT price", "prices", 20, 45), ("payment", "checkout", 210, 1),
]
own = {}
for name, _, ms, times in spans:
    children = sum(m * t for _, parent, m, t in spans if parent == name)
    own[name] = ms * times - children
for name, ms in sorted(own.items(), key=lambda pair: -pair[1]):
    print(f"{name:13}{ms:5} ms own time {ms / 1240:5.0%}")
` }],
        ['How the number crosses the border', [
          'The second service must know that its work belongs to the same request. The caller sends a header named "traceparent". It has four parts: a version, the trace ID with 32 signs, the ID of the calling span with 16 signs, and flags. The flag 01 means that this trace is recorded.',
          'The receiver keeps the trace ID, creates a new span ID, and passes both on. If one service in the middle drops the header, the trace breaks into two halves. Message queues are the usual place where this happens. OpenTelemetry libraries do this work for common frameworks.',
        ], { lang: 'python', code: `
incoming = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
version, trace, parent, flags = incoming.split("-")
new_span = "b7ad6b7169203331"                  # random in a real program
print("same trace: ", trace)
print("my parent:  ", parent)
print("recorded:   ", bool(int(flags, 16) & 1))
print("pass it on: ", "-".join([version, trace, new_span, flags]))
` }],
        ['You cannot keep everything', [
          'A service answers 800 requests per second and writes 6 lines of 400 bytes for each. That is 1.92 MB per second, or 166 GB per day. At 30 days of storage you hold 5 TB, and hardly anybody reads it.',
          'Decide by use. Keep errors and slow requests completely, and 5% of the normal ones. A collector can decide at the end of a trace, when it knows the result. This is called tail sampling. Debug lines stay for 3 days, and records that the law requires go to a separate place with their own rules.',
        ]],
        ['The way from the alarm to the cause', [
          'Use the three kinds of data in one direction. The metric shows when it started and which route suffers. A trace from this time shows the service that uses the time. Its trace ID leads to the log lines with the reason.',
          'Prepare this way while nothing is burning. Put the trace ID into each log line, and links from the dashboard to the traces. Then a search takes five minutes instead of an hour of guessing in five different windows.',
        ]],
      ],
      example: 'The checkout is slow only for large companies. A trace shows 1,200 queries for one order, because each item is loaded alone. The test data had never contained an order with more than three items.',
      resources: {
        'opentelemetry': 'Read the concept pages about traces, context propagation and sampling, then follow the getting started page for your language.',
      },
      exercises: [
        ['Change the logs of your service to JSON with time, level, event, duration and trace ID. Answer one question with jq.', 'You find the slowest route of the last hour with one command.'],
        ['Add OpenTelemetry to two services that call each other, and send the traces to Jaeger in a container.', 'One request shows up as one trace with spans from both services.', 'If you see two separate traces, look at the traceparent header first.'],
        ['Build an N+1 fault into a list page. Find it in the trace and repair it. Note the number of queries and the time before and after.', 'The number of queries no longer depends on the length of the list.'],
      ],
      tools: ['python', 'docker-desktop'],
      otherTools: ['OpenTelemetry', 'Jaeger', 'jq'],
      skills: ['Structured logging', 'Distributed tracing', 'Telemetry planning'],
      quiz: [
        { q: 'A span takes 640 ms. Its three children run one after the other and take 150, 90 and 310 ms. What is its own time in ms?', n: 90, calc: '640 - 150 - 90 - 310', unit: 'ms', why: '150 + 90 + 310 = 550, and 640 - 550 = 90. If the children ran in parallel, you could not simply add them.' },
        { q: 'A service writes 5 lines of 300 bytes per request and answers 200 requests per second. How many GB of logs are that per day (1 GB = 1,000,000,000 bytes)?', n: 25.9, tol: 0.1, unit: 'GB', calc: '5 * 300 * 200 * 86400 / 1e9', why: '5 x 300 x 200 = 300,000 bytes per second. Times 86,400 seconds gives 25.92 GB.' },
        { q: 'Traces always end at the message queue, and the worker behind it starts new ones. What is missing?', a: ['The trace context must be written into the message and read by the worker', 'The queue is too slow, so the trace runs into a time limit', 'The worker needs a higher sampling rate than the sender'], why: 'A queue has no HTTP header. Libraries can put the same value into the properties of the message.' },
        { q: 'Only 0.1% of the requests fail, and you keep a random 1% of all traces. What is the problem?', a: ['Almost all traces of failed requests are thrown away', 'The remaining traces are slower than the others', 'Random sampling keeps too many failures and hides the normal case'], why: 'The decision falls before the result is known. Tail sampling waits for the end and keeps each failure.' },
        { q: 'Which value should not be a label of a metric, but belongs into logs and traces?', a: ['The order number', 'The route', 'The status code'], why: 'Each order number would create a new time series. A log line can carry as many different values as you like.' },
      ],
      projects: ['observed-service'],
      completion: ['One request can be followed through two services by its trace ID', 'You know how many GB of logs your service writes per day', 'You scored at least 70% in the assessment'],
      bridge: 'You can explain each slow request, but you still have to decide how many slow or failed requests are acceptable.',
      replaces: [],
    },
    {
      key: 'service-levels',
      title: 'Agree how much failure is allowed',
      why: 'Without an agreed number, each failure is a scandal and each release a quarrel between those who want speed and those who want peace.',
      hours: 9,
      after: ['logs-and-traces'],
      objectives: ['Define a service level from the view of the user', 'Convert a target into minutes and failed requests', 'Calculate the burn rate and build alarms from it', 'Decide with the error budget whether to release or to repair'],
      topics: ['SLI, SLO and SLA', 'Error budget', 'Burn rate', 'Alarms with two windows', 'Dependencies'],
      terms: {
        'SLI': 'A measured share of good events, for example requests answered without error in 300 ms.',
        'SLO': 'The target for an SLI over a period, for example 99.9% in 30 days.',
        'SLA': 'A contract with a customer that names consequences if a target is missed.',
        'Error budget': 'The failures that the target allows, so 100% minus the SLO.',
        'Burn rate': 'How many times faster than planned the budget is being used up.',
        'Availability': 'The share of time or requests in which a service works.',
      },
      lesson: [
        ['Good events divided by valid events', [
          'Users do not care about processors. They care whether the page comes, and comes in time. So choose the measure from their side: requests to /pay that were answered without a server error within 500 ms, divided by all valid requests to /pay.',
          'Measure it as near to the user as possible, for example at the load balancer. If a pod is dead, it cannot count its own failures. Two or three such measures per service are enough. The target then comes from a talk: what do users notice, and what are we ready to pay for?',
        ]],
        ['From a percentage to something you can feel', [
          'The sample translates targets for a service with 12 million requests in 30 days. 99.9% allows 43 minutes of complete failure, or 12,000 failed requests. Each further nine makes it ten times stricter.',
          'With 99.99%, only 4.3 minutes remain in a month. No person wakes up, logs in and repairs something in this time, so everything must happen automatically. Do not promise more than your users need. Aim a little higher inside than you promise in a contract.',
        ], { lang: 'python', code: `
requests, minutes = 12_000_000, 30 * 24 * 60
for slo in (99.0, 99.9, 99.95, 99.99):
    budget = 1 - slo / 100
    print(f"{slo:5}%: {budget * minutes:6.1f} min down"
          f" or {budget * requests:8,.0f} failed requests")
` }],
        ['How fast does it burn?', [
          'The burn rate is the current error rate divided by the allowed one. With a target of 99.9%, the allowed rate is 0.1%. If 1.44% of the requests fail, the burn rate is 14.4. In one hour this uses 2% of the budget for 30 days, and in 50 hours all of it.',
          'This gives you good alarms. The SRE workbook of Google suggests the three pairs in the sample. The first two wake somebody, and the third becomes a ticket. A slow leak at a burn rate of 1 is no emergency, but after 3 days it has eaten 10%.',
        ], { lang: 'python', code: `
period = 30 * 24                       # hours
for hours, burn, action in ((1, 14.4, "call"), (6, 6, "call"), (72, 1, "ticket")):
    used = burn * hours / period
    print(f"burn {burn:4} for {hours:2} h uses {used:.0%}, "
          f"empty after {period / burn:3.0f} h -> {action}")
` }],
        ['Two windows against false alarms', [
          'A window of one hour has a weakness: it stays red long after the repair. So the rule adds a short window of 5 minutes. Both must be above the limit. The long one proves that the problem matters, and the short one that it still exists.',
          'The two names on the left are recording rules, which store the error rate for each window in advance. The factor 0.001 is the budget of 99.9%.',
        ], { lang: 'yaml', code: `
groups:
  - name: shop-slo
    rules:
      - record: pay:error_ratio:rate5m
        expr: |
          sum(rate(http_requests_total{route="/pay",code=~"5.."}[5m]))
            / sum(rate(http_requests_total{route="/pay"}[5m]))
      - record: pay:error_ratio:rate1h
        expr: |
          sum(rate(http_requests_total{route="/pay",code=~"5.."}[1h]))
            / sum(rate(http_requests_total{route="/pay"}[1h]))
      - alert: PayBudgetBurnsFast
        expr: |
          pay:error_ratio:rate1h > (14.4 * 0.001)
            and pay:error_ratio:rate5m > (14.4 * 0.001)
        labels: { severity: page }
` }],
        ['The budget decides, not the loudest voice', [
          'Write the rule down before you need it. While budget is left, the team releases as it likes and may try risky things. When it is used up, repairs come first, and new functions wait until the numbers recover. Product and technology both sign this.',
          'Check your dependencies too. If a request needs three services with 99.9% each, and they fail independently, only 0.999 x 0.999 x 0.999 = 99.7% remain. No effort in your own code changes this. You need a cache, a fallback or fewer dependencies.',
        ]],
      ],
      example: 'The manager wants to stop all releases after a failure of 20 minutes. The budget shows that 23 of 43 minutes are left, so the team continues, but it releases the risky database change in small steps.',
      resources: {
        'google-sre-workbook': 'Read the parts about implementing service level objectives and about alerting on them. The table with windows and burn rates comes from there.',
      },
      exercises: [
        ['Define two service levels for your service, with the exact PromQL expression, a target and a reason for the target.', 'A colleague calculates the same value from the same data.'],
        ['Create an error rate of 5% for ten minutes. Calculate beforehand how much of a budget of 99.9% in 30 days this uses, and compare it with your graph.', 'The burn rate is 50. Ten minutes of 43,200 are used 50 times as fast, which is about 1.2% of the budget.', 'The calculation assumes even traffic.'],
        ['Write a policy on half a page: what happens at 50% and at 100% of the budget, who decides, and which exceptions exist.', 'It names a person or role for each decision and does not use the word "usually".'],
      ],
      tools: ['python', 'docker-desktop'],
      otherTools: ['Prometheus', 'Grafana'],
      skills: ['Service level objectives', 'Error budgets', 'Burn rate alerts'],
      quiz: [
        { q: 'A service promises 99.5% over 30 days. How many minutes may it be down completely?', n: 216, calc: '0.005 * 30 * 24 * 60', unit: 'min', why: '30 days are 43,200 minutes, and 0.5% of them are 216 minutes, or 3.6 hours.' },
        { q: 'The target is 99.9%, and at the moment 0.6% of the requests fail. What is the burn rate?', n: 6, tol: 0.01, calc: '0.006 / 0.001', why: 'The budget allows 0.1%. The service fails six times as often, so the budget of 30 days would be gone after 5 days.' },
        { q: 'A page needs two services one after the other, each with 99.8%, and they fail independently. Which availability can the page reach at best, in percent?', n: 99.6, tol: 0.01, unit: '%', calc: '0.998 * 0.998 * 100', why: '0.998 x 0.998 = 0.996. A chain is weaker than each of its parts.' },
        { q: 'Which measure is the best SLI for a video platform?', a: ['Share of video starts that begin within 2 seconds without an error', 'Average processor use of all video servers, measured every minute in each region', 'Number of videos watched per day, compared with the week before'], why: 'It counts good events from the view of the user. Use of processors is invisible to users, and the number of videos also depends on the weather and on holidays.' },
        { q: 'The error budget has not been touched for six months. What is a sensible reaction?', a: ['Release more often or take a planned risk, since the caution costs speed', 'Celebrate, and raise the target to 100%', 'Reduce the monitoring, because the service is stable'], why: 'Unused budget means that you could go faster, or that the target is too low for what you deliver. 100% allows no change at all.' },
      ],
      projects: ['observed-service'],
      completion: ['Your service has an SLO with a signed policy', 'Your burn rate alarm fired in a test and went quiet after the repair', 'You scored at least 70% in the assessment'],
      bridge: 'The budget tells you how much risk you may take, and a careful release spends as little of it as possible.',
      replaces: [],
    },
    {
      key: 'deployment-strategies',
      title: 'Release so that a mistake hurts only a few',
      why: 'Every release can be wrong, so the question is how many users notice it and how quickly you are back.',
      hours: 9,
      after: ['service-levels'],
      objectives: ['Compare rolling, blue-green and canary releases', 'Calculate how long a canary must run before its result means something', 'Separate deployment from release with a feature flag', 'Change a database without stopping the service'],
      topics: ['Blue-green', 'Canary', 'Automatic analysis', 'Feature flags', 'Expand and contract', 'Rollback'],
      terms: {
        'Blue-green deployment': 'Two complete environments; the traffic is switched from the old one to the new one.',
        'Canary': 'A new version that first gets only a small part of the traffic.',
        'Feature flag': 'A switch in the running program that turns a function on for certain users.',
        'Rollback': 'Going back to the version before.',
        'Expand and contract': 'Changing a database in steps, so that the old and the new program both work at any time.',
        'Backfill': 'Filling a new column for rows that existed before.',
      },
      lesson: [
        ['Three ways, one comparison', [
          'A rolling update replaces pod after pod. It is cheap and built in, but after some minutes everybody has the new version. Blue-green keeps two environments. The switch and the way back take seconds, and for a while you pay double. A canary sends 5% of the traffic to the new version first and waits.',
          'A shop has 600 requests per minute, and the new version fails for 20% of them. You notice it after 10 minutes. The sample counts the damage. The canary needs patience and good measurements, but 60 failures are not 1,200.',
        ], { lang: 'python', code: `
per_minute, broken, minutes = 600, 0.20, 10
ways = {"everything at once": [1.0] * minutes,
        "rolling, 5 groups": [min(1, 0.2 * (m // 2 + 1)) for m in range(minutes)],
        "canary with 5%": [0.05] * minutes}
for name, shares in ways.items():
    print(f"{name:19}{sum(per_minute * s * broken for s in shares):6.0f} failed requests")
` }],
        ['When may you trust the silence?', [
          'The canary has seen 100 requests and no error. Is it good? Suppose that it really fails in 1% of the cases. The chance of 100 clean requests is still 37%. After 300 requests it is 5%, and only now is the silence worth something.',
          'With 600 requests per minute and a canary of 5%, 300 requests take 10 minutes. For a fault of 0.1% you need about ten times as many. A small service may never get there. Then tests with artificial traffic and a quick rollback are the better protection.',
        ], { lang: 'python', code: `
from math import ceil, log
for fault in (0.01, 0.001):
    for seen in (100, 300, 1000):
        clean = (1 - fault) ** seen
        print(f"fault {fault:.1%}: {clean:4.0%} chance of {seen} clean requests")
    enough = ceil(log(0.05) / log(1 - fault))
    print(f"  95% sure after {enough} requests, {enough / (600 * 0.05):.0f} minutes")
` }],
        ['Deployed, but not yet switched on', [
          'With a feature flag, the new code reaches production switched off. Then you turn it on for the team, for 10% of the users, and for all. Switching it off takes seconds and needs no deployment.',
          'Do not roll dice for each request, or the page changes its face at every click. The sample calculates a fixed number from 0 to 99 from the name of the flag and the user. So each user keeps the same version, and everybody from the 10% is also in the 30%. Remove a flag when it is on for all. Old flags are hidden branches that nobody tests.',
        ], { lang: 'python', code: `
import hashlib
def bucket(flag, user):
    digest = hashlib.sha256(f"{flag}:{user}".encode()).hexdigest()
    return int(digest, 16) % 100
def on(flag, user, percent):
    return bucket(flag, user) < percent
users = range(10_000)
ten = {u for u in users if on("new-cart", u, 10)}
thirty = {u for u in users if on("new-cart", u, 30)}
print(len(ten), "and", len(thirty), "of 10,000 users")
print("all of the first group are in the second:", ten <= thirty)
` }],
        ['The database cannot go back', [
          'During a release, both versions use the same database. If you rename a column, one of them breaks. So work in steps. First add the new column, and let the new program write both. Then fill the old rows. When nothing reads the old column any more, remove it in a later release.',
          'The query between the steps is the gate. It counts rows in which the two columns differ, and only 0 allows the next step. On large tables, fill in small portions, so that you do not lock out the users.',
        ], { lang: 'sql', code: `
CREATE TABLE customer (id INTEGER PRIMARY KEY, phone TEXT);
INSERT INTO customer (phone) VALUES ('0300-1'), ('0300-2'), ('0300-3');
-- release 1: expand; the new program writes both columns
ALTER TABLE customer ADD COLUMN mobile TEXT;
INSERT INTO customer (phone, mobile) VALUES ('0300-4', '0300-4');
SELECT 'not ready', count(*) FROM customer WHERE mobile IS NOT phone;
UPDATE customer SET mobile = phone WHERE mobile IS NULL;
SELECT 'not ready', count(*) FROM customer WHERE mobile IS NOT phone;
-- release 2 or later: contract, when no program reads "phone"
ALTER TABLE customer DROP COLUMN phone;
SELECT * FROM customer WHERE id = 4;
` }],
        ['Plan the way back first', [
          'Before each release, answer three questions. Which number tells us that it is bad? Who or what decides? How long does the way back take? Tools such as Argo Rollouts read the error rate from Prometheus and go back on their own.',
          'Some things cannot be taken back: sent mails, deleted data, changed files of customers. For these, a rollback of the program is not enough. Release them behind a flag, for few users, and with a backup.',
        ]],
      ],
      example: 'A new search looks fine in all tests. The canary shows after 12 minutes that p95 has doubled for Urdu text, and the release goes back automatically. About 300 users noticed a slow page, and nobody called.',
      resources: {
        'kubernetes-docs': 'Read the pages about Deployment strategies and about canary deployments with labels.',
      },
      exercises: [
        ['Run two versions of your service behind one Service, with 9 old pods and 1 new one. Count which version answers 1,000 requests.', 'About 100 answers come from the new version.', 'Both Deployments need the common label that the Service selects.'],
        ['Add a flag to your service that depends on the user, and raise it from 0 to 50 and 100% without a deployment.', 'The same user always gets the same version at a given percentage.'],
        ['Rename a column in PostgreSQL with expand and contract, while a script reads and writes all the time.', 'The script reports no error in any step, and the old column is gone at the end.'],
        ['Calculate how long a canary with 10% must run in your service to notice a fault rate of 0.5% with 95% certainty.', 'You need about 600 requests to the canary, and you divided by your real traffic.'],
      ],
      tools: ['python', 'docker-desktop', 'postgresql'],
      otherTools: ['kind', 'Argo Rollouts'],
      skills: ['Release strategies', 'Feature flags', 'Database migration'],
      quiz: [
        { q: 'A service has 900 requests per minute. The canary gets 4% and fails for a quarter of its requests. How many requests fail in 8 minutes?', n: 72, calc: '900 * 0.04 * 8 * 0.25', unit: 'requests', why: '900 x 0.04 = 36 requests per minute go to the canary. Over 8 minutes these are 288, and a quarter of them is 72.' },
        { q: 'A canary fails in 2% of the requests. What is the chance, in percent, that you see no failure in 50 requests?', n: 36.4, tol: 0.5, unit: '%', calc: '0.98 ** 50 * 100', why: '0.98 to the power of 50 = 0.364. More than every third time, a clearly broken version looks perfect after 50 requests.' },
        { q: 'You want to rename a column while two versions of the program run. What is the first step?', a: ['Add the new column and let the new version write into both', 'Rename the column and restart both versions at the same time', 'Stop the old version, because it does not know the new name'], why: 'After a rename, one version always asks for a name that does not exist. Extra columns disturb nobody.' },
        { q: 'A flag chooses the new design with a random number at every request. What do users notice?', a: ['The page changes between old and new from click to click', 'The page becomes slower, because random numbers cost time', 'Nothing, because on average the percentage is right'], why: 'The share is right over all requests, but wrong for each person. A fixed number per user solves it.' },
        { q: 'For which change is a quick rollback of the program not enough?', a: ['A job that deletes old customer accounts', 'A new colour for the order button on the start page', 'A faster way to sort the search results'], why: 'The old program is back in a minute, but the accounts are not. Try such a job first in a mode that only lists what it would delete.' },
      ],
      projects: ['canary-delivery'],
      completion: ['You know the number of requests after which your canary may be trusted', 'You renamed a column under traffic without an error', 'You scored at least 70% in the assessment'],
      bridge: 'Even with careful releases something will fail one day, and then it matters how people work together.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'observed-service', title: 'Make every slow request explain itself', hours: 26,
      problem: 'Three small services handle an order, and customers complain that it is "sometimes slow". You add metrics, logs and traces, hide five faults with the help of a friend, and measure how quickly you find each cause.',
      useCase: 'This is the daily work of an SRE team: not more graphs, but a short way from an alarm to a reason.',
      skills: ['Tracing', 'Service level objectives', 'Dashboards', 'Fault analysis'], tools: ['docker-desktop', 'python', 'postgresql', 'git'], otherTools: ['OpenTelemetry', 'Prometheus', 'Grafana', 'Jaeger', 'k6'],
      materials: 'Three services of your own (order, price, payment), one database and one message queue, all in Compose or kind. k6 sends 10 to 30 requests per second. A PC with 16 GB of memory is enough.',
      requires: ['metrics-and-alerts', 'logs-and-traces', 'service-levels'],
      steps: [
        ['Define what is good', 'Write two service levels for the order: 99.5% without a server error, and 95% faster than 400 ms. Write down the exact expressions and the reason for the numbers.'],
        ['Collect the data', 'Add metrics, JSON logs and traces to all three services. The trace must survive the way through the message queue.'],
        ['Join the three', 'Put the trace ID into every log line. Create links from the dashboard to the traces of the same minute.'],
        ['Build the dashboard', 'One page with at most ten graphs: budget left, burn rate, traffic, errors, p95 per service, and the use of the database connections.'],
        ['Write the alarms', 'Create one alarm for a fast and one for a slow burn, both with two windows. Each has a runbook with the first three steps.'],
        ['Hide five faults', 'Let a friend or a random script choose among: an N+1 query, a missing index, a slow partner, too few database connections, a memory leak. Run each for 30 minutes under load.'],
        ['Search with a clock', 'Note for each fault the time until the alarm, until the service is known, and until the cause is proven. Write down which data led you there.'],
        ['Cut the data', 'Calculate the GB per day of logs and traces. Reduce them by at least 60%, and show that you would still have found all five faults.'],
      ],
      deliverables: ['The three services with telemetry, startable with one command', 'A dashboard and two tested alarms with runbooks', 'A table with five faults and three times for each', 'A calculation of the data volume before and after'],
      expected: 'For most faults, the cause is proven within 10 minutes after the alarm. One trace shows spans from all three services. The volume falls for example from 9 GB to 2.5 GB per day, and all failed requests are still kept.',
      rubric: [
        ['Service levels', 20, 'Both can be calculated by others, and the reason starts from the user'],
        ['Unbroken traces', 25, 'One trace covers all three services and the queue, and its ID is in the logs'],
        ['Fault search', 30, 'All five causes are proven with data, and at least four within 15 minutes'],
        ['Alarms', 15, 'Both fire in a test, go quiet after the repair, and give no false alarm in 24 hours'],
        ['Data volume', 10, 'At least 60% less, with a calculation and a check of what is lost'],
      ],
      mistakes: ['Building 40 graphs before knowing the question. Start with the service levels and add only what you missed in a search', 'Measuring the duration inside the service only. Waiting in front of it stays invisible, so measure at the entrance too', 'Writing personal data into spans. Use invented numbers and check the exported fields'],
      extensions: ['Add tail sampling with the OpenTelemetry Collector and compare it with random sampling', 'Find a fault that needs all three kinds of data, and explain why'],
      documentation: 'Write one page "How to find a cause here" for a new colleague, with screenshots of a real search.',
      portfolio: 'Show one search from the alarm to the line of code in five pictures, with the time under each.',
      interview: 'Tell the story of the fault that took longest, and which missing field in the data cost you the time.',
    },
    {
      key: 'canary-delivery', title: 'Deliver from Git with a canary that turns back by itself', hours: 28,
      problem: 'At night nobody watches a release. You build a delivery in which a merge is the only manual step, and in which a bad version removes itself before many users notice it.',
      useCase: 'Companies with many deployments per day depend on such automatic decisions.',
      skills: ['GitOps', 'Helm', 'Canary analysis', 'Secret handling'], tools: ['git', 'docker-desktop', 'postgresql'], otherTools: ['kind', 'Helm', 'Argo CD', 'Argo Rollouts', 'Prometheus', 'k6'],
      materials: 'A practice cluster with 3 nodes, your service with metrics from earlier projects, two Git repositories (code and deployment), and a registry. About 10 GB of memory for the cluster.',
      requires: ['helm-and-gitops', 'secrets', 'deployment-strategies', 'metrics-and-alerts'],
      steps: [
        ['Separate the repositories', 'Move the deployment files into their own repository with a chart and values for staging and production, as two namespaces of the cluster.'],
        ['Let the cluster pull', 'Install Argo CD and create one application per environment. The pipeline of the code has no access to the cluster from now on.'],
        ['Automate the promotion', 'After a green build, the pipeline opens a pull request that changes the image tag for staging. A second one for production follows only after tests on staging.'],
        ['Protect the secrets', 'Store the database password in encrypted form in the repository. Rotate it once under traffic without a failure.'],
        ['Add the canary', 'Release to 10%, then 30%, then everybody. Calculate the length of each step from your traffic, so that a fault rate of 1% is noticed with 95% certainty.'],
        ['Let numbers decide', 'Connect the steps with two queries to Prometheus: error rate and p95, each compared with the old version. A bad value ends the release and sends all traffic back.'],
        ['Send eight versions', 'Release 4 good and 4 bad versions in random order: more errors, slow answers, a crash at the start, and a fault that appears only for 0.2% of the requests. Record decision, duration and failed requests.'],
        ['Change the database on the way', 'Rename one column across three releases with expand and contract, using the same delivery.'],
      ],
      deliverables: ['Two repositories with history', 'A table with eight releases, decisions and failed requests', 'A calculation of the length of the canary steps', 'A log of the rotation and of the renamed column, both without errors'],
      expected: 'All 4 good versions reach everybody. The three clear faults are stopped, each with only a few failed requests. The fault with 0.2% probably gets through, and your report explains with numbers why.',
      rubric: [
        ['Git as the only way', 20, 'No manual change in the cluster, and the pipeline holds no key to it'],
        ['Right decisions', 30, 'At least 7 of 8 releases are judged correctly, and each wrong one is explained'],
        ['Reasoned step length', 20, 'The calculation uses the real traffic and names the fault rate that it can and cannot see'],
        ['Secrets and database', 20, 'Rotation and renaming run under traffic without a failed request'],
        ['Report', 10, 'Numbers for each release, and a clear statement about the limits'],
      ],
      mistakes: ['Comparing the canary with a fixed limit while the whole system is slow. Compare it with the old version at the same time', 'Too little traffic, so that each result is luck. Raise the load or lengthen the steps', 'Forgetting that the canary and the old version share the database. Test each change of the schema with both'],
      extensions: ['Send test users to the canary first, by a header in the request', 'Announce each decision in a chat channel with a link to the graph'],
      documentation: 'A page for the team: how a change reaches production, how to stop a release, and how to work by hand if Argo CD is down.',
      portfolio: 'Show the recording of a bad version that goes back without a hand, next to the graph of the error rate.',
      interview: 'Explain why the fault of 0.2% was not found, and what you would add to find it.',
    },
  ],
};
