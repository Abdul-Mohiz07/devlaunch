import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { initializeSchema } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { runEnvironmentScan } from './services/doctorService.js';

describe('Environment Doctor does not overstate GPU support', () => {
  it('a detected NVIDIA driver is not reported as TensorFlow GPU support on Windows', { skip: process.platform === 'win32' }, async () => {
    const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-gpu-'));
    fs.writeFileSync(path.join(bin, 'nvidia-smi'), '#!/bin/sh\necho "NVIDIA GeForce GTX 1050, 551.23"\n', { mode: 0o755 });
    const saved = process.env.PATH;
    process.env.PATH = `${bin}${path.delimiter}${saved}`;
    try {
      const db = new DatabaseSync(':memory:');
      initializeSchema(db);
      seedDatabase(db);
      const report = await runEnvironmentScan(db, 'full');
      const gpu = report.issues.find((i) => i.id === 'cuda-ok');
      assert.ok(gpu, 'the GPU is reported');
      assert.match(gpu.title, /GTX 1050/);
      assert.doesNotMatch(gpu.explanation, /supported on this GPU/);
      assert.match(gpu.explanation, /TensorFlow 2\.11 and later cannot use the GPU on native Windows/);
    } finally {
      process.env.PATH = saved;
    }
  });
});
