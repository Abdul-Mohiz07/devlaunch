import React, { useEffect, useRef, useState } from 'react';
import { saveSection, savedSection } from './lib/section';
import { Loader2 } from 'lucide-react';
import { api, startPage } from './lib/api';
import { Layout, type NavSection } from './components/Layout';
import { OnboardingWizard } from './components/OnboardingWizard';
import { CommandPalette } from './components/CommandPalette';
import { DashboardPage } from './pages/DashboardPage';
import { ExploreFieldsPage } from './pages/ExploreFieldsPage';
import { CareerPathsPage } from './pages/CareerPathsPage';
import { ToolkitsPage } from './pages/ToolkitsPage';
import { InstallerPage } from './pages/InstallerPage';
import { DoctorPage } from './pages/DoctorPage';
import { KnowledgePage, ProjectsPage } from './pages/LearningPages';
import { LearningCenter } from './pages/LearningCenter';
import type { View as LearningView } from './pages/learning/ui';
import { ActivityPage, AiAssistantPage, EnvironmentsPage, SettingsPage, UpdatesPage } from './pages/SystemPages';

export function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ onboardingCompleted: boolean; user: any; hardware: any } | null>(null);
  const [fieldsData, setFieldsData] = useState<{ fields: any[]; comparisons: any[] }>({ fields: [], comparisons: [] });
  const [dashboard, setDashboard] = useState<any>(null);
  const [learningView, setLearningView] = useState<LearningView | null>(null); // where another page wants to go in the Learning Center
  const [visit, setVisit] = useState(0); // choosing the Learning Center again leads back to its first page
  const [section, setSection] = useState<NavSection>(startPage() ? 'roadmaps' : (savedSection() ?? 'overview'));
  const [scanning, setScanning] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sectionField, setSectionField] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [catalogTools, setCatalogTools] = useState<any[]>([]);
  const [catalogProjects, setCatalogProjects] = useState<any[]>([]);
  const [catalogResources, setCatalogResources] = useState<any[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadAll = async () => {
    try {
      setError(null);
      const [prof, flds] = await Promise.all([api.getProfile(), api.getFields()]);
      setProfile(prof);
      setFieldsData(flds);
      if (prof.onboardingCompleted) {
        // The project list is about half a megabyte and only the quick search needs it, so it is fetched when the search first opens
        const [dash, tls] = await Promise.all([api.getDashboard(), api.getTools()]);
        setDashboard(dash);
        setCatalogTools(tls.tools);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const searchLoaded = useRef(false);
  useEffect(() => {
    if (!searchOpen || searchLoaded.current || !profile?.onboardingCompleted) return;
    searchLoaded.current = true;
    Promise.all([api.getProjects(), api.getResources()]).then(
      ([projs, res]) => {
        setCatalogProjects(projs.projects);
        setCatalogResources(res.resources);
      },
      () => {
        searchLoaded.current = false; // try again the next time the search opens
      }
    );
  }, [searchOpen, profile?.onboardingCompleted]);

  const openLearning = (view: LearningView) => {
    setLearningView(view);
    changeSection('roadmaps', true);
  };
  // `fieldId` hands the discipline of a lesson to the page it opens (Toolkits, Environments), so they open for that field and not the main one
  const changeSection = (next: NavSection, keepView = false, fieldId?: string) => {
    setSectionField(fieldId ?? null);
    if (!keepView) setLearningView(null);
    setSection(next);
    saveSection(next);
    setVisit((n) => n + 1);
    window.scrollTo(0, 0);
    // Tell keyboard and screen reader users that the page changed, once the new page is drawn
    setTimeout(() => document.getElementById('main-content')?.focus({ preventScroll: true }), 0);
  };

  const handleScanTools = async () => {
    setScanning(true);
    try {
      await api.scanTools();
      const dash = await api.getDashboard();
      setDashboard(dash);
    } finally {
      setScanning(false);
    }
  };

  if (loading) {
    return (
      <div role="status" className="min-h-screen bg-[#060913] flex items-center justify-center text-slate-300 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
        <span>Loading DevLaunch...</span>
      </div>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#060913] flex items-center justify-center p-4">
        <div className="max-w-md p-6 rounded-xl bg-[#0b1120] border border-red-500/30 text-center space-y-3">
          <h1 className="text-red-400 font-semibold">DevLaunch could not load</h1>
          <p className="text-xs text-slate-400">{error}</p>
          <button
            onClick={loadAll}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
          >
            Retry Connection
          </button>
        </div>
      </main>
    );
  }

  if (!profile?.onboardingCompleted) {
    return <OnboardingWizard fields={fieldsData.fields} onComplete={loadAll} />;
  }

  const primaryFieldId = profile.user?.primaryFieldId || 'data-science';
  const primaryFieldName = fieldsData.fields.find((f) => f.id === primaryFieldId)?.name || primaryFieldId;

  return (
    <Layout
      activeSection={section}
      onSelectSection={changeSection}
      onOpenSearch={() => setSearchOpen(true)}
      isOnline={isOnline}
      username={profile.user?.username}
      primaryFieldName={primaryFieldName}
      hardwareTier={dashboard?.hardwareTier}
    >
      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        fields={fieldsData.fields}
        tools={catalogTools}
        projects={catalogProjects}
        resources={catalogResources}
        onNavigate={changeSection}
        onOpenLearning={openLearning}
      />
      {section === 'overview' && (
        <DashboardPage
          data={dashboard}
          onNavigate={changeSection}
          onOpenLearning={openLearning}
          onScanTools={handleScanTools}
          scanning={scanning}
        />
      )}
      {section === 'explore' && (
        <ExploreFieldsPage
          fields={fieldsData.fields}
          comparisons={fieldsData.comparisons}
          activeFieldIds={profile.user?.activeFieldIds || []}
          onRefresh={loadAll}
          onNavigate={changeSection}
          onOpenLearning={openLearning}
        />
      )}
      {section === 'careers' && (
        <CareerPathsPage
          user={profile.user}
          fields={fieldsData.fields}
          onRefresh={loadAll}
          onNavigate={changeSection}
          onOpenLearning={openLearning}
        />
      )}
      {section === 'toolkits' && (
        <ToolkitsPage
          key={sectionField ?? 'main'}
          fields={fieldsData.fields}
          primaryFieldId={sectionField ?? primaryFieldId}
          onNavigate={changeSection}
        />
      )}
      {section === 'installer' && <InstallerPage />}
      {section === 'doctor' && <DoctorPage primaryFieldId={primaryFieldId} onOpenLearning={openLearning} />}
      {section === 'environments' && (
        <EnvironmentsPage key={sectionField ?? 'main'} fields={fieldsData.fields} primaryFieldId={sectionField ?? primaryFieldId} />
      )}
      {section === 'roadmaps' && (
        <LearningCenter key={visit} start={learningView} fields={fieldsData.fields} primaryFieldId={primaryFieldId} onNavigate={changeSection} />
      )}
      {section === 'projects' && (
        <ProjectsPage fields={fieldsData.fields} primaryFieldId={primaryFieldId} onOpenLearning={openLearning} />
      )}
      {section === 'ai' && <AiAssistantPage />}
      {section === 'knowledge' && <KnowledgePage onOpenLearning={openLearning} />}
      {section === 'updates' && (
        <UpdatesPage
          onQueueUpdate={async (toolId) => {
            await api.queueInstall([toolId], true);
            changeSection('installer');
          }}
        />
      )}
      {section === 'activity' && <ActivityPage />}
      {section === 'settings' && <SettingsPage hardware={profile.hardware} onRefresh={loadAll} />}
    </Layout>
  );
}

export default App;
