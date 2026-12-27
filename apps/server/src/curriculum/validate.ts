import { LEVELS, type Curriculum, type CurriculumResource } from '@devlaunch/shared';

/** Disciplines where wrong content can injure somebody need a named human reviewer before they count as complete. */
const REVIEW_REQUIRED = new Set([
  'electrical-engineering', 'electronics-engineering', 'mechanical-engineering', 'civil-engineering', 'mechatronics',
  'robotics', 'automation', 'aerospace-engineering', 'biomedical-engineering', 'chemical-engineering',
  'environmental-engineering', 'industrial-engineering',
]);

export interface KnownIds {
  tools: Set<string>;
  milestones: Set<string>;
}

/** Mistakes that must never ship. An empty list means that the content which exists is sound. */
export function validateCurriculum(c: Curriculum, resources: Map<string, CurriculumResource>, known: KnownIds): string[] {
  const errors: string[] = [];
  const fail = (where: string, what: string) => errors.push(`${c.fieldId} / ${where}: ${what}`);
  const ids = new Set<string>();
  const unique = (id: string, where: string) => {
    if (!/^[a-z0-9-]{3,60}$/.test(id)) fail(where, `invalid id "${id}"`);
    if (ids.has(id)) fail(where, `duplicate id "${id}"`);
    ids.add(id);
  };
  const order = c.levels.map((l) => LEVELS.indexOf(l.id));
  if (order.some((n, i) => n !== i)) fail('levels', 'levels must be in order, without gaps');

  const projectIds = new Set(c.levels.flatMap((l) => l.projects.map((p) => p.id)));
  const earlier = new Set<string>(); // modules that come before the current one: also rules out circles
  const sentences = new Map<string, string>();
  for (const level of c.levels) {
    if (!level.goal) fail(level.id, 'no goal');
    for (const m of level.modules) {
      unique(m.id, m.id);
      if (!m.objectives.length || !m.topics.length || !m.skills.length) fail(m.id, 'objectives, topics or skills are missing');
      if (!m.completion.length) fail(m.id, 'no completion criteria');
      if (!(m.hours > 0)) fail(m.id, 'no study time');
      const words = m.lesson.flatMap((s) => s.text).join(' ').split(/\s+/).length;
      if (words < (c.edition === 'compact' ? 100 : 150)) fail(m.id, `the lesson has only ${words} words`);
      if (!m.exercises.length || m.exercises.some((e) => !e.task || !e.check)) fail(m.id, 'exercises need a task and a check');
      m.exercises.forEach((e) => unique(e.id, m.id));
      if (!m.resources.length && c.edition !== 'compact') fail(m.id, 'no resources');
      for (const r of m.resources) if (!resources.has(r.id)) fail(m.id, `unknown resource "${r.id}"`);
      for (const t of m.toolIds) if (!known.tools.has(t)) fail(m.id, `unknown tool "${t}"`);
      for (const p of m.projectIds) if (!projectIds.has(p)) fail(m.id, `unknown project "${p}"`);
      for (const p of m.prerequisites) if (!earlier.has(p)) fail(m.id, `prerequisite "${p}" does not come earlier`);
      for (const old of m.replaces ?? []) {
        if (!known.milestones.has(old)) fail(m.id, `replaces unknown stage "${old}"`);
      }
      if (m.assessment.length < (c.edition === 'compact' ? 3 : 4)) fail(m.id, `an assessment needs at least ${c.edition === 'compact' ? 3 : 4} questions`);
      for (const q of m.assessment) {
        unique(q.id, m.id);
        if (!q.why) fail(q.id, 'no explanation');
        if (q.kind === 'choice' && (q.options.length < 3 || !q.options[q.answer] || new Set(q.options).size !== q.options.length)) {
          fail(q.id, 'needs 3 or more different options and a valid answer');
        }
        if (q.kind === 'number' && !(q.tolerance >= 0)) fail(q.id, 'needs a tolerance');
      }
      for (const text of [m.why, m.example, ...m.objectives]) {
        const plain = text.replaceAll(m.title, '').trim();
        const other = sentences.get(plain);
        if (other && other !== m.id) fail(m.id, `repeats a sentence of ${other}`);
        sentences.set(plain, m.id);
      }
      earlier.add(m.id);
    }
    for (const p of level.projects) {
      unique(p.id, p.id);
      if (p.steps.length < 5 || !p.deliverables.length || !p.mistakes.length) fail(p.id, 'steps, deliverables or mistakes are missing');
      if (!p.problem || !p.useCase || !p.materials || !p.portfolio || !p.interview || !p.documentation) fail(p.id, 'a description is missing');
      if (p.rubric.reduce((sum, r) => sum + r.weight, 0) !== 100) fail(p.id, 'the rubric does not add up to 100');
      for (const t of p.toolIds) if (!known.tools.has(t)) fail(p.id, `unknown tool "${t}"`);
    }
  }
  // Learners must not be able to pass by picking the longest option or always the same position
  const choices = c.levels.flatMap((l) => l.modules.flatMap((m) => m.assessment)).filter((q) => q.kind === 'choice');
  const share = (test: (q: (typeof choices)[number]) => boolean) => choices.filter(test).length / Math.max(1, choices.length);
  const longest = share((q) => q.options.every((o, i) => i === q.answer || o.length < q.options[q.answer].length));
  if (choices.length >= 20 && longest > 0.45) fail('assessments', `the longest option is right in ${Math.round(longest * 100)}% of the questions`);
  for (const position of [0, 1, 2]) {
    const same = share((q) => q.answer === position);
    if (choices.length >= 20 && same > 0.5) fail('assessments', `option ${position + 1} is right in ${Math.round(same * 100)}% of the questions`);
  }
  return errors;
}

