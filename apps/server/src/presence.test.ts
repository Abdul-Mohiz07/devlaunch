import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type http from 'node:http';
import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { createSessionToken } from './services/localAccess.js';

describe('Open pages', () => {
  const token = createSessionToken();
  const headers = { 'x-devlaunch-token': token };
  let server: http.Server;
  let base = '';
  const pages = async () => ((await (await fetch(`${base}/api/presence`, { headers })).json()) as { pages: number }).pages;
  const waitFor = async (expected: number) => {
    for (let i = 0; i < 40 && (await pages()) !== expected; i++) await new Promise((r) => setTimeout(r, 25));
    assert.equal(await pages(), expected);
  };

  before(async () => {
    const db = getDb(':memory:');
    seedDatabase(db);
    await new Promise<void>((resolve) => {
      server = createApp(db, { sessionToken: token }).listen(0, '127.0.0.1', () => resolve());
    });
    base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  });
  after(() => {
    server.closeAllConnections();
    server.close();
  });

  it('counts a page while it is open, and notices when it is closed', async () => {
    assert.equal(await pages(), 0);
    const first = new AbortController();
    const second = new AbortController();
    await fetch(`${base}/api/presence/hold`, { headers, signal: first.signal });
    await fetch(`${base}/api/presence/hold`, { headers, signal: second.signal });
    await waitFor(2);
    first.abort();
    await waitFor(1);
    second.abort();
    await waitFor(0);
  });

  it('needs the session token', async () => {
    assert.equal((await fetch(`${base}/api/presence`)).status, 401);
    assert.equal((await fetch(`${base}/api/presence/hold`)).status, 401);
    assert.equal(await pages(), 0);
  });
});
