import React, { useEffect, useState } from 'react';
import { Search, Compass, Wrench, FlaskConical, BookOpen, ArrowRight, X } from 'lucide-react';
import type { NavSection } from './Layout';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  fields: any[];
  tools: any[];
  projects: any[];
  resources: any[];
  onNavigate: (s: NavSection) => void;
}

const SECTION_COMMANDS: { id: NavSection; label: string; group: string }[] = [
  { id: 'overview', label: 'Overview Dashboard', group: 'Navigate' },
  { id: 'explore', label: 'Explore Fields (45+ Disciplines)', group: 'Navigate' },
  { id: 'careers', label: 'My Career Paths (Field Switcher)', group: 'Navigate' },
  { id: 'toolkits', label: 'Smart Toolkit Generator', group: 'Navigate' },
  { id: 'installer', label: 'Software Installation Center', group: 'Navigate' },
  { id: 'doctor', label: 'Environment Doctor Diagnostics', group: 'Navigate' },
  { id: 'environments', label: 'Environment Manager', group: 'Navigate' },
  { id: 'roadmaps', label: 'Learning Roadmaps', group: 'Navigate' },
  { id: 'projects', label: 'Project Lab', group: 'Navigate' },
  { id: 'ai', label: 'AI Technical Assistant', group: 'Navigate' },
  { id: 'knowledge', label: 'Knowledge & Resource Center', group: 'Navigate' },
  { id: 'updates', label: 'Software Updates', group: 'Navigate' },
  { id: 'activity', label: 'Activity History', group: 'Navigate' },
  { id: 'settings', label: 'Settings & Backups', group: 'Navigate' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  fields,
  tools,
  projects,
  resources,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();

  const matchedSections = SECTION_COMMANDS.filter((s) => !q || s.label.toLowerCase().includes(q)).slice(0, 5);
  const matchedFields = fields
    .filter((f) => q && (f.name.toLowerCase().includes(q) || f.summary.toLowerCase().includes(q)))
    .slice(0, 4);
  const matchedTools = tools
    .filter((t) => q && (t.tool.name.toLowerCase().includes(q) || t.tool.category.toLowerCase().includes(q)))
    .slice(0, 4);
  const matchedProjects = projects
    .filter((p) => q && p.title.toLowerCase().includes(q))
    .slice(0, 3);
  const matchedResources = resources
    .filter((r) => q && r.title.toLowerCase().includes(q))
    .slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-start justify-center pt-20 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-[#0b1120] border border-slate-700 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
          <Search className="w-4 h-4 text-cyan-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, field, tool, project, or resource..."
            className="flex-1 bg-transparent text-sm text-slate-100 focus:outline-none"
          />
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-100" aria-label="Close search">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-2">
          {matchedSections.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                onNavigate(s.id);
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800/80"
            >
              <span>{s.label}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
          ))}

          {matchedFields.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                onNavigate('explore');
                onClose();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800/80 text-left"
            >
              <Compass className="w-4 h-4 text-cyan-400 shrink-0" />
              <div className="truncate">
                <span className="font-medium">{f.name}</span>
                <span className="text-xs text-slate-400 ml-2">Field</span>
              </div>
            </button>
          ))}

          {matchedTools.map(({ tool }) => (
            <button
              key={tool.id}
              onClick={() => {
                onNavigate('toolkits');
                onClose();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800/80 text-left"
            >
              <Wrench className="w-4 h-4 text-violet-400 shrink-0" />
              <div className="truncate">
                <span className="font-medium">{tool.name}</span>
                <span className="text-xs text-slate-400 ml-2">{tool.category}</span>
              </div>
            </button>
          ))}

          {matchedProjects.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                onNavigate('projects');
                onClose();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800/80 text-left"
            >
              <FlaskConical className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">{p.title}</span>
            </button>
          ))}

          {matchedResources.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                onNavigate('knowledge');
                onClose();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800/80 text-left"
            >
              <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate">{r.title}</span>
            </button>
          ))}

          {q &&
            matchedSections.length === 0 &&
            matchedFields.length === 0 &&
            matchedTools.length === 0 &&
            matchedProjects.length === 0 &&
            matchedResources.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-400">No matching results for "{query}".</div>
            )}
        </div>
      </div>
    </div>
  );
};
