import { create } from 'zustand';
import type {
  Project,
  Page,
  CanvasElement,
  Background,
  EditorMode,
  MenuElement,
  SidebarPanel,
} from '@/types';
import { saveProject, loadProject } from '@/lib/storage';
import { createDefaultProject, createDefaultPage } from '@/lib/defaults';
import { genId } from '@/lib/id';
import type { Language } from '@/lib/i18n';

/* ─── History ─── */
const HISTORY_LIMIT = 50;

interface HistoryEntry {
  project: Project;
}

/* ─── Store Shape ─── */
interface EditorStore {
  // project data
  project: Project;
  loading: boolean;

  // editor UI state
  zoom: number;
  selectedElementIds: string[];
  mode: EditorMode;
  activePanel: SidebarPanel;
  rightSidebarOpen: boolean;
  scrollToPageId: string | null;
  previewMode: boolean;
  language: Language;

  // history
  past: HistoryEntry[];
  future: HistoryEntry[];

  // ─── Helpers ───
  activePage: () => Page | undefined;

  // ─── Actions ───
  // Project
  setProjectName: (name: string) => void;
  loadFromJSON: (project: Project) => void;
  resetProject: () => void;
  loadProjectFromDB: (projectId?: string) => Promise<void>;

  // Pages
  addPage: (width?: number, height?: number) => void;
  deletePage: (id: string) => void;
  duplicatePage: (id: string) => void;
  renamePage: (id: string, name: string) => void;
  reorderPage: (id: string, direction: 'up' | 'down') => void;
  setActivePage: (id: string) => void;
  setPageSize: (id: string, w: number, h: number) => void;

  // Background
  setBackground: (pageId: string, bg: Background) => void;

  // Elements
  addElement: (el: CanvasElement) => void;
  updateElement: (id: string, patch: Partial<CanvasElement>) => void;
  deleteElements: (ids: string[]) => void;
  duplicateElements: (ids: string[]) => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;

  // Menu-specific
  updateMenuElement: (id: string, patch: Partial<MenuElement>) => void;

  // Selection
  selectElement: (id: string, multi?: boolean) => void;
  deselectAll: () => void;

  // Editor UI
  setZoom: (z: number) => void;
  setMode: (m: EditorMode) => void;
  setActivePanel: (p: SidebarPanel) => void;
  toggleRightSidebar: () => void;
  clearScrollToPage: () => void;
  setPreviewMode: (on: boolean) => void;
  setLanguage: (lang: Language) => void;

  // History
  undo: () => void;
  redo: () => void;
}

// Deep-clone helper
function cloneProject(p: Project): Project {
  return JSON.parse(JSON.stringify(p));
}

function withHistory(
  get: () => EditorStore,
  set: (partial: Partial<EditorStore>) => void,
  mutate: (project: Project) => Project,
) {
  const state = get();
  const prev = cloneProject(state.project);
  const next = mutate(cloneProject(state.project));
  next.updatedAt = new Date().toISOString();
  set({
    project: next,
    past: [...state.past.slice(-(HISTORY_LIMIT - 1)), { project: prev }],
    future: [],
  });
  saveProject(next);
}

function patchPage(project: Project, pageId: string, fn: (p: Page) => Page): Project {
  return {
    ...project,
    pages: project.pages.map((p) => (p.id === pageId ? fn(p) : p)),
  };
}

