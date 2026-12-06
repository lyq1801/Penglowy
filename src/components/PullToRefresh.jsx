import { Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const THRESHOLD = 64;

// Native-style pull-to-refresh for the mobile scroll area. The indicator only
// appears past a short pull and the gesture only starts at the very top of the page.
export function PullToRefresh({ onRefresh, disabled, children }) {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const startY = useRef(null);
  const pullRef = useRef(0);

  const setPullValue = (value) => {
    pullRef.current = value;
    setPull(value);
  };

  const onTouchStart = (event) => {
    if (disabled || busy || window.scrollY > 0) return;
    startY.current = event.touches[0].clientY;
  };

  const onTouchMove = (event) => {
    if (startY.current == null) return;
    const delta = event.touches[0].clientY - startY.current;
    if (delta <= 0) {
      setPullValue(0);
      return;
    }
    setPullValue(Math.min(delta * 0.45, 88));
  };

  const onTouchEnd = async () => {
    if (startY.current == null) return;
    startY.current = null;
    if (pullRef.current < THRESHOLD * 0.8) {
      setPullValue(0);
      return;
    }
    setBusy(true);
    setPullValue(THRESHOLD);
    try {
      await onRefresh?.();
    } finally {
      setBusy(false);
      setPullValue(0);
    }
  };

  const visible = busy || pull > 6;

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}>
      <div
        aria-hidden={!visible}
        className={cn(
          "pointer-events-none sticky top-1 z-10 flex justify-center transition-opacity lg:hidden",
          visible ? "opacity-100" : "opacity-0",
        )}
      >
        <div
          className="mb-1 inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-3 text-xs font-semibold text-muted-foreground shadow-sm"
          style={{ transform: `translateY(${Math.min(pull, 40)}px)` }}
        >
          <Loader2 className={cn("h-4 w-4", busy && "animate-spin")} aria-hidden="true" />
          {busy ? "Refreshing…" : pull >= THRESHOLD * 0.8 ? "Release to refresh" : "Pull to refresh"}
        </div>
      </div>
      {children}
    </div>
  );
}

export default PullToRefresh;