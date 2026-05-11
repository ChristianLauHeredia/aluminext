import React, { createContext, useContext, useReducer, useEffect, useMemo } from 'react';
import type { AppState, ProjectAction } from '../types';
import { projectReducer, initialState, saveToStorage, loadFromStorage } from './ProjectReducer';

interface ProjectContextValue {
  state: AppState;
  dispatch: React.Dispatch<ProjectAction>;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(projectReducer, initialState, (init) => {
    const saved = loadFromStorage();
    return saved ? { ...init, project: saved } : init;
  });

  useEffect(() => {
    saveToStorage(state);
  }, [state.project]);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProject must be used within ProjectProvider');
  return ctx;
}
