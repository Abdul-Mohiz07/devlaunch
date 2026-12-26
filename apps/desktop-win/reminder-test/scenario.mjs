// Prepares the learning data for one reminder scenario, with the code of the app itself. For Windows Sandbox only.
//   node scenario.mjs <app folder> <database> due|quiet|paused|state
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [app, file, scenario] = process.argv.slice(2);
const load = (name) => import(pathToFileURL(path.join(app, 'assets', 'server', name)).href);
const { getDb } = await load('db/schema.js');
const { seedDatabase } = await load('db/seed.js');
const { getSetting, saveSetting, setJourney } = await load('services/learningCenter.js');

const db = getDb(file);
if (scenario === 'state') {
  const { lastResult = 'none', unanswered = 0, lastShownAt = '' } = getSetting(db, 'learning_reminder_state') ?? {};
  console.log(JSON.stringify({ lastResult, unanswered, lastShownAt, enabled: getSetting(db, 'learning_reminders')?.enabled ?? false }));
} else {
  seedDatabase(db);
  // A finished setup, so that the notification can open a lesson
  db.prepare(`INSERT OR IGNORE INTO users (id, username, primary_field_id, active_field_ids, experience_level, status, primary_goal, budget_preference, tool_preference, onboarding_completed, created_at, updated_at)
    VALUES ('test-user', 'Tester', 'data-science', '["data-science"]', 'beginner', 'student', 'learn', 'free_only', 'free_only', 1, datetime('now'), datetime('now'))`).run();
  const time = (ms) => new Date(ms).toTimeString().slice(0, 5);
  const now = Date.now();
  const quiet = scenario === 'quiet' ? { quietStart: time(now - 3_600_000), quietEnd: time(now + 2 * 3_600_000) } : { quietStart: '00:00', quietEnd: '00:00' };
  saveSetting(db, 'learning_reminders', { enabled: true, inactivityHours: 24, repeatHours: 24, snoozeMinutes: 120, ...quiet });
  saveSetting(db, 'learning_reminder_state', {});
  // Three journeys: two active, one paused. The paused one was studied last, and must still not be chosen.
  for (const [id, status, hours] of [['data-science', 'active', 26], ['machine-learning', 'active', 30], ['robotics', 'paused', 25]]) {
    setJourney(db, id, scenario === 'paused' ? 'paused' : status);
    db.prepare('UPDATE learning_journeys SET last_activity_at = ? WHERE field_id = ?').run(new Date(now - hours * 3_600_000).toISOString(), id);
  }
  console.log('ready');
}
db.close();
