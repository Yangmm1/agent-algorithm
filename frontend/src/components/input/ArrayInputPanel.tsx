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
  presets?: { label: string; array: number[]; target?: number }[];
  sortedRequired?: boolean;
  compact?: boolean;
  /** 嵌入可视化面板左上角 */
  embedded?: boolean;
}

const SORTING_PRESETS: { label: string; array: number[]; target?: number }[] = [
  { label: "默认", array: [5, 2, 8, 1, 9] },
  { label: "逆序", array: [9, 8, 5, 2, 1] },
  { label: "已排序", array: [1, 2, 5, 8, 9] },
  { label: "含重复", array: [3, 1, 3, 2, 1] },
];

const BINARY_SEARCH_PRESETS: { label: string; array: number[]; target?: number }[] = [
  { label: "默认", array: [1, 2, 5, 8, 9], target: 5 },
  { label: "查找 2", array: [1, 2, 5, 8, 9], target: 2 },
  { label: "查找 9", array: [1, 2, 5, 8, 9], target: 9 },
  { label: "未找到", array: [1, 2, 5, 8, 9], target: 7 },
  { label: "未排序(错例)", array: [5, 2, 8, 1, 9], target: 2 },
];

function isSortedAscending(arr: number[]): boolean {
  return arr.every((v, i) => i === 0 || arr[i - 1] <= v);
}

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
  presets,
  sortedRequired = false,
  compact = false,
  embedded = false,
}: Props) {
  const activePresets = presets ?? (showTarget ? BINARY_SEARCH_PRESETS : SORTING_PRESETS);
  let sortedWarning: string | null = null;
  if (sortedRequired) {
    try {
      const arr = parseArrayText(arrayText);
      if (!isSortedAscending(arr)) {
        sortedWarning = "当前数组未升序排列，二分查找结果可能不正确（算法要求有序数组）";
      }
    } catch {
      // 等用户输入合法数组
    }
  }

  if (compact) {
    return (
      <div
        className={`flex flex-wrap items-center gap-2 text-xs text-slate-800 dark:text-zinc-200 ${
          embedded
            ? "rounded-md bg-white/95 px-1 py-0.5 shadow-sm backdrop-blur-sm dark:bg-zinc-900/95"
            : ""
        }`}
      >
        <label className="flex items-center gap-1.5">
          <span className="shrink-0 text-slate-500 dark:text-zinc-400">数组</span>
          <input
            value={arrayText}
            onChange={(e) => onArrayChange(e.target.value)}
            className="w-36 rounded border border-slate-200 bg-white px-2 py-1 font-mono text-slate-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            placeholder={showTarget ? "1,2,5,8,9" : "5,2,8,1,9"}
          />
        </label>

        {showTarget && (
          <label className="flex items-center gap-1.5">
            <span className="shrink-0 text-slate-500 dark:text-zinc-400">目标</span>
            <input
              value={targetText}
              onChange={(e) => onTargetChange?.(e.target.value)}
              className="w-14 rounded border border-slate-200 bg-white px-2 py-1 font-mono dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </label>
        )}

        <div className="flex flex-wrap gap-1">
          {activePresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onPreset(preset.array, preset.target)}
              className="rounded-full border border-slate-200 px-2 py-0.5 text-slate-700 hover:bg-slate-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {sortedRequired && sortedWarning && (
          <span className="text-amber-700 dark:text-amber-400" title={sortedWarning}>
            ⚠ 需升序
          </span>
        )}
        {error && <span className="text-rose-600 dark:text-rose-400">{error}</span>}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {sortedRequired && (
        <p className="mb-3 text-xs text-amber-800">
          前提：<strong>数组必须升序排列</strong>，否则即使目标存在也可能找不到。
        </p>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[240px] flex-1 flex-col gap-1 text-sm">
          数组（逗号分隔，长度 2–20）
          <input
            value={arrayText}
            onChange={(e) => onArrayChange(e.target.value)}
            className="rounded-lg border px-3 py-2 font-mono text-sm"
            placeholder={showTarget ? "1,2,5,8,9" : "5,2,8,1,9"}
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
        {activePresets.map((preset) => (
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

      {sortedWarning && (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {sortedWarning}
        </p>
      )}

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
