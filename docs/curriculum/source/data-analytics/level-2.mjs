export default {
  goal: 'Combine several tables with SQL, build monthly and per-group reports with dates and window functions, describe variation honestly, and choose a chart that fits the question.',
  modules: [
    {
      key: 'sql-joins',
      title: 'Combine customers, orders and items with JOIN',
      why: 'Facts and descriptions sit in different tables, and a join that multiplies rows or drops them changes your totals without any error message.',
      hours: 7,
      after: ['sql-group'],
      objectives: ['Join two tables on a key with INNER JOIN and LEFT JOIN', 'Find rows that have no match', 'Spot a join that repeats rows and inflates a sum', 'Reconcile a joined result with a total from one table'],
      topics: ['Keys', 'INNER JOIN', 'LEFT JOIN', 'Rows without a match', 'Join fan-out', 'Reconciliation'],
      terms: {
        'Foreign key': 'A column that holds the key of a row in another table, such as customer_id in an orders table.',
        'Inner join': 'A join that keeps only the rows that have a match on both sides.',
        'Left join': 'A join that keeps every row of the left table and fills the right side with NULL when there is no match.',
        'Fan-out': 'The effect that one row is repeated because it matches many rows in the other table.',
        'Orphan': 'A row whose foreign key points to a row that does not exist.',
        'Reconcile': 'Compare a result with a total that you get another way, until both agree or the difference is explained.',
      },
      lesson: [
        ['Why there are several tables', [
          'A shop stores a customer once and each order once. Orders carry the customer_id, and the name and city stay in the customers table. This avoids typing a name thousands of times, and a change of city happens in one place. The price is that most questions need a join.',
          'The sample below builds three small tables. Customers 4 and 5 have never ordered. Order 106 points to customer 9, who is not in the customers table. Such mismatches are normal in real data, and the join type decides what happens to them.',
        ], { lang: 'sql', code: `
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES (1,'Ayesha','Lahore'),(2,'Bilal','Karachi'),
 (3,'Chand','Multan'),(4,'Dua','Lahore'),(5,'Esa','Karachi');
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER,
  order_date TEXT, amount INTEGER);
INSERT INTO orders VALUES (101,1,'2026-03-02',1500),(102,1,'2026-03-09',900),
 (103,2,'2026-03-03',2200),(104,3,'2026-03-10',700),(105,2,'2026-03-15',1300),
 (106,9,'2026-03-16',400);
SELECT SUM(amount) AS all_orders FROM orders;
SELECT SUM(o.amount) AS inner_joined
FROM orders o INNER JOIN customers c ON c.customer_id = o.customer_id;
` }],
        ['Inner join keeps only matches', [
          'The ON clause tells SQL which columns must be equal. The letters o and c are short names for the tables, called aliases. An inner join returns a row only when both sides match. Order 106 has no customer 9, so it disappears.',
          'The two sums above are 7,000 and 6,600. The 400 rupees of order 106 vanished from the report, and nothing warned you. This is why you compare a joined total with the total of the main table. If they differ, find the rows that are missing before you publish anything.',
        ]],
        ['Left join keeps everything on the left', [
          'A left join keeps every row of the table written before it and adds the matching row of the other table. Where nothing matches, the right columns are NULL. To list all customers with their number of orders, start from customers and count a column of the orders table.',
          'COUNT(o.order_id) skips the NULL and gives 0 for Dua and Esa. COUNT(*) would give 1 for them, since the left row itself exists. The result is Ayesha 2, Bilal 2, Chand 1, Dua 0 and Esa 0.',
        ], { lang: 'sql', code: `
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES (1,'Ayesha','Lahore'),(2,'Bilal','Karachi'),
 (3,'Chand','Multan'),(4,'Dua','Lahore'),(5,'Esa','Karachi');
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER,
  order_date TEXT, amount INTEGER);
INSERT INTO orders VALUES (101,1,'2026-03-02',1500),(102,1,'2026-03-09',900),
 (103,2,'2026-03-03',2200),(104,3,'2026-03-10',700),(105,2,'2026-03-15',1300),
 (106,9,'2026-03-16',400);
SELECT c.name, COUNT(o.order_id) AS orders, COALESCE(SUM(o.amount), 0) AS revenue
FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id ORDER BY c.customer_id;
` }],
        ['Find the rows without a match', [
          'A left join plus a test for NULL on the right side finds what is missing. Customers without orders are those where the order number is NULL. Swap the tables, and you find the orphan: orders whose customer does not exist.',
          'Both lists are worth sending to the owner of the data. The customers without orders may be new sign-ups or test accounts. The orphan order may come from a deleted customer or a failed import. Your job is to count them, show them, and say which total they change.',
        ], { lang: 'sql', code: `
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES (1,'Ayesha','Lahore'),(2,'Bilal','Karachi'),
 (3,'Chand','Multan'),(4,'Dua','Lahore'),(5,'Esa','Karachi');
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER,
  order_date TEXT, amount INTEGER);
INSERT INTO orders VALUES (101,1,'2026-03-02',1500),(102,1,'2026-03-09',900),
 (103,2,'2026-03-03',2200),(104,3,'2026-03-10',700),(105,2,'2026-03-15',1300),
 (106,9,'2026-03-16',400);
SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL;
SELECT o.order_id, o.amount FROM orders o LEFT JOIN customers c
ON c.customer_id = o.customer_id WHERE c.customer_id IS NULL;
` }],
        ['The join that multiplies', [
          'Now add the items of each order. Order 103 has three item lines. If you join orders to items and then sum the order amount, order 103 counts three times. Each order amount is repeated once per line, because the grain of the joined result is one row per item line.',
          'The correct revenue is 7,000, and the careless join gives 14,200. The cure is to bring both sides to the same grain before you join. Sum the item quantities per order in a subquery, then join that result, which has one row per order. After any join, compare the row count and the sum with the table you started from.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER,
  order_date TEXT, amount INTEGER);
INSERT INTO orders VALUES (101,1,'2026-03-02',1500),(102,1,'2026-03-09',900),
 (103,2,'2026-03-03',2200),(104,3,'2026-03-10',700),(105,2,'2026-03-15',1300),
 (106,9,'2026-03-16',400);
CREATE TABLE order_items (order_id INTEGER, item TEXT, qty INTEGER);
INSERT INTO order_items VALUES (101,'tea',2),(101,'sugar',1),(102,'rice',3),
 (103,'tea',1),(103,'rice',2),(103,'sugar',4),(104,'tea',2),(105,'rice',1),
 (105,'sugar',2),(106,'tea',1);
SELECT SUM(o.amount) AS careless FROM orders o JOIN order_items i ON i.order_id = o.order_id;
SELECT SUM(o.amount) AS careful, SUM(n.units) AS units
FROM orders o JOIN (SELECT order_id, SUM(qty) AS units FROM order_items GROUP BY order_id) n
ON n.order_id = o.order_id;
` }],
      ],
      example: 'A marketing report said that revenue per campaign was 40% above the finance figure. Each order had been joined to its clicks, and orders with several clicks were counted several times.',
      resources: {
        'cs50-sql': 'Look for the lecture that introduces relating tables, keys and joins. Compare its example with the customers and orders here.',
        'pgexercises': 'Do the exercises on joins. After each one, compare the row count with the main table.',
      },
      exercises: [
        ['Build the customers and orders tables of this lesson. List each order with the customer name and city, using an inner join.', 'You get five rows, and the revenue is 6,600 and not 7,000.'],
        ['Write a left join that shows the revenue per city and customer name, including customers without orders.', 'Dua and Esa show 0 revenue and the revenue column adds up to 6,600.', 'Use COALESCE(SUM(o.amount), 0) to turn NULL into 0.'],
        ['Find the orders that have no customer, and explain in two sentences what you would ask the owner of the data.', 'The result is order 106 with 400 rupees.'],
        ['Add the order_items table and prove that the careless join gives 14,200. Then fix it with a subquery and show 7,000.', 'The row count of the careless join is 10 and not 6, and the careful result is 7,000 for orders with a matching item.'],
      ],
      tools: ['dbeaver'],
      otherTools: ['SQLite (a free database that is one file)'],
      skills: ['Joins', 'Finding unmatched rows', 'Reconciliation'],
      quiz: [
        { q: 'Orders total 7,000 and the inner join with customers totals 6,600. How many rupees are missing from the report?', n: 400, tol: 0, unit: 'rupees', calc: '7000 - 6600', why: 'The difference of 400 is order 106, whose customer 9 does not exist. An inner join silently drops it.' },
        { q: 'You want every customer in the report, including those who never ordered. What do you write?', a: ['customers LEFT JOIN orders, with customers written first', 'customers INNER JOIN orders, with the orders written second', 'orders LEFT JOIN customers, since orders is the larger table'], why: 'A left join keeps all rows of the table before it. The table size does not decide, and an inner join drops customers without orders.' },
        { q: 'After a LEFT JOIN, a customer without orders shows COUNT(*) as 1 and COUNT(o.order_id) as 0. Which one answers "how many orders"?', a: ['COUNT(o.order_id), because NULL is not counted', 'COUNT(*), because the row exists', 'Both give the same answer when you divide by two'], why: 'COUNT(*) counts the customer row itself. COUNT of an orders column skips the NULL that the left join created.' },
        { q: 'Three orders have 1, 2 and 3 item lines and the amounts 100, 200 and 300. You join orders to items and sum the amount. What do you get?', n: 1400, tol: 0, unit: 'rupees', calc: '100 * 1 + 200 * 2 + 300 * 3', why: 'Each amount is repeated once per item line: 100 + 400 + 900 = 1,400. The true revenue is 600.' },
        { q: 'A join returns many more rows than the left table has. What is the most likely cause?', a: ['The key is not unique on the right side, so rows are repeated', 'The left table contains NULL values in the key column, which match everything', 'The database sorts the result before it counts it'], why: 'When one left row matches several right rows, it is repeated for each match. Check the uniqueness of the key on the right.' },
      ],
      projects: ['retail-sql'],
      completion: ['You compare every joined total with the total of the main table', 'You can explain fan-out with an example', 'You scored at least 70% in the assessment'],
      bridge: 'You can now combine tables, but business questions are about time, months, bands and shares, which need dates and conditions.',
      replaces: ['data-analytics-m2'],
    },
    {
      key: 'sql-case-dates',
      title: 'Report by month, band and share with CASE and dates',
      why: 'Reports compare months, channels and size bands, and the wrong date boundary or an integer division changes the numbers quietly.',
      hours: 6,
      after: ['sql-joins'],
      objectives: ['Group by month with a date function', 'Write CASE expressions for bands and flags', 'Build a side by side table with conditional sums', 'Calculate shares without integer division errors'],
      topics: ['Date functions', 'Half open date ranges', 'CASE', 'Conditional aggregation', 'COALESCE', 'Shares of total'],
      terms: {
        'CASE': 'An SQL expression that returns one of several values, depending on tests, like IF in a spreadsheet.',
        'Conditional aggregation': 'A sum or count over a CASE expression, which puts several groups side by side in one row.',
        'Half open range': 'A date range that includes the start and excludes the end, such as from 1 March up to but not including 1 April.',
        'Band': 'A group made from a number, such as small, medium and large orders.',
        'Integer division': 'A division of two whole numbers that drops the decimals, so 8400 / 13500 gives 0.',
        'COALESCE': 'A function that returns the first value that is not NULL.',
      },
      lesson: [
        ['Months from dates', [
          'Store dates as text in the form 2026-03-05, or as a real date type where the database has one. In SQLite, strftime(\'%Y-%m\', sale_date) returns the month as text. PostgreSQL uses date_trunc or to_char for this. The idea is the same: cut the date down to the month, then group by it.',
          'The table below has twelve sales from the end of January to the end of March. January has only two sales, because the data starts on 28 January. The monthly sums are 2,000, 5,000 and 6,500. Remember this detail, because a partial first month is a common reason for a false trend.',
        ], { lang: 'sql', code: `
CREATE TABLE sales (sale_id INTEGER PRIMARY KEY, sale_date TEXT, channel TEXT,
  amount INTEGER, refund INTEGER);
INSERT INTO sales VALUES (1,'2026-01-28','web',1200,NULL),(2,'2026-01-30','shop',800,NULL),
 (3,'2026-02-02','web',1500,200),(4,'2026-02-09','shop',600,NULL),
 (5,'2026-02-14','web',2000,NULL),(6,'2026-02-27','shop',900,NULL),
 (7,'2026-03-03','web',1100,NULL),(8,'2026-03-05','web',1700,300),
 (9,'2026-03-12','shop',500,NULL),(10,'2026-03-20','shop',1300,NULL),
 (11,'2026-03-25','web',900,NULL),(12,'2026-03-31','shop',1000,NULL);
SELECT strftime('%Y-%m', sale_date) AS month, COUNT(*) AS sales, SUM(amount) AS revenue
FROM sales GROUP BY month ORDER BY month;
` }],
        ['Date boundaries', [
          'Questions such as "sales in March" need a start and an end. Use a half open range: sale_date >= \'2026-03-01\' AND sale_date < \'2026-04-01\'. It works for plain dates and for timestamps. A test like BETWEEN \'2026-03-01\' AND \'2026-03-31\' loses sales on 31 March that carry a time, such as \'2026-03-31 14:20\', because that text is larger than \'2026-03-31\'.',
          'Write the end as the first moment that is not included. Then the ranges of consecutive months fit together with no gap and no overlap. Also ask which time zone the timestamps use. A sale at 23:30 can belong to another day in another zone.',
        ]],
        ['CASE makes bands and flags', [
          'CASE tests conditions from top to bottom and returns the value of the first one that is true. Use it to put amounts into bands. Below 1,000 is small, from 1,000 to 1,499 is medium, and 1,500 or more is large. Always add ELSE so that no row gets NULL by accident.',
          'Group by the band to count the sales. Five are small, four are medium and three are large, twelve in all. The order of the tests matters, since the first true test wins. Choosing the band limits is a business decision, so write them in the report.',
        ], { lang: 'sql', code: `
CREATE TABLE sales (sale_id INTEGER PRIMARY KEY, sale_date TEXT, channel TEXT,
  amount INTEGER, refund INTEGER);
INSERT INTO sales VALUES (1,'2026-01-28','web',1200,NULL),(2,'2026-01-30','shop',800,NULL),
 (3,'2026-02-02','web',1500,200),(4,'2026-02-09','shop',600,NULL),
 (5,'2026-02-14','web',2000,NULL),(6,'2026-02-27','shop',900,NULL),
 (7,'2026-03-03','web',1100,NULL),(8,'2026-03-05','web',1700,300),
 (9,'2026-03-12','shop',500,NULL),(10,'2026-03-20','shop',1300,NULL),
 (11,'2026-03-25','web',900,NULL),(12,'2026-03-31','shop',1000,NULL);
SELECT CASE WHEN amount < 1000 THEN 'small' WHEN amount < 1500 THEN 'medium'
  ELSE 'large' END AS band, COUNT(*) AS sales
FROM sales GROUP BY band ORDER BY MIN(amount);
` }],
        ['Put groups side by side', [
          'A report often wants months in rows and channels in columns. A SUM over a CASE expression does this. Each column adds the amount only when the channel matches, and adds 0 otherwise. This is called conditional aggregation.',
          'In February the web column shows 3,500 and the shop column 1,500, together 5,000. In March it is 3,700 and 2,800, together 6,500. The two columns must add up to the month total, which is your check. The same pattern gives counts, with 1 and 0 in place of the amount.',
        ], { lang: 'sql', code: `
CREATE TABLE sales (sale_id INTEGER PRIMARY KEY, sale_date TEXT, channel TEXT,
  amount INTEGER, refund INTEGER);
INSERT INTO sales VALUES (1,'2026-01-28','web',1200,NULL),(2,'2026-01-30','shop',800,NULL),
 (3,'2026-02-02','web',1500,200),(4,'2026-02-09','shop',600,NULL),
 (5,'2026-02-14','web',2000,NULL),(6,'2026-02-27','shop',900,NULL),
 (7,'2026-03-03','web',1100,NULL),(8,'2026-03-05','web',1700,300),
 (9,'2026-03-12','shop',500,NULL),(10,'2026-03-20','shop',1300,NULL),
 (11,'2026-03-25','web',900,NULL),(12,'2026-03-31','shop',1000,NULL);
SELECT strftime('%Y-%m', sale_date) AS month,
  SUM(CASE WHEN channel = 'web' THEN amount ELSE 0 END) AS web,
  SUM(CASE WHEN channel = 'shop' THEN amount ELSE 0 END) AS shop,
  SUM(amount) AS total
FROM sales GROUP BY month ORDER BY month;
` }],
        ['NULL in sums and the share trap', [
          'Two sales have a refund, and the other ten have NULL. The expression amount - refund is NULL whenever the refund is NULL, so those rows would drop out of a sum. Write amount - COALESCE(refund, 0) instead. The net revenue is 13,500 minus 500, which is 13,000.',
          'Now the share of the web channel. The web sales add up to 8,400 of 13,500. In SQLite and some other databases, 8400 / 13500 with whole numbers gives 0. Multiply by 100.0 first, so the calculation uses decimals: 100.0 * 8400 / 13500 is 62.2. Check the result against the same number made in a spreadsheet.',
        ], { lang: 'sql', code: `
CREATE TABLE sales (sale_id INTEGER PRIMARY KEY, sale_date TEXT, channel TEXT,
  amount INTEGER, refund INTEGER);
INSERT INTO sales VALUES (1,'2026-01-28','web',1200,NULL),(2,'2026-01-30','shop',800,NULL),
 (3,'2026-02-02','web',1500,200),(4,'2026-02-09','shop',600,NULL),
 (5,'2026-02-14','web',2000,NULL),(6,'2026-02-27','shop',900,NULL),
 (7,'2026-03-03','web',1100,NULL),(8,'2026-03-05','web',1700,300),
 (9,'2026-03-12','shop',500,NULL),(10,'2026-03-20','shop',1300,NULL),
 (11,'2026-03-25','web',900,NULL),(12,'2026-03-31','shop',1000,NULL);
SELECT SUM(amount - refund) AS wrong_net, SUM(amount - COALESCE(refund, 0)) AS net FROM sales;
SELECT channel, ROUND(100.0 * SUM(amount) / (SELECT SUM(amount) FROM sales), 1) AS share
FROM sales GROUP BY channel ORDER BY channel;
` }],
      ],
      example: 'A finance team found that the monthly report excluded the last day of every month. The query used BETWEEN with the 30th and the 31st, and the sales of the last day carried a time of day.',
      resources: {
        'postgres-tutorial': 'Read the pages on CASE and on date and time functions. Note which functions differ from SQLite.',
        'duckdb-docs': 'Look up the date functions and the page on reading a CSV file. Try the same monthly query on a CSV file of your own.',
      },
      exercises: [
        ['Build the sales table from the lesson and write the monthly report with a count, a sum and an average per month.', 'The sums are 2,000, 5,000 and 6,500 and the counts are 2, 4 and 6.'],
        ['Write the half open range for March and show the sales of that month only.', 'You get six sales that add up to 6,500, including the sale on 31 March.'],
        ['Put the sales into three bands with CASE and show count and revenue per band.', 'The counts are 5, 4 and 3, and the revenue per band adds up to 13,500.', 'Small is 800, 600, 900, 500 and 900, so 3,700.'],
        ['Calculate the net revenue per channel with COALESCE, and the refund share of web revenue.', 'Web net is 7,900, shop net is 5,100, and the refunds are 500 of 8,400 for web, which is 6.0%.'],
      ],
      tools: ['dbeaver'],
      otherTools: ['SQLite (a free database that is one file)'],
      skills: ['CASE', 'Date ranges', 'Conditional aggregation', 'Shares'],
      quiz: [
        { q: 'Web sales are 8,400 of a total of 13,500. What is the web share in percent, to one decimal?', n: 62.2, tol: 0.1, unit: '%', calc: '100.0 * 8400 / 13500', why: '8,400 divided by 13,500 is 0.6222. With whole numbers only, the database may return 0 instead.' },
        { q: 'You filter March with BETWEEN \'2026-03-01\' AND \'2026-03-31\'. The data has timestamps such as \'2026-03-31 14:20\'. What happens?', a: ['Sales on 31 March are lost, because their text is larger than the end value', 'All sales of March are included, as the end of the range is inclusive for every day', 'The query fails, because dates and times cannot be mixed'], why: 'The text \'2026-03-31 14:20\' sorts after \'2026-03-31\'. A half open range up to \'2026-04-01\' avoids the problem.' },
        { q: 'A CASE expression has no ELSE part and a row meets none of the tests. What does it return for that row?', a: ['NULL', '0', 'The value of the last test'], why: 'Without ELSE the result is NULL. Such NULL values then vanish from sums or show up as a missing group.' },
        { q: 'Two of twelve sales have refunds of 200 and 300 and the other ten have NULL. Total sales are 13,500. What is the net revenue?', n: 13000, tol: 0, unit: 'rupees', calc: '13500 - 200 - 300', why: 'Using COALESCE(refund, 0) treats the missing refunds as 0. The expression amount - refund would drop ten rows.' },
        { q: 'The web column shows 3,500 and the shop column 1,500 for February, while the monthly total is 5,200. What do you do?', a: ['Look for sales whose channel is neither web nor shop, such as a spelling variant', 'Trust the two columns, because they are closer to the truth than the monthly total', 'Round the total down to the sum of the two columns'], why: 'The columns must add up to the total. A gap of 200 means a row with another channel value, which a CASE with ELSE 0 skipped.' },
      ],
      projects: ['retail-sql'],
      completion: ['You write date ranges as half open ranges', 'Your side by side tables add up to the totals', 'You scored at least 70% in the assessment'],
      bridge: 'Month totals hide the order inside a group, and to compare each month with the one before or to find the top sale per channel you need window functions.',
      replaces: ['data-analytics-m2'],
    },
    {
      key: 'sql-windows',
      title: 'Compare rows with each other using CTEs and window functions',
      why: 'Month on month change, running totals and the top item per group are daily requests, and windows do them without joining a table to itself.',
      hours: 7,
      after: ['sql-case-dates'],
      objectives: ['Name an intermediate result with a CTE', 'Number and rank rows inside groups', 'Calculate a running total and a change from the previous row', 'Keep one row per key, for example the latest'],
      topics: ['WITH and CTEs', 'OVER and PARTITION BY', 'ROW_NUMBER and RANK', 'Running totals', 'LAG', 'Removing duplicates'],
      terms: {
        'CTE': 'A named query written with WITH, which later parts of the same statement can use like a table.',
        'Window function': 'A function that calculates a value for each row from a set of related rows, without collapsing them.',
        'Partition': 'A group of rows that a window function treats separately, set with PARTITION BY.',
        'Running total': 'A sum that grows row by row, so each row shows the total up to that row.',
        'LAG': 'A window function that returns the value of an earlier row, such as last month.',
        'Rank': 'The place of a row in a sorted group, where tied rows can share a place.',
      },
      lesson: [
        ['Name a step with WITH', [
          'A long query is easier to read when it is built in named steps. WITH month_totals AS (...) defines a step, and the main query then reads from it like from a table. This is a common table expression, or CTE. Each step should do one thing, and you can test each step alone.',
          'The first step below makes the monthly revenue from the sales of the last lesson. The main query adds each month as a share of the three months together. The shares are 14.8%, 37.0% and 48.1%. They add up to 100% apart from rounding, which is your check.',
        ], { lang: 'sql', code: `
CREATE TABLE sales (sale_id INTEGER PRIMARY KEY, sale_date TEXT, channel TEXT, amount INTEGER);
INSERT INTO sales VALUES (1,'2026-01-28','web',1200),(2,'2026-01-30','shop',800),
 (3,'2026-02-02','web',1500),(4,'2026-02-09','shop',600),(5,'2026-02-14','web',2000),
 (6,'2026-02-27','shop',900),(7,'2026-03-03','web',1100),(8,'2026-03-05','web',1700),
 (9,'2026-03-12','shop',500),(10,'2026-03-20','shop',1300),(11,'2026-03-25','web',900),
 (12,'2026-03-31','shop',1000);
WITH month_totals AS (
  SELECT strftime('%Y-%m', sale_date) AS month, SUM(amount) AS revenue
  FROM sales GROUP BY month)
SELECT month, revenue, ROUND(100.0 * revenue / (SELECT SUM(revenue) FROM month_totals), 1) AS share
FROM month_totals ORDER BY month;
` }],
        ['A window looks at neighbours', [
          'A normal aggregate collapses rows. A window function keeps every row and adds a column that is calculated over a window of related rows. The word OVER starts the window. PARTITION BY splits the rows into groups, and ORDER BY inside OVER sorts them.',
          'ROW_NUMBER() numbers the rows in each partition. If you number the sales of each channel by amount from high to low, number 1 is the largest sale of that channel. For web it is sale 5 with 2,000, and for shop it is sale 10 with 1,300. Wrap this in a CTE and keep only the rows where the number is 1.',
        ], { lang: 'sql', code: `
CREATE TABLE sales (sale_id INTEGER PRIMARY KEY, sale_date TEXT, channel TEXT, amount INTEGER);
INSERT INTO sales VALUES (1,'2026-01-28','web',1200),(2,'2026-01-30','shop',800),
 (3,'2026-02-02','web',1500),(4,'2026-02-09','shop',600),(5,'2026-02-14','web',2000),
 (6,'2026-02-27','shop',900),(7,'2026-03-03','web',1100),(8,'2026-03-05','web',1700),
 (9,'2026-03-12','shop',500),(10,'2026-03-20','shop',1300),(11,'2026-03-25','web',900),
 (12,'2026-03-31','shop',1000);
WITH ranked AS (
  SELECT sale_id, channel, amount,
    ROW_NUMBER() OVER (PARTITION BY channel ORDER BY amount DESC) AS n
  FROM sales)
SELECT channel, sale_id, amount FROM ranked WHERE n = 1 ORDER BY channel;
` }],
        ['Running totals', [
          'SUM with OVER and an ORDER BY gives a running total. Each row adds its amount to everything before it. After the sale on 14 February the running total of the web channel is 1,200 plus 1,500 plus 2,000, which is 4,700. A running total is useful for progress against a target, for example "we are at 60% of the yearly goal on 30 June".',
          'Without ORDER BY inside OVER, the same SUM shows the total of the whole partition on every row. This is how you put a share of total next to every row. When two rows have the same date, add a second sort column such as sale_id, or their order is not fixed.',
        ], { lang: 'sql', code: `
CREATE TABLE sales (sale_id INTEGER PRIMARY KEY, sale_date TEXT, channel TEXT, amount INTEGER);
INSERT INTO sales VALUES (1,'2026-01-28','web',1200),(2,'2026-01-30','shop',800),
 (3,'2026-02-02','web',1500),(4,'2026-02-09','shop',600),(5,'2026-02-14','web',2000),
 (6,'2026-02-27','shop',900),(7,'2026-03-03','web',1100),(8,'2026-03-05','web',1700),
 (9,'2026-03-12','shop',500),(10,'2026-03-20','shop',1300),(11,'2026-03-25','web',900),
 (12,'2026-03-31','shop',1000);
SELECT sale_id, sale_date, amount,
  SUM(amount) OVER (PARTITION BY channel ORDER BY sale_date, sale_id) AS running
FROM sales WHERE channel = 'web' ORDER BY sale_date, sale_id;
` }],
        ['Change from the previous month', [
          'LAG(revenue) OVER (ORDER BY month) returns the value of the row before. Subtract it, divide by it, and you have the change from the previous month. The first month has no previous row, so LAG returns NULL and the change is NULL as well. That is correct, and you should not replace it by 0.',
          'February is 150.0% above January and March is 30.0% above February. The first figure is misleading. January contains only two days of data, from 28 January. Before you show any growth rate, check that both periods are complete. Here only February and March are comparable, and the change is 30.0%.',
        ], { lang: 'sql', code: `
CREATE TABLE sales (sale_id INTEGER PRIMARY KEY, sale_date TEXT, channel TEXT, amount INTEGER);
INSERT INTO sales VALUES (1,'2026-01-28','web',1200),(2,'2026-01-30','shop',800),
 (3,'2026-02-02','web',1500),(4,'2026-02-09','shop',600),(5,'2026-02-14','web',2000),
 (6,'2026-02-27','shop',900),(7,'2026-03-03','web',1100),(8,'2026-03-05','web',1700),
 (9,'2026-03-12','shop',500),(10,'2026-03-20','shop',1300),(11,'2026-03-25','web',900),
 (12,'2026-03-31','shop',1000);
WITH m AS (SELECT strftime('%Y-%m', sale_date) AS month, SUM(amount) AS revenue
  FROM sales GROUP BY month)
SELECT month, revenue, LAG(revenue) OVER (ORDER BY month) AS previous,
  ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
  / LAG(revenue) OVER (ORDER BY month), 1) AS change_pct
FROM m ORDER BY month;
` }],
        ['One row per key', [
          'Exports often contain several versions of one record, such as a customer who updated an address. To keep the latest version, number the rows of each key from the newest to the oldest and keep number 1. This is safer than DISTINCT, because DISTINCT only removes rows that are identical in every column.',
          'In the sample, customer 7 has three address records. The query keeps the one with the latest date. Always look at the rows that you drop. If two versions have the same date, the choice is arbitrary, so add a second sort key and ask the data owner which one is right.',
        ], { lang: 'sql', code: `
CREATE TABLE address_log (customer_id INTEGER, city TEXT, changed_on TEXT);
INSERT INTO address_log VALUES (7,'Multan','2025-02-01'),(7,'Lahore','2025-09-15'),
 (7,'Karachi','2026-01-10'),(8,'Lahore','2025-05-05');
WITH numbered AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY changed_on DESC) AS n
  FROM address_log)
SELECT customer_id, city, changed_on FROM numbered WHERE n = 1 ORDER BY customer_id;
` }],
      ],
      example: 'An analyst had to show the best seller per shop for 40 shops. A single window query with ROW_NUMBER replaced a spreadsheet in which somebody had sorted and copied 40 blocks by hand.',
      resources: {
        'pgexercises': 'Work through the exercises on window functions after you finish the lesson. Write the answer first, then compare it.',
        'postgres-tutorial': 'Read the pages on window functions and CTEs. Note the difference between ROW_NUMBER and RANK.',
      },
      exercises: [
        ['Write the monthly revenue as a CTE and add each month as a share of the total. Check that the shares add up to about 100%.', 'The shares are 14.8, 37.0 and 48.1.'],
        ['Find the largest sale of each channel with ROW_NUMBER, then change it to the two largest sales of each channel.', 'For web you see 2,000 and 1,700. For shop you see 1,300 and 1,000.'],
        ['Add a running total of all sales sorted by date, then a running total per channel.', 'The last row of the overall running total is 13,500.', 'Sort by date and by sale_id to make the order fixed.'],
        ['Calculate the change from the previous month with LAG. Write one sentence on why the first change should not be reported.', 'You get 150.0 and 30.0, and your sentence says that January is incomplete.'],
      ],
      tools: ['dbeaver'],
      otherTools: ['SQLite (a free database that is one file)'],
      skills: ['CTEs', 'Window functions', 'Ranking', 'Month on month change'],
      quiz: [
        { q: 'February revenue is 5,000 and March revenue is 6,500. By how many percent did revenue grow?', n: 30, tol: 0.1, unit: '%', calc: '(6500 - 5000) / 5000 * 100', why: 'The growth is 1,500 rupees on a base of 5,000, which is 30%.' },
        { q: 'What does LAG(revenue) OVER (ORDER BY month) return for the first month in the result?', a: ['NULL, because no row comes before it', '0, because nothing was sold before', 'The revenue of the first month itself'], why: 'There is no previous row. NULL is the honest answer, and 0 would invent a month with no sales.' },
        { q: 'You need the latest record for each customer in a log with several versions. Which approach is safest?', a: ['ROW_NUMBER over each customer, newest first, then keep number 1', 'SELECT DISTINCT on all columns of the log', 'GROUP BY customer and take the MAX of every column, so each value is the latest'], why: 'DISTINCT keeps all versions that differ. MAX of every column can mix values from different rows. Numbering keeps one whole row.' },
        { q: 'The web sales sorted by date are 1,200, 1,500, 2,000, 1,100, 1,700 and 900. What is the running total after the fifth sale?', n: 7500, tol: 0, unit: 'rupees', calc: '1200 + 1500 + 2000 + 1100 + 1700', why: 'The first five amounts add up to 7,500. The sixth sale of 900 brings the total to 8,400.' },
        { q: 'A SUM OVER (PARTITION BY channel) with no ORDER BY inside the brackets is used. What does each row show?', a: ['The total of its channel, the same on every row of that channel', 'A running total that grows from row to row inside the channel', 'The total of all channels together'], why: 'Without ORDER BY the window covers the whole partition. Adding ORDER BY turns the same function into a running total.' },
      ],
      projects: ['retail-sql'],
      completion: ['You can write a CTE with a ranking window from memory', 'You check that periods are complete before you compare them', 'You scored at least 70% in the assessment'],
      bridge: 'Your queries give exact numbers per group, but a number such as an average hides how far single values are spread around it.',
      replaces: ['data-analytics-m2'],
    },
    {
      key: 'spread',
      title: 'Describe spread with quartiles and standard deviation',
      why: 'Two shops with the same average can behave very differently, and a manager who plans staff or stock needs the spread as much as the centre.',
      hours: 6,
      after: ['read-numbers', 'sql-group'],
      objectives: ['Calculate range, standard deviation, quartiles and percentiles', 'Choose between standard deviation and the interquartile range', 'Flag outliers with a stated rule', 'Report a typical value together with its spread'],
      topics: ['Range', 'Standard deviation', 'Percentiles', 'Interquartile range', 'Outliers', 'Reporting spread'],
      terms: {
        'Standard deviation': 'A number for how far values typically lie from their mean, in the unit of the values.',
        'Percentile': 'The value below which a given share of the data lies, so the 90th percentile has 90% of the values below it.',
        'Quartile': 'One of the three values that cut sorted data into four equal parts.',
        'Interquartile range': 'The distance between the 25th and the 75th percentile, which covers the middle half of the data.',
        'Spread': 'How far the values of a data set lie apart from each other.',
        'Outlier rule': 'A fixed test that marks values as unusual, such as 1.5 interquartile ranges above the third quartile.',
      },
      lesson: [
        ['Same mean, different days', [
          'Two shops sell on average 50 items per day. Shop A sold 48, 52, 50, 49, 51, 50 and 50 over a week. Shop B sold 20, 80, 45, 55, 50, 30 and 70. If you only report the mean, both look the same. A manager who must plan staff sees the difference at once, when the numbers are listed.',
          'The simplest measure of spread is the range, the largest minus the smallest value. It is 4 for A and 60 for B. The range uses only two values and grows with every new observation, so it is a rough tool. The standard deviation uses all values.',
        ]],
        ['Standard deviation in plain words', [
          'The standard deviation measures how far values lie from their mean, in the unit of the values. Take each value minus the mean, square it, average the squares, and take the square root. For a sample of a longer process, such as one week out of a year, divide by n minus 1, not by n. Analysts use this sample version by default.',
          'The code gives 1.3 items for A and 21.0 for B. So on a normal day, shop A is within one or two items of 50, and shop B can easily be 20 items away. When the standard deviation is small compared with the mean, the mean describes the data well.',
        ], { lang: 'python', code: `
import numpy as np
a = np.array([48, 52, 50, 49, 51, 50, 50])
b = np.array([20, 80, 45, 55, 50, 30, 70])
for name, x in (("A", a), ("B", b)):
    print(name, x.mean(), round(x.std(ddof=1), 1), x.max() - x.min())
` }],
        ['Percentiles for waiting times', [
          'When the data is skewed, as delivery times are, the standard deviation is not a good description. A few very long deliveries inflate it. Percentiles are easier to read. The median is the 50th percentile. The 25th and 75th percentiles are the quartiles. The 90th percentile says that nine of ten deliveries are faster.',
          'Eighteen deliveries took 22 to 180 minutes. The mean is 51.2, but the median is 39.5. The quartiles are 30.3 and 56.5, and the 90th percentile is 78.2. A promise such as "9 of 10 parcels arrive within 79 minutes" is something a customer can understand, and the mean of 51 would have made the promise too optimistic.',
        ], { lang: 'python', code: `
import numpy as np
t = np.array([22,25,27,28,30,31,33,35,38,41,44,47,52,58,64,71,95,180])
print(len(t), round(t.mean(), 1), np.median(t))
print(np.percentile(t, [25, 75, 90]))
` }],
        ['A fixed rule for outliers', [
          'The interquartile range, or IQR, is the 75th percentile minus the 25th, here 56.5 minus 30.25, which is 26.25. A common rule marks a value as an outlier when it lies more than 1.5 IQR above the third quartile or below the first. The upper limit here is 56.5 plus 1.5 times 26.25, which is 95.9.',
          'The value 180 lies above 95.9 and is flagged. The value 95 is just below and is not. The rule is a convention, not a law of nature, and a flag is not a verdict. Check what happened. A parcel that waited a day because the customer was away is real but not typical. A value of 1,800 from a typing error is not real. Say in the report which rule you used.',
        ], { lang: 'python', code: `
import numpy as np
t = np.array([22,25,27,28,30,31,33,35,38,41,44,47,52,58,64,71,95,180])
q1, q3 = np.percentile(t, [25, 75])
limit = q3 + 1.5 * (q3 - q1)
print(round(limit, 1), t[t > limit])
` }],
        ['Report the centre and the spread together', [
          'A good summary has two numbers. For roughly symmetric data, give the mean and the standard deviation. For skewed data, give the median with the quartiles, or the median with the 90th percentile. Add the number of values, since a spread from 7 days is weak evidence.',
          'Compare two groups by looking at both. A new packing process may lower the median delivery time by 4 minutes, but if the spread doubles, customers will notice more late parcels. In SQL you can get the percentiles in PostgreSQL with percentile_cont. In DuckDB there is quantile_cont. In SQLite you would calculate them in Python.',
        ]],
      ],
      example: 'A call centre reported an average wait of 3 minutes and was proud of it. The 90th percentile was 11 minutes, and the complaints came from that tenth of the callers.',
      resources: {
        'khan-summarizing': 'Do the parts on standard deviation and on the interquartile range, and then try the exercises on box plots.',
        'openstax-statistics': 'Read the part on measures of spread and on the interquartile range. Do the practice problems for this part.',
      },
      exercises: [
        ['Write the number of items you buy, or the minutes you study, on 10 different days. Calculate the mean, the standard deviation and the range.', 'The standard deviation is at most the range, and it is zero only if all days are equal.'],
        ['Use the delivery times of the lesson. Remove the value 180 and calculate the mean and the median again.', 'The mean falls from 51.2 to 43.6 and the median from 39.5 to 38.', 'The mean moves much more than the median.'],
        ['Write one sentence for a customer and one for a manager about the delivery times, using the 90th percentile.', 'Each sentence has a number with a unit and says what share of deliveries it covers.'],
        ['Take the weekly sales of two products that you invent, with the same mean and different spread. Say which one needs more safety stock and why.', 'The product with the larger standard deviation needs more.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: [],
      skills: ['Standard deviation', 'Percentiles', 'Outlier rules'],
      quiz: [
        { q: 'Two shops both sell 50 items a day on average. Shop A has a standard deviation of 1.3 and shop B of 21.0. Which statement is right?', a: ['Shop B is much less predictable from day to day', 'Shop B sells more items in total, because its best days are far higher', 'Shop A has more outliers than shop B'], why: 'The mean says nothing about the spread. A standard deviation of 21 around a mean of 50 means that days of 20 or 80 items are normal.' },
        { q: 'The 25th and 75th percentiles of delivery times are 30.25 and 56.5 minutes. What is the interquartile range?', n: 26.25, tol: 0.01, unit: 'minutes', calc: '56.5 - 30.25', why: 'The IQR is the third quartile minus the first quartile, so 26.25 minutes.' },
        { q: 'What is the upper outlier limit with the 1.5 IQR rule, if the third quartile is 56.5 and the IQR is 26.25?', n: 95.875, tol: 0.01, unit: 'minutes', calc: '56.5 + 1.5 * 26.25', why: 'The limit is 56.5 plus 39.375, which is 95.875. A value of 180 is far above it.' },
        { q: 'You find a delivery time of 180 minutes flagged as an outlier. What do you do first?', a: ['Find out what happened, and keep or remove it with a written reason', 'Delete it at once, because outliers always spoil the result', 'Keep it and do nothing, because the rule is only a suggestion'], why: 'A flag tells you where to look. A true but unusual value stays in the data, and an error is corrected or removed with a note.' },
        { q: 'Delivery times are strongly skewed with a long tail. Which summary describes the typical customer experience best?', a: ['The median together with the 90th percentile', 'The mean with the range', 'The maximum with the minimum'], why: 'A long tail inflates the mean and the range. The median and a high percentile stay stable and tell customers what to expect.' },
      ],
      projects: ['retail-sql'],
      completion: ['You report a spread next to every typical value', 'You can state an outlier rule and apply it', 'You scored at least 70% in the assessment'],
      bridge: 'You can now summarize one set of values, and the next step is to show such summaries to other people in a chart that answers one question clearly.',
      replaces: [],
    },
    {
      key: 'chart-choice',
      title: 'Choose a chart that answers one question',
      why: 'A chart is read in seconds, so a wrong type or a cut axis can mislead a manager more strongly than any table.',
      hours: 6,
      after: ['spread'],
      objectives: ['Match a question to a chart type', 'Start bars at zero and order them in a useful way', 'Use colour and labels to direct the eye', 'Draw a simple chart with Python'],
      topics: ['Comparison, trend, part of a whole, distribution', 'Bar and line charts', 'Axes', 'Sorting', 'Colour', 'Labels and titles'],
      terms: {
        'Axis': 'The line along the side or the bottom of a chart, which carries the scale of the values.',
        'Bar chart': 'A chart that shows a value by the length of a bar and compares categories.',
        'Line chart': 'A chart that connects values over time and shows a trend.',
        'Histogram': 'A chart that counts how many values fall into each interval and shows a distribution.',
        'Scatter plot': 'A chart that shows two numbers for each item as a point, to see whether they move together.',
        'Annotation': 'A short text on the chart that points to the part that matters.',
      },
      lesson: [
        ['Start with the question', [
          'Do not pick a chart because it looks nice. Write the question first. "Which city earns most?" compares categories, and a bar chart shows it. "How did revenue change over the year?" is a trend over time, and a line chart shows it. "How long do deliveries take?" asks for a distribution, and a histogram shows it.',
          'A question about two numbers per item, such as price and units sold, calls for a scatter plot. A question about a part of a whole can use a stacked bar or a simple table. Pie charts work only with two or three slices that differ clearly, because people compare angles badly. When the reader has to look up and down a legend, choose another form.',
        ]],
        ['Bars start at zero', [
          'A bar encodes a value by its length, so the length must be honest. If the axis starts above zero, a small difference looks large. The sample draws two charts with the values 96 and 100. On the full axis the bar for 96 has 96% of the height of the bar for 100. On an axis that starts at 95, the bar for 96 has only 20% of the height.',
          'Both charts show the same data, but one of them says that the first value is almost nothing. For bars, always start at zero. A line chart is different, because the reader looks at the slope and not at the length. A line chart may start above zero if the axis is labelled clearly.',
        ], { lang: 'python', code: `
import matplotlib.pyplot as plt
values = {"A": 96, "B": 100}
fig, axes = plt.subplots(1, 2)
for ax, low in zip(axes, (0, 95)):
    ax.bar(list(values), list(values.values()))
    ax.set_ylim(low, 101)
    top = ax.get_ylim()
    print(low, round((values["A"] - top[0]) / (values["B"] - top[0]), 2))
fig.savefig("bars.png")
` }],
        ['Order and label', [
          'Sort bars by value, unless the categories have a natural order such as months or age bands. A sorted bar chart answers "who is first and by how much" at a glance. For many categories with long names, use horizontal bars so that the labels can be read.',
          'Write a title that states the finding, for example "Karachi earned 45% of revenue in March", and not "Revenue by city". Name the unit and the period on the axis or in the subtitle. Put the numbers on the bars if there are few of them, and then remove the grid lines that repeat them. Every element that carries no meaning is noise.',
        ]],
        ['Colour carries meaning', [
          'Use one colour for everything, and a second colour for the thing that you want the reader to see. If all twelve bars are in different colours, the reader asks what each colour means. Keep the same colour for the same thing in all charts of one report, such as web in blue and shop in orange.',
          'About one in twelve men has some form of colour blindness, so do not rely on red against green alone. Use a different lightness, a label next to the line, or a different shape of the markers. A grey for the context and one strong colour for the message is a safe plan. Check your chart in black and white.',
        ]],
        ['Distributions and relations', [
          'A histogram groups values into bins and counts them. The number of bins changes the picture, so try two or three settings before you decide. The delivery times of the last lesson would show one tall group between 20 and 60 minutes and a thin tail up to 180. This shape tells the reader more than the mean of 51.',
          'A scatter plot shows two numbers per item. A cloud that rises from left to right means that high values of one go with high values of the other. It does not show that one causes the other. For time series, draw the line with the real dates on the horizontal axis, and mark gaps in the data as gaps and not as zeros.',
        ]],
      ],
      example: 'A weekly report showed a bar chart of complaints with the axis starting at 480. A rise from 490 to 520 looked like a tripling, and the operations manager called an emergency meeting.',
      resources: { 'plotly-docs': 'Draw interactive charts.',
        'wilke-dataviz': 'Read the chapters on visualizing amounts, distributions and on the use of colour. Redraw one example with your own data.',
        'matplotlib-docs': 'Look at the gallery for a bar chart and a line chart, and copy one of them for your own numbers.',
      },
      exercises: [
        ['Take the monthly revenue of 2,000, 5,000 and 6,500 and draw it once as bars and once as a line. Write which one answers the question "How much did we earn per month?" better.', 'Both charts have a title with a finding, a unit and an axis that starts at zero for the bars.'],
        ['Draw the same two bars of 96 and 100 with a full and with a cut axis. Measure the visible ratio of the heights with a ruler or from the code.', 'You get 0.96 with the full axis and 0.2 with the cut axis.'],
        ['Find a chart in a newspaper or a company report. List three things that you would change and why.', 'Each change names a specific problem such as a cut axis, a pie with eight slices, or a legend that must be searched.'],
        ['Draw a histogram of the delivery times of the last lesson with 5 and with 12 bins, and describe in one sentence what changes.', 'Both charts show a long tail to the right, and the second one shows more detail in the main group.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: [],
      skills: ['Choosing charts', 'Honest axes', 'Matplotlib basics'],
      quiz: [
        { q: 'The bars for two values, 96 and 100, are drawn on an axis that starts at 95. What fraction of the height of the second bar does the first one have?', n: 0.2, tol: 0.01, unit: '', calc: '(96 - 95) / (100 - 95)', why: 'The first bar is 1 unit high and the second one is 5 units high. On a full axis the ratio would be 0.96.' },
        { q: 'You need to show how daily revenue changed over a year. Which chart fits?', a: ['A line chart with the date on the horizontal axis', 'A pie chart with one slice for each month', 'A scatter plot of revenue against the customer name'], why: 'A trend over time is read from a line. A pie of twelve slices cannot be compared well, and customer names have no scale.' },
        { q: 'Your bar chart has twelve categories with long names. What is the best layout?', a: ['Horizontal bars sorted by value, with the labels at the left', 'Vertical bars with the labels rotated, in alphabetical order', 'A 3D pie with a legend at the bottom'], why: 'Horizontal bars leave room for long names, and sorting shows the order of the categories at once.' },
        { q: 'A scatter plot shows that shops with more staff have higher revenue. What can you conclude?', a: ['The two numbers move together, but this does not prove that staff cause revenue', 'More staff raise revenue, so hiring more people is the right decision', 'The chart is useless because both numbers are measured per shop, not per customer'], why: 'Large shops may hire more people because they already earn more. The plot shows a relation, and a cause needs more evidence.' },
        { q: 'You want to highlight Karachi in a chart of five cities. What is the best use of colour?', a: ['Grey for four cities and one strong colour for Karachi', 'A different bright colour for each of the five cities', 'The same strong colour for all five and a note below'], why: 'One accent colour against a quiet background guides the eye to the message. Five bright colours compete for attention.' },
      ],
      projects: ['retail-sql'],
      completion: ['Every chart you make has a finding as its title', 'Your bar charts start at zero', 'You scored at least 70% in the assessment'],
      bridge: 'You can now query, summarize and draw, and the next level organizes the data itself, so that many reports can share one clean model.',
      replaces: ['data-analytics-m3'],
    },
  ],
  projects: [
    {
      key: 'retail-sql', title: 'Answer ten questions about a retail year with SQL', hours: 20,
      problem: 'A retail chain gives you a database with customers, products, orders and order lines for one year. The sales director asks ten questions, among them: which product categories grow, which cities lose customers, and how large the typical order is. You answer each one with a query, a check and a sentence.',
      useCase: 'Every retail and e-commerce company has a team that answers such questions every week, and the quality of the checks decides whether managers trust the numbers.',
      skills: ['SQL joins', 'Dates and CASE', 'Window functions', 'Spread', 'Charts'], tools: ['dbeaver', 'python'], otherTools: ['SQLite (a free database that is one file)'],
      materials: 'You build the data yourself with a Python script and a fixed random seed. Make 300 customers in 6 cities, 40 products in 5 categories with prices from 50 to 5,000 rupees, about 4,000 orders over 12 months with 1 to 5 lines each, and a few mistakes on purpose: 15 orders with an unknown customer, 20 orders dated twice, and 10 lines with quantity 0. Store the tables in a SQLite file and open it in DBeaver.',
      requires: ['sql-joins', 'sql-case-dates', 'sql-windows', 'spread', 'chart-choice'],
      steps: [
        ['Write the generator', 'Write a Python script with a fixed seed that fills the four tables with the sizes above. Give the planted mistakes their own list in a file that you do not use while querying. Run it twice and check that the row counts are the same.'],
        ['Profile the tables', 'For every table write the grain in one sentence and count rows, distinct keys and NULL values per column. Find the date range and check that the first and last month are complete.'],
        ['Reconcile the joins', 'Compare the revenue from the lines table with the revenue from the orders table. Find the orphan orders and the repeated orders. Write what you excluded and how much revenue it was.'],
        ['Monthly and category reports', 'Write queries for revenue per month, per category and per city, with the month on month change by window functions. Mark the months that are incomplete and leave them out of the changes.'],
        ['Customer questions', 'Count customers per city who ordered at least once, twice or more, and never. Find the top ten customers by revenue and their share of the total. Use CTEs so that each step can be read alone.'],
        ['Order size and spread', 'Calculate the median, the quartiles and the 90th percentile of the order value in Python, and compare them with the mean. Flag outliers with the 1.5 IQR rule and look at three of them.'],
        ['Charts', 'Draw three charts with Python: revenue per month as a line, revenue per category as sorted bars from zero, and order values as a histogram. Each title states a finding.'],
        ['Check and write', 'Run a check for every answer, such as the sum of groups against the total. Write ten answers of one sentence each, and a page about what the data could not tell you and which planted mistakes you found.'],
      ],
      deliverables: ['The generator script and the SQL file with ten commented queries', 'A table of ten answers with the check of each', 'Three charts', 'A one-page note on data problems and what you excluded'],
      expected: 'The generator reproduces the same numbers on every run. You find the 15 orphan orders and the 20 repeated orders, and your totals after the exclusion agree between the lines table and the orders table. The note lists the planted mistakes that you found and any that you missed.',
      rubric: [
        ['Correctness of joins and totals', 30, 'Every joined result is reconciled with its main table and the differences are explained'],
        ['Use of SQL', 25, 'CTEs, window functions and dates are used where they fit, and the queries are readable'],
        ['Statistics and charts', 20, 'Medians and percentiles are used for skewed values, and bars start at zero'],
        ['Data problems found', 15, 'At least 80% of the planted mistakes are found and handled with a written reason'],
        ['Communication', 10, 'Each answer is one sentence with a number, a period and a unit'],
      ],
      mistakes: ['Summing the order amount after joining to the lines table, which repeats the amount. Aggregate the lines first', 'Comparing a partial month with a full month. Check the first and the last date of the data', 'Reporting an average order value that one huge order has pulled up. Show the median beside it'],
      extensions: ['Load the same tables into PostgreSQL and run the queries again, noting what must change', 'Add a table of returns and report the net revenue per category'],
      documentation: 'Keep a readme with the table definitions, the grain of each table, the question list and the exclusions with their size in rupees.',
      portfolio: 'Publish the SQL file, the three charts and the note in a repository. Show one query with its check and explain what the check caught.',
      interview: 'Explain how a join can inflate a total, how you detected it, and what you did about it.',
    },
  ],
};
