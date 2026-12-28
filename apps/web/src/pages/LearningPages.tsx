import { extLink } from '../lib/extLink';
import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  FlaskConical,
  BookOpen,
  Bookmark,
  ExternalLink,
  Clock,
  Sparkles,
  RotateCcw,
  Target,
} from 'lucide-react';
import { api } from '../lib/api';
import { LinkButton, type View as LearningView } from './learning/ui';

export const RoadmapsPage: React.FC<{ fields: any[]; primaryFieldId: string }> = ({ fields, primaryFieldId }) => {
  const [fieldId, setFieldId] = useState(primaryFieldId || 'data-science');
  const [intel, setIntel] = useState<{
    roadmap: any;
    skillGap: any;
    nextAction: any;
    projects: any[];
    resources: any[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async (fId: string) => {
    try {
      setError(null);
      const res = await api.getLearningIntelligence(fId);
      setIntel(res);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load(fieldId);
  }, [fieldId]);

  const updateStatus = async (m: any, status: string) => {
    await api.updateMilestone(m.id, { status });
    await load(fieldId);
  };

  const updateExercises = async (m: any, count: number) => {
    await api.updateMilestone(m.id, { completedExercises: Math.max(0, count) });
    await load(fieldId);
  };

  const saveNotes = async (m: any, notes: string) => {
    await api.updateMilestone(m.id, { notes });
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all roadmap progress for this discipline? Your notes will be preserved.')) return;
    await api.resetRoadmap(fieldId);
    await load(fieldId);
  };

  const roadmap = intel?.roadmap;
  const skillGap = intel?.skillGap;
  const nextAction = intel?.nextAction;
  const milestones = roadmap?.milestones || [];
  const completedCount = milestones.filter((m: any) => m.status === 'completed' || m.completed).length;
  const pct = skillGap?.overallProgressPct ?? (milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Learning Roadmaps &amp; Skill Intelligence</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Structured stage-by-stage progression, skill gap analysis, and next-step guidance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Technical field"
            value={fieldId}
            onChange={(e) => setFieldId(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-sm text-slate-100"
          >
            {fields.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs bg-[#0b1120] hover:bg-slate-800 border border-slate-800 text-slate-300"
            title="Reset progress for this field"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>
      )}

      {/* Next Best Learning Action */}
      {nextAction && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600/15 to-cyan-500/10 border border-cyan-500/30 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <Sparkles className="w-4 h-4" />
            What Should I Learn Next?
          </div>
          <div className="text-base font-semibold text-slate-100">
            {nextAction.title}
            {nextAction.stageTitle && <span className="text-xs text-cyan-300 font-normal ml-2">({nextAction.stageTitle})</span>}
          </div>
          <p className="text-xs text-slate-300">{nextAction.reason}</p>
        </div>
      )}

      {/* Overall Progress & Skill Gap Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {roadmap && (
          <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-100">{roadmap.title}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{roadmap.overview}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-lg font-semibold text-cyan-300">{pct}%</div>
                <div className="text-xs text-slate-400">
                  {completedCount}/{milestones.length} milestones
                </div>
              </div>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${pct}%` }} />
            </div>
            {skillGap?.stageProgress?.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {skillGap.stageProgress.map((sp: any) => (
                  <div key={sp.stageNumber} className="p-2 rounded bg-[#060913] border border-slate-800 text-[11px]">
                    <div className="text-slate-300 font-medium truncate">
                      {sp.stageNumber}. {sp.stageTitle}
                    </div>
                    <div className="text-cyan-400">{sp.completed}/{sp.total} done ({sp.pct}%)</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {skillGap && (
          <div className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-violet-400" />
              <h2 className="text-base font-semibold text-slate-100">Skill Gap Analysis</h2>
            </div>
            <div className="space-y-2 text-xs">
              <div>
                <span className="text-emerald-300 font-medium">Covered ({skillGap.coveredSkills.length}): </span>
                <span className="text-slate-300">
                  {skillGap.coveredSkills.length > 0 ? skillGap.coveredSkills.join(', ') : 'None completed yet'}
                </span>
              </div>
              <div>
                <span className="text-amber-300 font-medium">In Progress ({skillGap.inProgressSkills.length}): </span>
                <span className="text-slate-300">
                  {skillGap.inProgressSkills.length > 0 ? skillGap.inProgressSkills.join(', ') : 'None currently active'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Missing ({skillGap.missingSkills.length}): </span>
                <span className="text-slate-400">
                  {skillGap.missingSkills.length > 0 ? skillGap.missingSkills.join(', ') : 'All listed skills covered'}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-2">{skillGap.disclaimer}</p>
          </div>
        )}
      </div>

      {/* Milestones List */}
      <div className="space-y-4">
        {milestones.map((m: any) => {
          const linkedProject = m.relatedProjectId
            ? intel?.projects?.find((p: any) => p.id === m.relatedProjectId)
            : null;
          const linkedResources = (m.recommendedResourceIds || [])
            .map((rid: string) => intel?.resources?.find((r: any) => r.id === rid))
            .filter(Boolean);

          return (
            <div
              key={m.id}
              className={`p-5 rounded-xl border transition-colors ${
                m.status === 'completed'
                  ? 'bg-emerald-500/5 border-emerald-500/30'
                  : m.status === 'in_progress'
                  ? 'bg-blue-500/5 border-blue-500/30'
                  : 'bg-[#0b1120] border-slate-800/90'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => updateStatus(m, m.status === 'completed' ? 'not_started' : 'completed')}
                    className="mt-0.5 text-cyan-400 hover:text-cyan-300 shrink-0"
                    aria-label={`Toggle ${m.title}`}
                  >
                    {m.status === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">
                      Stage {m.stageNumber}: {m.stageTitle}
                    </span>
                    <h3 className="text-base font-semibold text-slate-100">{m.title}</h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5" /> ~{m.estimatedHours} hrs
                  </span>
                  <select
                    value={m.status}
                    onChange={(e) => updateStatus(m, e.target.value)}
                    aria-label={`Status for ${m.title}`}
                    className="px-2.5 py-1 rounded-lg bg-[#060913] border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="mt-3 pl-8 space-y-3">
                <p className="text-sm text-slate-300">{m.description}</p>

                {m.learningObjectives?.length > 0 && (
                  <div className="text-xs text-slate-300">
                    <span className="font-semibold text-slate-200">Objectives: </span>
                    {m.learningObjectives.join(' · ')}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#060913] border border-slate-800">
                    <div className="font-semibold text-slate-300 mb-1">Practical Exercise</div>
                    <div className="text-slate-400">{m.assignment}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#060913] border border-slate-800">
                    <div className="font-semibold text-slate-300 mb-1">Completion Criteria</div>
                    <div className="text-slate-400">{m.checkpoint}</div>
                  </div>
                </div>

                {linkedProject && (
                  <div className="p-2.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-xs text-violet-200 flex items-center gap-2">
                    <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      <strong>Linked Project:</strong> {linkedProject.title} ({linkedProject.status.replace('_', ' ')})
                    </span>
                  </div>
                )}

                {linkedResources.length > 0 && (
                  <div className="flex flex-wrap gap-2 text-xs">
                    {linkedResources.map((r: any) => (
                      <a
                        key={r.id}
                        {...extLink(r.url)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#060913] border border-slate-800 text-cyan-300 hover:border-cyan-500/40"
                      >
                        <BookOpen className="w-3 h-3" />
                        {r.title}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>Exercises completed:</span>
                    <button
                      onClick={() => updateExercises(m, (m.completedExercises || 0) - 1)}
                      aria-label={`One exercise fewer for ${m.title}`}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-200"
                    >
                      -
                    </button>
                    <span className="font-mono text-cyan-300">{m.completedExercises || 0}</span>
                    <button
                      onClick={() => updateExercises(m, (m.completedExercises || 0) + 1)}
                      aria-label={`One exercise more for ${m.title}`}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-200"
                    >
                      +
                    </button>
                  </div>
                  <input
                    type="text"
                    defaultValue={m.notes}
                    onBlur={(e) => saveNotes(m, e.target.value)}
                    aria-label="Add personal study notes (auto-saved on blur)"
            placeholder="Add personal study notes (auto-saved on blur)..."
                    className="flex-1 min-w-[min(220px,100%)] px-3 py-1.5 rounded-lg bg-[#060913] border border-slate-800 text-xs text-slate-200"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ProjectsPage: React.FC<{ fields: any[]; primaryFieldId: string; onOpenLearning: (view: LearningView) => void }> = ({ fields, primaryFieldId, onOpenLearning }) => {
  const [fieldId, setFieldId] = useState(primaryFieldId || 'data-science');
  const [projects, setProjects] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async (fId: string) => {
    try {
      setError(null);
      const res = await api.getProjects(fId);
      setProjects(res.projects);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load(fieldId);
  }, [fieldId]);

  const updateProject = async (id: string, patch: any) => {
    try {
      setError(null);
      await api.updateProject(id, patch);
      await load(fieldId);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const toggleStage = async (p: any, stageIdx: number) => {
    const current: number[] = Array.isArray(p.completedStages) ? p.completedStages : [];
    const next = current.includes(stageIdx)
      ? current.filter((x) => x !== stageIdx)
      : [...current, stageIdx].sort((a, b) => a - b);
    await updateProject(p.id, { completedStages: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Project Lab</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Build portfolio-ready projects aligned with your roadmap, track stage milestones, and link GitHub repositories.
          </p>
        </div>
        <select
          aria-label="Technical field"
          value={fieldId}
          onChange={(e) => setFieldId(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-sm text-slate-100"
        >
          {fields.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">{error}</div>
      )}

      <div className="grid grid-cols-1 gap-5">
        {projects.map((p) => {
          const doneStages: number[] = Array.isArray(p.completedStages) ? p.completedStages : [];
          return (
            <div key={p.id} className="p-5 rounded-xl bg-[#0b1120] border border-slate-800/90 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-violet-400" />
                    <h2 className="text-lg font-semibold text-slate-100">{p.title}</h2>
                    <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-violet-500/15 text-violet-300">
                      {p.difficulty}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      ({doneStages.length}/{p.stages.length} milestones)
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 mt-1">{p.overview}</p>
                  {/-p\d-/.test(p.id) && (
                    <LinkButton className="mt-2 text-sm" onClick={() => onOpenLearning({ kind: 'project', id: p.id })}>Full instructions and scoring</LinkButton>
                  )}
                  {p.prerequisites?.length > 0 && (
                    <div className="text-xs text-slate-400 mt-1.5">
                      <strong className="text-slate-300">Prerequisites:</strong> {p.prerequisites.join(' · ')}
                    </div>
                  )}
                </div>
                <select
                  aria-label={`Status for ${p.title}`}
                  value={p.status}
                  onChange={(e) => updateProject(p.id, { status: e.target.value })}
                  className="px-3 py-1.5 rounded-lg bg-[#060913] border border-slate-700 text-xs text-slate-100"
                >
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#060913] border border-slate-800">
                  <div className="font-semibold text-slate-300 mb-1.5">Implementation Milestones</div>
                  <div className="space-y-1.5">
                    {p.stages.map((s: string, i: number) => (
                      <label key={i} className="flex items-start gap-2 text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={doneStages.includes(i)}
                          onChange={() => toggleStage(p, i)}
                          className="mt-0.5 accent-cyan-500"
                        />
                        <span className={doneStages.includes(i) ? 'line-through text-slate-400' : ''}>{s}</span>
                      </label>
                    ))}
                  </div>
                </div>
                {p.repoStructure.length > 0 && <div className="p-3 rounded-lg bg-[#060913] border border-slate-800">
                  <div className="font-semibold text-slate-300 mb-1.5">Suggested Repo Structure</div>
                  <pre className="font-mono text-[11px] text-cyan-300 whitespace-pre-wrap">
                    {p.repoStructure.join('\n')}
                  </pre>
                </div>}
                <div className="p-3 rounded-lg bg-[#060913] border border-slate-800 space-y-2">
                  <div>
                    <div className="font-semibold text-slate-300 mb-1">Testing Checklist</div>
                    <ul className="list-disc list-inside space-y-1 text-slate-400">
                      {p.testingChecklist.map((c: string, i: number) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  {p.skillsDemonstrated?.length > 0 && (
                    <div className="text-[11px] text-cyan-300">
                      <strong>Skills:</strong> {p.skillsDemonstrated.join(', ')}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <input
                  type="url"
                  defaultValue={p.githubUrl}
                  onBlur={(e) => updateProject(p.id, { githubUrl: e.target.value })}
                  aria-label="https://github.com/username/project-repo"
            placeholder="https://github.com/username/project-repo"
                  className="flex-1 min-w-[240px] px-3 py-1.5 rounded-lg bg-[#060913] border border-slate-800 text-xs text-slate-200"
                />
                <input
                  type="text"
                  defaultValue={p.notes}
                  onBlur={(e) => updateProject(p.id, { notes: e.target.value })}
                  aria-label="Project notes"
            placeholder="Project notes..."
                  className="flex-1 min-w-[240px] px-3 py-1.5 rounded-lg bg-[#060913] border border-slate-800 text-xs text-slate-200"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const KnowledgePage: React.FC<{ onOpenLearning: (view: LearningView) => void }> = ({ onOpenLearning }) => {
  const [resources, setResources] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const [loadError, setLoadError] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await api.getResources();
      setResources(res.resources);
      setLoadError(null);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleBookmark = async (id: string) => {
    await api.toggleBookmark('resource', id);
    await load();
  };

  const filtered = resources.filter((r) => {
    if (kindFilter !== 'all' && r.kind !== kindFilter) return false;
    if (levelFilter !== 'all' && r.level !== levelFilter) return false;
    if (bookmarkedOnly && !r.bookmarked) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Knowledge &amp; Resource Center</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Curated official documentation, free courses, and interactive labs with verified URLs.
          </p>
          <p className="text-sm text-slate-300 mt-2">The larger library, with cost, certificate and the date of the last check, is in the Learning Center. <LinkButton onClick={() => onOpenLearning({ kind: 'library' })}>Open courses and books</LinkButton></p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Resource type"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-xs text-slate-100"
          >
            <option value="all">All Types</option>
            <option value="official_docs">Official Docs</option>
            <option value="free_course">Free Courses</option>
            <option value="interactive">Interactive Labs</option>
          </select>
          <select
            aria-label="Difficulty"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-xs text-slate-100"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <button
            onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
            className={`px-3 py-2 rounded-lg text-xs border ${
              bookmarkedOnly
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-[#0b1120] border-slate-800 text-slate-300'
            }`}
          >
            Bookmarked Only
          </button>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search resources"
            placeholder="Search resources..."
            className="w-52 px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-800 text-sm text-slate-100"
          />
        </div>
      </div>

      {loadError && (
        <p role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          The resources could not be loaded: {loadError}
        </p>
      )}

      {loadError ? null : filtered.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#0b1120] border border-slate-800 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="text-sm font-medium text-slate-200">
            No {levelFilter !== 'all' ? `${levelFilter} ` : ''}resources match your current filters.
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {levelFilter === 'advanced'
              ? 'Advanced resources are currently focused on Deep Learning, Cybersecurity, Backend, Game Dev, Embedded, Mechanical, Civil, and UI/UX. Try clearing filters or switching to Intermediate.'
              : 'Try clearing your search query or switching difficulty/type filters.'}
          </p>
          <button
            onClick={() => {
              setKindFilter('all');
              setLevelFilter('all');
              setBookmarkedOnly(false);
              setSearch('');
            }}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((r) => (
            <div key={r.id} className="p-4 rounded-xl bg-[#0b1120] border border-slate-800/90 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
                    <h2 className="text-sm font-semibold text-slate-100">{r.title}</h2>
                  </div>
                  <button
                    onClick={() => handleBookmark(r.id)}
                    className={`p-1 rounded ${r.bookmarked ? 'text-amber-400' : 'text-slate-400 hover:text-slate-300'}`}
                    aria-label="Bookmark resource"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {r.isOfficial && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">Official</span>
                  )}
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                    {r.isFree ? 'Free' : 'Paid'}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 capitalize">
                    {r.level || 'beginner'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-2">{r.description}</p>
              </div>
              <a
                {...extLink(r.url)}
                className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline"
              >
                Open Resource <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
