import type { CurriculumLevel, CurriculumModule, CurriculumProject } from '@devlaunch/shared';

/** The lessons as they were written; terms, transitions and project requirements stand in extra.ts */
export interface AuthoredLevel extends Omit<CurriculumLevel, 'modules' | 'projects'> {
  modules: Omit<CurriculumModule, 'terms' | 'bridge'>[];
  projects: Omit<CurriculumProject, 'requires' | 'expected'>[];
}
