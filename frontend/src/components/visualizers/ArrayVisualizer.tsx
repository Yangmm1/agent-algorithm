import type { StepEvent } from "../../types";
import {
  barClasses,
  barWidth,
  CHART_HEIGHT,
  getIndexRole,
  pointerLabel,
} from "./arrayVisualUtils";

interface Props {
  step: StepEvent | null;
}

export function ArrayVisualizer({ step }: Props) {
  if (!step?.array || step.array.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-slate-500">
        运行算法后在此查看可视化
      </div>
    );
  }

  const maxValue = Math.max(...step.array.map((v) => Math.abs(v)), 1);
  const target = typeof step.meta.target === "number" ? step.meta.target : null;
  const hasRange = step.pointers.left !== undefined && step.pointers.right !== undefined;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
        {target !== null && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">
            target = {target}
          </span>
        )}
        {Object.entries(step.pointers).map(([name, value]) => (
          <span
            key={name}
            className="rounded-full bg-slate-100 px-2 py-1 font-medium text-slate-700"
          >
            {name} = {value}
          </span>
        ))}
        {hasRange && (
          <span className="rounded-full bg-sky-50 px-2 py-1 text-sky-700">
            搜索区间 [{step.pointers.left}, {step.pointers.right}]
          </span>
        )}
      </div>

      <div
        className="relative flex items-end justify-center gap-3 rounded-lg bg-slate-50 px-4 pb-2 pt-10"
        style={{ minHeight: CHART_HEIGHT + 48 }}
      >
        {step.array.map((value, index) => {
          const role = getIndexRole(index, step);
          const barHeight = Math.max((Math.abs(value) / maxValue) * CHART_HEIGHT, 28);
          const label = pointerLabel(index, step);

          return (
            <div
              key={index}
              className="flex flex-col items-center"
              style={{ width: barWidth(step.array!.length) }}
            >
              {label && (
                <span className="mb-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {label}
                </span>
              )}
              {!label && <span className="mb-1 h-[18px]" />}

              <div
                className="flex w-full flex-col items-center justify-end"
                style={{ height: CHART_HEIGHT }}
              >
                <span className="mb-1 text-sm font-bold text-slate-800">{value}</span>
                <div
                  className={`w-full rounded-t-md transition-all duration-300 ${barClasses(role, step.action)}`}
                  style={{ height: barHeight }}
                  title={`arr[${index}] = ${value}`}
                />
              </div>

              <span className="mt-2 text-[11px] font-medium text-slate-500">[{index}]</span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 border-t pt-3 text-[11px] text-slate-500">
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-indigo-400" /> 普通
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-amber-400" /> 比较 / mid
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-emerald-500" /> 找到 / 完成
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-slate-200" /> 排除区间
        </span>
      </div>
    </div>
  );
}
