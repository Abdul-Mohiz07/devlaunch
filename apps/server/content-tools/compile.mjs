// Turns the authors' files of one discipline into the content file that ships with the app, and refuses weak content.
//   node compile.mjs <author folder>/<field-id> [--partial] [--show] [--write]
// It shuffles the answers, gives every part a stable id, runs the code samples and stores what they print,
// recalculates every numeric answer, and checks depth, links and style. See docs/curriculum/AUTHORING.md.
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.join(here, '..', 'src', 'curriculum', 'content');
const meta = JSON.parse(fs.readFileSync(path.join(here, 'meta.json'), 'utf8')); // codes, tools and old stages per discipline
const LEVELS = ['orientation', 'beginner', 'foundation', 'intermediate', 'advanced', 'expert'];

const dir = path.resolve(process.argv[2]);
const fieldId = path.basename(dir);
const field = meta.fields[fieldId];
if (!field) throw new Error(`Unknown discipline ${fieldId}`);
const code = field.code;
const compact = process.argv.includes('--compact'); // the shorter first edition: smaller minimums, the same correctness checks
const partial = process.argv.includes('--partial'); // while writing: checks the levels that exist, and skips the totals
const errors = [];
const warnings = [];
const fail = (where, what) => errors.push(`${where}: ${what}`);
const allFile = path.join(dir, 'all.mjs'); // compact edition: one file { index, levels: [six levels] }
const all = compact && fs.existsSync(allFile) ? (await import(pathToFileURL(allFile).href)).default : null;
const load = async (name) => {
  if (all) return name === 'index.mjs' ? all.index : all.levels[Number(name.match(/\d/)[0])];
  const file = path.join(dir, name);
  if (!fs.existsSync(file)) {
    if (partial) return name === 'index.mjs' ? {} : { goal: '-', modules: [], projects: [] };
    fail(name, 'is missing');
    return null;
  }
  try {
    return (await import(pathToFileURL(file).href)).default;
  } catch (err) {
    fail(name, `cannot be read: ${err.message}`);
    return null;
  }
};

// ---------- running code ----------
const cacheFile = path.join(os.tmpdir(), `devlaunch-content-${fieldId}.json`);
const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
const SQL = `import sqlite3,sys
db=sqlite3.connect(':memory:');s=open('main.sql').read();part=''
for line in s.splitlines(True):
    part+=line
    if sqlite3.complete_statement(part):
        for r in db.execute(part): print(' | '.join('NULL' if x is None else str(x) for x in r))
        part=''
if part.strip():
    for r in db.execute(part): print(' | '.join('NULL' if x is None else str(x) for x in r))`;
