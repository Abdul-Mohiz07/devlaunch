# DevLaunch — IT & Engineering Career Launch Ecosystem

DevLaunch is a Windows-first, offline-capable career and environment launch ecosystem for Computer Science, IT, and Engineering students and professionals.

> **Status:** in testing. There is no stable release yet.

![Overview page with toolkit readiness, hardware and recommended next steps](docs/images/overview.png)

| Toolkits matched to your hardware | Learning roadmaps |
| --- | --- |
| ![Toolkits page with compatibility results for each tool](docs/images/toolkits.png) | ![Learning roadmap with stages and skill gaps](docs/images/roadmaps.png) |

## Core Capabilities
- **45+ Technical Disciplines**: Interactive Field Explorer, comparisons, and Career Discovery Assistant.
- **Hardware-Aware Toolkits**: Automatic Windows CPU, RAM, GPU/VRAM, and storage detection with Lightweight, Balanced, and Professional recommendations plus cloud fallbacks (Google Colab, Onshape).
- **Approval-Gated Installation Engine**: Reviewed `winget` and CLI recipes with command preview, explicit user approval, live logs, retry/cancel, and post-install CLI verification.
- **Environment Doctor**: Quick, Complete Audit, and Field-Specific diagnostics for Python, pip, Conda, Jupyter, Node.js, npm, Git, PostgreSQL, MySQL, Docker, Java, CUDA, Winget, PATH, disk space, and RAM.
- **Learning Roadmaps & Project Lab**: Stage-by-stage interactive roadmaps, assignments, checkpoints, and portfolio project trackers.
- **AI Technical Assistant**: Context-aware guidance with AES-256-GCM encrypted server-side API key storage and an offline-capable local context fallback.
- **Backup & Restore**: Non-overwriting timestamped JSON snapshots.

## Quick Start
- **Standalone Windows Desktop Installer (`DevLaunch-Setup-<version>.exe`)**:
  - Bundles **Node.js v24.19.0 (x64)** — **no manual Node.js or npm installation required**.
  - Run `apps/desktop-win/dist-installer/DevLaunch-Setup-<version>.exe` (verify integrity with `DevLaunch-Setup-<version>.exe.sha256`).
- **From Source (Developers)**:
  ```powershell
  npm ci
  npm run build
  npm test
  npm run dev:server   # prints the link that opens the app
  npm run dev:web      # in a second terminal
  ```
  See [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md), [INSTALLATION.md](./INSTALLATION.md), [USER_GUIDE.md](./USER_GUIDE.md), and [SECURITY.md](./SECURITY.md) for details.
