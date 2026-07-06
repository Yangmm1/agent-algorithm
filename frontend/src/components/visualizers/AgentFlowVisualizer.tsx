import type { StepEvent } from "../../types";
import { A2AChatScene } from "./agentViz/A2AChatScene";
import { AsyncWorkersScene } from "./agentViz/AsyncWorkersScene";
import { DirectRewardScene } from "./agentViz/DirectRewardScene";
import { GroupCompareScene } from "./agentViz/GroupCompareScene";
import { MultiAgentRLScene } from "./agentViz/MultiAgentRLScene";
import { PPOScene } from "./agentViz/PPOScene";
import { PreferenceScene } from "./agentViz/PreferenceScene";
import { RLTriangleScene } from "./agentViz/RLTriangleScene";
import { parseFlowData } from "./agentViz/types";
import { VizExtras } from "./agentViz/VizExtras";
function SceneRouter({ viz, compact = false }: { viz: Record<string, unknown>; compact?: boolean }) {
  const type = String(viz.type ?? "");

  switch (type) {
    case "a2a_chat":
      return <A2AChatScene viz={viz} compact={compact} />;
    case "multi_agent_rl":
      return <MultiAgentRLScene viz={viz} />;
    case "rl_triangle":
      return <RLTriangleScene viz={viz} />;
    case "async_workers":
      return <AsyncWorkersScene viz={viz} />;
    case "group_compare":
      return <GroupCompareScene viz={viz} />;
    case "ppo":
      return <PPOScene viz={viz} />;
    case "preference":
      return <PreferenceScene viz={viz} />;
    case "direct_reward":
      return <DirectRewardScene viz={viz} />;
    default:
      return (
        <div className="flex h-48 items-center justify-center text-sm text-slate-500 dark:text-zinc-400">
          暂无场景数据
        </div>
      );
  }
}

export function AgentFlowVisualizer({
  step,
  loading = false,
  compact = false,
  embedded = false,
}: {
  step: StepEvent | null;
  loading?: boolean;
  compact?: boolean;
  embedded?: boolean;
}) {
  const flow = parseFlowData(step);

  if (!flow?.viz?.type) {
    return (
      <div
        className={`flex h-full items-center justify-center text-sm text-slate-500 dark:text-zinc-400 ${
          embedded
            ? ""
            : "rounded-xl border border-dashed border-slate-300 bg-white dark:border-zinc-600 dark:bg-zinc-900"
        }`}
      >
        {loading ? "正在加载演示..." : "演示准备中..."}
      </div>
    );
  }

  const viz = flow.viz as Record<string, unknown>;

  return (
    <div
      className={`flex min-h-0 flex-col ${
        embedded ? "h-auto min-h-full" : "h-full overflow-hidden"
      } ${
        embedded
          ? ""
          : `rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900 ${
              compact ? "p-2" : "p-5"
            }`
      }`}
    >
      <div className={`flex shrink-0 flex-wrap items-center gap-2 ${compact ? "mb-1.5" : "mb-3"}`}>
        {flow.panel && (
          <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
            {flow.panel}
          </span>
        )}
        {viz.caption != null && viz.caption !== "" && (
          <span className="text-sm font-medium text-slate-700 dark:text-zinc-300">{String(viz.caption)}</span>
        )}
      </div>

      <div
        className={`min-h-0 flex-1 ${embedded ? "px-0.5 pb-1" : ""} ${!embedded && (compact ? "overflow-y-auto p-2" : "overflow-auto p-4")}`}
      >
        <SceneRouter viz={viz} compact={compact || embedded} />
        <VizExtras
          inViz={embedded || compact}
          formula={viz.formula as string | undefined}
          dataFlow={viz.data_flow as string[] | undefined}
          compare={
            viz.compare_ratio as
              | { left: string; right: string; leftLabel?: string; rightLabel?: string }
              | undefined
          }
        />
      </div>

      {flow.metrics && Object.keys(flow.metrics).length > 0 && (
        <div
          className={`flex shrink-0 flex-wrap gap-2 border-t border-slate-200 dark:border-zinc-700 ${
            compact ? "mt-1 gap-1 pt-1" : "mt-4 gap-2 pt-3"
          }`}
        >
          {Object.entries(flow.metrics).map(([key, value]) => (
            <span
              key={key}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {key}: {String(value)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
