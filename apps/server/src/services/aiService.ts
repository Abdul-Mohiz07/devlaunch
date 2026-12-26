import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { getHardwareProfile, getPrimaryUser, listAllFields, listFieldMappings, listAllTools } from '../db/queries.js';
import { learningSummary } from './learningCenter.js';
import { encryptSecret, tryDecryptSecret } from './cryptoService.js';

type LlmProvider = 'gemini' | 'openai_compatible';

interface LlmConfig {
  provider: LlmProvider;
  apiKey: string; // encrypted
  model: string;
  baseUrl?: string;
}

const PROVIDERS = new Set<string>(['gemini', 'openai_compatible']);
const DEFAULT_MODEL: Record<LlmProvider, string> = { gemini: 'gemini-2.5-flash', openai_compatible: 'gpt-4o-mini' };
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta';
const OPENAI_URL = 'https://api.openai.com/v1';
const REQUEST_TIMEOUT_MS = 60_000;

/** A problem with what the user entered; its message is safe to show. */
export class LlmConfigError extends Error {}

/** HTTPS only, except for a model server on this PC (such as Ollama), where the key never leaves the machine. */
export function normalizeBaseUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new LlmConfigError('Enter a full API address, such as https://api.openai.com/v1.');
  }
  const isThisPc = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && isThisPc)) {
    throw new LlmConfigError('The API address must start with https://. Only a model server on this PC may use http://.');
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new LlmConfigError('The API address must not contain a user name, password, query or fragment.');
  }
  return (url.origin + url.pathname).replace(/\/+$/, '');
}

/** Where the key is sent. A saved key belongs to this origin and is never sent to another one. */
function keyDestination(config: Pick<LlmConfig, 'provider' | 'baseUrl'>): string {
  return new URL(config.provider === 'gemini' ? GEMINI_URL : config.baseUrl || OPENAI_URL).origin;
}

/** Stored settings are checked again on every read, so a damaged or edited value can never redirect the key. */
function readLlmConfig(db: DatabaseSync): LlmConfig | null {
  const row = db.prepare("SELECT value FROM app_settings WHERE key = 'llm_config'").get() as { value: string } | undefined;
  if (!row) return null;
  try {
    const stored = JSON.parse(row.value) as Record<string, unknown>;
    if (!PROVIDERS.has(String(stored.provider))) return null;
    const provider = stored.provider as LlmProvider;
    return {
      provider,
      apiKey: typeof stored.apiKey === 'string' ? stored.apiKey : '',
      model: typeof stored.model === 'string' && stored.model ? stored.model : DEFAULT_MODEL[provider],
      baseUrl: provider === 'openai_compatible' && stored.baseUrl ? normalizeBaseUrl(String(stored.baseUrl)) : undefined,
    };
  } catch {
    return null;
  }
}

export interface MaskedLlmConfig {
  configured: boolean;
  provider: string;
  model: string;
  baseUrl: string;
  /** The only address the saved key is sent to */
  sendsKeyTo: string;
}

export function getLlmConfigMasked(db: DatabaseSync): MaskedLlmConfig {
  const config = readLlmConfig(db) ?? { provider: 'gemini' as const, apiKey: '', model: DEFAULT_MODEL.gemini };
  return {
    configured: Boolean(config.apiKey),
    provider: config.provider,
    model: config.model,
    baseUrl: config.baseUrl ?? '',
    sendsKeyTo: keyDestination(config),
  };
}

