export const VALID_OS = new Set(['windows', 'linux', 'macos']);
export const VALID_EXPERIENCE = new Set(['beginner', 'intermediate', 'advanced']);
export const VALID_PROJECT_STATUS = new Set(['not_started', 'in_progress', 'completed']);
export const VALID_MILESTONE_STATUS = new Set(['not_started', 'in_progress', 'completed']);
export const VALID_DIAG_MODES = new Set(['quick', 'full', 'field']);
export const VALID_RUNTIME_TYPES = new Set(['python_venv', 'conda', 'nodejs', 'docker', 'embedded']);
export const VALID_FEEDBACK_CATEGORIES = new Set([
  'incorrect_recommendation',
  'installation_problem',
  'hardware_detection',
  'roadmap_problem',
  'ui_bug',
  'suggestion',
]);

export function isSafeHttpUrl(value: string): boolean {
  if (!value) return true; // optional empty string
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function sanitizeSlugId(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}
