import express from 'express';
import { nextLearningStep } from './services/learningCenter.js';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { APP_VERSION } from '@devlaunch/shared';
import { compareVersions, parseVersion } from './services/versions.js';
import {
  listAllFields,
  listAllTools,
  listComparisons,
  listFieldMappings,
  listProjects,
  listResources,
  listRoadmaps,
  getPrimaryUser,
  getHardwareProfile,
} from './db/queries.js';
import {
  detectLocalHardware,
  evaluateToolForHardware,
  classifyHardwareTier,
  scoreToolForUser,
} from './services/hardwareService.js';
import { checkWingetAvailable, scanTools } from './services/systemCheckService.js';
import {
  approveAndRunJob,
  cancelInstallationJob,
  listInstallationJobs,
  planInstallations,
  retryInstallationJob,
} from './services/installerService.js';
import { createPresence } from './services/presence.js';
import { withTransaction } from './db/transaction.js';
import { backupLearning, registerLearningRoutes, restoreLearning } from './learningRoutes.js';
import { requireLocalHost, requireSession, securityHeaders } from './services/localAccess.js';
import { applySafeDiagnosticFix, runEnvironmentScan } from './services/doctorService.js';
import { LlmConfigError, askAssistant, getLlmConfigMasked, saveLlmConfig } from './services/aiService.js';
import { computeNextLearningAction, computeSkillGapAnalysis } from './services/learningService.js';
import {
  VALID_DIAG_MODES,
  VALID_FEEDBACK_CATEGORIES,
  VALID_MILESTONE_STATUS,
  VALID_OS,
  VALID_PROJECT_STATUS,
  VALID_RUNTIME_TYPES,
  VALID_BUDGETS,
  VALID_DIFFICULTY,
  VALID_EXPERIENCE,
  VALID_FIELD_CATEGORIES,
  VALID_GOALS,
  VALID_TOOL_PREFERENCES,
  VALID_USER_STATUS,
  clampNumber,
  isPlainObject,
  isSafeHttpUrl,
  isStringList,
  pick,
  sanitizeSlugId,
  stringListJson,
  stringMapJson,
} from './services/validation.js';

// Express 4 does not catch rejected promises: without this one failing handler ends the whole process
function asyncRoute(handler: (req: express.Request, res: express.Response) => Promise<unknown>): express.RequestHandler {
  return (req, res, next) => {
    handler(req, res).catch(next);
  };
}

/**
 * Rows of a backup file that are parsed again on every read. A hand-edited or damaged file must be refused as a
 * whole: restoring it would make the page that reads the row fail until the data is deleted.
 */
function damagedBackupPart(snapshot: Record<string, unknown>): string | null {
  const list = (v: unknown) => v === undefined || Array.isArray(v);
  for (const key of ['milestones', 'projects', 'environments', 'bookmarks', 'feedback']) {
    if (!list(snapshot[key])) return key;
  }
  const rows = (key: string) => (snapshot[key] ?? []) as unknown[];
  const user = snapshot.user;
  if (user !== undefined && user !== null && (!isPlainObject(user) || typeof user.username !== 'string' || !user.username.trim() || (user.activeFieldIds !== undefined && !isStringList(user.activeFieldIds, 100, 100)))) return 'user';
  if (snapshot.hardware !== undefined && snapshot.hardware !== null && !isPlainObject(snapshot.hardware)) return 'hardware';
  for (const key of ['milestones', 'projects', 'bookmarks', 'feedback']) {
    if (rows(key).some((r) => !isPlainObject(r))) return key;
  }
  if (rows('environments').some((e) => !isPlainObject(e) || typeof e.id !== 'string' || typeof e.name !== 'string' || !VALID_RUNTIME_TYPES.has(String(e.runtime_type)) || stringListJson(e.packages) === null || stringMapJson(e.env_vars) === null)) {
    return 'environments';
  }
  return null;
}

/** Stored stage lists are parsed on every read, so a damaged value must never reach the database. */
function validStages(json: unknown): string | null {
  try {
    const stages = JSON.parse(String(json));
    return Array.isArray(stages) && stages.every((n) => Number.isInteger(n) && n >= 0) ? JSON.stringify(stages) : null;
  } catch {
    return null;
  }
}

/**
 * Starts the work once and lets requests that arrive meanwhile share its result: a second click or a second window
 * must not start every detection program again.
 */
function singleFlight<T>(): (key: string, work: () => Promise<T>) => Promise<T> {
  const running = new Map<string, Promise<T>>();
  return (key, work) => {
    const existing = running.get(key);
    if (existing) return existing;
    const started = work().finally(() => running.delete(key));
    running.set(key, started);
    return started;
  };
}

const MAX_CHAT_MESSAGE = 8000;

export interface AppOptions {
  /** Every /api request must carry this value. There is deliberately no default. */
  sessionToken: string;
}

