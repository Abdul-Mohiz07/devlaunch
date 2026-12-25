import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

// A throwaway folder: these tests must never touch a real DevLaunch database
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-test-'));
process.env.DEVLAUNCH_DB_PATH = path.join(dir, 'devlaunch.db');

const { getDb, initializeSchema } = await import('./db/schema.js');
const { seedDatabase } = await import('./db/seed.js');
const { createApp } = await import('./app.js');
const { createSessionToken } = await import('./services/localAccess.js');
const { buildVerifyCommand } = await import('./services/installerService.js');

const sessionToken = createSessionToken();
const hasPowerShell = !spawnSync('powershell.exe', ['-NoProfile', '-Command', 'exit 0']).error;

describe('Regressions found in the v1.0.0 audit', () => {
  const db = getDb();
  seedDatabase(db);
  let server: http.Server;
  let base = '';

  const call = async (method: string, url: string, body?: unknown): Promise<{ status: number; body: any }> => {
    const res = await fetch(base + url, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-DevLaunch-Token': sessionToken },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const onboard = (username: string, extra = {}) =>
    call('POST', '/api/onboarding', { username, primaryFieldId: 'data-science', hardware: { ramGb: 16 }, ...extra });
  const milestones = async () => (await call('GET', '/api/roadmaps?fieldId=data-science')).body.roadmaps[0].milestones;
  const project = async () => (await call('GET', '/api/projects?fieldId=data-science')).body.projects[0];

  before(async () => {
    await new Promise<void>((resolve) => {
      server = createApp(db, { sessionToken }).listen(0, '127.0.0.1', () => {
        base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
        resolve();
      });
    });
  });
  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  let backup = '';

  it('restores in-progress work, exercises, project stages, bookmarks and feedback', async () => {
    await onboard('First', { experienceLevel: 'advanced' });
    const [m1, m2] = await milestones();
    const p = await project();
    await call('PATCH', `/api/roadmaps/milestones/${m1.id}`, { status: 'completed', completedExercises: 3 });
    await call('PATCH', `/api/roadmaps/milestones/${m2.id}`, { status: 'in_progress', completedExercises: 2 });
    await call('PATCH', `/api/projects/${p.id}`, { status: 'in_progress', completedStages: [0, 1] });
    await call('POST', '/api/feedback', { category: 'suggestion', title: 'note' });
    await call('POST', '/api/bookmarks/toggle', { itemType: 'tool', itemId: 'git' });
    await call('POST', '/api/environments', { name: 'mine', packages: ['x'] });
    backup = (await call('POST', '/api/backups/create')).body.filename;

    await call('DELETE', '/api/user-data');
    await onboard('Second');
    assert.equal((await call('POST', '/api/backups/restore', { filename: backup })).status, 200);

    const [r1, r2] = await milestones();
    assert.deepEqual([r1.status, r1.completed, r1.completedExercises], ['completed', true, 3]);
    assert.deepEqual([r2.status, r2.completed, r2.completedExercises], ['in_progress', false, 2]);
    assert.deepEqual((await project()).completedStages, [0, 1]);
    assert.equal((await call('GET', '/api/feedback')).body.feedback.length, 1);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM bookmarks').get()?.n, 1);
    assert.ok((await call('GET', '/api/environments')).body.environments.some((e: any) => e.name === 'mine'));
    const user = (await call('GET', '/api/profile')).body.user;
    assert.deepEqual([user.username, user.experienceLevel], ['First', 'advanced']);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM users').get()?.n, 1);
  });

  it('still restores version 1 backups', async () => {
    const [m1] = await milestones();
    const v1 = { version: 1, milestones: [{ id: m1.id, completed: 1, notes: 'old' }], projects: [] };
    fs.writeFileSync(path.join(dir, 'backups', 'v1.json'), JSON.stringify(v1));
    assert.equal((await call('POST', '/api/backups/restore', { filename: 'v1.json' })).status, 200);
    assert.equal((await milestones())[0].status, 'completed');
  });

  it('deletes all personal data, so a new profile starts clean', async () => {
    await call('DELETE', '/api/user-data');
    for (const m of await milestones()) {
      assert.deepEqual([m.status, m.completed, m.completedExercises, m.notes], ['not_started', false, 0, '']);
    }
    assert.deepEqual((await project()).completedStages, []);
    for (const table of ['users', 'beta_feedback', 'bookmarks', 'ai_conversations']) {
      assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()?.n, 0, table);
    }
    assert.ok(!(await call('GET', '/api/environments')).body.environments.some((e: any) => e.name === 'mine'));
  });

  it('answers locally when the saved AI key cannot be decrypted', async () => {
    db.prepare("INSERT OR REPLACE INTO app_settings (key, value, updated_at) VALUES ('llm_config', ?, '')").run(
      JSON.stringify({ provider: 'gemini', model: 'm', apiKey: `enc:v1:${'00'.repeat(12)}:${'00'.repeat(16)}:abcd` })
    );
    const res = await call('POST', '/api/ai/chat', { message: 'hello' });
    assert.equal(res.status, 200);
    assert.equal(res.body.usedExternalLlm, false);
    assert.match(res.body.reply, /Enter it again/);
  });

  it('returns an error instead of exiting when an async route fails', async () => {
    db.exec('ALTER TABLE ai_conversations RENAME TO ai_conversations_away');
    assert.equal((await call('POST', '/api/ai/chat', { message: 'hello' })).status, 500);
    db.exec('ALTER TABLE ai_conversations_away RENAME TO ai_conversations');
    assert.equal((await call('GET', '/api/health')).status, 200);
  });

  it('previews exactly the command that will run', async () => {
    const job = (await call('POST', '/api/install/queue', { toolIds: ['git'] })).body.jobs[0];
    assert.match(job.command, /--silent --disable-interactivity$/);
    assert.ok(job.logs.some((l: string) => l.includes(job.command)));
    await call('POST', `/api/install/jobs/${job.id}/cancel`);
  });

  it('asks for approval again for jobs that were queued before a restart', async () => {
    const job = (await call('POST', '/api/install/queue', { toolIds: ['kicad'] })).body.jobs[0];
    db.prepare("UPDATE installation_jobs SET status = 'queued' WHERE id = ?").run(job.id);
    initializeSchema(db);
    assert.equal(db.prepare('SELECT status FROM installation_jobs WHERE id = ?').get(job.id)?.status, 'awaiting_approval');
    await call('POST', `/api/install/jobs/${job.id}/cancel`);
  });

  it('asks again when the command changed after it was shown', async () => {
    const job = (await call('POST', '/api/install/queue', { toolIds: ['postman'] })).body.jobs[0];
    db.prepare("UPDATE installation_recipes SET install_command = 'winget install --id Other.Package -e' WHERE tool_id = 'postman'").run();
    const approved = (await call('POST', `/api/install/jobs/${job.id}/approve`)).body.job;
    assert.equal(approved.status, 'awaiting_approval');
    assert.match(approved.command, /Other\.Package/);
    await call('POST', `/api/install/jobs/${job.id}/cancel`);
  });

  it('refuses a damaged backup', async () => {
    fs.writeFileSync(path.join(dir, 'backups', 'broken.json'), '{"version":');
    assert.equal((await call('POST', '/api/backups/restore', { filename: 'broken.json' })).status, 400);
  });

  it('wraps only Test-Path verification commands', () => {
    assert.equal(buildVerifyCommand('git --version'), 'git --version');
    assert.match(buildVerifyCommand('Test-Path "C:\\x"'), /^if \(Test-Path "C:\\x"\).*exit 1/);
  });

  it('continues the queue after a failure and never verifies missing files', { skip: !hasPowerShell }, async () => {
    const recipe = db.prepare(
      "UPDATE installation_recipes SET package_manager = 'direct', install_command = ?, verify_command = ? WHERE tool_id = ?"
    );
    recipe.run('exit 1', 'exit 0', 'git');
    recipe.run('exit 0', `Test-Path "${path.join(dir, 'missing.exe')}"`, 'nodejs');
    recipe.run('exit 0', `Test-Path "${dir}"`, 'dbeaver');
    const { jobs } = (await call('POST', '/api/install/queue', { toolIds: ['git', 'nodejs', 'dbeaver'] })).body;
    await Promise.all(jobs.map((j: any) => call('POST', `/api/install/jobs/${j.id}/approve`)));

    const status = () =>
      Object.fromEntries(
        jobs.map((j: any) => [j.toolId, db.prepare('SELECT status FROM installation_jobs WHERE id = ?').get(j.id)?.status])
      );
    const deadline = Date.now() + 40_000;
    while (Date.now() < deadline && Object.values(status()).some((s) => s !== 'failed' && s !== 'completed')) {
      await new Promise((r) => setTimeout(r, 100));
    }
    assert.deepEqual(status(), { git: 'failed', nodejs: 'failed', dbeaver: 'completed' });
  });
});
