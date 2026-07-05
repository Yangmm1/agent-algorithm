interface Actor {
  name: string;
  obs: string;
  action: string | null;
  active: boolean;
}

interface Critic {
  label: string;
  detail: string;
  Q: number | null;
  active: boolean;
}

interface Props {
  viz: Record<string, unknown>;
}

export function MultiAgentRLScene({ viz }: Props) {
  const actors = (viz.actors as Actor[]) ?? [];
  const critic = viz.critic as Critic;
  const phase = String(viz.phase ?? "");

  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-6">
        {actors.map((actor, i) => (
          <div
            key={i}
            className={`w-40 rounded-2xl border-2 p-4 text-center transition-all ${
              actor.active
                ? "border-indigo-500 bg-indigo-50 shadow-md ring-2 ring-indigo-200 dark:border-indigo-600 dark:bg-indigo-950/50 dark:ring-indigo-900"
                : "border-slate-200 bg-white opacity-70 dark:border-zinc-700 dark:bg-zinc-900"
            }`}
          >
            <p className="text-2xl">🎮</p>
            <p className="mt-1 text-sm font-bold text-slate-800 dark:text-zinc-200">{actor.name}</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">👁 {actor.obs}</p>
            {actor.action && (
              <p className="mt-2 rounded-lg bg-white px-2 py-1 text-xs font-semibold text-indigo-700 dark:bg-zinc-800 dark:text-indigo-300">
                动作: {actor.action}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <div className="text-2xl text-slate-400 dark:text-zinc-500">
          {phase === "evaluate" || phase === "update" ? "↑ 反馈 ↑" : "↓ 动作 ↓"}
        </div>
      </div>

      <div
        className={`mx-auto max-w-sm rounded-2xl border-2 p-4 text-center transition-all ${
          critic?.active
            ? "border-amber-500 bg-amber-50 shadow-md ring-2 ring-amber-200 dark:border-amber-600 dark:bg-amber-950/50 dark:ring-amber-900"
            : "border-dashed border-slate-300 bg-slate-50 opacity-70 dark:border-zinc-600 dark:bg-zinc-800/80"
        }`}
      >
        <p className="text-2xl">⚖️</p>
        <p className="mt-1 text-sm font-bold text-slate-800 dark:text-zinc-200">
          {critic?.label ?? "中央 Critic"}
        </p>
        <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">{critic?.detail}</p>
        {critic?.Q != null && (
          <p className="mt-2 text-xl font-bold text-amber-700 dark:text-amber-300">Q = {critic.Q}</p>
        )}
        {!critic?.active && phase === "act" && (
          <p className="mt-2 text-xs text-slate-500 dark:text-zinc-500">（执行时不参与）</p>
        )}
      </div>

      {phase === "update" && (
        <p className="text-center text-xs text-indigo-600 dark:text-indigo-400">
          Critic 的梯度分别传回 Agent 1 和 Agent 2 的 Actor
        </p>
      )}
    </div>
  );
}
