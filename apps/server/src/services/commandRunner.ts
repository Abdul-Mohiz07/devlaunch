import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const isWindows = process.platform === 'win32';

export interface CommandResult {
  ok: boolean;
  out: string;
  /** The file that was run, if it was found on PATH */
  file: string | null;
}

export async function runPowerShell(script: string, timeout = 10_000): Promise<string> {
  const { stdout } = await execFileAsync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; ${script}`],
    { timeout, windowsHide: true, maxBuffer: 10 * 1024 * 1024 }
  );
  return stdout.replace(/^\uFEFF/, '').trim();
}

let cachedPath: { value: string; readAt: number } | null = null;

/** PATH as Windows has it now: a tool installed after DevLaunch started is not in the PATH we inherited. */
export async function currentPath(): Promise<string> {
  const inherited = process.env.PATH ?? process.env.Path ?? '';
  if (!isWindows) return inherited;
  if (cachedPath && Date.now() - cachedPath.readAt < 5_000) return cachedPath.value;
  let value = inherited;
  try {
    const saved = await runPowerShell(
      "[Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')"
    );
    value = [...new Set(`${saved};${inherited}`.split(';').filter(Boolean))].join(';');
  } catch {
    // Keep the inherited PATH
  }
  cachedPath = { value, readAt: Date.now() };
  return value;
}

/** Every file Windows would consider for a command name, in PATH order. */
export function findOnWindowsPath(
  command: string,
  pathValue: string,
  exists: (file: string) => boolean = (file) => fs.existsSync(file)
): string[] {
  const found: string[] = [];
  for (const dir of pathValue.split(';').map((d) => d.trim().replace(/^"|"$/g, ''))) {
    if (!dir) continue;
    for (const ext of ['.com', '.exe', '.bat', '.cmd']) {
      const file = path.win32.join(dir, command + ext);
      if (exists(file)) found.push(file);
    }
  }
  return found;
}

/**
 * npm, code and conda are .cmd files. Node cannot start those directly, so they go through cmd.exe.
 * Only plain arguments and paths are accepted, which leaves nothing for cmd.exe to interpret.
 */
export function windowsInvocation(file: string, args: string[]): { file: string; args: string[]; verbatim: boolean } {
  if (!/\.(cmd|bat)$/i.test(file)) return { file, args, verbatim: false };
  if (/["%!^\r\n]/.test(file) || args.some((a) => !/^[\w.:=,/@-]+$/.test(a))) {
    throw new Error('Unsupported characters in command');
  }
  return { file: process.env.ComSpec || 'cmd.exe', args: ['/d', '/s', '/c', `""${file}" ${args.join(' ')}"`], verbatim: true };
}

export async function runCommand(command: string, args: string[], timeout = 6_000): Promise<CommandResult> {
  const pathValue = await currentPath();
  // Try each match: the Microsoft Store puts a python.exe on PATH that only opens the Store and then fails
  const found = isWindows ? findOnWindowsPath(command, pathValue) : [command];
  // winget.exe is an App Execution Alias (a 0-byte link in WindowsApps). If the file check cannot see it, let Windows
  // find the .exe itself: no shell is involved, so nothing in the name is interpreted.
  const candidates = isWindows && found.length === 0 && /^[\w.-]+$/.test(command) ? [command] : found;
  let failure = `${command} was not found on PATH`;
  for (const candidate of candidates) {
    try {
      const call = isWindows ? windowsInvocation(candidate, args) : { file: candidate, args, verbatim: false };
      const { stdout, stderr } = await execFileAsync(call.file, call.args, {
        timeout,
        windowsHide: true,
        windowsVerbatimArguments: call.verbatim,
        env: isWindows ? { ...process.env, Path: pathValue, PATH: pathValue } : process.env,
      });
      return { ok: true, out: `${stdout}\n${stderr}`.trim(), file: isWindows ? candidate : null };
    } catch (err) {
      const e = err as Error & { stdout?: string; stderr?: string };
      failure = `${e.stdout ?? ''}\n${e.stderr ?? ''}`.trim() || e.message;
    }
  }
  return { ok: false, out: failure, file: null };
}
