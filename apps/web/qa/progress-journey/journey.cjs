/**
 * Browser journey for the learning progress system, in real Chromium (the Electron that the desktop build already
 * uses), against the real server and a new database. Learner steps: empty state, open a path, mark the lesson and a
 * resource, tick exercises, pass the check, open a second lesson, leave, restart the server, come back and continue.
 * Runs axe-core on every page and fails on console errors.
 *
 *   npm run build   (root)
 *   xvfb-run -a npx electron --no-sandbox apps/web/qa/progress-journey/journey.cjs [output-folder]
 *
 * Writes journey.json (results) and screenshots to the output folder (default: a new temporary folder).
 */
const { app, BrowserWindow } = require('electron');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../../..');
const OUT = path.resolve(process.argv.find((a, i) => i > 1 && !a.startsWith('-') && !a.endsWith('.cjs')) ?? fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-journey-')));
fs.mkdirSync(OUT, { recursive: true });
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-journey-db-'));
const TOKEN = 'b'.repeat(64);
const PORT = 4791;
const BASE = `http://127.0.0.1:${PORT}`;
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js', { paths: [ROOT] }), 'utf8');
const results = { pass: [], fail: [], axe: [], consoleErrors: [], screenshots: [] };
const ok = (name, cond, extra = '') => (cond ? results.pass : results.fail).push(cond ? name : `${name}: ${String(extra).slice(0, 300)}`);

let server;
function startServer() {
  server = spawn(process.execPath.includes('electron') ? 'node' : process.execPath, [path.join(ROOT, 'apps/server/dist/index.js')], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '', PORT: String(PORT), DEVLAUNCH_SESSION_TOKEN: TOKEN, DEVLAUNCH_DB_PATH: path.join(DATA, 'devlaunch.db'), DEVLAUNCH_STATIC_DIR: path.join(ROOT, 'apps/web/dist') },
    stdio: 'ignore',
  });
  return waitServer();
}
async function waitServer() {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`, { headers: { 'X-DevLaunch-Token': TOKEN } });
      if (r.ok) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('server did not start');
}
const stopServer = () => new Promise((resolve) => { server.once('exit', resolve); server.kill('SIGTERM'); });
const api = (method, url, body) => fetch(BASE + url, { method, headers: { 'content-type': 'application/json', 'X-DevLaunch-Token': TOKEN }, body: body && JSON.stringify(body) }).then((r) => r.json());

let win;
const js = (code) => win.webContents.executeJavaScript(code);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(code, what, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (await js(code).catch(() => false)) return true;
    await sleep(100);
  }
  ok(`waited for ${what}`, false, 'timeout');
  return false;
}
const HELPERS = `
  window.__btn = (text, scope = 'main') => [...document.querySelectorAll(scope + ' button')].find((b) => b.textContent.trim() === text || b.getAttribute('aria-label') === text);
  window.__click = (text, scope) => { const b = window.__btn(text, scope); if (!b) throw new Error('no button: ' + text); b.click(); return true; };
  window.__bar = (label) => { const b = [...document.querySelectorAll('[role=progressbar]')].find((x) => x.getAttribute('aria-label') === label); return b ? Number(b.getAttribute('aria-valuenow')) : null; };
  window.__text = () => document.querySelector('main').innerText;
  true;`;
const click = async (text, scope) => { await js(HELPERS); return js(`window.__click(${JSON.stringify(text)}, ${JSON.stringify(scope ?? 'main')})`); };
const bar = async (label) => { await js(HELPERS); return js(`window.__bar(${JSON.stringify(label)})`); };
const text = async () => { await js(HELPERS); return js('window.__text()'); };
async function axe(name) {
  await js(AXE);
  const v = await js("axe.run(document, { resultTypes: ['violations'] }).then((r) => r.violations.map((x) => [x.id, x.impact, x.nodes.length, x.nodes[0].html.slice(0, 160)]))");
  const overflow = await js('document.documentElement.scrollWidth - innerWidth');
  results.axe.push({ page: name, violations: v, overflow });
  ok(`axe: no violations on ${name}`, v.length === 0, JSON.stringify(v));
  ok(`no sideways scrolling on ${name}`, overflow <= 0, overflow);
}
async function shot(name) {
  const image = await win.webContents.capturePage();
  const file = path.join(OUT, `${name}.png`);
  fs.writeFileSync(file, image.toPNG());
  results.screenshots.push(path.basename(file));
}
async function openLearning() {
  await click('Learning Center', 'aside');
  await waitFor("document.querySelector('main h1')?.textContent === 'Learning Center'", 'Learning Center');
}

async function run() {
  await startServer();
  await api('POST', '/api/onboarding', { username: 'Ayesha', primaryFieldId: 'data-science', experienceLevel: 'beginner' });
  // The answers never reach the browser; the journey takes them from the content, as a learner who knows them would
  const { findModule } = await import(path.join(ROOT, 'apps/server/dist/curriculum/index.js'));
  const first = findModule('ds-0-what-is-data-science').module;

  win = new BrowserWindow({ width: 1366, height: 768, show: true, webPreferences: { backgroundThrottling: false } });
  win.webContents.on('console-message', (_e, level, message) => level >= 3 && results.consoleErrors.push(message));
  await win.loadURL(`${BASE}/#token=${TOKEN}`);
  await waitFor("document.querySelector('aside')", 'app');
  await openLearning();
  ok('empty state before starting', (await text()).includes('Your progress appears here once you start'));
  ok('no overall bar before starting', (await bar('Your overall progress in 1 path')) === null);
  await shot('01-my-learning-empty_1366');
  await axe('My learning, empty');

  await click('Data Science');
  await waitFor("document.querySelector('main h1')?.textContent === 'Data Science'", 'Data Science page');
  ok('path starts at 0%', (await bar('Your progress in Data Science')) === 0);
  ok('path explains the empty state', (await text()).includes('You have not started this path yet'));
  await shot('02-discipline-not-started_1366');
  await axe('Discipline, not started');

  await click(first.title);
  await waitFor(`document.querySelector('main h1')?.textContent === ${JSON.stringify(first.title)}`, 'first lesson');
  ok('lesson starts at 0%', (await bar('Your progress in this lesson')) === 0);
  await sleep(300);
  const visited = await api('GET', `/api/learning/modules/${first.id}`);
  ok('opening a lesson is remembered', Boolean(visited.progress.lastVisitedAt));
  await axe('Lesson, not started');

  // By keyboard: focus the button, press Enter, and focus must land on the new Undo button (not on the page)
  await js(HELPERS);
  win.focus();
  win.webContents.focus();
  await js("window.__btn('Mark as completed: the lesson text').focus(); true");
  await sleep(100);
  ok('the button has keyboard focus', (await js("document.activeElement?.getAttribute('aria-label')")) === 'Mark as completed: the lesson text');
  win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Return' });
  win.webContents.sendInputEvent({ type: 'char', keyCode: '\r' });
  win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Return' });
  await waitFor("[...document.querySelectorAll('main')].some((m) => m.innerText.includes('Marked as completed'))", 'lesson mark');
  await waitFor("document.activeElement?.getAttribute('aria-label') === 'Undo: the lesson text'", 'focus on Undo after marking by keyboard');
  ok('keyboard focus moves to Undo after marking', (await js("document.activeElement?.getAttribute('aria-label')")) === 'Undo: the lesson text');
  ok('the mark is announced', (await js("[...document.querySelectorAll('[role=status]')].some((x) => /The lesson text marked as completed\\. 1 of \\d+ steps done/.test(x.textContent))")));
  const total = (first.lesson.length ? 1 : 0) + first.resources.length + first.exercises.length + 1;
  ok('the lesson bar moves at once', (await bar('Your progress in this lesson')) === Math.floor((1 / total) * 100), `${await bar('Your progress in this lesson')} of ${total} steps`);
  const r0 = first.resources[0];
  if (r0) {
    const title = (await api('GET', `/api/learning/modules/${first.id}`)).resources[0].title;
    await click(`I already know this: ${title}`);
    await waitFor("document.querySelector('main').innerText.includes('Skipped: you already know this')", 'resource mark');
    ok('already-known looks different from completed', (await text()).includes('Skipped: you already know this') && (await text()).includes('Marked as completed'));
  }
  await shot('03-lesson-partly-done_1366');
  await axe('Lesson, partly done');

  // exercises by their checkboxes, then the check with right answers
  for (let i = 0; i < first.exercises.length; i++) {
    await js(`[...document.querySelectorAll('main input[type=checkbox]')][${i}].click()`);
    await sleep(250);
  }
  for (const q of first.assessment) {
    if (q.kind === 'choice') await js(`document.querySelector('input[name=${JSON.stringify(q.id)}][value="${q.answer}"]').click()`);
  }
  await sleep(200);
  await click('Check my answers');
  await waitFor("document.querySelector('main').innerText.includes('Passed, and the module is complete')", 'module complete');
  await waitFor("window.__bar('Your progress in this lesson') === 100", 'lesson 100%');
  ok('lesson shows 100% after every step', (await bar('Your progress in this lesson')) === 100);
  await shot('04-lesson-completed_1366');

  await click(`← Data Science, Orientation level`);
  await waitFor("document.querySelector('main h1')?.textContent === 'Data Science'", 'back to path');
  const pathPercent = await bar('Your progress in Data Science');
  ok('path is above 0% and below 100%', pathPercent > 0 && pathPercent < 100, pathPercent);
  ok('level bar present', (await bar('Orientation level progress')) !== null);
  ok('module is shown completed in the path', (await text()).includes('Completed, check 100%'));

  // second lesson: open, mark the lesson as known, leave
  const second = findModule('ds-0-setup').module;
  await click(second.title);
  await waitFor(`document.querySelector('main h1')?.textContent === ${JSON.stringify(second.title)}`, 'second lesson');
  await click('I already know this: the lesson text');
  await waitFor("document.querySelector('main').innerText.includes('Skipped: you already know this')", 'second lesson mark');
  const secondPercent = await bar('Your progress in this lesson');
  await openLearning();
  const overall = await bar('Your overall progress in 1 path');
  ok('overall bar appears after starting', overall !== null && overall > 0, overall);
  // The lesson left open is also the recommended next step here, so it is offered once, in the next-step block
  ok('current lesson offered once', (await text()).includes('This is the lesson you had open last') && (await text()).includes(second.title) && !(await text()).includes('You are working on'));
  await shot('05-my-learning-in-progress_1366');
  await axe('My learning, in progress');

  // restart the server with the same database, reload the page
  await stopServer();
  await startServer();
  await win.loadURL(`${BASE}/#token=${TOKEN}`);
  await waitFor("document.querySelector('aside')", 'app after restart');
  await openLearning();
  ok('overall progress survives a restart', (await bar('Your overall progress in 1 path')) === overall, `${await bar('Your overall progress in 1 path')} vs ${overall}`);
  ok('current lesson survives a restart', (await text()).includes('This is the lesson you had open last') && (await text()).includes(second.title));
  await click('Continue learning');
  await waitFor(`document.querySelector('main h1')?.textContent === ${JSON.stringify(second.title)}`, 'resume opens the lesson');
  ok('resume opens the right lesson', (await js("document.querySelector('main h1').textContent")) === second.title);
  ok('lesson percent survives a restart', (await bar('Your progress in this lesson')) === secondPercent);
  ok('the reason survives a restart', (await text()).includes('Skipped: you already know this'));
  await click('Undo: the lesson text');
  await waitFor("window.__bar('Your progress in this lesson') === 0", 'undo');
  ok('undo takes the step back', (await bar('Your progress in this lesson')) === 0);

  // narrow window
  win.setSize(390, 844);
  await sleep(400);
  await openLearningNarrow();
  await shot('06-my-learning_390');
  await axe('My learning, 390 px');
  await api('GET', '/api/learning/overview');
}
async function openLearningNarrow() {
  await js(HELPERS);
  const opened = await js("(() => { const b = window.__btn('Open navigation', 'body'); if (b) { b.click(); return true; } return false; })()");
  if (opened) {
    await sleep(300);
    await js("[...document.querySelectorAll('dialog[open] button')].find((b) => b.textContent.includes('Learning Center')).click()");
  } else {
    await click('Learning Center', 'aside');
  }
  await waitFor("document.querySelector('main h1')?.textContent === 'Learning Center'", 'Learning Center narrow');
}

app.whenReady().then(async () => {
  try {
    await run();
  } catch (e) {
    ok('journey ran to the end', false, e.stack);
  }
  ok('no console errors', results.consoleErrors.length === 0, results.consoleErrors.join(' | '));
  fs.writeFileSync(path.join(OUT, 'journey.json'), JSON.stringify(results, null, 2));
  console.log(`pass ${results.pass.length} fail ${results.fail.length} -> ${OUT}`);
  for (const f of results.fail) console.log('FAIL', f);
  if (server && server.exitCode === null) await stopServer();
  fs.rmSync(DATA, { recursive: true, force: true });
  app.exit(results.fail.length ? 1 : 0);
});
