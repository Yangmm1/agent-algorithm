import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

interface Props {
  children: ReactNode;
  className?: string;
  viewportClassName?: string;
  contentRef?: RefObject<HTMLDivElement | null>;
  onViewportScroll?: (scrollTop: number) => void;
}

/** 纵向在内容区滚动，横向滚动条固定在组件最底部 */
export function CodeScrollContainer({
  children,
  className = "",
  viewportClassName = "",
  contentRef: externalContentRef,
  onViewportScroll,
}: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const hBarRef = useRef<HTMLDivElement>(null);
  const internalContentRef = useRef<HTMLDivElement>(null);
  const contentRef = externalContentRef ?? internalContentRef;
  const [scrollLeft, setScrollLeft] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [showHBar, setShowHBar] = useState(false);
  const syncing = useRef(false);

  const measure = useCallback(() => {
    const el = contentRef.current;
    const vp = viewportRef.current;
    if (!el || !vp) return;
    const width = Math.max(el.scrollWidth, vp.clientWidth);
    setContentWidth(width);
    setShowHBar(el.scrollWidth > vp.clientWidth + 1);
  }, [contentRef]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    const el = contentRef.current;
    const vp = viewportRef.current;
    if (el) ro.observe(el);
    if (vp) ro.observe(vp);
    return () => ro.disconnect();
  }, [measure, children]);

  const onHBarScroll = () => {
    if (syncing.current) return;
    const bar = hBarRef.current;
    if (!bar) return;
    syncing.current = true;
    setScrollLeft(bar.scrollLeft);
    requestAnimationFrame(() => {
      syncing.current = false;
    });
  };

  useEffect(() => {
    const bar = hBarRef.current;
    if (!bar || syncing.current) return;
    if (Math.abs(bar.scrollLeft - scrollLeft) > 1) {
      syncing.current = true;
      bar.scrollLeft = scrollLeft;
      requestAnimationFrame(() => {
        syncing.current = false;
      });
    }
  }, [scrollLeft]);

  return (
    <div className={`flex min-h-0 flex-1 flex-col overflow-hidden ${className}`}>
      <div
        ref={viewportRef}
        className={`min-h-0 flex-1 overflow-y-auto overflow-x-hidden ${viewportClassName}`}
        onScroll={() => onViewportScroll?.(viewportRef.current?.scrollTop ?? 0)}
      >
        <div
          ref={contentRef as RefObject<HTMLDivElement>}
          className="inline-block min-w-full w-max"
          style={{ transform: `translateX(-${scrollLeft}px)` }}
        >
          {children}
        </div>
      </div>
      <div
        ref={hBarRef}
        className={`shrink-0 overflow-x-auto overflow-y-hidden border-t border-slate-200 bg-slate-100 dark:border-zinc-700 dark:bg-zinc-900 ${
          showHBar ? "h-3" : "h-3 opacity-40"
        }`}
        onScroll={onHBarScroll}
        aria-label="代码横向滚动"
      >
        <div style={{ width: contentWidth, height: 1 }} />
      </div>
    </div>
  );
}
