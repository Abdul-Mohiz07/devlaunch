import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import type http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { APP_VERSION } from '@devlaunch/shared';
import { CURRICULA, findModule } from './curriculum/index.js';
import { backupLearning } from './learningRoutes.js';
import { restorePlacement } from './services/learningLibrary.js';
import { createSessionToken } from './services/localAccess.js';
import { copyBeforeUpgrade, getModule, learningSummary, updateModule } from './services/learningCenter.js';

describe('Learning Center', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-learning-'));
  const oldPath = process.env.DEVLAUNCH_DB_PATH;
  process.env.DEVLAUNCH_DB_PATH = path.join(dir, 'devlaunch.db');
  const db = getDb(path.join(dir, 'devlaunch.db'));
  seedDatabase(db);
  const token = createSessionToken();
  let server: http.Server;
  let base = '';
  const call = async (method: string, url: string, body?: unknown) => {
    const res = await fetch(base + url, { method, headers: { 'content-type': 'application/json', 'x-devlaunch-token': token }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: res.status, body: (await res.json()) as any };
  };
  const right = (id: string) => Object.fromEntries(findModule(id)!.module.assessment.map((q) => [q.id, q.answer]));
  // Every step of a module: the lesson text and resources are marked, the exercises ticked, the assessment passed
  const study = (id: string) => call('PUT', `/api/learning/modules/${id}/steps`, {
    marks: [{ item: 'lesson', reason: 'completed' }, ...findModule(id)!.module.resources.map((r) => ({ item: 'resource', resourceId: r.id, reason: 'completed' }))],
  });
  const complete = async (id: string) => {
    await study(id);
    await call('PATCH', `/api/learning/modules/${id}`, { exercises: findModule(id)!.module.exercises.map((e) => e.id) });
    return call('POST', `/api/learning/modules/${id}/assessment`, { answers: right(id) });
  };

  before(async () => {
    await new Promise<void>((resolve) => {
      server = createApp(db, { sessionToken: token }).listen(0, '127.0.0.1', () => resolve());
    });
    base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  });
  after(() => {
    server.closeAllConnections();
    server.close();
    db.close();
    if (oldPath === undefined) delete process.env.DEVLAUNCH_DB_PATH;
    else process.env.DEVLAUNCH_DB_PATH = oldPath;
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('never sends the answers with the questions', async () => {
    const { body } = await call('GET', '/api/learning/modules/ds-1-values');
    assert.equal(body.assessment.length, 5);
    for (const q of body.assessment) assert.ok(!('answer' in q) && !('why' in q));
  });

  it('completes a module only with every step: lesson, resources, all exercises and a passed assessment', async () => {
    const id = 'ds-0-what-is-data-science';
    let r = await call('POST', `/api/learning/modules/${id}/assessment`, { answers: {} });
    assert.deepEqual([r.body.score, r.body.passed, r.body.completed], [0, false, false]);
    r = await call('POST', `/api/learning/modules/${id}/assessment`, { answers: right(id) });
    assert.deepEqual([r.body.score, r.body.passed, r.body.completed], [100, true, false], 'exercises are still open');
    r = await complete(id);
    assert.equal(r.body.completed, true);
    r = await call('POST', `/api/learning/modules/${id}/assessment`, { answers: {} });
    assert.equal(r.body.completed, true, 'a worse repeat does not take anything away');
  });

  it('says which edition a discipline is', async () => {
    assert.equal((await call('GET', '/api/learning/disciplines/data-science')).body.edition, 'full');
    assert.equal((await call('GET', '/api/learning/disciplines/robotics')).body.edition, 'compact');
  });

  it('opens a level after the modules and one scored project, but always shows its content', async () => {
    await complete('ds-0-setup');
    let d = (await call('GET', '/api/learning/disciplines/data-science')).body;
    assert.deepEqual([d.levels[0].achieved, d.levels[1].open], [false, false]);
    assert.equal(d.next.kind, 'project');
    assert.equal((await call('GET', '/api/learning/modules/ds-1-values')).status, 200);
    assert.equal((await call('POST', '/api/learning/projects/ds-p0-question-brief/score', { scores: [100, 100, 50, 50], reflection: 'short' })).status, 400);
    const s = await call('POST', '/api/learning/projects/ds-p0-question-brief/score', { scores: [100, 100, 50, 50], reflection: 'Next time I would speak to the canteen manager before writing the question.' });
    assert.equal(s.body.total, 83);
    d = (await call('GET', '/api/learning/disciplines/data-science')).body;
    assert.deepEqual([d.levels[0].achieved, d.levels[1].open, d.next.id], [true, true, 'ds-1-values']);
    assert.equal(d.status, 'awaiting_learner_trial', 'passing the automatic checks alone is not "complete"');
    assert.deepEqual(d.steps.filter((x: any) => x.needed && !x.done).map((x: any) => x.step), ['learner_trial']);
  });

  it('calculates the remaining weeks from the hours that are left', async () => {
    await call('PUT', '/api/learning/profile', { weeklyHours: 5, days: [1, 3] });
    const five = (await call('GET', '/api/learning/disciplines/data-science')).body;
    await call('PUT', '/api/learning/profile', { weeklyHours: 15 });
    const fifteen = (await call('GET', '/api/learning/disciplines/data-science')).body;
    assert.equal(five.weeksLeft, Math.ceil(five.hoursLeft / 5));
    assert.equal(fifteen.weeksLeft, Math.ceil(five.hoursLeft / 15));
    assert.equal((await call('PUT', '/api/learning/profile', { weeklyHours: 0 })).status, 400);
  });

  it('counts learning as activity, but not opening the app or reading', async () => {
    const last = () => (db.prepare("SELECT last_activity_at AS t FROM learning_journeys WHERE field_id = 'data-science'").get() as { t: string }).t;
    db.prepare("UPDATE learning_journeys SET last_activity_at = '2020-01-01T00:00:00.000Z'").run();
    await call('GET', '/api/learning/overview');
    await call('GET', '/api/learning/modules/ds-1-values');
    await call('PATCH', '/api/learning/modules/ds-1-values', { notes: 'later' });
    assert.equal(last(), '2020-01-01T00:00:00.000Z');
    await call('PATCH', '/api/learning/modules/ds-1-values', { exercises: ['ds-1-1-e1'] });
    assert.notEqual(last(), '2020-01-01T00:00:00.000Z');
    await call('POST', '/api/learning/modules/ds-1-values/study', { minutes: 25 });
    const o = (await call('GET', '/api/learning/overview')).body;
    assert.equal(o.week.length, 7);
    assert.equal(o.week.at(-1).minutes, 25);
  });

  it('tells the AI Assistant only what is recorded', () => {
    const text = learningSummary(db);
    assert.match(text, /2 of 27 modules completed/);
    assert.match(text, /Next: Values, variables and text/);
    assert.match(text, /self-scored 83%/);
  });

  it('puts projects into Project Lab and keeps their progress when content changes', async () => {
    await call('PATCH', '/api/projects/ds-p1-survey-study', { status: 'in_progress', notes: 'mine' });
    db.prepare("UPDATE projects SET title = 'old title' WHERE id = 'ds-p1-survey-study'").run();
    seedDatabase(db);
    const p = (await call('GET', '/api/projects?fieldId=data-science')).body.projects.find((x: any) => x.id === 'ds-p1-survey-study');
    assert.deepEqual([p.title, p.status, p.notes], ['A small survey, described honestly', 'in_progress', 'mine']);
  });

  it('brings learning back from a backup, and deletes it with the personal data', async () => {
    const { body } = await call('POST', '/api/backups/create');
    await call('DELETE', '/api/user-data');
    assert.equal((await call('GET', '/api/learning/disciplines/data-science')).body.modulesDone, 0);
    assert.equal((await call('POST', '/api/backups/restore', { filename: body.filename })).status, 200);
    const d = (await call('GET', '/api/learning/disciplines/data-science')).body;
    assert.equal(d.modulesDone, 2);
    assert.equal(d.levels[0].projects[0].score, 83);
  });

  it('refuses unknown modules, exercises and disciplines', async () => {
    assert.equal((await call('GET', '/api/learning/modules/nope')).status, 404);
    assert.equal((await call('GET', '/api/learning/disciplines/nope')).status, 404);
    assert.equal((await call('PATCH', '/api/learning/modules/ds-1-values', { exercises: ['x'] })).status, 400);
    assert.equal((await call('PUT', '/api/learning/journeys/data-science', { status: 'x' })).status, 400);
  });

  it('upgrades a 1.0 database: copies it first, and carries finished stages over as "earlier"', () => {
    const file = path.join(dir, 'old', 'devlaunch.db');
    let old = getDb(file);
    seedDatabase(old);
    old.exec(`
      DROP TABLE module_progress; DROP TABLE learning_journeys; DROP TABLE project_scores; DROP TABLE learning_activity;
      DELETE FROM schema_migrations WHERE version LIKE '1.1.0%';
      DELETE FROM projects WHERE id LIKE 'ds-p%';
      DELETE FROM app_settings WHERE key = 'database_version';
      UPDATE roadmap_milestones SET status = 'completed', completed = 1, notes = 'venv tip' WHERE id = 'ds-m1';
    `);
    old.close();
    old = getDb(file);
    seedDatabase(old);
    const row = old.prepare("SELECT earlier, best_score, notes FROM module_progress WHERE module_id = 'ds-1-git'").get() as any;
    assert.deepEqual({ ...row }, { earlier: 1, best_score: null, notes: 'venv tip' });
    assert.equal((old.prepare("SELECT status FROM roadmap_milestones WHERE id = 'ds-m1'").get() as any).status, 'completed', 'the old record stays');
    assert.equal((old.prepare("SELECT COUNT(*) AS n FROM projects WHERE id LIKE 'ds-p%'").get() as any).n, 11, 'new projects arrive');
    const copy = new DatabaseSync(path.join(dir, 'old', 'backups', `before-${APP_VERSION}.db`));
    assert.equal(copy.prepare("SELECT 1 AS x FROM sqlite_master WHERE name = 'module_progress'").get(), undefined);
    copy.close();
    old.close();
  });
});

describe('Placement, search, library, history and milestones', () => {
  const db2 = getDb(':memory:');
  seedDatabase(db2);
  const token2 = createSessionToken();
  const server2 = createApp(db2, { sessionToken: token2 }).listen(0, '127.0.0.1');
  after(() => server2.close());
  const api = async (method: string, url: string, body?: unknown) => {
    const r = await fetch(`http://127.0.0.1:${(server2.address() as { port: number }).port}/api/learning/${url}`, {
      method, headers: { 'content-type': 'application/json', 'x-devlaunch-token': token2 }, body: body ? JSON.stringify(body) : undefined,
    });
    return { status: r.status, body: (await r.json()) as any };
  };
  const right = (q: any) => {
    const m = CURRICULA.get('data-science')!.levels.flatMap((l) => l.modules).find((x) => x.assessment.some((a) => a.id === q.id))!;
    return String(m.assessment.find((a) => a.id === q.id)!.answer);
  };

  it('suggests the first level that was not passed, and proves nothing', async () => {
    const { levels } = (await api('GET', 'disciplines/data-science/placement')).body;
    assert.equal(levels.length, 6);
    assert.ok(levels.every((l: any) => l.questions.length >= 4));
    assert.ok(!JSON.stringify(levels).includes('"answer"') && !JSON.stringify(levels).includes('"why"'), 'no answers in the browser');
    const answers: Record<string, string> = {};
    for (const q of levels[0].questions) answers[q.id] = right(q);
    let r = (await api('POST', 'disciplines/data-science/placement', { answers })).body;
    assert.deepEqual([r.finished, r.start], [false, 'beginner']);
    for (const q of levels[1].questions) answers[q.id] = right(q);
    for (const q of levels[2].questions) answers[q.id] = 'unsure';
    r = (await api('POST', 'disciplines/data-science/placement', { answers })).body;
    assert.deepEqual([r.finished, r.start], [true, 'foundation']);
    const d = (await api('GET', 'disciplines/data-science')).body;
    assert.deepEqual([d.next.id, d.modulesDone, d.skills.length], ['ds-2-numpy', 0, 0]);
    assert.deepEqual(d.levels.map((l: any) => l.open), [true, true, true, false, false, false]);
    assert.deepEqual(d.levels.map((l: any) => l.achieved), Array(6).fill(false));
    assert.ok(d.hoursLeft < d.hours);
    await api('DELETE', 'disciplines/data-science/placement');
    assert.equal((await api('GET', 'disciplines/data-science')).body.next.id, 'ds-0-what-is-data-science');
    assert.equal((await api('POST', 'disciplines/data-science/placement', { answers: {} })).status, 404);
    assert.equal((await api('GET', 'disciplines/no-such-field/placement')).status, 404);
  });

  it('finds lessons by title and content', async () => {
    const find = async (q: string) => (await api('GET', `search?q=${encodeURIComponent(q)}`)).body.results;
    assert.equal((await find('forecast'))[0].id, 'ds-4-time');
    assert.equal((await find('confusion matrix'))[0].id, 'ds-3-classification');
    assert.ok((await find('Kidney STONES')).some((r: any) => r.id === 'ds-3-experiments'));
    assert.deepEqual(await find('zebra'), []);
    assert.deepEqual(await find('.*('), []);
    assert.deepEqual(await find('a'), []);
  });

  it('lists resources with their disciplines, and what was saved', async () => {
    const toggle = (itemType: string, itemId: string) => fetch(`http://127.0.0.1:${(server2.address() as { port: number }).port}/api/bookmarks/toggle`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-devlaunch-token': token2 }, body: JSON.stringify({ itemType, itemId }),
    });
    await toggle('course', 'islp');
    await toggle('module', 'ds-3-regression');
    await toggle('project', 'ds-p3-prediction');
    const lib = (await api('GET', 'library')).body;
    assert.ok(lib.resources.every((r: any) => r.disciplines.length && r.checkedOn));
    assert.deepEqual(lib.resources.filter((r: any) => r.bookmarked).map((r: any) => r.id), ['islp']);
    assert.deepEqual(lib.saved.map((x: any) => x.id).sort(), ['ds-3-regression', 'ds-p3-prediction']);
    assert.equal((await api('GET', 'modules/ds-3-regression')).body.bookmarked, true);
  });

  it('keeps a history, newest first, in pages, also for withdrawn lessons', async () => {
    await api('POST', 'modules/ds-1-values/study', { minutes: 30 });
    await api('PATCH', 'modules/ds-1-values', { exercises: ['ds-1-1-e1'] });
    const add = db2.prepare("INSERT INTO learning_activity (id, field_id, item_id, kind, minutes, created_at) VALUES (?, 'data-science', 'gone', 'study', 5, ?)");
    for (let i = 0; i < 60; i++) add.run(`old-${i}`, new Date(2020, 0, 1, 0, i).toISOString());
    const first = (await api('GET', 'history')).body;
    assert.deepEqual([first.entries.length, first.more, first.entries[0].kind, first.entries[0].title], [50, true, 'exercise', 'Values, variables and text']);
    const second = (await api('GET', 'history?offset=50')).body;
    assert.deepEqual([second.entries.length, second.more, second.entries[0].target], [12, false, null]);
    assert.equal((await api('GET', 'history?fieldId=no-such-field')).body.entries.length, 0);
  });

  it('calculates milestones from the module hours and the weekly goal', async () => {
    await api('PUT', 'profile', { weeklyHours: 7, days: [1, 3] });
    const d = (await api('GET', 'disciplines/data-science')).body;
    const c = CURRICULA.get('data-science')!;
    assert.deepEqual(d.milestones[0].title, c.levels[0].modules[0].title);
    assert.equal(d.milestones.filter((x: any) => x.kind === 'level').length, 6);
    assert.equal(d.milestones.at(-1).hoursAway, d.hoursLeft);
    const days = (Date.parse(d.milestones.at(-1).date) - Date.now()) / 86_400_000;
    assert.ok(Math.abs(days - d.hoursLeft) < 0.01, '7 hours a week are 1 hour a day');
  });

  it('keeps placement and bookmarks in a backup, and ignores nonsense in one', () => {
    restorePlacement(db2, { 'data-science': { start: 2, checkedAt: '2026-12-26T10:00:00.000Z', x: 1 }, 'no-such-field': { start: 1, checkedAt: '2026-12-26T10:00:00.000Z' } });
    assert.deepEqual((backupLearning(db2) as any).placement, { 'data-science': { start: 2, checkedAt: '2026-12-26T10:00:00.000Z' } });
    restorePlacement(db2, { 'data-science': { start: 99, checkedAt: 'x' } });
    assert.deepEqual((backupLearning(db2) as any).placement, {});
  });
});

describe('Future upgrades', () => {
  it('makes one checked copy per version and never replaces it', () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-up-')), 'devlaunch.db');
    const db = getDb(file);
    seedDatabase(db);
    updateModule(db, 'ds-1-values', { exercises: ['ds-1-1-e1'], notes: 'my notes' });
    db.prepare("UPDATE projects SET notes = 'project notes', github_url = 'https://github.com/x/y' WHERE id = 'ds-p1-survey-study'").run();
    db.close();
    const open = (f: string) => new DatabaseSync(f);
    assert.equal(copyBeforeUpgrade(file, open), null, 'same version: nothing to do');
    const copy = copyBeforeUpgrade(file, open, '1.2.0')!;
    assert.equal(path.basename(copy), 'before-1.2.0.db');
    assert.equal(copyBeforeUpgrade(file, open, '1.2.0'), null, 'the first copy stays');
    assert.ok(copyBeforeUpgrade(file, open, '1.3.0'), 'the next version gets its own');
    // The copy is a working database with everything in it
    const old = open(copy);
    assert.equal((old.prepare("SELECT notes FROM module_progress WHERE module_id = 'ds-1-values'").get() as any).notes, 'my notes');
    old.close();
    // The new version starts with the same data
    const next = getDb(file);
    seedDatabase(next);
    assert.deepEqual(getModule(next, 'ds-1-values')!.progress.exercises, ['ds-1-1-e1']);
    assert.equal((next.prepare("SELECT notes FROM projects WHERE id = 'ds-p1-survey-study'").get() as any).notes, 'project notes');
    next.close();
  });

  it('stops before touching a damaged database', () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-bad-')), 'devlaunch.db');
    const db = getDb(file);
    seedDatabase(db);
    db.close();
    const bytes = fs.readFileSync(file);
    bytes.fill(0xff, 40_000, 90_000);
    fs.writeFileSync(file, bytes);
    assert.throws(() => copyBeforeUpgrade(file, (f) => new DatabaseSync(f), '1.2.0'));
    assert.ok(!fs.existsSync(path.join(path.dirname(file), 'backups', 'before-1.2.0.db')), 'no copy that only looks good');
    assert.deepEqual(fs.readFileSync(file), bytes, 'the file was not changed');
  });
});