export function createApp(db: DatabaseSync, options: AppOptions) {
  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeaders());
  app.use(requireLocalHost());
  // Authorize before reading the body, so refused requests are not even parsed
  app.use('/api', requireSession(options.sessionToken));
  app.use(express.json({ limit: '1mb' }));
  // A body that is not JSON is not parsed at all: handlers then see an empty request instead of failing with a 500
  app.use('/api', (req, _res, next) => {
    if (req.body === undefined || req.body === null) req.body = {};
    next();
  });
  const scans = singleFlight<unknown>();
  const knownField = (id: unknown): id is string =>
    typeof id === 'string' && Boolean(db.prepare('SELECT 1 FROM technical_fields WHERE id = ?').get(id));

  const presence = createPresence();
  app.get('/api/presence', presence.count);
  app.get('/api/presence/hold', presence.hold);

  app.get('/api/health', asyncRoute(async (_req, res) => {
    const winget = await checkWingetAvailable();
    res.json({
      ok: true,
      appVersion: APP_VERSION,
      bundledRuntime: process.env.DEVLAUNCH_BUNDLED_RUNTIME === '1',
      offlineCapable: true,
      platform: process.platform,
      nodeVersion: process.version,
      wingetAvailable: winget.available,
      wingetVersion: winget.version,
    });
  }));

  app.get('/api/app/update-check', asyncRoute(async (_req, res) => {
    const currentVersion = APP_VERSION;
    const releaseNotes: string[] = [];
    const updateManifestUrl = process.env.DEVLAUNCH_UPDATE_URL;
    if (!updateManifestUrl) {
      return res.json({
        currentVersion,
        latestVersion: currentVersion,
        updateAvailable: false,
        releaseNotes,
        source: 'not_configured',
        checkedAt: new Date().toISOString(),
      });
    }
    try {
      // The time limit covers reading the answer too, not only its first bytes
      const r = await fetch(updateManifestUrl, { signal: AbortSignal.timeout(3500), redirect: 'error' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const remote = (await r.json()) as { version?: unknown; notes?: unknown; downloadUrl?: unknown; sha256?: unknown };
      const latestVersion = parseVersion(remote.version as string) ? String(remote.version).replace(/^v/, '') : currentVersion;
      const updateAvailable = compareVersions(latestVersion, currentVersion) > 0;
      // The page lists the notes and links the download: only plain texts and an https address are passed on
      const notes = isStringList(remote.notes, 30, 500) ? remote.notes : releaseNotes;
      const downloadUrl = typeof remote.downloadUrl === 'string' && /^https:\/\//i.test(remote.downloadUrl) && isSafeHttpUrl(remote.downloadUrl) ? remote.downloadUrl : undefined;
      const sha256 = typeof remote.sha256 === 'string' && /^[0-9a-f]{64}$/i.test(remote.sha256) ? remote.sha256 : undefined;
      return res.json({
        currentVersion,
        latestVersion,
        updateAvailable,
        releaseNotes: notes,
        downloadUrl,
        sha256,
        source: 'remote',
        checkedAt: new Date().toISOString(),
      });
    } catch (err) {
      return res.json({
        currentVersion,
        latestVersion: currentVersion,
        updateAvailable: false,
        releaseNotes,
        source: 'offline_fallback',
        error: (err as Error).name === 'TimeoutError' ? 'The update server did not answer in time.' : (err as Error).message,
        checkedAt: new Date().toISOString(),
      });
    }
  }));

  // Onboarding & User Profile
  app.get('/api/profile', (_req, res) => {
    const user = getPrimaryUser(db);
    if (!user) {
      return res.json({ onboardingCompleted: false, user: null, hardware: null });
    }
    const hardware = getHardwareProfile(db, user.id);
    return res.json({ onboardingCompleted: user.onboardingCompleted, user, hardware });
  });

  app.post('/api/onboarding', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const username = String(body.username || '').trim();
    const primaryFieldId = String(body.primaryFieldId || '').trim();
    if (!username || !primaryFieldId) {
      return res.status(400).json({ error: 'username and primaryFieldId are required.' });
    }
    if (username.length > 80) return res.status(400).json({ error: 'The name can have at most 80 characters.' });
    if (!listAllFields(db).some((f) => f.id === primaryFieldId)) {
      return res.status(400).json({ error: 'Unknown primary field.' });
    }

    const now = new Date().toISOString();
    const existing = getPrimaryUser(db);
    const userId = existing?.id ?? randomUUID();
    // Only fields that exist: every page that lists the learner's fields looks each one up
    const additional = Array.isArray(body.additionalFieldIds) ? body.additionalFieldIds.filter(knownField) : [];
    const activeFieldIds = Array.from(new Set([primaryFieldId, ...additional]));

    withTransaction(db, () => {
    db.prepare(`
      INSERT INTO users (
        id, username, primary_field_id, active_field_ids, experience_level,
        status, primary_goal, budget_preference, tool_preference, onboarding_completed, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        username = excluded.username,
        primary_field_id = excluded.primary_field_id,
        active_field_ids = excluded.active_field_ids,
        experience_level = excluded.experience_level,
        status = excluded.status,
        primary_goal = excluded.primary_goal,
        budget_preference = excluded.budget_preference,
        tool_preference = excluded.tool_preference,
        onboarding_completed = 1,
        updated_at = excluded.updated_at
    `).run(
      userId,
      username,
      primaryFieldId,
      JSON.stringify(activeFieldIds),
      pick(body.experienceLevel, VALID_EXPERIENCE, 'beginner'),
      pick(body.status, VALID_USER_STATUS, 'student'),
      pick(body.primaryGoal, VALID_GOALS, 'university'),
      pick(body.budgetPreference, VALID_BUDGETS, 'free_only'),
      pick(body.toolPreference, VALID_TOOL_PREFERENCES, 'balanced'),
      existing?.createdAt ?? now,
      now
    );

    const hw = (body.hardware || {}) as Record<string, unknown>;
    const existingHw = getHardwareProfile(db, userId);
    const hwId = existingHw?.id ?? randomUUID();
    const osVal = VALID_OS.has(String(hw.os)) ? String(hw.os) : 'windows';

    db.prepare(`
      INSERT INTO hardware_profiles (
        id, user_id, os, os_version, cpu_model, cpu_cores, cpu_arch,
        ram_gb, gpu_model, gpu_type, vram_gb, free_storage_gb, total_storage_gb,
        detected_automatically, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        os = excluded.os,
        os_version = excluded.os_version,
        cpu_model = excluded.cpu_model,
        cpu_cores = excluded.cpu_cores,
        cpu_arch = excluded.cpu_arch,
        ram_gb = excluded.ram_gb,
        gpu_model = excluded.gpu_model,
        gpu_type = excluded.gpu_type,
        vram_gb = excluded.vram_gb,
        free_storage_gb = excluded.free_storage_gb,
        total_storage_gb = excluded.total_storage_gb,
        detected_automatically = excluded.detected_automatically,
        updated_at = excluded.updated_at
    `).run(
      hwId,
      userId,
      osVal,
      String(hw.osVersion || '11').slice(0, 64),
      String(hw.cpuModel || 'Unknown CPU').slice(0, 128),
      clampNumber(hw.cpuCores, 1, 256, 4),
      String(hw.cpuArch || 'x64').slice(0, 32),
      clampNumber(hw.ramGb, 1, 2048, 8),
      String(hw.gpuModel || 'Integrated Graphics').slice(0, 128),
      String(hw.gpuType || 'integrated').slice(0, 32),
      clampNumber(hw.vramGb, 0, 256, 0),
      clampNumber(hw.freeStorageGb, 0, 100000, 50),
      clampNumber(hw.totalStorageGb, 1, 100000, 256),
      hw.detectedAutomatically ? 1 : 0,
      now
    );

    db.prepare(
      'INSERT INTO activity_history (id, type, title, detail, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(randomUUID(), 'onboarding', 'Completed DevLaunch onboarding', `Primary field: ${primaryFieldId}`, 'success', now);
    });

    const user = getPrimaryUser(db);
    const hardware = getHardwareProfile(db, userId);
    return res.json({ user, hardware });
  });

  // Hardware Detection & Update
  app.get('/api/hardware/detect', asyncRoute(async (_req, res) => {
    const user = getPrimaryUser(db);
    const detected = await detectLocalHardware(user?.id ?? 'preview');
    res.json(detected);
  }));

  app.put('/api/hardware', (req, res) => {
    const user = getPrimaryUser(db);
    if (!user) return res.status(400).json({ error: 'Complete onboarding first.' });
    const hw = req.body as Record<string, unknown>;
    const existing = getHardwareProfile(db, user.id);
    const hwId = existing?.id ?? randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO hardware_profiles (
        id, user_id, os, os_version, cpu_model, cpu_cores, cpu_arch,
        ram_gb, gpu_model, gpu_type, vram_gb, free_storage_gb, total_storage_gb,
        detected_automatically, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        os = excluded.os, os_version = excluded.os_version, cpu_model = excluded.cpu_model,
        cpu_cores = excluded.cpu_cores, cpu_arch = excluded.cpu_arch, ram_gb = excluded.ram_gb,
        gpu_model = excluded.gpu_model, gpu_type = excluded.gpu_type, vram_gb = excluded.vram_gb,
        free_storage_gb = excluded.free_storage_gb, total_storage_gb = excluded.total_storage_gb,
        detected_automatically = excluded.detected_automatically, updated_at = excluded.updated_at
    `).run(
      hwId,
      user.id,
      VALID_OS.has(String(hw.os)) ? String(hw.os) : (existing?.os ?? 'windows'),
      String(hw.osVersion || existing?.osVersion || '11').slice(0, 64),
      String(hw.cpuModel || existing?.cpuModel || 'Unknown CPU').slice(0, 128),
      clampNumber(hw.cpuCores ?? existing?.cpuCores, 1, 256, existing?.cpuCores ?? 4),
      String(hw.cpuArch || existing?.cpuArch || 'x64').slice(0, 32),
      clampNumber(hw.ramGb ?? existing?.ramGb, 1, 2048, existing?.ramGb ?? 8),
      String(hw.gpuModel || existing?.gpuModel || 'Integrated Graphics').slice(0, 128),
      String(hw.gpuType || existing?.gpuType || 'integrated').slice(0, 32),
      clampNumber(hw.vramGb ?? existing?.vramGb, 0, 256, existing?.vramGb ?? 0),
      clampNumber(hw.freeStorageGb ?? existing?.freeStorageGb, 0, 100000, existing?.freeStorageGb ?? 50),
      clampNumber(hw.totalStorageGb ?? existing?.totalStorageGb, 1, 100000, existing?.totalStorageGb ?? 256),
      hw.detectedAutomatically ? 1 : 0,
      now
    );

    return res.json(getHardwareProfile(db, user.id));
  });

  // Fields & Comparisons & Field Switcher
  app.get('/api/fields', (_req, res) => {
    res.json({
      fields: listAllFields(db),
      comparisons: listComparisons(db),
    });
  });

  app.post('/api/fields', (req, res) => {
    const b = req.body as Record<string, unknown>;
    const name = String(b.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Field name is required.' });
    if (name.length > 80) return res.status(400).json({ error: 'The field name can have at most 80 characters.' });
    const lists = ['essentialSkills', 'languages', 'industryApplications', 'careerOpportunities', 'recommendedLearningOrder'] as const;
    const badList = lists.find((k) => b[k] !== undefined && !isStringList(b[k], 30, 200));
    if (badList) return res.status(400).json({ error: `${badList} must be a list of at most 30 short texts.` });
    const id = sanitizeSlugId(String(b.id || name));
    if (!id) return res.status(400).json({ error: 'Valid field slug/id is required.' });
    if (listAllFields(db).some((f) => f.id === id)) {
      return res.status(409).json({ error: 'A field with this name already exists.' });
    }
    db.prepare(`
      INSERT INTO technical_fields (
        id, slug, name, category, summary, what_professionals_do,
        essential_skills, languages, industry_applications, beginner_difficulty,
        career_opportunities, recommended_learning_order,
        min_ram_gb, recommended_ram_gb, gpu_required, min_storage_gb
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      id,
      name,
      pick(b.category, VALID_FIELD_CATEGORIES, 'cs_it'),
      String(b.summary || `${name} discipline.`).slice(0, 2000),
      String(b.whatProfessionalsDo || `Design and build ${name} solutions.`).slice(0, 2000),
      JSON.stringify(b.essentialSkills || ['Problem Solving', 'Git']),
      JSON.stringify(b.languages || ['Python']),
      JSON.stringify(b.industryApplications || ['Technology']),
      pick(b.beginnerDifficulty, VALID_DIFFICULTY, 'moderate'),
      JSON.stringify(b.careerOpportunities || [`${name} Specialist`]),
      JSON.stringify(b.recommendedLearningOrder || ['Foundations', 'Core Tools', 'Applied Projects']),
      clampNumber(b.minRamGb, 1, 2048, 8),
      clampNumber(b.recommendedRamGb, 1, 2048, 16),
      b.gpuRequired ? 1 : 0,
      clampNumber(b.minStorageGb, 0, 100000, 20)
    );
    return res.status(201).json({ id, name });
  });

  app.post('/api/fields/active', (req, res) => {
    const user = getPrimaryUser(db);
    if (!user) return res.status(400).json({ error: 'Complete onboarding first.' });
    const { action, fieldId } = req.body as { action: 'add' | 'remove' | 'set_primary'; fieldId: string };
    if (!fieldId) return res.status(400).json({ error: 'fieldId is required.' });
    if (!['add', 'remove', 'set_primary'].includes(action)) return res.status(400).json({ error: 'Unknown action.' });
    // Removing must still work for a field that no longer exists; adding only for one that does
    if (typeof fieldId !== 'string' || (action !== 'remove' && !knownField(fieldId))) {
      return res.status(400).json({ error: 'Unknown field.' });
    }

    let active = [...user.activeFieldIds];
    let primary = user.primaryFieldId;

    if (action === 'add') {
      if (!active.includes(fieldId)) active.push(fieldId);
    } else if (action === 'remove') {
      active = active.filter((id) => id !== fieldId);
      if (active.length === 0) active = [primary];
      if (primary === fieldId) primary = active[0];
    } else if (action === 'set_primary') {
      primary = fieldId;
      if (!active.includes(fieldId)) active.push(fieldId);
    }

    const now = new Date().toISOString();
    withTransaction(db, () => {
      db.prepare('UPDATE users SET primary_field_id = ?, active_field_ids = ?, updated_at = ? WHERE id = ?').run(
        primary,
        JSON.stringify(active),
        now,
        user.id
      );
      db.prepare(
        'INSERT INTO activity_history (id, type, title, detail, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(randomUUID(), 'field_switch', `Updated career path (${action})`, `Field: ${fieldId}`, 'info', now);
    });

    return res.json(getPrimaryUser(db));
  });

  // Toolkits & Hardware Evaluation & Local Scan
  app.get('/api/toolkits', (req, res) => {
    const user = getPrimaryUser(db);
    const fieldId = String(req.query.fieldId || user?.primaryFieldId || 'data-science');
    const allTools = listAllTools(db);
    const mappings = listFieldMappings(db, fieldId);
    const hw = user ? getHardwareProfile(db, user.id) : null;

    const statusRows = db.prepare('SELECT * FROM installed_tool_status').all() as Array<Record<string, unknown>>;
    const statusMap = new Map(
      statusRows.map((r) => [
        String(r.tool_id),
        {
          toolId: String(r.tool_id),
          installed: Boolean(r.installed),
          detectedVersion: r.detected_version ? String(r.detected_version) : null,
          latestKnownVersion: r.latest_known_version ? String(r.latest_known_version) : null,
          updateAvailable: Boolean(r.update_available),
          updateStatus: String(r.update_status),
          detectionSource: r.detection_source ? String(r.detection_source) : null,
          executablePath: r.executable_path ? String(r.executable_path) : null,
          checkedAt: String(r.checked_at),
        },
      ])
    );

    const otherFieldTools = new Set<string>();
    if (user) {
      for (const otherId of user.activeFieldIds) {
        if (otherId === fieldId) continue;
        for (const om of listFieldMappings(db, otherId)) {
          otherFieldTools.add(om.toolId);
        }
      }
    }

    const items = mappings
      .map((m) => {
        const tool = allTools.find((t) => t.id === m.toolId);
        if (!tool) return null;
        const hardwareEvaluation = evaluateToolForHardware(tool, hw, allTools);
        const installedStatus = statusMap.get(tool.id) ?? null;
        const personalization = scoreToolForUser(
          tool,
          m.priority,
          m.role,
          hardwareEvaluation,
          user?.experienceLevel ?? 'beginner',
          user?.toolPreference ?? 'balanced',
          user?.budgetPreference ?? 'free_only',
          Boolean(installedStatus?.installed),
          hw?.os ?? 'windows',
          allTools,
          m.reason
        );
        return {
          mapping: m,
          tool,
          hardwareEvaluation,
          installedStatus,
          sharedAcrossFields: otherFieldTools.has(tool.id),
          personalization,
        };
      })
      .filter(Boolean)
      .sort((a: any, b: any) => b.personalization.personalizedScore - a.personalization.personalizedScore);

    res.json({
      fieldId,
      hardwareTier: hw ? classifyHardwareTier(hw) : 'balanced',
      items,
    });
  });

  app.get('/api/tools', (_req, res) => {
    const allTools = listAllTools(db);
    const statusRows = db.prepare('SELECT * FROM installed_tool_status').all() as Array<Record<string, unknown>>;
    const statusMap = new Map(
      statusRows.map((r) => [
        String(r.tool_id),
        {
          toolId: String(r.tool_id),
          installed: Boolean(r.installed),
          detectedVersion: r.detected_version ? String(r.detected_version) : null,
          latestKnownVersion: r.latest_known_version ? String(r.latest_known_version) : null,
          updateAvailable: Boolean(r.update_available),
          updateStatus: String(r.update_status),
          detectionSource: r.detection_source ? String(r.detection_source) : null,
          executablePath: r.executable_path ? String(r.executable_path) : null,
          checkedAt: String(r.checked_at),
        },
      ])
    );
    res.json({
      tools: allTools.map((t) => ({ tool: t, installedStatus: statusMap.get(t.id) ?? null })),
    });
  });

  app.post('/api/tools/scan', asyncRoute(async (_req, res) => {
    const tools = listAllTools(db);
    const results = (await scans('tools', () => scanTools(tools))) as Awaited<ReturnType<typeof scanTools>>;

    const upsert = db.prepare(`
      INSERT INTO installed_tool_status (
        tool_id, installed, detected_version, latest_known_version, update_available, update_status,
        detection_source, executable_path, checked_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(tool_id) DO UPDATE SET
        installed = excluded.installed,
        detected_version = excluded.detected_version,
        latest_known_version = excluded.latest_known_version,
        update_available = excluded.update_available,
        update_status = excluded.update_status,
        detection_source = excluded.detection_source,
        executable_path = excluded.executable_path,
        checked_at = excluded.checked_at
    `);

    // The scan has finished: nothing is awaited while the transaction is open
    withTransaction(db, () => {
      for (const s of results) {
        upsert.run(
          s.toolId,
          s.installed ? 1 : 0,
          s.detectedVersion,
          s.latestKnownVersion,
          s.updateAvailable ? 1 : 0,
          s.updateStatus,
          s.detectionSource,
          s.executablePath,
          s.checkedAt
        );
      }
    });

    res.json({ scannedCount: results.length, installedCount: results.filter((r) => r.installed).length, results });
  }));

  // Installation Center
  app.get('/api/install/jobs', (_req, res) => {
    res.json({ jobs: listInstallationJobs(db) });
  });

  app.post('/api/install/queue', (req, res) => {
    const { toolIds, update } = req.body as { toolIds?: unknown; update?: unknown };
    if (!Array.isArray(toolIds) || toolIds.length === 0 || toolIds.some((id) => typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id))) {
      return res.status(400).json({ error: 'toolIds must be a non-empty array of valid tool IDs.' });
    }
    const plan = planInstallations(db, listAllTools(db), toolIds as string[], { update: update === true });
    if (plan.jobs.length === 0 && plan.skipped.every((x) => x.reason === 'unknown_tool')) return res.status(404).json({ error: 'No matching tools with installation recipes found.' });
    // Nothing queued is not an error: the person gets the reasons in plain words
    return res.status(plan.jobs.length ? 201 : 200).json(plan);
  });

  app.post('/api/install/jobs/:id/approve', asyncRoute(async (req, res) => {
    const job = await approveAndRunJob(db, String(req.params.id));
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    return res.json({ job });
  }));

  app.post('/api/install/jobs/:id/cancel', (req, res) => {
    const job = cancelInstallationJob(db, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    return res.json({ job });
  });

  app.post('/api/install/jobs/:id/retry', (req, res) => {
    const job = retryInstallationJob(db, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    return res.json({ job });
  });

  // Environment Doctor
  app.get('/api/doctor/reports', (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM diagnostic_reports ORDER BY ran_at DESC LIMIT 10')
      .all() as Array<Record<string, unknown>>;
    res.json({
      reports: rows.map((r) => ({
        id: String(r.id),
        mode: r.mode,
        fieldId: r.field_id ? String(r.field_id) : undefined,
        ranAt: String(r.ran_at),
        summary: JSON.parse(String(r.summary)),
        issues: JSON.parse(String(r.issues)),
      })),
    });
  });

  app.post('/api/doctor/scan', asyncRoute(async (req, res) => {
    const { mode = 'quick', fieldId } = (req.body || {}) as { mode?: 'quick' | 'full' | 'field'; fieldId?: string };
    if (!VALID_DIAG_MODES.has(mode)) {
      return res.status(400).json({ error: 'Invalid diagnostic scan mode.' });
    }
    if (fieldId !== undefined && fieldId !== null && !knownField(fieldId)) {
      return res.status(400).json({ error: 'Unknown field.' });
    }
    const report = await scans(`doctor:${mode}:${fieldId ?? ''}`, () => runEnvironmentScan(db, mode, fieldId ?? undefined));
    return res.json({ report });
  }));

  app.post('/api/doctor/fix', asyncRoute(async (req, res) => {
    const { fixId } = req.body as { fixId?: string };
    if (!fixId || typeof fixId !== 'string') return res.status(400).json({ error: 'fixId is required.' });
    const result = await applySafeDiagnosticFix(db, fixId);
    return res.json(result);
  }));

  // Learning Roadmaps & Learning Intelligence
  app.get('/api/roadmaps', (req, res) => {
    const fieldId = req.query.fieldId ? String(req.query.fieldId) : undefined;
    res.json({ roadmaps: listRoadmaps(db, fieldId) });
  });

  app.get('/api/learning/intelligence', (req, res) => {
    const user = getPrimaryUser(db);
    const fieldId = String(req.query.fieldId || user?.primaryFieldId || 'data-science');
    const roadmap = listRoadmaps(db, fieldId)[0] ?? null;
    const skillGap = computeSkillGapAnalysis(db, fieldId);
    const nextAction = computeNextLearningAction(db, fieldId);
    const projects = listProjects(db, fieldId);
    // A stage can recommend a resource that belongs to another field, so those must be included
    const wanted = new Set(roadmap?.milestones.flatMap((m) => m.recommendedResourceIds));
    const resources = listResources(db).filter((r) => r.fieldId === fieldId || wanted.has(r.id));
    res.json({ roadmap, skillGap, nextAction, projects, resources });
  });

  app.post('/api/roadmaps/reset', (req, res) => {
    const { fieldId, confirm } = req.body as { fieldId?: string; confirm?: boolean };
    if (!fieldId || confirm !== true) {
      return res.status(400).json({ error: 'Explicit confirm: true and fieldId are required to reset progress.' });
    }
    const roadmap = listRoadmaps(db, fieldId)[0];
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found for field.' });
    withTransaction(db, () => {
      db.prepare(
        "UPDATE roadmap_milestones SET status = 'not_started', completed = 0, completed_exercises = 0 WHERE roadmap_id = ?"
      ).run(roadmap.id);
      db.prepare(
        'INSERT INTO activity_history (id, type, title, detail, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(randomUUID(), 'roadmap', `Reset roadmap progress`, `Field: ${fieldId}`, 'info', new Date().toISOString());
    });
    return res.json({ ok: true });
  });

  app.patch('/api/roadmaps/milestones/:id', (req, res) => {
    const { completed, status, completedExercises, notes } = req.body as {
      completed?: boolean;
      status?: string;
      completedExercises?: number;
      notes?: string;
    };
    if (status !== undefined && !VALID_MILESTONE_STATUS.has(status)) {
      return res.status(400).json({ error: 'Invalid milestone status.' });
    }
    const existing = db.prepare('SELECT * FROM roadmap_milestones WHERE id = ?').get(req.params.id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) return res.status(404).json({ error: 'Milestone not found.' });

    const nextStatus = status ?? (completed !== undefined ? (completed ? 'completed' : 'not_started') : String(existing.status || 'not_started'));
    const nextCompleted = nextStatus === 'completed' ? 1 : 0;
    const nextExercises =
      completedExercises !== undefined ? clampNumber(completedExercises, 0, 100, 0) : Number(existing.completed_exercises || 0);
    const nextNotes = notes !== undefined ? String(notes).slice(0, 2000) : String(existing.notes || '');

    withTransaction(db, () => {
    db.prepare('UPDATE roadmap_milestones SET status = ?, completed = ?, completed_exercises = ?, notes = ? WHERE id = ?').run(
      nextStatus,
      nextCompleted,
      nextExercises,
      nextNotes,
      req.params.id
    );

    if (nextStatus === 'completed' || nextStatus === 'in_progress') {
      db.prepare(
        'INSERT INTO activity_history (id, type, title, detail, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(
        randomUUID(),
        'roadmap',
        `${nextStatus === 'completed' ? 'Completed' : 'Started'} milestone: ${String(existing.title)}`,
        String(existing.stage_title),
        'success',
        new Date().toISOString()
      );
    }
    });

    return res.json({ ok: true, status: nextStatus, completed: Boolean(nextCompleted) });
  });

  registerLearningRoutes(app, db);

  // Project Lab
  app.get('/api/projects', (req, res) => {
    const fieldId = req.query.fieldId ? String(req.query.fieldId) : undefined;
    res.json({ projects: listProjects(db, fieldId) });
  });

  app.patch('/api/projects/:id', (req, res) => {
    const { status, githubUrl, notes, completedStages } = req.body as {
      status?: string;
      githubUrl?: string;
      notes?: string;
      completedStages?: unknown;
    };
    if (status !== undefined && !VALID_PROJECT_STATUS.has(status)) {
      return res.status(400).json({ error: 'Invalid project status.' });
    }
    if (githubUrl !== undefined && !isSafeHttpUrl(githubUrl)) {
      return res.status(400).json({ error: 'Invalid repository URL. Must start with http:// or https://.' });
    }
    if (completedStages !== undefined && (!Array.isArray(completedStages) || completedStages.some((x) => !Number.isInteger(x) || x < 0))) {
      return res.status(400).json({ error: 'completedStages must be an array of non-negative integers.' });
    }
    const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) return res.status(404).json({ error: 'Project not found.' });

    const nextCompletedStages =
      completedStages !== undefined ? JSON.stringify(completedStages) : String(existing.completed_stages || '[]');

    db.prepare('UPDATE projects SET status = ?, github_url = ?, notes = ?, completed_stages = ? WHERE id = ?').run(
      status ?? String(existing.status),
      githubUrl ?? String(existing.github_url || ''),
      notes !== undefined ? String(notes).slice(0, 2000) : String(existing.notes || ''),
      nextCompletedStages,
      req.params.id
    );
    return res.json({ ok: true });
  });

  // Knowledge Center & Bookmarks
  app.get('/api/resources', (req, res) => {
    const fieldId = req.query.fieldId ? String(req.query.fieldId) : undefined;
    res.json({ resources: listResources(db, fieldId) });
  });

  app.post('/api/bookmarks/toggle', (req, res) => {
    const { itemType, itemId } = req.body as { itemType: string; itemId: string };
    if (typeof itemType !== 'string' || typeof itemId !== 'string' || !itemType || !itemId || itemType.length > 32 || itemId.length > 200) {
      return res.status(400).json({ error: 'itemType and itemId are required.' });
    }
    const existing = db
      .prepare('SELECT * FROM bookmarks WHERE item_type = ? AND item_id = ?')
      .get(itemType, itemId);
    if (existing) {
      db.prepare('DELETE FROM bookmarks WHERE item_type = ? AND item_id = ?').run(itemType, itemId);
      return res.json({ bookmarked: false });
    }
    db.prepare('INSERT INTO bookmarks (item_type, item_id, created_at) VALUES (?, ?, ?)').run(
      itemType,
      itemId,
      new Date().toISOString()
    );
    return res.json({ bookmarked: true });
  });

  // Environment Profiles
  app.get('/api/environments', (_req, res) => {
    const rows = db.prepare('SELECT * FROM environment_profiles ORDER BY created_at DESC').all() as Array<
      Record<string, unknown>
    >;
    res.json({
      environments: rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        fieldId: String(r.field_id),
        runtimeType: String(r.runtime_type),
        runtimeVersion: String(r.runtime_version),
        packages: JSON.parse(String(r.packages)),
        envVars: JSON.parse(String(r.env_vars)),
        exportManifest: String(r.export_manifest),
        createdAt: String(r.created_at),
      })),
    });
  });

  app.post('/api/environments', (req, res) => {
    const b = req.body as Record<string, unknown>;
    const name = String(b.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Environment name is required.' });
    if (name.length > 80) return res.status(400).json({ error: 'The environment name can have at most 80 characters.' });
    const packages = Array.isArray(b.packages) ? b.packages.map(String) : [];
    if (packages.length > 100) return res.status(400).json({ error: 'An environment can list at most 100 packages.' });
    // Package names end up in a manifest the learner runs on their own computer, so only characters that package names use are accepted
    const badPackage = packages.find((p) => !/^[A-Za-z0-9@][A-Za-z0-9@._/~^<>=!*,+[\] -]{0,99}$/.test(p) || /[;&|`$(){}\\'"\r\n]/.test(p));
    if (badPackage !== undefined) {
      return res.status(400).json({ error: `"${badPackage.slice(0, 40)}" is not a valid package name. Use letters, numbers and . _ - @ / only, with an optional version such as ==1.2.` });
    }
    const runtimeType = String(b.runtimeType || 'python_venv');
    if (!VALID_RUNTIME_TYPES.has(runtimeType)) {
      return res.status(400).json({ error: 'Invalid runtimeType.' });
    }
    const envVars = b.envVars ?? {};
    if (!isPlainObject(envVars) || Object.keys(envVars).length > 50 || Object.entries(envVars).some(([k, v]) => !/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(k) || typeof v !== 'string' || v.length > 500)) {
      return res.status(400).json({ error: 'Environment variables must be names with text values.' });
    }
    if (b.fieldId !== undefined && !knownField(b.fieldId)) return res.status(400).json({ error: 'Unknown field.' });
    const manifest =
      runtimeType === 'nodejs'
        ? JSON.stringify({ name: name.toLowerCase().replace(/\s+/g, '-'), dependencies: Object.fromEntries(packages.map((p) => [p, 'latest'])) }, null, 2)
        : packages.join('\n') + '\n';

    const id = randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO environment_profiles (
        id, name, field_id, runtime_type, runtime_version, packages, env_vars, export_manifest, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      String(b.fieldId || 'data-science'),
      runtimeType,
      String(b.runtimeVersion || '3.12').slice(0, 32),
      JSON.stringify(packages),
      JSON.stringify(envVars),
      manifest,
      now
    );

    return res.status(201).json({ id, name, exportManifest: manifest });
  });

  app.delete('/api/environments/:id', (req, res) => {
    db.prepare('DELETE FROM environment_profiles WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  // AI Assistant & LLM Settings
  app.get('/api/ai/history', (_req, res) => {
    const rows = db
      .prepare('SELECT id, role, content, created_at FROM ai_conversations ORDER BY created_at ASC LIMIT 60')
      .all() as Array<Record<string, unknown>>;
    res.json({
      messages: rows.map((r) => ({
        id: String(r.id),
        role: String(r.role),
        content: String(r.content),
        createdAt: String(r.created_at),
      })),
    });
  });

  app.post('/api/ai/chat', asyncRoute(async (req, res) => {
    const { message } = req.body as { message?: string };
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'message is required.' });
    }
    if (message.length > MAX_CHAT_MESSAGE) {
      return res.status(400).json({ error: `A message can have at most ${MAX_CHAT_MESSAGE} characters.` });
    }
    const result = await askAssistant(db, message.trim());
    return res.json(result);
  }));

  app.get('/api/settings/llm', (_req, res) => {
    res.json(getLlmConfigMasked(db));
  });

  app.put('/api/settings/llm', (req, res) => {
    try {
      const { keyRemoved } = saveLlmConfig(db, req.body);
      return res.json({ ...getLlmConfigMasked(db), keyRemoved });
    } catch (err) {
      if (err instanceof LlmConfigError) return res.status(400).json({ error: err.message });
      throw err;
    }
  });

  // Dashboard Summary
  app.get('/api/dashboard', (_req, res) => {
    const user = getPrimaryUser(db);
    const hardware = user ? getHardwareProfile(db, user.id) : null;
    const fields = listAllFields(db);
    const primaryField = fields.find((f) => f.id === user?.primaryFieldId) ?? null;
    const activeFields = (user?.activeFieldIds ?? [])
      .map((id) => fields.find((f) => f.id === id))
      .filter(Boolean);

    const installedStatuses = db
      .prepare('SELECT * FROM installed_tool_status')
      .all() as Array<Record<string, unknown>>;
    const installedCount = installedStatuses.filter((s) => Boolean(s.installed)).length;
    const updatesCount = installedStatuses.filter((s) => Boolean(s.update_available)).length;

    // Web apps cannot be installed, so they do not count towards toolkit readiness
    const webAppIds = new Set(listAllTools(db).filter((t) => t.isCloudBased).map((t) => t.id));
    const toolkitMappings = user ? listFieldMappings(db, user.primaryFieldId).filter((m) => !webAppIds.has(m.toolId)) : [];
    const installedSet = new Set(installedStatuses.filter((s) => Boolean(s.installed)).map((s) => String(s.tool_id)));
    const toolkitInstalled = toolkitMappings.filter((m) => installedSet.has(m.toolId)).length;
    const toolkitCompletionPct =
      toolkitMappings.length > 0 ? Math.round((toolkitInstalled / toolkitMappings.length) * 100) : 0;

    const pendingJobs = listInstallationJobs(db).filter((j) =>
      ['awaiting_approval', 'queued', 'validating', 'downloading', 'installing', 'verifying'].includes(j.status)
    ).length;

    const latestDiagRow = db
      .prepare('SELECT * FROM diagnostic_reports ORDER BY ran_at DESC LIMIT 1')
      .get() as Record<string, unknown> | undefined;

    const roadmaps = user ? listRoadmaps(db, user.primaryFieldId) : [];
    const currentRoadmap = roadmaps[0] ?? null;
    const projects = user ? listProjects(db, user.primaryFieldId) : [];
    const skillGap = user ? computeSkillGapAnalysis(db, user.primaryFieldId) : null;
    const nextAction = user ? computeNextLearningAction(db, user.primaryFieldId) : null;
    const activity = db
      .prepare('SELECT * FROM activity_history ORDER BY created_at DESC LIMIT 10')
      .all() as Array<Record<string, unknown>>;

    res.json({
      user,
      hardware,
      hardwareTier: hardware ? classifyHardwareTier(hardware) : 'balanced',
      primaryField,
      activeFields,
      stats: {
        installedCount,
        updatesCount,
        toolkitCompletionPct,
        toolkitTotal: toolkitMappings.length,
        toolkitInstalled,
        pendingJobs,
      },
      latestDiagnostic: latestDiagRow
        ? {
            id: String(latestDiagRow.id),
            mode: latestDiagRow.mode,
            ranAt: String(latestDiagRow.ran_at),
            summary: JSON.parse(String(latestDiagRow.summary)),
          }
        : null,
      currentRoadmap,
      learningNext: user ? nextLearningStep(db, user.primaryFieldId) : null,
      // The overview only counts them; the full list (large) is loaded by the Project Lab
      projects: projects.map((p) => ({ id: p.id, title: p.title, status: p.status })),
      learningIntelligence: {
        skillGap,
        nextAction,
      },
      recentActivity: activity.map((a) => ({
        id: String(a.id),
        type: String(a.type),
        title: String(a.title),
        detail: String(a.detail),
        status: String(a.status),
        createdAt: String(a.created_at),
      })),
    });
  });

  // Local Beta Feedback (stored in SQLite only, never uploaded automatically)
  app.get('/api/feedback', (_req, res) => {
    const rows = db.prepare('SELECT * FROM beta_feedback ORDER BY created_at DESC LIMIT 100').all() as Array<
      Record<string, unknown>
    >;
    res.json({
      feedback: rows.map((r) => ({
        id: String(r.id),
        category: String(r.category),
        title: String(r.title),
        description: String(r.description),
        contextFieldId: r.context_field_id ? String(r.context_field_id) : null,
        section: r.section ? String(r.section) : null,
        toolId: r.tool_id ? String(r.tool_id) : null,
        status: String(r.status),
        createdAt: String(r.created_at),
      })),
    });
  });

  app.post('/api/feedback', (req, res) => {
    const { category, title, description, contextFieldId, section, toolId } = req.body as {
      category?: string;
      title?: string;
      description?: string;
      contextFieldId?: string;
      section?: string;
      toolId?: string;
    };
    if (!category || !VALID_FEEDBACK_CATEGORIES.has(category)) {
      return res.status(400).json({ error: 'Invalid feedback category.' });
    }
    const cleanTitle = String(title || '').trim().slice(0, 140);
    if (!cleanTitle) {
      return res.status(400).json({ error: 'Feedback title is required.' });
    }
    const cleanDesc = String(description || '').trim().slice(0, 2000);
    const cleanSection = section ? String(section).trim().slice(0, 64) : null;
    const cleanToolId = toolId ? String(toolId).trim().slice(0, 64) : null;
    const id = randomUUID();
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO beta_feedback (id, category, title, description, context_field_id, section, tool_id, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, category, cleanTitle, cleanDesc, contextFieldId ?? null, cleanSection, cleanToolId, 'saved_locally', now);

    return res.status(201).json({
      id,
      category,
      title: cleanTitle,
      description: cleanDesc,
      section: cleanSection,
      toolId: cleanToolId,
      status: 'saved_locally',
      createdAt: now,
    });
  });

  app.delete('/api/feedback/:id', (req, res) => {
    db.prepare('DELETE FROM beta_feedback WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  // Activity, Export & Data Deletion
  app.get('/api/activity', (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM activity_history ORDER BY created_at DESC LIMIT 100')
      .all() as Array<Record<string, unknown>>;
    res.json({
      activity: rows.map((a) => ({
        id: String(a.id),
        type: String(a.type),
        title: String(a.title),
        detail: String(a.detail),
        status: String(a.status),
        createdAt: String(a.created_at),
      })),
    });
  });

  app.get('/api/export', (_req, res) => {
    const user = getPrimaryUser(db);
    const hardware = user ? getHardwareProfile(db, user.id) : null;
    res.json({
      exportedAt: new Date().toISOString(),
      user,
      hardware,
      roadmaps: listRoadmaps(db),
      projects: listProjects(db),
    });
  });

  // Safe Timestamped Backup & Restore (never overwrites existing backups silently)
  const getBackupDir = () => {
    const dbPath = process.env.DEVLAUNCH_DB_PATH;
    const baseDir = dbPath && dbPath !== ':memory:' ? path.dirname(dbPath) : path.resolve(process.cwd(), 'data');
    const dir = path.join(baseDir, 'backups');
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  };

  app.get('/api/backups', (_req, res) => {
    const dir = getBackupDir();
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort()
      .reverse()
      .map((f) => {
        const stat = fs.statSync(path.join(dir, f));
        return { filename: f, sizeBytes: stat.size, createdAt: stat.mtime.toISOString() };
      });
    res.json({ backups: files });
  });

  app.post('/api/backups/create', (_req, res) => {
    const dir = getBackupDir();
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    let filename = `devlaunch-backup-${stamp}.json`;
    let target = path.join(dir, filename);
    if (fs.existsSync(target)) {
      filename = `devlaunch-backup-${stamp}-${randomUUID().slice(0, 6)}.json`;
      target = path.join(dir, filename);
    }

    const user = getPrimaryUser(db);
    const hardware = user ? getHardwareProfile(db, user.id) : null;
    const milestones = db.prepare('SELECT id, completed, status, completed_exercises, notes FROM roadmap_milestones').all();
    const projects = db.prepare('SELECT id, status, github_url, notes, completed_stages FROM projects').all();
    const environments = db.prepare('SELECT * FROM environment_profiles').all();
    const bookmarks = db.prepare('SELECT * FROM bookmarks').all();
    const feedback = db.prepare('SELECT * FROM beta_feedback').all();

    const snapshot = {
      version: 3,
      learning: backupLearning(db),
      createdAt: new Date().toISOString(),
      user,
      hardware,
      milestones,
      projects,
      environments,
      bookmarks,
      feedback,
    };

    // Written beside it first: a backup cut short by a crash or a full disk must never look like a complete one
    const partial = `${target}.part`;
    fs.writeFileSync(partial, JSON.stringify(snapshot, null, 2), 'utf8');
    fs.renameSync(partial, target);
    db.prepare(
      'INSERT INTO activity_history (id, type, title, detail, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(randomUUID(), 'environment', 'Created database backup', filename, 'success', new Date().toISOString());

    return res.status(201).json({ filename, createdAt: snapshot.createdAt });
  });

  app.post('/api/backups/restore', (req, res) => {
    const { filename } = req.body as { filename?: string };
    if (!filename || !/^[a-zA-Z0-9._-]+\.json$/.test(filename)) {
      return res.status(400).json({ error: 'Invalid backup filename.' });
    }
    const dir = getBackupDir();
    const target = path.join(dir, filename);
    if (!fs.existsSync(target)) {
      return res.status(404).json({ error: 'Backup file not found.' });
    }

    let parsedBackup: unknown;
    try {
      parsedBackup = JSON.parse(fs.readFileSync(target, 'utf8'));
    } catch {
      parsedBackup = null;
    }
    if (!parsedBackup || typeof parsedBackup !== 'object' || Array.isArray(parsedBackup)) {
      return res.status(400).json({ error: 'This backup file is damaged and was not restored.' });
    }
    const damaged = damagedBackupPart(parsedBackup as Record<string, unknown>);
    if (damaged) {
      return res.status(400).json({ error: `This backup file is damaged (${damaged}) and was not restored. Nothing was changed.` });
    }
    const snapshot = parsedBackup as {
      user?: any;
      hardware?: any;
      // status, completed_exercises, completed_stages, bookmarks and feedback are absent in version 1 backups
      milestones?: Array<{ id: string; completed: number; status?: string; completed_exercises?: number; notes: string }>;
      projects?: Array<{ id: string; status: string; github_url: string; notes: string; completed_stages?: string }>;
      environments?: Array<Record<string, any>>;
      bookmarks?: Array<Record<string, any>>;
      feedback?: Array<Record<string, any>>;
    };

    // DevLaunch has one local user: restore onto the current profile instead of adding a second, hidden one
    const userId = getPrimaryUser(db)?.id ?? snapshot.user?.id;
    const hardwareId = (userId && getHardwareProfile(db, userId)?.id) ?? snapshot.hardware?.id;

    try {
      withTransaction(db, () => {
      if (snapshot.user) {
        const u = snapshot.user;
        db.prepare(`
          INSERT INTO users (
            id, username, primary_field_id, active_field_ids, experience_level,
            status, primary_goal, budget_preference, tool_preference, onboarding_completed, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            username = excluded.username,
            primary_field_id = excluded.primary_field_id,
            active_field_ids = excluded.active_field_ids,
            experience_level = excluded.experience_level,
            status = excluded.status,
            primary_goal = excluded.primary_goal,
            budget_preference = excluded.budget_preference,
            tool_preference = excluded.tool_preference,
            onboarding_completed = excluded.onboarding_completed,
            updated_at = excluded.updated_at
        `).run(
          userId, String(u.username ?? '').slice(0, 80), knownField(u.primaryFieldId) ? u.primaryFieldId : (getPrimaryUser(db)?.primaryFieldId ?? 'data-science'),
          JSON.stringify((u.activeFieldIds || []).filter(knownField)),
          pick(u.experienceLevel, VALID_EXPERIENCE, 'beginner'), pick(u.status, VALID_USER_STATUS, 'student'), pick(u.primaryGoal, VALID_GOALS, 'university'),
          pick(u.budgetPreference, VALID_BUDGETS, 'free_only'), pick(u.toolPreference, VALID_TOOL_PREFERENCES, 'balanced'),
          u.onboardingCompleted ? 1 : 0, String(u.createdAt ?? new Date().toISOString()), new Date().toISOString()
        );
      }
      if (snapshot.hardware) {
        const h = snapshot.hardware;
        db.prepare(`
          INSERT INTO hardware_profiles (
            id, user_id, os, os_version, cpu_model, cpu_cores, cpu_arch,
            ram_gb, gpu_model, gpu_type, vram_gb, free_storage_gb, total_storage_gb,
            detected_automatically, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            os = excluded.os, os_version = excluded.os_version, cpu_model = excluded.cpu_model,
            cpu_cores = excluded.cpu_cores, cpu_arch = excluded.cpu_arch, ram_gb = excluded.ram_gb,
            gpu_model = excluded.gpu_model, gpu_type = excluded.gpu_type, vram_gb = excluded.vram_gb,
            free_storage_gb = excluded.free_storage_gb, total_storage_gb = excluded.total_storage_gb,
            detected_automatically = excluded.detected_automatically, updated_at = excluded.updated_at
        `).run(
          hardwareId, userId, pick(h.os, VALID_OS, 'windows'), String(h.osVersion ?? '').slice(0, 64), String(h.cpuModel ?? '').slice(0, 128),
          clampNumber(h.cpuCores, 1, 256, 4), String(h.cpuArch ?? 'x64').slice(0, 32), clampNumber(h.ramGb, 1, 2048, 8),
          String(h.gpuModel ?? '').slice(0, 128), String(h.gpuType ?? 'integrated').slice(0, 32), clampNumber(h.vramGb, 0, 256, 0),
          clampNumber(h.freeStorageGb, 0, 100000, 50), clampNumber(h.totalStorageGb, 1, 100000, 256),
          h.detectedAutomatically ? 1 : 0, new Date().toISOString()
        );
      }
      if (Array.isArray(snapshot.milestones)) {
        const updMs = db.prepare(
          'UPDATE roadmap_milestones SET completed = ?, status = ?, completed_exercises = COALESCE(?, completed_exercises), notes = ? WHERE id = ?'
        );
        for (const m of snapshot.milestones) {
          const status = m.status && VALID_MILESTONE_STATUS.has(m.status) ? m.status : m.completed ? 'completed' : 'not_started';
          updMs.run(status === 'completed' ? 1 : 0, status, m.completed_exercises ?? null, m.notes || '', m.id);
        }
      }
      if (Array.isArray(snapshot.projects)) {
        const updPr = db.prepare(
          'UPDATE projects SET status = ?, github_url = ?, notes = ?, completed_stages = COALESCE(?, completed_stages) WHERE id = ?'
        );
        for (const p of snapshot.projects) {
          updPr.run(pick(p.status, VALID_PROJECT_STATUS, 'not_started'), isSafeHttpUrl(String(p.github_url || '')) ? String(p.github_url || '') : '', String(p.notes || '').slice(0, 2000), validStages(p.completed_stages), String(p.id));
        }
      }
      restoreLearning(db, (parsedBackup as { learning?: unknown }).learning);
      for (const e of snapshot.environments ?? []) {
        db.prepare(`
          INSERT OR REPLACE INTO environment_profiles
            (id, name, field_id, runtime_type, runtime_version, packages, env_vars, export_manifest, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(e.id, e.name, String(e.field_id ?? 'data-science'), e.runtime_type, String(e.runtime_version ?? ''), stringListJson(e.packages), stringMapJson(e.env_vars), String(e.export_manifest ?? ''), String(e.created_at ?? new Date().toISOString()));
      }
      for (const b of snapshot.bookmarks ?? []) {
        db.prepare('INSERT OR IGNORE INTO bookmarks (item_type, item_id, created_at) VALUES (?, ?, ?)').run(
          b.item_type, b.item_id, b.created_at
        );
      }
      for (const f of snapshot.feedback ?? []) {
        db.prepare(`
          INSERT OR IGNORE INTO beta_feedback
            (id, category, title, description, context_field_id, section, tool_id, status, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          f.id, f.category, f.title, f.description, f.context_field_id ?? null, f.section ?? null, f.tool_id ?? null, f.status, f.created_at
        );
      }
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'The backup could not be restored. Nothing was changed.' });
    }

    return res.json({ ok: true, restored: filename });
  });

  app.delete('/api/user-data', (_req, res) => {
    withTransaction(db, () => {
      db.exec(`
      DELETE FROM ai_conversations;
      DELETE FROM activity_history;
      DELETE FROM diagnostic_reports;
      DELETE FROM installation_jobs;
      DELETE FROM installed_tool_status;
      DELETE FROM hardware_profiles;
      DELETE FROM users;
      DELETE FROM app_settings;
      DELETE FROM learning_journeys;
      DELETE FROM module_progress;
      DELETE FROM learning_item_progress;
      DELETE FROM project_scores;
      DELETE FROM learning_activity;
      DELETE FROM beta_feedback;
      DELETE FROM bookmarks;
      DELETE FROM environment_profiles WHERE id <> 'env-ds-starter';
      UPDATE roadmap_milestones SET completed = 0, status = 'not_started', completed_exercises = 0, notes = '';
      UPDATE projects SET status = 'not_started', github_url = '', notes = '', completed_stages = '[]';
    `);
    });
    res.json({ ok: true });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Unknown API address.' });
  });

  // Serve built frontend static bundle when configured (for Desktop / single-process mode)
  const staticDir = process.env.DEVLAUNCH_STATIC_DIR;
  if (staticDir && fs.existsSync(staticDir)) {
    app.use(express.static(staticDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  // Global error handler: always JSON, and never internal details
  app.use((err: Error & { type?: string }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'The request is not valid JSON.' });
    }
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'The request is too large.' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong in DevLaunch. Details are in the log file.' });
  });

  return app;
}
