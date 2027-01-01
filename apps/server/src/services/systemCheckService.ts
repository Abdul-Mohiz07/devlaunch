import type { InstalledToolStatus, SoftwareTool } from '@devlaunch/shared';
import { runCommand, runPowerShell } from './commandRunner.js';

/**
 * How each tool is recognized. `command` asks the tool itself for its version. `apps` matches the name in
 * Windows' list of installed apps. A tool counts as installed only if one of them answers.
 */
export const TOOL_RULES: Record<string, { command?: [string, ...string[]]; apps?: RegExp }> = {
  python: { command: ['python', '--version'], apps: /^Python 3\.\d+\.\d+ \((64|32)-bit\)$/i },
  nodejs: { command: ['node', '--version'], apps: /^Node\.js$/i },
  git: { command: ['git', '--version'], apps: /^Git( version [\d.]+)?$/i },
  vscode: { command: ['code', '--version'], apps: /^Microsoft Visual Studio Code( \(User\))?$/i },
  'docker-desktop': { command: ['docker', '--version'], apps: /^Docker Desktop$/i },
  postgresql: { command: ['psql', '--version'], apps: /^PostgreSQL \d+/i },
  nmap: { command: ['nmap', '--version'], apps: /^Nmap [\d.]+/i },
  miniconda: { command: ['conda', '--version'], apps: /^Miniconda3/i },
  octave: { command: ['octave', '--version'], apps: /^(GNU )?Octave/i },
  jupyterlab: { command: ['python', '-m', 'jupyterlab', '--version'], apps: /^JupyterLab/i },
  wireshark: { command: ['tshark', '--version'], apps: /^Wireshark/i },
  dbeaver: { apps: /^DBeaver/i },
  pycharm: { apps: /^PyCharm/i },
  burpsuite: { apps: /^Burp Suite Community/i },
  virtualbox: { command: ['VBoxManage', '--version'], apps: /^Oracle (VM )?VirtualBox(?! Guest)/i },
  kicad: { command: ['kicad-cli', '--version'], apps: /^KiCad/i },
  ltspice: { apps: /^LTspice/i },
  freecad: { apps: /^FreeCAD/i },
  qgis: { apps: /^QGIS/i },
  'arduino-ide': { apps: /^Arduino IDE/i },
  godot: { command: ['godot', '--version'], apps: /^Godot/i },
  jq: { command: ['jq', '--version'] },
  figma: { apps: /^Figma$/i },
  postman: { apps: /^Postman(?! Agent)/i },
  powerbi: { apps: /^Microsoft Power ?BI Desktop/i },
};

export interface InstalledApp {
  name: string;
  version: string | null;
  location: string | null;
}

export function parseInstalledApps(json: string): InstalledApp[] {
  const parsed = JSON.parse(json || '[]') as unknown;
  const list = (Array.isArray(parsed) ? parsed : [parsed]) as Array<Record<string, unknown> | null>;
  return list
    .filter((a): a is Record<string, unknown> => Boolean(a) && typeof a?.name === 'string' && a.name !== '')
    .map((a) => ({
      name: String(a.name).trim(),
      version: a.version ? String(a.version).trim() : null,
      location: a.location ? String(a.location).trim() : null,
    }));
}

/** Windows' own list of installed apps. Entries whose folder no longer exists are leftovers and are skipped. */
async function readInstalledApps(): Promise<InstalledApp[]> {
  if (process.platform !== 'win32') return [];
  try {
    return parseInstalledApps(
      await runPowerShell(
        `$keys = 'HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*', 'HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*', 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*'
         $apps = Get-ItemProperty $keys -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName } | ForEach-Object {
           $dir = "$($_.InstallLocation)".Trim('"', ' ')
           if (-not $dir -or (Test-Path -LiteralPath $dir)) { [pscustomobject]@{ name = $_.DisplayName; version = $_.DisplayVersion; location = $dir } }
         }
         ConvertTo-Json -Compress -InputObject @($apps)`,
        20_000
      )
    );
  } catch (err) {
    console.error('Could not read the list of installed apps:', (err as Error).message);
    return [];
  }
}

export function extractVersion(output: string): string | null {
  return output.match(/(?:^|[^\d.])v?(\d+\.\d+(?:\.\d+)*)/)?.[1] ?? null;
}

/**
 * Reads `winget upgrade`. Its headings are translated and its columns move, so rows are found by package ID.
 * Long IDs are cut off with "…" and still match.
 */
export function parseWingetUpgrades(output: string, packageIds: string[]): Map<string, { current: string; available: string }> {
  const upgrades = new Map<string, { current: string; available: string }>();
  for (const line of output.split(/\r?\n|\r/)) {
    const words = line.trim().split(/\s+/);
    for (const id of packageIds) {
      const at = words.findIndex(
        (w, i) => i > 0 && (w.toLowerCase() === id.toLowerCase() || (w.endsWith('…') && w.length > 8 && id.toLowerCase().startsWith(w.slice(0, -1).toLowerCase())))
      );
      if (at < 0) continue;
      const rest = words.slice(at + 1).filter((w) => w !== '<' && w !== '>');
      if (rest.length >= 2 && /^\d/.test(rest[1])) upgrades.set(id, { current: rest[0], available: rest[1] });
    }
  }
  return upgrades;
}