export const useEditorStore = create<EditorStore>((set, get) => {
  const initial = createDefaultProject();

  return {
    project: initial,
    loading: true,
    zoom: 0.5,
    selectedElementIds: [],
    mode: 'select',
    activePanel: 'design',
    rightSidebarOpen: true,
    scrollToPageId: null,
    previewMode: false,
    language: 'en' as Language,
    past: [],
    future: [],

    activePage: () => {
      const s = get();
      return s.project.pages.find((p) => p.id === s.project.activePageId);
    },

    // ─── PROJECT ───
    setProjectName: (name) =>
      withHistory(get, set, (proj) => ({ ...proj, name })),

    loadFromJSON: (project) => {
      set({ project, past: [], future: [], selectedElementIds: [] });
      saveProject(project);
    },

    resetProject: () => {
      const p = createDefaultProject();
      set({ project: p, past: [], future: [], selectedElementIds: [] });
      saveProject(p);
    },

    loadProjectFromDB: async (projectId?: string) => {
      set({ loading: true });
      const loaded = await loadProject(projectId);
      if (loaded) {
        set({ project: loaded, past: [], future: [], selectedElementIds: [], loading: false });
      } else {
        // No project in DB — keep the default and save it
        const def = get().project;
        saveProject(def);
        set({ loading: false });
      }
    },

    // ─── PAGES ───
    addPage: (width?, height?) =>
      withHistory(get, set, (proj) => {
        const page = createDefaultPage(`Page ${proj.pages.length + 1}`, width, height);
        return { ...proj, pages: [...proj.pages, page], activePageId: page.id };
      }),

    deletePage: (id) =>
      withHistory(get, set, (proj) => {
        const pages = proj.pages.filter((p) => p.id !== id);
        if (pages.length === 0) {
          const np = createDefaultPage();
          return { ...proj, pages: [np], activePageId: np.id };
        }
        const active =
          proj.activePageId === id ? pages[0].id : proj.activePageId;
        return { ...proj, pages, activePageId: active };
      }),

    duplicatePage: (id) =>
      withHistory(get, set, (proj) => {
        const src = proj.pages.find((p) => p.id === id);
        if (!src) return proj;
        const dup: Page = {
          ...JSON.parse(JSON.stringify(src)),
          id: genId(),
          name: `${src.name} (copy)`,
          elements: src.elements.map((e) => ({ ...JSON.parse(JSON.stringify(e)), id: genId() })),
        };
        const idx = proj.pages.findIndex((p) => p.id === id);
        const pages = [...proj.pages];
        pages.splice(idx + 1, 0, dup);
        return { ...proj, pages, activePageId: dup.id };
      }),

    renamePage: (id, name) =>
      withHistory(get, set, (proj) => patchPage(proj, id, (p) => ({ ...p, name }))),

    reorderPage: (id, direction) =>
      withHistory(get, set, (proj) => {
        const idx = proj.pages.findIndex((p) => p.id === id);
        if (idx < 0) return proj;
        const newIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (newIdx < 0 || newIdx >= proj.pages.length) return proj;
        const pages = [...proj.pages];
        [pages[idx], pages[newIdx]] = [pages[newIdx], pages[idx]];
        return { ...proj, pages };
      }),

    setActivePage: (id) => {
      set({ selectedElementIds: [], mode: 'select', scrollToPageId: id });
      set((s) => ({
        project: { ...s.project, activePageId: id },
      }));
    },

    setPageSize: (id, w, h) =>
      withHistory(get, set, (proj) =>
        patchPage(proj, id, (p) => ({ ...p, width: w, height: h })),
      ),

    // ─── BACKGROUND ───
    setBackground: (pageId, bg) =>
      withHistory(get, set, (proj) =>
        patchPage(proj, pageId, (p) => ({ ...p, background: bg })),
      ),

    // ─── ELEMENTS ───
    addElement: (el) =>
      withHistory(get, set, (proj) => {
        const page = proj.pages.find((p) => p.id === proj.activePageId);
        if (!page) return proj;
        const maxZ = page.elements.reduce((m, e) => Math.max(m, e.zIndex), -1);
        const newEl = { ...el, zIndex: maxZ + 1 };
        return patchPage(proj, proj.activePageId, (p) => ({
          ...p,
          elements: [...p.elements, newEl],
        }));
      }),

    updateElement: (id, patch) =>
      withHistory(get, set, (proj) =>
        patchPage(proj, proj.activePageId, (p) => ({
          ...p,
          elements: p.elements.map((e) =>
            e.id === id ? ({ ...e, ...patch } as CanvasElement) : e,
          ),
        })),
      ),

    deleteElements: (ids) => {
      withHistory(get, set, (proj) =>
        patchPage(proj, proj.activePageId, (p) => ({
          ...p,
          elements: p.elements.filter((e) => !ids.includes(e.id)),
        })),
      );
      set({ selectedElementIds: [] });
    },

    duplicateElements: (ids) =>
      withHistory(get, set, (proj) =>
        patchPage(proj, proj.activePageId, (p) => {
          const maxZ = p.elements.reduce((m, e) => Math.max(m, e.zIndex), -1);
          const dupes = p.elements
            .filter((e) => ids.includes(e.id))
            .map((e, i) => ({
              ...JSON.parse(JSON.stringify(e)),
              id: genId(),
              x: e.x + 20,
              y: e.y + 20,
              zIndex: maxZ + 1 + i,
            }));
          return { ...p, elements: [...p.elements, ...dupes] };
        }),
      ),

    bringForward: (id) =>
      withHistory(get, set, (proj) =>
        patchPage(proj, proj.activePageId, (p) => {
          const sorted = [...p.elements].sort((a, b) => a.zIndex - b.zIndex);
          const idx = sorted.findIndex((e) => e.id === id);
          if (idx < 0 || idx >= sorted.length - 1) return p;
          [sorted[idx], sorted[idx + 1]] = [sorted[idx + 1], sorted[idx]];
          return { ...p, elements: sorted.map((e, i) => ({ ...e, zIndex: i })) };
        }),
      ),

    sendBackward: (id) =>
      withHistory(get, set, (proj) =>
        patchPage(proj, proj.activePageId, (p) => {
          const sorted = [...p.elements].sort((a, b) => a.zIndex - b.zIndex);
          const idx = sorted.findIndex((e) => e.id === id);
          if (idx <= 0) return p;
          [sorted[idx], sorted[idx - 1]] = [sorted[idx - 1], sorted[idx]];
          return { ...p, elements: sorted.map((e, i) => ({ ...e, zIndex: i })) };
        }),
      ),

    bringToFront: (id) =>
      withHistory(get, set, (proj) =>
        patchPage(proj, proj.activePageId, (p) => {
          const maxZ = p.elements.reduce((m, e) => Math.max(m, e.zIndex), -1);
          return {
            ...p,
            elements: p.elements.map((e) =>
              e.id === id ? { ...e, zIndex: maxZ + 1 } : e,
            ),
          };
        }),
      ),

    sendToBack: (id) =>
      withHistory(get, set, (proj) =>
        patchPage(proj, proj.activePageId, (p) => {
          const minZ = p.elements.reduce((m, e) => Math.min(m, e.zIndex), Infinity);
          return {
            ...p,
            elements: p.elements.map((e) =>
              e.id === id ? { ...e, zIndex: minZ - 1 } : e,
            ),
          };
        }),
      ),

    // ─── MENU SPECIFIC ───
    updateMenuElement: (id, patch) =>
      withHistory(get, set, (proj) =>
        patchPage(proj, proj.activePageId, (p) => ({
          ...p,
          elements: p.elements.map((e) =>
            e.id === id && e.type === 'menu'
              ? ({ ...e, ...patch } as CanvasElement)
              : e,
          ),
        })),
      ),

    // ─── SELECTION ───
    selectElement: (id, multi) => {
      set((s) => ({
        selectedElementIds: multi
          ? s.selectedElementIds.includes(id)
            ? s.selectedElementIds.filter((i) => i !== id)
            : [...s.selectedElementIds, id]
          : [id],
        mode: 'select',
      }));
    },

    deselectAll: () => set({ selectedElementIds: [] }),

    // ─── EDITOR UI ───
    setZoom: (z) => set({ zoom: z }),
    setMode: (m) => set({ mode: m }),
    setActivePanel: (p) => set((s) => ({ activePanel: s.activePanel === p ? null : p })),
    toggleRightSidebar: () =>
      set((s) => ({ rightSidebarOpen: !s.rightSidebarOpen })),
    clearScrollToPage: () => set({ scrollToPageId: null }),
    setPreviewMode: (on) => set({ previewMode: on }),
    setLanguage: (lang) => set({ language: lang }),

    // ─── UNDO / REDO ───
    undo: () => {
      const { past, project, future } = get();
      if (past.length === 0) return;
      const prev = past[past.length - 1];
      set({
        past: past.slice(0, -1),
        future: [{ project: cloneProject(project) }, ...future].slice(0, HISTORY_LIMIT),
        project: prev.project,
        selectedElementIds: [],
      });
      saveProject(prev.project);
    },

    redo: () => {
      const { past, project, future } = get();
      if (future.length === 0) return;
      const next = future[0];
      set({
        future: future.slice(1),
        past: [...past, { project: cloneProject(project) }].slice(-HISTORY_LIMIT),
        project: next.project,
        selectedElementIds: [],
      });
      saveProject(next.project);
    },
  };
});
