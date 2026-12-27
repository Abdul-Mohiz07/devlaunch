// Records pages that somebody (a person, or an agent driving a real browser) really opened and read.
//   node apps/server/content-tools/apply-opened.mjs results.tsv      (lines: address <TAB> STATUS <TAB> what was seen)
// Same rules as `verify-resources.mjs mark`: only a listed STATUS is accepted, the address must already be in the library, and an entry that is
// already VERIFIED_* is never downgraded by a later file (to change one, use `mark`).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const file = path.join(root, 'docs/curriculum/resource-verification.json');
const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
const STATUSES = ['VERIFIED_OPEN', 'VERIFIED_REDIRECT', 'ACCESS_RESTRICTED', 'PAID', 'BROKEN', 'TIMEOUT', 'UNVERIFIED'];
const byUrl = new Map(Object.entries(rec.resources).map(([id, e]) => [e.url, id]));
let n = 0; const skipped = [];
for (const line of fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/).filter(Boolean)) {
  const [url, status, ...note] = line.split('\t');
  const id = byUrl.get(url);
  if (!id) { skipped.push([url, 'not in the library']); continue; }
  if (!STATUSES.includes(status)) { skipped.push([url, 'bad status ' + status]); continue; }
  const e = rec.resources[id];
  if (e.status.startsWith('VERIFIED') && !status.startsWith('VERIFIED')) { skipped.push([url, 'already ' + e.status]); continue; }
  e.status = status; e.evidence = note.join(' '); e.markedOn = new Date().toISOString().slice(0, 10); e.method = 'opened in a real browser pane and read';
  n++;
}
fs.writeFileSync(file, JSON.stringify(rec, null, 1) + '\n');
console.log(`recorded ${n}; skipped ${skipped.length}`); for (const s of skipped) console.log('  skipped', s.join(' | '));
