import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import { Penguin } from "@/components/Penguin";
import { cn } from "@/lib/utils";

// # wall · . ice · P start · * fish
const LEVELS = [
  ["#######", "#P...*#", "#.###.#", "#.....#", "#.###.#", "#....*#", "#######"],
  ["#######", "#P..#*#", "#.#.#.#", "#.#.#.#", "#*..*.#", "#.###.#", "#######"],
  ["#######", "#*.#..#", "#..#*.#", "#.#.#.#", "#P..*.#", "###.#.#", "#######"],
];

const isWall = (cell) => cell === undefined || cell === "#" || cell === " ";

const loadLevel = (levelIndex) => {
  const rows = LEVELS[levelIndex].map((row) => [...row]);
  let pos = { r: 1, c: 1 };
  let fish = 0;
  rows.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (cell === "P") {
        pos = { r, c };
        rows[r][c] = ".";
      }
      if (cell === "*") fish += 1;
    }),
  );
  return { level: levelIndex, rows, pos, fish, moves: 0, status: "playing" };
};

// Pip slides until a wall blocks the way, collecting every fish on the path.
const slide = (state, dr, dc) => {
  const rows = state.rows.map((row) => [...row]);
  let { r, c } = state.pos;
  let caught = 0;
  for (;;) {
    const nr = r + dr;
    const nc = c + dc;
    if (isWall(rows[nr]?.[nc])) break;
    r = nr;
    c = nc;
    if (rows[r][c] === "*") {
      rows[r][c] = ".";
      caught += 1;
    }
  }
  if (r === state.pos.r && c === state.pos.c) return null;
  return { ...state, rows, pos: { r, c }, fish: state.fish - caught, moves: state.moves + 1 };
};

export function IcePuzzleGame({ outfit = [], variant = "classic", stage = "baby", onEnd }) {
  const [state, setState] = useState(() => loadLevel(0));
  const [notice, setNotice] = useState("Slide Pip onto every fish");
  const pending = useRef(null);
  const finished = useRef(false);

  useEffect(() => () => clearTimeout(pending.current), []);

  const move = (dr, dc) => {
    if (state.status !== "playing") return;
    const next = slide(state, dr, dc);
    if (!next) {
      setNotice("Pip is already against the wall");
      return;
    }
    if (next.fish > 0) {
      setState(next);
      setNotice("Keep sliding");
      return;
    }

    const cleared = state.level + 1;
    setState({ ...next, status: cleared === LEVELS.length ? "done" : "cleared" });
    if (cleared === LEVELS.length) {
      setNotice("All three puzzles cleared!");
      if (!finished.current) {
        finished.current = true;
        onEnd?.(cleared * 40 + 20);
      }
      return;
    }
    setNotice(`Puzzle ${cleared} cleared!`);
    pending.current = setTimeout(() => {
      setState(loadLevel(cleared));
      setNotice("Slide Pip onto every fish");
    }, 900);
  };

  useEffect(() => {
    const keys = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      w: [-1, 0],
      s: [1, 0],
      a: [0, -1],
      d: [0, 1],
    };
    const handler = (event) => {
      const dir = keys[event.key] || keys[event.key?.toLowerCase?.()];
      if (!dir) return;
      event.preventDefault();
      move(dir[0], dir[1]);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const pad = "inline-flex h-12 items-center justify-center rounded-2xl border border-border bg-card text-foreground active:bg-muted";

  return (
    <div className="select-none">
      <div className="mb-2 flex items-center justify-between text-sm font-bold">
        <span>
          Puzzle {Math.min(state.level + 1, LEVELS.length)}/{LEVELS.length}
        </span>
        <span className="text-xs font-semibold text-muted-foreground">{state.moves} slides</span>
        <span className="tabular">{state.fish} 🐟 left</span>
      </div>

      <div className="mx-auto w-full max-w-[21rem] overflow-hidden rounded-[var(--radius)] border border-border bg-gradient-to-b from-brand-sky/50 to-brand-lavender/40 p-2">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${state.rows[0].length}, minmax(0, 1fr))` }}>
          {state.rows.map((row, r) =>
            row.map((cell, c) => {
              const here = state.pos.r === r && state.pos.c === c;
              return (
                <div
                  key={`${r}-${c}`}
                  className={cn(
                    "relative flex aspect-square items-center justify-center rounded-md",
                    cell === "#" ? "bg-brand-lavender/80" : "bg-card/70",
                  )}
                >
                  {here && <Penguin outfit={outfit} variant={variant} stage={stage} className="h-full w-full" title="Pip on the ice" />}
                  {!here && cell === "*" && (
                    <span className="text-lg" aria-hidden="true">
                      🐟
                    </span>
                  )}
                </div>
              );
            }),
          )}
        </div>
      </div>

      <p className="mt-2 text-center text-xs font-semibold text-muted-foreground">{notice}</p>

      <div className="mx-auto mt-3 grid w-44 grid-cols-3 gap-1.5">
        <span />
        <button type="button" className={pad} onClick={() => move(-1, 0)} aria-label="Slide up">
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
        <span />
        <button type="button" className={pad} onClick={() => move(0, -1)} aria-label="Slide left">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={pad}
          onClick={() => {
            setState(loadLevel(state.level));
            setNotice("Puzzle restarted");
          }}
          aria-label="Restart puzzle"
        >
          <RotateCcw className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" className={pad} onClick={() => move(0, 1)} aria-label="Slide right">
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
        <span />
        <button type="button" className={pad} onClick={() => move(1, 0)} aria-label="Slide down">
          <ArrowDown className="h-5 w-5" aria-hidden="true" />
        </button>
        <span />
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">
        Arrow keys, WASD, or the buttons. Pip cannot stop on the ice, only at a wall.
      </p>
    </div>
  );
}

export default IcePuzzleGame;