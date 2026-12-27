/** The learning content. It ships with the app; what a learner does with it is stored in the database. */
export const LEVELS = ['orientation', 'beginner', 'foundation', 'intermediate', 'advanced', 'expert'] as const;
export type LevelId = (typeof LEVELS)[number];

export type CostStatus = 'free' | 'free_audit' | 'free_paid_certificate' | 'freemium' | 'paid' | 'unverified';

export interface CurriculumResource {
  id: string;
  title: string;
  provider: string;
  url: string;
  type: 'course' | 'video' | 'playlist' | 'documentation' | 'interactive' | 'book' | 'paper' | 'practice';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  /** null when the provider does not state it */
  hours: number | null;
  language: string;
  cost: CostStatus;
  access: string;
  certificate: string;
  prerequisites: string;
  outcome: string;
  /** The day on which this entry was checked */
  checkedOn: string;
  /** page: the page was opened. source: compared with the provider's own public source. listing: the link was found, but the page was not opened yet. */
  checkedVia?: 'page' | 'source' | 'listing';
  /** The public source that was compared */
  source?: string;
}

export interface LessonSection {
  heading: string;
  /** Paragraphs */
  text: string[];
  code?: string;
  /** The language of the code; Python when missing */
  lang?: string;
  /** Exactly what the code prints. Missing when the sample was not run. */
  output?: string;
}

export interface Exercise {
  id: string;
  task: string;
  /** How learners can tell that they got it right */
  check: string;
  hint?: string;
}

export type Question =
  | { id: string; kind: 'choice'; prompt: string; code?: string; lang?: string; options: string[]; answer: number; why: string }
  | { id: string; kind: 'number'; prompt: string; code?: string; lang?: string; answer: number; tolerance: number; unit?: string; why: string };

export interface CurriculumModule {
  id: string;
  title: string;
  /** One sentence: why a learner should care */
  why: string;
  hours: number;
  prerequisites: string[];
  objectives: string[];
  topics: string[];
  /** The words that a beginner has to know after this module */
  terms: { term: string; meaning: string }[];
  lesson: LessonSection[];
  example: string;
  resources: { id: string; use: string }[];
  exercises: Exercise[];
  toolIds: string[];
  /** Software or equipment that is not in the tool catalogue */
  otherTools?: string[];
  skills: string[];
  assessment: Question[];
  projectIds: string[];
  completion: string[];
  /** How this module leads to the next one */
  bridge: string;
  /** Roadmap stages of DevLaunch 1.0 that this module takes over */
  replaces?: string[];
}

export interface CurriculumProject {
  id: string;
  title: string;
  hours: number;
  problem: string;
  useCase: string;
  skills: string[];
  toolIds: string[];
  materials: string;
  /** Modules that give the knowledge for this project */
  requires: string[];
  otherTools?: string[];
  steps: { title: string; detail: string }[];
  deliverables: string[];
  /** What the finished work looks like or shows */
  expected: string;
  rubric: { criterion: string; weight: number; full: string }[];
  mistakes: string[];
  extensions: string[];
  documentation: string;
  portfolio: string;
  interview: string;
  safety?: string;
}

export interface CurriculumLevel {
  id: LevelId;
  goal: string;
  modules: CurriculumModule[];
  projects: CurriculumProject[];
}

export interface CareerRole {
  title: string;
  stage: 'entry' | 'middle' | 'senior';
  does: string;
  skills: string[];
  toolIds: string[];
  interview: string[];
}

export interface CareerGuide {
  overview: string;
  /** Realistic ways in for students and beginners */
  entryRoutes: string[];
  /** What a convincing portfolio contains */
  portfolio: string[];
  certifications: { name: string; issuer: string; url?: string; note: string }[];
}

/** What the build tool did with this content */
export interface ContentChecks {
  date: string;
  codeRun: number;
  codeShown: number;
  calculations: number;
}

/** From nothing to approved. Each step needs the ones before it. */
export const CONTENT_STEPS = ['content_written', 'checks_passed', 'human_review', 'learner_trial'] as const;
export type ContentStep = (typeof CONTENT_STEPS)[number];
export type DisciplineStatus =
  | 'not_started' | 'in_preparation' | 'content_written' | 'awaiting_human_review' | 'awaiting_learner_trial' | 'complete';

export interface Curriculum {
  fieldId: string;
  introduction: string[];
  whoFor: string;
  prerequisites: string;
  start: string;
  equipment: string;
  /** 'compact' is the shorter first edition: fewer and shorter lessons, three questions per module, two projects. Missing: 'full' */
  edition?: 'full' | 'compact';
  levels: CurriculumLevel[];
  careers: CareerRole[];
  career: CareerGuide;
  checks?: ContentChecks;
  readiness: string[];
  specializations: string[];
  /** The first real learner who worked through the finished levels. Passing the automatic checks alone is not enough. */
  learnerTrial?: { learner: string; date: string };
  /** Who reviewed the finished content, for disciplines where mistakes can be unsafe */
  humanReview?: { reviewer: string; date: string };
}

export interface ReminderSettings {
  enabled: boolean;
  inactivityHours: number;
  repeatHours: number;
  snoozeMinutes: number;
  quietStart: string;
  quietEnd: string;
}
