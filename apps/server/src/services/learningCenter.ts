import { randomUUID } from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import { APP_VERSION, LEVELS, type Curriculum, type CurriculumModule, type Question } from '@devlaunch/shared';
import { getPrimaryUser, listAllFields } from '../db/queries.js';
import { CURRICULA, allProjects, disciplineStatus, findModule, findProject, statusSteps } from '../curriculum/index.js';
import { RESOURCE_MAP } from '../curriculum/resources.js';
import type { JourneyForReminder } from './reminderService.js';
import { withTransaction } from '../db/transaction.js';
import {
  PASS_PERCENT, REASONS, emptyRecord, levelParts, moduleBreakdown, rollup, type CompletionReason, type Mark, type ModuleBreakdown, type ModuleRecord,
} from './learningProgress.js';

export { PASS_PERCENT };
export type JourneyStatus = 'active' | 'paused' | 'completed';
type ActivityKind = 'exercise' | 'assessment' | 'project' | 'study';

interface ProgressRow {
  module_id: string; field_id: string; exercises: string; best_score: number | null; attempts: number;
  earlier: number; notes: string; completed_at: string | null; updated_at: string;
  first_visited_at: string | null; last_visited_at: string | null; active_seconds: number;
}
interface MarkRow { module_id: string; item_type: 'lesson' | 'resource'; item_id: string; reason: CompletionReason; carried_over: number; marked_at: string }
const now = () => new Date().toISOString();

export function getSetting<T>(db: DatabaseSync, key: string): T | null {
  const row = db.prepare('SELECT value FROM app_settings WHERE key = ?').get(key) as { value: string } | undefined;
  try {
    return row ? (JSON.parse(row.value) as T) : null;
  } catch {
    return null;
  }
}
export function saveSetting(db: DatabaseSync, key: string, value: unknown): void {
  db.prepare(
    'INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
  ).run(key, JSON.stringify(value), now());
}

/** Runs at every start: adds new projects to Project Lab and, once, carries progress over from the 1.0 roadmaps. */
export function syncCurriculum(db: DatabaseSync): void {
  if (getSetting(db, 'database_version') !== APP_VERSION) saveSetting(db, 'database_version', APP_VERSION);
  const levels = ['beginner', 'beginner', 'intermediate', 'intermediate', 'portfolio', 'research'];
  const upsert = db.prepare(`
    INSERT INTO projects (
      id, field_id, title, difficulty, overview, required_skills, required_tool_ids, prerequisites, skills_demonstrated,
      dataset_or_resources, stages, completed_stages, expected_outcome, estimated_hours, repo_structure, testing_checklist,
      status, github_url, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?, '[]', ?, ?, '[]', ?, 'not_started', '', '')
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title, difficulty = excluded.difficulty, overview = excluded.overview,
      required_skills = excluded.required_skills, required_tool_ids = excluded.required_tool_ids,
      skills_demonstrated = excluded.skills_demonstrated, dataset_or_resources = excluded.dataset_or_resources,
      stages = excluded.stages, expected_outcome = excluded.expected_outcome, estimated_hours = excluded.estimated_hours,
      testing_checklist = excluded.testing_checklist
  `);
  // about 450 projects: one transaction instead of one per row
  withTransaction(db, () => {
    for (const { project: p, fieldId, level } of allProjects()) {
      upsert.run(
        p.id, fieldId, p.title, levels[level], p.problem, JSON.stringify(p.skills), JSON.stringify(p.toolIds), JSON.stringify(p.skills),
        p.materials, JSON.stringify(p.steps.map((s) => `${s.title}: ${s.detail}`)), p.deliverables.join('; '), p.hours,
        JSON.stringify(p.rubric.map((r) => `${r.criterion}: ${r.full}`))
      );
    }
  });

  const applied = new Set((db.prepare("SELECT version FROM schema_migrations WHERE version LIKE '1.1.0-progress-%'").all() as Array<{ version: string }>).map((r) => r.version));
  const readOld = db.prepare('SELECT status, notes FROM roadmap_milestones WHERE id = ?');
  const carry = db.prepare('INSERT OR IGNORE INTO module_progress (module_id, field_id, earlier, notes, updated_at) VALUES (?, ?, ?, ?, ?)');
  const record = db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)');

  // All carried-over modules in one transaction: about 270 modules, which were one disk sync each (seconds on a slow
  // disk at the first start). Each module still records its own version, so the result is the same, all or nothing.
  withTransaction(db, () => {
    for (const c of CURRICULA.values()) {
      for (const m of c.levels.flatMap((l) => l.modules)) {
        if (!m.replaces?.length) continue;
        const version = `1.1.0-progress-${m.id}`;
        if (applied.has(version)) continue;
        const old = m.replaces
          .map((id) => readOld.get(id) as { status: string; notes: string } | undefined)
          .filter((o) => o !== undefined);
        const done = old.length === m.replaces.length && old.every((o) => o.status === 'completed');
        const notes = old.map((o) => o.notes).filter(Boolean).join('\n');
        if (done || notes) carry.run(m.id, c.fieldId, done ? 1 : 0, notes, now());
        record.run(version, now());
      }
    }
  });

  // Once: a module that was completed before the lesson text and resources were tracked as steps keeps its completion.
  const CARRY = '1.1.0-steps-carried-over';
  if (!db.prepare('SELECT 1 FROM schema_migrations WHERE version = ?').get(CARRY)) {
    withTransaction(db, () => {
      carryOverCompletedModules(db);
      record.run(CARRY, now());
    });
  }
}

