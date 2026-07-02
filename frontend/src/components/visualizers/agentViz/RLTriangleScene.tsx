interface TrajectoryStep {
  step: number;
  state: string;
  action: string;
  reward: string;
  V?: string;
  A?: string;
}

interface Props {
  viz: Record<string, unknown>;
}

const ROLES = [
  { key: "actor", label: "Actor 演员", emoji: "🎭", desc: "选动作" },
  { key: "env", label: "Environment 环境", emoji: "🌍", desc: "给奖励" },
  { key: "critic", label: "Critic 评论家", emoji: "📊", desc: "估价值" },
];

export function RLTriangleScene({ viz }: Props) {
  const highlight = String(viz.highlight ?? "intro");
  const trajectory = (viz.trajectory as TrajectoryStep[]) ?? [];
  const updates = viz.updates as { actor?: string; critic?: string } | undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {ROLES.map((role) => {
          const active =
            highlight === role.key ||
            (highlight === "advantage" && role.key === "critic") ||
            (highlight === "update" && (role.key === "actor" || role.key === "critic")) ||
            highlight === "done";
          return (
            <div
              key={role.key}
              className={`flex w-28 flex-col items-center rounded-xl border-2 px-2 py-3 text-center transition-all ${
                active
                  ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200 scale-105"
                  : "border-slate-200 bg-white opacity-50"
              }`}
            >
              <span className="text-2xl">{role.emoji}</span>
              <p className="mt-1 text-[11px] font-bold leading-tight">{role.label}</p>
              <p className="text-[10px] text-slate-500">{role.desc}</p>
            </div>
          );
        })}
      </div>

      {highlight === "actor" && (
        <p className="text-center text-xs text-indigo-600">🔄 Actor → 环境 → 奖励（循环采集）</p>
      )}

      {trajectory.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[480px] text-left text-xs">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-3 py-2">步</th>
                <th className="px-3 py-2">状态</th>
                <th className="px-3 py-2">动作</th>
                <th className="px-3 py-2">奖励</th>
                {trajectory[0]?.V !== undefined && <th className="px-3 py-2">V 估价</th>}
                {trajectory[0]?.A !== undefined && <th className="px-3 py-2">优势 A</th>}
              </tr>
            </thead>
            <tbody>
              {trajectory.map((row) => (
                <tr key={row.step} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-medium">{row.step}</td>
                  <td className="px-3 py-2">{row.state}</td>
                  <td className="px-3 py-2">{row.action}</td>
                  <td className="px-3 py-2 text-emerald-700">{row.reward}</td>
                  {row.V !== undefined && <td className="px-3 py-2 text-sky-700">{row.V}</td>}
                  {row.A !== undefined && (
                    <td
                      className={`px-3 py-2 font-semibold ${
                        row.A.includes("✓") ? "text-emerald-600" : row.A.includes("✗") ? "text-rose-600" : ""
                      }`}
                    >
                      {row.A}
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
          <div className="rounded-lg bg-indigo-50 px-3 py-2 text-xs">
            <strong>Actor：</strong>{updates.actor}
          </div>
          <div className="rounded-lg bg-sky-50 px-3 py-2 text-xs">
            <strong>Critic：</strong>{updates.critic}
          </div>
        </div>
      )}

      {highlight === "advantage" && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs text-amber-900">
          公式：A = 实际回报 G − Critic 预测 V &nbsp;|&nbsp; A &gt; 0 说明比预期好
        </div>
      )}
    </div>
  );
}
