interface Agent {
  id: string;
  title: string;
  subtitle: string;
  active: boolean;
}

interface Message {
  from: string;
  to: string;
  text: string;
  status: string;
}

interface Props {
  viz: Record<string, unknown>;
}

export function A2AChatScene({ viz }: Props) {
  const agents = (viz.agents as Agent[]) ?? [];
  const message = viz.message as Message | null;
  const env = viz.environment as { label: string; reward: string } | undefined;

  const agentA = agents.find((a) => a.id === "A");
  const agentB = agents.find((a) => a.id === "B");

  return (
    <div className="space-y-4">
      <div className="flex items-stretch justify-between gap-3">
        <AgentCard agent={agentA} emoji="🤖" color="sky" />
        <div className="flex flex-1 flex-col items-center justify-center px-2">
          {message ? (
            <div
              className={`w-full max-w-xs rounded-2xl border-2 px-4 py-3 text-center transition-all ${
                message.status === "sending"
                  ? "border-amber-400 bg-amber-50 animate-pulse"
                  : message.status === "received"
                    ? "border-emerald-400 bg-emerald-50"
                    : "border-indigo-400 bg-indigo-50"
              }`}
            >
              <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">
                {message.from} → {message.to}
              </p>
              <p className="text-sm leading-relaxed text-slate-800">「{message.text}」</p>
              <p className="mt-2 text-xs text-slate-500">
                {message.status === "sending" && "📤 发送中..."}
                {message.status === "received" && "📥 已收到"}
                {message.status === "reply" && "💬 回复"}
              </p>
            </div>
          ) : (
            <div className="text-center text-sm text-slate-400">等待消息...</div>
          )}
          {message && (
            <div className="mt-3 text-2xl text-amber-500">
              {message.status === "sending" ? "→" : message.from === "B" ? "←" : "→"}
            </div>
          )}
        </div>
        <AgentCard agent={agentB} emoji="🤖" color="violet" />
      </div>

      {env && (
        <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 px-4 py-3 text-center">
          <p className="text-xs font-semibold text-emerald-700">🌍 {env.label}</p>
          <p className="mt-1 text-lg font-bold text-emerald-800">{env.reward}</p>
        </div>
      )}
    </div>
  );
}

function AgentCard({
  agent,
  emoji,
  color,
}: {
  agent?: Agent;
  emoji: string;
  color: "sky" | "violet";
}) {
  if (!agent) return null;
  const active = agent.active;
  const ring = color === "sky" ? "ring-sky-300 border-sky-400" : "ring-violet-300 border-violet-400";
  const bg = color === "sky" ? "bg-sky-50" : "bg-violet-50";

  return (
    <div
      className={`flex w-36 flex-col items-center rounded-2xl border-2 px-3 py-4 text-center transition-all ${
        active ? `${ring} ${bg} shadow-md ring-2 scale-105` : "border-slate-200 bg-white opacity-60"
      }`}
    >
      <span className="text-3xl">{emoji}</span>
      <p className="mt-2 text-sm font-bold text-slate-800">{agent.title}</p>
      <p className="mt-1 text-xs leading-snug text-slate-600">{agent.subtitle}</p>
    </div>
  );
}
