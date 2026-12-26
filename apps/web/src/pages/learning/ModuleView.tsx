import React, { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import type { NavSection } from '../../components/Layout';
import { ResourceItem } from './DisciplineView';
import { Bullets, Code, EvidenceMark, LEVEL_NAMES, LinkButton, Primary, Problem, Secondary, Section, type Go } from './ui';

interface Props {
  id: string;
  fieldName: (id: string) => string;
  go: Go;
  onNavigate: (s: NavSection) => void;
}

export const ModuleView: React.FC<Props> = ({ id, fieldName, go, onNavigate }) => {
  const [m, setM] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  useEffect(() => {
    api.learning.module(id).then(setM, (e: Error) => setError(e.message));
  }, []);
  const save = async (work: Promise<any>, done?: string) => {
    try {
      setError(null);
      const next = await work;
      if (next?.id) setM(next);
      if (done) setMessage(done);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (!m) return error ? <Problem text={error} /> : <p role="status" className="text-slate-400">Loading the lesson…</p>;
  const toggle = (exercise: string) => {
    const done: string[] = m.progress.exercises;
    void save(api.learning.updateModule(id, { exercises: done.includes(exercise) ? done.filter((x) => x !== exercise) : [...done, exercise] }));
  };

  return (
    <article className="max-w-3xl space-y-8 text-slate-200 leading-relaxed">
      <header className="space-y-3">
        <LinkButton onClick={() => go({ kind: 'discipline', id: m.fieldId })}>← {fieldName(m.fieldId)}, {LEVEL_NAMES[m.level]} level</LinkButton>
        <h1 className="text-3xl font-semibold text-slate-100">{m.title}</h1>
        <p className="text-lg text-slate-300">{m.why}</p>
        <p className="flex flex-wrap gap-x-4 text-sm text-slate-400">
          <span>About {m.hours} hours</span>
          <EvidenceMark completed={m.progress.completed} evidence={m.progress.evidence} score={m.progress.bestScore} />
        </p>
        {m.missingPrerequisites.length > 0 && (
          <p className="p-3 rounded-lg border border-amber-500/40 text-sm text-amber-200">
            This lesson builds on{' '}
            {m.missingPrerequisites.map((p: any, i: number) => (
              <React.Fragment key={p.id}>
                {i > 0 && ', '}
                <LinkButton onClick={() => go({ kind: 'module', id: p.id })}>{p.title}</LinkButton>
              </React.Fragment>
            ))}
            . You can read it now and come back later.
          </p>
        )}
        <Problem text={error} />
        <p role="status" className="text-sm text-emerald-300">{message}</p>
      </header>

      <Section title="What you will be able to do"><Bullets items={m.objectives} /></Section>

      {m.toolIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
          <span>You need: {m.toolIds.join(', ')}.</span>
          <Secondary onClick={() => onNavigate('toolkits')}>See the tools</Secondary>
          <Secondary
            onClick={async () => {
              try {
                await api.queueInstall(m.toolIds);
                onNavigate('installer');
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            Prepare installation
          </Secondary>
          <Secondary onClick={() => onNavigate('doctor')}>Check my computer</Secondary>
        </div>
      )}

      {m.lesson.map((s: any) => (
        <section key={s.heading} className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-100">{s.heading}</h2>
          {s.text.map((p: string) => <p key={p}>{p}</p>)}
          {s.code && <Code label="Python">{s.code}</Code>}
          {s.output && <Code label="This prints">{s.output}</Code>}
        </section>
      ))}
      <p className="border-l-2 border-cyan-400 pl-4 text-slate-300"><strong className="text-slate-100">In real life: </strong>{m.example}</p>

      <Section title="Learn more"><ul className="divide-y divide-slate-800">{m.resources.map((r: any) => <ResourceItem key={r.id} r={r} />)}</ul></Section>

      <Section title="Practise">
        <p className="text-slate-300">Do these on your own computer, compare your result, then tick them.</p>
        <ul className="space-y-4">
          {m.exercises.map((e: any) => (
            <li key={e.id}>
              <label className="flex gap-3">
                <input type="checkbox" className="mt-1.5" checked={m.progress.exercises.includes(e.id)} onChange={() => toggle(e.id)} />
                <span>{e.task}</span>
              </label>
              <p className="pl-7 text-sm text-slate-400">You are right if: {e.check}</p>
              {e.hint && <details className="pl-7 text-sm text-slate-400"><summary className="cursor-pointer text-cyan-300">Hint</summary>{e.hint}</details>}
            </li>
          ))}
        </ul>
      </Section>

      <Assessment module={m} onDone={() => save(api.learning.module(id))} />

      <Section title="Your notes and study time">
        <textarea
          aria-label="Notes for this module" defaultValue={m.progress.notes} rows={3} maxLength={4000}
          onBlur={(e) => e.target.value !== m.progress.notes && save(api.learning.updateModule(id, { notes: e.target.value }), 'Notes saved.')}
          className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
        />
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
          I studied for
          {[15, 30, 60, 90].map((n) => (
            <Secondary key={n} aria-label={`${n} min of study: record`} onClick={() => save(api.learning.study(id, n), `${n} minutes recorded.`)}>{n} min</Secondary>
          ))}
        </div>
      </Section>

      <Section title="Then">
        {m.projects.map((p: any) => <p key={p.id}>Use it in a project: <LinkButton onClick={() => go({ kind: 'project', id: p.id })}>{p.title}</LinkButton></p>)}
        <p className="text-sm text-slate-400">This module is complete when: {m.completion.join('; ')}.</p>
        {m.nextModule ? <Primary onClick={() => go({ kind: 'module', id: m.nextModule.id })}>Next: {m.nextModule.title}</Primary> : <p className="text-slate-300">This is the last module that is ready so far.</p>}
      </Section>
    </article>
  );
};

const Assessment: React.FC<{ module: any; onDone: () => void }> = ({ module: m, onDone }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLParagraphElement>(null);
  const answered = m.assessment.filter((q: any) => (answers[q.id] ?? '') !== '').length;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      setResult(await api.learning.submit(m.id, answers));
      onDone();
      setTimeout(() => resultRef.current?.focus(), 0);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <Section title="Check your understanding">
      <p className="text-slate-300">
        You need 70%. You can repeat it as often as you like, and your best result counts.
        {m.progress.attempts > 0 && ` Best so far: ${m.progress.bestScore}%.`}
      </p>
      {result && (
        <p ref={resultRef} tabIndex={-1} className={`p-3 rounded-lg border ${result.passed ? 'border-emerald-500/50 text-emerald-200' : 'border-amber-500/50 text-amber-200'}`}>
          {result.score}%. {result.passed ? (result.completed ? 'Passed, and the module is complete.' : 'Passed. Finish the exercises to complete the module.') : 'Not yet. Read the explanations below, go back to the lesson, and try again.'}
        </p>
      )}
      <form onSubmit={submit} className="space-y-6">
        {m.assessment.map((q: any, i: number) => {
          const r = result?.results.find((x: any) => x.id === q.id);
          return (
            <fieldset key={q.id} disabled={Boolean(result)} className="space-y-2">
              <legend className="font-medium text-slate-100">{i + 1}. {q.prompt}</legend>
              {q.code && <Code label={`Code for question ${i + 1}`}>{q.code}</Code>}
              {q.kind === 'choice' ? (
                q.options.map((o: string, n: number) => (
                  <label key={o} className="flex gap-3 text-slate-300">
                    <input type="radio" name={q.id} value={n} checked={answers[q.id] === String(n)} onChange={() => setAnswers({ ...answers, [q.id]: String(n) })} />
                    {o}
                  </label>
                ))
              ) : (
                <label className="flex items-center gap-2 text-slate-300">
                  Your answer
                  <input inputMode="decimal" value={answers[q.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} className="w-32 px-2 py-1 rounded bg-[#060913] border border-slate-700 text-slate-100" />
                  {q.unit}
                </label>
              )}
              {r && (
                <p className={`text-sm ${r.correct ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {r.correct ? 'Correct. ' : `Not correct. The answer is: ${r.answer}. `}{r.why}
                </p>
              )}
            </fieldset>
          );
        })}
        <Problem text={error} />
        {result ? (
          <Secondary onClick={() => { setResult(null); setAnswers({}); }}>Try again</Secondary>
        ) : (
          <div className="flex items-center gap-4">
            <Primary type="submit" disabled={answered < m.assessment.length}>Check my answers</Primary>
            <span className="text-sm text-slate-400">{answered} of {m.assessment.length} answered</span>
          </div>
        )}
      </form>
    </Section>
  );
};
