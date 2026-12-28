import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { answerReminder, checkReminder } from './reminder.js';
import { getSetting, recordActivity, saveSetting, setJourney } from './services/learningCenter.js';
import { DEFAULT_REMINDERS, decideReminder, inQuietHours, parseReminderSettings, reminderText, type JourneyForReminder, type ReminderState } from './services/reminderService.js';
import type { Notification } from './services/windowsReminders.js';

const on = { ...DEFAULT_REMINDERS, enabled: true };
const at = (day: number, hour: number, minute = 0) => new Date(2027, 2, day, hour, minute);
const journey = (over: Partial<JourneyForReminder> = {}): JourneyForReminder => ({
  fieldId: 'data-science', fieldName: 'Data Science', status: 'active', primary: true, lastActivityAt: at(1, 12).toISOString(),
  next: { moduleId: 'ds-1-functions', title: 'Functions and modules', minutes: 60 }, ...over,
});
const why = (s = on, state: ReminderState = {}, j = [journey()], now = at(2, 13)) => {
  const d = decideReminder(s, state, j, now);
  return d.show ? 'show' : d.reason;
};

describe('Study days', () => {
  // 2 March 2027 is a Tuesday (2)
  const ask = (days: number[], now = at(2, 13)) => decideReminder(on, {}, [journey()], now, days);
  it('reminds only on chosen days and names the next one', () => {
    assert.equal(ask([2]).show, true);
    const d = ask([4]);
    assert.ok(!d.show && d.reason === 'not_study_day');
    assert.equal((d as any).nextAt.getTime(), at(4, 8).getTime(), 'Thursday, after the quiet hours');
  });
  it('no chosen day means every day', () => assert.equal(ask([]).show, true));
  it('plans the next reminder on a study day', () => {
    const d = decideReminder(on, {}, [journey({ lastActivityAt: at(2, 12).toISOString() })], at(2, 13), [5]);
    assert.ok(!d.show && d.reason === 'not_due');
    assert.equal((d as any).nextAt.getTime(), at(5, 8).getTime());
  });
});

