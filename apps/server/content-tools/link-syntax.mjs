// Static link audit (no network): collects every web address the product can show and checks its syntax.
//   node apps/server/content-tools/link-syntax.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const dist = pathToFileURL(path.join(root, 'apps/server/dist/')).href;
const { RESOURCES } = await import(dist + 'curriculum/resources.js');
const { CURRICULA } = await import(dist + 'curriculum/index.js');
const found = new Map(); // url -> Set(where)
const add = (u, where) => { if (!found.has(u)) found.set(u, new Set()); found.get(u).add(where); };
const textOnly = new Set(); // addresses that only appear inside lesson text or code samples: not clickable
const walk = (v, where, key = '') => {
  if (typeof v === 'string') { for (const m of v.matchAll(/https?:\/\/[^\s"'<>)\]]+/g)) { const u = m[0].replace(/[.,;]+$/, ''); if (/url|website|link|href/i.test(key) && v === m[0]) add(u, where); else textOnly.add(u); } }
  else if (Array.isArray(v)) v.forEach((x) => walk(x, where, key));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, where, k);
};
for (const r of RESOURCES) add(r.url, 'resource:' + r.id);
for (const [id, c] of CURRICULA) walk(c, 'curriculum:' + id);
// tools and seed data
const { DatabaseSync } = await import('node:sqlite');
const { initializeSchema } = await import(dist + 'db/schema.js');
const { seedDatabase } = await import(dist + 'db/seed.js');
const db = new DatabaseSync(':memory:'); initializeSchema(db); seedDatabase(db);
for (const t of db.prepare('SELECT * FROM software_tools').all()) { walk(t, 'tool:' + t.id); }
for (const t of db.prepare('SELECT * FROM installation_recipes').all()) walk(t, 'recipe:' + (t.tool_id ?? t.id));
const problems = [];
for (const [u, w] of found) {
  let p; try { p = new URL(u); } catch { problems.push([u, 'not a valid URL', [...w][0]]); continue; }
  if (p.protocol !== 'https:') problems.push([u, 'not https', [...w][0]]);
  if (/\s/.test(u)) problems.push([u, 'whitespace', [...w][0]]);
  if (!p.hostname.includes('.')) problems.push([u, 'host has no dot', [...w][0]]);
  if (/^(localhost|127\.|10\.|192\.168\.)/.test(p.hostname)) problems.push([u, 'local address', [...w][0]]);
}
const hosts = new Map(); for (const u of found.keys()) { try { const h = new URL(u).hostname; hosts.set(h, (hosts.get(h) ?? 0) + 1); } catch { /* counted in problems */ } }
console.log(JSON.stringify({ uniqueUrls: found.size, resourcesInLibrary: RESOURCES.length, hosts: hosts.size, problems: problems.length, textOnlyNotClickable: textOnly.size }));
for (const p of problems) console.log('PROBLEM', p.join(' | '));
fs.writeFileSync(path.join(root, 'docs/curriculum/all-urls.txt'), [...found.keys()].sort().join('\n') + '\n');
console.log([...hosts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([h, n]) => `${h} ${n}`).join('\n'));
