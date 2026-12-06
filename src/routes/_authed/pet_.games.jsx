import { createFileRoute, Link } from "@tanstack/react-router";
import { Coins, Heart, Play } from "lucide-react";
import { BackHeader } from "@/components/BackHeader";
import { Penguin } from "@/components/Penguin";
import { Button } from "@/components/ui/button";
import { GAMES } from "@/lib/gameCatalog";
import { outfitIds } from "@/lib/petItems";
import { petStage } from "@/lib/petProgress";
import { useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/pet_/games")({
  head: () => ({ meta: [{ title: "Minigames · Penglowy" }] }),
  component: GamesPage,
});

function GamesPage() {
  const { profile, isLoading } = useFinance();

  if (isLoading || !profile) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Setting up the games…</p>;
  }

  const outfit = outfitIds(profile.equipped);

  return (
    <div className="mx-auto max-w-4xl">
      <BackHeader
        title="Minigames"
        action={
          <div className="flex items-center gap-2">
            <span className="inline-flex h-11 items-center gap-1.5 rounded-full bg-brand-butter/80 px-3 text-sm font-bold">
              <Coins className="h-4 w-4" aria-hidden="true" /> {profile.coins || 0}
            </span>
            <span className="inline-flex h-11 items-center gap-1.5 rounded-full bg-brand-pink/60 px-3 text-sm font-bold">
              <Heart className="h-4 w-4" aria-hidden="true" /> {profile.pet_bond || 0}
            </span>
          </div>
        }
      />

      <p className="mb-4 text-sm text-muted-foreground">
        Play with {profile.pet_name || "your penguin"} to earn coins for the shop, experience and bond. Every finished round
        counts, up to 10 rewarded rounds a day.
      </p>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((game) => (
          <li key={game.id} className="overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-sm">
            <div className={`relative flex h-36 items-center justify-center bg-gradient-to-br ${game.tone}`}>
              <Penguin
                outfit={outfit}
                variant={profile.pet_variant}
                stage={petStage(profile.pet_level).id}
                className="h-28 w-28"
                title={`${profile.pet_name} ready for ${game.name}`}
              />
              <span className="absolute right-3 top-3 text-3xl" aria-hidden="true">
                {game.emoji}
              </span>
            </div>
            <div className="p-4">
              <h2 className="font-display text-lg font-bold">{game.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{game.blurb}</p>
              <p className="mt-2 text-xs font-bold text-foreground/70">
                {game.duration} · {game.reward}
              </p>
              <Button asChild className="mt-3 h-11 w-full rounded-full text-sm font-bold">
                <Link to="/pet/games/$gameId" params={{ gameId: game.id }}>
                  <Play className="mr-1.5 h-4 w-4" aria-hidden="true" /> Play
                </Link>
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}