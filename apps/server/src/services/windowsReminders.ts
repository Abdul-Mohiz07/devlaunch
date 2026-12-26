import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
/** The folder that holds launch-desktop.ps1 and the reminder scripts: two levels above assets/server */
const installDir = process.env.DEVLAUNCH_INSTALL_DIR ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

async function script(name: string, args: string[], env: NodeJS.ProcessEnv = {}): Promise<{ code: number; out: string }> {
  try {
    const { stdout } = await run(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(installDir, name), ...args],
      { timeout: 30_000, windowsHide: true, env: { ...process.env, ...env } }
    );
    return { code: 0, out: stdout.trim() };
  } catch (err) {
    const e = err as { code?: number | string; stdout?: string; stderr?: string; message: string };
    return { code: typeof e.code === 'number' ? e.code : -1, out: (e.stdout || e.stderr || e.message).trim() };
  }
}
const isWindows = process.platform === 'win32' || Boolean(process.env.DEVLAUNCH_TEST_WINDOWS);

/** Creates or removes the Windows task and the link handler. Returns an error message, or null. */
export async function setReminderTask(enabled: boolean): Promise<string | null> {
  if (!isWindows) return 'Reminders need the Windows app.';
  const { code, out } = await script('reminder-task.ps1', [enabled ? '-Enable' : '-Disable']);
  return code === 0 ? null : `Windows did not accept the reminder: ${out.split('\n')[0]}`;
}

const STATES: Record<string, string> = {
  Enabled: 'on',
  DisabledForUser: 'off_in_windows',
  DisabledForApplication: 'off_for_devlaunch',
  DisabledByGroupPolicy: 'blocked_by_policy',
  DisabledByManifest: 'unknown',
};
export async function notificationStatus(): Promise<{ notifications: string; taskInstalled: boolean }> {
  if (!isWindows) return { notifications: 'not_windows', taskInstalled: false };
  const { out } = await script('reminder-task.ps1', ['-Status']);
  const [setting, task] = out.split(/\s+/);
  return { notifications: STATES[setting] ?? 'unknown', taskInstalled: task === 'installed' };
}

export interface Notification { title: string; body: string; link: string; nonce?: string }
/** Returns 'shown', or the reason why Windows did not show it. */
export async function showReminder(n: Notification): Promise<string> {
  if (!isWindows) return 'Notifications need the Windows app.';
  const { code, out } = await script('reminder-toast.ps1', [], { DEVLAUNCH_REMINDER: JSON.stringify(n) });
  if (code === 0) return 'shown';
  if (code === 3) return 'Notifications are turned off in Windows. Turn them on under Settings > System > Notifications.';
  return `Windows could not show the notification: ${out.split('\n')[0]}`;
}
