import type { Curriculum } from '@devlaunch/shared';
import { orientation } from './level-0.js';
import { beginner } from './level-1.js';

export const dataScience: Curriculum = {
  fieldId: 'data-science',
  introduction: [
    'Data science answers questions with data: how many meals to cook, which patients need a call, why sales fell in March. It joins programming, statistics and knowledge of the subject.',
    'You start here without any experience. You will write Python from the first level on, because every later step is built with it.',
  ],
  whoFor: 'People who like to find out how things really are, and who do not mind checking a result twice.',
  prerequisites: 'School arithmetic, and enough English to read short lessons. No programming.',
  start: 'Begin with "What data science is". If you already write Python functions, take the assessments of the Beginner level first and study only what you miss.',
  equipment: 'Any PC with 8 GB of memory is enough for the first levels. Free cloud notebooks cover the few later steps that need a graphics card.',
  levels: [orientation, beginner],
  careers: [
    {
      title: 'Junior Data Analyst',
      does: 'Answers questions from other teams with SQL, spreadsheets and dashboards, and checks whether the data can be trusted.',
      skills: ['Descriptive statistics', 'Data quality checks', 'Problem definition', 'Documentation'],
      toolIds: ['python', 'powerbi', 'postgresql'],
      interview: ['Which do you report for salaries, the mean or the median, and why?', 'Tell me about a dataset with errors. How did you find them?'],
    },
    {
      title: 'Junior Data Scientist',
      does: 'Prepares data, builds and tests simple models, and explains to non-specialists what a prediction can and cannot do.',
      skills: ['Python basics', 'Functions', 'Basic testing', 'Descriptive statistics', 'Git'],
      toolIds: ['python', 'jupyterlab', 'git'],
      interview: ['How do you check that a calculation is right?', 'Describe a project from the first question to the result.'],
    },
  ],
  readiness: [
    'I can turn a vague wish into a question that data can answer',
    'I can read a messy CSV file and report every row I left out',
    'I can choose between mean and median and defend the choice',
    'I can write a function and test it with cases I solved by hand',
    'My projects are on GitHub with a README that a stranger can follow',
  ],
  specializations: [],
};
