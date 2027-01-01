import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type { InstallationJob, InstallationRecipe, SoftwareTool } from '@devlaunch/shared';
import { checkWingetAvailable, detectInstalledTool, type ToolDetection } from './systemCheckService.js';
import { listAllTools } from '../db/queries.js';

/** How DevLaunch finds out whether a tool is already on this computer. Tests replace it; on Windows it is the real scan. */
let detectTool: (tool: SoftwareTool) => Promise<ToolDetection> = detectInstalledTool;
export function setToolDetector(fn: ((tool: SoftwareTool) => Promise<ToolDetection>) | null) {
  detectTool = fn ?? detectInstalledTool;
}
/** Whether winget can be used. Tests that run the pipeline with a stand-in winget replace it. */
let wingetCheck: () => Promise<{ available: boolean; version: string | null }> = checkWingetAvailable;
export function setWingetCheck(fn: (() => Promise<{ available: boolean; version: string | null }>) | null) {
  wingetCheck = fn ?? checkWingetAvailable;
}
const NOT_FOUND: ToolDetection = { installed: false, version: null, source: null, path: null };

const execFileAsync = promisify(execFile);
const activeProcesses = new Map<string, ReturnType<typeof spawn>>();
const activeWatchdogs = new Map<string, ReturnType<typeof setTimeout>>();

// Winget exit codes, from the official list:
// https://github.com/microsoft/winget-cli/blob/master/doc/windows/package-manager/winget/returnCodes.md
// Node can report the same code signed or unsigned, so codes are compared as unsigned 32-bit values.
const WINGET = {
  UPDATE_NOT_APPLICABLE: 0x8a15002b, // "No applicable update found"
  PACKAGE_ALREADY_INSTALLED: 0x8a150061, // "Found at least one version of the package installed."
  INSTALL_ALREADY_INSTALLED: 0x8a15010d, // "Another version of this application is already installed."
  REBOOT_REQUIRED_TO_FINISH: 0x8a150109,
  REBOOT_REQUIRED_FOR_INSTALL: 0x8a15010a,
  NO_APPLICATIONS_FOUND: 0x8a150014, // "No packages found" — not "already installed"
  NO_APPLICABLE_INSTALLER: 0x8a150010,
  DOWNLOAD_FAILED: 0x8a150008,
  INSTALL_NO_NETWORK: 0x8a150107,
  INSTALLER_HASH_MISMATCH: 0x8a150011,
  INSTALL_CANCELLED_BY_USER: 0x8a15010c,
  INSTALL_DISK_FULL: 0x8a150105,
  INSTALL_PACKAGE_IN_USE: 0x8a150101,
  INSTALL_PACKAGE_IN_USE_BY_APPLICATION: 0x8a150111,
  INSTALL_BLOCKED_BY_POLICY: 0x8a15010f,
  BLOCKED_BY_POLICY: 0x8a15003a,
  COMMAND_REQUIRES_ADMIN: 0x8a150019,
} as const;
// Windows Installer (MSI) results that winget can pass through
const MSI_SUCCESS_REBOOT_REQUIRED = 3010;
const MSI_SUCCESS_REBOOT_INITIATED = 1641;
// Windows: "The operation was cancelled by the user" (No on the administrator prompt) and MSI "user cancelled"
const WIN_ERROR_CANCELLED = 1223;
const MSI_INSTALL_USEREXIT = 1602;

export type InstallExitKind = 'success' | 'already_installed' | 'reboot_required' | 'failed';

