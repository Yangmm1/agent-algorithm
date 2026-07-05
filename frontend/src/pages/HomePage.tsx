import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAlgorithms } from "../api/client";
import { KnowledgeSidebar } from "../components/layout/KnowledgeSidebar";
import { ThemeToggle } from "../components/theme/ThemeToggle";
import { useLearningProgressStore } from "../stores/learningProgressStore";
import type { AlgorithmMeta } from "../types";

export function HomePage() {
  const [algorithms, setAlgorithms] = useState<AlgorithmMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const completions = useLearningProgressStore((s) => s.completions);

  useEffect(() => {
    setLoading(true);
    fetchAlgorithms()
      .then((data) => {
        setAlgorithms(data);
        setError(null);
        const chapters = [...new Set(data.map((a) => a.chapter))];
        if (chapters.length > 0) {
          setSelectedChapter(chapters[0]);
        }
      })
      .catch((err: Error) =>
        setError(`${err.message}。请确认后端已启动：python -m uvicorn app.main:app --reload --port 8000`),
      )
      .finally(() => setLoading(false));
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

  const displayedItems = useMemo(() => {
    if (!selectedChapter) return [];
    return grouped.find(([ch]) => ch === selectedChapter)?.[1] ?? [];
  }, [grouped, selectedChapter]);

  return (
    <div className="flex min-h-screen bg-white dark:bg-black">
      {!loading && !error && algorithms.length > 0 && (
        <KnowledgeSidebar
          selectedChapter={selectedChapter}
          onChapterSelect={setSelectedChapter}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-zinc-100">算法交互学习</h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              选算法、改输入、单步播放 — 逐步可视化学习
            </p>
          </div>
          <ThemeToggle />
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-3">
          {loading && (
            <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              正在加载算法列表...
            </p>
          )}

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
              <p className="text-sm font-medium">无法连接后端</p>
              <p className="mt-1 text-xs">{error}</p>
            </div>
          )}

          {!loading && !error && algorithms.length === 0 && (
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              暂无算法，请检查 backend/app/content/algorithms/ 目录。
            </p>
          )}

          {!loading && !error && algorithms.length > 0 && (
            <>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-base font-semibold text-slate-800 dark:text-zinc-100">
                  {selectedChapter}
                </h2>
                <span className="text-xs text-slate-400 dark:text-zinc-500">点击卡片进入逐步演示</span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {displayedItems.map((algo) => {
                  const done = Boolean(completions[algo.id]);
                  return (
                    <Link
                      key={algo.id}
                      to={`/learn/${algo.id}`}
                      className={`group flex flex-col rounded-lg border bg-white p-3.5 shadow-sm transition hover:shadow-md dark:bg-zinc-900 ${
                        done
                          ? "border-emerald-200 hover:border-emerald-300 dark:border-emerald-800 dark:hover:border-emerald-700"
                          : "border-slate-200 hover:border-indigo-300 dark:border-zinc-700 dark:hover:border-indigo-600"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-zinc-100 dark:group-hover:text-indigo-400">
                          {algo.name}
                        </h3>
                        {done && (
                          <span className="shrink-0 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            已学习
                          </span>
                        )}
                      </div>
                      {algo.name_en && (
                        <p className="mt-0.5 text-[10px] text-slate-400 dark:text-zinc-500">{algo.name_en}</p>
                      )}
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
                        {algo.tags.join(" · ")}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {algo.time_complexity}
                        </span>
                        <span className="text-[10px] text-indigo-500 opacity-0 transition group-hover:opacity-100 dark:text-indigo-400">
                          进入学习 →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
