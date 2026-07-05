interface Props {
  viz: Record<string, unknown>;
}

export function DirectRewardScene({ viz }: Props) {
  const prompt = String(viz.prompt ?? "");
  const output = viz.output as string | null;
  const reward = viz.reward as number | null | undefined;
  const rewardLabel = viz.reward_label as string | undefined;
  const phase = String(viz.phase ?? "");
  const cases = viz.cases as
    | { label: string; length: number; grpo_r: number; drpo_r: number }[]
    | undefined;

  if (phase === "intro" && cases) {
    return (
      <div className="space-y-4">
        <p className="text-center text-sm font-medium text-slate-800 dark:text-zinc-200">{prompt}</p>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
          <table className="w-full min-w-[420px] text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400">
              <tr>
                <th className="px-3 py-2">情况</th>
                <th className="px-3 py-2">长度</th>
                <th className="px-3 py-2">GRPO 奖励</th>
                <th className="px-3 py-2">DRPO 奖励</th>
              </tr>
            </thead>
            <tbody className="text-slate-800 dark:text-zinc-200">
              {cases.map((c) => (
                <tr key={c.label} className="border-t border-slate-100 dark:border-zinc-700">
                  <td className="px-3 py-2 font-medium">{c.label}</td>
                  <td className="px-3 py-2">{c.length} tokens</td>
                  <td className="px-3 py-2 text-rose-600 dark:text-rose-400">{c.grpo_r}</td>
                  <td className="px-3 py-2 font-bold text-emerald-700 dark:text-emerald-400">
                    {c.drpo_r}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-center text-xs text-indigo-700 dark:text-indigo-300">
          DRPO 解耦：答对不罚长度，答错才罚冗长
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800/80">
        <span className="text-xs text-slate-500 dark:text-zinc-400">Prompt：</span>
        <p className="font-medium text-slate-800 dark:text-zinc-200">{prompt}</p>
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <FlowBox emoji="❓" title="输入" content={prompt} active={phase === "intro"} />
        <Arrow active={!!output || phase === "update"} />
        <FlowBox
          emoji="🤖"
          title="模型输出"
          content={output ?? "等待生成..."}
          active={!!output}
        />
        <Arrow active={reward != null} />
        <FlowBox
          emoji="⭐"
          title="DRPO 奖励 R"
          content={
            reward != null
              ? `${reward}${rewardLabel ? `\n${rewardLabel}` : ""}`
              : phase === "update"
                ? output ?? "组内 4 条回答"
                : "等待评分..."
          }
          active={reward != null || phase === "update"}
          highlight={reward != null && reward > 0}
        />
      </div>

      {phase === "score_wrong" && reward != null && reward < 0 && (
        <p className="text-center text-xs text-rose-700 dark:text-rose-400">
          答错 {Math.abs(reward).toFixed(2)} 分来自长度惩罚 + 零分
        </p>
      )}
    </div>
  );
}

function FlowBox({
  emoji,
  title,
  content,
  active,
  highlight,
}: {
  emoji: string;
  title: string;
  content: string;
  active?: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      className={`w-full max-w-[200px] rounded-2xl border-2 p-4 text-center transition-all sm:w-44 ${
        active
          ? highlight
            ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200 dark:border-emerald-600 dark:bg-emerald-950/50 dark:ring-emerald-900"
            : "border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200 dark:border-indigo-600 dark:bg-indigo-950/50 dark:ring-indigo-900"
          : "border-dashed border-slate-300 bg-slate-50 opacity-60 dark:border-zinc-600 dark:bg-zinc-800/80"
      }`}
    >
      <p className="text-2xl">{emoji}</p>
      <p className="mt-1 text-xs font-bold text-slate-700 dark:text-zinc-300">{title}</p>
      <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
        {content}
      </p>
    </div>
  );
}

function Arrow({ active }: { active?: boolean }) {
  return (
    <span className={`text-2xl ${active ? "text-amber-500 dark:text-amber-400" : "text-slate-300 dark:text-zinc-600"}`}>
      →
    </span>
  );
}
