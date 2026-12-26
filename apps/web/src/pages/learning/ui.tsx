import React, { useState } from 'react';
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

export const EvidenceMark: React.FC<{ completed: boolean; evidence: string; score: number | null }> = ({ completed, evidence, score }) => {
  const text = completed
    ? `Completed, ${score}%`
    : evidence === 'assessed'
      ? `Assessment ${score}%, exercises open`
      : evidence === 'earlier'
        ? 'Completed earlier, not assessed'
        : evidence === 'started'
          ? 'In progress'
          : 'Not started';
  return <span className={`text-sm shrink-0 ${completed ? 'text-emerald-300' : evidence === 'none' ? 'text-slate-400' : 'text-amber-300'}`}>{text}</span>;
};
