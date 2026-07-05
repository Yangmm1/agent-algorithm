import { usePlaybackStore } from "../../stores/playbackStore";

const SPEEDS = [0.5, 1, 1.5, 2];

export function PlaybackBar({
  className = "",
  compact = false,
  alwaysShow = false,
  sweetZone = false,
  embedded = false,
}: {
  className?: string;
  compact?: boolean;
  alwaysShow?: boolean;
  sweetZone?: boolean;
  /** 嵌入可视化面板底部：无外框，仅顶部分隔线 */
  embedded?: boolean;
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
    "rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus-visible:ring-offset-zinc-900";
  const btnSize = embedded
    ? "min-h-9 px-3.5 py-2 text-sm"
    : sweetZone
      ? "min-h-9 px-3 py-1.5 text-sm"
      : compact
        ? "px-2 py-1 text-xs"
        : "min-h-10 px-3 py-2 text-sm";
  const playBtnSize = embedded
    ? "min-h-9 px-5 py-2 text-sm font-semibold"
    : sweetZone
      ? "min-h-9 px-4 py-1.5 text-sm font-semibold"
      : compact
        ? "px-3 py-1 text-xs"
        : "min-h-10 px-4 py-2 text-sm font-semibold";

  return (
    <div
      className={
        embedded
          ? `border-t border-slate-200 pt-2.5 dark:border-zinc-700 ${compact ? "mt-2" : "mt-3"} ${className}`
          : `rounded-xl border bg-white shadow-sm dark:bg-zinc-900 ${
              sweetZone
                ? "border-indigo-200 bg-indigo-50/40 shadow-md dark:border-indigo-800 dark:bg-indigo-950/30"
                : "border-slate-200 dark:border-zinc-700"
            } ${sweetZone ? "px-4 py-2.5" : compact ? "px-3 py-1.5" : "p-4"} ${className}`
      }
    >
      <div
        className={`flex flex-wrap items-center ${embedded || sweetZone ? "gap-2.5" : compact ? "gap-1.5" : "gap-3"}`}
      >
        <button
          type="button"
          onClick={() => setCurrentStep(0)}
          disabled={disabled}
          className={`${btn} ${btnSize}`}
        >
          重置
        </button>
        <button
          type="button"
          onClick={stepBackward}
          disabled={disabled || currentStep === 0}
          className={`${btn} ${btnSize}`}
        >
          上一步
        </button>
        <button
          type="button"
          onClick={togglePlaying}
          disabled={disabled}
          className={`rounded-lg bg-indigo-600 font-medium text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-1 disabled:opacity-40 dark:bg-indigo-500 dark:hover:bg-indigo-600 dark:focus-visible:ring-offset-zinc-900 ${playBtnSize}`}
        >
          {disabled ? "播放" : isPlaying ? "暂停" : currentStep >= steps.length - 1 ? "重播" : "播放"}
        </button>
        <button
          type="button"
          onClick={stepForward}
          disabled={disabled || currentStep >= steps.length - 1}
          className={`${btn} ${btnSize}`}
        >
          下一步
        </button>

        <label
          className={`ml-auto flex items-center gap-1.5 text-slate-600 dark:text-zinc-400 ${
            embedded || sweetZone ? "gap-2 text-sm" : compact ? "text-xs" : "gap-2 text-sm"
          }`}
        >
          速度
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            disabled={disabled}
            className={`rounded-lg border border-slate-200 bg-white disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 ${
              embedded ? "min-h-9 px-2 py-1 text-sm" : compact ? "px-1 py-0.5 text-xs" : "px-2 py-1"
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
          className={`font-medium text-slate-700 dark:text-zinc-300 ${
            embedded || sweetZone
              ? "min-w-[3.5rem] text-sm"
              : compact
                ? "min-w-[3rem] text-xs"
                : "text-sm"
          }`}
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
        className={`w-full accent-indigo-600 disabled:opacity-40 dark:accent-indigo-500 ${
          embedded ? "mt-2.5 h-2.5" : sweetZone ? "mt-2 h-2" : compact ? "mt-1.5" : "mt-4"
        }`}
      />
    </div>
  );
}
