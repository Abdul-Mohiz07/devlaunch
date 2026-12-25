import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..', '..');
const appDir = path.resolve(__dirname, '..');

function createIcoBuffer(size = 256) {
  // 32-bit BGRA DIB (BITMAPINFOHEADER + pixel data + AND mask) inside an ICO container
  const headerSize = 40;
  const pixelBytes = size * size * 4;
  const maskRowBytes = Math.ceil(size / 32) * 4;
  const maskBytes = maskRowBytes * size;
  const dibSize = headerSize + pixelBytes + maskBytes;

  const icoHeader = Buffer.alloc(6 + 16);
  icoHeader.writeUInt16LE(0, 0); // reserved
  icoHeader.writeUInt16LE(1, 2); // type = ICO
  icoHeader.writeUInt16LE(1, 4); // count = 1

  icoHeader.writeUInt8(size === 256 ? 0 : size, 6);
  icoHeader.writeUInt8(size === 256 ? 0 : size, 7);
  icoHeader.writeUInt8(0, 8);
  icoHeader.writeUInt8(0, 9);
  icoHeader.writeUInt16LE(1, 10);
  icoHeader.writeUInt16LE(32, 12);
  icoHeader.writeUInt32LE(dibSize, 14);
  icoHeader.writeUInt32LE(22, 18);

  const dib = Buffer.alloc(dibSize);
  dib.writeUInt32LE(headerSize, 0);
  dib.writeInt32LE(size, 4);
  dib.writeInt32LE(size * 2, 8); // height * 2 for XOR + AND masks
  dib.writeUInt16LE(1, 12);
  dib.writeUInt16LE(32, 14);
  dib.writeUInt32LE(0, 16); // BI_RGB
  dib.writeUInt32LE(pixelBytes + maskBytes, 20);

  // Draw a sleek midnight-blue rounded badge with a cyan diagonal accent
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = headerSize + (y * size + x) * 4;
      const nx = x / size;
      const ny = 1 - y / size;
      const margin = 0.08;
      const inside = nx >= margin && nx <= 1 - margin && ny >= margin && ny <= 1 - margin;
      if (!inside) {
        dib[idx] = 0;
        dib[idx + 1] = 0;
        dib[idx + 2] = 0;
        dib[idx + 3] = 0;
        continue;
      }
      const isAccent = Math.abs(nx - ny) < 0.08 || (nx > 0.25 && nx < 0.35 && ny > 0.25 && ny < 0.75);
      if (isAccent) {
        dib[idx] = 238;     // B
        dib[idx + 1] = 211; // G
        dib[idx + 2] = 34;  // R (#22d3ee cyan)
        dib[idx + 3] = 255;
      } else {
        dib[idx] = 32;      // B
        dib[idx + 1] = 17;  // G
        dib[idx + 2] = 11;  // R (#0b1120 midnight)
        dib[idx + 3] = 255;
      }
    }
  }

  return Buffer.concat([icoHeader, dib]);
}

// 1. Generate icons for both Electron & Tauri
const icoBuf = createIcoBuffer(256);
for (const iconPath of [
  path.join(appDir, 'build', 'icon.ico'),
  path.join(rootDir, 'apps', 'desktop', 'src-tauri', 'icons', 'icon.ico'),
]) {
  fs.mkdirSync(path.dirname(iconPath), { recursive: true });
  fs.writeFileSync(iconPath, icoBuf);
}

// 2. Copy compiled server, web dist, and shared package into assets/
const assetsDir = path.join(appDir, 'assets');
fs.rmSync(assetsDir, { recursive: true, force: true });
fs.mkdirSync(assetsDir, { recursive: true });

// Tests and their data stay out of the installer
fs.cpSync(path.join(rootDir, 'apps', 'server', 'dist'), path.join(assetsDir, 'server'), {
  recursive: true,
  filter: (file) => !/\.test\.js$/.test(file),
});
fs.cpSync(path.join(rootDir, 'apps', 'web', 'dist'), path.join(assetsDir, 'web'), { recursive: true });

// Ensure server's runtime dependencies (express, @devlaunch/shared) are resolvable inside packaged app
const nodeModulesDest = path.join(assetsDir, 'server', 'node_modules');
fs.mkdirSync(nodeModulesDest, { recursive: true });
for (const dep of ['express']) {
  const src = path.join(rootDir, 'node_modules', dep);
  if (fs.existsSync(src)) {
    fs.cpSync(src, path.join(nodeModulesDest, dep), { recursive: true });
  }
}
const sharedDest = path.join(nodeModulesDest, '@devlaunch', 'shared');
fs.mkdirSync(path.dirname(sharedDest), { recursive: true });
fs.mkdirSync(sharedDest, { recursive: true });
fs.copyFileSync(path.join(rootDir, 'packages', 'shared', 'package.json'), path.join(sharedDest, 'package.json'));
fs.cpSync(path.join(rootDir, 'packages', 'shared', 'dist'), path.join(sharedDest, 'dist'), { recursive: true });

// 3. Bundle standalone Node.js runtime (process.execPath) so target Windows machines need zero Node.js prerequisite
const runtimeDir = path.join(assetsDir, 'runtime');
fs.mkdirSync(runtimeDir, { recursive: true });
// DEVLAUNCH_NODE_EXE lets the packaging steps be tested on other systems
const nodeExe = process.env.DEVLAUNCH_NODE_EXE || process.execPath;
if (!nodeExe.toLowerCase().endsWith('.exe')) {
  throw new Error('Build the installer on Windows, or set DEVLAUNCH_NODE_EXE to a Windows node.exe.');
}
fs.copyFileSync(nodeExe, path.join(runtimeDir, 'node.exe'));

console.log('Prepared DevLaunch desktop assets, icon, and standalone Node.js runtime successfully.');
