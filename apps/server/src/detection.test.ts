import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { findOnWindowsPath, windowsInvocation } from './services/commandRunner.js';
import { buildGpuList, classifyGpu, parseNvidiaSmi } from './services/gpuDetection.js';
import { TOOL_RULES, describeTool, extractVersion, parseInstalledApps, parseWingetUpgrades, scanTools } from './services/systemCheckService.js';
import { installedRamGb } from './services/hardwareService.js';
import { SEED_TOOLS } from './db/seedTools.js';
import { initializeSchema } from './db/schema.js';

const GB = 1024 ** 3;
const tool = (id: string) => SEED_TOOLS.find((t) => t.id === id)!;
const none = { command: null, app: null, upgrades: null };

describe('Software detection', () => {
  it('finds .cmd tools on PATH and runs them through cmd.exe', () => {
    const files = new Set(['C:\\Program Files\\nodejs\\npm.cmd', 'C:\\VS Code\\bin\\code.cmd']);
    const found = findOnWindowsPath('npm', '"C:\\Program Files\\nodejs";;C:\\VS Code\\bin', (f) => files.has(f));
    assert.deepEqual(found, ['C:\\Program Files\\nodejs\\npm.cmd']);
    const call = windowsInvocation(found[0], ['--version']);
    assert.match(call.file, /cmd\.exe$/i);
    assert.deepEqual(call.args, ['/d', '/s', '/c', '""C:\\Program Files\\nodejs\\npm.cmd" --version"']);
    assert.deepEqual(windowsInvocation('C:\\git.exe', ['--version']), { file: 'C:\\git.exe', args: ['--version'], verbatim: false });
  });

  it('refuses anything cmd.exe could interpret', () => {
    assert.throws(() => windowsInvocation('C:\\x.cmd', ['--version & calc']));
    assert.throws(() => windowsInvocation('C:\\%TEMP%\\x.cmd', ['--version']));
  });

  it('has a rule for every installable tool in the catalog', () => {
    assert.deepEqual(SEED_TOOLS.filter((t) => !t.isCloudBased && !TOOL_RULES[t.id]).map((t) => t.id), []);
  });

  it('recognizes installed app names without confusing similar ones', () => {
    const match = (id: string, name: string) => Boolean(TOOL_RULES[id].apps?.test(name));
    const yes: Array<[string, string]> = [
      ['python', 'Python 3.12.7 (64-bit)'], ['git', 'Git'], ['vscode', 'Microsoft Visual Studio Code (User)'],
      ['dbeaver', 'DBeaver 24.2.3 (current user)'], ['pycharm', 'PyCharm Community Edition 2024.2.4'],
      ['burpsuite', 'Burp Suite Community Edition 2024.9'], ['virtualbox', 'Oracle VM VirtualBox 7.0.20'],
      ['virtualbox', 'Oracle VirtualBox 7.1.4'], ['kicad', 'KiCad 8.0'], ['ltspice', 'LTspice'], ['freecad', 'FreeCAD 1.0.0'],
      ['qgis', 'QGIS 3.34.12 \'Prizren\''], ['arduino-ide', 'Arduino IDE 2.3.3'], ['godot', 'Godot Engine'],
      ['postman', 'Postman x86_64 11.18.0'], ['powerbi', 'Microsoft Power BI Desktop (x64)'], ['powerbi', 'Microsoft PowerBI Desktop (x64)'],
    ];
    const no: Array<[string, string]> = [
      ['python', 'Python Launcher'], ['python', 'Python 3.12.7 Documentation (64-bit)'], ['git', 'GitHub Desktop'], ['git', 'Git LFS version 3.5'],
      ['vscode', 'Microsoft Visual Studio Community 2022'], ['virtualbox', 'Oracle VM VirtualBox Guest Additions 7.0'],
      ['postman', 'Postman Agent'], ['arduino-ide', 'Arduino'], ['powerbi', 'Microsoft Power BI Report Builder'],
    ];
    for (const [id, name] of yes) assert.ok(match(id, name), `${id}: ${name}`);
    for (const [id, name] of no) assert.ok(!match(id, name), `${id}: ${name}`);
  });

  it('reads versions from real command output', () => {
    assert.equal(extractVersion('Python 3.12.7'), '3.12.7');
    assert.equal(extractVersion('git version 2.47.0.windows.2'), '2.47.0');
    assert.equal(extractVersion('v22.11.0'), '22.11.0');
    assert.equal(extractVersion('Docker version 27.3.1, build ce12230'), '27.3.1');
    assert.equal(extractVersion('TShark (Wireshark) 4.4.1.'), '4.4.1');
    assert.equal(extractVersion('Python was not found'), null);
  });

  it('claims nothing without evidence', () => {
    const missing = describeTool(tool('kicad'), none);
    assert.deepEqual([missing.installed, missing.detectedVersion, missing.updateStatus, missing.detectionSource], [false, null, 'not_checked', null]);
    const app = { name: 'KiCad 8.0', version: '8.0.5', location: 'C:\\Program Files\\KiCad\\8.0' };
    const offline = describeTool(tool('kicad'), { ...none, app });
    assert.deepEqual([offline.installed, offline.detectedVersion, offline.updateStatus, offline.latestKnownVersion], [true, '8.0.5', 'not_checked', null]);
    assert.equal(describeTool(tool('kicad'), { ...none, app, upgrades: new Map() }).updateStatus, 'none_reported');
    const upgrades = new Map([['KiCad.KiCad', { current: '8.0.5', available: '9.0.1' }]]);
    const update = describeTool(tool('kicad'), { ...none, app, upgrades });
    assert.deepEqual([update.updateAvailable, update.latestKnownVersion], [true, '9.0.1']);
    assert.equal(describeTool(tool('kicad'), { ...none, upgrades }).updateAvailable, false);
  });

  it('never reports web apps as installed', async () => {
    const results = await scanTools(SEED_TOOLS.filter((t) => t.isCloudBased));
    assert.ok(results.length > 0);
    for (const r of results) assert.deepEqual([r.installed, r.detectedVersion], [false, null], r.toolId);
  });

  it('reads winget updates in any language and with cut-off IDs', () => {
    const output = [
      '   - ',
      'Name                         ID                              Version     Verfügbar   Quelle',
      '------------------------------------------------------------------------------------------',
      'Git                          Git.Git                         2.45.1      2.47.0      winget',
      'Burp Suite Community Edition PortSwigger.BurpSuite.Commu…    2024.8      2024.9.4    winget',
      'Git LFS                      GitHub.GitLFS                   3.4         3.5         winget',
      'Python 3.12.4 (64-bit)       Python.Python.3.12              < 3.12.5    3.12.7      winget',
      '3 Aktualisierungen verfügbar.',
    ].join('\r\n');
    const found = parseWingetUpgrades(output, ['Git.Git', 'PortSwigger.BurpSuite.Community', 'Python.Python.3.12', 'KiCad.KiCad']);
    assert.deepEqual(Object.fromEntries(found), {
      'Git.Git': { current: '2.45.1', available: '2.47.0' },
      'PortSwigger.BurpSuite.Community': { current: '2024.8', available: '2024.9.4' },
      'Python.Python.3.12': { current: '3.12.5', available: '3.12.7' },
    });
    assert.equal(parseWingetUpgrades('No installed package found.', ['Git.Git']).size, 0);
  });

  it('accepts one app, many apps or none from PowerShell', () => {
    assert.equal(parseInstalledApps('').length, 0);
    assert.equal(parseInstalledApps('{"name":"Git","version":"2.47.0","location":""}')[0].version, '2.47.0');
    assert.equal(parseInstalledApps('[{"name":"A"},null,{"name":"B","version":null}]').length, 2);
  });
});

