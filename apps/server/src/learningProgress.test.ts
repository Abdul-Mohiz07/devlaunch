import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import type http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { CurriculumModule, Question } from '@devlaunch/shared';
import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { CURRICULA, findModule } from './curriculum/index.js';
import { backupLearning, restoreLearning } from './learningRoutes.js';
import { createSessionToken } from './services/localAccess.js';
import {
  MAX_ACTIVE_SECONDS_PER_REPORT, getCatalogue, getDiscipline, getModule, getOverview, markSteps, nextLearningStep, recordVisit, submitAssessment, updateModule,
} from './services/learningCenter.js';
import {
  PASS_PERCENT, emptyRecord, levelParts, moduleBreakdown, percentOf, rollup, type CompletionReason, type Mark, type ModuleRecord,
} from './services/learningProgress.js';

// ---------- helpers for the pure rules ----------

const question: Question = { id: 'q1', kind: 'choice', prompt: 'p', options: ['a', 'b'], answer: 0, why: 'w' };
const mod = (over: Partial<CurriculumModule> = {}): CurriculumModule => ({
  id: 'm', title: 'M', why: '', hours: 1, prerequisites: [], objectives: [], topics: [], terms: [],
  lesson: [{ heading: 'h', text: ['t'] }], example: '', resources: [{ id: 'r1', use: '' }],
  exercises: [{ id: 'e1', task: 't', check: 'c' }], toolIds: [], skills: [], assessment: [question], projectIds: [], completion: [], bridge: '',
  ...over,
});
const mark = (reason: CompletionReason = 'completed'): Mark => ({ reason, markedAt: '2026-12-01T00:00:00.000Z', carriedOver: false });
const rec = (over: Partial<ModuleRecord> = {}): ModuleRecord => ({ ...emptyRecord(), ...over });
const res = (...ids: Array<[string, CompletionReason]>) => new Map(ids.map(([id, r]) => [id, mark(r)]));
const exercises = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `e${i + 1}`, task: 't', check: 'c' }));
const resources = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `r${i + 1}`, use: '' }));
/** A module with n steps and d of them done (exercises only, no lesson/resources/quiz) */
const stepsModule = (n: number, d: number) => {
  const m = mod({ lesson: [], resources: [], assessment: [], exercises: exercises(n) });
  const r = rec({ exercises: exercises(d).map((e) => e.id) });
  return { b: moduleBreakdown(m, r), r };
};
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Learning progress rules (pure)', () => {
  it('percentOf: 0 only for nothing, 100 only for everything, otherwise floored into 1..99', () => {
    assert.equal(percentOf(0, 10), 0);
    assert.equal(percentOf(0, 0), 0);
    assert.equal(percentOf(3, 0), 0, 'nothing to count is 0, not 100');
    assert.equal(percentOf(-1, 5), 0);
    assert.equal(percentOf(1, 1000), 1, 'anything done shows at least 1 %');
    assert.equal(percentOf(0.001, 1), 1);
    assert.equal(percentOf(999, 1000), 99, 'not 100 unless all done');
    assert.equal(percentOf(199, 200), 99, '99.5 floors to 99, not rounded up to 100');
    assert.equal(percentOf(1, 3), 33);
    assert.equal(percentOf(2, 3), 66, 'floored, not rounded (66.7)');
    assert.equal(percentOf(1, 2), 50);
    assert.equal(percentOf(10, 10), 100);
    assert.equal(percentOf(11, 10), 100);
  });

  it('a module with nothing done is 0 % and not started', () => {
    const b = moduleBreakdown(mod());
    assert.deepEqual([b.countable, b.state, b.completed, b.percent, b.steps], [true, 'not_started', false, 0, { done: 0, total: 4 }]);
    assert.equal(b.nextStep, 'lesson');
  });

  it('a partly done module is in progress with the floored percentage', () => {
    const m = mod({ resources: resources(2), exercises: exercises(3) }); // 1 + 2 + 3 + 1 = 7 steps
    const b = moduleBreakdown(m, rec({ lesson: mark(), exercises: ['e1'] }));
    assert.deepEqual(b.steps, { done: 2, total: 7 });
    assert.equal(b.percent, 28); // 28.57
    assert.equal(b.state, 'in_progress');
    assert.equal(b.completed, false);
  });

  it('a module is 100 % and completed only with every step done', () => {
    const m = mod({ resources: resources(2), exercises: exercises(2) });
    const all = rec({ lesson: mark(), resources: res(['r1', 'completed'], ['r2', 'already_know']), exercises: ['e1', 'e2'], bestScore: 100, attempts: 1 });
    const b = moduleBreakdown(m, all);
    assert.deepEqual([b.completed, b.state, b.percent, b.nextStep], [true, 'completed', 100, null]);
    const missingOne = moduleBreakdown(m, { ...all, exercises: ['e1'] });
    assert.deepEqual([missingOne.completed, missingOne.percent], [false, 83]); // 5 of 6
  });

  it('counts steps per module, so modules with different step counts get different percentages for the same work', () => {
    const small = mod({ resources: [], exercises: exercises(1) }); // 3 steps
    const big = mod({ resources: resources(3), exercises: exercises(5) }); // 10 steps
    const r = rec({ lesson: mark() });
    assert.deepEqual(moduleBreakdown(small, r).steps, { done: 1, total: 3 });
    assert.equal(moduleBreakdown(small, r).percent, 33);
    assert.deepEqual(moduleBreakdown(big, r).steps, { done: 1, total: 10 });
    assert.equal(moduleBreakdown(big, r).percent, 10);
  });

  it('every resource of a lesson is its own step; a lesson without resources has none', () => {
    const many = moduleBreakdown(mod({ resources: resources(4) }), rec({ resources: res(['r1', 'completed'], ['r3', 'completed']) }));
    assert.deepEqual([many.resources.total, many.resources.completed, many.steps.total, many.steps.done], [4, 2, 7, 2]);
    const none = moduleBreakdown(mod({ resources: [] }), rec({ lesson: mark() }));
    assert.deepEqual([none.resources.total, none.steps.total, none.steps.done], [0, 3, 1]);
    assert.equal(none.nextStep, 'exercise', 'with no resources the next step skips straight to the exercises');
  });

  it('a module without lesson text or without an assessment has fewer steps', () => {
    const noLesson = moduleBreakdown(mod({ lesson: [] }), rec({ lesson: mark() }));
    assert.deepEqual([noLesson.lesson.exists, noLesson.lesson.mark, noLesson.steps], [false, null, { done: 0, total: 3 }], 'a stored lesson mark does not count without lesson text');
    assert.equal(noLesson.nextStep, 'resource');
    const noQuiz = moduleBreakdown(mod({ assessment: [] }), rec({ lesson: mark(), resources: res(['r1', 'completed']), exercises: ['e1'], bestScore: 100 }));
    assert.deepEqual([noQuiz.quiz.exists, noQuiz.quiz.passed, noQuiz.steps, noQuiz.completed], [false, false, { done: 3, total: 3 }, true]);
  });

  it('a module with no steps at all is not countable and is left out of every total', () => {
    const empty = mod({ lesson: [], resources: [], exercises: [], assessment: [] });
    const b = moduleBreakdown(empty, rec({ lesson: mark(), exercises: ['e1'], bestScore: 100 }));
    assert.deepEqual([b.countable, b.completed, b.percent, b.fraction, b.nextStep, b.steps], [false, false, 0, 0, null, { done: 0, total: 0 }]);
    const done = moduleBreakdown(mod(), rec({ lesson: mark(), resources: res(['r1', 'completed']), exercises: ['e1'], bestScore: 90 }));
    const r = rollup([{ modules: [{ b, r: emptyRecord() }, { b: done, r: emptyRecord() }], projectNeeded: false, projectDone: false }]);
    assert.deepEqual([r.units, r.modules, r.percent, r.state], [{ done: 1, total: 1 }, { done: 1, total: 1 }, 100, 'completed'], 'the empty module is neither 0 % nor 100 %');
    const onlyEmpty = rollup([{ modules: [{ b, r: emptyRecord() }], projectNeeded: false, projectDone: false }]);
    assert.deepEqual([onlyEmpty.units, onlyEmpty.percent, onlyEmpty.state], [{ done: 0, total: 0 }, 0, 'not_started']);
  });

  it('"already know" and "completed" both count, but are counted separately', () => {
    const m = mod({ resources: resources(3) });
    const b = moduleBreakdown(m, rec({ lesson: mark('already_know'), resources: res(['r1', 'completed'], ['r2', 'already_know'], ['r3', 'already_know']) }));
    assert.deepEqual(b.steps, { done: 4, total: 6 });
    assert.deepEqual([b.resources.completed, b.resources.alreadyKnow], [1, 2]);
    assert.equal(b.lesson.mark?.reason, 'already_know');
    assert.deepEqual(Object.fromEntries(Object.entries(b.resources.marks).map(([k, v]) => [k, v.reason])), { r1: 'completed', r2: 'already_know', r3: 'already_know' });
    const other = moduleBreakdown(m, rec({ lesson: mark('completed') }));
    const r = rollup([{ modules: [{ b, r: emptyRecord() }, { b: other, r: emptyRecord() }], projectNeeded: false, projectDone: false }]);
    assert.deepEqual(r.resources, { done: 3, total: 6, alreadyKnow: 2 });
    assert.deepEqual(r.lessons, { done: 2, total: 2, alreadyKnow: 1 });
  });

  it(`the assessment passes only at ${PASS_PERCENT} % or more`, () => {
    const m = mod({ lesson: [], resources: [], exercises: [] }); // the quiz is the only step
    assert.equal(moduleBreakdown(m, rec({ bestScore: PASS_PERCENT - 1, attempts: 3 })).quiz.passed, false);
    const failed = moduleBreakdown(m, rec({ bestScore: PASS_PERCENT - 1, attempts: 3 }));
    assert.deepEqual([failed.percent, failed.state, failed.completed], [0, 'in_progress', false], 'an attempt is activity, not a step');
    const passed = moduleBreakdown(m, rec({ bestScore: PASS_PERCENT, attempts: 1 }));
    assert.deepEqual([passed.quiz.passed, passed.completed, passed.percent], [true, true, 100]);
    assert.equal(moduleBreakdown(m, rec({ bestScore: null })).quiz.passed, false);
  });

  it('duplicate and removed exercise ids and removed resource ids are not counted', () => {
    const m = mod({ exercises: exercises(2), resources: resources(1) });
    const b = moduleBreakdown(m, rec({ exercises: ['e1', 'e1', 'e1', 'gone-exercise'], resources: res(['r1', 'completed'], ['gone-resource', 'completed']) }));
    assert.deepEqual(b.exercises, { done: 1, total: 2 });
    assert.deepEqual([b.resources.total, b.resources.completed, Object.keys(b.resources.marks)], [1, 1, ['r1']]);
    assert.deepEqual(b.steps, { done: 2, total: 5 });
    // A resource listed twice in the content is still one step
    const twice = moduleBreakdown(mod({ resources: [{ id: 'r1', use: 'a' }, { id: 'r1', use: 'b' }] }), rec({ resources: res(['r1', 'completed']) }));
    assert.deepEqual([twice.resources.total, twice.steps.total, twice.steps.done], [1, 4, 1]);
  });

  it('a level with projects has one more unit that a scored project fills', () => {
    const done = moduleBreakdown(mod(), rec({ lesson: mark(), resources: res(['r1', 'completed']), exercises: ['e1'], bestScore: 80 }));
    const part = (projectDone: boolean) => ({ modules: [{ b: done, r: emptyRecord() }], projectNeeded: true, projectDone });
    const open = rollup([part(false)]);
    assert.deepEqual([open.units, open.percent, open.state, open.projects], [{ done: 1, total: 2 }, 50, 'in_progress', { done: 0, total: 1 }]);
    const achieved = rollup([part(true)]);
    assert.deepEqual([achieved.units, achieved.percent, achieved.state, achieved.projects], [{ done: 2, total: 2 }, 100, 'completed', { done: 1, total: 1 }]);
    // Only a project done: the level is started
    const onlyProject = rollup([{ modules: [{ b: moduleBreakdown(mod()), r: emptyRecord() }], projectNeeded: true, projectDone: true }]);
    assert.deepEqual([onlyProject.state, onlyProject.percent], ['in_progress', 50]);
  });

  it('a discipline is weighted by units, not by averaging level percentages', () => {
    const full = stepsModule(1, 1);
    const none = stepsModule(1, 0);
    const levelA = { modules: [full], projectNeeded: false, projectDone: false }; // 100 %
    const levelB = { modules: [none, none, none], projectNeeded: false, projectDone: false }; // 0 %
    assert.equal(rollup([levelA]).percent, 100);
    assert.equal(rollup([levelB]).percent, 0);
    const discipline = rollup([levelA, levelB]);
    assert.deepEqual(discipline.units, { done: 1, total: 4 });
    assert.equal(discipline.percent, 25, 'averaging the two levels would give 50');
    // Partial modules add their fractions
    const half = stepsModule(2, 1);
    const mixed = rollup([{ modules: [half, none], projectNeeded: false, projectDone: false }]);
    assert.deepEqual([mixed.units.done, mixed.percent], [0.5, 25]);
  });

  it('a sum of fractions that is whole is whole', () => {
    const tenth = stepsModule(10, 1);
    const r = rollup([{ modules: Array(10).fill(tenth), projectNeeded: false, projectDone: false }]);
    assert.deepEqual(r.units, { done: 1, total: 10 });
    assert.equal(r.percent, 10);
  });

  it('rollups add active seconds and keep the latest activity', () => {
    const a = { b: moduleBreakdown(mod()), r: rec({ activeSeconds: 60, lastActivityAt: '2026-12-01T00:00:00.000Z' }) };
    const b = { b: moduleBreakdown(mod()), r: rec({ activeSeconds: 30, lastActivityAt: '2026-12-05T00:00:00.000Z' }) };
    const r = rollup([{ modules: [a, b], projectNeeded: false, projectDone: false }]);
    assert.deepEqual([r.activeSeconds, r.lastActivityAt], [90, '2026-12-05T00:00:00.000Z']);
  });

  it('the next step follows the page: lesson, resources, exercises, assessment', () => {
    const m = mod({ resources: resources(2), exercises: exercises(2) });
    let r = rec();
    assert.equal(moduleBreakdown(m, r).nextStep, 'lesson');
    r = rec({ exercises: ['e1', 'e2'], bestScore: 100 });
    assert.equal(moduleBreakdown(m, r).nextStep, 'lesson', 'later steps done do not skip the lesson');
    r = rec({ lesson: mark() });
    assert.equal(moduleBreakdown(m, r).nextStep, 'resource');
    r = rec({ lesson: mark(), resources: res(['r1', 'completed']) });
    assert.equal(moduleBreakdown(m, r).nextStep, 'resource');
    r = rec({ lesson: mark(), resources: res(['r1', 'completed'], ['r2', 'already_know']) });
    assert.equal(moduleBreakdown(m, r).nextStep, 'exercise');
    r = { ...r, exercises: ['e1', 'e2'] };
    assert.equal(moduleBreakdown(m, r).nextStep, 'assessment');
    r = { ...r, bestScore: 69 };
    assert.equal(moduleBreakdown(m, r).nextStep, 'assessment');
    r = { ...r, bestScore: 70 };
    assert.equal(moduleBreakdown(m, r).nextStep, null);
  });

  it('works on the shipped data-science curriculum', () => {
    const c = CURRICULA.get('data-science')!;
    const first = findModule('ds-0-what-is-data-science')!.module;
    const expected = 1 + new Set(first.resources.map((r) => r.id)).size + first.exercises.length + 1;
    assert.deepEqual(moduleBreakdown(first).steps, { done: 0, total: expected });
    const collections = findModule('ds-1-collections')!.module;
    assert.ok(collections.resources.length >= 3, 'a lesson with several resources');
    assert.equal(moduleBreakdown(collections).steps.total, 1 + collections.resources.length + collections.exercises.length + 1);
    assert.notEqual(moduleBreakdown(first).steps.total, moduleBreakdown(collections).steps.total, 'real modules have different step counts');

    const parts = levelParts(c, new Map(), new Map());
    const modules = c.levels.reduce((n, l) => n + l.modules.length, 0);
    const projectLevels = c.levels.filter((l) => l.projects.length).length;
    const total = rollup(parts);
    assert.deepEqual([total.units, total.percent, total.state], [{ done: 0, total: modules + projectLevels }, 0, 'not_started']);

    // One module fully done and one project scored at the pass mark
    const done = rec({
      lesson: mark(), resources: new Map(first.resources.map((r) => [r.id, mark()])), exercises: first.exercises.map((e) => e.id), bestScore: 100, attempts: 1,
    });
    const scores = new Map([[c.levels[0].projects[0].id, PASS_PERCENT], [c.levels[1].projects[0].id, PASS_PERCENT - 1]]);
    const some = levelParts(c, new Map([[first.id, done]]), scores);
    assert.deepEqual([some[0].projectDone, some[1].projectDone], [true, false], `a project needs ${PASS_PERCENT} % or more`);
    const r = rollup(some);
    assert.deepEqual(r.units, { done: 2, total: modules + projectLevels });
    assert.equal(r.percent, Math.floor((2 / (modules + projectLevels)) * 100));
    assert.equal(rollup([some[0]]).percent, Math.floor((2 / (c.levels[0].modules.length + 1)) * 100));
  });

  it('a real module without resources still counts its lesson, exercises and assessment', () => {
    const found = [...CURRICULA.values()].flatMap((c) => c.levels.flatMap((l) => l.modules)).find((m) => m.resources.length === 0);
    assert.ok(found, 'the shipped content has a module without resources');
    const b = moduleBreakdown(found, rec({ lesson: mark() }));
    assert.deepEqual(b.steps, { done: 1, total: 1 + found.exercises.length + (found.assessment.length ? 1 : 0) });
    assert.equal(b.resources.total, 0);
  });
});

