/* eslint-disable @typescript-eslint/no-explicit-any */

export interface FlowData {
  panel?: string;
  viz?: Record<string, any>;
  metrics?: Record<string, unknown>;
}

function Caption({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="mb-4 rounded-lg bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900">
      💡 {text}
    </p>
  );
}

function AgentAvatar({
  title,
  subtitle,
  active,
  emoji,
}: {
  title: string;
  subtitle?: string;
  active?: boolean;
  emoji?: string;
}) {
  return (
    <div
      className={`flex flex-col items-center rounded-2xl border-2 px-5 py-4 transition-all ${
        active
          ? "border-indigo-500 bg-indigo-50 shadow-lg ring-2 ring-indigo-200"
          : "border-slate-200 bg-white opacity-70"
      }`}
    >
      <span className="text-3xl">{emoji ?? "🤖"}</span>
      <span className="mt-2 text-sm font-bold text-slate-800">{title}</span>
      {subtitle && <span className="mt-1 text-center text-xs text-slate-500">{subtitle}</span>}
    </div>
  );
}

export function A2AChatScene({ viz }: { viz: Record<string, any> }) {
  const agents: any[] = viz.agents ?? [];
  const msg = viz.message;
  const env = viz.environment;

  const agentA = agents.find((a) => a.id === "A") ?? agents[0];
  const agentB = agents.find((a) => a.id === "B") ?? agents[1];

  return (
    <div>
      <Caption text={viz.caption} />
      <div className="flex items-start justify-center gap-6">
        {agentA && <AgentAvatar {...agentA} title={agentA.title} emoji="🤖" />}
        <div className="flex min-w-[200px] flex-1 flex-col items-center justify-center gap-2 pt-8">
          {msg ? (
            <div
              className={`relative max-w-xs rounded-2xl px-4 py-3 text-sm shadow-md ${
                msg.status === "sending"
                  ? "animate-pulse bg-sky-100 text-sky-900 ring-2 ring-sky-300"
                  : msg.status === "received"
                    ? "bg-emerald-100 text-emerald-900"
                    : msg.status === "reply"
                      ? "bg-violet-100 text-violet-900"
                      : "bg-slate-100 text-slate-800"
              }`}
            >
              <div className="mb-1 text-[10px] font-bold uppercase opacity-70">
                {msg.from} → {msg.to}
              </div>
              「{msg.text}」
              <div className="absolute -bottom-2 left-1/2 h-0 w-0 -translate-x-1/2 border-8 border-transparent border-t-sky-200" />
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 px-6 py-4 text-center text-xs text-slate-400">
              消息通道
            </div>
          )}
          {msg && (
            <span className="text-xs text-slate-500">
              {msg.status === "sending" && "📤 发送中..."}
              {msg.status === "received" && "📥 已收到"}
              {msg.status === "reply" && "↩️ 回复"}
            </span>
          )}
        </div>
        {agentB && <AgentAvatar {...agentB} title={agentB.title} emoji="🧠" />}
      </div>
      {env && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
          <span className="text-lg">🌍</span>
          <p className="mt-1 text-sm font-semibold text-emerald-800">{env.label}</p>
          <p className="text-xs text-emerald-600">{env.reward}</p>
        </div>
      )}
    </div>
  );
}

