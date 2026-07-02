interface Props {
  viz: Record<string, unknown>;
}

export function DirectRewardScene({ viz }: Props) {
  const prompt = String(viz.prompt ?? "");
  const output = viz.output as string | null;
  const reward = viz.reward as number | null | undefined;
  const rewardLabel = viz.reward_label as string | undefined;
  const formula = viz.formula as string | undefined;
  const compare = viz.compare as { drpo: string; dpo: string } | undefined;
  const phase = String(viz.phase ?? "");

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <FlowBox emoji="❓" title="输入" content={prompt} active={phase === "intro"} />
        <Arrow active={!!output} />
        <FlowBox emoji="🤖" title="模型输出" content={output ?? "等待生成..."} active={!!output} />
        <Arrow active={reward != null} />
        <FlowBox
          emoji="⭐"
          title="奖励分数 R"
          content={
            reward != null
              ? `${reward}${rewardLabel ? `\n${rewardLabel}` : ""}`
              : "等待评分..."
          }
          active={reward != null}
          highlight
        />
      </div>

      {formula && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-center font-mono text-sm text-indigo-900">
          {formula}
        </div>
      )}

      {compare && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-center text-xs">
            <strong>DRPO</strong>
            <p className="mt-1">{compare.drpo}</p>
          </div>
          <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-center text-xs">
            <strong>DPO</strong>
            <p className="mt-1">{compare.dpo}</p>
          </div>
        </div>
      )}

      {phase === "update" && reward != null && (
        <p className="text-center text-sm text-emerald-700">
          R = {reward} 越高 → 这次回答对模型的「强化」越大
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
            ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200"
            : "border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200"
          : "border-dashed border-slate-300 bg-slate-50 opacity-60"
      }`}
    >
      <p className="text-2xl">{emoji}</p>
      <p className="mt-1 text-xs font-bold text-slate-700">{title}</p>
      <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600">{content}</p>
    </div>
  );
}

function Arrow({ active }: { active?: boolean }) {
  return (
    <span className={`text-2xl ${active ? "text-amber-500" : "text-slate-300"}`}>→</span>
  );
}
