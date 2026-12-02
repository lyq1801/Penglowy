import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

const ICONS = ["🐟", "❤️", "🐧", "🪙", "🌸", "🍰", "🍓", "🧋", "⭐", "🍩"];

const LEVELS = [
  { id: "easy", label: "Easy · 6 pairs", pairs: 6, cols: "grid-cols-3 sm:grid-cols-4" },
  { id: "medium", label: "Medium · 8 pairs", pairs: 8, cols: "grid-cols-4" },
  { id: "hard", label: "Hard · 10 pairs", pairs: 10, cols: "grid-cols-4 sm:grid-cols-5" },
];

function buildDeck(pairs) {
  const chosen = ICONS.slice(0, pairs);
  return [...chosen, ...chosen]
    .map((icon, index) => ({ key: `${icon}-${index}`, icon }))
    .sort(() => Math.random() - 0.5);
}

export function MemoryMatchGame({ onEnd }) {
  const [level, setLevel] = useState(LEVELS[0]);
  const [deck, setDeck] = useState(() => buildDeck(6));
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const finished = useRef(false);

  useEffect(() => {
    if (done) return undefined;
    const id = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(id);
  }, [done, deck]);

  useEffect(() => {
    if (finished.current || deck.length === 0 || matched.length !== deck.length) return;
    finished.current = true;
    setDone(true);
    onEnd?.(Math.max(0, Math.min(100, 100 - moves * 3 - seconds)));
  }, [matched, deck, moves, seconds, done, onEnd]);

  const reset = (nextLevel = level) => {
    finished.current = false;
    setLevel(nextLevel);
    setDeck(buildDeck(nextLevel.pairs));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setSeconds(0);
    setDone(false);
    finished.current = false;
  };

  const flip = (index) => {
    if (done || flipped.includes(index) || matched.includes(index) || flipped.length === 2) return;
    const next = [...flipped, index];
    setFlipped(next);
    if (next.length < 2) return;

    setMoves((value) => value + 1);
    const [first, second] = next;
    if (deck[first].icon === deck[second].icon) {
      setMatched((prev) => [...prev, first, second]);
      setFlipped([]);
    } else {
      setTimeout(() => setFlipped([]), 750);
    }
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {LEVELS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => reset(option)}
            aria-pressed={level.id === option.id}
            className={`min-h-11 rounded-full px-3 text-xs font-bold ${
              level.id === option.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            {option.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => reset()}
          className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-muted-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Restart
        </button>
      </div>

      <div className="mb-2 flex items-center justify-between text-sm font-bold">
        <span className="tabular">{moves} moves</span>
        <span className="tabular">
          {matched.length / 2} / {deck.length / 2} pairs
        </span>
        <span className="tabular">{seconds}s</span>
      </div>

      <div className={`grid gap-2 ${level.cols}`}>
        {deck.map((card, index) => {
          const shown = flipped.includes(index) || matched.includes(index);
          const isMatched = matched.includes(index);
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => flip(index)}
              aria-label={shown ? `Card ${card.icon}` : "Face down card"}
              className={`flex aspect-square items-center justify-center rounded-2xl border text-2xl transition-colors sm:text-3xl ${
                shown
                  ? isMatched
                    ? "border-brand-mint bg-brand-mint/70"
                    : "border-border bg-card"
                  : "border-border bg-gradient-to-br from-brand-lavender/80 to-brand-pink/60"
              }`}
            >
              {shown ? card.icon : "🐾"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default MemoryMatchGame;