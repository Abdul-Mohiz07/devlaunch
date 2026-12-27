export default {
  introduction: [
    'Software engineers build programs that others depend on and keep them working for years. The craft covers clear code, tests, teamwork with version control, design, and the habits that keep a system reliable as it grows.',
    'You begin by writing and running small programs. You end by designing a service, testing it, shipping it through a pipeline and running it against a reliability target. Samples use Python, with some Java and TypeScript ideas, and all tools are free.',
  ],
  whoFor: 'Beginners who want a professional route into programming, self-taught programmers who want to fill gaps in design and testing, and students who want practice beyond coursework.',
  prerequisites: 'You can use a computer and type commands in a terminal. No earlier programming is needed; the first lessons start from the first program.',
  start: 'Begin with "First look at a program". If you already program, take the placement check and skip what you know.',
  equipment: 'Any computer with 8 GB of memory. Python, Git, VS Code and Docker Desktop are free. Docker needs a 64-bit system with virtualization enabled.',
  careers: [
    { title: 'Junior software engineer', stage: 'entry', does: 'Implements small features and fixes bugs in an existing code base, writes tests and takes part in code review. Reachable after the Intermediate level.', skills: ['A programming language', 'Git', 'Testing', 'Reading code'], tools: ['python', 'git', 'vscode'], interview: ['Explain the difference between a list and a set and when you use each.', 'How would you test a function that computes a discount?'] },
    { title: 'Backend developer', stage: 'entry', does: 'Builds the APIs and databases behind apps, keeps them secure and watches their performance. Reachable after the Advanced level.', skills: ['HTTP APIs', 'SQL', 'Authentication', 'Pipelines'], tools: ['postgresql', 'docker-desktop'], interview: ['What happens between typing a URL and seeing the response?', 'How do you avoid SQL injection?'] },
    { title: 'Software engineer', stage: 'middle', does: 'Owns features from design to operation, writes design documents and mentors newer colleagues. Reachable with the Expert level and some years of practice.', skills: ['Design documents', 'Reliability', 'Refactoring', 'Estimation'], tools: ['git', 'docker-desktop'], interview: ['Describe a design you changed after review and why.', 'How do you decide whether to refactor or rewrite?'] },
    { title: 'Technical lead', stage: 'senior', does: 'Guides the technical direction of a team, sets quality standards and balances features against debt. Usually reachable after many years.', skills: ['Architecture', 'Technical leadership', 'Risk management'], tools: ['git'], interview: ['How do you get a team to adopt a practice without being their manager?', 'How do you decide what technical debt to pay?'] },
  ],
  career: {
    overview: 'Almost every industry employs software engineers: banks, shops, hospitals, factories, games and public services. Entry roles stress writing and testing code with guidance. Later roles add design, operation and leading others. Employers look at what you have built and how you explain it, more than at certificates.',
    entryRoutes: ['Contribute to an open-source project with small fixes and tests', 'Build two or three projects with tests and a pipeline and publish them', 'Start in support, testing or IT and move into development in the same company', 'Take an internship or apprenticeship'],
    portfolio: ['A command-line tool with tests that others can install', 'An API with a database, authentication and a pipeline', 'The capstone service with its design document, SLO and postmortem'],
    certifications: [['istqb-certifications', 'Useful for testing roles. Optional for development roles; exams cost money.']],
  },
  readiness: ['I can write, run and debug programs in one language without help', 'I can use Git branches, pull requests and resolve a merge conflict', 'I write tests first for new behaviour and run them on every change', 'I can explain the time cost of common data structures and sorting', 'I can build an API with a database and protect it against common attacks', 'I can set up a pipeline that tests and builds on every push', 'I can write a two-page design document and defend it in review'],
  specializations: ['Backend and cloud services', 'Security engineering', 'Site reliability engineering', 'Embedded and systems programming'],
};
