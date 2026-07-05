import { computeBarHeight } from "../arrayVisualUtils";

interface GroupItem {
  label: string;
  text: string;
  reward: number;
  advantage?: number | null;
  ratio?: number;
  seq_ratio?: number;
  best?: boolean;
}

interface Props {
  viz: Record<string, unknown>;
}

export function GroupCompareScene({ viz }: Props) {
  const items = (viz.items as GroupItem[]) ?? [];
  const prompt = String(viz.prompt ?? "");
  const mode = String(viz.mode ?? "");
  const meanReward = viz.mean_reward as number | null | undefined;
  const stdReward = viz.std_reward as number | null | undefined;
  const advantageFormula = viz.advantage_formula as string | undefined;
  const level = viz.level as string | undefined;
  const showRatio = mode === "clip";

  if (mode === "compare" && !items.length) {
    return (
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-center text-sm text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
        {prompt}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 dark:border-indigo-800 dark:bg-indigo-950/50">
        <p className="text-[10px] font-bold uppercase text-indigo-500 dark:text-indigo-400">Prompt</p>
        <p className="mt-1 text-sm font-medium text-indigo-900 dark:text-indigo-200">{prompt}</p>
        {level === "sequence" && (
          <p className="mt-1 text-xs text-indigo-600 dark:text-indigo-400">
            📄 序列级：整条回答作为一个优化单位
          </p>
        )}
      </div>

      {meanReward != null && (
        <p className="text-center text-xs text-slate-600 dark:text-zinc-400">
          μ = <strong>{meanReward}</strong>
          {stdReward != null && (
            <>
              {" "}
              · σ = <strong>{stdReward}</strong>
            </>
          )}
        </p>
      )}

      {mode === "advantage" && advantageFormula && (
        <p className="text-center font-mono text-xs text-indigo-700 dark:text-indigo-300">
          {advantageFormula}
        </p>
      )}

      {showRatio && (
        <p className="text-center font-mono text-[11px] text-amber-800 dark:text-amber-300">
          {level === "sequence" ? "seq_ratio" : "ratio"} = exp(log π − log π_old)，clip ∈ [0.8, 1.2]
        </p>
      )}

      <div className="space-y-3">
        {items.map((item, i) => {
          const rewards = items.map((entry) => entry.reward);
          const barPercent = computeBarHeight(item.reward, rewards, 100);
          const adv = item.advantage;
          const advPositive = adv != null && adv > 0;
          const advNegative = adv != null && adv < 0;
          const ratioVal = item.seq_ratio ?? item.ratio;

          return (
            <div
              key={i}
              className={`rounded-xl border-2 p-3 transition-all ${
                item.best
                  ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200 dark:border-emerald-700 dark:bg-emerald-950/50 dark:ring-emerald-900"
                  : "border-slate-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                    {item.best && "🏆 "}
                    {item.label}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-600 dark:text-zinc-400" title={item.text}>
                    {item.text}
                  </p>
                </div>
                <div className="shrink-0 text-right font-mono text-xs">
                  <p className="font-bold text-indigo-700 dark:text-indigo-300">R={item.reward}</p>
                  {adv != null && (
                    <p
                      className={`font-semibold ${
                        advPositive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : advNegative
                            ? "text-rose-600 dark:text-rose-400"
                            : ""
                      }`}
                    >
                      A={adv > 0 ? "+" : ""}
                      {adv}
                    </p>
                  )}
                  {ratioVal != null && (
                    <p className="text-amber-700 dark:text-amber-400">
                      {item.seq_ratio != null ? "seq_r" : "r"}={ratioVal}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                <div
                  className={`h-full rounded-full ${item.best ? "bg-emerald-500" : "bg-indigo-400"}`}
                  style={{ width: `${barPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
