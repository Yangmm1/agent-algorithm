import { useState } from "react";
import type { PageMode } from "../mode/ModeToggle";
import { useLearningProgressStore } from "../../stores/learningProgressStore";
import {
  computeStreak,
  todayDateKey,
  type CheckInResult,
} from "../../utils/learningProgress";

interface CheckInPanelProps {
  algorithmId: string;
  algorithmName: string;
  chapter: string;
  mode: PageMode;
  chapterAlgorithmIds: string[];
  totalAlgorithms: number;
  /** 是否已看完全部步骤，可点击打卡 */
  canCheckIn?: boolean;
  compact?: boolean;
}

function formatCheckedInTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function CheckInPanel({
  algorithmId,
  algorithmName,
  chapter,
  mode,
  chapterAlgorithmIds,
  totalAlgorithms,
  canCheckIn = false,
  compact = false,
}: CheckInPanelProps) {
  const checkIn = useLearningProgressStore((s) => s.checkIn);
  const isCheckedIn = useLearningProgressStore((s) => s.isCheckedIn(algorithmId));
  const completion = useLearningProgressStore((s) => s.getCompletion(algorithmId));
  const totalCompleted = useLearningProgressStore(
    (s) => Object.keys(s.completions).length,
  );
  const streak = useLearningProgressStore((s) =>
    computeStreak(s.dailyCheckIns, todayDateKey()),
  );
  const [lastResult, setLastResult] = useState<CheckInResult | null>(null);
  const [justCheckedIn, setJustCheckedIn] = useState(false);

  const handleCheckIn = () => {
    const result = checkIn({
      algorithmId,
      algorithmName,
      chapter,
      mode: mode === "practice" ? "practice" : "teach",
      chapterAlgorithmIds,
      totalAlgorithms,
    });
    setLastResult(result);
    setJustCheckedIn(true);
  };

  const showCelebration = justCheckedIn || (isCheckedIn && lastResult);
  const pending = !isCheckedIn && !justCheckedIn;

  return (
    <section
      className={`rounded-xl border shadow-sm transition-colors ${
        compact ? "p-2.5" : "p-5"
      } ${
        showCelebration
          ? "border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50 dark:border-emerald-800 dark:from-emerald-950/50 dark:to-teal-950/50"
          : pending && !canCheckIn
            ? "border-slate-200 bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900/80"
            : "border-violet-200 bg-gradient-to-r from-violet-50 to-indigo-50 dark:border-violet-800 dark:from-violet-950/50 dark:to-indigo-950/50"
      }`}
    >
      {pending && !canCheckIn ? (
        <div className={`flex flex-wrap items-center justify-between ${compact ? "gap-2" : "items-start gap-4"}`}>
          <div>
            <p className={`font-semibold text-slate-800 dark:text-zinc-200 ${compact ? "text-sm" : "text-lg"}`}>
              学习打卡
            </p>
            {!compact && (
              <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
                使用播放条看完《{algorithmName}》全部步骤后，可标记为已学习
              </p>
            )}
          </div>
          <button
            type="button"
            disabled
            className={`shrink-0 cursor-not-allowed rounded-lg bg-slate-300 font-semibold text-slate-500 dark:bg-zinc-700 dark:text-zinc-500 ${
              compact ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
            }`}
          >
            完成学习，立即打卡
          </button>
        </div>
      ) : pending && canCheckIn ? (
        <div className={`flex flex-wrap items-center justify-between ${compact ? "gap-2" : "items-start gap-4"}`}>
          <div>
            <p className={`font-semibold text-violet-950 dark:text-violet-200 ${compact ? "text-sm" : "text-lg"}`}>
              你已看完《{algorithmName}》全部步骤
            </p>
            {!compact && (
              <p className="mt-1 text-sm text-violet-900/80 dark:text-violet-300/80">
                打卡记录学习成果，在首页查看进度与连续打卡天数
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleCheckIn}
            className={`shrink-0 rounded-lg bg-violet-600 font-semibold text-white shadow hover:bg-violet-700 ${
              compact ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
            }`}
          >
            完成学习，立即打卡
          </button>
        </div>
      ) : (
        <div className={compact ? "space-y-1.5" : "space-y-3"}>
          <div className="flex flex-wrap items-center gap-2">
            <span className={compact ? "text-lg" : "text-2xl"} aria-hidden>
              {lastResult?.milestone ? "🏆" : "✅"}
            </span>
            <p className={`font-semibold text-emerald-950 dark:text-emerald-200 ${compact ? "text-sm" : "text-lg"}`}>
              {lastResult?.isNew === false && !justCheckedIn ? "本算法已打卡" : "打卡成功！"}
            </p>
          </div>

          {lastResult?.milestone && (
            <p
              className={`rounded-lg bg-white/70 font-medium text-emerald-900 dark:bg-zinc-800/70 dark:text-emerald-300 ${
                compact ? "px-2 py-1 text-xs" : "px-4 py-2 text-sm"
              }`}
            >
              {lastResult.milestone}
            </p>
          )}

          <div
            className={`flex flex-wrap gap-3 text-emerald-900/90 dark:text-emerald-300/90 ${
              compact ? "text-xs" : "text-sm"
            }`}
          >
            <span>累计已学 {lastResult?.totalCompleted ?? totalCompleted} 个算法</span>
            {(lastResult?.streak ?? streak) > 0 && (
              <span>连续打卡 {lastResult?.streak ?? streak} 天</span>
            )}
            {completion && !compact && (
              <span>上次打卡：{formatCheckedInTime(completion.checkedInAt)}</span>
            )}
          </div>

          {!justCheckedIn && !compact && (
            <button
              type="button"
              onClick={handleCheckIn}
              className="text-sm text-emerald-700 underline hover:text-emerald-900"
            >
              再次打卡（更新记录）
            </button>
          )}
        </div>
      )}
    </section>
  );
}
