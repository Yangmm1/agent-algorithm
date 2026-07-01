import type { StepEvent } from "../../types";

interface Props {
  step: StepEvent | null;
  summary: Record<string, unknown> | null;
}

export function ExplanationCard({ step, summary }: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-2 text-sm font-semibold text-slate-700">当前步骤说明</h3>
      <p className="min-h-[3rem] text-sm leading-6 text-slate-800">
        {step?.explanation ?? "点击「运行」开始逐步学习。"}
      </p>

      {summary && (
        <div className="mt-4 flex flex-wrap gap-2 border-t pt-4 text-xs text-slate-600">
          {Object.entries(summary).map(([key, value]) => (
            <span key={key} className="rounded-full bg-slate-100 px-2 py-1">
              {key}: {String(value)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
