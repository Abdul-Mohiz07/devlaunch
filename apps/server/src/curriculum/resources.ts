import type { CurriculumResource } from '@devlaunch/shared';

/** One entry per course or book, shared by the disciplines that use it. Opened and compared on the day in `checkedOn`. */
export const RESOURCES: CurriculumResource[] = [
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
];
export const RESOURCE_MAP = new Map(RESOURCES.map((r) => [r.id, r]));
