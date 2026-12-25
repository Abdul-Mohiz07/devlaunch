import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { createSessionToken } from './services/localAccess.js';

const PORT = Number(process.env.PORT || 4310);
const launcherToken = process.env.DEVLAUNCH_SESSION_TOKEN;
const sessionToken = launcherToken || createSessionToken();
delete process.env.DEVLAUNCH_SESSION_TOKEN; // installers and other child processes must not inherit it

const db = getDb();
seedDatabase(db);

const app = createApp(db, { sessionToken });

app.listen(PORT, '127.0.0.1', () => {
  console.log(`DevLaunch server listening on http://127.0.0.1:${PORT}`);
  if (!launcherToken) {
    // Started by a developer: print the links that carry the token for this run
    console.log(`Open the built app: http://127.0.0.1:${PORT}/#token=${sessionToken}`);
    console.log(`Open the Vite app:  http://localhost:5173/#token=${sessionToken}`);
  }
});
