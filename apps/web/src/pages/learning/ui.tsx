import React, { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';

export const LEVEL_NAMES: Record<string, string> = {
  orientation: 'Orientation', beginner: 'Beginner', foundation: 'Foundation', intermediate: 'Intermediate', advanced: 'Advanced', expert: 'Expert',
};
export const COST: Record<string, string> = {
  free: 'Free', free_audit: 'Free to audit', free_paid_certificate: 'Free, paid certificate', freemium: 'Partly free', paid: 'Paid', unverified: 'Cost not verified',
};
export const TYPES: Record<string, string> = {
  course: 'Course', video: 'Video', playlist: 'Video series', documentation: 'Documentation', interactive: 'Interactive', book: 'Book', paper: 'Paper', practice: 'Practice',
};

/** The seven states of a learning path. People take the last two steps. */
export const STATUS_TEXT: Record<string, string> = {
  not_started: 'Not started', in_preparation: 'In preparation', content_written: 'Content written', awaiting_human_review: 'Awaiting human review',
  awaiting_learner_trial: 'Awaiting learner trial', complete: 'Completed and approved',
};
const STEP_TEXT: Record<string, string> = {
  content_written: 'Content written', checks_passed: 'Automatic checks passed', human_review: 'Human review', learner_trial: 'Learner trial',
};
export const StatusSteps: React.FC<{ status: string; steps: any[] }> = ({ status, steps }) => (
  <details className="max-w-2xl rounded-lg border border-slate-700 p-3 text-sm">
    <summary className="cursor-pointer text-slate-200">Status of this path: <strong className={status === 'complete' ? 'text-emerald-300' : 'text-amber-200'}>{STATUS_TEXT[status]}</strong></summary>
    <ol className="mt-3 space-y-2">
      {steps.filter((s) => s.needed).map((s) => (
        <li key={s.step} className="grid grid-cols-[6.5rem_1fr] gap-x-3">
          <span className={s.done ? 'text-emerald-300' : 'text-amber-200'}>{s.done ? 'Done' : 'Open'}</span>
          <span className="text-slate-300"><strong className="font-medium text-slate-100">{STEP_TEXT[s.step]}.</strong> {s.note}</span>
        </li>
      ))}
    </ol>
  </details>
);

const LANGUAGES: Record<string, string> = {
  python: 'Python', javascript: 'JavaScript', typescript: 'TypeScript', c: 'C', cpp: 'C++', java: 'Java', go: 'Go', rust: 'Rust', bash: 'Shell', sql: 'SQL', verilog: 'Verilog',
  octave: 'Octave', spice: 'SPICE', solidity: 'Solidity', jsx: 'React (JSX)', tsx: 'React (TSX)', css: 'CSS', html: 'HTML', json: 'JSON', yaml: 'YAML', kotlin: 'Kotlin', swift: 'Swift',
  dart: 'Dart', gdscript: 'GDScript', dockerfile: 'Dockerfile', hcl: 'Terraform', powershell: 'PowerShell', text: 'Text', xml: 'XML', csharp: 'C#', assembly: 'Assembly', glsl: 'GLSL', nginx: 'nginx', ini: 'Configuration', dax: 'DAX', st: 'Structured text',
};
export const languageName = (lang?: string) => LANGUAGES[lang ?? 'python'] ?? lang ?? 'Code';

const TOOL_TEXT: Record<string, string> = { installed: 'installed', missing: 'not found', not_scanned: 'not checked yet', web: 'runs in the browser' };
/** The programs of a lesson or project with their state on this computer, and the way to get what is missing */
export const ToolCheck: React.FC<{ tools: any[]; other?: string[]; fieldId?: string; onNavigate: (s: any, keepView?: boolean, fieldId?: string) => void; onError: (text: string) => void }> = ({ tools, other, fieldId, onNavigate, onError }) => {
  if (!tools.length && !other?.length) return null;
  const missing = tools.filter((t) => t.state === 'missing' || t.state === 'not_scanned');
  return (
    <section aria-label="Software for this lesson" className="space-y-3 rounded-lg border border-slate-800 p-4 text-sm">
      {tools.length > 0 && (
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {tools.map((t) => (
            <li key={t.id} className="text-slate-200">
              {t.name}:{' '}
              <span className={t.state === 'installed' || t.state === 'web' ? 'text-emerald-300' : 'text-amber-300'}>
                {TOOL_TEXT[t.state]}{t.state === 'installed' && t.version ? `, version ${t.version}` : ''}
              </span>
            </li>
          ))}
        </ul>
      )}
      {other && other.length > 0 && <p className="text-slate-300">Also useful, but not installed by DevLaunch: {other.join(', ')}.</p>}
      {tools.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {missing.length > 0 && (
            <Secondary onClick={() => api.queueInstall(missing.map((t) => t.id)).then((r) => (r.jobs.length ? onNavigate('installer') : onError(r.skipped.map((x) => x.message).join(' ') || 'Nothing to install.')), (e: Error) => onError(e.message))}>Prepare installation</Secondary>
          )}
          <Secondary onClick={() => onNavigate('doctor')}>Check my computer</Secondary>
          <Secondary onClick={() => onNavigate('toolkits', false, fieldId)}>See the tools</Secondary>
          <Secondary onClick={() => onNavigate('environments', false, fieldId)}>Set up an environment</Secondary>
        </div>
      )}
    </section>
  );
};