export function MultiAgentRLScene({ viz }: { viz: Record<string, any> }) {
  const actors: any[] = viz.actors ?? [];
  const critic = viz.critic;

  return (
    <div>
      <Caption text={viz.caption} />
      <div className="flex justify-center gap-6">
        {actors.map((actor, i) => (
          <div
            key={i}
            className={`w-36 rounded-xl border-2 p-4 text-center ${
              actor.active
                ? "border-indigo-500 bg-indigo-50 shadow-md"
                : "border-slate-200 bg-white"
            }`}
          >
            <div className="text-2xl">{i === 0 ? "🏃" : "🏃‍♀️"}</div>
            <p className="mt-2 text-sm font-bold">{actor.name}</p>
            <p className="text-xs text-slate-500">{actor.obs}</p>
            {actor.action && (
              <p className="mt-2 rounded bg-white px-2 py-1 text-xs font-mono text-indigo-700">
                {actor.action}
              </p>
            )}
          </div>
        ))}
      </div>
      {critic && (
        <div className="mt-4 flex flex-col items-center">
          <div className="text-2xl text-amber-500">↓ ↓</div>
          <div
            className={`w-full max-w-sm rounded-xl border-2 p-4 text-center ${
              critic.active
                ? "border-amber-400 bg-amber-50 shadow-lg ring-2 ring-amber-200"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="text-2xl">⚖️</div>
            <p className="mt-1 font-bold text-slate-800">{critic.label}</p>
            <p className="text-xs text-slate-500">{critic.detail}</p>
            {critic.Q != null && (
              <p className="mt-2 text-lg font-bold text-amber-700">Q = {critic.Q}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function RLTriangleScene({ viz }: { viz: Record<string, any> }) {
  const highlight = viz.highlight as string;
  const trajectory: any[] = viz.trajectory ?? [];
  const updates = viz.updates;

  const boxClass = (role: string) =>
    highlight === role
      ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200 scale-105"
      : "border-slate-200 bg-white";

  return (
    <div>
      <Caption text={viz.caption} />
      <div className="mb-6 flex items-center justify-center gap-4">
        <div className={`rounded-xl border-2 p-4 text-center transition-all ${boxClass("actor")}`}>
          <div className="text-3xl">🎭</div>
          <p className="mt-1 text-sm font-bold">Actor 演员</p>
          <p className="text-xs text-slate-500">决定做什么动作</p>
        </div>
        <div className="text-2xl text-slate-400">⇄</div>
        <div className={`rounded-xl border-2 p-4 text-center transition-all ${boxClass("critic")}`}>
          <div className="text-3xl">📊</div>
          <p className="mt-1 text-sm font-bold">Critic 裁判</p>
          <p className="text-xs text-slate-500">评价状态价值 V</p>
        </div>
        <div className="text-2xl text-slate-400">⇄</div>
        <div className={`rounded-xl border-2 p-4 text-center transition-all ${boxClass("env")}`}>
          <div className="text-3xl">🎮</div>
          <p className="mt-1 text-sm font-bold">Environment</p>
          <p className="text-xs text-slate-500">给出奖励 r</p>
        </div>
      </div>

      {trajectory.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-3 py-2">步</th>
                <th className="px-3 py-2">状态</th>
                <th className="px-3 py-2">动作</th>
                <th className="px-3 py-2">奖励 r</th>
                {trajectory[0]?.V != null && <th className="px-3 py-2">价值 V</th>}
                {trajectory[0]?.A != null && <th className="px-3 py-2">优势 A</th>}
              </tr>
            </thead>
            <tbody>
              {trajectory.map((row) => (
                <tr key={row.step} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-bold">{row.step}</td>
                  <td className="px-3 py-2">{row.state}</td>
                  <td className="px-3 py-2">{row.action}</td>
                  <td className="px-3 py-2 text-emerald-600">{row.reward}</td>
                  {row.V != null && <td className="px-3 py-2 text-sky-600">{row.V}</td>}
                  {row.A != null && (
                    <td
                      className={`px-3 py-2 font-bold ${
                        String(row.A).includes("✓") ? "text-emerald-600" : "text-rose-500"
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

      {highlight === "advantage" && (
        <div className="mt-3 rounded-lg bg-sky-50 p-3 text-center text-xs text-sky-800">
          A = 实际回报 G − 预测价值 V &nbsp;|&nbsp; A &gt; 0 比预期好，加强该动作
        </div>
      )}

      {updates && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-indigo-50 p-3 text-xs">
            <strong>Actor：</strong>{updates.actor}
          </div>
          <div className="rounded-lg bg-sky-50 p-3 text-xs">
            <strong>Critic：</strong>{updates.critic}
          </div>
        </div>
      )}
    </div>
  );
}

export function AsyncWorkersScene({ viz }: { viz: Record<string, any> }) {
  const workers: any[] = viz.workers ?? [];
  const global = viz.global;

  return (
    <div>
      <Caption text={viz.caption} />
      <div className="grid grid-cols-3 gap-3">
        {workers.map((w) => (
          <div
            key={w.id}
            className={`rounded-xl border-2 p-3 text-center ${
              w.active ? "border-indigo-400 bg-indigo-50" : "border-slate-200 bg-white"
            }`}
          >
            <div className="text-2xl">👷</div>
            <p className="mt-1 text-xs font-bold">Worker {w.id}</p>
            <p className="text-[10px] text-slate-500">{w.env}</p>
            <p className="mt-2 rounded bg-white px-2 py-1 text-[10px]">{w.status}</p>
          </div>
        ))}
      </div>
      <div className="my-3 flex justify-center text-xl text-indigo-400">
        ↓ ↓ ↓
      </div>
      {global && (
        <div
          className={`rounded-xl border-2 p-4 text-center ${
            global.active
              ? "border-amber-400 bg-amber-50 ring-2 ring-amber-200"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="text-3xl">🧠</div>
          <p className="mt-1 font-bold">{global.label}</p>
          <p className="text-xs text-slate-600">{global.status}</p>
        </div>
      )}
    </div>
  );
}

export function GroupCompareScene({ viz }: { viz: Record<string, any> }) {
  const items: any[] = viz.items ?? [];
  const mode = viz.mode as string;
  const maxR = Math.max(...items.map((i) => i.reward ?? 0), 0.01);

  return (
    <div>
      <Caption text={viz.caption} />
      {viz.prompt && (
        <div className="mb-4 rounded-lg bg-slate-800 px-4 py-3 text-sm text-white">
          📝 {viz.prompt}
        </div>
      )}
      {viz.level === "sequence" && (
        <p className="mb-2 text-xs text-violet-600">序列级：整条回答作为一个整体评价</p>
      )}
      {viz.mean_reward != null && (
        <p className="mb-3 text-xs text-slate-500">
          组内平均分 = <strong>{viz.mean_reward}</strong>
        </p>
      )}
      <div className="space-y-3">
        {items.map((item, i) => (
          <div
            key={i}
            className={`rounded-xl border-2 p-3 ${
              item.best ? "border-emerald-400 bg-emerald-50" : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-700">
                  {item.best && "🏆 "}
                  {item.label}
                </p>
                <p className="mt-1 text-sm text-slate-600">「{item.text}」</p>
              </div>
              <div className="text-right text-xs">
                {item.reward != null && (
                  <p className="font-bold text-indigo-600">R = {item.reward}</p>
                )}
                {item.advantage != null && mode !== "sample" && (
                  <p
                    className={`font-bold ${
                      item.advantage > 0 ? "text-emerald-600" : "text-rose-500"
                    }`}
                  >
                    A = {item.advantage > 0 ? "+" : ""}
                    {item.advantage}
                  </p>
                )}
              </div>
            </div>
            {item.reward != null && mode !== "sample" && (
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    item.best ? "bg-emerald-500" : "bg-indigo-400"
                  }`}
                  style={{ width: `${(item.reward / maxR) * 100}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PreferenceScene({ viz }: { viz: Record<string, any> }) {
  const chosen = viz.chosen;
  const rejected = viz.rejected;

  return (
    <div>
      <Caption text={viz.caption} />
      {viz.prompt && (
        <div className="mb-4 rounded-lg bg-slate-800 px-4 py-2 text-sm text-white">
          💬 {viz.prompt}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        {chosen && (
          <div
            className={`rounded-xl border-2 p-4 ${
              chosen.trend === "up" || viz.phase === "done"
                ? "border-emerald-400 bg-emerald-50"
                : "border-emerald-200 bg-white"
            }`}
          >
            <p className="text-sm font-bold text-emerald-800">{chosen.title}</p>
            <p className="mt-2 text-xs text-slate-600">{chosen.text}</p>
            {chosen.score != null && (
              <p className="mt-3 text-lg font-bold text-emerald-600">
                {chosen.score}
                {chosen.trend === "up" && " ↑"}
              </p>
            )}
          </div>
        )}
        {rejected && (
          <div
            className={`rounded-xl border-2 p-4 ${
              rejected.trend === "down"
                ? "border-rose-300 bg-rose-50 opacity-80"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <p className="text-sm font-bold text-rose-700">{rejected.title}</p>
            <p className="mt-2 text-xs text-slate-600">{rejected.text}</p>
            {rejected.score != null && (
              <p className="mt-3 text-lg font-bold text-rose-500">
                {rejected.score}
                {rejected.trend === "down" && " ↓"}
              </p>
            )}
          </div>
        )}
      </div>
      {viz.loss_value != null && (
        <p className="mt-4 text-center text-sm">
          DPO Loss = <strong className="text-amber-700">{viz.loss_value}</strong>
        </p>
      )}
      {viz.compare && (
        <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs">
          <div className="rounded bg-indigo-50 p-2">DRPO: {viz.compare.drpo}</div>
          <div className="rounded bg-violet-50 p-2">DPO: {viz.compare.dpo}</div>
        </div>
      )}
    </div>
  );
}

export function DirectRewardScene({ viz }: { viz: Record<string, any> }) {
  return (
    <div>
      <Caption text={viz.caption} />
      <div className="flex flex-col items-center gap-4">
        {viz.prompt && (
          <div className="w-full rounded-lg bg-slate-800 px-4 py-2 text-center text-sm text-white">
            ❓ {viz.prompt}
          </div>
        )}
        <div className="text-3xl text-slate-400">↓</div>
        <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50 px-8 py-4 text-center">
          <div className="text-2xl">🤖</div>
          <p className="mt-1 text-xs text-slate-500">模型输出</p>
          <p className="text-2xl font-bold text-indigo-800">{viz.output ?? "..."}</p>
        </div>
        <div className="text-3xl text-slate-400">↓</div>
        <div
          className={`rounded-xl border-2 px-8 py-4 text-center ${
            viz.reward != null
              ? "border-emerald-400 bg-emerald-50"
              : "border-dashed border-slate-300 bg-slate-50"
          }`}
        >
          <div className="text-2xl">⭐</div>
          <p className="mt-1 text-xs text-slate-500">奖励函数打分</p>
          {viz.reward != null ? (
            <p className="text-2xl font-bold text-emerald-700">R = {viz.reward}</p>
          ) : (
            <p className="text-sm text-slate-400">等待评分...</p>
          )}
          {viz.reward_label && (
            <p className="mt-1 text-xs text-emerald-600">{viz.reward_label}</p>
          )}
        </div>
        {viz.formula && (
          <div className="rounded-lg bg-amber-50 px-4 py-2 font-mono text-xs text-amber-900">
            {viz.formula}
          </div>
        )}
      </div>
    </div>
  );
}

export function renderAgentScene(viz: Record<string, any>) {
  switch (viz.type) {
    case "a2a_chat":
      return <A2AChatScene viz={viz} />;
    case "multi_agent_rl":
      return <MultiAgentRLScene viz={viz} />;
    case "rl_triangle":
      return <RLTriangleScene viz={viz} />;
    case "async_workers":
      return <AsyncWorkersScene viz={viz} />;
    case "group_compare":
      return <GroupCompareScene viz={viz} />;
    case "preference":
      return <PreferenceScene viz={viz} />;
    case "direct_reward":
      return <DirectRewardScene viz={viz} />;
    default:
      return (
        <p className="text-center text-sm text-slate-500">暂无场景可视化</p>
      );
  }
}
