import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { createSessionToken } from './services/localAccess.js';
import { repairReminderTask } from './learningRoutes.js';

const PORT = Number(process.env.PORT || 4310);
const launcherToken = process.env.DEVLAUNCH_SESSION_TOKEN;
const sessionToken = launcherToken || createSessionToken();
delete process.env.DEVLAUNCH_SESSION_TOKEN; // installers and other child processes must not inherit it

/**
 * Startup failures the launcher explains to the learner. The first stderr line starts with this marker,
 * and the process exits with STARTUP_EXIT_CODE, so the launcher can show the sentence instead of a stack trace.
 */
const STARTUP_MARKER = 'DEVLAUNCH_STARTUP_ERROR:';
const STARTUP_EXIT_CODE = 3;
function failStartup(reason: string, err: unknown): never {
  process.stderr.write(`${STARTUP_MARKER} ${reason}\n`);
  console.error(err);
  process.exit(STARTUP_EXIT_CODE);
}

let db: ReturnType<typeof getDb>;
try {
  db = getDb();
  seedDatabase(db);
} catch (err) {
  const text = String((err as Error)?.message ?? err);
  if (/not a database|malformed|corrupt|file is encrypted/i.test(text)) {
    failStartup('Your DevLaunch progress file could not be opened because it is damaged. It was not changed or deleted.', err);
  }
  if (/disk is full|SQLITE_FULL|ENOSPC/i.test(text)) {
    failStartup('There is not enough free disk space for DevLaunch to open its progress file. Free some space and start DevLaunch again. Your progress was not changed.', err);
  }
  if (/locked|busy/i.test(text)) {
    failStartup('Your DevLaunch progress file is in use by another program. Close other DevLaunch windows and try again.', err);
  }
  if (/EACCES|EPERM|readonly|read-only|unable to open/i.test(text)) {
    failStartup('DevLaunch could not open its progress file. Check that the DevLaunch data folder is not read-only.', err);
  }
  if (/safety copy/i.test(text)) failStartup(text, err);
  failStartup('DevLaunch could not prepare its local data.', err);
}

const app = createApp(db, { sessionToken });

const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`DevLaunch server listening on http://127.0.0.1:${PORT}`);
  if (!launcherToken) {
    // Started by a developer: print the links that carry the token for this run
    console.log(`Open the built app: http://127.0.0.1:${PORT}/#token=${sessionToken}`);
    console.log(`Open the Vite app:  http://localhost:5173/#token=${sessionToken}`);
  }
  repairReminderTask(db)
    .then((result) => { if (result === 'repaired') console.log('Learning reminders were on but the Windows task was missing; it was created again.'); })
    .catch((err) => console.error('Could not check the reminder task:', err));
});

// Ctrl+C or a service stop: close the database first, so the write-ahead log is merged into the file.
// (The Windows launcher ends the process without a signal; committed data is safe either way.)
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close();
    try {
      db.close();
    } catch {
      // already closed
    }
    process.exit(0);
  });
}

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') failStartup(`Another program is using port ${PORT}. Start DevLaunch again.`, err);
  failStartup('DevLaunch could not start its local server.', err);
});