/**
 * For every module recorded as completed (completed_at) under the earlier rule (exercises and assessment only), records
 * its lesson text and resources as worked through, marked carried_over, so that the new rule takes nothing away. Adds
 * rows only; a step the learner marked already keeps its own mark. Runs once at the upgrade and after restoring a
 * backup that was made before steps were tracked.
 */
export function carryOverCompletedModules(db: DatabaseSync): number {
  const insert = db.prepare(
    "INSERT OR IGNORE INTO learning_item_progress (module_id, item_type, item_id, field_id, reason, carried_over, marked_at) VALUES (?, ?, ?, ?, 'completed', 1, ?)"
  );
  let added = 0;
  const finished = db.prepare('SELECT module_id, completed_at FROM module_progress WHERE completed_at IS NOT NULL').all() as Array<{ module_id: string; completed_at: string }>;
  for (const row of finished) {
    const found = findModule(row.module_id);
    if (!found) continue;
    if (found.module.lesson.length) added += Number(insert.run(row.module_id, 'lesson', 'lesson', found.fieldId, row.completed_at).changes);
    for (const r of new Set(found.module.resources.map((x) => x.id))) added += Number(insert.run(row.module_id, 'resource', r, found.fieldId, row.completed_at).changes);
  }
  return added;
}

/**
 * A full, checked copy of the database before the first start of every new version: `backups/before-<version>.db`.
 * An existing copy is never overwritten. If no sound copy can be made, the upgrade does not start.
 */
export function copyBeforeUpgrade(dbPath: string, open: (file: string) => DatabaseSync, version: string = APP_VERSION): string | null {
  if (dbPath === ':memory:' || !fs.existsSync(dbPath)) return null;
  const db = open(dbPath);
  try {
    const has = (name: string) => Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name));
    if (!has('users') || !has('app_settings')) return null; // empty: nothing to protect
    if (getSetting(db, 'database_version') === version) return null;
    const target = path.join(path.dirname(dbPath), 'backups', `before-${version}.db`);
    if (fs.existsSync(target)) return null;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const partial = `${target}.part`; // a half-written copy must never look like a good one
    fs.rmSync(partial, { force: true });
    db.prepare('VACUUM INTO ?').run(partial);
    const copy = open(partial);
    const result = (copy.prepare('PRAGMA integrity_check').get() as { integrity_check: string }).integrity_check;
    copy.close();
    if (result !== 'ok') throw new Error(`The safety copy before the upgrade is damaged (${result}). Your data was not changed.`);
    fs.renameSync(partial, target);
    return target;
  } finally {
    db.close();
  }
}

// ---------- reading ----------

export type Evidence = 'none' | 'started' | 'earlier' | 'assessed';
export interface ModuleProgress {
  evidence: Evidence;
  /** Every step done: lesson text and resources marked, all exercises ticked, assessment passed (learningProgress.ts) */
  completed: boolean;
  bestScore: number | null;
  attempts: number;
  exercises: string[];
  notes: string;
  breakdown: ModuleBreakdown;
  firstVisitedAt: string | null;
  lastVisitedAt: string | null;
  activeSeconds: number;
  lastActivityAt: string | null;
}

