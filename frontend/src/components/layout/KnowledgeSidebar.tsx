import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAlgorithms } from "../../api/client";
import { LearningProgressSummary } from "../progress/LearningProgressSummary";
import { useLearningProgressStore } from "../../stores/learningProgressStore";
import { useSidebarStore } from "../../stores/sidebarStore";
import type { AlgorithmMeta } from "../../types";
import { SidebarToggle } from "./SidebarToggle";

interface KnowledgeSidebarProps {
  activeAlgorithmId?: string;
  selectedChapter?: string | null;
  onChapterSelect?: (chapter: string) => void;
}

export function KnowledgeSidebar({
  activeAlgorithmId,
  selectedChapter,
  onChapterSelect,
}: KnowledgeSidebarProps) {
  const [algorithms, setAlgorithms] = useState<AlgorithmMeta[]>([]);
  const [expandedChapter, setExpandedChapter] = useState<string | null>(selectedChapter ?? null);
  const completions = useLearningProgressStore((s) => s.completions);
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggleSidebar = useSidebarStore((s) => s.toggle);

  useEffect(() => {
    fetchAlgorithms()
      .then(setAlgorithms)
      .catch(() => {});
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, AlgorithmMeta[]>();
    for (const algo of algorithms) {
      const list = map.get(algo.chapter) ?? [];
      list.push(algo);
      map.set(algo.chapter, list);
    }
    return Array.from(map.entries());
  }, [algorithms]);

  const activeChapter = useMemo(() => {
    if (activeAlgorithmId) {
      return algorithms.find((a) => a.id === activeAlgorithmId)?.chapter ?? null;
    }
    return selectedChapter ?? null;
  }, [activeAlgorithmId, selectedChapter, algorithms]);

  useEffect(() => {
    if (activeChapter) {
      setExpandedChapter(activeChapter);
    }
  }, [activeChapter]);

  const progressChapter = activeChapter ?? expandedChapter;
  const chapterItems = useMemo(() => {
    if (!progressChapter) return [];
    return grouped.find(([ch]) => ch === progressChapter)?.[1] ?? [];
  }, [grouped, progressChapter]);

  const chapterProgress = useMemo(() => {
    const done = chapterItems.filter((a) => completions[a.id]).length;
    return { done, total: chapterItems.length };
  }, [chapterItems, completions]);

  if (algorithms.length === 0) return null;

  const handleChapterClick = (chapter: string) => {
    setExpandedChapter(chapter);
    onChapterSelect?.(chapter);
  };

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 ease-in-out dark:border-zinc-800 dark:bg-zinc-900 ${
        collapsed ? "w-11" : "w-56 lg:w-60"
      }`}
    >
      <div
        className={`flex shrink-0 items-center border-b border-slate-100 dark:border-zinc-800 ${
          collapsed ? "justify-center px-1 py-2" : "justify-between gap-2 px-3 py-3"
        }`}
      >
        {!collapsed && (
          <Link to="/" className="min-w-0 flex-1">
            <h2 className="truncate text-base font-semibold text-slate-800 hover:text-indigo-700 dark:text-zinc-100 dark:hover:text-indigo-400">
              知识框架
            </h2>
          </Link>
        )}
        <SidebarToggle collapsed={collapsed} onClick={toggleSidebar} />
      </div>

      {!collapsed && (
        <>
          <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {grouped.map(([chapter, items]) => {
          const done = items.filter((a) => completions[a.id]).length;
          const expanded = expandedChapter === chapter;
          const chapterActive = activeChapter === chapter;
          return (
            <div key={chapter} className="mb-1">
              <button
                type="button"
                onClick={() => handleChapterClick(chapter)}
                className={`flex w-full items-center justify-between rounded-md px-2 py-2 text-left transition ${
                  chapterActive
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                    : expanded
                      ? "bg-slate-50 text-slate-800 dark:bg-zinc-800 dark:text-zinc-200"
                      : "text-slate-700 hover:bg-slate-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                <span
                  className={`text-base font-medium ${chapterActive ? "text-indigo-700 dark:text-indigo-300" : ""}`}
                >
                  {chapter}
                </span>
                <span
                  className={`text-sm ${chapterActive ? "text-indigo-400 dark:text-indigo-500" : "text-slate-400 dark:text-zinc-500"}`}
                >
                  {done}/{items.length}
                </span>
              </button>

              {expanded && (
                <ul className="ml-2 mt-0.5 space-y-0.5 border-l border-slate-100 pl-2 dark:border-zinc-700">
                  {items.map((algo) => {
                    const done = Boolean(completions[algo.id]);
                    const isActive = algo.id === activeAlgorithmId;
                    return (
                      <li key={algo.id}>
                        <Link
                          to={`/learn/${algo.id}`}
                          className={`flex items-center gap-2 rounded px-1.5 py-1.5 text-sm transition ${
                            isActive
                              ? "bg-indigo-100 font-medium text-indigo-700 dark:bg-indigo-900/70 dark:text-indigo-200"
                              : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-indigo-400"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              done ? "bg-emerald-400" : "bg-slate-200 dark:bg-zinc-600"
                            }`}
                          />
                          <span className="truncate">{algo.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
          </nav>

          <div className="shrink-0 border-t border-slate-100 p-2 dark:border-zinc-800">
            <LearningProgressSummary
              totalAlgorithms={algorithms.length}
              variant="sidebar"
              currentChapter={progressChapter ?? undefined}
              chapterDone={chapterProgress.done}
              chapterTotal={chapterProgress.total}
            />
          </div>
        </>
      )}
    </aside>
  );
}
