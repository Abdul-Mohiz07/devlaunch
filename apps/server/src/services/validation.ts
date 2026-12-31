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

export const VALID_USER_STATUS = new Set(['student', 'graduate', 'professional', 'career_switcher', 'hobbyist']);
export const VALID_GOALS = new Set(['university', 'employment', 'freelancing', 'research', 'entrepreneurship', 'personal']);
export const VALID_BUDGETS = new Set(['free_only', 'freemium', 'paid_ok']);
export const VALID_TOOL_PREFERENCES = new Set(['lightweight', 'balanced', 'industry_standard']);
export const VALID_FIELD_CATEGORIES = new Set(['cs_it', 'engineering']);
export const VALID_DIFFICULTY = new Set(['low', 'moderate', 'high']);

/** A known value, or the fallback: stored choices are read back as these types, so nothing else may be saved. */
export function pick(value: unknown, allowed: Set<string>, fallback: string): string {
  return typeof value === 'string' && allowed.has(value) ? value : fallback;
}

/** A list of short texts, as the JSON list columns hold them. Anything else would break every page that reads them. */
export function isStringList(value: unknown, maxItems = 50, maxLength = 200): value is string[] {
  return Array.isArray(value) && value.length <= maxItems && value.every((v) => typeof v === 'string' && v.length <= maxLength);
}

/** A plain JSON object (not an array, not null): request parts that are read with `in` or by key. */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** JSON text that parses to a list of texts, or null. For values that come from a backup file. */
export function stringListJson(value: unknown): string | null {
  try {
    const parsed = JSON.parse(String(value));
    return isStringList(parsed, 500, 500) ? JSON.stringify(parsed) : null;
  } catch {
    return null;
  }
}

/** JSON text that parses to an object (environment variables), or null. */
export function stringMapJson(value: unknown): string | null {
  try {
    const parsed = JSON.parse(String(value));
    return isPlainObject(parsed) ? JSON.stringify(parsed) : null;
  } catch {
    return null;
  }
}
