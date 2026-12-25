import type { DatabaseSync } from 'node:sqlite';
import type { NextLearningAction, SkillGapAnalysis } from '@devlaunch/shared';
import { listAllFields, listProjects, listRoadmaps } from '../db/queries.js';

export function computeSkillGapAnalysis(db: DatabaseSync, fieldId: string): SkillGapAnalysis {
  const fields = listAllFields(db);
  const field = fields.find((f) => f.id === fieldId);
  const fieldName = field?.name ?? fieldId;
  const roadmap = listRoadmaps(db, fieldId)[0];
  const milestones = roadmap?.milestones ?? [];

  const requiredSkills = new Set<string>(field?.essentialSkills ?? []);
  for (const ms of milestones) {
    for (const sk of ms.skills) requiredSkills.add(sk);
  }

  const coveredSet = new Set<string>();
  const inProgressSet = new Set<string>();

  for (const ms of milestones) {
    if (ms.status === 'completed' || ms.completed) {
      ms.skills.forEach((s) => coveredSet.add(s));
    } else if (ms.status === 'in_progress') {
      ms.skills.forEach((s) => inProgressSet.add(s));
    }
  }

  // Remove skills already fully covered from inProgressSet
  for (const s of coveredSet) {
    inProgressSet.delete(s);
  }

  const missingSkills = Array.from(requiredSkills).filter(
    (s) => !coveredSet.has(s) && !inProgressSet.has(s)
  );

  const stageMap = new Map<
    number,
    { stageNumber: number; stageTitle: string; total: number; completed: number; inProgress: number }
  >();
  for (const ms of milestones) {
    const entry = stageMap.get(ms.stageNumber) ?? {
      stageNumber: ms.stageNumber,
      stageTitle: ms.stageTitle,
      total: 0,
      completed: 0,
      inProgress: 0,
    };
    entry.total += 1;
    if (ms.status === 'completed' || ms.completed) entry.completed += 1;
    else if (ms.status === 'in_progress') entry.inProgress += 1;
    stageMap.set(ms.stageNumber, entry);
  }

  const stageProgress = Array.from(stageMap.values())
    .sort((a, b) => a.stageNumber - b.stageNumber)
    .map((s) => ({
      ...s,
      pct: s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0,
    }));

  const completedTotal = milestones.filter((m) => m.status === 'completed' || m.completed).length;
  const overallProgressPct = milestones.length > 0 ? Math.round((completedTotal / milestones.length) * 100) : 0;

  return {
    fieldId,
    fieldName,
    overallProgressPct,
    coveredSkills: Array.from(coveredSet),
    inProgressSkills: Array.from(inProgressSet),
    missingSkills,
    stageProgress,
    disclaimer:
      'Progress tracks completed learning activities and exercises, not verified job readiness or professional certification.',
  };
}

export function computeNextLearningAction(db: DatabaseSync, fieldId: string): NextLearningAction {
  const roadmap = listRoadmaps(db, fieldId)[0];
  const milestones = roadmap?.milestones ?? [];
  const completedIds = new Set(
    milestones.filter((m) => m.status === 'completed' || m.completed).map((m) => m.id)
  );

  // 1. Continue an in-progress milestone first
  const inProgress = milestones.find((m) => m.status === 'in_progress');
  if (inProgress) {
    const unmet = inProgress.prerequisites.filter((p) => !completedIds.has(p));
    return {
      kind: 'milestone',
      id: inProgress.id,
      title: inProgress.title,
      stageTitle: `Stage ${inProgress.stageNumber}: ${inProgress.stageTitle}`,
      reason: `You already started this stage. Finishing "${inProgress.title}" builds momentum and unlocks downstream skills.`,
      prerequisitesMet: unmet.length === 0,
      unmetPrerequisites: unmet,
      requiredToolIds: inProgress.requiredToolIds,
      recommendedResourceIds: inProgress.recommendedResourceIds,
    };
  }

  // 2. Otherwise pick the earliest not-started milestone whose prerequisites are met
  const readyMilestone = milestones.find(
    (m) =>
      m.status !== 'completed' &&
      !m.completed &&
      m.prerequisites.every((p) => completedIds.has(p))
  );
  if (readyMilestone) {
    return {
      kind: 'milestone',
      id: readyMilestone.id,
      title: readyMilestone.title,
      stageTitle: `Stage ${readyMilestone.stageNumber}: ${readyMilestone.stageTitle}`,
      reason:
        readyMilestone.prerequisites.length === 0
          ? 'This is your foundational starting milestone with no prerequisites.'
          : 'All prerequisites for this milestone are complete, making it your logical next step.',
      prerequisitesMet: true,
      unmetPrerequisites: [],
      requiredToolIds: readyMilestone.requiredToolIds,
      recommendedResourceIds: readyMilestone.recommendedResourceIds,
    };
  }

  // 3. Fallback to any remaining uncompleted milestone
  const remaining = milestones.find((m) => m.status !== 'completed' && !m.completed);
  if (remaining) {
    const unmet = remaining.prerequisites.filter((p) => !completedIds.has(p));
    return {
      kind: 'milestone',
      id: remaining.id,
      title: remaining.title,
      stageTitle: `Stage ${remaining.stageNumber}: ${remaining.stageTitle}`,
      reason: 'Recommended next unfinished milestone (review prerequisites first if needed).',
      prerequisitesMet: unmet.length === 0,
      unmetPrerequisites: unmet,
      requiredToolIds: remaining.requiredToolIds,
      recommendedResourceIds: remaining.recommendedResourceIds,
    };
  }

  // 4. All roadmap milestones complete — check unfinished projects
  const projects = listProjects(db, fieldId);
  const openProj = projects.find((p) => p.status !== 'completed');
  if (openProj) {
    return {
      kind: 'project',
      id: openProj.id,
      title: openProj.title,
      reason: 'All roadmap milestones are complete! Apply your skills by building this portfolio project.',
      prerequisitesMet: true,
      unmetPrerequisites: [],
      requiredToolIds: openProj.requiredToolIds,
      recommendedResourceIds: [],
    };
  }

  return {
    kind: 'completed',
    id: fieldId,
    title: 'All roadmap milestones and projects completed',
    reason: 'Consider exploring an adjacent discipline in My Career Paths or adding a custom portfolio project.',
    prerequisitesMet: true,
    unmetPrerequisites: [],
    requiredToolIds: [],
    recommendedResourceIds: [],
  };
}
