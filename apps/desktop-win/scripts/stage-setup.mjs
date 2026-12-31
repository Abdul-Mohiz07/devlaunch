// Small, testable parts of the installer build (build-iexpress.mjs uses them; tests/installer-static.test.mjs tests them).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const VERSION_PLACEHOLDER = '__APP_VERSION__';
// The version goes into single-quoted PowerShell strings, the registry (DisplayVersion) and a file name
const VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z]+(\.[0-9A-Za-z]+)*)?$/;

/** The setup script with the real version in every place. Throws if the version is unusable or a placeholder is left. */
export function fillVersion(text, version) {
  if (!VERSION.test(String(version))) throw new Error(`Unusable version "${version}": expected for example 1.1.0 or 1.1.0-alpha.1`);
  if (!text.includes(VERSION_PLACEHOLDER)) throw new Error(`The setup script has no ${VERSION_PLACEHOLDER}: the version would not reach the registry`);
  const filled = text.replaceAll(VERSION_PLACEHOLDER, version);
  if (/__[A-Z_]+__/.test(filled)) throw new Error(`The setup script still holds a placeholder: ${/__[A-Z_]+__/.exec(filled)[0]}`);
  return filled;
}

/** Every script in installer-files except the setup script itself, which is staged next to the payload. */
export function payloadScripts(installerFilesDir) {
  return fs.readdirSync(installerFilesDir).filter((name) => name.endsWith('.ps1') && name !== 'install-devlaunch.ps1').sort();
}

/** "sha256  relative/path" for every file under dir, sorted by path, with forward slashes. */
export function hashTree(dir) {
  const lines = [];
  (function walk(folder) {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, entry.name);
      if (entry.isDirectory()) walk(full);
      else lines.push([path.relative(dir, full).split(path.sep).join('/'), crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex')]);
    }
  })(dir);
  return lines.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([file, hash]) => `${hash}  ${file}`);
}

/** IExpress reads its .sed file in the ANSI code page: characters outside Latin-1 cannot be written there. */
export function checkSedPath(value) {
  const bad = [...String(value)].find((ch) => ch.codePointAt(0) > 0xff);
  if (bad) throw new Error(`IExpress cannot use the path "${value}" (character "${bad}"). Build from a folder whose path has only Latin characters.`);
}
