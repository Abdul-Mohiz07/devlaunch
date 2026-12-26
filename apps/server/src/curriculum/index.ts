import type { Curriculum, CurriculumModule, CurriculumProject } from '@devlaunch/shared';
import { dataScience } from './data-science/index.js';
import { missingForCompletion } from './validate.js';

/** Disciplines whose new curriculum has begun. All others keep their earlier roadmap until theirs is written. */
export const CURRICULA = new Map<string, Curriculum>([dataScience].map((c) => [c.fieldId, c]));

export const disciplineStatus = (fieldId: string): 'complete' | 'in_preparation' => {
  const c = CURRICULA.get(fieldId);
  return c && missingForCompletion(c).length === 0 ? 'complete' : 'in_preparation';
};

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
