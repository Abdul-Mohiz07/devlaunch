import type { ReminderSettings } from '@devlaunch/shared';

export const DEFAULT_REMINDERS: ReminderSettings = {
  enabled: false, // only the learner turns this on
  inactivityHours: 24,
  repeatHours: 24,
  snoozeMinutes: 120,
  quietStart: '22:00',
  quietEnd: '08:00',
};
/** After this many reminders without any learning, stay silent until the learner comes back. */
export const MAX_UNANSWERED = 3;
const HOUR = 3_600_000;

export interface ReminderState {
  snoozedUntil?: string;
  lastShownAt?: string;
  unanswered?: number;
  /** Used instead of times that lie in the future, after the PC clock was set back */
  baselineAt?: string;
  nonce?: string;
  lastResult?: string;
}

export interface JourneyForReminder {
  fieldId: string;
  fieldName: string;
  status: 'active' | 'paused' | 'completed';
  primary: boolean;
  lastActivityAt: string;
  next: { moduleId: string; title: string; minutes: number } | null;
}

export type ReminderDecision =
  | { show: true; journey: JourneyForReminder }
  | { show: false; reason: 'disabled' | 'no_active_journey' | 'waiting_for_learner' | 'clock_changed' | 'quiet_hours' | 'not_study_day' | 'not_due'; nextAt?: Date };

const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** Local time, so it follows the PC's time zone. The range may pass midnight; equal ends mean no quiet hours. */
export function inQuietHours(at: Date, start: string, end: string): boolean {
  const now = at.getHours() * 60 + at.getMinutes();
  const [a, b] = [minutes(start), minutes(end)];
  return a <= b ? now >= a && now < b : now >= a || now < b;
}

/** The first allowed moment from `at` on: outside the quiet hours and, if the learner chose study days, on one of them. */
function nextAllowed(at: Date, s: ReminderSettings, days: number[]): Date {
  let t = afterQuietHours(at, s);
  for (let i = 0; days.length && !days.includes(t.getDay()) && i < 7; i++) {
    t = afterQuietHours(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1), s);
  }
  return t;
}

function afterQuietHours(at: Date, s: ReminderSettings): Date {
  if (!inQuietHours(at, s.quietStart, s.quietEnd)) return at;
  const end = new Date(at);
  end.setHours(Math.floor(minutes(s.quietEnd) / 60), minutes(s.quietEnd) % 60, 0, 0);
  if (end <= at) end.setDate(end.getDate() + 1);
  return end;
}

/** Pure: the same inputs always give the same answer, whatever ran or did not run before. */
export function decideReminder(s: ReminderSettings, state: ReminderState, journeys: JourneyForReminder[], now: Date, days: number[] = []): ReminderDecision {
  if (!s.enabled) return { show: false, reason: 'disabled' };
  const active = journeys.filter((j) => j.status === 'active');
  if (!active.length) return { show: false, reason: 'no_active_journey' };

  // Studying any discipline counts: somebody who learns every day needs no reminder about a second subject
  const time = (iso?: string) => (iso ? Date.parse(iso) : 0);
  let last = Math.max(...active.map((j) => time(j.lastActivityAt)));
  let shown = time(state.lastShownAt);
  if (last > now.getTime() || shown > now.getTime()) {
    const baseline = time(state.baselineAt);
    if (!baseline || baseline > now.getTime()) return { show: false, reason: 'clock_changed' };
    last = Math.min(last, baseline);
    shown = Math.min(shown, baseline);
  }

  const ignored = shown > last;
  if (ignored && (state.unanswered ?? 0) >= MAX_UNANSWERED) return { show: false, reason: 'waiting_for_learner' };
  const due = new Date(Math.max(last + s.inactivityHours * HOUR, ignored ? shown + s.repeatHours * HOUR : 0, time(state.snoozedUntil)));
  if (due > now) return { show: false, reason: 'not_due', nextAt: nextAllowed(due, s, days) };
  if (inQuietHours(now, s.quietStart, s.quietEnd)) return { show: false, reason: 'quiet_hours', nextAt: nextAllowed(now, s, days) };
  if (days.length && !days.includes(now.getDay())) return { show: false, reason: 'not_study_day', nextAt: nextAllowed(now, s, days) };

  const journey = active.find((j) => j.primary && j.next) ?? [...active].sort((a, b) => time(b.lastActivityAt) - time(a.lastActivityAt))[0];
  return { show: true, journey };
}

export function reminderText(j: JourneyForReminder, inactivityHours: number): { title: string; body: string } {
  const pause = inactivityHours % 24 === 0 ? `${inactivityHours / 24} day${inactivityHours === 24 ? '' : 's'}` : `${inactivityHours} hours`;
  return {
    title: 'Ready to continue learning?',
    body: j.next
      ? `${j.fieldName}: ${j.next.title}. About ${j.next.minutes} minutes for your next step.`
      : `It has been ${pause} since your last ${j.fieldName} session. Your roadmap is where you left it.`,
  };
}

/** Returns an error message, or the cleaned settings. */
export function parseReminderSettings(input: Record<string, unknown>, current: ReminderSettings): ReminderSettings | string {
  const next = { ...current };
  if (input.enabled !== undefined) next.enabled = input.enabled === true;
  const ranges = { inactivityHours: [1, 336], repeatHours: [1, 336], snoozeMinutes: [10, 1440] } as const;
  for (const key of Object.keys(ranges) as Array<keyof typeof ranges>) {
    if (input[key] === undefined) continue;
    const value = Number(input[key]);
    if (!Number.isInteger(value) || value < ranges[key][0] || value > ranges[key][1]) return `${key} must be a whole number from ${ranges[key][0]} to ${ranges[key][1]}.`;
    next[key] = value;
  }
  for (const key of ['quietStart', 'quietEnd'] as const) {
    if (input[key] === undefined) continue;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(input[key]))) return 'Quiet hours must be times such as 22:00.';
    next[key] = String(input[key]);
  }
  return next;
}
