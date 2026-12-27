import fs from 'node:fs';
import type { Curriculum, CurriculumModule, CurriculumProject, DisciplineStatus } from '@devlaunch/shared';
import { dataScience } from './data-science/index.js';
import { needsHumanReview, openRequirements } from './validate.js';

/** Data Science was written as code; every other discipline is a data file made by content-tools/compile.mjs. */
const folder = new URL('./content/', import.meta.url);
const files = fs.readdirSync(folder).filter((f) => f.endsWith('.json') && f !== 'resources.json').sort();
export const CURRICULA = new Map<string, Curriculum>(
  [dataScience, ...files.map((f) => JSON.parse(fs.readFileSync(new URL(f, folder), 'utf8')) as Curriculum)].map((c) => [c.fieldId, c])
);

export interface StatusStep { step: 'content_written' | 'checks_passed' | 'human_review' | 'learner_trial'; done: boolean; needed: boolean; note: string }

/** The way from nothing to approved. People take the last two steps; the app never does it for them. */
export function statusSteps(fieldId: string): StatusStep[] {
  const c = CURRICULA.get(fieldId);
  const open = c ? openRequirements(c) : [];
  const written = Boolean(c) && c!.levels.length === 6 && c!.levels.every((l) => l.modules.length);
  return [
    { step: 'content_written', needed: true, done: written, note: written ? 'All six levels are written.' : 'Not all levels are written.' },
    { step: 'checks_passed', needed: true, done: written && open.length === 0, note: open.length ? `Still missing: ${open.join(', ')}.` : written ? (c!.edition === 'compact' ? 'Passed the checks for a compact first edition: shorter lessons, three questions per module, two projects. Code samples and numbers were run.' : 'Depth, links, answers and code samples passed the automatic checks.') : 'Waits for the content.' },
    {
      step: 'human_review', needed: needsHumanReview(fieldId), done: Boolean(c?.humanReview),
      note: c?.humanReview ? `Reviewed by ${c.humanReview.reviewer} on ${c.humanReview.date}.` : needsHumanReview(fieldId) ? 'A qualified person has not reviewed this content yet. Mistakes here could hurt somebody.' : 'Not required for this discipline.',
    },
    { step: 'learner_trial', needed: true, done: Boolean(c?.learnerTrial), note: c?.learnerTrial ? `Tried by ${c.learnerTrial.learner} on ${c.learnerTrial.date}.` : 'No real learner has worked through it yet.' },
  ];
}
export function disciplineStatus(fieldId: string): DisciplineStatus {
  if (!CURRICULA.has(fieldId)) return 'not_started';
  const [written, checks, review, trial] = statusSteps(fieldId);
  if (!written.done) return 'in_preparation';
  if (!checks.done) return 'content_written';
  if (review.needed && !review.done) return 'awaiting_human_review';
  return trial.done ? 'complete' : 'awaiting_learner_trial';
}

const moduleIndex = new Map<string, { module: CurriculumModule; fieldId: string; level: number }>();
const projectIndex = new Map<string, { project: CurriculumProject; fieldId: string; level: number }>();
for (const c of CURRICULA.values()) {
  c.levels.forEach((l, level) => {
    l.modules.forEach((module) => moduleIndex.set(module.id, { module, fieldId: c.fieldId, level }));
    l.projects.forEach((project) => projectIndex.set(project.id, { project, fieldId: c.fieldId, level }));
  });
}
export const findModule = (id: string) => moduleIndex.get(id);
export const findProject = (id: string) => projectIndex.get(id);
export const allProjects = () => [...projectIndex.values()];
