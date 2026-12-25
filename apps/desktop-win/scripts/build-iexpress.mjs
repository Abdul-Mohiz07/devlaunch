import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..', '..');
const appDir = path.resolve(__dirname, '..');
const stageDir = path.join(appDir, 'installer-stage');
const outDir = path.join(appDir, 'dist-installer');

const { version } = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const targetExe = path.join(outDir, `DevLaunch-Setup-${version}.exe`);
if (fs.existsSync(targetExe)) {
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
fs.copyFileSync(path.join(appDir, 'installer-files', 'launch-desktop.ps1'), path.join(payloadSrc, 'launch-desktop.ps1'));
fs.copyFileSync(path.join(appDir, 'installer-files', 'uninstall.ps1'), path.join(payloadSrc, 'uninstall.ps1'));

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

const payloadZip = path.join(stageDir, 'devlaunch-payload.zip');
execFileSync('powershell.exe', [
  '-NoProfile',
  '-Command',
  `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory("${payloadSrc}", "${payloadZip}")`,
], { stdio: 'inherit' });

const setupScript = fs.readFileSync(path.join(appDir, 'installer-files', 'install-devlaunch.ps1'), 'utf8');
fs.writeFileSync(path.join(stageDir, 'install-devlaunch.ps1'), setupScript.replaceAll('__APP_VERSION__', version));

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
AppLaunched=powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File install-devlaunch.ps1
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

execFileSync('iexpress.exe', ['/N', '/Q', sedPath], { stdio: 'inherit' });
const exeBytes = fs.readFileSync(targetExe);
const sha256 = crypto.createHash('sha256').update(exeBytes).digest('hex');
fs.writeFileSync(`${targetExe}.sha256`, `${sha256}  ${path.basename(targetExe)}\n`, 'ascii');
console.log(`Built Windows installer: ${targetExe} (SHA-256: ${sha256})`);
