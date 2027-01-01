/**
 * Learning progress: how far a learner is, from one study step up to all disciplines.
 *
 * THE RULES (tested in learningProgress.test.ts)
 *
 * 1. Steps of a module. A module (shown to learners as a lesson) is made of steps, each counted once:
 *    - the lesson text                 1 step, if the module has any lesson text
 *    - each external resource          1 step each ("Learn more": courses, videos, documentation)
 *    - each exercise                   1 step each
 *    - the assessment (quiz)           1 step, if the module has questions
 *    The lesson text and the resources are done when the learner marks them, with one of two reasons that are stored
 *    separately: 'completed' (worked through it) or 'already_know' (skipped, the learner knows it). Both count as done.
 *    The learner does not have to open a link first. An exercise is done when the learner ticks it after checking their
 *    result against its "You are right if" line; there is nothing else to run it with. The assessment is done only when
 *    a graded submission reached PASS_PERCENT: no mark, tick or "already know" can pass it.
 *
 * 2. Module. fraction = done steps / all steps. The module is completed when every step is done, which includes the
 *    passed assessment and every exercise. A module with no steps at all (no content yet) is left out of every total
 *    below instead of counting as 0 % or 100 %.
 *
 * 3. Level. Its units are its countable modules plus, if the level has projects, one unit for "a project scored at
 *    PASS_PERCENT or more" (the level needs one to be achieved). fraction = (sum of module fractions + project unit) /
 *    units.
 *
 * 4. Discipline. The units of all its levels added together: (sum of done units) / (all units). Percentages are never
 *    averaged, so a level with 8 modules weighs more than a level with 3.
 *
 * 5. Overall. The same sum over every discipline the learner has started (a journey, or anything recorded).
 *
 * 6. Percent shown = the fraction rounded down, except that anything started shows at least 1 % and only finished
 *    work shows 100 %. 0 % therefore always means nothing done, and 100 % always means everything done.
 *
 * 7. What is counted comes from the content that ships now. A mark or tick for a step that was removed in an update
 *    is kept in the database but not counted; a step that an update added is simply open. Nothing is double counted:
 *    marks are one row per step (primary key) and ticks are a set.
 */
import type { Curriculum, CurriculumModule } from '@devlaunch/shared';

export const PASS_PERCENT = 70;
export const REASONS = ['completed', 'already_know'] as const;
export type CompletionReason = (typeof REASONS)[number];
export type StepState = 'not_started' | 'in_progress' | 'completed';

export interface Mark {
  reason: CompletionReason;
  markedAt: string;
  /** Counted for a module that had been completed before these steps were tracked */
  carriedOver: boolean;
}

/** What is stored about one module, in a form that does not depend on the database */
export interface ModuleRecord {
  lesson: Mark | null;
  resources: Map<string, Mark>;
  exercises: string[];
  bestScore: number | null;
  attempts: number;
  notes: string;
  earlier: boolean;
  firstVisitedAt: string | null;
  lastVisitedAt: string | null;
  activeSeconds: number;
  /** The latest time something was recorded for this module */
  lastActivityAt: string | null;
}

export const emptyRecord = (): ModuleRecord => ({
  lesson: null, resources: new Map(), exercises: [], bestScore: null, attempts: 0, notes: '', earlier: false,
  firstVisitedAt: null, lastVisitedAt: null, activeSeconds: 0, lastActivityAt: null,
});

export interface Fraction { done: number; total: number }

export interface ModuleBreakdown {
  /** False when the module has no steps at all: it is left out of every total */
  countable: boolean;
  state: StepState;
  completed: boolean;
  steps: Fraction;
  fraction: number;
  percent: number;
  lesson: { exists: boolean; mark: Mark | null };
  resources: { total: number; completed: number; alreadyKnow: number; marks: Record<string, Mark> };
  exercises: Fraction;
  quiz: { exists: boolean; passed: boolean; bestScore: number | null; attempts: number };
  /** The first step that is still open, in the order of the page */
  nextStep: 'lesson' | 'resource' | 'exercise' | 'assessment' | null;
}

/** Rule 6 */
export function percentOf(done: number, total: number): number {
  if (total <= 0 || done <= 0) return 0;
  if (done >= total) return 100;
  return Math.min(99, Math.max(1, Math.floor((done * 100) / total + 1e-9)));
}

