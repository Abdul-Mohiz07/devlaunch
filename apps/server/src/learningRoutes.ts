import type express from 'express';
import type { DatabaseSync } from 'node:sqlite';
import type { ReminderSettings } from '@devlaunch/shared';
import {
  getCatalogue, getDiscipline, getModule, getOverview, getProfile, getProjectDetail, getSetting, journeysForReminders, markSteps, parseProfile, recordActivity,
  carryOverCompletedModules, recordVisit, saveSetting, scoreProject, setJourney, submitAssessment, updateModule, type JourneyStatus,
} from './services/learningCenter.js';
import { findModule } from './curriculum/index.js';
import { isPlainObject } from './services/validation.js';
import { withTransaction } from './db/transaction.js';
import { checkPlacement, getHistory, getLibrary, placementQuestions, resetPlacement, restorePlacement, searchLessons } from './services/learningLibrary.js';
import { DEFAULT_REMINDERS, decideReminder, parseReminderSettings, reminderText, type ReminderState } from './services/reminderService.js';
import { notificationStatus, setReminderTask, showReminder } from './services/windowsReminders.js';

export const readReminders = (db: DatabaseSync): ReminderSettings => ({ ...DEFAULT_REMINDERS, ...getSetting<Partial<ReminderSettings>>(db, 'learning_reminders') });

/**
 * Reminders were turned on, but the Windows task is gone (for example after uninstalling and installing again):
 * put back the learner's own choice at startup instead of letting reminders stop silently.
 */
export async function repairReminderTask(
  db: DatabaseSync,
  deps: { status: typeof notificationStatus; set: typeof setReminderTask } = { status: notificationStatus, set: setReminderTask }
): Promise<'off' | 'not_windows' | 'present' | 'repaired' | string> {
  if (!readReminders(db).enabled) return 'off';
  const windows = await deps.status();
  if (windows.notifications === 'not_windows') return 'not_windows';
  if (windows.taskInstalled) return 'present';
  return (await deps.set(true)) ?? 'repaired';
}
const readState = (db: DatabaseSync) => getSetting<ReminderState>(db, 'learning_reminder_state') ?? {};

async function reminderView(db: DatabaseSync) {
  const settings = readReminders(db);
  const state = readState(db);
  const journeys = journeysForReminders(db);
  const decision = decideReminder(settings, state, journeys, new Date(), getProfile(db).days);
  const active = journeys.filter((j) => j.status === 'active');
  const preview = active.find((j) => j.primary) ?? active[0];
  return {
    settings,
    windows: await notificationStatus(),
    journeys,
    lastActivityAt: active.map((j) => j.lastActivityAt).sort().at(-1) ?? null,
    nextAt: decision.show ? new Date().toISOString() : (decision.nextAt?.toISOString() ?? null),
    waiting: decision.show ? null : decision.reason,
    lastResult: state.lastResult ?? null,
    preview: preview ? reminderText(preview, settings.inactivityHours) : null,
  };
}