export type View = { kind: 'home' } | { kind: 'discipline'; id: string } | { kind: 'module'; id: string } | { kind: 'project'; id: string }
  | { kind: 'placement'; id: string } | { kind: 'library' } | { kind: 'saved' } | { kind: 'history' };
export type Go = (view: View) => void;

export const Primary: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...props }) => (
  <button type="button" {...props} className={`px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60 ${className}`} />
);
export const Secondary: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...props }) => (
  <button type="button" {...props} className={`px-3 py-1.5 rounded-lg text-sm border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-60 ${className}`} />
);
export const LinkButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...props }) => (
  <button type="button" {...props} className={`text-left text-cyan-300 hover:underline ${className}`} />
);

export const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-3 border-t border-slate-800 pt-6">
    <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
    {children}
  </section>
);

export const Bullets: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="list-disc pl-5 space-y-1 text-slate-300">
    {items.map((x) => (
      <li key={x}>{x}</li>
    ))}
  </ul>
);

export const Problem: React.FC<{ text: string | null }> = ({ text }) =>
  text ? (
    <p role="alert" className="p-3 rounded-lg border border-red-500/40 text-sm text-red-300">
      {text}
    </p>
  ) : null;

export const Code: React.FC<{ label: string; children: string }> = ({ label, children }) => (
  <figure>
    <figcaption className="text-xs text-slate-400 mb-1">{label}</figcaption>
    {/* Long lines scroll, so the block must be reachable with the keyboard */}
    {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
    <pre tabIndex={0} aria-label={label} className="p-3 rounded-lg bg-black/50 border border-slate-800 overflow-x-auto text-sm text-slate-100 whitespace-pre">
      {children}
    </pre>
  </figure>
);

/** The four parts of the Learning Center that do not belong to one discipline */
export const Tabs: React.FC<{ current: View['kind']; go: Go }> = ({ current, go }) => (
  <nav aria-label="Learning Center" className="flex flex-wrap gap-x-6 gap-y-2 border-b border-slate-800">
    {([['home', 'My learning'], ['library', 'Courses and books'], ['saved', 'Saved'], ['history', 'History']] as const).map(([kind, label]) => (
      <button
        key={kind} type="button" aria-current={current === kind ? 'page' : undefined} onClick={() => go({ kind })}
        className={`-mb-px pb-2 text-sm border-b-2 ${current === kind ? 'border-cyan-400 text-slate-100' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
      >
        {label}
      </button>
    ))}
  </nav>
);

export const SaveButton: React.FC<{ type: 'module' | 'project' | 'course'; id: string; saved: boolean; title: string; onChange?: (saved: boolean) => void }> = ({ type, id, saved, title, onChange }) => {
  const [on, setOn] = useState(saved);
  const [failed, setFailed] = useState(false);
  const text = failed ? 'Not saved, try again:' : on ? 'Saved' : 'Save';
  return (
    <button
      type="button" aria-label={`${text} ${title}`} title={on ? 'Remove from your saved items' : 'Add to your saved items'}
      onClick={() => api.toggleBookmark(type, id).then((r) => { setOn(r.bookmarked); setFailed(false); onChange?.(r.bookmarked); }, () => setFailed(true))}
      className={`shrink-0 text-sm underline-offset-4 hover:underline ${on ? 'text-amber-300' : 'text-slate-400'}`}
    >
      {text}
    </button>
  );
};

/** One question, with radio buttons or a number field. Used by assessments and the placement check. */
export const QuestionFields: React.FC<{ q: any; n: number; value: string; onChange: (value: string) => void; unsure?: boolean }> = ({ q, n, value, onChange, unsure }) => (
  <>
    <legend className="font-medium text-slate-100">{n}. {q.prompt}</legend>
    {q.code && <Code label={`Code for question ${n}`}>{q.code}</Code>}
    {q.kind === 'choice' ? (
      q.options.map((o: string, i: number) => (
        <label key={o} className="flex gap-3 text-slate-300">
          <input type="radio" name={q.id} value={i} checked={value === String(i)} onChange={() => onChange(String(i))} />
          {o}
        </label>
      ))
    ) : (
      <label className="flex items-center gap-2 text-slate-300">
        Your answer
        <input inputMode="decimal" value={value === UNSURE ? '' : value} onChange={(e) => onChange(e.target.value)} className="w-32 px-2 py-1 rounded bg-[#060913] border border-slate-700 text-slate-100" />
        {q.unit}
      </label>
    )}
    {unsure && (
      <label className="flex gap-3 text-slate-400">
        <input type="checkbox" checked={value === UNSURE} onChange={(e) => onChange(e.target.checked ? UNSURE : '')} />
        I do not know
      </label>
    )}
  </>
);
export const UNSURE = 'unsure';

export const EvidenceMark: React.FC<{ completed: boolean; evidence: string; score: number | null; opened?: boolean }> = ({ completed, evidence, score, opened }) => {
  const text = completed
    ? `Completed, check ${score}%`
    : evidence === 'assessed'
      ? `Check passed with ${score}%, steps open`
      : evidence === 'earlier'
        ? 'Completed earlier, not assessed'
        : evidence === 'started'
          ? (opened ? 'Opened' : 'In progress')
          : 'Not started';
  return <span className={`text-sm shrink-0 ${completed ? 'text-emerald-300' : evidence === 'none' ? 'text-slate-400' : 'text-amber-300'}`}>{text}</span>;
};

/** One line about the learning path of a field, for the pages outside the Learning Center */
export const LearningPathLine: React.FC<{ fieldId: string; onOpen: (view: View) => void }> = ({ fieldId, onOpen }) => {
  const [d, setD] = useState<any>(null);
  useEffect(() => {
    let current = true;
    api.learning.catalogue().then((r) => current && setD(r.disciplines.find((x) => x.id === fieldId) ?? null), () => undefined);
    return () => {
      current = false;
    };
  }, [fieldId]);
  if (!d) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300">
      <span>
        Learning path: {d.modules ? `${d.modules} modules and ${d.projects} projects, about ${d.hours} hours. ${d.modulesDone ? `You have completed ${d.modulesDone}. ` : ''}` : ''}
        {STATUS_TEXT[d.status]}.
      </span>
      <Secondary onClick={() => onOpen({ kind: 'discipline', id: fieldId })}>Open learning path</Secondary>
    </p>
  );
};

/** What the next lesson needs, for the pages that look after the computer */
export const NextLessonTools: React.FC<{ onOpen: (view: View) => void }> = ({ onOpen }) => {
  const [next, setNext] = useState<any>(null);
  useEffect(() => {
    let current = true;
    api.learning.overview().then(async (o) => {
      const journey = o.journeys.find((j: any) => j.status === 'active' && j.primary && j.next) ?? o.journeys.find((j: any) => j.status === 'active' && j.next);
      if (!journey) return;
      const project = /-p\d-/.test(journey.next.moduleId);
      const item = await (project ? api.learning.project(journey.next.moduleId) : api.learning.module(journey.next.moduleId));
      if (current) setNext({ ...item, project, fieldName: journey.fieldName });
    }).catch(() => undefined); // an extra hint: the page works without it
    return () => {
      current = false;
    };
  }, []);
  if (!next || !next.tools.length) return null;
  return (
    <section aria-label="Your next lesson" className="p-4 rounded-xl border border-slate-800 text-sm text-slate-300 space-y-2">
      <p>
        Your next step in {next.fieldName} is <LinkButton onClick={() => onOpen({ kind: next.project ? 'project' : 'module', id: next.id })}>{next.title}</LinkButton>. It uses:
      </p>
      <ul className="flex flex-wrap gap-x-6">
        {next.tools.map((t: any) => (
          <li key={t.id}>{t.name}: <span className={t.state === 'installed' || t.state === 'web' ? 'text-emerald-300' : 'text-amber-300'}>{TOOL_TEXT[t.state]}</span></li>
        ))}
      </ul>
    </section>
  );
};

/** Says honestly which edition a path is. Quiet on purpose: it informs, it does not warn. The numbers come from the data, not from this text. */
export const EditionNote: React.FC<{ edition?: string; compact?: boolean; disciplines?: Array<{ name: string; edition: string | null }> }> = ({ edition, compact, disciplines }) => {
  if (compact) {
    const written = (disciplines ?? []).filter((d) => d.edition);
    const full = written.filter((d) => d.edition === 'full').map((d) => d.name);
    if (!written.length) return null;
    return (
      <p className="max-w-[40em] text-sm text-slate-400">
        <strong className="font-medium text-slate-200">Two editions.</strong> {full.length} of the {written.length} paths have the full-depth edition with longer lessons, more questions and more projects: {full.join(', ')}. The other {written.length - full.length} are a compact edition: six levels with shorter lessons, exercises, three or more questions per module, projects and resources. They are useful as they are, and more depth will arrive in later updates.
      </p>
    );
  }
  const full = edition === 'full';
  return (
    <aside aria-label="About this edition" className="max-w-2xl rounded-lg border border-slate-700 bg-slate-800/40 p-3 text-sm text-slate-300">
      <strong className="font-medium text-slate-100">{full ? 'Full-depth edition.' : 'Compact edition.'}</strong>{' '}
      {full
        ? 'This is one of the most detailed paths in DevLaunch, with longer lessons, more questions, many projects and extensive resources.'
        : 'This path has six levels with shorter lessons, exercises, three or more questions per module, at least two projects and resources. It is useful as it is, and more depth will arrive in later updates. The full-depth edition exists for a few paths only.'}
    </aside>
  );
};

/**
 * A progress bar with its number in words. The percentage comes from the server (learningProgress.ts): 0 means nothing
 * done and 100 means everything done, so the bar never looks finished when it is not.
 */
export const ProgressBar: React.FC<{ percent: number; label: string; detail?: string; hideLabel?: boolean; size?: 'sm' | 'md' }> = ({ percent, label, detail, hideLabel, size = 'md' }) => {
  const value = Math.max(0, Math.min(100, Math.floor(percent)));
  return (
    <div className="space-y-1">
      {/* The bar itself carries the name, number and detail for screen readers; the visible text is for the eye only */}
      <div aria-hidden="true" className={`flex flex-wrap items-baseline justify-between gap-x-3 ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
        <span className={hideLabel ? 'sr-only' : 'text-slate-300'}>{label}</span>
        <span className={value === 100 ? 'font-medium text-emerald-300' : 'text-slate-200'}>{value}%</span>
      </div>
      <div
        role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={`${value}%${detail ? `, ${detail}` : ''}`}
        className={`${size === 'sm' ? 'h-1.5' : 'h-2'} w-full overflow-hidden rounded-full bg-slate-800`}
      >
        <div className={`h-full rounded-full ${value === 100 ? 'bg-emerald-400' : 'bg-cyan-400'}`} style={{ width: `${value}%` }} />
      </div>
      {detail && <p aria-hidden="true" className={`${size === 'sm' ? 'text-xs' : 'text-sm'} text-slate-400`}>{detail}</p>}
    </div>
  );
};

export const STATE_TEXT: Record<string, string> = { not_started: 'Not started', in_progress: 'In progress', completed: 'Completed' };
export const NEXT_STEP_TEXT: Record<string, string> = {
  lesson: 'read the lesson', resource: 'look at the resources', exercise: 'do the exercises', assessment: 'pass the check', project: 'score a project',
};

/** How a step was done. "Already known" looks different from "worked through" on purpose: it is a different reason. */
export const ReasonMark: React.FC<{ reason: 'completed' | 'already_know'; carriedOver?: boolean; at?: string }> = ({ reason, carriedOver, at }) => (
  <span className={`inline-flex items-center gap-1.5 text-sm ${reason === 'completed' ? 'text-emerald-300' : 'text-sky-300'}`}>
    <span aria-hidden="true">{reason === 'completed' ? '✓' : '↷'}</span>
    <span>
      {reason === 'completed' ? (carriedOver ? 'Counted from your earlier completion' : 'Marked as completed') : 'Skipped: you already know this'}
      {at && !carriedOver && <span className="text-slate-400">, {new Date(at).toLocaleDateString()}</span>}
    </span>
  </span>
);

/**
 * The two learner-controlled choices for the lesson text and for each external resource. The learner does not have
 * to open a link first. The choice can be taken back.
 */
export const StepChoice: React.FC<{ mark: { reason: 'completed' | 'already_know'; carriedOver?: boolean; markedAt?: string } | null; what: string; onMark: (reason: 'completed' | 'already_know' | null) => Promise<unknown> }> = ({ mark, what, onMark }) => {
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const run = (reason: 'completed' | 'already_know' | null) => {
    setBusy(true);
    moved.current = true;
    onMark(reason).catch(() => undefined).finally(() => setBusy(false)); // the caller shows its own error
  };
  // The buttons are replaced when the mark changes: keep keyboard focus here instead of losing it to the page
  const state = mark?.reason ?? 'none';
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    box.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus();
  }, [state]);
  if (mark) {
    return (
      <div ref={box} className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <ReasonMark reason={mark.reason} carriedOver={mark.carriedOver} at={mark.markedAt} />
        <LinkButton disabled={busy} className="text-sm" aria-label={`Undo: ${what}`} onClick={() => run(null)}>Undo</LinkButton>
      </div>
    );
  }
  return (
    <div ref={box} className="flex flex-wrap gap-2" role="group" aria-label={`Progress for ${what}`}>
      <Secondary disabled={busy} aria-label={`Mark as completed: ${what}`} onClick={() => run('completed')}>Mark as completed</Secondary>
      <Secondary disabled={busy} aria-label={`I already know this: ${what}`} onClick={() => run('already_know')}>I already know this</Secondary>
    </div>
  );
};

/** Minutes in words, for the time that DevLaunch measured while a lesson was open and in use */
export const minutesText = (minutes: number) => (minutes < 1 ? 'less than a minute' : minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`);