export function validateResource(r: CurriculumResource): string[] {
  const errors: string[] = [];
  if (!/^https:\/\/\S+$/.test(r.url)) errors.push(`${r.id}: needs an https address`);
  if (!/^\d{4}-\d\d-\d\d$/.test(r.checkedOn)) errors.push(`${r.id}: no date checked`);
  if (!['page', 'source', 'listing'].includes(r.checkedVia ?? '')) errors.push(`${r.id}: does not say how it was checked`);
  if (r.checkedVia === 'source' && !r.source) errors.push(`${r.id}: names no source`);
  if (!r.title || !r.provider || !r.access || !r.certificate || !r.outcome || !r.prerequisites) errors.push(`${r.id}: details are missing`);
  return errors;
}

export const needsHumanReview = (fieldId: string) => REVIEW_REQUIRED.has(fieldId);

/** What a finished text must have. People's approvals are separate: see statusSteps in index.ts. */
export function openRequirements(c: Curriculum): string[] {
  const missing: string[] = [];
  for (const [i, id] of LEVELS.entries()) if (!c.levels[i]?.modules.length) missing.push(`${id} level`);
  const modules = c.levels.flatMap((l) => l.modules);
  const projects = c.levels.flatMap((l) => l.projects);
  const k = c.edition === 'compact' ? { proj: 2, q: 3, rub: 3, roles: 2, ready: 5, res: 3 } : { proj: 9, q: 4, rub: 4, roles: 5, ready: 6, res: 15 };
  if (modules.length < 18) missing.push(`modules (${modules.length} so far)`);
  if (projects.length < k.proj) missing.push(`projects (${projects.length} of ${k.proj})`);
  if (modules.some((m) => m.assessment.length < k.q || !m.exercises.length)) missing.push('an assessment and exercises in every module');
  if (modules.some((m) => !m.terms?.length || !m.bridge)) missing.push('terms and transitions');
  if (projects.some((p) => !p.expected || !p.requires?.length || p.rubric.length < k.rub)) missing.push('complete project descriptions');
  if (c.careers.length < k.roles || !c.career?.entryRoutes.length || !c.career.portfolio.length) missing.push('career guide');
  if (c.readiness.length < k.ready) missing.push('job readiness checklist');
  if (new Set(modules.flatMap((m) => m.resources.map((r) => r.id))).size < k.res) missing.push(`${k.res} resources`);
  return missing;
}
