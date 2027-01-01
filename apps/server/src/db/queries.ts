import type { DatabaseSync } from 'node:sqlite';
import type {
  FieldComparison,
  FieldToolMapping,
  HardwareProfile,
  InstallationRecipe,
  LearningResource,
  LearningRoadmap,
  ProjectTemplate,
  RoadmapMilestone,
  SoftwareTool,
  TechnicalField,
  UserProfile,
} from '@devlaunch/shared';

/** Older versions saved whatever a request sent: anything but a list of texts would break every page that reads it. */
function textList(json: unknown): string[] {
  try {
    const parsed = JSON.parse(String(json || '[]')) as unknown;
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function getPrimaryUser(db: DatabaseSync): UserProfile | null {
  const row = db.prepare('SELECT * FROM users LIMIT 1').get() as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    username: String(row.username),
    primaryFieldId: String(row.primary_field_id),
    activeFieldIds: textList(row.active_field_ids),
    experienceLevel: row.experience_level as UserProfile['experienceLevel'],
    status: row.status as UserProfile['status'],
    primaryGoal: row.primary_goal as UserProfile['primaryGoal'],
    budgetPreference: row.budget_preference as UserProfile['budgetPreference'],
    toolPreference: row.tool_preference as UserProfile['toolPreference'],
    onboardingCompleted: Boolean(row.onboarding_completed),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function getHardwareProfile(db: DatabaseSync, userId: string): HardwareProfile | null {
  const row = db
    .prepare('SELECT * FROM hardware_profiles WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1')
    .get(userId) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    userId: String(row.user_id),
    os: row.os as HardwareProfile['os'],
    osVersion: String(row.os_version),
    cpuModel: String(row.cpu_model),
    cpuCores: Number(row.cpu_cores),
    cpuArch: String(row.cpu_arch),
    ramGb: Number(row.ram_gb),
    gpuModel: String(row.gpu_model),
    gpuType: row.gpu_type as HardwareProfile['gpuType'],
    vramGb: Number(row.vram_gb),
    freeStorageGb: Number(row.free_storage_gb),
    totalStorageGb: Number(row.total_storage_gb),
    detectedAutomatically: Boolean(row.detected_automatically),
    updatedAt: String(row.updated_at),
  };
}

export function listAllFields(db: DatabaseSync): TechnicalField[] {
  const rows = db.prepare('SELECT * FROM technical_fields ORDER BY category, name').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    category: r.category as TechnicalField['category'],
    summary: String(r.summary),
    whatProfessionalsDo: String(r.what_professionals_do),
    essentialSkills: JSON.parse(String(r.essential_skills)),
    languages: JSON.parse(String(r.languages)),
    industryApplications: JSON.parse(String(r.industry_applications)),
    beginnerDifficulty: r.beginner_difficulty as TechnicalField['beginnerDifficulty'],
    careerOpportunities: JSON.parse(String(r.career_opportunities)),
    recommendedLearningOrder: JSON.parse(String(r.recommended_learning_order)),
    minRamGb: Number(r.min_ram_gb),
    recommendedRamGb: Number(r.recommended_ram_gb),
    gpuRequired: Boolean(r.gpu_required),
    minStorageGb: Number(r.min_storage_gb),
  }));
}

export function listComparisons(db: DatabaseSync): FieldComparison[] {
  const rows = db.prepare('SELECT * FROM field_comparisons').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    fieldAId: String(r.field_a_id),
    fieldBId: String(r.field_b_id),
    focusDifference: String(r.focus_difference),
    overlap: JSON.parse(String(r.overlap)),
    fieldAStrengths: JSON.parse(String(r.field_a_strengths)),
    fieldBStrengths: JSON.parse(String(r.field_b_strengths)),
    howToChoose: String(r.how_to_choose),
  }));
}

/** Tools whose recipe installs them but where the student still has to do something by hand (PATH, drivers, service, restart, virtualisation). */
const GUIDED_TOOLS = new Set(['miniconda', 'postgresql', 'docker-desktop', 'virtualbox', 'octave', 'godot', 'dbeaver', 'jupyterlab', 'arduino-ide', 'wireshark']);

