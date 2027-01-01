import { holdConnection, waitForServer } from './connection';

const TOKEN_KEY = 'devlaunch-session';

/**
 * The launcher opens the app as /#token=…. Fragments are never sent to a server; keep the token for this tab
 * only (sessionStorage is separate for every origin, including the port) and remove it from the address.
 */
let requestedPage: string | null = null;

function readSessionToken(): string {
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const fromUrl = fragment.get('token');
  requestedPage = fragment.get('page');
  if (fromUrl) {
    sessionStorage.setItem(TOKEN_KEY, fromUrl);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  return fromUrl ?? sessionStorage.getItem(TOKEN_KEY) ?? '';
}

const tokenHeader = { 'X-DevLaunch-Token': readSessionToken() };

/** The discipline and module that a reminder asked for, if the app was opened by one */
export function startPage(): { fieldId: string; moduleId?: string } | null {
  const found = /^learn\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(requestedPage ?? '');
  return found ? { fieldId: found[1], moduleId: found[2] } : null;
}

export const stayConnected = () => holdConnection(tokenHeader);

export async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  let res: Response;
  let body: string;
  try {
    res = await fetch(url, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...tokenHeader, ...(options?.headers || {}) },
    });
    body = await res.text();
  } catch {
    // The server stopped. Reading again is safe. Anything else may already have been carried out, so it must not be
    // sent twice without the user knowing.
    await waitForServer(tokenHeader);
    if (!options?.method || options.method === 'GET') return apiFetch<T>(url, options);
    throw new Error('DevLaunch had to restart while it was working on this. Check whether it was done, then try again if needed.');
  }
  if (!res.ok) {
    let message: string | undefined;
    try {
      message = JSON.parse(body).error;
    } catch {
      // Not JSON: use the status below
    }
    throw new Error(message || `Request failed (${res.status})`);
  }
  return JSON.parse(body) as T;
}

export interface LlmSettings {
  configured: boolean;
  provider: string;
  model: string;
  baseUrl: string;
  sendsKeyTo: string;
}

