import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useThemeStore } from "../../stores/themeStore";
import type { AlgorithmMeta, StepEvent } from "../../types";

interface Props {
  algorithm: AlgorithmMeta;
  step: StepEvent | null;
  compact?: boolean;
}

function highlightLine(step: StepEvent | null, lineMap: Record<string, number>): number | undefined {
  if (!step) return undefined;
  const flow = step.meta?.flow as { code_line?: number } | undefined;
  if (typeof flow?.code_line === "number") return flow.code_line;
  return lineMap[step.action] ?? lineMap.compare ?? lineMap.pointer;
}

export function CodePanel({ algorithm, step, compact = false }: Props) {
  const activeLine = highlightLine(step, algorithm.code_line_map);
  const lines = algorithm.code_python.split("\n");
  const isDark = useThemeStore((s) => s.theme) === "dark";
  const syntaxStyle = isDark ? oneDark : oneLight;
  const activeLineBg = isDark ? "#422006" : "#fef3c7";
  const codeBg = isDark ? "#09090b" : "#ffffff";

  return (
    <div
      className={`flex h-full min-h-0 flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900 ${
        compact ? "p-2" : "p-4"
      }`}
    >
      <h3
        className={`shrink-0 font-semibold text-slate-700 dark:text-zinc-200 ${compact ? "mb-1 text-xs" : "mb-3 text-sm"}`}
      >
        Python 参考实现
      </h3>
      <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200 dark:border-zinc-700">
        <SyntaxHighlighter
          language="python"
          style={syntaxStyle}
          customStyle={{ margin: 0, fontSize: compact ? "0.7rem" : "0.85rem", background: codeBg }}
          showLineNumbers
          wrapLines
          lineProps={(lineNumber) => {
            const isActive = activeLine === lineNumber;
            return {
              style: {
                display: "block",
                backgroundColor: isActive ? activeLineBg : "transparent",
              },
            };
          }}
        >
          {lines.join("\n")}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
