import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useThemeStore } from "../../stores/themeStore";
import type { AlgorithmMeta, StepEvent } from "../../types";

interface Props {
  algorithm: AlgorithmMeta;
  step: StepEvent | null;
  code: string;
  onChange: (code: string) => void;
  parseError?: string | null;
  mode?: "teach" | "practice";
  compact?: boolean;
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

const CODE_FONT_COMPACT: CSSProperties = {
  fontSize: "0.7rem",
  lineHeight: "1.45",
  padding: "6px 8px",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
};

const CODE_FONT: CSSProperties = {
  fontSize: "0.8rem",
  lineHeight: "1.55",
  padding: "10px 12px",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
};

export function EditableCodePanel({
  algorithm,
  step,
  code,
  onChange,
  parseError = null,
  mode = "practice",
  compact = false,
}: Props) {
  const [activeLine, setActiveLine] = useState<number | undefined>();
  const highlightRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isTeach = mode === "teach";
  const isDark = useThemeStore((s) => s.theme) === "dark";
  const syntaxStyle = isDark ? oneDark : oneLight;
  const activeLineBg = isDark ? "#422006" : "#fef3c7";

  useEffect(() => {
    setActiveLine(highlightLine(step, algorithm.code_line_map));
  }, [step, algorithm.code_line_map]);

  const syncScroll = () => {
    const ta = textareaRef.current;
    const hl = highlightRef.current;
    if (ta && hl) {
      hl.scrollTop = ta.scrollTop;
      hl.scrollLeft = ta.scrollLeft;
    }
  };

  const borderAccent = isTeach
    ? "border-indigo-200 dark:border-indigo-800"
    : "border-emerald-200 dark:border-emerald-800";

  const codeFont = compact ? CODE_FONT_COMPACT : CODE_FONT;

  return (
    <div
      className={`flex h-full min-h-0 flex-col rounded-xl border bg-white shadow-sm dark:bg-zinc-900 ${
        compact ? "p-2" : "p-4"
      } ${borderAccent}`}
    >
      <div className={`flex shrink-0 items-center justify-between ${compact ? "mb-1" : "mb-2"}`}>
        <h3
          className={`font-semibold text-slate-700 dark:text-zinc-200 ${compact ? "text-xs" : "text-sm"}`}
        >
          Python 代码（可编辑）
        </h3>
        {!compact && (
          <span
            className={`text-xs ${isTeach ? "text-indigo-600 dark:text-indigo-400" : "text-emerald-600 dark:text-emerald-400"}`}
          >
            {isTeach ? "修改后约 0.6s 自动执行" : "修改后约 0.6s 自动运行"}
          </span>
        )}
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-zinc-700 dark:bg-zinc-950">
        <div
          ref={highlightRef}
          className="pointer-events-none absolute inset-0 overflow-auto"
          aria-hidden
        >
          <SyntaxHighlighter
            language="python"
            style={syntaxStyle}
            customStyle={{
              margin: 0,
              background: "transparent",
              ...codeFont,
            }}
            wrapLongLines
            showLineNumbers
            lineNumberStyle={{
              minWidth: "2em",
              paddingRight: "0.75em",
              color: isDark ? "#71717a" : "#94a3b8",
            }}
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
            {code.endsWith("\n") ? code : `${code}\n`}
          </SyntaxHighlighter>
        </div>
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          spellCheck={false}
          className="absolute inset-0 resize-none overflow-auto bg-transparent font-mono text-transparent caret-slate-800 selection:bg-indigo-200/40 focus:outline-none dark:caret-zinc-100 dark:selection:bg-indigo-900/50"
          style={{
            ...codeFont,
            paddingLeft: compact ? "2.75rem" : "3.25rem",
          }}
        />
      </div>

      {parseError && (
        <p
          className={`shrink-0 text-rose-600 dark:text-rose-400 ${compact ? "mt-1 text-xs" : "mt-2 text-sm"}`}
        >
          {parseError}
        </p>
      )}

      {activeLine && !parseError && !compact && (
        <p className="mt-1.5 shrink-0 text-xs text-amber-700 dark:text-amber-400">
          当前步骤对应代码第 {activeLine} 行
          {isTeach ? "（来自你的代码实际执行）" : "（内置引擎映射）"}
        </p>
      )}
    </div>
  );
}
