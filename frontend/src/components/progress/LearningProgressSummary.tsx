import { useProgressStats } from "../../stores/learningProgressStore";

interface LearningProgressSummaryProps {
  totalAlgorithms: number;
}

export function LearningProgressSummary({ totalAlgorithms }: LearningProgressSummaryProps) {
  const { completed, total, streak, percentage } = useProgressStats(totalAlgorithms);

  if (total === 0) return null;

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
