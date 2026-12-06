import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Coins, Heart, Loader2, Sparkles, Star } from "lucide-react";
import { useState } from "react";
import confetti from "canvas-confetti";
import { BackHeader } from "@/components/BackHeader";
import { FallingGame } from "@/components/games/FallingGame";
import { IcePuzzleGame } from "@/components/games/IcePuzzleGame";
import { MemoryMatchGame } from "@/components/games/MemoryMatchGame";
import { PenguinCafeGame } from "@/components/games/PenguinCafeGame";
import { RhythmDanceGame } from "@/components/games/RhythmDanceGame";
import { Button } from "@/components/ui/button";
import { gameById } from "@/lib/gameCatalog";
import { finishGame, startGame } from "@/lib/game-fns";
import { outfitIds } from "@/lib/petItems";
import { petStage } from "@/lib/petProgress";
import { useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/pet_/games_/$gameId")({
  head: () => ({ meta: [{ title: "Play · Penglowy" }] }),
  component: PlayGamePage,
});

function PlayGamePage() {
  const { gameId } = Route.useParams();
  const game = gameById(gameId);
  const { profile, reload, isLoading } = useFinance();
  const begin = useServerFn(startGame);
  const claim = useServerFn(finishGame);

  const [phase, setPhase] = useState("idle");
  const [session, setSession] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);

  if (!game) {
    return (
      <div className="mx-auto max-w-xl">
        <BackHeader title="Minigames" />
        <p className="py-10 text-center text-sm text-muted-foreground">That game does not exist.</p>
        <Button asChild className="mx-auto flex h-11 rounded-full px-5 text-sm font-bold">
          <Link to="/pet/games">Back to minigames</Link>
        </Button>
      </div>
    );
  }

  if (isLoading || !profile) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Warming up…</p>;
  }

  const outfit = outfitIds(profile.equipped);
  const petName = profile.pet_name || "Mochi";

  const start = async () => {
    setError("");
    setResult(null);
    setStarting(true);
    try {
      const response = await begin({ data: { game: game.id } });
      if (response.limited) {
        setPhase("limited");
        return;
      }
      setSession(response.sessionId);
      setPhase("playing");
    } catch (error) {
      console.error("startGame failed", error);
      setError("We could not start the game. Please try again.");
    } finally {
      setStarting(false);
    }
  };

  const finish = async (score) => {
    setPhase("claiming");
    try {
      const response = await claim({ data: { sessionId: session, score } });
      if (!response.ok) {
        setError(
          response.reason === "daily-limit"
            ? "You have earned all your game rewards for today. Come back tomorrow."
            : response.reason === "too-fast"
              ? "That round was too quick to count. Play it through next time."
              : "That round could not be rewarded.",
        );
        setPhase("done");
        return;
      }
      setResult(response);
      setPhase("done");
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 }, colors: ["#FFB7B2", "#E2F0CB", "#F3E5F5", "#FFF3C4"] });
      await reload();
    } catch (error) {
      console.error("finishGame failed", error);
      setError("We could not save your reward. Please try again.");
      setPhase("done");
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <BackHeader title={game.name} />

      <div className="mb-4 flex items-center justify-between rounded-[var(--radius)] border border-border bg-card p-3 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Coins className="h-4 w-4" aria-hidden="true" /> {profile.coins || 0}
          <span className="ml-2 flex items-center gap-1 text-muted-foreground">
            <Heart className="h-4 w-4" aria-hidden="true" /> {profile.pet_bond || 0}
          </span>
        </div>
        <span className="text-xs font-bold text-muted-foreground">Level {profile.pet_level || 1}</span>
      </div>

      {phase === "idle" && (
        <div className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <div className={`flex items-center gap-3 rounded-2xl bg-gradient-to-br ${game.tone} p-4`}>
            <span className="text-4xl" aria-hidden="true">
              {game.emoji}
            </span>
            <div>
              <p className="font-display text-lg font-bold">{game.name}</p>
              <p className="text-xs font-semibold text-foreground/70">{game.duration}</p>
            </div>
          </div>
          <h2 className="mt-4 text-sm font-bold">How to play</h2>
          <ol className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {game.how.map((line, index) => (
              <li key={line} className="flex gap-2">
                <span className="font-bold text-foreground">{index + 1}.</span> {line}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs font-bold text-foreground/70">{game.reward}</p>
          <Button onClick={start} disabled={starting} className="mt-4 h-12 w-full rounded-full text-sm font-bold">
            {starting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Star className="mr-2 h-4 w-4" aria-hidden="true" />}
            Start game
          </Button>
        </div>
      )}

      {phase === "playing" && (
        <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
          {game.id === "catch_fish" && (
            <FallingGame key={session} outfit={outfit} variant={profile.pet_variant} stage={petStage(profile.pet_level).id} onEnd={finish} />
          )}
          {game.id === "memory_match" && <MemoryMatchGame key={session} onEnd={finish} />}
          {game.id === "penguin_cafe" && (
            <PenguinCafeGame key={session} outfit={outfit} variant={profile.pet_variant} stage={petStage(profile.pet_level).id} onEnd={finish} />
          )}
          {game.id === "ice_puzzle" && (
            <IcePuzzleGame key={session} outfit={outfit} variant={profile.pet_variant} stage={petStage(profile.pet_level).id} onEnd={finish} />
          )}
          {game.id === "rhythm_dance" && <RhythmDanceGame key={session} onEnd={finish} />}
        </div>
      )}

      {phase === "claiming" && (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius)] border border-border bg-card p-10 text-center shadow-sm">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          <p className="text-sm font-bold">Counting your reward…</p>
        </div>
      )}

      {phase === "limited" && (
        <div className="rounded-[var(--radius)] border border-border bg-brand-butter/50 p-6 text-center shadow-sm">
          <p className="font-display text-lg font-bold">That is all for today</p>
          <p className="mt-1 text-sm text-muted-foreground">
            You have collected all 10 rewarded rounds. {petName} will be ready again tomorrow.
          </p>
          <Button asChild className="mt-4 h-11 rounded-full px-5 text-sm font-bold">
            <Link to="/pet/games">Back to minigames</Link>
          </Button>
        </div>
      )}

      {phase === "done" && (
        <div className="rounded-[var(--radius)] border border-border bg-card p-6 text-center shadow-sm">
          {result ? (
            <>
              <div className="pet-pop mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-butter/80 text-3xl">
                <Sparkles className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="mt-3 font-display text-xl font-bold">Round complete</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {result.score} points · {petName} had a lovely time.
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-2xl bg-brand-butter/60 p-3">
                  <p className="text-xs font-bold text-foreground/70">Coins</p>
                  <p className="font-display text-xl font-bold tabular">+{result.coins}</p>
                </div>
                <div className="rounded-2xl bg-brand-mint/60 p-3">
                  <p className="text-xs font-bold text-foreground/70">XP</p>
                  <p className="font-display text-xl font-bold tabular">+{result.xp}</p>
                </div>
                <div className="rounded-2xl bg-brand-pink/50 p-3">
                  <p className="text-xs font-bold text-foreground/70">Bond</p>
                  <p className="font-display text-xl font-bold tabular">+{result.bond}</p>
                </div>
              </div>
              {result.leveled > 0 && (
                <p className="mt-3 rounded-full bg-brand-lavender/70 px-3 py-1.5 text-sm font-bold">
                  Level up! {petName} is now level {result.level}.
                </p>
              )}
              {result.capped && (
                <p className="mt-3 text-xs font-semibold text-muted-foreground">
                  You reached today&apos;s coin cap, so this round paid a little less.
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                {result.playsLeft} rewarded {result.playsLeft === 1 ? "round" : "rounds"} left today
              </p>
            </>
          ) : (
            <p className="text-sm font-bold">{error || "No reward this time."}</p>
          )}

          {error && result && <p className="mt-2 text-xs font-semibold text-destructive">{error}</p>}

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Button onClick={start} disabled={starting} className="h-11 rounded-full text-sm font-bold">
              Play again
            </Button>
            <Button asChild variant="secondary" className="h-11 rounded-full text-sm font-bold">
              <Link to="/pet/games">
                <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" /> All games
              </Link>
            </Button>
          </div>
        </div>
      )}

      {error && phase !== "done" && <p className="mt-3 text-center text-sm font-semibold text-destructive">{error}</p>}
    </div>
  );
}