/** Returns true when the saved key was removed because the new settings would have sent it somewhere else. */
export function saveLlmConfig(db: DatabaseSync, input: unknown): { keyRemoved: boolean } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new LlmConfigError('Settings are missing.');
  const body = input as Record<string, unknown>;
  const existing = readLlmConfig(db);

  const provider = (body.provider ?? existing?.provider ?? 'gemini') as LlmProvider;
  if (typeof provider !== 'string' || !PROVIDERS.has(provider)) throw new LlmConfigError('Unknown AI provider.');

  const sameProvider = existing?.provider === provider;
  const model = body.model ?? (sameProvider ? existing?.model : undefined) ?? DEFAULT_MODEL[provider];
  if (typeof model !== 'string' || !/^[\w.:/@-]{1,120}$/.test(model.trim()) || model.includes('..')) {
    throw new LlmConfigError('Enter a valid model name, using letters, numbers and . : / @ _ - only.');
  }

  if (body.baseUrl !== undefined && typeof body.baseUrl !== 'string') throw new LlmConfigError('Enter a valid API address.');
  const requestedUrl = typeof body.baseUrl === 'string' ? body.baseUrl.trim() : (existing?.baseUrl ?? '');
  const baseUrl = provider === 'openai_compatible' && requestedUrl ? normalizeBaseUrl(requestedUrl) : undefined;

  let apiKey = existing?.apiKey ?? '';
  let keyRemoved = false;
  if (body.apiKey !== undefined) {
    if (typeof body.apiKey !== 'string') throw new LlmConfigError('Enter a valid API key.');
    const plain = body.apiKey.trim();
    if (plain && !/^[\x21-\x7e]{8,512}$/.test(plain)) {
      throw new LlmConfigError('This does not look like an API key. Copy it again without spaces or line breaks.');
    }
    apiKey = encryptSecret(plain); // an empty value removes the key
  } else if (apiKey && existing && keyDestination(existing) !== keyDestination({ provider, baseUrl })) {
    apiKey = '';
    keyRemoved = true;
  }

  const next: LlmConfig = { provider, apiKey, model: model.trim(), baseUrl };
  db.prepare(`
    INSERT INTO app_settings (key, value, updated_at) VALUES ('llm_config', ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(JSON.stringify(next), new Date().toISOString());
  return { keyRemoved };
}

/** The key travels only in a header (never in the address), and a redirect may not carry it to another site. */
async function requestCompletion(config: LlmConfig, apiKey: string, systemPrompt: string, message: string): Promise<string> {
  const isGemini = config.provider === 'gemini';
  const url = isGemini
    ? `${GEMINI_URL}/models/${encodeURIComponent(config.model)}:generateContent`
    : `${config.baseUrl ?? OPENAI_URL}/chat/completions`;
  const res = await fetch(url, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      'Content-Type': 'application/json',
      ...(isGemini ? { 'x-goog-api-key': apiKey } : { Authorization: `Bearer ${apiKey}` }),
    },
    body: JSON.stringify(
      isGemini
        ? {
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: message }] }],
          }
        : {
            model: config.model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: message },
            ],
          }
    ),
  });
  if (!res.ok) throw new Error(`the provider answered with status ${res.status}`);
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = isGemini ? data.candidates?.[0]?.content?.parts?.[0]?.text : data.choices?.[0]?.message?.content;
  return text?.trim() || 'No response generated.';
}

function buildUserContextSummary(db: DatabaseSync): string {
  const user = getPrimaryUser(db);
  if (!user) return 'User has not completed onboarding yet.';
  const hw = getHardwareProfile(db, user.id);
  const fields = listAllFields(db);
  const primaryField = fields.find((f) => f.id === user.primaryFieldId)?.name ?? user.primaryFieldId;
  const activeFieldNames = user.activeFieldIds.map((id) => fields.find((f) => f.id === id)?.name ?? id);

  const installedRows = db
    .prepare('SELECT tool_id, detected_version FROM installed_tool_status WHERE installed = 1')
    .all() as Array<{ tool_id: string; detected_version: string | null }>;

  const latestDiag = db
    .prepare('SELECT mode, ran_at, summary FROM diagnostic_reports ORDER BY ran_at DESC LIMIT 1')
    .get() as { mode: string; ran_at: string; summary: string } | undefined;

  return [
    `User: ${user.username} (${user.experienceLevel}, ${user.status}, goal: ${user.primaryGoal})`,
    `Primary Field: ${primaryField}; Active Fields: ${activeFieldNames.join(', ')}`,
    `Tool Preference: ${user.toolPreference}, Budget: ${user.budgetPreference}`,
    hw
      ? `Hardware: ${hw.os} ${hw.osVersion}, CPU: ${hw.cpuModel} (${hw.cpuCores} cores), RAM: ${hw.ramGb} GB, GPU: ${hw.gpuModel} (${hw.gpuType}, ${hw.vramGb} GB VRAM), Free Disk: ${hw.freeStorageGb} GB`
      : 'Hardware: Not detected yet.',
    `Detected Installed Tools: ${
      installedRows.length > 0
        ? installedRows.map((r) => `${r.tool_id} (${r.detected_version ?? 'detected'})`).join(', ')
        : 'None scanned yet'
    }`,
    learningSummary(db),
    latestDiag ? `Latest Environment Doctor (${latestDiag.mode}): ${latestDiag.summary}` : 'No diagnostic scan run yet.',
  ].join('\n');
}

function generateLocalContextAwareAnswer(db: DatabaseSync, question: string): string {
  const q = question.toLowerCase();
  const user = getPrimaryUser(db);
  const hw = user ? getHardwareProfile(db, user.id) : null;
  const fields = listAllFields(db);
  const primaryField = fields.find((f) => f.id === user?.primaryFieldId);
  const tools = listAllTools(db);
  const mappings = user ? listFieldMappings(db, user.primaryFieldId) : [];

  if (q.includes('install first') || q.includes('start with')) {
    const essentials = mappings
      .filter((m) => m.role === 'essential')
      .map((m) => tools.find((t) => t.id === m.toolId)?.name)
      .filter(Boolean);
    const formattedList =
      essentials.length > 0
        ? essentials.map((name, idx) => `${idx + 1}. ${name}`).join('\n')
        : '1. Visual Studio Code\n2. Git\n3. Core Language Runtime';
    return `For **${primaryField?.name ?? 'your field'}**, start with your **Essential** toolkit in this order:\n\n${formattedList}\n\nHead to **Toolkits** or **Installation Center** to preview the exact Winget commands and verify each install.`;
  }

  if (q.includes('capable') || q.includes('pytorch') || q.includes('ram') || q.includes('gpu') || q.includes('laptop')) {
    if (!hw) {
      return 'Run hardware detection in **Onboarding** or **Settings** first so I can evaluate your exact RAM, CPU, and GPU.';
    }
    const gpuAdvice =
      hw.gpuType === 'dedicated' && hw.vramGb >= 6
        ? `Your dedicated GPU (${hw.gpuModel}, ${hw.vramGb} GB VRAM) can handle local deep learning workflows.`
        : `Your system has **${hw.ramGb} GB RAM** and **${hw.gpuModel}** (${hw.gpuType}, ${hw.vramGb} GB VRAM). For heavy PyTorch/TensorFlow training, use **Google Colab** (cloud GPU) while running Python, Scikit-learn, SQL, and VS Code locally.`;
    return `**Hardware Assessment for ${hw.cpuModel} (${hw.ramGb} GB RAM):**\n\n${gpuAdvice}`;
  }

  if (q.includes('path') || q.includes('not recognized')) {
    return `When Windows reports that a command like \`python\` or \`node\` is not recognized:\n\n1. Open **Environment Doctor** and run a **Quick Scan**.\n2. Close and reopen your terminal so Windows refreshes \`PATH\`.\n3. For Python on Windows, check **Settings > App execution aliases** and disable the Microsoft Store \`python.exe\` alias if it intercepts your real install.`;
  }

  return `**DevLaunch Local Context Summary**\n\nI can see your profile (${
    primaryField?.name ?? 'unselected field'
  }${hw ? `, ${hw.ramGb} GB RAM, ${hw.gpuModel}` : ''}).\n\nTo enable full generative AI answers for arbitrary questions, add a **Gemini** or **OpenAI-compatible** API key in **Settings > AI Provider** (stored securely on the local server, never exposed to the browser).\n\nIn the meantime, ask me about:\n- *"What should I install first?"*\n- *"Is my laptop capable of running PyTorch?"*\n- *"Why is Python not recognized in CMD?"*`;
}