/** Rules 1, 2 and 7 */
export function moduleBreakdown(m: CurriculumModule, r: ModuleRecord = emptyRecord()): ModuleBreakdown {
  const hasLesson = m.lesson.length > 0;
  const hasQuiz = m.assessment.length > 0;
  const resourceIds = [...new Set(m.resources.map((x) => x.id))];
  const marks: Record<string, Mark> = {};
  for (const id of resourceIds) {
    const mark = r.resources.get(id);
    if (mark) marks[id] = mark;
  }
  const marked = Object.values(marks);
  const exerciseIds = new Set(m.exercises.map((e) => e.id));
  const exercisesDone = new Set(r.exercises.filter((e) => exerciseIds.has(e))).size;
  const passed = hasQuiz && (r.bestScore ?? 0) >= PASS_PERCENT;
  const lessonDone = hasLesson && r.lesson !== null;

  const total = (hasLesson ? 1 : 0) + resourceIds.length + exerciseIds.size + (hasQuiz ? 1 : 0);
  const done = (lessonDone ? 1 : 0) + marked.length + exercisesDone + (passed ? 1 : 0);
  const completed = total > 0 && done === total;
  const touched = done > 0 || r.attempts > 0 || Boolean(r.notes) || r.earlier || r.lastVisitedAt !== null;
  const nextStep = completed || total === 0
    ? null
    : hasLesson && !lessonDone ? 'lesson'
      : marked.length < resourceIds.length ? 'resource'
        : exercisesDone < exerciseIds.size ? 'exercise'
          : 'assessment';

  return {
    countable: total > 0,
    state: completed ? 'completed' : touched ? 'in_progress' : 'not_started',
    completed,
    steps: { done, total },
    fraction: total ? done / total : 0,
    percent: percentOf(done, total),
    lesson: { exists: hasLesson, mark: hasLesson ? r.lesson : null },
    resources: {
      total: resourceIds.length,
      completed: marked.filter((x) => x.reason === 'completed').length,
      alreadyKnow: marked.filter((x) => x.reason === 'already_know').length,
      marks,
    },
    exercises: { done: exercisesDone, total: exerciseIds.size },
    quiz: { exists: hasQuiz, passed, bestScore: r.bestScore, attempts: r.attempts },
    nextStep,
  };
}

export interface Rollup {
  /** Units: countable modules, plus one for each level that needs a scored project */
  units: Fraction;
  fraction: number;
  percent: number;
  state: StepState;
  modules: Fraction;
  projects: Fraction;
  exercises: Fraction;
  quizzes: Fraction;
  resources: Fraction & { alreadyKnow: number };
  lessons: Fraction & { alreadyKnow: number };
  lastActivityAt: string | null;
  activeSeconds: number;
}

const latest = (a: string | null, b: string | null) => (!a ? b : !b ? a : a > b ? a : b);

/** Adds module breakdowns and project results together (rules 3, 4 and 5). Works for a level, a discipline or all. */
export function rollup(parts: Array<{ modules: Array<{ b: ModuleBreakdown; r: ModuleRecord }>; projectNeeded: boolean; projectDone: boolean }>): Rollup {
  let unitsDone = 0;
  let unitsTotal = 0;
  let anything = false;
  let lastActivityAt: string | null = null;
  let activeSeconds = 0;
  const count = { modules: [0, 0], projects: [0, 0], exercises: [0, 0], quizzes: [0, 0], resources: [0, 0, 0], lessons: [0, 0, 0] };
  for (const part of parts) {
    for (const { b, r } of part.modules) {
      lastActivityAt = latest(lastActivityAt, r.lastActivityAt);
      activeSeconds += r.activeSeconds;
      if (b.state !== 'not_started') anything = true;
      if (!b.countable) continue;
      unitsDone += b.fraction;
      unitsTotal += 1;
      count.modules[0] += b.completed ? 1 : 0;
      count.modules[1] += 1;
      count.exercises[0] += b.exercises.done;
      count.exercises[1] += b.exercises.total;
      if (b.quiz.exists) {
        count.quizzes[0] += b.quiz.passed ? 1 : 0;
        count.quizzes[1] += 1;
      }
      count.resources[0] += b.resources.completed + b.resources.alreadyKnow;
      count.resources[1] += b.resources.total;
      count.resources[2] += b.resources.alreadyKnow;
      if (b.lesson.exists) {
        count.lessons[0] += b.lesson.mark ? 1 : 0;
        count.lessons[1] += 1;
        count.lessons[2] += b.lesson.mark?.reason === 'already_know' ? 1 : 0;
      }
    }
    if (part.projectNeeded) {
      unitsTotal += 1;
      count.projects[1] += 1;
      if (part.projectDone) {
        unitsDone += 1;
        count.projects[0] += 1;
        anything = true;
      }
    }
  }
  // Sums of fractions can be 0.9999999: a unit count that is whole is whole
  const done = Math.abs(unitsDone - Math.round(unitsDone)) < 1e-9 ? Math.round(unitsDone) : unitsDone;
  const complete = unitsTotal > 0 && done === unitsTotal;
  const pair = ([d, t]: number[]) => ({ done: d, total: t });
  return {
    units: { done, total: unitsTotal },
    fraction: unitsTotal ? done / unitsTotal : 0,
    percent: percentOf(done, unitsTotal),
    state: complete ? 'completed' : anything ? 'in_progress' : 'not_started',
    modules: pair(count.modules),
    projects: pair(count.projects),
    exercises: pair(count.exercises),
    quizzes: pair(count.quizzes),
    resources: { ...pair(count.resources), alreadyKnow: count.resources[2] },
    lessons: { ...pair(count.lessons), alreadyKnow: count.lessons[2] },
    lastActivityAt,
    activeSeconds,
  };
}

/** The parts of a curriculum for rollup(), level by level */
export function levelParts(c: Curriculum, records: Map<string, ModuleRecord>, projectScores: Map<string, number>) {
  return c.levels.map((l) => ({
    modules: l.modules.map((m) => {
      const r = records.get(m.id) ?? emptyRecord();
      return { m, r, b: moduleBreakdown(m, r) };
    }),
    projectNeeded: l.projects.length > 0,
    projectDone: l.projects.some((p) => (projectScores.get(p.id) ?? 0) >= PASS_PERCENT),
  }));
}
