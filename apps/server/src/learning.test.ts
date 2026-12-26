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
import { findModule } from './curriculum/index.js';
import { createSessionToken } from './services/localAccess.js';
import { learningSummary } from './services/learningCenter.js';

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
  const complete = async (id: string) => {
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

  it('completes a module only with a passed assessment and all exercises', async () => {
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
    assert.equal(d.status, 'in_preparation');
    assert.equal(d.levels[5].written, false);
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
    assert.match(text, /2 of 8 modules completed/);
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
      UPDATE roadmap_milestones SET status = 'completed', completed = 1, notes = 'venv tip' WHERE id = 'ds-m1';
    `);
    old.close();
    old = getDb(file);
    seedDatabase(old);
    const row = old.prepare("SELECT earlier, best_score, notes FROM module_progress WHERE module_id = 'ds-1-git'").get() as any;
    assert.deepEqual({ ...row }, { earlier: 1, best_score: null, notes: 'venv tip' });
    assert.equal((old.prepare("SELECT status FROM roadmap_milestones WHERE id = 'ds-m1'").get() as any).status, 'completed', 'the old record stays');
    assert.equal((old.prepare("SELECT COUNT(*) AS n FROM projects WHERE id LIKE 'ds-p%'").get() as any).n, 3, 'new projects arrive');
    const copy = new DatabaseSync(path.join(dir, 'old', 'backups', 'before-1.1.0.db'));
    assert.equal(copy.prepare("SELECT 1 AS x FROM sqlite_master WHERE name = 'module_progress'").get(), undefined);
    copy.close();
    old.close();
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
