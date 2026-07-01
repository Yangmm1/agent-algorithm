interface Props {
  onRun: () => void;
  loading?: boolean;
  error?: string | null;
  description?: string;
}

export function AgentInputPanel({
  onRun,
  loading = false,
  error = null,
  description = "本算法为概念演示，点击运行查看逐步流程讲解。",
}: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="mb-4 text-sm text-slate-600">{description}</p>
      <button
        type="button"
        onClick={onRun}
        disabled={loading}
        className="rounded-lg bg-emerald-600 px-6 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {loading ? "运行中..." : "运行演示"}
      </button>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
    </div>
  );
}
