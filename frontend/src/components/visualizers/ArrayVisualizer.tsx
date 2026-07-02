import { useState, type DragEvent } from "react";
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
  liveArray?: number[] | null;
  loading?: boolean;
  draggable?: boolean;
  onArrayChange?: (array: number[]) => void;
}

const BAR_TRANSITION = "transition-all duration-300 ease-in-out";

export function ArrayVisualizer({
  step,
  liveArray = null,
  loading = false,
  draggable = false,
  onArrayChange,
}: Props) {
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
        className={`flex h-80 items-center justify-center rounded-xl border border-dashed bg-white text-slate-500 ${
          draggable ? "border-emerald-300 bg-emerald-50/30" : "border-slate-300"
        }`}
      >
        {draggable
          ? "修改代码中的 arr 后自动运行，然后拖拽柱状图或使用播放条逐步查看"
          : "运行算法后在此查看可视化"}
      </div>
    );
  }

  const maxValue = Math.max(...displayArray.map((v) => Math.abs(v)), 1);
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
      className={`rounded-xl bg-white p-6 shadow-sm ${
        draggable ? "border-2 border-emerald-200" : "border border-slate-200"
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
        {draggable && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            练习模式 · 拖拽交换
          </span>
        )}
        {target !== null && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">
            target = {target}
          </span>
        )}
        {step &&
          Object.entries(step.pointers).map(([name, value]) => (
            <span
              key={name}
              className="rounded-full bg-slate-100 px-2 py-1 font-medium text-slate-700"
            >
              {name} = {value}
            </span>
          ))}
        {hasRange && step && (
          <span className="rounded-full bg-sky-50 px-2 py-1 text-sky-700">
            搜索区间 [{step.pointers.left}, {step.pointers.right}]
          </span>
        )}
      </div>

      <div
        className="relative flex items-end justify-center gap-3 rounded-lg bg-slate-50 px-4 pb-2 pt-10"
        style={{ minHeight: CHART_HEIGHT + 48 }}
      >
        {displayArray.map((value, index) => {
          const role = step ? getIndexRole(index, step) : "default";
          const barHeight = Math.max((Math.abs(value) / maxValue) * CHART_HEIGHT, 28);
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
                style={{ height: CHART_HEIGHT }}
              >
                <span
                  className={`mb-1 text-sm font-bold text-slate-800 ${BAR_TRANSITION}`}
                >
                  {value}
                </span>
                <div
                  className={`w-full rounded-t-md ${BAR_TRANSITION} ${
                    step
                      ? barClasses(role, step.action)
                      : "bg-indigo-400 ring-2 ring-indigo-200"
                  } ${isOver ? "ring-4 ring-emerald-400" : ""}`}
                  style={{ height: barHeight }}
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
          <span className="inline-block h-3 w-3 rounded-sm bg-rose-500" /> 交换
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-emerald-500" /> 找到 / 完成
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm bg-slate-200" /> 排除区间
        </span>
      </div>

      {draggable && (
        <p className="mt-3 text-xs text-slate-500">
          提示：按住柱子拖到另一个位置松开即可交换；播放条单步/自动播放时柱高与颜色会平滑过渡。
        </p>
      )}
    </div>
  );
}
