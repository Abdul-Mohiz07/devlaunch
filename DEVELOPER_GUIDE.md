# DevLaunch Developer Guide

## Monorepo structure
- `packages/shared`: TypeScript types and the app version (`@devlaunch/shared`).
- `apps/server`: Node.js (>=22), Express and `node:sqlite` REST API (`@devlaunch/server`).
- `apps/web`: React 19, TypeScript, Vite and Tailwind CSS v4 (`@devlaunch/web`).
- `apps/desktop-win`: the Windows installer: PowerShell scripts, IExpress and a bundled Node.js runtime. The app window is Microsoft Edge in app mode. The Electron entry file `main.cjs` is not used by the current installer.
- `apps/desktop/src-tauri`: an unused Tauri v2 scaffold.

## Commands
| Command | What it does |
| --- | --- |
| `npm ci` | Installs dependencies |
| `npm run build` | Builds shared, server and web |
| `npm test` | Checks versions, then runs the server and web tests |
| `npm run lint` | Runs ESLint, including accessibility rules |
| `npm run test:installer` | Tests the setup, launch and uninstall scripts in a temporary folder (Windows) |
| `npm run dist:win` | Builds everything and the installer (Windows) |
| `npm run test:windows` | Tests the installer in Windows Sandbox: see `docs/WINDOWS_VALIDATION.md` |

`npm run dev:server` prints a link with the session token for that run. The server refuses requests without it.

## Versions
Change `version` in the root `package.json`, then run `npm run version:sync`. `npm test` fails if any file differs. Installers are named after this version, and existing ones are never overwritten.
