import { create } from "zustand";

export type PageTheme = "light" | "dark";

const STORAGE_KEY = "algorithm-learn-page-theme";

function applyDocumentTheme(theme: PageTheme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

interface ThemeState {
  theme: PageTheme;
  setTheme: (theme: PageTheme) => void;
  toggleTheme: () => void;
  hydrate: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: "light",
  setTheme: (theme) => {
    localStorage.setItem(STORAGE_KEY, theme);
    applyDocumentTheme(theme);
    set({ theme });
  },
  toggleTheme: () => {
    const next = get().theme === "light" ? "dark" : "light";
    get().setTheme(next);
  },
  hydrate: () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const theme = stored === "dark" ? "dark" : "light";
    applyDocumentTheme(theme);
    set({ theme });
  },
}));
