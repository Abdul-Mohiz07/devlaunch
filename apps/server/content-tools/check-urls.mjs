// Network check of every clickable address (docs/curriculum/all-urls.txt, made by link-syntax.mjs). Run it on a computer with internet.
//   node apps/server/content-tools/check-urls.mjs [--file=urls.txt] [--out=docs/curriculum/url-check.json] [--limit=N] [--concurrency=6] [--timeout=20000]
// It records what a request answered, one entry per address. It never writes a VERIFIED status: only a person who opened the page can do that
// (verify-resources.mjs mark). Existing entries are kept and only overwritten by a newer check of the same address.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const file = path.resolve(arg('file', path.join(root, 'docs/curriculum/all-urls.txt')));
const out = path.resolve(arg('out', path.join(root, 'docs/curriculum/url-check.json')));
const timeout = Number(arg('timeout', 20000)); const conc = Number(arg('concurrency', 6)); const limit = Number(arg('limit', Infinity));
const urls = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean).slice(0, limit);
const rec = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : { note: 'automated answers only; not a verification', urls: {} };
const UA = { 'user-agent': 'Mozilla/5.0 (compatible; DevLaunch-link-check/1.1; +local, no tracking)', accept: 'text/html,*/*' };

export async function checkOne(url) {
  const hops = []; let cur = url; const started = Date.now();
  try {
    for (let i = 0; i < 10; i++) {
      const res = await fetch(cur, { redirect: 'manual', signal: AbortSignal.timeout(timeout), headers: UA });
      if ([301, 302, 303, 307, 308].includes(res.status) && res.headers.get('location')) { cur = new URL(res.headers.get('location'), cur).href; hops.push(res.status); await res.body?.cancel(); continue; }
      const type = res.headers.get('content-type') ?? '';
      const text = type.includes('html') ? (await res.text()).slice(0, 200000) : (await res.body?.cancel(), '');
      const title = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, ' ').trim().slice(0, 140) ?? null;
      const code = res.status;
      const result = code >= 200 && code < 300 ? (hops.length ? 'ANSWERED_REDIRECTED' : 'ANSWERED') : code === 401 || code === 403 || code === 429 ? 'REFUSED' : code === 404 || code === 410 ? 'NOT_FOUND' : 'HTTP_ERROR';
      return { checkedOn: new Date().toISOString().slice(0, 10), result, httpStatus: code, redirects: hops.length, finalUrl: cur, title, contentType: type.split(';')[0], ms: Date.now() - started };
    }
    return { checkedOn: new Date().toISOString().slice(0, 10), result: 'TOO_MANY_REDIRECTS', redirects: hops.length, finalUrl: cur };
  } catch (e) {
    const c = String(e.cause?.code ?? e.code ?? e.name);
    const result = /Timeout|ABORT|TIMEDOUT/i.test(c + e.name) ? 'TIMEOUT' : /ENOTFOUND|EAI_AGAIN/.test(c) ? 'DNS_FAILURE' : /CERT|TLS|SSL|ALTNAME/.test(c) ? 'CERTIFICATE_ERROR' : /ECONNREFUSED|ECONNRESET|UND_ERR/.test(c) ? 'CONNECTION_ERROR' : 'NO_ANSWER';
    return { checkedOn: new Date().toISOString().slice(0, 10), result, error: c.slice(0, 80), redirects: hops.length, finalUrl: cur };
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let i = 0, done = 0;
  await Promise.all(Array.from({ length: conc }, async () => { while (i < urls.length) { const u = urls[i++]; rec.urls[u] = await checkOne(u); if (++done % 25 === 0) { fs.writeFileSync(out, JSON.stringify(rec, null, 1) + '\n'); console.log(`${done}/${urls.length}`); } } }));
  fs.writeFileSync(out, JSON.stringify(rec, null, 1) + '\n');
  const tally = {}; for (const u of urls) { const k = rec.urls[u].result; tally[k] = (tally[k] ?? 0) + 1; }
  console.log(JSON.stringify(tally));
  console.log('Nothing was marked verified. Open the pages and record them with verify-resources.mjs mark.');
}
