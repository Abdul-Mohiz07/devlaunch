import { m, proj, lvl, sql, nr } from '../_h.mjs';
const T = ['postgresql', 'dbeaver'];
export default {
  index: {
    introduction: ['A database administrator keeps the data of an organisation correct, fast, available and safe. Applications come and go, but the data stays, so mistakes here are expensive and often cannot be undone.', 'This path teaches PostgreSQL as the main system, with SQLite samples that run in the lessons. You learn the relational model, SQL, transactions, indexes and query plans, backup and restore, replication, security, upgrades and recovery planning. Practice uses local copies and test data; never test destructive commands on a real database.'],
    whoFor: 'Learners who want to become database administrators or reliability engineers, and developers who want to understand what happens under their queries.',
    prerequisites: 'Basic computer skills. No SQL is assumed.',
    start: 'Begin with "What a database system does". If you already write SQL, take the placement check and start at transactions.',
    equipment: 'A computer with 8 to 16 GB of memory. PostgreSQL and DBeaver are free. Practice on test data, and keep backups before you try anything that changes data.',
    careers: [
      { title: 'Database administrator (DBA)', stage: 'entry', does: 'Installs, secures, backs up and tunes databases, and answers incidents. Reachable after the Intermediate level.', skills: ['SQL', 'PostgreSQL', 'Backup and restore', 'Monitoring'], tools: ['postgresql', 'dbeaver'], interview: ['How do you prove that a backup works?', 'How do you find a slow query?'] },
      { title: 'Database reliability engineer', stage: 'middle', does: 'Automates operations, replication and recovery and sets reliability targets. Reachable after the Advanced level.', skills: ['Replication', 'Automation', 'Capacity planning'], tools: ['python', 'postgresql'], interview: ['Design a failover with an RPO of zero.'] },
      { title: 'Data architect', stage: 'senior', does: 'Designs data models and choosing the right store for each need. Reachable after the Expert level.', skills: ['Data modelling', 'Trade-offs', 'Governance'], tools: ['dbeaver'], interview: ['When would you choose a document store over a relational one?'] },
    ],
    career: { overview: 'Every organisation depends on data, and people who can keep it safe and fast are valued. Roles are moving from manual administration to automation and cloud platforms, so combine database depth with scripting. Vendor certifications exist and cost money, so check each issuer.', entryRoutes: ['Start as a developer or analyst who writes SQL and move to operations', 'Build a documented lab with backups and a tested restore', 'Earn a vendor certification for the system your employer uses', 'Contribute to documentation of open-source database tools'], portfolio: ['A schema with constraints and indexes and a before and after query plan', 'A backup and restore procedure with a measured restore time', 'A replicated setup with a tested failover and a written recovery plan'], certifications: [['microsoft-certifications', 'Useful if the employer runs Microsoft data services. The exams cost money; check the issuer.'], ['oracle-dba', 'Named from general knowledge and not checked online. Look at the issuer site before you pay.']] },
    readiness: ['I can design tables with keys and constraints', 'I can write joins and aggregates and explain the result', 'I can explain transactions and isolation with an example', 'I can read a query plan and add a useful index', 'I can back up, restore and time the restore', 'I can set up roles with least privilege', 'I can describe replication, failover and their limits', 'I can calculate RPO, RTO and storage growth'],
    specializations: ['Cloud database operations', 'Performance engineering', 'Data modelling and architecture', 'Security and compliance'],
  },
  levels: [
    lvl('You can explain what a database system does and read and write simple queries.', [
      m('what-dbms-does', 'What a database system does', 'A database is more than files: it gives shared, correct and recoverable access to data for many users at once.', ['List what a database system provides', 'Explain a client and a server', 'Compare a spreadsheet and a database'], { 'DBMS': 'Database management system, the software that stores and serves data.', 'Schema': 'The structure of the tables and their rules.', 'Query': 'A request for data or a change of data.' },
        'A database system stores data in a structure, lets many clients read and write at the same time, enforces rules, and recovers after a crash. A spreadsheet is fine for one person, but it has no rules for shared writes, no transactions and no recovery. Clients send queries over a connection and the server decides how to run them.', 'The sample creates a table in memory and shows that a rule rejects a bad row.',
        sql(`
CREATE TABLE person(id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE);
INSERT INTO person(email) VALUES ('a@example.org');
SELECT count(*) AS rows FROM person;
`), ['Write down three rules that your own data must obey and say which would be enforced by the database.', 'Each rule names a table and a column.'],
        [['A table has 1,000 rows and 40 are deleted. How many rows are left?', 960, 0, '1000 - 40', 'Subtract the deleted rows.'], ['What does a database give that a shared spreadsheet does not?', 'Rules, transactions and recovery', 'More colours', 'A bigger font', 'It protects shared data from mistakes.'], ['What is a schema?', 'The structure and rules of the tables', 'A password', 'A backup', 'It defines what the data may look like.']],
        { tools: T, skills: ['Database basics', 'Client and server'], example: 'Two clerks edit the same spreadsheet and one overwrites the other. A database serialises the changes.', resources: { 'sqlite-docs': 'Read about what SQLite is', 'postgres-tutorial': 'Start the tutorial' } }),
      m('relational-model-keys', 'The relational model and keys', 'Good tables avoid repeating facts, and keys connect the tables without confusion.', ['Describe tables, rows and columns', 'Choose a primary key', 'Use a foreign key to link tables'], { 'Primary key': 'A column or set of columns that identifies a row.', 'Foreign key': 'A column that refers to a row in another table.', 'Normalisation': 'Organising tables so that each fact is stored once.' },
        'Store each fact once: a customer name belongs in a customer table, and an order refers to the customer by key. A primary key must be unique and never empty, and a foreign key stops an order from pointing to a customer who does not exist. Splitting tables avoids update mistakes, at the cost of joins when you read.', 'The sample links orders to customers and shows the key rejecting a missing customer.',
        `
import sqlite3
db = sqlite3.connect(":memory:"); db.execute("PRAGMA foreign_keys = ON")
db.executescript("CREATE TABLE customer(id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE ord(id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customer(id), total REAL);")
db.execute("INSERT INTO customer VALUES (1, 'Ada')"); db.execute("INSERT INTO ord VALUES (1, 1, 20.5)")
try: db.execute("INSERT INTO ord VALUES (2, 99, 5)")
except sqlite3.IntegrityError as e: print("rejected:", e)
`, ['Design three tables for a library and mark each key.', 'No fact is stored twice.'],
        [['A customer has 3 orders. How many rows are in the order table for this customer?', 3, 0, '3', 'One row per order.'], ['What does a foreign key prevent?', 'A link to a missing row', 'Slow queries', 'Backups', 'It keeps references valid.'], ['Why split data into several tables?', 'Each fact is stored once', 'Tables are smaller to look at', 'It is a law', 'Duplicates cause update errors.']],
        { tools: ['python', 'postgresql'], skills: ['Relational model', 'Keys'], example: 'A customer name is stored in every order and changes in only some of them. A separate customer table removes the mismatch.', resources: { 'postgres-tutorial': 'Read about tables and keys', 'cs50-sql': 'Study the first lectures' }, replaces: ['database-administration-m1'] }),
      m('sql-select-basics', 'Reading data with SELECT', 'Every report and every investigation of a problem starts with a query, so the basics must be sure.', ['Select, filter and sort rows', 'Use LIMIT and DISTINCT', 'Understand NULL'], { 'WHERE': 'A clause that keeps only the rows that match a condition.', 'ORDER BY': 'A clause that sorts the result.', 'NULL': 'A marker for a missing or unknown value.' },
        'SELECT chooses columns, FROM names the table, WHERE keeps matching rows and ORDER BY sorts them. NULL means unknown, so comparing it with equals never gives true: you must use IS NULL. When you explore a large table, add LIMIT so that you do not pull millions of rows, and never run an UPDATE without a WHERE that you have tested as a SELECT first.', 'The sample shows how NULL behaves in a filter.',
        sql(`
CREATE TABLE t(id INTEGER, city TEXT);
INSERT INTO t VALUES (1,'Lahore'),(2,NULL),(3,'Karachi'),(4,'Lahore');
SELECT id FROM t WHERE city = 'Lahore' ORDER BY id;
SELECT count(*) FROM t WHERE city <> 'Lahore';
SELECT count(*) FROM t WHERE city IS NULL;
`), ['Predict the three results before you run them, then explain the second one.', 'Your explanation mentions NULL.'],
        [['A table has 4 rows, 2 are Lahore, 1 Karachi and 1 NULL. How many rows does city <> Lahore return?', 1, 0, '1', 'The NULL row is not returned.'], ['How do you test for a missing value?', 'IS NULL', '= NULL', '== NULL', 'Comparison with equals gives unknown.'], ['What should you do before an UPDATE?', 'Run the same WHERE as a SELECT', 'Delete the table', 'Disable logging', 'You see which rows would change.']],
        { tools: ['dbeaver', 'python'], skills: ['SQL', 'Querying'], example: 'An UPDATE without WHERE changes every price in a table, and a backup restore costs the afternoon.', resources: { 'dbeaver-docs': 'Use a database client.', pgexercises: 'Practise basic queries', 'sql-mystery': 'Solve a case with SQL' } }),
    ]),
    lvl('You can combine tables, protect data with constraints and use transactions.', [
      m('joins-aggregates', 'Joins and aggregates', 'Most real questions need data from several tables, summarised.', ['Join tables on keys', 'Group and aggregate', 'Spot a wrong join that multiplies rows'], { 'JOIN': 'Combining rows of two tables by a condition.', 'GROUP BY': 'Collecting rows into groups to summarise.', 'Aggregate': 'A function such as count, sum or average over a group.' },
        'An inner join keeps rows that match in both tables, and a left join keeps all rows of the first table. A join on the wrong column can multiply rows and inflate sums, so check counts before and after. GROUP BY with sum or count answers questions such as revenue per customer, and HAVING filters the groups afterwards.', 'The sample sums orders per customer, including a customer without orders.',
        sql(`
CREATE TABLE c(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE o(id INTEGER PRIMARY KEY, cid INTEGER, total REAL);
INSERT INTO c VALUES (1,'Ada'),(2,'Bo'),(3,'Cy');
INSERT INTO o VALUES (1,1,10),(2,1,5),(3,2,7.5);
SELECT c.name, count(o.id) AS n, coalesce(sum(o.total),0) AS spent
FROM c LEFT JOIN o ON o.cid = c.id GROUP BY c.id ORDER BY c.id;
`), ['Write a query for revenue per month and check it against the total.', 'The sum of the months equals the total.'],
        [['Orders of 10, 5 and 7.5 sum to which total?', 22.5, 0, '10 + 5 + 7.5', 'Add the three orders.'], ['Which join keeps customers without orders?', 'LEFT JOIN', 'INNER JOIN', 'CROSS JOIN', 'The left side is kept.'], ['How can a join inflate a sum?', 'It repeats rows by a wrong key', 'It deletes rows', 'It sorts rows', 'Multiple matches duplicate values.']],
        { tools: ['dbeaver', 'python'], skills: ['Joins', 'Aggregation'], example: 'A report shows double revenue because it joined orders to a table with two rows per order.', resources: { pgexercises: 'Practise joins', 'cs50-sql': 'Study joins and grouping' } }),
      m('types-constraints', 'Data types and constraints', 'The database should reject bad data itself, because application code can be bypassed.', ['Choose suitable types', 'Use NOT NULL, UNIQUE and CHECK', 'Explain why money is not stored as a float'], { 'Constraint': 'A rule that the database enforces on the data.', 'CHECK': 'A constraint that tests a condition on each row.', 'Decimal': 'An exact number type for money.' },
        'Pick the narrowest type that fits and use exact decimals for money, since binary floating point cannot store 0.1 exactly and the errors add up. Constraints put rules next to the data: NOT NULL for required values, UNIQUE for emails and CHECK for ranges. The database then refuses bad rows even when a script, a tool or a new application skips the checks of the first one.', 'The sample shows the float error and a CHECK constraint.',
        `
import sqlite3
print(0.1 + 0.2 == 0.3, 0.1 + 0.2)
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE acct(id INTEGER PRIMARY KEY, balance_cents INTEGER NOT NULL CHECK (balance_cents >= 0))")
db.execute("INSERT INTO acct(balance_cents) VALUES (500)")
try: db.execute("INSERT INTO acct(balance_cents) VALUES (-1)")
except sqlite3.IntegrityError as e: print("rejected:", e)
`, ['Add three constraints to a table of your own and test one violation for each.', 'Each violation is rejected.'],
        [['In binary floats, does 0.1 + 0.2 equal exactly 0.3 (1 yes, 0 no)?', 0, 0, '1 if 0.1 + 0.2 == 0.3 else 0', 'The sum is 0.30000000000000004.'], ['Why put rules in the database?', 'Every application is checked', 'It is faster to type', 'Applications do not exist', 'No client can skip them.'], ['How do you store money safely?', 'As exact decimals or whole cents', 'As floats', 'As text', 'Exact numbers avoid rounding error.']],
        { tools: ['python', 'postgresql'], skills: ['Data types', 'Constraints'], example: 'A script loads negative stock quantities because only the web form checked the value. A CHECK constraint would have refused them.', resources: { 'postgres-manual': 'Read the data types and constraints chapters', 'sqlite-docs': 'See type affinity' } }),
      m('transactions-acid', 'Transactions and ACID', 'A transfer of money needs both steps or none, and transactions give that guarantee.', ['Explain atomicity, consistency, isolation and durability', 'Use commit and rollback', 'Show a failed transaction leaving no trace'], { 'Transaction': 'A group of operations that succeed or fail together.', 'Rollback': 'Undoing all changes of a transaction.', 'Durability': 'Committed data survives a crash.' },
        'A transaction groups statements so that either all of them take effect or none do. After a commit the change is durable, which databases achieve by writing a log before the data. If an error occurs in the middle, rollback restores the state before the transaction. Keep transactions short, because open ones hold locks and block others.', 'The sample moves money between two accounts and rolls back on an error.',
        `
import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE a(id INTEGER PRIMARY KEY, bal INTEGER CHECK (bal >= 0))")
db.executemany("INSERT INTO a VALUES (?,?)", [(1, 100), (2, 50)])
def move(src, dst, n):
    db.execute("BEGIN")
    try:
        db.execute("UPDATE a SET bal = bal - ? WHERE id = ?", (n, src))
        db.execute("UPDATE a SET bal = bal + ? WHERE id = ?", (n, dst))
        db.execute("COMMIT"); return "ok"
    except sqlite3.IntegrityError: db.execute("ROLLBACK"); return "rolled back"
print(move(1, 2, 30), move(1, 2, 500), db.execute("SELECT id, bal FROM a").fetchall())
`, ['Write a transaction for an order that reduces stock and adds a row, and make the second step fail.', 'Stock stays unchanged after the failure.'],
        [['100 and 50 after a transfer of 30 leave the first account with how much?', 70, 0, '100 - 30', 'The source loses 30.'], ['What does rollback do?', 'Undoes all changes of the transaction', 'Saves the changes', 'Deletes the table', 'The state returns to before the start.'], ['Why keep transactions short?', 'Open ones hold locks', 'They use less disk', 'It is a naming rule', 'Other users wait for locks.']],
        { tools: ['python', 'postgresql'], skills: ['Transactions', 'ACID'], example: 'A payment is taken but the order row fails to save. Putting both in one transaction avoids a charge without an order.', resources: { 'postgres-manual': 'Read the transactions chapter', 'sqlite-docs': 'See how SQLite commits safely' } }),
    ]),
    lvl('You can install and secure PostgreSQL, back it up and speed it up with indexes.', [
      m('postgres-install-roles', 'Installing PostgreSQL and managing roles', 'A fresh install is not safe by default, and access rules decide who can read or destroy data.', ['Describe the main parts of a PostgreSQL server', 'Create roles with least privilege', 'Explain host-based authentication'], { 'Role': 'An account or group that can own objects and receive rights.', 'GRANT': 'A statement that gives a right to a role.', 'pg_hba': 'The file that says who may connect from where and how.' },
        'A PostgreSQL server has a data directory, configuration files and a process that handles connections. Create one role per application with only the rights it needs, never use the superuser for applications, and grant read-only access to reporting roles. The host-based authentication file lists who may connect from which address, and it should allow only needed networks with password or certificate checks. The statements below are shown and not run.', 'The commands create a read-only reporting role.',
        nr('sql', `
CREATE ROLE reporting LOGIN PASSWORD 'use-a-secret-from-your-manager';
GRANT CONNECT ON DATABASE shop TO reporting;
GRANT USAGE ON SCHEMA public TO reporting;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO reporting;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
`), ['Create an application role and a reporting role in a test server and prove that reporting cannot change data.', 'An insert by the reporting role fails.'],
        [['Three applications each get their own role. How many roles are needed in addition to one reporting role?', 3, 0, '3', 'One per application.'], ['Why not use the superuser for applications?', 'A flaw would give full control', 'It is slower', 'It uses more disk', 'Least privilege limits damage.'], ['What does pg_hba control?', 'Who may connect and how', 'Table sizes', 'Backups', 'It is the connection access list.']],
        { tools: T, skills: ['PostgreSQL', 'Roles and access'], example: 'An application with the superuser is hit by an injection flaw, and the attacker drops tables. A limited role would have blocked it.', resources: { 'postgres-manual': 'Read the client authentication and roles chapters', 'postgres-tutorial': 'Follow the installation steps' }, replaces: ['database-administration-m2'] }),
      m('backup-restore', 'Backup and restore', 'A backup is useful only if it can be restored within the time that the business accepts.', ['Compare logical and physical backups', 'Explain point-in-time recovery', 'Measure a restore'], { 'Logical backup': 'A backup as SQL statements or a dump.', 'Physical backup': 'A copy of the data files plus the log.', 'WAL': 'The write-ahead log that records every change.' },
        'A logical dump is portable and slow for large data, and a physical backup is fast to restore and ties to the version. Archiving the write-ahead log lets you restore to a chosen moment, for example just before a mistake. Whatever you choose, restore to a separate server regularly, check the data, record the time and keep copies in a second place.', 'The sample backs up an SQLite database and restores it to a new one to prove the copy.',
        `
import sqlite3
src = sqlite3.connect(":memory:"); src.executescript("CREATE TABLE t(x); INSERT INTO t VALUES (1),(2),(3);")
dst = sqlite3.connect(":memory:"); src.backup(dst)
print("restored rows:", dst.execute("SELECT count(*) FROM t").fetchone()[0], "| same checksum:", src.execute("SELECT sum(x) FROM t").fetchone() == dst.execute("SELECT sum(x) FROM t").fetchone())
`, ['Restore a backup of a test database to a new name and compare row counts and one checksum.', 'You record how long it took.'],
        [['A backup of 120 GB restores at 200 MB per second. How many minutes does it take (1 decimal)?', 10, 0.05, '120 * 1000 / 200 / 60', 'Size over speed, in minutes.'], ['What does archiving the WAL allow?', 'Restoring to a chosen moment', 'Faster queries', 'Smaller tables', 'The log replays changes.'], ['What proves a backup?', 'A restore to another server', 'Its file size', 'A green mark', 'Only a restore shows it works.']],
        { tools: ['postgresql', 'python'], skills: ['Backup', 'Restore testing'], example: 'A developer drops a table at 14:03, and point-in-time recovery brings the data back to 14:02.', resources: { pgbackrest: 'Read about managed backups and restores', 'postgres-manual': 'See the backup chapter' } }),
      m('indexes-btree', 'Indexes and how B-trees speed up reads', 'An index turns a search of every row into a few steps, at the price of slower writes and more disk.', ['Explain how a B-tree finds a row', 'Create an index for a query', 'Weigh read speed against write cost'], { 'Index': 'A data structure that finds rows quickly by a column value.', 'B-tree': 'A balanced tree that keeps keys in order.', 'Sequential scan': 'Reading every row of a table.' },
        'A B-tree keeps keys sorted in a shallow tree, so a million rows need about three or four page reads instead of thousands. The index must match the query: a filter on a column with many distinct values benefits most. Every index must be updated on each write and takes disk space, so remove indexes that nobody uses.', 'The sample compares the query plan before and after an index.',
        sql(`
CREATE TABLE ev(id INTEGER PRIMARY KEY, user_id INTEGER, kind TEXT);
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 20000)
INSERT INTO ev(user_id, kind) SELECT i % 500, 'x' FROM n;
EXPLAIN QUERY PLAN SELECT * FROM ev WHERE user_id = 42;
CREATE INDEX ev_user ON ev(user_id);
EXPLAIN QUERY PLAN SELECT * FROM ev WHERE user_id = 42;
`), ['Find a slow query in a test table, add an index and show the plan before and after.', 'The plan uses the index.'],
        [['A B-tree page holds 100 keys. About how many levels cover 1,000,000 rows (round up)?', 3, 0, '3', '100 cubed is one million.'], ['What is the cost of an index?', 'Slower writes and more disk', 'Slower reads', 'Lost rows', 'Each write updates the index.'], ['Which column suits an index best?', 'One with many distinct values used in filters', 'One with only two values', 'One never used', 'It narrows the search strongly.']],
        { tools: ['python', 'postgresql'], skills: ['Indexing', 'B-trees'], example: 'A lookup on an unindexed column takes 4 seconds on 30 million rows, and an index makes it a few milliseconds.', resources: { 'postgres-manual': 'Read the indexes chapter', pgexercises: 'Practise queries to tune' }, replaces: ['database-administration-m3'] }),
    ], [proj('schema-backup-lab', 'A designed schema with constraints, indexes and a tested restore', 'Design a schema for a small shop, load test data, add constraints and an index for the slowest query and prove a backup by restoring it.', 'It is the first portfolio piece of a DBA.', ['Schema design', 'Indexing', 'Backup'], ['postgresql', 'dbeaver'],
      ['Model the data: Draw tables, keys and relations for customers, products and orders.', 'Create the schema: Add types and constraints and test one violation for each.', 'Load test data: Generate enough rows to make a slow query visible.', 'Tune one query: Record the plan before and after an index.', 'Back up the database: Make a dump and state where the copies are kept.', 'Restore and compare: Restore to a new name and compare counts and a checksum.'], ['The schema file', 'The plans before and after', 'The restore log'], 'A second person can recreate the database from your files and the restore matches the original.',
      [['Schema is sound', 25, 'Keys and constraints.'], ['Tuning is shown with plans', 25, 'Before and after.'], ['Restore is verified', 30, 'Counts and checksum.'], ['Notes are clear', 20, 'Reproducible.']], ['Testing on the real database', 'No restore test'], ['Add a role for reporting'], 'Publish the files without real data.', 'Explain why you chose the index that you did.', 'PostgreSQL and DBeaver.')]),
    lvl('You can read query plans, understand locks and keep the engine healthy.', [
      m('query-plans-explain', 'Query plans and statistics', 'The planner chooses how to run a query from statistics, so stale statistics lead to slow plans.', ['Read an EXPLAIN plan', 'Explain the role of statistics', 'Find the costly step'], { 'Query plan': 'The steps that the database will use to run a query.', 'Statistics': 'Information about the data distribution that the planner uses.', 'Selectivity': 'The share of rows that a filter keeps.' },
        'EXPLAIN shows the steps, the estimated rows and the cost, and EXPLAIN ANALYZE runs the query and shows the real times, so use it with care on a copy. If estimated and real rows differ by a large factor, statistics are stale and ANALYZE refreshes them. A filter that keeps a few percent of rows can use an index, and one that keeps most rows is faster as a full scan.', 'The sample shows how selectivity changes the plan.',
        `
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t(id INTEGER PRIMARY KEY, k INTEGER, v TEXT)")
db.executemany("INSERT INTO t(k, v) VALUES (?, 'x')", [(i % 100,) for i in range(20000)])
db.execute("CREATE INDEX tk ON t(k)"); db.execute("ANALYZE")
for q in ("SELECT * FROM t WHERE k = 7", "SELECT * FROM t WHERE k >= 0"):
    print(q, "->", db.execute("EXPLAIN QUERY PLAN " + q).fetchone()[3])
`, ['Take a slow query of a test database, read its plan and write down the most costly step.', 'You propose one change and test it.'],
        [['A filter keeps 1 percent of 20,000 rows. How many rows are returned?', 200, 0, '20000 * 0.01', 'One percent of the rows.'], ['What should you do when estimated and real rows differ widely?', 'Refresh the statistics', 'Restart the computer', 'Add more users', 'Stale statistics mislead the planner.'], ['Why can a full scan beat an index?', 'The filter keeps most rows', 'Indexes are broken', 'Scans use no memory', 'Reading in order is cheaper then.']],
        { tools: ['postgresql', 'python'], skills: ['Query plans', 'Statistics'], example: 'A query becomes slow after a large load because the statistics still describe an empty table.', resources: { 'postgres-manual': 'Read the EXPLAIN section', pgexercises: 'Practise reading plans' } }),
      m('isolation-locks-deadlocks', 'Isolation, locks and deadlocks', 'When several users change the same rows, isolation levels and locks decide what each of them sees and who waits.', ['Describe isolation levels and the problems they prevent', 'Explain a deadlock', 'Reduce lock waiting'], { 'Isolation level': 'A setting that controls what a transaction sees of the work of others.', 'Lock': 'A claim on a row or table that blocks conflicting work.', 'Deadlock': 'Two transactions that each wait for the other.' },
        'Lower isolation allows odd results such as reading uncommitted data or a row that changes between two reads, and higher isolation prevents them at the cost of retries. A deadlock happens when transaction one holds row A and wants B while transaction two holds B and wants A. The database ends one of them with an error. Avoid it by updating rows in the same order and by keeping transactions short.', 'The sample finds a cycle in a wait graph.',
        `
waits = {"T1": "T2", "T2": "T3", "T3": "T1", "T4": "T1"}      # who waits for whom
def cycle(start):
    seen, cur = [], start
    while cur in waits and cur not in seen: seen.append(cur); cur = waits[cur]
    return seen if cur == start else None
print({t: cycle(t) for t in waits})
`, ['Reproduce a lock wait with two sessions in a test database and find the blocker.', 'You end the wait without harming data.'],
        [['Two transactions each wait for the other. How many are in the deadlock cycle?', 2, 0, '2', 'Each waits for one other.'], ['What is the usual way to avoid deadlocks?', 'Update rows in the same order', 'Use more rows', 'Disable locks', 'A fixed order prevents cycles.'], ['What does a higher isolation level cost?', 'More retries', 'Less correctness', 'More tables', 'Conflicts abort transactions.']],
        { tools: ['postgresql', 'python'], skills: ['Locks', 'Isolation'], example: 'Two jobs update the same two accounts in opposite order and block each other every night until one job changes its order.', resources: { 'postgres-manual': 'Read the concurrency control chapter', 'sqlite-docs': 'See locking in SQLite' } }),
      m('vacuum-config-memory', 'Maintenance, vacuum and configuration', 'PostgreSQL keeps old row versions, and without cleanup tables bloat and queries slow down.', ['Explain MVCC and dead rows', 'Describe autovacuum', 'Set memory parameters sensibly'], { 'MVCC': 'Keeping several versions of a row so readers do not block writers.', 'Vacuum': 'A cleanup that frees the space of dead rows.', 'Bloat': 'Wasted space from dead rows.' },
        'An update creates a new row version and leaves the old one until vacuum removes it, so a table with many updates grows unless autovacuum keeps up. Watch the share of dead rows and long transactions that hold cleanup back. Memory settings such as shared buffers and work memory matter, and a common start is about a quarter of the memory for shared buffers, then measure before changing more.', 'The sample estimates bloat and a memory plan.',
        `
live, dead = 1_000_000, 350_000
print("dead share:", round(dead / (live + dead) * 100, 1), "% -> vacuum needed" if dead / (live + dead) > 0.2 else "ok")
ram_gb = 32
print("shared buffers start:", ram_gb * 0.25, "GB | connections 100 x work_mem 64 MB worst case:", round(100 * 64 / 1024, 1), "GB")
`, ['Check the dead rows of a test table before and after a vacuum.', 'The dead row count drops.'],
        [['A table has 1,000,000 live and 350,000 dead rows. What share is dead in percent (1 decimal)?', 25.9, 0.1, '350000 / 1350000 * 100', 'Dead over total.'], ['What does vacuum do?', 'Frees space of dead rows', 'Deletes live rows', 'Encrypts data', 'Old versions are cleaned up.'], ['Why can a long transaction hurt?', 'It holds back cleanup', 'It speeds cleanup', 'It deletes data', 'Old versions must be kept for it.']],
        { tools: ['postgresql'], skills: ['Maintenance', 'Configuration'], example: 'A forgotten open transaction holds back vacuum for a week, and a table grows to five times its size.', resources: { 'postgres-manual': 'Read routine maintenance', pgbouncer: 'See connection pooling' } }),
    ], [proj('tuning-case-study', 'A tuning case study with plans, locks and maintenance', 'Take a slow workload on a test database, find the causes with plans and statistics, fix at least three problems and show the measured improvement.', 'It proves that you can find and fix performance problems with evidence.', ['Query plans', 'Indexing', 'Maintenance'], ['postgresql', 'python'],
      ['Create the workload: Generate data and a set of ten queries with timings.', 'Find the slowest three: Read the plans and note estimated against real rows.', 'Fix the first cause: Add or change an index and measure again.', 'Fix the second cause: Refresh statistics or rewrite a query.', 'Check locking: Run two sessions and show that transactions are short.', 'Report results: A table with the timings before and after and what you learned.'], ['The workload scripts', 'The timing table', 'The report'], 'Each fix shows a measured change and the report names a risk of each change.',
      [['Causes are found with evidence', 30, 'Plans and counts.'], ['Fixes are measured', 30, 'Before and after.'], ['Risks are named', 20, 'Write cost, disk.'], ['Report is clear', 20, 'Reproducible.']], ['Changing several things at once', 'Tuning on production'], ['Add monitoring queries'], 'Publish the report and scripts.', 'Explain how you decided which query to fix first.', 'PostgreSQL and Python.')]),
    lvl('You can monitor, replicate, secure and size a database system.', [
      m('monitoring-capacity', 'Monitoring and capacity planning', 'You must see problems before users do, and know when disk, memory or connections will run out.', ['Choose the key metrics', 'Forecast storage growth', 'Set alerts that need action'], { 'Metric': 'A number that is measured over time.', 'Growth rate': 'How fast data increases.', 'Headroom': 'The spare capacity that remains.' },
        'Watch connections, slow queries, cache hit ratio, replication delay, disk free and the age of the last backup. Forecast storage from the daily growth, and add the space for indexes, backups and the log. Alert on things that need action, such as a disk that will be full within a week, not on every spike.', 'The sample forecasts disk use and the date of exhaustion.',
        `
size_gb, growth_gb_day, disk_gb = 640, 4.5, 1000
days = (disk_gb * 0.85 - size_gb) / growth_gb_day
print("days until 85 percent full:", round(days), "| yearly growth:", round(growth_gb_day * 365), "GB")
`, ['Write the five queries or checks that you would run every morning and what each result should be.', 'Each has a threshold.'],
        [['A database of 640 GB grows 4.5 GB a day on a 1,000 GB disk. How many days until 85 percent (round)?', 47, 1, '(1000 * 0.85 - 640) / 4.5', 'Free space to the limit over the daily growth.'], ['What makes a good alert?', 'It needs action', 'It fires often', 'It has no number', 'People must know what to do.'], ['What is headroom?', 'Spare capacity', 'A backup', 'A role', 'It is what remains before the limit.']],
        { tools: ['postgresql', 'python'], skills: ['Monitoring', 'Capacity planning'], example: 'The disk fills at night because of a log that nobody watched, and a growth alert would have fired a week earlier.', resources: { 'postgres-manual': 'Read the monitoring chapter', 'clickhouse-docs': 'See how another system exposes metrics' } }),
      m('replication-ha', 'Replication, failover and pooling', 'A replica protects against hardware loss and serves reads, but it has limits such as delay and split-brain.', ['Explain streaming replication', 'Compare synchronous and asynchronous replication', 'Describe failover and connection pooling'], { 'Replica': 'A server that follows the changes of the primary.', 'Failover': 'Promoting a replica when the primary fails.', 'Split-brain': 'Two servers that both act as the primary.' },
        'With asynchronous replication the primary does not wait, so a crash can lose the last changes and the RPO is above zero. Synchronous replication waits for the replica, which protects data but slows writes and can stop writes if the replica is gone. A tool such as Patroni automates failover with a majority vote to avoid split-brain, and a pooler such as PgBouncer shares a few connections among many clients.', 'The sample compares the lost data of both modes.',
        `
rate_tx_s = 200; lag_s = 0.8
print("async: up to", int(rate_tx_s * lag_s), "transactions lost on a crash | sync: 0 but each commit waits for the replica")
print("connections: 500 clients through a pool of 40 ->", round(500 / 40, 1), "clients per connection")
`, ['Describe what happens, step by step, when the primary of your lab fails and how clients find the new primary.', 'You name the data that may be lost.'],
        [['200 transactions per second and a delay of 0.8 seconds put how many at risk with asynchronous replication?', 160, 0, '200 * 0.8', 'Rate times delay.'], ['What is split-brain?', 'Two servers act as primary', 'A slow disk', 'A backup error', 'Writes diverge on two servers.'], ['What does a pooler do?', 'Shares few connections among many clients', 'Encrypts tables', 'Deletes old rows', 'Connections are expensive.']],
        { tools: ['postgresql', 'docker-desktop'], skills: ['Replication', 'Failover'], example: 'A primary fails and a replica with a delay of one second takes over, and the application loses the last second of orders.', resources: { patroni: 'Read how automatic failover works', pgbouncer: 'Learn connection pooling' }, replaces: ['database-administration-m4'] }),
      m('security-auditing', 'Database security and auditing', 'Databases hold the most valuable data, so access, encryption and records of access need deliberate design.', ['Apply least privilege and separation of duties', 'Explain encryption in transit and at rest', 'Prevent SQL injection with parameters'], { 'Parameterised query': 'A query that sends values separately from the SQL text.', 'Audit log': 'A record of who did what.', 'Row-level security': 'Rules that limit which rows a role can see.' },
        'Use a role per application with the minimum rights, keep the admin role for people, and require encrypted connections. Disk and backup encryption protect data if media is stolen. Applications must use parameterised queries, because joining text into SQL lets an attacker change the query. Log logins and changes to rights, keep the logs elsewhere and review them.', 'The sample shows that a parameter stops an injection.',
        `
import sqlite3
db = sqlite3.connect(":memory:"); db.executescript("CREATE TABLE u(name TEXT, secret TEXT); INSERT INTO u VALUES ('ann','a1'),('bob','b2');")
evil = "x' OR '1'='1"
bad = db.execute("SELECT count(*) FROM u WHERE name = '" + evil + "'").fetchone()[0]
good = db.execute("SELECT count(*) FROM u WHERE name = ?", (evil,)).fetchone()[0]
print("concatenated:", bad, "rows | parameter:", good, "rows")
`, ['List the roles of a system of yours and the least set of rights for each.', 'No application role is a superuser.'],
        [['The concatenated query returns 2 rows and the parameterised one 0. How many more rows does the unsafe query return?', 2, 0, '2 - 0', 'Subtract the safe result.'], ['How do you stop SQL injection?', 'Parameterised queries', 'Longer names', 'Bigger disks', 'Values stay separate from the SQL.'], ['Why keep audit logs elsewhere?', 'An intruder cannot erase them', 'They take less space', 'It is faster', 'Logs on the same server can be changed.']],
        { tools: ['postgresql', 'python'], skills: ['Database security', 'Auditing'], example: 'A search field is joined into a query and exposes every user, and a parameter closes the hole in one line.', resources: { 'postgres-manual': 'Read the chapters on roles and row security', 'mongodb-docs': 'See access control in a document store' } }),
    ], [proj('ha-secure-database', 'A replicated, secured database with monitoring and a tested failover', 'Build a primary and a replica in containers, secure roles, monitor delay and disk and test a failover, recording what was lost.', 'It is the mid-level capstone of reliability work.', ['Replication', 'Security', 'Monitoring'], ['docker-desktop', 'postgresql'],
      ['Start primary and replica: Use containers on one computer and check that data reaches the replica.', 'Secure the roles: An application role, a reporting role and an admin role with checks.', 'Add monitoring: Delay, disk and connections with thresholds that need action.', 'Write the failover steps: Who does what and how clients are told.', 'Test the failover: Stop the primary, promote the replica and record the lost transactions.', 'Review the result: Compare the measured loss and time with your targets.'], ['The setup files', 'The monitoring checks', 'The failover log'], 'The measured data loss and time are compared with stated targets and the roles are tested.',
      [['Replication works', 25, 'Data arrives.'], ['Security is least privilege', 25, 'Tested roles.'], ['Failover is tested', 30, 'Measured.'], ['Review is honest', 20, 'Targets compared.']], ['Testing failover only on paper', 'Using the superuser for applications'], ['Add a delayed replica'], 'Publish the setup without secrets.', 'Explain what your design loses in a crash.', 'Docker and PostgreSQL.')]),
    lvl('You can plan upgrades, recovery and the choice of the right data store.', [
      m('upgrades-migrations', 'Upgrades and migrations without downtime', 'Changing a live database is risky, so changes are planned in small, reversible steps.', ['Plan a major version upgrade', 'Use expand and contract for schema changes', 'Prepare a rollback'], { 'Migration': 'A scripted change of the schema or the data.', 'Expand and contract': 'Add new structures first, move the use, then remove the old ones.', 'Rollback plan': 'The steps to return to the previous state.' },
        'Test an upgrade on a copy that is restored from production backup, measure its time and keep the old version available until the new one is proven. For schema changes use expand and contract: add a nullable column, deploy code that writes both, backfill in small batches, switch reads and only then drop the old column. Large changes that lock a table need a quiet period or an online tool.', 'The sample migrates data in small batches and counts the steps.',
        `
import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE u(id INTEGER PRIMARY KEY, full TEXT, first TEXT); INSERT INTO u(full) VALUES ('Ada Lovelace'),('Bo Ek'),('Cy Dan'),('Di Fox'),('Ed Gay');")
batch, done = 2, 0
while True:
    cur = db.execute("UPDATE u SET first = substr(full, 1, instr(full, ' ') - 1) WHERE id IN (SELECT id FROM u WHERE first IS NULL LIMIT ?)", (batch,))
    if cur.rowcount == 0: break
    done += cur.rowcount
print(done, db.execute("SELECT first FROM u").fetchall())
`, ['Write the steps to rename a column on a live system without downtime.', 'Each step can be undone.'],
        [['5 rows migrate in batches of 2. How many batches change rows (round up)?', 3, 0, '-(-5 // 2)', 'Two, two and one.'], ['What does expand and contract mean?', 'Add new first, remove old last', 'Delete first', 'Rename at once', 'Old and new work side by side.'], ['Why test an upgrade on a restored copy?', 'You measure time and problems safely', 'It costs nothing', 'It avoids backups', 'Surprises appear on a copy.']],
        { tools: ['postgresql', 'python'], skills: ['Migrations', 'Upgrades'], example: 'A column rename on a large table locks it for forty minutes, and a staged change with batches would have kept the site running.', resources: { 'postgres-manual': 'Read the upgrade and backup chapters', 'mariadb-docs': 'Compare another system upgrade guide' } }),
      m('dr-rpo-rto', 'Recovery objectives for databases', 'A recovery plan is made of numbers and has been practised, otherwise it is a hope.', ['Define RPO and RTO for a database', 'Choose a strategy for the targets', 'Run and record a recovery drill'], { 'RPO': 'The most data you can lose, measured in time.', 'RTO': 'The longest time to restore service.', 'Recovery drill': 'A planned exercise that restores service from backups.' },
        'If the log is archived every minute, the RPO is about one minute, and if a restore of the data takes 90 minutes, the RTO is at least that. Compare these numbers with what the business accepts, and change the design when they do not match: more frequent log shipping, a replica, or faster storage. Practise on a schedule, write down the time and update the plan when anything fails.', 'The sample checks a design against targets.',
        `
plan = {"rpo_min": 5, "restore_gb": 400, "speed_mb_s": 150, "replay_min": 12, "detect_min": 10}
rto = plan["restore_gb"] * 1000 / plan["speed_mb_s"] / 60 + plan["replay_min"] + plan["detect_min"]
print("estimated RTO:", round(rto), "min | target 60 ->", "meets" if rto <= 60 else "does not meet")
`, ['Run a restore drill on a test system, time each step and compare with a target that you set.', 'The plan lists what you would change.'],
        [['Restore of 400 GB at 150 MB per second takes how many minutes (round)?', 44, 1, '400 * 1000 / 150 / 60', 'Size over speed, in minutes.'], ['What does RPO describe?', 'The data you can afford to lose', 'The backup colour', 'The user count', 'It is measured in time.'], ['Why practise recovery?', 'Plans fail in ways you cannot see on paper', 'It is fun', 'Disks need exercise', 'A drill finds the gaps first.']],
        { tools: ['postgresql', 'python'], skills: ['Disaster recovery', 'Planning'], example: 'A drill shows that a restore needs five hours instead of one, so the team adds a replica before a real failure.', resources: { pgbackrest: 'Read about restores and retention', 'google-sre-emergency': 'See incident response ideas' } }),
      m('nosql-cloud-partitioning', 'NoSQL, cloud databases and partitioning', 'Different data and loads need different stores, and large tables need to be split.', ['Compare document, key-value, column and relational stores', 'Explain partitioning and sharding', 'Weigh managed cloud databases'], { 'Partition': 'A part of a large table that holds a range or set of rows.', 'Sharding': 'Spreading data over several servers.', 'Managed database': 'A database that the provider operates.' },
        'A key-value store such as Redis answers simple lookups very fast, a document store such as MongoDB fits nested records, and a wide-column store such as Cassandra spreads writes over many nodes. A relational database fits data with relations and transactions and is the right default. Partitioning splits a big table by date or key so that old data can be dropped quickly, and sharding spreads data over servers at the cost of complexity. Managed services remove patching but you still own the design, backups and cost.', 'The sample routes keys to shards and shows how even the spread is.',
        `
from collections import Counter
import hashlib
def shard(key, n=4): return int(hashlib.md5(key.encode()).hexdigest(), 16) % n
c = Counter(shard(f"user{i}") for i in range(10000))
print(sorted(c.items()), "max/min:", round(max(c.values()) / min(c.values()), 2))
`, ['Choose a store for three data sets of your own and give one reason and one risk for each.', 'At least one stays relational.'],
        [['10,000 keys are spread over 4 shards. What is the ideal number per shard?', 2500, 0, '10000 / 4', 'Divide evenly.'], ['Which store is a good default for related data with transactions?', 'A relational database', 'A key-value store', 'A file', 'It enforces relations.'], ['What does a managed service not remove?', 'Design, backups and cost', 'Patching', 'Hardware', 'You still own your data.']],
        { tools: ['python'], skills: ['Data store choice', 'Partitioning'], example: 'A team moves session data to a key-value store for speed, but keeps orders in the relational database for correctness.', resources: { 'mongodb-docs': 'Read the introduction', 'redis-docs': 'Read about data types', 'cassandra-docs': 'See the data model overview' } }),
    ], [proj('recovery-plan-capstone', 'A recovery plan with a drill, an upgrade rehearsal and a store comparison', 'Write a recovery plan for a database system, run a restore drill, rehearse an upgrade on a restored copy and justify the choice of stores.', 'It is the capstone for architect and senior roles.', ['Disaster recovery', 'Upgrades', 'Architecture'], ['postgresql', 'python'],
      ['State the targets: Write RPO, RTO and the cost that the business accepts.', 'Design the protection: Backups, log archive, replica and where each lives.', 'Run the restore drill: Time every step and compare with the targets.', 'Rehearse an upgrade: Restore a copy and upgrade it, with a rollback.', 'Compare data stores: Pick the stores for three workloads with trade-offs.', 'Write the plan: One short document that a new colleague can follow.'], ['The recovery plan', 'The drill log', 'The upgrade notes', 'The comparison table'], 'Measured times are compared with targets and the plan includes the steps if they are not met.',
      [['Targets are numbers', 20, 'RPO and RTO.'], ['Drill is real', 30, 'Timed steps.'], ['Upgrade is rehearsed', 25, 'With rollback.'], ['Trade-offs are honest', 25, 'Risks named.']], ['Plans that were never practised', 'Choosing a store because it is fashionable'], ['Automate the drill'], 'Publish the plan without secrets.', 'Explain the first hour after a lost primary.', 'PostgreSQL, containers and Python.')]),
  ],
};
