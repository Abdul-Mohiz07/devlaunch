// Puts an installer that is already built, its checksum and the test documents into one folder for Windows Sandbox.
//   node apps/desktop-win/scripts/make-test-package.mjs [--windows-path "C:\...\DevLaunch-Windows-Test-Package"]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rootDir = path.resolve(appDir, '..', '..');
const { version } = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const installers = path.join(appDir, 'dist-installer');
const out = path.join(rootDir, `DevLaunch-Windows-Test-Package-${version}`);
if (fs.existsSync(out)) throw new Error(`${out} already exists. Move it away first; it may hold test results.`);

const flag = process.argv.indexOf('--windows-path');
const windowsPath = flag > 0 ? process.argv[flag + 1] : out;
const name = `DevLaunch-Setup-${version}.exe`;
const sha256 = crypto.createHash('sha256').update(fs.readFileSync(path.join(installers, name))).digest('hex');
if (!fs.readFileSync(path.join(installers, `${name}.sha256`), 'utf8').startsWith(sha256)) throw new Error('The checksum file does not match the installer');

const xml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const copyText = (from, to) => {
  const text = fs.readFileSync(from, 'utf8');
  const folder = from.endsWith('.wsb') ? xml(windowsPath) : windowsPath;
  const filled = text.replaceAll('__VERSION__', version).replaceAll('__SHA256__', sha256).replaceAll('__FOLDER__', folder);
  fs.writeFileSync(to, filled.replace(/\r?\n/g, '\r\n')); // Notepad and cmd.exe in Windows
};

fs.mkdirSync(path.join(out, 'tools'), { recursive: true });
fs.mkdirSync(path.join(out, 'results'));
fs.mkdirSync(path.join(out, 'previous-version'));
for (const file of [name, `${name}.sha256`]) fs.copyFileSync(path.join(installers, file), path.join(out, file));
const old = 'DevLaunch-Setup-1.0.0.exe';
if (fs.existsSync(path.join(installers, old))) fs.copyFileSync(path.join(installers, old), path.join(out, 'previous-version', old));
const source = path.join(appDir, 'test-package');
for (const file of fs.readdirSync(source, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())) {
  const from = path.join(file.parentPath, file.name);
  copyText(from, path.join(out, path.relative(source, from)));
}
copyText(path.join(appDir, 'tests', 'windows-validation.ps1'), path.join(out, 'tools', 'windows-validation.ps1'));
copyText(path.join(rootDir, 'RELEASE_NOTES.md'), path.join(out, 'RELEASE_NOTES.md'));
console.log(`Test package: ${out}`);
