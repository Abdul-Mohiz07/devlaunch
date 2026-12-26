# How to write a discipline

One discipline is one folder with seven files: `index.mjs` and `level-0.mjs` to `level-5.mjs`. The tool `apps/server/content-tools/compile.mjs` turns them into `apps/server/src/curriculum/content/<field-id>.json`, which ships with the app. It runs your code, recalculates your numbers and refuses weak content.

```
node /tmp/pub/apps/server/content-tools/compile.mjs <folder>          # check only
node /tmp/pub/apps/server/content-tools/compile.mjs <folder> --show   # also print what every code sample prints
```

## The reader

A student who starts with no knowledge of the subject, often in Pakistan, India or another place where money for tools is short. English may be the second language. The reader studies alone, without a teacher. Every lesson must be enough to understand the idea and do the exercises without opening another page.

## Quality

- **Teach, do not list.** A lesson explains why something exists, shows how it works on one concrete case with real numbers or code, says what usually goes wrong, and ends with something the reader can use. "X is important and has many uses" teaches nothing.
- **Be specific to this discipline.** Examples, tools, numbers, mistakes and projects come from the daily work of this profession. If a paragraph could stand in another discipline, rewrite it.
- **Be right.** Give only facts that you are sure of. Do not name a year, a study, a price, a law, a standard clause or a statistic unless you are certain. Leave it out when you are not. Never invent a quotation.
- **Worked examples.** In engineering, at least every second lesson contains a calculation with units, step by step. In computing, most lessons contain code. Code prints a result, and the text around it explains that result.
- **Order.** Each module uses only what earlier modules taught. New words are explained at the first use, in plain words.
- **Hard later, easy first.** Orientation and Beginner assume nothing. Advanced and Expert go to a level that a junior professional would respect.

## Style

- Short, plain sentences, 10 to 18 words on average (the tool stops at 19). Active verbs. Address the reader as "you".
- No advertising words, no "crucial", "powerful", "in today's world", "let's". No rhetorical questions in a row. No emoji.
- Almost no dashes inside sentences: write two sentences. Use straight quotes.
- Titles are concrete: "Find out why a page is slow", not "Performance optimization fundamentals".
- Never write a sentence that also stands elsewhere. The tool compares all disciplines.
- British or American spelling, but the same one throughout.

## Size

- Six levels: orientation, beginner, foundation, intermediate, advanced, expert. 22 to 25 modules are the target (20 to 28 allowed), at least 2 per level. A good spread is 2 / 5 / 5 / 5 / 4 / 3.
- A lesson has 4 to 5 sections and 380 to 520 words of text, without counting code. 330 is the minimum.
- 10 or 11 projects, at least one per level, harder from level to level, from a few hours to about 60 hours for the final one. No two projects with the same idea. No toy lists such as "make a calculator".
- 5 questions per module (4 is the minimum) and 3 or 4 exercises.
- 15 to 20 different resources over the whole discipline.

## index.mjs

```js
export default {
  introduction: ['What the field does and why it matters, 2 or 3 sentences.', 'What the learner will do here, honestly.'],
  whoFor: '…', prerequisites: '…', start: 'Begin with "…". If you already have experience, take the placement check.', equipment: 'What computer, free software or hardware is needed, and what it costs at the least.',
  careers: [ // 5 to 7 roles: at least 2 entry, 1 middle, 1 senior
    { title: '…', stage: 'entry', does: 'What the person does all day. When in this path it is reachable.', skills: ['…', '…', '…', '…'], tools: ['git'], interview: ['A real question', 'Another one'] },
  ],
  career: {
    overview: 'A paragraph about how work in this field looks, who hires, and what is hard about getting in. No promises about salaries or jobs.',
    entryRoutes: ['A realistic way in for a student or beginner', '…', '…'],
    portfolio: ['What to show, and which projects of this path prove it', '…', '…'],
    certifications: [['id-from-the-brief', 'When it helps and when it does not']], // only ids from the brief; may be empty
  },
  readiness: ['I can …', /* 8 to 12 honest checks */],
  specializations: ['Name: for whom, and what to learn next.', /* 3 to 6 */],
};
```

## level-N.mjs

```js
export default {
  goal: 'One sentence: what the learner can do after this level.',
  modules: [
    {
      key: 'short-key',                       // unique in the discipline, a-z and dashes, at most 40 characters
      title: 'Values, variables and text',
      why: 'One sentence: why this matters in this job.',
      hours: 5,                               // honest study time with exercises
      after: ['key-of-an-earlier-module'],    // prerequisites, may be empty
      objectives: ['Verb first', 'three or more'],
      topics: ['four', 'or', 'more', 'topics'],
      terms: { 'Word': 'What it means, in one plain sentence.' },   // 4 to 8 words that a beginner must know
      lesson: [
        ['Heading', ['Paragraph.', 'Paragraph.']],
        ['Heading', ['Paragraph that explains the code and what it prints.'], { lang: 'python', code: `
