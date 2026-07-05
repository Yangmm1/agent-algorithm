import { useEffect, useRef, useState } from "react";

/** 监听元素高度变化，用于可视化区域随容器自适应缩放 */
export function useElementHeight<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;

    const update = () => setHeight(el.clientHeight);
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [enabled]);

  return { ref, height };
}
