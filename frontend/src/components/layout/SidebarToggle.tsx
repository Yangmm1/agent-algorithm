import { useState } from "react";

interface Props {
  collapsed: boolean;
  onClick: () => void;
  className?: string;
}

function SidebarLayoutIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-5 w-5"
      aria-hidden
    >
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M9 5v14" strokeLinecap="round" />
    </svg>
  );
}

export function SidebarToggle({ collapsed, onClick, className = "" }: Props) {
  const [hovered, setHovered] = useState(false);
  const label = collapsed ? "展开侧栏" : "收起侧栏";

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(false)}
        aria-label={label}
        aria-expanded={!collapsed}
        className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
      >
        <SidebarLayoutIcon />
      </button>
      {hovered && (
        <div
          role="tooltip"
          className="pointer-events-none absolute left-1/2 top-[calc(100%+6px)] z-50 -translate-x-1/2 whitespace-nowrap rounded bg-zinc-700 px-2.5 py-1.5 text-xs text-white shadow-md dark:bg-zinc-600"
        >
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-zinc-700 dark:bg-zinc-600" />
          <span className="relative">{label}</span>
        </div>
      )}
    </div>
  );
}
