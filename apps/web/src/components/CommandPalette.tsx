import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Compass, Wrench, FlaskConical, BookOpen, ArrowRight, GraduationCap, X } from 'lucide-react';
import { Dialog } from './Dialog';
import type { NavSection } from './Layout';
import { api } from '../lib/api';
import type { View as LearningView } from '../pages/learning/ui';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  fields: any[];
  tools: any[];
  projects: any[];
  resources: any[];
  onNavigate: (s: NavSection) => void;
  onOpenLearning?: (view: LearningView) => void;
}

const SECTION_COMMANDS: { id: NavSection; label: string; group: string }[] = [
  { id: 'overview', label: 'Overview Dashboard', group: 'Navigate' },
  { id: 'explore', label: 'Explore Fields (45+ Disciplines)', group: 'Navigate' },
  { id: 'careers', label: 'My Career Paths (Field Switcher)', group: 'Navigate' },
  { id: 'toolkits', label: 'Smart Toolkit Generator', group: 'Navigate' },
  { id: 'installer', label: 'Software Installation Center', group: 'Navigate' },
  { id: 'doctor', label: 'Environment Doctor Diagnostics', group: 'Navigate' },
  { id: 'environments', label: 'Environment Manager', group: 'Navigate' },
  { id: 'roadmaps', label: 'Learning Center', group: 'Navigate' },
  { id: 'projects', label: 'Project Lab', group: 'Navigate' },
  { id: 'ai', label: 'AI Technical Assistant', group: 'Navigate' },
  { id: 'knowledge', label: 'Knowledge & Resource Center', group: 'Navigate' },
  { id: 'updates', label: 'Software Updates', group: 'Navigate' },
  { id: 'activity', label: 'Activity History', group: 'Navigate' },
  { id: 'settings', label: 'Settings & Backups', group: 'Navigate' },
];

interface PaletteItem {
  key: string;
  label: string;
  detail: string;
  section: NavSection;
  learning?: LearningView;
  icon: React.ReactNode;
}

const LIST_ID = 'command-palette-results';

export const CommandPalette: React.FC<CommandPaletteProps> = (props) => (props.open ? <PaletteDialog {...props} /> : null);

const PaletteDialog: React.FC<CommandPaletteProps> = ({ onClose, fields, tools, projects, resources, onNavigate, onOpenLearning }) => {
  const [lessons, setLessons] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const has = (text: string) => text.toLowerCase().includes(q);
    const sections = SECTION_COMMANDS.filter((s) => !q || has(s.label)).map((s) => ({
      key: `section-${s.id}`,
      label: s.label,
      detail: 'Section',
      section: s.id,
      icon: <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />,
    }));
    if (!q) return sections;
    return [
      ...sections.slice(0, 5),
      ...lessons.slice(0, 6).map((l) => ({
        key: `lesson-${l.id}`,
        label: l.title,
        detail: l.kind === 'project' ? 'Learning project' : 'Lesson',
        section: 'roadmaps' as const,
        learning: { kind: l.kind, id: l.id } as LearningView,
        icon: <GraduationCap className="w-4 h-4 text-cyan-400 shrink-0" />,
      })),
      ...fields.filter((f) => has(f.name) || has(f.summary)).slice(0, 4).map((f) => ({
        key: `field-${f.id}`,
        label: f.name,
        detail: 'Field',
        section: 'explore' as const,
        icon: <Compass className="w-4 h-4 text-cyan-400 shrink-0" />,
      })),
      ...tools.filter(({ tool }) => has(tool.name) || has(tool.category)).slice(0, 4).map(({ tool }) => ({
        key: `tool-${tool.id}`,
        label: tool.name,
        detail: tool.category,
        section: 'toolkits' as const,
        icon: <Wrench className="w-4 h-4 text-violet-400 shrink-0" />,
      })),
      ...projects.filter((p) => has(p.title)).slice(0, 3).map((p) => ({
        key: `project-${p.id}`,
        label: p.title,
        detail: 'Project',
        section: 'projects' as const,
        icon: <FlaskConical className="w-4 h-4 text-emerald-400 shrink-0" />,
      })),
      ...resources.filter((r) => has(r.title)).slice(0, 3).map((r) => ({
        key: `resource-${r.id}`,
        label: r.title,
        detail: 'Resource',
        section: 'knowledge' as const,
        icon: <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />,
      })),
    ];
  }, [query, fields, tools, projects, resources, lessons]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3 || !onOpenLearning) {
      setLessons([]);
      return;
    }
    let current = true;
    const timer = setTimeout(() => api.learning.search(q).then((r) => current && setLessons(r.results), () => undefined), 200);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query]);

  const choose = (item: PaletteItem | undefined) => {
    if (!item) return;
    if (item.learning && onOpenLearning) onOpenLearning(item.learning);
    else onNavigate(item.section);
    onClose();
  };

  const moveTo = (index: number) => {
    if (items.length === 0) return;
    const next = (index + items.length) % items.length;
    setActiveIndex(next);
    listRef.current?.children[next]?.scrollIntoView?.({ block: 'nearest' });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return; // Enter that confirms a typed character
    if (e.key === 'ArrowDown') moveTo(activeIndex + 1);
    else if (e.key === 'ArrowUp') moveTo(activeIndex - 1);
    else if (e.key === 'Enter') choose(items[activeIndex]);
    else return;
    e.preventDefault();
  };

  return (
    <Dialog
      label="Quick search"
      onClose={onClose}
      className="mx-auto mt-16 w-[min(36rem,calc(100vw-2rem))] rounded-2xl bg-[#0b1120] border border-slate-700 shadow-2xl p-0"
    >
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
        <Search className="w-4 h-4 text-cyan-400 shrink-0" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-label="Search sections, fields, tools, projects and resources"
          aria-expanded={items.length > 0}
          aria-controls={LIST_ID}
          aria-autocomplete="list"
          aria-activedescendant={items[activeIndex] ? `${LIST_ID}-${activeIndex}` : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Jump to section, field, tool, project, or resource..."
          className="flex-1 min-w-0 bg-transparent text-sm text-slate-100"
        />
        <button onClick={onClose} className="p-1.5 rounded text-slate-400 hover:text-slate-100" aria-label="Close search">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div ref={listRef} id={LIST_ID} role="listbox" aria-label="Results" className="max-h-[min(24rem,55vh)] overflow-y-auto p-2">
        {items.map((item, index) => (
          // The search field keeps the focus and handles the keys (aria-activedescendant)
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
          <div
            key={item.key}
            id={`${LIST_ID}-${index}`}
            role="option"
            aria-selected={index === activeIndex}
            onClick={() => choose(item)}
            onMouseMove={() => setActiveIndex(index)}
            className={`flex cursor-pointer items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-200 ${
              index === activeIndex ? 'bg-slate-800' : ''
            }`}
          >
            {item.icon}
            {/* Titles wrap rather than being cut off on narrow windows */}
            <span className="min-w-0 flex-1">{item.label}</span>
            <span className="shrink-0 text-xs text-slate-400">{item.detail}</span>
          </div>
        ))}
      </div>
      <div role="status" className="border-t border-slate-800 px-4 pt-2.5 pb-3 text-center text-sm text-slate-400">
        {items.length === 0
          ? `No matching results for "${query}".`
          : 'Use the up and down arrows to choose, Enter to open, Escape to close.'}
      </div>
    </Dialog>
  );
};