/** The honest level of help DevLaunch gives for a tool. It says what the recipe does, not that it has run on Windows. */
export function installSupportOf(tool: { id: string; isCloudBased: boolean; recipes: InstallationRecipe[] }): 1 | 2 | 3 | 4 {
  const win = tool.recipes.filter((r) => r.os === 'windows');
  if (tool.isCloudBased && win.every((r) => r.packageManager === 'web')) return 4;
  // A desktop program without an automatic recipe is a download, never "runs in the browser"
  if (!win.some((r) => r.packageManager !== 'web' && r.installCommand && r.verifyCommand)) return tool.isCloudBased ? 4 : 3;
  return GUIDED_TOOLS.has(tool.id) ? 2 : 1;
}

export function listAllTools(db: DatabaseSync): SoftwareTool[] {
  const toolRows = db.prepare('SELECT * FROM software_tools ORDER BY name').all() as Array<Record<string, unknown>>;
  const recipeRows = db.prepare('SELECT * FROM installation_recipes').all() as Array<Record<string, unknown>>;

  const recipesByTool = new Map<string, InstallationRecipe[]>();
  for (const rr of recipeRows) {
    const toolId = String(rr.tool_id);
    const list = recipesByTool.get(toolId) ?? [];
    list.push({
      id: String(rr.id),
      toolId,
      os: rr.os as InstallationRecipe['os'],
      packageManager: rr.package_manager as InstallationRecipe['packageManager'],
      packageId: String(rr.package_id),
      installCommand: String(rr.install_command),
      verifyCommand: String(rr.verify_command),
      uninstallCommand: rr.uninstall_command ? String(rr.uninstall_command) : undefined,
      requiresAdmin: Boolean(rr.requires_admin),
      checksumNote: rr.checksum_note ? String(rr.checksum_note) : undefined,
      postInstallSteps: JSON.parse(String(rr.post_install_steps || '[]')),
    });
    recipesByTool.set(toolId, list);
  }

  return toolRows.map((r) => withSupport({
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    category: String(r.category),
    description: String(r.description),
    whyUseful: String(r.why_useful),
    level: r.level as SoftwareTool['level'],
    pricing: r.pricing as SoftwareTool['pricing'],
    officialWebsite: String(r.official_website),
    downloadUrl: String(r.download_url),
    docsUrl: String(r.docs_url),
    tutorialUrl: String(r.tutorial_url),
    supportedOs: JSON.parse(String(r.supported_os)),
    minRamGb: Number(r.min_ram_gb),
    recommendedRamGb: Number(r.recommended_ram_gb),
    minVramGb: Number(r.min_vram_gb),
    approxSizeMb: r.approx_size_mb !== null ? Number(r.approx_size_mb) : null,
    installInstructions: String(r.install_instructions),
    configInstructions: String(r.config_instructions),
    verifyInstructions: String(r.verify_instructions),
    alternatives: JSON.parse(String(r.alternatives || '[]')),
    isCloudBased: Boolean(r.is_cloud_based),
    recipes: recipesByTool.get(String(r.id)) ?? [],
  }));
}

const withSupport = (t: SoftwareTool): SoftwareTool => ({ ...t, installSupport: installSupportOf(t) });

export function listFieldMappings(db: DatabaseSync, fieldId?: string): FieldToolMapping[] {
  const rows = fieldId
    ? (db.prepare('SELECT * FROM field_tool_mappings WHERE field_id = ? ORDER BY priority DESC').all(fieldId) as Array<Record<string, unknown>>)
    : (db.prepare('SELECT * FROM field_tool_mappings ORDER BY priority DESC').all() as Array<Record<string, unknown>>);

  return rows.map((r) => ({
    fieldId: String(r.field_id),
    toolId: String(r.tool_id),
    role: r.role as FieldToolMapping['role'],
    priority: Number(r.priority),
    reason: String(r.reason),
  }));
}

