import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

const LANES = [
  { key: "ArrowLeft", alt: "a", icon: ArrowLeft, tone: "bg-brand-pink/70" },
  { key: "ArrowDown", alt: "s", icon: ArrowDown, tone: "bg-brand-lavender/80" },
  { key: "ArrowUp", alt: "w", icon: ArrowUp, tone: "bg-brand-mint/80" },
  { key: "ArrowRight", alt: "d", icon: ArrowRight, tone: "bg-brand-sky/70" },
];

const PERFECT_MS = 90;
const GOOD_MS = 200;

const buildChart = ({ beat, notes, doubles }) => {
  const chart = [];
  let id = 0;
  for (let index = 0; index < notes; index += 1) {
    const time = 900 + index * beat;
    const lane = Math.floor(Math.random() * LANES.length);
    chart.push({ id: id++, lane, time });
    if (Math.random() < doubles) {
      const other = (lane + 1 + Math.floor(Math.random() * (LANES.length - 1))) % LANES.length;
      chart.push({ id: id++, lane: other, time });
    }
  }
  return chart;
};

// One rhythm round. The notes are plain CSS animations (the browser keeps them
// smooth) while the hit windows are judged against the wall clock, so a slow
// frame never shifts the beat.
export function RhythmRound({ config, onEnd }) {
  const [chart] = useState(() => buildChart(config));
  const [hits, setHits] = useState({});
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [points, setPoints] = useState(0);
  const [flash, setFlash] = useState(null);

  const hitsRef = useRef({});
  const comboRef = useRef(0);
  const pointsRef = useRef(0);
  const startRef = useRef(0);
  const doneRef = useRef(false);
  const flashTimer = useRef(null);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  const total = chart.length;
  const lastTime = chart[chart.length - 1].time;

  const judge = (lane) => {
    if (doneRef.current) return;
    const now = performance.now() - startRef.current;
    let target = null;
    let closest = Infinity;
    chart.forEach((note) => {
      if (note.lane !== lane || hitsRef.current[note.id]) return;
      const delta = Math.abs(note.time - now);
      if (delta < closest) {
        closest = delta;
        target = note;
      }
    });
    if (!target || closest > GOOD_MS) return;

    const verdict = closest <= PERFECT_MS ? "perfect" : "good";
    hitsRef.current = { ...hitsRef.current, [target.id]: verdict };
    setHits(hitsRef.current);
    comboRef.current += 1;
    pointsRef.current += verdict === "perfect" ? 100 : 60;
    setCombo(comboRef.current);
    setBest((value) => Math.max(value, comboRef.current));
    setPoints(pointsRef.current);
    setFlash(verdict === "perfect" ? "Perfect!" : "Good");
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 420);
  };

  useEffect(() => {
    if (startRef.current === 0) startRef.current = performance.now();

    const timer = setInterval(() => {
      if (doneRef.current) return;
      const now = performance.now() - startRef.current;

      const missed = chart.find((note) => !hitsRef.current[note.id] && note.time < now - GOOD_MS);
      if (missed) {
        hitsRef.current = { ...hitsRef.current, [missed.id]: "miss" };
        setHits(hitsRef.current);
        comboRef.current = 0;
        setCombo(0);
        setFlash("Miss");
        clearTimeout(flashTimer.current);
        flashTimer.current = setTimeout(() => setFlash(null), 420);
      }

      if (now > lastTime + 500) {
        doneRef.current = true;
        clearInterval(timer);
        const accuracy = Math.round((pointsRef.current / (chart.length * 100)) * 100);
        onEndRef.current?.(Math.max(0, Math.min(100, accuracy)));
      }
    }, 90);

    return () => {
      clearInterval(timer);
      clearTimeout(flashTimer.current);
    };
  }, [chart, lastTime]);

  useEffect(() => {
    const keys = {};
    LANES.forEach((lane, index) => {
      keys[lane.key] = index;
      keys[lane.alt] = index;
      keys[lane.alt.toUpperCase()] = index;
    });
    const handler = (event) => {
      const lane = keys[event.key];
      if (lane === undefined) return;
      event.preventDefault();
      judge(lane);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const accuracy = Math.round((points / (total * 100)) * 100);
  const remaining = total - Object.keys(hits).length;

  return (
    <div className="select-none">
      <div className="mb-2 flex items-center justify-between text-sm font-bold">
        <span className="tabular">{points} pts</span>
        <span className="text-xs font-semibold text-muted-foreground">
          {accuracy}% · {remaining} notes left
        </span>
        <span className="tabular">{combo > 0 ? `${combo}x combo` : `best ${best}x`}</span>
      </div>

      <div className="relative h-[260px] overflow-hidden rounded-[var(--radius)] border border-border bg-gradient-to-b from-brand-lavender/40 via-brand-pink/20 to-brand-butter/40">
        <div className="grid h-full grid-cols-4">
          {LANES.map((lane, index) => {
            const Icon = lane.icon;
            return (
              <div key={lane.key} className="relative h-full border-r border-border/40 last:border-r-0">
                {chart
                  .filter((note) => note.lane === index && !hits[note.id])
                  .map((note) => (
                    <span
                      key={note.id}
                      className="rhythm-note absolute top-0 flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card shadow-sm"
                      style={{
                        left: "calc(50% - 1.25rem)",
                        animationDuration: `${config.travel}ms`,
                        animationDelay: `${note.time - config.travel}ms`,
                      }}
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  ))}
              </div>
            );
          })}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-8 h-1 bg-primary/80" />

        {flash && (
          <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-card/90 px-3 py-1 text-sm font-bold">
            {flash}
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2">
        {LANES.map((lane, index) => {
          const Icon = lane.icon;
          return (
            <button
              key={lane.key}
              type="button"
              onClick={() => judge(index)}
              className={cn(
                "flex h-16 items-center justify-center rounded-2xl border border-border transition-transform active:scale-95",
                lane.tone,
              )}
              aria-label={`Tap lane ${index + 1}`}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">
        Tap the arrows, or use the arrow keys and A S D F, as each note reaches the line.
      </p>
    </div>
  );
}

export default RhythmRound;