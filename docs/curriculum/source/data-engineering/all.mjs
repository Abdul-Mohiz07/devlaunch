import { m, proj, lvl, sql, nr } from '../_h.mjs';
const T = ['python', 'postgresql'];
export default {
  index: {
    introduction: ['Data engineers build the systems that move data from where it is created to where people can use it: reports, models and products. The work is about reliability: pipelines that run every day, produce the same answer when repeated and tell you when something is wrong.', 'You learn Python and SQL for pipelines, file formats, modelling with star schemas, extraction with retries, idempotent and incremental loads, transformations with tests, orchestration, data quality, containers, warehouses and lakes, streaming and change data capture, schema evolution, lineage, privacy and cost. Samples use SQLite and plain Python so that they run on a laptop.'],
    whoFor: 'Learners who want to become data engineers or analytics engineers, analysts who want to build reliable data flows, and developers who maintain data systems.',
    prerequisites: 'Basic Python and SQL help. Level one reviews both for pipeline work.',
    start: 'Begin with "What data engineering is". If you already write SQL and Python, take the placement check.',
    equipment: 'A computer with 16 to 32 GB of memory is comfortable; 8 GB works for the samples. Python, PostgreSQL and Docker are free. Use test data and never practise deletions on production systems.',
    careers: [
      { title: 'Data engineer', stage: 'entry', does: 'Builds and maintains pipelines and warehouses and fixes failed loads. Reachable after the Intermediate level.', skills: ['Python', 'SQL', 'Orchestration', 'Data modelling'], tools: ['python', 'postgresql'], interview: ['How do you make a load safe to repeat?', 'How do you detect bad data?'] },
      { title: 'Analytics engineer', stage: 'entry', does: 'Turns raw tables into tested, documented models for analysts. Reachable after the Intermediate level.', skills: ['SQL', 'Modelling', 'Testing', 'Documentation'], tools: ['postgresql', 'dbeaver'], interview: ['Design a star schema for orders.'] },
      { title: 'ETL developer', stage: 'entry', does: 'Writes and schedules extraction and loading jobs. Reachable after the Foundation level.', skills: ['SQL', 'Scripting', 'Scheduling'], tools: ['python'], interview: ['How do you load only new rows?'] },
    ],
    career: { overview: 'Companies with data need people who make it trustworthy and available, so data engineering is a common route into data teams. Employers value pipelines that are tested, repeatable and monitored more than a long list of tools. Cloud certifications exist and cost money, so check each issuer.', entryRoutes: ['Build and publish an end-to-end pipeline project with tests', 'Move from analyst or developer roles into pipeline work', 'Contribute to open-source data tools or documentation', 'Complete a public course project and write about the design'], portfolio: ['A pipeline with extraction, incremental load, tests and a schedule', 'A star schema with a slowly changing dimension and queries', 'A data quality report with alerts and a runbook'], certifications: [['microsoft-certifications', 'Useful if the employer uses Microsoft data services. The exams cost money; check the issuer.'], ['aws-solutions-architect', 'Named from general knowledge and not checked online. Look at the issuer site before you pay.']] },
    readiness: ['I can load files and APIs into tables safely', 'I can design a star schema and explain its grain', 'I can write an idempotent incremental load', 'I can add tests that stop bad data', 'I can describe a DAG and retries', 'I can explain partitions, files and when to use a lake', 'I can describe change data capture and its limits', 'I can handle schema changes and deletion requests'],
    specializations: ['Streaming platforms', 'Analytics engineering', 'Data platform and cost', 'Data governance and privacy'],
  },
  levels: [
    lvl('You can say what data engineering is and move simple files into tables.', [
      m('what-de-is', 'What data engineering is', 'Pipelines are the plumbing of a data team, and good plumbing is invisible until it fails.', ['Describe sources, pipelines and consumers', 'Compare ETL and ELT', 'State what makes a pipeline reliable'], { 'Pipeline': 'A series of steps that moves and prepares data.', 'ETL': 'Extract, transform, then load.', 'ELT': 'Extract, load, then transform inside the warehouse.' },
        'Data starts in sources such as applications, files and sensors, passes through a pipeline and arrives in a store where analysts and models use it. With ELT you load raw data first and transform it inside the warehouse, which keeps the raw copy and uses the power of the warehouse. A reliable pipeline can be repeated, tells you when it fails and can be explained by its documentation.', 'The sample runs a tiny pipeline of three steps and counts rows at each step.',
        `
raw = [{"id": 1, "amount": "10.5"}, {"id": 2, "amount": "oops"}, {"id": 3, "amount": "7"}]
def transform(r):
    try: return {"id": r["id"], "amount": float(r["amount"])}
    except ValueError: return None
clean = [x for x in map(transform, raw) if x]
print("in:", len(raw), "out:", len(clean), "rejected:", len(raw) - len(clean), "sum:", sum(x["amount"] for x in clean))
`, ['Draw a pipeline for a data source that you know with extraction, storage and a report.', 'You mark where it could fail.'],
        [['A step receives 1,000 rows and rejects 30. How many rows continue?', 970, 0, '1000 - 30', 'Subtract the rejected rows.'], ['What does ELT do first?', 'Loads raw data', 'Deletes the source', 'Builds charts', 'Raw data is kept before transforming.'], ['Why count rows at each step?', 'To see where data is lost', 'To make it faster', 'To save disk', 'Counts expose silent loss.']],
        { tools: T, skills: ['Data pipelines', 'ETL and ELT'], example: 'A nightly job silently loses 8 percent of rows after a format change, and row counts at each step would have shown it.', resources: { 'de-zoomcamp': 'Read the course outline', 'turing-way': 'Read about reproducible work' } }),
      m('files-formats', 'Files and formats: CSV, JSON and columnar', 'The format decides size, speed and how safely types are kept.', ['Read CSV and JSON safely', 'Explain row and column formats', 'Handle encoding and dates'], { 'CSV': 'Plain text with values separated by commas.', 'Columnar format': 'A file layout that stores each column together.', 'Encoding': 'The way text is turned into bytes.' },
        'CSV is simple but has no types, so numbers and dates must be parsed and checked. JSON keeps nesting but repeats names in every record. Columnar formats such as Parquet store each column together, compress well and let a query read only the columns it needs, which makes them the usual choice for analysis. Always set the encoding and the date format explicitly, because defaults differ between systems.', 'The sample compares the size of a row layout and a column layout of repeated values.',
        `
import json, csv, io
rows = [{"city": "Lahore", "temp": 31.5, "day": "2026-12-01"}] * 1000
as_json = len(json.dumps(rows))
buf = io.StringIO(); w = csv.DictWriter(buf, fieldnames=["city", "temp", "day"]); w.writeheader(); w.writerows(rows)
cols = {k: [r[k] for r in rows] for k in rows[0]}
print("json bytes:", as_json, "csv bytes:", len(buf.getvalue()), "| distinct per column:", {k: len(set(v)) for k, v in cols.items()})
`, ['Load a CSV with a date column and a missing value and list what you had to decide.', 'You state your date format and how you treat blanks.'],
        [['A column has 1,000 values but only 4 distinct ones. How many distinct values can a dictionary hold?', 4, 0, '4', 'Dictionary encoding stores each distinct value once.'], ['Why do columnar formats read faster for analysis?', 'They read only needed columns', 'They are text', 'They are smaller than zero', 'Queries touch few columns.'], ['Why set the encoding explicitly?', 'Defaults differ between systems', 'It is optional', 'It speeds disks', 'Wrong guesses garble text.']],
        { tools: ['python'], skills: ['File formats', 'Parsing'], example: 'A date such as 03/04/2026 loads as March in one system and April in another, and an explicit format fixes it.', resources: { 'arrow-docs': 'Read about columnar memory', 'python-tutorial': 'Use the csv and json modules', 'duckdb-docs': 'See how DuckDB reads files' } }),
      m('python-sql-pipelines', 'Python and SQL together', 'Most pipelines are Python for control and SQL for the heavy lifting.', ['Run parameterised SQL from Python', 'Load rows in a transaction', 'Check counts after a load'], { 'Parameter': 'A value passed separately from the SQL text.', 'Transaction': 'A group of operations that succeed or fail together.', 'Bulk insert': 'Inserting many rows in one call.' },
        'Python reads files, calls APIs and controls the order of steps, while SQL filters, joins and aggregates close to the data. Pass values as parameters, never by joining text, and wrap a load in a transaction so that a failure leaves the table as it was. After the load, compare the number of rows with the source and fail loudly if they differ.', 'The sample loads rows in a transaction and verifies the count.',
        `
import sqlite3
db = sqlite3.connect(":memory:"); db.execute("CREATE TABLE sales(id INTEGER PRIMARY KEY, amount REAL NOT NULL)")
src = [(1, 10.0), (2, 20.0), (3, 5.5)]
with db:
    db.executemany("INSERT INTO sales VALUES (?, ?)", src)
n = db.execute("SELECT count(*), sum(amount) FROM sales").fetchone()
assert n[0] == len(src), "row count mismatch"
print(n)
`, ['Write a load that fails on one bad row and leaves the table empty.', 'You prove it with a count.'],
        [['Three rows of 10, 20 and 5.5 sum to which total?', 35.5, 0, '10 + 20 + 5.5', 'Add the amounts.'], ['Why use a transaction for a load?', 'A failure leaves no half-loaded data', 'It is shorter', 'It encrypts', 'All or nothing.'], ['Why pass values as parameters?', 'It prevents injection and quoting errors', 'It is longer', 'It slows queries', 'Values stay separate from the SQL.']],
        { tools: ['python', 'postgresql'], skills: ['SQL from Python', 'Transactions'], example: 'A load crashes at row 5,000 of 10,000 and leaves half the data, and a transaction would have kept the table clean.', resources: { 'cs50p': 'Review Python basics', 'postgres-tutorial': 'Review SQL basics', 'pgexercises': 'Practise SQL' }, replaces: ['data-engineering-m1'] }),
    ]),
    lvl('You can model data in a star schema and extract data from APIs reliably.', [
      m('star-schema', 'Star schemas and grain', 'A warehouse is organised so that questions about facts by dimensions are easy and fast.', ['Define fact and dimension tables', 'State the grain of a fact table', 'Write a query across a star schema'], { 'Fact table': 'A table of events or measurements.', 'Dimension': 'A table that describes the things around facts.', 'Grain': 'What one row of the fact table represents.' },
        'A fact table holds measurements such as order lines, and dimension tables hold descriptions such as product, customer and date. State the grain first, for example one row per order line, because every column must fit it and mixing grains breaks sums. Queries then join the fact to the dimensions and group by their attributes, and a date dimension makes calendars easy.', 'The sample builds a tiny star schema and answers a question.',
        sql(`
CREATE TABLE dim_product(product_id INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE fact_sales(order_id INTEGER, product_id INTEGER, qty INTEGER, revenue REAL);
INSERT INTO dim_product VALUES (1,'pen','office'),(2,'desk','furniture'),(3,'lamp','furniture');
INSERT INTO fact_sales VALUES (10,1,5,10),(10,2,1,120),(11,3,2,40),(12,1,3,6);
SELECT p.category, sum(f.revenue) AS revenue, sum(f.qty) AS units
FROM fact_sales f JOIN dim_product p USING(product_id) GROUP BY p.category ORDER BY revenue DESC;
`), ['Design a star schema for a library and state the grain in one line.', 'Every column fits the grain.'],
        [['Revenue rows of 10, 120, 40 and 6 give which total?', 176, 0, '10 + 120 + 40 + 6', 'Add the four rows.'], ['What does the grain describe?', 'What one fact row represents', 'The disk size', 'The server name', 'It fixes the meaning of every row.'], ['What goes in a dimension table?', 'Descriptions such as product or customer', 'Raw logs', 'Passwords', 'They describe the context of facts.']],
        { tools: ['postgresql', 'dbeaver'], skills: ['Dimensional modelling', 'Warehouse design'], example: 'Sales are summed from a table with mixed grain, and totals are wrong by the number of lines per order.', resources: { 'postgres-tutorial': 'Review joins and aggregates', 'cs50-sql': 'Study database design' }, replaces: ['data-engineering-m2'] }),
      m('scd-dimensions', 'Slowly changing dimensions', 'Customers move and products change, and reports must show history as it was.', ['Compare type 1 and type 2 changes', 'Add valid-from and valid-to columns', 'Query the version valid at a date'], { 'SCD type 1': 'Overwrite the old value.', 'SCD type 2': 'Add a new row and keep the old one with dates.', 'Surrogate key': 'A generated key that identifies a version of a row.' },
        'If a customer moves from one city to another, type 1 overwrites the city and old reports change, while type 2 closes the old row with an end date and adds a new row. Each version gets its own surrogate key, and facts refer to the key that was valid when they happened. To find the current row, filter on the open end date.', 'The sample applies a type 2 change.',
        `
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE dim_cust(sk INTEGER PRIMARY KEY, cust_id INT, city TEXT, valid_from TEXT, valid_to TEXT); INSERT INTO dim_cust(cust_id, city, valid_from, valid_to) VALUES (7, 'Lahore', '2025-01-01', '9999-12-31');")
def change(cust, city, day):
    with db:
        db.execute("UPDATE dim_cust SET valid_to = ? WHERE cust_id = ? AND valid_to = '9999-12-31'", (day, cust))
        db.execute("INSERT INTO dim_cust(cust_id, city, valid_from, valid_to) VALUES (?, ?, ?, '9999-12-31')", (cust, city, day))
change(7, "Karachi", "2026-06-01")
print(db.execute("SELECT city FROM dim_cust WHERE cust_id = 7 AND '2026-01-15' BETWEEN valid_from AND valid_to AND valid_to > '2026-01-15'").fetchall(), db.execute("SELECT count(*) FROM dim_cust").fetchone())
`, ['Describe which attributes of your own data need history and which can be overwritten.', 'You choose type 1 or 2 for each.'],
        [['A customer changes city twice. How many rows exist for the customer with type 2?', 3, 0, '1 + 2', 'The original plus two changes.'], ['What does type 1 do?', 'Overwrites the old value', 'Keeps history', 'Deletes the customer', 'Old reports then change.'], ['Why use a surrogate key?', 'Each version needs its own identity', 'It is shorter', 'It is secret', 'Facts must point to a version.']],
        { tools: ['python', 'postgresql'], skills: ['History in dimensions', 'SQL updates'], example: 'A report of sales by region changes after a salesperson is reassigned, because the old region was overwritten.', resources: { 'postgres-manual': 'Read about date ranges', 'dbt-docs': 'See snapshots in the docs' } }),
      m('extraction-retries', 'Extraction from APIs with pagination and retries', 'APIs fail, slow down and return data in pages, so extraction must be patient and careful.', ['Page through results', 'Retry with backoff', 'Respect rate limits'], { 'Pagination': 'Returning results in pages.', 'Backoff': 'Waiting longer after each failed try.', 'Rate limit': 'A limit on the number of requests.' },
        'Request one page at a time and follow the cursor until it is empty, and save the cursor so that a restart continues instead of beginning again. When a call fails with a temporary error, wait and retry with a growing delay, and add some random jitter so that many jobs do not retry together. Respect the limits and the terms of the provider, and keep the secret key outside the code.', 'The sample pages through a fake API that fails twice.',
        `
import random
random.seed(1)
data = list(range(1, 26)); calls = {"n": 0}
def api(cursor, size=10):
    calls["n"] += 1
    if calls["n"] in (2, 3): raise TimeoutError("temporary")
    return data[cursor:cursor + size], (cursor + size if cursor + size < len(data) else None)
def fetch():
    out, cur, waits = [], 0, []
    while cur is not None:
        for attempt in range(5):
            try: page, cur_next = api(cur); break
            except TimeoutError: waits.append(2 ** attempt)
        out += page; cur = cur_next
    return out, waits
rows, waits = fetch(); print(len(rows), "rows | waits:", waits)
`, ['Write the steps of an extractor that survives a crash in the middle of a run.', 'It stores the cursor after each page.'],
        [['25 rows in pages of 10 need how many pages?', 3, 0, '-(-25 // 10)', 'Ten, ten and five.'], ['Why add jitter to retries?', 'Jobs do not retry at the same moment', 'It is faster', 'It hides errors', 'It spreads the load.'], ['Where should the API key live?', 'Outside the code', 'In the repository', 'In a comment', 'Secrets must not be committed.']],
        { tools: ['python'], skills: ['API extraction', 'Resilience'], example: 'An extractor restarts from page one after every crash and takes six hours instead of one, and a saved cursor would have fixed it.', resources: { 'fastapi-tutorial': 'See how APIs are built', 'python-tutorial': 'Read about exceptions' } }),
    ], [proj('first-warehouse', 'A small warehouse: files in, star schema out', 'Load CSV and JSON files into raw tables, build a star schema with a type 2 dimension and answer five business questions with SQL and tests on counts.', 'It shows the whole path from source to a model that people can query.', ['Python and SQL', 'Modelling', 'Testing'], ['python', 'postgresql'],
      ['Pick the sources: Choose two public files and describe each field.', 'Load the raw tables: Use a transaction and check counts.', 'State the grain: Write it down and design the dimensions.', 'Build the star schema: Fact table, three dimensions and one type 2 dimension.', 'Answer five questions: Write queries and compare totals with the raw data.', 'Write the notes: How to rerun everything and what the tests check.'], ['The scripts', 'The queries', 'The notes'], 'Totals in the star schema match the raw data and the pipeline can be rerun from scratch.',
      [['Raw load is safe', 25, 'Transaction and counts.'], ['Model fits the grain', 25, 'No mixed grain.'], ['History is handled', 25, 'Type 2 works.'], ['Tests and notes', 25, 'Reproducible.']], ['Mixing grains in one fact table', 'Overwriting history by mistake'], ['Add a date dimension'], 'Publish the repository with sample data.', 'Explain your grain and one decision you regret.', 'Python, SQLite or PostgreSQL.')]),
    lvl('You can load data safely and repeatedly, and transform it with tests.', [
      m('idempotent-loads', 'Idempotent loads', 'A job that can be run twice without harm is far easier to operate.', ['Explain idempotency', 'Use upsert and delete-and-reload', 'Prove that two runs give the same result'], { 'Idempotent': 'Running again gives the same result as running once.', 'Upsert': 'Update the row if it exists, otherwise insert it.', 'Natural key': 'A key that comes from the data itself.' },
        'Retries and reruns are normal in pipelines, so a load must not create duplicates when it runs twice. Use a key and an upsert, or delete the partition of the day and load it again inside one transaction. Prove it by running the job twice and comparing the row counts and a checksum.', 'The sample loads the same batch twice and keeps one copy of each row.',
        `
import sqlite3
db = sqlite3.connect(":memory:"); db.execute("CREATE TABLE t(id INTEGER PRIMARY KEY, v REAL)")
batch = [(1, 1.5), (2, 2.5), (3, 4.0)]
def load():
    with db: db.executemany("INSERT INTO t VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET v = excluded.v", batch)
load(); load()
print(db.execute("SELECT count(*), sum(v) FROM t").fetchone())
`, ['Run your own loader twice and show that counts and sums do not change.', 'You record both runs.'],
        [['A batch of 3 rows is loaded twice with an upsert. How many rows are in the table?', 3, 0, '3', 'The second run updates the same keys.'], ['What breaks idempotency?', 'Plain inserts without a key', 'Upserts', 'Transactions', 'Duplicates appear on rerun.'], ['How do you prove it?', 'Run twice and compare', 'Read the code once', 'Hope', 'Compare counts and a checksum.']],
        { tools: ['python', 'postgresql'], skills: ['Idempotent design', 'Upserts'], example: 'A retry after a timeout doubles yesterday revenue because the load used plain inserts.', resources: { 'postgres-manual': 'Read about INSERT ON CONFLICT', 'airflow-docs': 'Read about retries and idempotence' } }),
      m('incremental-loads', 'Incremental loads and watermarks', 'Loading everything every night does not scale, so pipelines load only what changed.', ['Use a high-watermark column', 'Handle late data with an overlap', 'Compare full and incremental cost'], { 'Watermark': 'The largest timestamp that has been loaded.', 'Late data': 'Records that arrive after their time.', 'Overlap': 'Reading a bit before the watermark to catch late rows.' },
        'Store the highest updated-at time that you loaded and ask the source only for rows after it. Because some rows arrive late, read from a little before the watermark and let the upsert remove the duplicates. An incremental job moves a small share of the data, so its cost depends on change volume and not on table size. Occasionally run a full comparison to catch rows that were missed.', 'The sample moves only new rows and counts the work.',
        `
src = [(i, f"2026-12-{(i % 27) + 1:02d}") for i in range(1, 2001)]
watermark = "2026-12-24"; overlap_days = 1
cut = f"2026-12-{int(watermark[-2:]) - overlap_days:02d}"
moved = [r for r in src if r[1] >= cut]
print("full load rows:", len(src), "| incremental rows:", len(moved), "| share:", round(len(moved) / len(src) * 100, 1), "%")
`, ['Choose a watermark column for a table of your own and say what could go wrong with it.', 'You name one case of late or deleted rows.'],
        [['A table has 2,000 rows and 5 percent change daily. How many rows is the daily incremental load?', 100, 0, '2000 * 0.05', 'Five percent of the rows.'], ['Why read before the watermark?', 'Late rows are caught', 'It is shorter', 'It deletes data', 'Overlap with upsert is safe.'], ['What can a watermark not detect?', 'Deleted rows', 'New rows', 'Updated rows', 'Deletes leave nothing to read.']],
        { tools: ['python', 'postgresql'], skills: ['Incremental loading', 'Late data'], example: 'A nightly full load takes nine hours and grows each month, and an incremental load finishes in ten minutes.', resources: { 'de-zoomcamp': 'Study the batch processing modules', 'airflow-docs': 'See backfills and schedules' } }),
      m('transformations-tests', 'Transformations and tests in SQL', 'Models built in layers with tests catch bad data before anyone sees it.', ['Layer raw, staging and mart models', 'Write tests for keys and values', 'Document models'], { 'Staging model': 'A cleaned copy of a raw table.', 'Mart': 'A model built for one business area.', 'Test': 'A check that a rule about the data holds.' },
        'Keep the raw data as it arrived, clean and rename it in staging models and build marts for business questions on top. Tools such as dbt run these models in order and test them: a column should be unique, never empty, in a list of values or refer to another table. A failing test stops the run, so bad data does not reach the reports.', 'The sample runs three tests on a table and fails on bad rows.',
        `
rows = [{"id": 1, "status": "paid", "amt": 10}, {"id": 2, "status": "paid", "amt": -5}, {"id": 2, "status": "lost", "amt": 3}, {"id": 4, "status": None, "amt": 8}]
tests = {"unique id": len({r["id"] for r in rows}) == len(rows), "no null status": all(r["status"] for r in rows), "amount >= 0": all(r["amt"] >= 0 for r in rows)}
print(tests, "-> STOP" if not all(tests.values()) else "-> go")
`, ['Write five tests for a table of your own and run them on data that you broke on purpose.', 'Each broken rule is detected.'],
        [['Four rows have the ids 1, 2, 2 and 4. How many duplicate rows exist?', 1, 0, '4 - 3', 'Four rows but three distinct ids.'], ['What happens when a test fails?', 'The run stops', 'The data is deleted', 'The test is ignored', 'Bad data must not move on.'], ['What is a staging model?', 'A cleaned copy of raw data', 'A chart', 'A backup', 'It standardises names and types.']],
        { tools: ['postgresql', 'python'], skills: ['SQL modelling', 'Data tests'], example: 'A duplicate customer id doubles revenue in the dashboard, and a unique test would have stopped the run.', resources: { 'dbt-docs': 'Read the guide on models and tests', 'gx-docs': 'See expectation style checks' }, replaces: ['data-engineering-m3'] }),
    ], [proj('incremental-pipeline', 'An incremental pipeline with tests and a rerun proof', 'Build a pipeline that extracts from a paged source, loads incrementally with a watermark, transforms with tests and proves idempotency.', 'It shows the habits that employers value most: repeatable and tested loads.', ['Incremental loads', 'Idempotency', 'Testing'], ['python', 'postgresql'],
      ['Create the source: A small paged API or files that gain new rows each day.', 'Extract with retries: Save a cursor and simulate two failures.', 'Load incrementally: Use a watermark with an overlap and an upsert.', 'Transform and test: Staging model, a mart and five tests.', 'Prove idempotency: Run twice, compare counts and a checksum.', 'Write the runbook: What to do when a run fails halfway.'], ['The code', 'The test results', 'The runbook'], 'Two runs give the same data and a broken row makes a test fail.',
      [['Extraction is resilient', 25, 'Retries and cursor.'], ['Load is idempotent', 30, 'Proof.'], ['Tests are meaningful', 25, 'Catch real faults.'], ['Runbook is usable', 20, 'Clear steps.']], ['Plain inserts without a key', 'Tests that never fail'], ['Add late data on purpose'], 'Publish the repository with sample data.', 'Explain how you handle deleted rows.', 'Python and PostgreSQL.')]),
    lvl('You can orchestrate jobs, keep data quality high and run pipelines in containers.', [
      m('orchestration-dag', 'Orchestration and dependency graphs', 'Jobs depend on each other, and a scheduler runs them in the right order and retries failures.', ['Describe a DAG', 'Write a small dependency runner', 'Explain retries, backfills and schedules'], { 'DAG': 'A directed acyclic graph of tasks and their dependencies.', 'Backfill': 'Running a job for past dates.', 'Scheduler': 'A program that starts jobs on time or on events.' },
        'A DAG says that task C needs A and B. The orchestrator runs ready tasks, retries failures and records their state, and a cycle is an error because nothing could start. Schedules refer to the data interval that a run covers, not to the time when it runs, which makes backfills simple. Tools such as Airflow provide this, but the idea fits in a few lines.', 'The sample orders tasks with a topological sort and detects a cycle.',
        `
deps = {"extract": [], "clean": ["extract"], "model": ["clean"], "report": ["model", "quality"], "quality": ["clean"]}
def order(deps):
    done, out = set(), []
    while len(done) < len(deps):
        ready = [t for t in deps if t not in done and all(d in done for d in deps[t])]
        if not ready: raise ValueError("cycle")
        for t in sorted(ready): done.add(t); out.append(t)
    return out
print(order(deps))
try: order({"a": ["b"], "b": ["a"]})
except ValueError as e: print("error:", e)
`, ['Draw the DAG of a pipeline of yours and mark which tasks can run in parallel.', 'At least two tasks run in parallel.'],
        [['A DAG has 5 tasks and 2 can run in parallel at one step. What is the smallest number of steps?', 4, 0, '4', 'Extract, clean, then two together, then report: four steps.'], ['What is a backfill?', 'Running a job for past dates', 'A faster disk', 'A copy of code', 'It fills in older data intervals.'], ['Why is a cycle an error?', 'No task could start', 'It is slow', 'It uses memory', 'Each task waits for another.']],
        { tools: ['python', 'docker-desktop'], skills: ['Orchestration', 'DAG design'], example: 'A report runs before its data is loaded because two jobs were scheduled by the clock, and dependencies would have ordered them.', resources: { 'airflow-docs': 'Read the core concepts', 'de-zoomcamp': 'Follow the orchestration module' }, replaces: ['data-engineering-m4'] }),
      m('data-quality', 'Data quality checks and monitoring', 'Data that is late, missing or wrong is worse than no data, because people trust it.', ['Measure freshness, volume and validity', 'Set thresholds and alerts', 'Quarantine bad rows'], { 'Freshness': 'How recently the data was updated.', 'Volume check': 'A check of the number of rows against what is normal.', 'Quarantine': 'A separate place for rows that failed checks.' },
        'Check that data arrived on time, that the row count is close to what is normal, that values are valid and that totals match the source. Instead of dropping bad rows silently, write them to a quarantine table with the reason, so that someone can fix the cause. Alert when a check fails, and keep the thresholds in code so that changes are reviewed.', 'The sample checks volume against a normal range.',
        `
history = [10100, 9900, 10250, 10050, 9950, 10200, 10000]
mean = sum(history) / len(history); sd = (sum((x - mean) ** 2 for x in history) / (len(history) - 1)) ** 0.5
today = 6100
print("mean:", round(mean), "sd:", round(sd), "z:", round((today - mean) / sd, 1), "->", "ALERT" if abs(today - mean) > 3 * sd else "ok")
`, ['Write four checks for a table of yours and the threshold for each.', 'One check is about freshness.'],
        [['The normal volume is 10,000 rows and today there are 6,100. How many rows are missing?', 3900, 0, '10000 - 6100', 'Normal minus actual.'], ['What should you do with rows that fail validation?', 'Quarantine them with the reason', 'Drop them silently', 'Fix them at random', 'Someone must find the cause.'], ['What does freshness measure?', 'How recently data was updated', 'Disk age', 'Row width', 'Late data misleads users.']],
        { tools: ['python', 'postgresql'], skills: ['Data quality', 'Monitoring'], example: 'A source silently sends half the usual rows for three days and nobody notices until a monthly report is wrong, and a volume check would have caught it on day one.', resources: { 'gx-docs': 'Read how expectations are written', 'grafana-docs': 'See dashboards for checks' } }),
      m('docker-environments', 'Containers and reproducible environments', 'A pipeline that runs only on one laptop is a risk, so the environment is described and packaged.', ['Write a Dockerfile for a job', 'Pin dependencies', 'Pass configuration safely'], { 'Image': 'A packaged environment for running a program.', 'Pinned version': 'A dependency fixed to an exact version.', 'Environment variable': 'A setting that is passed to a program from outside.' },
        'A container image bundles the code, the runtime and the libraries, so the job behaves the same on every machine. Pin the versions of dependencies and the base image, keep secrets out of the image and pass them as environment variables or from a secret store. A small image builds and starts faster and has fewer parts to attack. The example is shown and not run.', 'The Dockerfile packages a small job.',
        nr('dockerfile', `
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY job.py .
ENV TZ=UTC
USER nobody
CMD ["python", "job.py"]
`), ['Write a requirements file with pinned versions and explain why each pin helps.', 'A rebuild gives the same environment.'],
        [['An image has 5 layers of 120 MB each. What is the total size in MB?', 600, 0, '5 * 120', 'Layers add up.'], ['Why pin versions?', 'Builds are repeatable', 'It makes them shorter', 'It hides errors', 'Updates cannot change behaviour silently.'], ['Where do secrets belong?', 'Outside the image', 'In the Dockerfile', 'In the repository', 'Images can be shared and read.']],
        { tools: ['docker-desktop', 'python'], skills: ['Containers', 'Reproducibility'], example: 'A job fails in production because a library updated overnight, and pinned versions would have kept the old behaviour.', resources: { 'docker-docs': 'Read the best practices', 'pro-git': 'Review version control' } }),
    ], [proj('orchestrated-quality-pipeline', 'An orchestrated pipeline with quality checks in a container', 'Package a pipeline in a container, run it with a small dependency runner or Airflow, add quality checks with a quarantine table and alerts, and run a backfill.', 'It shows mid-level engineering: orchestration, quality and reproducibility.', ['Orchestration', 'Data quality', 'Containers'], ['docker-desktop', 'python'],
      ['Describe the DAG: Tasks, dependencies and the data interval of a run.', 'Package the job: A Dockerfile with pinned dependencies.', 'Write the runner: A scheduler or Airflow DAG with retries.', 'Add quality checks: Freshness, volume and validity with a quarantine table.', 'Run a backfill: Process a week of past dates and compare counts.', 'Simulate failures: Break a source and show the alert and the quarantine.'], ['The container files', 'The DAG', 'The quality report'], 'A broken source produces an alert and a quarantine, and the backfill gives the same results as daily runs.',
      [['DAG and retries are correct', 25, 'Order and retry.'], ['Quality checks catch faults', 30, 'Alert shown.'], ['Environment is reproducible', 20, 'Pinned and packaged.'], ['Backfill is verified', 25, 'Counts match.']], ['Running jobs by clock time only', 'Dropping bad rows silently'], ['Add a data freshness dashboard'], 'Publish the repository and report.', 'Explain how a late run is handled.', 'Docker and Python.')]),
    lvl('You can design stores for large data, handle streams and change schemas safely.', [
      m('warehouse-lake-partitions', 'Warehouses, lakes and partitions', 'Where and how you store data decides cost and speed, and partitions keep queries from reading everything.', ['Compare a warehouse and a lake', 'Partition data by date', 'Estimate scanned data and cost'], { 'Data lake': 'Cheap storage of files in many formats.', 'Partition': 'A part of a table kept apart, often by date.', 'Table format': 'A layer such as Iceberg or Delta that adds tables to files.' },
        'A warehouse offers fast SQL on managed tables, and a lake stores raw files cheaply and flexibly. Table formats add transactions and schema changes to files in a lake. Partitioning by date means that a query for one day reads one part instead of the whole table, which cuts time and, in many services, the bill that is based on data scanned. Too many tiny files hurt, so compact them.', 'The sample compares data scanned with and without partitions.',
        `
days, gb_per_day, price_per_tb = 365, 8, 5.0
full = days * gb_per_day / 1000
one_week = 7 * gb_per_day / 1000
print("scan whole year:", full, "TB cost", round(full * price_per_tb, 2), "| scan one week with partitions:", one_week, "TB cost", round(one_week * price_per_tb, 3))
`, ['Choose a partition column for a table of yours and say what query it speeds up and what it makes slower.', 'You name a bad choice.'],
        [['A year of 8 GB per day is how many GB?', 2920, 0, '365 * 8', 'Days times size.'], ['What does partitioning by date help?', 'Queries for a period read less', 'Writes become impossible', 'Disks become faster', 'Only the needed parts are scanned.'], ['Why compact small files?', 'Many tiny files slow queries', 'They are illegal', 'They use colour', 'Overhead per file adds up.']],
        { tools: ['python'], skills: ['Lakes and warehouses', 'Partitioning'], example: 'A dashboard scans three years of data to show last week, and date partitions cut the cost by 99 percent.', resources: { 'iceberg-docs': 'Read the table format overview', 'delta-docs': 'See the transaction log idea', 'trino-docs': 'Study query engines on lakes' }, replaces: ['data-engineering-m5'] }),
      m('distributed-processing', 'Distributed processing basics', 'When data does not fit on one machine, work is split into tasks, and moving data between machines is the main cost.', ['Describe map and reduce steps', 'Explain a shuffle', 'Decide when one machine is enough'], { 'Partition of data': 'A chunk of data processed by one task.', 'Shuffle': 'Moving data between machines to group it.', 'Skew': 'Uneven chunks that leave some tasks much slower.' },
        'Engines such as Spark split a dataset into chunks, apply the same function to each chunk in parallel and combine the results. A grouping needs a shuffle, which sends rows with the same key to the same machine over the network and is usually the slowest step. Skew, where one key holds most rows, leaves one task running long. If the data fits in memory of one machine, a single process is simpler and often faster.', 'The sample simulates a word count with chunks and a combine step, and checks for skew.',
        `
from collections import Counter
text = ("data pipeline data lake data " * 4 + "stream " * 2).split()
chunks = [text[i::3] for i in range(3)]
partial = [Counter(c) for c in chunks]
total = sum(partial, Counter())
print(total.most_common(3), "| chunk sizes:", [len(c) for c in chunks], "| max/avg:", round(max(map(len, chunks)) / (len(text) / 3), 2))
`, ['Describe a job of yours as map, shuffle and reduce and say where the data crosses the network.', 'You identify the key that may be skewed.'],
        [['A dataset of 600 GB is split into 200 chunks. How many GB is one chunk on average?', 3, 0, '600 / 200', 'Divide evenly.'], ['Which step is usually the most expensive?', 'The shuffle', 'The print', 'The comment', 'It moves data over the network.'], ['When is one machine enough?', 'When the data fits in memory', 'Never', 'Always', 'Distribution adds complexity.']],
        { tools: ['python'], skills: ['Distributed processing', 'Performance thinking'], example: 'A grouping by country is slow because one country holds 60 percent of rows, and salting the key spreads the work.', resources: { 'spark-docs': 'Read the quick start', 'beam-docs': 'See the unified model for batch and streams' } }),
      m('streaming-cdc', 'Streaming and change data capture', 'Some data must arrive within seconds, and database changes can be copied without heavy queries.', ['Describe a log-based message system', 'Explain delivery guarantees', 'Describe change data capture'], { 'Topic': 'A named stream of messages.', 'Offset': 'The position of a consumer in the stream.', 'CDC': 'Change data capture, copying each change of a database as an event.' },
        'A streaming platform such as Kafka keeps messages in an ordered log, and each consumer remembers its offset so that it can continue after a crash. Delivery is usually at least once, so consumers must be idempotent. Change data capture reads the database log and publishes every insert, update and delete, which gives a low-load copy and also captures deletes that a watermark cannot see.', 'The sample replays events and shows that a duplicate does not change the result.',
        `
events = [("o1", "created", 10), ("o1", "paid", 10), ("o2", "created", 7), ("o1", "paid", 10), ("o2", "deleted", 0)]
state, seen = {}, set()
for i, (k, kind, v) in enumerate(events):
    key = (k, kind)
    if key in seen and kind != "deleted": continue          # duplicate delivery
    seen.add(key)
    if kind == "deleted": state.pop(k, None)
    else: state[k] = (kind, v)
print(state, "| events:", len(events), "applied:", len(seen))
`, ['Describe the events that a CDC feed of an orders table would send for one order from creation to deletion.', 'You include the delete.'],
        [['Five events arrive and one is a duplicate. How many distinct events are applied?', 4, 0, '5 - 1', 'Subtract the duplicate.'], ['What does an offset record?', 'The position in the stream', 'The disk name', 'The user', 'It lets a consumer resume.'], ['What can CDC see that a watermark cannot?', 'Deletes', 'New rows', 'Updated rows', 'The log contains deletions.']],
        { tools: ['python', 'docker-desktop'], skills: ['Streaming', 'Change data capture'], example: 'A warehouse keeps rows of deleted customers because the watermark load never saw the deletes, and CDC fixes it.', resources: { 'kafka-docs': 'Read the introduction', 'beam-docs': 'See windowing ideas' } }),
    ], [proj('lake-and-stream', 'A partitioned lake with a streaming ingest and a cost estimate', 'Store events as partitioned files, ingest a simulated stream with idempotent consumers, apply CDC style deletes and estimate cost for one year.', 'It shows architect-level thinking about scale and cost.', ['Lakes', 'Streaming', 'Cost'], ['python', 'docker-desktop'],
      ['Generate events: A producer that writes orders, changes and deletes.', 'Consume idempotently: Record offsets and ignore duplicates.', 'Store partitioned files: Write by date and compact small files.', 'Query the lake: Answer three questions and record the data scanned.', 'Apply deletes: Remove a customer and prove the data is gone.', 'Estimate cost: Storage, scan and compute for one year.'], ['The code', 'The query log', 'The cost sheet'], 'Duplicates do not change totals, deletes are applied and the cost is estimated from stated assumptions.',
      [['Consumers are idempotent', 25, 'Duplicates tested.'], ['Partitioning pays off', 25, 'Scan measured.'], ['Deletes work', 25, 'Verified.'], ['Cost estimate is open', 25, 'Assumptions listed.']], ['Ignoring deletes', 'Producing thousands of tiny files'], ['Add schema evolution'], 'Publish the repository and sheet.', 'Explain why you did not use a larger system.', 'Python and Docker.')]),
    lvl('You can govern, monitor and design data platforms with privacy and cost in mind.', [
      m('schema-evolution-contracts', 'Schema evolution and data contracts', 'Sources change without warning, so contracts and compatible changes keep pipelines from breaking.', ['Tell compatible from breaking changes', 'Write a data contract', 'Detect schema drift'], { 'Schema drift': 'A source changes its structure without notice.', 'Data contract': 'An agreement on the structure and meaning of data.', 'Backward compatible': 'Old readers still work after the change.' },
        'Adding an optional column is usually compatible, while removing a column, renaming it or changing its type breaks readers. A data contract states the fields, types, meaning, freshness and owner, and the producer checks it before it publishes a change. Pipelines should compare the incoming schema with the expected one and stop or quarantine when they differ, instead of loading garbage.', 'The sample compares an incoming schema with the contract.',
        `
contract = {"id": "int", "email": "str", "amount": "float"}
incoming = {"id": "int", "email": "str", "amount": "str", "coupon": "str"}
missing = [k for k in contract if k not in incoming]
changed = [k for k in contract if k in incoming and contract[k] != incoming[k]]
added = [k for k in incoming if k not in contract]
print("breaking:", missing + changed, "| compatible additions:", added)
`, ['Write a contract for a table of yours with owner, fields, freshness and what counts as breaking.', 'It has at least five fields.'],
        [['A contract has 3 fields. One is missing and one has another type. How many are intact?', 1, 0, '3 - 2', 'Three minus two.'], ['Which change is usually compatible?', 'Adding an optional column', 'Removing a column', 'Renaming a column', 'Old readers ignore new fields.'], ['What should a pipeline do on unexpected schema?', 'Stop or quarantine', 'Load anyway', 'Delete the source', 'Garbage in must not spread.']],
        { tools: ['python'], skills: ['Schema management', 'Data contracts'], example: 'A source renames a column on Friday, the pipeline loads nulls all weekend and Monday reports are blank, and a contract check would have stopped it.', resources: { 'iceberg-docs': 'Read about schema evolution', 'gx-docs': 'See schema expectations' } }),
      m('lineage-privacy-deletion', 'Lineage, privacy and deletion', 'You must know where data came from and goes, and be able to delete it when the law or a person requires.', ['Trace lineage of a column', 'Minimise and mask personal data', 'Plan deletion across copies'], { 'Lineage': 'The path of data from its sources to its uses.', 'Pseudonymisation': 'Replacing identifiers with codes.', 'Right to erasure': 'A person asking for their data to be deleted.' },
        'Lineage tells you which reports break if a source changes and where a personal value was copied. Collect only the personal data that you need, mask or hash identifiers in analytics tables and restrict access by role. A deletion request must reach every copy: the source, the warehouse, the lake files, the backups according to their retention and the derived tables. Check the legal rules that apply to your organisation; this lesson is not legal advice.', 'The sample finds all places that hold a user id from a lineage map.',
        `
lineage = {"app.users": ["raw.users"], "raw.users": ["stg.users"], "stg.users": ["mart.customers", "mart.marketing"], "mart.customers": ["bi.dashboard"]}
def downstream(n, seen=None):
    seen = seen or set()
    for d in lineage.get(n, []):
        if d not in seen: seen.add(d); downstream(d, seen)
    return seen
d = downstream("app.users"); print(sorted(d), len(d), "places to clean on a deletion request")
`, ['Draw the lineage of one personal field in a system that you know and list every copy.', 'You mark which copy is hardest to delete.'],
        [['A field is copied into 6 tables and 1 file store. How many places need cleaning?', 7, 0, '6 + 1', 'Add the copies.'], ['What does pseudonymisation do?', 'Replaces identifiers with codes', 'Deletes everything', 'Encrypts the network', 'It reduces exposure of identities.'], ['Why track lineage?', 'To know the effect of changes and copies', 'To make files smaller', 'To skip tests', 'It shows what depends on what.']],
        { tools: ['python', 'postgresql'], skills: ['Lineage', 'Privacy'], example: 'A deletion request is handled in the source database, but the customer name remains in three marts and a data lake, and lineage would have listed them.', resources: { 'turing-way': 'Read about responsible data practice', 'dbt-docs': 'See lineage graphs in the docs' } }),
      m('monitoring-cost-platform', 'Monitoring, cost and platform design', 'A platform is judged by how reliably it runs and what it costs, and both can be measured.', ['Define service levels for data', 'Track cost per pipeline', 'Review a platform design'], { 'Data SLO': 'A target for freshness or success of a dataset.', 'Unit cost': 'The cost of processing one unit, such as a gigabyte.', 'Design review': 'A structured examination of a design before building it.' },
        'Set targets for data, for example the daily table is ready by 07:00 on 99 percent of days, and measure them. Track cost per pipeline and per gigabyte, so that growth is visible and a wasteful job stands out. In a design review, ask what fails, how it is noticed, who is called, how it is repaired and what it costs at ten times the volume, and write the answers down.', 'The sample computes a data SLO and the unit cost of three pipelines.',
        `
runs = [1] * 28 + [0, 0]                      # 1 = ready on time
slo = sum(runs) / len(runs)
pipes = {"orders": (310.0, 1240), "clicks": (940.0, 3100), "ads": (85.0, 40)}   # monthly cost, GB processed
print("on-time share:", round(slo * 100, 1), "%", "| cost per GB:", {k: round(c / g, 3) for k, (c, g) in pipes.items()})
`, ['Write a design review of a pipeline of yours in five questions and answer them.', 'One answer says what happens at ten times the volume.'],
        [['28 of 30 days are on time. What share is that in percent (1 decimal)?', 93.3, 0.1, '28 / 30 * 100', 'On time over total.'], ['What is a unit cost?', 'The cost of one unit of work', 'A server size', 'A colour', 'It shows efficiency.'], ['What does a design review ask?', 'What fails and how it is repaired', 'Which colour to use', 'Who is popular', 'It looks for weak points early.']],
        { tools: ['python'], skills: ['Reliability', 'Cost management'], example: 'A team learns that one forgotten job costs more than all others together, and a unit cost report finds it.', resources: { 'grafana-docs': 'Build dashboards for pipelines', 'airflow-docs': 'See alerting and SLAs' } }),
    ], [proj('data-platform-capstone', 'A governed data platform design with a working core', 'Deliver a small platform with a contract, tested pipelines, lineage, a deletion workflow, monitoring and a cost estimate, and write a design review.', 'It is the capstone for senior data engineering roles.', ['Governance', 'Reliability', 'Architecture'], ['python', 'postgresql'],
      ['Write the contract: Fields, types, freshness, owner and breaking changes.', 'Build the core pipeline: Extract, load, transform and test one dataset.', 'Map the lineage: A graph of sources, models and consumers.', 'Implement deletion: A workflow that removes a person from every copy and proves it.', 'Add monitoring and cost: A data SLO and a unit cost report.', 'Write the design review: Five questions and honest answers, including limits.'], ['The repository', 'The lineage map', 'The review document'], 'Deletion is verified, the SLO is measured and the review names real limits.',
      [['Contract is clear', 20, 'Breaking changes defined.'], ['Pipeline is tested', 25, 'Tests and idempotency.'], ['Deletion is proven', 30, 'No copy left.'], ['Review is honest', 25, 'Limits named.']], ['Forgetting derived copies', 'Treating privacy as an afterthought'], ['Add column-level lineage'], 'Publish the design without personal data.', 'Explain what you would change at ten times the volume.', 'Python and PostgreSQL.')]),
  ],
};
