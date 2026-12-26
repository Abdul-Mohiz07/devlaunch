export default {
  goal: 'Turn a vague business worry into a question that data can answer, and read simple figures without being misled.',
  modules: [
    {
      key: 'first-question',
      title: 'Turn a worry into a question that data can answer',
      why: 'An analysis is only useful if somebody can decide something with it, so the work starts with the question and not with the data.',
      hours: 4,
      after: [],
      objectives: ['Rewrite a vague request as a question with a number, a period and a comparison', 'Split a result such as revenue into the parts that drive it', 'Check whether missing records could explain a change', 'Say what an analyst does and what other data jobs do'],
      topics: ['Questions and decisions', 'Drivers of a number', 'Missing records', 'Answers in one sentence', 'The daily work of an analyst'],
      terms: {
        'Data set': 'A collection of records about the same kind of thing, for example all sales of one month.',
        'Metric': 'A number that is measured again and again in the same way, such as sales per day.',
        'Revenue': 'The money from sales before any costs are taken away.',
        'Driver': 'A part of a number that makes it rise or fall, as the number of purchases does for revenue.',
        'Baseline': 'The value that you compare with, for example the same month of last year.',
        'Stakeholder': 'A person who uses your result or is affected by it.',
      },
      lesson: [
        ['A worry is not yet a question', [
          'The owner of three household shops tells you: "Sales are bad." You cannot calculate that. Bad compared with what? In which shop? And what will the owner do when she knows? So you ask back before you open any file.',
          'It turns out that she has 50,000 rupees for advertising and must choose one shop by Friday. Now the question can be written down: "In which shop did revenue fall most in October, compared with October last year, and did fewer people buy or did they buy less?" This version names a number, a period, a comparison and a decision. It also tells you when you are finished.',
        ]],
        ['Split the number into its parts', [
          'Revenue is the number of purchases times the average purchase. Whenever a total moves, look at the parts first. The table shows both months for all three shops together.',
          'Revenue fell by 8.2%. The average purchase even rose by 8%, but there were 15% fewer purchases. So the people who came spent more, and fewer came. A discount for large baskets would work on the part that is healthy. Advertising works on the part that is sick.',
        ], { lang: 'text', code: `
                    October last year   October this year   Change
Purchases                       4,200               3,570     -15%
Average purchase                  650                 702      +8%
Revenue                     2,730,000           2,506,140    -8.2%
` }],
        ['Follow the change to its place', [
          'Next, split the 630 lost purchases by shop. Shops A and C lost 40 together. Shop B lost 590. It looks as if the money should go to shop B at once.',
          'Wait a moment, and ask how the records came into being. A call to shop B brings the surprise: the till was broken for 11 of the 31 days, and the staff wrote sales on paper. The 810 purchases come from only 20 days. That is 40.5 per day, against 1,400 / 31 = 45.2 last year. The true fall is about 10%, not 42%.',
        ], { lang: 'text', code: `
Shop    October last year   October this year   Difference
A                   1,800               1,790          -10
B                   1,400                 810         -590
C                   1,000                 970          -30
Total               4,200               3,570         -630
` }],
        ['Answer in one sentence, then stop', [
          'The owner needs an answer that she can use on Friday. For example: "Shop B lost about 10% of its purchases per day, the other two are almost unchanged, and the paper slips of 11 days are still missing from the system." Then comes the advice: collect the slips first, and spend the money in shop B if the picture stays the same.',
          'Notice what this answer does not say. It does not claim to know why fewer people came. A new competitor, a closed road or bad stock would all look the same in this table. You name the open point and say how to find out, perhaps with one visit to the shop.',
        ]],
        ['What an analyst does all day', [
          'You have just done the whole job in small: ask, find the data, check it, calculate, explain. In a company the tables have millions of rows, so you will use spreadsheets, SQL and dashboards. Much of the time goes into understanding and cleaning data, and into talks with the people who know how it was made.',
          'A data scientist often builds models that predict something for each customer. A data engineer builds the pipes that deliver the data. The analyst explains what happened in the business and helps somebody to decide.',
        ]],
      ],
      example: 'A regional manager asked why the online shop "collapsed" in one week. The analyst found that the export stopped on Thursday, and the week looked normal after the missing three days were loaded.',
      resources: {
        'openstax-data-science': 'Read the opening part on what data science is and how a project runs. Mark the steps that an analyst also does.',
      },
      exercises: [
        ['Rewrite these three requests as questions with a number, a period, a comparison and a decision: "Is our delivery slow?", "Do students like the canteen?", "Should we open on Sunday?"', 'Somebody else can read each question and say exactly which records they would need.', 'Invent the decision if you have to. For Sunday it could be: keep it open for good, or close after a test of six Sundays.'],
        ['Split your monthly mobile phone cost, or the electricity cost of your home, into two or three drivers. Use the last two bills.', 'The drivers multiplied or added together give the amount on the bill, apart from fixed fees that you list separately.', 'Units used times price per unit is a good start for electricity.'],
        ['The number of patients in a clinic system falls by 30% in one month. Write down three reasons that have nothing to do with fewer patients.', 'Each reason describes how a record can be missing, late, or counted in another way.'],
      ],
      tools: [],
      otherTools: ['Paper, or any spreadsheet program'],
      skills: ['Framing questions', 'Splitting a metric into drivers'],
      quiz: [
        { q: 'A cafe had 2,400 purchases with an average of 350 rupees in May, and 2,640 purchases with an average of 315 rupees in June. By how many percent did revenue change?', n: -1, tol: 0.05, unit: '%', calc: '(2640 * 315 / (2400 * 350) - 1) * 100', why: 'May: 840,000. June: 831,600. That is 1% less, although 10% more people came. The smaller average purchase ate up the gain.' },
        { q: 'A manager writes: "Please analyze our customers." What is the most useful first reply?', a: ['"What will you decide with the result, and by when?"', '"I will send you every chart that I can build from the customer table."', '"Which program should I use, and may I have access to all the databases?"'], why: 'The decision determines which data, which period and which accuracy you need. Without it you produce charts that nobody uses.' },
        { q: 'Sales in one of 20 branches drop to zero from the 14th to the 17th and are normal again on the 18th. What do you check first?', a: ['Whether the records of these days arrived in the system', 'Whether customers in this branch have become less loyal', 'Whether prices in the other 19 branches are lower'], why: 'Zero sales on four whole days hardly happen in an open shop. A missing file, a closed branch or a broken till is far more likely.' },
        { q: 'In April a shop recorded 1,170 purchases on 26 open days. In May it recorded 940 on 20 open days. By how many percent did purchases per open day change?', n: 4.4, tol: 0.1, unit: '%', calc: '(940 / 20 / (1170 / 26) - 1) * 100', why: '1,170 / 26 = 45 and 940 / 20 = 47, so the shop did better per day. The monthly totals alone suggest the opposite.' },
        { q: 'Revenue fell, the number of purchases stayed the same, and prices did not change. What do you look at next?', a: ['What people buy per visit', 'How many people walk past the shop and do not come in', 'Whether the advertising reached enough new customers'], why: 'Revenue is purchases times average purchase. If the first part is stable, the second one has moved: fewer items, or cheaper ones.' },
      ],
      projects: ['busy-hours'],
      completion: ['You can rewrite any vague request with a number, a period, a comparison and a decision', 'You scored at least 70% in the assessment'],
      bridge: 'You can now ask a good question, but the figures in the answer have traps of their own, and percentages and averages are the most common ones.',
      replaces: ['data-analytics-m1'],
    },
    {
      key: 'read-numbers',
      title: 'Read tables, percentages and averages correctly',
      why: 'Most wrong reports contain no wrong formula. They count the wrong rows, use the wrong base, or trust an average too much.',
      hours: 5,
      after: ['first-question'],
      objectives: ['Say what one row of a table stands for', 'Tell percent from percentage points and name the base', 'Choose between mean and median', 'Combine the averages of several groups in the right way'],
      topics: ['Grain of a table', 'Percent and percentage points', 'Mean and median', 'Weighted averages', 'Small groups'],
      terms: {
        'Grain': 'What exactly one row of a table stands for, for example one product line on one receipt.',
        'Percentage point': 'The unit for the difference between two percentages. From 2% to 3% is one percentage point.',
        'Base': 'The number that counts as 100% in a percentage.',
        'Mean': 'The sum of all values divided by how many there are. In daily life it is called the average.',
        'Median': 'The value in the middle when all values are sorted.',
        'Weighted average': 'An average in which large groups count more than small ones.',
        'Outlier': 'A value that lies far away from all the others.',
      },
      lesson: [
        ['What does one row stand for?', [
          'Here is a piece of a sales table. How many orders does it contain? There are three rows, but only two order numbers. One row is a product line on an order. This is called the grain of the table, and you should be able to say it in one sentence before you calculate anything.',
          'The revenue is 2 x 450 + 180 + 450 = 1,530 rupees. Per order that is 1,530 / 2 = 765. If you divide by the three rows instead, you get 510, and every report with the "average order" is a third too low. Nothing in the program will warn you.',
        ], { lang: 'text', code: `
order_id   date         product   quantity   price
1001       2026-03-02   tea              2     450
1001       2026-03-02   sugar            1     180
1002       2026-03-02   tea              1     450
` }],
        ['Percent of what?', [
          'Every percentage has a base. Raise a price of 1,000 by 20% and you get 1,200. Lower it by 20%, and you do not return to 1,000. You get 960, because the second 20% is taken from the larger base.',
          'The other trap is the difference between two percentages. The share of returned parcels goes from 2% to 3%. That is one percentage point more. It is also 50% more returns, since 3 is one and a half times 2. Both sentences are true. So write both numbers: "from 2% to 3% of parcels".',
        ]],
        ['An average can describe nobody', [
          'A shop had seven online orders: 300, 350, 400, 420, 450, 500 and 9,000 rupees. The mean is 11,420 / 7 = 1,631. No customer spent anything close to that. One company order of 9,000 pulls the mean up.',
          'The median is the middle value of the sorted list, here 420. It would stay 420 if the large order were 90,000. Use the median for the typical customer, waiting time or salary. Use the mean when the total matters, because mean times count gives the total back: 1,631 x 7 is the revenue, apart from rounding. When both numbers are far apart, show both and look for the outlier.',
        ]],
        ['Do not take the average of averages', [
          'Branch North has 20 orders with an average of 1,000. Branch South has 180 orders with an average of 400. The average of both is not 700. Go back to the totals: 20 x 1,000 = 20,000 and 180 x 400 = 72,000. Together that is 92,000 for 200 orders, so 460 per order.',
          'The same happens with rates. If one shop converts 10% of its 50 visitors and another 2% of its 5,000 visitors, the joint rate is 105 of 5,050, or 2.1%, and not 6%. The rule is short: add up the top, add up the bottom, and divide only at the end.',
        ], { lang: 'text', code: `
Branch   Orders   Average   Revenue
North        20     1,000    20,000
South       180       400    72,000
Total       200       460    92,000     (not 700)
` }],
        ['Small groups jump', [
          'A new branch reports a return rate of 25%, the highest of all. Then you see that it had four orders, and one came back. With one return less the rate would be 0%. Such a number says almost nothing about the branch.',
          'So show the count next to every rate, for example "25% (1 of 4)". Many teams also set a minimum, such as 30 orders, below which a rate is not shown in a ranking. The limit is a convention and not a law of nature. What matters is that it is fixed before anyone looks at the ranking.',
        ]],
      ],
      example: 'A newspaper wrote that complaints at a bus company had doubled. The number had gone from 3 to 6 in a year with four million passengers.',
      resources: {
        'khan-summarizing': 'Do the parts on mean and median, and on how an outlier moves them. Stop before the standard deviation.',
      },
      exercises: [
        ['Take any receipt or bill with several lines. Write its content as a table with one row per product, then as a table with one row per receipt. Say the grain of each in one sentence.', 'The sum of the amounts is the same in both tables, but the number of rows is not.'],
        ['Write down the amounts of ten recent payments. Calculate the mean and the median by hand. Then add one payment that is twenty times as large as the median and calculate both again.', 'The mean moves a lot. The median moves by one place in the sorted list at most.', 'With an even number of values, the median is the mean of the two in the middle.'],
        ['Find two percentages in a news report or an advertisement. Write down the base of each one, or note that the text does not name it.', 'For each percentage you can say "so many percent of what", or you can show that the base is missing.'],
        ['Class A has 12 pupils with a mean of 74 points, class B has 36 pupils with a mean of 62. Calculate the mean of all pupils.', 'You get 65 points: (888 + 2,232) / 48.'],
      ],
      tools: [],
      otherTools: ['Any spreadsheet program or a pocket calculator'],
      skills: ['Reading tables', 'Percentages', 'Choosing an average'],
      quiz: [
        { q: 'The share of late deliveries falls from 8% to 6%. By how many percent does it fall in relative terms?', n: 25, tol: 0.1, unit: '%', calc: '(8 - 6) / 8 * 100', why: 'The fall is 2 percentage points. Measured against the start of 8%, that is 2 / 8 = 25%.' },
        { q: 'Branch A converts 30 of 200 visitors, branch B 90 of 1,800 visitors. What is the conversion rate of both together, in percent?', n: 6, tol: 0.01, unit: '%', calc: '(30 + 90) / (200 + 1800) * 100', why: '120 of 2,000 visitors is 6%. The simple average of 15% and 5% would be 10%, but B has nine times as many visitors.' },
        { q: 'A table has one row per product line. You want the number of orders. What do you count?', a: ['The different order numbers', 'All rows, because each row belongs to exactly one order', 'The rows of the product that is sold most'], why: 'An order with four products has four rows. Counting rows would count it four times.' },
        { q: 'You report how long customers typically wait for an answer. A few cases took weeks, most took hours. Which number describes the typical case?', a: ['The median', 'The mean, because it uses every single value', 'The highest value, because it is the most serious one'], why: 'A few very long cases pull the mean far away from what most people experience. The median stays in the middle of them.' },
        { q: 'In a list of 60 sales agents, the best and the worst success rate both belong to agents with fewer than ten calls. What do you conclude?', a: ['Rates from so few calls jump by chance', 'New agents are either very talented or not suited for the job at all', 'The list is wrong, because agents with few calls cannot be on top'], why: 'With eight calls, one more success changes the rate by 12.5 points. Extreme places in rankings often belong to the smallest groups.' },
      ],
      projects: ['busy-hours'],
      completion: ['You state the grain of a table before you use it', 'You can explain with your own example why the average of averages is wrong', 'You scored at least 70% in the assessment'],
      bridge: 'You did these calculations by hand with a few rows, and for a few thousand rows you need a sheet that calculates by itself.',
      replaces: ['data-analytics-m1'],
    },
  ],
  projects: [
    {
      key: 'busy-hours', title: 'Find the busiest hours of a small shop', hours: 7,
      problem: 'The owner of a small shop, tea stall or school canteen believes that one more helper is needed "in the afternoon". Nobody has counted. You record real sales for three days, and tell the owner at which hours a second person would help.',
      useCase: 'Staffing by gut feeling is common in small businesses. Large chains do the same count with till data before they write the shift plan.',
      skills: ['Framing a question', 'Collecting data', 'Counting and comparing'], tools: [], otherTools: ['Paper and pencil', 'Any spreadsheet program (optional)'],
      materials: 'One shop whose owner agrees, a watch and ruled paper. Plan three days with two blocks of two hours each, so 12 hours of observation in total. If you cannot stand in a shop, use the time stamps on at least 100 receipts or of 100 mobile payments that the owner shows you.',
      requires: ['first-question', 'read-numbers'],
      steps: [
        ['Agree on the question', 'Ask the owner what will change if you find a clear peak. Write one question that names the number, the hours, the comparison and the decision. Read it to the owner and correct it.'],
        ['Design the record', 'Draw a table with one row per sale and the columns day, time, number of items, amount band (below 200, 200 to 1,000, above 1,000) and queue length. Write the grain above it. Do not note names or descriptions of customers.'],
        ['Test it for 20 minutes', 'Record for 20 minutes and see which column you cannot fill in fast enough. Remove or simplify it. Throw the test rows away.'],
        ['Collect the data', 'Record at least 100 sales in the planned blocks. Note anything unusual, for example rain, a holiday or a power cut, with the time.'],
        ['Count per half hour', 'Make a table with one row per half hour: sales, items, average queue. Divide by the number of days on which you observed this half hour, because some blocks may be missing.'],
        ['Compare and doubt', 'Find the two busiest half hours. Check whether they are the busiest on every day, or only because of one day. State how many sales each figure rests on.'],
        ['Answer the owner', 'Write half a page: the answer in the first sentence, one table, what you do not know, and one suggestion that can be tried for a week. Show it to the owner and note the reaction.'],
      ],
      deliverables: ['The record with 100 or more rows', 'The table per half hour with counts and averages', 'Half a page with the answer and one suggestion', 'The reaction of the owner in two sentences'],
      expected: 'A typical result: 17:30 to 18:30 has 22 sales per half hour with four people waiting, and the time after lunch has 7. The owner can see from which counts each number comes.',
      rubric: [
        ['Question', 20, 'It names number, hours, comparison and decision, and the owner confirmed it'],
        ['Data', 30, 'At least 100 rows with the same grain, gaps and unusual events noted'],
        ['Calculation', 25, 'Rates are divided by the right number of days, and counts stand next to averages'],
        ['Answer', 25, 'The first sentence answers the question, and limits are named honestly'],
      ],
      mistakes: ['Counting only the hours that the owner already suspects. You need quiet hours for the comparison', 'Mixing sales and items. Decide which one makes work for the staff and name it in every table', 'Drawing a conclusion from one busy day. Check each day separately before you add them up'],
      extensions: ['Repeat the count in another week and see whether the same half hours win', 'Estimate how many minutes a customer waits, from the queue length and the time per sale'],
      documentation: 'Keep the paper record, a photo of it, and a note with the dates, the observed blocks and all unusual events.',
      portfolio: 'Show the question, the table per half hour and the answer on one page. Change the name of the shop unless the owner agrees in writing.',
      interview: 'Explain how the first version of the question changed after you had spoken with the owner, and what your data could not show.',
      safety: 'Ask the owner before you start, and tell customers what you do if they ask. Record no names, faces or phone numbers.',
    },
  ],
};