export function registerLearningRoutes(app: express.Express, db: DatabaseSync): void {
  type Req = express.Request<{ id: string }>;
  const route = (handler: (req: Req, res: express.Response) => unknown): express.RequestHandler<{ id: string }> => (req, res, next) => {
    Promise.resolve().then(() => handler(req, res)).catch(next);
  };
  const bad = (res: express.Response, error: string) => res.status(error.endsWith('not found.') ? 404 : 400).json({ error });
  const fieldExists = (id: string) => Boolean(db.prepare('SELECT 1 FROM technical_fields WHERE id = ?').get(id));

  app.get('/api/learning/overview', route((_req, res) => res.json(getOverview(db))));
  app.get('/api/learning/disciplines/:id', route((req, res) =>
    fieldExists(req.params.id) ? res.json(getDiscipline(db, req.params.id)) : bad(res, 'Discipline not found.')
  ));
  app.get('/api/learning/catalogue', route((_req, res) => res.json({ disciplines: getCatalogue(db) })));
  app.get('/api/learning/search', route((req, res) => res.json({ results: searchLessons(String(req.query.q ?? '')) })));
  app.get('/api/learning/library', route((_req, res) => res.json(getLibrary(db))));
  app.get('/api/learning/history', route((req, res) => res.json(getHistory(db, String(req.query.fieldId ?? ''), Number(req.query.offset) || 0))));
  app.get('/api/learning/disciplines/:id/placement', route((req, res) => {
    const levels = placementQuestions(req.params.id);
    return levels ? res.json({ levels }) : bad(res, 'Placement check not found.');
  }));
  app.post('/api/learning/disciplines/:id/placement', route((req, res) => {
    const answers = (req.body as { answers?: unknown }).answers ?? {};
    if (!isPlainObject(answers)) return bad(res, 'Answers are missing.');
    const result = checkPlacement(db, req.params.id, answers);
    return result ? res.json(result) : bad(res, 'Placement check not found.');
  }));
  app.delete('/api/learning/disciplines/:id/placement', route((req, res) => {
    resetPlacement(db, req.params.id);
    return res.json({ ok: true });
  }));
  app.get('/api/learning/modules/:id', route((req, res) => {
    const m = getModule(db, req.params.id);
    return m ? res.json(m) : bad(res, 'Module not found.');
  }));
  app.patch('/api/learning/modules/:id', route((req, res) => {
    // Progress, activity, journey and history change together or not at all
    const error = withTransaction(db, () => updateModule(db, req.params.id, req.body ?? {}));
    return error ? bad(res, error) : res.json(getModule(db, req.params.id));
  }));
  // The lesson text and the resources: { item: 'lesson' | 'resource', resourceId?, reason: 'completed' | 'already_know' | null }
  // or { marks: [those] }. Exercises and the assessment are refused here.
  app.put('/api/learning/modules/:id/steps', route((req, res) => {
    const error = withTransaction(db, () => markSteps(db, req.params.id, req.body ?? {}));
    return error ? bad(res, error) : res.json(getModule(db, req.params.id));
  }));
  // Opening a lesson, and the time it was visible and in use since the last report ({ seconds })
  app.post('/api/learning/modules/:id/visit', route((req, res) => {
    const error = withTransaction(db, () => recordVisit(db, req.params.id, (req.body ?? {}) as { seconds?: unknown }));
    return error ? bad(res, error) : res.json({ ok: true });
  }));
  app.post('/api/learning/modules/:id/assessment', route((req, res) => {
    const answers = (req.body as { answers?: unknown }).answers ?? {};
    if (!isPlainObject(answers)) return bad(res, 'Answers are missing.');
    const result = withTransaction(db, () => submitAssessment(db, req.params.id, answers));
    return result ? res.json(result) : bad(res, 'Module not found.');
  }));
  app.post('/api/learning/modules/:id/study', route((req, res) => {
    const found = findModule(req.params.id);
    if (!found) return bad(res, 'Module not found.');
    const minutes = Number((req.body as { minutes?: unknown }).minutes);
    if (!Number.isInteger(minutes) || minutes < 5 || minutes > 480) return bad(res, 'Study time must be from 5 to 480 minutes.');
    withTransaction(db, () => recordActivity(db, found.fieldId, found.module.id, 'study', minutes));
    return res.json({ ok: true });
  }));
  app.get('/api/learning/projects/:id', route((req, res) => {
    const p = getProjectDetail(db, req.params.id);
    return p ? res.json(p) : bad(res, 'Project not found.');
  }));
  app.post('/api/learning/projects/:id/score', route((req, res) => {
    const result = withTransaction(db, () => scoreProject(db, req.params.id, req.body ?? {}));
    return typeof result === 'string' ? bad(res, result) : res.json(result);
  }));
  app.put('/api/learning/journeys/:id', route((req, res) => {
    const status = (req.body as { status?: JourneyStatus }).status;
    if (!fieldExists(req.params.id)) return bad(res, 'Discipline not found.');
    if (!status || !['active', 'paused', 'completed'].includes(status)) return bad(res, 'Invalid journey status.');
    withTransaction(db, () => setJourney(db, req.params.id, status));
    return res.json({ ok: true });
  }));
  app.put('/api/learning/profile', route((req, res) => {
    const profile = parseProfile(req.body ?? {});
    if (typeof profile === 'string') return bad(res, profile);
    saveSetting(db, 'learning_profile', profile);
    return res.json(getProfile(db));
  }));

  app.get('/api/learning/reminders', route(async (_req, res) => res.json(await reminderView(db))));
  app.put('/api/learning/reminders', route(async (req, res) => {
    const before = readReminders(db);
    const settings = parseReminderSettings(req.body ?? {}, before);
    if (typeof settings === 'string') return bad(res, settings);
    if (settings.enabled !== before.enabled) {
      const error = await setReminderTask(settings.enabled);
      if (error && settings.enabled) return res.status(502).json({ error });
    }
    saveSetting(db, 'learning_reminders', settings);
    return res.json(await reminderView(db));
  }));
  app.post('/api/learning/reminders/test', route(async (_req, res) => {
    const view = await reminderView(db);
    const result = await showReminder({ title: 'DevLaunch test reminder', body: view.preview?.body ?? 'This is what a learning reminder will look like.', link: 'open' });
    return result === 'shown' ? res.json({ ok: true }) : res.status(502).json({ error: result });
  }));
}

const TABLES = ['learning_journeys', 'module_progress', 'learning_item_progress', 'project_scores', 'learning_activity'] as const;
export const backupLearning = (db: DatabaseSync) => ({
  ...Object.fromEntries(TABLES.map((t) => [t, db.prepare(`SELECT * FROM ${t}`).all()])),
  profile: getSetting(db, 'learning_profile'),
  placement: getSetting(db, 'learning_placement'),
});

/** Version 3 backups only; older ones have no learning part and leave the current progress alone. */
export function restoreLearning(db: DatabaseSync, data: unknown): void {
  if (!data || typeof data !== 'object') return;
  const parts = data as Record<string, unknown>;
  for (const t of TABLES) {
    const rows = parts[t];
    if (!Array.isArray(rows)) continue;
    const columns = (db.prepare(`PRAGMA table_info(${t})`).all() as Array<{ name: string }>).map((c) => c.name);
    db.exec(`DELETE FROM ${t}`);
    // A backup from an earlier version lacks the newer columns: those take their defaults instead of NULL
    for (const row of rows as Array<Record<string, string | number | null>>) {
      if (!row || typeof row !== 'object') continue;
      const present = columns.filter((c) => row[c] !== undefined);
      if (!present.length) continue;
      db.prepare(`INSERT OR IGNORE INTO ${t} (${present.join(', ')}) VALUES (${present.map(() => '?').join(', ')})`).run(...present.map((c) => row[c]));
    }
  }
  // A backup from before the lesson steps were tracked: its completed modules stay completed
  // A backup from before the lesson steps were tracked: it had no marks, so marks made since then go with the rest of
  // the current progress, and its completed modules stay completed
  if (Array.isArray(parts.module_progress) && !Array.isArray(parts.learning_item_progress)) {
    db.exec('DELETE FROM learning_item_progress');
    carryOverCompletedModules(db);
  }
  const profile = parts.profile && parseProfile(parts.profile as Record<string, unknown>);
  if (profile && typeof profile !== 'string') saveSetting(db, 'learning_profile', profile);
  restorePlacement(db, parts.placement);
}
