import { useState } from "react";
import { Music } from "lucide-react";
import { RhythmRound } from "@/components/games/RhythmRound";

const DIFFICULTIES = [
  { id: "easy", label: "Easy", blurb: "Slow notes, room to breathe", beat: 780, travel: 210, notes: 32, doubles: 0.05 },
  { id: "normal", label: "Normal", blurb: "Steady beat, a few pairs", beat: 580, travel: 190, notes: 42, doubles: 0.16 },
  { id: "hard", label: "Hard", blurb: "Quick notes, lots of pairs", beat: 420, travel: 165, notes: 56, doubles: 0.3 },
];

// Note travel is a CSS animation length in px, matched to the 260px board.
export function RhythmDanceGame({ onEnd }) {
  const [difficulty, setDifficulty] = useState(null);

  if (!difficulty) {
    return (
      <div className="select-none text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-lavender/80">
          <Music className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-2 font-display text-xl font-bold">Pick a tempo</p>
        <p className="mt-1 text-sm text-muted-foreground">Tap each arrow the moment its note reaches the line.</p>
        <div className="mt-4 grid gap-2 text-left">
          {DIFFICULTIES.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setDifficulty(option)}
              className="flex h-14 items-center justify-between rounded-2xl border border-border bg-card px-4 active:bg-muted"
            >
              <span className="text-sm font-bold">{option.label}</span>
              <span className="text-xs font-semibold text-muted-foreground">{option.blurb}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return <RhythmRound key={difficulty.id} config={difficulty} onEnd={onEnd} />;
}

export default RhythmDanceGame;