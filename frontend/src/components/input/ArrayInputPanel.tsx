interface Props {
  arrayText: string;
  targetText?: string;
  showTarget?: boolean;
  onArrayChange: (value: string) => void;
  onTargetChange?: (value: string) => void;
  onRun?: () => void;
  onPreset: (array: number[], target?: number) => void;
  loading?: boolean;
  error?: string | null;
  /** 教学模式改为修改数组后自动运行，无需手动按钮 */
  showRunButton?: boolean;
}

const PRESETS: { label: string; array: number[]; target?: number }[] = [
  { label: "默认", array: [5, 2, 8, 1, 9] },
  { label: "逆序", array: [9, 8, 5, 2, 1] },
  { label: "已排序", array: [1, 2, 5, 8, 9] },
  { label: "含重复", array: [3, 1, 3, 2, 1] },
  { label: "查找 5", array: [1, 2, 5, 8, 9], target: 5 },
];

export function ArrayInputPanel({
  arrayText,
  targetText = "5",
  showTarget = false,
  onArrayChange,
  onTargetChange,
  onRun,
  onPreset,
  loading = false,
  error = null,
  showRunButton = true,
}: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[240px] flex-1 flex-col gap-1 text-sm">
          数组（逗号分隔，长度 2–20）
          <input
            value={arrayText}
            onChange={(e) => onArrayChange(e.target.value)}
            className="rounded-lg border px-3 py-2 font-mono text-sm"
            placeholder="5,2,8,1,9"
          />
        </label>

        {showTarget && (
          <label className="flex w-32 flex-col gap-1 text-sm">
            目标值
            <input
              value={targetText}
              onChange={(e) => onTargetChange?.(e.target.value)}
              className="rounded-lg border px-3 py-2 font-mono text-sm"
            />
          </label>
        )}

        {showRunButton && onRun && (
          <button
            type="button"
            onClick={onRun}
            disabled={loading}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "运行中..." : "运行"}
          </button>
        )}
      </div>

      {!showRunButton && (
        <p className="mt-2 text-xs text-indigo-600">修改数组或点击预设后约 0.6s 自动运行</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onPreset(preset.array, preset.target)}
            className="rounded-full border px-3 py-1 text-xs hover:bg-slate-50"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
    </div>
  );
}

export function parseArrayText(text: string): number[] {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("请输入数组");
  }

  const parts = trimmed.split(/[,，\s]+/).filter(Boolean);
  const numbers = parts.map((part, index) => {
    const value = Number(part);
    if (!Number.isInteger(value)) {
      throw new Error(`第 ${index + 1} 个元素不是整数`);
    }
    return value;
  });

  if (numbers.length < 2 || numbers.length > 20) {
    throw new Error("数组长度须在 2–20 之间");
  }

  return numbers;
}
