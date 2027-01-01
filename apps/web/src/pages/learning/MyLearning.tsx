import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { NavSection } from '../../components/Layout';
import { MilestoneList, progressDetail } from './DisciplineView';
import { LessonSearch } from './LibraryViews';
import { EditionNote, LEVEL_NAMES, LinkButton, NEXT_STEP_TEXT, Primary, Problem, ProgressBar, Secondary, STATUS_TEXT, Section, Tabs, type Go } from './ui';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const STATUS: Record<string, string> = { active: 'Active', paused: 'Paused', completed: 'Completed' };

export const MyLearning: React.FC<{ primaryFieldId: string; go: Go; onNavigate: (s: NavSection) => void }> = ({ primaryFieldId, go, onNavigate }) => {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const load = () => api.learning.overview().then(setData, (e: Error) => setError(e.message));
  useEffect(() => {
    void load();
  }, []);
  const change = (work: Promise<unknown>) => work.then(load, (e: Error) => setError(e.message));

  // Shown at once and saved behind it, so that two quick clicks do not overwrite each other
  const saveProfile = (patch: { weeklyHours?: number; days?: number[] }) => {
    const profile = { ...data.profile, ...patch };
    setData({ ...data, profile });
    void change(api.learning.saveProfile(profile));
  };

  if (!data) {
    return error ? (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-slate-100">Learning Center</h1>
        <Problem text={`Your learning could not be loaded: ${error}`} />
      </div>
    ) : (
      <p role="status" className="text-slate-400">Loading your learning…</p>
    );
  }
  const current = data.journeys.find((j: any) => j.status === 'active' && j.primary) ?? data.journeys.find((j: any) => j.status === 'active');
  const minutes = data.week.reduce((n: number, d: any) => n + d.minutes, 0);
  const most = Math.max(30, ...data.week.map((d: any) => d.minutes));
  const days = data.week.filter((d: any) => d.activities > 0).length;
  const matches = data.disciplines.filter((d: any) => d.name.toLowerCase().includes(search.trim().toLowerCase()));
  const primaryName = data.disciplines.find((d: any) => d.id === primaryFieldId)?.name;
  const open = (next: any) => go({ kind: /-p\d-/.test(next.moduleId) ? 'project' : 'module', id: next.moduleId });

  return (
    <div className="max-w-4xl space-y-8">
      <h1 className="text-2xl font-semibold text-slate-100">Learning Center</h1>
      <Tabs current="home" go={go} />
      <OverallProgress overall={data.overall} current={data.current?.id === current?.next?.moduleId ? null : data.current} go={go} />
      <EditionNote compact disciplines={data.disciplines} />
      <LessonSearch fieldName={(id) => data.disciplines.find((d: any) => d.id === id)?.name ?? id} go={go} />
      <Problem text={error} />

      {current?.next ? (
        <section aria-label="Next step" className="space-y-3 border-l-2 border-cyan-400 pl-5">
          <p className="text-sm text-slate-400">
            {current.fieldName}, {LEVEL_NAMES[current.level]} level
          </p>
          <h2 className="text-xl font-semibold text-slate-100">{current.next.title}</h2>
          <p className="text-slate-300">
            {data.current?.id === current.next.moduleId ? 'This is the lesson you had open last. ' : 'Recommended next. '}
            Your next step takes about {current.next.minutes} minutes.
          </p>
          <Primary onClick={() => open(current.next)}>{data.current?.id === current.next.moduleId ? 'Continue learning' : 'Start next step'}</Primary>
        </section>
      ) : (
        <section aria-label="Start" className="space-y-3 border-l-2 border-cyan-400 pl-5">
          <h2 className="text-xl font-semibold text-slate-100">Choose what you want to learn</h2>
          <p className="text-slate-300">Your main field is {primaryName}. Look at its learning path first, or choose another one below.</p>
          <Primary onClick={() => go({ kind: 'discipline', id: primaryFieldId })}>Look at {primaryName}</Primary>
        </section>
      )}

      {current?.milestones.length > 0 && (
        <Section title="Upcoming milestones">
          <MilestoneList items={current.milestones.slice(0, 3)} />
        </Section>
      )}

      {data.journeys.length > 0 && (
        <Section title="Your journeys">
          <ul className="divide-y divide-slate-800">
            {data.journeys.map((j: any) => (
              <li key={j.fieldId} className="py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex-1 min-w-56">
                  <LinkButton onClick={() => go({ kind: 'discipline', id: j.fieldId })}>{j.fieldName}</LinkButton>
                  <p className="text-sm text-slate-400">
                    {STATUS[j.status]}. {j.modulesTotal > 0 && `${j.modulesDone} of ${j.modulesTotal} available modules completed. `}
                    Last studied {new Date(j.lastActivityAt).toLocaleDateString()}.
                  </p>
                  {j.progress && j.progress.units.total > 0 && (
                    <div className="mt-2 max-w-sm"><ProgressBar size="sm" percent={j.progress.percent} label={`${j.fieldName} progress`} hideLabel /></div>
                  )}
                </div>
                {j.status === 'active' ? (
                  <Secondary onClick={() => change(api.learning.setJourney(j.fieldId, 'paused'))} aria-label={`Pause ${j.fieldName}`}>Pause</Secondary>
                ) : j.status === 'paused' ? (
                  <Secondary onClick={() => change(api.learning.setJourney(j.fieldId, 'active'))} aria-label={`Resume ${j.fieldName}`}>Resume</Secondary>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="The last seven days">
        <div className="flex items-end gap-3 h-28" role="img" aria-label={data.week.map((d: any) => `${d.day} ${d.minutes} minutes`).join(', ')}>
          {data.week.map((d: any, i: number) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full text-xs text-slate-400">
              {d.minutes > 0 && <span>{d.minutes}</span>}
              <div className="w-full max-w-10 rounded-sm bg-cyan-500/70" style={{ height: d.minutes ? `${(d.minutes / most) * 70}%` : d.activities ? '6px' : '1px' }} />
              <span>{d.day}</span>
            </div>
          ))}
        </div>
        <p className="text-slate-300">
          {minutes} minutes recorded, learning on {days} {days === 1 ? 'day' : 'days'}. Completed so far: modules {data.modulesCompleted}, projects {data.projectsScored}.
        </p>
      </Section>

      <Section title="Your study days">
        <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-slate-300">
          <legend className="sr-only">Days on which you want to study</legend>
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <label key={d} className="inline-flex items-center gap-2">
              <input
                type="checkbox" checked={data.profile.days.includes(d)}
                onChange={(e) => saveProfile({ days: e.target.checked ? [...data.profile.days, d] : data.profile.days.filter((x: number) => x !== d) })}
              />
              {DAYS[d]}
            </label>
          ))}
        </fieldset>
        <p className="text-sm text-slate-400">
          {data.profile.days.length ? `Reminders come only on these days. For your weekly goal, plan about ${Math.round((data.profile.weeklyHours / data.profile.days.length) * 10) / 10} hours on each.` : 'No day chosen: reminders may come on any day.'}
        </p>
      </Section>

      <Section title="Your weekly goal">
        <fieldset className="flex flex-wrap items-center gap-3 text-slate-300">
          <legend className="sr-only">Hours per week</legend>
          {[5, 10, 15].map((h) => (
            <label key={h} className="inline-flex items-center gap-2">
              <input type="radio" name="weekly" checked={data.profile.weeklyHours === h} onChange={() => saveProfile({ weeklyHours: h })} />
              {h} hours
            </label>
          ))}
          <label className="inline-flex items-center gap-2">
            Other
            <input
              type="number" min={1} max={60} key={data.profile.weeklyHours} defaultValue={data.profile.weeklyHours}
              onBlur={(e) => Number(e.target.value) !== data.profile.weeklyHours && saveProfile({ weeklyHours: Number(e.target.value) })}
              className="w-20 px-2 py-1 rounded bg-[#060913] border border-slate-700 text-slate-100"
            />
          </label>
        </fieldset>
        <p className="text-sm text-slate-400">
          The learning paths use this to estimate how long you need. Reminders are in{' '}
          <LinkButton onClick={() => onNavigate('settings')}>Settings</LinkButton>.
        </p>
      </Section>

      <Section title="All 45 disciplines">
        <p className="text-slate-300">
          Every path has six levels from the first day to professional work. A path counts as completed only after real people have tried it and, where mistakes could hurt somebody, after a
          qualified person has reviewed it.
        </p>
        <input
          type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search disciplines" placeholder="Search disciplines"
          className="w-full max-w-sm px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
        />
        <ul className="grid lg:grid-cols-2 gap-x-10 divide-y divide-slate-800/70 sm:divide-y-0">
          {matches.map((d: any) => (
            <li key={d.id} className="py-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <LinkButton onClick={() => go({ kind: 'discipline', id: d.id })}>{d.name}</LinkButton>
              <span className="text-sm text-slate-400 sm:text-right">
                {d.progress && d.progress.state !== 'not_started' && `${d.progress.percent}% done, `}
                {d.modules > 0 && `${d.modulesDone ? `${d.modulesDone} of ` : ''}${d.modules} modules, `}{STATUS_TEXT[d.status].toLowerCase()}
              </span>
            </li>
          ))}
        </ul>
        {matches.length === 0 && <p className="text-slate-400">No discipline has this name.</p>}
      </Section>
    </div>
  );
};

/** How far the learner is over every path they started, and the lesson they were working on */
const OverallProgress: React.FC<{ overall: any; current: any; go: Go }> = ({ overall, current, go }) => {
  if (!overall || overall.state === 'not_started') {
    return (
      <p className="max-w-2xl text-sm text-slate-400">
        Your progress appears here once you start. In every lesson you can mark the reading and each resource as completed, or as already known if you know the topic.
      </p>
    );
  }
  const known = overall.lessons.alreadyKnow + overall.resources.alreadyKnow;
  return (
    <section aria-label="Your overall progress" className="max-w-2xl space-y-3 rounded-lg border border-slate-800 p-4">
      <ProgressBar
        percent={overall.percent} label={`Your overall progress in ${overall.disciplines} ${overall.disciplines === 1 ? 'path' : 'paths'}`}
        detail={`${progressDetail(overall)}.${known ? ` ${known} ${known === 1 ? 'step' : 'steps'} skipped as already known.` : ''}`}
      />
      {overall.state === 'completed' && <p className="text-sm text-emerald-300">You have finished everything in the paths you started.</p>}
      {current && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300">
          <span>
            You are working on <strong className="font-medium text-slate-100">{current.title}</strong> ({current.fieldName}, {LEVEL_NAMES[current.level]} level), {current.percent}% done
            {current.nextStep ? `. Next: ${NEXT_STEP_TEXT[current.nextStep]}` : ''}.
          </span>
          <Secondary onClick={() => go({ kind: 'module', id: current.id })}>Continue where you left off</Secondary>
        </div>
      )}
    </section>
  );
};
