import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
});