/** What an installer exit code means, with a message a beginner can act on. */
export function classifyInstallExit(code: number | null): { kind: InstallExitKind; message: string } {
  if (code === 0) return { kind: 'success', message: 'The installer finished.' };
  if (code === null) return { kind: 'failed', message: 'The installer was stopped before it finished.' };
  const u = code >>> 0;
  switch (u) {
    case WINGET.UPDATE_NOT_APPLICABLE:
    case WINGET.PACKAGE_ALREADY_INSTALLED:
    case WINGET.INSTALL_ALREADY_INSTALLED:
      return { kind: 'already_installed', message: 'This software is already installed.' };
    case WINGET.REBOOT_REQUIRED_TO_FINISH:
    case WINGET.REBOOT_REQUIRED_FOR_INSTALL:
    case MSI_SUCCESS_REBOOT_REQUIRED:
    case MSI_SUCCESS_REBOOT_INITIATED:
      return { kind: 'reboot_required', message: 'Windows must restart to finish this installation.' };
  }
  const failures: Record<number, string> = {
    [WINGET.NO_APPLICATIONS_FOUND]: 'The Windows package manager could not find this package. Its name may have changed; nothing was installed.',
    [WINGET.NO_APPLICABLE_INSTALLER]: 'There is no installer of this package for this version of Windows or this processor.',
    [WINGET.DOWNLOAD_FAILED]: 'The download failed. Check your internet connection, then choose Retry.',
    [WINGET.INSTALL_NO_NETWORK]: 'No internet connection was available. Connect to the internet, then choose Retry.',
    [WINGET.INSTALLER_HASH_MISMATCH]: 'The downloaded installer did not match its published checksum, so it was not run. Try again later.',
    [WINGET.INSTALL_CANCELLED_BY_USER]: 'The installation was cancelled in the installer window.',
    [WINGET.INSTALL_DISK_FULL]: 'There is not enough free disk space. Free some space, then choose Retry.',
    [WINGET.INSTALL_PACKAGE_IN_USE]: 'The program is open. Close it, then choose Retry.',
    [WINGET.INSTALL_PACKAGE_IN_USE_BY_APPLICATION]: 'Another program is using it. Close other programs, then choose Retry.',
    [WINGET.INSTALL_BLOCKED_BY_POLICY]: 'Your organisation blocks installing this software on this computer.',
    [WINGET.BLOCKED_BY_POLICY]: 'Your organisation blocks the Windows package manager on this computer.',
    [WINGET.COMMAND_REQUIRES_ADMIN]: 'This installation needs administrator rights. Ask the owner of this computer to install it.',
    [WIN_ERROR_CANCELLED]: 'Windows asked for permission and the answer was No, so nothing was installed. Choose Retry and answer Yes to install it.',
    [MSI_INSTALL_USEREXIT]: 'The installation was cancelled in the installer window.',
  };
  const hex = `0x${u.toString(16).toUpperCase().padStart(8, '0')}`;
  return { kind: 'failed', message: `${failures[u] ?? 'The installer reported an error.'} (code ${hex})` };
}

const ACTIVE_STATUSES = new Set(['awaiting_approval', 'queued', 'validating', 'downloading', 'installing', 'verifying']);

// Set between approving a job and its process being spawned, so two approvals cannot both start
let startingJobId: string | null = null;

/** The exact command that will run. The preview must use this too, so users approve what is executed. */
export function buildInstallCommand(packageManager: string, installCommand: string): string {
  if (packageManager === 'winget' && installCommand.startsWith('winget install') && !installCommand.includes('--disable-interactivity')) {
    return `${installCommand} --silent --disable-interactivity`;
  }
  return installCommand;
}

/**
 * `Test-Path` prints False but still exits 0, so turn a False result into a failing exit code. The same applies to a
 * condition such as `(Test-Path a) -or (Test-Path b)`.
 */
export function buildVerifyCommand(verifyCommand: string): string {
  return /^\s*(\(\s*)?Test-Path\s/i.test(verifyCommand)
    ? `if (${verifyCommand}) { Write-Output 'Installed files found' } else { Write-Error 'Expected files were not found'; exit 1 }`
    : verifyCommand;
}

const stoppedProcesses = new WeakSet<ReturnType<typeof spawn>>();

/** winget's download bar: "███▒▒▒  12.0 MB / 48.5 MB", or a percentage on its own. */
export function isProgressLine(line: string): boolean {
  return /[█▒]/.test(line) || /^\s*[\d.]+\s*[KMG]?B\s*\/\s*[\d.]+\s*[KMG]?B\s*$/i.test(line) || /^\s*\d{1,3}%\s*$/.test(line);
}

const wasCancelled = (db: DatabaseSync, jobId: string) =>
  (db.prepare('SELECT status FROM installation_jobs WHERE id = ?').get(jobId) as { status: string } | undefined)?.status === 'cancelled';

// eslint-disable-next-line no-control-regex -- removes terminal color codes from PowerShell 7 errors
const firstLine = (text: string) => text.replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 2).join(' ').slice(0, 300);

