export interface FlowViz {
  type?: string;
  caption?: string;
  [key: string]: unknown;
}

export interface FlowData {
  panel?: string;
  viz?: FlowViz;
  metrics?: Record<string, unknown>;
}

export function parseFlowData(step: { meta?: Record<string, unknown> } | null): FlowData | null {
  if (!step?.meta?.flow) return null;
  return step.meta.flow as FlowData;
}
