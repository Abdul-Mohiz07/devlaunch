/**
 * The five stages of the tool installation workflow: recommendation, recipe, approval, installation, verification.
 *
 * Part 1 runs everywhere. Part 2 runs the real installer pipeline (spawned PowerShell, live output, exit code,
 * check command, saved status) against a stand-in for winget. It needs PowerShell 7 (`pwsh`) and runs on Linux and
 * macOS only. It is NOT a Windows test: winget, Windows PATH handling and the Windows installers themselves are
 * covered by the Windows Sandbox pack.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { initializeSchema } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { listAllTools, listFieldMappings } from './db/queries.js';
import { SEED_TOOLS } from './db/seedTools.js';
import {
  approveAndRunJob,
  buildVerifyCommand,
  cancelInstallationJob,
  classifyInstallExit,
  isProgressLine,
  listInstallationJobs,
  planInstallations,
  setToolDetector,
  setWingetCheck,
} from './services/installerService.js';
import { hasLocalInstall, type ToolDetection } from './services/systemCheckService.js';

const fresh = () => {
  const d = new DatabaseSync(':memory:');
  initializeSchema(d);
  seedDatabase(d);
  return d;
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const statusOf = (d: DatabaseSync, id: string) => listInstallationJobs(d).find((j) => j.id === id)!;
async function waitFor(d: DatabaseSync, id: string, done: (s: string) => boolean, ms = 30_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const j = statusOf(d, id);
    if (done(j.status)) return j;
    await sleep(100);
  }
  return statusOf(d, id);
}
const NONE: ToolDetection = { installed: false, version: null, source: null, path: null };

/**
 * Winget package identifiers checked by hand against microsoft/winget-pkgs (commit e7c7255, 1 January 2027).
 * `winget install --id X -e` compares case-sensitively, so a wrong letter case means "No package found".
 */
const VERIFIED_WINGET_IDS = new Set([
  'Python.Python.3.12', 'Anaconda.Miniconda3', 'Microsoft.VisualStudioCode', 'Git.Git', 'OpenJS.NodeJS.LTS',
  'PostgreSQL.PostgreSQL.16', 'DBeaver.DBeaver.Community', 'Docker.DockerDesktop', 'JetBrains.PyCharm.Community',
  'WiresharkFoundation.Wireshark', 'PortSwigger.BurpSuite.Community', 'Oracle.VirtualBox', 'KiCad.KiCad',
  'AnalogDevices.LTspice', 'GNU.Octave', 'FreeCAD.FreeCAD', 'OSGeo.QGIS_LTR', 'ArduinoSA.IDE.stable',
  'GodotEngine.GodotEngine', 'Figma.Figma', 'Postman.Postman', 'Microsoft.PowerBI', 'jqlang.jq',
]);

describe('Stage 1: recommendation', () => {
  const d = fresh();
  const tools = listAllTools(d);
  it('recommends Python, VS Code and Git as essentials for Data Science, and lists jq', () => {
    const ds = listFieldMappings(d, 'data-science');
    const role = (id: string) => ds.find((m) => m.toolId === id)?.role;
    assert.equal(role('python'), 'essential');
    assert.equal(role('vscode'), 'essential');
    assert.equal(role('git'), 'essential');
    assert.equal(role('jq'), 'optional');
    assert.ok(listFieldMappings(d, 'devops').some((m) => m.toolId === 'jq'));
    for (const m of ds) assert.ok(tools.some((t) => t.id === m.toolId), `${m.toolId} is mapped but not in the catalog`);
  });
  it('keeps every existing field toolkit (no field lost a tool)', () => {
    for (const f of ['data-science', 'devops', 'cybersecurity', 'web-development', 'machine-learning']) {
      assert.ok(listFieldMappings(d, f).length >= 3, f);
    }
    assert.ok(listFieldMappings(d, 'cybersecurity').some((m) => m.toolId === 'nmap'));
  });
});