const parseList = (text: string): string[] => {
  try {
    const list = JSON.parse(text);
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
};
const toMark = (r: MarkRow): Mark => ({ reason: r.reason, markedAt: r.marked_at, carriedOver: r.carried_over === 1 });

/** The stored rows of one module as a ModuleRecord */
function recordOf(row: ProgressRow | undefined, marks: MarkRow[]): ModuleRecord {
  const r = emptyRecord();
  let last: string | null = null;
  const later = (t: string | null | undefined) => { if (t && (!last || t > last)) last = t; };
  if (row) {
    Object.assign(r, {
      exercises: parseList(row.exercises), bestScore: row.best_score, attempts: row.attempts, notes: row.notes, earlier: row.earlier === 1,
      firstVisitedAt: row.first_visited_at ?? null, lastVisitedAt: row.last_visited_at ?? null,
      activeSeconds: Number.isFinite(Number(row.active_seconds)) ? Math.max(0, Number(row.active_seconds)) : 0,
    });
    later(row.updated_at);
    later(row.last_visited_at);
  }
  for (const m of marks) {
    if (m.item_type === 'lesson') r.lesson = toMark(m);
    else r.resources.set(m.item_id, toMark(m));
    later(m.marked_at);
  }
  r.lastActivityAt = last;
  return r;
}

function progressOf(m: CurriculumModule, r: ModuleRecord): ModuleProgress {
  const b = moduleBreakdown(m, r);
  return {
    evidence: b.quiz.passed ? 'assessed' : r.earlier ? 'earlier' : b.state !== 'not_started' ? 'started' : 'none',
    completed: b.completed,
    bestScore: r.bestScore,
    attempts: r.attempts,
    exercises: r.exercises,
    notes: r.notes,
    breakdown: b,
    firstVisitedAt: r.firstVisitedAt,
    lastVisitedAt: r.lastVisitedAt,
    activeSeconds: r.activeSeconds,
    lastActivityAt: r.lastActivityAt,
  };
}

/** Every stored record, by module id. One query for each table instead of one per module. */
function loadRecords(db: DatabaseSync, fieldId?: string): Map<string, ModuleRecord> {
  const where = fieldId ? ' WHERE field_id = ?' : '';
  const args = fieldId ? [fieldId] : [];
  const rows = db.prepare(`SELECT * FROM module_progress${where}`).all(...args) as unknown as ProgressRow[];
  const marks = db.prepare(`SELECT * FROM learning_item_progress${where}`).all(...args) as unknown as MarkRow[];
  const byModule = new Map<string, MarkRow[]>();
  for (const m of marks) byModule.set(m.module_id, [...(byModule.get(m.module_id) ?? []), m]);
  const ids = new Set([...rows.map((r) => r.module_id), ...byModule.keys()]);
  const rowOf = new Map(rows.map((r) => [r.module_id, r]));
  return new Map([...ids].map((id) => [id, recordOf(rowOf.get(id), byModule.get(id) ?? [])]));
}
const projectScores = (db: DatabaseSync) =>
  new Map((db.prepare('SELECT project_id, total FROM project_scores').all() as Array<{ project_id: string; total: number }>).map((r) => [r.project_id, r.total]));

/** Where the placement check suggests to begin. It opens levels, but proves nothing: modules stay "not assessed". */
export interface Placement { start: number; checkedAt: string }
export const getPlacement = (db: DatabaseSync, fieldId: string): Placement | null =>
  getSetting<Record<string, Placement>>(db, 'learning_placement')?.[fieldId] ?? null;

function loadProgress(db: DatabaseSync, c: Curriculum, records = loadRecords(db, c.fieldId), scores = projectScores(db)) {
  const modules = new Map(c.levels.flatMap((l) => l.modules).map((m) => [m.id, progressOf(m, records.get(m.id) ?? emptyRecord())]));
  // A level is achieved with every module completed and one project scored. Reading ahead is always allowed.
  const achieved = c.levels.map(
    (l) => l.modules.every((m) => modules.get(m.id)!.completed || !modules.get(m.id)!.breakdown.countable) && (!l.projects.length || l.projects.some((p) => (scores.get(p.id) ?? 0) >= PASS_PERCENT))
  );
  const start = Math.min(getPlacement(db, c.fieldId)?.start ?? 0, c.levels.length - 1);
  const open = c.levels.map((_, i) => i <= start || achieved.slice(start, i).every(Boolean));
  const parts = levelParts(c, records, scores);
  return { modules, scores, achieved, open, start, records, parts, levels: parts.map((p) => rollup([p])), total: rollup(parts) };
}

/** Nothing left to do in a module: completed, or it has no steps yet (empty content never blocks anything) */
const settled = (p: { modules: Map<string, ModuleProgress> }, id: string) => {
  const x = p.modules.get(id);
  return !x || x.completed || !x.breakdown.countable;
};

const stepMinutes = (m: CurriculumModule) => Math.max(10, Math.round((m.hours * 60) / (m.exercises.length + 2) / 5) * 5);

function nextStep(c: Curriculum, p: ReturnType<typeof loadProgress>) {
  for (const [i, level] of c.levels.entries()) {
    if (i < p.start) continue; // skipped by the placement check; still there to read
    const m = level.modules.find((x) => !p.modules.get(x.id)!.completed && p.modules.get(x.id)!.breakdown.countable);
    if (m) {
      const what = p.modules.get(m.id)!.breakdown.nextStep ?? 'lesson';
      return { kind: 'module' as const, id: m.id, title: m.title, level: level.id, what, minutes: stepMinutes(m) };
    }
    if (!p.achieved[i]) {
      const project = level.projects[0];
      return { kind: 'project' as const, id: project.id, title: project.title, level: level.id, what: 'project', minutes: 60 };
    }
  }
  return null; // everything that has been written so far is done
}

const DAY = 86_400_000;
/** The next goals, with dates that follow from the hours of the modules and the learner's own weekly goal. */
function milestones(c: Curriculum, p: ReturnType<typeof loadProgress>, weeklyHours: number, today = Date.now()) {
  const list: Array<{ kind: 'module' | 'project' | 'level'; id: string; title: string; hoursAway: number; date: string }> = [];
  let hours = 0;
  const add = (kind: 'module' | 'project' | 'level', id: string, title: string) =>
    list.push({ kind, id, title, hoursAway: hours, date: new Date(today + (hours / weeklyHours) * 7 * DAY).toISOString() });
  for (const [i, level] of c.levels.entries()) {
    if (i < p.start || p.achieved[i]) continue;
    for (const m of level.modules) {
      if (settled(p, m.id)) continue;
      hours += m.hours;
      if (!list.length) add('module', m.id, m.title);
    }
    const project = level.projects[0];
    if (project && !level.projects.some((x) => (p.scores.get(x.id) ?? 0) >= PASS_PERCENT)) {
      hours += project.hours;
      if (!list.some((x) => x.kind === 'project')) add('project', project.id, project.title);
    }
    add('level', level.id, level.id);
  }
  return list;
}

export interface ToolState { id: string; name: string; state: 'installed' | 'missing' | 'not_scanned' | 'web'; version: string | null }
/** Whether the programs of a lesson are on this computer, from the last scan. Nothing is guessed. */
export function toolStates(db: DatabaseSync, ids: string[]): ToolState[] {
  const get = db.prepare('SELECT t.name, t.is_cloud_based AS web, s.installed, s.detected_version AS version FROM software_tools t LEFT JOIN installed_tool_status s ON s.tool_id = t.id WHERE t.id = ?');
  return ids.map((id) => {
    const t = get.get(id) as { name: string; web: number; installed: number | null; version: string | null } | undefined;
    const state = t?.web ? 'web' : t?.installed === null || t?.installed === undefined ? 'not_scanned' : t.installed ? 'installed' : 'missing';
    return { id, name: t?.name ?? id, state, version: t?.version ?? null };
  });
}

/** The browser gets questions without answers: they are marked here. */
export const hideAnswer = (q: Question) => ({ ...q, answer: undefined, why: undefined });

export function getDiscipline(db: DatabaseSync, fieldId: string) {
  const c = CURRICULA.get(fieldId);
  if (!c) return { fieldId, status: disciplineStatus(fieldId), steps: statusSteps(fieldId), available: false as const };
  const p = loadProgress(db, c);
  const all = c.levels.flatMap((l) => l.modules);
  const hours = c.levels.reduce((sum, l) => sum + l.modules.reduce((n, m) => n + m.hours, 0) + (l.projects[0]?.hours ?? 0), 0);
  const left = c.levels.reduce(
    (sum, l, i) => i < p.start ? sum : sum + l.modules.reduce((n, m) => n + (settled(p, m.id) ? 0 : m.hours), 0) + (p.achieved[i] ? 0 : (l.projects[0]?.hours ?? 0)),
    0
  );
  const done = all.filter((m) => p.modules.get(m.id)!.completed);
  return {
    fieldId,
    available: true as const,
    status: disciplineStatus(fieldId),
    steps: statusSteps(fieldId),
    edition: (c.edition ?? 'full') as 'full' | 'compact',
    checks: c.checks ?? null,
    career: c.career,
    introduction: c.introduction, whoFor: c.whoFor, prerequisites: c.prerequisites, start: c.start, equipment: c.equipment,
    careers: c.careers, readiness: c.readiness, specializations: c.specializations,
    journey: getJourney(db, fieldId),
    next: nextStep(c, p),
    placement: getPlacement(db, fieldId),
    milestones: milestones(c, p, getProfile(db).weeklyHours),
    hours, hoursLeft: left,
    weeksLeft: Math.ceil(left / getProfile(db).weeklyHours),
    modulesDone: p.total.modules.done, modulesTotal: p.total.modules.total,
    progress: progressView(p.total),
    resume: resumeIn(c, p),
    skills: [...new Set(done.flatMap((m) => m.skills))],
    levels: LEVELS.map((id, i) => {
      const l = c.levels[i];
      return {
        id,
        written: Boolean(l),
        goal: l?.goal ?? null,
        open: p.open[i] ?? false,
        skipped: i < p.start && !p.achieved[i],
        achieved: p.achieved[i] ?? false,
        progress: l ? progressView(p.levels[i]) : null,
        modules: (l?.modules ?? []).map((m) => ({ id: m.id, title: m.title, why: m.why, hours: m.hours, ...summary(p.modules.get(m.id)!) })),
        projects: (l?.projects ?? []).map((x) => ({ id: x.id, title: x.title, hours: x.hours, problem: x.problem, score: p.scores.get(x.id) ?? null })),
      };
    }),
    resources: withBookmarks(db, [...new Set(all.flatMap((m) => m.resources.map((r) => r.id)))].map((id) => RESOURCE_MAP.get(id)!)),
  };
}
export const isBookmarked = (db: DatabaseSync, type: string) => {
  const ids = new Set((db.prepare('SELECT item_id FROM bookmarks WHERE item_type = ?').all(type) as Array<{ item_id: string }>).map((b) => b.item_id));
  return (id: string) => ids.has(id);
};
export function withBookmarks<T extends { id: string }>(db: DatabaseSync, items: T[]): Array<T & { bookmarked: boolean }> {
  const marked = isBookmarked(db, 'course');
  return items.map((r) => ({ ...r, bookmarked: marked(r.id) }));
}
const summary = (p: ModuleProgress) => ({
  evidence: p.evidence, completed: p.completed, bestScore: p.bestScore,
  state: p.breakdown.state, percent: p.breakdown.percent, steps: p.breakdown.steps, countable: p.breakdown.countable,
  lessonReason: p.breakdown.lesson.mark?.reason ?? null, lastVisitedAt: p.lastVisitedAt,
});

/** What the browser shows of a rollup: no internal fractions */
export const progressView = (r: ReturnType<typeof rollup>) => ({
  percent: r.percent, state: r.state, units: r.units, modules: r.modules, projects: r.projects, exercises: r.exercises, quizzes: r.quizzes,
  resources: r.resources, lessons: r.lessons, lastActivityAt: r.lastActivityAt, activeMinutes: Math.round(r.activeSeconds / 60),
});

/** The lesson the learner had open last in this discipline, if it is not finished: where "Continue" brings them back */
function resumeIn(c: Curriculum, p: ReturnType<typeof loadProgress>) {
  let best: { id: string; title: string; level: string; lastVisitedAt: string; percent: number; nextStep: string | null } | null = null;
  for (const [i, l] of c.levels.entries()) {
    for (const m of l.modules) {
      const x = p.modules.get(m.id)!;
      if (!x.lastVisitedAt || x.completed || !x.breakdown.countable) continue;
      if (!best || x.lastVisitedAt > best.lastVisitedAt) {
        best = { id: m.id, title: m.title, level: LEVELS[i], lastVisitedAt: x.lastVisitedAt, percent: x.breakdown.percent, nextStep: x.breakdown.nextStep };
      }
    }
  }
  return best;
}

export function getModule(db: DatabaseSync, id: string) {
  const found = findModule(id);
  if (!found) return null;
  const { module: m, fieldId, level } = found;
  const c = CURRICULA.get(fieldId)!;
  const p = loadProgress(db, c);
  const all = c.levels.flatMap((l) => l.modules);
  const following = all[all.indexOf(m) + 1];
  return {
    ...m,
    fieldId,
    level: LEVELS[level],
    levelOpen: p.open[level],
    tools: toolStates(db, m.toolIds),
    assessment: m.assessment.map(hideAnswer),
    bookmarked: isBookmarked(db, 'module')(id),
    resources: withBookmarks(db, m.resources.map((r) => ({ ...RESOURCE_MAP.get(r.id)!, use: r.use }))),
    projects: m.projectIds.map((pid) => ({ id: pid, title: findProject(pid)!.project.title })),
    missingPrerequisites: m.prerequisites.filter((x) => !settled(p, x)).map((x) => ({ id: x, title: findModule(x)!.module.title })),
    progress: p.modules.get(id)!,
    nextModule: following ? { id: following.id, title: following.title } : null,
  };
}

function needsOf(db: DatabaseSync, fieldId: string, ids: string[]) {
  const p = loadProgress(db, CURRICULA.get(fieldId)!);
  return ids.map((id) => ({ id, title: findModule(id)?.module.title ?? id, completed: p.modules.get(id)?.completed ?? false }));
}

export function getProjectDetail(db: DatabaseSync, id: string) {
  const found = findProject(id);
  if (!found) return null;
  const score = db.prepare('SELECT scores, total, reflection, scored_at FROM project_scores WHERE project_id = ?').get(id) as
    | { scores: string; total: number; reflection: string; scored_at: string } | undefined;
  return {
    ...found.project, tools: toolStates(db, found.project.toolIds), needs: needsOf(db, found.fieldId, found.project.requires), bookmarked: isBookmarked(db, 'project')(id), fieldId: found.fieldId, level: LEVELS[found.level],
    score: score ? { scores: JSON.parse(score.scores), total: score.total, reflection: score.reflection, scoredAt: score.scored_at } : null,
  };
}

// ---------- writing ----------

export function recordActivity(db: DatabaseSync, fieldId: string, itemId: string, kind: ActivityKind, studyMinutes = 0): void {
  const at = now();
  db.prepare('INSERT INTO learning_activity (id, field_id, item_id, kind, minutes, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    randomUUID(), fieldId, itemId, kind, studyMinutes, at
  );
  db.prepare(`
    INSERT INTO learning_journeys (field_id, status, started_at, last_activity_at) VALUES (?, 'active', ?, ?)
    ON CONFLICT(field_id) DO UPDATE SET last_activity_at = excluded.last_activity_at
  `).run(fieldId, at, at);
  // The learner is back: forget unanswered reminders and any snooze
  const state = getSetting<Record<string, unknown>>(db, 'learning_reminder_state');
  if (state) saveSetting(db, 'learning_reminder_state', { ...state, unanswered: 0, snoozedUntil: undefined, baselineAt: undefined });
}

const addHistory = (db: DatabaseSync, title: string, detail: string) =>
  db.prepare('INSERT INTO activity_history (id, type, title, detail, status, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(randomUUID(), 'roadmap', title, detail, 'success', now());

const ensureRow = (db: DatabaseSync, id: string, fieldId: string) =>
  db.prepare('INSERT OR IGNORE INTO module_progress (module_id, field_id, updated_at) VALUES (?, ?, ?)').run(id, fieldId, now());

function loadRecord(db: DatabaseSync, id: string): ModuleRecord {
  const row = db.prepare('SELECT * FROM module_progress WHERE module_id = ?').get(id) as unknown as ProgressRow | undefined;
  const marks = db.prepare('SELECT * FROM learning_item_progress WHERE module_id = ?').all(id) as unknown as MarkRow[];
  return recordOf(row, marks);
}

function refreshCompletion(db: DatabaseSync, m: CurriculumModule, fieldId: string) {
  ensureRow(db, m.id, fieldId);
  const row = db.prepare('SELECT completed_at FROM module_progress WHERE module_id = ?').get(m.id) as { completed_at: string | null };
  const { completed } = moduleBreakdown(m, loadRecord(db, m.id));
  // completed_at is the first completion. It stays when a step is undone later; every count is worked out again live.
  if (completed && !row.completed_at) {
    db.prepare('UPDATE module_progress SET completed_at = ? WHERE module_id = ?').run(now(), m.id);
    addHistory(db, `Completed module: ${m.title}`, fieldId);
  }
  return completed;
}

export function updateModule(db: DatabaseSync, id: string, patch: { exercises?: unknown; notes?: unknown }): string | null {
  const found = findModule(id);
  if (!found) return 'Module not found.';
  const { module: m, fieldId } = found;
  ensureRow(db, id, fieldId);
  if (patch.exercises !== undefined) {
    const valid = new Set(m.exercises.map((e) => e.id));
    if (!Array.isArray(patch.exercises) || patch.exercises.some((e) => !valid.has(e as string))) return 'Unknown exercise.';
    const before = JSON.parse((db.prepare('SELECT exercises FROM module_progress WHERE module_id = ?').get(id) as { exercises: string }).exercises) as string[];
    const after = [...new Set(patch.exercises as string[])];
    db.prepare('UPDATE module_progress SET exercises = ?, updated_at = ? WHERE module_id = ?').run(JSON.stringify(after), now(), id);
    if (after.some((e) => !before.includes(e))) recordActivity(db, fieldId, id, 'exercise'); // unticking is not learning
  }
  if (patch.notes !== undefined) {
    db.prepare('UPDATE module_progress SET notes = ?, updated_at = ? WHERE module_id = ?').run(String(patch.notes).slice(0, 4000), now(), id);
  }
  refreshCompletion(db, m, fieldId);
  return null;
}

export interface StepMarkInput { item?: unknown; resourceId?: unknown; reason?: unknown }

/**
 * The learner marks the lesson text or an external resource as worked through ('completed') or known already
 * ('already_know'), or takes the mark back (reason null). Exercises and the assessment cannot be marked here: an
 * exercise is ticked with updateModule, and the assessment is passed only by submitAssessment.
 */
export function markSteps(db: DatabaseSync, id: string, input: unknown): string | null {
  const found = findModule(id);
  if (!found) return 'Module not found.';
  const { module: m, fieldId } = found;
  const list = Array.isArray((input as { marks?: unknown })?.marks) ? ((input as { marks: unknown[] }).marks) : [input];
  if (!list.length || list.length > 50) return 'Nothing to mark.';
  const resources = new Set(m.resources.map((r) => r.id));
  const parsed: Array<{ type: 'lesson' | 'resource'; itemId: string; reason: CompletionReason | null }> = [];
  for (const raw of list) {
    const x = (raw ?? {}) as StepMarkInput;
    if (x.reason !== null && !REASONS.includes(x.reason as CompletionReason)) return 'A step can be marked as completed or as already known.';
    if (x.item === 'lesson') {
      if (!m.lesson.length) return 'This module has no lesson text.';
      parsed.push({ type: 'lesson', itemId: 'lesson', reason: x.reason as CompletionReason | null });
    } else if (x.item === 'resource') {
      if (typeof x.resourceId !== 'string' || !resources.has(x.resourceId)) return 'Unknown resource.';
      parsed.push({ type: 'resource', itemId: x.resourceId, reason: x.reason as CompletionReason | null });
    } else {
      return 'Only the lesson and its resources can be marked. Exercises are ticked, and the assessment is passed by answering it.';
    }
  }
  ensureRow(db, id, fieldId);
  const at = now();
  const upsert = db.prepare(`
    INSERT INTO learning_item_progress (module_id, item_type, item_id, field_id, reason, carried_over, marked_at) VALUES (?, ?, ?, ?, ?, 0, ?)
    ON CONFLICT(module_id, item_type, item_id) DO UPDATE SET reason = excluded.reason, carried_over = 0, marked_at = excluded.marked_at
    WHERE learning_item_progress.reason <> excluded.reason OR learning_item_progress.carried_over = 1
  `);
  const existing = db.prepare('SELECT 1 FROM learning_item_progress WHERE module_id = ? AND item_type = ? AND item_id = ?');
  const remove = db.prepare('DELETE FROM learning_item_progress WHERE module_id = ? AND item_type = ? AND item_id = ?');
  let learned = false;
  for (const x of parsed) {
    if (x.reason === null) {
      remove.run(id, x.type, x.itemId);
    } else {
      const isNew = !existing.get(id, x.type, x.itemId);
      upsert.run(id, x.type, x.itemId, fieldId, x.reason, at);
      // Only a step done for the first time is learning; switching the reason back and forth is not
      if (isNew && x.reason === 'completed') learned = true;
    }
  }
  db.prepare('UPDATE module_progress SET updated_at = ? WHERE module_id = ?').run(at, id);
  // Working through material is learning; saying "I know this" or taking a mark back is not
  if (learned) recordActivity(db, fieldId, id, 'study');
  refreshCompletion(db, m, fieldId);
  return null;
}

/** Longest stretch of active time that one report may add: the page reports about once a minute */
export const MAX_ACTIVE_SECONDS_PER_REPORT = 300;

/**
 * The learner opened a lesson, or the open lesson reports the time it was visible and in use. Opening a lesson is
 * remembered for "Continue", but it is not learning activity: it does not reset reminders or count as a study day.
 */
export function recordVisit(db: DatabaseSync, id: string, input: { seconds?: unknown } = {}): string | null {
  const found = findModule(id);
  if (!found) return 'Module not found.';
  const seconds = input.seconds ?? 0;
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) return 'Time must be a number of seconds.';
  ensureRow(db, id, found.fieldId);
  const at = now();
  // Never more than the time since the last report (plus two seconds for the delay of the request), so that repeated or
  // parallel reports cannot add up to more time than has passed
  const last = (db.prepare('SELECT last_visited_at FROM module_progress WHERE module_id = ?').get(id) as { last_visited_at: string | null }).last_visited_at;
  const since = last ? Math.max(0, (Date.parse(at) - Date.parse(last)) / 1000) + 2 : 0;
  const add = Math.floor(Math.min(MAX_ACTIVE_SECONDS_PER_REPORT, seconds, since));
  db.prepare(
    'UPDATE module_progress SET first_visited_at = COALESCE(first_visited_at, ?), last_visited_at = ?, active_seconds = active_seconds + ? WHERE module_id = ?'
  ).run(at, at, add, id);
  return null;
}

export function isCorrect(q: Question, given: unknown): boolean {
  const value = given === '' || given === null || given === undefined ? NaN : Number(String(given).replace(',', '.'));
  return q.kind === 'choice' ? value === q.answer : Math.abs(value - q.answer) <= q.tolerance;
}

export function submitAssessment(db: DatabaseSync, id: string, answers: Record<string, unknown>) {
  const found = findModule(id);
  if (!found) return null;
  const { module: m, fieldId } = found;
  const results = m.assessment.map((q) => {
    return { id: q.id, correct: isCorrect(q, answers[q.id]), answer: q.kind === 'choice' ? q.options[q.answer] : `${q.answer}${q.unit ?? ''}`, why: q.why };
  });
  const score = Math.round((results.filter((r) => r.correct).length / results.length) * 100);
  ensureRow(db, id, fieldId);
  db.prepare('UPDATE module_progress SET attempts = attempts + 1, best_score = MAX(COALESCE(best_score, 0), ?), updated_at = ? WHERE module_id = ?').run(score, now(), id);
  recordActivity(db, fieldId, id, 'assessment');
  return { score, passed: score >= PASS_PERCENT, needed: PASS_PERCENT, results, completed: refreshCompletion(db, m, fieldId) };
}

export function scoreProject(db: DatabaseSync, id: string, input: { scores?: unknown; reflection?: unknown }): { total: number } | string {
  const found = findProject(id);
  if (!found) return 'Project not found.';
  const { rubric } = found.project;
  const scores = input.scores;
  if (!Array.isArray(scores) || scores.length !== rubric.length || scores.some((s) => ![0, 50, 100].includes(s as number))) {
    return 'Give every line of the rubric a score.';
  }
  const reflection = String(input.reflection ?? '').trim();
  if (reflection.length < 40) return 'Write at least one or two sentences about what you would do better next time.';
  const total = Math.round(rubric.reduce((sum, r, i) => sum + (r.weight * (scores[i] as number)) / 100, 0));
  db.prepare(`
    INSERT INTO project_scores (project_id, scores, total, reflection, scored_at) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(project_id) DO UPDATE SET scores = excluded.scores, total = excluded.total, reflection = excluded.reflection, scored_at = excluded.scored_at
  `).run(id, JSON.stringify(scores), total, reflection.slice(0, 4000), now());
  recordActivity(db, found.fieldId, id, 'project');
  addHistory(db, `Scored project: ${found.project.title}`, `${total}% by your own rubric`);
  return { total };
}

// ---------- journeys, profile, overview ----------

export function getJourney(db: DatabaseSync, fieldId: string) {
  const row = db.prepare('SELECT * FROM learning_journeys WHERE field_id = ?').get(fieldId) as
    | { status: JourneyStatus; started_at: string; last_activity_at: string } | undefined;
  return row ? { status: row.status, startedAt: row.started_at, lastActivityAt: row.last_activity_at } : null;
}
export function setJourney(db: DatabaseSync, fieldId: string, status: JourneyStatus): void {
  const at = now();
  if (!getJourney(db, fieldId)) addHistory(db, `Started learning: ${listAllFields(db).find((f) => f.id === fieldId)?.name ?? fieldId}`, fieldId);
  // Starting or resuming gives a full interval of peace before the first reminder
  db.prepare(`
    INSERT INTO learning_journeys (field_id, status, started_at, last_activity_at) VALUES (?, ?, ?, ?)
    ON CONFLICT(field_id) DO UPDATE SET status = excluded.status,
      last_activity_at = CASE WHEN excluded.status = 'active' AND learning_journeys.status <> 'active' THEN excluded.last_activity_at ELSE learning_journeys.last_activity_at END
  `).run(fieldId, status, at, at);
}

export interface LearningProfile { weeklyHours: number; days: number[] }
export function getProfile(db: DatabaseSync): LearningProfile {
  return { weeklyHours: 5, days: [], ...getSetting<Partial<LearningProfile>>(db, 'learning_profile') };
}
export function parseProfile(input: Record<string, unknown>): LearningProfile | string {
  const weeklyHours = Number(input.weeklyHours);
  if (!Number.isInteger(weeklyHours) || weeklyHours < 1 || weeklyHours > 60) return 'Weekly hours must be a whole number from 1 to 60.';
  const days = input.days ?? [];
  if (!Array.isArray(days) || days.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) return 'Study days are not valid.';
  return { weeklyHours, days: [...new Set(days as number[])].sort() };
}

export function journeysForReminders(db: DatabaseSync): JourneyForReminder[] {
  const primary = getPrimaryUser(db)?.primaryFieldId;
  const names = new Map((db.prepare('SELECT id, name FROM technical_fields').all() as Array<{ id: string; name: string }>).map((f) => [f.id, f.name]));
  const rows = db.prepare('SELECT * FROM learning_journeys').all() as Array<{ field_id: string; status: JourneyStatus; last_activity_at: string }>;
  return rows.map((r) => {
    const c = CURRICULA.get(r.field_id);
    const next = c ? nextStep(c, loadProgress(db, c)) : null;
    // Somebody who has done everything that is written so far has nothing to be reminded of
    const status = c && !next && r.status === 'active' ? 'completed' : r.status;
    return {
      fieldId: r.field_id, fieldName: names.get(r.field_id) ?? r.field_id, status, primary: r.field_id === primary, lastActivityAt: r.last_activity_at,
      next: next ? { moduleId: next.id, title: next.title, minutes: next.minutes } : null,
    };
  });
}

/** Every discipline of the app with what its learning path contains and how far the learner is */
export function getCatalogue(db: DatabaseSync, records = loadRecords(db), scores = projectScores(db)) {
  return listAllFields(db).map((f) => {
    const c = CURRICULA.get(f.id);
    const modules = c?.levels.flatMap((l) => l.modules) ?? [];
    const projects = c?.levels.flatMap((l) => l.projects) ?? [];
    const progress = c ? rollup(levelParts(c, records, scores)) : null;
    return {
      id: f.id, name: f.name, category: f.category, edition: c ? ((c.edition ?? 'full') as 'full' | 'compact') : null, status: disciplineStatus(f.id), levelsWritten: c?.levels.length ?? 0,
      modules: progress?.modules.total ?? 0, projects: projects.length, modulesDone: progress?.modules.done ?? 0,
      progress: progress ? progressView(progress) : null,
      questions: modules.reduce((n, m) => n + m.assessment.length, 0), exercises: modules.reduce((n, m) => n + m.exercises.length, 0),
      hours: modules.reduce((n, m) => n + m.hours, 0) + projects.reduce((n, p) => n + p.hours, 0),
      journey: getJourney(db, f.id)?.status ?? null,
    };
  });
}

export function getOverview(db: DatabaseSync, today = new Date()) {
  const journeys = journeysForReminders(db);
  const days = Array.from({ length: 7 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i));
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const week = days.map((d) => ({ day: d.toLocaleDateString('en', { weekday: 'short' }), minutes: 0, activities: 0 }));
  const rows = db.prepare('SELECT minutes, created_at FROM learning_activity WHERE created_at >= ?').all(days[0].toISOString()) as Array<{ minutes: number; created_at: string }>;
  for (const r of rows) {
    const i = days.findIndex((d) => key(d) === key(new Date(r.created_at)));
    if (i >= 0) {
      week[i].minutes += r.minutes;
      week[i].activities += 1;
    }
  }
  const details = journeys.map((j) => getDiscipline(db, j.fieldId)).filter((d) => d.available);
  const records = loadRecords(db);
  const scores = projectScores(db);
  const disciplines = getCatalogue(db, records, scores);
  return {
    profile: getProfile(db),
    journeys: journeys.map((j) => {
      const d = details.find((x) => x.fieldId === j.fieldId);
      return {
        ...j, milestones: d?.milestones ?? [], modulesDone: d?.modulesDone ?? 0, modulesTotal: d?.modulesTotal ?? 0, level: d?.next?.level ?? null, weeksLeft: d?.weeksLeft ?? null,
        progress: d?.progress ?? null, resume: d?.resume ?? null,
      };
    }),
    week,
    overall: overallProgress(db, journeys.map((j) => j.fieldId), records, scores),
    current: currentActivity(db, records),
    modulesCompleted: disciplines.reduce((n, d) => n + d.modulesDone, 0),
    projectsScored: (db.prepare('SELECT COUNT(*) AS n FROM project_scores WHERE total >= ?').get(PASS_PERCENT) as { n: number }).n,
    disciplines,
  };
}

/**
 * Overall progress (rule 5 in learningProgress.ts): the units of every discipline the learner has started, added
 * together. A discipline counts as started with a journey (also paused or completed) or with anything recorded in it.
 */
export function overallProgress(db: DatabaseSync, journeyFields: string[], records = loadRecords(db), scores = projectScores(db)) {
  const started = new Set(journeyFields);
  for (const [id, r] of records) {
    const found = findModule(id);
    // Opening a lesson is not starting a path: only a step, an attempt, notes or an earlier completion are
    if (found && (moduleBreakdown(found.module, r).steps.done > 0 || r.attempts > 0 || r.notes || r.earlier)) started.add(found.fieldId);
  }
  const parts = [...started].flatMap((f) => {
    const c = CURRICULA.get(f);
    return c ? levelParts(c, records, scores) : [];
  });
  const view = progressView(rollup(parts));
  const counted = [...started].filter((f) => CURRICULA.has(f));
  return { ...view, disciplines: counted.length };
}

/** What the learner is working on now: the lesson opened last that is not finished yet */
export function currentActivity(db: DatabaseSync, records = loadRecords(db)) {
  let best: { id: string; at: string } | null = null;
  for (const [id, r] of records) {
    if (!r.lastVisitedAt || (best && r.lastVisitedAt <= best.at)) continue;
    const found = findModule(id);
    if (!found) continue;
    const b = moduleBreakdown(found.module, r);
    if (b.completed || !b.countable) continue;
    best = { id, at: r.lastVisitedAt };
  }
  if (!best) return null;
  const { module: m, fieldId, level } = findModule(best.id)!;
  const b = moduleBreakdown(m, records.get(best.id)!);
  const name = (db.prepare('SELECT name FROM technical_fields WHERE id = ?').get(fieldId) as { name: string } | undefined)?.name ?? fieldId;
  return { id: m.id, title: m.title, fieldId, fieldName: name, level: LEVELS[level], lastVisitedAt: best.at, percent: b.percent, steps: b.steps, nextStep: b.nextStep };
}

/** What the start page offers: the next step of the main field, also before the learner has begun */
export function nextLearningStep(db: DatabaseSync, fieldId: string) {
  const c = CURRICULA.get(fieldId);
  const next = c && nextStep(c, loadProgress(db, c));
  if (!next) return null;
  const total = rollup(levelParts(c, loadRecords(db, fieldId), projectScores(db)));
  return { ...next, fieldId, modulesDone: total.modules.done, modulesTotal: total.modules.total, percent: total.percent };
}

/** For the AI Assistant: only what is recorded, so that it cannot praise progress that does not exist. */
export function learningSummary(db: DatabaseSync): string {
  const active = journeysForReminders(db).filter((j) => j.status === 'active');
  if (!active.length) return 'Learning journeys: none started.';
  return active
    .map((j) => {
      const d = getDiscipline(db, j.fieldId);
      if (!d.available) return `Learning journey ${j.fieldName}: started; its new curriculum is still in preparation.`;
      const projects = d.levels.flatMap((l) => l.projects).filter((p) => p.score !== null).map((p) => `${p.title} (self-scored ${p.score}%)`);
      const scores = d.levels.flatMap((l) => l.modules).filter((m) => m.bestScore !== null).map((m) => `${m.title} ${m.bestScore}%`);
      const last = db.prepare("SELECT item_id FROM learning_activity WHERE field_id = ? ORDER BY created_at DESC LIMIT 1").get(j.fieldId) as { item_id: string } | undefined;
      return [
        `Learning journey ${j.fieldName}: ${d.modulesDone} of ${d.modulesTotal} modules completed.`,
        d.placement ? `The placement check suggested the ${d.levels[d.placement.start].id} level; skipped modules are not assessed.` : '',
        `Next: ${d.next ? `${d.next.title} (${d.next.level}, ${d.next.what})` : 'nothing left that is written'}.`,
        last ? `Worked on last: ${findModule(last.item_id)?.module.title ?? findProject(last.item_id)?.project.title ?? 'unknown'}.` : '',
        `Best assessment results: ${scores.slice(-12).join(', ') || 'none yet'}.`,
        `Skills shown in passed assessments: ${d.skills.join(', ') || 'none yet'}. Projects: ${projects.join(', ') || 'none yet'}.`,
      ].filter(Boolean).join(' ');
    })
    .join('\n');
}