export function listRoadmaps(db: DatabaseSync, fieldId?: string): LearningRoadmap[] {
  const rmRows = fieldId
    ? (db.prepare('SELECT * FROM learning_roadmaps WHERE field_id = ?').all(fieldId) as Array<Record<string, unknown>>)
    : (db.prepare('SELECT * FROM learning_roadmaps').all() as Array<Record<string, unknown>>);

  return rmRows.map((rm) => {
    const msRows = db
      .prepare('SELECT * FROM roadmap_milestones WHERE roadmap_id = ? ORDER BY stage_number ASC')
      .all(String(rm.id)) as Array<Record<string, unknown>>;

    const milestones: RoadmapMilestone[] = msRows.map((ms) => {
      const completed = Boolean(ms.completed);
      const status = (ms.status ? String(ms.status) : completed ? 'completed' : 'not_started') as RoadmapMilestone['status'];
      return {
        id: String(ms.id),
        roadmapId: String(ms.roadmap_id),
        stageNumber: Number(ms.stage_number),
        stageTitle: String(ms.stage_title),
        title: String(ms.title),
        description: String(ms.description),
        skills: JSON.parse(String(ms.skills || '[]')),
        requiredToolIds: JSON.parse(String(ms.required_tool_ids || '[]')),
        prerequisites: JSON.parse(String(ms.prerequisites || '[]')),
        learningObjectives: JSON.parse(String(ms.learning_objectives || '[]')),
        recommendedResourceIds: JSON.parse(String(ms.recommended_resource_ids || '[]')),
        relatedProjectId: ms.related_project_id ? String(ms.related_project_id) : undefined,
        estimatedHours: Number(ms.estimated_hours),
        assignment: String(ms.assignment),
        checkpoint: String(ms.checkpoint),
        status,
        completed,
        completedExercises: Number(ms.completed_exercises || 0),
        notes: String(ms.notes || ''),
      };
    });

    return {
      id: String(rm.id),
      fieldId: String(rm.field_id),
      title: String(rm.title),
      overview: String(rm.overview),
      milestones,
    };
  });
}

export function listProjects(db: DatabaseSync, fieldId?: string): ProjectTemplate[] {
  const all = fieldId
    ? (db.prepare('SELECT * FROM projects WHERE field_id = ?').all(fieldId) as Array<Record<string, unknown>>)
    : (db.prepare('SELECT * FROM projects').all() as Array<Record<string, unknown>>);
  // Projects of the learning paths have ids such as ds-p2-open-data. Where they exist, the generic starter project of
  // version 1.0 is shown only to people who have used it. It stays in the database.
  const isPath = (r: Record<string, unknown>) => /-p\d-/.test(String(r.id));
  const withPath = new Set(all.filter(isPath).map((r) => r.field_id));
  const touched = (r: Record<string, unknown>) => r.status !== 'not_started' || r.notes || r.github_url || r.completed_stages !== '[]';
  const rows = all
    .filter((r) => !withPath.has(r.field_id) || !/^proj-.+-starter$/.test(String(r.id)) || touched(r))
    .sort((a, b) => Number(isPath(b)) - Number(isPath(a)) || (isPath(a) ? String(a.id).match(/-p(\d)-/)![1].localeCompare(String(b.id).match(/-p(\d)-/)![1]) : 0));

  return rows.map((r) => ({
    id: String(r.id),
    fieldId: String(r.field_id),
    title: String(r.title),
    difficulty: r.difficulty as ProjectTemplate['difficulty'],
    overview: String(r.overview),
    requiredSkills: JSON.parse(String(r.required_skills || '[]')),
    requiredToolIds: JSON.parse(String(r.required_tool_ids || '[]')),
    prerequisites: JSON.parse(String(r.prerequisites || '[]')),
    skillsDemonstrated: JSON.parse(String(r.skills_demonstrated || '[]')),
    datasetOrResources: String(r.dataset_or_resources),
    stages: JSON.parse(String(r.stages || '[]')),
    completedStages: JSON.parse(String(r.completed_stages || '[]')),
    expectedOutcome: String(r.expected_outcome),
    estimatedHours: Number(r.estimated_hours),
    repoStructure: JSON.parse(String(r.repo_structure)),
    testingChecklist: JSON.parse(String(r.testing_checklist)),
    status: r.status as ProjectTemplate['status'],
    githubUrl: String(r.github_url || ''),
    notes: String(r.notes || ''),
  }));
}

export function listResources(db: DatabaseSync, fieldId?: string): LearningResource[] {
  const rows = fieldId
    ? (db.prepare('SELECT * FROM learning_resources WHERE field_id = ?').all(fieldId) as Array<Record<string, unknown>>)
    : (db.prepare('SELECT * FROM learning_resources').all() as Array<Record<string, unknown>>);

  const bookmarks = new Set(
    (db.prepare("SELECT item_id FROM bookmarks WHERE item_type = 'resource'").all() as Array<{ item_id: string }>).map(
      (b) => b.item_id
    )
  );

  return rows.map((r) => ({
    id: String(r.id),
    fieldId: String(r.field_id),
    title: String(r.title),
    kind: r.kind as LearningResource['kind'],
    level: (r.level ? String(r.level) : 'beginner') as LearningResource['level'],
    isOfficial: Boolean(r.is_official),
    isFree: Boolean(r.is_free),
    url: String(r.url),
    description: String(r.description),
    bookmarked: bookmarks.has(String(r.id)),
  }));
}
