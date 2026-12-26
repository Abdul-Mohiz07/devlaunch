import React from 'react';
import { GitBranch, Star, Trash2, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import type { NavSection } from '../components/Layout';
import { LearningPathLine, type View as LearningView } from './learning/ui';

interface CareerPathsPageProps {
  user: any;
  fields: any[];
  onRefresh: () => void;
  onNavigate: (s: NavSection) => void;
  onOpenLearning: (view: LearningView) => void;
}

export const CareerPathsPage: React.FC<CareerPathsPageProps> = ({ user, fields, onRefresh, onNavigate, onOpenLearning }) => {
  const activeIds: string[] = user?.activeFieldIds || [];
  const activeFields = activeIds.map((id) => fields.find((f) => f.id === id)).filter(Boolean);
  const availableFields = fields.filter((f) => !activeIds.includes(f.id));

  const handleAction = async (action: 'add' | 'remove' | 'set_primary', fieldId: string) => {
    await api.switchActiveField(action, fieldId);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">My Career Paths (Field Switcher)</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Manage multiple active disciplines simultaneously. Shared tools like Python, Git, and VS Code are automatically detected across fields.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeFields.map((f) => {
          const isPrimary = f.id === user?.primaryFieldId;
          return (
            <div
              key={f.id}
              className={`p-5 rounded-xl border ${
                isPrimary ? 'bg-cyan-500/10 border-cyan-500/40' : 'bg-[#0b1120] border-slate-800/90'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-cyan-400" />
                    <h2 className="text-base font-semibold text-slate-100">{f.name}</h2>
                    {isPrimary && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-medium">
                        Primary Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5">{f.summary}</p>
                </div>
              </div>

              <div className="mt-4"><LearningPathLine fieldId={f.id} onOpen={onOpenLearning} /></div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {!isPrimary && (
                  <button
                    onClick={() => handleAction('set_primary', f.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600/20 hover:bg-blue-600/30 text-cyan-300 border border-cyan-500/30"
                  >
                    <Star className="w-3.5 h-3.5" />
                    Set as Primary
                  </button>
                )}
                <button
                  onClick={() => onNavigate('toolkits')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  Open Toolkit
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {activeFields.length > 1 && (
                  <button
                    onClick={() => handleAction('remove', f.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Path
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
        <h2 className="text-base font-semibold text-slate-100">Add Another Discipline</h2>
        <p className="text-xs text-slate-400">
          Adding a field preserves your existing installed tools, roadmaps, and projects.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
          {availableFields.map((f) => (
            <button
              key={f.id}
              onClick={() => handleAction('add', f.id)}
              className="p-3 rounded-lg bg-[#060913] border border-slate-800 hover:border-cyan-500/40 text-left transition-colors"
            >
              <div className="text-sm font-medium text-slate-200">{f.name}</div>
              <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{f.summary}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
