interface Props {
  formula?: string;
  dataFlow?: string[];
  compare?: { left: string; right: string; leftLabel?: string; rightLabel?: string };
}

export function VizExtras({ formula, dataFlow, compare }: Props) {
  if (!formula && !dataFlow?.length && !compare) return null;

  return (
    <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
      {formula && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-center font-mono text-[11px] leading-relaxed text-indigo-900">
          {formula}
        </div>
      )}

      {dataFlow && dataFlow.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <p className="mb-2 text-[10px] font-bold uppercase text-slate-500">数据流转</p>
          <ol className="space-y-1 text-xs text-slate-700">
            {dataFlow.map((item, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-bold text-indigo-600">{i + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {compare && (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-center text-[11px]">
            <p className="font-bold text-rose-800">{compare.leftLabel ?? "GRPO (token)"}</p>
            <p className="mt-1 font-mono text-rose-900">{compare.left}</p>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-center text-[11px]">
            <p className="font-bold text-emerald-800">{compare.rightLabel ?? "GSPO (sequence)"}</p>
            <p className="mt-1 font-mono text-emerald-900">{compare.right}</p>
          </div>
        </div>
      )}
    </div>
  );
}
