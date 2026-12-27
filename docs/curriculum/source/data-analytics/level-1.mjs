export default {
  goal: 'Build, clean and summarize a table in a spreadsheet, and answer simple questions from a database with SQL.',
  modules: [
    {
      key: 'sheet-formulas',
      title: 'Build a sheet that calculates by itself',
      why: 'A sheet with typed totals is wrong the day a number changes, so every figure that can be calculated must be a formula.',
      hours: 6,
      after: ['read-numbers'],
      objectives: ['Lay out a table with a header row and one record per row', 'Write formulas with relative and absolute references', 'Sum, count and average with conditions', 'Check a sheet for errors before you share it'],
      topics: ['Table layout', 'Cell references', 'SUMIFS and COUNTIFS', 'IF', 'Error values', 'Assumption cells'],
      terms: {
        'Cell reference': 'The address of a cell, such as D2, which a formula uses to read the value in that cell.',
        'Relative reference': 'A reference that shifts when you copy the formula to another row or column.',
        'Absolute reference': 'A reference with dollar signs, such as $H$1, that stays on the same cell when you copy the formula.',
        'Header row': 'The first row of a table, which holds the name of each column.',
        'Error value': 'A message such as #DIV/0! that a cell shows when its formula cannot be calculated.',
        'Assumption cell': 'A cell that holds an input such as a tax rate, so that formulas read it and do not repeat the number.',
      },
      lesson: [
        ['A table has one header and no gaps', [
          'A spreadsheet is a grid, but a table inside it follows stricter rules. Put the column names in one row at the top. Give every record its own row. Let each column hold one kind of value, such as dates only or amounts only.',
          'Do not merge cells, leave blank rows, or write a total line under the data. Filters, pivot tables and SQL imports all assume a clean block. Here is a small shop table with six orders. The amount in column F is not typed. It is calculated.',
        ], { lang: 'text', code: `
     A       B           C       D     E        F
1  order   date        item    qty   price    amount
2  1001    2026-03-02  tea       2     450       900
3  1002    2026-03-02  sugar     3     180       540
4  1003    2026-03-03  tea       1     450       450
5  1004    2026-03-03  rice      5     210      1050
6  1005    2026-03-04  tea       4     450      1800
7  1006    2026-03-04  rice      2     210       420
` }],
        ['A formula points to cells', [
          'A formula starts with an equals sign. In F2 you write =D2*E2 and get 900. Copy it down, and the sheet changes it to =D3*E3 in the next row. That is a relative reference: it moves with the cell that holds it.',
          'Now the shop adds a delivery charge of 5% of the amount. Put 0.05 in H1 and label it in G1. In G2 write =F2*$H$1. The dollar signs lock the reference, so every row still reads H1 after you copy it. Without them, row 3 would read H2, which is empty, and the charge would become zero.',
          'The six charges are 45, 27, 22.5, 52.5, 90 and 21, together 258. If the rate changes to 6%, you change one cell. This is why inputs live in their own cells and not inside formulas.',
        ]],
        ['Add up with conditions', [
          'SUM adds a range. SUMIF adds only the cells that meet a condition, and SUMIFS allows several conditions. COUNTIFS counts rows and AVERAGEIFS averages them. The condition range and the sum range must have the same size.',
          'For tea the formula =SUMIFS(F2:F7, C2:C7, "tea") gives 3,150, the sum of 900, 450 and 1,800. Add a date condition with =SUMIFS(F2:F7, C2:C7, "tea", B2:B7, ">="&DATE(2026,3,3)) and you get 2,250. The ampersand glues the sign to the date. COUNTIFS(C2:C7, "tea") returns 3, and AVERAGEIFS gives 1,050 for the tea orders.',
        ]],
        ['Decide with IF, and expect errors', [
          'IF returns one thing when a test is true and another when it is false. =IF(F2>=1000, "large", "normal") labels each order. In the table above, orders 1004 and 1005 are large and the other four are normal. You can then count the labels with COUNTIF.',
          'Some formulas fail, and the sheet tells you how. #DIV/0! means a division by zero or by an empty cell. #N/A means a lookup found nothing. #REF! means a referenced cell was deleted. #NAME? means a misspelled function. #VALUE! means text sits where a number is needed.',
          'Do not hide such errors with IFERROR everywhere. First find out why the error appears. IFERROR is right only when you know the cause and a replacement value is honest, for example showing 0 conversions for a day without visitors.',
        ]],
        ['Check before you share', [
          'A sheet that looks right can still be wrong. Build checks that fail loudly. The sum of the amounts per item must equal the sum of all amounts: 3,150 plus 540 plus 1,470 is 5,160, and so is the total. The count of rows with COUNTA(A2:A7) must equal the number of orders you expect.',
          'Put such checks in a small block labelled "Checks" and let each one show OK or CHECK with an IF. Then name the inputs, write the date and the source of the data on the sheet, and save the file with a version in its name. A stranger should understand the sheet in five minutes.',
        ]],
      ],
      example: 'A small distributor copied last month\'s sheet and typed the new prices over the old ones, but a few totals were typed numbers. The monthly report was wrong by 4% until someone replaced them with formulas.',
      resources: {
        'openstax-workplace': 'Read the part on spreadsheet basics and formulas. Rebuild the shop table above in a spreadsheet program.',
      },
      exercises: [
        ['Build the six-order table from the lesson in a spreadsheet. Calculate the amount, the 5% delivery charge with an absolute reference, and the total per item with SUMIFS.', 'The total of all amounts is 5,160, the charges add up to 258, and tea is 3,150.', 'Type 0.05 into a cell of its own and refer to it with dollar signs.'],
        ['Change the delivery rate to 6% and watch the charges. Then break the sheet on purpose: remove the dollar signs and copy the formula down.', 'With the correct reference the charges total 309.6. Without it, rows below the first show zero or wrong values.'],
        ['Add the label "large" or "normal" with IF, then count the large orders with COUNTIF.', 'You count two large orders.'],
        ['Write a Checks block with three tests for your sheet. Each shows OK or CHECK.', 'When you delete one order row by hand, at least one check changes to CHECK.', 'Compare the total of the item totals with the total of the amount column.'],
      ],
      tools: [],
      otherTools: ['LibreOffice Calc, Google Sheets or Microsoft Excel'],
      skills: ['Spreadsheet formulas', 'Conditional sums', 'Checking a sheet'],
      quiz: [
        { q: 'In G2 you write =F2*H1 and copy it down. Row 3 shows zero. What is the cause?', a: ['H1 moved to H2 because the reference was relative', 'The amount in F3 is zero because the quantity was typed as text', 'A multiplication needs IF in every row before it can be copied down'], why: 'A relative reference shifts with the formula. Writing $H$1 keeps it on the rate cell.' },
        { q: 'Six orders have the amounts 900, 540, 450, 1,050, 1,800 and 420. The delivery charge is 5% of each amount. What is the total charge?', n: 258, tol: 0.5, unit: 'rupees', calc: '(900 + 540 + 450 + 1050 + 1800 + 420) * 0.05', why: 'The total amount is 5,160 and 5% of it is 258. Charging each row and adding gives the same result.' },
        { q: 'A cell shows #N/A. What does that usually say?', a: ['A lookup did not find its value', 'A number was divided by zero or by an empty cell', 'A referenced cell was deleted after the formula was written'], why: '#N/A means "not available". Division by zero gives #DIV/0! and a deleted cell gives #REF!.' },
        { q: 'You want the sum of the amounts for tea on or after 3 March. Which tool fits?', a: ['SUMIFS with an item condition and a date condition', 'SUM over the whole amount column, then subtract the other items by hand', 'COUNTIF with the word tea and a second COUNTIF with the date'], why: 'SUMIFS adds one range under several conditions. SUM ignores the conditions, and COUNTIF counts rows instead of adding amounts.' },
        { q: 'A report sheet shows the total of 3,150 for tea but the check "sum of items equals sum of all" says CHECK. What is the wise first step?', a: ['Look for rows whose item is spelled differently or empty', 'Replace the check with a typed total so that the block says OK again', 'Wrap the formulas in IFERROR so that the difference no longer shows'], why: 'A failed check points to rows that the item totals miss. Hiding the difference keeps the error and removes the alarm.' },
      ],
      projects: ['sales-workbook'],
      completion: ['Your sheet has a table block, input cells and a checks block', 'You can explain when a reference needs dollar signs', 'You scored at least 70% in the assessment'],
      bridge: 'Your formulas work on tidy rows, but real exports arrive with extra spaces, text numbers and mixed dates, and those need cleaning first.',
      replaces: ['data-analytics-m1'],
    },
    {
      key: 'sheet-clean',
      title: 'Clean a messy export without losing the original',
      why: 'Real exports contain spaces, text that looks like numbers, mixed date formats and duplicates, and each one silently changes a total.',
      hours: 6,
      after: ['sheet-formulas'],
      objectives: ['Keep the raw data untouched and clean in a copy', 'Fix spaces, capitals and spelling variants with text functions', 'Turn text into numbers and dates', 'Find duplicates by a key and write a cleaning log'],
      topics: ['Raw and clean sheets', 'TRIM, LOWER, SUBSTITUTE', 'Text to number', 'Dates', 'Duplicates', 'Cleaning log'],
      terms: {
        'Raw data': 'The data exactly as it came from the source, which you never edit.',
        'Helper column': 'An extra column with a formula that prepares values for the real analysis.',
        'Duplicate': 'A record that appears twice, although the thing it describes happened once.',
        'Key': 'A column, or several columns together, that identifies one record, such as an order number.',
        'Cleaning log': 'A short list of every change you made, with the number of rows it touched.',
        'Text number': 'A value that looks like a number but is stored as text, so formulas skip it.',
      },
      lesson: [
        ['Keep the raw sheet', [
          'Save the export as it arrived and never change it. Copy it into a second sheet called "clean". If you make a mistake, you can start again. If a colleague asks where a number came from, you can show every step.',
          'Next, look before you fix. Sort a column and read the first and last values. Filter it and read the list of different entries. Ten minutes of looking tells you which problems exist and how many rows each one touches.',
        ]],
        ['Spaces, capitals and spelling variants', [
          'An export of shop items contains " Tea", "tea ", "TEA" and "Tea.". To a pivot table these are four different items, and the tea total is split in four parts. The function TRIM removes spaces at the start and the end and shrinks double spaces inside. LOWER makes everything small letters. SUBSTITUTE replaces a piece of text, for example a full stop.',
          'In a helper column write =SUBSTITUTE(TRIM(LOWER(C2)), ".", "") and all four entries become "tea". Where the spelling varies in other ways, such as "chai" and "tea", build a small table of old and new spellings and look the value up. Do not retype values one by one, because nobody can check that later.',
        ], { lang: 'text', code: `
raw item     clean item (formula in helper column)
" Tea"       tea
"tea "       tea
"TEA"        tea
"Tea."       tea
` }],
        ['Numbers that are text', [
          'An amount typed as "1,200" or "Rs 950" is stored as text. SUM skips it without a warning, so the total is too small. Signs of text numbers are left-aligned values and a small green triangle in the corner of the cell.',
          'Strip the extras and convert. =VALUE(SUBSTITUTE(SUBSTITUTE(D2, "Rs ", ""), ",", "")) turns "Rs 1,200" into 1200. Check the result with COUNT, which counts only real numbers. If 400 rows are filled and COUNT shows 372, then 28 values are still text.',
        ]],
        ['Dates need a decision', [
          'A spreadsheet stores a date as a number of days from a start date and only shows it as a date. Text such as "03/04/2026" is not yet a date. Worse, it can mean 3 April or 4 March. Ask the person who made the export, and check against a value that can only be read one way, such as "27/03/2026".',
          'Once you know the order is day, month, year, build a real date with =DATE(RIGHT(B2,4), MID(B2,4,2), LEFT(B2,2)). Format the result as a date and check the oldest and newest value. A date in the year 2062 is a typing error. Never fix a date format by guessing.',
        ]],
        ['Duplicates and the cleaning log', [
          'Decide first what a duplicate is. If the key is the order number, then two rows with number 1004 are one order exported twice. If the key is customer and date, you might delete real orders. Flag, then delete. With =COUNTIF($A$2:A2, A2) in a helper column, the first row of each key shows 1 and each repeat shows 2 or more.',
          'Filter for values above 1, look at some of them, then remove them. Write a log: "400 rows received. 6 order numbers repeated, 6 rows removed. 28 amounts converted from text. 394 rows remain." A reader can now see that 6 and 28 changes were made, and you can reproduce them.',
        ]],
      ],
      example: 'An analyst saw that the item "rice" was 12% below the figure from the accounts. Eleven rows spelled "Rice " with a trailing space had been counted as another item.',
      resources: {
        'openrefine': 'Read the introduction on clustering similar values. Compare how it unifies spellings with your formula approach.',
      },
      exercises: [
        ['Type ten rows of item names with extra spaces, capital letters and a full stop at the end. Clean them in a helper column with TRIM, LOWER and SUBSTITUTE.', 'Counting the distinct values in the helper column gives the number of real items, not ten.'],
        ['Type five amounts in the forms "1,200", "Rs 950", "300", " 450 " and "2,000.50". Convert them to numbers with formulas.', 'COUNT of your result is 5 and the sum is 4,900.5.', 'Remove spaces with TRIM before you use VALUE.'],
        ['Write six dates as "dd/mm/yyyy" text, with at least one day above 12. Turn them into real dates with DATE and sort them.', 'The sorted list is in the right order of time, and the one with day above 12 proves which part is the day.'],
        ['Take 15 rows of orders with three repeated order numbers. Flag the repeats with COUNTIF, remove them and write the log.', 'The log says 15 received, 3 removed, 12 remain, and the order numbers are all different.'],
      ],
      tools: [],
      otherTools: ['LibreOffice Calc, Google Sheets or Microsoft Excel', 'OpenRefine (optional)'],
      skills: ['Cleaning text', 'Converting types', 'Removing duplicates safely'],
      quiz: [
        { q: 'COUNT shows 372 on a column that has 400 filled rows of amounts. What does the difference of 28 mean?', n: 28, tol: 0, unit: 'values', calc: '400 - 372', why: 'COUNT counts only real numbers. The 28 other filled cells are text, errors or other non-numeric entries, and SUM skips them too.' },
        { q: 'A date reads "05/06/2026" in an export from a supplier. What do you do?', a: ['Ask the supplier, or find a date in the file that can only be read one way', 'Assume day first, because most people in your own country write the date this way', 'Let the sheet convert it by itself and trust the date that it shows'], why: 'The text allows 5 June and 6 May. A wrong guess moves records into another month, and no formula warns you.' },
        { q: 'Three rows share the order number 1004 and differ only in the export time. What is the safest first step?', a: ['Flag them with a helper column, and look at them before deleting anything', 'Delete the second and third row of the group at once, to save time and keep the total small', 'Sum them anyway, since the amounts are probably small enough to ignore'], why: 'You do not yet know whether this is one order exported three times or three lines of one order. Look first, then decide on the key.' },
        { q: 'A file has 400 rows. You remove 6 repeated order numbers. Then 28 amounts are converted. How many rows remain?', n: 394, tol: 0, unit: 'rows', calc: '400 - 6', why: 'Converting amounts changes values and not the number of rows. Only the 6 removals lower the count, so 394 rows remain.' },
        { q: 'Why do you clean in a copy and not in the original export?', a: ['You can repeat or correct every step and show where a number came from', 'The copy opens faster in the program because it has fewer cells than the export', 'Spreadsheet programs forbid any change to a file that was downloaded'], why: 'The raw file is the evidence. If a step was wrong, you restart from it. Speed and program rules have nothing to do with it.' },
      ],
      projects: ['sales-workbook'],
      completion: ['You keep a raw sheet and a clean sheet', 'Your cleaning log gives a number for every change', 'You scored at least 70% in the assessment'],
      bridge: 'The table is now clean, so the next step is to join it with a price list and to summarize it by item, day and group.',
      replaces: ['data-analytics-m1'],
    },
    {
      key: 'sheet-pivot',
      title: 'Join tables with lookups and summarize with pivot tables',
      why: 'Most business questions need a second table, such as a price list, and a summary by group, and these two tools do both without code.',
      hours: 6,
      after: ['sheet-clean'],
      objectives: ['Look up a value in another table with an exact match', 'Build a pivot table with rows, columns and values', 'Choose between sum and count in a pivot table', 'Show values as a share of a total'],
      topics: ['XLOOKUP and VLOOKUP', 'Exact and approximate match', 'Pivot table fields', 'Sum or count', 'Share of total', 'Refreshing'],
      terms: {
        'Lookup': 'A formula that finds a value in one table by matching a key from another table.',
        'Pivot table': 'A summary table that groups the rows of a data table and adds up values for each group.',
        'Field': 'A column of the data table, which you can drag into the rows, columns or values of a pivot table.',
        'Exact match': 'A lookup that accepts only a key which is identical, and otherwise reports #N/A.',
        'Refresh': 'The command that makes a pivot table read the data again after the data changed.',
        'Share of total': 'A value shown as a percentage of the grand total or of its row or column.',
      },
      lesson: [
        ['Bring in a second table', [
          'The order table has no category, but a small price list does: tea belongs to "drinks", sugar and rice to "grocery". A lookup copies the category into every order. In Excel and recent Google Sheets, =XLOOKUP(C2, Items!A:A, Items!B:B, "missing") searches the item in the list and returns its category. The last part is shown when nothing is found.',
          'Older files use =VLOOKUP(C2, Items!A:B, 2, FALSE). The 2 means the second column of the range. The word FALSE asks for an exact match. If you leave it out, the function assumes sorted data and an approximate match, and it can return a wrong category without any error.',
        ]],
        ['Lookups fail quietly', [
          'A lookup only finds what is identical. "tea " with a space is not "tea", and you get #N/A. Another trap is a number stored as text on one side. So clean both columns before you look up, then count the failures with =COUNTIF(F2:F400, "missing").',
          'Zero failures is your goal before you build any summary. Also check that the key in the list is unique. If tea appears twice with two categories, the lookup returns the first one and never tells you about the second.',
        ]],
        ['Build a pivot table', [
          'Select the clean table and insert a pivot table. You see the field list. Drag "item" into rows, "date" into columns and "amount" into values with sum. The grain of the pivot table is one cell per item and date, and each cell adds all matching order rows.',
          'With our six orders, tea shows 900, 450 and 1,800 on the three days, 3,150 in all. Sugar shows 540 on the first day. Rice shows 1,050 and 420 on the next two days, 1,470 in all. The day totals are 1,440, 1,500 and 2,220, and the grand total is 5,160.',
        ], { lang: 'text', code: `
Sum of amount    2026-03-02   2026-03-03   2026-03-04    Total
rice                      -         1050          420     1470
sugar                   540            -            -      540
tea                     900          450         1800     3150
Total                  1440         1500         2220     5160
` }],
        ['Sum or count?', [
          'Drag "amount" into values twice, and set the second field to "count". Now each cell shows how many order rows lie behind the sum. For tea you see 3 rows. This matters when you later compute an average, because the average is the sum divided by the count of the same cells.',
          'If a number column contains an empty cell or a text entry, the pivot table may default to count, not sum. Look at the label, for example "Count of amount", before you use the figure. Only the sum of amounts answers a revenue question.',
        ]],
        ['Share of total, and refresh', [
          'Right-click a value and show it as a percentage of the grand total. Tea becomes 3,150 / 5,160 = 61.0%, rice 28.5% and sugar 10.5%. Use shares when the reader wants to compare groups and the absolute size is not the point.',
          'A pivot table does not follow the data by itself. When you change or add rows, refresh it. If you add rows below the table, make sure the source range includes them, or use a table object whose range grows. A stale pivot table is a common reason why two reports differ.',
        ]],
      ],
      example: 'A manager compared two reports on one product line and found a gap of 9%. One was a pivot table that nobody had refreshed since the weekly update.',
      resources: {
        'openstax-workplace': 'Find the part on organizing and analyzing data in spreadsheets. Build one pivot table from your own table.',
      },
      exercises: [
        ['Make a price list with item and category. Add the category to your six orders with XLOOKUP or VLOOKUP and an exact match.', 'The category column has no #N/A, and the group sums are drinks 3,150 and grocery 2,010.'],
        ['Change "tea" in one order to "tea " with a trailing space, and watch the lookup. Then repair it with TRIM.', 'The lookup shows #N/A or "missing" first, then the right category again.'],
        ['Build the item by date pivot table from the lesson, then add a second value field that counts orders.', 'Your grand total is 5,160, and tea has a count of 3.'],
        ['Show the values as a percentage of the grand total, then add one new order and refresh.', 'The shares add up to 100% before and after, and the new order appears only after the refresh.'],
      ],
      tools: [],
      otherTools: ['LibreOffice Calc, Google Sheets or Microsoft Excel'],
      skills: ['Lookups', 'Pivot tables', 'Share of total'],
      quiz: [
        { q: 'What does the last argument FALSE do in =VLOOKUP(C2, Items!A:B, 2, FALSE)?', a: ['It demands an exact match for the key', 'It switches off the error message when no key is found', 'It sorts the list of keys before the function starts to search'], why: 'Without FALSE the function assumes sorted data and takes the closest smaller key, which can return a wrong row silently.' },
        { q: 'Tea orders total 3,150 of 5,160 in all. What share of total is that, in percent?', n: 61, tol: 0.1, unit: '%', calc: '3150 / 5160 * 100', why: '3,150 divided by 5,160 is 0.6105, so about 61.0%.' },
        { q: 'A pivot table shows "Count of amount" and the numbers look too small for revenue. What happened?', a: ['The field is set to count and must be set to sum', 'The amounts are in the wrong currency and must be converted', 'The pivot table needs a second row field before it adds anything'], why: 'Count shows how many rows have an amount. Revenue needs the sum of the amounts.' },
        { q: 'You added 30 rows below your data and the pivot table did not change. What is the likely reason?', a: ['It was not refreshed, or its source range stops above the new rows', 'Pivot tables can only hold about 400 rows of source data, so the rest is cut', 'The new rows were sorted wrongly and the pivot table skips them'], why: 'A pivot table reads its source when it is created or refreshed. Rows outside the source range are not read at all.' },
        { q: 'A price list contains tea twice, once as drinks and once as grocery. What does a lookup of tea return?', a: ['The first match, without any warning', 'An error message that names both of the entries', 'The category that has the larger number of orders in the sheet'], why: 'Lookups take the first match. A unique key in the list is your own check, because the function will not report the duplicate.' },
      ],
      projects: ['sales-workbook'],
      completion: ['Your lookups have no failures after cleaning', 'Your pivot table has a grand total that equals the sum of the clean table', 'You scored at least 70% in the assessment'],
      bridge: 'Spreadsheets hold a few thousand rows well, but company data lives in databases with millions of rows, and the language to ask them questions is SQL.',
      replaces: ['data-analytics-m1'],
    },
    {
      key: 'sql-select',
      title: 'Ask a database a first question with SELECT',
      why: 'Business data lives in databases, and SELECT with WHERE is how you pull exactly the rows and columns that a question needs.',
      hours: 6,
      after: ['read-numbers'],
      objectives: ['Read a table definition and name its grain', 'Select columns, filter rows and sort them', 'Use IN, BETWEEN, LIKE and DISTINCT', 'Treat missing values with IS NULL'],
      topics: ['Tables and columns', 'SELECT and FROM', 'WHERE', 'ORDER BY and LIMIT', 'DISTINCT', 'NULL'],
      terms: {
        'Database': 'A program that stores tables of data and answers questions written in SQL.',
        'Query': 'A question written in SQL, which returns a table of rows.',
        'Column': 'One named property of a table, such as city or amount.',
        'NULL': 'The mark for a value that is missing or unknown. It is not zero and not an empty text.',
        'Alias': 'A new name that you give to a column or a calculation in the result, using AS.',
        'Primary key': 'The column whose value is different in every row, such as order_id.',
      },
      lesson: [
        ['A table and a first query', [
          'A database table looks like a sheet with a fixed header. SQL reads it with SELECT, the columns that you want, and FROM, the table. The code below creates a small table of eight orders in SQLite, a database that is one file and needs no server. The grain is one row per order.',
          'The first query lists the Lahore orders from the largest amount to the smallest. The amount is not stored. The query calculates it as qty * unit_price and names it with AS. Read the result from left to right. Order 1001 is 900, order 1003 is 450 and order 1006 is 420.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, order_date TEXT, city TEXT,
  item TEXT, qty INTEGER, unit_price INTEGER, coupon TEXT);
INSERT INTO orders VALUES
 (1001,'2026-03-02','Lahore','tea',2,450,NULL),
 (1002,'2026-03-02','Karachi','sugar',3,180,'EID5'),
 (1003,'2026-03-03','Lahore','tea',1,450,NULL),
 (1004,'2026-03-03','Multan','rice',5,210,NULL),
 (1005,'2026-03-04','Karachi','tea',4,450,'EID5'),
 (1006,'2026-03-04','Lahore','rice',2,210,NULL),
 (1007,'2026-03-05','Multan','tea',3,450,NULL),
 (1008,'2026-03-05','Karachi','sugar',6,180,NULL);
SELECT order_id, qty * unit_price AS amount
FROM orders WHERE city = 'Lahore' ORDER BY amount DESC;
` }],
        ['Filter with WHERE', [
          'WHERE keeps the rows for which a test is true. Text goes in single quotes, and numbers do not. Combine tests with AND and OR, and use brackets when you mix them, because AND is applied before OR. IN checks a list, BETWEEN checks a range with both ends included, and LIKE matches a pattern in which % stands for any text.',
          'The query below asks for tea or rice orders from 3 March to 4 March. It returns 1003, 1004, 1005 and 1006. Dates stored as text in the form year-month-day sort and compare correctly, which is one more reason to use this form. Each sample runs alone, so each one creates the table again.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, order_date TEXT, city TEXT,
  item TEXT, qty INTEGER, unit_price INTEGER, coupon TEXT);
INSERT INTO orders VALUES
 (1001,'2026-03-02','Lahore','tea',2,450,NULL),
 (1002,'2026-03-02','Karachi','sugar',3,180,'EID5'),
 (1003,'2026-03-03','Lahore','tea',1,450,NULL),
 (1004,'2026-03-03','Multan','rice',5,210,NULL),
 (1005,'2026-03-04','Karachi','tea',4,450,'EID5'),
 (1006,'2026-03-04','Lahore','rice',2,210,NULL),
 (1007,'2026-03-05','Multan','tea',3,450,NULL),
 (1008,'2026-03-05','Karachi','sugar',6,180,NULL);
SELECT order_id, item, order_date FROM orders
WHERE item IN ('tea','rice') AND order_date BETWEEN '2026-03-03' AND '2026-03-04'
ORDER BY order_id;
` }],
        ['Sort, limit and list the different values', [
          'ORDER BY sorts, and DESC reverses the order. LIMIT keeps the first rows, so it gives you a top list. DISTINCT removes repeated rows from the result, which answers "which values exist". Use it to look at a new column before you filter on it, because it shows spelling variants at once.',
          'The next query shows the three biggest orders by amount. They are 1005 with 1,800, 1007 with 1,350 and 1008 with 1,080. A second query lists the distinct cities. If you saw "lahore" next to "Lahore", you would have found a cleaning task before it ruined a total.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, order_date TEXT, city TEXT,
  item TEXT, qty INTEGER, unit_price INTEGER, coupon TEXT);
INSERT INTO orders VALUES
 (1001,'2026-03-02','Lahore','tea',2,450,NULL),
 (1002,'2026-03-02','Karachi','sugar',3,180,'EID5'),
 (1003,'2026-03-03','Lahore','tea',1,450,NULL),
 (1004,'2026-03-03','Multan','rice',5,210,NULL),
 (1005,'2026-03-04','Karachi','tea',4,450,'EID5'),
 (1006,'2026-03-04','Lahore','rice',2,210,NULL),
 (1007,'2026-03-05','Multan','tea',3,450,NULL),
 (1008,'2026-03-05','Karachi','sugar',6,180,NULL);
SELECT order_id, qty * unit_price AS amount FROM orders ORDER BY amount DESC LIMIT 3;
SELECT DISTINCT city FROM orders ORDER BY city;
` }],
        ['NULL is not zero', [
          'Orders 1002 and 1005 used a coupon, and the other six have NULL in that column. NULL means "no value". Comparing with it never gives true, so coupon = NULL finds nothing. You must write IS NULL or IS NOT NULL.',
          'The query counts orders without a coupon as six. Be careful with the meaning, though. A NULL can mean "no coupon used" or "the system did not record it". Before you rely on it, ask the owner of the data which one it is. Count rows with IS NULL beside the total, and report both.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, order_date TEXT, city TEXT,
  item TEXT, qty INTEGER, unit_price INTEGER, coupon TEXT);
INSERT INTO orders VALUES
 (1001,'2026-03-02','Lahore','tea',2,450,NULL),
 (1002,'2026-03-02','Karachi','sugar',3,180,'EID5'),
 (1003,'2026-03-03','Lahore','tea',1,450,NULL),
 (1004,'2026-03-03','Multan','rice',5,210,NULL),
 (1005,'2026-03-04','Karachi','tea',4,450,'EID5'),
 (1006,'2026-03-04','Lahore','rice',2,210,NULL),
 (1007,'2026-03-05','Multan','tea',3,450,NULL),
 (1008,'2026-03-05','Karachi','sugar',6,180,NULL);
SELECT COUNT(*) AS without_coupon FROM orders WHERE coupon IS NULL;
SELECT COUNT(*) AS wrong_test FROM orders WHERE coupon = NULL;
` }],
        ['Read a query in the order the database does', [
          'You write SELECT first, but the database starts at FROM, then applies WHERE, and only then calculates the columns, sorts and cuts with LIMIT. This explains why an alias such as amount can be used in ORDER BY but not in WHERE of the same query.',
          'When a result looks wrong, remove clauses until it looks right, then add them back one by one. Always start with a small LIMIT, such as 20, on a table that you do not know. A tool such as DBeaver shows tables and columns on the left, which saves you from guessing names.',
        ]],
      ],
      example: 'A support team asked for tickets "from last week". The analyst filtered with BETWEEN on a timestamp and lost every ticket after midnight of the last day, because the end date meant the start of that day.',
      resources: { 'ms-ds': 'Plan further data science study.',
        'sql-mystery': 'Solve the first steps of the case. Write each query in your own words in a notebook.',
        'sqlite-docs': 'Look up SELECT and the page on NULL handling when a query surprises you.',
      },
      exercises: [
        ['Create the orders table from the lesson in SQLite or in DBeaver. List all orders with qty above 3 and their amount.', 'You get orders 1004 with 1,050, 1005 with 1,800, and 1008 with 1,080.', 'Calculate the amount in the SELECT part and filter on qty in WHERE.'],
        ['Write a query for the orders of Karachi and Multan in March that did not use a coupon, sorted by date.', 'You get 1004, 1007 and 1008, and none of them has a coupon.', 'Use IN for the cities and IS NULL for the coupon.'],
        ['List the distinct items, and then the distinct pairs of city and item.', 'There are three items, and the pairs of city and item are the distinct combinations that you can count by hand from the table.', 'DISTINCT applies to the whole row of selected columns.'],
        ['Find all orders whose item starts with the letter t, using LIKE.', 'You get four orders, 1001, 1003, 1005 and 1007.'],
      ],
      tools: ['dbeaver'],
      otherTools: ['SQLite (a free database that is one file)'],
      skills: ['SELECT and WHERE', 'Sorting and limiting', 'Handling NULL'],
      quiz: [
        { q: 'You want the orders that used no coupon. Which test is right?', a: ['coupon IS NULL', 'coupon = NULL, which compares the column with the missing mark', 'coupon = 0, because a missing coupon is the same as zero'], why: 'Any comparison with NULL is neither true nor false, so = NULL finds nothing. Only IS NULL tests for a missing value.' },
        { q: 'The orders of Lahore have the amounts 900, 450 and 420. What is their total, in rupees?', n: 1770, tol: 0, unit: 'rupees', calc: '900 + 450 + 420', why: 'The three Lahore orders add up to 1,770.' },
        { q: 'What does this query do? SELECT DISTINCT city FROM orders', a: ['It lists each city once', 'It counts the orders per city and lists them in a column', 'It removes duplicate rows from the table for good'], why: 'DISTINCT removes repeats from the result only. It does not change the table and it does not count.' },
        { q: 'WHERE city = Lahore gives an error. What is wrong?', a: ['Text values need single quotes', 'The column name must be written in capital letters', 'WHERE must come after ORDER BY in every query that sorts'], why: 'Without quotes SQL reads Lahore as a column name. Text values are written in single quotes.' },
        { q: 'You write WHERE item = \'tea\' OR item = \'rice\' AND qty > 3. For which rows is the test true?', a: ['All tea rows, and the rice rows with qty above 3', 'Tea and rice rows, and both only where qty is above 3', 'Only the rows with qty above 3'], why: 'AND is applied before OR. So the test means tea, or (rice and qty above 3). Brackets make your meaning clear.' },
      ],
      projects: [],
      completion: ['You can create a small table and query it', 'You can explain the difference between = NULL and IS NULL', 'You scored at least 70% in the assessment'],
      bridge: 'Single rows answer little, because most questions ask for totals and averages per group, which needs GROUP BY.',
      replaces: ['data-analytics-m2'],
    },
    {
      key: 'sql-group',
      title: 'Count and add up per group with GROUP BY',
      why: 'Almost every report is a number per group, such as revenue per city or orders per day, and GROUP BY produces it from the rows.',
      hours: 6,
      after: ['sql-select'],
      objectives: ['Use COUNT, SUM, AVG, MIN and MAX', 'Group rows and filter the groups with HAVING', 'Tell COUNT(*), COUNT(column) and COUNT(DISTINCT column) apart', 'Check a grouped result against the total'],
      topics: ['Aggregate functions', 'GROUP BY', 'HAVING', 'COUNT variants', 'NULL in aggregates', 'Checking totals'],
      terms: {
        'Aggregate': 'A function that turns many rows into one value, such as SUM or COUNT.',
        'Group': 'The set of rows that share the same value in the GROUP BY column.',
        'HAVING': 'The filter that is applied to groups after they are calculated, as WHERE is applied to rows.',
        'Rounding': 'Cutting a number to a set number of decimals, which changes the shown value but not the stored one.',
        'Grand total': 'The total over all rows, which every grouped result must add up to.',
      },
      lesson: [
        ['One number from many rows', [
          'An aggregate function reads many rows and returns one value. COUNT counts rows, SUM adds, AVG gives the mean, and MIN and MAX give the smallest and the largest value. The code uses the same eight orders as before. It returns the number of orders, the revenue and the average order.',
          'The revenue is 7,590, the sum of eight amounts. The average is 948.75, so ROUND with two decimals shows it as such. Always say what the average is taken over. Here it is the mean order, since one row is one order.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, order_date TEXT, city TEXT,
  item TEXT, qty INTEGER, unit_price INTEGER, coupon TEXT);
INSERT INTO orders VALUES
 (1001,'2026-03-02','Lahore','tea',2,450,NULL),
 (1002,'2026-03-02','Karachi','sugar',3,180,'EID5'),
 (1003,'2026-03-03','Lahore','tea',1,450,NULL),
 (1004,'2026-03-03','Multan','rice',5,210,NULL),
 (1005,'2026-03-04','Karachi','tea',4,450,'EID5'),
 (1006,'2026-03-04','Lahore','rice',2,210,NULL),
 (1007,'2026-03-05','Multan','tea',3,450,NULL),
 (1008,'2026-03-05','Karachi','sugar',6,180,NULL);
SELECT COUNT(*), SUM(qty * unit_price), ROUND(AVG(qty * unit_price), 2) FROM orders;
` }],
        ['Group the rows', [
          'GROUP BY splits the rows into groups, one per value of a column, and the aggregates are calculated for each group. Every column in SELECT must either be in GROUP BY or be inside an aggregate function. The result has one row per group.',
          'By city the revenue is Karachi 3,420, Lahore 1,770 and Multan 2,400. Each city has 3, 3 and 2 orders. Add the three revenues: 3,420 plus 1,770 plus 2,400 is 7,590. That equals the grand total, so no row was lost. Make this check a habit after every grouped query.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, order_date TEXT, city TEXT,
  item TEXT, qty INTEGER, unit_price INTEGER, coupon TEXT);
INSERT INTO orders VALUES
 (1001,'2026-03-02','Lahore','tea',2,450,NULL),
 (1002,'2026-03-02','Karachi','sugar',3,180,'EID5'),
 (1003,'2026-03-03','Lahore','tea',1,450,NULL),
 (1004,'2026-03-03','Multan','rice',5,210,NULL),
 (1005,'2026-03-04','Karachi','tea',4,450,'EID5'),
 (1006,'2026-03-04','Lahore','rice',2,210,NULL),
 (1007,'2026-03-05','Multan','tea',3,450,NULL),
 (1008,'2026-03-05','Karachi','sugar',6,180,NULL);
SELECT city, COUNT(*) AS orders, SUM(qty * unit_price) AS revenue
FROM orders GROUP BY city ORDER BY city;
` }],
        ['WHERE for rows, HAVING for groups', [
          'WHERE removes rows before the groups are made. HAVING removes groups after the aggregates are known. To list the cities with revenue above 2,000, you must use HAVING, since revenue exists only after the grouping. The result is Karachi and Multan.',
          'To count only tea orders per city, use WHERE item = \'tea\' before GROUP BY. The two filters can be used together. A good rule: if the test uses an aggregate, it belongs in HAVING, and everything else belongs in WHERE, because filtering early is also faster.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, order_date TEXT, city TEXT,
  item TEXT, qty INTEGER, unit_price INTEGER, coupon TEXT);
INSERT INTO orders VALUES
 (1001,'2026-03-02','Lahore','tea',2,450,NULL),
 (1002,'2026-03-02','Karachi','sugar',3,180,'EID5'),
 (1003,'2026-03-03','Lahore','tea',1,450,NULL),
 (1004,'2026-03-03','Multan','rice',5,210,NULL),
 (1005,'2026-03-04','Karachi','tea',4,450,'EID5'),
 (1006,'2026-03-04','Lahore','rice',2,210,NULL),
 (1007,'2026-03-05','Multan','tea',3,450,NULL),
 (1008,'2026-03-05','Karachi','sugar',6,180,NULL);
SELECT city, SUM(qty * unit_price) AS revenue FROM orders
GROUP BY city HAVING SUM(qty * unit_price) > 2000 ORDER BY revenue DESC;
SELECT city, COUNT(*) AS tea_orders FROM orders WHERE item = 'tea'
GROUP BY city ORDER BY city;
` }],
        ['Three ways to count', [
          'COUNT(*) counts rows. COUNT(column) counts rows where that column is not NULL. COUNT(DISTINCT column) counts the different non-NULL values. In the orders table, COUNT(*) is 8 and COUNT(coupon) is 2, since six coupons are NULL. COUNT(DISTINCT city) is 3.',
          'The difference matters most when the grain is not one row per thing. In a table of order lines, COUNT(*) counts lines, and COUNT(DISTINCT order_id) counts orders. Pick the one that matches your question and say it in the title of the result.',
        ], { lang: 'sql', code: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, order_date TEXT, city TEXT,
  item TEXT, qty INTEGER, unit_price INTEGER, coupon TEXT);
INSERT INTO orders VALUES
 (1001,'2026-03-02','Lahore','tea',2,450,NULL),
 (1002,'2026-03-02','Karachi','sugar',3,180,'EID5'),
 (1003,'2026-03-03','Lahore','tea',1,450,NULL),
 (1004,'2026-03-03','Multan','rice',5,210,NULL),
 (1005,'2026-03-04','Karachi','tea',4,450,'EID5'),
 (1006,'2026-03-04','Lahore','rice',2,210,NULL),
 (1007,'2026-03-05','Multan','tea',3,450,NULL),
 (1008,'2026-03-05','Karachi','sugar',6,180,NULL);
SELECT COUNT(*), COUNT(coupon), COUNT(DISTINCT city) FROM orders;
` }],
        ['Averages and NULL, and the final check', [
          'AVG and SUM skip NULL values. If a column holds 100, 200 and NULL, AVG is 150 and not 100. That is correct when NULL means "unknown", and wrong when it means "zero". Decide, and write COALESCE(column, 0) if zero is the true meaning.',
          'Before you send a grouped result, run the checks of the spreadsheet module again. Does the sum of the groups equal the grand total? Does the number of groups match what you expect? Compare one group with a number that you know from another source. Rounding comes last, only in the result, never inside a calculation that is used again.',
        ]],
      ],
      example: 'A report counted "customers per city" with COUNT(*) on an order table. A city with three heavy buyers who ordered ten times each showed 30 customers.',
      resources: {
        'pgexercises': 'Do the exercises on aggregates and grouping. The database is PostgreSQL, but the queries also work in SQLite.',
        'postgres-tutorial': 'Read the pages on GROUP BY and HAVING. Compare the examples with the eight orders of this lesson.',
      },
      exercises: [
        ['Write a query for the revenue per item from the eight orders.', 'You get rice 1,470, sugar 1,620 and tea 4,500, and the three add up to 7,590.'],
        ['List the days with more than one order, and the revenue of each day.', 'Every one of the four days has two orders, so all four are listed.', 'Group by order_date and use HAVING COUNT(*) > 1.'],
        ['Show COUNT(*), COUNT(coupon) and COUNT(DISTINCT item) in one query, then explain in one sentence why the first two differ.', 'You see 8, 2 and 3.'],
        ['Write a query for the average amount per city and find the city with the highest average.', 'Multan has an average of 1,200, Karachi 1,140 and Lahore 590.', 'Karachi has three orders of 540, 1,800 and 1,080.'],
      ],
      tools: ['dbeaver'],
      otherTools: ['SQLite (a free database that is one file)'],
      skills: ['Aggregates', 'GROUP BY and HAVING', 'Checking totals'],
      quiz: [
        { q: 'The revenue per city is 3,420, 1,770 and 2,400. The query for the grand total shows 7,590. What do you conclude?', a: ['The grouped result is complete, because the parts add up to the total', 'The grouped query has lost a city, because three results are smaller than the total', 'The grand total must be wrong because it differs from each single group'], why: '3,420 plus 1,770 plus 2,400 is 7,590. The match shows that every row landed in some group.' },
        { q: 'Which clause do you use to keep only the cities with revenue above 2,000?', a: ['HAVING', 'WHERE, because it filters the rows of the table', 'ORDER BY, because it puts the larger values first'], why: 'The revenue exists only after the groups are made, so the test belongs in HAVING. WHERE works on single rows before grouping.' },
        { q: 'A column coupon has values in 2 of 8 rows. What is COUNT(coupon)?', n: 2, tol: 0, unit: 'rows', calc: '8 - 6', why: 'COUNT(column) skips NULL values. Six rows have NULL, so only two are counted.' },
        { q: 'A column holds 100, 200 and NULL. What does AVG return?', n: 150, tol: 0, unit: '', calc: '(100 + 200) / 2', why: 'AVG ignores NULL and divides by the two values that exist. If NULL means zero, use COALESCE to turn it into 0 first.' },
        { q: 'A table has one row per order line. You want the number of orders. Which expression do you use?', a: ['COUNT(DISTINCT order_id)', 'COUNT(*), because every row is one order', 'SUM(order_id), because the numbers identify the orders'], why: 'An order with several lines appears in several rows. COUNT(*) counts lines, and only the distinct order numbers count orders.' },
      ],
      projects: [],
      completion: ['Every grouped query you write is checked against the grand total', 'You can explain WHERE and HAVING with an example', 'You scored at least 70% in the assessment'],
      bridge: 'One table is rarely enough, since customers, products and orders live in separate tables that you must join.',
      replaces: ['data-analytics-m2'],
    },
  ],
  projects: [
    {
      key: 'sales-workbook', title: 'Clean a shop export and build a monthly sales workbook', hours: 14,
      problem: 'A shop sends you a messy export of one month of orders and a short price list. You produce a clean workbook with checked totals, a summary by item, category and day, and a one-page note for the owner. The owner wants to know which items earn most and whether weekends differ from weekdays.',
      useCase: 'Small businesses keep sales in spreadsheets, and the first job of many junior analysts is to turn such a file into a report that can be trusted.',
      skills: ['Spreadsheet formulas', 'Data cleaning', 'Pivot tables', 'Reporting'], tools: [], otherTools: ['LibreOffice Calc, Google Sheets or Microsoft Excel'],
      materials: 'No outside data is needed. Build a table of about 400 rows with the columns order, date text, item, quantity, price text. Use a list of 12 items with prices, type dates for 30 days, and copy values with paste-values-only so they stop changing. Then spoil it on purpose: add extra spaces to 30 items, write 25 prices as "Rs 1,200" text, repeat 8 order numbers, and write 20 dates as dd/mm/yyyy text. Keep a list of what you spoiled.',
      requires: ['sheet-formulas', 'sheet-clean', 'sheet-pivot'],
      steps: [
        ['Build and spoil the export', 'Create the table of about 400 rows, copy it as values, and spoil it as listed. Save it as raw and never edit it again. Write the spoil list on a separate sheet that you do not open while cleaning.'],
        ['Look before you fix', 'Sort, filter and list the distinct values of each column. Write down every problem you can see and how many rows it touches. Compare your list with the spoil list only at the end.'],
        ['Clean in a copy', 'Use helper columns for text, price and date. Convert prices and dates to real values. Flag repeated order numbers with COUNTIF and remove them after you have read some of the pairs.'],
        ['Write the cleaning log', 'Record rows received, rows removed, values converted and rows left, with the formula or filter for each. Check that COUNT of the price column equals the number of rows.'],
        ['Add the price list and the category', 'Create a list of the 12 items with a category for each. Use an exact-match lookup and count the failures. Repair the keys until there are none.'],
        ['Summarize', 'Build pivot tables for revenue by item, revenue by category and day, and the count of orders per weekday. Add a column that shows each item as a share of the total.'],
        ['Check the numbers', 'Make a Checks block: the pivot total equals the clean table total, the number of rows after cleaning equals the log, and each day total is positive. Fix anything that says CHECK.'],
        ['Write the note', 'Write one page for the owner. The first sentence answers the question about items and weekends. Add one table, one limit of the data, and one suggestion to try for a month.'],
      ],
      deliverables: ['The raw sheet, unchanged', 'The clean sheet with helper columns and the checks block', 'Pivot tables for item, category and weekday', 'The cleaning log with numbers', 'The one-page note'],
      expected: 'After cleaning, the row count is lower than 400 by the number of repeats you added, COUNT of prices equals the number of rows, and the pivot grand total equals the clean total. Your log numbers match your spoil list.',
      rubric: [
        ['Cleaning', 30, 'Every spoiled kind is found and fixed, and the raw sheet is untouched'],
        ['Formulas and checks', 25, 'No typed totals, absolute references where needed, and at least four checks that show OK'],
        ['Summary', 25, 'Pivot tables are correct, the totals agree, and shares are shown where useful'],
        ['Note', 20, 'The answer comes first, limits are named, and a stranger can follow the log'],
      ],
      mistakes: ['Fixing a date by guessing the order of day and month. Test with a date whose day is above 12', 'Removing repeated rows before you decided what the key is. Flag first and read some pairs', 'Building the pivot table on the raw sheet. Point it at the clean table only'],
      extensions: ['Redo the summary in SQL by loading the clean table into SQLite or DBeaver and comparing the totals', 'Add a column with the weekday and compare weekend and weekday revenue per day, not in total'],
      documentation: 'Write a short readme sheet with the source, the date, the sheet names, the meaning of each column and the version of the file.',
      portfolio: 'Show the log, one pivot table and the note. Explain in two sentences what you did to find each problem.',
      interview: 'Describe one problem that a check caught, and what the number would have been without the check.',
    },
  ],
};
