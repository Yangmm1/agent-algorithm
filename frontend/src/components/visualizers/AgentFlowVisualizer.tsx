import type { StepEvent } from "../../types";

interface FlowNode {
  id: string;
  label: string;
  sublabel?: string;
  row?: number;
  col?: number;
  state?: "active" | "idle" | "dim";
}

interface FlowEdge {
  from: string;
  to: string;
  label?: string;
  highlight?: boolean;
}

interface FlowData {
  panel?: string;
  nodes?: FlowNode[];
  edges?: FlowEdge[];
  metrics?: Record<string, unknown>;
}

function parseFlow(step: StepEvent | null): FlowData | null {
  if (!step?.meta?.flow) return null;
  return step.meta.flow as FlowData;
}

function nodeClass(state?: string): string {
  if (state === "active") return "border-indigo-500 bg-indigo-50 shadow-md ring-2 ring-indigo-200";
  if (state === "dim") return "border-slate-200 bg-slate-100 opacity-50";
  return "border-slate-300 bg-white";
}

export function AgentFlowVisualizer({ step }: { step: StepEvent | null }) {
  const flow = parseFlow(step);

  if (!flow?.nodes?.length) {
    return (
      <div className="flex h-80 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-slate-500">
        点击「运行演示」查看算法流程可视化
      </div>
    );
  }

  const rows = new Map<number, FlowNode[]>();
  for (const node of flow.nodes) {
    const row = node.row ?? 0;
    const list = rows.get(row) ?? [];
    list.push(node);
    rows.set(row, list);
  }

  const sortedRows = Array.from(rows.entries()).sort(([a], [b]) => a - b);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {flow.panel && (
        <div className="mb-4 inline-block rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
          {flow.panel}
        </div>
      )}

      <div className="space-y-6 rounded-lg bg-slate-50 p-6">
        {sortedRows.map(([row, nodes]) => (
          <div key={row} className="flex flex-wrap items-center justify-center gap-4">
            {nodes
              .sort((a, b) => (a.col ?? 0) - (b.col ?? 0))
              .map((node) => (
                <div
                  key={node.id}
                  className={`min-w-[120px] rounded-xl border-2 px-4 py-3 text-center transition-all duration-300 ${nodeClass(node.state)}`}
                >
                  <div className="text-sm font-bold text-slate-800">{node.label}</div>
                  {node.sublabel && (
                    <div className="mt-1 text-xs text-slate-500">{node.sublabel}</div>
                  )}
                </div>
              ))}
          </div>
        ))}

        {flow.edges && flow.edges.length > 0 && (
          <div className="border-t border-slate-200 pt-4">
            <p className="mb-2 text-xs font-semibold text-slate-500">数据流</p>
            <div className="flex flex-wrap gap-2">
              {flow.edges.map((edge, i) => (
                <span
                  key={i}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    edge.highlight
                      ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {edge.from} → {edge.to}
                  {edge.label ? ` (${edge.label})` : ""}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {flow.metrics && Object.keys(flow.metrics).length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
          {Object.entries(flow.metrics).map(([key, value]) => (
            <span
              key={key}
              className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800"
            >
              {key}: {String(value)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
