import React, { useEffect, useState } from 'react';
import { Stethoscope, CheckCircle2, AlertTriangle, Info, Wrench, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { NextLessonTools, type View as LearningView } from './learning/ui';

interface DoctorPageProps {
  primaryFieldId: string;
  onOpenLearning: (view: LearningView) => void;
}

export const DoctorPage: React.FC<DoctorPageProps> = ({ primaryFieldId, onOpenLearning }) => {
  const [reports, setReports] = useState<any[]>([]);
  const [scanningMode, setScanningMode] = useState<string | null>(null);
  const [fixResult, setFixResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const loadReports = async () => {
    const res = await api.getDoctorReports();
    setReports(res.reports);
    setLoaded(true);
  };

  useEffect(() => {
    loadReports().catch((err) => setError(`Earlier scan results could not be loaded: ${(err as Error).message}`));
  }, []);

  const handleScan = async (mode: 'quick' | 'full' | 'field') => {
    setScanningMode(mode);
    setError(null);
    try {
      await api.runDoctorScan(mode, mode === 'field' ? primaryFieldId : undefined);
      await loadReports();
    } catch (err) {
      setError(`The scan did not finish: ${(err as Error).message}`);
    } finally {
      setScanningMode(null);
    }
  };

  const handleFix = async (fixId: string, preview: string) => {
    if (!window.confirm(`Approve safe repair command?\n\n${preview}`)) return;
    setFixResult(null);
    setError(null);
    try {
      const res = await api.applyDoctorFix(fixId);
      setFixResult(res.ok ? `Repair succeeded: ${res.output}` : `Repair failed: ${res.output}`);
    } catch (err) {
      setError(`The repair could not be run: ${(err as Error).message}`);
      return;
    }
    await handleScan('full');
  };

  const latest = reports[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Environment Doctor</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Inspect Python, Node.js, Git, PostgreSQL, Winget, PATH, and system resources for real issues.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['quick', 'full', 'field'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => { setFixResult(null); handleScan(mode); }}
              disabled={scanningMode !== null}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors ${
                mode === 'full'
                  ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-500'
                  : 'bg-[#0b1120] hover:bg-slate-800 text-slate-200 border-slate-700'
              }`}
            >
              {scanningMode === mode ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Stethoscope className="w-3.5 h-3.5" />
              )}
              {mode === 'quick' ? 'Quick Scan' : mode === 'full' ? 'Complete Audit' : 'Field-Specific Scan'}
            </button>
          ))}
        </div>
      </div>

      <NextLessonTools onOpen={onOpenLearning} />

      {fixResult && (
        <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-sm text-cyan-200">
          {fixResult}
        </div>
      )}

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>
      )}

      {!latest && !loaded ? null : !latest ? (
        <div className="p-8 rounded-xl bg-[#0b1120] border border-slate-800 text-center space-y-3">
          <Stethoscope className="w-8 h-8 text-cyan-400 mx-auto" />
          <div className="text-sm text-slate-300">No diagnostic scan has been run yet.</div>
          <button
            onClick={() => { setFixResult(null); handleScan('quick'); }}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-cyan-700 hover:bg-cyan-800 text-white"
          >
            Run Quick Scan Now
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[#0b1120] border border-emerald-500/30">
              <div className="text-sm text-slate-400">Healthy</div>
              <div className="text-xl font-semibold text-emerald-400">{latest.summary.healthy}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0b1120] border border-blue-500/30">
              <div className="text-sm text-slate-400">Info</div>
              <div className="text-xl font-semibold text-blue-400">{latest.summary.info}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0b1120] border border-amber-500/30">
              <div className="text-sm text-slate-400">Warnings</div>
              <div className="text-xl font-semibold text-amber-400">{latest.summary.warnings}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0b1120] border border-red-500/30">
              <div className="text-sm text-slate-400">Critical</div>
              <div className="text-xl font-semibold text-red-400">{latest.summary.critical}</div>
            </div>
          </div>

          <div className="space-y-3">
            {latest.issues.map((issue: any) => (
              <div key={issue.id} className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {issue.severity === 'healthy' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : issue.severity === 'info' ? (
                      <Info className="w-4 h-4 text-blue-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                    )}
                    <span className="text-sm font-semibold text-slate-100">{issue.title}</span>
                    <span className="text-xs uppercase shrink-0 whitespace-nowrap px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      {issue.category}
                    </span>
                  </div>

                  {issue.safeFixId && (
                    <button
                      onClick={() => handleFix(issue.safeFixId, issue.safeFixCommandPreview)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-medium bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      {issue.safeFixLabel}
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-300">{issue.explanation}</p>
                {issue.severity !== 'healthy' && (
                  <div className="p-3 rounded-lg bg-[#060913] border border-slate-800 text-sm space-y-1">
                    <div className="text-slate-400">
                      <strong className="text-slate-300">Root Cause:</strong> {issue.rootCause}
                    </div>
                    <div className="text-cyan-300">
                      <strong>Suggested Solution:</strong> {issue.suggestedSolution}
                    </div>
                    {issue.manualInstructions?.length > 0 && (
                      <ul className="list-disc list-inside text-slate-400 pt-1">
                        {issue.manualInstructions.map((step: string, idx: number) => (
                          <li key={idx} className="font-mono text-xs">
                            {step}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