export const api = {
  getHealth: () =>
    apiFetch<{
      ok: boolean;
      appVersion?: string;
      offlineCapable?: boolean;
      platform: string;
      nodeVersion: string;
      wingetAvailable: boolean;
      wingetVersion: string | null;
    }>('/api/health'),
  checkAppUpdate: () =>
    apiFetch<{
      currentVersion: string;
      latestVersion: string;
      updateAvailable: boolean;
      releaseNotes: string[];
      downloadUrl?: string;
      sha256?: string;
      source: string;
      checkedAt: string;
    }>('/api/app/update-check'),
  getProfile: () => apiFetch<{ onboardingCompleted: boolean; user: any; hardware: any }>('/api/profile'),
  submitOnboarding: (payload: any) => apiFetch('/api/onboarding', { method: 'POST', body: JSON.stringify(payload) }),
  detectHardware: () => apiFetch<any>('/api/hardware/detect'),
  updateHardware: (payload: any) => apiFetch('/api/hardware', { method: 'PUT', body: JSON.stringify(payload) }),
  getDashboard: () => apiFetch<any>('/api/dashboard'),
  getFields: () => apiFetch<{ fields: any[]; comparisons: any[] }>('/api/fields'),
  createField: (payload: any) => apiFetch('/api/fields', { method: 'POST', body: JSON.stringify(payload) }),
  switchActiveField: (action: 'add' | 'remove' | 'set_primary', fieldId: string) =>
    apiFetch('/api/fields/active', { method: 'POST', body: JSON.stringify({ action, fieldId }) }),
  getToolkit: (fieldId?: string) =>
    apiFetch<{ fieldId: string; hardwareTier: string; items: any[] }>(
      `/api/toolkits${fieldId ? `?fieldId=${encodeURIComponent(fieldId)}` : ''}`
    ),
  getTools: () => apiFetch<{ tools: any[] }>('/api/tools'),
  scanTools: () => apiFetch<{ scannedCount: number; installedCount: number; results: any[] }>('/api/tools/scan', { method: 'POST' }),
  getInstallJobs: () => apiFetch<{ jobs: any[] }>('/api/install/jobs'),
  queueInstall: (toolIds: string[], update = false) =>
    apiFetch<{ jobs: any[]; skipped: Array<{ toolId: string; reason: string; message: string }>; addedForPrerequisites: string[] }>('/api/install/queue', { method: 'POST', body: JSON.stringify({ toolIds, update }) }),
  approveInstall: (jobId: string) => apiFetch<{ job: any }>(`/api/install/jobs/${jobId}/approve`, { method: 'POST' }),
  cancelInstall: (jobId: string) => apiFetch<{ job: any }>(`/api/install/jobs/${jobId}/cancel`, { method: 'POST' }),
  retryInstall: (jobId: string) => apiFetch<{ job: any }>(`/api/install/jobs/${jobId}/retry`, { method: 'POST' }),
  getDoctorReports: () => apiFetch<{ reports: any[] }>('/api/doctor/reports'),
  runDoctorScan: (mode: 'quick' | 'full' | 'field', fieldId?: string) =>
    apiFetch<{ report: any }>('/api/doctor/scan', { method: 'POST', body: JSON.stringify({ mode, fieldId }) }),
  applyDoctorFix: (fixId: string) =>
    apiFetch<{ ok: boolean; output: string }>('/api/doctor/fix', { method: 'POST', body: JSON.stringify({ fixId }) }),
  getRoadmaps: (fieldId?: string) =>
    apiFetch<{ roadmaps: any[] }>(`/api/roadmaps${fieldId ? `?fieldId=${encodeURIComponent(fieldId)}` : ''}`),
  getLearningIntelligence: (fieldId?: string) =>
    apiFetch<{ roadmap: any; skillGap: any; nextAction: any; projects: any[]; resources: any[] }>(
      `/api/learning/intelligence${fieldId ? `?fieldId=${encodeURIComponent(fieldId)}` : ''}`
    ),
  resetRoadmap: (fieldId: string) =>
    apiFetch('/api/roadmaps/reset', { method: 'POST', body: JSON.stringify({ fieldId, confirm: true }) }),
  updateMilestone: (id: string, patch: { completed?: boolean; status?: string; completedExercises?: number; notes?: string }) =>
    apiFetch(`/api/roadmaps/milestones/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  learning: {
    overview: () => apiFetch<any>('/api/learning/overview'),
    discipline: (id: string) => apiFetch<any>(`/api/learning/disciplines/${id}`),
    module: (id: string) => apiFetch<any>(`/api/learning/modules/${id}`),
    updateModule: (id: string, patch: { exercises?: string[]; notes?: string }) =>
      apiFetch<any>(`/api/learning/modules/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
    submit: (id: string, answers: Record<string, string>) =>
      apiFetch<any>(`/api/learning/modules/${id}/assessment`, { method: 'POST', body: JSON.stringify({ answers }) }),
    /** Marks the lesson text or a resource: 'completed' (worked through), 'already_know' (skipped, known), null (undo) */
    markSteps: (id: string, marks: Array<{ item: 'lesson' | 'resource'; resourceId?: string; reason: 'completed' | 'already_know' | null }>) =>
      apiFetch<any>(`/api/learning/modules/${id}/steps`, { method: 'PUT', body: JSON.stringify({ marks }) }),
    /** The lesson was opened, or was visible and in use for this many seconds since the last report */
    visit: (id: string, seconds: number) =>
      apiFetch(`/api/learning/modules/${id}/visit`, { method: 'POST', body: JSON.stringify({ seconds }), keepalive: true }),
    study: (id: string, minutes: number) => apiFetch(`/api/learning/modules/${id}/study`, { method: 'POST', body: JSON.stringify({ minutes }) }),
    project: (id: string) => apiFetch<any>(`/api/learning/projects/${id}`),
    scoreProject: (id: string, scores: number[], reflection: string) =>
      apiFetch<{ total: number }>(`/api/learning/projects/${id}/score`, { method: 'POST', body: JSON.stringify({ scores, reflection }) }),
    setJourney: (id: string, status: string) => apiFetch(`/api/learning/journeys/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
    saveProfile: (profile: { weeklyHours: number; days: number[] }) => apiFetch('/api/learning/profile', { method: 'PUT', body: JSON.stringify(profile) }),
    catalogue: () => apiFetch<{ disciplines: any[] }>('/api/learning/catalogue'),
    search: (q: string) => apiFetch<{ results: any[] }>(`/api/learning/search?q=${encodeURIComponent(q)}`),
    library: () => apiFetch<{ resources: any[]; saved: any[] }>('/api/learning/library'),
    history: (fieldId: string, offset: number) => apiFetch<{ entries: any[]; more: boolean }>(`/api/learning/history?fieldId=${encodeURIComponent(fieldId)}&offset=${offset}`),
    placement: (id: string) => apiFetch<{ levels: any[] }>(`/api/learning/disciplines/${id}/placement`),
    checkPlacement: (id: string, answers: Record<string, string>) =>
      apiFetch<any>(`/api/learning/disciplines/${id}/placement`, { method: 'POST', body: JSON.stringify({ answers }) }),
    resetPlacement: (id: string) => apiFetch(`/api/learning/disciplines/${id}/placement`, { method: 'DELETE' }),
    reminders: () => apiFetch<any>('/api/learning/reminders'),
    saveReminders: (patch: Record<string, unknown>) => apiFetch<any>('/api/learning/reminders', { method: 'PUT', body: JSON.stringify(patch) }),
    testReminder: () => apiFetch('/api/learning/reminders/test', { method: 'POST' }),
  },
  getProjects: (fieldId?: string) =>
    apiFetch<{ projects: any[] }>(`/api/projects${fieldId ? `?fieldId=${encodeURIComponent(fieldId)}` : ''}`),
  updateProject: (id: string, patch: { status?: string; githubUrl?: string; notes?: string; completedStages?: number[] }) =>
    apiFetch(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  getResources: (fieldId?: string) =>
    apiFetch<{ resources: any[] }>(`/api/resources${fieldId ? `?fieldId=${encodeURIComponent(fieldId)}` : ''}`),
  toggleBookmark: (itemType: string, itemId: string) =>
    apiFetch<{ bookmarked: boolean }>('/api/bookmarks/toggle', { method: 'POST', body: JSON.stringify({ itemType, itemId }) }),
  getEnvironments: () => apiFetch<{ environments: any[] }>('/api/environments'),
  createEnvironment: (payload: any) => apiFetch('/api/environments', { method: 'POST', body: JSON.stringify(payload) }),
  deleteEnvironment: (id: string) => apiFetch(`/api/environments/${id}`, { method: 'DELETE' }),
  getAiHistory: () => apiFetch<{ messages: any[] }>('/api/ai/history'),
  sendAiMessage: (message: string) => apiFetch<{ reply: string; usedExternalLlm: boolean }>('/api/ai/chat', { method: 'POST', body: JSON.stringify({ message }) }),
  getLlmSettings: () => apiFetch<LlmSettings>('/api/settings/llm'),
  saveLlmSettings: (payload: { provider?: string; model?: string; baseUrl?: string; apiKey?: string }) =>
    apiFetch<LlmSettings & { keyRemoved: boolean }>('/api/settings/llm', { method: 'PUT', body: JSON.stringify(payload) }),
  getActivity: () => apiFetch<{ activity: any[] }>('/api/activity'),
  exportData: () => apiFetch<any>('/api/export'),
  getBackups: () => apiFetch<{ backups: any[] }>('/api/backups'),
  createBackup: () => apiFetch<{ filename: string; createdAt: string }>('/api/backups/create', { method: 'POST' }),
  restoreBackup: (filename: string) => apiFetch('/api/backups/restore', { method: 'POST', body: JSON.stringify({ filename }) }),
  getFeedback: () => apiFetch<{ feedback: any[] }>('/api/feedback'),
  submitFeedback: (payload: {
    category: string;
    title: string;
    description: string;
    contextFieldId?: string;
    section?: string;
    toolId?: string;
  }) => apiFetch('/api/feedback', { method: 'POST', body: JSON.stringify(payload) }),
  deleteFeedback: (id: string) => apiFetch(`/api/feedback/${id}`, { method: 'DELETE' }),
  deleteUserData: () => apiFetch('/api/user-data', { method: 'DELETE' }),
};
