import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { getHardwareProfile, getPrimaryUser, listAllFields, listFieldMappings, listAllTools } from '../db/queries.js';
import { encryptSecret, tryDecryptSecret } from './cryptoService.js';

interface LlmConfig {
  provider: 'gemini' | 'openai_compatible';
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export function getLlmConfigMasked(db: DatabaseSync): { configured: boolean; provider: string; model: string } {
  const row = db.prepare("SELECT value FROM app_settings WHERE key = 'llm_config'").get() as { value: string } | undefined;
  if (!row) {
    return { configured: false, provider: 'gemini', model: 'gemini-2.5-flash' };
  }
  const parsed = JSON.parse(row.value) as LlmConfig;
  return {
    configured: Boolean(parsed.apiKey && parsed.apiKey.trim().length > 0),
    provider: parsed.provider || 'gemini',
    model: parsed.model || 'gemini-2.5-flash',
  };
}

export function saveLlmConfig(db: DatabaseSync, config: Partial<LlmConfig>): void {
  const existingRow = db.prepare("SELECT value FROM app_settings WHERE key = 'llm_config'").get() as { value: string } | undefined;
  const existing: LlmConfig = existingRow
    ? JSON.parse(existingRow.value)
    : { provider: 'gemini', apiKey: '', model: 'gemini-2.5-flash' };

  const next: LlmConfig = {
    provider: config.provider ?? existing.provider,
    apiKey: config.apiKey !== undefined ? encryptSecret(config.apiKey.trim()) : existing.apiKey,
    model: config.model ?? existing.model,
    baseUrl: config.baseUrl ?? existing.baseUrl,
  };

  db.prepare(`
    INSERT INTO app_settings (key, value, updated_at) VALUES ('llm_config', ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(JSON.stringify(next), new Date().toISOString());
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

  const row = db.prepare("SELECT value FROM app_settings WHERE key = 'llm_config'").get() as { value: string } | undefined;
  const cfg: LlmConfig | null = row ? JSON.parse(row.value) : null;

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
      if (cfg.provider === 'gemini') {
        const model = cfg.model || 'gemini-2.5-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(plainApiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: message }] }],
          }),
        });
        if (!res.ok) throw new Error(`Gemini API returned ${res.status}`);
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'No response generated.';
        usedExternalLlm = true;
      } else {
        const base = (cfg.baseUrl || 'https://api.openai.com/v1').replace(/\/$/, '');
        const res = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${plainApiKey}`,
          },
          body: JSON.stringify({
            model: cfg.model || 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: message },
            ],
          }),
        });
        if (!res.ok) throw new Error(`LLM API returned ${res.status}`);
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        reply = data.choices?.[0]?.message?.content?.trim() || 'No response generated.';
        usedExternalLlm = true;
      }
    } catch (err) {
      reply = `External LLM request failed (${(err as Error).message}). Falling back to local context guidance:\n\n${generateLocalContextAwareAnswer(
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
