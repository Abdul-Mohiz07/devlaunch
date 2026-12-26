import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { ResourceItem, ResourceLibrary } from './DisciplineView';
import { LEVEL_NAMES, LinkButton, Primary, Problem, QuestionFields, SaveButton, Secondary, Section, Tabs, type Go } from './ui';

interface Props { fieldName: (id: string) => string; go: Go }

export const LessonSearch: React.FC<Props> = ({ fieldName, go }) => {
  const [text, setText] = useState('');
  const [found, setFound] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (text.trim().length < 2) {
      setFound(null);
      return;
    }
    let current = true; // a slow answer to an older search must not replace a newer one
    const timer = setTimeout(() => api.learning.search(text).then((r) => current && (setFound(r.results), setError(null)), (e: Error) => current && setError(e.message)), 200);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text]);
  return (
    <section aria-label="Search lessons" className="space-y-3">
      <input
        type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search lessons and projects" placeholder="Search lessons and projects, for example: median"
        className="w-full max-w-xl px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
      />
      <Problem text={error} />
      <p role="status" className="text-sm text-slate-400">{found && (found.length ? `${found.length} found` : 'Nothing found in the lessons that are written so far.')}</p>
      {found && found.length > 0 && (
        <ul className="divide-y divide-slate-800">
          {found.map((r) => (
            <li key={r.id} className="py-2">
              <LinkButton onClick={() => go({ kind: r.kind, id: r.id })}>{r.title}</LinkButton>
              <span className="ml-2 text-sm text-slate-400">{r.kind === 'project' ? 'Project, ' : ''}{fieldName(r.fieldId)}, {LEVEL_NAMES[r.level]}</span>
              <p className="text-sm text-slate-300">{r.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    load().then(setData, (e: Error) => setError(e.message));
  }, []);
  return { data, error };
}
const Page: React.FC<{ title: string; tab: 'library' | 'saved' | 'history'; go: Go; children: React.ReactNode }> = ({ title, tab, go, children }) => (
  <div className="max-w-4xl space-y-6">
    <h1 className="text-2xl font-semibold text-slate-100">{title}</h1>
    <Tabs current={tab} go={go} />
    {children}
  </div>
);
const Loading = () => <p role="status" className="text-slate-400">Loading…</p>;

export const LibraryView: React.FC<Props> = ({ fieldName, go }) => {
  const { data, error } = useLoad(api.learning.library);
  return (
    <Page title="Courses and books" tab="library" go={go}>
      <p className="max-w-2xl text-slate-300">Every entry was opened and compared on the date shown. Prices change, so look at the provider’s page before you pay for anything.</p>
      <Problem text={error} />
      {data ? <ResourceLibrary resources={data.resources} fieldName={fieldName} /> : !error && <Loading />}
    </Page>
  );
};

export const SavedView: React.FC<Props> = ({ fieldName, go }) => {
  const { data, error } = useLoad(api.learning.library);
  const courses = data?.resources.filter((r) => r.bookmarked) ?? [];
  return (
    <Page title="Saved" tab="saved" go={go}>
      <Problem text={error} />
      {!data && !error && <Loading />}
      {data && !courses.length && !data.saved.length && <p className="text-slate-300">Nothing saved yet. Every lesson, project, course and book has a Save button.</p>}
      {data && data.saved.length > 0 && (
        <Section title="Lessons and projects">
          <ul className="divide-y divide-slate-800">
            {data.saved.map((x) => (
              <li key={x.id} className="py-2 flex justify-between gap-4">
                <span>
                  <LinkButton onClick={() => go({ kind: x.kind, id: x.id })}>{x.title}</LinkButton>
                  <span className="ml-2 text-sm text-slate-400">{x.kind === 'project' ? 'Project, ' : ''}{fieldName(x.fieldId)}, {LEVEL_NAMES[x.level]}</span>
                </span>
                <SaveButton type={x.kind} id={x.id} saved title={x.title} />
              </li>
            ))}
          </ul>
        </Section>
      )}
      {courses.length > 0 && <Section title="Courses and books"><ul className="divide-y divide-slate-800">{courses.map((r) => <ResourceItem key={r.id} r={r} />)}</ul></Section>}
    </Page>
  );
};

const DID: Record<string, string> = { exercise: 'Exercise done', assessment: 'Assessment taken', project: 'Project scored', study: 'Studied' };
export const HistoryView: React.FC<Props> = ({ fieldName, go }) => {
  const [entries, setEntries] = useState<any[] | null>(null);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = (offset: number) =>
    api.learning.history('', offset).then((r) => {
      setEntries((old) => (offset && old ? [...old, ...r.entries] : r.entries));
      setMore(r.more);
    }, (e: Error) => setError(e.message));
  useEffect(() => {
    void load(0);
  }, []);
  const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const days = [...new Set((entries ?? []).map((e) => day(e.at)))];
  return (
    <Page title="Learning history" tab="history" go={go}>
      <Problem text={error} />
      {!entries && !error && <Loading />}
      {entries?.length === 0 && <p className="text-slate-300">Your exercises, assessments, projects and study time will be listed here.</p>}
      {days.map((d) => (
        <Section key={d} title={d}>
          <ul className="space-y-1.5">
            {entries!.filter((e) => day(e.at) === d).map((e) => (
              <li key={e.id} className="flex flex-wrap gap-x-3 text-slate-300">
                <time dateTime={e.at} className="w-20 text-slate-400">{new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                <span>{e.kind === 'study' ? `Studied ${e.minutes} minutes` : DID[e.kind]}:</span>
                {e.target ? <LinkButton onClick={() => go({ kind: e.target, id: e.itemId })}>{e.title}</LinkButton> : <span>{e.title}</span>}
                <span className="text-slate-400">{fieldName(e.fieldId)}</span>
              </li>
            ))}
          </ul>
        </Section>
      ))}
      {more && <Secondary onClick={() => load(entries!.length)}>Show older entries</Secondary>}
    </Page>
  );
};

export const PlacementView: React.FC<Props & { id: string }> = ({ id, fieldName, go }) => {
  const { data, error: loadError } = useLoad(() => api.learning.placement(id));
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(loadError);
  const back = <LinkButton onClick={() => go({ kind: 'discipline', id })}>← {fieldName(id)}</LinkButton>;
  if (!data) return <div className="space-y-4">{back}{loadError ? <Problem text={loadError} /> : <Loading />}</div>;

  const level = data.levels[step];
  const open = level.questions.filter((q: any) => !answers[q.id]).length;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      const r = await api.learning.checkPlacement(id, answers);
      setResult(r);
      if (!r.finished) setStep(step + 1);
      window.scrollTo(0, 0);
      setTimeout(() => document.getElementById('placement-title')?.focus(), 0);
    } catch (err) {
      setError((err as Error).message);
    }
  };
  return (
    <div className="max-w-3xl space-y-6">
      {back}
      <h1 id="placement-title" tabIndex={-1} className="text-2xl font-semibold text-slate-100">
        {result?.finished ? `Begin with the ${LEVEL_NAMES[result.start]} level` : `Placement check: ${LEVEL_NAMES[level.id]} level`}
      </h1>
      {result?.finished ? (
        <>
          <ul className="space-y-1 text-slate-300">
            {result.results.map((r: any) => <li key={r.id}>{LEVEL_NAMES[r.id]}: {r.right} of {r.total} right{r.passed ? ', so you can skip it' : ''}</li>)}
          </ul>
          <p className="text-slate-300">
            This is a suggestion from a few questions and not a certificate. Skipped modules count as “not assessed”, stay open to read, and can be completed at any time.
          </p>
          <Primary onClick={() => go({ kind: 'discipline', id })}>Go to my path</Primary>
        </>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          <p className="text-slate-300">
            {step === 0 ? 'The check goes up level by level and stops where new things begin. ' : 'Passed. Here is the next level. '}
            Do not guess: “I do not know” brings you to the right place.
          </p>
          {level.questions.map((q: any, i: number) => (
            <fieldset key={q.id} className="space-y-2">
              <QuestionFields q={q} n={i + 1} value={answers[q.id] ?? ''} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} unsure />
            </fieldset>
          ))}
          <Problem text={error} />
          <div className="flex flex-wrap items-center gap-4">
            <Primary type="submit" disabled={open > 0}>Continue</Primary>
            <span className="text-sm text-slate-400">{open ? `${open} still open` : 'All answered'}</span>
          </div>
        </form>
      )}
    </div>
  );
};
