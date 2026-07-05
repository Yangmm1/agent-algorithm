import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { LearnPage } from "./pages/LearnPage";
import { useLearningProgressStore } from "./stores/learningProgressStore";
import { useThemeStore } from "./stores/themeStore";

function AppRoutes() {
  const hydrateProgress = useLearningProgressStore((s) => s.hydrate);
  const hydrateTheme = useThemeStore((s) => s.hydrate);

  useEffect(() => {
    hydrateProgress();
    hydrateTheme();
  }, [hydrateProgress, hydrateTheme]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/learn/:id" element={<LearnPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
