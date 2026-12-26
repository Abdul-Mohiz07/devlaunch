import type { Curriculum, CurriculumLevel } from '@devlaunch/shared';
import { orientation } from './level-0.js';
import { beginner } from './level-1.js';
import { foundation } from './level-2.js';
import { intermediate } from './level-3.js';
import { advanced } from './level-4.js';
import { expert } from './level-5.js';
import { BRIDGES, PROJECT_EXTRA, TERMS } from './extra.js';
import type { AuthoredLevel } from './authored.js';

const complete = (l: AuthoredLevel): CurriculumLevel => ({
  ...l,
  modules: l.modules.map((m) => ({ ...m, bridge: BRIDGES[m.id], terms: Object.entries(TERMS[m.id]).map(([term, meaning]) => ({ term, meaning })) })),
  projects: l.projects.map((p) => ({ ...p, ...PROJECT_EXTRA[p.id] })),
});

export const dataScience: Curriculum = {
  fieldId: 'data-science',
  introduction: [
    'Data science answers questions with data: how many meals to cook, which patients need a call, why sales fell in March. It joins programming, statistics and knowledge of the subject.',
    'You start here without any experience. You will write Python from the first level on, because every later step is built with it.',
  ],
  whoFor: 'People who like to find out how things really are, and who do not mind checking a result twice.',
  prerequisites: 'School arithmetic, and enough English to read short lessons. No programming.',
  start: 'Begin with "What data science is". If you already have experience, take the placement check, which suggests the level to start with.',
  equipment: 'Any PC with 8 GB of memory is enough for the first levels. Free cloud notebooks cover the few later steps that need a graphics card.',
  levels: [orientation, beginner, foundation, intermediate, advanced, expert].map(complete),
  careers: [
    {
      title: 'Junior Data Analyst',
      stage: 'entry',
      does: 'Answers questions from other teams with SQL, spreadsheets and dashboards, and checks whether the data can be trusted. Reachable after the Foundation level.',
      skills: ['SQL', 'pandas', 'Data visualization', 'Descriptive statistics', 'Data quality checks'],
      toolIds: ['python', 'powerbi', 'postgresql'],
      interview: ['Which do you report for salaries, the mean or the median, and why?', 'A join suddenly doubles the revenue. How do you find the reason?'],
    },
    {
      title: 'Data Scientist',
      stage: 'middle',
      does: 'Prepares data, builds and tests models, plans experiments, and explains to non-specialists what a prediction can and cannot do. Reachable after the Advanced level.',
      skills: ['Model evaluation', 'Preventing data leakage', 'Experiment design', 'Tree-based models', 'Statistical inference', 'Git'],
      toolIds: ['python', 'jupyterlab', 'git'],
      interview: ['Your model has 99% accuracy. Why might it still be useless?', 'An experiment looks significant after three of fourteen days. What do you do?'],
    },
    {
      title: 'Research or Reporting Assistant',
      stage: 'entry',
      does: 'Cleans survey or operations data, keeps tables up to date and prepares charts for a team in a university, hospital, public office or charity. Reachable after the Foundation level.',
      skills: ['Data cleaning', 'pandas', 'Data visualization', 'Documentation'],
      toolIds: ['python', 'jupyterlab', 'git'],
      interview: ['Show me how you would record every change to a raw file.', 'Two tables disagree about the number of patients. What do you do first?'],
    },
    {
      title: 'Lead Data Scientist',
      stage: 'senior',
      does: 'Chooses which questions a team works on, reviews methods, answers for models in use and explains risks to management. This needs several years of finished projects beyond this path.',
      skills: ['Decision making under uncertainty', 'Experiment design', 'Model evaluation', 'Fairness checks', 'Communication'],
      toolIds: ['git', 'jupyterlab'],
      interview: ['Tell us about a project that you stopped, and why.', 'How do you decide whether a problem needs a model at all?'],
    },
    {
      title: 'Machine Learning Engineer, first steps',
      stage: 'middle',
      does: 'Turns models into services that run every day, are tested and watched. This path covers the basics; the Machine Learning discipline goes further.',
      skills: ['Model serving', 'Monitoring', 'Continuous integration', 'Data tests', 'Reproducible projects'],
      toolIds: ['python', 'docker-desktop', 'git'],
      interview: ['How do you notice that a model is getting worse before the true results arrive?', 'Predictions in the service differ from the notebook. Where do you look first?'],
    },
  ],
  career: {
    overview: 'Data scientists work in banks, shops, hospitals, factories, public offices and software companies. Much of the week goes into understanding the question and repairing data, and less than most people expect goes into models. Many employers hire beginners as analysts first, because trust in data work grows with finished projects. Titles differ from company to company, so read the tasks in an advertisement and not only its headline.',
    entryRoutes: [
      'Start as a data or reporting analyst after the Foundation level, and take on forecasts and models inside that job.',
      'Use a degree in another subject: a nurse, an accountant or an engineer who can analyse data brings knowledge that is hard to replace.',
      'Do one real project for a shop, a charity or a lecturer near you, and ask for permission to show it.',
      'Look for internships and thesis topics with companies while you study, because they lead to first jobs more often than online applications.',
    ],
    portfolio: [
      'Three finished projects are enough: one with messy data, one with an honest prediction and one that somebody really used.',
      'Begin each README with the question, the answer and one chart. Put the method after that.',
      'Show a result that failed and what you learned from it. This is rare, and interviewers remember it.',
      'Leave out course exercises that thousands of others have in the same form.',
    ],
    certifications: [],
  },
  readiness: [
    'I can turn a vague wish into a question that data can answer',
    'I can read a messy file and report every row that I left out',
    'I can join tables and prove that no row was lost or counted twice',
    'I can write a SQL query with a join and a window function on a whiteboard',
    'I can explain a confidence interval and a p-value without a wrong promise',
    'I compare every model with a baseline, and I can show that nothing leaked',
    'I can choose a measure from the cost of the mistakes',
    'I have checked a model for each group of people that it affects',
    'A stranger has run one of my projects with only the README',
    'I have three finished projects online, and I know their weak points',
    'I can explain my best project in two minutes to somebody without technical knowledge',
  ],
  specializations: [
    'Experiments and causes: for product teams, public health and economics. Continue with the second half of Causal Inference for the Brave and True.',
    'Forecasting and operations: for trade, energy and logistics. Continue with chapters 9 to 13 of Forecasting: Principles and Practice.',
    'Machine learning: for prediction products. Continue with the Machine Learning discipline.',
    'Images or language: continue with Deep Learning, Computer Vision or Natural Language Processing.',
    'Data platforms: for people who prefer building the systems. Continue with Data Engineering.',
  ],
};
