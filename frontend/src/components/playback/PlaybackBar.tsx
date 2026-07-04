import { usePlaybackStore } from "../../stores/playbackStore";

const SPEEDS = [0.5, 1, 1.5, 2];

export function PlaybackBar({ className = "" }: { className?: string }) {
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

  if (steps.length === 0) return null;

  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setCurrentStep(0)}
          className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
        >
          重置
        </button>
        <button
          type="button"
          onClick={stepBackward}
          disabled={currentStep === 0}
          className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-40"
        >
          上一步
        </button>
        <button
          type="button"
          onClick={togglePlaying}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {isPlaying ? "暂停" : currentStep >= steps.length - 1 ? "重播" : "播放"}
        </button>
        <button
          type="button"
          onClick={stepForward}
          disabled={currentStep >= steps.length - 1}
          className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-40"
        >
          下一步
        </button>

        <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
          速度
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="rounded-lg border px-2 py-1"
          >
            {SPEEDS.map((value) => (
              <option key={value} value={value}>
                {value}x
              </option>
            ))}
          </select>
        </label>

        <span className="text-sm text-slate-600">
          步骤 {currentStep + 1} / {steps.length}
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={steps.length - 1}
        value={currentStep}
        onChange={(e) => setCurrentStep(Number(e.target.value))}
        className="mt-4 w-full"
      />
    </div>
  );
}