const wingetIdOf = (tool: SoftwareTool) => tool.recipes.find((r) => r.os === 'windows' && r.packageManager === 'winget')?.packageId;

/** null means winget could not be asked, so nothing may be said about updates. */
async function readWingetUpgrades(tools: SoftwareTool[]): Promise<ReturnType<typeof parseWingetUpgrades> | null> {
  if (process.platform !== 'win32') return null;
  const ids = tools.map(wingetIdOf).filter((id): id is string => Boolean(id));
  const res = await runCommand('winget', ['upgrade', '--accept-source-agreements', '--disable-interactivity'], 60_000);
  return res.ok ? parseWingetUpgrades(res.out, ids) : null;
}

export function describeTool(
  tool: SoftwareTool,
  evidence: { command: { out: string; file: string | null } | null; app: InstalledApp | null; upgrades: ReturnType<typeof parseWingetUpgrades> | null }
): InstalledToolStatus {
  const { command, app, upgrades } = evidence;
  const installed = Boolean(command || app);
  const wingetId = wingetIdOf(tool);
  const upgrade = installed && wingetId ? upgrades?.get(wingetId) : undefined;
  return {
    toolId: tool.id,
    installed,
    detectedVersion: (command && extractVersion(command.out)) ?? app?.version ?? (app && extractVersion(app.name)) ?? null,
    latestKnownVersion: upgrade?.available ?? null,
    updateAvailable: Boolean(upgrade),
    updateStatus: upgrade ? 'available' : installed && wingetId && upgrades ? 'none_reported' : 'not_checked',
    detectionSource: command ? 'command' : app ? 'installed_apps' : null,
    executablePath: command?.file ?? app?.location ?? null,
    checkedAt: new Date().toISOString(),
  };
}

/** A tool that only runs in the browser has nothing to detect. A browser tool with a desktop app (Figma) is still looked for. */
export function hasLocalInstall(tool: SoftwareTool): boolean {
  return tool.recipes.some((r) => r.os === 'windows' && r.packageManager !== 'web');
}

export interface ToolDetection {
  installed: boolean;
  version: string | null;
  source: 'command' | 'installed_apps' | null;
  path: string | null;
}

/**
 * Looks for one tool the way a scan does (its own command, then Windows' list of installed apps), without asking winget
 * for updates. Used before an approved installation starts and after its check command fails.
 */
export async function detectInstalledTool(tool: SoftwareTool): Promise<ToolDetection> {
  const none: ToolDetection = { installed: false, version: null, source: null, path: null };
  if (process.platform !== 'win32' || !hasLocalInstall(tool)) return none;
  const rule = TOOL_RULES[tool.id];
  if (!rule) return none;
  if (rule.command) {
    const run = await runCommand(rule.command[0], rule.command.slice(1), 10_000);
    const version = run.ok ? extractVersion(run.out) : null;
    if (version) return { installed: true, version, source: 'command', path: run.file };
  }
  if (rule.apps) {
    const app = (await readInstalledApps()).find((a) => rule.apps?.test(a.name));
    if (app) return { installed: true, version: app.version ?? extractVersion(app.name), source: 'installed_apps', path: app.location };
  }
  return none;
}

export async function scanTools(tools: SoftwareTool[]): Promise<InstalledToolStatus[]> {
  const local = tools.filter(hasLocalInstall); // browser-only tools are never "installed"
  const [apps, upgrades] = await Promise.all([readInstalledApps(), readWingetUpgrades(local)]);
  const results: InstalledToolStatus[] = [];
  // A few at a time: starting 20 programs at once makes slow PCs time out and report missing tools
  const queue = [...tools];
  const worker = async () => {
    for (let tool = queue.shift(); tool; tool = queue.shift()) {
      const rule = hasLocalInstall(tool) ? TOOL_RULES[tool.id] : undefined;
      const run = rule?.command ? await runCommand(rule.command[0], rule.command.slice(1), 10_000) : null;
      results.push(
        describeTool(tool, {
          // Output without a version proves nothing
          command: run?.ok && extractVersion(run.out) ? run : null,
          app: (rule?.apps && apps.find((a) => rule.apps?.test(a.name))) || null,
          upgrades,
        })
      );
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return results;
}

export async function checkWingetAvailable(): Promise<{ available: boolean; version: string | null }> {
  if (process.platform !== 'win32') return { available: false, version: null };
  const res = await runCommand('winget', ['--version'], 4_000);
  return { available: res.ok, version: res.ok ? res.out : null };
}
