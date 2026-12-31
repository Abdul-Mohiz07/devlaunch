import type { DatabaseSync } from 'node:sqlite';
import type { Question } from '@devlaunch/shared';
import { CURRICULA, findModule, findProject } from '../curriculum/index.js';
import { RESOURCES } from '../curriculum/resources.js';
import { getSetting, hideAnswer, isBookmarked, isCorrect, saveSetting, withBookmarks, type Placement } from './learningCenter.js';

// ---------- placement check ----------

const PLACEMENT_PASS = 0.8;
/** One question per module, two in small levels. Always the same ones, so that repeating it is a fair comparison. */
function questionsFor(fieldId: string): Question[][] | null {
  const c = CURRICULA.get(fieldId);
  if (!c) return null;
  return c.levels.map((l) =>
    l.modules.flatMap((m, i) => {
      const first = i % m.assessment.length;
      return l.modules.length < 4 ? [m.assessment[first], m.assessment[(first + 2) % m.assessment.length]] : [m.assessment[first]];
    })
  );
}
export const placementQuestions = (fieldId: string) =>
  questionsFor(fieldId)?.map((questions, i) => ({ id: CURRICULA.get(fieldId)!.levels[i].id, questions: questions.map(hideAnswer) })) ?? null;

/** Takes the answers to all levels tried so far. Stops at the first level that was not passed: that is where to begin. */
export function checkPlacement(db: DatabaseSync, fieldId: string, answers: Record<string, unknown>) {
  const levels = questionsFor(fieldId);
  if (!levels) return null;
  const results = [];
  let start = 0;
  for (const [i, questions] of levels.entries()) {
    if (!questions.some((q) => q.id in answers)) break; // not reached yet
    const right = questions.filter((q) => isCorrect(q, answers[q.id])).length;
    const passed = right / questions.length >= PLACEMENT_PASS;
    results.push({ id: CURRICULA.get(fieldId)!.levels[i].id, right, total: questions.length, passed });
    start = passed ? Math.min(i + 1, levels.length - 1) : i;
    if (!passed) break;
  }
  if (!results.length) return null;
  const finished = !results.at(-1)!.passed || results.length === levels.length;
  const placement: Placement = { start, checkedAt: new Date().toISOString() };
  saveSetting(db, 'learning_placement', { ...getSetting<Record<string, Placement>>(db, 'learning_placement'), [fieldId]: placement });
  return { results, finished, start: CURRICULA.get(fieldId)!.levels[start].id };
}
export function resetPlacement(db: DatabaseSync, fieldId: string): void {
  const all = { ...getSetting<Record<string, Placement>>(db, 'learning_placement') };
  delete all[fieldId];
  saveSetting(db, 'learning_placement', all);
}
/** From a backup file, so nothing in it is trusted */
export function restorePlacement(db: DatabaseSync, data: unknown): void {
  if (!data || typeof data !== 'object') return;
  const valid = Object.entries(data as Record<string, Placement>).filter(
    ([id, p]) => CURRICULA.has(id) && Number.isInteger(p?.start) && p.start >= 0 && p.start < 6 && !Number.isNaN(Date.parse(p.checkedAt))
  );
  saveSetting(db, 'learning_placement', Object.fromEntries(valid.map(([id, p]) => [id, { start: p.start, checkedAt: p.checkedAt }])));
}

// ---------- search ----------

export interface SearchResult { kind: 'module' | 'project'; id: string; title: string; fieldId: string; level: string; text: string }
interface Entry extends Omit<SearchResult, 'text'> { parts: string[] }
let index: Entry[] | null = null;
const buildIndex = (): Entry[] =>
  [...CURRICULA.values()].flatMap((c) =>
    c.levels.flatMap((l) => [
      ...l.modules.map((m) => ({
        kind: 'module' as const, id: m.id, title: m.title, fieldId: c.fieldId, level: l.id,
        parts: [m.topics.join(', '), m.why, ...m.objectives, ...m.lesson.flatMap((s) => [s.heading, ...s.text]), m.example, m.skills.join(', '), ...m.exercises.map((e) => e.task)],
      })),
      ...l.projects.map((p) => ({
        kind: 'project' as const, id: p.id, title: p.title, fieldId: c.fieldId, level: l.id,
        parts: [p.problem, p.useCase, p.skills.join(', '), ...p.steps.map((s) => s.detail)],
      })),
    ])
  );

