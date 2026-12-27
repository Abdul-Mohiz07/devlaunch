import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { initializeSchema } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { listAllTools } from './db/queries.js';

describe('Installation support levels', () => {
  const db = new DatabaseSync(':memory:');
  initializeSchema(db);
  seedDatabase(db);
  const tools = listAllTools(db);
  const level = (id: string) => tools.find((t) => t.id === id)?.installSupport;

  it('gives every tool a level and never claims more than the recipe does', () => {
    for (const t of tools) assert.ok([1, 2, 3, 4].includes(t.installSupport!), t.id);
    // Level 1 and 2 need a real install command and a check, so a tool with neither cannot claim them.
    for (const t of tools.filter((x) => x.installSupport === 1 || x.installSupport === 2)) {
      const r = t.recipes.find((x) => x.os === 'windows' && x.packageManager !== 'web');
      assert.ok(r?.installCommand && r.verifyCommand, `${t.id} has no install and check`);
    }
  });
  it('treats browser tools as nothing to install', () => {
    for (const id of ['google-colab', 'kaggle-notebooks', 'onshape']) assert.equal(level(id), 4);
  });
  it('marks tools that need manual steps as guided', () => {
    for (const id of ['postgresql', 'docker-desktop', 'miniconda']) assert.equal(level(id), 2);
    assert.equal(level('python'), 1);
  });
});

describe('Install plan', () => {
  const mk = () => { const d = new DatabaseSync(':memory:'); initializeSchema(d); seedDatabase(d); return d; };
  const mark = (d: DatabaseSync, id: string) =>
    d.prepare("INSERT OR REPLACE INTO installed_tool_status (tool_id, installed, detected_version, checked_at) VALUES (?, 1, '1', ?)").run(id, new Date().toISOString());

  it('does not queue what is installed or is unknown', async () => {
    const { planInstallations } = await import('./services/installerService.js');
    const d = mk(); const tools = listAllTools(d); mark(d, 'git');
    const win = planInstallations(d, tools, ['git', 'nope', 'nodejs']);
    assert.deepEqual(win.jobs.map((j) => j.toolId), ['nodejs']);
    assert.deepEqual(win.skipped.map((s) => s.reason).sort(), ['already_installed', 'unknown_tool']);
  });
  it('adds a missing prerequisite, and every job still waits for approval', async () => {
    const { planInstallations } = await import('./services/installerService.js');
    const d = mk(); const tools = listAllTools(d);
    const plan = planInstallations(d, tools, ['jupyterlab']);
    assert.deepEqual(plan.jobs.map((j) => j.toolId), ['python', 'jupyterlab']);
    assert.deepEqual(plan.addedForPrerequisites, ['python']);
    assert.ok(plan.jobs.every((j) => j.status === 'awaiting_approval'));
    mark(d, 'python');
    assert.deepEqual(planInstallations(mk(), tools, ['jupyterlab']).jobs.length, 2);
  });
  it('an update may queue an installed tool', async () => {
    const { planInstallations } = await import('./services/installerService.js');
    const d = mk(); mark(d, 'git');
    assert.equal(planInstallations(d, listAllTools(d), ['git'], { update: true }).jobs.length, 1);
  });
});
