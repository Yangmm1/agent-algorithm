import { useRef } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useThemeStore } from "../../stores/themeStore";
import type { AlgorithmMeta, StepEvent } from "../../types";
import { resolveActiveCodeLine } from "./codeHighlightUtils";
import { CodeScrollContainer } from "./CodeScrollContainer";
import { withoutCodeBackground } from "./syntaxStyleUtils";

interface Props {
  algorithm: AlgorithmMeta;
  step: StepEvent | null;
  compact?: boolean;
}

export function CodePanel({ algorithm, step, compact = false }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);
  const activeLine = resolveActiveCodeLine(step, algorithm.code_line_map);
  const lines = algorithm.code_python.split("\n");
  const isDark = useThemeStore((s) => s.theme) === "dark";
  const syntaxStyle = withoutCodeBackground(isDark ? oneDark : oneLight);
  const activeLineBg = isDark ? "#422006" : "#fef3c7";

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
      <CodeScrollContainer
        contentRef={contentRef}
        viewportClassName="[&_pre]:!bg-transparent [&_code]:!bg-transparent"
      >
        <SyntaxHighlighter
          language="python"
          style={syntaxStyle}
          customStyle={{
            margin: 0,
            fontSize: compact ? "0.8rem" : "0.9rem",
            background: "transparent",
          }}
          showLineNumbers
          wrapLines
          wrapLongLines={false}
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
      </CodeScrollContainer>
    </div>
  );
}