describe('Earlier roadmaps', () => {
  it('show every course link they recommend', async () => {
    const db = getDb(':memory:');
    seedDatabase(db);
    const token = createSessionToken();
    const server = createApp(db, { sessionToken: token }).listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    const url = `http://127.0.0.1:${(server.address() as { port: number }).port}/api/learning/intelligence?fieldId=machine-learning`;
    const body = (await (await fetch(url, { headers: { 'x-devlaunch-token': token } })).json()) as any;
    server.close();
    const shown = new Set(body.resources.map((r: any) => r.id));
    for (const m of body.roadmap.milestones) for (const id of m.recommendedResourceIds) assert.ok(shown.has(id), id);
  });
});

describe('Learning and the rest of the app', () => {
  const db = getDb(':memory:');
  seedDatabase(db);
  const token = createSessionToken();
  const server = createApp(db, { sessionToken: token }).listen(0, '127.0.0.1');
  const call = async (method: string, url: string, body?: unknown) => {
    const res = await fetch(`http://127.0.0.1:${(server.address() as { port: number }).port}${url}`, {
      method, headers: { 'content-type': 'application/json', 'x-devlaunch-token': token }, body: body === undefined ? undefined : JSON.stringify(body),
    });
    return (await res.json()) as any;
  };
  before(async () => {
    if (!server.listening) await new Promise((resolve) => server.once('listening', resolve));
  });
  after(() => {
    server.closeAllConnections();
    server.close();
    db.close();
  });

  it('the catalogue counts what really exists, for all 45 disciplines', async () => {
    const { disciplines } = await call('GET', '/api/learning/catalogue');
    assert.equal(disciplines.length, 45);
    for (const d of disciplines) {
      const c = CURRICULA.get(d.id);
      assert.equal(d.modules, c?.levels.flatMap((l) => l.modules).length ?? 0, d.id);
      assert.equal(d.status === 'not_started', !c, d.id);
      assert.notEqual(d.status, 'complete', 'nobody has reviewed or tried a path yet');
    }
  });

  it('a lesson knows whether its programs are installed, and does not guess', async () => {
    const state = async () => (await call('GET', '/api/learning/modules/ds-1-git')).tools.find((t: any) => t.id === 'git');
    assert.deepEqual([(await state()).state, (await state()).version], ['not_scanned', null]);
    db.prepare("INSERT OR REPLACE INTO installed_tool_status (tool_id, installed, detected_version, checked_at) VALUES ('git', 1, '2.47.1', '2026-12-26T10:00:00.000Z')").run();
    assert.deepEqual([(await state()).state, (await state()).version], ['installed', '2.47.1']);
    db.prepare("UPDATE installed_tool_status SET installed = 0, detected_version = NULL WHERE tool_id = 'git'").run();
    assert.equal((await state()).state, 'missing');
  });

  it('the Project Lab shows the projects of the path, and the old starter project only to people who used it', async () => {
    const list = async () => (await call('GET', '/api/projects?fieldId=data-science')).projects.map((p: any) => p.id) as string[];
    const before = await list();
    assert.ok(before[0].startsWith('ds-p0-'), 'easy projects first');
    const old = (db.prepare("SELECT id FROM projects WHERE field_id = 'data-science' AND id LIKE 'proj-%-starter'").get() as { id: string } | undefined)?.id;
    if (old) {
      assert.ok(!before.includes(old));
      db.prepare("UPDATE projects SET notes = 'my work' WHERE id = ?").run(old);
      assert.ok((await list()).includes(old), 'nobody loses sight of their own work');
    }
  });

  it('the start page, the assistant and the activity history follow the learner', async () => {
    await call('POST', '/api/profile/onboarding', { username: 'Ayesha', primaryFieldId: 'data-science', activeFieldIds: ['data-science'], experienceLevel: 'beginner' });
    const id = 'ds-0-what-is-data-science';
    const m = findModule(id)!.module;
    await call('PUT', `/api/learning/modules/${id}/steps`, { marks: [{ item: 'lesson', reason: 'already_know' }, ...m.resources.map((r) => ({ item: 'resource', resourceId: r.id, reason: 'already_know' }))] });
    await call('PATCH', `/api/learning/modules/${id}`, { exercises: m.exercises.map((e) => e.id) });
    await call('POST', `/api/learning/modules/${id}/assessment`, { answers: Object.fromEntries(m.assessment.map((q) => [q.id, q.answer])) });
    const text = learningSummary(db);
    for (const part of ['Data Science: 1 of 27 modules', 'What data science is 100%', 'Next: Set up your computer (orientation']) assert.ok(text.includes(part), `${part} is missing in: ${text}`);
    const dash = await call('GET', '/api/dashboard');
    if (dash.learningNext) assert.equal(dash.learningNext.id, 'ds-0-setup');
    const titles = (db.prepare("SELECT title FROM activity_history WHERE type = 'roadmap'").all() as Array<{ title: string }>).map((r) => r.title);
    assert.ok(titles.includes('Completed module: What data science is'));
  });
});