// ---------- API and persistence ----------

describe('Learning progress API', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-progress-'));
  const file = path.join(dir, 'devlaunch.db');
  const oldPath = process.env.DEVLAUNCH_DB_PATH;
  process.env.DEVLAUNCH_DB_PATH = file;
  let db = getDb(file);
  seedDatabase(db);
  const token = createSessionToken();
  let server: http.Server;
  let base = '';
  const call = async (method: string, url: string, body?: unknown) => {
    const r = await fetch(base + url, { method, headers: { 'content-type': 'application/json', 'x-devlaunch-token': token }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: r.status, body: (await r.json()) as any };
  };
  const steps = (id: string, body: unknown) => call('PUT', `/api/learning/modules/${id}/steps`, body);
  // A report of active time may add at most the time since the last report: an opened lesson is moved an hour back
  // first, as if the learner had been reading since then
  const visit = async (id: string, seconds?: unknown) => {
    if (typeof seconds === 'number' && seconds > 0) {
      if (!db.prepare('SELECT last_visited_at FROM module_progress WHERE module_id = ? AND last_visited_at IS NOT NULL').get(id)) await call('POST', `/api/learning/modules/${id}/visit`, {});
      db.prepare('UPDATE module_progress SET last_visited_at = ? WHERE module_id = ?').run(new Date(Date.now() - 3_600_000).toISOString(), id);
    }
    return call('POST', `/api/learning/modules/${id}/visit`, seconds === undefined ? {} : { seconds });
  };
  const right = (id: string) => Object.fromEntries(findModule(id)!.module.assessment.map((q) => [q.id, q.answer]));
  const complete = async (id: string) => {
    const m = findModule(id)!.module;
    await steps(id, { marks: [{ item: 'lesson', reason: 'completed' }, ...m.resources.map((r) => ({ item: 'resource', resourceId: r.id, reason: 'completed' }))] });
    await call('PATCH', `/api/learning/modules/${id}`, { exercises: m.exercises.map((e) => e.id) });
    return call('POST', `/api/learning/modules/${id}/assessment`, { answers: right(id) });
  };
  const rows = (id: string) =>
    (db.prepare('SELECT item_type, item_id, reason, carried_over FROM learning_item_progress WHERE module_id = ? ORDER BY item_type, item_id').all(id) as any[]).map((r) => ({ ...r }));
  const activities = (id: string) => (db.prepare('SELECT COUNT(*) AS n FROM learning_activity WHERE item_id = ?').get(id) as { n: number }).n;
  const mp = (id: string) => db.prepare('SELECT * FROM module_progress WHERE module_id = ?').get(id) as any;

  const startServer = async () => {
    await new Promise<void>((resolve) => {
      server = createApp(db, { sessionToken: token }).listen(0, '127.0.0.1', () => resolve());
    });
    base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  };
  const stopServer = () => {
    server.closeAllConnections();
    server.close();
  };
  before(startServer);
  after(() => {
    stopServer();
    db.close();
    if (oldPath === undefined) delete process.env.DEVLAUNCH_DB_PATH;
    else process.env.DEVLAUNCH_DB_PATH = oldPath;
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const A = 'ds-1-values'; // lesson + resources cs50p, kaggle-python
  const [resA1, resA2] = findModule(A)!.module.resources.map((r) => r.id);

  it('marks the lesson and resources with each reason, and takes marks back', async () => {
    let r = await steps(A, { item: 'lesson', reason: 'completed' });
    assert.equal(r.status, 200);
    assert.equal(r.body.progress.breakdown.lesson.mark.reason, 'completed');
    r = await steps(A, { item: 'lesson', reason: 'already_know' });
    assert.equal(r.body.progress.breakdown.lesson.mark.reason, 'already_know');
    r = await steps(A, { marks: [{ item: 'resource', resourceId: resA1, reason: 'completed' }, { item: 'resource', resourceId: resA2, reason: 'already_know' }] });
    assert.equal(r.status, 200);
    const b = r.body.progress.breakdown;
    assert.equal(b.resources.marks[resA1].reason, 'completed');
    assert.equal(b.resources.marks[resA2].reason, 'already_know');
    assert.deepEqual([b.resources.completed, b.resources.alreadyKnow], [1, 1]);
    assert.deepEqual(rows(A), [
      { item_type: 'lesson', item_id: 'lesson', reason: 'already_know', carried_over: 0 },
      { item_type: 'resource', item_id: resA1, reason: 'completed', carried_over: 0 },
      { item_type: 'resource', item_id: resA2, reason: 'already_know', carried_over: 0 },
    ]);
    // GET returns the same, distinctly
    const g = (await call('GET', `/api/learning/modules/${A}`)).body.progress.breakdown;
    assert.deepEqual([g.lesson.mark.reason, g.resources.marks[resA1].reason, g.resources.marks[resA2].reason], ['already_know', 'completed', 'already_know']);
    assert.deepEqual(g.steps, { done: 3, total: 3 + findModule(A)!.module.exercises.length + 1 });

    r = await steps(A, { item: 'resource', resourceId: resA2, reason: null });
    assert.equal(r.status, 200);
    assert.equal(r.body.progress.breakdown.resources.marks[resA2], undefined);
    r = await steps(A, { item: 'lesson', reason: null });
    assert.equal(r.body.progress.breakdown.lesson.mark, null);
    assert.deepEqual(rows(A), [{ item_type: 'resource', item_id: resA1, reason: 'completed', carried_over: 0 }]);
    // Undoing what is not marked is harmless
    assert.equal((await steps(A, { item: 'lesson', reason: null })).status, 200);
  });

  it('re-marking the same step keeps one row', async () => {
    for (let i = 0; i < 3; i++) await steps(A, { item: 'resource', resourceId: resA1, reason: 'completed' });
    await steps(A, { marks: [{ item: 'lesson', reason: 'completed' }, { item: 'lesson', reason: 'completed' }] });
    const n = (db.prepare('SELECT COUNT(*) AS n FROM learning_item_progress WHERE module_id = ?').get(A) as { n: number }).n;
    assert.equal(n, 2);
    const g = (await call('GET', `/api/learning/modules/${A}`)).body.progress.breakdown;
    assert.equal(g.steps.done, 2);
  });

  it('refuses exercises, the assessment, unknown resources, invalid reasons and unknown modules', async () => {
    const before = rows(A);
    for (const item of ['exercise', 'assessment', 'quiz', undefined, 'LESSON']) {
      const r = await steps(A, { item, reason: 'completed' });
      assert.equal(r.status, 400, `item ${item}`);
    }
    assert.equal((await steps(A, { item: 'resource', resourceId: 'no-such-resource', reason: 'completed' })).status, 400);
    assert.equal((await steps(A, { item: 'resource', resourceId: findModule(A)!.module.exercises[0].id, reason: 'completed' })).status, 400, 'an exercise id is no resource');
    const other = findModule('ds-2-sql')!.module.resources[0].id;
    assert.ok(!findModule(A)!.module.resources.some((r) => r.id === other));
    assert.equal((await steps(A, { item: 'resource', resourceId: other, reason: 'completed' })).status, 400, 'a resource of another module');
    assert.equal((await steps(A, { item: 'resource', reason: 'completed' })).status, 400);
    for (const reason of ['done', '', 1, true, undefined, 'COMPLETED']) {
      assert.equal((await steps(A, { item: 'lesson', reason })).status, 400, `reason ${String(reason)}`);
    }
    assert.equal((await steps(A, { marks: [] })).status, 400);
    assert.equal((await steps(A, { marks: Array(51).fill({ item: 'lesson', reason: 'completed' }) })).status, 400);
    // A batch with one bad mark writes nothing
    assert.equal((await steps(A, { marks: [{ item: 'resource', resourceId: resA2, reason: 'completed' }, { item: 'exercise', reason: 'completed' }] })).status, 400);
    assert.deepEqual(rows(A), before);
    const nf = await steps('no-such-module', { item: 'lesson', reason: 'completed' });
    assert.equal(nf.status, 404);
    assert.equal((await visit('no-such-module')).status, 404);
  });

  it('no mark passes the assessment or ticks an exercise', async () => {
    const id = 'ds-1-collections';
    const m = findModule(id)!.module;
    const r = await steps(id, {
      marks: [{ item: 'lesson', reason: 'already_know' }, ...m.resources.map((x) => ({ item: 'resource', resourceId: x.id, reason: 'already_know' }))],
    });
    const b = r.body.progress.breakdown;
    assert.deepEqual([b.quiz.passed, b.exercises.done, b.completed, b.nextStep], [false, 0, false, 'exercise']);
    assert.deepEqual(r.body.progress.exercises, []);
    assert.equal(mp(id).best_score, null);
    assert.equal(mp(id).completed_at, null);
  });

  it('"already know" is not learning activity, "completed" is', async () => {
    const id = 'ds-1-functions';
    const [r1, r2] = findModule(id)!.module.resources.map((r) => r.id);
    db.prepare("INSERT INTO learning_journeys (field_id, status, started_at, last_activity_at) VALUES ('data-science', 'active', '2020-01-01T00:00:00.000Z', '2020-01-01T00:00:00.000Z') ON CONFLICT(field_id) DO UPDATE SET last_activity_at = '2020-01-01T00:00:00.000Z'").run();
    const last = () => (db.prepare("SELECT last_activity_at AS t FROM learning_journeys WHERE field_id = 'data-science'").get() as { t: string }).t;
    await steps(id, { item: 'lesson', reason: 'already_know' });
    await steps(id, { item: 'resource', resourceId: r1, reason: 'already_know' });
    assert.equal(activities(id), 0);
    assert.equal(last(), '2020-01-01T00:00:00.000Z');
    await steps(id, { item: 'resource', resourceId: r1, reason: null });
    assert.equal(activities(id), 0, 'taking a mark back is not learning');
    await steps(id, { item: 'resource', resourceId: r2, reason: 'completed' });
    assert.equal(activities(id), 1);
    assert.notEqual(last(), '2020-01-01T00:00:00.000Z');
    await steps(id, { item: 'resource', resourceId: r2, reason: 'completed' });
    assert.equal(activities(id), 1, 'the same mark again is not new learning');
    await steps(id, { item: 'lesson', reason: 'completed' });
    assert.equal(activities(id), 1, 'switching the reason of a marked step is not new learning (no flapping)');
    const kinds = (db.prepare('SELECT DISTINCT kind FROM learning_activity WHERE item_id = ?').all(id) as Array<{ kind: string }>).map((x) => x.kind);
    assert.deepEqual(kinds, ['study']);
  });

  it('records visits and active seconds, caps one report, refuses bad numbers, and is not activity', async () => {
    const id = 'ds-1-files';
    db.prepare("UPDATE learning_journeys SET last_activity_at = '2020-01-01T00:00:00.000Z' WHERE field_id = 'data-science'").run();
    const activityBefore = activities(id);
    assert.equal(mp(id), undefined);
    assert.equal((await visit(id)).status, 200);
    const first = mp(id);
    assert.ok(first.first_visited_at);
    assert.equal(first.first_visited_at, first.last_visited_at);
    assert.equal(first.active_seconds, 0);
    await sleep(5);
    assert.equal((await visit(id, 42.9)).status, 200);
    const second = mp(id);
    assert.equal(second.first_visited_at, first.first_visited_at, 'the first visit stays');
    assert.ok(second.last_visited_at > first.last_visited_at);
    assert.equal(second.active_seconds, 42);
    await visit(id, 100_000);
    assert.equal(mp(id).active_seconds, 42 + MAX_ACTIVE_SECONDS_PER_REPORT, 'one report adds at most the cap');
    for (const bad of [-1, 'abc', 'Infinity', {}, [1, 2]]) {
      assert.equal((await visit(id, bad)).status, 400, `seconds ${JSON.stringify(bad)}`);
    }
    assert.equal(mp(id).active_seconds, 42 + MAX_ACTIVE_SECONDS_PER_REPORT, 'refused reports add nothing');
    assert.equal(activities(id), activityBefore, 'a visit is not learning activity');
    assert.equal((db.prepare("SELECT last_activity_at AS t FROM learning_journeys WHERE field_id = 'data-science'").get() as { t: string }).t, '2020-01-01T00:00:00.000Z');
    const g = (await call('GET', `/api/learning/modules/${id}`)).body.progress;
    assert.deepEqual([g.firstVisitedAt, g.activeSeconds, g.breakdown.state], [first.first_visited_at, 42 + MAX_ACTIVE_SECONDS_PER_REPORT, 'in_progress']);
    assert.equal(g.breakdown.percent, 0, 'a visit is no step');
  });

  it('shows discipline progress, level progress, module summaries and where to resume', async () => {
    const X = 'ds-2-numpy';
    const Y = 'ds-2-pandas';
    await visit(X, 30);
    await sleep(5);
    await visit(Y, 30);
    await steps(Y, { item: 'lesson', reason: 'already_know' });
    let d = (await call('GET', '/api/learning/disciplines/data-science')).body;
    assert.equal(d.resume.id, Y, 'the lesson visited last');
    assert.equal(d.resume.level, 'foundation');
    const summary = d.levels[2].modules.find((m: any) => m.id === Y);
    assert.deepEqual([summary.state, summary.lessonReason, summary.countable, summary.completed], ['in_progress', 'already_know', true, false]);
    assert.ok(summary.lastVisitedAt);
    assert.equal(summary.percent, Math.max(1, Math.floor((1 / summary.steps.total) * 100)));
    assert.equal(d.levels[2].modules.find((m: any) => m.id === 'ds-2-sql').state, 'not_started');
    assert.ok(d.levels[2].progress.percent >= 1 && d.levels[2].progress.percent < 100);
    assert.equal(d.levels[2].progress.state, 'in_progress');
    assert.equal(d.levels[5].progress.state, 'not_started');
    assert.equal(d.progress.state, 'in_progress');
    assert.ok(d.progress.activeMinutes >= 1);

    // A completed module is not offered to resume, even when it was visited last
    const r = await complete(Y);
    assert.equal(r.body.completed, true);
    await visit(Y, 10);
    d = (await call('GET', '/api/learning/disciplines/data-science')).body;
    assert.equal(d.resume.id, X);
    assert.equal(d.levels[2].modules.find((m: any) => m.id === Y).state, 'completed');
    assert.equal(d.levels[2].modules.find((m: any) => m.id === Y).percent, 100);
    assert.equal(d.modulesDone, 1);
    assert.equal(d.progress.modules.done, 1);
    // Units: every module plus one per level with projects
    const c = CURRICULA.get('data-science')!;
    assert.equal(d.progress.units.total, c.levels.reduce((n, l) => n + l.modules.length + (l.projects.length ? 1 : 0), 0));
  });

  it('shows overall progress and the current lesson in the overview', async () => {
    const o = (await call('GET', '/api/learning/overview')).body;
    assert.equal(o.current.id, 'ds-2-numpy', 'the completed lesson visited later is skipped');
    assert.deepEqual([o.current.fieldId, o.current.level, o.current.nextStep], ['data-science', 'foundation', 'lesson']);
    assert.equal(o.overall.disciplines, 1);
    assert.equal(o.overall.modules.done, 1);
    assert.ok(o.overall.percent >= 1 && o.overall.percent < 100);
    const d = (await call('GET', '/api/learning/disciplines/data-science')).body;
    assert.deepEqual(o.overall.units, d.progress.units, 'one discipline: overall is that discipline');
    // Something recorded in a second discipline counts it as started
    const other = [...CURRICULA.values()].find((c) => c.fieldId !== 'data-science')!;
    const otherModule = other.levels[0].modules[0];
    assert.equal((await steps(otherModule.id, { item: 'lesson', reason: 'already_know' })).status, 200);
    const o2 = (await call('GET', '/api/learning/overview')).body;
    assert.equal(o2.overall.disciplines, 2);
    const units = (fieldId: string) => CURRICULA.get(fieldId)!.levels.reduce((n, l) => n + l.modules.filter((m) => moduleBreakdown(m).countable).length + (l.projects.length ? 1 : 0), 0);
    assert.equal(o2.overall.units.total, units('data-science') + units(other.fieldId));
    assert.equal(o2.current.id, 'ds-2-numpy', 'marking is not visiting');
    await steps(otherModule.id, { item: 'lesson', reason: null });
  });

  it('keeps the catalogue live: undoing a step after completion takes the module out of the done count, completed_at stays', async () => {
    const Y = 'ds-2-pandas';
    const cat = async () => (await call('GET', '/api/learning/catalogue')).body.disciplines.find((x: any) => x.id === 'data-science');
    let ds = await cat();
    assert.equal(ds.modulesDone, 1);
    assert.equal(ds.progress.modules.done, 1);
    const completedAt = mp(Y).completed_at;
    assert.ok(completedAt);
    const r = await steps(Y, { item: 'lesson', reason: null });
    assert.deepEqual([r.body.progress.completed, r.body.progress.breakdown.state, r.body.progress.breakdown.nextStep], [false, 'in_progress', 'lesson']);
    assert.ok(r.body.progress.breakdown.percent < 100);
    ds = await cat();
    assert.equal(ds.modulesDone, 0);
    assert.equal(ds.progress.modules.done, 0);
    assert.equal(mp(Y).completed_at, completedAt, 'the first completion is kept');
    const d = (await call('GET', '/api/learning/disciplines/data-science')).body;
    assert.equal(d.modulesDone, 0);
    assert.equal(d.resume.id, Y, 'unfinished again, and visited last: offered to resume');
    // Marking it again completes it again, without a second completion time
    await steps(Y, { item: 'lesson', reason: 'completed' });
    assert.equal((await cat()).modulesDone, 1);
    assert.equal(mp(Y).completed_at, completedAt);
  });

  it('offers the next step from the content', () => {
    const next = nextLearningStep(db, 'data-science')!;
    assert.equal(next.kind, 'module');
    assert.equal(next.id, 'ds-0-what-is-data-science');
    assert.equal(next.what, 'lesson');
    assert.equal(next.modulesDone, 1);
  });

  it('keeps marks, reasons, visits, seconds and resume after a restart', async () => {
    const before = {
      a: rows(A), f: rows('ds-1-functions'), files: { ...mp('ds-1-files') }, numpy: { ...mp('ds-2-numpy') },
      discipline: getDiscipline(db, 'data-science') as any, module: getModule(db, 'ds-1-functions')!.progress,
    };
    stopServer();
    db.close();
    db = getDb(file);
    seedDatabase(db);
    await startServer();
    assert.deepEqual(rows(A), before.a);
    assert.deepEqual(rows('ds-1-functions'), before.f);
    assert.deepEqual({ ...mp('ds-1-files') }, before.files);
    assert.deepEqual({ ...mp('ds-2-numpy') }, before.numpy);
    const d = (await call('GET', '/api/learning/disciplines/data-science')).body;
    assert.deepEqual(d.resume, before.discipline.resume);
    assert.deepEqual(d.progress, JSON.parse(JSON.stringify(before.discipline.progress)));
    assert.equal(d.modulesDone, before.discipline.modulesDone);
    const g = (await call('GET', '/api/learning/modules/ds-1-functions')).body.progress;
    assert.deepEqual(g.breakdown, JSON.parse(JSON.stringify(before.module.breakdown)));
    assert.equal(g.breakdown.lesson.mark.reason, 'completed');
    const files = (await call('GET', '/api/learning/modules/ds-1-files')).body.progress;
    assert.equal(files.activeSeconds, 42 + MAX_ACTIVE_SECONDS_PER_REPORT);
  });

  it('round-trips item progress through a backup', () => {
    const backup = JSON.parse(JSON.stringify(backupLearning(db)));
    assert.ok(Array.isArray(backup.learning_item_progress) && backup.learning_item_progress.length > 0);
    const snapshot = { items: rows(A), numpy: { ...mp('ds-2-numpy') }, d: getDiscipline(db, 'data-science') as any };
    db.exec('DELETE FROM learning_item_progress; DELETE FROM module_progress; DELETE FROM learning_activity;');
    assert.equal((getDiscipline(db, 'data-science') as any).progress.units.done, 0);
    restoreLearning(db, backup);
    assert.deepEqual(rows(A), snapshot.items);
    assert.deepEqual({ ...mp('ds-2-numpy') }, snapshot.numpy);
    const d = getDiscipline(db, 'data-science') as any;
    assert.deepEqual([d.modulesDone, d.resume, d.progress], [snapshot.d.modulesDone, snapshot.d.resume, snapshot.d.progress]);
  });

  it('restoring a backup from before steps were tracked keeps its completed modules completed', () => {
    const Y = 'ds-2-pandas';
    const backup = JSON.parse(JSON.stringify(backupLearning(db)));
    delete backup.learning_item_progress;
    for (const row of backup.module_progress) {
      delete row.first_visited_at;
      delete row.last_visited_at;
      delete row.active_seconds;
    }
    db.exec('DELETE FROM learning_item_progress; DELETE FROM module_progress;');
    restoreLearning(db, backup);
    const y = getModule(db, Y)!.progress;
    assert.equal(y.completed, true);
    assert.equal(y.breakdown.lesson.mark?.carriedOver, true);
    assert.ok(rows(Y).every((r) => r.carried_over === 1 && r.reason === 'completed'));
    assert.equal(rows(Y).length, 1 + new Set(findModule(Y)!.module.resources.map((r) => r.id)).size);
    assert.equal(getModule(db, 'ds-1-functions')!.progress.completed, false, 'unfinished modules get no marks');
    assert.deepEqual(rows('ds-1-functions'), []);
    assert.equal(mp('ds-1-files').active_seconds, 0, 'missing newer columns take their defaults');
    assert.equal(mp('ds-1-files').last_visited_at, null);
    assert.equal((getCatalogue(db) as any[]).find((x) => x.id === 'data-science').modulesDone, 1);
  });

  it('restoring a backup without item progress does not keep marks made after the backup', () => {
    const backup = JSON.parse(JSON.stringify(backupLearning(db)));
    delete backup.learning_item_progress;
    markSteps(db, 'ds-3-regression', { item: 'lesson', reason: 'already_know' });
    restoreLearning(db, backup);
    assert.deepEqual(rows('ds-3-regression'), [], 'the backup had no marks for this module');
  });

  // ---------- findings of the independent review ----------

  it('review: percentOf has no floating point error (29 of 100 is 29 %)', () => {
    assert.deepEqual([percentOf(29, 100), percentOf(29, 50), percentOf(57, 100), percentOf(87, 150), percentOf(0.29 * 100, 100)], [29, 58, 57, 58, 29]);
  });

  it('review: opening a lesson in another path does not count that path as started', async () => {
    const before = (await call('GET', '/api/learning/overview')).body.overall;
    await visit('aero-0-atmosphere-forces');
    const after = (await call('GET', '/api/learning/overview')).body.overall;
    assert.deepEqual([after.disciplines, after.units.total, after.percent], [before.disciplines, before.units.total, before.percent]);
    await steps('aero-0-atmosphere-forces', { item: 'lesson', reason: 'completed' });
    assert.equal((await call('GET', '/api/learning/overview')).body.overall.disciplines, before.disciplines + 1, 'a marked step does start it');
  });

  it('review: parallel or repeated time reports add no more than the time that passed', async () => {
    const id = CURRICULA.get('data-science')!.levels[4].modules[0].id;
    await call('POST', `/api/learning/modules/${id}/visit`, {});
    const start = mp(id).active_seconds;
    await Promise.all(Array.from({ length: 20 }, () => call('POST', `/api/learning/modules/${id}/visit`, { seconds: 300 })));
    const added = mp(id).active_seconds - start;
    assert.ok(added <= 20 * 2 + 5, `added ${added} s for 20 reports sent at once`);
  });

  it('review: a learner mark on a carried-over step clears the carried-over flag', async () => {
    const id = CURRICULA.get('data-science')!.levels[4].modules[0].id;
    db.prepare("INSERT OR REPLACE INTO learning_item_progress (module_id, item_type, item_id, field_id, reason, carried_over, marked_at) VALUES (?, 'lesson', 'lesson', 'data-science', 'completed', 1, '2026-01-01T00:00:00.000Z')").run(id);
    await steps(id, { item: 'lesson', reason: 'completed' });
    const row = db.prepare("SELECT carried_over, marked_at FROM learning_item_progress WHERE module_id = ? AND item_type = 'lesson'").get(id) as any;
    assert.equal(row.carried_over, 0);
    assert.notEqual(row.marked_at, '2026-01-01T00:00:00.000Z');
  });

  it('review: a tampered backup with text in a number column restores without NaN', () => {
    const backup = JSON.parse(JSON.stringify(backupLearning(db)));
    backup.module_progress.push({ module_id: 'ds-5-capstone-x', field_id: 'data-science', updated_at: '2026-01-01T00:00:00.000Z', active_seconds: 'abc' });
    backup.module_progress = backup.module_progress.map((r: any) => (r.module_id === 'ds-1-values' ? { ...r, active_seconds: 'abc' } : r));
    restoreLearning(db, backup);
    const d = getDiscipline(db, 'data-science') as any;
    assert.ok(Number.isFinite(d.progress.activeMinutes));
  });
});

describe('Upgrade to tracked steps', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-steps-up-'));
  const file = path.join(dir, 'devlaunch.db');
  after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const DONE = 'ds-0-what-is-data-science';
  const OPEN = 'ds-0-setup';
  const doneModule = findModule(DONE)!.module;

  it('adds the columns, keeps existing rows, and carries completed modules over once', () => {
    // A database in the shape before this feature
    let db = getDb(file);
    seedDatabase(db);
    db.close();
    const raw = new DatabaseSync(file);
    raw.exec(`
      DROP TABLE learning_item_progress;
      DROP TABLE module_progress;
      CREATE TABLE module_progress (
        module_id TEXT PRIMARY KEY, field_id TEXT NOT NULL, exercises TEXT NOT NULL DEFAULT '[]', best_score INTEGER,
        attempts INTEGER NOT NULL DEFAULT 0, earlier INTEGER NOT NULL DEFAULT 0, notes TEXT NOT NULL DEFAULT '',
        completed_at TEXT, updated_at TEXT NOT NULL
      );
      DELETE FROM schema_migrations WHERE version = '1.1.0-steps-carried-over';
    `);
    const insert = raw.prepare('INSERT INTO module_progress (module_id, field_id, exercises, best_score, attempts, earlier, notes, completed_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    insert.run(DONE, 'data-science', JSON.stringify(doneModule.exercises.map((e) => e.id)), 100, 2, 0, 'done notes', '2026-11-01T10:00:00.000Z', '2026-11-01T10:00:00.000Z');
    insert.run(OPEN, 'data-science', JSON.stringify([findModule(OPEN)!.module.exercises[0].id]), 40, 1, 0, 'open notes', null, '2026-11-02T10:00:00.000Z');
    insert.run('withdrawn-module', 'data-science', '[]', 100, 1, 0, '', '2026-10-01T10:00:00.000Z', '2026-10-01T10:00:00.000Z');
    const before = (raw.prepare('SELECT * FROM module_progress ORDER BY module_id').all() as any[]).map((r) => ({ ...r }));
    assert.equal(raw.prepare("SELECT 1 AS x FROM sqlite_master WHERE name = 'learning_item_progress'").get(), undefined);
    raw.close();

    // Start as the app does
    db = getDb(file);
    seedDatabase(db);
    const cols = (db.prepare('PRAGMA table_info(module_progress)').all() as Array<{ name: string }>).map((c) => c.name);
    for (const c of ['first_visited_at', 'last_visited_at', 'active_seconds']) assert.ok(cols.includes(c), c);
    const after1 = (db.prepare('SELECT * FROM module_progress ORDER BY module_id').all() as any[]).map((r) => ({ ...r }));
    assert.deepEqual(
      after1.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !['first_visited_at', 'last_visited_at', 'active_seconds'].includes(k)))),
      before,
      'stored rows are unchanged'
    );
    assert.ok(after1.every((r) => r.first_visited_at === null && r.last_visited_at === null && r.active_seconds === 0));

    const marks = (db.prepare('SELECT module_id, item_type, item_id, reason, carried_over, marked_at FROM learning_item_progress ORDER BY module_id, item_type, item_id').all() as any[]).map((r) => ({ ...r }));
    assert.deepEqual(marks, [
      { module_id: DONE, item_type: 'lesson', item_id: 'lesson', reason: 'completed', carried_over: 1, marked_at: '2026-11-01T10:00:00.000Z' },
      ...[...new Set(doneModule.resources.map((r) => r.id))].sort().map((id) => ({
        module_id: DONE, item_type: 'resource', item_id: id, reason: 'completed', carried_over: 1, marked_at: '2026-11-01T10:00:00.000Z',
      })),
    ]);
    const done = getModule(db, DONE)!.progress;
    assert.deepEqual([done.completed, done.breakdown.percent, done.breakdown.lesson.mark?.carriedOver], [true, 100, true]);
    const open = getModule(db, OPEN)!.progress;
    assert.equal(open.completed, false);
    assert.equal(open.breakdown.lesson.mark, null);
    assert.equal((getDiscipline(db, 'data-science') as any).modulesDone, 1);
    assert.equal((db.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version = '1.1.0-steps-carried-over'").get() as { n: number }).n, 1);
    db.close();

    // A second start adds nothing
    db = getDb(file);
    seedDatabase(db);
    seedDatabase(db);
    const marks2 = (db.prepare('SELECT module_id, item_type, item_id, reason, carried_over, marked_at FROM learning_item_progress ORDER BY module_id, item_type, item_id').all() as any[]).map((r) => ({ ...r }));
    assert.deepEqual(marks2, marks);
    assert.deepEqual((db.prepare('SELECT * FROM module_progress ORDER BY module_id').all() as any[]).map((r) => ({ ...r })), after1);
    assert.equal((db.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version = '1.1.0-steps-carried-over'").get() as { n: number }).n, 1);
    assert.equal(getModule(db, DONE)!.progress.completed, true);
    db.close();
  });

  it('a learner mark after the upgrade replaces the carried-over one, and undoing it re-opens the module', () => {
    const db = getDb(file);
    seedDatabase(db);
    assert.equal(markSteps(db, DONE, { item: 'lesson', reason: 'already_know' }), null);
    const lesson = db.prepare("SELECT reason, carried_over FROM learning_item_progress WHERE module_id = ? AND item_type = 'lesson'").get(DONE) as any;
    assert.deepEqual({ ...lesson }, { reason: 'already_know', carried_over: 0 });
    assert.equal(getModule(db, DONE)!.progress.completed, true);
    assert.equal(markSteps(db, DONE, { item: 'lesson', reason: null }), null);
    assert.equal(getModule(db, DONE)!.progress.completed, false);
    // The carry-over ran once and does not come back on the next start
    db.close();
    const again = getDb(file);
    seedDatabase(again);
    assert.equal(getModule(again, DONE)!.progress.completed, false);
    assert.equal(again.prepare("SELECT 1 AS x FROM learning_item_progress WHERE module_id = ? AND item_type = 'lesson'").get(DONE), undefined);
    // Exercises and the assessment still work on the upgraded database
    assert.equal(updateModule(again, OPEN, { exercises: findModule(OPEN)!.module.exercises.map((e) => e.id) }), null);
    const answers = Object.fromEntries(findModule(OPEN)!.module.assessment.map((q) => [q.id, q.answer]));
    assert.equal(submitAssessment(again, OPEN, answers)!.passed, true);
    assert.equal(getModule(again, OPEN)!.progress.completed, false, 'the lesson and resources are still open');
    assert.equal(recordVisit(again, OPEN, {}), null);
    again.prepare('UPDATE module_progress SET last_visited_at = ? WHERE module_id = ?').run(new Date(Date.now() - 60_000).toISOString(), OPEN);
    assert.equal(recordVisit(again, OPEN, { seconds: 12 }), null);
    assert.equal(getModule(again, OPEN)!.progress.activeSeconds, 12);
    assert.equal((getOverview(again) as any).current.id, OPEN);
    again.close();
  });
});
