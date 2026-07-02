import type { AlgorithmReference } from "../../types";

const TYPE_LABEL: Record<AlgorithmReference["type"], string> = {
  paper: "论文",
  textbook: "教材",
  documentation: "文档",
  tutorial: "教程",
};

interface Props {
  references: AlgorithmReference[];
  disclaimer?: string | null;
  lastReviewed?: string | null;
}

export function ReferencesPanel({ references, disclaimer, lastReviewed }: Props) {
  if (references.length === 0 && !disclaimer) return null;

  return (
    <section className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-medium text-slate-800">参考资料</h2>
        {lastReviewed && (
          <span className="text-xs text-slate-500">审核日期 {lastReviewed}</span>
        )}
      </div>

      {disclaimer && (
        <p className="mt-2 text-xs leading-relaxed text-amber-800">{disclaimer}</p>
      )}

      {references.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {references.map((ref, index) => (
            <li key={`${ref.url}-${index}`}>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                title={buildReferenceTitle(ref)}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-50"
              >
                <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                  {TYPE_LABEL[ref.type]}
                </span>
                <span className="truncate">{ref.title}</span>
                <span aria-hidden className="shrink-0 text-slate-400">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function buildReferenceTitle(ref: AlgorithmReference): string {
  const parts = [ref.title];
  if (ref.authors) parts.push(ref.authors);
  if (ref.year) parts.push(String(ref.year));
  if (ref.locator) parts.push(ref.locator);
  if (ref.doi) parts.push(`DOI: ${ref.doi}`);
  return parts.join(" · ");
}
