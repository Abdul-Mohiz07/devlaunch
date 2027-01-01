export type OsType = 'windows' | 'linux' | 'macos';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type UserStatus = 'student' | 'graduate' | 'professional' | 'career_switcher' | 'hobbyist';
export type PrimaryGoal = 'university' | 'employment' | 'freelancing' | 'research' | 'entrepreneurship' | 'personal';
export type BudgetPreference = 'free_only' | 'freemium' | 'paid_ok';
export type ToolPreference = 'lightweight' | 'balanced' | 'industry_standard';
export type RecommendationTier = 'lightweight' | 'balanced' | 'professional';
export type CompatibilityStatus =
  | 'optimal'
  | 'compatible'
  | 'limited'
  | 'cloud_recommended'
  | 'insufficient_resources'
  | 'unsupported_os'
  | 'unknown'
  | 'incompatible';

export interface GpuInfo {
  name: string;
  type: 'integrated' | 'dedicated' | 'unknown';
  vramGb: number;
  /** 'at_least': Windows only reports sizes up to 4 GB here, so the card may have more */
  vramSource: 'driver' | 'windows' | 'at_least' | 'unknown';
}

export interface HardwareProfile {
  id: string;
  userId: string;
  os: OsType;
  osVersion: string;
  cpuModel: string;
  cpuCores: number;
  cpuArch: string;
  ramGb: number;
  gpuModel: string;
  gpuType: 'integrated' | 'dedicated' | 'unknown';
  vramGb: number;
  freeStorageGb: number;
  totalStorageGb: number;
  detectedAutomatically: boolean;
  updatedAt: string;
  /** Every graphics card found, best first. Only present right after detection. */
  gpus?: GpuInfo[];
}