const env = { ...process.env, PYTHONWARNINGS: 'ignore', MPLBACKEND: 'Agg', OMP_NUM_THREADS: '1' };
const sh = (cwd, file, args, input) => execFileSync(file, args, { cwd, encoding: 'utf8', timeout: 60_000, env, input, stdio: ['pipe', 'pipe', 'pipe'] });
const RUN = {
  python: (d, c) => (fs.writeFileSync(path.join(d, 'main.py'), c), sh(d, 'python3', ['main.py'])),
  javascript: (d, c) => (fs.writeFileSync(path.join(d, 'main.mjs'), c), sh(d, 'node', ['--no-warnings', 'main.mjs'])),
  typescript: (d, c) => (fs.writeFileSync(path.join(d, 'main.mts'), c), sh(d, 'node', ['--no-warnings', '--experimental-strip-types', 'main.mts'])),
  c: (d, c) => (fs.writeFileSync(path.join(d, 'main.c'), c), sh(d, 'gcc', ['-std=c11', '-Wall', '-o', 'main', 'main.c', '-lm', '-lpthread']), sh(d, './main', [])),
  cpp: (d, c) => (fs.writeFileSync(path.join(d, 'main.cpp'), c), sh(d, 'g++', ['-std=c++17', '-o', 'main', 'main.cpp', '-lpthread']), sh(d, './main', [])),
  java: (d, c) => (fs.writeFileSync(path.join(d, 'Main.java'), c), sh(d, 'java', ['Main.java'])),
  go: (d, c) => (fs.writeFileSync(path.join(d, 'main.go'), c), sh(d, 'go', ['run', 'main.go'])),
  rust: (d, c) => (fs.writeFileSync(path.join(d, 'main.rs'), c), sh(d, 'rustc', ['-o', 'main', 'main.rs']), sh(d, './main', [])),
  bash: (d, c) => (fs.writeFileSync(path.join(d, 'main.sh'), c), sh(d, 'bash', ['main.sh'])),
  sql: (d, c) => (fs.writeFileSync(path.join(d, 'main.sql'), c), sh(d, 'python3', ['-c', SQL])),
  verilog: (d, c) => (fs.writeFileSync(path.join(d, 'main.v'), c), sh(d, 'iverilog', ['-g2012', '-o', 'main', 'main.v']), sh(d, 'vvp', ['-n', 'main'])),
  octave: (d, c) => (fs.writeFileSync(path.join(d, 'main.m'), c), sh(d, 'octave', ['--no-gui', '--quiet', 'main.m'])),
  spice: (d, c) => (fs.writeFileSync(path.join(d, 'main.cir'), c), sh(d, 'ngspice', ['-b', 'main.cir'])),
};
/** Languages that can be checked for mistakes here, but not run */
const lib = process.env.DEVLAUNCH_CONTENT_LIBS ?? here;
const CHECK = {
  solidity: (d, c) => sh(lib, 'node', ['-e', `const s=require('solc');const o=JSON.parse(s.compile(JSON.stringify({language:'Solidity',sources:{'a.sol':{content:require('fs').readFileSync(0,'utf8')}},settings:{outputSelection:{'*':{'*':['abi']}}}})));const e=(o.errors||[]).filter(x=>x.severity==='error');if(e.length){console.error(e[0].formattedMessage);process.exit(1)}`], c),
  jsx: (d, c) => sh(lib, 'node', ['-e', `require('esbuild').transformSync(require('fs').readFileSync(0,'utf8'),{loader:'jsx'})`], c),
  tsx: (d, c) => sh(lib, 'node', ['-e', `require('esbuild').transformSync(require('fs').readFileSync(0,'utf8'),{loader:'tsx'})`], c),
  css: (d, c) => sh(lib, 'node', ['-e', `require('esbuild').transformSync(require('fs').readFileSync(0,'utf8'),{loader:'css',logLevel:'silent'})`], c),
  json: (d, c) => JSON.parse(c) && '',
  yaml: (d, c) => sh(d, 'python3', ['-c', 'import sys,yaml;list(yaml.safe_load_all(sys.stdin))'], c),
};
const ALIASES = { js: 'javascript', ts: 'typescript', py: 'python', 'c++': 'cpp', sh: 'bash', shell: 'bash', matlab: 'octave', yml: 'yaml' };
const counts = { codeRun: 0, codeShown: 0, calculations: 0 };
function run(lang, text, where) {
  const key = crypto.createHash('sha256').update(`${lang}\n${text}`).digest('hex');
  if (cache[key] !== undefined) return cache[key];
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'lesson-'));
  try {
    const out = RUN[lang](d, text).replace(/\s+$/, '');
    cache[key] = out;
    return out;
  } catch (err) {
    fail(where, `the code does not run: ${String(err.stderr || err.message).trim().split('\n').slice(-3).join(' / ').slice(0, 400)}`);
    return null;
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
}
/** Adds lang, code and output. Languages that cannot be run here are shown without output. */
function codePart(c, where) {
  if (!c) return {};
  const lang = ALIASES[c.lang] ?? c.lang ?? 'python';
  const text = String(c.code ?? '').replace(/^\n/, '').replace(/\s+$/, '');
  if (!text) return (fail(where, 'empty code'), {});
  if (text.split('\n').some((l) => l.length > 110)) warnings.push(`${where}: a code line is longer than 110 characters`);
  if (c.run === false || !RUN[lang]) {
    counts.codeShown++;
    if (CHECK[lang]) {
      try {
        CHECK[lang](os.tmpdir(), text);
      } catch (err) {
        fail(where, `the ${lang} code has a mistake: ${String(err.stderr || err.message).trim().split('\n').slice(0, 4).join(' / ').slice(0, 400)}`);
      }
    }
    return { code: text, lang };
  }
  const output = run(lang, text, where);
  counts.codeRun++;
  if (output === '') fail(where, 'the code prints nothing. Print a result, or set run: false');
  if (output && output.length > 1500) fail(where, 'the output is longer than 1500 characters');
  return { code: text, lang, output: output ?? '' };
}

