export interface ParsedCodeInput {
  array: number[];
  target?: number;
}

export type CodePanelMode = "teach" | "practice";

export function buildEditableCode(
  codePython: string,
  array: number[],
  target?: number,
  needsTarget = false,
  mode: CodePanelMode = "practice",
): string {
  const hint =
    mode === "teach"
      ? "# 教学：修改下方算法代码，运行后将逐步执行你的实现"
      : "# 练习：修改 arr 后自动重新运行";
  const header = needsTarget
    ? `${hint}\narr = [${array.join(", ")}]\ntarget = ${target ?? 5}\n\n`
    : `${hint}\narr = [${array.join(", ")}]\n\n`;
  return header + codePython;
}

export function stripCodeHeader(code: string): string {
  const lines = code.split("\n");
  let bodyStart = 0;
  for (let i = 0; i < lines.length; i++) {
    const stripped = lines[i].trim();
    if (!stripped || stripped.startsWith("#") || /^(arr|array|target)\s*=/i.test(stripped)) {
      bodyStart = i + 1;
      continue;
    }
    break;
  }
  while (bodyStart < lines.length && lines[bodyStart].trim() === "") {
    bodyStart += 1;
  }
  return lines.slice(bodyStart).join("\n");
}

export function updateCodeHeader(
  code: string,
  array: number[],
  target?: number,
  needsTarget = false,
  mode: CodePanelMode = "practice",
): string {
  const body = stripCodeHeader(code);
  return buildEditableCode(body, array, target, needsTarget, mode);
}
/** @deprecated 使用 buildEditableCode */
export function buildPracticeCode(
  codePython: string,
  array: number[],
  target?: number,
  needsTarget = false,
): string {
  return buildEditableCode(codePython, array, target, needsTarget, "practice");
}

export function updateArrayInCode(code: string, array: number[]): string {
  const replaced = code.replace(
    /(arr|array)\s*=\s*\[[^\]]*\]/i,
    `arr = [${array.join(", ")}]`,
  );
  return replaced === code ? code : replaced;
}

export function updateTargetInCode(code: string, target: number): string {
  if (/target\s*=\s*-?\d+/i.test(code)) {
    return code.replace(/target\s*=\s*-?\d+/i, `target = ${target}`);
  }
  return code;
}

export function parseCodeInput(code: string, needsTarget: boolean): ParsedCodeInput {
  const arrMatch = code.match(/(?:arr|array)\s*=\s*\[([^\]]*)\]/i);
  if (!arrMatch) {
    throw new Error("请在代码顶部保留 arr = [1, 2, 3] 格式的输入");
  }

  const parts = arrMatch[1]
    .split(/[,，\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length < 2 || parts.length > 20) {
    throw new Error("数组长度须在 2–20 之间");
  }

  const array = parts.map((part, index) => {
    const value = Number(part);
    if (!Number.isInteger(value)) {
      throw new Error(`arr[${index}] 必须是整数`);
    }
    return value;
  });

  let target: number | undefined;
  if (needsTarget) {
    const targetMatch = code.match(/target\s*=\s*(-?\d+)/i);
    if (!targetMatch) {
      throw new Error("二分查找请在代码中保留 target = 数字");
    }
    target = Number(targetMatch[1]);
    if (!Number.isInteger(target)) {
      throw new Error("target 必须是整数");
    }
  }

  return { array, target };
}
