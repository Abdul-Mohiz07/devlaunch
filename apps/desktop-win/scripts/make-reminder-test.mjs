// Puts plain app files and the reminder test into one folder for Windows Sandbox. Builds no installer.
//   node apps/desktop-win/scripts/make-reminder-test.mjs [--windows-path "C:\\...\\DevLaunch-Reminder-Test"]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rootDir = path.resolve(appDir, '..', '..');
const { version } = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const out = path.join(rootDir, `DevLaunch-Reminder-Test-${version}`);
if (fs.existsSync(out)) throw new Error(`${out} already exists. Move it away first; it may hold test results.`);
const flag = process.argv.indexOf('--windows-path');
const windowsPath = flag > 0 ? process.argv[flag + 1] : out;

execFileSync(process.execPath, [path.join(appDir, 'scripts', 'build-iexpress.mjs'), '--files-only'], { stdio: 'inherit' });
fs.mkdirSync(path.join(out, 'results'), { recursive: true });
fs.mkdirSync(path.join(out, 'test'));
fs.cpSync(path.join(appDir, 'installer-stage', 'payload'), path.join(out, 'app'), { recursive: true });
const source = path.join(appDir, 'reminder-test');
for (const name of fs.readdirSync(source)) {
  const folder = name.endsWith('.wsb') ? windowsPath.replace(/&/g, '&amp;').replace(/</g, '&lt;') : windowsPath;
  const text = fs.readFileSync(path.join(source, name), 'utf8').replaceAll('__FOLDER__', folder).replaceAll('__VERSION__', version);
  const target = /\.(wsb|md)$/.test(name) ? out : path.join(out, 'test');
  fs.writeFileSync(path.join(target, name), text.replace(/\r?\n/g, '\r\n'));
}
console.log(`Reminder test: ${out}`);
