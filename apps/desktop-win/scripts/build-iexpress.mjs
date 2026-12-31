import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { assembleInstaller } from './iexpress-container.mjs';
import { checkSedPath, fillVersion, hashTree, payloadScripts } from './stage-setup.mjs';
import { checkPowerShell } from '../tests/ps-static.mjs';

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
// Every script in installer-files: one added there and forgotten here would be missing on Windows
for (const script of payloadScripts(path.join(appDir, 'installer-files'))) {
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

// The setup script with the version filled in. Staged in both modes, so that the version substitution can be
// checked without Windows. The text is read and written as UTF-8 with its BOM, which Windows PowerShell 5.1 needs.
const setupScript = fs.readFileSync(path.join(appDir, 'installer-files', 'install-devlaunch.ps1'), 'utf8');
fs.writeFileSync(path.join(stageDir, 'install-devlaunch.ps1'), fillVersion(setupScript, version));

// Every script that goes to Windows passes the static checks (brackets, quotes, PowerShell 5.1 syntax, encoding)
const scriptProblems = [path.join(stageDir, 'install-devlaunch.ps1'), ...payloadScripts(payloadSrc).map((name) => path.join(payloadSrc, name))]
  .flatMap((file) => checkPowerShell(fs.readFileSync(file)).map((p) => `${path.basename(file)} line ${p.line}: ${p.message}`));
if (scriptProblems.length) throw new Error(`PowerShell scripts failed the static checks:\n${scriptProblems.join('\n')}`);

// The list of payload files and their SHA-256, next to the payload (not inside it): two builds can be compared
fs.writeFileSync(path.join(stageDir, 'payload.sha256'), `${hashTree(payloadSrc).join('\n')}\n`);
if (filesOnly) {
  console.log(`App files (no installer): ${payloadSrc}`);
  process.exit(0);
}

const payloadZip = path.join(stageDir, 'devlaunch-payload.zip');
// The paths go in through the environment: inside the command text, a $ or a quote in a folder name would be code
execFileSync('powershell.exe', [
  '-NoProfile',
  '-Command',
  'Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory($env:DEVLAUNCH_ZIP_SOURCE, $env:DEVLAUNCH_ZIP_TARGET)',
], { stdio: 'inherit', env: { ...process.env, DEVLAUNCH_ZIP_SOURCE: payloadSrc, DEVLAUNCH_ZIP_TARGET: payloadZip } });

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
checkSedPath(targetExe);
checkSedPath(stageDir);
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
