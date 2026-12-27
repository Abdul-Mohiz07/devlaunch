// Resource verification record for the learning library.
//
//   node apps/server/content-tools/verify-resources.mjs report   (no network) writes docs/curriculum/RESOURCE_VERIFICATION.md and .json
//   node apps/server/content-tools/verify-resources.mjs check [--only=id1,id2] [--limit=N]   (needs internet) asks every address and saves what answered
//
// Two different things are kept apart on purpose:
//   status     what a person or an agent saw when it OPENED the page and read it. Only this can be VERIFIED_OPEN or VERIFIED_REDIRECT.
//   automated  what a request answered (code, final address, title). A page that answers is not yet the intended course.
// `check` never changes `status`. Use `mark` to record a page that somebody really opened:
//   node apps/server/content-tools/verify-resources.mjs mark <id> <STATUS> "<what you saw>" [--replacement=<url>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const dist = pathToFileURL(path.join(root, 'apps/server/dist/curriculum/')).href;
const { RESOURCES } = await import(dist + 'resources.js');
const { CURRICULA } = await import(dist + 'index.js');
const recordFile = path.join(root, 'docs/curriculum/resource-verification.json');
const STATUSES = ['VERIFIED_OPEN', 'VERIFIED_REDIRECT', 'ACCESS_RESTRICTED', 'PAID', 'BROKEN', 'TIMEOUT', 'UNVERIFIED'];
const record = fs.existsSync(recordFile) ? JSON.parse(fs.readFileSync(recordFile, 'utf8')) : { note: '', resources: {} };
const save = () => {
  fs.mkdirSync(path.dirname(recordFile), { recursive: true });
  fs.writeFileSync(recordFile, JSON.stringify(record, null, 1) + '\n');
};

/** Where each resource is used: lesson links per discipline. */
const usage = new Map();
for (const c of CURRICULA.values()) {
  for (const l of c.levels) for (const m of l.modules) for (const r of m.resources) {
    const u = usage.get(r.id) ?? new Map();
    u.set(c.fieldId, (u.get(c.fieldId) ?? 0) + 1);
    usage.set(r.id, u);
  }
}

// Seed a record for every resource. Only evidence that already exists is used: a page an earlier session opened counts, a listing does not.
for (const r of RESOURCES) {
  const have = record.resources[r.id];
  if (have) { have.url = have.url ?? r.url; continue; }
  record.resources[r.id] = r.checkedVia === 'page'
    ? { url: r.url, status: 'VERIFIED_OPEN', evidence: `Page opened and read by an earlier session on ${r.checkedOn}`, declaredAccess: r.access }
    : { url: r.url, status: 'UNVERIFIED', evidence: `Only ${r.checkedVia === 'source' ? 'a named source page' : 'a listing'} was seen; the page itself was not opened`, declaredAccess: r.access };
}

const [cmd, ...rest] = process.argv.slice(2);
const opt = (k) => rest.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);

if (cmd === 'mark') {
  const [id, status, ...note] = rest.filter((a) => !a.startsWith('--'));
  if (!record.resources[id]) throw new Error(`unknown resource ${id}`);
  if (!STATUSES.includes(status)) throw new Error(`status must be one of ${STATUSES.join(', ')}`);
  const e = record.resources[id];
  e.status = status; e.evidence = note.join(' '); e.markedOn = new Date().toISOString().slice(0, 10);
  const replacement = opt('replacement');
  if (replacement) e.replacement = replacement; // the original address stays in `url`
  save();
  console.log(`${id}: ${status}`);
} else if (cmd === 'check') {
  const only = opt('only')?.split(',');
  const limit = Number(opt('limit') ?? Infinity);
  const todo = RESOURCES.filter((r) => !only || only.includes(r.id)).slice(0, limit);
  let n = 0;
  for (const r of todo) {
    const e = record.resources[r.id];
    const started = Date.now();
    try {
      const res = await fetch(r.url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'DevLaunch-link-check/1.1 (+local, no tracking)' } });
      const html = res.headers.get('content-type')?.includes('html') ? (await res.text()).slice(0, 200000) : '';
      const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, ' ').trim().slice(0, 140) ?? null;
      const code = res.status;
      e.automated = {
        checkedOn: new Date().toISOString().slice(0, 10), httpStatus: code, finalUrl: res.url, redirected: res.url.replace(/\/$/, '') !== r.url.replace(/\/$/, ''), title, ms: Date.now() - started,
        result: code >= 200 && code < 300 ? (res.url.replace(/\/$/, '') !== r.url.replace(/\/$/, '') ? 'ANSWERED_REDIRECTED' : 'ANSWERED') : code === 401 || code === 403 || code === 429 ? 'REFUSED_ASK_A_PERSON' : code === 404 || code === 410 ? 'NOT_FOUND' : 'ERROR',
      };
    } catch (err) {
      e.automated = { checkedOn: new Date().toISOString().slice(0, 10), result: 'NO_ANSWER', error: String(err.cause?.code ?? err.message).slice(0, 120) };
    }
    if (++n % 25 === 0) { save(); console.log(`${n}/${todo.length}`); }
  }
  save();
  console.log(`checked ${n}. Status is unchanged: only a page that somebody opened can be verified.`);
}

