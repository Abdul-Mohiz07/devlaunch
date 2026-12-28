import type { NavSection } from '../components/Layout';

const KEY = 'devlaunch-section';
const SECTIONS: readonly NavSection[] = [
  'overview', 'explore', 'careers', 'toolkits', 'installer', 'doctor', 'environments',
  'roadmaps', 'projects', 'ai', 'knowledge', 'updates', 'activity', 'settings',
];

/** The page the learner was on, so a refresh returns there instead of to the Overview. Kept per window session only. */
export function savedSection(): NavSection | null {
  try {
    const value = sessionStorage.getItem(KEY);
    return SECTIONS.includes(value as NavSection) ? (value as NavSection) : null;
  } catch {
    return null;
  }
}

export function saveSection(section: NavSection): void {
  try {
    sessionStorage.setItem(KEY, section);
  } catch {
    // storage can be blocked; the app then simply opens on the Overview after a refresh
  }
}
