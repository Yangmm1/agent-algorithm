interface GroupItem {
  label: string;
  text: string;
  reward: number;
  advantage?: number | null;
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
  const maxReward = Math.max(...items.map((i) => i.reward), 0.01);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
        <p className="text-[10px] font-bold uppercase text-indigo-500">用户问题</p>
        <p className="mt-1 text-sm font-medium text-indigo-900">{prompt}</p>
        {level === "sequence" && (
          <p className="mt-1 text-xs text-indigo-600">📄 序列级：整条回答作为一个整体评价</p>
        )}
      </div>

      {meanReward != null && (
        <p className="text-center text-xs text-slate-600">
          组内平均分 μ = <strong>{meanReward}</strong>
          {stdReward != null && (
            <>
              {" "}
              · 标准差 σ = <strong>{stdReward}</strong>
            </>
          )}
          {mode === "advantage" && "（高于 μ → 加强，低于 μ → 减弱）"}
        </p>
      )}

      {mode === "advantage" && advantageFormula && (
        <p className="text-center font-mono text-xs text-indigo-700">{advantageFormula}</p>
      )}

      <div className="space-y-3">
        {items.map((item, i) => {
          const barWidth = `${(item.reward / maxReward) * 100}%`;
          const adv = item.advantage;
          const advPositive = adv != null && adv > 0;
          const advNegative = adv != null && adv < 0;

          return (
            <div
              key={i}
              className={`rounded-xl border-2 p-3 transition-all ${
                item.best
                  ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-700">
                    {item.best && "🏆 "}
                    {item.label}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-600" title={item.text}>
                    {item.text}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-indigo-700">R={item.reward}</p>
                  {adv != null && (
                    <p
                      className={`text-xs font-semibold ${
                        advPositive ? "text-emerald-600" : advNegative ? "text-rose-600" : ""
                      }`}
                    >
                      A={adv > 0 ? "+" : ""}
                      {adv}
                      {advPositive && " ↑"}
                      {advNegative && " ↓"}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    item.best ? "bg-emerald-500" : "bg-indigo-400"
                  }`}
                  style={{ width: barWidth }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {mode === "update" && (
        <p className="text-center text-xs text-emerald-700">↑ 绿色回答概率提高 &nbsp; ↓ 低分回答概率降低</p>
      )}
    </div>
  );
}
