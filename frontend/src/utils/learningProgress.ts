export interface AlgorithmCompletion {
  algorithmId: string;
  algorithmName: string;
  chapter: string;
  checkedInAt: string;
  mode: "teach" | "practice";
}

export interface LearningProgress {
  version: 1;
  completions: Record<string, AlgorithmCompletion>;
  dailyCheckIns: string[];
}

export interface CheckInResult {
  isNew: boolean;
  streak: number;
  milestone: string | null;
  totalCompleted: number;
}

const STORAGE_KEY = "algo-learn-progress-v1";

function defaultProgress(): LearningProgress {
  return { version: 1, completions: {}, dailyCheckIns: [] };
}

export function loadProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      version: 1,
      completions: parsed.completions ?? {},
      dailyCheckIns: parsed.dailyCheckIns ?? [],
    };
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(data: LearningProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function todayDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function computeStreak(dailyCheckIns: string[], today = todayDateKey()): number {
  const set = new Set(dailyCheckIns);
  if (!set.has(today)) {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = todayDateKey(yesterday);
    if (!set.has(yesterdayKey)) return 0;
  }

  let streak = 0;
  const cursor = new Date(today);
  while (set.has(todayDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function detectMilestone(
  progress: LearningProgress,
  algorithmId: string,
  chapter: string,
  chapterAlgorithmIds: string[],
  totalAlgorithms: number,
  isNew: boolean,
  streak: number,
): string | null {
  if (!isNew) return null;

  const completedCount = Object.keys(progress.completions).length;

  if (completedCount === 1) {
    return "首次打卡！学习之旅正式开启";
  }
  if (streak >= 7) {
    return `连续打卡 ${streak} 天，习惯正在养成`;
  }
  if (streak >= 3) {
    return `连续打卡 ${streak} 天，保持节奏！`;
  }

  const chapterDone = chapterAlgorithmIds.every((id) => progress.completions[id]);
  if (chapterDone && chapterAlgorithmIds.length > 1) {
    return `${chapter} 全部完成，章节达人！`;
  }

  if (totalAlgorithms > 0 && completedCount === totalAlgorithms) {
    return "恭喜通关全部算法，算法探索大师！";
  }
  if (totalAlgorithms > 0 && completedCount >= Math.ceil(totalAlgorithms / 2)) {
    const prevCount = completedCount - 1;
    if (prevCount < Math.ceil(totalAlgorithms / 2)) {
      return "已完成一半算法，半程英雄！";
    }
  }

  void algorithmId;
  return null;
}

export function performCheckIn(
  progress: LearningProgress,
  payload: {
    algorithmId: string;
    algorithmName: string;
    chapter: string;
    mode: "teach" | "practice";
    chapterAlgorithmIds: string[];
    totalAlgorithms: number;
  },
): { progress: LearningProgress; result: CheckInResult } {
  const isNew = !progress.completions[payload.algorithmId];
  const today = todayDateKey();

  const completions = {
    ...progress.completions,
    [payload.algorithmId]: {
      algorithmId: payload.algorithmId,
      algorithmName: payload.algorithmName,
      chapter: payload.chapter,
      checkedInAt: new Date().toISOString(),
      mode: payload.mode,
    },
  };

  const dailyCheckIns = progress.dailyCheckIns.includes(today)
    ? progress.dailyCheckIns
    : [...progress.dailyCheckIns, today].sort();

  const next: LearningProgress = { version: 1, completions, dailyCheckIns };
  const streak = computeStreak(dailyCheckIns, today);
  const milestone = detectMilestone(
    next,
    payload.algorithmId,
    payload.chapter,
    payload.chapterAlgorithmIds,
    payload.totalAlgorithms,
    isNew,
    streak,
  );

  return {
    progress: next,
    result: {
      isNew,
      streak,
      milestone,
      totalCompleted: Object.keys(completions).length,
    },
  };
}
