import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { APP_VERSION } from '@devlaunch/shared';
import { getDb, initializeSchema } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { evaluateToolForHardware, classifyHardwareTier, scoreToolForUser } from './services/hardwareService.js';
import { encryptSecret, decryptSecret } from './services/cryptoService.js';
import { createSessionToken } from './services/localAccess.js';
import { listAllTools } from './db/queries.js';

// Requests carry the session token, as the DevLaunch window does. Refusals are covered in security.test.ts.
const sessionToken = createSessionToken();
const fetch = (url: string, init: RequestInit = {}) =>
  globalThis.fetch(url, { ...init, headers: { ...init.headers, 'X-DevLaunch-Token': sessionToken } });

describe('DevLaunch API & Core Engines', () => {
  const db = getDb(':memory:');
  seedDatabase(db);
  const app = createApp(db, { sessionToken });
  let server: http.Server;
  let baseUrl: string;

  before(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as { port: number };
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('seeds 45+ technical fields, comparisons, tools, roadmaps, and projects', async () => {
    const res = await fetch(`${baseUrl}/api/fields`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { fields: any[]; comparisons: any[] };
    assert.ok(body.fields.length >= 45, `Expected >=45 fields, got ${body.fields.length}`);
    assert.ok(body.comparisons.length >= 5);
  });

  it('completes onboarding and persists user + hardware profile', async () => {
    const res = await fetch(`${baseUrl}/api/onboarding`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'TestStudent',
        primaryFieldId: 'data-science',
        additionalFieldIds: ['cybersecurity'],
        experienceLevel: 'beginner',
        status: 'student',
        primaryGoal: 'university',
        budgetPreference: 'free_only',
        toolPreference: 'balanced',
        hardware: {
          os: 'windows',
          osVersion: '11',
          cpuModel: 'AMD Ryzen 5',
          cpuCores: 6,
          cpuArch: 'x64',
          ramGb: 24,
          gpuModel: 'AMD Radeon Integrated',
          gpuType: 'integrated',
          vramGb: 0.5,
          freeStorageGb: 120,
          totalStorageGb: 512,
          detectedAutomatically: false,
        },
      }),
    });
    assert.equal(res.status, 200);
    const data = (await res.json()) as { user: any; hardware: any };
    assert.equal(data.user.username, 'TestStudent');
    assert.equal(data.user.primaryFieldId, 'data-science');
    assert.deepEqual(data.user.activeFieldIds, ['data-science', 'cybersecurity']);
    assert.equal(data.hardware.ramGb, 24);
  });

  it('evaluates hardware compatibility and recommends cloud alternatives when VRAM is limited', () => {
    const tools = listAllTools(db);
    const freecad = tools.find((t) => t.id === 'freecad')!;
    const lowVramHw = {
      id: 'hw1',
      userId: 'u1',
      os: 'windows' as const,
      osVersion: '11',
      cpuModel: 'Ryzen 5',
      cpuCores: 6,
      cpuArch: 'x64',
      ramGb: 16,
      gpuModel: 'Integrated Radeon',
      gpuType: 'integrated' as const,
      vramGb: 0,
      freeStorageGb: 100,
      totalStorageGb: 512,
      detectedAutomatically: true,
      updatedAt: new Date().toISOString(),
    };
    const evalResult = evaluateToolForHardware(freecad, lowVramHw, tools);
    assert.equal(evalResult.preferCloud, true);
    assert.equal(evalResult.recommendedAlternativeId, 'onshape');
  });

  it('supports Field Switcher without losing existing setup', async () => {
    const res = await fetch(`${baseUrl}/api/fields/active`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'set_primary', fieldId: 'cybersecurity' }),
    });
    assert.equal(res.status, 200);
    const user = (await res.json()) as { primaryFieldId: string; activeFieldIds: string[] };
    assert.equal(user.primaryFieldId, 'cybersecurity');
    assert.ok(user.activeFieldIds.includes('data-science'));
  });

  it('queues installation jobs in awaiting_approval state with reviewed command preview', async () => {
    const res = await fetch(`${baseUrl}/api/install/queue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolIds: ['python'] }),
    });
    assert.equal(res.status, 201);
    const body = (await res.json()) as { jobs: any[] };
    assert.equal(body.jobs.length, 1);
    assert.equal(body.jobs[0].status, 'awaiting_approval');
    assert.ok(body.jobs[0].command.includes('Python.Python.3.12'));
  });

  it('runs Environment Doctor quick scan and persists report', async () => {
    const res = await fetch(`${baseUrl}/api/doctor/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'quick' }),
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as { report: any };
    assert.equal(body.report.mode, 'quick');
    assert.ok(Array.isArray(body.report.issues));
  });

  it('updates roadmap milestone completion and never leaks LLM API key', async () => {
    const msRes = await fetch(`${baseUrl}/api/roadmaps/milestones/ds-m1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true, notes: 'Completed Python CLI exercise' }),
    });
    assert.equal(msRes.status, 200);

    await fetch(`${baseUrl}/api/settings/llm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'gemini', apiKey: 'secret-test-key', model: 'gemini-2.5-flash' }),
    });

    const llmGet = await fetch(`${baseUrl}/api/settings/llm`);
    const llmBody = (await llmGet.json()) as Record<string, unknown>;
    assert.equal(llmBody.configured, true);
    assert.equal('apiKey' in llmBody, false);

    // Verify API key is encrypted at rest in SQLite
    const rawRow = db.prepare("SELECT value FROM app_settings WHERE key = 'llm_config'").get() as { value: string };
    assert.equal(rawRow.value.includes('secret-test-key'), false);
    assert.ok(rawRow.value.includes('enc:v1:'));
  });

  it('encrypts and decrypts secrets cleanly', () => {
    const cipher = encryptSecret('my-api-key-123');
    assert.ok(cipher.startsWith('enc:v1:'));
    assert.equal(decryptSecret(cipher), 'my-api-key-123');
  });

  it('classifies hardware into lightweight, balanced, and professional tiers', () => {
    const base = {
      id: 'h', userId: 'u', os: 'windows' as const, osVersion: '11',
      cpuModel: 'CPU', cpuCores: 4, cpuArch: 'x64',
      freeStorageGb: 100, totalStorageGb: 512, detectedAutomatically: true, updatedAt: '',
    };
    assert.equal(classifyHardwareTier({ ...base, ramGb: 8, gpuModel: 'UHD', gpuType: 'integrated', vramGb: 0 }), 'lightweight');
    assert.equal(classifyHardwareTier({ ...base, ramGb: 16, gpuModel: 'Radeon', gpuType: 'integrated', vramGb: 0.5 }), 'balanced');
    assert.equal(classifyHardwareTier({ ...base, ramGb: 32, gpuModel: 'RTX 4070', gpuType: 'dedicated', vramGb: 12 }), 'professional');
  });

  it('rejects unsafe URLs, invalid enums, and unknown diagnostic fixes', async () => {
    const badProj = await fetch(`${baseUrl}/api/projects/proj-ds-eda`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ githubUrl: 'javascript:alert(1)' }),
    });
    assert.equal(badProj.status, 400);

    const badStatus = await fetch(`${baseUrl}/api/projects/proj-ds-eda`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'hacked' }),
    });
    assert.equal(badStatus.status, 400);

    const badDiag = await fetch(`${baseUrl}/api/doctor/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'rm_rf' }),
    });
    assert.equal(badDiag.status, 400);

    const badFix = await fetch(`${baseUrl}/api/doctor/fix`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fixId: 'arbitrary-cmd' }),
    });
    const badFixBody = (await badFix.json()) as { ok: boolean; verified: boolean };
    assert.equal(badFixBody.ok, false);
    assert.equal(badFixBody.verified, false);

    const badQueue = await fetch(`${baseUrl}/api/install/queue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolIds: ['python; calc.exe'] }),
    });
    assert.equal(badQueue.status, 400);

    const missingToolQueue = await fetch(`${baseUrl}/api/install/queue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolIds: ['non-existent-tool'] }),
    });
    assert.equal(missingToolQueue.status, 404);
  });

  it('prevents duplicate active install jobs, supports cancel, and handles web tools safely', async () => {
    const q1 = await fetch(`${baseUrl}/api/install/queue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolIds: ['python'] }),
    });
    const q2 = await fetch(`${baseUrl}/api/install/queue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolIds: ['python'] }),
    });
    const j1 = ((await q1.json()) as { jobs: any[] }).jobs[0];
    const j2 = ((await q2.json()) as { jobs: any[] }).jobs[0];
    assert.equal(j1.id, j2.id);

    const cancelRes = await fetch(`${baseUrl}/api/install/jobs/${j1.id}/cancel`, { method: 'POST' });
    const cancelled = ((await cancelRes.json()) as { job: any }).job;
    assert.equal(cancelled.status, 'cancelled');

    const retryRes = await fetch(`${baseUrl}/api/install/jobs/${j1.id}/retry`, { method: 'POST' });
    assert.equal(retryRes.status, 200);
    const retried = ((await retryRes.json()) as { job: any }).job;
    assert.equal(retried.status, 'awaiting_approval');
    await fetch(`${baseUrl}/api/install/jobs/${j1.id}/cancel`, { method: 'POST' });

    const webQ = await fetch(`${baseUrl}/api/install/queue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolIds: ['google-colab'] }),
    });
    // A browser tool is never queued, run or reported as "installed and verified": the person is told to open it
    assert.equal(webQ.status, 200);
    const webPlan = (await webQ.json()) as { jobs: any[]; skipped: Array<{ reason: string; message: string }> };
    assert.equal(webPlan.jobs.length, 0);
    assert.equal(webPlan.skipped[0].reason, 'browser_tool');
    assert.match(webPlan.skipped[0].message, /runs in your web browser/);
  });

  it('runs Environment Doctor full scan and returns PATH, disk, and runtime checks', async () => {
    const res = await fetch(`${baseUrl}/api/doctor/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'full', fieldId: 'data-science' }),
    });
    assert.equal(res.status, 200);
    const { report } = (await res.json()) as { report: any };
    const categories = new Set(report.issues.map((i: any) => i.category));
    assert.ok(categories.has('path'));
    assert.ok(categories.has('system'));
  });

  it('supports AI assistant local context, bookmarks, environments, export, and deletion', async () => {
    const aiRes = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'What should I install first?' }),
    });
    assert.equal(aiRes.status, 200);
    const aiBody = (await aiRes.json()) as { reply: string };
    assert.ok(aiBody.reply.length > 20);

    // Verify AI Assistant sequential numbering (no duplicate '2.')
    await fetch(`${baseUrl}/api/fields/active`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'set_primary', fieldId: 'data-science' }),
    });
    const dsAiRes = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'What should I install first?' }),
    });
    const dsAiBody = (await dsAiRes.json()) as { reply: string };
    assert.ok(dsAiBody.reply.includes('1. '));
    assert.ok(dsAiBody.reply.includes('2. '));
    assert.ok(dsAiBody.reply.includes('3. '));

    // Verify personalized toolkit response & badges
    const tkRes = await fetch(`${baseUrl}/api/toolkits?fieldId=data-science`);
    const tkBody = (await tkRes.json()) as { items: any[] };
    assert.ok(tkBody.items[0].personalization?.personalizedBadge);
    assert.ok(tkBody.items[0].personalization?.personalizedReason);

    // Verify local Beta Feedback CRUD & validation
    const badFb = await fetch(`${baseUrl}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: 'invalid_cat', title: 'Test' }),
    });
    assert.equal(badFb.status, 400);

    const fbRes = await fetch(`${baseUrl}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'suggestion',
        title: 'Great offline mode',
        description: 'Works without internet',
        section: 'toolkits',
        toolId: 'python',
      }),
    });
    assert.equal(fbRes.status, 201);
    const fbList = (await (await fetch(`${baseUrl}/api/feedback`)).json()) as { feedback: any[] };
    assert.equal(fbList.feedback.length, 1);
    assert.equal(fbList.feedback[0].section, 'toolkits');
    assert.equal(fbList.feedback[0].toolId, 'python');

    const bmRes = await fetch(`${baseUrl}/api/bookmarks/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemType: 'resource', itemId: 'res-python-docs' }),
    });
    assert.equal(((await bmRes.json()) as { bookmarked: boolean }).bookmarked, true);

    const envRes = await fetch(`${baseUrl}/api/environments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'ML Lab', runtimeType: 'python_venv', packages: ['numpy', 'pandas'] }),
    });
    assert.equal(envRes.status, 201);

    const expRes = await fetch(`${baseUrl}/api/export`);
    assert.equal(expRes.status, 200);

    // Cross-field shared tool detection
    await fetch(`${baseUrl}/api/fields/active`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add', fieldId: 'data-science' }),
    });
    const cyberTk = await fetch(`${baseUrl}/api/toolkits?fieldId=cybersecurity`);
    const cyberBody = (await cyberTk.json()) as { items: any[] };
    const pyInCyber = cyberBody.items.find((i) => i.tool.id === 'python');
    assert.equal(pyInCyber?.sharedAcrossFields, true);

    // Backup & Restore + path traversal protection
    const bkRes = await fetch(`${baseUrl}/api/backups/create`, { method: 'POST' });
    assert.equal(bkRes.status, 201);
    const bkData = (await bkRes.json()) as { filename: string };

    const badRestore = await fetch(`${baseUrl}/api/backups/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: '../../etc/passwd' }),
    });
    assert.equal(badRestore.status, 400);

    const delRes = await fetch(`${baseUrl}/api/user-data`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);
    const profRes = await fetch(`${baseUrl}/api/profile`);
    assert.equal(((await profRes.json()) as { onboardingCompleted: boolean }).onboardingCompleted, false);

    // Restore from backup and verify user returns
    const restoreRes = await fetch(`${baseUrl}/api/backups/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: bkData.filename }),
    });
    assert.equal(restoreRes.status, 200);
    const restoredProf = await fetch(`${baseUrl}/api/profile`);
    assert.equal(((await restoredProf.json()) as { onboardingCompleted: boolean }).onboardingCompleted, true);
  });

  it('exposes offline-capable health metadata and safe update-check', async () => {
    const hRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(hRes.status, 200);
    const hBody = (await hRes.json()) as { appVersion: string; offlineCapable: boolean; bundledRuntime: boolean };
    assert.equal(hBody.appVersion, APP_VERSION);
    assert.equal(hBody.offlineCapable, true);
    assert.equal(typeof hBody.bundledRuntime, 'boolean');

    const uRes = await fetch(`${baseUrl}/api/app/update-check`);
    assert.equal(uRes.status, 200);
    const uBody = (await uRes.json()) as { currentVersion: string; updateAvailable: boolean };
    assert.equal(uBody.currentVersion, APP_VERSION);
    assert.equal(uBody.updateAvailable, false);
  });

  it('tracks schema_migrations and recovers interrupted installation jobs on startup', () => {
    const mig = db.prepare("SELECT version FROM schema_migrations WHERE version = '1.0.0'").get() as { version: string } | undefined;
    assert.equal(mig?.version, '1.0.0');

    db.prepare(`
      INSERT INTO installation_jobs (
        id, tool_id, tool_name, recipe_id, command, status, logs, verified, error_message, created_at, updated_at
      ) VALUES ('interrupted-1', 'python', 'Python 3.12', 'python-win-winget', 'winget install', 'downloading', '[]', 0, NULL, '2026-01-01', '2026-01-01')
    `).run();

    initializeSchema(db);

    const recovered = db.prepare("SELECT status, verified, error_message FROM installation_jobs WHERE id = 'interrupted-1'").get() as {
      status: string;
      verified: number;
      error_message: string;
    };
    assert.equal(recovered.status, 'failed');
    assert.equal(recovered.verified, 0);
    assert.ok(recovered.error_message.includes('interrupted'));
  });

  it('evaluates simulated hardware matrix (Profiles A, B, C, D) across multiple disciplines', () => {
    const tools = listAllTools(db);
    const makeProfile = (ramGb: number, gpuType: 'integrated' | 'dedicated', vramGb: number, freeStorageGb: number, totalStorageGb: number) => ({
      id: 'sim',
      userId: 'sim-u',
      os: 'windows' as const,
      osVersion: '11',
      cpuModel: 'Simulated CPU',
      cpuCores: 8,
      cpuArch: 'x64',
      ramGb,
      gpuModel: gpuType === 'dedicated' ? 'Dedicated GPU' : 'Integrated GPU',
      gpuType,
      vramGb,
      freeStorageGb,
      totalStorageGb,
      detectedAutomatically: false,
      updatedAt: '',
    });

    const profileA = makeProfile(8, 'integrated', 0.5, 40, 128);
    const profileB = makeProfile(16, 'integrated', 0.5, 100, 256);
    const profileC = makeProfile(32, 'dedicated', 8, 250, 512);
    const profileD = makeProfile(8, 'integrated', 0, 1.2, 128); // Limited storage

    const freecad = tools.find((t) => t.id === 'freecad')!;
    const docker = tools.find((t) => t.id === 'docker-desktop')!;
    const kicad = tools.find((t) => t.id === 'kicad')!;
    const colab = tools.find((t) => t.id === 'google-colab')!;
    const vscode = tools.find((t) => t.id === 'vscode')!;

    // Profile A (8GB, Integrated): Docker is limited (needs 16GB recommended), FreeCAD recommends cloud Onshape
    assert.equal(evaluateToolForHardware(docker, profileA, tools).compatibility, 'limited');
    assert.equal(evaluateToolForHardware(freecad, profileA, tools).compatibility, 'cloud_recommended');
    assert.equal(evaluateToolForHardware(freecad, profileA, tools).recommendedAlternativeId, 'onshape');

    // Profile B (16GB, Integrated): Docker is compatible, Colab is optimal
    assert.equal(evaluateToolForHardware(docker, profileB, tools).compatibility, 'compatible');
    assert.equal(evaluateToolForHardware(colab, profileB, tools).compatibility, 'optimal');

    // Profile C (32GB, Dedicated 8GB): FreeCAD and VS Code are optimal
    assert.equal(evaluateToolForHardware(freecad, profileC, tools).compatibility, 'optimal');
    assert.equal(evaluateToolForHardware(vscode, profileC, tools).compatibility, 'optimal');

    // Profile D (8GB, 1.2GB free storage): KiCad (~1.1GB) is insufficient_resources due to storage
    assert.equal(evaluateToolForHardware(kicad, profileD, tools).compatibility, 'insufficient_resources');

    // Unknown hardware & Unsupported OS
    assert.equal(evaluateToolForHardware(vscode, null, tools).compatibility, 'unknown');
    const powerbi = tools.find((t) => t.id === 'powerbi')!;
    assert.equal(
      evaluateToolForHardware(powerbi, { ...profileB, os: 'linux' }, tools).compatibility,
      'unsupported_os'
    );

    // 6-dimension scoring transparency
    const evalA = evaluateToolForHardware(colab, profileA, tools);
    const meta = scoreToolForUser(colab, 85, 'cloud_alternative', evalA, 'beginner', 'lightweight', 'free_only', false, 'windows', tools, 'Cloud GPU');
    assert.ok(meta.dimensions.careerRelevance >= 70);
    assert.ok(meta.dimensions.hardwareCompatibility >= 90);
    assert.ok(meta.explanation.whyRelevant.length > 0);
    assert.ok(meta.explanation.nextStep.length > 0);
  });

  it('audits all 10 priority disciplines for tailored non-empty toolkits', () => {
    const priorityFields = [
      'data-science',
      'machine-learning',
      'cybersecurity',
      'web-development',
      'game-development',
      'electrical-engineering',
      'mechanical-engineering',
      'civil-engineering',
      'embedded-systems',
      'ui-ux-design',
    ];
    for (const fId of priorityFields) {
      const rows = db.prepare('SELECT tool_id FROM field_tool_mappings WHERE field_id = ?').all(fId) as Array<{ tool_id: string }>;
      assert.ok(rows.length >= 2, `Expected >=2 tools for ${fId}, got ${rows.length}`);
    }
  });

  it('provides discipline-specific roadmaps, 3-state progress, skill gaps, next action, and project stages', async () => {
    // Ensure clean starting state for data-science roadmap
    await fetch(`${baseUrl}/api/roadmaps/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fieldId: 'data-science', confirm: true }),
    });

    // 1. Verify discipline-specific roadmaps differ
    const dsIntel = (await (await fetch(`${baseUrl}/api/learning/intelligence?fieldId=data-science`)).json()) as any;
    const secIntel = (await (await fetch(`${baseUrl}/api/learning/intelligence?fieldId=cybersecurity`)).json()) as any;
    assert.notEqual(dsIntel.roadmap.milestones[0].title, secIntel.roadmap.milestones[0].title);
    assert.equal(dsIntel.roadmap.milestones.length, 7);

    // 2. Initial nextAction should be ds-m1 (foundations, no prerequisites)
    assert.equal(dsIntel.nextAction.id, 'ds-m1');
    assert.equal(dsIntel.nextAction.prerequisitesMet, true);

    // 3. Reject invalid milestone status
    const badMs = await fetch(`${baseUrl}/api/roadmaps/milestones/ds-m1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'bogus' }),
    });
    assert.equal(badMs.status, 400);

    // 4. Mark ds-m1 completed and ds-m2 in_progress
    await fetch(`${baseUrl}/api/roadmaps/milestones/ds-m1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'completed', completedExercises: 2 }),
    });
    await fetch(`${baseUrl}/api/roadmaps/milestones/ds-m2`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'in_progress' }),
    });

    const updated = (await (await fetch(`${baseUrl}/api/learning/intelligence?fieldId=data-science`)).json()) as any;
    assert.ok(updated.skillGap.coveredSkills.includes('Python'));
    assert.ok(updated.skillGap.inProgressSkills.includes('Linear Algebra'));
    assert.ok(updated.skillGap.disclaimer.includes('not verified job readiness'));
    // In-progress milestone is prioritized next
    assert.equal(updated.nextAction.id, 'ds-m2');

    // 5. Project Lab stage tracking + validation
    const badStages = await fetch(`${baseUrl}/api/projects/proj-ds-eda`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completedStages: [-1] }),
    });
    assert.equal(badStages.status, 400);

    const okProj = await fetch(`${baseUrl}/api/projects/proj-ds-eda`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'in_progress', completedStages: [0, 1] }),
    });
    assert.equal(okProj.status, 200);

    // 6. Explicit confirm required for roadmap reset
    const badReset = await fetch(`${baseUrl}/api/roadmaps/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fieldId: 'data-science', confirm: false }),
    });
    assert.equal(badReset.status, 400);

    const okReset = await fetch(`${baseUrl}/api/roadmaps/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fieldId: 'data-science', confirm: true }),
    });
    assert.equal(okReset.status, 200);
  });

  it('includes verified Advanced Knowledge Center resources and accepts only its own origin', async () => {
    const resList = (await (await fetch(`${baseUrl}/api/resources`)).json()) as { resources: any[] };
    const advanced = resList.resources.filter((r) => r.level === 'advanced');
    assert.ok(advanced.length >= 8, `Expected >=8 advanced resources, got ${advanced.length}`);
    for (const r of advanced) {
      assert.ok(r.url.startsWith('https://'));
      assert.equal(r.isFree, true);
    }

    // Other websites are refused, and so are other local web apps (these were allowed before)
    for (const origin of ['https://evil.example', 'http://localhost:5173', 'null']) {
      const res = await fetch(`${baseUrl}/api/health`, { headers: { Origin: origin } });
      assert.equal(res.status, 403, origin);
      assert.equal(res.headers.get('access-control-allow-origin'), null);
    }
    const ownRes = await fetch(`${baseUrl}/api/health`, { headers: { Origin: baseUrl } });
    assert.equal(ownRes.status, 200);
  });

  it('verifies all 45 seeded disciplines have introductions, toolkits, roadmaps, and projects', () => {
    const fields = db.prepare('SELECT id, name, summary FROM technical_fields').all() as Array<{
      id: string;
      name: string;
      summary: string;
    }>;
    assert.equal(fields.length, 45);
    for (const f of fields) {
      assert.ok(f.summary.length > 15, `Missing summary for ${f.id}`);
      const tools = db.prepare('SELECT COUNT(*) as c FROM field_tool_mappings WHERE field_id = ?').get(f.id) as { c: number };
      assert.ok(tools.c >= 2, `Missing toolkit for ${f.id}`);
      const rm = db.prepare('SELECT id FROM learning_roadmaps WHERE field_id = ?').get(f.id) as { id: string } | undefined;
      assert.ok(rm, `Missing roadmap for ${f.id}`);
      const proj = db.prepare('SELECT COUNT(*) as c FROM projects WHERE field_id = ?').get(f.id) as { c: number };
      assert.ok(proj.c >= 1, `Missing project for ${f.id}`);
    }
  });
});
