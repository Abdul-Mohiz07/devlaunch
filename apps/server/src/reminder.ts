/**
 * Started by the Windows task every 30 minutes, and by the buttons of a notification. It checks once and ends.
 * It must not start the app's normal database setup: that treats running installations as interrupted.
 *   node reminder.js                     show a reminder if one is due
 *   node reminder.js snooze|disable <nonce>   a button of the last notification
 */
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { ReminderSettings } from '@devlaunch/shared';
import { getProfile, getSetting, journeysForReminders, saveSetting } from './services/learningCenter.js';
import { DEFAULT_REMINDERS, decideReminder, reminderText, type ReminderState } from './services/reminderService.js';
import { setReminderTask, showReminder } from './services/windowsReminders.js';
import { withTransaction } from './db/transaction.js';

const STATE = 'learning_reminder_state';
const read = (db: DatabaseSync) => ({
  settings: { ...DEFAULT_REMINDERS, ...getSetting<Partial<ReminderSettings>>(db, 'learning_reminders') },
  state: getSetting<ReminderState>(db, STATE) ?? {},
});

export async function checkReminder(db: DatabaseSync, now = new Date(), show = showReminder): Promise<string> {
  const nonce = randomBytes(16).toString('hex');
  // Decide and record in one locked step, so that two checks at the same moment show one notification
  const step = withTransaction(db, () => {
    const { settings, state } = read(db);
    const decision = decideReminder(settings, state, journeysForReminders(db), now, getProfile(db).days);
    if (!decision.show) {
      if (decision.reason === 'clock_changed') saveSetting(db, STATE, { ...state, baselineAt: now.toISOString() });
      return { due: false, reason: decision.reason } as const;
    }
    const message = reminderText(decision.journey, settings.inactivityHours);
    const target = decision.journey.next;
    const link = `continue/${decision.journey.fieldId}${target ? `/${target.moduleId}` : ''}`;
    saveSetting(db, STATE, {
      ...state, nonce, snoozedUntil: undefined, lastShownAt: now.toISOString(), unanswered: (state.unanswered ?? 0) + 1,
    });
    return { due: true, message, link } as const;
  }, 'IMMEDIATE');
  if (!step.due) return step.reason;
  const { message, link } = step;
  const result = await show({ ...message, link, nonce });
  saveSetting(db, STATE, { ...read(db).state, lastResult: result });
  return result;
}

/** Only the newest notification can snooze or disable: websites can open devlaunch: links too, but do not know the nonce. */
export function answerReminder(db: DatabaseSync, action: string, nonce: string, now = new Date()): boolean {
  const { settings, state } = read(db);
  if (!state.nonce || state.nonce !== nonce) return false;
  if (action === 'snooze') saveSetting(db, STATE, { ...state, snoozedUntil: new Date(now.getTime() + settings.snoozeMinutes * 60_000).toISOString(), unanswered: 0, lastShownAt: undefined });
  else if (action === 'disable') saveSetting(db, 'learning_reminders', { ...settings, enabled: false });
  else return false;
  return true;
}

async function main() {
  const file = process.env.DEVLAUNCH_DB_PATH ?? path.join(process.env.LOCALAPPDATA ?? '', 'DevLaunch', 'devlaunch.db');
  if (!fs.existsSync(file)) return 'no_data';
  const db = new DatabaseSync(file);
  try {
    db.exec('PRAGMA busy_timeout = 5000;');
    if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'learning_journeys'").get()) return 'no_data';
    const [action, nonce] = process.argv.slice(2);
    if (!action) return await checkReminder(db);
    const ok = answerReminder(db, action, nonce ?? '');
    if (ok && action === 'disable') await setReminderTask(false);
    return ok ? action : 'ignored';
  } finally {
    db.close();
  }
}

if (process.argv[1] && path.basename(process.argv[1]) === 'reminder.js') {
  main().then(
    (result) => console.log(result),
    (err) => {
      console.error(err);
      process.exitCode = 1;
    }
  );
}
