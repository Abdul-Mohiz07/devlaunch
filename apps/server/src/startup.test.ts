import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { initializeSchema } from './db/schema.js';
import { seedDatabase } from './db/seed.js';

const entry = path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.js');

describe('Startup failures are explained and never touch learner data', () => {
  it('a damaged database stops startup with exit code 3, a plain reason, and the file unchanged', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-startup-'));
    const dbFile = path.join(dir, 'devlaunch.db');
    fs.writeFileSync(dbFile, crypto.randomBytes(9000));
    const before = crypto.createHash('sha256').update(fs.readFileSync(dbFile)).digest('hex');
    const run = spawnSync(process.execPath, [entry], {
      env: { ...process.env, DEVLAUNCH_DB_PATH: dbFile, PORT: '0', DEVLAUNCH_SESSION_TOKEN: 'a'.repeat(64) },
      encoding: 'utf8',
      timeout: 15000,
    });
    assert.equal(run.status, 3);
    assert.match(run.stderr, /DEVLAUNCH_STARTUP_ERROR: Your DevLaunch progress file could not be opened because it is damaged/);
    const after = crypto.createHash('sha256').update(fs.readFileSync(dbFile)).digest('hex');
    assert.equal(after, before);
    assert.deepEqual(fs.readdirSync(dir), ['devlaunch.db']); // nothing created beside it, nothing replaced
  });

  it('damage inside a table that startup does not read is found at startup, not later as a page that always fails', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-startup-'));
    const dbFile = path.join(dir, 'devlaunch.db');
    const db = new DatabaseSync(dbFile);
    initializeSchema(db);
    seedDatabase(db);
    db.prepare("INSERT INTO users (id, username, primary_field_id, active_field_ids, experience_level, status, primary_goal, budget_preference, tool_preference, created_at, updated_at) VALUES ('u', 'Canary', 'data-science', '[]', 'beginner', 'student', 'university', 'free_only', 'balanced', 'now', 'now')").run();
    const page = (db.prepare("SELECT rootpage FROM sqlite_master WHERE name = 'users'").get() as { rootpage: number }).rootpage;
    const pageSize = (db.prepare('PRAGMA page_size').get() as { page_size: number }).page_size;
    db.close();
    const fd = fs.openSync(dbFile, 'r+');
    fs.writeSync(fd, crypto.randomBytes(pageSize), 0, pageSize, (page - 1) * pageSize);
    fs.closeSync(fd);
    const before = crypto.createHash('sha256').update(fs.readFileSync(dbFile)).digest('hex');
    // Before: the server started, and GET /api/profile answered 500 every time
    const run = spawnSync(process.execPath, [entry], {
      env: { ...process.env, DEVLAUNCH_DB_PATH: dbFile, PORT: '0', DEVLAUNCH_SESSION_TOKEN: 'a'.repeat(64) },
      encoding: 'utf8',
      timeout: 15000,
    });
    assert.equal(run.status, 3);
    assert.match(run.stderr, /DEVLAUNCH_STARTUP_ERROR: Your DevLaunch progress file could not be opened because it is damaged/);
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(dbFile)).digest('hex'), before);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('closes the database on Ctrl+C or a stop signal, so the log file is merged and removed', { skip: process.platform === 'win32' && 'Windows has no stop signal for a console-less process' }, async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-startup-'));
    const dbFile = path.join(dir, 'devlaunch.db');
    const child = spawn(process.execPath, [entry], {
      env: { ...process.env, DEVLAUNCH_DB_PATH: dbFile, PORT: '0', DEVLAUNCH_SESSION_TOKEN: 'a'.repeat(64) },
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    await new Promise<void>((resolve) => child.stdout!.on('data', (d) => String(d).includes('listening') && resolve()));
    assert.ok(fs.existsSync(`${dbFile}-wal`));
    const exited = new Promise<number | null>((resolve) => child.once('exit', (code) => resolve(code)));
    child.kill('SIGTERM');
    assert.equal(await exited, 0); // before: ended by the signal, with the -wal file left behind
    assert.equal(fs.existsSync(`${dbFile}-wal`), false);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
