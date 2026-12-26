import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { NavSection } from '../../components/Layout';
import { RoadmapsPage } from '../LearningPages';
import { Bullets, COST, EvidenceMark, LEVEL_NAMES, LinkButton, Primary, Problem, Secondary, Section, TYPES, type Go } from './ui';

interface Props {
  id: string;
  name: string;
  fields: any[];
  go: Go;
  onNavigate: (s: NavSection) => void;
}

export const DisciplineView: React.FC<Props> = ({ id, name, fields, go, onNavigate }) => {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const load = () => api.learning.discipline(id).then(setD, (e: Error) => setError(e.message));
  useEffect(() => {
    void load();
  }, []);

  const back = <LinkButton onClick={() => go({ kind: 'home' })}>← Learning Center</LinkButton>;
  if (!d) return <div className="space-y-4">{back}{error ? <Problem text={error} /> : <p role="status" className="text-slate-400">Loading {name}…</p>}</div>;

  if (!d.available) {
    return (
      <div className="space-y-6">
        {back}
        <p className="max-w-3xl p-4 rounded-lg border border-amber-500/40 text-amber-200">
          In preparation: the new learning path for {name} has not been written yet. Until then you can use the earlier roadmap below.
        </p>
        <RoadmapsPage fields={fields} primaryFieldId={id} />
      </div>
    );
  }

  const start = async () => {
    try {
      await api.learning.setJourney(id, 'active');
      go(d.next ? { kind: d.next.kind, id: d.next.id } : { kind: 'home' });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      {back}
      <header className="space-y-4">
        <h1 className="text-3xl font-semibold text-slate-100">{name}</h1>
        {d.introduction.map((p: string) => (
          <p key={p} className="max-w-2xl text-slate-300 leading-relaxed">{p}</p>
        ))}
        {d.status !== 'complete' && (
          <p className="max-w-2xl p-3 rounded-lg border border-amber-500/40 text-sm text-amber-200">
            In preparation. You can study the levels that are ready. Still missing: {d.missing.join(', ')}.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4">
          {d.next ? (
            <Primary onClick={start}>{d.journey ? (d.journey.status === 'paused' ? 'Resume' : 'Continue') : 'Start learning'}: {d.next.title}</Primary>
          ) : (
            <p className="text-emerald-300">You have finished everything that is ready so far.</p>
          )}
          <span className="text-sm text-slate-400">
            {d.modulesDone} of {d.modulesTotal} modules completed. About {d.hoursLeft} hours left in the levels that are ready, or {d.weeksLeft}{' '}
            {d.weeksLeft === 1 ? 'week' : 'weeks'} at your weekly goal.
          </span>
        </div>
        <Problem text={error} />
      </header>

      <Section title="Before you start">
        <dl className="grid sm:grid-cols-[10rem_1fr] gap-x-6 gap-y-2 text-slate-300">
          <dt className="text-slate-400">Who it is for</dt><dd>{d.whoFor}</dd>
          <dt className="text-slate-400">You need</dt><dd>{d.prerequisites}</dd>
          <dt className="text-slate-400">Where to begin</dt><dd>{d.start}</dd>
          <dt className="text-slate-400">Computer</dt><dd>{d.equipment}</dd>
        </dl>
      </Section>

      <Section title="The six levels">
        <ol className="space-y-6">
          {d.levels.map((l: any, i: number) => (
            <li key={l.id} className="grid sm:grid-cols-[2.5rem_1fr] gap-x-4">
              <span aria-hidden="true" className={`hidden sm:flex w-9 h-9 items-center justify-center rounded-full border text-sm ${l.achieved ? 'border-emerald-400 text-emerald-300' : l.open ? 'border-cyan-400 text-cyan-300' : 'border-slate-700 text-slate-400'}`}>
                {i + 1}
              </span>
              <div className="space-y-2">
                <h3 className="font-semibold text-slate-100">
                  {LEVEL_NAMES[l.id]}
                  <span className="ml-3 text-sm font-normal text-slate-400">
                    {!l.written ? 'In preparation' : l.achieved ? 'Achieved' : l.open ? 'Open' : 'Opens after the level before it. You can already read it.'}
                  </span>
                </h3>
                {l.goal && <p className="text-slate-300">{l.goal}</p>}
                {l.written && (
                  <ul className="divide-y divide-slate-800">
                    {l.modules.map((m: any) => (
                      <li key={m.id} className="py-2 flex flex-wrap justify-between gap-x-4 gap-y-1">
                        <span>
                          <LinkButton onClick={() => go({ kind: 'module', id: m.id })}>{m.title}</LinkButton>
                          <span className="ml-2 text-sm text-slate-400">{m.hours} h</span>
                        </span>
                        <EvidenceMark completed={m.completed} evidence={m.evidence} score={m.bestScore} />
                      </li>
                    ))}
                    {l.projects.map((p: any) => (
                      <li key={p.id} className="py-2 flex flex-wrap justify-between gap-x-4 gap-y-1">
                        <span>
                          <span className="text-slate-400">Project: </span>
                          <LinkButton onClick={() => go({ kind: 'project', id: p.id })}>{p.title}</LinkButton>
                          <span className="ml-2 text-sm text-slate-400">{p.hours} h</span>
                        </span>
                        <span className={`text-sm ${p.score === null ? 'text-slate-400' : 'text-emerald-300'}`}>{p.score === null ? 'Not scored' : `Self-scored ${p.score}%`}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <ResourceLibrary resources={d.resources} />

      <Section title="Jobs this prepares you for">
        {d.careers.map((c: any) => (
          <div key={c.title} className="space-y-1">
            <h3 className="font-semibold text-slate-100">{c.title}</h3>
            <p className="text-slate-300">{c.does}</p>
            <p className="text-sm text-slate-400">Skills: {c.skills.map((s: string) => (d.skills.includes(s) ? `${s} ✓` : s)).join(', ')}</p>
            <p className="text-sm text-slate-400">Practise for the interview: {c.interview.join(' ')}</p>
          </div>
        ))}
      </Section>
      <Section title="Job readiness checklist">
        <p className="text-slate-300">Be honest with yourself. The list covers the levels that are ready and does not promise a job.</p>
        <Bullets items={d.readiness} />
        <Secondary onClick={() => onNavigate('ai')}>Ask the AI Assistant to practise with you</Secondary>
      </Section>
    </div>
  );
};

const ResourceLibrary: React.FC<{ resources: any[] }> = ({ resources }) => {
  const [filter, setFilter] = useState({ type: '', difficulty: '', provider: '', free: false, certificate: false });
  const shown = resources.filter(
    (r) =>
      (!filter.type || r.type === filter.type) &&
      (!filter.difficulty || r.difficulty === filter.difficulty) &&
      (!filter.provider || r.provider === filter.provider) &&
      (!filter.free || r.cost === 'free') &&
      (!filter.certificate || r.certificate !== 'None')
  );
  const select = (key: 'type' | 'difficulty' | 'provider', label: string, names: Record<string, string> = {}) => (
    <select aria-label={label} value={filter[key]} onChange={(e) => setFilter({ ...filter, [key]: e.target.value })} className="px-2 py-1.5 max-w-52 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-200">
      <option value="">{label}: all</option>
      {[...new Set(resources.map((r) => r[key]))].map((v) => (
        <option key={v} value={v}>{names[v] ?? v}</option>
      ))}
    </select>
  );
  return (
    <Section title="Courses and books">
      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
        {select('type', 'Type', TYPES)}
        {select('difficulty', 'Difficulty')}
        {select('provider', 'Provider')}
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={filter.free} onChange={(e) => setFilter({ ...filter, free: e.target.checked })} />Completely free</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={filter.certificate} onChange={(e) => setFilter({ ...filter, certificate: e.target.checked })} />Certificate</label>
      </div>
      <ul className="divide-y divide-slate-800">{shown.map((r) => <ResourceItem key={r.id} r={r} />)}</ul>
      {shown.length === 0 && <p className="text-slate-400">Nothing matches these filters.</p>}
    </Section>
  );
};

export const ResourceItem: React.FC<{ r: any }> = ({ r }) => (
  <li className="py-3 space-y-1">
    <a href={r.url} target="_blank" rel="noreferrer" className="text-cyan-300 underline underline-offset-4">{r.title}</a>
    <span className="text-slate-400"> by {r.provider}</span>
    {r.use && <p className="text-slate-300">{r.use}</p>}
    <p className="text-sm text-slate-400">
      {TYPES[r.type]}, {r.difficulty}{r.hours ? `, about ${r.hours} hours` : ''}, {r.language}. {COST[r.cost]}: {r.access}.
    </p>
    <p className="text-sm text-slate-400">Certificate: {r.certificate}. Before you start: {r.prerequisites}. Checked on {r.checkedOn}.</p>
  </li>
);
