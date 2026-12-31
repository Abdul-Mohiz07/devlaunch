import React, { useState } from 'react';
import { Search, Compass, Scale, Plus, CheckCircle2, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import type { NavSection } from '../components/Layout';
import { LearningPathLine, type View as LearningView } from './learning/ui';

interface ExploreFieldsPageProps {
  fields: any[];
  comparisons: any[];
  activeFieldIds: string[];
  onRefresh: () => void;
  onNavigate: (s: NavSection) => void;
  onOpenLearning: (view: LearningView) => void;
}

export const ExploreFieldsPage: React.FC<ExploreFieldsPageProps> = ({
  fields,
  comparisons,
  activeFieldIds,
  onRefresh, onNavigate, onOpenLearning,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | 'cs_it' | 'engineering'>('all');
  const [selectedField, setSelectedField] = useState<any | null>(fields[0] ?? null);
  const [interest, setInterest] = useState<'data' | 'security' | 'web' | 'hardware'>('data');
  const [addingField, setAddingField] = useState(false);

  const filtered = fields.filter((f) => {
    if (category !== 'all' && f.category !== category) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        f.name.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        f.essentialSkills.some((s: string) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const discoveryMatches: Record<string, string[]> = {
    data: ['data-science', 'data-analytics', 'machine-learning', 'generative-ai'],
    security: ['cybersecurity', 'ethical-hacking', 'networking', 'digital-forensics'],
    web: ['web-development', 'frontend-development', 'backend-development', 'full-stack-development'],
    hardware: ['electrical-engineering', 'embedded-systems', 'mechatronics', 'robotics'],
  };

  const handleAddToActive = async (fieldId: string) => {
    setAddingField(true);
    try {
      await api.switchActiveField('add', fieldId);
      onRefresh();
      onNavigate('careers');
    } finally {
      setAddingField(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Explore Technical Fields</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Browse {fields.length} Computer Science, IT, and Engineering disciplines, compare paths, and discover what fits your interests.
        </p>
      </div>

      {/* Career Discovery Assistant */}
      <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-100">Career Discovery Assistant</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'data', label: 'Data & AI' },
              { id: 'security', label: 'Security & Networks' },
              { id: 'web', label: 'Web & Apps' },
              { id: 'hardware', label: 'Hardware & Engineering' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setInterest(opt.id as any)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                  interest === opt.id
                    ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-200'
                    : 'bg-[#060913] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {discoveryMatches[interest].map((id) => {
            const f = fields.find((x) => x.id === id);
            if (!f) return null;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedField(f)}
                className="p-3 rounded-lg bg-[#060913] border border-slate-800 hover:border-cyan-500/40 text-left"
              >
                <div className="text-sm font-medium text-slate-100">{f.name}</div>
                <div className="text-xs text-slate-400 mt-1 line-clamp-2">{f.summary}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Directory + Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search 45+ fields or skills"
            placeholder="Search 45+ fields or skills..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'cs_it', label: 'CS & IT' },
              { id: 'engineering', label: 'Engineering' },
            ].map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id as any)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium border ${
                  category === c.id
                    ? 'bg-blue-500/15 border-blue-500/40 text-blue-200'
                    : 'bg-[#0b1120] border-slate-800 text-slate-400'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="max-h-[520px] overflow-y-auto space-y-1.5 pr-1">
            {filtered.map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedField(f)}
                className={`w-full p-3 rounded-lg text-left border transition-colors ${
                  selectedField?.id === f.id
                    ? 'bg-cyan-500/10 border-cyan-500/40'
                    : 'bg-[#0b1120] border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-100">{f.name}</span>
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                    {f.category === 'cs_it' ? 'CS/IT' : 'ENG'}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">{f.summary}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {selectedField && (
            <div className="p-6 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-100">{selectedField.name}</h2>
                  <p className="text-sm text-slate-300 mt-1">{selectedField.summary}</p>
                </div>
                {activeFieldIds.includes(selectedField.id) ? (
                  <button
                    onClick={() => onNavigate('careers')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Active Career Path
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ) : (
                  <button
                    onClick={() => handleAddToActive(selectedField.id)}
                    disabled={addingField}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add to My Career Paths
                  </button>
                )}
              </div>

              <LearningPathLine fieldId={selectedField.id} onOpen={onOpenLearning} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-3.5 rounded-lg bg-[#060913] border border-slate-800">
                  <div className="text-xs font-semibold text-slate-400 uppercase mb-1.5">What Professionals Do</div>
                  <p className="text-sm text-slate-300">{selectedField.whatProfessionalsDo}</p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#060913] border border-slate-800">
                  <div className="text-xs font-semibold text-slate-400 uppercase mb-1.5">Hardware Baseline</div>
                  <p className="text-sm text-slate-300">
                    Min {selectedField.minRamGb} GB RAM (Recommended {selectedField.recommendedRamGb} GB) ·{' '}
                    {selectedField.minStorageGb} GB storage ·{' '}
                    {selectedField.gpuRequired ? 'Dedicated or Cloud GPU helpful' : 'CPU-friendly'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Beginner Difficulty: <span className="capitalize text-cyan-300">{selectedField.beginnerDifficulty}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase mb-2">Essential Skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedField.essentialSkills.map((s: string) => (
                      <span key={s} className="px-2.5 py-1 rounded-md text-xs bg-slate-800 text-slate-200">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase mb-2">Languages & Roles</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedField.languages.map((l: string) => (
                      <span key={l} className="px-2.5 py-1 rounded-md text-xs bg-violet-500/15 text-violet-300 border border-violet-500/20">
                        {l}
                      </span>
                    ))}
                    {selectedField.careerOpportunities.map((c: string) => (
                      <span key={c} className="px-2.5 py-1 rounded-md text-xs bg-cyan-500/10 text-cyan-300">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-400 uppercase mb-2">Recommended Learning Order</div>
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedField.recommendedLearningOrder.map((step: string, idx: number) => (
                    <li key={step} className="flex items-center gap-2 text-sm text-slate-300 p-2 rounded bg-[#060913] border border-slate-800/80">
                      <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-300 text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {/* Field Comparisons */}
          <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-violet-400" />
              <h2 className="text-base font-semibold text-slate-100">Discipline Comparisons</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {comparisons.map((c) => (
                <div key={c.id} className="p-4 rounded-lg bg-[#060913] border border-slate-800 space-y-2">
                  <div className="text-sm font-semibold text-cyan-300">{c.title}</div>
                  <p className="text-xs text-slate-300">{c.focusDifference}</p>
                  <div className="text-[11px] text-slate-400">
                    <span className="text-slate-300 font-medium">How to choose:</span> {c.howToChoose}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
