export interface ParsedCodeInput {
  array: number[];
  target?: number;
}

export function buildPracticeCode(
  codePython: string,
  array: number[],
  target?: number,
  needsTarget = false,
): string {
  const header = needsTarget
    ? `# 练习：修改 arr / target 后自动重新运行\narr = [${array.join(", ")}]\ntarget = ${target ?? 5}\n\n`
    : `# 练习：修改 arr 后自动重新运行\narr = [${array.join(", ")}]\n\n`;
  return header + codePython;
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