export async function askAssistant(db: DatabaseSync, message: string): Promise<{ reply: string; usedExternalLlm: boolean }> {
  const now = new Date().toISOString();
  const context = buildUserContextSummary(db);

  db.prepare('INSERT INTO ai_conversations (id, role, content, context_snapshot, created_at) VALUES (?, ?, ?, ?, ?)').run(
    randomUUID(),
    'user',
    message,
    context,
    now
  );

  const cfg = readLlmConfig(db);

  let reply = '';
  let usedExternalLlm = false;

  const decryptedKey = cfg?.apiKey ? tryDecryptSecret(cfg.apiKey) : '';
  const plainApiKey = decryptedKey?.trim() ?? '';

  if (cfg && plainApiKey) {
    const systemPrompt = [
      'You are the DevLaunch Technical Assistant.',
      'Be accurate, concise, beginner-friendly, and grounded in the user context below.',
      'Never fabricate software compatibility or claim to have executed shell commands yourself; suggest reviewed recipes in Installation Center or Environment Doctor.',
      '',
      'USER CONTEXT:',
      context,
    ].join('\n');

    try {
      reply = await requestCompletion(cfg, plainApiKey, systemPrompt, message);
      usedExternalLlm = true;
    } catch (err) {
      const reason = (err as Error).name === 'TimeoutError' ? 'the provider did not answer in time' : (err as Error).message;
      reply = `The AI provider could not be used (${reason}). Here is local guidance instead:\n\n${generateLocalContextAwareAnswer(
        db,
        message
      )}`;
    }
  } else {
    const unreadable =
      decryptedKey === null
        ? 'Your saved AI key can no longer be read on this computer. Enter it again in **Settings > AI Provider**.\n\n'
        : '';
    reply = unreadable + generateLocalContextAwareAnswer(db, message);
  }

  db.prepare('INSERT INTO ai_conversations (id, role, content, context_snapshot, created_at) VALUES (?, ?, ?, ?, ?)').run(
    randomUUID(),
    'assistant',
    reply,
    null,
    new Date().toISOString()
  );

  return { reply, usedExternalLlm };
}
