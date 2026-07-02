import { useEffect, useState } from "react";
import type { AlgorithmMeta, StepEvent } from "../../types";

interface Props {
  algorithm: AlgorithmMeta;
  step: StepEvent | null;
  code: string;
  onChange: (code: string) => void;
  parseError?: string | null;
}

function highlightLine(step: StepEvent | null, lineMap: Record<string, number>): number | undefined {
  if (!step) return undefined;
  return lineMap[step.action] ?? lineMap.compare ?? lineMap.pointer;
}

export function EditableCodePanel({
  algorithm,
  step,
  code,
  onChange,
  parseError = null,
}: Props) {
  const [activeLine, setActiveLine] = useState<number | undefined>();

  useEffect(() => {
    setActiveLine(highlightLine(step, algorithm.code_line_map));
  }, [step, algorithm.code_line_map]);

  return (
    <div className="rounded-xl border-2 border-emerald-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">Python 代码（可编辑）</h3>
        <span className="text-xs text-emerald-600">修改后约 0.6s 自动运行</span>
      </div>

      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className="h-64 w-full resize-y rounded-lg border border-slate-300 bg-slate-900 p-3 font-mono text-sm leading-relaxed text-emerald-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        style={{
          tabSize: 4,
        }}
      />

      {parseError && (
        <p className="mt-2 text-sm text-rose-600">{parseError}</p>
      )}

      {activeLine && !parseError && (
        <p className="mt-2 text-xs text-amber-700">
          当前步骤对应参考代码约第 {activeLine} 行（内置引擎执行，非直接运行下方代码）
        </p>
      )}

      <p className="mt-2 text-xs text-slate-500">
        练习模式通过修改顶部的 <code className="rounded bg-slate-100 px-1">arr = [...]</code>{" "}
        触发重新可视化；算法逻辑由后端内置步骤引擎保证安全。
      </p>
    </div>
  );
}
