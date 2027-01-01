import React, { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
import type { NavSection } from '../../components/Layout';
import { ResourceItem } from './DisciplineView';
import {
  Bullets, Code, EvidenceMark, LEVEL_NAMES, LinkButton, NEXT_STEP_TEXT, Primary, Problem, ProgressBar, QuestionFields, SaveButton, Secondary, Section, StepChoice, ToolCheck,
  languageName, minutesText, type Go,
} from './ui';

/**
 * Tells the server that this lesson is open, then how long it was visible and in use: only while the window has focus
 * and the learner did something (scroll, key, pointer) in the last two minutes. Reported about once a minute and when
 * the lesson is left, so that closing the app loses at most a minute.
 */
export function useLessonTime(id: string) {
  useEffect(() => {
    let active = 0;
    let lastInput = Date.now();
    const send = (seconds: number) => api.learning.visit(id, seconds).catch(() => undefined); // a hint only: the lesson works without it
    void send(0);
    const input = () => { lastInput = Date.now(); };
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart'] as const;
    for (const e of events) window.addEventListener(e, input, { passive: true });
    const tick = window.setInterval(() => {
      if (document.visibilityState === 'visible' && document.hasFocus() && Date.now() - lastInput < 120_000) active += 5;
    }, 5000);
    const flush = () => {
      if (active <= 0) return;
      const seconds = active;
      active = 0;
      void send(seconds);
    };
    const report = window.setInterval(flush, 60_000);
    const hidden = () => document.visibilityState === 'hidden' && flush();
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', flush);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(report);
      for (const e of events) window.removeEventListener(e, input);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [id]);
}

/** What is done in this lesson and what is still open, one line for each kind of step */
const StepList: React.FC<{ b: any }> = ({ b }) => {
  const line = (done: boolean, text: string, key: string) => (
    <li key={key} className="flex gap-2">
      <span aria-hidden="true" className={done ? 'text-emerald-300' : 'text-slate-500'}>{done ? '✓' : '○'}</span>
      <span className={done ? 'text-slate-200' : 'text-slate-400'}>{text}</span>
    </li>
  );
  const r = b.resources;
  const known = r.alreadyKnow ? `, ${r.alreadyKnow} of them already known` : '';
  return (
    <ul aria-label="Steps of this lesson" className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
      {b.lesson.exists && line(Boolean(b.lesson.mark), b.lesson.mark ? (b.lesson.mark.reason === 'already_know' ? 'Lesson: already known' : 'Lesson: read') : 'Lesson: not marked yet', 'lesson')}
      {r.total > 0 && line(r.completed + r.alreadyKnow === r.total, `Resources: ${r.completed + r.alreadyKnow} of ${r.total} done${known}`, 'resources')}
      {b.exercises.total > 0 && line(b.exercises.done === b.exercises.total, `Exercises: ${b.exercises.done} of ${b.exercises.total} done`, 'exercises')}
      {b.quiz.exists && line(b.quiz.passed, b.quiz.passed ? `Check: passed with ${b.quiz.bestScore}%` : b.quiz.attempts ? `Check: best ${b.quiz.bestScore}%, 70% needed` : 'Check: not taken yet', 'quiz')}
    </ul>
  );
};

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
  useLessonTime(id);
  const progressRef = useRef<HTMLElement>(null);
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
  const b = m.progress.breakdown;
  // Every mark is announced with the new count, because the buttons that were pressed disappear
  const mark = async (marks: Array<{ item: 'lesson' | 'resource'; resourceId?: string; reason: 'completed' | 'already_know' | null }>, what: string) => {
    try {
      setError(null);
      const next = await api.learning.markSteps(id, marks);
      setM(next);
      const s = next.progress.breakdown.steps;
      const reason = marks[0].reason;
      const after = next.progress.completed ? ' The lesson is complete.' : next.progress.breakdown.nextStep ? ` Next: ${NEXT_STEP_TEXT[next.progress.breakdown.nextStep]}.` : '';
      setMessage(`${what} ${reason === null ? 'unmarked' : reason === 'completed' ? 'marked as completed' : 'marked as already known'}. ${s.done} of ${s.total} steps done.${after}`);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const unmarked = [
    ...(b.lesson.exists && !b.lesson.mark ? [{ item: 'lesson' as const, reason: 'already_know' as const }] : []),
    ...m.resources.filter((r: any) => !b.resources.marks[r.id]).map((r: any) => ({ item: 'resource' as const, resourceId: r.id, reason: 'already_know' as const })),
  ];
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
          <EvidenceMark completed={m.progress.completed} evidence={m.progress.evidence} score={m.progress.bestScore} opened={m.progress.breakdown.steps.done === 0} />
          <SaveButton type="module" id={id} saved={m.bookmarked} title={m.title} />
        </p>
        {b.countable && (
          <section ref={progressRef} tabIndex={-1} aria-label="Your progress in this lesson" className="space-y-3 rounded-lg border border-slate-800 p-4 focus:outline-none">
            <ProgressBar
              percent={b.percent} label="Your progress in this lesson"
              detail={`${b.steps.done} of ${b.steps.total} steps done${m.progress.activeSeconds >= 60 ? `. Time on this lesson: ${minutesText(Math.round(m.progress.activeSeconds / 60))}` : ''}`}
            />
            <StepList b={b} />
            {!m.progress.completed && unmarked.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
                <Secondary onClick={() => void mark(unmarked, 'The lesson and its resources').then(() => progressRef.current?.focus())}>
                  I already know this topic
                </Secondary>
                <span>Skips the reading and the resources. The exercises and the check still count.</span>
              </div>
            )}
          </section>
        )}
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

      <ToolCheck fieldId={m.fieldId} tools={m.tools} other={m.otherTools} onNavigate={onNavigate} onError={setError} />

      <Section title="Words you will meet">
        <dl className="space-y-1.5">
          {m.terms.map((t: any) => (
            <div key={t.term}><dt className="inline font-medium text-slate-100">{t.term}: </dt><dd className="inline text-slate-300">{t.meaning}</dd></div>
          ))}
        </dl>
      </Section>

      {m.lesson.map((s: any) => (
        <section key={s.heading} className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-100">{s.heading}</h2>
          {s.text.map((p: string) => <p key={p}>{p}</p>)}
          {s.code && <Code label={languageName(s.lang)}>{s.code}</Code>}
          {s.output && <Code label="This prints">{s.output}</Code>}
        </section>
      ))}
      <p className="border-l-2 border-cyan-400 pl-4 text-slate-300"><strong className="text-slate-100">In real life: </strong>{m.example}</p>
      {b.lesson.exists && (
        <div className="rounded-lg border border-slate-800 p-3 space-y-2">
          <p className="text-sm text-slate-300">{b.lesson.mark ? 'The lesson text:' : 'Finished the lesson text above, or knew it already?'}</p>
          <StepChoice mark={b.lesson.mark} what="the lesson text" onMark={(reason) => mark([{ item: 'lesson', reason }], 'The lesson text')} />
        </div>
      )}

      {m.resources.length > 0 && (
        <Section title="Learn more">
          <p className="text-sm text-slate-400">Mark each one when you have worked through it, or when you already know its topic. You do not have to open it first.</p>
          <ul className="divide-y divide-slate-800">
            {m.resources.map((r: any) => (
              <ResourceItem
                key={r.id} r={r}
                step={<StepChoice mark={b.resources.marks[r.id] ?? null} what={r.title} onMark={(reason) => mark([{ item: 'resource', resourceId: r.id, reason }], r.title)} />}
              />
            ))}
          </ul>
        </Section>
      )}

      <Section title="Practise">
        <p className="text-slate-300">Do these on your own computer, compare your result, then tick them.</p>
        <ul className="space-y-4">
          {m.exercises.map((e: any) => (
            <li key={e.id}>
              <label className="flex gap-3">
                <input type="checkbox" className="mt-1.5" checked={m.progress.exercises.includes(e.id)} onChange={() => toggle(e.id)} />
                <span className="max-w-[40em]">{e.task}</span>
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
        <p className="text-slate-300">{m.bridge}</p>
        <p className="text-sm text-slate-400">This module is complete when: {m.completion.join('; ')}.</p>
        <p className="text-sm text-slate-400">
          DevLaunch counts it as completed when every step is done: the lesson text and each resource are marked as completed or as already known, every exercise is ticked, and the check is passed with 70% or more.
        </p>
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
              <QuestionFields q={q} n={i + 1} value={answers[q.id] ?? ''} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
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
