import { usePlaybackStore } from "../../stores/playbackStore";

const SPEEDS = [0.5, 1, 1.5, 2];

export function PlaybackBar({
  className = "",
  compact = false,
  alwaysShow = false,
}: {
  className?: string;
  compact?: boolean;
  alwaysShow?: boolean;
}) {
  const {
    steps,
    currentStep,
    isPlaying,
    speed,
    stepBackward,
    stepForward,
    togglePlaying,
    setSpeed,
    setCurrentStep,
  } = usePlaybackStore();

  if (steps.length === 0 && !alwaysShow) return null;

  const disabled = steps.length === 0;
  const btn =
    "rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800";

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900 ${
        compact ? "px-3 py-1.5" : "p-4"
      } ${className}`}
    >
      <div className={`flex flex-wrap items-center ${compact ? "gap-1.5" : "gap-3"}`}>
        <button
          type="button"
          onClick={() => setCurrentStep(0)}
          disabled={disabled}
          className={`${btn} ${compact ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm"}`}
        >
          重置
        </button>
        <button
          type="button"
          onClick={stepBackward}
          disabled={disabled || currentStep === 0}
          className={`${btn} ${compact ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm"}`}
        >
          上一步
        </button>
        <button
          type="button"
          onClick={togglePlaying}
          disabled={disabled}
          className={`rounded-lg bg-indigo-600 font-medium text-white hover:bg-indigo-700 disabled:opacity-40 dark:bg-indigo-500 dark:hover:bg-indigo-600 ${
            compact ? "px-3 py-1 text-xs" : "px-4 py-2 text-sm"
          }`}
        >
          {disabled ? "播放" : isPlaying ? "暂停" : currentStep >= steps.length - 1 ? "重播" : "播放"}
        </button>
        <button
          type="button"
          onClick={stepForward}
          disabled={disabled || currentStep >= steps.length - 1}
          className={`${btn} ${compact ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm"}`}
        >
          下一步
        </button>

        <label
          className={`ml-auto flex items-center gap-1.5 text-slate-600 dark:text-zinc-400 ${
            compact ? "text-xs" : "gap-2 text-sm"
          }`}
        >
          速度
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            disabled={disabled}
            className={`rounded-lg border border-slate-200 bg-white disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 ${
              compact ? "px-1 py-0.5 text-xs" : "px-2 py-1"
            }`}
          >
            {SPEEDS.map((value) => (
              <option key={value} value={value}>
                {value}x
              </option>
            ))}
          </select>
        </label>

        <span
          className={`text-slate-600 dark:text-zinc-400 ${compact ? "min-w-[3rem] text-xs" : "text-sm"}`}
        >
          {disabled ? "— / —" : `${currentStep + 1} / ${steps.length}`}
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={Math.max(steps.length - 1, 0)}
        value={currentStep}
        disabled={disabled}
        onChange={(e) => setCurrentStep(Number(e.target.value))}
        className={`w-full disabled:opacity-40 ${compact ? "mt-1.5" : "mt-4"}`}
      />
    </div>
  );
}
