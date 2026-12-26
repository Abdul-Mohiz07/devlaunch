import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Curriculum } from '@devlaunch/shared';
import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { CURRICULA, disciplineStatus } from './curriculum/index.js';
import { RESOURCES, RESOURCE_MAP } from './curriculum/resources.js';
import { validateCurriculum, validateResource } from './curriculum/validate.js';

const db = getDb(':memory:');
seedDatabase(db);
const ids = (table: string) => new Set((db.prepare(`SELECT id FROM ${table}`).all() as Array<{ id: string }>).map((r) => r.id));
const known = { tools: ids('software_tools'), milestones: ids('roadmap_milestones') };

describe('Curriculum content', () => {
  for (const c of CURRICULA.values()) {
    it(`${c.fieldId} has no mistakes`, () => {
      assert.ok(ids('technical_fields').has(c.fieldId));
      assert.deepEqual(validateCurriculum(c, RESOURCE_MAP, known), []);
    });
  }
  it('every resource is described, dated and used', () => {
    assert.deepEqual(RESOURCES.flatMap(validateResource), []);
    assert.equal(RESOURCE_MAP.size, RESOURCES.length, 'duplicate id');
    assert.equal(new Set(RESOURCES.map((r) => r.url)).size, RESOURCES.length, 'duplicate address');
    const used = new Set([...CURRICULA.values()].flatMap((c) => c.levels.flatMap((l) => l.modules.flatMap((m) => m.resources.map((r) => r.id)))));
    assert.deepEqual(RESOURCES.filter((r) => !used.has(r.id)).map((r) => r.id), []);
  });

  it('the validator finds broken content', () => {
    const break_ = (change: (c: Curriculum) => void) => {
      const copy = structuredClone([...CURRICULA.values()][0]);
      change(copy);
      return validateCurriculum(copy, RESOURCE_MAP, known).join('\n');
    };
    const first = (c: Curriculum) => c.levels[0].modules[0];
    assert.match(break_((c) => (first(c).resources[0].id = 'nope')), /unknown resource/);
    assert.match(break_((c) => (c.levels[0].modules[1].id = first(c).id)), /duplicate id/);
    assert.match(break_((c) => (first(c).prerequisites = ['ds-1-git'])), /does not come earlier/);
    assert.match(break_((c) => c.levels.reverse()), /levels must be in order/);
    assert.match(break_((c) => (c.levels[0].projects[0].steps = [])), /steps, deliverables/);
    assert.match(break_((c) => (c.levels[0].projects[0].rubric[0].weight = 1)), /does not add up/);
    assert.match(break_((c) => (first(c).completion = [])), /no completion criteria/);
    assert.match(break_((c) => (first(c).toolIds = ['nope'])), /unknown tool/);
    assert.match(break_((c) => (first(c).lesson = [{ heading: 'x', text: ['Short.'] }])), /only 1 words/);
    assert.match(break_((c) => (c.levels[0].modules[1].why = first(c).why)), /repeats a sentence/);
  });

  it('no discipline is called complete before it is', () => {
    const all = [...ids('technical_fields')];
    assert.equal(all.length, 45);
    assert.deepEqual(all.filter((id) => disciplineStatus(id) === 'complete'), []);
  });
});
