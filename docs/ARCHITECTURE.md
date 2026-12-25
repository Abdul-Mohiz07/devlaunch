# DevLaunch Architecture

## Overview
DevLaunch is a modular, Windows-first (cross-platform ready) IT & Engineering Career Launch Ecosystem built as a monorepo:

- `packages/shared`: Shared TypeScript domain types, recommendation contracts, and validation models.
- `apps/server`: Node.js (>=22) + TypeScript REST API & local system engine backed by SQLite (`node:sqlite`), providing:
  - Hardware detection (OS, CPU, RAM, GPU/VRAM, disk space via PowerShell CIM / Node `os`).
  - Hardware-aware recommendation engine (Lightweight / Balanced / Professional tiers).
  - Real local software detection & version verification (`Get-Command`, `where.exe`, `--version`).
  - Reviewed installation recipe execution (`winget` / `choco` / official installers) with explicit command preview, user approval, real-time log streaming, and post-install verification.
  - Environment Doctor diagnostic engine (Quick Scan, Full Audit, Field-Specific Scan) + safe, user-approved repairs.
  - SQLite persistence for users, hardware profiles, 45+ technical fields, tools, installation recipes, roadmaps, projects, resources, environment profiles, activity logs, and AI conversations.
  - AI Technical Assistant proxy with secure server-side API key storage (supporting Gemini / OpenAI-compatible providers + context-aware local guidance when no external key is configured).
- `apps/web`: React + TypeScript + Vite + Tailwind CSS dark-first UI implementing all 14 navigation sections grouped logically.

## Security & Safety Guarantees
1. **No arbitrary AI shell execution**: Installation recipes and safe diagnostic fixes are pre-reviewed, deterministic templates. Commands are always displayed to the user before execution and require explicit approval.
2. **Honest verification**: Installations and repairs are only marked `completed` / `verified` after running the recipe's verification command and observing exit code `0`.
3. **Web vs. Native separation**: System inspection and package installation execute strictly on the local companion server (`apps/server`) with explicit user triggers.
4. **No exposed secrets**: LLM API keys are stored server-side in SQLite/local config and never sent to the frontend.
