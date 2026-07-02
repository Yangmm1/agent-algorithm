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
  visible: boolean;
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
  visible,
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

  if (!visible) return null;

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

  return (
    <section
      className={`rounded-xl border p-5 shadow-sm transition-colors ${
        showCelebration
          ? "border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50"
          : "border-violet-200 bg-gradient-to-r from-violet-50 to-indigo-50"
      }`}
    >
      {!isCheckedIn && !justCheckedIn ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-lg font-semibold text-violet-950">
                你已看完《{algorithmName}》全部步骤
              </p>
              <p className="mt-1 text-sm text-violet-900/80">
                打卡记录学习成果，在首页查看进度与连续打卡天数
              </p>
            </div>
            <button
              type="button"
              onClick={handleCheckIn}
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-violet-700"
            >
              完成学习，立即打卡
            </button>
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-2xl" aria-hidden>
              {lastResult?.milestone ? "🏆" : "✅"}
            </span>
            <p className="text-lg font-semibold text-emerald-950">
              {lastResult?.isNew === false && !justCheckedIn
                ? "本算法已打卡"
                : "打卡成功！"}
            </p>
          </div>

          {lastResult?.milestone && (
            <p className="rounded-lg bg-white/70 px-4 py-2 text-sm font-medium text-emerald-900">
              {lastResult.milestone}
            </p>
          )}

          <div className="flex flex-wrap gap-4 text-sm text-emerald-900/90">
            <span>累计已学 {lastResult?.totalCompleted ?? totalCompleted} 个算法</span>
            {(lastResult?.streak ?? streak) > 0 && (
              <span>连续打卡 {lastResult?.streak ?? streak} 天</span>
            )}
            {completion && (
              <span>上次打卡：{formatCheckedInTime(completion.checkedInAt)}</span>
            )}
          </div>

          {!justCheckedIn && (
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
