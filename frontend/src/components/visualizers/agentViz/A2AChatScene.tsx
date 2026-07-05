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
  compact?: boolean;
}

export function A2AChatScene({ viz, compact = false }: Props) {
  const agents = (viz.agents as Agent[]) ?? [];
  const message = viz.message as Message | null;
  const env = viz.environment as { label: string; reward: string } | undefined;
  const agentCard = viz.agent_card as { name: string; skills: { id: string; name: string }[] } | undefined;
  const payload = viz.payload as Record<string, unknown> | undefined;

  const agentA = agents.find((a) => a.id === "A");
  const agentB = agents.find((a) => a.id === "B");

  return (
    <div className={compact ? "space-y-2 px-0.5 pb-2" : "space-y-4 px-1 pb-1"}>
      {agentCard && (
        <div
          className={`rounded-lg border border-sky-200 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/50 ${
            compact ? "px-3 py-2" : "rounded-xl px-4 py-3"
          }`}
        >
          <p className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400">Agent Card</p>
          <p className="mt-1 text-sm font-bold text-sky-900 dark:text-sky-200">{agentCard.name}</p>
          <p className="mt-1 font-mono text-[11px] text-sky-800 dark:text-sky-300">
            skills: [{agentCard.skills.map((s) => s.id).join(", ")}]
          </p>
        </div>
      )}

      <div className={`flex items-stretch justify-between ${compact ? "gap-2 px-0.5" : "gap-3"}`}>
        <AgentCard agent={agentA} emoji="🤖" color="sky" compact={compact} />
        <div className="flex flex-1 flex-col items-center justify-center px-2">
          {message ? (
            <div
              className={`w-full max-w-xs rounded-2xl border-2 px-4 py-3 text-center transition-all ${
                message.status === "sending"
                  ? "animate-pulse border-amber-400 bg-amber-50 dark:border-amber-600 dark:bg-amber-950/50"
                  : message.status === "received"
                    ? "border-emerald-400 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/50"
                    : "border-indigo-400 bg-indigo-50 dark:border-indigo-600 dark:bg-indigo-950/50"
              }`}
            >
              <p className="mb-1 text-[10px] font-bold uppercase text-slate-500 dark:text-zinc-400">
                {message.from} → {message.to}
              </p>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-zinc-200">
                「{message.text}」
              </p>
            </div>
          ) : (
            <div className="text-center text-sm text-slate-400 dark:text-zinc-500">等待消息...</div>
          )}
        </div>
        <AgentCard agent={agentB} emoji="🤖" color="violet" compact={compact} />
      </div>

      {payload && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950/50">
          <p className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
            JSON-RPC Payload
          </p>
          <pre className="mt-2 overflow-x-auto font-mono text-[11px] text-amber-900 dark:text-amber-200">
            {JSON.stringify(payload, null, 2)}
          </pre>
        </div>
      )}

      {env && (
        <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 px-4 py-3 text-center dark:border-emerald-700 dark:bg-emerald-950/50">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">🌍 {env.label}</p>
          <p className="mt-1 text-lg font-bold text-emerald-800 dark:text-emerald-200">{env.reward}</p>
        </div>
      )}
    </div>
  );
}

function AgentCard({
  agent,
  emoji,
  color,
  compact = false,
}: {
  agent?: Agent;
  emoji: string;
  color: "sky" | "violet";
  compact?: boolean;
}) {
  if (!agent) return null;
  const active = agent.active;
  const ring =
    color === "sky"
      ? "ring-sky-300 border-sky-400 dark:ring-sky-700 dark:border-sky-600"
      : "ring-violet-300 border-violet-400 dark:ring-violet-700 dark:border-violet-600";
  const bg = color === "sky" ? "bg-sky-50 dark:bg-sky-950/50" : "bg-violet-50 dark:bg-violet-950/50";

  return (
    <div
      className={`flex flex-col items-center rounded-2xl border-2 text-center transition-all ${
        compact ? "w-28 shrink-0 px-2 py-3" : "w-36 px-3 py-4"
      } ${
        active
          ? compact
            ? `${ring} ${bg} shadow-sm ring-2`
            : `${ring} ${bg} scale-105 shadow-md ring-2`
          : "border-slate-200 bg-white opacity-60 dark:border-zinc-700 dark:bg-zinc-900"
      }`}
    >
      <span className="text-3xl">{emoji}</span>
      <p className="mt-2 text-sm font-bold text-slate-800 dark:text-zinc-200">{agent.title}</p>
      <p className="mt-1 text-xs leading-snug text-slate-600 dark:text-zinc-400">{agent.subtitle}</p>
    </div>
  );
}
