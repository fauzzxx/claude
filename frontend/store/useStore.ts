import { create } from 'zustand';
import type { ProjectListItem, WsProgressMessage } from '@/types';

interface AppState {
  currentProjectId: string | null;
  progress: Record<string, WsProgressMessage>;
  setCurrentProjectId: (id: string | null) => void;
  setProgress: (projectId: string, msg: WsProgressMessage) => void;
  clearProgress: (projectId: string) => void;
}

export const useStore = create<AppState>((set) => ({
  currentProjectId: null,
  progress: {},
  setCurrentProjectId: (id) => set({ currentProjectId: id }),
  setProgress: (projectId, msg) =>
    set((s) => ({
      progress: { ...s.progress, [projectId]: msg },
    })),
  clearProgress: (projectId) =>
    set((s) => {
      const next = { ...s.progress };
      delete next[projectId];
      return { progress: next };
    }),
}));
