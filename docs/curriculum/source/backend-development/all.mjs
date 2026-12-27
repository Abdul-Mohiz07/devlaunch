import { mod, proj, lvl, js, sql } from '../_h.mjs';

const T = ['python', 'vscode'];

export default {
  index: {
    introduction: [
      'Backend developers build the part of an application that users never see: the servers, databases and rules that store data, check who may do what and answer requests from apps and websites. Reliability and security matter more here than looks.',
      'You start with how a request travels to a server and finish with a service that has a database, authentication, tests, caching, a queue and monitoring. Samples run offline in Python and Node.js with an embedded database, so you need no cloud account.',
    ],
    whoFor: 'Beginners who want to build the logic behind applications, frontend developers who want to understand servers, and students who want a practical route to a developer job.',
    prerequisites: 'Basic Python or JavaScript helps; the first level introduces what you need. You should be comfortable with a terminal.',
    start: 'Begin with "What a request carries". If you already build APIs, take the placement check.',
    equipment: 'Any computer with 8 GB of memory. Python, Node.js, SQLite, PostgreSQL and Docker are free. Docker needs virtualization enabled.',
    careers: [
      { title: 'Junior backend developer', stage: 'entry', does: 'Implements API endpoints and database queries in an existing service, with tests and code review. Reachable after the Intermediate level.', skills: ['A server language', 'SQL', 'REST', 'Git'], tools: ['python', 'postgresql'], interview: ['What is the difference between PUT and PATCH?', 'How do you prevent SQL injection?'] },
      { title: 'Backend engineer', stage: 'middle', does: 'Designs services with databases, authentication, caching and queues, and keeps them running. Reachable after the Advanced level.', skills: ['Data modelling', 'Authentication', 'Caching', 'Observability'], tools: ['postgresql', 'docker-desktop'], interview: ['How do you make a payment endpoint idempotent?', 'How do you find a slow query?'] },
      { title: 'Platform engineer', stage: 'middle', does: 'Builds the tools, pipelines and runtime on which other teams deploy services. Reachable after the Expert level.', skills: ['Containers', 'Capacity planning', 'Resilience', 'Automation'], tools: ['docker-desktop'], interview: ['How would you roll out a risky change safely?', 'What does Little\'s law tell you about capacity?'] },
    ],
    career: {
      overview: 'Almost every product has a backend, and employers range from small start-ups to banks and public services. They look for people who can build correct, secure and observable services. Work samples such as a tested API with authentication and a database count for more than a certificate. One cloud certification is listed as an option for roles that use that provider.',
      entryRoutes: ['Build two or three services with tests and publish them with their documentation', 'Start as a support engineer or tester and move into development in the same company', 'Contribute fixes to an open-source server project', 'Take an internship in a start-up where you own a small service'],
      portfolio: ['A REST API with a database, authentication and tests', 'A service with a queue, a cache and a load test with results', 'A short design note that explains the choices and the failure cases'],
      certifications: [['aws-solutions-architect', 'Useful when you target roles on that cloud. It covers many services beyond this path and the exam costs money; check the issuer before paying.']],
    },
    readiness: ['I can read and write HTTP requests and responses and use status codes correctly', 'I can design REST routes and a consistent error format', 'I can model data in SQL and write joins and transactions', 'I can store passwords and tokens safely', 'I can write tests and structured logs for a service', 'I can explain caching, rate limits and idempotency with examples', 'I can estimate capacity from rate and latency'],
    specializations: ['Distributed systems', 'Data engineering', 'Cloud and platform engineering', 'Security engineering'],
  },
  levels: [
    lvl('You can read an HTTP exchange, use status codes and handle data and errors in a function.', [
      mod('http-messages', 'What a request carries', 'Every API call is a text message with a method, a path, headers and a body, and reading it is the base of all debugging.',
        ['Name the parts of an HTTP request and response', 'Parse a raw message', 'Explain the main headers'],
        { 'Method': 'The action of a request, such as GET to read or POST to create.', 'Header': 'A named piece of information that travels with a message.', 'Body': 'The data part of a request or a response.' },
        [['Text with structure', 'A request starts with a line such as GET /users/7 HTTP/1.1, followed by headers like Host and Authorization, an empty line and an optional body. A response starts with a status line, for example 200 OK, then headers such as Content-Type and the body. Because it is plain text, you can read and write it by hand, which is the best way to learn it.'],
         ['Parse one', 'The sample parses a raw request into its parts.', `
raw = "POST /users HTTP/1.1\\r\\nHost: api.example.com\\r\\nContent-Type: application/json\\r\\n\\r\\n{\\"name\\": \\"Sara\\"}"
head, body = raw.split("\\r\\n\\r\\n", 1)
lines = head.split("\\r\\n")
method, path, version = lines[0].split(" ")
headers = dict(l.split(": ", 1) for l in lines[1:])
print(method, path, headers["Content-Type"], body)
`]],
        ['Write by hand a request that reads user 12 and a response with status 404 and a JSON body.', 'Both messages follow the structure and the response has a Content-Type header.'],
        [['A request has the request line and two headers. How many lines does the head have?', 3, 0, '1 + 2', 'One request line plus two header lines.'],
         ['Which part of a request says what to do?', 'The method', 'The body', 'The host name', 'Methods such as GET and POST name the action.'],
         ['What separates the headers from the body?', 'An empty line', 'A semicolon', 'The status code', 'A blank line ends the headers.']],
        { tools: T, skills: ['HTTP', 'Debugging requests'], example: 'An app shows a vague error. Reading the raw response reveals a 415 status because the client sent the body without a JSON content type.', resources: { 'graphql-docs': 'Learn the query language for APIs.', 'mdn-learn': 'Learn how the web and HTTP work', 'missing-semester': 'Practise tools for the command line' } }),
      mod('status-urls', 'Status codes and URLs', 'Status codes tell clients what happened, and wrong ones make errors hard to find and automatic retries unsafe.',
        ['Group status codes into families', 'Choose the right code for common cases', 'Parse a URL into its parts'],
        { 'Status code': 'A three-digit number that tells the result of a request.', 'Query string': 'The part of a URL after the question mark with name and value pairs.', 'Idempotent': 'Repeating the request gives the same result as doing it once.' },
        [['Families', 'Codes starting with 2 mean success, 3 means redirect, 4 means the client made a mistake and 5 means the server failed. Use 200 for a result, 201 for something created, 204 for success without a body, 400 for invalid input, 401 when the user is not identified, 403 when the user may not do this, 404 when the thing is missing and 500 for a fault on the server. Clients may retry 5xx errors, but not usually 4xx errors.'],
         ['Parse a URL', 'The sample splits a URL into its scheme, host, port, path and query.', `
from urllib.parse import urlparse, parse_qs
u = urlparse("https://api.example.com:8443/v1/orders?status=open&page=2")
print(u.scheme, u.hostname, u.port, u.path, parse_qs(u.query))
`]],
        ['Write the status code you would return for five cases, such as invalid email, wrong password and database down.', 'Each case has a code that matches its family.'],
        [['Which family of status codes means that the server failed?', '5xx', '4xx', '2xx', 'Codes from 500 to 599 are server errors.'],
         ['A user is logged in but may not delete an invoice. Which code fits?', '403', '401', '404', '403 means that the user is known but not allowed.'],
         ['A URL ends with ?status=open&page=2. How many query parameters are there?', 2, 0, '2', 'Two name and value pairs.']],
        { tools: T, skills: ['Status codes', 'URLs'], example: 'An API returns 200 with an error message in the body. A client library thinks the call worked and the bug takes a day to find; the right code would have shown it.', resources: { 'mdn-learn': 'Look up status codes and URLs' } }),
      mod('functions-data-errors', 'Functions, data and errors', 'Backend code is mostly small functions that take data, check it and fail clearly, so these habits come first.',
        ['Write functions with clear inputs and outputs', 'Raise and handle errors', 'Use dictionaries and lists for records'],
        { 'Exception': 'An error that stops normal flow until it is handled.', 'Record': 'A set of named fields that describes one thing, such as a user.', 'Pure function': 'A function whose result depends only on its inputs.' },
        [['Fail loudly', 'A function that takes a record and returns a result is easy to test. When input is wrong, raise an error with a clear message and let the caller decide, instead of returning a silent wrong value. Catch only the errors that you can handle, and let the others reach a central place that logs them and returns a 500 response.'],
         ['Validate', 'The sample validates a record and reports a clear error.', `
def create_user(record):
    if not isinstance(record.get("email"), str) or "@" not in record["email"]:
        raise ValueError("email must contain @")
    return {"id": 1, "email": record["email"].lower()}
for rec in ({"email": "Sara@Example.com"}, {"email": "nope"}):
    try: print(create_user(rec))
    except ValueError as e: print("error:", e)
`]],
        ['Add a rule that the name must have at least two characters and test it.', 'A one-letter name raises a clear error.'],
        [['A function raises an error for a bad email. Which status code does the API return for this case?', 400, 0, '400', 'Invalid input from the client is a 400 error.'],
         ['Why raise an error instead of returning a wrong value?', 'A silent wrong value hides the fault', 'Errors are faster', 'Python requires it', 'The caller must know that something went wrong.'],
         ['What is a pure function?', 'Its result depends only on its inputs', 'It never has parameters', 'It prints to the screen', 'No hidden state means easy testing.']],
        { tools: T, skills: ['Functions', 'Error handling'], example: 'A signup function accepts an empty email and creates a broken user. Validation at the start with a clear message stops it.', resources: { cs50p: 'Practise functions and exceptions', 'python-tutorial': 'Read the tutorial on errors', 'javascript-info': 'Use it if you prefer JavaScript' }, replaces: ['backend-development-m1'] }),
    ]),
    lvl('You can design REST routes, return consistent errors and model data in SQL.', [
      mod('rest-design', 'REST routes and methods', 'A clear route design lets other developers guess your API, and correct methods make caching and retries safe.',
        ['Name resources with nouns', 'Choose the method for each action', 'Match a request to a route'],
        { 'Resource': 'A thing that the API exposes, such as an order.', 'REST': 'A style of API built on resources, methods and status codes.', 'Route': 'A pattern that maps a method and a path to code.' },
        [['Nouns and verbs', 'Use nouns for resources and let the method carry the action: GET /orders lists, GET /orders/7 reads one, POST /orders creates, PUT /orders/7 replaces, PATCH /orders/7 changes a part and DELETE /orders/7 removes. GET, PUT and DELETE are idempotent, so repeating them is safe, but POST is not. Version the API in the path or a header so that you can change it without breaking clients.'],
         ['A route table', 'The sample matches requests to routes with parameters in Node.js.', js(`
const routes = [["GET", /^\\/orders$/, "list"], ["GET", /^\\/orders\\/(\\d+)$/, "read"], ["POST", /^\\/orders$/, "create"]];
function dispatch(method, path) {
  for (const [m, re, name] of routes) { const hit = path.match(re); if (m === method && hit) return name + (hit[1] ? " " + hit[1] : ""); }
  return "404";
}
console.log(dispatch("GET", "/orders"), "|", dispatch("GET", "/orders/7"), "|", dispatch("DELETE", "/orders/7"));
`)]],
        ['Design the routes of a library with books and loans and name the method for returning a book.', 'Routes use nouns and the return is a PATCH or POST on a clear resource.'],
        [['Which method is not idempotent?', 'POST', 'PUT', 'DELETE', 'Repeating a POST can create a second resource.'],
         ['Which route reads order 7?', 'GET /orders/7', 'POST /orders/7', 'GET /getOrder?id=7', 'A noun in the path and the method GET express the action.'],
         ['In the sample, how many of the three requests find a route?', 2, 0, '2', 'The first two match; the DELETE has no route.']],
        { tools: ['nodejs', 'vscode'], skills: ['REST design', 'Routing'], example: 'A team has routes like /getUser and /deleteUserNow. Moving to nouns and methods makes the API predictable for new clients.', resources: { 'express-docs': 'See routing in Express', 'openapi-learn': 'Describe an API with OpenAPI', 'fastapi-tutorial': 'Build routes in Python' }, replaces: ['backend-development-m2'] }),
      mod('validation-error-format', 'Validation and one error format', 'Clients can only handle errors well if every endpoint reports them in the same way.',
        ['Validate every input at the border', 'Return errors with a code, a message and the field', 'Never expose internal details'],
        { 'Validation': 'Checking that input has the expected shape and values.', 'Error format': 'A fixed structure for every error response.', 'Information leak': 'Revealing internals such as stack traces to users.' },
        [['One shape for every error', 'Validate at the edge of the system: type, range, length and allowed values. Return a body such as an error code, a short message and the field name, in the same shape on every endpoint. The client can then show the message next to the field. Log the full technical detail on the server, but never send stack traces or database messages to the client, because they help attackers.'],
         ['Collect errors', 'The sample returns all problems at once, in one format.', `
import json
def validate(body):
    errors = []
    if len(body.get("title", "")) < 3: errors.append({"field": "title", "code": "too_short"})
    if not 1 <= body.get("qty", 0) <= 99: errors.append({"field": "qty", "code": "out_of_range"})
    return {"status": 400, "errors": errors} if errors else {"status": 201}
print(json.dumps(validate({"title": "ab", "qty": 120})))
`]],
        ['Add a rule that the price must not be negative and check the output format.', 'The new error appears in the same shape.'],
        [['A body has two invalid fields. How many entries are in the errors list in the sample?', 2, 0, '2', 'Both rules fail, so two errors are returned.'],
         ['What must a client never receive in an error response?', 'A stack trace', 'The field name', 'A short message', 'Internal detail helps attackers and confuses users.'],
         ['Why return all errors at once?', 'The user can fix everything in one go', 'It makes the response shorter', 'It hides the fields', 'One round trip is enough to correct the form.']],
        { tools: T, skills: ['Validation', 'API errors'], example: 'A signup form shows one error at a time. After the API returns all field errors together, completion rises because users fix everything in one pass.', resources: { 'owasp-cheatsheets': 'Read the cheat sheet on input validation' } }),
      mod('sql-modeling', 'Model data in SQL', 'A good table design avoids duplicated data and impossible states, and joins put the pieces back together.',
        ['Design tables with keys', 'Write a join and a grouped count', 'Explain why data is split into tables'],
        { 'Primary key': 'A column that identifies each row.', 'Foreign key': 'A column that points to the primary key of another table.', 'Join': 'A query that combines rows from two tables by a matching value.' },
        [['One fact in one place', 'Store each fact once. A customer has a row in the customers table, and an order points to it with a foreign key, so changing the customer name touches one row. A join brings them together. Constraints such as NOT NULL, UNIQUE and foreign keys let the database reject impossible data, which is safer than relying on code alone.'],
         ['Run it', 'The sample uses SQLite, which is built into Python.', sql(`
create table customers(id integer primary key, name text not null);
create table orders(id integer primary key, customer_id integer references customers(id), total real);
insert into customers values (1, 'Sara'), (2, 'Ali');
insert into orders values (1, 1, 20), (2, 1, 30), (3, 2, 15);
select c.name, count(*) as orders, sum(o.total) as spent from orders o join customers c on c.id = o.customer_id group by c.name order by c.name;
`)]],
        ['Add a table of products and an order_items table and write a query for the total per order.', 'The query joins three tables and the totals match a hand calculation.'],
        [['Sara has orders of 20 and 30. How much did she spend in total?', 50, 0, '20 + 30', 'The sum of her two orders is 50.'],
         ['What does a foreign key guarantee?', 'The referenced row exists', 'The row is unique', 'The column is indexed automatically in every database', 'The database rejects values that point nowhere.'],
         ['Why not store the customer name in every order row?', 'A change would have to be made in many rows', 'Names are too long', 'SQL cannot store text twice', 'Duplicated facts drift apart.']],
        { tools: ['python', 'postgresql', 'dbeaver'], skills: ['SQL', 'Data modelling'], example: 'A shop stored the customer address in every order. After a customer moved, old orders showed three different addresses, and a separate addresses table fixed it.', resources: { 'postgres-tutorial': 'Practise SQL with PostgreSQL', pgexercises: 'Solve exercises on joins', 'cs50-sql': 'Follow a course on SQL' }, replaces: ['backend-development-m3'] }),
    ], [
      proj('notes-api', 'A notes API with a database, validation and tests', 'Build a REST API for notes with users, validation, one error format, a SQL database and automatic tests, and describe it in an OpenAPI file.', 'It is the standard first project of a backend developer and shows the base skills of the job.', ['REST', 'SQL', 'Validation', 'Testing'], ['python', 'vscode'],
        ['Design the routes: List resources, methods and status codes in a table.', 'Create the tables: Users and notes with keys and constraints.', 'Implement the endpoints: Add validation and one error format.', 'Test: Write tests for success, bad input and missing items.', 'Document: Write an OpenAPI file or a readme with examples.', 'Review: Check each endpoint against the status code table.'],
        ['The code', 'The tests', 'The API description'], 'The tests pass, and every error response has the same shape and the right code.',
        [['Routes and codes are consistent', 25, 'Nouns, correct methods and status codes.'], ['Data model is sound', 25, 'Keys and constraints exist.'], ['Validation and errors are uniform', 25, 'One format, no leaked internals.'], ['Tests are meaningful', 25, 'Cover success and failure.']],
        ['Returning 200 for errors', 'Building SQL from strings'], ['Add pagination'], 'Publish the repository with the tests and the API description.', 'Explain your route design and your error format.', 'Python with SQLite, or Node.js with SQLite.'),
    ]),
    lvl('You can keep data consistent with transactions, query efficiently and store passwords safely.', [
      mod('transactions-migrations', 'Transactions and migrations', 'Two changes that belong together must both happen or neither, and the database structure must change in a controlled way.',
        ['Explain atomicity with a transfer', 'Roll back on error', 'Track schema changes with versioned migrations'],
        { 'Transaction': 'A group of changes that is saved as a whole or not at all.', 'Rollback': 'Undoing all changes of an unfinished transaction.', 'Migration': 'A versioned script that changes the database structure.' },
        [['All or nothing', 'A transfer subtracts money from one account and adds it to another. If the second step fails, the first must be undone, otherwise money disappears. A transaction guarantees this. Schema changes are written as numbered migration scripts that run once in order, and a table records which have been applied, so every environment ends with the same structure.'],
         ['A failed transfer', 'The sample tries a transfer that breaks a rule, and the rollback restores the balances.', `
import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("create table accounts(id integer primary key, balance integer check (balance >= 0))")
db.executemany("insert into accounts values (?, ?)", [(1, 100), (2, 50)])
try:
    db.execute("begin")
    db.execute("update accounts set balance = balance + 150 where id = 2")
    db.execute("update accounts set balance = balance - 150 where id = 1")
    db.execute("commit")
except sqlite3.IntegrityError as e:
    db.execute("rollback"); print("rolled back:", e)
print(db.execute("select id, balance from accounts order by id").fetchall())
`]],
        ['Change the sample so that a transfer of 60 from account 1 to 2 is committed and check both balances.', 'Balances are 40 and 110 and add up to 150.'],
        [['Accounts hold 100 and 50. A transfer of 60 is committed. What is the new balance of account 1?', 40, 0, '100 - 60', 'Account 1 loses 60.'],
         ['What does a rollback do?', 'Undoes the changes of the transaction', 'Saves the changes', 'Deletes the table', 'The database returns to the state before the transaction.'],
         ['Why number migrations?', 'Every environment applies the same changes in order', 'To make files shorter', 'To hide changes', 'A fixed order gives equal structures.']],
        { tools: ['python', 'postgresql'], skills: ['Transactions', 'Migrations'], example: 'A shop reduces stock and creates an order in two statements. A crash between them leaves stock reduced without an order, and a transaction prevents it.', resources: { 'postgres-manual': 'Read about transactions and constraints', 'sqlite-docs': 'Try transactions in SQLite' } }),
      mod('indexes-queries', 'Indexes and slow queries', 'A query on a large table is fast only if the database can find rows without reading all of them.',
        ['Explain what an index is', 'Read a query plan', 'Estimate steps with a tree index'],
        { 'Index': 'A sorted structure that lets the database find rows quickly.', 'Full scan': 'Reading every row of a table.', 'Query plan': 'The description of how the database will run a query.' },
        [['Find without reading all', 'Without an index, a search for one customer reads all rows. With a tree index, the cost grows with the logarithm of the table size: about 20 steps for a million rows, since 2 to the power of 20 is about a million. An index speeds up reads but slows writes and uses space, so index the columns that you filter and join on, and check the plan before and after.'],
         ['Plan', 'The sample shows the plan before and after an index.', `
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("create table users(id integer primary key, email text)")
db.executemany("insert into users(email) values (?)", [(f"u{i}@x.test",) for i in range(1000)])
q = "explain query plan select * from users where email = 'u5@x.test'"
print(db.execute(q).fetchall()[0][3])
db.execute("create index idx_email on users(email)")
print(db.execute(q).fetchall()[0][3])
`]],
        ['Add an index on a column that you filter on in your own project and compare the plans.', 'The plan changes from a scan to a search using the index.'],
        [['About how many steps does a tree index need for 1,048,576 rows (the base 2 logarithm)?', 20, 0, 'log2(1048576)', '2 to the power of 20 is 1,048,576.'],
         ['What is the cost of an index?', 'Slower writes and more space', 'Wrong results', 'Fewer columns', 'Each write must also update the index.'],
         ['What does a full scan do?', 'Reads every row of the table', 'Uses the index', 'Deletes old rows', 'It checks all rows one by one.']],
        { tools: ['python', 'postgresql', 'dbeaver'], skills: ['Indexes', 'Query plans'], example: 'A search page takes 4 seconds on a table of 3 million rows. An index on the filter column and a check of the plan bring it to 20 milliseconds.', resources: { 'postgres-manual': 'Read about indexes and EXPLAIN', pgexercises: 'Practise query writing' } }),
      mod('passwords-sessions', 'Store passwords and sessions safely', 'A leaked database must not reveal passwords, so passwords are stored as slow salted hashes and never as text.',
        ['Explain why plain and fast hashes are unsafe', 'Hash with a salt and a slow function', 'Compare hashes in constant time'],
        { 'Hash': 'A one-way function that turns data into a fixed-size value.', 'Salt': 'A random value added to each password before hashing.', 'Key derivation function': 'A deliberately slow hash made for passwords.' },
        [['Slow and salted', 'Store only a hash of the password. A fast hash lets an attacker try billions of guesses per second, so use a slow function made for passwords, with a unique random salt for every user so that equal passwords give different hashes. Compare hashes with a constant-time function. For sessions, give the browser a long random identifier in a cookie with the secure and HttpOnly flags and store what it means on the server.'],
         ['Hash and check', 'The sample uses the standard library.', `
import hashlib, hmac, os
def make(password):
    salt = os.urandom(16)
    return salt, hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 200_000)
def check(password, salt, stored):
    return hmac.compare_digest(hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 200_000), stored)
s, h = make("correct horse")
print(check("correct horse", s, h), check("wrong", s, h), len(h))
`]],
        ['Create two hashes of the same password and show that they differ.', 'The salts differ, so the hashes differ.'],
        [['A hash of 32 bytes is stored as hexadecimal text. How many characters does the text have?', 64, 0, '32 * 2', 'Each byte takes two hexadecimal characters.'],
         ['Why does every user get a different salt?', 'Equal passwords then give different hashes', 'It shortens the hash', 'It speeds up login', 'A unique salt blocks precomputed tables and shows no equal passwords.'],
         ['Why use a slow hash for passwords?', 'It makes guessing much more expensive', 'It saves memory', 'It encrypts the password', 'Attackers need time for every guess.']],
        { tools: T, skills: ['Password storage', 'Sessions'], example: 'A forum leaks its database. Because it used salted slow hashes, the attackers cannot read most passwords, while a competitor with plain hashes lost them all.', resources: { 'owasp-cheatsheets': 'Read the cheat sheets on passwords and sessions', 'owasp-top10': 'See the main web risks' }, replaces: ['backend-development-m4'] }),
    ]),
    lvl('You can control access with tokens and roles, test and log a service, and use caches and rate limits.', [
      mod('tokens-authorization', 'Tokens and authorization', 'Authentication says who you are, and authorization says what you may do, and both must be checked on the server for every request.',
        ['Separate authentication from authorization', 'Sign a token and detect tampering', 'Check roles and ownership on every request'],
        { 'Authentication': 'Proving who you are.', 'Authorization': 'Checking what you may do.', 'HMAC': 'A code made with a secret key that proves a message was not changed.' },
        [['Sign and verify', 'A signed token holds a user id and an expiry time, and a signature made with a secret key on the server. If a client changes a byte, the signature no longer matches. Check the signature, the expiry and then the permission: it is not enough that a user is logged in, the server must also check that this user owns the order or has the right role. Missing this check is the most common serious flaw in APIs.'],
         ['Detect tampering', 'The sample signs a token and rejects a changed one.', `
import hmac, hashlib, base64
KEY = b"server-secret-key"
sign = lambda msg: base64.urlsafe_b64encode(hmac.new(KEY, msg, hashlib.sha256).digest()).decode()[:16]
token = b"user=7;role=user;exp=1900000000"
sig = sign(token)
tampered = b"user=7;role=admin;exp=1900000000"
print(hmac.compare_digest(sig, sign(token)), hmac.compare_digest(sig, sign(tampered)))
`]],
        ['Add an expiry check to the verification and test an expired token.', 'The expired token is rejected even with a valid signature.'],
        [['A user is logged in and asks for the order of another user. What must the server do?', 'Check ownership and refuse with 403 or 404', 'Return the order because the user is logged in', 'Ask the client to decide', 'Authorization must be checked for every resource.'],
         ['What does a signature protect?', 'The token against changes', 'The secret key from the server', 'The network cable', 'A changed token no longer matches its signature.'],
         ['In the sample, how many of the two checks return True?', 1, 0, '1', 'The original token matches and the tampered one does not.']],
        { tools: T, skills: ['Authorization', 'Signed tokens'], example: 'An API trusts a role field that the client sends. A user changes it to admin and reads all data, which a signed token and a server-side check would have blocked.', resources: { 'owasp-cheatsheets': 'Read the authorization cheat sheet', 'portswigger-paths': 'Practise access control labs' } }),
      mod('testing-logging', 'Tests and structured logs', 'Tests prove that behaviour stays right, and logs tell you what happened when it does not.',
        ['Write unit and API-level tests', 'Write one JSON log line per event', 'Avoid secrets and personal data in logs'],
        { 'Unit test': 'A test of one function.', 'Structured log': 'A log line in a machine-readable format such as JSON.', 'Correlation id': 'An identifier that follows one request through all logs.' },
        [['See and prove', 'Test each function, and test the API with requests against a test database that is created fresh for each run. Write logs as JSON with a time, level, message, a request id and a few fields, so tools can search them. Never log passwords, tokens or full personal data. A request id lets you find every line that belongs to one failing request.'],
         ['Test and log', 'The sample tests a function and prints a log line.', `
import json, unittest, time
def discount(total): return round(total * 0.9, 2) if total >= 100 else total
class T(unittest.TestCase):
    def test_threshold(self): self.assertEqual(discount(100), 90.0); self.assertEqual(discount(99.99), 99.99)
r = unittest.TextTestRunner(verbosity=0).run(unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(json.dumps({"level": "info", "msg": "tests", "ok": r.wasSuccessful(), "request_id": "r-17"}))
`]],
        ['Add a test for the value 0 and decide what the function should return.', 'The test documents your decision and passes.'],
        [['An order of 100 receives a 10% discount. What is the total after the discount?', 90, 0, '100 * 0.9', '10% off 100 leaves 90.'],
         ['What is the use of a request id in logs?', 'It links all lines of one request', 'It encrypts the log', 'It speeds up the server', 'Searching for the id shows the whole story of that request.'],
         ['Which data must not be written to logs?', 'Passwords and tokens', 'Status codes', 'Request ids', 'Logs are often widely readable, so secrets must stay out.']],
        { tools: T, skills: ['Testing', 'Logging'], example: 'A customer reports a failed payment. With a request id the developer finds the six log lines of the call and sees that a timeout caused it.', resources: { 'pytest-docs': 'Write tests with pytest', 'js-testing': 'Read best practices for tests', opentelemetry: 'See how traces and logs relate' } }),
      mod('caching-rate-limits', 'Caches and rate limits', 'A cache saves repeated work, and a rate limit protects the service from overload and abuse.',
        ['Compute a cache hit rate', 'Explain expiry and invalidation', 'Describe a token bucket'],
        { 'Cache': 'A fast store of results that were expensive to compute.', 'Hit rate': 'The share of requests that the cache answers.', 'Token bucket': 'A limit method where tokens refill at a steady rate and each request uses one.' },
        [['Reuse and protect', 'A cache keeps recent answers. If 80 of 100 requests are answered from the cache, the hit rate is 80%, and only 20 reach the database. The hard part is invalidation: data changes, and the cache must not show old values for too long, so set an expiry time or delete the entry when the data changes. A token bucket allows short bursts but limits the average rate. Return 429 when the limit is reached.'],
         ['A small cache', 'The sample uses a cache and counts hits.', `
from functools import lru_cache
calls = {"db": 0}
@lru_cache(maxsize=2)
def product(i):
    calls["db"] += 1
    return {"id": i}
for i in (1, 2, 1, 1, 3, 1): product(i)
print("database calls:", calls["db"], "of 6 requests")
`]],
        ['Change maxsize to 1 and compute the number of database calls by hand first.', 'Your hand count matches the output.'],
        [['80 of 100 requests are answered from the cache. What is the hit rate?', 0.8, 0, '80 / 100', 'Hits divided by requests is 0.8.'],
         ['Which status code tells a client that it sent too many requests?', '429', '404', '201', '429 means too many requests.'],
         ['What is the hardest part of caching?', 'Invalidating old values', 'Storing values', 'Reading values', 'The cache must not show data that has changed.']],
        { tools: T, skills: ['Caching', 'Rate limiting'], example: 'A price page makes 2,000 database queries per minute. A cache with a 30-second expiry cuts them to 40 with almost no visible difference.', resources: { 'prisma-docs': 'See a typed database toolkit.', 'nestjs-docs': 'See a structured server framework.', 'redis-docs': 'Study caching patterns and expiry', 'nginx-docs': 'See rate limiting at the proxy' } }),
    ]),
    lvl('You can run background work safely, avoid race conditions and package and deploy a service.', [
      mod('queues-idempotency', 'Queues and idempotent jobs', 'Slow or unreliable work belongs in a queue, and because a job may run twice, it must be safe to repeat.',
        ['Explain why work goes into a queue', 'Explain at-least-once delivery', 'Make a job idempotent with a key'],
        { 'Queue': 'A list of jobs that workers take one by one.', 'At-least-once delivery': 'A promise that a job is delivered, possibly more than once.', 'Idempotency key': 'A unique id that lets the server detect a repeated request.' },
        [['Safe to repeat', 'A user pays and the server sends an email. Sending the email takes time and may fail, so the request puts a job into a queue and returns at once. Queues usually deliver at least once, so a worker may get the same job twice after a crash. If the job stores the id of what it has done, a second run does nothing. The same idea protects payment endpoints: the client sends a unique key, and the server returns the stored result for a repeated key.'],
         ['Duplicates', 'The sample processes a list of jobs that contains a duplicate.', `
done, sent = set(), []
jobs = [("pay-1", "a@x.test"), ("pay-2", "b@x.test"), ("pay-1", "a@x.test")]
for key, to in jobs:
    if key in done: continue
    sent.append(to); done.add(key)
print(len(jobs), "jobs,", len(sent), "emails sent")
`]],
        ['Remove the check and count how many emails are sent, then explain the damage in a real system.', 'Three emails are sent and a customer gets a double message or charge.'],
        [['Three jobs arrive and one is a duplicate with the same key. How many are processed with an idempotency check?', 2, 0, '3 - 1', 'The duplicate is skipped.'],
         ['Why can a queue deliver a job twice?', 'A worker may crash before it confirms', 'Queues are random', 'Jobs copy themselves', 'Unconfirmed jobs are delivered again.'],
         ['What does the client send to make a payment request safe to repeat?', 'A unique idempotency key', 'The password again', 'A bigger amount', 'The key lets the server recognise the repeat.']],
        { tools: ['python', 'docker-desktop'], skills: ['Queues', 'Idempotency'], example: 'A network error makes a mobile app resend a payment. Because the request carries an idempotency key, the customer is charged once.', resources: { 'rabbitmq-docs': 'Learn about queues and acknowledgements', 'kafka-docs': 'Read about event logs', 'system-design': 'See patterns for asynchronous work' } }),
      mod('races-locks', 'Race conditions and locks', 'When two requests change the same data at the same time, results depend on timing, and the bug appears only under load.',
        ['Show a lost update with an interleaving', 'Use a lock or an atomic update', 'Choose optimistic or pessimistic control'],
        { 'Race condition': 'A bug whose outcome depends on the order of concurrent actions.', 'Lost update': 'A change that is overwritten by another one that read old data.', 'Optimistic locking': 'Checking a version number at write time and failing if it changed.' },
        [['Read, change, write', 'Two requests read a stock of 10, each subtracts 1 and writes 9. The result should be 8. This happens when the steps interleave, and testing alone rarely finds it. Fix it with an atomic update in the database (set stock = stock - 1), a lock, or a version number that makes the second write fail so it can retry.'],
         ['An interleaving', 'The sample plays out both orders by hand.', `
stock = 10
a = stock; b = stock          # both read 10
stock = a - 1; stock = b - 1  # both write 9
print("lost update:", stock)
stock = 10
stock -= 1; stock -= 1        # atomic, one after the other
print("correct:", stock)
`]],
        ['Describe how a version column prevents the lost update.', 'The second write sees a changed version and fails or retries.'],
        [['Stock is 10 and two requests each subtract 1. What must the final stock be?', 8, 0, '10 - 2', 'Both changes must count.'],
         ['Which statement avoids the lost update in SQL?', 'update items set stock = stock - 1', 'select the stock, then write a computed value', 'Restart the server', 'The database applies the change to the current value.'],
         ['When does optimistic locking fit?', 'When conflicts are rare', 'When every request conflicts', 'When there is no database', 'It retries on the rare conflict instead of blocking.']],
        { tools: ['python', 'postgresql'], skills: ['Concurrency', 'Locking'], example: 'A ticket shop sells 105 seats of a hall with 100 seats on the opening minute. An atomic update with a check on the remaining count fixes the oversell.', resources: { 'postgres-manual': 'Read about concurrency and locking', 'ocw-algorithms': 'See the theory of concurrent algorithms' } }),
      mod('containers-config', 'Containers and configuration', 'A container packages a service with its dependencies, and configuration must come from the environment and not from the code.',
        ['Describe an image, a container and a layer', 'Read configuration from environment variables', 'Order the steps of a Dockerfile for caching'],
        { 'Image': 'A packaged file system and start command for a service.', 'Container': 'A running instance of an image.', 'Twelve-factor config': 'The rule that settings live in the environment, not in the code.' },
        [['Same everywhere', 'An image contains the code, the runtime and the libraries, so the service runs the same on a laptop and on a server. Each Dockerfile step makes a layer that is cached. Copy the dependency list and install first, and the code last, so that a change in the code does not reinstall everything. Passwords and addresses come from environment variables at start time, never from files in the image. The Dockerfile below is shown and not run by the course checks.'],
         ['A Dockerfile', 'The file orders the steps for caching and reads settings from the environment.', { lang: 'bash', run: false, code: `
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV PORT=8000
CMD ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
` }]],
        ['Write a Dockerfile for a small service of your own and list the environment variables it needs.', 'Dependencies are installed before the code is copied, and no secret is in the file.'],
        [['A Dockerfile has six instructions that create layers. If only the code changes, how many cached layers can be reused when the code copy is the fifth step?', 4, 0, '5 - 1', 'The four steps before the changed one are reused.'],
         ['Where do passwords for a service come from?', 'Environment variables or a secret store', 'The source code', 'The image name', 'Secrets must not be part of an image or a repository.'],
         ['What is a container?', 'A running instance of an image', 'A kind of database', 'A programming language', 'The image is the template and the container is its running copy.']],
        { tools: ['docker-desktop', 'vscode'], skills: ['Containers', 'Configuration'], example: 'A service works on a laptop and fails on the server because of a different library version. A container with fixed versions removes the difference.', resources: { 'docker-docs': 'Follow the getting started guide', 'twelve-factor': 'Read the principle on configuration' }, replaces: ['backend-development-m5'] }),
    ], [
      proj('reliable-service', 'A service with a queue, a cache, a rate limit and a load test', 'Extend a REST API with a background queue, a cache, a rate limit and structured logs, run it in a container and prove its behaviour with a load test.', 'This is the kind of portfolio project that shows readiness for a mid-level backend role.', ['Queues', 'Caching', 'Rate limiting', 'Observability', 'Containers'], ['python', 'docker-desktop'],
        ['Choose a service: Pick a service with one slow action, such as sending an email.', 'Add the queue: Move the slow action to a worker with an idempotency key.', 'Add the cache and the limit: Cache one read and rate limit one write endpoint.', 'Add logs: Write structured logs with a request id and no secrets.', 'Package: Write a Dockerfile and read configuration from the environment.', 'Load test: Run a simple load test and record latency and error rate before and after.'],
        ['The code', 'The Dockerfile', 'A table of the load test', 'A one-page design note'], 'The table shows a measured improvement from the cache, the limit returns 429 under load and duplicate jobs do no harm.',
        [['Queue and idempotency are correct', 25, 'Duplicates cause no second effect.'], ['Cache and limit are measured', 25, 'Hit rate and 429 behaviour shown.'], ['Logs and config follow good practice', 25, 'Structured, no secrets, environment config.'], ['The design note is honest', 25, 'Failure cases and limits are named.']],
        ['Testing only with one request', 'Putting secrets in the image'], ['Add a dead-letter queue'], 'Publish the repository with the table and the note.', 'Explain what happens when a worker crashes in the middle of a job.', 'Python, Docker and a simple load tool or a script of your own.'),
    ]),
    lvl('You can estimate capacity, make a service survive failures of its parts and defend it against common attacks.', [
      mod('capacity-littles-law', 'Capacity from rate and latency', 'Before a launch you can estimate how many workers or connections you need with one formula.',
        ['Apply Little\'s law', 'Estimate the number of workers for a target rate', 'Explain why average load is not enough'],
        { 'Throughput': 'The number of requests completed per second.', 'Concurrency': 'The number of requests in progress at the same moment.', 'Little\'s law': 'Concurrency equals arrival rate times the time a request spends in the system.' },
        [['One formula', 'If 200 requests arrive per second and each takes 0.05 seconds, on average 200 x 0.05 = 10 requests are in progress at the same moment, so you need at least 10 workers or connections. Plan for peaks, not averages, and leave room, because a system running near its limit has long queues. A rule of thumb is to size so that the busiest hour uses about half of the capacity.'],
         ['Compute', 'The sample computes the workers for three rates.', `
latency = 0.05
for rate in (50, 200, 800):
    c = rate * latency
    print(rate, "req/s ->", c, "in progress, plan", round(c * 2), "workers at 50% load")
`]],
        ['Compute the workers needed for 500 requests per second at 80 ms with a target load of 50%.', 'The result is 40 requests in progress and 80 workers.'],
        [['200 requests per second take 0.05 s each. How many requests are in progress on average?', 10, 0, '200 * 0.05', 'Little\'s law: rate times time is 10.'],
         ['Why plan for peaks and not for the average?', 'Peaks cause the long queues and failures', 'Averages are always wrong', 'Peaks are cheaper', 'The service must work at its busiest time.'],
         ['What happens to latency when a system runs near its limit?', 'Queues grow and latency rises sharply', 'Latency falls', 'Nothing changes', 'Waiting time explodes close to full load.']],
        { tools: ['python'], skills: ['Capacity planning', 'Estimation'], example: 'A team expects 3,000 requests per second at launch with a 120 ms average. The calculation shows 360 requests in progress and tells them to plan for at least 720 workers.', resources: { 'system-design': 'Study estimation in the system design primer', 'k6-docs': 'Run load tests to check the numbers' } }),
      mod('resilience-retries', 'Retries, timeouts and failure of parts', 'In a system of many parts something is always failing, and the design must limit how failures spread.',
        ['Set timeouts and retries with backoff and jitter', 'Explain a circuit breaker', 'Compute the availability of a chain of parts'],
        { 'Timeout': 'The longest time to wait for an answer.', 'Circuit breaker': 'A switch that stops calls to a failing service for a while.', 'Availability': 'The share of time a service works.' },
        [['Fail small', 'Every call to another service needs a timeout, or one slow service blocks all your workers. Retry only idempotent calls, with growing waits and some random jitter so that clients do not retry in step. A circuit breaker stops calls after repeated failures and tries again later. When parts depend on each other in a chain, availabilities multiply: three parts of 99.9% give 0.999 to the power of 3, about 99.7%.'],
         ['Chain', 'The sample computes the availability of a chain and the yearly downtime.', `
parts = 3
a = 0.999 ** parts
print("availability:", round(a * 100, 3), "%")
print("downtime per year (hours):", round((1 - a) * 365 * 24, 1))
`]],
        ['Compute the availability of five parts with 99.9% each and say what you could do to improve it.', 'The result is about 99.5% and you name redundancy or removing a dependency.'],
        [['Three parts in a chain each have an availability of 99.9%. What is the availability of the chain in percent (rounded to 2 decimals)?', 99.7, 0.01, '0.999 ** 3 * 100', '0.999 to the power of 3 is 0.997.'],
         ['Why add random jitter to retries?', 'Clients do not all retry at the same moment', 'It makes retries faster', 'It removes timeouts', 'Spread-out retries avoid a second overload.'],
         ['What does a circuit breaker do?', 'Stops calls to a failing service for a while', 'Cuts power to the server', 'Removes the database', 'It gives the failing service time to recover.']],
        { tools: ['python'], skills: ['Resilience', 'Availability'], example: 'A shop page calls five services. One of them slows down and the page hangs for everybody. A timeout of 300 ms and a fallback for the slow part keep the page working.', resources: { 'system-design': 'Read about failure and redundancy', 'google-sre-book': 'See the principles of reliability' } }),
      mod('injection-owasp', 'Defend against injection and common attacks', 'Most successful attacks use well-known mistakes, so a short list of defences covers a lot.',
        ['Show SQL injection and the fix with parameters', 'Name the top web risks', 'Apply least privilege to the database user'],
        { 'SQL injection': 'An attack that inserts SQL commands through user input.', 'Parameterized query': 'A query in which values are sent separately from the SQL text.', 'Least privilege': 'Giving an account only the rights it needs.' },
        [['Data is not code', 'If you build SQL by joining strings, input such as a quote followed by an always-true condition changes the meaning of the query. A parameterized query sends the SQL text and the values separately, so the values can never become commands. Also check access on each request, keep libraries up to date, hide errors and use a database account that cannot drop tables. The OWASP Top 10 lists the most common risks and is a good checklist for review.'],
         ['The attack and the fix', 'The sample shows both versions on a small table.', `
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("create table users(name text, secret text)")
db.executemany("insert into users values (?, ?)", [("sara", "s1"), ("ali", "s2")])
evil = "x' OR '1'='1"
unsafe = db.execute("select name from users where name = '" + evil + "'").fetchall()
safe = db.execute("select name from users where name = ?", (evil,)).fetchall()
print("unsafe rows:", len(unsafe), "safe rows:", len(safe))
`]],
        ['Find a query in a project of yours that builds SQL from strings and rewrite it with parameters.', 'The new version uses placeholders for every value.'],
        [['In the sample, how many rows does the safe query return for the evil input?', 0, 0, '0', 'The input is treated as a name that does not exist.'],
         ['Why can a quote in input break a joined SQL string?', 'It ends the text and adds new SQL', 'It makes the string shorter', 'It encrypts the query', 'The attacker controls where the text part ends.'],
         ['What does least privilege mean for the database account?', 'It gets only the rights the service needs', 'It is the administrator', 'It has no password', 'Limited rights limit the damage of a successful attack.']],
        { tools: ['python', 'postgresql'], skills: ['Secure coding', 'SQL injection'], example: 'A search field passes input into SQL by string joining. An attacker lists the whole user table, and parameterized queries remove the hole with a small change.', resources: { 'owasp-top10': 'Study the list of web risks', 'portswigger-paths': 'Practise injection labs legally', 'owasp-cheatsheets': 'Read the cheat sheet on SQL injection' } }),
    ], [
      proj('capacity-and-failure-study', 'A capacity and failure study of your own service', 'Take your service from the previous project, estimate its capacity, test it under load, break a dependency on purpose and write what you learned.', 'Mid-level backend roles are judged by how well a person understands load and failure.', ['Capacity planning', 'Resilience', 'Security review'], ['python', 'docker-desktop'],
        ['Estimate: Compute workers from the target rate and latency, with a margin.', 'Test: Run a load test at 50%, 100% and 150% of the target and record latency and errors.', 'Break something: Stop the database or slow a dependency and record the effect.', 'Add protection: Add timeouts, retries with jitter and a fallback.', 'Review security: Check the service against the OWASP list and fix two findings.', 'Report: Write what broke, what you changed and what is still weak.'],
        ['The test results', 'The changes', 'A report of two pages'], 'The report shows that the estimate was compared with a measurement and that the service stays usable when a dependency fails.',
        [['Estimate and measurement are compared', 25, 'Numbers and the reason for differences.'], ['Failure is handled', 30, 'Timeouts, retries and fallback tested.'], ['Security review is real', 20, 'Two findings found and fixed.'], ['Report is honest', 25, 'Weak points are named.']],
        ['Testing only at low load', 'Retrying without a limit'], ['Add a circuit breaker'], 'Publish the report and the test scripts.', 'Explain how you decided how much capacity to plan and what your service does when its database is down.', 'The service of the previous project and a load tool.'),
    ]),
  ],
};
