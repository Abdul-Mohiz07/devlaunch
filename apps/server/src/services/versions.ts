const PATTERN = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

export function parseVersion(value: unknown): { numbers: number[]; prerelease: string[] } | null {
  const m = typeof value === 'string' ? value.trim().match(PATTERN) : null;
  return m ? { numbers: [Number(m[1]), Number(m[2]), Number(m[3])], prerelease: m[4]?.split('.') ?? [] } : null;
}

/** SemVer order: 1.0.1-rc.1 < 1.0.1-rc.2 < 1.0.1. Anything unreadable never counts as newer. */
export function compareVersions(a: string, b: string): number {
  const va = parseVersion(a);
  const vb = parseVersion(b);
  if (!va || !vb) return 0;
  for (let i = 0; i < 3; i++) {
    if (va.numbers[i] !== vb.numbers[i]) return va.numbers[i] - vb.numbers[i];
  }
  if (!va.prerelease.length || !vb.prerelease.length) return vb.prerelease.length - va.prerelease.length;
  for (let i = 0; i < Math.max(va.prerelease.length, vb.prerelease.length); i++) {
    const x = va.prerelease[i];
    const y = vb.prerelease[i];
    if (x === undefined || y === undefined) return x === undefined ? -1 : 1;
    if (x === y) continue;
    const [nx, ny] = [/^\d+$/.test(x), /^\d+$/.test(y)];
    if (nx && ny) return Number(x) - Number(y);
    if (nx !== ny) return nx ? -1 : 1;
    return x < y ? -1 : 1;
  }
  return 0;
}
