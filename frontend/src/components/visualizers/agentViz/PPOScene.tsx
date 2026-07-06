interface TrajectoryStep {
  step: number;
  state: string;
  action: string;
  reward?: string;
  V?: string;
  delta?: string;
  A?: string;
  ratio?: number;
  ratio_clip?: number;
  surr?: string;
  clipped?: boolean;
}

interface Props {
  viz: Record<string, unknown>;
}

const ROLES = [
  { key: "actor", label: "Actor 策略", emoji: "🎭", desc: "π_θ(a|s)" },
  { key: "env", label: "Environment", emoji: "🌍", desc: "奖励 r" },
  { key: "critic", label: "Critic 价值", emoji: "📊", desc: "V(s)" },
];

export function PPOScene({ viz }: Props) {
  const highlight = String(viz.highlight ?? "intro");
  const trajectory = (viz.trajectory as TrajectoryStep[]) ?? [];
  const updates = viz.updates as { actor?: string; critic?: string } | undefined;
  const clipEps = Number(viz.clip_eps ?? 0.2);
  const epochs = viz.epochs as number | undefined;

  const isClipPhase = highlight === "clip";
  const hasReward = trajectory.some((row) => row.reward !== undefined);
  const hasV = trajectory.some((row) => row.V !== undefined);
  const hasDelta = trajectory.some((row) => row.delta !== undefined);
  const hasAdvantage = trajectory.some((row) => row.A !== undefined);
  const hasRatio = trajectory.some((row) => row.ratio !== undefined);

  const cellClass =
    "whitespace-nowrap border-r border-slate-200 px-2 py-1.5 text-center last:border-r-0 dark:border-zinc-700";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {ROLES.map((role) => {
          const active =
            highlight === role.key ||
            (highlight === "advantage" && role.key === "critic") ||
            (highlight === "clip" && (role.key === "actor" || role.key === "critic")) ||
            highlight === "done";
          return (
            <div
              key={role.key}
              className={`flex w-28 flex-col items-center rounded-xl border-2 px-2 py-3 text-center transition-all ${
                active
                  ? "scale-105 border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200 dark:border-indigo-600 dark:bg-indigo-950/50 dark:ring-indigo-900"
                  : "border-slate-200 bg-white opacity-50 dark:border-zinc-700 dark:bg-zinc-900"
              }`}
            >
              <span className="text-2xl">{role.emoji}</span>
              <p className="mt-1 text-[11px] font-bold leading-tight text-slate-800 dark:text-zinc-200">
                {role.label}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400">{role.desc}</p>
            </div>
          );
        })}
      </div>

      {isClipPhase && (
        <p className="text-center font-mono text-[11px] text-amber-800 dark:text-amber-300">
          r_t = π_θ / π_old = exp(log π − log π_old)，clip ∈ [{1 - clipEps}, {1 + clipEps}]
          {epochs != null && (
            <span className="ml-2 text-slate-600 dark:text-zinc-400">· {epochs} epochs</span>
          )}
        </p>
      )}

      {trajectory.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
          <table className="w-full table-fixed text-xs">
            <thead className="bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400">
              <tr>
                <th className={cellClass}>步</th>
                <th className={cellClass}>状态 s</th>
                {!isClipPhase && <th className={cellClass}>动作 a</th>}
                {hasReward && <th className={cellClass}>奖励 r</th>}
                {hasV && <th className={cellClass}>V(s)</th>}
                {hasDelta && <th className={cellClass}>δ</th>}
                {hasAdvantage && <th className={cellClass}>优势 Â</th>}
                {hasRatio && <th className={cellClass}>ratio</th>}
                {hasRatio && <th className={cellClass}>clip(r)</th>}
                {hasRatio && <th className={cellClass}>min·Â</th>}
              </tr>
            </thead>
            <tbody className="text-slate-800 dark:text-zinc-200">
              {trajectory.map((row) => (
                <tr key={row.step} className="border-t border-slate-200 dark:border-zinc-700">
                  <td className={`${cellClass} font-medium`}>{row.step}</td>
                  <td className={`${cellClass} font-mono`}>{row.state}</td>
                  {!isClipPhase && <td className={cellClass}>{row.action}</td>}
                  {hasReward && (
                    <td className={`${cellClass} text-emerald-700 dark:text-emerald-400`}>
                      {row.reward ?? "—"}
                    </td>
                  )}
                  {hasV && (
                    <td className={`${cellClass} text-sky-700 dark:text-sky-400`}>{row.V ?? "—"}</td>
                  )}
                  {hasDelta && (
                    <td className={`${cellClass} font-mono text-amber-800 dark:text-amber-300`}>
                      {row.delta ?? "—"}
                    </td>
                  )}
                  {hasAdvantage && (
                    <td
                      className={`${cellClass} font-semibold ${
                        row.A?.includes("✓")
                          ? "text-emerald-600 dark:text-emerald-400"
                          : row.A?.includes("✗")
                            ? "text-rose-600 dark:text-rose-400"
                            : ""
                      }`}
                    >
                      {row.A ?? "—"}
                    </td>
                  )}
                  {hasRatio && (
                    <td className={`${cellClass} font-mono text-indigo-700 dark:text-indigo-300`}>
                      {row.ratio ?? "—"}
                    </td>
                  )}
                  {hasRatio && (
                    <td
                      className={`${cellClass} font-mono ${
                        row.clipped
                          ? "font-semibold text-amber-700 dark:text-amber-400"
                          : "text-slate-600 dark:text-zinc-400"
                      }`}
                    >
                      {row.ratio_clip ?? "—"}
                    </td>
                  )}
                  {hasRatio && (
                    <td className={`${cellClass} font-mono text-emerald-800 dark:text-emerald-300`}>
                      {row.surr ?? "—"}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {updates && (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg bg-indigo-50 px-3 py-2 font-mono text-[11px] text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
            <strong className="font-sans">Policy：</strong>
            {updates.actor}
          </div>
          <div className="rounded-lg bg-sky-50 px-3 py-2 font-mono text-[11px] text-sky-900 dark:bg-sky-950/50 dark:text-sky-200">
            <strong className="font-sans">Value：</strong>
            {updates.critic}
          </div>
        </div>
      )}
    </div>
  );
}
