// Checks of the Windows installer scripts and build steps that run without Windows (node --test).
// They do not prove Windows behaviour: the Windows Sandbox validation does. They stop known mistakes from coming back.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkPowerShell } from './ps-static.mjs';
import { checkSedPath, fillVersion, hashTree, payloadScripts, VERSION_PLACEHOLDER } from '../scripts/stage-setup.mjs';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rootDir = path.resolve(appDir, '..', '..');
const installerFiles = path.join(appDir, 'installer-files');
const read = (file) => fs.readFileSync(path.join(installerFiles, file), 'utf8');

function allScripts() {
  const found = [path.join(rootDir, 'validate-windows.ps1')];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', 'assets', 'installer-stage', 'dist-installer'].includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.ps1')) found.push(full);
    }
  })(appDir);
  return found;
}

test('every PowerShell script passes the static checks for Windows PowerShell 5.1', () => {
  const scripts = allScripts();
  assert.ok(scripts.length >= 13, `found only ${scripts.length} scripts`);
  for (const file of scripts) {
    const problems = checkPowerShell(fs.readFileSync(file));
    assert.deepEqual(problems, [], `${path.relative(rootDir, file)}: ${problems.map((p) => `line ${p.line}: ${p.message}`).join('; ')}`);
  }
});

test('the static checker finds what it is meant to find', () => {
  const problems = (text, bom = false) => checkPowerShell(Buffer.concat([Buffer.from(bom ? [0xef, 0xbb, 0xbf] : []), Buffer.from(text)])).map((p) => p.message);
  assert.match(problems('Write-Host "done \u2014 ok"\n').join(), /without a UTF-8 BOM/);
  assert.deepEqual(problems('Write-Host "done \u2014 ok"\n', true), []);
  assert.match(problems('if ($a) { "x"\n').join(), /never closed/);
  assert.match(problems('$b = $a ?? 1\n').join(), /null-coalescing/);
  assert.match(problems('$c = $x ? 1 : 2\n').join(), /ternary/);
  assert.match(problems('git pull && npm ci\n').join(), /pipeline chains/);
  assert.deepEqual(problems('Get-ChildItem | ? { $_ } | Out-Null\n$p = "${env:ProgramFiles(x86)} $(Get-Date) (" # } ]\n'), []);
});

test('only the setup script carries the version placeholder, and the build fills it in everywhere', () => {
  for (const name of payloadScripts(installerFiles)) assert.ok(!read(name).includes(VERSION_PLACEHOLDER), `${name} would show ${VERSION_PLACEHOLDER} on Windows`);
  const setup = read('install-devlaunch.ps1');
  assert.ok(setup.includes(`-Name 'DisplayVersion' -Value '${VERSION_PLACEHOLDER}'`));
  const filled = fillVersion(setup, '1.2.3-beta.1');
  assert.ok(!filled.includes(VERSION_PLACEHOLDER));
  assert.ok(filled.includes("-Name 'DisplayVersion' -Value '1.2.3-beta.1'"));
  assert.ok(filled.startsWith('\uFEFF'), 'the BOM of the setup script is kept (it holds non-ASCII text)');
  assert.throws(() => fillVersion(setup, "1.0.0'; calc; '"), /Unusable version/);
  assert.throws(() => fillVersion('no placeholder', '1.0.0'), /has no/);
  assert.throws(() => fillVersion(`${VERSION_PLACEHOLDER} __OTHER__`, '1.0.0'), /still holds a placeholder/);
});

test('every installer script except setup goes into the payload', () => {
  assert.deepEqual(payloadScripts(installerFiles), ['launch-desktop.ps1', 'open-link.ps1', 'reminder-task.ps1', 'reminder-toast.ps1', 'uninstall.ps1']);
});

