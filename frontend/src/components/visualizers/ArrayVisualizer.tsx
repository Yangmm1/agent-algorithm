import { useState, type DragEvent } from "react";
import type { StepEvent } from "../../types";
import {
  barClasses,
  barWidth,
  CHART_HEIGHT,
  computeBarHeight,
  getIndexRole,
  pointerLabel,
} from "./arrayVisualUtils";

interface Props {
  step: StepEvent | null;
  liveArray?: number[] | null;
  loading?: boolean;
  draggable?: boolean;
  onArrayChange?: (array: number[]) => void;
  expanded?: boolean;
  /** 压缩高度，用于一屏布局 */
  compact?: boolean;
}

const BAR_TRANSITION = "transition-all duration-300 ease-in-out";

export function ArrayVisualizer({
  step,
  liveArray = null,
  loading = false,
  draggable = false,
  onArrayChange,
  expanded = false,
  compact = false,
}: Props) {
  const chartHeight = compact ? 300 : expanded ? 300 : CHART_HEIGHT;
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const displayArray =
    loading && liveArray
      ? liveArray
      : step?.array && step.array.length > 0
        ? step.array
        : liveArray;

  if (!displayArray || displayArray.length === 0) {
    return (
      <div
        className={`flex h-full items-center justify-center rounded-xl border border-dashed bg-white text-sm text-slate-600 dark:bg-zinc-900 dark:text-zinc-400 ${
          draggable
            ? "border-emerald-300 bg-emerald-50/30 dark:border-emerald-800 dark:bg-emerald-950/30"
            : "border-slate-300 dark:border-zinc-600"
        }`}
      >
        {draggable
          ? "修改代码中的 arr 后自动运行，然后拖拽柱状图或使用播放条逐步查看"
          : "运行算法后在此查看可视化"}
      </div>
    );
  }

  const target =
    step && typeof step.meta.target === "number" ? step.meta.target : null;
  const hasRange =
    step?.pointers.left !== undefined && step?.pointers.right !== undefined;

  const swapIndices = (from: number, to: number) => {
    if (from === to || !onArrayChange) return;
    const next = [...displayArray];
    [next[from], next[to]] = [next[to], next[from]];
    onArrayChange(next);
  };

  return (
    <div
      className={`flex h-full flex-col rounded-xl border bg-white shadow-sm dark:bg-zinc-900 ${
        compact ? "p-2" : expanded ? "p-4" : "p-6"
      } ${
        draggable
          ? "border-2 border-emerald-200 dark:border-emerald-800"
          : "border border-slate-200 dark:border-zinc-700"
      }`}
    >
      <div className={`flex flex-wrap items-center gap-1.5 ${compact ? "mb-1 text-[10px]" : "mb-2 gap-2 text-xs"}`}>
        {draggable && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            练习模式 · 拖拽交换
          </span>
        )}
        {target !== null && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            target = {target}
          </span>
        )}
        {step &&
          Object.entries(step.pointers).map(([name, value]) => (
            <span
              key={name}
              className="rounded-full bg-slate-100 px-2 py-1 font-medium text-slate-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {name} = {value}
            </span>
          ))}
        {hasRange && step && (
          <span className="rounded-full bg-sky-50 px-2 py-1 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
            搜索区间 [{step.pointers.left}, {step.pointers.right}]
          </span>
        )}
      </div>

      <div
        className={`relative flex flex-1 items-end justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 pb-1 pt-4 dark:border-zinc-700 dark:bg-zinc-800 ${
          compact ? "gap-1.5" : "gap-3"
        }`}
        style={{ minHeight: chartHeight + (compact ? 32 : 48) }}
      >
        {displayArray.map((value, index) => {
          const role = step ? getIndexRole(index, step) : "default";
          const barHeight = computeBarHeight(value, displayArray, chartHeight);
          const label = step ? pointerLabel(index, step) : null;
          const isDragging = dragIndex === index;
          const isOver =
            overIndex === index && dragIndex !== null && dragIndex !== index;

          const columnProps = draggable
            ? {
                draggable: true,
                onDragStart: () => setDragIndex(index),
                onDragEnd: () => {
                  setDragIndex(null);
                  setOverIndex(null);
                },
                onDragOver: (e: DragEvent) => {
                  e.preventDefault();
                  setOverIndex(index);
                },
                onDragLeave: () => setOverIndex(null),
                onDrop: (e: DragEvent) => {
                  e.preventDefault();
                  if (dragIndex !== null) swapIndices(dragIndex, index);
                  setDragIndex(null);
                  setOverIndex(null);
                },
              }
            : {};

          return (
            <div
              key={index}
              {...columnProps}
              className={`flex flex-col items-center ${BAR_TRANSITION} ${
                draggable ? "cursor-grab active:cursor-grabbing" : ""
              } ${isDragging ? "scale-95 opacity-50" : ""} ${
                isOver ? "scale-105" : ""
              }`}
              style={{ width: barWidth(displayArray.length) }}
              title={draggable ? "拖拽到其他柱子上交换位置" : `arr[${index}] = ${value}`}
            >
              {label && (
                <span className="mb-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {label}
                </span>
              )}
              {!label && <span className="mb-1 h-[18px]" />}

              <div
                className="flex w-full flex-col items-center justify-end"
                style={{ height: chartHeight }}
              >
                <span
                  className={`mb-1 text-sm font-bold text-slate-800 dark:text-zinc-200 ${BAR_TRANSITION}`}
                >
                  {value}
                </span>
                <div
                  className={`w-full rounded-t-md ${BAR_TRANSITION} ${
                    step
                      ? barClasses(role, step.action)
                      : "bg-indigo-400 ring-2 ring-indigo-200 dark:bg-indigo-500 dark:ring-indigo-800"
                  } ${isOver ? "ring-4 ring-emerald-400" : ""}`}
                  style={{ height: barHeight }}
                />
              </div>

              <span className="mt-2 text-[11px] font-medium text-slate-500 dark:text-zinc-400">[{index}]</span>
            </div>
          );
        })}
      </div>

      <div
        className={`flex flex-wrap gap-1.5 border-t border-slate-200 text-[10px] text-slate-600 dark:border-zinc-700 dark:text-zinc-400 ${
          compact ? "mt-1 pt-1" : expanded ? "mt-2 gap-2 pt-2" : "mt-4 gap-3 pt-3 text-[11px]"
        }`}
      >
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-indigo-400" /> 普通
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-amber-400" /> 比较 / mid
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-rose-500" /> 交换
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-emerald-500" /> 找到 / 完成
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-slate-200 dark:bg-zinc-600" /> 排除区间
        </span>
      </div>

      {draggable && !expanded && (
        <p className="mt-3 text-xs text-slate-500 dark:text-zinc-400">
          提示：按住柱子拖到另一个位置松开即可交换；播放条单步/自动播放时柱高与颜色会平滑过渡。
        </p>
      )}
    </div>
  );
}
