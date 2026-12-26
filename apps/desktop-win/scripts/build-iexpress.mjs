import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { assembleInstaller } from './iexpress-container.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..', '..');
const appDir = path.resolve(__dirname, '..');
const stageDir = path.join(appDir, 'installer-stage');
const outDir = path.join(appDir, 'dist-installer');

const { version } = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const targetExe = path.join(outDir, `DevLaunch-Setup-${version}.exe`);
// Only the plain app files, for tests before there is an installer
const filesOnly = process.argv.includes('--files-only');
if (!filesOnly && fs.existsSync(targetExe)) {
  throw new Error(`${targetExe} already exists. Built installers are never overwritten: raise the version, or move that file away.`);
}

// Ensure assets & icon are prepared
execFileSync('node', [path.join(__dirname, 'prepare-assets.mjs')], { stdio: 'inherit' });

fs.rmSync(stageDir, { recursive: true, force: true });
fs.mkdirSync(stageDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

// Assemble payload folder to zip
const payloadSrc = path.join(stageDir, 'payload');
fs.mkdirSync(payloadSrc, { recursive: true });
fs.cpSync(path.join(appDir, 'assets'), path.join(payloadSrc, 'assets'), { recursive: true });
fs.copyFileSync(path.join(appDir, 'build', 'icon.ico'), path.join(payloadSrc, 'icon.ico'));
for (const script of ['launch-desktop.ps1', 'uninstall.ps1', 'reminder-task.ps1', 'reminder-toast.ps1', 'open-link.ps1']) {
  fs.copyFileSync(path.join(appDir, 'installer-files', script), path.join(payloadSrc, script));
}

// Copy only Express's transitive runtime dependencies into assets/server/node_modules
const rootNm = path.join(rootDir, 'node_modules');
const serverNm = path.join(payloadSrc, 'assets', 'server', 'node_modules');
const visited = new Set();
function copyDepTree(pkgName) {
  if (visited.has(pkgName)) return;
  visited.add(pkgName);
  const src = path.join(rootNm, pkgName);
  if (!fs.existsSync(src)) return;
  const dst = path.join(serverNm, pkgName);
  if (!fs.existsSync(dst)) {
    fs.cpSync(src, dst, { recursive: true });
  }
  const pkgJsonPath = path.join(src, 'package.json');
  if (fs.existsSync(pkgJsonPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
    for (const dep of Object.keys(pkg.dependencies || {})) {
      copyDepTree(dep);
    }
  }
}
copyDepTree('express');

// Packages publish their own tests, CI settings and type files; the installed app never uses them
const DEV_FOLDERS = new Set(['test', 'tests', '.github', 'benchmark', 'benchmarks', 'coverage', 'example', 'examples']);
const DEV_FILES = /^(\..+|tests?\.js|.+\.test\.js|.+\.map|.+\.d\.ts|component\.json|Makefile|karma\.conf\.js|gulpfile\.js|tsconfig\.json)$/i;
function removeDevFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (DEV_FOLDERS.has(entry.name)) fs.rmSync(full, { recursive: true });
      else removeDevFiles(full);
    } else if (DEV_FILES.test(entry.name)) {
      fs.rmSync(full);
    }
  }
}
removeDevFiles(serverNm);
if (filesOnly) {
  console.log(`App files (no installer): ${payloadSrc}`);
  process.exit(0);
}

const payloadZip = path.join(stageDir, 'devlaunch-payload.zip');
execFileSync('powershell.exe', [
  '-NoProfile',
  '-Command',
  `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory("${payloadSrc}", "${payloadZip}")`,
], { stdio: 'inherit' });

const setupScript = fs.readFileSync(path.join(appDir, 'installer-files', 'install-devlaunch.ps1'), 'utf8');
fs.writeFileSync(path.join(stageDir, 'install-devlaunch.ps1'), setupScript.replaceAll('__APP_VERSION__', version));

const setupCommand = 'powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File install-devlaunch.ps1';
const sedContent = `[Version]
Class=IEXPRESS
SEDVersion=3
[Options]
PackagePurpose=InstallApp
ShowInstallProgramWindow=0
HideExtractAnimation=0
UseLongFileName=1
InsideCompressed=0
CAB_FixedSize=0
CAB_ResvCodeSigning=0
RebootMode=N
InstallPrompt=
DisplayLicense=
FinishMessage=
TargetName=${targetExe}
FriendlyName=DevLaunch Setup ${version}
AppLaunched=${setupCommand}
PostInstallCmd=<None>
AdminQuietInstCmd=
UserQuietInstCmd=
SourceFiles=SourceFiles
[SourceFiles]
SourceFiles0=${stageDir}
[SourceFiles0]
%FILE0%=
%FILE1%=
[Strings]
FILE0="install-devlaunch.ps1"
FILE1="devlaunch-payload.zip"
`;

const sedPath = path.join(stageDir, 'devlaunch.sed');
fs.writeFileSync(sedPath, sedContent, 'ascii');

const template = process.env.DEVLAUNCH_IEXPRESS_TEMPLATE;
if (template) {
  // IExpress only runs on Windows. Elsewhere, put the new files into the extractor of an installer it built before.
  assembleInstaller({
    template,
    output: targetExe,
    title: `DevLaunch Setup ${version}`,
    command: setupCommand,
    files: ['install-devlaunch.ps1', 'devlaunch-payload.zip'].map((name) => path.join(stageDir, name)),
  });
} else {
  execFileSync('iexpress.exe', ['/N', '/Q', sedPath], { stdio: 'inherit' });
}
const exeBytes = fs.readFileSync(targetExe);
const sha256 = crypto.createHash('sha256').update(exeBytes).digest('hex');
fs.writeFileSync(`${targetExe}.sha256`, `${sha256}  ${path.basename(targetExe)}\n`, 'ascii');
console.log(`Built Windows installer: ${targetExe} (SHA-256: ${sha256})`);
