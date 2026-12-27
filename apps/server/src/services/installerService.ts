import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type { InstallationJob, InstallationRecipe, SoftwareTool } from '@devlaunch/shared';
import { checkWingetAvailable } from './systemCheckService.js';

const execFileAsync = promisify(execFile);
const activeProcesses = new Map<string, ReturnType<typeof spawn>>();
const activeWatchdogs = new Map<string, ReturnType<typeof setTimeout>>();

// Winget exit codes that mean "already installed / no upgrade needed" rather than failure
const WINGET_ALREADY_INSTALLED_CODES = new Set([
  -1978335189, // 0x8A15002B APPINSTALLER_CLI_ERROR_UPDATE_NOT_APPLICABLE
  2316632107,  // unsigned representation of 0x8A15002B
  -1978335212, // 0x8A150014 APPINSTALLER_CLI_ERROR_PACKAGE_ALREADY_INSTALLED
  2316632084,  // unsigned representation of 0x8A150014
]);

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

/** `Test-Path` prints False but still exits 0, so turn a False result into a failing exit code. */
export function buildVerifyCommand(verifyCommand: string): string {
  return /^\s*Test-Path\s/i.test(verifyCommand)
    ? `if (${verifyCommand}) { Write-Output 'Installed files found' } else { Write-Error 'Expected files were not found'; exit 1 }`
    : verifyCommand;
}

const stoppedProcesses = new WeakSet<ReturnType<typeof spawn>>();

/** Stops the installer and everything it started: killing only PowerShell would leave winget running. */
function stopProcessTree(child: ReturnType<typeof spawn>) {
  stoppedProcesses.add(child);
  if (process.platform === 'win32' && child.pid) {
    execFile('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true }, (err) => {
      if (err) child.kill();
    });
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
      SELECT j.*, r.post_install_steps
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
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export type SkipReason = 'already_installed' | 'no_recipe' | 'unknown_tool';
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
    const recipe = tool.recipes.find((r) => r.os === 'windows');
    if (installed(id) && !options.update) return forPrerequisite ? undefined : skip(id, 'already_installed');
    if (!recipe) return skip(id, 'no_recipe');
    for (const need of PREREQUISITES[id] ?? []) {
      if (!installed(need) && !seen.has(need)) {
        queue(need, true);
        if (!plan.skipped.some((x) => x.toolId === need)) plan.addedForPrerequisites.push(need);
      }
    }
    plan.jobs.push(queueInstallationJob(db, tool, recipe));
  };
  for (const id of toolIds) queue(id, false);
  return plan;
}

export function queueInstallationJob(
  db: DatabaseSync,
  tool: SoftwareTool,
  recipe: InstallationRecipe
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
      id, tool_id, tool_name, recipe_id, command, status, logs, verified, error_message, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
    job.updatedAt
  );

  return job;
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
  const verifyCommand = buildVerifyCommand(String(recipe.verify_command));
  const toolId = String(row.tool_id);
  const toolName = String(row.tool_name);
  const logs: string[] = JSON.parse(String(row.logs || '[]'));

  if (pkgManager === 'web') {
    logs.push(`[${new Date().toISOString()}] Cloud web application — no local installer needed.`);
    updateJob(db, jobId, { status: 'completed', logs, verified: true });
    recordActivity(db, 'install', `Configured cloud tool ${toolName}`, 'Web application ready', 'success');
    return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
  }

  logs.push(`[${new Date().toISOString()}] Validating package manager and prerequisites...`);
  updateJob(db, jobId, { status: 'validating', logs, errorMessage: undefined });

  if (pkgManager === 'winget') {
    const winget = await checkWingetAvailable();
    if (!winget.available) {
      const msg = 'Winget CLI is not available on this system. Install "App Installer" from Microsoft Store or use the official download URL.';
      logs.push(`[${new Date().toISOString()}] ${msg}`);
      updateJob(db, jobId, { status: 'failed', logs, verified: false, errorMessage: msg });
      recordActivity(db, 'install', `Failed to install ${toolName}`, msg, 'error');
      return listInstallationJobs(db).find((j) => j.id === jobId) ?? null;
    }
  }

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
    const psCommand =
      process.platform === 'win32'
        ? `${reviewedCommand}; exit $LASTEXITCODE`
        : reviewedCommand;
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psCommand], {
      windowsHide: true,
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
      logs.push(`[${new Date().toISOString()}] ${cleaned}`);
      updateJob(db, jobId, nextStage ? { status: nextStage, logs } : { logs });
    };

    const handleChunk = (chunk: Buffer) => {
      if (stoppedProcesses.has(child)) return; // late output must not revive a cancelled job
      resetWatchdog();
      chunk.toString().split(/[\r\n]+/).forEach(appendLine);
    };

    child.stdout?.on('data', handleChunk);
    child.stderr?.on('data', handleChunk);

    child.on('error', (err) => {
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
      const isAlreadyInstalledCode =
        (code !== null && WINGET_ALREADY_INSTALLED_CODES.has(code)) ||
        (pkgManager === 'winget' && alreadyInstalledLog);

      if (code !== 0 && !isAlreadyInstalledCode) {
        const msg = `Installer exited with code ${code}. Verification skipped.`;
        logs.push(`[${new Date().toISOString()}] ${msg}`);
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
        updateJob(db, jobId, {
          status: 'completed',
          logs,
          verified: true,
        });

        db.prepare(`
          INSERT INTO installed_tool_status (
            tool_id, installed, detected_version, latest_known_version, update_available, detection_source, executable_path, checked_at
          ) VALUES (?, 1, ?, NULL, 0, 'verification', NULL, ?)
          ON CONFLICT(tool_id) DO UPDATE SET
            installed = 1,
            detected_version = excluded.detected_version,
            latest_known_version = NULL,
            update_available = 0,
            update_status = 'not_checked',
            detection_source = excluded.detection_source,
            checked_at = excluded.checked_at
        `).run(toolId, detectedVersion, new Date().toISOString());

        recordActivity(db, 'install', `Installed & verified ${toolName}`, out || 'Verified via CLI', 'success');
      } catch (verifyErr) {
        const msg = `Installer finished, but verification failed (${(verifyErr as Error).message}). Restart your terminal or check PATH.`;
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

export function cancelInstallationJob(db: DatabaseSync, jobId: string): InstallationJob | null {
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
