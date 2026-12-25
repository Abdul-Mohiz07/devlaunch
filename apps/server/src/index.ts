import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 4310);

const db = getDb();
seedDatabase(db);

const app = createApp(db);

app.listen(PORT, '127.0.0.1', () => {
  console.log(`DevLaunch server listening on http://127.0.0.1:${PORT}`);
});
