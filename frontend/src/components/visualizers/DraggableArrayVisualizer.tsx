import { useState } from "react";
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
  onArrayChange?: (array: number[]) => void;
}

export function DraggableArrayVisualizer({ step, liveArray, onArrayChange }: Props) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const displayArray = liveArray ?? step?.array;

  if (!displayArray || displayArray.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-xl border border-dashed border-emerald-300 bg-emerald-50/30 text-slate-500">
        修改代码中的 arr 或点击运行，然后拖拽柱状图交换元素
      </div>
    );
  }

  const maxValue = Math.max(...displayArray.map((v) => Math.abs(v)), 1);
  const target = step && typeof step.meta.target === "number" ? step.meta.target : null;

  const swapIndices = (from: number, to: number) => {
    if (from === to || !onArrayChange) return;
    const next = [...displayArray];
    [next[from], next[to]] = [next[to], next[from]];
    onArrayChange(next);
  };

  return (
    <div className="rounded-xl border-2 border-emerald-200 bg-white p-6 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
          练习模式 · 拖拽交换
        </span>
        {target !== null && (
          <span className="rounded-full bg-sky-100 px-2 py-1 text-xs text-sky-800">
            target = {target}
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
          const isOver = overIndex === index && dragIndex !== null && dragIndex !== index;

          return (
            <div
              key={`${index}-${value}`}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragEnd={() => {
                setDragIndex(null);
                setOverIndex(null);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setOverIndex(index);
              }}
              onDragLeave={() => setOverIndex(null)}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex !== null) swapIndices(dragIndex, index);
                setDragIndex(null);
                setOverIndex(null);
              }}
              className={`flex cursor-grab flex-col items-center active:cursor-grabbing ${
                isDragging ? "opacity-50" : ""
              } ${isOver ? "scale-105" : ""}`}
              style={{ width: barWidth(displayArray.length) }}
              title="拖拽到其他柱子上交换位置"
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
                  className={`w-full rounded-t-md transition-all duration-200 ${
                    step ? barClasses(role, step.action) : "bg-indigo-400 ring-2 ring-indigo-200"
                  } ${isOver ? "ring-4 ring-emerald-400" : ""}`}
                  style={{ height: barHeight }}
                />
              </div>
              <span className="mt-2 text-[11px] font-medium text-slate-500">[{index}]</span>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-slate-500">
        提示：按住柱子拖到另一个位置松开即可交换，算法会自动用新数组重新运行。
      </p>
    </div>
  );
}
