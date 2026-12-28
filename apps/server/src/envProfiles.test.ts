import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

// A throwaway folder: these tests must never touch a real DevLaunch database
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-env-test-'));
process.env.DEVLAUNCH_DB_PATH = path.join(dir, 'devlaunch.db');

const { getDb } = await import('./db/schema.js');
const { seedDatabase } = await import('./db/seed.js');
const { createApp } = await import('./app.js');
const { createSessionToken } = await import('./services/localAccess.js');

const sessionToken = createSessionToken();

/** Found in the Phase 1 QA audit: package names and profile names were accepted without any check. */
describe('environment profiles accept only plain package names', () => {
  const db = getDb();
  seedDatabase(db);
  let server: http.Server;
  let base = '';
  const create = async (body: unknown) => {
    const res = await fetch(`${base}/api/environments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-DevLaunch-Token': sessionToken },
      body: JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };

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

  it('accepts usual package names and version pins', async () => {
    const packages = ['numpy', 'scikit-learn', 'torch>=2.0', 'pandas==2.2.1', '@types/node', 'uvicorn[standard]', 'my_pkg.sub'];
    const r = await create({ name: 'Good one', fieldId: 'data-science', runtimeType: 'python_venv', packages });
    assert.equal(r.status, 201);
    assert.match(r.body.exportManifest, /numpy\nscikit-learn\ntorch>=2\.0/);
  });

  it('refuses names that could run a command when the manifest is used', async () => {
    for (const bad of ['numpy; rm -rf /', '$(calc)', 'a && b', '`id`', 'x|y', "it's", 'a\nb', '-r other.txt'.replace('-', ';'), '../../x ; y']) {
      const r = await create({ name: 'Bad', runtimeType: 'python_venv', packages: ['numpy', bad] });
      assert.equal(r.status, 400, `${JSON.stringify(bad)} should be refused`);
      assert.match(r.body.error, /not a valid package name/);
    }
  });

  it('limits the profile name and the number of packages', async () => {
    assert.equal((await create({ name: 'x'.repeat(81), packages: [] })).status, 400);
    assert.equal((await create({ name: 'many', packages: Array.from({ length: 101 }, (_, i) => `p${i}`) })).status, 400);
    assert.equal((await create({ name: 'x'.repeat(80), packages: [] })).status, 201);
  });

  it('still requires a name', async () => {
    assert.equal((await create({ name: '   ', packages: [] })).status, 400);
  });
});
