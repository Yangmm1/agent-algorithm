import { create } from "zustand";

const STORAGE_KEY = "algorithm-learn-sidebar-collapsed";

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

interface SidebarState {
  collapsed: boolean;
  toggle: () => void;
  setCollapsed: (collapsed: boolean) => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  collapsed: readCollapsed(),
  toggle: () =>
    set((state) => {
      const collapsed = !state.collapsed;
      localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
      return { collapsed };
    }),
  setCollapsed: (collapsed) => {
    localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
    set({ collapsed });
  },
}));
