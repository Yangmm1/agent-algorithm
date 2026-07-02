import { create } from "zustand";
import type { AlgorithmCompletion, CheckInResult } from "../utils/learningProgress";
import {
  computeStreak,
  loadProgress,
  performCheckIn,
  saveProgress,
  todayDateKey,
} from "../utils/learningProgress";

interface LearningProgressState {
  completions: Record<string, AlgorithmCompletion>;
  dailyCheckIns: string[];
  hydrated: boolean;
  hydrate: () => void;
  checkIn: (
    payload: {
      algorithmId: string;
      algorithmName: string;
      chapter: string;
      mode: "teach" | "practice";
      chapterAlgorithmIds: string[];
      totalAlgorithms: number;
    },
  ) => CheckInResult;
  isCheckedIn: (algorithmId: string) => boolean;
  getCompletion: (algorithmId: string) => AlgorithmCompletion | undefined;
}

export const useLearningProgressStore = create<LearningProgressState>((set, get) => ({
  completions: {},
  dailyCheckIns: [],
  hydrated: false,

  hydrate: () => {
    const data = loadProgress();
    set({
      completions: data.completions,
      dailyCheckIns: data.dailyCheckIns,
      hydrated: true,
    });
  },

  checkIn: (payload) => {
    const current = {
      version: 1 as const,
      completions: get().completions,
      dailyCheckIns: get().dailyCheckIns,
    };
    const { progress, result } = performCheckIn(current, payload);
    saveProgress(progress);
    set({
      completions: progress.completions,
      dailyCheckIns: progress.dailyCheckIns,
    });
    return result;
  },

  isCheckedIn: (algorithmId) => Boolean(get().completions[algorithmId]),

  getCompletion: (algorithmId) => get().completions[algorithmId],
}));

export function useProgressStats(totalAlgorithms: number) {
  const completions = useLearningProgressStore((s) => s.completions);
  const dailyCheckIns = useLearningProgressStore((s) => s.dailyCheckIns);

  const completed = Object.keys(completions).length;
  const streak = computeStreak(dailyCheckIns, todayDateKey());
  const percentage =
    totalAlgorithms > 0 ? Math.round((completed / totalAlgorithms) * 100) : 0;

  return { completed, total: totalAlgorithms, streak, percentage };
}
