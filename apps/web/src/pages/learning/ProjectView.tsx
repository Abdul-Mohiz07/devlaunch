import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { NavSection } from '../../components/Layout';
import { Bullets, LEVEL_NAMES, LinkButton, Primary, Problem, SaveButton, Section, ToolCheck, type Go } from './ui';

const MARKS = [{ value: 0, label: 'Not yet' }, { value: 50, label: 'Partly' }, { value: 100, label: 'Fully' }];

export const ProjectView: React.FC<{ id: string; fieldName: (id: string) => string; go: Go; onNavigate: (s: NavSection) => void }> = ({ id, fieldName, go, onNavigate }) => {
  const [p, setP] = useState<any>(null);
  const [scores, setScores] = useState<Record<number, number>>({});
  const [reflection, setReflection] = useState('');
  const [error, setError] = useState<string | null>(null);
  const load = () =>
    api.learning.project(id).then((x) => {
      setP(x);
      if (x.score) {
        setScores({ ...x.score.scores });
        setReflection(x.score.reflection);
      }
    }, (e: Error) => setError(e.message));
  useEffect(() => {
    void load();
  }, []);
  if (!p) return error ? <Problem text={error} /> : <p role="status" className="text-slate-400">Loading the project…</p>;

  const run = async (work: () => Promise<unknown>) => {
    try {
      setError(null);
      await work();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <article className="max-w-3xl space-y-8 text-slate-200 leading-relaxed">
      <header className="space-y-3">
        <LinkButton onClick={() => go({ kind: 'discipline', id: p.fieldId })}>← {fieldName(p.fieldId)}, {LEVEL_NAMES[p.level]} level</LinkButton>
        <h1 className="text-3xl font-semibold text-slate-100">{p.title}</h1>
        <p className="text-lg text-slate-300">{p.problem}</p>
        <p className="text-sm text-slate-400">{LEVEL_NAMES[p.level]} project, about {p.hours} hours. You practise: {p.skills.join(', ')}. <SaveButton type="project" id={id} saved={p.bookmarked} title={p.title} /></p>
        <div className="flex flex-wrap gap-3">
          <Primary onClick={() => run(async () => { await api.updateProject(id, { status: 'in_progress' }); await api.learning.setJourney(p.fieldId, 'active'); onNavigate('projects'); })}>
            Start in Project Lab
          </Primary>
        </div>
        <Problem text={error} />
      </header>
      <ToolCheck fieldId={p.fieldId} tools={p.tools} other={p.otherTools} onNavigate={onNavigate} onError={setError} />
      {p.safety && <p role="note" className="p-3 rounded-lg border border-red-500/50 text-red-200"><strong>Safety: </strong>{p.safety}</p>}
      <Section title="Why it is useful"><p>{p.useCase}</p></Section>
      <Section title="What you need">
        <p>{p.materials}</p>
        <p className="text-slate-300">Knowledge from: {p.needs.map((n: any, i: number) => (
          <React.Fragment key={n.id}>{i > 0 && ', '}<LinkButton onClick={() => go({ kind: 'module', id: n.id })}>{n.title}</LinkButton>{n.completed ? ' (completed)' : ''}</React.Fragment>
        ))}.</p>
      </Section>
      <Section title="Steps">
        <ol className="list-decimal pl-5 space-y-3">{p.steps.map((s: any) => <li key={s.title}><strong className="text-slate-100">{s.title}. </strong>{s.detail}</li>)}</ol>
      </Section>
      <Section title="What you hand in"><Bullets items={p.deliverables} /><p><strong className="text-slate-100">The result: </strong>{p.expected}</p><p className="text-slate-300">{p.documentation}</p></Section>
      <Section title="Common mistakes and how to repair them"><Bullets items={p.mistakes} /></Section>
      <Section title="If you want more"><Bullets items={p.extensions} /></Section>
      <Section title="Show it to an employer"><p>{p.portfolio}</p><p>In an interview: {p.interview}</p></Section>
      <Section title="Score your work">
        <p className="text-slate-300">You score this yourself, so it is shown as “self-scored”. 70% opens the next level together with its modules.</p>
        {p.rubric.map((r: any, i: number) => (
          <fieldset key={r.criterion} className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <legend className="font-medium text-slate-100">{r.criterion} ({r.weight}%)</legend>
            <p className="w-full text-sm text-slate-400">Fully: {r.full}.</p>
            {MARKS.map((m) => (
              <label key={m.value} className="inline-flex items-center gap-2"><input type="radio" name={`rubric-${i}`} checked={scores[i] === m.value} onChange={() => setScores({ ...scores, [i]: m.value })} />{m.label}</label>
            ))}
          </fieldset>
        ))}
        <label className="block space-y-1"><span>What would you do better next time?</span>
          <textarea value={reflection} onChange={(e) => setReflection(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100" />
        </label>
        <div className="flex items-center gap-4">
          <Primary disabled={Object.keys(scores).length < p.rubric.length} onClick={() => run(async () => { await api.learning.scoreProject(id, p.rubric.map((_: unknown, i: number) => scores[i]), reflection); await load(); })}>Save my score</Primary>
          {p.score && <span role="status" className="text-emerald-300">Self-scored {p.score.total}%</span>}
        </div>
      </Section>
    </article>
  );
};
