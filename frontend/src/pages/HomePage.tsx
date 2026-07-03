import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAlgorithms } from "../api/client";
import { LearningProgressSummary } from "../components/progress/LearningProgressSummary";
import { useLearningProgressStore } from "../stores/learningProgressStore";
import type { AlgorithmMeta } from "../types";

export function HomePage() {
  const [algorithms, setAlgorithms] = useState<AlgorithmMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isCheckedIn = useLearningProgressStore((s) => s.isCheckedIn);

  useEffect(() => {
    setLoading(true);
    fetchAlgorithms()
      .then((data) => {
        setAlgorithms(data);
        setError(null);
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">算法交互学习</h1>
        <p className="mt-2 text-slate-600">
          面向大学生的逐步可视化学习工具 — 选算法、改输入、单步播放。
        </p>
      </header>

      {!loading && !error && algorithms.length > 0 && (
        <LearningProgressSummary totalAlgorithms={algorithms.length} />
      )}

      {loading && (
        <p className="rounded-lg border border-slate-200 bg-white p-4 text-slate-600">
          正在加载算法列表...
        </p>
      )}

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-700">
          <p className="font-medium">无法连接后端</p>
          <p className="mt-1 text-sm">{error}</p>
        </div>
      )}

      {!loading && !error && algorithms.length === 0 && (
        <p className="text-slate-600">暂无算法，请检查 backend/app/content/algorithms/ 目录。</p>
      )}

      {!loading && !error && algorithms.length > 0 && (
        <p className="mb-6 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
          👇 点击下方算法卡片进入学习页，在那里可以输入数组、点击「运行」并逐步播放。
        </p>
      )}

      <div className="space-y-8">
        {grouped.map(([chapter, items]) => (
          <section key={chapter}>
            <h2 className="mb-4 text-lg font-semibold text-slate-800">{chapter}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {items.map((algo) => {
                const done = isCheckedIn(algo.id);
                return (
                <Link
                  key={algo.id}
                  to={`/learn/${algo.id}`}
                  className={`rounded-xl border bg-white p-5 shadow-sm transition hover:shadow ${
                    done
                      ? "border-emerald-200 hover:border-emerald-300"
                      : "border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">{algo.name}</h3>
                      {algo.name_en && (
                        <p className="mt-0.5 text-xs text-slate-500">{algo.name_en}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {done && (
                        <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-800">
                          已学习
                        </span>
                      )}
                      <span className="rounded-full bg-indigo-50 px-2 py-1 text-xs text-indigo-700">
                        {algo.time_complexity}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {algo.tags.join(" · ")}
                  </p>
                </Link>
              );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
