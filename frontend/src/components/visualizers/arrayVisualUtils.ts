import type { StepEvent } from "../../types";

export type IndexRole = "default" | "in-range" | "left" | "mid" | "right" | "active" | "excluded";

export const CHART_HEIGHT = 220;
/** 仅保证可见，不破坏数值比例（旧版 28px 会让 1/2/5/8 看起来一样高） */
export const MIN_BAR_HEIGHT = 1;

export function computeBarHeight(
  value: number,
  values: number[],
  chartHeight = CHART_HEIGHT,
): number {
  if (values.length === 0) return MIN_BAR_HEIGHT;

  const magnitudes = values.map((v) => Math.abs(v));
  const max = Math.max(...magnitudes, 1);
  const min = Math.min(...magnitudes);
  const mag = Math.abs(value);

  if (max === min) {
    return mag === 0 ? MIN_BAR_HEIGHT : chartHeight * 0.6;
  }

  if (mag === 0) return MIN_BAR_HEIGHT;

  const linear = (mag / max) * chartHeight;
  return Math.max(linear, MIN_BAR_HEIGHT);
}

/** compact 布局：柱高占柱轨区域的百分比（最大约 92%） */
export function compactBarHeightPercent(value: number, values: number[]): number {
  if (values.length === 0) return 4;

  const magnitudes = values.map((v) => Math.abs(v));
  const max = Math.max(...magnitudes, 1);
  const min = Math.min(...magnitudes);
  const mag = Math.abs(value);

  if (mag === 0) return 2;
  if (max === min) return 58;

  return Math.max((mag / max) * 92, 5);
}

export function computeBarHeights(
  values: number[],
  chartHeight = CHART_HEIGHT,
): number[] {
  return values.map((v) => computeBarHeight(v, values, chartHeight));
}

export function getIndexRole(index: number, step: StepEvent): IndexRole {
  const { pointers, indices, action } = step;
  const left = pointers.left;
  const right = pointers.right;
  const mid = pointers.mid;

  if (left !== undefined && right !== undefined) {
    if (index < left || index > right) return "excluded";
    if (index === mid) return "mid";
    if (index === left) return "left";
    if (index === right) return "right";
    return "in-range";
  }

  if (indices.includes(index)) {
    if (action === "swap") return "active";
    if (action === "compare") return "active";
    if (action === "highlight" || action === "done") return "active";
    if (action === "set" || action === "pointer") return "active";
  }

  return "default";
}

export function barClasses(role: IndexRole, action: StepEvent["action"]): string {
  if (role === "excluded") return "bg-slate-200 opacity-40 dark:bg-zinc-600 dark:opacity-50";
  if (role === "mid") return "bg-amber-400 ring-4 ring-amber-200 dark:ring-amber-800";
  if (role === "left") return "bg-sky-400 ring-2 ring-sky-200 dark:ring-sky-800";
  if (role === "right") return "bg-violet-400 ring-2 ring-violet-200 dark:ring-violet-800";
  if (role === "in-range") return "bg-sky-200 dark:bg-sky-700";

  if (role === "active") {
    if (action === "swap") return "bg-rose-500 ring-4 ring-rose-200 dark:ring-rose-900";
    if (action === "compare") return "bg-amber-400 ring-4 ring-amber-200 dark:ring-amber-800";
    if (action === "done" || action === "highlight")
      return "bg-emerald-500 ring-4 ring-emerald-200 dark:ring-emerald-900";
    return "bg-sky-500 ring-4 ring-sky-200 dark:ring-sky-900";
  }

  return "bg-indigo-400 dark:bg-indigo-500";
}

export function pointerLabel(index: number, step: StepEvent): string | null {
  const { pointers } = step;
  if (pointers.mid === index) return "mid";
  if (pointers.left === index) return "L";
  if (pointers.right === index) return "R";
  if (pointers.i === index) return "i";
  if (pointers.j === index) return "j";
  if (pointers.min === index) return "min";
  return null;
}

export function barWidth(arrayLength: number): number {
  return Math.max(40, Math.min(56, 360 / arrayLength));
}
