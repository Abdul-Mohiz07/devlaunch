import type { GpuInfo } from '@devlaunch/shared';
import { runCommand, runPowerShell } from './commandRunner.js';

const VIRTUAL = /microsoft basic|remote display|virtual|parsec|displaylink|citrix|vmware|hyper-v|mirror|spacedesk|meta monitor/i;

/** Integrated chips are checked first: "AMD Radeon(TM) Graphics" and "Intel(R) Arc(TM) Graphics" are not cards. */
export function classifyGpu(name: string): GpuInfo['type'] {
  const n = name.toLowerCase().replace(/\((r|tm|c)\)/g, ' ').replace(/\s+/g, ' ').trim();
  if (/\b(uhd|iris)\b|intel hd|intel graphics|arc graphics|arc (1[34]0[tv]|pro 1[34]0t)|\bvega \d+ graphics\b/.test(n)) return 'integrated';
  if (/radeon( vega)?( \d+)?( ?\d{3}[ms])? graphics|radeon \d{3}m\b|radeon r[2-7] graphics/.test(n)) return 'integrated';
  if (/nvidia|geforce|quadro|\brtx\b|\bgtx\b|tesla/.test(n)) return 'dedicated';
  if (/radeon (rx|pro|vii|hd)|firepro|\barc [ab]\d{3}/.test(n)) return 'dedicated';
  return 'unknown';
}

const toGb = (bytes: number) => Math.round((bytes / 1024 ** 3) * 10) / 10;

export interface RawGpu {
  name?: unknown;
  /** 64-bit size from the driver's registry entry */
  driverBytes?: unknown;
  /** Win32_VideoController.AdapterRAM: 32-bit, so it cannot exceed 4 GB */
  adapterRam?: unknown;
}

/** Dedicated cards first, then most memory. The first entry is the one recommendations use. */
export function buildGpuList(raw: RawGpu[], nvidiaMb: Map<string, number> = new Map()): GpuInfo[] {
  const gpus = raw
    .filter((g): g is RawGpu & { name: string } => typeof g?.name === 'string' && g.name.trim() !== '')
    .map((g): GpuInfo => {
      const name = g.name.trim();
      const type = classifyGpu(name);
      const driver = Number(g.driverBytes) || 0;
      const wmi = Number(g.adapterRam) || 0;
      const nvidia = nvidiaMb.get(name.toLowerCase());
      if (nvidia) return { name, type, vramGb: Math.round((nvidia / 1024) * 10) / 10, vramSource: 'driver' };
      if (driver > 0) return { name, type, vramGb: toGb(driver), vramSource: 'driver' };
      // At the 32-bit limit the real size is "4 GB or more": report it as a minimum, not as a fact
      if (wmi > 0) return { name, type, vramGb: toGb(wmi), vramSource: wmi >= 4_293_000_000 ? 'at_least' : 'windows' };
      return { name, type, vramGb: 0, vramSource: 'unknown' };
    });
  const real = gpus.filter((g) => !VIRTUAL.test(g.name));
  const rank = { dedicated: 0, unknown: 1, integrated: 2 };
  return (real.length ? real : gpus).sort((a, b) => rank[a.type] - rank[b.type] || b.vramGb - a.vramGb);
}

export function parseNvidiaSmi(output: string): Map<string, number> {
  const sizes = new Map<string, number>();
  for (const line of output.split(/\r?\n/)) {
    const [, name, mb] = line.match(/^(.+),\s*(\d+)\s*$/) ?? [];
    if (name) sizes.set(name.trim().toLowerCase(), Number(mb));
  }
  return sizes;
}

export async function detectGpus(): Promise<GpuInfo[]> {
  const nvidia = await runCommand('nvidia-smi', ['--query-gpu=name,memory.total', '--format=csv,noheader,nounits'], 4_000);
  const nvidiaMb = nvidia.ok ? parseNvidiaSmi(nvidia.out) : new Map<string, number>();
  let raw: RawGpu[] = [];
  if (process.platform === 'win32') {
    try {
      const json = await runPowerShell(
        `$drivers = Get-ItemProperty 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0*' -ErrorAction SilentlyContinue
         $gpus = Get-CimInstance Win32_VideoController | ForEach-Object {
           $card = $_
           $driver = $drivers | Where-Object { $_.DriverDesc -eq $card.Name -and $_.'HardwareInformation.qwMemorySize' } | Select-Object -First 1
           [pscustomobject]@{ name = $card.Name; adapterRam = $card.AdapterRAM; driverBytes = $driver.'HardwareInformation.qwMemorySize' }
         }
         ConvertTo-Json -Compress -InputObject @($gpus)`
      );
      const parsed = JSON.parse(json || '[]') as RawGpu | RawGpu[];
      raw = Array.isArray(parsed) ? parsed : [parsed];
    } catch (err) {
      console.error('Could not read graphics cards from Windows:', (err as Error).message);
    }
  }
  if (raw.length === 0) raw = [...nvidiaMb.keys()].map((name) => ({ name }));
  return buildGpuList(raw, nvidiaMb);
}
