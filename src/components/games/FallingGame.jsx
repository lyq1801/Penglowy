import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Penguin } from "@/components/Penguin";

// "Catch the Fish": the mascot slides along the bottom, fish add a point and
// boots cost one.
const CONFIG = {
  duration: 30,
  spawnEvery: 620,
  speed: [44, 68],
  pool: [
    { emoji: "🐟", points: 1, weight: 78 },
    { emoji: "🥾", points: 0, weight: 22 },
  ],
  hint: "Catch the fish, dodge the boots",
};

export function FallingGame({ outfit = [], variant = "classic", stage = "baby", onEnd }) {
  const config = CONFIG;
  const [items, setItems] = useState([]);
  const [timeLeft, setTimeLeft] = useState(config.duration);
  const [px, setPx] = useState(50);
  const [flash, setFlash] = useState(null);
  const [running, setRunning] = useState(true);
  const [score, setScore] = useState(0);

  const itemsRef = useRef([]);
  const posRef = useRef(50);
  const dirRef = useRef(0);
  const scoreRef = useRef(0);
  const spawnRef = useRef(0);
  const remainingRef = useRef(config.duration);
  const onDoneRef = useRef(() => {});
  onDoneRef.current = (value) => onEnd?.(value);

  useEffect(() => {
    const down = (event) => {
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") dirRef.current = -1;
      if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") dirRef.current = 1;
    };
    const up = (event) => {
      if (["ArrowLeft", "ArrowRight", "a", "A", "d", "D"].includes(event.key)) dirRef.current = 0;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    let alive = true;
    let last = performance.now();

    const timer = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.2, (now - last) / 1000);
      last = now;

      if (dirRef.current !== 0) {
        posRef.current = Math.min(90, Math.max(10, posRef.current + dirRef.current * 64 * dt));
        setPx(posRef.current);
      }

      spawnRef.current += dt * 1000;
      if (spawnRef.current >= config.spawnEvery) {
        spawnRef.current = 0;
        const total = config.pool.reduce((sum, entry) => sum + entry.weight, 0);
        let roll = Math.random() * total;
        let entry = config.pool[0];
        for (const candidate of config.pool) {
          roll -= candidate.weight;
          if (roll <= 0) {
            entry = candidate;
            break;
          }
        }
        itemsRef.current.push({
          key: `${Date.now()}-${Math.round(Math.random() * 1e6)}`,
          x: 12 + Math.random() * 76,
          y: -8,
          speed: config.speed[0] + Math.random() * (config.speed[1] - config.speed[0]),
          emoji: entry.emoji,
          points: entry.points,
        });
      }

      let delta = 0;
      const kept = [];
      for (const item of itemsRef.current) {
        const previousY = item.y;
        item.y += item.speed * dt;
        // Catch anywhere the item crossed the penguin zone this tick, so fast
        // fish cannot slip through between frames.
        const caught =
          Math.abs(item.x - posRef.current) < 13 && ((item.y > 76 && item.y < 100) || (previousY <= 76 && item.y >= 76));
        if (caught) {
          delta += item.points > 0 ? item.points : -1;
          continue;
        }
        if (item.y < 112) kept.push(item);
      }
      itemsRef.current = kept;

      if (delta !== 0) {
        scoreRef.current = Math.max(0, scoreRef.current + delta);
        setScore(scoreRef.current);
        setFlash(delta > 0 ? `+${delta}` : "Oops!");
        setTimeout(() => alive && setFlash(null), 650);
      }

      setItems([...itemsRef.current]);

      remainingRef.current -= dt;
      const left = Math.max(0, remainingRef.current);
      setTimeLeft(Math.ceil(left));
      if (left <= 0) {
        clearInterval(timer);
        setRunning(false);
        setItems([]);
        onDoneRef.current(scoreRef.current);
      }
    }, 45);

    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [running, config]);

  const drag = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const next = Math.min(90, Math.max(10, ((event.clientX - rect.left) / rect.width) * 100));
    posRef.current = next;
    setPx(next);
  };

  const steer = (direction) => () => {
    dirRef.current = direction;
  };
  const stop = () => {
    dirRef.current = 0;
  };

  return (
    <div className="select-none">
      <div className="mb-2 flex items-center justify-between text-sm font-bold">
        <span className="tabular">{score} pts</span>
        <span className="hidden text-xs font-semibold text-muted-foreground sm:block">{config.hint}</span>
        <span className="tabular">{timeLeft}s</span>
      </div>

      <div
        onPointerDown={drag}
        onPointerMove={(event) => event.buttons > 0 && drag(event)}
        className="relative h-[380px] touch-none overflow-hidden rounded-[var(--radius)] border border-border bg-gradient-to-b from-brand-sky/50 via-brand-lavender/40 to-brand-butter/50 sm:h-[420px]"
      >
        {items.map((item) => (
          <span
            key={item.key}
            className="absolute text-2xl"
            style={{ left: `${item.x}%`, top: `${item.y}%`, transform: "translate(-50%, -50%)" }}
            aria-hidden="true"
          >
            {item.emoji}
          </span>
        ))}

        <div className="absolute bottom-2" style={{ left: `${px}%`, transform: "translateX(-50%)" }}>
          <Penguin outfit={outfit} variant={variant} stage={stage} className="h-20 w-20" title="Your penguin" />
        </div>

        {flash && (
          <span className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-card/90 px-3 py-1 text-sm font-bold">
            {flash}
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          onPointerDown={steer(-1)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          aria-label="Move left"
          className="inline-flex h-14 items-center justify-center rounded-full border border-border bg-card text-foreground active:bg-muted"
        >
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <button
          type="button"
          onPointerDown={steer(1)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          aria-label="Move right"
          className="inline-flex h-14 items-center justify-center rounded-full border border-border bg-card text-foreground active:bg-muted"
        >
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground">Drag the pool, hold the buttons, or use the arrow keys.</p>
    </div>
  );
}

export default FallingGame;