import React, { useEffect, useState } from 'react';
import {
  Layers,
  Plus,
  Trash2,
  RefreshCw,
  Bot,
  Send,
  History,
  Settings,
  Download,
  Loader2,
} from 'lucide-react';
import { APP_VERSION } from '@devlaunch/shared';
import { api, type LlmSettings } from '../lib/api';
import { ReminderSettings } from '../components/ReminderSettings';

export const EnvironmentsPage: React.FC<{ fields: any[]; primaryFieldId: string }> = ({ fields, primaryFieldId }) => {
  const [envs, setEnvs] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [runtimeType, setRuntimeType] = useState('python_venv');
  const [packagesText, setPackagesText] = useState('numpy, pandas, scikit-learn');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setError(null);
      const res = await api.getEnvironments();
      setEnvs(res.environments);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter a name for the profile.');
      return;
    }
    try {
      setError(null);
      await api.createEnvironment({
        name: name.trim(),
        fieldId: primaryFieldId,
        runtimeType,
        runtimeVersion: runtimeType === 'nodejs' ? '22' : '3.12',
        packages: packagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setName('');
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Environment Manager</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Create reproducible Python venv, Conda, Node.js, and Docker environment profiles and export manifests.
        </p>
      </div>
      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>
      )}

      <form onSubmit={handleCreate} className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Profile name (e.g., Deep Learning Lab)"
            placeholder="Profile name (e.g., Deep Learning Lab)"
          className="px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
        />
        <select
          aria-label="Runtime type"
          value={runtimeType}
          onChange={(e) => setRuntimeType(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
        >
          <option value="python_venv">Python venv</option>
          <option value="conda">Conda</option>
          <option value="nodejs">Node.js</option>
          <option value="docker">Docker</option>
        </select>
        <input
          type="text"
          value={packagesText}
          onChange={(e) => setPackagesText(e.target.value)}
          aria-label="Comma-separated packages"
            placeholder="Comma-separated packages"
          className="px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="w-4 h-4" />
          Create Profile
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {envs.map((env) => (
          <div key={env.id} className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <h2 className="text-base font-semibold text-slate-100">{env.name}</h2>
                </div>
                <div className="text-sm text-slate-400 mt-0.5">
                  {env.runtimeType} · v{env.runtimeVersion} ·{' '}
                  {fields.find((f) => f.id === env.fieldId)?.name || env.fieldId}
                </div>
              </div>
              <button
                onClick={async () => {
                  await api.deleteEnvironment(env.id);
                  await load();
                }}
                className="p-1.5 rounded text-slate-400 hover:text-red-400"
                aria-label="Delete environment"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {env.packages.map((p: string) => (
                <span key={p} className="px-2 py-0.5 rounded bg-slate-800 text-xs text-slate-300">
                  {p}
                </span>
              ))}
            </div>
            <pre className="p-3 rounded-lg bg-[#060913] border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto">
              {env.exportManifest}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
};

const DETECTION_LABELS: Record<string, string> = {
  command: 'the tool itself',
  installed_apps: 'Windows installed apps',
  verification: 'check after installation',
};

export const UpdatesPage: React.FC<{ onQueueUpdate?: (toolId: string) => void }> = ({ onQueueUpdate }) => {
  const [tools, setTools] = useState<any[]>([]);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    const res = await api.getTools();
    setTools(res.tools.filter((t) => t.installedStatus?.installed));
    setLoaded(true);
  };

  useEffect(() => {
    load().catch((err) => setError(`The installed tools could not be loaded: ${(err as Error).message}`));
  }, []);

  const handleScan = async () => {
    setScanning(true);
    setError(null);
    try {
      await api.scanTools();
      await load();
    } catch (err) {
      setError(`The check did not finish: ${(err as Error).message}`);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Software Updates & Maintenance</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Finds installed tools and asks winget for newer versions. Nothing is updated without your approval.
          </p>
        </div>
        <button
          onClick={handleScan}
          disabled={scanning}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700"
        >
          <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
          {scanning ? 'Checking Versions...' : 'Check Local Versions'}
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>
      )}

      {!loaded ? null : tools.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#0b1120] border border-slate-800 text-center text-sm text-slate-400">
          Click "Check Local Versions" to scan installed software on your machine.
        </div>
      ) : (
        <div className="space-y-3">
          {tools.map(({ tool, installedStatus }) => (
            <div key={tool.id} className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-100">{tool.name}</div>
                <div className="text-sm text-slate-400">
                  Detected: <span className="text-cyan-300 font-mono">{installedStatus.detectedVersion ?? 'version unknown'}</span>
                  {installedStatus.detectionSource && <> · Source: {DETECTION_LABELS[installedStatus.detectionSource]}</>}
                  {installedStatus.latestKnownVersion && (
                    <> · Available: <span className="font-mono">{installedStatus.latestKnownVersion}</span></>
                  )}
                </div>
                {installedStatus.executablePath && (
                  <div className="text-xs text-slate-400 font-mono mt-0.5">{installedStatus.executablePath}</div>
                )}
              </div>

              {installedStatus.updateAvailable ? (
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-lg text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Update Recommended
                  </span>
                  {onQueueUpdate && (
                    <button
                      onClick={() => onQueueUpdate(tool.id)}
                      className="px-3 py-1 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Queue Update
                    </button>
                  )}
                </div>
              ) : (
                <span className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-300">
                  {installedStatus.updateStatus === 'none_reported' ? 'No update reported by winget' : 'Updates not checked'}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AiAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setError(null);
      const res = await api.getAiHistory();
      setMessages(res.messages);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSend = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || sending) return;
    setSending(true);
    setError(null);
    if (!text) setInput('');
    try {
      await api.sendAiMessage(msg);
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const renderInline = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-slate-100">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={idx} className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-xs">
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const quickPrompts = [
    'What should I install first?',
    'Is my laptop capable of running PyTorch?',
    'Why is Python not recognized in CMD?',
  ];

  return (
    <div className="space-y-4 flex flex-col h-[calc(100vh-8.5rem)]">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">AI Technical Assistant</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Context-aware guidance grounded in your active fields, hardware profile, and local diagnostics.
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>
      )}

      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((q) => (
          <button
            key={q}
            onClick={() => handleSend(q)}
            className="px-3 py-1.5 rounded-lg text-sm bg-[#0b1120] hover:bg-slate-800 border border-slate-800 text-cyan-300"
          >
            {q}
          </button>
        ))}
      </div>

      <div role="log" tabIndex={0} aria-label="Conversation" className="flex-1 min-h-40 overflow-y-auto p-4 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-sm text-slate-400 py-12">
            <Bot className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
            Ask anything about your toolkit, hardware compatibility, roadmaps, or terminal errors.
          </div>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`p-3.5 rounded-xl max-w-3xl text-sm space-y-1.5 ${
              m.role === 'user'
                ? 'ml-auto bg-blue-600/20 border border-blue-500/30 text-slate-100'
                : 'mr-auto bg-[#060913] border border-slate-800 text-slate-200'
            }`}
          >
            {String(m.content)
              .split('\n')
              .map((line, i) =>
                line.trim() === '' ? (
                  <div key={i} className="h-1" />
                ) : (
                  <div key={i} className="leading-relaxed">
                    {renderInline(line)}
                  </div>
                )
              )}
          </div>
        ))}
        {sending && (
          <div className="inline-flex items-center gap-2 text-sm text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={8000}
          aria-label="Ask DevLaunch AI"
            placeholder="Ask DevLaunch AI..."
          className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-[#0b1120] border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          disabled={sending}
          className="px-4 py-2.5 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-sm font-medium inline-flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
};

export const ActivityPage: React.FC = () => {
  const [activity, setActivity] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getActivity()
      .then((res) => setActivity(res.activity))
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Activity History</h1>
        <p className="text-sm text-slate-400 mt-0.5">Audit log of installations, scans, roadmap progress, and field changes.</p>
      </div>
      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
          The activity history could not be loaded: {error}
        </div>
      )}
      <div className="space-y-2.5">
        {!loaded || error ? null : activity.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#0b1120] border border-slate-800 text-sm text-slate-400">
            No activity recorded yet.
          </div>
        ) : (
          activity.map((a) => (
            <div key={a.id} className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <div className="flex min-w-[min(16rem,100%)] flex-1 items-center gap-3">
                <History className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <div className="text-sm font-medium text-slate-100">{a.title}</div>
                  <div className="text-sm text-slate-400">{a.detail}</div>
                </div>
              </div>
              <span className="pl-7 sm:pl-0 text-xs text-slate-400 shrink-0">{new Date(a.createdAt).toLocaleString()}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const SettingsPage: React.FC<{ hardware: any; onRefresh: () => void }> = ({ hardware, onRefresh }) => {
  const [ramGb, setRamGb] = useState(hardware?.ramGb ?? 16);
  const [vramGb, setVramGb] = useState(hardware?.vramGb ?? 0);
  const [freeStorageGb, setFreeStorageGb] = useState(hardware?.freeStorageGb ?? 80);
  const [provider, setProvider] = useState('gemini');
  const [model, setModel] = useState('gemini-2.5-flash');
  const [apiKey, setApiKey] = useState('');
  const [llmConfigured, setLlmConfigured] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [baseUrl, setBaseUrl] = useState('');
  const [sendsKeyTo, setSendsKeyTo] = useState('');
  const [llmError, setLlmError] = useState('');
  const [backups, setBackups] = useState<any[]>([]);
  const [feedbackList, setFeedbackList] = useState<any[]>([]);
  const [fbCategory, setFbCategory] = useState('suggestion');
  const [fbTitle, setFbTitle] = useState('');
  const [fbDesc, setFbDesc] = useState('');
  const [updateInfo, setUpdateInfo] = useState<any | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [actionError, setActionError] = useState('');

  /** Runs one action of this page and says what went wrong if the server refuses it, instead of failing silently */
  const attempt = async (failed: string, action: () => Promise<void>) => {
    setActionError('');
    try {
      await action();
    } catch (err) {
      setSavedMsg('');
      setActionError(`${failed}: ${(err as Error).message}`);
    }
  };

  const showLlmSettings = (s: LlmSettings) => {
    setLlmConfigured(s.configured);
    setProvider(s.provider);
    setModel(s.model);
    setBaseUrl(s.baseUrl);
    setSendsKeyTo(s.sendsKeyTo);
  };

  const loadBackups = async () => {
    const res = await api.getBackups();
    setBackups(res.backups);
  };

  const loadFeedback = async () => {
    const res = await api.getFeedback();
    setFeedbackList(res.feedback);
  };

  useEffect(() => {
    api.getLlmSettings().then(showLlmSettings).catch((err) => setLlmError((err as Error).message));
    loadBackups().catch((err) => setActionError(`The list of backups could not be loaded: ${(err as Error).message}`));
    loadFeedback().catch((err) => setActionError(`Your saved feedback could not be loaded: ${(err as Error).message}`));
  }, []);

  const handleSaveHardware = () =>
    attempt('The hardware profile was not saved', async () => {
      await api.updateHardware({ ramGb: Number(ramGb), vramGb: Number(vramGb), freeStorageGb: Number(freeStorageGb) });
      setSavedMsg('Hardware profile updated.');
      onRefresh();
    });

  const handleDetectHardware = async () => {
    setDetecting(true);
    try {
      const found = await api.detectHardware();
      await api.updateHardware(found);
      setRamGb(found.ramGb);
      setVramGb(found.vramGb);
      setFreeStorageGb(found.freeStorageGb);
      const cards = (found.gpus ?? []).map((g: { name: string }) => g.name).join(', ') || 'no graphics card';
      setSavedMsg(
        `Hardware detected: ${found.ramGb} GB RAM; ${cards}.${
          found.gpus?.[0]?.vramSource === 'at_least' ? ' Windows does not report the exact graphics memory, so check that value.' : ''
        }`
      );
      onRefresh();
    } catch (err) {
      setSavedMsg(`Hardware could not be detected: ${(err as Error).message}`);
    } finally {
      setDetecting(false);
    }
  };

  const saveLlm = async (payload: Parameters<typeof api.saveLlmSettings>[0], message: string) => {
    setLlmError('');
    setSavedMsg('');
    try {
      const saved = await api.saveLlmSettings(payload);
      setApiKey('');
      showLlmSettings(saved);
      setSavedMsg(
        saved.keyRemoved
          ? 'Settings saved. Your previous key was removed because it belongs to another provider. Enter the key for this one.'
          : message
      );
    } catch (err) {
      setLlmError((err as Error).message);
    }
  };

  const handleSaveLlm = () =>
    saveLlm(
      { provider, model, baseUrl: provider === 'openai_compatible' ? baseUrl : undefined, apiKey: apiKey || undefined },
      'AI settings saved.'
    );

  const handleExport = () =>
    attempt('The export did not work', async () => {
      const data = await api.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'devlaunch-export.json';
      a.click();
      URL.revokeObjectURL(url);
    });

  const handleReset = async () => {
    if (!window.confirm('Delete all personal DevLaunch profile data, roadmaps progress, and logs?')) return;
    await attempt('Your data was not deleted', async () => {
      await api.deleteUserData();
      window.location.reload();
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">Manage hardware specs, AI provider keys, and personal data.</p>
      </div>

      {actionError && (
        <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
          {actionError}
        </div>
      )}

      {savedMsg && (
        <div role="status" className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300">
          {savedMsg}
        </div>
      )}

      <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-4">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-cyan-400" />
          <h2 className="text-base font-semibold text-slate-100">Hardware Profile</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="systempages-ram-gb" className="block text-sm text-slate-400 mb-1">RAM (GB)</label>
            <input
              id="systempages-ram-gb"
              type="number"
              value={ramGb}
              onChange={(e) => setRamGb(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="systempages-vram-gb" className="block text-sm text-slate-400 mb-1">VRAM (GB)</label>
            <input
              id="systempages-vram-gb"
              type="number"
              value={vramGb}
              onChange={(e) => setVramGb(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="systempages-free-storage-gb" className="block text-sm text-slate-400 mb-1">Free Storage (GB)</label>
            <input
              id="systempages-free-storage-gb"
              type="number"
              value={freeStorageGb}
              onChange={(e) => setFreeStorageGb(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
            />
          </div>
        </div>
        <button
          onClick={handleSaveHardware}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
        >
          Save Hardware Profile
        </button>
        <button
          onClick={handleDetectHardware}
          disabled={detecting}
          className="sm:ml-2 mt-2 sm:mt-0 px-4 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
        >
          {detecting ? 'Detecting...' : 'Auto-Detect Hardware'}
        </button>
      </div>

      <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">AI Provider Configuration</h2>
          <span className={`text-xs px-2 py-0.5 rounded ${llmConfigured ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
            {llmConfigured ? 'API Key Saved' : 'Local Context Mode'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="systempages-provider" className="block text-sm text-slate-400 mb-1">Provider</label>
            <select
              id="systempages-provider"
              value={provider}
              onChange={(e) => {
                setProvider(e.target.value);
                setModel(e.target.value === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini');
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
            >
              <option value="gemini">Google Gemini</option>
              <option value="openai_compatible">OpenAI-Compatible</option>
            </select>
          </div>
          <div>
            <label htmlFor="systempages-model" className="block text-sm text-slate-400 mb-1">Model</label>
            <input
              id="systempages-model"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
            />
          </div>
        </div>
        <div>
          <label htmlFor="systempages-api-key-encrypted-on-this-pc-never-shown" className="block text-sm text-slate-400 mb-1">API Key (encrypted on this PC, never shown again)</label>
          <input
            id="systempages-api-key-encrypted-on-this-pc-never-shown"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={llmConfigured ? '•••••••• (leave blank to keep existing)' : 'Enter API key...'}
            className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
          />
        </div>
        {provider === 'openai_compatible' && (
          <div>
            <label htmlFor="systempages-api-address-leave-blank-for-openai" className="block text-sm text-slate-400 mb-1">API Address (leave blank for OpenAI)</label>
            <input
              id="systempages-api-address-leave-blank-for-openai"
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.openai.com/v1"
              className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
            />
          </div>
        )}
        {llmConfigured && (
          <p className="text-sm text-slate-400">
            Your saved key is only sent to <span className="font-mono text-slate-200">{sendsKeyTo}</span>. Changing the provider or
            address to another site removes it.
          </p>
        )}
        {llmError && (
          <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
            {llmError}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleSaveLlm}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-cyan-700 hover:bg-cyan-800 text-white"
          >
            Save AI Settings
          </button>
          {llmConfigured && (
            <button
              onClick={() => saveLlm({ apiKey: '' }, 'The saved API key was removed.')}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
            >
              Remove Saved Key
            </button>
          )}
        </div>
      </div>

      <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-slate-100">Application Version & Updates</div>
            <div className="text-sm text-slate-400">
              Current version: <span className="font-mono text-cyan-300">v{APP_VERSION}</span>
            </div>
          </div>
          <button
            onClick={async () => {
              setCheckingUpdate(true);
              try {
                await attempt('Could not check for updates', async () => setUpdateInfo(await api.checkAppUpdate()));
              } finally {
                setCheckingUpdate(false);
              }
            }}
            disabled={checkingUpdate}
            className="px-3.5 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
          >
            {checkingUpdate ? 'Checking...' : 'Check for Updates'}
          </button>
        </div>
        {updateInfo && (
          <div className="p-3 rounded-lg bg-[#060913] border border-slate-800 text-sm space-y-1.5">
            <div className="font-medium text-slate-200">
              {updateInfo.updateAvailable
                ? `Update available: v${updateInfo.latestVersion} (Current: v${updateInfo.currentVersion})`
                : updateInfo.source === 'remote'
                ? `No newer version is published (v${updateInfo.currentVersion}).`
                : updateInfo.source === 'not_configured'
                ? 'Automatic update checks are not available yet. See the DevLaunch website for new versions.'
                : 'Could not check for updates. Check your internet connection and try again.'}
            </div>
            <ul className="list-disc list-inside text-slate-400">
              {(updateInfo.releaseNotes || []).map((n: string, i: number) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-slate-100">Database Backup & Restore</div>
            <div className="text-sm text-slate-400">Create timestamped snapshots without overwriting previous backups.</div>
          </div>
          <button
            onClick={() =>
              attempt('The backup was not created', async () => {
                const res = await api.createBackup();
                setSavedMsg(`Backup created: ${res.filename}`);
                await loadBackups();
              })
            }
            className="px-3.5 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
          >
            Create Backup
          </button>
        </div>
        {backups.length > 0 && (
          <div className="space-y-2 pt-2">
            {backups.slice(0, 5).map((b) => (
              <div key={b.filename} className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#060913] border border-slate-800 text-sm">
                <span title={b.filename} className="font-mono text-slate-300 truncate">{b.filename}</span>
                <button
                  onClick={async () => {
                    if (!window.confirm(`Restore snapshot ${b.filename}?`)) return;
                    await attempt('The backup was not restored', async () => {
                      await api.restoreBackup(b.filename);
                      setSavedMsg(`Restored backup: ${b.filename}`);
                      onRefresh();
                    });
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 shrink-0"
                >
                  Restore
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
        <div>
          <div className="text-sm font-semibold text-slate-100">Beta Feedback (Saved Locally)</div>
          <div className="max-w-[40em] text-sm text-slate-400">
            Report incorrect recommendations, installation issues, or UI bugs. Stored locally in SQLite and never uploaded automatically.
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select
            aria-label="Feedback category"
            value={fbCategory}
            onChange={(e) => setFbCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
          >
            <option value="suggestion">General Suggestion</option>
            <option value="incorrect_recommendation">Incorrect Recommendation</option>
            <option value="installation_problem">Installation Problem</option>
            <option value="hardware_detection">Hardware Detection Error</option>
            <option value="roadmap_problem">Roadmap Problem</option>
            <option value="ui_bug">UI Bug</option>
          </select>
          <input
            type="text"
            value={fbTitle}
            onChange={(e) => setFbTitle(e.target.value)}
            aria-label="Short summary"
            placeholder="Short summary..."
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
          />
        </div>
        <textarea
          value={fbDesc}
          onChange={(e) => setFbDesc(e.target.value)}
          rows={2}
          aria-label="Optional details"
            placeholder="Optional details..."
          className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
        />
        <button
          onClick={async () => {
            if (!fbTitle.trim()) return;
            await attempt('Your feedback was not saved', async () => {
              await api.submitFeedback({
                category: fbCategory,
                title: fbTitle.trim(),
                description: fbDesc.trim(),
                section: 'settings',
              });
              setFbTitle('');
              setFbDesc('');
              setSavedMsg('Feedback saved locally to SQLite.');
              await loadFeedback();
            });
          }}
          className="px-3.5 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
        >
          Save Feedback Locally
        </button>
        {feedbackList.length > 0 && (
          <div className="space-y-2 pt-2">
            {feedbackList.slice(0, 5).map((fb) => (
              <div key={fb.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#060913] border border-slate-800 text-sm">
                <div>
                  <span className="text-cyan-300 font-medium">[{fb.category.replace('_', ' ')}]</span>{' '}
                  <span className="text-slate-200">{fb.title}</span>
                </div>
                <button
                  onClick={() =>
                    attempt('The feedback was not deleted', async () => {
                      await api.deleteFeedback(fb.id);
                      await loadFeedback();
                    })
                  }
                  className="text-slate-400 hover:text-red-400 shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ReminderSettings />

      <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-slate-100">Data Privacy & Portability</div>
          <div className="text-sm text-slate-400">Export your profile and roadmap progress as JSON, or reset all personal data.</div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            onClick={handleReset}
            className="px-3.5 py-2 rounded-lg text-sm font-medium bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30"
          >
            Delete Personal Data
          </button>
        </div>
      </div>
    </div>
  );
};
