import { create } from "zustand";
import type { RunResponse, StepEvent } from "../types";

interface PlaybackState {
  steps: StepEvent[];
  summary: Record<string, unknown> | null;
  currentStep: number;
  isPlaying: boolean;
  speed: number;
  setRunResult: (result: RunResponse) => void;
  reset: () => void;
  setCurrentStep: (step: number) => void;
  stepForward: () => void;
  stepBackward: () => void;
  togglePlaying: () => void;
  setSpeed: (speed: number) => void;
}

export const usePlaybackStore = create<PlaybackState>((set, get) => ({
  steps: [],
  summary: null,
  currentStep: 0,
  isPlaying: false,
  speed: 1,

  setRunResult: (result) =>
    set({
      steps: result.steps,
      summary: result.summary,
      currentStep: 0,
      isPlaying: false,
    }),

  reset: () =>
    set({
      steps: [],
      summary: null,
      currentStep: 0,
      isPlaying: false,
    }),

  setCurrentStep: (step) => {
    const { steps } = get();
    if (steps.length === 0) return;
    set({
      currentStep: Math.max(0, Math.min(step, steps.length - 1)),
      isPlaying: false,
    });
  },

  stepForward: () => {
    const { currentStep, steps } = get();
    if (currentStep < steps.length - 1) {
      set({ currentStep: currentStep + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  stepBackward: () => {
    const { currentStep } = get();
    if (currentStep > 0) {
      set({ currentStep: currentStep - 1, isPlaying: false });
    }
  },

  togglePlaying: () => {
    const { steps, isPlaying, currentStep } = get();
    if (steps.length === 0) return;
    if (currentStep >= steps.length - 1) {
      set({ currentStep: 0, isPlaying: true });
      return;
    }
    set({ isPlaying: !isPlaying });
  },

  setSpeed: (speed) => set({ speed }),
}));