export interface UserProfile {
  id: string;
  username: string;
  primaryFieldId: string;
  activeFieldIds: string[];
  experienceLevel: ExperienceLevel;
  status: UserStatus;
  primaryGoal: PrimaryGoal;
  budgetPreference: BudgetPreference;
  toolPreference: ToolPreference;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TechnicalField {
  id: string;
  slug: string;
  name: string;
  category: 'cs_it' | 'engineering';
  summary: string;
  whatProfessionalsDo: string;
  essentialSkills: string[];
  languages: string[];
  industryApplications: string[];
  beginnerDifficulty: 'low' | 'moderate' | 'high';
  careerOpportunities: string[];
  recommendedLearningOrder: string[];
  minRamGb: number;
  recommendedRamGb: number;
  gpuRequired: boolean;
  minStorageGb: number;
}

export interface FieldComparison {
  id: string;
  title: string;
  fieldAId: string;
  fieldBId: string;
  focusDifference: string;
  overlap: string[];
  fieldAStrengths: string[];
  fieldBStrengths: string[];
  howToChoose: string;
}

export type ToolkitRole =
  | 'essential'
  | 'recommended'
  | 'advanced'
  | 'optional'
  | 'industry_standard'
  | 'lightweight_alternative'
  | 'cloud_alternative';

export interface InstallationRecipe {
  id: string;
  toolId: string;
  os: OsType;
  packageManager: 'winget' | 'choco' | 'apt' | 'dnf' | 'pacman' | 'brew' | 'direct' | 'web';
  packageId: string;
  installCommand: string;
  verifyCommand: string;
  uninstallCommand?: string;
  requiresAdmin: boolean;
  checksumNote?: string;
  postInstallSteps: string[];
}

export interface SoftwareTool {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  whyUseful: string;
  level: ExperienceLevel;
  pricing: 'free' | 'open_source' | 'freemium' | 'paid';
  officialWebsite: string;
  downloadUrl: string;
  docsUrl: string;
  tutorialUrl: string;
  supportedOs: OsType[];
  minRamGb: number;
  recommendedRamGb: number;
  minVramGb: number;
  approxSizeMb: number | null;
  installInstructions: string;
  configInstructions: string;
  verifyInstructions: string;
  alternatives: string[];
  isCloudBased: boolean;
  maintained?: boolean;
  recipeVerified?: boolean;
  /** 1 install and check by DevLaunch, 2 guided with manual steps, 3 download instructions only, 4 recommended, nothing to install. Windows runs of these recipes are NOT TESTED. */
  installSupport?: 1 | 2 | 3 | 4;
  recipes: InstallationRecipe[];
}

export interface FieldToolMapping {
  fieldId: string;
  toolId: string;
  role: ToolkitRole;
  priority: number;
  reason: string;
}

export interface RecommendationDimensions {
  careerRelevance: number;
  hardwareCompatibility: number;
  installationAvailability: number;
  userPreference: number;
  experienceFit: number;
  learningValue: number;
}

export interface PersonalizedRecommendationMeta {
  personalizedScore: number;
  personalizedBadge:
    | 'Top Pick'
    | 'Lightweight Fit'
    | 'Cloud Recommended'
    | 'Already Installed'
    | 'Optional / Heavy'
    | 'Unsupported';
  personalizedReason: string;
  dimensions: RecommendationDimensions;
  explanation: {
    whyRelevant: string;
    hardwareSummary: string;
    lighterAlternative?: string;
    cloudRecommended: boolean;
    cloudAlternative?: string;
    installationSupport: string;
    nextStep: string;
  };
}

export interface HardwareEvaluation {
  toolId: string;
  tier: RecommendationTier;
  compatibility: CompatibilityStatus;
  expectedRamUsageGb: number;
  reasons: string[];
  limitations: string[];
  recommendedAlternativeId?: string;
  preferCloud: boolean;
}

export interface InstalledToolStatus {
  toolId: string;
  installed: boolean;
  detectedVersion: string | null;
  latestKnownVersion: string | null;
  updateAvailable: boolean;
  /** 'not_checked': winget could not be asked, so nothing is known about updates */
  updateStatus: 'available' | 'none_reported' | 'not_checked';
  /** What proved that the tool is installed */
  detectionSource: 'command' | 'installed_apps' | 'verification' | null;
  executablePath: string | null;
  checkedAt: string;
}

export interface InstallationJob {
  id: string;
  toolId: string;
  toolName: string;
  recipeId: string;
  command: string;
  status:
    | 'queued'
    | 'awaiting_approval'
    | 'validating'
    | 'downloading'
    | 'installing'
    | 'verifying'
    | 'completed'
    | 'failed'
    | 'cancelled'
    | 'timed_out';
  logs: string[];
  verified: boolean;
  errorMessage?: string;
  postInstallSteps?: string[];
  /** 'update' jobs may run for an installed tool; 'install' jobs never do. */
  purpose?: 'install' | 'update';
  /** How the recipe installs: winget (Windows Package Manager), direct (a command such as pip) or web (nothing). */
  method?: InstallationRecipe['packageManager'];
  packageId?: string;
  /** Windows will show its administrator permission prompt. */
  requiresAdmin?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DiagnosticIssue {
  id: string;
  category: 'python' | 'nodejs' | 'git' | 'database' | 'containers' | 'path' | 'system';
  title: string;
  severity: 'critical' | 'warning' | 'info' | 'healthy';
  explanation: string;
  rootCause: string;
  suggestedSolution: string;
  manualInstructions: string[];
  safeFixId?: string;
  safeFixLabel?: string;
  safeFixCommandPreview?: string;
  verified: boolean;
}

export interface DiagnosticReport {
  id: string;
  mode: 'quick' | 'full' | 'field';
  fieldId?: string;
  ranAt: string;
  summary: {
    healthy: number;
    info: number;
    warnings: number;
    critical: number;
  };
  issues: DiagnosticIssue[];
}

export type MilestoneProgressStatus = 'not_started' | 'in_progress' | 'completed';

export interface RoadmapMilestone {
  id: string;
  roadmapId: string;
  stageNumber: number;
  stageTitle: string;
  title: string;
  description: string;
  skills: string[];
  requiredToolIds: string[];
  prerequisites: string[];
  learningObjectives: string[];
  recommendedResourceIds: string[];
  relatedProjectId?: string;
  estimatedHours: number;
  assignment: string;
  checkpoint: string;
  status: MilestoneProgressStatus;
  completed: boolean;
  completedExercises: number;
  notes: string;
}

export interface LearningRoadmap {
  id: string;
  fieldId: string;
  title: string;
  overview: string;
  milestones: RoadmapMilestone[];
}

export interface ProjectTemplate {
  id: string;
  fieldId: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'portfolio' | 'industry' | 'research';
  overview: string;
  requiredSkills: string[];
  requiredToolIds: string[];
  prerequisites: string[];
  skillsDemonstrated: string[];
  datasetOrResources: string;
  stages: string[];
  completedStages: number[];
  expectedOutcome: string;
  estimatedHours: number;
  repoStructure: string[];
  testingChecklist: string[];
  status: 'not_started' | 'in_progress' | 'completed';
  githubUrl: string;
  notes: string;
}

export interface LearningResource {
  id: string;
  fieldId: string;
  title: string;
  kind: 'official_docs' | 'free_course' | 'video' | 'interactive' | 'github_repo' | 'reference' | 'community';
  level: ExperienceLevel;
  isOfficial: boolean;
  isFree: boolean;
  url: string;
  description: string;
  bookmarked?: boolean;
}

export interface SkillGapAnalysis {
  fieldId: string;
  fieldName: string;
  overallProgressPct: number;
  coveredSkills: string[];
  inProgressSkills: string[];
  missingSkills: string[];
  stageProgress: Array<{
    stageNumber: number;
    stageTitle: string;
    total: number;
    completed: number;
    inProgress: number;
    pct: number;
  }>;
  disclaimer: string;
}

export interface NextLearningAction {
  kind: 'milestone' | 'project' | 'completed';
  id: string;
  title: string;
  stageTitle?: string;
  reason: string;
  prerequisitesMet: boolean;
  unmetPrerequisites: string[];
  requiredToolIds: string[];
  recommendedResourceIds: string[];
}

export interface EnvironmentProfile {
  id: string;
  name: string;
  fieldId: string;
  runtimeType: 'python_venv' | 'conda' | 'nodejs' | 'docker' | 'embedded';
  runtimeVersion: string;
  packages: string[];
  envVars: Record<string, string>;
  exportManifest: string;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  type: 'onboarding' | 'install' | 'diagnostic' | 'roadmap' | 'project' | 'field_switch' | 'environment' | 'ai';
  title: string;
  detail: string;
  status: 'success' | 'warning' | 'error' | 'info';
  createdAt: string;
}