// ---------- expanding ----------
const sum = (list) => list.reduce((a, b) => a + b, 0);
const words = (text) => String(text).trim().split(/\s+/).length;
const files = await Promise.all(LEVELS.map((_, i) => load(`level-${i}.mjs`)));
const index = await load('index.mjs');
const moduleIds = new Map(); // key -> id
files.forEach((l, n) => l?.modules?.forEach((m) => {
  if (moduleIds.has(m.key)) fail(`level ${n}`, `the module key "${m.key}" is used twice`);
  moduleIds.set(m.key, `${code}-${n}-${m.key}`);
}));
const projectIds = new Map();
files.forEach((l, n) => l?.projects?.forEach((p) => {
  if (projectIds.has(p.key)) fail(`level ${n}`, `the project key "${p.key}" is used twice`);
  projectIds.set(p.key, `${code}-p${n}-${p.key}`);
}));
const lookup = (map, key, where, what) => map.get(key) ?? (fail(where, `unknown ${what} "${key}"`), key);
/** The author writes the right answer first. Its place is fixed by the id, so it never changes between builds. */
function shuffle(list, id) {
  const order = list.map((text, i) => ({ text, i, h: crypto.createHash('md5').update(`${id}/${text}`).digest('hex') })).sort((a, b) => (a.h < b.h ? -1 : 1));
  return { options: order.map((o) => o.text), answer: order.findIndex((o) => o.i === 0) };
}
// Compact edition: sensible defaults keep the files short. Nothing is invented: the transitions come from the order.
if (compact) {
  const order = files.flatMap((l) => l?.modules ?? []);
  order.forEach((m, i) => {
    m.topics ??= Object.keys(m.terms ?? {});
    m.hours ??= 2;
    if (m.after === undefined && i) m.after = [order[i - 1].key];
    m.completion ??= ['You can do the practice task without looking at the lesson', 'You scored at least 70% in the assessment'];
    m.bridge ??= order[i + 1] ? `Next: ${order[i + 1].title}.` : 'This is the last module. Continue with a project or a specialization.';
  });
  files.forEach((l) => l?.projects?.forEach((p) => { p.hours ??= 8; p.requires ??= [l.modules.at(-1)?.key].filter(Boolean); }));
}
const calculations = [];
const curriculum = index && files.every(Boolean) && {
  fieldId, ...(compact ? { edition: 'compact' } : {}),
  introduction: index.introduction, whoFor: index.whoFor, prerequisites: index.prerequisites, start: index.start, equipment: index.equipment,
  levels: files.map((l, n) => ({
    id: LEVELS[n],
    goal: l.goal,
    modules: l.modules.map((m, k) => {
      const id = moduleIds.get(m.key);
      const base = `${code}-${n}-${k + 1}`;
      return {
        id, title: m.title, why: m.why, hours: m.hours,
        prerequisites: (m.after ?? []).map((x) => lookup(moduleIds, x, id, 'module')),
        objectives: m.objectives, topics: m.topics,
        terms: Object.entries(m.terms ?? {}).map(([term, meaning]) => ({ term, meaning })),
        lesson: (m.lesson ?? []).map(([heading, text, c]) => ({ heading, text, ...codePart(c, `${id} / ${heading}`) })),
        example: m.example,
        resources: Object.entries(m.resources ?? {}).map(([r, use]) => ({ id: r, use })),
        exercises: (m.exercises ?? []).map(([task, check, hint], i) => ({ id: `${base}-e${i + 1}`, task, check, ...(hint ? { hint } : {}) })),
        toolIds: m.tools ?? [], ...(m.otherTools?.length ? { otherTools: m.otherTools } : {}), skills: m.skills,
        assessment: (m.quiz ?? []).map((q, i) => {
          const qid = `${base}-q${i + 1}`;
          const c = q.code ? { code: String(q.code).replace(/^\n/, '').replace(/\s+$/, ''), lang: ALIASES[q.lang] ?? q.lang ?? 'python' } : {};
          if (q.n !== undefined) {
            if (q.calc) calculations.push({ id: qid, calc: q.calc, n: q.n, tol: q.tol ?? 0 });
            else if (q.code && RUN[c.lang]) calculations.push({ id: qid, calc: `float(${JSON.stringify(run(c.lang, c.code, qid) ?? 'nan')})`, n: q.n, tol: q.tol ?? 0 });
            else fail(qid, 'a numeric answer needs calc: a Python expression that gives the answer');
            return { id: qid, kind: 'number', prompt: q.q, ...c, answer: q.n, tolerance: q.tol ?? 0, ...(q.unit ? { unit: q.unit } : {}), why: q.why };
          }
          if (!Array.isArray(q.a)) return (fail(qid, 'needs a (options) or n (a number)'), { id: qid, kind: 'choice', prompt: q.q, options: ['?', '??', '???'], answer: 0, why: '' });
          if (q.code && q.prints && RUN[c.lang]) {
            const out = run(c.lang, c.code, qid);
            if (out !== null && out !== q.a[0]) fail(qid, `the code prints ${JSON.stringify(out)}, not ${JSON.stringify(q.a[0])}`);
          }
          return { id: qid, kind: 'choice', prompt: q.q, ...c, ...shuffle(q.a, qid), why: q.why };
        }),
        projectIds: (m.projects ?? []).map((x) => lookup(projectIds, x, id, 'project')),
        completion: m.completion, bridge: m.bridge,
        ...(m.replaces?.length ? { replaces: m.replaces } : {}),
      };
    }),
    projects: l.projects.map((p) => ({
      id: projectIds.get(p.key), title: p.title, hours: p.hours, problem: p.problem, useCase: p.useCase, skills: p.skills,
      toolIds: p.tools ?? [], ...(p.otherTools?.length ? { otherTools: p.otherTools } : {}), materials: p.materials,
      requires: (p.requires ?? []).map((x) => lookup(moduleIds, x, projectIds.get(p.key), 'module')),
      steps: p.steps.map(([title, detail]) => ({ title, detail })), deliverables: p.deliverables, expected: p.expected,
      rubric: p.rubric.map(([criterion, weight, full]) => ({ criterion, weight, full })), mistakes: p.mistakes, extensions: p.extensions,
      documentation: p.documentation, portfolio: p.portfolio, interview: p.interview, ...(p.safety ? { safety: p.safety } : {}),
    })),
  })),
  careers: index.careers?.map((c) => ({ title: c.title, stage: c.stage, does: c.does, skills: c.skills, toolIds: c.tools ?? [], interview: c.interview })),
  career: index.career && {
    ...index.career,
    certifications: (index.career.certifications ?? []).map(([id, note]) => {
      const c = meta.certifications[id];
      if (!c) return (fail('index / certifications', `unknown certification "${id}"`), { name: id, issuer: '', note });
      return { name: c.name, issuer: c.issuer, url: c.url, note };
    }),
  },
  readiness: index.readiness, specializations: index.specializations,
};