describe('Graphics detection', () => {
  it('tells graphics cards from integrated graphics', () => {
    const cases: Array<[string, string]> = [
      ['NVIDIA GeForce RTX 4070 Laptop GPU', 'dedicated'], ['AMD Radeon RX 7800 XT', 'dedicated'], ['AMD Radeon HD 7970', 'dedicated'],
      ['Intel(R) Arc(TM) A770 Graphics', 'dedicated'], ['AMD Radeon(TM) Graphics', 'integrated'], ['AMD Radeon 780M Graphics', 'integrated'],
      ['AMD Radeon(TM) Vega 8 Graphics', 'integrated'], ['Intel(R) UHD Graphics 620', 'integrated'], ['Intel(R) HD Graphics 4000', 'integrated'],
      ['Intel(R) Iris(R) Xe Graphics', 'integrated'], ['Intel(R) Arc(TM) Graphics', 'integrated'], ['Some Future Chip', 'unknown'],
    ];
    for (const [name, type] of cases) assert.equal(classifyGpu(name), type, name);
  });

  it('uses the dedicated card of a two-GPU laptop, with its real memory', () => {
    const gpus = buildGpuList([
      { name: 'Intel(R) UHD Graphics', adapterRam: 1 * GB },
      { name: 'NVIDIA GeForce RTX 4080', adapterRam: 4293918720, driverBytes: 16 * GB },
    ]);
    assert.deepEqual(gpus.map((g) => [g.name, g.type, g.vramGb]), [['NVIDIA GeForce RTX 4080', 'dedicated', 16], ['Intel(R) UHD Graphics', 'integrated', 1]]);
  });

  it('marks the 4 GB Windows limit as a minimum', () => {
    assert.equal(buildGpuList([{ name: 'AMD Radeon RX 7600', adapterRam: 4293918720 }])[0].vramSource, 'at_least');
    assert.equal(buildGpuList([{ name: 'NVIDIA GeForce GTX 1050', adapterRam: 2 * GB }])[0].vramSource, 'windows');
  });

  it('ignores virtual displays, unless there is nothing else', () => {
    const virtual = { name: 'Microsoft Basic Display Adapter' };
    assert.deepEqual(buildGpuList([virtual, { name: 'AMD Radeon(TM) Graphics' }]).map((g) => g.name), ['AMD Radeon(TM) Graphics']);
    assert.equal(buildGpuList([virtual]).length, 1);
    assert.deepEqual(buildGpuList([]), []);
  });

  it('prefers the size reported by NVIDIA', () => {
    const sizes = parseNvidiaSmi('NVIDIA GeForce RTX 4090, 24564\r\n');
    assert.equal(buildGpuList([{ name: 'NVIDIA GeForce RTX 4090', adapterRam: 4293918720 }], sizes)[0].vramGb, 24);
  });
});

