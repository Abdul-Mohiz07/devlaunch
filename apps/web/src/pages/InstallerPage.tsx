import React, { useEffect, useState } from 'react';
import { ShieldCheck, Play, XCircle, CheckCircle2, AlertCircle, Terminal, Loader2, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { InstallKinds, describeJobMethod, jobStatusText } from '../components/InstallKinds';

export const InstallerPage: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [tools, setTools] = useState<any[]>([]);
  const [selectedToolId, setSelectedToolId] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const [jRes, tRes] = await Promise.all([api.getInstallJobs(), api.getTools()]);
      setJobs(jRes.jobs);
      // Only tools DevLaunch can install itself are offered here; downloads and browser tools are on the Toolkits page
      const installable = tRes.tools.filter(({ tool }: any) => tool.installSupport === 1 || tool.installSupport === 2);
      setTools(installable);
      if (!selectedToolId && installable.length > 0) {
        setSelectedToolId(installable[0].tool.id);
      }
      setLoadError(null);
    } catch (err) {
      setLoadError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    const activeStates = new Set(['queued', 'validating', 'downloading', 'installing', 'verifying']);
    const hasActive = jobs.some((j) => activeStates.has(j.status));
    if (!hasActive) return;
    const timer = setInterval(refresh, 1500);
    return () => clearInterval(timer);
  }, [jobs]);

  const [actionError, setActionError] = useState<string | null>(null);
  const [busyJobId, setBusyJobId] = useState<string | null>(null);

  /** Every button reports a failure instead of silently doing nothing. */
  const act = async (what: string, run: () => Promise<unknown>, jobId?: string) => {
    setActionError(null);
    setBusyJobId(jobId ?? null);
    try {
      await run();
    } catch (err) {
      setActionError(`${what} did not work: ${(err as Error).message}`);
    } finally {
      setBusyJobId(null);
      await refresh();
    }
  };

  const handleQueue = () =>
    act('Preparing the installation', async () => {
      if (!selectedToolId) return;
      const r = await api.queueInstall([selectedToolId]);
      setNotice([...r.skipped.map((x) => x.message), ...(r.addedForPrerequisites.length ? [`Also prepared ${r.addedForPrerequisites.join(', ')}, which it needs first.`] : [])].join(' '));
    });
  const handleApprove = (jobId: string) => act('Starting the installation', () => api.approveInstall(jobId), jobId);
  const handleCancel = (jobId: string) => act('Cancelling', () => api.cancelInstall(jobId), jobId);
  const handleRetry = (jobId: string) => act('Retrying', () => api.retryInstall(jobId), jobId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Software Installation Center</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Every installation uses a reviewed recipe, shows the exact command, waits for your approval, and checks afterwards that the tool works.
        </p>
      </div>

      <InstallKinds compact />

      {notice && <p role="status" className="text-sm text-amber-200">{notice}</p>}
      {actionError && (
        <p role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{actionError}</p>
      )}
      {loadError && (
        <p role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
          The installation queue could not be loaded: {loadError}
        </p>
      )}

      {/* Quick Queue */}
      <div className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90 flex flex-wrap items-center gap-3">
        <select
          aria-label="Tool to install"
          value={selectedToolId}
          onChange={(e) => setSelectedToolId(e.target.value)}
          className="flex-1 min-w-[min(220px,100%)] px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-sm text-slate-100"
        >
          {tools.map(({ tool, installedStatus }) => (
            <option key={tool.id} value={tool.id}>
              {tool.name} {installedStatus?.installed ? `(Installed${installedStatus.detectedVersion ? `: ${installedStatus.detectedVersion}` : ''})` : ''}
            </option>
          ))}
        </select>
        <button
          onClick={handleQueue}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
        >
          Add to Install Queue
        </button>
      </div>

      {/* Security Notice */}
      <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center gap-3 text-sm text-cyan-200">
        <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0" />
        <span>
          <strong>Nothing installs without you.</strong> DevLaunch never installs silently and never runs commands written by the AI assistant. Read the command on each card, then choose Approve and install, or Cancel.
        </span>
      </div>

      {/* Jobs List */}
      {loading ? (
        <div className="text-sm text-slate-400">Loading installation queue...</div>
      ) : loadError ? null : jobs.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#0b1120] border border-slate-800 text-center text-sm text-slate-400">
          Your installation queue is empty. Select a tool above or queue a toolkit from the Toolkits page.
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id} className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-100">{job.toolName}</h2>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                        job.status === 'completed' && !job.verified
                          ? 'bg-amber-500/15 text-amber-200'
                          : job.status === 'completed'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : job.status === 'failed' || job.status === 'timed_out'
                          ? 'bg-red-500/15 text-red-300'
                          : job.status === 'awaiting_approval'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-blue-500/15 text-blue-300'
                      }`}
                    >
                      {job.status === 'completed' && !job.verified ? 'Installed, not checked' : jobStatusText(job.status)}
                    </span>
                    {job.verified && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-400 mt-0.5">{describeJobMethod(job)}</div>
                  {job.requiresAdmin && ['awaiting_approval', 'queued', 'validating', 'downloading', 'installing'].includes(job.status) && (
                    <div className="text-sm text-amber-200 mt-0.5">
                      Windows will ask for administrator permission during this installation. Answer Yes to continue; No stops it.
                    </div>
                  )}
                  {job.status === 'awaiting_approval' && (
                    <div className="text-sm text-slate-300 mt-0.5">Nothing has been downloaded yet. It starts only when you approve.</div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {job.status === 'awaiting_approval' && (
                    <button
                      onClick={() => handleApprove(job.id)}
                      disabled={busyJobId === job.id}
                      aria-label={`Approve and install ${job.toolName}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Approve and install
                    </button>
                  )}
                  {['awaiting_approval', 'queued', 'validating', 'downloading', 'installing'].includes(job.status) && (
                    <button
                      onClick={() => handleCancel(job.id)}
                      aria-label={`Cancel ${job.toolName}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}
                  {['failed', 'cancelled', 'timed_out'].includes(job.status) && (
                    <button
                      onClick={() => handleRetry(job.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-600/20 hover:bg-blue-600/30 text-cyan-300 border border-cyan-500/30"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Retry
                    </button>
                  )}
                  {['validating', 'downloading', 'installing', 'verifying'].includes(job.status) && (
                    <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                  )}
                </div>
              </div>

              {/* Command Preview */}
              <div className="p-3 rounded-lg bg-[#060913] border border-slate-800 font-mono text-sm text-cyan-300 flex items-center gap-2 overflow-x-auto">
                <Terminal className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{job.command}</span>
              </div>

              {job.errorMessage && job.status === 'completed' && (
                <div role="status" className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-sm text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{job.errorMessage}</span>
                </div>
              )}
              {job.errorMessage && job.status !== 'completed' && (
                <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{job.errorMessage}</span>
                </div>
              )}

              {/* Execution Logs */}
              <div role="log" tabIndex={0} aria-label={`Log for ${job.toolName}`} className="p-3 rounded-lg bg-black/50 border border-slate-800/80 max-h-40 overflow-y-auto font-mono text-xs text-slate-300 space-y-1">
                {(job.logs || []).map((line: string, i: number) => (
                  <div key={i}>{line}</div>
                ))}
              </div>

              {job.status === 'completed' && job.verified && job.postInstallSteps?.length > 0 && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm space-y-1">
                  <div className="font-semibold text-emerald-300">Next Configuration Steps:</div>
                  <ul className="list-disc list-inside text-slate-300">
                    {job.postInstallSteps.map((step: string, idx: number) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
