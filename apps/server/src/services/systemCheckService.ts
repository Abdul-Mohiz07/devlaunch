import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { InstalledToolStatus, SoftwareTool } from '@devlaunch/shared';

const execFileAsync = promisify(execFile);

interface CommandProbe {
  cmd: string;
  args: string[];
}

const TOOL_PROBES: Record<string, CommandProbe> = {
  python: { cmd: 'python', args: ['--version'] },
  nodejs: { cmd: 'node', args: ['--version'] },
  git: { cmd: 'git', args: ['--version'] },
  vscode: { cmd: 'code', args: ['--version'] },
  'docker-desktop': { cmd: 'docker', args: ['--version'] },
  postgresql: { cmd: 'psql', args: ['--version'] },
  nmap: { cmd: 'nmap', args: ['--version'] },
  miniconda: { cmd: 'conda', args: ['--version'] },
  octave: { cmd: 'octave', args: ['--version'] },
  jupyterlab: { cmd: 'jupyter', args: ['--version'] },
  wireshark: { cmd: 'tshark', args: ['--version'] },
};

const LATEST_KNOWN_VERSIONS: Record<string, string> = {
  python: '3.12',
  nodejs: '22.0',
  git: '2.47',
  vscode: '1.95',
  'docker-desktop': '27.0',
  postgresql: '16.0',
  nmap: '7.95',
};

function extractVersion(output: string): string | null {
  const match = output.match(/v?(\d+\.\d+(?:\.\d+)?)/);
  return match ? match[1] : null;
}

export async function checkToolInstalled(tool: SoftwareTool): Promise<InstalledToolStatus> {
  const checkedAt = new Date().toISOString();

  if (tool.isCloudBased) {
    return {
      toolId: tool.id,
      installed: true,
      detectedVersion: 'Cloud Web App',
      latestKnownVersion: 'Cloud Web App',
      updateAvailable: false,
      executablePath: tool.officialWebsite,
      checkedAt,
    };
  }

  const probe = TOOL_PROBES[tool.id];
  if (!probe) {
    return {
      toolId: tool.id,
      installed: false,
      detectedVersion: null,
      latestKnownVersion: LATEST_KNOWN_VERSIONS[tool.id] ?? null,
      updateAvailable: false,
      executablePath: null,
      checkedAt,
    };
  }

  try {
    const { stdout, stderr } = await execFileAsync(probe.cmd, probe.args, {
      timeout: 4000,
      windowsHide: true,
    });
    const combined = `${stdout}\n${stderr}`.trim();
    const version = extractVersion(combined);

    let executablePath: string | null = null;
    if (process.platform === 'win32') {
      try {
        const whereRes = await execFileAsync('where.exe', [probe.cmd], { timeout: 3000, windowsHide: true });
        executablePath = whereRes.stdout.split(/\r?\n/)[0]?.trim() || null;
      } catch {
        executablePath = null;
      }
    }

    const latest = LATEST_KNOWN_VERSIONS[tool.id] ?? null;
    let updateAvailable = false;
    if (version && latest) {
      const [majA, minA = 0] = version.split('.').map(Number);
      const [majB, minB = 0] = latest.split('.').map(Number);
      updateAvailable = majA < majB || (majA === majB && minA < minB);
    }

    return {
      toolId: tool.id,
      installed: true,
      detectedVersion: version ?? 'Detected',
      latestKnownVersion: latest,
      updateAvailable,
      executablePath,
      checkedAt,
    };
  } catch {
    return {
      toolId: tool.id,
      installed: false,
      detectedVersion: null,
      latestKnownVersion: LATEST_KNOWN_VERSIONS[tool.id] ?? null,
      updateAvailable: false,
      executablePath: null,
      checkedAt,
    };
  }
}

export async function checkWingetAvailable(): Promise<{ available: boolean; version: string | null }> {
  if (process.platform !== 'win32') {
    return { available: false, version: null };
  }
  try {
    const { stdout } = await execFileAsync('winget', ['--version'], { timeout: 4000, windowsHide: true });
    return { available: true, version: stdout.trim() };
  } catch {
    return { available: false, version: null };
  }
}
