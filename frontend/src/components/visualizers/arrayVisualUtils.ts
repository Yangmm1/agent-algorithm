import type { StepEvent } from "../../types";

export type IndexRole = "default" | "in-range" | "left" | "mid" | "right" | "active" | "excluded";

export const CHART_HEIGHT = 220;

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
  if (role === "excluded") return "bg-slate-200 opacity-40";
  if (role === "mid") return "bg-amber-400 ring-4 ring-amber-200";
  if (role === "left") return "bg-sky-400 ring-2 ring-sky-200";
  if (role === "right") return "bg-violet-400 ring-2 ring-violet-200";
  if (role === "in-range") return "bg-sky-200";

  if (role === "active") {
    if (action === "swap") return "bg-rose-500 ring-4 ring-rose-200";
    if (action === "compare") return "bg-amber-400 ring-4 ring-amber-200";
    if (action === "done" || action === "highlight") return "bg-emerald-500 ring-4 ring-emerald-200";
    return "bg-sky-500 ring-4 ring-sky-200";
  }

  return "bg-indigo-400";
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
