import { useProgressStats } from "../../stores/learningProgressStore";

interface LearningProgressSummaryProps {
  totalAlgorithms: number;
  variant?: "default" | "compact" | "sidebar";
  currentChapter?: string;
  chapterDone?: number;
  chapterTotal?: number;
}

export function LearningProgressSummary({
  totalAlgorithms,
  variant = "default",
  currentChapter,
  chapterDone = 0,
  chapterTotal = 0,
}: LearningProgressSummaryProps) {
  const { completed, total, streak, percentage } = useProgressStats(totalAlgorithms);

  if (total === 0) return null;

  const chapterPercentage =
    chapterTotal > 0 ? Math.round((chapterDone / chapterTotal) * 100) : 0;

  if (variant === "sidebar") {
    return (
      <section className="rounded-lg border border-amber-200/80 bg-gradient-to-b from-amber-50/80 to-orange-50/60 p-2.5 dark:border-amber-900/50 dark:from-amber-950/40 dark:to-orange-950/30">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-amber-950 dark:text-amber-200">学习成就</h2>
          <span className="text-xs font-medium text-amber-900 dark:text-amber-300">
            {completed}/{total}
          </span>
        </div>
        <div className="mt-1.5">
          <div className="mb-0.5 flex justify-between text-xs text-amber-900/70 dark:text-amber-300/70">
            <span>总进度</span>
            <span>{percentage}%</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-amber-100 dark:bg-amber-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
        {currentChapter && chapterTotal > 0 && (
          <div className="mt-2 border-t border-amber-200/60 pt-2 dark:border-amber-900/50">
            <p className="truncate text-xs font-medium text-amber-950 dark:text-amber-200">{currentChapter}</p>
            <div className="mt-1">
              <div className="mb-0.5 flex justify-between text-xs text-amber-900/70 dark:text-amber-300/70">
                <span>本章</span>
                <span>
                  {chapterDone}/{chapterTotal}
                </span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-950">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                  style={{ width: `${chapterPercentage}%` }}
                />
              </div>
            </div>
          </div>
        )}
        {streak > 0 && (
          <p className="mt-1.5 text-xs text-orange-800 dark:text-orange-400">连续打卡 {streak} 天</p>
        )}
      </section>
    );
  }

  if (variant === "compact") {
    return (
      <section className="h-full rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-amber-950">学习成就</h2>
          <span className="text-xs font-medium text-amber-950">
            {completed}/{total}
          </span>
        </div>
        <div className="mt-2">
          <div className="mb-1 flex justify-between text-[10px] text-amber-900/70">
            <span>总进度</span>
            <span>{percentage}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-amber-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
        {streak > 0 && (
          <p className="mt-2 text-[10px] text-orange-800">连续打卡 {streak} 天</p>
        )}
      </section>
    );
  }

  return (
    <section className="mb-8 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-amber-950">学习成就</h2>
          <p className="mt-1 text-sm text-amber-900/80">
            完整看完算法演示后打卡，记录你的学习足迹
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-white/80 px-3 py-1 font-medium text-amber-950 shadow-sm">
            已学习 {completed}/{total}
          </span>
          {streak > 0 && (
            <span className="rounded-full bg-orange-100 px-3 py-1 font-medium text-orange-900">
              连续打卡 {streak} 天
            </span>
          )}
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs text-amber-900/70">
          <span>总进度</span>
          <span>{percentage}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-amber-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </section>
  );
}
