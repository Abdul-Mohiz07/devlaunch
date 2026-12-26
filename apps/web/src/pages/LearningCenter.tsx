import React, { useCallback, useState } from 'react';
import { startPage } from '../lib/api';
import type { NavSection } from '../components/Layout';
import { DisciplineView } from './learning/DisciplineView';
import { ModuleView } from './learning/ModuleView';
import { HistoryView, LibraryView, PlacementView, SavedView } from './learning/LibraryViews';
import { MyLearning } from './learning/MyLearning';
import { ProjectView } from './learning/ProjectView';
import type { View } from './learning/ui';

interface Props {
  fields: any[];
  primaryFieldId: string;
  onNavigate: (section: NavSection) => void;
  /** Set when another page opened a lesson, project or path directly */
  start?: View | null;
}

let opened = false; // a reminder link counts once, not every time this page is shown again
function firstView(): View {
  const page = opened ? null : startPage();
  opened = true;
  if (page?.moduleId) return { kind: /-p\d-/.test(page.moduleId) ? 'project' : 'module', id: page.moduleId };
  return page ? { kind: 'discipline', id: page.fieldId } : { kind: 'home' };
}

export const LearningCenter: React.FC<Props> = ({ fields, primaryFieldId, onNavigate, start }) => {
  const [view, setView] = useState<View>(() => start ?? firstView());
  const go = useCallback((next: View) => {
    setView(next);
    window.scrollTo(0, 0);
    setTimeout(() => document.getElementById('main-content')?.focus({ preventScroll: true }), 0);
  }, []);
  const fieldName = (id: string) => fields.find((f) => f.id === id)?.name ?? id;

  if (view.kind === 'discipline') {
    return <DisciplineView key={view.id} id={view.id} name={fieldName(view.id)} fields={fields} go={go} onNavigate={onNavigate} />;
  }
  if (view.kind === 'module') return <ModuleView key={view.id} id={view.id} fieldName={fieldName} go={go} onNavigate={onNavigate} />;
  if (view.kind === 'project') return <ProjectView key={view.id} id={view.id} fieldName={fieldName} go={go} onNavigate={onNavigate} />;
  if (view.kind === 'placement') return <PlacementView key={view.id} id={view.id} fieldName={fieldName} go={go} />;
  if (view.kind === 'library') return <LibraryView fieldName={fieldName} go={go} />;
  if (view.kind === 'saved') return <SavedView fieldName={fieldName} go={go} />;
  if (view.kind === 'history') return <HistoryView fieldName={fieldName} go={go} />;
  return <MyLearning primaryFieldId={primaryFieldId} go={go} onNavigate={onNavigate} />;
};
