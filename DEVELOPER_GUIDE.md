# DevLaunch Developer Guide

## Monorepo Structure
- `packages/shared`: Shared TypeScript domain contracts (`@devlaunch/shared`).
- `apps/server`: Node.js (>=22) + Express + `node:sqlite` REST API and Windows system engine (`@devlaunch/server`).
- `apps/web`: React 19 + TypeScript + Vite + Tailwind CSS v4 frontend (`@devlaunch/web`).
- `apps/desktop-win`: Electron + `electron-builder` NSIS Windows desktop wrapper (`@devlaunch/desktop-win`).
- `apps/desktop/src-tauri`: Tauri v2 Rust configuration and entrypoint for future `cargo tauri build`.

## Development Commands
```powershell
npm install
npm run build
npm --workspace=@devlaunch/server run test
```

## Building the Windows Desktop Installer
```powershell
npm run build
npm --workspace=@devlaunch/desktop-win run dist:win
```
The NSIS installer is output to `apps/desktop-win/dist-installer/`.