// Report
const rows = RESOURCES.map((r) => ({ r, e: record.resources[r.id], u: usage.get(r.id) ?? new Map() }));
const count = (f) => rows.filter(f).length;
const links = (f) => rows.filter(f).reduce((n, x) => n + [...x.u.values()].reduce((a, b) => a + b, 0), 0);
const totalLinks = links(() => true);
const pairs = (f) => rows.filter(f).reduce((n, x) => n + x.u.size, 0); // a resource used by a discipline counts once, however many lessons name it
const totalPairs = pairs(() => true);
const by = Object.fromEntries(STATUSES.map((s) => [s, { resources: count((x) => x.e.status === s), lessonLinks: links((x) => x.e.status === s), disciplineUses: pairs((x) => x.e.status === s) }]));
const auto = {};
for (const x of rows) { const k = x.e.automated?.result ?? 'NOT_RUN'; auto[k] = (auto[k] ?? 0) + 1; }
const replaced = rows.filter((x) => x.e.replacement).length;
const perDiscipline = [...CURRICULA.keys()].sort().map((id) => {
  const o = { id, lessonLinks: 0, resources: new Set(), ...Object.fromEntries(STATUSES.map((s) => [s, 0])) };
  for (const x of rows) { const k = x.u.get(id); if (!k) continue; o.lessonLinks += k; o.resources.add(x.r.id); o[x.e.status] += k; }
  return { ...o, resources: o.resources.size };
});
record.note = 'status = what was seen when a page was opened. automated = what a request answered. They are different. Generated by content-tools/verify-resources.mjs.';
record.summary = { totalResources: RESOURCES.length, totalLessonLinks: totalLinks, totalDisciplineUses: totalPairs, byStatus: by, automatedChecks: auto, replaced };
save();
const md = [
  '# Resource verification', '',
  `Different addresses in the library: **${RESOURCES.length}**. Uses by a discipline (one address used by one discipline counts once): **${totalPairs}**. Links from individual lessons: **${totalLinks}**. The 956 quoted for the compact edition counts the uses of the 44 compact disciplines; Data Science adds the rest.`, '',
  '`status` records what a person or agent saw when the page was **opened and read**. `automated` records what a request answered (code, final address). An answering domain is not a verified course.', '',
  '| Status | Addresses | Discipline uses | Lesson links |', '|---|---:|---:|---:|', ...STATUSES.map((s) => `| ${s} | ${by[s].resources} | ${by[s].disciplineUses} | ${by[s].lessonLinks} |`), '',
  `Replaced with another address: ${replaced}.`, '',
  `Automated checks: ${Object.entries(auto).map(([k, v]) => `${k} ${v}`).join(', ')}.`, '',
  '## By discipline (lesson links)', '', `| Discipline | Links | Resources | ${STATUSES.join(' | ')} |`, `|---|---:|---:|${STATUSES.map(() => '---:').join('|')}|`,
  ...perDiscipline.map((d) => `| ${d.id} | ${d.lessonLinks} | ${d.resources} | ${STATUSES.map((s) => d[s]).join(' | ')} |`), '',
  '## How to verify', '',
  '1. On a computer with internet: `node apps/server/content-tools/verify-resources.mjs check` records the automated answer for every address.',
  '2. Open each page that answered, read it, then record it: `node apps/server/content-tools/verify-resources.mjs mark <id> VERIFIED_OPEN "<what you saw>"`.',
  '3. Pages that were refused, moved or missing need a person: use ACCESS_RESTRICTED, PAID or BROKEN, and `--replacement=<official address>` when a better page exists.',
  '4. Re-run `report` to refresh this file.', '',
  '## Open the pages with the largest use first', '',
  ...rows.filter((x) => x.e.status === 'UNVERIFIED').sort((a, b) => [...b.u.values()].reduce((n, v) => n + v, 0) - [...a.u.values()].reduce((n, v) => n + v, 0)).slice(0, 25).map((x) => `- ${x.r.id}: used in ${[...x.u.values()].reduce((n, v) => n + v, 0)} lessons, ${x.r.url}`),
].join('\n');
fs.writeFileSync(path.join(root, 'docs/curriculum/RESOURCE_VERIFICATION.md'), md + '\n');
console.log(JSON.stringify(record.summary));
