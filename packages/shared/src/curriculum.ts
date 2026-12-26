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
  /** The day somebody opened the page and compared it with this entry */
  checkedOn: string;
}

export interface LessonSection {
  heading: string;
  /** Paragraphs */
  text: string[];
  code?: string;
  /** Exactly what the code prints */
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
  | { id: string; kind: 'choice'; prompt: string; code?: string; options: string[]; answer: number; why: string }
  | { id: string; kind: 'number'; prompt: string; code?: string; answer: number; tolerance: number; unit?: string; why: string };

export interface CurriculumModule {
  id: string;
  title: string;
  /** One sentence: why a learner should care */
  why: string;
  hours: number;
  prerequisites: string[];
  objectives: string[];
  topics: string[];
  lesson: LessonSection[];
  example: string;
  resources: { id: string; use: string }[];
  exercises: Exercise[];
  toolIds: string[];
  skills: string[];
  assessment: Question[];
  projectIds: string[];
  completion: string[];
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
  steps: { title: string; detail: string }[];
  deliverables: string[];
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
  does: string;
  skills: string[];
  toolIds: string[];
  interview: string[];
}

export interface Curriculum {
  fieldId: string;
  introduction: string[];
  whoFor: string;
  prerequisites: string;
  start: string;
  equipment: string;
  levels: CurriculumLevel[];
  careers: CareerRole[];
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
