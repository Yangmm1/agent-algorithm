export type PageMode = "teach" | "practice";

interface Props {
  mode: PageMode;
  onChange: (mode: PageMode) => void;
  practiceAvailable?: boolean;
}

export function ModeToggle({ mode, onChange, practiceAvailable = true }: Props) {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
      <button
        type="button"
        onClick={() => onChange("teach")}
        className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
          mode === "teach"
            ? "bg-white text-indigo-700 shadow-sm"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        教学模式
      </button>
      <button
        type="button"
        onClick={() => practiceAvailable && onChange("practice")}
        disabled={!practiceAvailable}
        className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
          mode === "practice"
            ? "bg-white text-emerald-700 shadow-sm"
            : "text-slate-600 hover:text-slate-900"
        } ${!practiceAvailable ? "cursor-not-allowed opacity-40" : ""}`}
      >
        练习模式
      </button>
    </div>
  );
}
