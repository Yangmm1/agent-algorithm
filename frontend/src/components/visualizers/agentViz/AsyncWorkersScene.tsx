interface Worker {
  id: number;
  env: string;
  status: string;
  active: boolean;
}

interface Props {
  viz: Record<string, unknown>;
}

export function AsyncWorkersScene({ viz }: Props) {
  const workers = (viz.workers as Worker[]) ?? [];
  const global = viz.global as { label: string; status: string; active: boolean };
  const phase = String(viz.phase ?? "");

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {workers.map((w) => (
          <div
            key={w.id}
            className={`rounded-xl border-2 p-3 text-center transition-all ${
              w.active
                ? "border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200 dark:border-indigo-600 dark:bg-indigo-950/50 dark:ring-indigo-900"
                : "border-slate-200 bg-white opacity-60 dark:border-zinc-700 dark:bg-zinc-900"
            }`}
          >
            <p className="text-xl">👷 Worker {w.id}</p>
            <p className="mt-1 text-xs font-medium text-slate-700 dark:text-zinc-300">{w.env}</p>
            <p className="mt-2 rounded-full bg-white px-2 py-0.5 text-[11px] text-slate-600 dark:bg-zinc-800 dark:text-zinc-400">
              {w.status}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-1">
        {(phase === "gradient" || phase === "push") &&
          workers.filter((w) => w.active || w.status.includes("推送")).map((w) => (
            <div key={w.id} className="text-lg text-amber-500 dark:text-amber-400">
              Worker {w.id} ──∇──↓
            </div>
          ))}
        {phase === "sync" && (
          <p className="text-center text-xs font-mono text-indigo-700 dark:text-indigo-300">
            local_net.load_state_dict(global_net.state_dict())
          </p>
        )}
        {phase === "rollout" && (
          <p className="text-xs text-slate-500 dark:text-zinc-400">各 Worker 独立与环境交互，互不等待</p>
        )}
      </div>

      <div
        className={`rounded-2xl border-2 p-4 text-center transition-all ${
          global?.active
            ? "border-emerald-500 bg-emerald-50 shadow-md ring-2 ring-emerald-200 dark:border-emerald-600 dark:bg-emerald-950/50 dark:ring-emerald-900"
            : "border-dashed border-slate-300 bg-slate-50 dark:border-zinc-600 dark:bg-zinc-800/80"
        }`}
      >
        <p className="text-2xl">🧠</p>
        <p className="mt-1 text-sm font-bold text-slate-800 dark:text-zinc-200">
          {global?.label ?? "全局神经网络"}
        </p>
        <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">{global?.status}</p>
      </div>
    </div>
  );
}