/** Stops the installer and everything it started: killing only PowerShell would leave winget running. */
function stopProcessTree(child: ReturnType<typeof spawn>) {
  stoppedProcesses.add(child);
  if (process.platform === 'win32' && child.pid) {
    execFile('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true }, (err) => {
      if (err) child.kill();
    });
  } else if (child.pid) {
    // The installer runs in its own process group (see spawn below), so the whole group is stopped
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      child.kill();
    }
  } else {
    child.kill();
  }
}

function startNextQueuedJob(db: DatabaseSync) {
  if (activeProcesses.size > 0 || startingJobId) return;
  const next = db
    .prepare("SELECT id FROM installation_jobs WHERE status = 'queued' ORDER BY created_at ASC LIMIT 1")
    .get() as { id: string } | undefined;
  if (next) {
    approveAndRunJob(db, next.id)
      .then(() => startNextQueuedJob(db)) // carry on if that job could not start
      .catch((err) => console.error('Could not start queued installation:', err));
  }
}

function recordActivity(
  db: DatabaseSync,
  type: string,
  title: string,
  detail: string,
  status: 'success' | 'warning' | 'error' | 'info'
) {
  db.prepare(
    'INSERT INTO activity_history (id, type, title, detail, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(randomUUID(), type, title, detail, status, new Date().toISOString());
}

export function listInstallationJobs(db: DatabaseSync): InstallationJob[] {
  const rows = db
    .prepare(`
      SELECT j.*, r.post_install_steps, r.package_manager, r.package_id, r.requires_admin
      FROM installation_jobs j
      LEFT JOIN installation_recipes r ON r.id = j.recipe_id
      ORDER BY j.created_at DESC LIMIT 50
    `)
    .all() as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    toolId: String(r.tool_id),
    toolName: String(r.tool_name),
    recipeId: String(r.recipe_id),
    command: String(r.command),
    status: r.status as InstallationJob['status'],
    logs: JSON.parse(String(r.logs || '[]')),
    verified: Boolean(r.verified),
    errorMessage: r.error_message ? String(r.error_message) : undefined,
    postInstallSteps: r.post_install_steps ? JSON.parse(String(r.post_install_steps)) : [],
    purpose: r.purpose === 'update' ? 'update' : 'install',
    method: r.package_manager ? String(r.package_manager) as InstallationJob['method'] : undefined,
    packageId: r.package_id ? String(r.package_id) : undefined,
    requiresAdmin: Boolean(r.requires_admin),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export type SkipReason = 'already_installed' | 'no_recipe' | 'unknown_tool' | 'browser_tool';
export interface InstallPlan {
  jobs: InstallationJob[];
  skipped: Array<{ toolId: string; reason: SkipReason; message: string }>;
  /** Tools that were added because another tool needs them. They still wait for approval like the rest. */
  addedForPrerequisites: string[];
}

/** Programs that must exist before another one can be installed with its recipe. */
const PREREQUISITES: Record<string, string[]> = { jupyterlab: ['python'] };

const SKIP_TEXT: Record<SkipReason, string> = {
  already_installed: 'is already installed on this computer.',
  no_recipe: 'has no reviewed installation recipe yet. Use the download page and the instructions.',
  unknown_tool: 'is not a tool that DevLaunch knows.',
  browser_tool: 'runs in your web browser, so there is nothing to install. Open its website and sign in there.',
};

/**
 * Decides what an install request really does, before anything is queued: it never queues a tool that is installed, or and it adds a missing prerequisite. Every job it creates still waits for the person's approval.
 */
export function planInstallations(db: DatabaseSync, tools: SoftwareTool[], toolIds: string[], options: { update?: boolean } = {}): InstallPlan {
  const plan: InstallPlan = { jobs: [], skipped: [], addedForPrerequisites: [] };
  const installed = (id: string) => Boolean((db.prepare('SELECT installed FROM installed_tool_status WHERE tool_id = ?').get(id) as { installed: number } | undefined)?.installed);
  const skip = (toolId: string, reason: SkipReason) => plan.skipped.push({ toolId, reason, message: `${tools.find((t) => t.id === toolId)?.name ?? toolId} ${SKIP_TEXT[reason]}` });
  const seen = new Set<string>();
  const queue = (id: string, forPrerequisite: boolean) => {
    if (seen.has(id)) return;
    seen.add(id);
    const tool = tools.find((t) => t.id === id);
    if (!tool) return skip(id, 'unknown_tool');
    const windowsRecipes = tool.recipes.filter((r) => r.os === 'windows');
    const recipe = windowsRecipes.find((r) => r.packageManager !== 'web' && r.installCommand.trim() !== '');
    if (!recipe && windowsRecipes.some((r) => r.packageManager === 'web')) return skip(id, 'browser_tool');
    if (installed(id) && !options.update) return forPrerequisite ? undefined : skip(id, 'already_installed');
    if (!recipe) return skip(id, 'no_recipe');
    for (const need of PREREQUISITES[id] ?? []) {
      if (!installed(need) && !seen.has(need)) {
        queue(need, true);
        if (!plan.skipped.some((x) => x.toolId === need)) plan.addedForPrerequisites.push(need);
      }
    }
    plan.jobs.push(queueInstallationJob(db, tool, recipe, options.update ? 'update' : 'install'));
  };
  for (const id of toolIds) queue(id, false);
  return plan;
}

export function queueInstallationJob(
  db: DatabaseSync,
  tool: SoftwareTool,
  recipe: InstallationRecipe,
  purpose: 'install' | 'update' = 'install'
): InstallationJob {
  const existingActive = db
    .prepare(
      "SELECT id FROM installation_jobs WHERE tool_id = ? AND status IN ('awaiting_approval', 'queued', 'validating', 'downloading', 'installing', 'verifying') LIMIT 1"
    )
    .get(tool.id) as { id: string } | undefined;

  if (existingActive) {
    const existing = listInstallationJobs(db).find((j) => j.id === existingActive.id);
    if (existing) return existing;
  }

  const now = new Date().toISOString();
  const command = buildInstallCommand(recipe.packageManager, recipe.installCommand);
  const job: InstallationJob = {
    id: randomUUID(),
    toolId: tool.id,
    toolName: tool.name,
    recipeId: recipe.id,
    command,
    status: 'awaiting_approval',
    logs: [
      `[${now}] Prepared reviewed installation recipe (${recipe.packageManager}: ${recipe.packageId})`,
      `[${now}] Command preview: ${command}`,
      `[${now}] Waiting for explicit user approval before execution.`,
    ],
    verified: false,
    postInstallSteps: recipe.postInstallSteps,
    createdAt: now,
    updatedAt: now,
  };

  db.prepare(`
    INSERT INTO installation_jobs (
      id, tool_id, tool_name, recipe_id, command, status, logs, verified, error_message, created_at, updated_at, purpose
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    job.id,
    job.toolId,
    job.toolName,
    job.recipeId,
    job.command,
    job.status,
    JSON.stringify(job.logs),
    0,
    null,
    job.createdAt,
    job.updatedAt,
    purpose
  );

  return listInstallationJobs(db).find((j) => j.id === job.id) ?? job;
}

function updateJob(db: DatabaseSync, jobId: string, patch: Partial<InstallationJob>) {
  const existing = db
    .prepare('SELECT * FROM installation_jobs WHERE id = ?')
    .get(jobId) as Record<string, unknown> | undefined;
  if (!existing) return;

  const nextStatus = patch.status ?? String(existing.status);
  const nextLogs = patch.logs ?? JSON.parse(String(existing.logs || '[]'));
  const nextVerified = patch.verified !== undefined ? (patch.verified ? 1 : 0) : Number(existing.verified);
  const nextErr = patch.errorMessage !== undefined ? patch.errorMessage : (existing.error_message as string | null);
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE installation_jobs
    SET status = ?, logs = ?, verified = ?, error_message = ?, updated_at = ?
    WHERE id = ?
  `).run(nextStatus, JSON.stringify(nextLogs), nextVerified, nextErr ?? null, now, jobId);
}

function saveInstalledStatus(db: DatabaseSync, toolId: string, version: string | null, source: string, executablePath: string | null) {
  db.prepare(`
    INSERT INTO installed_tool_status (
      tool_id, installed, detected_version, latest_known_version, update_available, detection_source, executable_path, checked_at
    ) VALUES (?, 1, ?, NULL, 0, ?, ?, ?)
    ON CONFLICT(tool_id) DO UPDATE SET
      installed = 1,
      detected_version = excluded.detected_version,
      latest_known_version = NULL,
      update_available = 0,
      update_status = 'not_checked',
      detection_source = excluded.detection_source,
      executable_path = COALESCE(excluded.executable_path, installed_tool_status.executable_path),
      checked_at = excluded.checked_at
  `).run(toolId, version, source, executablePath, new Date().toISOString());
}

const SOURCE_TEXT: Record<string, string> = {
  command: 'its command answered',
  installed_apps: "Windows' list of installed apps has it",
};

function clearWatchdog(jobId: string) {
  const timer = activeWatchdogs.get(jobId);
  if (timer) {
    clearTimeout(timer);
    activeWatchdogs.delete(jobId);
  }
}

export async function approveAndRunJob(
  db: DatabaseSync,
  jobId: string,
  options?: { stallTimeoutMs?: number }
): Promise<InstallationJob | null> {
  const row = db
    .prepare('SELECT * FROM installation_jobs WHERE id = ?')
    .get(jobId) as Record<string, unknown> | undefined;
  if (!row) return null;

  const currentStatus = String(row.status);
  if (currentStatus !== 'awaiting_approval' && currentStatus !== 'queued') {
    return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
  }

  const recipe = db
    .prepare('SELECT * FROM installation_recipes WHERE id = ?')
    .get(String(row.recipe_id)) as Record<string, unknown> | undefined;
  if (!recipe) {
    updateJob(db, jobId, {
      status: 'failed',
      errorMessage: 'Reviewed installation recipe not found.',
    });
    return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
  }

  const pkgManager = String(recipe.package_manager);
  const reviewedCommand = buildInstallCommand(pkgManager, String(recipe.install_command));
  // Approval covers the command the user saw. If the recipe changed since then, show the new one and ask again.
  if (String(row.command) !== reviewedCommand) {
    const changedLogs: string[] = JSON.parse(String(row.logs || '[]'));
    changedLogs.push(`[${new Date().toISOString()}] The command changed since it was shown. Review it and approve again: ${reviewedCommand}`);
    db.prepare("UPDATE installation_jobs SET command = ?, status = 'awaiting_approval', logs = ?, updated_at = ? WHERE id = ?").run(
      reviewedCommand, JSON.stringify(changedLogs), new Date().toISOString(), jobId
    );
    return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
  }
  // Claim the job before anything slow happens, so a second click on Approve cannot start a second installation
  const claim = db
    .prepare("UPDATE installation_jobs SET status = 'validating', updated_at = ? WHERE id = ? AND status IN ('awaiting_approval', 'queued')")
    .run(new Date().toISOString(), jobId);
  if (Number(claim.changes) === 0) return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;

  const verifyCommand = buildVerifyCommand(String(recipe.verify_command));
  const toolId = String(row.tool_id);
  const toolName = String(row.tool_name);
  const logs: string[] = JSON.parse(String(row.logs || '[]'));

  if (pkgManager === 'web') {
    // Only jobs made before 1.1.0 can get here: browser tools are no longer queued. Nothing is run or claimed.
    logs.push(`[${new Date().toISOString()}] ${toolName} runs in the web browser. Nothing was installed and nothing needs to be.`);
    updateJob(db, jobId, { status: 'completed', logs, verified: false });
    return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
  }

  // Never install over a tool that is already there: check first, then tell the person what was found.
  if (String(row.purpose ?? 'install') !== 'update') {
    const tool = listAllTools(db).find((t) => t.id === toolId);
    const found = tool ? await detectTool(tool).catch(() => NOT_FOUND) : NOT_FOUND;
    if (wasCancelled(db, jobId)) return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
    if (found.installed && found.source) {
      const version = found.version ? ` ${found.version}` : '';
      logs.push(`[${new Date().toISOString()}] ${toolName}${version} is already installed (${SOURCE_TEXT[found.source]}). Nothing was downloaded or installed.`);
      if (found.source === 'installed_apps') {
        logs.push(`[${new Date().toISOString()}] Its command did not answer, so it may not be on PATH. Open a new terminal, or restart DevLaunch, and check again.`);
      }
      updateJob(db, jobId, { status: 'completed', logs, verified: found.source === 'command', errorMessage: undefined });
      saveInstalledStatus(db, toolId, found.version, found.source, found.path);
      recordActivity(db, 'install', `${toolName} was already installed`, `Found${version}; the installer was not run`, 'info');
      return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
    }
  }

  logs.push(`[${new Date().toISOString()}] Validating package manager and prerequisites...`);
  updateJob(db, jobId, { status: 'validating', logs, errorMessage: undefined });

  if (pkgManager === 'winget') {
    const winget = await wingetCheck();
    if (!winget.available) {
      const msg = 'Winget CLI is not available on this system. Install "App Installer" from Microsoft Store or use the official download URL.';
      logs.push(`[${new Date().toISOString()}] ${msg}`);
      updateJob(db, jobId, { status: 'failed', logs, verified: false, errorMessage: msg });
      recordActivity(db, 'install', `Failed to install ${toolName}`, msg, 'error');
      return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
    }
  }

  // Cancel was pressed while the checks above were running
  if (wasCancelled(db, jobId)) return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;

  // Prevent concurrent Winget lock contention: if another Winget job is actively running, wait in 'queued'
  if (activeProcesses.size > 0 || startingJobId) {
    logs.push(`[${new Date().toISOString()}] Another installation is active. Queued to prevent package manager lock conflicts.`);
    updateJob(db, jobId, { status: 'queued', logs });
    return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
  }

  logs.push(`[${new Date().toISOString()}] User approved installation. Starting execution...`);
  updateJob(db, jobId, { status: 'downloading', logs });

  startingJobId = jobId;
  const stallTimeoutMs = options?.stallTimeoutMs ?? 180_000; // 3 min inactivity watchdog

  setImmediate(() => {
    // UTF-8 output keeps winget's messages readable in the log; the approved command itself is unchanged.
    const psCommand =
      process.platform === 'win32'
        ? `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; ${reviewedCommand}; exit $LASTEXITCODE`
        : reviewedCommand;
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psCommand], {
      windowsHide: true,
      detached: process.platform !== 'win32', // own process group outside Windows, so Cancel can stop its children too
    });
    activeProcesses.set(jobId, child);
    startingJobId = null;

    const resetWatchdog = () => {
      clearWatchdog(jobId);
      const timer = setTimeout(() => {
        if (!activeProcesses.has(jobId)) return;
        const msg = `No installer output received for ${Math.round(stallTimeoutMs / 1000)}s (download/install stalled). Cancelled cleanly; click Retry to try again.`;
        logs.push(`[${new Date().toISOString()}] ${msg}`);
        updateJob(db, jobId, { status: 'timed_out', logs, verified: false, errorMessage: msg });
        recordActivity(db, 'install', `${toolName} installation timed out`, msg, 'warning');
        stopProcessTree(child); // stays registered until it has closed, so the next job waits for it
      }, stallTimeoutMs);
      activeWatchdogs.set(jobId, timer);
    };
    resetWatchdog();

    let lastWasProgress = false;
    const appendLine = (raw: string) => {
      // eslint-disable-next-line no-control-regex -- removes terminal color codes
      const cleaned = raw.replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '').trim();
      if (!cleaned || /^[-\\|/]+$/.test(cleaned)) return;
      const lower = cleaned.toLowerCase();
      let nextStage: InstallationJob['status'] | undefined;
      if (lower.includes('starting package install') || lower.includes('installing')) {
        nextStage = 'installing';
      } else if (lower.includes('downloading')) {
        nextStage = 'downloading';
      }
      // Avoid flooding logs with identical consecutive progress bars
      if (logs[logs.length - 1]?.endsWith(cleaned)) return;
      // A download progress bar redraws many times: keep only its latest state
      const line = `[${new Date().toISOString()}] ${cleaned}`;
      if (isProgressLine(cleaned) && lastWasProgress) logs[logs.length - 1] = line;
      else logs.push(line);
      lastWasProgress = isProgressLine(cleaned);
      updateJob(db, jobId, nextStage ? { status: nextStage, logs } : { logs });
    };

    const handleChunk = (chunk: Buffer) => {
      if (stoppedProcesses.has(child)) return; // late output must not revive a cancelled job
      resetWatchdog();
      chunk.toString().split(/[\r\n]+/).forEach(appendLine);
    };

    child.stdout?.on('data', handleChunk);
    child.stderr?.on('data', handleChunk);

    let failedToStart = false;
    child.on('error', (err) => {
      failedToStart = true; // 'close' follows with a made-up exit code; this message is the real reason
      clearWatchdog(jobId);
      activeProcesses.delete(jobId);
      logs.push(`[${new Date().toISOString()}] Process error: ${err.message}`);
      updateJob(db, jobId, {
        status: 'failed',
        logs,
        verified: false,
        errorMessage: err.message,
      });
      recordActivity(db, 'install', `Failed to install ${toolName}`, err.message, 'error');
      startNextQueuedJob(db);
    });

    const finishJob = async (code: number | null) => {
      clearWatchdog(jobId);
      activeProcesses.delete(jobId);
      if (stoppedProcesses.has(child)) return;

      const alreadyInstalledLog = logs.some(
        (l) =>
          l.toLowerCase().includes('no available upgrade found') ||
          l.toLowerCase().includes('found an existing package already installed')
      );
      const exit = classifyInstallExit(code);
      const isAlreadyInstalledCode = exit.kind === 'already_installed' || (pkgManager === 'winget' && alreadyInstalledLog);
      const needsRestart = exit.kind === 'reboot_required';

      if (exit.kind === 'failed' && !isAlreadyInstalledCode) {
        const msg = exit.message;
        logs.push(`[${new Date().toISOString()}] Installer exited with code ${code}. ${msg} Verification skipped.`);
        updateJob(db, jobId, {
          status: 'failed',
          logs,
          verified: false,
          errorMessage: msg,
        });
        recordActivity(db, 'install', `Failed to install ${toolName}`, msg, 'error');
        return;
      }

      logs.push(
        isAlreadyInstalledCode
          ? `[${new Date().toISOString()}] Package already present (exit ${code}). Verifying installed executable...`
          : needsRestart
            ? `[${new Date().toISOString()}] ${exit.message} (exit ${code}). Checking whether it can already be used: ${verifyCommand}`
            : `[${new Date().toISOString()}] Installer exited 0. Running verification: ${verifyCommand}`
      );
      updateJob(db, jobId, { status: 'verifying', logs });

      try {
        const refreshedVerify =
          process.platform === 'win32'
            ? `$env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User'); ${verifyCommand}`
            : verifyCommand;
        const { stdout, stderr } = await execFileAsync(
          'powershell.exe',
          ['-NoProfile', '-NonInteractive', '-Command', refreshedVerify],
          { timeout: 8000, windowsHide: true }
        );
        const out = `${stdout}\n${stderr}`.trim();
        const verMatch = out.match(/v?(\d+\.\d+(?:\.\d+)?)/);
        const detectedVersion = verMatch ? verMatch[1] : null;

        logs.push(`[${new Date().toISOString()}] Verification succeeded: ${out || 'Command returned exit code 0'}`);
        if (needsRestart) logs.push(`[${new Date().toISOString()}] Restart Windows soon so the installation can finish completely.`);
        updateJob(db, jobId, {
          status: 'completed',
          logs,
          verified: true,
        });

        saveInstalledStatus(db, toolId, detectedVersion, 'verification', null);

        recordActivity(db, 'install', `Installed & verified ${toolName}`, out || 'Verified via CLI', 'success');
      } catch (verifyErr) {
        // The check command failed. If Windows lists the program as installed, say so instead of calling it a failure.
        const tool = listAllTools(db).find((t) => t.id === toolId);
        const found = tool ? await detectTool(tool).catch(() => NOT_FOUND) : NOT_FOUND;
        if (found.installed && !needsRestart) {
          const version = found.version ? ` ${found.version}` : '';
          const msg = `${toolName}${version} is installed, but its command (${verifyCommand}) does not work yet. This usually means PATH has not been refreshed: open a new terminal or restart DevLaunch, then choose Retry to check it.`;
          logs.push(`[${new Date().toISOString()}] Check command failed: ${firstLine((verifyErr as Error).message)}`);
          logs.push(`[${new Date().toISOString()}] ${msg}`);
          updateJob(db, jobId, { status: 'completed', logs, verified: false, errorMessage: msg });
          saveInstalledStatus(db, toolId, found.version, found.source ?? 'installed_apps', found.path);
          recordActivity(db, 'install', `Installed ${toolName}, command not available yet`, msg, 'warning');
          return;
        }
        const msg = needsRestart
          ? `The installer finished, but Windows must restart before ${toolName} can be used. Restart your computer, then choose Retry to check it.`
          : `The installer finished, but ${toolName} could not be found afterwards (${firstLine((verifyErr as Error).message)}). It may not have installed correctly. Choose Retry, or use the official download page.`;
        logs.push(`[${new Date().toISOString()}] ${msg}`);
        updateJob(db, jobId, {
          status: 'failed',
          logs,
          verified: false,
          errorMessage: msg,
        });
        recordActivity(db, 'install', `${toolName} verification failed`, msg, 'warning');
      }
    };

    // Always move on to the next queued job, including after a failure, cancellation or timeout
    child.on('close', (code) => {
      if (failedToStart) return; // already recorded, and the next job was already started
      finishJob(code)
        .catch((err) => console.error('Could not record installation result:', err))
        .finally(() => startNextQueuedJob(db));
    });
  });

  return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
}

