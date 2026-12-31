import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { createSessionToken } from './services/localAccess.js';

process.env.DEVLAUNCH_DB_PATH = ':memory:';

describe('Local server access', () => {
  const token = createSessionToken();
  const db = getDb(':memory:');
  seedDatabase(db);
  let server: http.Server;
  let port = 0;

  // node:http, because fetch does not allow a custom Host header
  const send = (method: string, path: string, headers: http.OutgoingHttpHeaders = {}, body?: string) =>
    new Promise<{ status: number; body: any; headers: http.IncomingHttpHeaders }>((resolve, reject) => {
      const req = http.request({ host: '127.0.0.1', port, path, method, headers }, (res) => {
        let text = '';
        res.on('data', (d) => (text += d));
        res.on('end', () => {
          let parsed: unknown = text;
          try {
            parsed = JSON.parse(text);
          } catch {
            // not JSON: the assertion on the body will show the text
          }
          resolve({ status: res.statusCode ?? 0, body: parsed, headers: res.headers });
        });
      });
      req.on('error', reject);
      req.end(body);
    });
  const json = { 'content-type': 'application/json' };
  const auth = { 'x-devlaunch-token': token };
  const jobCount = () => Number(db.prepare('SELECT COUNT(*) AS n FROM installation_jobs').get()?.n);

  before(async () => {
    await new Promise<void>((resolve) => {
      server = createApp(db, { sessionToken: token }).listen(0, '127.0.0.1', () => {
        port = (server.address() as { port: number }).port;
        resolve();
      });
    });
  });
  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('refuses sensitive requests without the session token, or with a wrong one', async () => {
    const requests: Array<[string, string]> = [
      ['GET', '/api/export'],
      ['GET', '/api/profile'],
      ['GET', '/api/health'],
      ['GET', '/api/backups'],
      ['GET', '/api/ai/history'],
      ['POST', '/api/install/queue'],
      ['POST', '/api/install/jobs/x/approve'],
      ['POST', '/api/doctor/fix'],
      ['PUT', '/api/settings/llm'],
      ['DELETE', '/api/user-data'],
    ];
    for (const [method, path] of requests) {
      assert.equal((await send(method, path, json, method === 'GET' ? undefined : '{}')).status, 401, `${method} ${path}`);
      const wrong = { ...json, 'x-devlaunch-token': createSessionToken() };
      assert.equal((await send(method, path, wrong, method === 'GET' ? undefined : '{}')).status, 401, `${method} ${path} wrong token`);
    }
    assert.equal((await send('GET', '/api/export', auth)).status, 200);
  });

  it('refuses other local web apps and websites, even with the token', async () => {
    const before = jobCount();
    for (const headers of [
      { origin: 'http://localhost:3000' },
      { origin: 'http://127.0.0.1:3000' },
      { origin: 'https://evil.example' },
      { origin: 'null' },
      { 'sec-fetch-site': 'cross-site' },
      { 'sec-fetch-site': 'same-site' },
    ]) {
      const res = await send('POST', '/api/install/queue', { ...json, ...auth, ...headers }, '{"toolIds":["git"]}');
      assert.equal(res.status, 403, JSON.stringify(headers));
    }
    assert.equal(jobCount(), before);
    const preflight = await send('OPTIONS', '/api/install/queue', { origin: 'http://localhost:3000', 'access-control-request-method': 'POST' });
    assert.equal(preflight.status, 403);
    assert.equal(preflight.headers['access-control-allow-origin'], undefined);
    const own = await send('POST', '/api/install/queue', { ...json, ...auth, origin: `http://127.0.0.1:${port}` }, '{"toolIds":["git"]}');
    assert.equal(own.status, 201);
  });

  it('refuses foreign host names on every address (DNS rebinding)', async () => {
    for (const host of [`evil.example:${port}`, 'evil.example', '127.0.0.1', `127.0.0.1:${port + 1}`, `127.0.0.1.evil.example:${port}`]) {
      assert.equal((await send('GET', '/api/export', { ...auth, host })).status, 403, host);
      assert.equal((await send('GET', '/', { host })).status, 403, host);
    }
    assert.equal((await send('GET', '/api/profile', { ...auth, host: `localhost:${port}` })).status, 200);
  });

  it('answers bad requests with safe JSON', async () => {
    const bad = await send('POST', '/api/feedback', { ...json, ...auth }, '{bad');
    assert.equal(bad.status, 400);
    assert.deepEqual(bad.body, { error: 'The request is not valid JSON.' });
    const large = await send('POST', '/api/feedback', { ...json, ...auth }, JSON.stringify({ title: 'x'.repeat(1_100_000) }));
    assert.equal(large.status, 413);
    const unknown = await send('GET', '/api/nope', auth);
    assert.equal(unknown.status, 404);
    assert.equal(typeof unknown.body.error, 'string');
    const duplicate = await send('POST', '/api/fields', { ...json, ...auth }, JSON.stringify({ name: 'Data Science' }));
    assert.equal(duplicate.status, 409);
    // Values of the wrong type are refused before they reach SQLite (they used to end in a 500)
    const internal = await send('POST', '/api/bookmarks/toggle', { ...json, ...auth }, '{"itemType":{},"itemId":{}}');
    assert.equal(internal.status, 400);
    assert.doesNotMatch(JSON.stringify(internal.body), /SQLite|bind|\bat \//i);
  });

  it('cannot be framed by another page', async () => {
    const res = await send('GET', '/api/health', auth);
    assert.match(String(res.headers['content-security-policy']), /frame-ancestors 'none'/);
    assert.equal(res.headers['x-frame-options'], 'DENY');
    assert.equal(res.headers['x-powered-by'], undefined);
  });

  it('cannot be created without a strong token', () => {
    assert.throws(() => createApp(db, { sessionToken: '' }));
  });
});