print(1 + 1)
` }],
      ],
      example: 'One or two sentences from real working life.',
      resources: { 'resource-id': 'What to read or do there, in one sentence.' },   // 1 to 3 ids from the brief
      exercises: [['What to do', 'How the learner can tell that it is right', 'Optional hint']],
      tools: ['python'],                      // only ids of the tool catalogue in the brief
      otherTools: ['Name of other software or equipment'],   // optional
      skills: ['two', 'to five skill names'],
      quiz: [
        { q: 'Question?', a: ['The RIGHT answer always comes first', 'wrong but plausible', 'wrong but plausible'], why: 'Why it is right, and why somebody could think otherwise.' },
        { q: 'What does this print?', lang: 'python', code: `print("3" + "4")`, prints: true, a: ['34', '7', 'An error'], why: '…' },   // prints: true makes the tool check the right answer
        { q: 'A resistor of 220 ohm carries 20 mA. What is the voltage?', n: 4.4, tol: 0.05, unit: 'V', calc: '220 * 0.020', why: 'U = R x I = 220 x 0.020 = 4.4 V.' },
      ],
      projects: ['key-of-a-project'],         // may be empty
      completion: ['Something that can be checked', 'You scored at least 70% in the assessment'],
      bridge: 'One sentence: what is still missing after this module, and why the next one follows.',
      replaces: ['old-stage-id'],             // from the brief; every old stage must appear at least once in the discipline
    },
  ],
  projects: [
    {
      key: 'project-key', title: '…', hours: 12,
      problem: 'The situation and the task, in 2 or 3 sentences.', useCase: 'Who needs this in reality.',
      skills: ['…'], tools: ['git'], otherTools: [], materials: 'Exactly what is needed: data, parts, software, and where to get it for free. State numbers such as rows or sizes.',
      requires: ['module-key'],               // the knowledge it needs
      steps: [['Short title', 'What to do, concretely, with sizes, names and limits.']],   // 6 to 9 steps
      deliverables: ['three', 'or', 'more'], expected: 'What the finished work shows or does, so that the learner can compare.',
      rubric: [['Criterion', 30, 'What full marks look like, measurable'] /* 4 or 5 lines, together 100 */],
      mistakes: ['Three or more typical mistakes, and how to notice or repair them'], extensions: ['two or more'],
      documentation: '…', portfolio: 'How to present it', interview: 'How to talk about it',
      safety: 'Only where somebody could be hurt or break a law.',
    },
  ],
};
```

## Code

- `lang` can be python, javascript, typescript, c, cpp, java, go, rust, bash, sql (SQLite), verilog, octave, spice (ngspice): these are run, and what they print is stored. Read it with `--show` and make sure that your text says the same.
- solidity, jsx, tsx, css, json and yaml are checked for mistakes and shown without output. Everything else (kotlin, swift, dart, gdscript, html, dockerfile, hcl, powershell, text …) is only shown, so be extra careful.
- Samples run without internet, for at most 60 seconds, in an empty folder. They create their own data. Fix random seeds. Keep output short, below 15 lines. Keep lines below 90 characters.
- Use `run: false` for code that needs a network, a device, a browser or a large library, and say so in the text.
- Python has numpy, pandas, scipy, scikit-learn, matplotlib, sympy, opencv, torch, torchvision, networkx, simpy, pulp, ortools, pyomo, control, filterpy, cryptography, scapy, flask, fastapi, django, sqlalchemy, duckdb, pytest, hypothesis, spacy, nltk and gensim (without downloaded models or data), pydicom, neurokit2, biopython, cantera, CoolProp, thermo, fluids, pint, Pynite, skyfield, gymnasium, wntr, pymodbus, paho, openpyxl.
- In a JavaScript template string write `\\n` for a line break escape inside the shown code, `\`` for a backtick, and `\${` for `${`. `String.raw` avoids the first problem.

## Questions

- The right answer comes first in `a`; the tool moves it. Give 3 options, sometimes 4.
- Wrong options are plausible mistakes of real beginners, and as long as the right one. The tool stops when the right answer is the longest one in more than 40% of the questions. Aim for 30%.
- Never refer to a position ("the first option", "all of the above").
- Ask for understanding and for decisions in a small situation, not for definitions only. At least a quarter of the questions in engineering, statistics, networking and finance topics are calculations with `n` and `calc`.

## Resources

- Use only ids from the brief. Each brief says how an entry was checked.
- Do not name a chapter, week or lesson number unless the brief lists the contents. "Look for the part on …" is fine.
- Do not claim that something is free, or gives a certificate. The library entry says that.

## Safety

- Work with mains voltage, pressure, chemicals, heights, machines, batteries, structures or people's health: say what can happen, tell the learner to work with low voltage, simulation or models, and to ask a qualified person for the rest. Real structures, medical devices, pressure vessels and installations need a licensed professional.
- Security: only own machines, closed labs and written permission. Teach how attacks work well enough to find, prevent and report them. No working malware, no ready attack chains against real products, no advice for hiding.
- Personal data: invented or public data, with consent.
