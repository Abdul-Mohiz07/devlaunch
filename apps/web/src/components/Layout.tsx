import React, { useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  GitBranch,
  Wrench,
  Download,
  Stethoscope,
  Layers,
  Map,
  FlaskConical,
  Bot,
  BookOpen,
  RefreshCw,
  History,
  Settings,
  Menu,
  Cpu,
  Search,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Dialog } from './Dialog';

export type NavSection =
  | 'overview'
  | 'explore'
  | 'careers'
  | 'toolkits'
  | 'installer'
  | 'doctor'
  | 'environments'
  | 'roadmaps'
  | 'projects'
  | 'ai'
  | 'knowledge'
  | 'updates'
  | 'activity'
  | 'settings';

interface NavGroup {
  label: string;
  items: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'explore', label: 'Explore Fields', icon: Compass },
      { id: 'careers', label: 'My Career Paths', icon: GitBranch },
    ],
  },
  {
    label: 'System & Tools',
    items: [
      { id: 'toolkits', label: 'Toolkits', icon: Wrench },
      { id: 'installer', label: 'Installation Center', icon: Download },
      { id: 'doctor', label: 'Environment Doctor', icon: Stethoscope },
      { id: 'environments', label: 'Environment Manager', icon: Layers },
      { id: 'updates', label: 'Software Updates', icon: RefreshCw },
    ],
  },
  {
    label: 'Learn & Build',
    items: [
      { id: 'roadmaps', label: 'Learning Center', icon: Map },
      { id: 'projects', label: 'Project Lab', icon: FlaskConical },
      { id: 'knowledge', label: 'Knowledge Center', icon: BookOpen },
      { id: 'ai', label: 'AI Assistant', icon: Bot },
    ],
  },
  {
    label: 'Account',
    items: [
      { id: 'activity', label: 'Activity History', icon: History },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

interface LayoutProps {
  activeSection: NavSection;
  onSelectSection: (s: NavSection) => void;
  onOpenSearch?: () => void;
  isOnline?: boolean;
  username?: string;
  primaryFieldName?: string;
  hardwareTier?: string;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  activeSection,
  onSelectSection,
  onOpenSearch,
  isOnline = true,
  username,
  primaryFieldName,
  hardwareTier,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#090e1a] border-r border-slate-800/80">
      <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-800/80">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 text-cyan-400 font-bold">
          DL
        </div>
        <div>
          <div className="font-semibold tracking-tight text-slate-100">DevLaunch</div>
          <div className="text-2xs text-slate-400">Career & Environment OS</div>
        </div>
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-1.5 text-2xs font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectSection(item.id);
                      setMobileOpen(false);
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm leading-snug transition-colors ${
                      active
                        ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/60 font-semibold shadow-[inset_3px_0_0_0_#22d3ee]'
                        : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800/80 text-sm text-slate-300 flex items-center justify-between gap-2">
        <span className="truncate">{username || 'Guest'}</span>
        {hardwareTier && (
          <span className="inline-flex shrink-0 items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-xs text-cyan-300 capitalize">
            <Cpu className="w-3 h-3" />
            {hardwareTier}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#060913] text-slate-100">
      <a
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-slate-800 focus:px-4 focus:py-2 focus:text-sm"
      >
        Skip to main content
      </a>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <Dialog
          label="Navigation"
          onClose={() => setMobileOpen(false)}
          className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-[#090e1a] p-0 lg:hidden"
        >
          {sidebarContent}
        </Dialog>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 border-b border-slate-800/80 bg-[#060913]/85 backdrop-blur-md px-3 lg:px-8 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
            {/* No overflow clipping here: it would cut the button's focus ring (WCAG 2.4.7) */}
            <div className="flex min-w-0 items-center gap-1.5 text-sm text-slate-400">
              <span className="hidden sm:inline shrink-0">Active Path:</span>
              <button
                onClick={() => onSelectSection('careers')}
                className="min-w-0 truncate rounded px-0.5 text-cyan-300 font-medium hover:underline"
              >
                {primaryFieldName || 'Select a field'}
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {onOpenSearch && (
              <button
                onClick={onOpenSearch}
                aria-keyshortcuts="Control+K"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm bg-[#0b1120] hover:bg-slate-800 text-slate-300 border border-slate-700"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="sr-only sm:not-sr-only">Quick Search</span>
                <kbd aria-hidden="true" className="hidden sm:inline px-1.5 py-0.5 text-2xs rounded bg-slate-800 text-slate-300">Ctrl+K</kbd>
              </button>
            )}
            <span
              title={isOnline ? 'Online (Cloud AI & Winget available)' : 'Offline-first mode (Local catalog, diagnostics & roadmaps active)'}
              className={`hidden md:inline-flex items-center gap-1 px-2 py-1 rounded text-xs border ${
                isOnline
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
              }`}
            >
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {isOnline ? 'Online' : 'Offline Mode'}
            </span>
            <button
              onClick={() => onSelectSection('doctor')}
              className="hidden sm:inline-block px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/70 transition-colors"
            >
              Run Doctor
            </button>
            <button
              onClick={() => onSelectSection('ai')}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-600/20 hover:bg-blue-600/30 text-cyan-300 border border-cyan-500/30 transition-colors"
            >
              Ask AI
            </button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 p-4 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
