import type { StepEvent } from "../../types";

/** 可编辑代码顶部注释与 arr/target 行数，用于对齐 code_line_map */
export function getCodeBodyLineOffset(code: string): number {
  const lines = code.split("\n");
  let bodyStart = 0;
  for (let i = 0; i < lines.length; i++) {
    const stripped = lines[i].trim();
    if (
      !stripped ||
      stripped.startsWith("#") ||
      /^(arr|array|target)\s*=/i.test(stripped)
    ) {
      bodyStart = i + 1;
      continue;
    }
    break;
  }
  while (bodyStart < lines.length && lines[bodyStart].trim() === "") {
    bodyStart += 1;
  }
  return bodyStart;
}

export function resolveActiveCodeLine(
  step: StepEvent | null,
  lineMap: Record<string, number>,
  displayCode?: string,
): number | undefined {
  if (!step) return undefined;

  const flow = step.meta?.flow as { code_line?: number } | undefined;
  if (typeof flow?.code_line === "number") return flow.code_line;

  const fromTrace = step.meta?.code_line;
  if (typeof fromTrace === "number") return fromTrace;

  const mapped = lineMap[step.action] ?? lineMap.compare ?? lineMap.pointer;
  if (mapped === undefined) return undefined;

  const offset = displayCode ? getCodeBodyLineOffset(displayCode) : 0;
  return mapped + offset;
}
