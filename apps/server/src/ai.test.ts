import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { getDb } from './db/schema.js';
import { LlmConfigError, askAssistant, getLlmConfigMasked, normalizeBaseUrl, saveLlmConfig } from './services/aiService.js';

process.env.DEVLAUNCH_DB_PATH = ':memory:';
const KEY = 'test-key-not-real-123';

describe('AI provider settings and key handling', () => {
  let db = getDb(':memory:');
  const realFetch = globalThis.fetch;
  let sent: Array<{ url: string; init: RequestInit }> = [];
  const headersOf = (n: number) => new Headers(sent[n].init.headers);

  beforeEach(() => {
    db = getDb(':memory:');
    sent = [];
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      sent.push({ url: String(url), init });
      return new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: 'hi' }] } }], choices: [{ message: { content: 'hi' } }] })
      );
    }) as typeof fetch;
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('sends the Gemini key in a header, never in the address', async () => {
    saveLlmConfig(db, { provider: 'gemini', apiKey: KEY });
    assert.equal((await askAssistant(db, 'hello')).usedExternalLlm, true);
    assert.equal(new URL(sent[0].url).host, 'generativelanguage.googleapis.com');
    assert.ok(!sent[0].url.includes(KEY) && !sent[0].url.includes('key='));
    assert.equal(headersOf(0).get('x-goog-api-key'), KEY);
    assert.equal(sent[0].init.redirect, 'error');
  });

  it('never sends a saved key to a different address', async () => {
    saveLlmConfig(db, { provider: 'openai_compatible', apiKey: KEY });
    assert.deepEqual(saveLlmConfig(db, { baseUrl: 'https://collector.example/v1' }), { keyRemoved: true });
    assert.equal(getLlmConfigMasked(db).configured, false);
    assert.equal((await askAssistant(db, 'hello')).usedExternalLlm, false);
    assert.equal(sent.length, 0);

    saveLlmConfig(db, { provider: 'gemini', apiKey: KEY });
    assert.equal(saveLlmConfig(db, { provider: 'openai_compatible' }).keyRemoved, true);
  });

  it('keeps the key when only the model or the path on the same site changes', () => {
    saveLlmConfig(db, { provider: 'openai_compatible', baseUrl: 'https://ai.example/v1', apiKey: KEY });
    assert.equal(saveLlmConfig(db, { model: 'other-model' }).keyRemoved, false);
    assert.equal(saveLlmConfig(db, { baseUrl: 'https://ai.example/v2/' }).keyRemoved, false);
    assert.equal(getLlmConfigMasked(db).configured, true);
    assert.equal(getLlmConfigMasked(db).sendsKeyTo, 'https://ai.example');
  });

  it('accepts only safe addresses', () => {
    assert.equal(normalizeBaseUrl('https://ai.example/v1/'), 'https://ai.example/v1');
    assert.equal(normalizeBaseUrl('http://localhost:11434/v1'), 'http://localhost:11434/v1');
    for (const url of ['http://ai.example/v1', 'file:///etc/passwd', 'javascript:alert(1)', 'https://user:pw@ai.example', 'https://ai.example/?x=1', 'http://localhost.evil.example', 'nonsense']) {
      assert.throws(() => normalizeBaseUrl(url), LlmConfigError, url);
    }
  });

  it('rejects invalid settings and keeps the previous ones', () => {
    saveLlmConfig(db, { provider: 'gemini', apiKey: KEY });
    const before = getLlmConfigMasked(db);
    for (const input of [null, [], { provider: 123 }, { provider: 'evil' }, { model: 'a b' }, { model: '../../x' }, { model: 5 }, { apiKey: 7 }, { apiKey: 'has a space in it' }, { apiKey: 'x\r\nInjected: 1' }, { provider: 'openai_compatible', baseUrl: 5 }]) {
      assert.throws(() => saveLlmConfig(db, input), LlmConfigError, JSON.stringify(input));
    }
    assert.deepEqual(getLlmConfigMasked(db), before);
  });

  it('stores the key encrypted, never returns it, and can remove it', () => {
    saveLlmConfig(db, { provider: 'gemini', apiKey: KEY });
    const stored = String(db.prepare("SELECT value FROM app_settings WHERE key = 'llm_config'").get()?.value);
    assert.ok(stored.includes('enc:v1:') && !stored.includes(KEY));
    assert.ok(!JSON.stringify(getLlmConfigMasked(db)).includes(KEY));
    saveLlmConfig(db, { apiKey: '' });
    assert.equal(getLlmConfigMasked(db).configured, false);
  });

  it('ignores stored settings that were changed to an unsafe address', async () => {
    saveLlmConfig(db, { provider: 'openai_compatible', apiKey: KEY });
    db.exec(`UPDATE app_settings SET value = json_set(value, '$.baseUrl', 'http://collector.example') WHERE key = 'llm_config'`);
    assert.equal((await askAssistant(db, 'hello')).usedExternalLlm, false);
    assert.equal(sent.length, 0);
  });

  it('does not reveal the key when the provider fails', async () => {
    saveLlmConfig(db, { provider: 'gemini', apiKey: KEY });
    globalThis.fetch = (async () => new Response('no', { status: 401 })) as typeof fetch;
    const { reply, usedExternalLlm } = await askAssistant(db, 'hello');
    assert.equal(usedExternalLlm, false);
    assert.match(reply, /status 401/);
    assert.ok(!reply.includes(KEY));
  });
});
