interface AnswerSide {
  title: string;
  text: string;
  score?: number | null;
  trend?: string;
  logp_label?: string;
}

interface Props {
  viz: Record<string, unknown>;
}

export function PreferenceScene({ viz }: Props) {
  const prompt = String(viz.prompt ?? "");
  const chosen = viz.chosen as AnswerSide;
  const rejected = viz.rejected as AnswerSide;
  const phase = String(viz.phase ?? "");
  const lossValue = viz.loss_value as number | undefined;
  const formula = viz.formula as string | undefined;
  const logProbs = viz.log_probs as
    | {
        pi_chosen: number;
        pi_rejected: number;
        ref_chosen: number;
        ref_rejected: number;
      }
    | undefined;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800/80">
        <span className="text-xs text-slate-500 dark:text-zinc-400">Prompt (x)：</span>
        <p className="font-medium text-slate-800 dark:text-zinc-200">{prompt}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <AnswerCard
          side={chosen}
          variant="good"
          trend={chosen?.trend}
          highlight={phase === "loss" || phase === "update" || phase === "done"}
        />
        <AnswerCard
          side={rejected}
          variant="bad"
          trend={rejected?.trend}
          highlight={phase === "loss" || phase === "update"}
        />
      </div>

      {logProbs && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
          <table className="w-full min-w-[360px] text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400">
              <tr>
                <th className="px-3 py-2">log 概率</th>
                <th className="px-3 py-2">chosen (y_w)</th>
                <th className="px-3 py-2">rejected (y_l)</th>
              </tr>
            </thead>
            <tbody className="text-slate-800 dark:text-zinc-200">
              <tr className="border-t border-slate-100 dark:border-zinc-700">
                <td className="px-3 py-2 font-medium">log π_θ</td>
                <td className="px-3 py-2 font-mono text-emerald-700 dark:text-emerald-400">
                  {logProbs.pi_chosen}
                </td>
                <td className="px-3 py-2 font-mono text-rose-700 dark:text-rose-400">
                  {logProbs.pi_rejected}
                </td>
              </tr>
              <tr className="border-t border-slate-100 dark:border-zinc-700">
                <td className="px-3 py-2 font-medium">log π_ref</td>
                <td className="px-3 py-2 font-mono text-slate-600 dark:text-zinc-400">
                  {logProbs.ref_chosen}
                </td>
                <td className="px-3 py-2 font-mono text-slate-600 dark:text-zinc-400">
                  {logProbs.ref_rejected}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {lossValue != null && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center dark:border-amber-800 dark:bg-amber-950/50">
          <p className="text-xs text-amber-700 dark:text-amber-400">DPO 损失</p>
          <p className="text-xl font-bold text-amber-900 dark:text-amber-200">L = {lossValue}</p>
          {formula && (
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-amber-900 dark:text-amber-200">
              {formula}
            </p>
          )}
        </div>
      )}

      {(phase === "update" || phase === "done") && (
        <div className="flex justify-center gap-8 text-center text-sm">
          <span className="text-emerald-600 dark:text-emerald-400">✓ y_w ↑ log π</span>
          <span className="text-rose-600 dark:text-rose-400">✗ y_l ↓ log π</span>
        </div>
      )}
    </div>
  );
}

function AnswerCard({
  side,
  variant,
  trend,
  highlight,
}: {
  side: AnswerSide;
  variant: "good" | "bad";
  trend?: string;
  highlight?: boolean;
}) {
  const isGood = variant === "good";
  return (
    <div
      className={`rounded-2xl border-2 p-4 transition-all ${
        isGood
          ? `border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/50 ${highlight ? "ring-2 ring-emerald-300 dark:ring-emerald-800" : ""}`
          : `border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50 ${highlight ? "opacity-80" : ""}`
      }`}
    >
      <p
        className={`text-sm font-bold ${isGood ? "text-emerald-800 dark:text-emerald-300" : "text-rose-800 dark:text-rose-300"}`}
      >
        {side?.title}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">{side?.text}</p>
      {side?.score != null && (
        <div className="mt-3 flex items-center justify-between">
          <span className="font-mono text-sm font-bold text-slate-800 dark:text-zinc-200">
            {side.logp_label ?? "score"}: {side.score}
          </span>
          {trend === "up" && <span className="text-emerald-600 dark:text-emerald-400">↑</span>}
          {trend === "down" && <span className="text-rose-600 dark:text-rose-400">↓</span>}
        </div>
      )}
    </div>
  );
}
