export default {
  goal: 'Model data as facts and dimensions, clean it with Python, define measures and KPIs in a BI tool, and publish a dashboard that a manager can read and trust.',
  modules: [
    {
      key: 'star-schema',
      title: 'Model sales as one fact table and a few dimensions',
      why: 'A dashboard is only as reliable as the model under it, and a clear model makes every report built on top of it consistent.',
      hours: 7,
      after: ['sql-joins', 'sql-windows'],
      objectives: ['State the grain of a fact table in one sentence', 'Separate facts, which are numbers to add, from dimensions, which describe them', 'Build a star schema and query it', 'Explain how a changing attribute is kept over time'],
      topics: ['Grain', 'Fact tables', 'Dimension tables', 'Surrogate keys', 'Date dimension', 'Slowly changing attributes'],
      terms: {
        'Fact table': 'A table with one row per event, such as a sale line, holding keys and numbers that can be added.',
        'Dimension table': 'A table that describes the things in the facts, such as products, stores or dates.',
        'Star schema': 'A model with one fact table in the middle and dimension tables around it, each joined by one key.',
        'Surrogate key': 'A meaningless number that the model creates as the key of a dimension row.',
        'Measure': 'A number that you calculate from the facts, such as revenue or the count of orders.',
        'Date dimension': 'A table with one row for every day, holding month, weekday, quarter and similar columns.',
      },
      lesson: [
        ['One wide table works until it does not', [
          'Many analysts start with one wide table, with the product name, the category, the city and the amount in each row. It works for a first look. Then the category of a product changes, and every old row still has the old text. A city is spelled in two ways. A product that was never sold does not appear at all.',
          'A star schema avoids this. The numbers live in a fact table, and the descriptions live in dimension tables that the fact table points to. Each description is stored once. The picture of one table in the middle and several around it gives the star its name.',
        ]],
        ['Decide the grain first', [
          'Before you create any table, say what one row of the fact table stands for. In our example it is one product on one day in one store. Everything else follows from that sentence. If somebody asks for a number that is finer than the grain, such as sales per hour, the model cannot give it.',
          'Choose the finest grain that you can store and that people will ask about. You can always add rows up to a coarser level, but you cannot split them again. A table with one row per order line can answer questions per order, per day and per month. A table with one row per month cannot answer questions per day.',
        ]],
        ['Build the star and query it', [
          'The sample creates a fact table with eight rows and three dimensions: product, store and date. The fact table holds only keys and numbers. A query joins the facts to the dimensions that the question needs, and groups by their descriptions.',
          'Drinks sell 1,950 in Lahore and 1,800 in Karachi. Grocery sells 420 in Lahore and 2,670 in Karachi. All four numbers together are 6,840, which is the sum of the fact table. By weekday the revenue is Monday 1,440, Tuesday 1,500, Wednesday 2,220 and Thursday 1,680. Each dimension joins to the facts at its own key, so no row is repeated.',
        ], { lang: 'sql', code: `
CREATE TABLE dim_product (product_key INTEGER PRIMARY KEY, product TEXT,
  category TEXT);
INSERT INTO dim_product VALUES (1,'tea','drinks'),(2,'sugar','grocery'),
 (3,'rice','grocery'),(4,'juice','drinks');
CREATE TABLE dim_store (store_key INTEGER PRIMARY KEY, city TEXT);
INSERT INTO dim_store VALUES (1,'Lahore'),(2,'Karachi');
CREATE TABLE dim_date (date_key INTEGER PRIMARY KEY, full_date TEXT, weekday TEXT);
INSERT INTO dim_date VALUES (20260302,'2026-03-02','Mon'),(20260303,'2026-03-03','Tue'),
 (20260304,'2026-03-04','Wed'),(20260305,'2026-03-05','Thu');
CREATE TABLE fact_sales (date_key INTEGER, product_key INTEGER, store_key INTEGER,
  qty INTEGER, amount INTEGER);
INSERT INTO fact_sales VALUES (20260302,1,1,2,900),(20260302,2,2,3,540),(20260303,1,1,1,450),
 (20260303,3,2,5,1050),(20260304,1,2,4,1800),(20260304,3,1,2,420),(20260305,4,1,3,600),
 (20260305,2,2,6,1080);
SELECT s.city, p.category, SUM(f.amount) AS revenue
FROM fact_sales f JOIN dim_product p ON p.product_key = f.product_key
JOIN dim_store s ON s.store_key = f.store_key
GROUP BY s.city, p.category ORDER BY s.city, p.category;
SELECT d.weekday, SUM(f.amount) FROM fact_sales f
JOIN dim_date d ON d.date_key = f.date_key GROUP BY d.date_key ORDER BY d.date_key;
` }],
        ['Keys, dates and blanks', [
          'A surrogate key is a plain whole number that the model gives to each dimension row. It does not change when the shop renames a product or reuses a product code. Keep the original code as a normal column, so that you can trace a row back to the source system.',
          'Give every model a date dimension, with one row per day and columns for month, quarter, weekday and a flag for holidays. Reports then group by these columns, and BI tools need such a table for time comparisons. It must have no gaps. If a fact has a missing product, point it to a dimension row called "unknown" and do not leave the key empty, so that the row stays in every join.',
        ]],
        ['When a description changes', [
          'Suppose juice moves from "drinks" to "snacks" in June. If you overwrite the category, last year\'s juice sales jump into snacks, and an old report no longer matches. Often that is the wanted behaviour, because the business wants today\'s grouping everywhere.',
          'When history must stay as it was, you keep both versions. Add a second row for juice with the new category, the date from which it is valid and the date until which it is valid. Facts point to the version that was valid on the day of the sale. This is often called a type 2 slowly changing dimension. Ask the business which behaviour it wants before you build.',
        ]],
      ],
      example: 'A chain reported two different revenues per region because the old report used the region of the shop today, and the new one used the region at the time of the sale. A written decision on dimension history settled the argument.',
      resources: {
        'postgres-tutorial': 'Read the pages on creating tables, keys and joins. Create the star schema of this lesson in PostgreSQL as well.',
        'dbt-docs': 'Read the introduction on models and the page that describes how a model is built from other models. Note the word "grain" if it appears.',
      },
      exercises: [
        ['Write the grain of the fact table of this lesson in one sentence. Then write the grain of a table with one row per receipt.', 'Your first sentence names the product, the day and the store, and the second one names the receipt.'],
        ['Create the star schema and reproduce the revenue per city and category. Check that the four numbers add up to 6,840.', 'The sum equals the sum of the fact amounts.'],
        ['Add a dimension row "unknown" with key 0 and a fact row that points to it. Show that an inner join to the product dimension keeps the row.', 'The total grows by the amount of the new row and the category column shows unknown.'],
        ['Draw a star schema on paper for a different business of your own, for example a bus ticket system. Name the grain, the facts and four dimensions.', 'Every fact is a number that can be added, and every dimension has a key and at least two descriptive columns.'],
      ],
      tools: ['dbeaver', 'postgresql'],
      otherTools: ['SQLite (a free database that is one file)'],
      skills: ['Dimensional modelling', 'Grain', 'Date dimension'],
      quiz: [
        { q: 'In a star schema, where do the numbers that you add up, such as the amount, live?', a: ['In the fact table', 'In the date dimension', 'In every dimension table, so that joins are fast'], why: 'The fact table holds the events and their numbers. Dimensions hold descriptions, which are stored once.' },
        { q: 'The revenue per city and category is 1,950, 420, 1,800 and 2,670 rupees. What is the total revenue?', n: 6840, tol: 0, unit: 'rupees', calc: '1950 + 420 + 1800 + 2670', why: 'The four groups cover all rows once, so they add up to the total of the fact table, 6,840.' },
        { q: 'Your fact table has one row per receipt line. A colleague asks for the revenue per hour of the day. What do you check first?', a: ['Whether the lines carry a time of day and not only a date', 'Whether the product dimension has a column for the hours of the day', 'Whether the store dimension is large enough'], why: 'The grain limits the questions. A table that stores only the day cannot be split into hours afterwards.' },
        { q: 'A fact row has no product, because the till did not record it. What is the best way to model it?', a: ['Point it to an "unknown" row in the product dimension', 'Delete the row, since it cannot be assigned to a product', 'Leave the key empty and fix it when someone asks'], why: 'An empty key drops the row in an inner join, so totals differ between reports. The unknown row keeps the money in every report.' },
        { q: 'The business wants last year\'s sales to stay in the category that the product had at the time. What do you keep in the product dimension?', a: ['One row per version, with valid-from and valid-to dates', 'One row per product, overwritten on every change', 'One column per year, holding the category that the product had in that year'], why: 'Versions with validity dates keep history. Overwriting loses it, and one column per year breaks every time the model grows.' },
      ],
      projects: ['ops-dashboard'],
      completion: ['You write the grain before you create a table', 'Your model has no gaps in the date dimension', 'You scored at least 70% in the assessment'],
      bridge: 'A model is only useful when the data in it is clean, and for exports with thousands of messy rows a script is more reliable than hand work.',
      replaces: ['data-analytics-m3'],
    },
    {
      key: 'pandas-clean',
      title: 'Clean an export with Python and pandas',
      why: 'A script that cleans data the same way every week is faster than hand work and leaves a record of what was changed.',
      hours: 7,
      after: ['star-schema', 'spread'],
      objectives: ['Load a CSV file and inspect types and missing values', 'Clean text, numbers and dates with pandas', 'Remove duplicates and join tables with a check', 'Write a log of what the script changed'],
      topics: ['DataFrame', 'Types and missing values', 'String methods', 'Dates', 'Duplicates', 'Merge with validation'],
      terms: {
        'DataFrame': 'A pandas table with named columns, where each column has one data type.',
        'Dtype': 'The data type of a column, such as int64, float64, text (object or str) or datetime64.',
        'NaN': 'The mark that pandas uses for a missing number. NaT is the same mark for a missing date.',
        'Coerce': 'To turn values that cannot be converted into a missing mark instead of stopping with an error.',
        'Merge': 'The pandas way to join two tables on a key.',
        'Script': 'A file with Python steps that you can run again on the next export.',
      },
      lesson: [
        ['Look at the data first', [
          'You read a CSV file with pandas and look at it before you change anything. The sample uses a text that stands in for a file of six orders. The amounts contain text such as "Rs 540", so pandas keeps the whole column as text. Depending on the version, the type is shown as object or as str.',
          'The check shows that the amount column is text and has one missing value. The wrong date 31/02/2026 is still invisible, because the date column is only text so far. The same report would come from a file with 600,000 rows. Look at dtypes, at the count of missing values with isna, and at the first rows. A clean-looking column that is stored as text is a typical sign of a problem.',
        ], { lang: 'python', code: `
import io
import pandas as pd
raw = """order_id,date,item,amount
1001,02/03/2026, Tea ,"1,200"
1002,03/03/2026,sugar,Rs 540
1003,13/03/2026,TEA,450
1003,13/03/2026,TEA,450
1004,31/02/2026,rice,1050
1005,05/03/2026,Rice ,
"""
df = pd.read_csv(io.StringIO(raw))
print(df.dtypes.to_string())
print(df.isna().sum().to_string())
` }],
        ['Text and numbers', [
          'String methods work on a whole column through the str accessor. strip removes spaces and lower changes the capitals. For amounts, remove every character that is not a digit or a decimal point, then convert with to_numeric. Missing values stay missing, which is right: do not turn them into zero without a reason.',
          'After the cleaning, the items are "tea", "sugar", "tea", "tea", "rice" and "rice". The amounts are 1200, 540, 450, 450, 1050 and missing. Keep the original column next to the new one while you work, so that you can compare them. Remove the original only in the last step.',
        ], { lang: 'python', code: `
import io
import pandas as pd
raw = """order_id,date,item,amount
1001,02/03/2026, Tea ,"1,200"
1002,03/03/2026,sugar,Rs 540
1003,13/03/2026,TEA,450
1003,13/03/2026,TEA,450
1004,31/02/2026,rice,1050
1005,05/03/2026,Rice ,
"""
df = pd.read_csv(io.StringIO(raw))
df["item"] = df["item"].str.strip().str.lower()
df["amount_num"] = pd.to_numeric(df["amount"].str.replace(r"[^0-9.]", "", regex=True))
print(df[["item", "amount_num"]].to_string())
` }],
        ['Dates with a known format', [
          'Tell pandas the format. With format="%d/%m/%Y" the text 13/03/2026 becomes 13 March, and the same format shows that 31/02/2026 is not a date. With errors="coerce" such a value becomes NaT, a missing date, and the script continues. Without it, the script stops at the first bad value.',
          'Count the NaT values afterwards, and print the rows. Here one date is invalid. Do not fill it with a guess. Send the row to the owner of the data and keep it in a separate list. Also print the oldest and the newest date, and check that both lie in the period that you expect.',
        ], { lang: 'python', code: `
import io
import pandas as pd
raw = """order_id,date
1001,02/03/2026
1003,13/03/2026
1004,31/02/2026
1005,05/03/2026
"""
df = pd.read_csv(io.StringIO(raw))
df["day"] = pd.to_datetime(df["date"], format="%d/%m/%Y", errors="coerce")
print(df["day"].isna().sum(), df.loc[df["day"].isna(), "order_id"].tolist())
print(df["day"].min().date(), df["day"].max().date())
` }],
        ['Duplicates and safe merges', [
          'drop_duplicates removes repeated rows. Name the columns that make the key with the subset argument, and look at what you drop first with duplicated. If two rows share an order number but differ in the amount, they are not duplicates and need an answer from the data owner.',
          'When you join two tables, use merge with validate="many_to_one". If the key is not unique in the right table, pandas stops with an error instead of repeating the rows quietly. This is the pandas version of the fan-out check from SQL. After the merge, compare the number of rows and the sum of the amount with the table you started from.',
        ], { lang: 'python', code: `
import pandas as pd
orders = pd.DataFrame({"order_id": [1, 2, 3], "item": ["tea", "rice", "tea"], "amount": [450, 420, 900]})
prices = pd.DataFrame({"item": ["tea", "rice", "tea"], "category": ["drinks", "grocery", "tea"]})
try:
    orders.merge(prices, on="item", validate="many_to_one")
except Exception as err:
    print("stopped:", str(err)[:48])
prices = prices.drop_duplicates("item")
out = orders.merge(prices, on="item", validate="many_to_one")
print(len(out), out["amount"].sum())
` }],
        ['A script that explains itself', [
          'Put all steps in one file, in the order of the lesson: load, clean text, convert numbers and dates, remove duplicates, merge, check. At the end, print a log with counts: rows read, rows removed as duplicates, values that could not be converted, rows written. Run the file on the next export, and the log will show at once if the new file is different.',
          'Save the clean table and the list of rejected rows as separate files. Keep the raw file untouched. Add simple tests with assert, for example that the order number is unique and that no date lies in the future. A script that stops on a failed test is better than one that writes a wrong file.',
        ]],
      ],
      example: 'A weekly sales file arrived with a new column order after a system update. The pandas script stopped on its column check, and the analyst found the problem before the report was sent.',
      resources: {
        'mckinney-pandas': 'Read the chapters on data cleaning and preparation and on data wrangling. Apply one technique to your own export.',
        'kaggle-python': 'Use the short lessons on strings and lists if the string methods are new for you.',
      },
      exercises: [
        ['Run the first sample with your own CSV text of eight rows. Print the types and the number of missing values per column.', 'You can say which column is stored as text although it should be a number or a date.'],
        ['Write the cleaning of the item and amount columns as a function that takes a DataFrame and returns a clean one.', 'Called with the sample data, it returns the items tea, sugar, tea, tea, rice and rice.', 'Keep the original column and add a new column.'],
        ['Parse the dates with an explicit format. List the rows that failed and the oldest and the newest valid date.', 'Your list has the order number 1004 and nothing else.'],
        ['Write the full script with a log that prints rows read, duplicates removed, bad dates and rows written, and run it on the sample.', 'The log says 6 rows read, 1 duplicate removed, 1 bad date, 1 missing amount, and 5 rows written.'],
      ],
      tools: ['python', 'jupyterlab', 'vscode'],
      otherTools: [],
      skills: ['pandas', 'Data cleaning scripts', 'Safe merges'],
      quiz: [
        { q: 'A column of amounts is shown as a text type, although you expected numbers. What is the most likely reason?', a: ['At least one value is text, such as "Rs 540"', 'The column has more than 1,000 rows, which switches pandas to text', 'The numbers are too large for a float'], why: 'pandas reads a column as numbers only if every value is a number. One text value makes the whole column text.' },
        { q: 'A file has 6 rows. One row is a duplicate and 1 date is invalid. You drop only the duplicate. How many rows remain, with the invalid date kept as missing?', n: 5, tol: 0, unit: 'rows', calc: '6 - 1', why: 'A date turned into NaT is not removed, it is just marked. Only the duplicate leaves, so 5 rows remain.' },
        { q: 'You parse dates with errors="coerce". What happens to the text 31/02/2026?', a: ['It becomes NaT, a missing date, and you can count it', 'It is turned into 28 February automatically, the last day of that month', 'The script stops and prints the row'], why: 'Coerce replaces values that cannot be converted by NaT. Without it, the script would stop. Neither option guesses the date.' },
        { q: 'You merge orders with a price list and use validate="many_to_one". The price list has two rows for tea. What happens?', a: ['pandas stops with an error that names the problem', 'pandas keeps the first row of the two and does not tell you at all', 'pandas adds both prices together'], why: 'The check says that the key must be unique on the right. Without it, the order rows would be repeated and the totals would be wrong.' },
        { q: 'Why does the cleaning script write the rejected rows to a separate file?', a: ['The data owner can check and correct them, and nothing disappears unseen', 'Pandas cannot keep rows with missing values in a DataFrame, so they must be saved', 'The clean file would be too large otherwise'], why: 'Rejected rows are evidence of problems at the source. Keeping them in a list makes your cleaning accountable and lets the owner repair the cause.' },
      ],
      projects: ['finance-pack'],
      completion: ['Your script prints a log with counts', 'You use validate on every merge', 'You scored at least 70% in the assessment'],
      bridge: 'Clean tables in a good model are the base, and the next step is to define the numbers that a manager looks at as measures in a BI tool.',
      replaces: ['data-analytics-m4'],
    },
    {
      key: 'bi-measures',
      title: 'Write measures in Power BI with DAX',
      why: 'A measure is defined once and reacts to every filter on the page, so the same revenue number appears in all reports.',
      hours: 8,
      after: ['star-schema'],
      objectives: ['Load tables, create relationships and mark a date table', 'Tell a measure from a calculated column', 'Write measures with SUM, DISTINCTCOUNT, DIVIDE and CALCULATE', 'Explain filter context and check a measure against SQL'],
      topics: ['Relationships', 'Measures and columns', 'Filter context', 'CALCULATE', 'DIVIDE', 'Time intelligence'],
      terms: {
        'DAX': 'The formula language of Power BI, used to write measures and calculated columns.',
        'Measure': 'A formula that is evaluated again for each cell of a visual, using the filters that apply there.',
        'Calculated column': 'A column that is calculated once for each row when the data is loaded and then stored in the model.',
        'Filter context': 'The set of filters that apply to a measure at one place of a visual, such as a city and a month.',
        'Relationship': 'A link between two tables on a key, usually from one row in a dimension to many rows in a fact table.',
        'Time intelligence': 'Functions that compare periods, such as the same period of last year, using a date table.',
      },
      lesson: [
        ['The model comes first', [
          'Power BI Desktop is a Windows program. You load the tables, and the model view shows them with the relationships. Use the star schema of the last lesson: the product, store and date dimensions each have a one to many relationship to the fact table, with the filter flowing from the dimension to the fact table.',
          'Mark the date table as the date table, and make sure it has one row for every day without gaps. Hide the key columns in the fact table, so that report authors use the dimension columns. If you do not own Windows, Metabase or Apache Superset give you a similar workflow with a SQL model.',
        ]],
        ['Measures and columns', [
          'A measure is a formula that Power BI evaluates for each cell of a table or chart. A calculated column is evaluated once per row and stored. Use measures for anything that you add up or divide, such as revenue, and columns for labels or groupings that a row owns.',
          'The measure Total Revenue = SUM(Sales[Amount]) gives 6,840 for the whole model. Put it into a table with the city, and it shows 2,370 for Lahore and 4,470 for Karachi. You wrote it once, and the filter of each row changes the result. Never add an average that was calculated for each row, because it is not the average of the whole.',
        ], { lang: 'dax', run: false, code: `
Total Revenue = SUM ( Sales[Amount] )
Orders = DISTINCTCOUNT ( Sales[OrderID] )
Average Order = DIVIDE ( [Total Revenue], [Orders] )
` }],
        ['Filter context and CALCULATE', [
          'Each cell of a visual has a filter context: the filters that come from its row, its column, the slicers and the page. A measure reads the filtered fact rows. CALCULATE lets you change this context inside a measure. The first argument is the expression, and the next arguments are filters.',
          'Drinks revenue is CALCULATE([Total Revenue], Product[Category] = "drinks") and gives 3,750. The share of drinks is DIVIDE of this by the total, which is 54.8%. DIVIDE returns blank instead of an error when the divisor is zero. If the measure is placed in a row for Lahore, the city filter still applies, so you get the share of drinks in Lahore, which is 1,950 of 2,370, or 82.3%.',
        ], { lang: 'dax', run: false, code: `
Drinks Revenue = CALCULATE ( [Total Revenue], Product[Category] = "drinks" )
Drinks Share = DIVIDE ( [Drinks Revenue], [Total Revenue] )
` }],
        ['Check the measure against SQL', [
          'A new measure must be checked before anyone uses it. Calculate the same numbers in another tool, and compare them cell by cell. The Python code below builds the same eight facts with pandas and prints the three numbers that the DAX measures should give: the total, the drinks revenue and the drinks share.',
          'The three results are 6,840, 3,750 and 54.8%. If a visual shows another number, look at the relationships, at the filter on the page and at hidden slicers. Typical causes are a fact table that is not filtered by a dimension because the relationship is inactive, and a key column that has blanks.',
        ], { lang: 'python', code: `
import pandas as pd
sales = pd.DataFrame({
    "category": ["drinks", "grocery", "drinks", "grocery", "drinks", "grocery", "drinks", "grocery"],
    "city": ["Lahore", "Karachi", "Lahore", "Karachi", "Karachi", "Lahore", "Lahore", "Karachi"],
    "amount": [900, 540, 450, 1050, 1800, 420, 600, 1080]})
total = sales["amount"].sum()
drinks = sales.loc[sales["category"] == "drinks", "amount"].sum()
print(total, drinks, round(100 * drinks / total, 1))
lahore = sales[sales["city"] == "Lahore"]
ldrinks = lahore.loc[lahore["category"] == "drinks", "amount"].sum()
print(lahore["amount"].sum(), round(100 * ldrinks / lahore["amount"].sum(), 1))
` }],
        ['Compare with last year', [
          'Time intelligence functions need the date table. SAMEPERIODLASTYEAR moves the dates in the filter back by one year, so CALCULATE([Total Revenue], SAMEPERIODLASTYEAR(\'Date\'[Date])) gives the revenue of the same period a year earlier. TOTALYTD gives the total from 1 January of the year to the date in the filter.',
          'These measures return wrong or blank values when the date table has gaps, or when the visual uses the date column of the fact table instead of the date table. Also, compare only complete periods. A half month this year against a full month last year shows a fall that never happened.',
        ], { lang: 'dax', run: false, code: `
Revenue LY = CALCULATE ( [Total Revenue], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )
Revenue Change % = DIVIDE ( [Total Revenue] - [Revenue LY], [Revenue LY] )
Revenue YTD = TOTALYTD ( [Total Revenue], 'Date'[Date] )
` }],
      ],
      example: 'Two managers showed different "average order value" on the same dashboard. One used an average of a calculated column, the other a measure that divided total revenue by the number of orders. The measure was right.',
      resources: {
        'metabase': 'Read how questions and models are built, and compare it with the model of this lesson.',
        'superset': 'Read the pages on datasets and charts. Note where a metric is defined once and used in several charts.',
      },
      exercises: [
        ['Write down the model of the star schema as a list of tables and relationships, with the direction of each filter. Mark the date table.', 'Every relationship goes from a dimension to the fact table, and the fact table keys are not shown to report authors.'],
        ['Write the measures Total Revenue, Orders and Average Order. Say in one sentence why the average is a measure and not a column.', 'The average of the whole is the total divided by the count, and it is not the mean of row averages.'],
        ['Write the measure for the revenue of grocery and the grocery share. Calculate the expected numbers by hand from the sample data.', 'Grocery is 3,090 and its share is 45.2%.'],
        ['Build the model in Power BI Desktop, or the same questions in Metabase, and compare every number with the pandas result.', 'All cells equal the code result, and you can name the filter that explains each cell.'],
      ],
      tools: ['powerbi', 'python'],
      otherTools: ['Metabase or Apache Superset as a free alternative on any system'],
      skills: ['DAX measures', 'Filter context', 'Data model in a BI tool'],
      quiz: [
        { q: 'Total revenue is 6,840 and drinks revenue is 3,750. What is the share of drinks in percent?', n: 54.8, tol: 0.1, unit: '%', calc: '3750 / 6840 * 100', why: '3,750 divided by 6,840 is 0.548, so about 54.8%.' },
        { q: 'You need a share that is correct in every row and column of a table. Where do you write the division?', a: ['In a measure, with DIVIDE of two other measures', 'In a calculated column, as the division of two row values', 'In the visual, by averaging the values of the rows'], why: 'A measure is evaluated for each cell with its own filter context. An average of row shares weights a small shop like a large one.' },
        { q: 'A DAX measure returns blank for last year in every month. What do you check first?', a: ['That the date table has no gaps and is marked as the date table', 'That the fact table has fewer than 1,000,000 rows, which the engine allows', 'That the measure name does not contain spaces'], why: 'Time intelligence needs a continuous date table. Gaps or a date column from the fact table break the shift by a year.' },
        { q: 'Lahore had a total of 2,370 and drinks revenue of 1,950. What is the share of drinks in Lahore in percent?', n: 82.3, tol: 0.1, unit: '%', calc: '1950 / 2370 * 100', why: 'The city filter applies to both measures. 1,950 divided by 2,370 is 0.823.' },
        { q: 'What is the difference between a measure and a calculated column?', a: ['A measure is evaluated for each visual cell using its filters, and a column is stored once per row', 'A column can be filtered by slicers and a measure cannot', 'A measure is saved in the source database and a column only in the report file, nowhere else'], why: 'Measures react to the filter context and are not stored per row. Calculated columns are computed at refresh and use more memory.' },
      ],
      projects: ['ops-dashboard', 'finance-pack'],
      completion: ['You check every measure against a second calculation', 'You can explain filter context with an example', 'You scored at least 70% in the assessment'],
      bridge: 'A measure is only useful if everyone agrees on what it means, so the next step is to define the KPIs carefully.',
      replaces: ['data-analytics-m3'],
    },
    {
      key: 'kpi-definitions',
      title: 'Define a KPI so that two people calculate the same number',
      why: 'Meetings are lost to arguments about whose number is right, and a written definition ends most of them before they start.',
      hours: 6,
      after: ['sql-case-dates', 'spread'],
      objectives: ['Write a KPI definition with formula, grain, filters, period and owner', 'Show how two definitions of one KPI give different numbers', 'Choose a KPI that fits a goal', 'Spot ways in which a KPI can be gamed'],
      topics: ['KPI definition sheet', 'Numerator and denominator', 'Leading and lagging', 'Targets', 'Gaming a measure', 'Counter-measures'],
      terms: {
        'KPI': 'A key performance indicator, a number that tells whether a business goal is met.',
        'Numerator': 'The top part of a ratio, such as the number of on-time deliveries.',
        'Denominator': 'The bottom part of a ratio, such as all deliveries that were due.',
        'Lagging indicator': 'A number that shows a result after it happened, such as monthly revenue.',
        'Leading indicator': 'A number that moves before the result, such as the number of quotes sent this week.',
        'Target': 'The value that the business wants to reach, with a date.',
      },
      lesson: [
        ['One name, two numbers', [
          'A shop promises delivery by a given date. The manager wants the "on-time rate". The table below has ten deliveries. Eight were delivered, one was cancelled and one is still open although its date has passed. Six of the eight arrived on or before the promised date.',
          'If the rate is on-time deliveries divided by delivered ones, it is 6 of 8, or 75%. If it is divided by all ten promises, it is 60%. If cancelled orders are excluded and the open one counts as late, it is 6 of 9, or 66.7%. All three are reasonable, and nobody has made a mistake. They answer different questions, and the manager must choose one.',
        ], { lang: 'sql', code: `
CREATE TABLE deliveries (id INTEGER, promised TEXT, delivered TEXT, status TEXT);
INSERT INTO deliveries VALUES (1,'2026-03-02','2026-03-02','delivered'),
 (2,'2026-03-02','2026-03-03','delivered'),(3,'2026-03-03','2026-03-03','delivered'),
 (4,'2026-03-03','2026-03-03','delivered'),(5,'2026-03-04','2026-03-06','delivered'),
 (6,'2026-03-04',NULL,'cancelled'),(7,'2026-03-05','2026-03-05','delivered'),
 (8,'2026-03-05',NULL,'open'),(9,'2026-03-06','2026-03-06','delivered'),
 (10,'2026-03-06','2026-03-06','delivered');
SELECT SUM(delivered <= promised) AS on_time,
  COUNT(delivered) AS delivered_count, COUNT(*) AS all_promises,
  COUNT(*) - SUM(status = 'cancelled') AS not_cancelled
FROM deliveries;
` }],
        ['The definition sheet', [
          'Write each KPI on a sheet with fixed fields. Name and business question. Formula, with numerator and denominator in words. Grain, meaning what one counted row is. Filters, such as which statuses count. Period and time zone. Data source and owner. Target and the date of the target. Refresh time.',
          'Here is the choice for on-time delivery: numerator, deliveries delivered on or before the promised date. Denominator, all promises whose date has passed, excluding cancelled ones. Open deliveries past the date count as late. This gives 6 of 9, or 66.7%. Put the sheet in the same place as the dashboard, and give it a version number.',
        ]],
        ['Choose KPIs that fit the goal', [
          'A KPI should connect to a decision. If the goal is to grow, you may watch new customers and repeat purchase rate. If the goal is to cut waste, you may watch returns and stock out days. A dashboard with forty numbers is a data dump. Four to eight per page is a reasonable limit.',
          'Mix lagging and leading indicators. Revenue tells you what has happened. The number of open quotes or the stock level tells you what is likely to happen. Where you can, add the reference next to a number: the target, last month or the same month last year. A figure without a reference does not tell the reader whether to act.',
        ]],
        ['A measure that becomes a target', [
          'When people are judged by a number, they move the number, and sometimes not the thing behind it. If the on-time rate is rewarded, a depot can promise later dates, or cancel hard orders. The rate rises, and customers wait longer. The rule is often stated as: when a measure becomes a target, it stops being a good measure.',
          'Protect a KPI with a counter-measure. Next to the on-time rate, show the average promised lead time, the cancellation rate and a customer rating. If the first improves and the others get worse, the picture is clear. Also keep the old definition in the history. When you change a definition, restate the old values so that the series stays comparable.',
        ]],
        ['Ratios, averages and small numbers', [
          'Calculate a ratio from totals, not by averaging ratios, as you did in the first level. A monthly conversion rate is the sum of all orders divided by the sum of all visits, not the mean of 30 daily rates. For rates over small groups, show the counts. A 100% rate from 2 of 2 is not a result.',
          'Decide how you round, and where. Round only for display. Say whether a percentage change is relative or in percentage points. Store the definition in one place, for example a view in the database or a measure in the model, and let all reports read from it.',
        ]],
      ],
      example: 'A call centre was measured by the number of calls closed per hour. Agents started to close hard calls early, and calls came back later as new ones. A counter-measure of repeat calls within seven days made the problem visible.',
      resources: {
        'ocw-analytics-edge': 'Look for the parts on using data to support decisions. Choose one example and write down which KPI would show the result.',
        'metabase': 'Read the pages on metrics and models, and find where a definition can be saved once and reused in questions.',
      },
      exercises: [
        ['Write the definition sheet for the "average order value" of a shop. Fill in all fields from the lesson.', 'A reader who has never seen your data can say which orders count and what the period is.'],
        ['Create the deliveries table and calculate the three versions of the on-time rate. Explain in two sentences which one you would report and why.', 'You get 75.0%, 60.0% and 66.7%, and your explanation names the denominator.'],
        ['Take a goal such as "keep customers longer". Choose three KPIs, with one leading indicator, and one counter-measure.', 'Each KPI has a formula, and you can say which decision it supports.'],
        ['Think of a way in which a depot could improve the on-time rate without serving customers better. Name a counter-measure that would show it.', 'Your counter-measure is a second number that gets worse when the first one is gamed.'],
      ],
      tools: ['dbeaver'],
      otherTools: ['A spreadsheet or a text file for the definition sheet'],
      skills: ['KPI definition', 'Ratios', 'Counter-measures'],
      quiz: [
        { q: 'Six of eight delivered parcels arrived on time. What is the on-time rate in percent?', n: 75, tol: 0.1, unit: '%', calc: '6 / 8 * 100', why: 'Six divided by eight is 0.75. The same six out of ten promises would give 60%, so the denominator must be written in the definition.' },
        { q: 'Six parcels were on time, and the denominator counts ten promises minus one cancelled order, with the open one counted as late. What is the rate in percent, to one decimal?', n: 66.7, tol: 0.1, unit: '%', calc: '6 / 9 * 100', why: 'Nine promises remain after removing the cancelled one. Six of nine is 66.7%.' },
        { q: 'Two analysts report different on-time rates from the same data. What is the most likely cause?', a: ['The KPI was never defined in writing, so each chose a different denominator', 'One analyst used a faster computer, so the file was read in a different order', 'The data changes by itself every time it is read'], why: 'Different statuses and periods in the denominator give different numbers. A definition sheet removes the choice.' },
        { q: 'A depot is paid a bonus for a high on-time rate. Which counter-measure shows gaming best?', a: ['The average promised lead time next to the rate', 'The number of customers on the delivery list for the same month', 'The color of the vehicles in the fleet'], why: 'If promises get longer, the rate rises without any better service. A second number that moves the other way reveals this.' },
        { q: 'A conversion rate is shown as the mean of 30 daily rates. Some days have 20 visitors and some 2,000. What is wrong?', a: ['Days with few visitors count as much as days with many, so the rate is distorted', 'The mean cannot be used for a rate of any kind', 'The rate must be shown as a count, never as a percentage of the visits'], why: 'Divide the total of orders by the total of visits. The mean of daily rates gives each day the same weight regardless of its size.' },
      ],
      projects: ['ops-dashboard', 'finance-pack'],
      completion: ['Every KPI you report has a written definition', 'You show the count next to every rate', 'You scored at least 70% in the assessment'],
      bridge: 'With a model, clean data and defined KPIs, the last step of this level is to lay them out on a page that a manager can read in one minute.',
      replaces: ['data-analytics-m3'],
    },
    {
      key: 'dashboard-design',
      title: 'Design and test a one-page dashboard',
      why: 'A dashboard is read in a minute by a person who has no time, so layout, filters and trust in the numbers decide whether it is used.',
      hours: 8,
      after: ['bi-measures', 'kpi-definitions', 'chart-choice'],
      objectives: ['Define the audience and the three questions of a dashboard', 'Lay out KPIs, trends and details in reading order', 'Choose filters and drill paths with care', 'Test a dashboard against the source before release'],
      topics: ['Audience and questions', 'Layout', 'Filters and drill-down', 'Performance', 'Testing against the source', 'Free tools'],
      terms: {
        'Dashboard': 'A single page of KPIs and charts that answers a few recurring questions.',
        'Slicer': 'A control on a report page that lets the reader filter all visuals, such as a month or a city.',
        'Drill-down': 'Moving from a total to the parts it consists of, for example from a country to its cities.',
        'Refresh': 'Loading new data into the report, by hand or on a schedule.',
        'Reconciliation': 'Comparing a number on the dashboard with the same number from the source, until they agree.',
        'Row-level security': 'A rule that shows each reader only the rows that they may see, such as their own region.',
      },
      lesson: [
        ['Ask who reads it and what they decide', [
          'Before you open the tool, talk to the reader. A warehouse manager looks at the page every morning and must decide how many people to send to which dock. A director looks once a month and wants to know whether the plan is on track. These pages look very different.',
          'Write three questions that the page must answer, for example: how many deliveries are late today, which depots are worst, and is it getting better. If a visual does not help to answer one of the questions, remove it. Also ask what the reader does when a number is red. If nobody knows, the KPI does not belong on the page yet.',
        ]],
        ['Layout follows the reading order', [
          'Readers look at the top left first. Put the headline KPIs there, as cards with the value, the target and the change from the previous period. Below them, put the trend that explains the card, and then the breakdown that tells where to act, such as late deliveries per depot as sorted bars.',
          'Keep to one theme and few colours, use the same colour for the same thing everywhere, and align everything to a grid. Put the filter controls in one place. Add a small text that names the data source, the refresh time and a link to the KPI definitions. A reader who cannot tell how old the data is will not trust it.',
        ]],
        ['Filters, drill-down and speed', [
          'Every filter multiplies the ways in which a number can change, and so it multiplies the questions that you must be able to answer. Offer the filters that the reader needs, such as period and depot, and not every column. Keep a default view that shows the most useful state without any clicks.',
          'Drill-down lets the reader move from the total to the parts, for example from region to depot to day. Plan the path in advance and test it. A page that loads slowly will be ignored, so limit the number of visuals to what the reader needs, reduce the columns that you load, and aggregate in the database where you can.',
        ]],
        ['Test before release', [
          'Check the dashboard like a piece of software. Pick five numbers and compute them from the source with SQL or a script, then compare. The code below does this with a small list: the dashboard values and the source values for four depots, with a tolerance, and prints one line for each. A line with CHECK tells you where to look.',
          'Also test the filters, with a period that has no data, and with the smallest and the largest depot. Check what a reader sees when the data is old. Ask one person from the target audience to use the page without your help, and note where they hesitate. Fix, and test again. Keep the test list for the next release.',
        ], { lang: 'python', code: `
dashboard = {"Lahore": 1950, "Karachi": 4470, "Multan": 2400, "Total": 8820}
source = {"Lahore": 1950, "Karachi": 4470, "Multan": 2400, "Total": 8820}
source["Karachi"] += 30
source["Total"] += 30
for name, shown in dashboard.items():
    diff = shown - source[name]
    print(name, "OK" if abs(diff) <= 0 else f"CHECK difference {diff}")
` }],
        ['Access, refresh and free tools', [
          'Decide who may see what. Row-level security shows each manager only their own region, so that one report serves everyone. Plan the refresh: a nightly refresh is enough for monthly reports, but a morning dashboard needs data that is ready before the first shift. Write down who is told when a refresh fails.',
          'If you cannot use Power BI Desktop, Metabase and Apache Superset can be run on your own computer and read a database directly, and they are useful for practice. Tableau is another widely used tool, with its own free option for public data, and its principles are the same as the ones here. The skill that you build is the design and the testing, and it transfers between tools.',
        ]],
      ],
      example: 'A regional manager stopped using a dashboard because the number of late deliveries was always one hour old. Nobody had told her that the refresh ran at night, and she had checked it against the live system.',
      resources: {
        'wilke-dataviz': 'Read the chapters on figure design, titles and the choice of colours. Apply them to a dashboard of your own.',
        'superset': 'Read how dashboards and filters are built, and look at how one filter can apply to several charts.',
        'metabase': 'Look at the page on dashboards and filters, and build a small one on a local database.',
      },
      exercises: [
        ['Write the audience, the three questions and the decision for a delivery dashboard. Sketch the layout on paper with the cards, one trend and one breakdown.', 'Every box on the sketch answers one of the three questions.'],
        ['Take a dashboard or a report that you have seen. List what you would remove and what you would add, and why.', 'Each point names a question that the visual does or does not help to answer.'],
        ['Write a test list with five numbers, how you compute each one from the source, and what difference you accept.', 'A second person could repeat all five checks from your list alone.'],
        ['Run the code of the lesson. Change the source so that the total differs, and explain what the line for the total would say.', 'The Karachi line and the Total line both show a difference of -30.', 'The dashboard value is 30 lower than the source.'],
      ],
      tools: ['powerbi', 'python'],
      otherTools: ['Metabase or Apache Superset on your own computer', 'Tableau Public (optional)'],
      skills: ['Dashboard layout', 'Dashboard testing', 'Audience analysis'],
      quiz: [
        { q: 'You check the dashboard against the source and the total is 8,820 on the dashboard and 8,850 in the source. What is the difference in rupees?', n: -30, tol: 0, unit: 'rupees', calc: '8820 - 8850', why: 'The dashboard is 30 rupees lower than the source. Find which depot carries the difference before the release.' },
        { q: 'A manager asks for 25 charts on one page "so that nothing is missing". What is the best reply?', a: ['Ask which three questions the page must answer and drop the rest', 'Add all 25 charts and use small fonts, so that everything fits on the page', 'Put 5 charts on the page and refuse to talk about the others'], why: 'A page is read in a minute. Questions decide what stays, and the other charts can go to detail pages.' },
        { q: 'Where do you put the headline KPI cards on a page?', a: ['At the top left, where the reading starts', 'At the bottom right, as a summary of the page', 'In the middle, with the filters around them'], why: 'Readers start at the top left. The cards give the answer, and the charts below explain it.' },
        { q: 'A reader says the dashboard is wrong because it shows yesterday\'s sales. The refresh runs every night. What was missing?', a: ['A visible note with the refresh time and the data source', 'A faster refresh every minute, so that the page never shows old data', 'A second dashboard with the same numbers'], why: 'The numbers were not wrong, but the reader did not know their age. A note on the page builds trust and avoids false alarms.' },
        { q: 'Each regional manager should see only their own region on the same report. Which feature do you use?', a: ['Row-level security, which filters the rows by user', 'A separate copy of the report for each manager', 'A slicer that every manager must set at the start'], why: 'Row-level security enforces the filter. A slicer can be changed by the reader, and many copies are hard to keep correct.' },
      ],
      projects: ['ops-dashboard', 'finance-pack'],
      completion: ['Your dashboard has a written list of questions and a test list', 'You can explain what a reader does with each number', 'You scored at least 70% in the assessment'],
      bridge: 'So far you described what happened in the past, and the next level asks why behaviour changes, who stays, and how much of a difference is real.',
      replaces: ['data-analytics-m3'],
    },
  ],
  projects: [
    {
      key: 'ops-dashboard', title: 'Build an operations dashboard for a delivery network', hours: 30,
      problem: 'A delivery company with three depots wants one page that tells the morning shift how many parcels are late, which depot is worst, and whether the week is better than the last. You build the model, the measures and the dashboard, and you test it against the source.',
      useCase: 'Operations teams in logistics, retail and call centres read such pages every day, and they need to know that the numbers can be trusted.',
      skills: ['Star schema', 'Measures', 'KPI definition', 'Dashboard design', 'Testing'], tools: ['powerbi', 'python', 'dbeaver'], otherTools: ['Metabase or Apache Superset if you do not use Windows'],
      materials: 'You generate the data with a Python script and a fixed seed: 3 depots, 50 drivers, 90 days and about 9,000 deliveries, each with a promised date, a delivered date, a status, a weight band and a zone. Plant mistakes: 40 deliveries with a delivered date before the promise date by more than a year, 30 repeated delivery numbers and 60 with an unknown depot. Load the result into a SQLite file or a CSV folder.',
      requires: ['star-schema', 'pandas-clean', 'bi-measures', 'kpi-definitions', 'dashboard-design'],
      steps: [
        ['Generate and inspect the data', 'Write the generator and run it. Profile the tables: the grain, the row counts, the missing values and the date range. Write down the planted mistakes only in a separate file that you do not read while cleaning.'],
        ['Clean with a script', 'Write a pandas script that removes repeated delivery numbers, finds impossible dates and sends rejected rows to a file. End the script with a log of counts, and stop it with assert if the key is not unique.'],
        ['Design the model', 'Build a fact table with one row per delivery, and dimensions for depot, zone, weight band and date. Add an unknown row to the depot dimension. Create the date table without gaps.'],
        ['Write the KPI sheet', 'Define four KPIs: on-time rate, late deliveries today, average delay of late deliveries in hours, and cancellation rate. Write numerator, denominator, filters, period and owner for each, and one counter-measure.'],
        ['Write the measures', 'Create the measures for the four KPIs, the same period last week, and the change. Compare each measure with a SQL or pandas result for three different filters.'],
        ['Design the page', 'Write the audience and three questions. Lay out the cards, a trend for the last 28 days and a sorted bar chart per depot. Add filters for depot and period and a note with the refresh time.'],
        ['Test and release', 'Run your test list: five numbers against the source, an empty period, the smallest depot and a reader test with one person. Fix what you find and record each fix.'],
        ['Write the handover', 'Write a one-page guide for the reader with the questions, the KPI definitions and the limits of the data. Add a list of the planted mistakes that you found and the ones that you missed.'],
      ],
      deliverables: ['The generator and the cleaning script with its log', 'The model diagram and the KPI definition sheet', 'The dashboard file or the exported pages as PDF', 'The test list with results', 'The one-page guide for the reader'],
      expected: 'After cleaning, the delivery numbers are unique and the impossible dates are in a rejected file. Each KPI on the page agrees with your own SQL or pandas result. The test list shows that every check passed, or states what was repaired.',
      rubric: [
        ['Cleaning and model', 25, 'Planted mistakes are found, the key is unique, the model has a stated grain and a complete date table'],
        ['KPI definitions', 20, 'Every KPI has a written formula, filters and a counter-measure, and the page follows it'],
        ['Measures and checks', 25, 'Each measure agrees with an independent calculation for several filters'],
        ['Dashboard design', 20, 'The layout answers three questions, a reader can use it unaided, and the refresh time is visible'],
        ['Handover', 10, 'The guide states the limits and the unresolved data problems'],
      ],
      mistakes: ['Averaging row ratios instead of dividing totals. Compare with a calculation from the totals', 'Letting a filter on the page hide the late deliveries of an unknown depot. Test with the unknown row selected', 'Trusting a visual because it looks plausible. Compute five numbers by hand from the source'],
      extensions: ['Add row-level security so that each depot manager sees only their depot', 'Schedule the refresh and write an alert for the case that the source file has not changed'],
      documentation: 'Keep the generator seed, the cleaning log, the model diagram, the KPI sheet, the test list and the version of the dashboard together in one folder.',
      portfolio: 'Show the page, the KPI sheet and the test list. Explain one number that was wrong at first and how the test found it.',
      interview: 'Describe how you decided the denominator of the on-time rate, and how your page protects against gaming.',
    },
    {
      key: 'finance-pack', title: 'Produce a monthly budget against actual report', hours: 22,
      problem: 'The finance manager of a small chain of cafes wants a monthly pack that compares the actual cost and revenue of each branch with its budget. The numbers arrive as a ledger export with messy account names. You clean the export, calculate the variances and present the points that need action.',
      useCase: 'Every company reports actual against budget every month, and the first draft of the pack is often prepared by a junior analyst.',
      skills: ['Data cleaning', 'Variance analysis', 'Measures', 'Reporting'], tools: ['python', 'powerbi'], otherTools: ['A spreadsheet program', 'Metabase or Apache Superset as an alternative to Power BI'],
      materials: 'You invent the data with a script and a fixed seed: 4 branches, 12 months of budget and actuals, 8 accounts such as coffee beans, milk, wages, rent, electricity, marketing, repairs and sales, about 1,500 ledger lines. Plant mistakes: 60 account names with spaces or capital letters, 15 amounts stored as text, 10 repeated lines and one month in which a branch is missing.',
      requires: ['pandas-clean', 'bi-measures', 'kpi-definitions', 'dashboard-design'],
      steps: [
        ['Generate the ledger and the budget', 'Write the script that creates the ledger lines and the budget table with a sign convention: revenue positive, costs positive as costs. Write down the convention in one sentence.'],
        ['Clean the ledger', 'Clean the account names and the amounts, remove repeated lines and list the missing branch month. Write a log with counts and keep rejected lines in a file.'],
        ['Reconcile with the totals', 'Compare the cleaned total of each account and branch with the control totals that your generator saved. Explain every difference.'],
        ['Calculate the variances', 'For each branch, month and account calculate actual minus budget, and the percentage of the budget. Define whether a positive cost variance is bad and revenue variance is good, and show the sign clearly.'],
        ['Set a rule for attention', 'Choose a rule such as a variance above 10% and above 50,000 rupees, and write it down. Count how many lines the rule flags and check three of them by hand.'],
        ['Build the report', 'Make a one-page summary per branch with revenue, total cost and profit against budget, a trend of the last 12 months and a table of the three largest variances.'],
        ['Write the commentary', 'For each branch write two sentences per large variance: what happened and what you do not know. Do not give reasons that the data cannot show.'],
        ['Review', 'Ask one other person to check the pack against a list: signs, totals, months, and wording. Record the questions that they asked and fix the pack.'],
      ],
      deliverables: ['The cleaning script and its log', 'The control total check', 'The one-page report per branch', 'The variance rule and the list of flagged lines', 'The reviewer notes'],
      expected: 'Your cleaned totals match the control totals after the repeated lines are removed. The report shows revenue, cost and profit against budget for each branch with clear signs. Large variances come with an honest comment.',
      rubric: [
        ['Cleaning and reconciliation', 30, 'All planted mistakes are handled and each difference to the control totals is explained'],
        ['Variance logic', 25, 'Signs and percentages are consistent and written down, and the attention rule is applied the same way everywhere'],
        ['Report', 25, 'Each page answers whether the branch is on plan, shows a trend, and is readable in a minute'],
        ['Commentary', 20, 'Comments state what happened and what is unknown, and do not invent causes'],
      ],
      mistakes: ['Mixing the signs of cost variances and revenue variances in one chart. Choose a convention and label it', 'Comparing a month of the budget with a partial month of actuals. Check that the month is closed', 'Writing a reason for a variance that the data cannot show. Write what you know and ask the manager'],
      extensions: ['Add a forecast for the full year as actual to date plus budget for the remaining months, and label it clearly', 'Show the variance as a waterfall chart from budget profit to actual profit'],
      documentation: 'Keep the sign convention, the variance rule, the cleaning log and the control totals in a readme, together with the version of each file.',
      portfolio: 'Show one branch page and the readme. Say how the report would change if the budget changed during the year.',
      interview: 'Explain how you handled a variance that you could not explain, and what you told the finance manager.',
    },
  ],
};