describe('Stage 2: installation recipe', () => {
  const d = fresh();
  const tools = listAllTools(d);
  const tool = (id: string) => tools.find((t) => t.id === id)!;
  it('uses only winget package IDs that exist, with the exact letter case', () => {
    for (const t of SEED_TOOLS) {
      for (const r of t.recipes.filter((x) => x.packageManager === 'winget')) {
        assert.ok(VERIFIED_WINGET_IDS.has(r.packageId), `${t.id}: ${r.packageId} is not a verified winget ID`);
        assert.ok(r.installCommand.includes(`--id ${r.packageId} -e`), `${t.id}: command and package ID differ`);
        assert.match(r.installCommand, /--source winget --accept-package-agreements --accept-source-agreements$/);
      }
    }
  });
  it('installs Git, Python, VS Code and jq through winget, and says which need the administrator prompt', () => {
    const rec = (id: string) => tool(id).recipes.find((r) => r.os === 'windows')!;
    assert.equal(rec('git').packageId, 'Git.Git');
    assert.equal(rec('git').requiresAdmin, true); // the Git for Windows installer elevates itself
    assert.equal(rec('python').packageId, 'Python.Python.3.12');
    assert.equal(rec('vscode').packageId, 'Microsoft.VisualStudioCode');
    assert.equal(rec('jq').packageId, 'jqlang.jq');
    for (const id of ['git', 'python', 'vscode', 'jq']) assert.equal(tool(id).installSupport, 1, id);
  });
  it('separates automatic installs, official downloads and browser tools', () => {
    assert.equal(tool('nmap').installSupport, 3); // download only: the winget copy is from 2019
    assert.match(tool('nmap').downloadUrl, /^https:\/\/nmap\.org\//);
    for (const id of ['google-colab', 'kaggle-notebooks', 'onshape']) assert.equal(tool(id).installSupport, 4, id);
    assert.equal(hasLocalInstall(tool('figma')), true); // browser tool with a desktop app: still detected after install
    assert.equal(hasLocalInstall(tool('google-colab')), false);
  });
  it('queues nothing for a browser tool or a download-only tool, and says what to do instead', () => {
    const plan = planInstallations(d, tools, ['google-colab', 'nmap']);
    assert.equal(plan.jobs.length, 0);
    const why = Object.fromEntries(plan.skipped.map((s) => [s.toolId, s]));
    assert.equal(why['google-colab'].reason, 'browser_tool');
    assert.equal(why.nmap.reason, 'no_recipe');
    assert.match(why.nmap.message, /download page/);
  });
  it('brings an older database up to date: corrected recipe, removed recipe, new tool', () => {
    const old = fresh();
    old.prepare("UPDATE installation_recipes SET package_id = 'dbeaver.dbeaver', install_command = 'winget install --id dbeaver.dbeaver -e' WHERE id = 'dbeaver-win-winget'").run();
    old.prepare("INSERT INTO installation_recipes (id, tool_id, os, package_manager, package_id, install_command, verify_command, requires_admin, post_install_steps) VALUES ('nmap-win-winget', 'nmap', 'windows', 'winget', 'Insecure.Nmap', 'winget install --id Insecure.Nmap -e', 'nmap --version', 1, '[]')").run();
    old.prepare("DELETE FROM installation_recipes WHERE tool_id = 'jq'").run();
    old.prepare("DELETE FROM software_tools WHERE id = 'jq'").run();
    old.prepare("INSERT INTO installed_tool_status (tool_id, installed, detected_version, checked_at) VALUES ('git', 1, '2.40.0', 'x')").run();
    seedDatabase(old);
    const r = old.prepare("SELECT package_id FROM installation_recipes WHERE id = 'dbeaver-win-winget'").get() as { package_id: string };
    assert.equal(r.package_id, 'DBeaver.DBeaver.Community');
    assert.equal(old.prepare("SELECT COUNT(*) AS n FROM installation_recipes WHERE tool_id = 'nmap'").get()?.n, 0);
    assert.equal(old.prepare("SELECT COUNT(*) AS n FROM installation_recipes WHERE tool_id = 'jq'").get()?.n, 1);
    assert.equal(old.prepare("SELECT detected_version AS v FROM installed_tool_status WHERE tool_id = 'git'").get()?.v, '2.40.0');
  });
});

describe('Stage 3: approval', () => {
  it('prepares jobs that wait for approval and runs nothing before it', async () => {
    const d = fresh();
    let detections = 0;
    setToolDetector(async () => { detections++; return NONE; });
    try {
      const plan = planInstallations(d, listAllTools(d), ['git', 'python', 'vscode', 'jq']);
      assert.deepEqual(plan.jobs.map((j) => j.status), ['awaiting_approval', 'awaiting_approval', 'awaiting_approval', 'awaiting_approval']);
      await sleep(300);
      assert.equal(detections, 0);
      for (const j of plan.jobs) {
        assert.equal(statusOf(d, j.id).status, 'awaiting_approval');
        assert.match(statusOf(d, j.id).command, /--silent --disable-interactivity$/);
        assert.equal(statusOf(d, j.id).method, 'winget');
      }
    } finally {
      setToolDetector(null);
    }
  });
  it('a cancelled job cannot be approved, and cancel never rewrites a finished job', async () => {
    const d = fresh();
    const [job] = planInstallations(d, listAllTools(d), ['git']).jobs;
    cancelInstallationJob(d, job.id);
    assert.equal((await approveAndRunJob(d, job.id))?.status, 'cancelled');
    d.prepare("UPDATE installation_jobs SET status = 'completed', verified = 1 WHERE id = ?").run(job.id);
    assert.equal(cancelInstallationJob(d, job.id)?.status, 'completed');
  });
  it('two clicks on Approve start one installation', async () => {
    const d = fresh();
    let detections = 0;
    setToolDetector(async () => { detections++; await sleep(200); return { installed: true, version: '2.56.1', source: 'command', path: null }; });
    try {
      const [job] = planInstallations(d, listAllTools(d), ['git']).jobs;
      const [a, b] = await Promise.all([approveAndRunJob(d, job.id), approveAndRunJob(d, job.id)]);
      assert.equal(detections, 1);
      assert.deepEqual([a?.status, b?.status].sort(), ['completed', 'validating']);
    } finally {
      setToolDetector(null);
    }
  });
  it('Cancel pressed during the pre-install check wins', async () => {
    const d = fresh();
    const [job] = planInstallations(d, listAllTools(d), ['python']).jobs;
    setToolDetector(async () => { cancelInstallationJob(d, job.id); return NONE; });
    try {
      assert.equal((await approveAndRunJob(d, job.id))?.status, 'cancelled');
    } finally {
      setToolDetector(null);
    }
  });
});

describe('Stage 4: installation (logic)', () => {
  it('does not run the installer for a tool that is already installed', async () => {
    const d = fresh();
    setToolDetector(async (t) => (t.id === 'git' ? { installed: true, version: '2.56.1', source: 'command', path: 'C:\\Program Files\\Git\\cmd\\git.exe' } : NONE));
    try {
      const [job] = planInstallations(d, listAllTools(d), ['git']).jobs;
      const done = await approveAndRunJob(d, job.id);
      assert.equal(done?.status, 'completed');
      assert.equal(done?.verified, true);
      assert.ok(done?.logs.some((l) => /already installed .*Nothing was downloaded or installed/.test(l)));
      const st = d.prepare("SELECT installed, detected_version AS v FROM installed_tool_status WHERE tool_id = 'git'").get() as { installed: number; v: string };
      assert.deepEqual([st.installed, st.v], [1, '2.56.1']);
    } finally {
      setToolDetector(null);
    }
  });
  it('an update job is not stopped by the already-installed check', async () => {
    const d = fresh();
    d.prepare("INSERT INTO installed_tool_status (tool_id, installed, checked_at) VALUES ('git', 1, 'x')").run();
    let asked = 0;
    setToolDetector(async () => { asked++; return { installed: true, version: '2.40.0', source: 'command', path: null }; });
    try {
      const [job] = planInstallations(d, listAllTools(d), ['git'], { update: true }).jobs;
      assert.equal(job.purpose, 'update');
      await approveAndRunJob(d, job.id);
      assert.equal(asked, 0);
      cancelInstallationJob(d, job.id);
    } finally {
      setToolDetector(null);
    }
  });
  it('explains a declined administrator prompt and a cancelled installer', () => {
    assert.match(classifyInstallExit(1223).message, /answer was No/);
    assert.equal(classifyInstallExit(1602).kind, 'failed');
  });
  it('keeps one line per download progress bar', () => {
    assert.ok(isProgressLine('  ██████▒▒▒▒  12.0 MB / 48.5 MB'));
    assert.ok(isProgressLine('42%'));
    assert.ok(!isProgressLine('Successfully installed'));
  });
});

describe('Stage 5: verification (logic)', () => {
  it('turns a path test or a condition of path tests into a real pass or fail', () => {
    assert.match(buildVerifyCommand('(Test-Path "a") -or (Test-Path "b")'), /^if \(\(Test-Path "a"\) -or \(Test-Path "b"\)\).*exit 1/);
    assert.equal(buildVerifyCommand('jq --version'), 'jq --version');
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Part 2: the real pipeline against a stand-in for winget
// ---------------------------------------------------------------------------------------------------------------
const pwsh = process.platform !== 'win32' ? spawnSync('sh', ['-c', 'command -v pwsh'], { encoding: 'utf8' }).stdout.trim() : '';
const canRun = Boolean(pwsh);

const FAKE_WINGET = `#!/bin/bash
# Stand-in for winget. Records its arguments, prints winget-like output and "installs" a small program.
echo "$*" >> "$FAKE_DIR/calls.log"
id=""; prev=""
for a in "$@"; do [ "$prev" = "--id" ] && id="$a"; prev="$a"; done
mode=$(/bin/cat "$FAKE_DIR/modes/$id" 2>/dev/null || echo success)
case "$id" in
  Git.Git) cmd=git; out='git version 2.56.1.windows.2' ;;
  Python.Python.3.12) cmd=python; out='Python 3.12.10' ;;
  Microsoft.VisualStudioCode) cmd=code; out='1.151.1\\n5333c1dd678257d8b3d71cbd683e0923ad2d3d0d\\nx64' ;;
  jqlang.jq) cmd=jq; out='jq-1.8.2' ;;
  *) echo "No package found matching input criteria."; exit 1 ;;
esac
echo "Found $id [$id] Version test"
echo "This application is licensed to you by its owner."
case "$mode" in
  fail) echo "An unexpected error occurred while executing the command:"; echo "Download request status is not success."; exit 1 ;;
  already) echo "Found an existing package already installed. Trying to upgrade the installed package..."; echo "No available upgrade found."; echo "No newer package versions are available from the configured sources."; exit 0 ;;
  stall) echo "Downloading https://example.invalid/$id.exe"; /bin/sleep 60; exit 0 ;;
  slow) echo "Downloading https://example.invalid/$id.exe"; for i in 1 2 3; do printf '  ██▒▒▒▒▒▒  %s.0 MB / 60.0 MB\\r' "$i"; /bin/sleep 0.2; done; /bin/sleep 60; exit 0 ;;
esac
echo "Downloading https://example.invalid/$id.exe"
for i in 10 20 30 40 50 60; do printf '  ██████▒▒  %s.0 MB / 60.0 MB\\r' "$i"; done
echo ""
echo "Successfully verified installer hash"
echo "Starting package install..."
dir="$FAKE_DIR/bin"; [ "$mode" = "nopath" ] && dir="$FAKE_DIR/not-on-path"
printf '#!/bin/bash\\nprintf "%%b\\\\n" "'"\${out}"'"\\n' > "$dir/$cmd"
/bin/chmod +x "$dir/$cmd"
echo "Successfully installed"
exit 0
`;

describe('Stages 4 and 5: real installer pipeline with a stand-in winget (PowerShell 7, not Windows)', { skip: !canRun && 'needs pwsh on Linux or macOS' }, () => {
  let fake = '';
  let savedPath = '';
  const d = fresh();
  const mode = (pkg: string, m: string) => fs.writeFileSync(path.join(fake, 'modes', pkg), m);
  // Stands in for Windows' list of installed apps: a program in not-on-path counts as installed
  const detector = async (t: { id: string }): Promise<ToolDetection> => {
    const cmd = ({ git: 'git', python: 'python', vscode: 'code', jq: 'jq' } as Record<string, string>)[t.id];
    if (cmd && fs.existsSync(path.join(fake, 'not-on-path', cmd))) return { installed: true, version: null, source: 'installed_apps', path: path.join(fake, 'not-on-path') };
    return NONE;
  };

  before(() => {
    fake = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-fake-winget-'));
    for (const sub of ['shims', 'bin', 'not-on-path', 'modes']) fs.mkdirSync(path.join(fake, sub));
    fs.symlinkSync(pwsh, path.join(fake, 'shims', 'powershell.exe'));
    fs.writeFileSync(path.join(fake, 'shims', 'winget'), FAKE_WINGET, { mode: 0o755 });
    savedPath = process.env.PATH ?? '';
    // Only the stand-ins are on PATH, so this computer's own git or python can never answer a check
    process.env.PATH = `${path.join(fake, 'shims')}:${path.join(fake, 'bin')}`;
    process.env.FAKE_DIR = fake;
    setToolDetector(detector);
    setWingetCheck(async () => ({ available: true, version: 'stand-in' }));
  });
  after(() => {
    process.env.PATH = savedPath;
    setToolDetector(null);
    setWingetCheck(null);
    fs.rmSync(fake, { recursive: true, force: true });
  });

  for (const [toolId, pkg, version] of [
    ['git', 'Git.Git', '2.56.1'],
    ['python', 'Python.Python.3.12', '3.12.10'],
    ['vscode', 'Microsoft.VisualStudioCode', '1.151.1'],
    ['jq', 'jqlang.jq', '1.8.2'],
  ] as const) {
    it(`installs and verifies ${toolId}: approved command runs, status and version are saved`, async () => {
      const [job] = planInstallations(d, listAllTools(d), [toolId]).jobs;
      assert.ok(!fs.existsSync(path.join(fake, 'calls.log')) || !fs.readFileSync(path.join(fake, 'calls.log'), 'utf8').includes(pkg), 'ran before approval');
      await approveAndRunJob(d, job.id);
      const done = await waitFor(d, job.id, (s) => ['completed', 'failed', 'timed_out'].includes(s));
      assert.equal(done.status, 'completed', done.logs.join('\n'));
      assert.equal(done.verified, true);
      const calls = fs.readFileSync(path.join(fake, 'calls.log'), 'utf8').trim().split('\n').filter((l) => l.includes(pkg));
      assert.equal(calls.length, 1);
      assert.equal(`winget ${calls[0]}`, job.command); // exactly what was shown for approval
      assert.ok(done.logs.some((l) => l.includes('Successfully installed')));
      assert.ok(done.logs.filter((l) => l.includes('MB / 60.0 MB')).length <= 1, 'progress bar flooded the log');
      const st = d.prepare('SELECT installed, detected_version AS v, detection_source AS s FROM installed_tool_status WHERE tool_id = ?').get(toolId) as { installed: number; v: string; s: string };
      assert.deepEqual([st.installed, st.v, st.s], [1, version, 'verification']);
    });
  }

  it('a second install request for an installed tool is skipped before anything runs', () => {
    const plan = planInstallations(d, listAllTools(d), ['git']);
    assert.equal(plan.jobs.length, 0);
    assert.equal(plan.skipped[0].reason, 'already_installed');
  });

  it('winget saying "already installed" still leads to a real check', async () => {
    const d2 = fresh();
    mode('jqlang.jq', 'already');
    const [job] = planInstallations(d2, listAllTools(d2), ['jq']).jobs;
    await approveAndRunJob(d2, job.id);
    const done = await waitFor(d2, job.id, (s) => ['completed', 'failed'].includes(s));
    assert.equal(done.status, 'completed'); // jq from the earlier test answers the check
    assert.ok(done.logs.some((l) => l.includes('Package already present')));
    fs.rmSync(path.join(fake, 'modes', 'jqlang.jq'));
  });

  it('a failed download is reported as failed and nothing is marked installed', async () => {
    const d2 = fresh();
    fs.rmSync(path.join(fake, 'bin', 'python'), { force: true });
    mode('Python.Python.3.12', 'fail');
    const [job] = planInstallations(d2, listAllTools(d2), ['python']).jobs;
    await approveAndRunJob(d2, job.id);
    const done = await waitFor(d2, job.id, (s) => ['completed', 'failed'].includes(s));
    assert.equal(done.status, 'failed');
    assert.equal(done.verified, false);
    assert.match(done.errorMessage ?? '', /installer reported an error/);
    assert.equal(d2.prepare("SELECT COUNT(*) AS n FROM installed_tool_status WHERE tool_id = 'python'").get()?.n, 0);
  });

  it('installed but not on PATH: says so plainly instead of "failed" or "verified"', async () => {
    const d2 = fresh();
    mode('Python.Python.3.12', 'nopath');
    const [job] = planInstallations(d2, listAllTools(d2), ['python']).jobs;
    await approveAndRunJob(d2, job.id);
    const done = await waitFor(d2, job.id, (s) => ['completed', 'failed'].includes(s));
    assert.equal(done.status, 'completed', done.logs.join('\n'));
    assert.equal(done.verified, false);
    assert.match(done.errorMessage ?? '', /is installed, but its command .* does not work yet.*PATH/);
    assert.equal(d2.prepare("SELECT detection_source AS s FROM installed_tool_status WHERE tool_id = 'python'").get()?.s, 'installed_apps');
    fs.rmSync(path.join(fake, 'not-on-path', 'python'));
  });

  it('check fails and the program is nowhere: failed, with a way forward', async () => {
    const d2 = fresh();
    mode('Python.Python.3.12', 'success');
    // the installer "succeeds" but its program is removed before the check, as a broken installer would leave it
    const [job] = planInstallations(d2, listAllTools(d2), ['python']).jobs;
    d2.prepare("UPDATE installation_recipes SET verify_command = 'python-missing --version' WHERE tool_id = 'python'").run();
    d2.prepare("UPDATE installation_jobs SET command = ? WHERE id = ?").run(job.command, job.id);
    await approveAndRunJob(d2, job.id);
    const done = await waitFor(d2, job.id, (s) => ['completed', 'failed'].includes(s));
    assert.equal(done.status, 'failed');
    assert.match(done.errorMessage ?? '', /could not be found afterwards/);
  });

  it('Cancel during the download stops the installer and marks nothing installed', async () => {
    const d2 = fresh();
    fs.rmSync(path.join(fake, 'bin', 'code'), { force: true });
    mode('Microsoft.VisualStudioCode', 'slow');
    const [job] = planInstallations(d2, listAllTools(d2), ['vscode']).jobs;
    await approveAndRunJob(d2, job.id);
    await waitFor(d2, job.id, (s) => s === 'downloading' || s === 'installing', 10_000);
    await sleep(500);
    cancelInstallationJob(d2, job.id);
    await sleep(1500);
    const j = statusOf(d2, job.id);
    assert.equal(j.status, 'cancelled');
    assert.equal(fs.existsSync(path.join(fake, 'bin', 'code')), false);
    assert.equal(d2.prepare("SELECT COUNT(*) AS n FROM installed_tool_status WHERE tool_id = 'vscode'").get()?.n, 0);
    // the next job is not blocked by the cancelled one
    mode('Microsoft.VisualStudioCode', 'success');
  });

  it('an installer with no output for too long is stopped and reported', async () => {
    const d2 = fresh();
    mode('Git.Git', 'stall');
    fs.rmSync(path.join(fake, 'bin', 'git'), { force: true });
    const [job] = planInstallations(d2, listAllTools(d2), ['git']).jobs;
    await approveAndRunJob(d2, job.id, { stallTimeoutMs: 1500 });
    const done = await waitFor(d2, job.id, (s) => s === 'timed_out' || s === 'completed' || s === 'failed', 15_000);
    assert.equal(done.status, 'timed_out');
    assert.match(done.errorMessage ?? '', /No installer output/);
  });
});
