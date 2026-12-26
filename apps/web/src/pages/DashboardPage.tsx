import React from 'react';
import {
  Cpu,
  CheckCircle2,
  Download,
  Stethoscope,
  Map,
  FlaskConical,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import type { NavSection } from '../components/Layout';
import type { View as LearningView } from './learning/ui';

interface DashboardPageProps {
  data: any;
  onNavigate: (s: NavSection) => void;
  onOpenLearning: (view: LearningView) => void;
  onScanTools: () => void;
  scanning: boolean;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ data, onNavigate, onOpenLearning, onScanTools, scanning }) => {
  if (!data) return null;
  const { user, hardware, hardwareTier, primaryField, stats, latestDiagnostic, currentRoadmap, projects, learningIntelligence, learningNext, recentActivity } = data;

  const milestones = currentRoadmap?.milestones || [];
  const completedMilestones = milestones.filter((m: any) => m.status === 'completed' || m.completed).length;
  const roadmapPct = learningIntelligence?.skillGap?.overallProgressPct ?? (milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0);
  const nextAction = learningIntelligence?.nextAction;
  const coveredSkills = learningIntelligence?.skillGap?.coveredSkills || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-100">
            Welcome back, {user?.username}
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Primary Discipline: <span className="text-cyan-300 font-medium">{primaryField?.name}</span> · Hardware Tier:{' '}
            <span className="capitalize text-violet-300 font-medium">{hardwareTier}</span>
          </p>
        </div>
        <button
          onClick={onScanTools}
          disabled={scanning}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
          {scanning ? 'Scanning Local System...' : 'Scan Local Software'}
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Toolkit Readiness</span>
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-100">{stats.toolkitCompletionPct}%</div>
          <div className="mt-1 text-xs text-slate-400">
            {stats.toolkitInstalled} of {stats.toolkitTotal} tools detected locally
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-cyan-400" style={{ width: `${stats.toolkitCompletionPct}%` }} />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Hardware Health</span>
            <Cpu className="w-4 h-4 text-violet-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-100">{hardware?.ramGb ?? 0} GB RAM</div>
          <div className="mt-1 text-xs text-slate-400 truncate">
            {hardware?.gpuModel} ({hardware?.freeStorageGb} GB free)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Installation Queue</span>
            <Download className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-100">{stats.pendingJobs}</div>
          <div className="mt-1 text-xs text-slate-400">
            {stats.updatesCount} detected update{stats.updatesCount === 1 ? '' : 's'} available
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Roadmap Progress</span>
            <Map className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-100">{roadmapPct}%</div>
          <div className="mt-1 text-xs text-slate-400">
            {completedMilestones} of {milestones.length} milestones · {coveredSkills.length} skills covered
          </div>
        </div>
      </div>

      {/* Next Best Learning Action */}
      {(nextAction || learningNext) && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600/15 to-cyan-500/10 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
              Recommended Next Learning Action
            </div>
            <div className="text-base font-semibold text-slate-100 mt-0.5">{learningNext?.title ?? nextAction.title}</div>
            <div className="text-xs text-slate-300 mt-0.5">
              {learningNext ? `${learningNext.modulesDone} of ${learningNext.modulesTotal} modules completed.` : nextAction.reason}
            </div>
          </div>
          <button
            onClick={() =>
              learningNext
                ? onOpenLearning({ kind: /-p\d-/.test(learningNext.moduleId) ? 'project' : 'module', id: learningNext.moduleId })
                : onNavigate(nextAction.kind === 'project' ? 'projects' : 'roadmaps')
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-cyan-700 hover:bg-cyan-800 text-white shrink-0"
          >
            {learningNext ? 'Continue learning' : `Open ${nextAction.kind === 'project' ? 'Project Lab' : 'Roadmap'}`}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recommended Next Steps */}
          <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90">
            <h2 className="text-base font-semibold text-slate-100 mb-3">Recommended Next Steps</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => onNavigate('toolkits')}
                className="p-3.5 rounded-lg bg-[#060913] border border-slate-800 hover:border-cyan-500/40 text-left transition-colors group"
              >
                <div className="flex items-center justify-between text-sm font-medium text-slate-200">
                  <span>1. Review {primaryField?.name} Toolkit</span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-400" />
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Check hardware compatibility and queue missing essential tools.
                </p>
              </button>

              <button
                onClick={() => onNavigate('doctor')}
                className="p-3.5 rounded-lg bg-[#060913] border border-slate-800 hover:border-cyan-500/40 text-left transition-colors group"
              >
                <div className="flex items-center justify-between text-sm font-medium text-slate-200">
                  <span>2. Run Environment Doctor</span>
                  <Stethoscope className="w-4 h-4 text-slate-400 group-hover:text-cyan-400" />
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {latestDiagnostic
                    ? `Last scan: ${latestDiagnostic.summary.healthy} healthy, ${latestDiagnostic.summary.warnings} warnings.`
                    : 'Verify Python, Node.js, Git, PATH, and Winget readiness.'}
                </p>
              </button>

              <button
                onClick={() => onNavigate('roadmaps')}
                className="p-3.5 rounded-lg bg-[#060913] border border-slate-800 hover:border-cyan-500/40 text-left transition-colors group"
              >
                <div className="flex items-center justify-between text-sm font-medium text-slate-200">
                  <span>3. Continue Learning Roadmap</span>
                  <Map className="w-4 h-4 text-slate-400 group-hover:text-cyan-400" />
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {milestones[0] ? `Next: ${milestones.find((m: any) => !m.completed)?.title || 'All done!'}` : 'Start Stage 1'}
                </p>
              </button>

              <button
                onClick={() => onNavigate('projects')}
                className="p-3.5 rounded-lg bg-[#060913] border border-slate-800 hover:border-cyan-500/40 text-left transition-colors group"
              >
                <div className="flex items-center justify-between text-sm font-medium text-slate-200">
                  <span>4. Build in Project Lab</span>
                  <FlaskConical className="w-4 h-4 text-slate-400 group-hover:text-cyan-400" />
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {projects?.length || 0} practical projects ready for {primaryField?.name}.
                </p>
              </button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-100">Recent Activity</h2>
              <button onClick={() => onNavigate('activity')} className="text-xs text-cyan-400 hover:underline">
                View all
              </button>
            </div>
            {recentActivity?.length === 0 ? (
              <p className="text-sm text-slate-400">No activity recorded yet. Run a system scan or queue a tool install.</p>
            ) : (
              <div className="space-y-2.5">
                {recentActivity.slice(0, 5).map((act: any) => (
                  <div
                    key={act.id}
                    className="flex items-start justify-between gap-3 p-3 rounded-lg bg-[#060913] border border-slate-800/80"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-200">{act.title}</div>
                      <div className="text-xs text-slate-400">{act.detail}</div>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Fields & Hardware Summary */}
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-100">Active Career Paths</h2>
              <button onClick={() => onNavigate('careers')} className="text-xs text-cyan-400 hover:underline">
                Manage
              </button>
            </div>
            <div className="space-y-2">
              {(data.activeFields || []).map((f: any) => (
                <div
                  key={f.id}
                  className={`p-3 rounded-lg border ${
                    f.id === primaryField?.id
                      ? 'bg-cyan-500/10 border-cyan-500/30'
                      : 'bg-[#060913] border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-100">{f.name}</span>
                    {f.id === primaryField?.id && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-medium">
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{f.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
