import type { StepEvent } from "../../types";
import { VizExtras } from "../visualizers/agentViz/VizExtras";

interface Props {
  step: StepEvent | null;
  summary: Record<string, unknown> | null;
  compact?: boolean;
  formula?: string;
  dataFlow?: string[];
  compare?: { left: string; right: string; leftLabel?: string; rightLabel?: string };
  flowMetrics?: Record<string, unknown>;
}

export function ExplanationCard({
  step,
  summary,
  compact = false,
  formula,
  dataFlow,
  compare,
  flowMetrics,
}: Props) {
  const hasFlowExtras = !!(formula || dataFlow?.length || compare);
  const hasFlowMetrics = flowMetrics && Object.keys(flowMetrics).length > 0;

  return (
    <div
      className={`flex h-full min-h-0 flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900 ${
        compact ? "p-2" : "p-4"
      }`}
    >
      <h3
        className={`shrink-0 font-semibold text-slate-700 dark:text-zinc-200 ${compact ? "mb-1 text-sm" : "mb-2 text-base"}`}
      >
        当前步骤说明
      </h3>
      <div
        className={`min-h-0 flex-1 overflow-y-auto ${hasFlowExtras || hasFlowMetrics ? "space-y-2" : ""}`}
      >
        <p
          className={`leading-relaxed text-slate-800 dark:text-zinc-200 ${
            compact ? "text-base leading-6" : "text-base leading-7"
          }`}
        >
          {step?.explanation ?? "点击「运行」开始逐步学习。"}
        </p>

        {hasFlowExtras && (
          <VizExtras formula={formula} dataFlow={dataFlow} compare={compare} embedded />
        )}

        {hasFlowMetrics && (
          <div
            className={`flex flex-wrap gap-1 text-slate-600 dark:text-zinc-400 ${
              compact ? "text-[10px]" : "gap-2 text-xs"
            }`}
          >
            {Object.entries(flowMetrics).map(([key, value]) => (
              <span
                key={key}
                className="rounded-full bg-slate-100 px-2 py-0.5 dark:bg-zinc-800"
              >
                {key}: {String(value)}
              </span>
            ))}
          </div>
        )}
      </div>

      {summary && (
        <div
          className={`flex shrink-0 flex-wrap gap-1 border-t border-slate-200 text-slate-600 dark:border-zinc-700 dark:text-zinc-400 ${
            compact ? "mt-1 pt-1 text-[10px]" : "mt-4 gap-2 pt-4 text-xs"
          }`}
        >
          {Object.entries(summary).map(([key, value]) => (
            <span
              key={key}
              className="rounded-full bg-slate-100 px-2 py-0.5 dark:bg-zinc-800"
            >
              {key}: {String(value)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
