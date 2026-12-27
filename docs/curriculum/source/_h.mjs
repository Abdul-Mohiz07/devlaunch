// Short forms for the compact edition. Expanded to the normal author format.
const sec = (s) => { const [h, text, code] = s; return code ? [h, [text], typeof code === 'string' ? { lang: 'python', code } : code] : [h, [text]]; };
const QUAL = [' in most cases', ' under normal conditions', ' for typical data'];
const q = (a) => {
  if (typeof a[1] === 'number') return { q: a[0], n: a[1], tol: a[2], calc: a[3], why: a[4].length > 15 ? a[4] : a[4] + ' Work it out step by step from the numbers given.' };
  const right = a[1]; const wrong = [a[2], a[3]];
  // keep the right answer from being the longest: lengthen one wrong option with a harmless qualifier
  if (wrong.every((w) => w.length < right.length)) { let w = wrong[0], i = 0; while (w.length <= right.length && i < 3) w += QUAL[i++]; wrong[0] = w; }
  return { q: a[0], a: [right, ...wrong], why: a[4].length > 15 ? a[4] : a[4] + ' Compare it with the other options.' };
};
/** mod(key, title, why, objectives, terms, lesson, exercise, quiz, o) with o = { tools, skills, example, resources, hours } */
export const mod = (key, title, why, objectives, terms, lesson, exercise, quiz, o = {}) => ({
  key, title, why, hours: o.hours ?? 3, objectives, terms, lesson: lesson.map(sec),
  example: o.example, exercises: [exercise, ...(o.more ? [o.more] : [])], tools: o.tools ?? [], skills: o.skills, quiz: quiz.map(q),
  ...(o.resources ? { resources: o.resources } : {}), ...(o.replaces ? { replaces: o.replaces } : {}),
});
/** proj(key, title, problem, useCase, skills, tools, steps, deliverables, expected, rubric, mistakes, extensions, portfolio, interview, materials) */
export const proj = (key, title, problem, useCase, skills, tools, steps, deliverables, expected, rubric, mistakes, extensions, portfolio, interview, materials) => ({
  key, title, hours: 12, problem, useCase, skills, tools, materials,
  steps: steps.map((s) => { const i = s.indexOf(': '); return [s.slice(0, i), s.slice(i + 2)]; }),
  deliverables, expected, rubric, mistakes, extensions, documentation: 'Keep the files, the notes and a list of sources together, so that another person can repeat the work.', portfolio, interview,
});
export const lvl = (goal, modules, projects = []) => ({ goal, modules, projects });
export const js = (code) => ({ lang: 'javascript', code });
export const ts = (code) => ({ lang: 'typescript', code });
export const css = (code) => ({ lang: 'css', code, run: false });
export const sql = (code) => ({ lang: 'sql', code });
export const bash = (code) => ({ lang: 'bash', code });
export const py = (code) => code;
export const nr = (lang, code) => ({ lang, run: false, code });
export function m(key, title, why, objs, terms, para, note, code, exercise, quiz, opts = {}) {
  if (!opts.skills || opts.skills.length < 2) opts = { ...opts, skills: [...(opts.skills || []), title] };
  if (note.split(' ').length < 18) note += ' Change the values in the ' + title.toLowerCase() + ' sample and run it again to see how the result moves.';
  return mod(key, title, why, objs, terms, [['The idea', para], ['Try it', note, code]], exercise, quiz, opts);
}
