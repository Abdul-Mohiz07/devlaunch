import type { CurriculumLevel } from '@devlaunch/shared';

export const orientation: CurriculumLevel = {
  id: 'orientation',
  goal: 'Know what data scientists really do, decide whether you want to do it, and have a computer that is ready for the first line of code.',
  modules: [
    {
      id: 'ds-0-what-is-data-science',
      title: 'What data science is',
      why: 'Knowing the whole job first makes it clear why you will learn Python, statistics and SQL later.',
      hours: 2,
      prerequisites: [],
      objectives: [
        'Describe the five steps of a data project in your own words',
        'Tell a data question from a vague wish',
        'Say how a data scientist, a data analyst and a data engineer differ',
      ],
      topics: ['The data project cycle', 'Good questions', 'Roles in a data team', 'What data cannot tell you'],
      lesson: [
        {
          heading: 'Answering questions with evidence',
          text: [
            'Data science means answering a question with data, and being honest about how sure the answer is. The tools change every few years. That idea does not.',
            'Imagine a college canteen that throws away food every day. Somebody could guess how much to cook. A data scientist would collect the sales of the past months, look at what changes them, such as weekdays, exams and rain, and predict how many meals tomorrow needs. Then they would check how wrong that prediction usually is.',
          ],
        },
        {
          heading: 'The five steps',
          text: [
            'Almost every project follows the same cycle. First, define the problem: what decision will the answer change? Second, collect data. Third, prepare it, because real data has gaps, typing errors and duplicates. Fourth, analyse it, with simple summaries first and models only when they help. Fifth, report the result to the person who has to decide.',
            'It is a cycle, not a line. Analysis often shows that the question was wrong or that data is missing, and you go back. Beginners are usually surprised by how much of the time goes into preparing data.',
          ],
        },
        {
          heading: 'Questions that data can answer',
          text: [
            '"How can we make the canteen better?" is a wish. "On which weekdays do we sell fewer than 80 meals?" is a question: you know which data you need and what an answer looks like. A useful test is to imagine the finished answer. If you cannot picture the table, the chart or the number, the question is still too vague.',
          ],
        },
        {
          heading: 'Who does what',
          text: [
            'A data analyst explains what has happened, often with SQL and dashboards. A data scientist also predicts what will probably happen and tests ideas with experiments and models. A data engineer builds the systems that deliver clean data to both. In a small company, one person may do all three.',
            'Data has limits. It describes the people and moments that were recorded, not everybody. If the canteen only records card payments, everyone who pays cash is invisible. Asking who is missing from the data is part of the job.',
          ],
        },
      ],
      example: 'A bus company compared ticket times with its timetable and found that one route was late only on market days. It moved one bus instead of buying another.',
      resources: [
        { id: 'openstax-data-science', use: 'Read sections 1.1 and 1.2 for the project cycle and examples from many fields.' },
      ],
      exercises: [
        { id: 'ds-0-1-e1', task: 'Write down three things you are curious about in your daily life, such as sleep, spending or football. Turn each one into a question that data can answer.', check: 'For every question you can name the exact columns of a table that would answer it.' },
        { id: 'ds-0-1-e2', task: 'Choose one of your questions and write one sentence for each of the five steps.', check: 'The first sentence names a decision that the answer would change.', hint: 'Start with "If I knew this, I would ...".' },
        { id: 'ds-0-1-e3', task: 'For the same question, list two groups of people or moments that your data would miss.', check: 'You can say in which direction each gap would push your answer.' },
      ],
      toolIds: [],
      skills: ['Problem definition', 'Critical thinking about data'],
      assessment: [
        { id: 'ds-0-1-q1', kind: 'choice', prompt: 'Which of these is a question that data can answer?', options: ['How do we become a better shop?', 'Which three products were returned most often in May?', 'Are our customers happy, and what do they think of our shop?'], answer: 1, why: 'It names what to count and for which period. The other two do not say what an answer would look like.' },
        { id: 'ds-0-1-q2', kind: 'choice', prompt: 'You find that 15% of the ages in a survey are empty. Which step are you in?', options: ['Defining the problem', 'Preparing the data', 'Reporting the result'], answer: 1, why: 'Finding and handling gaps belongs to preparing the data. It must happen before you trust any average.' },
        { id: 'ds-0-1-q3', kind: 'choice', prompt: 'A gym surveys the members who are training on a Monday morning. What is the main problem?', options: ['The sample misses people who train at other times', 'Surveys are never useful', 'Mondays always have more visitors than all other days together'], answer: 0, why: 'People with a normal working day are rarely there on a Monday morning, so the answers do not describe all members.' },
        { id: 'ds-0-1-q4', kind: 'choice', prompt: 'Who mainly builds the systems that deliver clean data every day?', options: ['Data analyst', 'Data scientist', 'Data engineer'], answer: 2, why: 'Data engineers build and run the pipelines. Analysts and scientists use the data that arrives.' },
        { id: 'ds-0-1-q5', kind: 'choice', prompt: 'Your analysis shows that the original question was the wrong one. What now?', options: ['Report the answer anyway', 'Go back, change the question and continue', 'Choose a more complicated model for the same question'], answer: 1, why: 'A data project is a cycle. Going back early is cheaper than a precise answer to the wrong question.' },
      ],
      projectIds: ['ds-p0-question-brief'],
      completion: ['All three exercises are done', 'You scored at least 70% in the assessment'],
    },
    {
      id: 'ds-0-setup',
      title: 'Set up your computer',
      why: 'A small, tidy setup saves you hours of confusing errors in the months that follow.',
      hours: 2,
      prerequisites: ['ds-0-what-is-data-science'],
      objectives: [
        'Install Python and Visual Studio Code and check that both work',
        'Run a Python file from the terminal',
        'Explain what a virtual environment protects you from',
      ],
      topics: ['Python and the editor', 'The terminal', 'Folders and files', 'Virtual environments'],
      lesson: [
        {
          heading: 'Two programs and one habit',
          text: [
            'You need Python, which runs your programs, and an editor, in which you write them. This course uses Visual Studio Code. You can install both from this page: DevLaunch shows you the exact command and waits for your approval.',
            'The habit is one folder per project. Keep the program, its data and its notes together, and avoid spaces in folder names. "Where did I save that file?" is the most common beginner problem, and it is easy to prevent.',
          ],
        },
        {
          heading: 'Your first program',
          text: [
            'Create a folder named hello, open it in Visual Studio Code, and create a file named hello.py with the two lines below. Then open the terminal inside the editor and type: python hello.py',
          ],
          code: 'print("Hello, data")\nprint(2 + 3)',
          output: 'Hello, data\n5',
        },
        {
          heading: 'When it does not work',
          text: [
            'If Windows says that python is not recognized, the terminal was probably open before the installation finished. Close it and open a new one. If the Microsoft Store opens instead, run the Environment Doctor in DevLaunch, which explains how to turn that shortcut off.',
            'If Python says that it cannot open the file, the terminal is in a different folder. Type dir to see which files are there. The name you typed must be in that list.',
          ],
        },
        {
          heading: 'One environment per project',
          text: [
            'Later you will add packages, such as pandas. Two projects can need different versions of the same package. A virtual environment is a private set of packages inside one project folder, so projects cannot break each other.',
            'In the project folder, type python -m venv .venv to create it, and .venv\\Scripts\\activate to switch it on. The terminal then shows (.venv) at the start of the line.',
          ],
        },
      ],
      example: 'A student could not repeat her own results from the previous month, because an update had changed a package. With an environment for each project, the old version would still have been there.',
      resources: [
        { id: 'openstax-data-science', use: 'Section 1.5 shows other ways to run Python, including in the browser.' },
        { id: 'pro-git', use: 'Section 1.4 is a short introduction to the command line.' },
      ],
      exercises: [
        { id: 'ds-0-2-e1', task: 'Install Python and Visual Studio Code, then type python --version in a new terminal.', check: 'It prints Python 3 and a version number.' },
        { id: 'ds-0-2-e2', task: 'Create and run hello.py. Then change it so that it prints your name and the sum of three numbers.', check: 'The output has exactly the two lines you expected.' },
        { id: 'ds-0-2-e3', task: 'Create a virtual environment in your project folder and switch it on.', check: 'The terminal line starts with (.venv).', hint: 'If activation is blocked, use the Command Prompt instead of PowerShell.' },
      ],
      toolIds: ['python', 'vscode'],
      skills: ['Python setup', 'Command line basics'],
      assessment: [
        { id: 'ds-0-2-q1', kind: 'choice', prompt: 'What does a virtual environment do?', options: ['It makes Python run faster', 'It keeps the packages of one project separate from other projects', 'It protects the PC from viruses that hide in downloaded Python packages'], answer: 1, why: 'Each environment has its own packages, so changing one project cannot break another.' },
        { id: 'ds-0-2-q2', kind: 'choice', prompt: 'The terminal says: can\'t open file \'hello.py\'. What do you check first?', options: ['Whether the terminal is in the folder that holds hello.py', 'Whether a newer version of Python has been published since', 'Whether the PC has enough memory'], answer: 0, why: 'Python started, but the file is not in the current folder. Type dir to see what is there.' },
        { id: 'ds-0-2-q3', kind: 'choice', prompt: 'Right after installing Python, an open terminal does not know the command python. What helps?', options: ['Installing Python again', 'Deleting the project and starting again from zero', 'Closing the terminal and opening a new one'], answer: 2, why: 'A terminal reads the list of program folders when it opens, so an old one does not know about a new installation.' },
        { id: 'ds-0-2-q4', kind: 'number', prompt: 'What number does this program print?', code: 'print(10 - 2 * 3)', answer: 4, tolerance: 0, why: 'Multiplication comes before subtraction: 2 * 3 is 6, and 10 - 6 is 4.' },
      ],
      projectIds: [],
      completion: ['hello.py runs on your computer', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      id: 'ds-p0-question-brief',
      title: 'A one-page data question brief',
      hours: 3,
      problem: 'Many data projects fail before any analysis starts, because nobody agreed on the question. Write a one-page brief for a real problem around you, so clearly that somebody else could begin the work.',
      useCase: 'Data teams write such a brief, often called a project charter, before they spend money on a project.',
      skills: ['Problem definition', 'Clear writing'],
      toolIds: [],
      materials: 'A problem you know well: your college, a family business, a sports club or your own habits. No dataset is needed.',
      steps: [
        { title: 'Choose a problem', detail: 'Pick something where a person makes a decision again and again, such as how much to order or when to open.' },
        { title: 'Talk to that person', detail: 'Ask how they decide today and what a wrong decision costs them. Write down their words.' },
        { title: 'Write the question', detail: 'One sentence that names what to measure, for whom and for which period.' },
        { title: 'Describe the data', detail: 'List the columns you would need, where each could come from and who is missing from it.' },
        { title: 'Sketch the answer', detail: 'Draw the table or chart you hope to deliver, with invented numbers marked as invented.' },
        { title: 'Check and shorten', detail: 'Give the page to somebody else. If they ask what the project is for, rewrite the first sentence.' },
      ],
      deliverables: ['A one-page brief as a document or PDF', 'A sketch of the expected answer'],
      rubric: [
        { criterion: 'The question', weight: 35, full: 'Measurable, and tied to a named decision' },
        { criterion: 'The data', weight: 30, full: 'Every column has a realistic source' },
        { criterion: 'Honesty about limits', weight: 20, full: 'Names who or what is missing and why it matters' },
        { criterion: 'Clarity', weight: 15, full: 'A stranger understands it without asking' },
      ],
      mistakes: ['Starting with a method, such as "I want to use AI", instead of a decision', 'Asking three questions at once', 'Planning with data that nobody records'],
      extensions: ['Write a second brief for the same problem from the customer\'s point of view', 'Estimate how many records you would need and how long collecting them would take'],
      documentation: 'Use the headings Decision, Question, Data, Limits and Expected answer.',
      portfolio: 'Keep it. When you finish a later project on this topic, showing the brief next to the result proves that you can plan as well as code.',
      interview: 'Explain which version of the question you started with, what the person told you, and how that changed it.',
    },
  ],
};