test('payload hashes are stable and sorted', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devlaunch-hash-'));
  try {
    fs.mkdirSync(path.join(dir, 'b'));
    fs.writeFileSync(path.join(dir, 'b', 'z.txt'), 'z');
    fs.writeFileSync(path.join(dir, 'a.txt'), 'a');
    const first = hashTree(dir);
    assert.deepEqual(first.map((l) => l.slice(66)), ['a.txt', 'b/z.txt']);
    assert.deepEqual(hashTree(dir), first);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('IExpress paths outside Latin-1 are refused with a clear message', () => {
  assert.doesNotThrow(() => checkSedPath('C:\\Users\\M\u00fcller\\devlaunch'));
  assert.throws(() => checkSedPath('C:\\Users\\\u738b\\devlaunch'), /only Latin characters/);
});

// Registry upgrade defect WIN-REG-01..04: the Sandbox scenarios S15/S16 prove the behaviour; these keep the fix in place.
test('an upgrade goes to the registered folder unless another one is chosen', () => {
  const setup = read('install-devlaunch.ps1');
  assert.match(setup, /\$previousDir = Get-RegisteredInstall \$uninstallReg/);
  assert.match(setup, /\$defaultDir = if \(\$InstallDir\) \{ \$InstallDir \} elseif \(\$previousDir\) \{ \$previousDir \}/);
  assert.ok(setup.indexOf('Get-RegisteredInstall $uninstallReg') < setup.indexOf('$txtDir.Text = $defaultDir'), 'the dialog shows the registered folder');
});

test('a move to another folder removes the old copy, its shortcuts, and refreshes reminders', () => {
  const setup = read('install-devlaunch.ps1');
  const registryWrite = setup.indexOf("-Name 'InstallLocation' -Value $targetDir");
  const cleanup = setup.indexOf('Remove-OwnedFiles $movedFrom');
  assert.ok(registryWrite > 0 && cleanup > registryWrite, 'old files are removed only after the new folder is registered');
  assert.match(setup, /Test-NestedFolder \$movedFrom \$targetDir/);
  assert.match(setup, /Test-ShortcutTargets \$link \$movedFrom/);
  assert.match(setup, /& \$reminderScript -Enable/);
  assert.match(setup, /Stop-DevLaunchRuntime \$targetDir/);
});

test('an interrupted setup never loses track of files: the file list covers both versions while files are copied', () => {
  const setup = read('install-devlaunch.ps1');
  const union = setup.indexOf('@(@($previousFiles) + @($newFiles) | Select-Object -Unique)');
  const expand = setup.indexOf('Expand-Archive -LiteralPath $payloadZip');
  const final = setup.indexOf('Set-Content -LiteralPath $manifestPath -Value $newFiles');
  assert.ok(union > 0 && union < expand && expand < final);
});

test('a copy left in another folder does not unregister the installed DevLaunch when it is uninstalled', () => {
  const uninstall = read('uninstall.ps1');
  assert.match(uninstall, /\$ownsRegistration = Test-OwnsRegistration \$uninstallReg \$targetDir/);
  assert.match(uninstall, /if \(\$ownsRegistration\) \{ Remove-Item -LiteralPath \$uninstallReg -Recurse -Force \}/);
  assert.match(uninstall, /if \(\$ownsRegistration\) \{ & \{ try \{ & \(Join-Path \$targetDir 'reminder-task.ps1'\) -Disable \} catch \{\} \} \}/);
  assert.ok(!/Remove-Item 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\DevLaunch'/.test(uninstall), 'no unconditional removal is left');
});

test('uninstalling keeps the learner data folder', () => {
  const uninstall = read('uninstall.ps1');
  for (const line of uninstall.split('\n').filter((l) => /Remove-Item/.test(l) && /LOCALAPPDATA|dataDir/.test(l))) {
    assert.match(line, /server\.pid|active-url\.txt/, `only session files are removed from the data folder: ${line.trim()}`);
  }
});

test('everything is per user: no machine-wide registry or folders are written', () => {
  for (const name of [...payloadScripts(installerFiles), 'install-devlaunch.ps1']) {
    const text = read(name);
    assert.ok(!/HKLM:|HKEY_LOCAL_MACHINE|ProgramFiles\)?\\DevLaunch|-Verb RunAs|RequireAdministrator/i.test(text), `${name} needs administrator rights`);
  }
});
