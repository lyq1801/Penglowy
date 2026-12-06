import { useCallback, useEffect, useRef, useState } from "react";
import { Penguin } from "@/components/Penguin";
import { cn } from "@/lib/utils";

const INGREDIENTS = [
  { id: "croissant", emoji: "🥐", label: "Croissant" },
  { id: "cheese", emoji: "🧀", label: "Cheese" },
  { id: "tomato", emoji: "🍅", label: "Tomato" },
  { id: "berry", emoji: "🍓", label: "Berry" },
  { id: "cake", emoji: "🍰", label: "Cake" },
  { id: "tea", emoji: "🍵", label: "Tea" },
];
const ORDERS = 6;
const emojiOf = (id) => INGREDIENTS.find((item) => item.id === id)?.emoji || "🍽️";

// Memory cooking: Pip reads an order one ingredient at a time, then the player
// serves it back in the same order. Each order is one item longer than the last.
export function PenguinCafeGame({ outfit = [], variant = "classic", stage = "baby", onEnd }) {
  const [order, setOrder] = useState(1);
  const [sequence, setSequence] = useState([]);
  const [step, setStep] = useState(0);
  const [showing, setShowing] = useState(true);
  const [litIndex, setLitIndex] = useState(-1);
  const [flashId, setFlashId] = useState(null);
  const [status, setStatus] = useState("Watch Pip read out the order");

  const timers = useRef([]);
  const finished = useRef(false);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  const stopTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const finish = useCallback(
    (score) => {
      if (finished.current) return;
      finished.current = true;
      stopTimers();
      onEndRef.current?.(score);
    },
    [stopTimers],
  );

  const playOrder = useCallback(
    (round) => {
      const next = Array.from(
        { length: round + 1 },
        () => INGREDIENTS[Math.floor(Math.random() * INGREDIENTS.length)].id,
      );
      setSequence(next);
      setStep(0);
      setShowing(true);
      setLitIndex(-1);
      setStatus("Watch Pip read out the order");
      stopTimers();

      let at = 550;
      next.forEach((_, index) => {
        timers.current.push(setTimeout(() => setLitIndex(index), at));
        timers.current.push(setTimeout(() => setLitIndex(-1), at + 420));
        at += 560;
      });
      timers.current.push(
        setTimeout(() => {
          setShowing(false);
          setStatus("Your turn: tap the ingredients in the same order");
        }, at + 150),
      );
    },
    [stopTimers],
  );

  useEffect(() => {
    playOrder(1);
    return stopTimers;
  }, [playOrder, stopTimers]);

  const tap = (id) => {
    if (showing || finished.current) return;

    setFlashId(id);
    timers.current.push(setTimeout(() => setFlashId(null), 200));

    if (id !== sequence[step]) {
      setStatus("That was not the order. The shift is over!");
      finish((order - 1) * 10);
      return;
    }
    if (step + 1 < sequence.length) {
      setStep(step + 1);
      return;
    }
    if (order >= ORDERS) {
      setStatus("Every order served. Pip is beaming!");
      finish(ORDERS * 10);
      return;
    }

    const nextOrder = order + 1;
    setStatus(`Order ${order} served!`);
    setOrder(nextOrder);
    setShowing(true);
    timers.current.push(setTimeout(() => playOrder(nextOrder), 800));
  };

  return (
    <div className="select-none">
      <div className="mb-2 flex items-center justify-between text-sm font-bold">
        <span>
          Order {order}/{ORDERS}
        </span>
        <span className="text-xs font-semibold text-muted-foreground">Served: {(order - 1) * 10} pts</span>
        <span className="tabular">{sequence.length} items</span>
      </div>

      <div className="rounded-[var(--radius)] border border-border bg-gradient-to-b from-brand-peach/50 via-brand-butter/40 to-brand-pink/30 p-4">
        <div className="flex items-start gap-3">
          <Penguin outfit={outfit} variant={variant} stage={stage} className="h-20 w-20 shrink-0" title="Pip at the café counter" />
          <div className="min-w-0 flex-1 rounded-2xl bg-card/90 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Penguin Café</p>
            <p className="mt-0.5 text-sm font-bold">{status}</p>

            {showing ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {sequence.map((id, index) => (
                  <span
                    key={`${id}-${index}`}
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl bg-muted text-lg transition-transform",
                      index === litIndex ? "scale-110 bg-brand-mint/80 ring-2 ring-primary" : "opacity-50",
                    )}
                  >
                    {emojiOf(id)}
                  </span>
                ))}
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {sequence.map((_, index) => (
                  <span
                    key={index}
                    className={cn("h-2.5 w-2.5 rounded-full", index < step ? "bg-primary" : "bg-muted")}
                  />
                ))}
                <span className="ml-1 text-xs font-semibold text-muted-foreground">
                  {step}/{sequence.length}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {INGREDIENTS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => tap(item.id)}
            disabled={showing}
            className={cn(
              "flex h-16 flex-col items-center justify-center gap-0.5 rounded-2xl border border-border bg-card text-xs font-bold transition-transform active:scale-95 disabled:opacity-40",
              flashId === item.id && "bg-brand-mint/70",
            )}
          >
            <span className="text-2xl" aria-hidden="true">
              {item.emoji}
            </span>
            {item.label}
          </button>
        ))}
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">
        Watch the order, then tap the same ingredients in the same order.
      </p>
    </div>
  );
}

export default PenguinCafeGame;