describe('Memory detection', () => {
  it('reports the installed size when Windows reserves part of it', () => {
    for (const [usable, installed] of [[7.8, 8], [7.4, 8], [15.7, 16], [31.9, 32], [16, 16], [5.0, 5], [3.9, 4]]) {
      assert.equal(installedRamGb(usable * GB), installed, `${usable} GB`);
    }
  });
});

describe('Upgrading tool status from v1.0.0', () => {
  it('clears unproven claims and keeps what was detected', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(`
      CREATE TABLE installed_tool_status (tool_id TEXT PRIMARY KEY, installed INTEGER NOT NULL DEFAULT 0, detected_version TEXT,
        latest_known_version TEXT, update_available INTEGER NOT NULL DEFAULT 0, executable_path TEXT, checked_at TEXT NOT NULL);
      INSERT INTO installed_tool_status VALUES ('nodejs', 1, '20.1.0', '22.0', 1, NULL, '2026-01-01');
    `);
    initializeSchema(db);
    const row = db.prepare('SELECT * FROM installed_tool_status').get();
    assert.deepEqual([row?.installed, row?.detected_version, row?.latest_known_version, row?.update_available, row?.update_status], [1, '20.1.0', null, 0, 'not_checked']);
    initializeSchema(db); // running it again changes nothing
  });
});
