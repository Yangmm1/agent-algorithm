interface Props {
  formula?: string;
  dataFlow?: string[];
  compare?: { left: string; right: string; leftLabel?: string; rightLabel?: string };
  /** 嵌在步骤说明区：扁平样式 */
  embedded?: boolean;
  /** 嵌在可视化组件内：保留原有边框与配色 */
  inViz?: boolean;
}

export function VizExtras({ formula, dataFlow, compare, embedded = false, inViz = false }: Props) {
  if (!formula && !dataFlow?.length && !compare) return null;

  const useVizStyle = inViz || (!embedded && !inViz);

  return (
    <div
      className={
        inViz
          ? "mt-2 space-y-2 border-t border-slate-200 pt-2 dark:border-zinc-700"
          : embedded
            ? "space-y-2"
            : "mt-4 space-y-3 border-t border-slate-200 pt-3 dark:border-zinc-700"
      }
    >
      {formula && (
        <div
          className={
            useVizStyle
              ? "rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-center font-mono text-[11px] leading-relaxed text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200"
              : "text-center font-mono text-[11px] leading-relaxed text-indigo-900 dark:text-indigo-200"
          }
        >
          {formula}
        </div>
      )}

      {dataFlow && dataFlow.length > 0 && (
        <div
          className={
            useVizStyle
              ? "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800/80"
              : ""
          }
        >
          <p className="mb-2 text-[10px] font-bold uppercase text-slate-500 dark:text-zinc-400">
            数据流转
          </p>
          <ol className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
            {dataFlow.map((item, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{i + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {compare && (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-center text-[11px] dark:border-rose-800 dark:bg-rose-950/50">
            <p className="font-bold text-rose-800 dark:text-rose-300">
              {compare.leftLabel ?? "GRPO (token)"}
            </p>
            <p className="mt-1 font-mono text-rose-900 dark:text-rose-200">{compare.left}</p>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-center text-[11px] dark:border-emerald-800 dark:bg-emerald-950/50">
            <p className="font-bold text-emerald-800 dark:text-emerald-300">
              {compare.rightLabel ?? "GSPO (sequence)"}
            </p>
            <p className="mt-1 font-mono text-emerald-900 dark:text-emerald-200">{compare.right}</p>
          </div>
        </div>
      )}
    </div>
  );
}