describe('Reminder rules', () => {
  it('is off until the learner turns it on', () => {
    assert.equal(DEFAULT_REMINDERS.enabled, false);
    assert.equal(why(DEFAULT_REMINDERS), 'disabled');
  });
  it('waits for 24 hours without learning, or the chosen interval', () => {
    assert.equal(why(on, {}, [journey()], at(2, 11, 59)), 'not_due');
    assert.equal(why(on, {}, [journey()], at(2, 12)), 'show');
    assert.equal(why({ ...on, inactivityHours: 48 }), 'not_due');
  });
  it('respects quiet hours, also past midnight, and names the next time', () => {
    assert.ok(inQuietHours(at(1, 23), '22:00', '08:00') && inQuietHours(at(1, 7, 59), '22:00', '08:00'));
    assert.ok(!inQuietHours(at(1, 8), '22:00', '08:00') && !inQuietHours(at(1, 3), '08:00', '08:00'));
    const d = decideReminder(on, {}, [journey()], at(2, 23));
    assert.ok(!d.show && d.reason === 'quiet_hours');
    assert.equal(d.nextAt!.getTime(), at(3, 8).getTime());
  });
  it('stays silent for paused and completed journeys', () => {
    assert.equal(why(on, {}, [journey({ status: 'paused' })]), 'no_active_journey');
    assert.equal(why(on, {}, [journey({ status: 'completed' })]), 'no_active_journey');
    assert.equal(why(on, {}, []), 'no_active_journey');
  });
  it('waits before it repeats, and gives up after three unanswered reminders', () => {
    const state = { lastShownAt: at(2, 13).toISOString(), unanswered: 1 };
    assert.equal(why(on, state, [journey()], at(3, 12)), 'not_due');
    assert.equal(why(on, state, [journey()], at(3, 13)), 'show');
    assert.equal(why(on, { ...state, unanswered: 3 }, [journey()], at(20, 13)), 'waiting_for_learner');
    assert.equal(why(on, { ...state, unanswered: 3 }, [journey({ lastActivityAt: at(3, 9).toISOString() })], at(4, 10)), 'show', 'learning starts it again');
  });
  it('respects a snooze', () => {
    assert.equal(why(on, { snoozedUntil: at(2, 15).toISOString() }), 'not_due');
    assert.equal(why(on, { snoozedUntil: at(2, 13).toISOString() }), 'show');
  });
  it('sends one reminder after a long shutdown, not one for every missed day', () => {
    assert.equal(why(on, {}, [journey()], at(28, 13)), 'show');
    assert.equal(why(on, { lastShownAt: at(28, 13).toISOString(), unanswered: 1 }, [journey()], at(28, 13, 30)), 'not_due');
  });
  it('recovers when the PC clock was set back', () => {
    const future = [journey({ lastActivityAt: at(20, 12).toISOString() })];
    assert.equal(why(on, {}, future), 'clock_changed');
    const state = { baselineAt: at(2, 13).toISOString() };
    assert.equal(why(on, state, future, at(3, 12)), 'not_due');
    assert.equal(why(on, state, future, at(3, 13)), 'show');
  });
  it('chooses the primary discipline, and does not nag somebody who studies another one', () => {
    const other = journey({ fieldId: 'devops', fieldName: 'DevOps', primary: false, next: null });
    const d = decideReminder(on, {}, [other, journey()], at(2, 13));
    assert.ok(d.show && d.journey.fieldId === 'data-science');
    assert.equal(why(on, {}, [journey(), { ...other, lastActivityAt: at(2, 12).toISOString() }]), 'not_due');
  });
  it('names the discipline and the next module, or invites back to the roadmap', () => {
    assert.match(reminderText(journey(), 24).body, /Data Science: Functions and modules\. About 60 minutes/);
    assert.match(reminderText(journey({ next: null }), 24).body, /1 day since your last Data Science session/);
  });
  it('checks settings', () => {
    assert.equal(typeof parseReminderSettings({ inactivityHours: 0 }, on), 'string');
    assert.equal(typeof parseReminderSettings({ quietStart: '25:00' }, on), 'string');
    assert.deepEqual(parseReminderSettings({ inactivityHours: 48, quietEnd: '07:30' }, on), { ...on, inactivityHours: 48, quietEnd: '07:30' });
  });
  it('follows the time zone of the PC', () => {
    const script = "import('./dist/services/reminderService.js').then(m=>console.log(m.inQuietHours(new Date('2027-03-02T18:00:00Z'),'22:00','08:00')))";
    const run = (TZ: string) => execFileSync(process.execPath, ['-e', script], { env: { ...process.env, TZ }, encoding: 'utf8' }).trim();
    assert.equal(run('Asia/Karachi'), 'true'); // 23:00
    assert.equal(run('Europe/London'), 'false'); // 18:00
  });
});

