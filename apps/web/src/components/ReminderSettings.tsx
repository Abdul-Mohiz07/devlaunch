import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { api } from '../lib/api';

const WINDOWS: Record<string, string> = {
  on: 'Windows allows notifications from DevLaunch.',
  off_in_windows: 'Notifications are turned off in Windows. Turn them on under Settings > System > Notifications.',
  off_for_devlaunch: 'Windows blocks notifications from DevLaunch. Allow them under Settings > System > Notifications.',
  blocked_by_policy: 'Your organization has turned notifications off on this PC.',
  not_windows: 'Reminders work only in the Windows app.',
  unknown: 'Windows does not report whether notifications are allowed. Send a test to find out.',
};
const WAITING: Record<string, string> = {
  disabled: 'Reminders are off.',
  no_active_journey: 'You have no active learning journey, so there is nothing to remind you of.',
  waiting_for_learner: 'Three reminders were not answered. DevLaunch stays quiet until you learn again.',
  clock_changed: 'The clock of this PC was changed. Reminders continue after the next check.',
};
const field = 'px-2 py-1.5 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100';

export const ReminderSettings: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api.learning.reminders().then(setData, (e: Error) => setError(e.message));
  }, []);
  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    setError(null);
    setMessage('');
    try {
      const next = (await work()) as any;
      if (next?.settings) setData(next);
      setMessage(done);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const save = (patch: Record<string, unknown>) => run(() => api.learning.saveReminders(patch), 'Saved.');
  const s = data?.settings;
  const choice = (key: string, label: string, options: Array<[number, string]>) => (
    <label className="block text-sm text-slate-300 space-y-1">
      <span className="block">{label}</span>
      <select className={field} value={s[key]} disabled={busy} onChange={(e) => save({ [key]: Number(e.target.value) })}>
        {!options.some(([v]) => v === s[key]) && <option value={s[key]}>{s[key]}</option>}
        {options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}
      </select>
    </label>
  );
  const time = (iso: string | null) => (iso ? new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : null);

  return (
    <section aria-labelledby="reminders-title" className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-4">
      <h2 id="reminders-title" className="flex items-center gap-2 text-sm font-semibold text-slate-100"><Bell className="w-4 h-4 text-cyan-400" aria-hidden="true" />Learning Reminders</h2>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {!data ? (
        <p className="text-sm text-slate-400">{error ? '' : 'Loading…'}</p>
      ) : (
        <>
          <label className="flex gap-3 text-sm text-slate-200">
            <input type="checkbox" className="mt-0.5" checked={s.enabled} disabled={busy} onChange={(e) => save({ enabled: e.target.checked })} />
            <span>
              Remind me when I have not studied for a while
              <span className="block max-w-[40em] text-sm text-slate-400">
                This adds a small Windows task that checks every 30 minutes, also when DevLaunch is closed. It uses only your learning progress in DevLaunch and sends nothing to the internet. Turning this off removes the task.
              </span>
            </span>
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            {choice('inactivityHours', 'Remind me after', [[12, '12 hours without learning'], [24, '24 hours without learning'], [48, '2 days without learning'], [72, '3 days without learning'], [168, '1 week without learning']])}
            {choice('repeatHours', 'If I do not react, repeat after', [[24, '1 day'], [48, '2 days'], [72, '3 days'], [168, '1 week']])}
            {choice('snoozeMinutes', '“Remind me later” waits', [[30, '30 minutes'], [60, '1 hour'], [120, '2 hours'], [240, '4 hours'], [1440, '1 day']])}
            <fieldset className="text-sm text-slate-300 space-y-1">
              <legend>Quiet hours</legend>
              <span className="flex items-center gap-2">
                <input type="time" aria-label="Quiet hours start" className={field} key={`a${s.quietStart}`} defaultValue={s.quietStart} onBlur={(e) => e.target.value && e.target.value !== s.quietStart && save({ quietStart: e.target.value })} />
                to
                <input type="time" aria-label="Quiet hours end" className={field} key={`b${s.quietEnd}`} defaultValue={s.quietEnd} onBlur={(e) => e.target.value && e.target.value !== s.quietEnd && save({ quietEnd: e.target.value })} />
              </span>
            </fieldset>
          </div>
          <dl className="grid sm:grid-cols-[11rem_1fr] gap-x-4 gap-y-1 text-sm text-slate-300">
            <dt className="text-slate-400">Windows</dt><dd>{WINDOWS[data.windows.notifications]}</dd>
            <dt className="text-slate-400">Active journeys</dt><dd>{data.journeys.filter((j: any) => j.status === 'active').map((j: any) => j.fieldName).join(', ') || 'None'}</dd>
            <dt className="text-slate-400">Last learning activity</dt><dd>{time(data.lastActivityAt) ?? 'None yet'}</dd>
            <dt className="text-slate-400">Next reminder</dt><dd>{WAITING[data.waiting] ?? (data.nextAt ? `${time(data.nextAt)}, if you have not studied by then` : 'Not planned')}</dd>
          </dl>
          {s.enabled && !data.windows.taskInstalled && data.windows.notifications !== 'not_windows' && (
            <p role="alert" className="text-sm text-amber-300">The Windows task is missing. Turn reminders off and on again to repair it.</p>
          )}
          <div className="flex flex-wrap items-end gap-4">
            <div aria-label="Preview of a reminder" role="group" className="w-full max-w-sm p-3 rounded-lg bg-slate-800/70 border border-slate-700 text-sm">
              <p className="text-sm text-slate-300">DevLaunch</p>
              <p className="font-semibold text-slate-100">Ready to continue learning?</p>
              <p className="text-slate-200">{data.preview?.body ?? 'Your discipline and your next lesson appear here once you have started learning.'}</p>
              <p className="mt-2 text-sm text-slate-300">Continue learning · Remind me later · Turn off reminders</p>
            </div>
            <button type="button" disabled={busy} onClick={() => run(api.learning.testReminder, 'Sent. Look at the corner of your screen.')} className="px-3 py-1.5 rounded-lg text-sm border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-60">Send a test</button>
          </div>
        </>
      )}
      <p role="status" className="text-sm text-emerald-300">{busy ? 'Saving…' : message}</p>
    </section>
  );
};
