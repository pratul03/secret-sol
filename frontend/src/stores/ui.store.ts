import { create } from 'zustand';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface UiState {
  sidebarCollapsed: boolean;
  subnavCollapsed: boolean;
  mobileSidebarOpen: boolean;
  commandPaletteOpen: boolean;
  activeModule: string | null;
  breadcrumbs: BreadcrumbItem[];
  theme: 'light' | 'dark';
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSubnav: () => void;
  setSubnavCollapsed: (collapsed: boolean) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setActiveModule: (module: string | null) => void;
  setBreadcrumbs: (breadcrumbs: BreadcrumbItem[]) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  sidebarCollapsed: false,
  subnavCollapsed: false,
  mobileSidebarOpen: false,
  commandPaletteOpen: false,
  activeModule: 'dashboard',
  breadcrumbs: [{ label: 'Dashboard', href: '/dashboard' }],
  theme: 'light',

  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  toggleSubnav: () =>
    set((state) => ({ subnavCollapsed: !state.subnavCollapsed })),

  setSubnavCollapsed: (collapsed) => set({ subnavCollapsed: collapsed }),

  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),

  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

  setActiveModule: (module) => set({ activeModule: module }),

  setBreadcrumbs: (breadcrumbs) => set({ breadcrumbs }),

  setTheme: (theme) => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      try {
        localStorage.setItem('theme', theme);
      } catch (e) {}
    }
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
}));
