import type { StepEvent } from "../../types";
import { A2AChatScene } from "./agentViz/A2AChatScene";
import { AsyncWorkersScene } from "./agentViz/AsyncWorkersScene";
import { DirectRewardScene } from "./agentViz/DirectRewardScene";
import { GroupCompareScene } from "./agentViz/GroupCompareScene";
import { MultiAgentRLScene } from "./agentViz/MultiAgentRLScene";
import { PreferenceScene } from "./agentViz/PreferenceScene";
import { RLTriangleScene } from "./agentViz/RLTriangleScene";
import { parseFlowData } from "./agentViz/types";
import { VizExtras } from "./agentViz/VizExtras";
function SceneRouter({ viz }: { viz: Record<string, unknown> }) {
  const type = String(viz.type ?? "");

  switch (type) {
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
        <div className="flex h-48 items-center justify-center text-sm text-slate-500">
          暂无场景数据
        </div>
      );
  }
}

export function AgentFlowVisualizer({
  step,
  loading = false,
}: {
  step: StepEvent | null;
  loading?: boolean;
}) {
  const flow = parseFlowData(step);

  if (!flow?.viz?.type) {
    return (
      <div className="flex h-full min-h-80 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-slate-500">
        {loading ? "正在加载演示..." : "演示准备中..."}
      </div>
    );
  }

  const viz = flow.viz as Record<string, unknown>;

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex shrink-0 flex-wrap items-center gap-2">
        {flow.panel && (
          <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
            {flow.panel}
          </span>
        )}
        {viz.caption != null && viz.caption !== "" && (
          <span className="text-sm font-medium text-slate-700">{String(viz.caption)}</span>
        )}
      </div>

      <div className="min-h-0 flex-1 rounded-xl bg-gradient-to-b from-slate-50 to-white p-4">
        <SceneRouter viz={viz} />
        <VizExtras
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
        <div className="mt-4 flex shrink-0 flex-wrap gap-2 border-t pt-3">
          {Object.entries(flow.metrics).map(([key, value]) => (
            <span
              key={key}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
            >
              {key}: {String(value)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
