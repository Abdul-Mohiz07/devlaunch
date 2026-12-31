import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getDb, initializeSchema } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { withTransaction } from './db/transaction.js';

process.env.DEVLAUNCH_DB_PATH = ':memory:';

describe('Transactions keep the real error and never leave half a change', () => {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE t (v TEXT)');
  const count = () => (db.prepare('SELECT COUNT(*) AS n FROM t').get() as { n: number }).n;

  it('rolls everything back when the work fails', () => {
    assert.throws(() => withTransaction(db, () => {
      db.prepare('INSERT INTO t VALUES (?)').run('a');
      throw new Error('stop');
    }), /stop/);
    assert.equal(count(), 0);
    assert.equal(db.isTransaction, false);
  });

  it('reports a full disk as a full disk, although SQLite has already rolled back', () => {
    // Before: the code's own ROLLBACK failed and the caller saw "cannot rollback - no transaction is active"
    db.exec('PRAGMA max_page_count = 3');
    try {
      assert.throws(() => withTransaction(db, () => {
        db.prepare('INSERT INTO t VALUES (?)').run('x'.repeat(100_000));
      }), /database or disk is full/);
    } finally {
      db.exec('PRAGMA max_page_count = 1073741823');
    }
    assert.equal(db.isTransaction, false);
    assert.equal(count(), 0);
    withTransaction(db, () => db.prepare('INSERT INTO t VALUES (?)').run('next')); // still usable
    assert.equal(count(), 1);
  });

  it('refuses work that waits on a promise, so no other request can write into the transaction', () => {
    assert.throws(() => withTransaction(db, () => Promise.resolve(db.prepare('INSERT INTO t VALUES (?)').run('async'))), /cannot wait/);
    assert.equal(count(), 1);
    assert.equal(db.isTransaction, false);
  });
});

describe('Schema upgrades are all or nothing', () => {
  it('a failing upgrade step leaves the old database exactly as it was, so the next start can finish it', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-schema-'));
    const file = path.join(dir, 'devlaunch.db');
    const db = getDb(file);
    seedDatabase(db);
    // A 0.7 database: milestones had only `completed`. Upgrading adds `status` and then copies `completed` into it.
    db.exec(`
      UPDATE roadmap_milestones SET completed = 1 WHERE id = 'ds-m1';
      ALTER TABLE roadmap_milestones DROP COLUMN status;
      CREATE TRIGGER stop_upgrade BEFORE UPDATE ON roadmap_milestones BEGIN SELECT RAISE(ABORT, 'power cut'); END;
    `);
    const columns = () => (db.prepare('PRAGMA table_info(roadmap_milestones)').all() as Array<{ name: string }>).map((c) => c.name);
    // Before: the new column stayed although copying the progress into it failed, and the next start skipped the copy
    assert.throws(() => initializeSchema(db), /power cut/);
    assert.equal(columns().includes('status'), false, 'the half-done upgrade was rolled back');
    db.exec('DROP TRIGGER stop_upgrade');
    initializeSchema(db);
    const row = db.prepare("SELECT status FROM roadmap_milestones WHERE id = 'ds-m1'").get() as { status: string };
    assert.equal(row.status, 'completed', 'the next start completes the upgrade and keeps the progress');
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('starting twice changes nothing the second time', () => {
    const db = getDb(':memory:');
    seedDatabase(db);
    const snapshot = () => JSON.stringify(db.prepare("SELECT version FROM schema_migrations ORDER BY version").all());
    const before = snapshot();
    initializeSchema(db);
    seedDatabase(db);
    assert.equal(snapshot(), before);
    db.close();
  });
});
