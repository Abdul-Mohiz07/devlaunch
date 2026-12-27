// Writes docs/curriculum/CATALOGUE.md from the content that ships with the app. Run it after a build:
//   node apps/server/content-tools/catalogue.mjs
import fs from 'node:fs';
import { CURRICULA, statusSteps, disciplineStatus } from '../dist/curriculum/index.js';
import { RESOURCE_MAP } from '../dist/curriculum/resources.js';
import { getDb } from '../dist/db/schema.js';
import { seedDatabase } from '../dist/db/seed.js';
import { listAllFields } from '../dist/db/queries.js';

const db = getDb(':memory:');
seedDatabase(db);
const fields = listAllFields(db);
const STATUS = {
  not_started: 'Not started', in_preparation: 'In preparation', content_written: 'Content written', awaiting_human_review: 'Awaiting human review',
  awaiting_learner_trial: 'Awaiting learner trial', complete: 'Completed and approved',
};
const CHECKED = { page: 'page opened', source: 'public source compared', listing: 'link found, page not opened' };
const LEVELS = ['Orientation', 'Beginner', 'Foundation', 'Intermediate', 'Advanced', 'Expert'];
const sum = (list) => list.reduce((a, b) => a + b, 0);

const rows = fields.map((f) => {
  const c = CURRICULA.get(f.id);
  if (!c) return { f, c, modules: [], projects: [], resources: [] };
  const modules = c.levels.flatMap((l) => l.modules);
  return { f, c, modules, projects: c.levels.flatMap((l) => l.projects), resources: [...new Set(modules.flatMap((m) => m.resources.map((r) => r.id)))].map((id) => RESOURCE_MAP.get(id)) };
});
const written = rows.filter((r) => r.c);
const out = ['# Catalogue of the learning content', '',
  `Made from the files of the app by \`apps/server/content-tools/catalogue.mjs\`. ${written.length} of ${fields.length} disciplines are written. Nobody outside the project has reviewed or tried a path unless its status says so.`, '',
  `Total: ${sum(rows.map((r) => r.modules.length))} modules, ${sum(rows.map((r) => r.projects.length))} projects, ${sum(rows.map((r) => sum(r.modules.map((m) => m.assessment.length))))} questions, ${sum(rows.map((r) => sum(r.modules.map((m) => m.exercises.length))))} exercises.`, '',
  '| Discipline | Levels | Modules | Projects | Questions | Exercises | Resources (opened / source / link only) | Edition | Status |', '|---|---|---|---|---|---|---|---|---|'];
for (const { f, c, modules, projects, resources } of rows) {
  const by = (v) => resources.filter((r) => r.checkedVia === v).length;
  out.push(c
    ? `| ${f.name} | ${c.levels.length} of 6 | ${modules.length} | ${projects.length} | ${sum(modules.map((m) => m.assessment.length))} | ${sum(modules.map((m) => m.exercises.length))} | ${resources.length} (${by('page')} / ${by('source')} / ${by('listing')}) | ${c.edition === 'compact' ? 'compact' : 'full'} | ${STATUS[disciplineStatus(f.id)]} |`
    : `| ${f.name} | 0 of 6 | 0 | 0 | 0 | 0 | 0 | - | ${STATUS.not_started} |`);
}
for (const { f, c, modules, projects, resources } of written) {
  out.push('', `## ${f.name}`, '', c.introduction[0], '', `Study time: about ${sum(modules.map((m) => m.hours)) + sum(projects.map((p) => p.hours))} hours with all projects.`);
  c.levels.forEach((l, i) => {
    out.push('', `### ${LEVELS[i]}`, '', l.goal, '');
    for (const m of l.modules) out.push(`- **${m.title}** (${m.hours} h): ${m.topics.join(', ')}`);
    for (const p of l.projects) out.push(`- Project: **${p.title}** (${p.hours} h)`);
  });
  out.push('', `Roles: ${c.careers.map((r) => r.title).join(', ')}.`, '', `Resources: ${resources.map((r) => `[${r.title}](${r.url}) (${CHECKED[r.checkedVia]})`).join('; ')}.`, '',
    `Quality steps: ${statusSteps(f.id).filter((s) => s.needed).map((s) => `${s.step.replaceAll('_', ' ')}: ${s.done ? 'done' : 'open'}`).join(', ')}.`);
}
fs.writeFileSync(new URL('../../../docs/curriculum/CATALOGUE.md', import.meta.url), `${out.join('\n')}\n`);
console.log(`${written.length} disciplines, ${out.length} lines`);
