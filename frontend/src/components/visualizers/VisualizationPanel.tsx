import type { ReactNode } from "react";
import { PlaybackBar } from "../playback/PlaybackBar";

interface Props {
  children: ReactNode;
  title?: string;
  compact?: boolean;
  /** 叠放在可视化区域左上角（如数组输入） */
  topLeftOverlay?: ReactNode;
}

/** 可视化大组件：单一边框，底部内嵌播放条 */
export function VisualizationPanel({
  children,
  title,
  compact = false,
  topLeftOverlay,
}: Props) {
  return (
    <div
      className={`flex h-full min-h-0 flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900 ${
        compact ? "px-3 py-2" : "p-4"
      }`}
    >
      {title && (
        <h3
          className={`shrink-0 font-semibold text-slate-700 dark:text-zinc-200 ${
            compact ? "mb-1 text-xs" : "mb-2 text-sm"
          }`}
        >
          {title}
        </h3>
      )}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        {topLeftOverlay && (
          <div className="pointer-events-auto absolute left-0 top-0 z-10 max-w-[calc(100%-0.5rem)]">
            {topLeftOverlay}
          </div>
        )}
        <div
          className={`min-h-0 min-w-0 flex-1 overflow-y-auto pb-2 ${
            topLeftOverlay ? (compact ? "pt-9" : "pt-11") : "pt-0.5"
          }`}
        >
          {children}
        </div>
      </div>
      <PlaybackBar compact alwaysShow embedded className="shrink-0" />
    </div>
  );
}