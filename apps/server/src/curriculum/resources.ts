import fs from 'node:fs';
import type { CurriculumResource } from '@devlaunch/shared';

/** One entry per course or book, shared by the disciplines that use it. These pages were opened on the day in `checkedOn`. */
const OPENED: CurriculumResource[] = [
  {
    id: 'openstax-data-science', title: 'Principles of Data Science', provider: 'OpenStax, Rice University',
    url: 'https://openstax.org/books/principles-data-science/pages/1-introduction',
    type: 'book', difficulty: 'beginner', hours: null, language: 'English', cost: 'free',
    access: 'Free to read online, no account needed (CC BY-NC-SA)', certificate: 'None',
    prerequisites: 'None for chapter 1', outcome: 'Know what data science is, how a project runs and where Python fits in', checkedOn: '2026-12-26',
  },
  {
    id: 'cs50p', title: "CS50's Introduction to Programming with Python", provider: 'Harvard University, David J. Malan',
    url: 'https://cs50.harvard.edu/python',
    type: 'course', difficulty: 'beginner', hours: null, language: 'English', cost: 'free',
    access: 'All ten weeks are free. Submitting work for feedback needs a free edX account', certificate: 'A CS50 certificate is listed on the course site; the verified edX certificate costs money',
    prerequisites: 'None', outcome: 'Read, write, test and debug Python programs', checkedOn: '2026-12-26',
  },
  {
    id: 'kaggle-python', title: 'Python', provider: 'Kaggle Learn, Colin Morris',
    url: 'https://www.kaggle.com/learn/python',
    type: 'interactive', difficulty: 'beginner', hours: 5, language: 'English', cost: 'free',
    access: 'Free, runs in the browser. Exercises need a free account', certificate: 'Free certificate from Kaggle',
    prerequisites: 'Kaggle suggests its Intro to Programming course first', outcome: 'Use the parts of Python that data work needs most', checkedOn: '2026-12-26',
  },
  {
    id: 'python-tutorial', title: 'The Python Tutorial', provider: 'Python Software Foundation',
    url: 'https://docs.python.org/3/tutorial/',
    type: 'documentation', difficulty: 'intermediate', hours: null, language: 'English and 16 others', cost: 'free',
    access: 'Free, no account needed', certificate: 'None',
    prerequisites: 'Some programming: the page itself says it is not for people new to programming', outcome: 'Look up how a Python feature really works', checkedOn: '2026-12-26',
  },
  {
    id: 'mckinney-pandas', title: 'Python for Data Analysis, 3rd edition', provider: 'Wes McKinney, creator of pandas',
    url: 'https://wesmckinney.com/book/',
    type: 'book', difficulty: 'intermediate', hours: null, language: 'English', cost: 'free',
    access: 'Free to read online; print and e-book editions are paid', certificate: 'None',
    prerequisites: 'Basic Python helps; chapters 2 and 3 review it', outcome: 'Load, clean, combine and summarize data with pandas', checkedOn: '2026-12-26',
  },
  {
    id: 'pro-git', title: 'Pro Git, 2nd edition', provider: 'Scott Chacon and Ben Straub',
    url: 'https://git-scm.com/book/en/v2',
    type: 'book', difficulty: 'beginner', hours: null, language: 'English', cost: 'free',
    access: 'Free to read online or download; print copies are paid', certificate: 'None',
    prerequisites: 'Basic use of a terminal', outcome: 'Record, inspect and share the history of a project', checkedOn: '2026-12-26',
  },
  {
    id: 'khan-summarizing', title: 'Summarizing quantitative data', provider: 'Khan Academy',
    url: 'https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data',
    type: 'interactive', difficulty: 'beginner', hours: null, language: 'English', cost: 'free',
    access: 'Free. A free account saves your progress', certificate: 'None',
    prerequisites: 'Arithmetic', outcome: 'Calculate and choose between mean, median, range and standard deviation', checkedOn: '2026-12-26',
  },
  {
    id: 'wilke-dataviz', title: 'Fundamentals of Data Visualization', provider: 'Claus O. Wilke',
    url: 'https://clauswilke.com/dataviz/',
    type: 'book', difficulty: 'beginner', hours: null, language: 'English', cost: 'free',
    access: 'The author manuscript is online without an account (CC BY-NC-ND); print and e-book editions are paid', certificate: 'None',
    prerequisites: 'None. It contains no code', outcome: 'Choose, design and criticize charts', checkedOn: '2026-12-26',
  },
  {
    id: 'postgres-tutorial', title: 'PostgreSQL Tutorial', provider: 'PostgreSQL Global Development Group',
    url: 'https://www.postgresql.org/docs/current/tutorial.html',
    type: 'documentation', difficulty: 'beginner', hours: null, language: 'English', cost: 'free',
    access: 'Free, no account needed', certificate: 'None',
    prerequisites: 'Basic use of a terminal', outcome: 'Create tables and write queries with joins and window functions', checkedOn: '2026-12-26',
  },
  {
    id: 'openintro-stats', title: 'OpenIntro Statistics', provider: 'OpenIntro',
    url: 'https://www.openintro.org/book/os/',
    type: 'book', difficulty: 'beginner', hours: null, language: 'English, Japanese and Uzbek; parts in Chinese and Vietnamese', cost: 'free',
    access: 'Free PDF, where the optional contribution can be set to 0; videos for most chapters; print copies are paid', certificate: 'None',
    prerequisites: 'School mathematics', outcome: 'Understand probability, intervals, tests and regression', checkedOn: '2026-12-26',
  },
  {
    id: 'causal-brave', title: 'Causal Inference for The Brave and True', provider: 'Matheus Facure Alves',
    url: 'https://matheusfacure.github.io/python-causality-handbook/landing-page.html',
    type: 'book', difficulty: 'advanced', hours: null, language: 'English', cost: 'free',
    access: 'Free to read online, no account needed; donations are optional', certificate: 'None',
    prerequisites: 'Python, probability and regression', outcome: 'Tell causes from coincidences and measure effects', checkedOn: '2026-12-26',
  },
  {
    id: 'islp', title: 'An Introduction to Statistical Learning with Applications in Python', provider: 'James, Witten, Hastie, Tibshirani and Taylor',
    url: 'https://www.statlearning.com/',
    type: 'book', difficulty: 'intermediate', hours: null, language: 'English', cost: 'free',
    access: 'PDF for download on the site of the authors; print copies are paid', certificate: 'None',
    prerequisites: 'Basic statistics and some Python', outcome: 'Understand the most important prediction methods and their limits', checkedOn: '2026-12-26',
  },
  {
    id: 'sklearn-mooc', title: 'Machine learning in Python with scikit-learn', provider: 'Inria and the scikit-learn developers',
    url: 'https://inria.github.io/scikit-learn-mooc/',
    type: 'course', difficulty: 'intermediate', hours: null, language: 'English', cost: 'free',
    access: 'Free, with notebooks (CC BY). The quizzes need the version on FUN MOOC', certificate: 'The page links to a separate official certification; its price is not stated there',
    prerequisites: 'Basic Python; some NumPy, pandas and Matplotlib is recommended', outcome: 'Build, tune and evaluate models with scikit-learn', checkedOn: '2026-12-26',
  },
  {
    id: 'sklearn-pitfalls', title: 'Common pitfalls and recommended practices', provider: 'scikit-learn developers',
    url: 'https://scikit-learn.org/stable/common_pitfalls.html',
    type: 'documentation', difficulty: 'intermediate', hours: null, language: 'English', cost: 'free',
    access: 'Free, no account needed', certificate: 'None',
    prerequisites: 'First steps with scikit-learn', outcome: 'Avoid leakage and inconsistent preparation', checkedOn: '2026-12-26',
  },
  {
    id: 'sklearn-clustering', title: 'Clustering', provider: 'scikit-learn developers',
    url: 'https://scikit-learn.org/stable/modules/clustering.html',
    type: 'documentation', difficulty: 'intermediate', hours: null, language: 'English', cost: 'free',
    access: 'Free, no account needed', certificate: 'None',
    prerequisites: 'First steps with scikit-learn', outcome: 'Compare methods for grouping data', checkedOn: '2026-12-26',
  },
  {
    id: 'fpp-python', title: 'Forecasting: Principles and Practice, the Pythonic Way', provider: 'Hyndman, Athanasopoulos and others',
    url: 'https://otexts.com/fpppy/',
    type: 'book', difficulty: 'intermediate', hours: null, language: 'English', cost: 'free',
    access: 'Free to read online; print copies are paid', certificate: 'None',
    prerequisites: 'Python and basic statistics', outcome: 'Build, test and explain forecasts', checkedOn: '2026-12-26',
  },
  {
    id: 'pytorch-basics', title: 'Learn the Basics', provider: 'PyTorch',
    url: 'https://docs.pytorch.org/tutorials/beginner/basics/intro.html',
    type: 'documentation', difficulty: 'intermediate', hours: null, language: 'English', cost: 'free',
    access: 'Free, no account needed', certificate: 'None',
    prerequisites: 'Python and the basic ideas of machine learning', outcome: 'Train, test and save a small neural network', checkedOn: '2026-12-26',
  },
  {
    id: 'molnar-iml', title: 'Interpretable Machine Learning, 3rd edition', provider: 'Christoph Molnar',
    url: 'https://christophm.github.io/interpretable-ml-book/',
    type: 'book', difficulty: 'advanced', hours: null, language: 'English', cost: 'free',
    access: 'Free to read online (CC BY-NC-SA); print and e-book editions are paid', certificate: 'None',
    prerequisites: 'Experience with training models', outcome: 'Explain models and know the weaknesses of each method', checkedOn: '2026-12-26',
  },
  {
    id: 'turing-way', title: 'The Turing Way: Guide for Reproducible Research', provider: 'The Turing Way Community',
    url: 'https://book.the-turing-way.org/reproducible-research',
    type: 'book', difficulty: 'intermediate', hours: null, language: 'English', cost: 'free',
    access: 'Free to read online, no account needed (CC BY)', certificate: 'None',
    prerequisites: 'Git and some experience with data projects', outcome: 'Organize projects that others can run and check', checkedOn: '2026-12-26',
  },
  {
    id: 'fastapi-tutorial', title: 'FastAPI Tutorial', provider: 'FastAPI',
    url: 'https://fastapi.tiangolo.com/tutorial/',
    type: 'documentation', difficulty: 'intermediate', hours: null, language: 'English', cost: 'free',
    access: 'Free, no account needed', certificate: 'None',
    prerequisites: 'Python functions', outcome: 'Offer a Python function as a web service with checked inputs', checkedOn: '2026-12-26',
  },
];

/** The larger part of the library is a data file. Each entry says how it was checked. */
const file = new URL('./content/resources.json', import.meta.url);
export const RESOURCES: CurriculumResource[] = [
  ...OPENED.map((r) => ({ ...r, checkedVia: 'page' as const })),
  ...(JSON.parse(fs.readFileSync(file, 'utf8')) as CurriculumResource[]),
];
export const RESOURCE_MAP = new Map(RESOURCES.map((r) => [r.id, r]));
