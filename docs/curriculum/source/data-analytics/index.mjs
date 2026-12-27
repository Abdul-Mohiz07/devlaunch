export default {
  introduction: [
    'Data analysts answer the questions of a business with its own records. How many orders came in on Saturdays, which shop loses customers, did the new offer work? They clean the data, count it carefully, show it clearly and say what to do.',
    'You start with a spreadsheet and one honest question. You end with a decision pack that a manager can act on. The path uses free tools, mainly SQL, a spreadsheet, Python and a dashboard program, and it does not need machine learning.',
  ],
  whoFor: 'Beginners who like numbers and clear answers, office workers who want to work with data, and students who want a first job in business or operations.',
  prerequisites: 'You can use a computer and spreadsheets at a basic level and calculate percentages. Nothing else is assumed.',
  start: 'Begin with "Ask a question that data can answer". If you already use spreadsheets or SQL at work, take the placement check.',
  equipment: 'Any computer with 8 GB of memory. The tools are free: a spreadsheet program, PostgreSQL or SQLite, Python and a free dashboard tool. Power BI Desktop runs on Windows only; Metabase or Superset are free alternatives.',
  careers: [
    { title: 'Junior data analyst', stage: 'entry', does: 'Answers questions from managers with SQL and spreadsheets, builds weekly reports and checks that the numbers are right. Reachable after the Foundation level.', skills: ['SQL', 'Spreadsheets', 'Data cleaning', 'Charts'], tools: ['postgresql', 'python'], interview: ['A report shows twice the usual sales. Which three checks do you run first?', 'What is the difference between WHERE and HAVING?'] },
    { title: 'Business intelligence analyst', stage: 'middle', does: 'Builds dashboards and a shared data model for a company, defines metrics with the departments and keeps the reports reliable. Reachable after the Intermediate level.', skills: ['Data modelling', 'Dashboards', 'Metric definitions', 'SQL'], tools: ['powerbi', 'postgresql'], interview: ['How would you stop two departments from reporting different customer counts?', 'What is a star schema and why do analysts use it?'] },
    { title: 'Senior analyst', stage: 'senior', does: 'Leads analyses that change decisions, designs experiments with the business and trains others in good practice. Reachable after several years and the Expert level.', skills: ['Experiment design', 'Decision memos', 'Data governance', 'Stakeholder work'], tools: ['python', 'powerbi'], interview: ['An A/B test shows a 2% gain but the range includes zero. What do you tell the manager?', 'How do you decide which question to answer first when five teams ask?'] },
  ],
  career: {
    overview: 'Analysts work in shops, banks, hospitals, schools, factories and online businesses. Most start by answering requests with SQL and spreadsheets, then move to dashboards and metrics, and later to experiments and leading others. The work is judged by whether decisions improve, so clear writing counts as much as technique.',
    entryRoutes: ['Start in an operations or office role and take over the reports', 'Build three portfolio analyses on public data and apply for junior analyst posts', 'Move from support or sales into an analyst role in the same company'],
    portfolio: ['A SQL analysis of a public sales or transport data set with the queries shown', 'A dashboard with a clear title and one decision on each page', 'The decision memo of your capstone, written for a manager'],
    certifications: [['ms-powerbi', 'Useful when the target employers use Power BI. Not needed to finish this path.'], ['microsoft-certifications', 'The official list for finding data credentials; exams cost money.']],
  },
  readiness: ['I can write joins, grouping and window functions in SQL from memory', 'I can clean a messy table and keep a record of what I changed', 'I can build a pivot table and a dashboard page with a clear title', 'I define each metric in writing before I report it', 'I show a range next to important numbers', 'I can write a one-page decision memo', 'I know which data may not be shared and why'],
  specializations: ['Business intelligence and data modelling', 'Product and marketing analytics', 'Finance and operations analytics', 'Analytics engineering with dbt'],
};