// ---------- numbers ----------
if (calculations.length) {
  const script = `import json,sys\nfrom math import *\nout=[]\nfor c in json.load(sys.stdin):\n    try: out.append(float(eval(c['calc'])))\n    except Exception as e: out.append(repr(e))\nprint(json.dumps(out))`;
  const results = JSON.parse(sh(os.tmpdir(), 'python3', ['-c', script], JSON.stringify(calculations)));
  calculations.forEach((c, i) => {
    counts.calculations++;
    const r = results[i];
    if (typeof r !== 'number') fail(c.id, `calc fails: ${r}`);
    else if (!(Math.abs(r - c.n) <= Math.max(c.tol, 1e-9 * Math.max(1, Math.abs(c.n))))) fail(c.id, `calc gives ${r}, but the answer says ${c.n} (tolerance ${c.tol})`);
  });
}
fs.writeFileSync(cacheFile, JSON.stringify(cache));

// ---------- depth and style ----------
if (curriculum) {
  const c = curriculum;
  const modules = c.levels.flatMap((l) => l.modules);
  const projects = c.levels.flatMap((l) => l.projects);
  const need = (ok, where, what) => ok || fail(where, what);
  const total = (ok, where, what) => partial || need(ok, where, what);
  const K = compact ? { mods: [18, 26], proj: 2, perLevelMods: 3, perLevelProj: 0, words: 60, sections: 2, obj: 3, topics: 3, terms: 3, ex: 1, q: 3, steps: 5, deliv: 2, mist: 2, ext: 1, rub: 3, res: 3, checked: 0, roles: 2, entry: 1, routes: 2, ready: 5, spec: 2, intro: 1, overview: 100 } : { mods: [20, 28], proj: 9, perLevelMods: 2, perLevelProj: 1, words: 330, sections: 4, obj: 3, topics: 4, terms: 4, ex: 3, q: 4, steps: 6, deliv: 3, mist: 3, ext: 2, rub: 4, res: 15, checked: 8, roles: 5, entry: 2, routes: 3, ready: 8, spec: 3, intro: 2, overview: 200 };
  total(modules.length >= K.mods[0] && modules.length <= K.mods[1], 'curriculum', `needs ${K.mods[0]} to ${K.mods[1]} modules, has ${modules.length}`);
  total(projects.length >= K.proj, 'curriculum', `needs ${K.proj} or more projects, has ${projects.length}`);
  for (const l of c.levels) {
    total(l.modules.length >= (compact && l.id === 'orientation' ? 2 : K.perLevelMods), l.id, `needs ${K.perLevelMods} or more modules`);
    total(l.projects.length >= K.perLevelProj, l.id, 'needs a project');
    need(l.goal, l.id, 'has no goal');
  }
  for (const m of modules) {
    const text = m.lesson.flatMap((s) => s.text).join(' ');
    need(words(text) >= K.words, m.id, `the lesson has ${words(text)} words, ${K.words} are the minimum`);
    need(m.lesson.length >= K.sections, m.id, `the lesson needs ${K.sections} or more sections`);
    need(m.lesson.every((s) => s.heading && s.text?.length && s.text.every((p) => typeof p === 'string' && p.length > (compact ? 25 : 40))), m.id, 'every section needs a heading and paragraphs');
    need(m.objectives?.length >= K.obj && m.topics?.length >= K.topics && m.terms.length >= K.terms && m.skills?.length >= 2, m.id, `needs ${K.obj} objectives, ${K.topics} topics, ${K.terms} terms and 2 skills`);
    need(m.exercises.length >= K.ex, m.id, `needs ${K.ex} or more exercises`);
    need(m.assessment.length >= K.q, m.id, `needs ${K.q} or more questions`);
    need(m.completion?.length >= 2 && m.bridge && m.why && m.example, m.id, 'why, example, bridge or completion is missing');
    need(compact || m.resources.length >= 1, m.id, 'needs a resource');
    for (const r of m.resources) need(meta.resources[r.id], m.id, `unknown resource "${r.id}"`);
    for (const t of m.toolIds) need(meta.tools.includes(t), m.id, `unknown tool "${t}"; put it into otherTools`);
    for (const q of m.assessment) need(q.why && q.why.length > 15, q.id, 'needs an explanation');
    for (const r of m.replaces ?? []) need(field.stages.some((s) => s.id === r), m.id, `unknown old stage "${r}"`);
  }
  for (const p of projects) {
    need(p.steps.length >= K.steps && p.steps.every((s) => s.title && s.detail?.length > 30), p.id, 'needs 6 or more steps with details');
    need(p.deliverables?.length >= K.deliv && p.mistakes?.length >= K.mist && p.extensions?.length >= K.ext, p.id, `needs ${K.deliv} deliverables, ${K.mist} mistakes and ${K.ext} extensions`);
    need(p.rubric.length >= K.rub && sum(p.rubric.map((r) => r.weight)) === 100 && p.rubric.every((r) => r.full), p.id, 'the rubric needs 4 or more lines that add up to 100');
    need(p.requires.length >= 1 && p.expected && p.problem && p.useCase && p.materials && p.documentation && p.portfolio && p.interview, p.id, 'a description or requires is missing');
    need(p.hours > 0, p.id, 'has no hours');
    for (const t of p.toolIds) need(meta.tools.includes(t), p.id, `unknown tool "${t}"; put it into otherTools`);
  }
  const used = new Set(modules.flatMap((m) => m.resources.map((r) => r.id)));
  const checked = [...used].filter((r) => meta.resources[r] && meta.resources[r].checkedVia !== 'listing');
  total(used.size >= Math.min(K.res, field.resources.length), 'curriculum', `uses ${used.size} resources, ${K.res} are the minimum`);
  total(checked.length >= K.checked, 'curriculum', `uses only ${checked.length} checked resources`);
  total(c.careers?.length >= K.roles && (compact || ['entry', 'middle', 'senior'].every((s) => c.careers.some((r) => r.stage === s))) && c.careers.filter((r) => r.stage === 'entry').length >= K.entry, 'index', `needs ${K.roles} roles, ${K.entry} of them for a first job`);
  for (const r of c.careers ?? []) {
    need(r.does?.length > 60 && r.skills?.length >= (compact ? 3 : 4) && r.interview?.length >= (compact ? 1 : 2), `role ${r.title}`, 'needs a description, 4 skills and 2 interview questions');
    for (const t of r.toolIds) need(meta.tools.includes(t), `role ${r.title}`, `unknown tool "${t}"`);
  }
  total(c.career?.overview?.length > K.overview && c.career.entryRoutes?.length >= K.routes && c.career.portfolio?.length >= K.routes, 'index', `career needs an overview, ${K.routes} entry routes and ${K.routes} portfolio points`);
  total(c.readiness?.length >= K.ready && c.specializations?.length >= K.spec && c.introduction?.length >= K.intro, 'index', `needs ${K.ready} readiness points, ${K.spec} specializations and ${K.intro} introduction paragraphs`);
  if (!partial) for (const s of field.stages) if (!modules.some((m) => m.replaces?.includes(s.id))) fail('curriculum', `no module replaces the old stage ${s.id} (${s.title})`);

  const choices = modules.flatMap((m) => m.assessment).filter((q) => q.kind === 'choice');
  for (const q of choices) need(q.options.length >= 3 && new Set(q.options).size === q.options.length && q.answer >= 0, q.id, 'needs 3 or more different options');
  const longest = choices.filter((q) => q.options.every((o, i) => i === q.answer || o.length < q.options[q.answer].length));
  need(!choices.length || longest.length / choices.length <= 0.4, 'assessments', `the right answer is the longest option in ${Math.round((longest.length / choices.length) * 100)}% of the choice questions, 40% is the limit. Lengthen wrong options in: ${longest.slice(0, 40).map((q) => q.id).join(' ')}`);

  // Style: words that sound like advertising or like a machine, and sentences that nobody can follow
  const all = JSON.stringify(c);
  for (const w of ['delve', 'leverage', 'seamless', 'unlock', 'game-changer', 'cutting-edge', 'dive into', 'dive in', 'ever-evolving', 'landscape of', 'in today', 'harness the', 'elevate', 'supercharge', 'TODO', 'lorem', 'TBD'])
    if (new RegExp(w === 'TODO' || w === 'TBD' ? `\\b${w}\\b` : w, w === 'TODO' || w === 'TBD' ? '' : 'i').test(all.replace(/"code":"(?:[^"\\]|\\.)*"/g, ''))) fail('style', `contains "${w}"`);
  const dashes = (all.match(/ [—–] |—/g) ?? []).length;
  need(dashes <= 5, 'style', `uses ${dashes} dashes inside sentences; write two sentences or use a comma`);
  const sentences = modules.flatMap((m) => m.lesson.flatMap((s) => s.text)).join(' ').split(/(?<=[.!?])\s+/);
  const average = sum(sentences.map(words)) / sentences.length;
  need(!sentences.length || average <= 19, 'style', `the average sentence has ${average.toFixed(1)} words, 19 is the limit`);

  // Copies: no sentence twice, neither here nor in another discipline
  const own = new Map();
  const collect = (cur, map) => {
    for (const m of cur.levels.flatMap((l) => l.modules)) {
      for (const t of [m.why, m.example, m.bridge, ...m.lesson.flatMap((s) => s.text)].filter(Boolean)) for (const s of t.split(/(?<=[.!?])\s+/)) if (words(s) >= 8) (map.get(s) ?? map.set(s, []).get(s)).push(m.id);
    }
    for (const p of cur.levels.flatMap((l) => l.projects)) for (const t of [p.problem, p.useCase, ...p.steps.map((s) => s.detail)]) for (const s of t.split(/(?<=[.!?])\s+/)) if (words(s) >= 8) (map.get(s) ?? map.set(s, []).get(s)).push(p.id);
  };
  collect(c, own);
  for (const [s, where] of own) if (where.length > 1) fail(where.join(' and '), `the same sentence: "${s.slice(0, 80)}"`);
  if (fs.existsSync(contentDir)) for (const f of fs.readdirSync(contentDir).filter((x) => x.endsWith('.json') && !['resources.json', `${fieldId}.json`].includes(x))) {
    const other = new Map();
    collect(JSON.parse(fs.readFileSync(path.join(contentDir, f), 'utf8')), other);
    const same = [...own.keys()].filter((s) => other.has(s));
    if (same.length) fail('copies', `${same.length} sentence(s) also stand in ${f}, for example "${same[0].slice(0, 90)}" in ${own.get(same[0])[0]}`);
  }

  const lessonWords = sum(modules.map((m) => words(m.lesson.flatMap((s) => s.text).join(' '))));
  console.log(JSON.stringify({
    fieldId, modules: modules.length, perLevel: c.levels.map((l) => l.modules.length).join('/'), projects: projects.length, questions: sum(modules.map((m) => m.assessment.length)),
    exercises: sum(modules.map((m) => m.exercises.length)), resources: used.size, checkedResources: checked.length, lessonWords, average: Math.round(lessonWords / modules.length), longestRight: `${longest.length}/${choices.length}`, ...counts,
  }));
  c.checks = { date: new Date().toISOString().slice(0, 10), ...counts };
}
for (const w of warnings.slice(0, 15)) console.log('warning', w);
if (errors.length) {
  console.log(`${errors.length} problem(s):`);
  for (const e of errors.slice(0, 80)) console.log(' -', e);
  process.exit(1);
}
if (process.argv.includes('--show')) for (const m of curriculum.levels.flatMap((l) => l.modules)) for (const s of m.lesson) if (s.output) console.log(`\n[${m.id} / ${s.heading}]\n${s.output}`);
if (partial) console.log('OK so far (partial check)');
else if (process.argv.includes('--write')) {
  fs.mkdirSync(contentDir, { recursive: true });
  fs.writeFileSync(path.join(contentDir, `${fieldId}.json`), `${JSON.stringify(curriculum, null, 1)}\n`);
  // Learners' progress hangs on these ids, so a new id is recorded and never disappears unnoticed
  const idFile = path.join(contentDir, '../released-ids.json');
  const ids = new Set(JSON.parse(fs.readFileSync(idFile, 'utf8')));
  for (const l of curriculum.levels) for (const id of [...l.modules.flatMap((m) => [m.id, ...m.exercises.map((e) => e.id)]), ...l.projects.map((p) => p.id)]) ids.add(id);
  fs.writeFileSync(idFile, `[\n${[...ids].map((id) => JSON.stringify(id)).join(',\n')}\n]\n`);
  console.log(`written ${fieldId}.json`);
} else console.log('OK, nothing written');
