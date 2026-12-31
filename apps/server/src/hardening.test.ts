import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { createSessionToken } from './services/localAccess.js';

// Backups go next to the database: a folder of its own for this file
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-hardening-'));
process.env.DEVLAUNCH_DB_PATH = path.join(dataDir, 'devlaunch.db');

describe('Malformed requests are refused and can never break a page for later', () => {
  const token = createSessionToken();
  const db = getDb(process.env.DEVLAUNCH_DB_PATH);
  seedDatabase(db);
  let server: http.Server;
  let port = 0;

  const send = (method: string, url: string, body?: unknown, contentType = 'application/json') =>
    new Promise<{ status: number; body: any }>((resolve, reject) => {
      const text = body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body);
      const req = http.request(
        { host: '127.0.0.1', port, path: url, method, headers: { 'x-devlaunch-token': token, ...(text !== undefined ? { 'content-type': contentType } : {}) } },
        (res) => {
          let data = '';
          res.on('data', (d) => (data += d));
          res.on('end', () => {
            let parsed: unknown = data;
            try {
              parsed = JSON.parse(data);
            } catch {
              // the assertion shows the text
            }
            resolve({ status: res.statusCode ?? 0, body: parsed });
          });
        }
      );
      req.on('error', reject);
      req.end(text);
    });
  const count = (sql: string) => Number((db.prepare(sql).get() as { n: number }).n);

  before(async () => {
    await new Promise<void>((resolve) => {
      server = createApp(db, { sessionToken: token }).listen(0, '127.0.0.1', () => {
        port = (server.address() as { port: number }).port;
        resolve();
      });
    });
    assert.equal((await send('POST', '/api/onboarding', { username: 'Learner', primaryFieldId: 'data-science' })).status, 200);
  });
  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    db.close();
    fs.rmSync(dataDir, { recursive: true, force: true });
  });

  it('keeps unknown or non-text fields out of the learner profile, so Toolkits keeps working', async () => {
    // Before: {"fieldId":{"x":1}} was saved, and every later GET /api/toolkits answered 500
    assert.equal((await send('POST', '/api/fields/active', { action: 'add', fieldId: { x: 1 } })).status, 400);
    assert.equal((await send('POST', '/api/fields/active', { action: 'add', fieldId: 'no-such-field' })).status, 400);
    assert.equal((await send('POST', '/api/fields/active', { action: 'set_primary', fieldId: 'no-such-field' })).status, 400);
    assert.equal((await send('POST', '/api/fields/active', { action: 'rename', fieldId: 'cybersecurity' })).status, 400);
    assert.equal((await send('POST', '/api/fields/active', { action: 'add', fieldId: 'cybersecurity' })).status, 200);
    assert.equal((await send('GET', '/api/toolkits')).status, 200);
    // A profile damaged by an older version is read safely
    db.prepare(`UPDATE users SET active_field_ids = '["data-science",{"x":1},7]'`).run();
    assert.equal((await send('GET', '/api/toolkits')).status, 200);
    assert.deepEqual((await send('GET', '/api/profile')).body.user.activeFieldIds, ['data-science']);
  });

  it('answers a body that is not JSON with 400, never 500', async () => {
    for (const url of ['/api/fields/active', '/api/bookmarks/toggle', '/api/doctor/fix', '/api/projects/x']) {
      const method = url === '/api/projects/x' ? 'PATCH' : 'POST';
      const res = await send(method, url, 'fieldId=x', 'text/plain');
      assert.ok(res.status >= 400 && res.status < 500, `${url}: ${res.status}`);
    }
  });

  it('runs only the listed safe fixes: names of built-in object properties are unknown fixes', async () => {
    const before = count('SELECT COUNT(*) AS n FROM activity_history');
    for (const fixId of ['__proto__', 'constructor', 'toString', 'hasOwnProperty']) {
      const res = await send('POST', '/api/doctor/fix', { fixId });
      assert.deepEqual(res.body, { ok: false, verified: false, output: 'Unknown or unapproved diagnostic fix ID.' }, fixId);
    }
    assert.equal((await send('POST', '/api/doctor/fix', { fixId: ['fix-ensurepip'] })).status, 400);
    assert.equal(count('SELECT COUNT(*) AS n FROM activity_history'), before, 'nothing was run or recorded');
  });

  it('refuses a scan for a field that does not exist instead of storing it', async () => {
    assert.equal((await send('POST', '/api/doctor/scan', { mode: 'quick', fieldId: { a: 1 } })).status, 400);
    assert.equal((await send('POST', '/api/doctor/scan', { mode: 'quick', fieldId: 5 })).status, 400);
    assert.equal(count('SELECT COUNT(*) AS n FROM diagnostic_reports'), 0);
  });

  it('refuses answers, bookmarks and chat messages of the wrong shape or size', async () => {
    assert.equal((await send('POST', '/api/learning/disciplines/data-science/placement', { answers: 'x' })).status, 400);
    assert.equal((await send('POST', '/api/learning/modules/ds-1-values/assessment', { answers: ['x'] })).status, 400);
    assert.equal((await send('POST', '/api/bookmarks/toggle', {})).status, 400);
    assert.equal((await send('POST', '/api/bookmarks/toggle', { itemType: 'module', itemId: 'x'.repeat(5000) })).status, 400);
    const chats = count('SELECT COUNT(*) AS n FROM ai_conversations');
    assert.equal((await send('POST', '/api/ai/chat', { message: 'x'.repeat(8001) })).status, 400);
    assert.equal(count('SELECT COUNT(*) AS n FROM ai_conversations'), chats);
  });

  it('accepts only lists of texts for a new field, so the field list keeps loading', async () => {
    const res = await send('POST', '/api/fields', { name: 'Probe Field', essentialSkills: 'not a list' });
    assert.equal(res.status, 400);
    assert.equal((await send('POST', '/api/fields', { name: 'Probe Field', recommendedLearningOrder: [{ a: 1 }] })).status, 400);
    assert.equal((await send('POST', '/api/fields', { name: 'x'.repeat(81) })).status, 400);
    assert.equal((await send('POST', '/api/environments', { name: 'e', envVars: 'text' })).status, 400);
    assert.equal((await send('POST', '/api/environments', { name: 'e', fieldId: { a: 1 } })).status, 400);
    assert.equal((await send('GET', '/api/fields')).status, 200);
  });

  it('refuses a damaged backup as a whole, and the pages that read it keep working', async () => {
    const dir = path.join(dataDir, 'backups');
    fs.mkdirSync(dir, { recursive: true });
    const envCount = count('SELECT COUNT(*) AS n FROM environment_profiles');
    fs.writeFileSync(path.join(dir, 'damaged-env.json'), JSON.stringify({
      version: 3,
      environments: [{ id: 'x', name: 'x', field_id: 'data-science', runtime_type: 'python_venv', runtime_version: '3', packages: 'not json', env_vars: '{', export_manifest: '', created_at: 'now' }],
    }));
    fs.writeFileSync(path.join(dir, 'damaged-user.json'), JSON.stringify({ version: 3, user: { username: 'B', activeFieldIds: 'data-science' } }));
    fs.writeFileSync(path.join(dir, 'damaged-list.json'), JSON.stringify({ version: 3, milestones: 'all' }));
    for (const filename of ['damaged-env.json', 'damaged-user.json', 'damaged-list.json']) {
      const res = await send('POST', '/api/backups/restore', { filename });
      assert.equal(res.status, 400, filename);
      assert.match(res.body.error, /damaged .*Nothing was changed/);
    }
    // Before: the first one restored, and GET /api/environments and /api/dashboard answered 500 from then on
    assert.equal(count('SELECT COUNT(*) AS n FROM environment_profiles'), envCount);
    assert.equal((await send('GET', '/api/environments')).status, 200);
    assert.equal((await send('GET', '/api/dashboard')).status, 200);
    // A sound backup made now still restores
    const made = await send('POST', '/api/backups/create');
    assert.equal((await send('POST', '/api/backups/restore', { filename: made.body.filename })).status, 200);
  });

  it('lets two tool scans that overlap share one run', async () => {
    const [a, b] = await Promise.all([send('POST', '/api/tools/scan'), send('POST', '/api/tools/scan')]);
    assert.equal(a.status, 200);
    assert.deepEqual(a.body.results.map((r: { checkedAt: string }) => r.checkedAt), b.body.results.map((r: { checkedAt: string }) => r.checkedAt));
  });

  it('passes on only plain release notes and an https download from the update server, within the time limit', async () => {
    let answer: (res: http.ServerResponse) => void = () => undefined;
    const update = http.createServer((_req, res) => answer(res));
    await new Promise<void>((resolve) => update.listen(0, '127.0.0.1', () => resolve()));
    process.env.DEVLAUNCH_UPDATE_URL = `http://127.0.0.1:${(update.address() as { port: number }).port}/latest.json`;
    try {
      answer = (res) => res.end(JSON.stringify({ version: '99.0.0', notes: 'not a list', downloadUrl: 'javascript:alert(1)', sha256: 'x' }));
      const hostile = (await send('GET', '/api/app/update-check')).body;
      assert.equal(hostile.updateAvailable, true);
      assert.deepEqual(hostile.releaseNotes, []); // before: the text itself, and the Settings page failed on .map
      assert.equal(hostile.downloadUrl, undefined);
      assert.equal(hostile.sha256, undefined);
      // Headers at once, then nothing: before, the request waited for the body without any limit
      answer = (res) => {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.write('{"version":');
      };
      const started = Date.now();
      const stalled = (await send('GET', '/api/app/update-check')).body;
      assert.equal(stalled.source, 'offline_fallback');
      assert.ok(Date.now() - started < 8000);
    } finally {
      delete process.env.DEVLAUNCH_UPDATE_URL;
      update.closeAllConnections();
      update.close();
    }
  });

  it('reports an installer that cannot start once, with the real reason', { skip: process.platform === 'win32' && 'would run the installer' }, async () => {
    // jupyterlab is installed with pip through PowerShell; this computer has no powershell.exe
    db.prepare("INSERT OR REPLACE INTO installed_tool_status (tool_id, installed, checked_at) VALUES ('python', 1, 'now')").run();
    db.prepare("DELETE FROM installed_tool_status WHERE tool_id = 'jupyterlab'").run();
    const queued = await send('POST', '/api/install/queue', { toolIds: ['jupyterlab'] });
    const id = queued.body.jobs[0].id;
    const before = count("SELECT COUNT(*) AS n FROM activity_history WHERE type = 'install'");
    await send('POST', `/api/install/jobs/${id}/approve`);
    let job: any;
    for (let i = 0; i < 50 && job?.status !== 'failed'; i++) {
      await new Promise((r) => setTimeout(r, 50));
      job = (await send('GET', '/api/install/jobs')).body.jobs.find((j: { id: string }) => j.id === id);
    }
    await new Promise((r) => setTimeout(r, 200)); // the 'close' event comes after 'error'
    job = (await send('GET', '/api/install/jobs')).body.jobs.find((j: { id: string }) => j.id === id);
    assert.equal(job.status, 'failed');
    assert.match(job.errorMessage, /ENOENT/); // before: overwritten by "The installer reported an error. (code 0xFFFFFFFE)"
    assert.equal(count("SELECT COUNT(*) AS n FROM activity_history WHERE type = 'install'") - before, 1);
  });
});
