import { m, proj, lvl, nr } from '../_h.mjs';
export default {
  index: {
    introduction: ['Big data is the craft of working with data that is too large, too fast or too varied for one computer. The central lesson is honest: most problems are not big, and the skill is knowing when a laptop is enough and when you need a cluster.', 'This path is about scale and distributed systems: how data is split over machines, why moving data over the network is the main cost, how MapReduce and Spark compute, how streams use event time, how consistency is traded for availability, and how to size and price a cluster. Samples simulate these ideas in plain Python so you can run and inspect them on a laptop.'],
    whoFor: 'Learners who want to work on large-scale data systems, data engineers who need to understand scale, and developers who meet slow jobs on large inputs.',
    prerequisites: 'Python and SQL basics. Statistics is not required.',
    start: 'Begin with "When data is really big". If you already use Spark, take the placement check and start at skew.',
    equipment: 'A computer with 16 to 32 GB of memory is comfortable; the samples run in less. A cluster is not needed. Cloud use costs money. So set a budget alert before you try any managed service.',
    careers: [
      { title: 'Big data engineer', stage: 'entry', does: 'Builds and tunes jobs on distributed engines and keeps them reliable and affordable. Reachable after the Intermediate level.', skills: ['Spark', 'SQL', 'Partitioning', 'Tuning'], tools: ['python'], interview: ['Why is this join slow?', 'When would you not use a cluster?'] },
      { title: 'Data platform engineer', stage: 'middle', does: 'Operates clusters, storage and streaming systems and plans their capacity. Reachable after the Advanced level.', skills: ['Capacity planning', 'Streaming', 'Monitoring'], tools: ['docker-desktop'], interview: ['How would you size a cluster for 50 TB?'] },
      { title: 'Distributed data architect', stage: 'senior', does: 'Designs systems for scale, consistency and cost and reviews the designs of others. Reachable after the Expert level.', skills: ['Architecture', 'Trade-offs', 'Governance'], tools: ['python'], interview: ['Explain what you give up when you choose availability.'] },
    ],
    career: { overview: 'Organisations with very large data need people who understand distributed systems, and many of them are cost-conscious and want engineers who say when a cluster is unnecessary. Show measured thinking: sizes, timings and cost. Cloud certifications cost money. So check each issuer.', entryRoutes: ['Contribute a measured performance study to a public repository', 'Move from data engineering or backend work into large-scale systems', 'Work through an open course and write about the results', 'Join a team that already runs Spark or streaming systems'], portfolio: ['A MapReduce and a Spark version of one job with timings', 'A skew study with a fix and measured effect', 'A cluster sizing and cost document for a stated workload'], certifications: [['aws-solutions-architect', 'Named from general knowledge and not checked online. Look at the issuer site before you pay.']] },
    readiness: ['I can say when one machine is enough, with numbers', 'I can compute storage with replication', 'I can write MapReduce logic and explain the shuffle', 'I can find and reduce skew', 'I can read a Spark plan and choose a join strategy', 'I can explain event time, windows and watermarks', 'I can state what CAP does and does not say', 'I can size a cluster and estimate its cost'],
    specializations: ['Streaming systems', 'Lakehouse engineering', 'Performance engineering', 'Data architecture'],
  },
  levels: [
    lvl('You can tell when data is really big and reason about its size.', [
      m('when-big-data', 'When data is really big', 'Many jobs are called big data but fit on a laptop, and picking the wrong tool wastes weeks.', ['Use rules of thumb for what fits on one machine', 'Name the three Vs', 'Choose between one machine and a cluster'], { 'Volume': 'How much data there is.', 'Velocity': 'How fast data arrives.', 'Variety': 'How many different forms the data takes.' },
        'A modern laptop holds hundreds of gigabytes on disk and can process tens of gigabytes in memory, and a single large server holds terabytes. Data is truly big when it no longer fits, when it must be processed faster than one machine can, or when it must stay available despite machine failures. Before you build a cluster, do the arithmetic, because a cluster adds cost and failure modes.', 'The sample checks whether a workload fits on one machine.',
        `
def verdict(gb, ram_gb=64, disk_tb=4, read_mb_s=500, budget_min=60):
    scan_min = gb * 1000 / read_mb_s / 60
    return {"fits_disk": gb / 1000 < disk_tb, "fits_ram": gb < ram_gb * 0.6, "scan_min": round(scan_min, 1), "in_budget": scan_min < budget_min}
for g in (20, 400, 6000): print(g, "GB:", verdict(g))
`, ['Take a real data set size that you know and decide with numbers whether it needs a cluster.', 'You give the scan time on one disk.'],
        [['Scanning 400 GB at 500 MB per second takes how many minutes (1 decimal)?', 13.3, 0.1, '400 * 1000 / 500 / 60', 'Size over speed, in minutes.'], ['When is a cluster justified?', 'When data or speed exceeds one machine', 'Always', 'When the data is a file', 'Only then do its costs pay off.'], ['What does velocity describe?', 'How fast data arrives', 'How big it is', 'How many kinds', 'It is the rate of arrival.']],
        { tools: ['python'], skills: ['Sizing', 'Tool choice'], example: 'A team spends a quarter building a cluster for a 30 GB data set that one server processed in four minutes.', resources: { 'system-design': 'Read the back-of-envelope estimates', 'duckdb-docs': 'See how far one machine can go' }, replaces: ['big-data-m1'] }),
      m('scale-numbers', 'Numbers every engineer should know', 'Latency and throughput figures show why some designs work and others never will.', ['Compare memory, disk and network speeds', 'Do back-of-envelope estimates', 'Explain why data locality matters'], { 'Latency': 'The time one operation takes.', 'Throughput': 'How much data moves per second.', 'Data locality': 'Running computation near where the data is stored.' },
        'Reading from memory takes about a hundred nanoseconds, a solid-state disk about a hundred microseconds, and a network call inside a data centre about half a millisecond. Disks read sequentially much faster than randomly. So big systems read large blocks in order. Moving a terabyte over a network at one gigabit per second takes over two hours, which is why computation goes to the data and not the other way around.', 'The sample computes transfer times for several sizes and links.',
        `
def hours(tb, gbit_s, eff=0.7): return tb * 8000 / gbit_s / eff / 3600
for tb in (1, 10, 100): print(tb, "TB:", {g: round(hours(tb, g), 1) for g in (1, 10, 100)}, "hours at 1/10/100 Gbit/s")
`, ['Estimate how long it takes to copy your largest data set over your own network and decide what to do instead.', 'You give the time and one alternative.'],
        [['1 TB is how many gigabits (1 TB = 8,000 gigabits)?', 8000, 0, '8000', 'A terabyte has eight thousand gigabits.'], ['Why does computation go to the data?', 'Moving data is slow and costly', 'Computers are lazy', 'It is a law', 'The network is the bottleneck.'], ['Which is faster to read in large amounts?', 'Sequential reads', 'Random reads', 'Both equal', 'Disks favour long runs.']],
        { tools: ['python'], skills: ['Estimation', 'Performance numbers'], example: 'A plan to move 200 TB over a link of 1 Gbit per second would take about 25 days. So the team ships disks or computes in place.', resources: { 'system-design': 'Study the latency table', 'hadoop-docs': 'Read about data locality' } }),
      m('distributed-storage', 'Distributed storage and replication', 'Files are split into blocks and copied to several machines so that a failure loses nothing.', ['Explain blocks and replicas', 'Compute raw capacity for a replication factor', 'Estimate the chance of data loss'], { 'Block': 'A fixed-size piece of a file.', 'Replication factor': 'The number of copies of each block.', 'Erasure coding': 'A space-saving way to survive failures with parity.' },
        'A distributed file system splits files into large blocks, stores each block on several machines and keeps a catalogue of where they are. With three copies, usable space is a third of the raw space, and erasure coding can protect against the same failures with less overhead at the cost of more work during repair. If a machine fails, the system copies its blocks from the survivors until there are three copies again.', 'The sample computes usable space and the chance that all copies of a block fail together.',
        `
raw_tb = 600
print("usable with 3 copies:", raw_tb / 3, "TB | with 6+3 erasure coding:", round(raw_tb * 6 / 9, 1), "TB")
p = 0.02                      # chance that one machine fails before repair, illustrative
print("all 3 copies lost:", p ** 3, "| for 10 million blocks, expected lost blocks:", round(10_000_000 * p ** 3, 2))
`, ['Choose a replication factor for a data set of yours and explain the trade-off in two lines.', 'You state the usable space.'],
        [['600 TB of raw disk with three copies gives how many TB of usable space?', 200, 0, '600 / 3', 'Divide by the copies.'], ['What happens when a machine fails?', 'Its blocks are copied again from survivors', 'All data is lost', 'The cluster stops', 'Replication restores the number of copies.'], ['What is the cost of erasure coding?', 'More work during repair', 'More space', 'Less safety', 'Parity needs computation on rebuild.']],
        { tools: ['python'], skills: ['Distributed storage', 'Replication'], example: 'A cluster of 1,000 disks loses several every month, and replication keeps the data intact without people noticing.', resources: { 'hadoop-docs': 'Read the file system design', 'system-design': 'See replication ideas' } }),
    ]),
    lvl('You can compute with MapReduce ideas and handle partitions, skew and file formats.', [
      m('mapreduce-python', 'MapReduce in plain Python', 'The pattern of map, shuffle and reduce is the root of Spark and many other engines.', ['Write map and reduce functions', 'Explain the shuffle between them', 'Combine locally to reduce traffic'], { 'Map': 'A step that turns each input record into key and value pairs.', 'Reduce': 'A step that combines all values of one key.', 'Combiner': 'A local reduce before data is sent over the network.' },
        'In the map step every record becomes pairs, for example a word and the number one. The shuffle sends all pairs with the same key to the same place, and the reduce step adds them. A combiner adds the pairs inside each machine first. So far fewer pairs cross the network. The same pattern solves counts, sums, joins and many other jobs.', 'The sample runs a word count with and without a combiner and counts the pairs that cross the network.',
        `
from collections import Counter, defaultdict
parts = [["big data is big", "data moves"], ["big jobs need data", "data data data"]]
def mapper(line): return [(w, 1) for w in line.split()]
sent_plain = sum(len(mapper(l)) for p in parts for l in p)
combined = [Counter(w for l in p for w, _ in mapper(l)) for p in parts]
sent_comb = sum(len(c) for c in combined)
shuffle = defaultdict(int)
for c in combined:
    for k, v in c.items(): shuffle[k] += v
print(dict(shuffle), "| pairs sent:", sent_plain, "-> with combiner:", sent_comb)
`, ['Write map and reduce functions for the average rating per product and say what the key is.', 'Your combiner sends sums and counts, not averages.'],
        [['Without a combiner 18 pairs are sent and with one 13. How many pairs are saved?', 5, 0, '18 - 13', 'Subtract the two numbers.'], ['What does the shuffle do?', 'Brings equal keys together', 'Sorts the disk', 'Deletes data', 'Reducers need all values of a key.'], ['Why must a combiner send sums and counts for an average?', 'Averages of averages are wrong', 'It is shorter', 'It is a rule', 'Parts have unequal sizes.']],
        { tools: ['python'], skills: ['MapReduce', 'Combiners'], example: 'A word count sends one pair per word over the network, and a combiner cuts the traffic to one pair per distinct word and machine.', resources: { 'hadoop-docs': 'Read the MapReduce tutorial', 'spark-docs': 'See how Spark generalises it' } }),
      m('partitioning-shuffle-skew', 'Partitioning, shuffles and skew', 'A job is as slow as its slowest task, and uneven partitions make some tasks very slow.', ['Choose a partition key', 'Measure skew', 'Reduce skew by salting'], { 'Hash partition': 'Assigning a record to a partition by a hash of its key.', 'Skew': 'Uneven amounts of data per partition.', 'Salting': 'Adding a random suffix to a hot key to spread it.' },
        'Hashing the key spreads records evenly when keys are varied, but if one key holds most of the records, one partition gets most of the work and the stage waits for it. Measure the size of the largest partition against the average. Salting splits a hot key into several sub-keys that are processed in parallel and then combined, at the cost of an extra step.', 'The sample measures skew and shows the effect of salting.',
        `
import random, hashlib
random.seed(3)
keys = ["PK"] * 7000 + [f"k{i}" for i in range(3000)]
def part(k, n=8): return int(hashlib.md5(k.encode()).hexdigest(), 16) % n
def sizes(ks, n=8):
    s = [0] * n
    for k in ks: s[part(k, n)] += 1
    return s
before = sizes(keys); salted = sizes([k if k != "PK" else f"PK#{random.randrange(8)}" for k in keys])
print("max/avg before:", round(max(before) / (len(keys) / 8), 2), "after salting:", round(max(salted) / (len(keys) / 8), 2))
`, ['Find the hot key in a data set of your own and propose a fix.', 'You give the ratio of the largest partition to the average.'],
        [['Ten partitions of 10 million rows in total: what is the average per partition?', 1000000, 0, '10_000_000 / 10', 'Divide evenly.'], ['What slows a stage with skew?', 'The slowest single partition', 'The fastest partition', 'The disk label', 'Everyone waits for the last task.'], ['What does salting do?', 'Spreads a hot key over partitions', 'Encrypts keys', 'Removes keys', 'Sub-keys run in parallel.']],
        { tools: ['python'], skills: ['Partitioning', 'Skew handling'], example: 'A report grouped by country has one task that runs for 50 minutes while the others finish in two, because one country holds most of the rows.', resources: { 'spark-docs': 'Read the tuning guide on data skew', 'de-zoomcamp': 'See batch processing lessons' } }),
      m('formats-compression', 'File formats and compression at scale', 'At large scale the format of a file decides how much you read, store and pay.', ['Compare row and column formats', 'Choose a compression codec', 'Estimate savings from column pruning'], { 'Column pruning': 'Reading only the columns that a query uses.', 'Predicate pushdown': 'Skipping blocks whose statistics cannot match the filter.', 'Codec': 'A method for compressing data.' },
        'Column formats such as Parquet store each column together with statistics per block. So a query reads only the columns it needs and skips blocks that cannot match the filter. Compression works better on a column of similar values. Fast codecs save CPU time and strong codecs save storage. So the choice depends on whether you read often or store long. Arrow is a format for fast exchange in memory between tools.', 'The sample estimates the bytes read with and without pruning.',
        `
cols = {"id": 8, "ts": 8, "user": 16, "country": 4, "payload": 400}      # bytes per row
rows = 2_000_000_000
q = ["ts", "country"]
row_store = sum(cols.values()) * rows
col_store = sum(cols[c] for c in q) * rows
print("row format reads:", round(row_store / 1e12, 2), "TB | columns only:", round(col_store / 1e12, 3), "TB | saved:", round((1 - col_store / row_store) * 100, 1), "%")
`, ['Pick a query on a wide table and say which columns and blocks it can skip.', 'You compute the bytes read.'],
        [['A query needs 12 of 436 bytes per row for 2 billion rows. How many GB does it read (round)?', 24, 1, '12 * 2_000_000_000 / 1e9', 'Bytes per row times rows.'], ['What does predicate pushdown do?', 'Skips blocks that cannot match', 'Adds columns', 'Encrypts rows', 'Statistics rule out blocks.'], ['Why do columns compress well?', 'Values in a column are similar', 'Columns are shorter', 'Columns are encrypted', 'Similar values repeat patterns.']],
        { tools: ['python'], skills: ['File formats', 'Compression'], example: 'A query on a few columns of a 5 TB table reads 60 GB after the data is stored as Parquet instead of JSON.', resources: { 'arrow-docs': 'Read about columnar data', 'duckdb-docs': 'Query Parquet files locally' }, replaces: ['big-data-m2'] }),
    ]),
    lvl('You can use Spark and SQL engines with an understanding of plans and joins.', [
      m('spark-dataframes', 'Spark DataFrames and lazy evaluation', 'Spark builds a plan from your code and runs it only when you ask for a result.', ['Describe transformations and actions', 'Explain lazy evaluation', 'Read a simple job in PySpark'], { 'Transformation': 'An operation that defines a new dataset but does not run yet.', 'Action': 'An operation that triggers the computation.', 'DataFrame': 'A distributed table with named columns.' },
        'Transformations such as filter and select only build a plan, and actions such as count or write run it. Because Spark sees the whole plan, it can reorder steps, skip columns and push filters down. Wide transformations such as joins and group by need a shuffle and split a job into stages. The code below is shown and not run, because it needs a Spark installation; check it in a local session.', 'The code reads events, filters, groups and writes partitioned output.',
        nr('python', `
from pyspark.sql import SparkSession, functions as F
spark = SparkSession.builder.appName("daily").getOrCreate()
events = spark.read.parquet("events/")
daily = (events.filter(F.col("status") == "ok")
               .groupBy("country", F.to_date("ts").alias("day"))
               .agg(F.count("*").alias("n"), F.sum("amount").alias("revenue")))
daily.write.mode("overwrite").partitionBy("day").parquet("out/daily")
`), ['Mark in the code above the transformations, the action and the step that needs a shuffle.', 'You name the stage boundary.'],
        [['A job has 2 transformations before a shuffle and 1 after. How many stages does it have?', 2, 0, '1 + 1', 'A shuffle separates two stages.'], ['What triggers the computation?', 'An action', 'A comment', 'A filter', 'Transformations are lazy.'], ['Why is laziness useful?', 'The engine can optimise the whole plan', 'It saves typing', 'It delays errors', 'It reorders and prunes steps.']],
        { tools: ['python'], skills: ['Spark', 'DataFrames'], example: 'A developer adds three debug counts to a job, and each triggers a full run of the pipeline, which triples the runtime.', resources: { 'spark-docs': 'Read the SQL and DataFrame guide', 'de-zoomcamp': 'Follow the Spark module' }, replaces: ['big-data-m3'] }),
      m('spark-plans-joins', 'Query plans and join strategies', 'Joins are the costliest operation, and the strategy chosen decides whether a job takes minutes or hours.', ['Compare broadcast and shuffle joins', 'Read an explain plan', 'Estimate shuffle volume'], { 'Broadcast join': 'Sending a small table to every machine.', 'Shuffle join': 'Moving both tables by the join key.', 'Explain plan': 'A description of the steps the engine will run.' },
        'If one side is small, the engine sends it to every worker, and the large side is not moved at all. If both sides are large, both are shuffled by the key, which costs network and disk. Read the plan with explain to see which strategy was picked and where the exchanges are, and help the engine with statistics or a hint when its estimate is wrong.', 'The sample compares the data moved by the two strategies.',
        `
def moved(big_gb, small_gb, workers=50):
    return {"broadcast": small_gb * workers, "shuffle": big_gb + small_gb}
for small in (0.2, 2, 40): print("small side", small, "GB:", moved(2000, small), "-> choose", min(moved(2000, small), key=moved(2000, small).get))
`, ['Take two tables of known sizes and decide the join strategy with numbers.', 'You compute the data moved for both.'],
        [['Broadcasting 2 GB to 50 workers moves how many GB?', 100, 0, '2 * 50', 'Copies times size.'], ['When is a broadcast join best?', 'One side is small enough', 'Both sides are huge', 'There is no key', 'The big side stays where it is.'], ['What does explain show?', 'The planned steps and exchanges', 'The data', 'The password', 'Where shuffles happen.']],
        { tools: ['python'], skills: ['Join strategies', 'Plan reading'], example: 'A join of a 3 TB log with a 50 MB lookup runs for an hour as a shuffle and in four minutes after a broadcast hint.', resources: { 'spark-docs': 'Read about join hints', 'trino-docs': 'See how another engine plans joins' } }),
      m('sql-engines-table-formats', 'SQL engines and table formats', 'Analysts want SQL on the lake, and table formats make files behave like tables with safe updates.', ['Describe a table format', 'Explain snapshots and time travel', 'Compare engines by workload'], { 'Snapshot': 'A consistent view of a table at a moment.', 'Time travel': 'Querying an older snapshot.', 'Compaction': 'Rewriting many small files into fewer large ones.' },
        'Table formats such as Iceberg and Delta add a metadata layer on top of files. So that commits are atomic, readers see a consistent snapshot and old versions can be queried. Deletes and updates are handled by writing new files and marking old ones obsolete. So periodic compaction and cleanup are needed. Engines such as Trino, Spark and ClickHouse differ in speed for interactive, batch and aggregation workloads. So test with your own queries.', 'The sample models snapshots and shows time travel.',
        `
snapshots = []
files = set()
def commit(add=(), remove=()):
    global files
    files = (files | set(add)) - set(remove)
    snapshots.append(frozenset(files))
commit(add=["a", "b"]); commit(add=["c"], remove=["a"]); commit(add=["d"])
print("current:", sorted(snapshots[-1]), "| as of snapshot 1:", sorted(snapshots[0]), "| snapshots:", len(snapshots))
`, ['Describe how a table format handles one update of a single row in a table of 1,000 files.', 'You name the files that change.'],
        [['Three commits create how many snapshots?', 3, 0, '3', 'Each commit adds one snapshot.'], ['What does compaction do?', 'Merges many small files into fewer', 'Deletes the table', 'Encrypts files', 'Fewer files make reads faster.'], ['Why use a table format?', 'Atomic commits and consistent reads', 'It makes files colourful', 'It removes the need for storage', 'Metadata adds transactions.']],
        { tools: ['python'], skills: ['Table formats', 'SQL on lakes'], example: 'A failed job leaves half-written files in a plain lake, and in a table format the incomplete commit is never visible.', resources: { 'iceberg-docs': 'Read the table spec overview', 'delta-docs': 'See the transaction log', 'clickhouse-docs': 'Compare an analytical database' } }),
    ], [proj('join-and-skew-study', 'A measured study of joins and skew', 'On a generated data set, run the same aggregation as plain Python MapReduce and as a local Spark or DuckDB job, measure skew, apply salting and a broadcast join, and report timings.', 'It shows that you reason about scale with measurements.', ['MapReduce', 'Skew', 'Join strategies'], ['python'],
      ['Generate the data: A large table with a hot key and a small lookup table.', 'Write the plain version: Map and reduce functions with a combiner.', 'Write the engine version: A local Spark or DuckDB query that returns the same result.', 'Measure skew: Compare the largest partition with the average.', 'Fix and rerun: Apply salting and a broadcast join, then time both versions.', 'Report the results: A table of timings and the data moved, with your explanation.'], ['The code', 'The timing table', 'The report'], 'The report shows before and after numbers and explains each difference.',
      [['Versions agree on results', 25, 'Same output.'], ['Skew is measured', 25, 'Ratio shown.'], ['Fixes are evaluated', 30, 'Before and after.'], ['Report is honest', 20, 'Limits named.']], ['Comparing on tiny data', 'Changing several things at once'], ['Add a second hot key'], 'Publish the code and report.', 'Explain why the fix helped.', 'Python and DuckDB or Spark.')]),
    lvl('You can handle streams, consistency and approximate answers.', [
      m('streaming-event-time', 'Streaming: event time, windows and watermarks', 'Events arrive late and out of order. So streams are computed by when things happened and not when they arrived.', ['Distinguish event time and processing time', 'Use tumbling windows', 'Explain a watermark'], { 'Event time': 'The time when the event happened.', 'Window': 'A period over which events are grouped.', 'Watermark': 'A rule for how long to wait for late events.' },
        'A phone may send a click minutes after it happened. So counting by arrival time gives wrong answers. Events are placed into windows by their own time, and the engine closes a window when the watermark, the highest event time minus the allowed lateness, passes its end. Events that come after that are late: they can be dropped, sent to a side output or used to correct earlier results.', 'The sample simulates tumbling windows with a watermark.',
        `
events = [(1, "a"), (3, "b"), (11, "c"), (4, "d"), (12, "e"), (25, "f"), (2, "late")]   # event time in seconds, in arrival order
W, lateness = 10, 5
counts, closed, late, maxt = {}, set(), [], 0
for t, _ in events:
    maxt = max(maxt, t); wm = maxt - lateness
    w = t // W
    if w in closed: late.append(t); continue
    counts[w] = counts.get(w, 0) + 1
    for k in list(counts):
        if (k + 1) * W <= wm: closed.add(k)
print(counts, "| late dropped:", late, "| closed windows:", sorted(closed))
`, ['Choose a lateness for a data source of yours and say what you do with late events.', 'You give one example of a result that can change.'],
        [['A window of 10 seconds and a lateness of 5: at event time 25 the watermark is which second?', 20, 0, '25 - 5', 'Highest time minus lateness.'], ['Why not count by arrival time?', 'Events come late and out of order', 'It is slower', 'It uses more disk', 'Arrival hides the real order.'], ['What is a watermark?', 'A rule for how long to wait for late data', 'A logo', 'A key', 'It closes windows.']],
        { tools: ['python'], skills: ['Stream processing', 'Windows'], example: 'A mobile app sends events after the user regains signal, and a daily count by arrival time moves hits to the wrong day.', resources: { 'flink-docs': 'Read the concepts of time and windows', 'beam-docs': 'See the model for windowing' } }),
      m('kafka-log-concepts', 'Logs, partitions and consumer groups', 'A durable log is the backbone of many streaming systems, and its partitions set the limit of parallelism.', ['Describe topics, partitions and offsets', 'Explain consumer groups', 'Compute throughput and retention storage'], { 'Partition': 'An ordered part of a topic.', 'Consumer group': 'Consumers that share the partitions of a topic.', 'Retention': 'How long messages are kept.' },
        'A topic is split into partitions, and order is kept only inside a partition. So messages that must stay in order share a key. A consumer group assigns each partition to one consumer. So the number of partitions is the maximum parallelism of the group. Messages are kept for a retention period, which lets a new consumer replay history, and disk use is the rate times the size times the retention times the copies.', 'The sample computes storage and consumer needs.',
        `
msg_per_s, size_b, days, copies = 50_000, 700, 7, 3
tb = msg_per_s * size_b * 86400 * days * copies / 1e12
print("retention storage:", round(tb, 1), "TB | MB/s in:", msg_per_s * size_b / 1e6)
per_consumer = 8000; print("consumers needed:", -(-msg_per_s // per_consumer), "-> partitions at least", -(-msg_per_s // per_consumer))
`, ['Design the keys and partitions for a topic of orders where each order must stay in order.', 'The key is the order id.'],
        [['A topic has 12 partitions. What is the largest number of useful consumers in one group?', 12, 0, '12', 'One consumer per partition.'], ['Where is order guaranteed?', 'Inside one partition', 'Across all partitions', 'Nowhere', 'Order is per partition.'], ['What lets a new consumer replay history?', 'Retention of messages', 'A faster CPU', 'A bigger screen', 'The log keeps old messages.']],
        { tools: ['python', 'docker-desktop'], skills: ['Logs and partitions', 'Throughput'], example: 'A consumer group has 20 workers on a topic with 8 partitions, and 12 of them stay idle.', resources: { 'kafka-docs': 'Read the introduction and design chapters', 'system-design': 'See messaging patterns' } }),
      m('consistency-cap', 'Consistency, availability and the CAP idea', 'When machines or links fail, a system must choose what to give up, and the words need care.', ['State what CAP says and does not say', 'Compare strong and eventual consistency', 'Explain quorum reads and writes'], { 'Partition (network)': 'A failure that splits machines into groups that cannot talk.', 'Eventual consistency': 'Replicas become equal if no new writes arrive.', 'Quorum': 'The number of replicas that must agree.' },
        'CAP says that during a network partition, a system must either refuse some requests to stay consistent or answer them and risk different answers. It does not say that you always lose one of three properties. With N replicas, writing to W and reading from R of them guarantees that a read sees the latest write when R plus W is larger than N. Lower values make the system faster and more available, and they allow stale reads.', 'The sample checks quorum settings and simulates a stale read.',
        `
def overlap(n, w, r): return r + w > n
for n, w, r in ((3, 2, 2), (3, 1, 1), (5, 3, 3), (5, 2, 2)): print(f"N={n} W={w} R={r}:", "consistent reads" if overlap(n, w, r) else "stale reads possible")
replicas = [5, 5, 4]       # version stored on each replica after a write that reached two
print("read 1 replica may return:", sorted(set(replicas)), "| read 2 sees newest:", max(replicas[1:]) == 5 or max(replicas[:2]) == 5)
`, ['Choose N, W and R for a shopping cart and for a bank balance and justify them.', 'The two choices differ.'],
        [['With N = 5 and W = 3, which smallest R guarantees seeing the latest write?', 3, 0, '5 - 3 + 1', 'R must be at least N minus W plus one.'], ['What does CAP say about a partition?', 'You must give up consistency or availability for it', 'You can have all three always', 'Partitions never occur', 'Failures force a choice.'], ['What can eventual consistency allow?', 'Stale reads for a while', 'Lost disks', 'Free storage', 'Replicas catch up later.']],
        { tools: ['python'], skills: ['Consistency models', 'Quorums'], example: 'A shopping cart accepts writes on both sides of a partition and merges them later, while a bank refuses writes on the minority side.', resources: { 'cassandra-docs': 'Read about tunable consistency', 'system-design': 'See the CAP section' } }),
    ]),
    lvl('You can use approximate algorithms, scale NoSQL stores and size a cluster.', [
      m('approximate-algorithms', 'Approximate algorithms: Bloom filters, counting sketches and HyperLogLog', 'When exact answers cost too much memory, small sketches give answers with known error.', ['Explain a Bloom filter and its false positives', 'Use a count-min sketch', 'Estimate distinct counts with HyperLogLog'], { 'Bloom filter': 'A compact set that may say yes wrongly but never no wrongly.', 'Count-min sketch': 'A small table that estimates how often items occur.', 'HyperLogLog': 'A sketch that estimates the number of distinct items.' },
        'A Bloom filter sets a few bits for each item and answers maybe or no. So it can skip a disk lookup for most missing items. A count-min sketch keeps several counters per item and reports the smallest, which is never too low. HyperLogLog looks at the number of leading zero bits in hashes and estimates distinct counts of billions with a few kilobytes and an error of a percent or two.', 'The sample builds a Bloom filter and measures its false positive rate.',
        `
import hashlib, math
class Bloom:
    def __init__(s, m, k): s.m, s.k, s.bits = m, k, bytearray(m)
    def _h(s, x): return [int(hashlib.sha256(f"{i}:{x}".encode()).hexdigest(), 16) % s.m for i in range(s.k)]
    def add(s, x):
        for h in s._h(x): s.bits[h] = 1
    def has(s, x): return all(s.bits[h] for h in s._h(x))
n, m_, k = 5000, 50000, 5
b = Bloom(m_, k)
for i in range(n): b.add(f"in{i}")
fp = sum(b.has(f"out{i}") for i in range(10000)) / 10000
print("false positive rate:", fp, "| theory:", round((1 - math.exp(-k * n / m_)) ** k, 4), "| bytes:", m_ // 8, "vs set of strings ~", n * 50)
`, ['Choose a use for a Bloom filter in a system of yours and say what a false positive costs.', 'It costs one extra lookup and no wrong answer.'],
        [['5,000 items in 50,000 bits use how many bits per item?', 10, 0, '50000 / 5000', 'Bits over items.'], ['Can a Bloom filter say no for an item that was added?', 'No, it never does', 'Yes, often', 'Only on Monday', 'It has no false negatives.'], ['What does HyperLogLog estimate?', 'The number of distinct items', 'The largest value', 'The file size', 'It counts distinct items approximately.']],
        { tools: ['python'], skills: ['Sketches', 'Probabilistic structures'], example: 'A system checks a Bloom filter in memory before reading a disk, and avoids 99 percent of the useless disk reads.', resources: { 'system-design': 'See caches and probabilistic structures', 'clickhouse-docs': 'See approximate functions in a database' } }),
      m('nosql-sharding', 'NoSQL at scale and sharding', 'Wide-column and key-value stores scale writes by spreading keys over many nodes, and the key design is the schema.', ['Explain consistent hashing', 'Design a partition key', 'Spot hot partitions'], { 'Consistent hashing': 'A way to assign keys to nodes so that few move when nodes change.', 'Partition key': 'The field that decides which node holds a row.', 'Hot partition': 'A node that gets far more traffic than others.' },
        'In a store such as Cassandra the partition key decides the node. So you design tables around the queries that you must answer. Consistent hashing places nodes and keys on a ring. So that adding a node moves only a small share of keys. A key such as the date sends a whole day of writes to one node. So combine it with another field to spread the load.', 'The sample compares how many keys move with a plain modulo and with consistent hashing.',
        `
import hashlib, bisect
def h(x): return int(hashlib.md5(str(x).encode()).hexdigest(), 16)
keys = [f"k{i}" for i in range(10000)]
mod_before = {k: h(k) % 5 for k in keys}; mod_after = {k: h(k) % 6 for k in keys}
moved_mod = sum(mod_before[k] != mod_after[k] for k in keys)
def ring(nodes, vn=100):
    pts = sorted((h(f"{n}#{i}"), n) for n in nodes for i in range(vn)); return pts
def owner(pts, k):
    i = bisect.bisect(pts, (h(k), "")) % len(pts); return pts[i][1]
r5, r6 = ring(range(5)), ring(range(6))
moved_ring = sum(owner(r5, k) != owner(r6, k) for k in keys)
print("moved with modulo:", moved_mod, "| moved with ring:", moved_ring, "of", len(keys))
`, ['Design the partition key for a table of messages per chat room that must be read in time order.', 'You avoid a hot partition.'],
        [['Adding a sixth node to five should move about what share of keys with consistent hashing (percent, round)?', 17, 1, '1 / 6 * 100', 'One new node takes about one sixth.'], ['What is a hot partition?', 'A node with far more traffic', 'A fast disk', 'A cold backup', 'Uneven keys overload one node.'], ['What drives the design of a wide-column table?', 'The queries that you must answer', 'The colours', 'The number of users', 'Keys decide where data lives.']],
        { tools: ['python'], skills: ['NoSQL design', 'Sharding'], example: 'A table keyed by day sends all writes of the day to one node, and adding the user id to the key spreads them evenly.', resources: { 'cassandra-docs': 'Read the data modelling guide', 'hive-docs': 'See metadata management over distributed files' } }),
      m('cluster-sizing-tuning', 'Cluster sizing and tuning', 'A cluster has to be big enough for peak work and not much bigger, and the arithmetic comes before the order.', ['Estimate cores, memory and nodes', 'Choose partition counts', 'Find the bottleneck of a slow job'], { 'Executor': 'A process that runs tasks on a worker.', 'Spill': 'Writing data to disk when memory is full.', 'Bottleneck': 'The resource that limits the speed.' },
        'Start from the data size and the time limit: the number of tasks is the data size divided by a partition size of about 128 to 256 megabytes, and the number of cores sets how many run at once. Memory must hold a partition with room for overhead, and when it does not, tasks spill to disk and slow down. Check whether CPU, disk, network or one slow task is the bottleneck before you add nodes.', 'The sample sizes a cluster for a job.',
        `
data_gb, part_mb, cores_per_node, node_cost_h = 4000, 192, 16, 1.2
tasks = data_gb * 1000 // part_mb
sec_per_task = 40; deadline_min = 30
cores = -(-tasks * sec_per_task // (deadline_min * 60))
nodes = -(-cores // cores_per_node)
print("tasks:", tasks, "cores needed:", cores, "nodes:", nodes, "cost of the run:", round(nodes * node_cost_h * deadline_min / 60, 2))
`, ['Size a cluster for a job of yours with a time limit and give its cost.', 'You state which assumption is the weakest.'],
        [['4,000 GB in partitions of 200 MB make how many tasks?', 20000, 0, '4000 * 1000 / 200', 'Size over partition size.'], ['What happens when a partition does not fit in memory?', 'Tasks spill to disk and slow down', 'The job is faster', 'Nothing', 'Spills cost disk time.'], ['What do you check before adding nodes?', 'The bottleneck', 'The logo', 'The date', 'More nodes do not help a single slow task.']],
        { tools: ['python'], skills: ['Cluster sizing', 'Tuning'], example: 'A team doubles the cluster and the job stays equally slow, because one skewed task was the bottleneck.', resources: { 'spark-docs': 'Read the tuning and cluster overview', 'hadoop-docs': 'See resource management concepts' }, replaces: ['big-data-m4'] }),
    ], [proj('stream-and-sketch-lab', 'A streaming and sketching lab with measured error', 'Simulate a late, out-of-order event stream, compute windowed counts with a watermark, add a Bloom filter and a distinct-count sketch, and measure error and memory.', 'It shows that you can trade exactness for scale with evidence.', ['Streaming', 'Sketches', 'Measurement'], ['python'],
      ['Generate the stream: Events with event time, delays and duplicates.', 'Write the windowed count: Tumbling windows with a watermark and a late side output.', 'Add a Bloom filter: Filter duplicates and measure the false positive rate.', 'Add a distinct count: A simple sketch compared with the exact count.', 'Vary the settings: Change lateness and sketch size and record the error.', 'Report the trade-offs: Error, memory and lateness in one table with advice.'], ['The code', 'The measurements', 'The advice note'], 'The report shows how error changes with memory and lateness and recommends settings with reasons.',
      [['Windows and watermark are correct', 25, 'Late events handled.'], ['Sketches are measured', 30, 'Error against exact.'], ['Trade-offs are explained', 25, 'Table and advice.'], ['Code is reproducible', 20, 'Seeded.']], ['Ignoring late events', 'Reporting sketch results without error'], ['Add a count-min sketch'], 'Publish the code and report.', 'Explain what error is acceptable for your use.', 'Python.')]),
    lvl('You can plan cost, govern data at scale and review large-scale designs.', [
      m('cost-capacity-planning', 'Cost and capacity planning at scale', 'At scale, small inefficiencies become large bills. So cost is a first-class design number.', ['Estimate storage, compute and transfer cost', 'Choose between reserved and on-demand capacity', 'Find waste'], { 'On-demand': 'Paying by use at a higher rate.', 'Reserved capacity': 'Committing to use for a discount.', 'Egress': 'Data leaving a provider network, often charged.' },
        'Costs come from storage, compute, requests and data transfer, and transfer out of a provider is often the surprise. Steady loads suit a commitment with a discount, and spiky loads suit on-demand or spot capacity that can be interrupted. Waste hides in forgotten clusters, tiny files that cause many requests and full scans of data that could be partitioned. Always set a budget alert before an experiment.', 'The sample compares yearly cost of two plans.',
        `
tb, store_price = 500, 23          # TB, price per TB-month illustrative
hours_per_month = 730
nodes = 20
on_demand = nodes * 1.2 * hours_per_month
reserved = nodes * 0.75 * hours_per_month
spiky = nodes * 1.2 * 8 * 22
print("storage per month:", tb * store_price, "| compute always-on on-demand:", round(on_demand), "reserved:", round(reserved), "| 8h on weekdays on-demand:", round(spiky))
`, ['Compute the monthly cost of a workload of yours and name the biggest line.', 'You propose one saving and its risk.'],
        [['500 TB at 23 per TB-month cost how much per month?', 11500, 0, '500 * 23', 'Size times price.'], ['Which load suits reserved capacity?', 'A steady load', 'A rare load', 'A test', 'A discount pays when use is constant.'], ['What is egress?', 'Data leaving a provider network', 'A cheap disk', 'A thread', 'It is charged by many providers.']],
        { tools: ['python'], skills: ['Cost modelling', 'Capacity planning'], example: 'A cluster that is forgotten over a holiday costs more than the whole job it was built for, and a budget alert would have caught it.', resources: { 'system-design': 'Read the capacity estimates', 'de-zoomcamp': 'See cost-aware practice' } }),
      m('governance-privacy-scale', 'Governance and privacy at scale', 'Large data brings large duties: access control, retention and the ability to delete.', ['Apply access control and retention', 'Explain deletion in immutable files', 'Describe masking and aggregation for privacy'], { 'Retention policy': 'A rule for how long data is kept.', 'Column masking': 'Hiding sensitive values from most users.', 'k-anonymity': 'Making each record look like at least k others.' },
        'Define who may read which columns, hide sensitive ones by masking and keep data only as long as its purpose requires. In immutable files, deletion means rewriting the files that contain the person, which table formats support but at a cost. So plan the layout to make it cheap. Releasing aggregates needs care: a group of one person reveals that person. So suppress small groups. This lesson is not legal advice.', 'The sample suppresses small groups in a result.',
        `
rows = [("lahore", "A"), ("lahore", "A"), ("lahore", "B"), ("karachi", "A"), ("karachi", "B"), ("karachi", "B"), ("karachi", "B"), ("multan", "A")]
from collections import Counter
c = Counter(rows); k = 3
for key, n in sorted(c.items()): print(key, n if n >= k else "<" + str(k))
`, ['Write a retention rule and an access rule for a data set of yours.', 'The retention rule names a purpose and a period.'],
        [['Groups of size 2, 1 and 4 with k = 3: how many groups are suppressed?', 2, 0, '2', 'Sizes 2 and 1 are below three.'], ['Why are small groups risky?', 'They can identify a person', 'They are slow', 'They are large', 'A group of one is that one person.'], ['Why plan layout for deletion?', 'Deleting a person requires rewriting files', 'Disks are small', 'Files are secret', 'Layout decides the rewrite cost.']],
        { tools: ['python'], skills: ['Data governance', 'Privacy'], example: 'A data set partitioned by user id makes a deletion request a one-file rewrite, while a partition by date requires rewriting the whole history.', resources: { 'iceberg-docs': 'Read about row-level deletes', 'delta-docs': 'See how deletes are recorded' } }),
      m('architecture-review-scale', 'Reviewing a large-scale design', 'A review asks what breaks first, how you notice and what it costs at ten times the load.', ['Run a review with a fixed list of questions', 'Estimate failure modes', 'Choose the simplest design that works'], { 'Failure mode': 'A way in which a part can fail.', 'Blast radius': 'How much is affected by one failure.', 'Back-of-envelope': 'A quick rough calculation.' },
        'List each component and ask how it fails, how long recovery takes, what the blast radius is and how you would notice. Estimate the load at ten times today and see which number breaks first. Prefer the simplest design that meets the targets: every extra system adds cost, skills and failure modes, and many designs improve by removing a part.', 'The sample finds the first limit that breaks at ten times the load.',
        `
limits = {"ingest MB/s": (400, 80), "partitions": (200, 30), "daily scan TB": (50, 3), "metadata ops/s": (2000, 700)}   # limit, current
for k, (lim, cur) in limits.items(): print(k, "10x =", cur * 10, "->", "BREAKS" if cur * 10 > lim else "ok")
`, ['Review a design of yours with the five questions and write the three biggest risks.', 'Each risk has a first step to reduce it.'],
        [['A limit of 200 partitions and a current use of 30: what is the use at 10 times?', 300, 0, '30 * 10', 'Multiply by ten.'], ['What is blast radius?', 'How much a single failure affects', 'The size of a disk', 'A server colour', 'It shows the scope of damage.'], ['What often improves a design?', 'Removing a component', 'Adding three tools', 'Hiding the numbers', 'Fewer parts fail less.']],
        { tools: ['python'], skills: ['Design review', 'Trade-offs'], example: 'A review finds that the metadata service will fail at three times the load and is fixed before launch.', resources: { 'system-design': 'Use the primer as a review guide', 'ocw-analytics-edge': 'See how data is used to make decisions' } }),
    ], [proj('scale-design-capstone', 'A large-scale data system design with numbers', 'Design a system for a stated workload of 50 TB and 20,000 events per second, with storage, streaming, batch jobs, consistency choices, cost, governance and a review of failure modes.', 'It is the capstone for architect roles.', ['Architecture', 'Cost', 'Governance'], ['python'],
      ['State the workload: Sizes, rates, latency needs and the questions to answer.', 'Choose the storage: Formats, partitioning and replication with computed space.', 'Choose the processing: Batch and stream parts with the reasons for each tool.', 'Compute the cost: Storage, compute and transfer per month.', 'Add governance: Access, retention and a deletion workflow.', 'Review the failures: Failure modes, blast radius and the first limit at ten times the load.'], ['The design document', 'The calculations', 'The review'], 'Every choice is backed by a number and the review names real risks.',
      [['Numbers support the design', 30, 'Computed.'], ['Trade-offs are honest', 25, 'Alternatives shown.'], ['Governance is included', 20, 'Deletion works.'], ['Review is useful', 25, 'Risks with actions.']], ['Choosing tools by fashion', 'Ignoring cost and deletion'], ['Add a multi-region plan'], 'Publish the document.', 'Explain what you would drop to keep it simple.', 'Python and a spreadsheet.')]),
  ],
};
