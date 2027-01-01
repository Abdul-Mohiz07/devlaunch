import { extLink } from '../../lib/extLink';
import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { NavSection } from '../../components/Layout';
import { RoadmapsPage } from '../LearningPages';
import { Bullets, COST, EvidenceMark, LEVEL_NAMES, EditionNote, LinkButton, NEXT_STEP_TEXT, Primary, Problem, ProgressBar, SaveButton, Secondary, Section, StatusSteps, TYPES, type Go } from './ui';

/** The counts behind a percentage, in words: what is done out of what there is */
export const progressDetail = (p: any) => {
  const parts = [`${p.modules.done} of ${p.modules.total} modules completed`];
  if (p.projects.total) parts.push(`${p.projects.done} of ${p.projects.total} level ${p.projects.total === 1 ? 'project' : 'projects'} scored`);
  if (p.quizzes.total) parts.push(`${p.quizzes.done} of ${p.quizzes.total} checks passed`);
  return parts.join(', ');
};

const STAGES = { entry: 'First job', middle: 'After some experience', senior: 'After several years' };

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
          Not started: the new learning path for {name} has not been written yet. Until then you can use the earlier roadmap below.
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
        <EditionNote edition={d.edition} />
        <StatusSteps status={d.status} steps={d.steps} />
        <section aria-label={`Your progress in ${name}`} className="max-w-2xl space-y-3 rounded-lg border border-slate-800 p-4">
          <ProgressBar percent={d.progress.percent} label={`Your progress in ${name}`} detail={progressDetail(d.progress)} />
          {d.progress.state === 'not_started' && <p className="text-sm text-slate-400">You have not started this path yet. Your progress appears here as soon as you mark your first step.</p>}
          {d.resume && (!d.next || d.resume.id !== d.next.id) && (
            <p className="text-sm text-slate-300">
              Where you left off: <LinkButton onClick={() => go({ kind: 'module', id: d.resume.id })}>{d.resume.title}</LinkButton>, {d.resume.percent}% done
              {d.resume.nextStep ? `, next ${NEXT_STEP_TEXT[d.resume.nextStep]}` : ''}.
            </p>
          )}
        </section>
        <div className="flex flex-wrap items-center gap-4">
          {d.next ? (
            <Primary onClick={start}>{d.journey ? (d.journey.status === 'paused' ? 'Resume' : 'Continue') : 'Start learning'}: {d.next.title}</Primary>
          ) : (
            <p className="text-emerald-300">You have finished everything that is ready so far.</p>
          )}
          {d.next && (
            <span className="text-sm text-slate-400">
              {d.next.kind === 'module' && `Next: ${NEXT_STEP_TEXT[d.next.what] ?? 'the lesson'}. `}
              About {d.hoursLeft} hours left in the levels that are ready, or {d.weeksLeft}{' '}
              {d.weeksLeft === 1 ? 'week' : 'weeks'} at your weekly goal.
            </span>
          )}
        </div>
        <p className="text-sm text-slate-300">
          {d.placement ? (
            <>
              The placement check on {new Date(d.placement.checkedAt).toLocaleDateString()} suggests the {LEVEL_NAMES[d.levels[d.placement.start].id]} level.{' '}
              <LinkButton onClick={() => go({ kind: 'placement', id })}>Repeat it</LinkButton> or{' '}
              <LinkButton onClick={() => api.learning.resetPlacement(id).then(load, (e: Error) => setError(e.message))}>start from the beginning</LinkButton>.
            </>
          ) : (
            <>Do you know some of this already? <LinkButton onClick={() => go({ kind: 'placement', id })}>Take the placement check</LinkButton>.</>
          )}
        </p>
        <Problem text={error} />
      </header>

      {d.milestones.length > 0 && (
        <Section title="Upcoming milestones">
          <MilestoneList items={d.milestones} />
        </Section>
      )}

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
                    {!l.written ? 'In preparation' : l.achieved ? 'Achieved' : l.skipped ? 'Skipped after the placement check. Not assessed.' : l.open ? 'Open' : 'Opens after the level before it. You can already read it.'}
                  </span>
                </h3>
                {l.goal && <p className="text-slate-300">{l.goal}</p>}
                {l.progress && l.progress.units.total > 0 && (
                  <div className="max-w-md">
                    <ProgressBar size="sm" percent={l.progress.percent} label={`${LEVEL_NAMES[l.id]} level progress`} hideLabel detail={progressDetail(l.progress)} />
                  </div>
                )}
                {l.written && (
                  <ul className="divide-y divide-slate-800">
                    {l.modules.map((m: any) => (
                      <li key={m.id} className="py-2 flex flex-wrap justify-between gap-x-4 gap-y-1">
                        <span>
                          <LinkButton onClick={() => go({ kind: 'module', id: m.id })}>{m.title}</LinkButton>
                          <span className="ml-2 text-sm text-slate-400">{m.hours} h</span>
                        </span>
                        <span className="flex items-center gap-3">
                          {m.countable && m.state === 'in_progress' && m.steps.done > 0 && (
                            <span className="text-sm text-slate-300">{m.percent}%<span className="sr-only"> of {m.title} done</span></span>
                          )}
                          {m.lessonReason === 'already_know' && !m.completed && <span className="text-xs text-sky-300">lesson known</span>}
                          <EvidenceMark completed={m.completed} evidence={m.evidence} score={m.bestScore} opened={m.steps.done === 0} />
                        </span>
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

      <Section title="Courses and books"><ResourceLibrary resources={d.resources} /></Section>

      {d.specializations.length > 0 && <Section title="Where to go afterwards"><Bullets items={d.specializations} /></Section>}

      <Section title="Working in this field">
        <p className="max-w-2xl text-slate-300 leading-relaxed">{d.career.overview}</p>
        <h3 className="font-semibold text-slate-100">Ways in for beginners</h3>
        <Bullets items={d.career.entryRoutes} />
      </Section>
      <Section title="Roles">
        {(['entry', 'middle', 'senior'] as const).map((stage) => (
          <React.Fragment key={stage}>
            {d.careers.filter((c: any) => c.stage === stage).map((c: any) => (
              <div key={c.title} className="space-y-1">
                <h3 className="font-semibold text-slate-100">{c.title} <span className="ml-2 text-sm font-normal text-slate-400">{STAGES[stage]}</span></h3>
                <p className="text-slate-300">{c.does}</p>
                <p className="text-sm text-slate-400">Skills: {c.skills.map((s: string) => (d.skills.includes(s) ? `${s} ✓` : s)).join(', ')}</p>
                <p className="text-sm text-slate-400">Practise for the interview: {c.interview.join(' ')}</p>
              </div>
            ))}
          </React.Fragment>
        ))}
      </Section>
      <Section title="Your portfolio">
        <Bullets items={d.career.portfolio} />
        {d.career.certifications.length > 0 && (
          <>
            <h3 className="font-semibold text-slate-100">Certifications</h3>
            <p className="text-sm text-slate-400">Exams cost money, and none of them is needed to finish this path. Look at the present price and rules before you register.</p>
            <ul className="space-y-1.5">
              {d.career.certifications.map((c: any) => (
                <li key={c.name} className="text-slate-300">
                  {c.url ? <a {...extLink(c.url)} className="text-cyan-300 underline underline-offset-4">{c.name}</a> : <span className="text-slate-100">{c.name}</span>}
                  <span className="text-slate-400"> by {c.issuer}. </span>{c.note}{!c.url && <span className="text-slate-400"> Not checked online by DevLaunch.</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>
      <Section title="Job readiness checklist">
        <p className="text-slate-300">Be honest with yourself. The list covers the levels that are ready and does not promise a job.</p>
        <Bullets items={d.readiness} />
        <Secondary onClick={() => onNavigate('ai')}>Ask the AI Assistant to practise with you</Secondary>
      </Section>
    </div>
  );
};

export const MilestoneList: React.FC<{ items: any[] }> = ({ items }) => (
  <>
    <ol className="space-y-2">
      {items.map((x) => (
        <li key={`${x.kind}-${x.id}`} className="flex flex-wrap justify-between gap-x-6 text-slate-200">
          <span>{x.kind === 'level' ? `${LEVEL_NAMES[x.id]} level achieved` : x.kind === 'project' ? `Project scored: ${x.title}` : `Module completed: ${x.title}`}</span>
          <span className="text-sm text-slate-400">about {new Date(x.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}, {x.hoursAway} h of study</span>
        </li>
      ))}
    </ol>
    <p className="text-sm text-slate-400">The dates are estimates from the study hours and your weekly goal. They move with you; nothing happens if you need longer.</p>
  </>
);

export const ResourceLibrary: React.FC<{ resources: any[]; fieldName?: (id: string) => string }> = ({ resources, fieldName }) => {
  const [filter, setFilter] = useState({ text: '', type: '', difficulty: '', provider: '', cost: '', discipline: '', certificate: false, saved: false });
  const [saved, setSaved] = useState(() => new Set(resources.filter((r) => r.bookmarked).map((r) => r.id)));
  const shown = resources.filter(
    (r) =>
      (!filter.type || r.type === filter.type) &&
      (!filter.difficulty || r.difficulty === filter.difficulty) &&
      (!filter.provider || r.provider === filter.provider) &&
      (!filter.cost || r.cost === filter.cost) &&
      (!filter.discipline || r.disciplines?.includes(filter.discipline)) &&
      (!filter.saved || saved.has(r.id)) &&
      `${r.title} ${r.provider} ${r.outcome}`.toLowerCase().includes(filter.text.trim().toLowerCase()) &&
      (!filter.certificate || r.certificate !== 'None')
  );
  const select = (key: 'type' | 'difficulty' | 'provider' | 'cost', label: string, names: Record<string, string> = {}) => (
    <select aria-label={label} value={filter[key]} onChange={(e) => setFilter({ ...filter, [key]: e.target.value })} className="px-2 py-1.5 max-w-52 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-200">
      <option value="">{label}: all</option>
      {[...new Set(resources.map((r) => r[key]))].map((v) => (
        <option key={v} value={v}>{names[v] ?? v}</option>
      ))}
    </select>
  );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
        {select('type', 'Type', TYPES)}
        {select('difficulty', 'Difficulty')}
        {select('provider', 'Provider')}
        {select('cost', 'Cost', COST)}
        {fieldName && (
          <select aria-label="Discipline" value={filter.discipline} onChange={(e) => setFilter({ ...filter, discipline: e.target.value })} className="px-2 py-1.5 max-w-52 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-200">
            <option value="">Discipline: all</option>
            {[...new Set(resources.flatMap((r) => r.disciplines))].map((id) => <option key={id} value={id}>{fieldName(id)}</option>)}
          </select>
        )}
        <input type="search" aria-label="Search courses and books" placeholder="Search" value={filter.text} onChange={(e) => setFilter({ ...filter, text: e.target.value })} className="w-40 px-2 py-1.5 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100" />
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={filter.saved} onChange={(e) => setFilter({ ...filter, saved: e.target.checked })} />Saved only</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={filter.certificate} onChange={(e) => setFilter({ ...filter, certificate: e.target.checked })} />Certificate</label>
      </div>
      <ul className="divide-y divide-slate-800">{shown.map((r) => (
        <ResourceItem key={r.id} r={r} onSaved={(on) => setSaved((s) => { const n = new Set(s); if (on) n.add(r.id); else n.delete(r.id); return n; })} />
      ))}</ul>
      <p role="status" className="text-sm text-slate-400">{shown.length} of {resources.length} shown.</p>
      {shown.length === 0 && <p className="text-slate-400">Nothing matches these filters.</p>}
    </div>
  );
};

const CHECKED: Record<string, string> = { page: 'Page opened and compared on', source: 'Compared with the provider’s public source on', listing: 'Link found, but the page was not opened yet:' };
export const ResourceItem: React.FC<{ r: any; onSaved?: (saved: boolean) => void; step?: React.ReactNode }> = ({ r, onSaved, step }) => (
  <li className="py-3 space-y-1">
    <a {...extLink(r.url)} className="text-cyan-300 underline underline-offset-4">{r.title}</a>
    <span className="text-slate-400"> by {r.provider}</span>{' '}
    <SaveButton type="course" id={r.id} saved={r.bookmarked} title={r.title} onChange={onSaved} />
    {r.use && <p className="text-slate-300">{r.use}</p>}
    <p className="text-sm text-slate-400">
      {TYPES[r.type]}, {r.difficulty}{r.hours ? `, about ${r.hours} hours` : ''}, {r.language}. <strong className={r.cost === 'free' ? 'font-medium text-emerald-300' : 'font-medium text-amber-300'}>{COST[r.cost]}</strong>: {r.access}.
    </p>
    <p className="text-sm text-slate-400">Certificate: {r.certificate}. Before you start: {r.prerequisites}. {CHECKED[r.checkedVia] ?? CHECKED.page} {r.checkedOn}.</p>
    {step && <div className="pt-1">{step}</div>}
  </li>
);
