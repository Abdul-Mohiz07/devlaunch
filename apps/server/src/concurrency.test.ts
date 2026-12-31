import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getDb } from './db/schema.js';
import { withTransaction } from './db/transaction.js';

/** Another process (the reminder check, reminder.js) holds the write lock for a moment, as BEGIN IMMEDIATE does. */
async function holdWriteLock(file: string, ms: number): Promise<{ released: Promise<void> }> {
  const code = `const { DatabaseSync } = require('node:sqlite'); const db = new DatabaseSync(${JSON.stringify(file)});
    db.exec('BEGIN IMMEDIATE'); process.stdout.write('locked'); const end = Date.now() + ${ms}; while (Date.now() < end) {}
    db.exec('COMMIT'); db.close();`;
  const child = spawn(process.execPath, ['--no-warnings', '-e', code]);
  await new Promise((resolve) => child.stdout.once('data', resolve));
  // Wrapped: an async function that returned the promise itself would wait for it
  return { released: new Promise((resolve) => child.once('exit', () => resolve())) };
}

describe('A short write by another process makes DevLaunch wait, not fail', () => {
  it('a transaction that reads before it writes waits for the lock (busy_timeout) instead of failing at once', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-busy-'));
    const file = path.join(dir, 'devlaunch.db');
    const db = new DatabaseSync(file);
    db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; CREATE TABLE t (v TEXT);');
    const { released } = await holdWriteLock(file, 300);
    withTransaction(db, () => {
      db.prepare('SELECT COUNT(*) FROM t').get();
      db.prepare('INSERT INTO t VALUES (?)').run('after the other writer');
    });
    await released;
    assert.equal((db.prepare('SELECT COUNT(*) AS n FROM t').get() as { n: number }).n, 1);
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('startup (schema upgrade) waits while the reminder check writes, instead of saying the file is in use', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-busy-'));
    const file = path.join(dir, 'devlaunch.db');
    getDb(file).close(); // an existing database
    const { released } = await holdWriteLock(file, 300);
    const db = getDb(file); // before the fix: "database is locked" at once
    await released;
    assert.equal(db.isOpen, true);
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
