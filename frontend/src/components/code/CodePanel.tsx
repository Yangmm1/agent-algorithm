import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import type { AlgorithmMeta, StepEvent } from "../../types";

interface Props {
  algorithm: AlgorithmMeta;
  step: StepEvent | null;
}

function highlightLine(step: StepEvent | null, lineMap: Record<string, number>): number | undefined {
  if (!step) return undefined;
  return lineMap[step.action] ?? lineMap.compare ?? lineMap.pointer;
}

export function CodePanel({ algorithm, step }: Props) {
  const activeLine = highlightLine(step, algorithm.code_line_map);
  const lines = algorithm.code_python.split("\n");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">Python 实现</h3>
      <div className="overflow-auto rounded-lg border">
        <SyntaxHighlighter
          language="python"
          style={oneLight}
          customStyle={{ margin: 0, fontSize: "0.85rem", background: "#fafafa" }}
          showLineNumbers
          wrapLines
          lineProps={(lineNumber) => {
            const isActive = activeLine === lineNumber;
            return {
              style: {
                display: "block",
                backgroundColor: isActive ? "#fef3c7" : "transparent",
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