describe('Reminder check', () => {
  const make = () => {
    const db = getDb(':memory:');
    seedDatabase(db);
    setJourney(db, 'data-science', 'active');
    db.prepare('UPDATE learning_journeys SET last_activity_at = ?').run(at(1, 12).toISOString());
    saveSetting(db, 'learning_reminders', on);
    return db;
  };
  const state = (db: DatabaseSync) => getSetting<ReminderState>(db, 'learning_reminder_state')!;

  it('shows one notification with a link to the next module, however often it runs', async () => {
    const db = make();
    const sent: Notification[] = [];
    const show = async (n: Notification) => { sent.push(n); return 'shown'; };
    await Promise.all([checkReminder(db, at(2, 13), show), checkReminder(db, at(2, 13), show), checkReminder(db, at(2, 13), show)]);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].link, 'continue/data-science/ds-0-what-is-data-science');
    assert.equal(state(db).lastResult, 'shown');
  });
  it('snoozes and turns off only with the secret of the last notification', async () => {
    const db = make();
    await checkReminder(db, at(2, 13), async () => 'shown');
    const { nonce } = state(db);
    assert.equal(answerReminder(db, 'disable', '0'.repeat(32)), false);
    assert.equal(answerReminder(db, 'snooze', nonce!, at(2, 13)), true);
    assert.equal(await checkReminder(db, at(2, 14, 59), async () => 'shown'), 'not_due');
    assert.equal(await checkReminder(db, at(2, 15), async () => 'shown'), 'shown');
    assert.equal(answerReminder(db, 'disable', state(db).nonce!), true);
    assert.equal(await checkReminder(db, at(9, 15), async () => 'shown'), 'disabled');
  });
  it('remembers why Windows refused, and does not try again at once', async () => {
    const db = make();
    assert.match(await checkReminder(db, at(2, 13), async () => 'Notifications are turned off in Windows.'), /turned off/);
    assert.match(state(db).lastResult!, /turned off/);
    assert.equal(await checkReminder(db, at(2, 13, 30), async () => 'shown'), 'not_due');
  });
  it('learning clears unanswered reminders', async () => {
    const db = make();
    await checkReminder(db, at(2, 13), async () => 'shown');
    recordActivity(db, 'data-science', 'ds-0-setup', 'exercise');
    assert.equal(state(db).unanswered, 0);
  });
  it('as a separate process, leaves a running installation alone and creates no database', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-reminder-'));
    const file = path.join(dir, 'devlaunch.db');
    const run = () => execFileSync(process.execPath, ['--no-warnings', 'dist/reminder.js'], { env: { ...process.env, DEVLAUNCH_DB_PATH: file }, encoding: 'utf8' }).trim();
    assert.equal(run(), 'no_data');
    assert.equal(fs.existsSync(file), false);
    const db = getDb(file);
    seedDatabase(db);
    const columns = (db.prepare('PRAGMA table_info(installation_jobs)').all() as Array<{ name: string; type: string; notnull: number }>).filter((c) => c.notnull || c.name === 'id');
    db.exec('PRAGMA foreign_keys = OFF');
    db.prepare(`INSERT INTO installation_jobs (${columns.map((c) => c.name).join(',')}) VALUES (${columns.map(() => '?').join(',')})`).run(
      ...columns.map((c) => (c.name === 'status' ? 'installing' : c.name === 'logs' ? '[]' : c.type.startsWith('INT') ? 0 : 'x'))
    );
    assert.equal(run(), 'disabled');
    assert.equal((db.prepare('SELECT status FROM installation_jobs').get() as { status: string }).status, 'installing');
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
});

describe('Reminder task repair at startup', async () => {
  const { initializeSchema } = await import('./db/schema.js');
  const { saveSetting } = await import('./services/learningCenter.js');
  const { repairReminderTask } = await import('./learningRoutes.js');
  const fresh = () => { const db = new DatabaseSync(':memory:'); initializeSchema(db); return db; };
  const fake = (taskInstalled: boolean, notifications = 'on') => {
    const calls: boolean[] = [];
    return { calls, deps: { status: async () => ({ notifications, taskInstalled }), set: async (on: boolean) => { calls.push(on); return null; } } };
  };
  it('does nothing while the learner has reminders off', async () => {
    const f = fake(false);
    assert.equal(await repairReminderTask(fresh(), f.deps), 'off');
    assert.deepEqual(f.calls, []);
  });
  it('creates the task again when reminders are on and the task is missing', async () => {
    const db = fresh(); saveSetting(db, 'learning_reminders', { enabled: true });
    const f = fake(false);
    assert.equal(await repairReminderTask(db, f.deps), 'repaired');
    assert.deepEqual(f.calls, [true]);
  });
  it('leaves an existing task alone and never acts outside Windows', async () => {
    const db = fresh(); saveSetting(db, 'learning_reminders', { enabled: true });
    const present = fake(true); assert.equal(await repairReminderTask(db, present.deps), 'present'); assert.deepEqual(present.calls, []);
    const linux = fake(false, 'not_windows'); assert.equal(await repairReminderTask(db, linux.deps), 'not_windows'); assert.deepEqual(linux.calls, []);
  });
});