/** Every word must occur. Titles count most, then how often the words occur. */
export function searchLessons(query: string): SearchResult[] {
  const words = query.toLowerCase().slice(0, 100).split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  index ??= buildIndex();
  const count = (text: string, w: string) => text.split(w).length - 1;
  return index
    .map((e) => {
      const title = e.title.toLowerCase();
      const body = e.parts.join('\n').toLowerCase();
      const scores = words.map((w) => (title.includes(w) ? 20 : 0) + Math.min(10, count(body, w)));
      return { e, score: scores.some((s) => s === 0) ? 0 : scores.reduce((a, b) => a + b, 0) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 30)
    .map(({ e }) => {
      const part = e.parts.find((p) => p.toLowerCase().includes(words[0])) ?? e.parts[0];
      const from = Math.max(0, part.toLowerCase().indexOf(words[0]) - 60);
      const cut = from ? part.indexOf(' ', from) + 1 : 0;
      const text = part.slice(cut, cut + 170);
      return { kind: e.kind, id: e.id, title: e.title, fieldId: e.fieldId, level: e.level, text: `${cut ? '… ' : ''}${text}${cut + 170 < part.length ? ' …' : ''}` };
    });
}

// ---------- library and history ----------

/** All checked resources with the disciplines that use them, and everything the learner has bookmarked. */
export function getLibrary(db: DatabaseSync) {
  const usedBy = new Map<string, Set<string>>();
  for (const c of CURRICULA.values()) {
    for (const r of c.levels.flatMap((l) => l.modules.flatMap((m) => m.resources))) {
      usedBy.set(r.id, (usedBy.get(r.id) ?? new Set()).add(c.fieldId));
    }
  }
  // One query per kind, not one per module and project (about 1,300 queries per request before)
  const savedModule = isBookmarked(db, 'module');
  const savedProject = isBookmarked(db, 'project');
  const saved = [...CURRICULA.values()].flatMap((c) =>
    c.levels.flatMap((l) => [
      ...l.modules.filter((m) => savedModule(m.id)).map((m) => ({ kind: 'module' as const, id: m.id, title: m.title, fieldId: c.fieldId, level: l.id })),
      ...l.projects.filter((p) => savedProject(p.id)).map((p) => ({ kind: 'project' as const, id: p.id, title: p.title, fieldId: c.fieldId, level: l.id })),
    ])
  );
  // An entry that no written lesson uses yet stays out of the library
  return { resources: withBookmarks(db, RESOURCES.filter((r) => usedBy.has(r.id))).map((r) => ({ ...r, disciplines: [...(usedBy.get(r.id) ?? [])] })), saved };
}

const PAGE = 50;
export function getHistory(db: DatabaseSync, fieldId: string, offset: number) {
  const rows = db
    .prepare(`SELECT id, field_id, item_id, kind, minutes, created_at FROM learning_activity ${fieldId ? 'WHERE field_id = ?' : ''} ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?`)
    .all(...(fieldId ? [fieldId] : []), PAGE + 1, Math.max(0, Math.trunc(offset))) as Array<{ id: string; field_id: string; item_id: string; kind: string; minutes: number; created_at: string }>;
  return {
    more: rows.length > PAGE,
    entries: rows.slice(0, PAGE).map((r) => ({
      id: r.id, fieldId: r.field_id, itemId: r.item_id, kind: r.kind, minutes: r.minutes, at: r.created_at,
      target: findModule(r.item_id) ? 'module' : findProject(r.item_id) ? 'project' : null,
      // Content can be renamed or withdrawn; what the learner did stays in the history
      title: findModule(r.item_id)?.module.title ?? findProject(r.item_id)?.project.title ?? 'A lesson that has been replaced',
    })),
  };
}
