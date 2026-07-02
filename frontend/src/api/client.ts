import type { AlgorithmMeta, RunResponse } from "../types";

const BASE = "";

export async function fetchAlgorithms(): Promise<AlgorithmMeta[]> {
  const res = await fetch(`${BASE}/api/algorithms`);
  if (!res.ok) {
    throw new Error("获取算法列表失败");
  }
  return res.json();
}

export async function fetchAlgorithm(id: string): Promise<AlgorithmMeta> {
  const res = await fetch(`${BASE}/api/algorithms/${id}`);
  if (!res.ok) {
    throw new Error("获取算法详情失败");
  }
  return res.json();
}

export async function runAlgorithm(
  algorithmId: string,
  input: Record<string, unknown>,
  options: Record<string, unknown> = {},
): Promise<RunResponse> {
  const res = await fetch(`${BASE}/api/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      algorithm_id: algorithmId,
      input,
      options,
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? "运行算法失败");
  }

  return res.json();
}