export function retryInstallationJob(db: DatabaseSync, jobId: string): InstallationJob | null {
  const row = db
    .prepare('SELECT * FROM installation_jobs WHERE id = ?')
    .get(jobId) as Record<string, unknown> | undefined;
  if (!row) return null;
  const status = String(row.status);
  if (ACTIVE_STATUSES.has(status) && status !== 'awaiting_approval') {
    return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
  }
  const logs: string[] = JSON.parse(String(row.logs || '[]'));
  logs.push(`[${new Date().toISOString()}] Job reset for retry. Waiting for user approval.`);
  updateJob(db, jobId, { status: 'awaiting_approval', logs, verified: false, errorMessage: '' });
  return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
}

/** A finished job, or one that is checking its result, cannot be cancelled: its result would be lost or overwritten. */
const CANCELLABLE = new Set(['awaiting_approval', 'queued', 'validating', 'downloading', 'installing']);

export function cancelInstallationJob(db: DatabaseSync, jobId: string): InstallationJob | null {
  const current = db.prepare('SELECT status FROM installation_jobs WHERE id = ?').get(jobId) as { status: string } | undefined;
  if (!current) return null;
  if (!CANCELLABLE.has(current.status)) return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
  clearWatchdog(jobId);
  const proc = activeProcesses.get(jobId);
  if (proc) {
    stopProcessTree(proc);
  }
  const row = db.prepare('SELECT logs FROM installation_jobs WHERE id = ?').get(jobId) as { logs: string } | undefined;
  if (!row) return null;
  const logs: string[] = JSON.parse(row.logs || '[]');
  logs.push(`[${new Date().toISOString()}] Cancelled by user.`);
  updateJob(db, jobId, { status: 'cancelled', logs });
  return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
}
