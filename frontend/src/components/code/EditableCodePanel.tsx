import { useEffect, useState } from "react";
import type { AlgorithmMeta, StepEvent } from "../../types";

interface Props {
  algorithm: AlgorithmMeta;
  step: StepEvent | null;
  code: string;
  onChange: (code: string) => void;
  parseError?: string | null;
  mode?: "teach" | "practice";
}

function highlightLine(
  step: StepEvent | null,
  lineMap: Record<string, number>,
): number | undefined {
  if (!step) return undefined;
  const fromTrace = step.meta?.code_line;
  if (typeof fromTrace === "number") {
    return fromTrace;
  }
  return lineMap[step.action] ?? lineMap.compare ?? lineMap.pointer;
}

export function EditableCodePanel({
  algorithm,
  step,
  code,
  onChange,
  parseError = null,
  mode = "practice",
}: Props) {
  const [activeLine, setActiveLine] = useState<number | undefined>();
  const isTeach = mode === "teach";
  const usesUserExecution = isTeach;

  useEffect(() => {
    setActiveLine(highlightLine(step, algorithm.code_line_map));
  }, [step, algorithm.code_line_map]);

  return (
    <div
      className={`flex h-full flex-col rounded-xl border-2 bg-white p-4 shadow-sm ${
        isTeach ? "border-indigo-200" : "border-emerald-200"
      }`}
    >
      <div className="mb-2 flex shrink-0 items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">Python 代码（可编辑）</h3>
        <span className={`text-xs ${isTeach ? "text-indigo-600" : "text-emerald-600"}`}>
          {isTeach ? "修改数组或算法后约 0.6s 自动执行" : "修改后约 0.6s 自动运行"}
        </span>
      </div>

      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className={`min-h-[12rem] w-full flex-1 resize-none rounded-lg border border-slate-300 bg-slate-900 p-3 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 ${
          isTeach
            ? "text-indigo-100 focus:border-indigo-400 focus:ring-indigo-200"
            : "text-emerald-100 focus:border-emerald-400 focus:ring-emerald-200"
        }`}
        style={{
          tabSize: 4,
        }}
      />

      {parseError && <p className="mt-2 shrink-0 text-sm text-rose-600">{parseError}</p>}

      {activeLine && !parseError && (
        <p className="mt-2 shrink-0 text-xs text-amber-700">
          当前步骤对应代码第 {activeLine} 行
          {usesUserExecution ? "（来自你的代码实际执行）" : "（内置引擎映射）"}
        </p>
      )}

      <p className="mt-2 shrink-0 text-xs text-slate-500">
        {isTeach ? (
          <>
            教学模式会<strong>直接执行</strong>下方算法函数并生成步骤；可修改{" "}
            <code className="rounded bg-slate-100 px-1">arr = [...]</code> 或算法逻辑。
          </>
        ) : (
          <>
            练习模式通过修改顶部的 <code className="rounded bg-slate-100 px-1">arr = [...]</code>{" "}
            触发重新可视化；算法逻辑由后端内置步骤引擎保证安全。
          </>
        )}
      </p>
    </div>
  );
}
