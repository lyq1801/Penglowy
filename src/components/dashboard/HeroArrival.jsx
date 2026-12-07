import { Link } from "@tanstack/react-router";
import { Coins, Plus, Sparkles } from "lucide-react";
import { Penguin } from "@/components/Penguin";
import { Button } from "@/components/ui/button";
import { petStage } from "@/lib/petProgress";

// The arrival: a full-bleed macaroon gradient with the greeting, the companion
// and the two actions that matter most.
export function HeroArrival({ name, greeting, coins, petName, petLevel, xp, xpTarget, outfit, variant, moodLine }) {
  return (
    <section className="relative overflow-hidden rounded-[var(--radius)] border border-border bg-gradient-to-br from-brand-lavender via-brand-pink to-brand-butter p-5 lg:p-8">
      <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-lg">
          <p className="text-sm font-bold text-foreground/75">{greeting}, {name}!</p>
          <h1 className="mt-1 text-3xl font-bold leading-tight tracking-tight lg:text-4xl">Welcome back</h1>
          <p className="mt-2 text-sm text-foreground/80">
            {petName} is {moodLine || "waiting to grow with your healthy money habits"}.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button asChild className="h-11 rounded-full px-5 text-sm font-bold">
              <Link to="/add">
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Add transaction
              </Link>
            </Button>
            <span className="inline-flex h-11 items-center gap-1.5 rounded-full bg-card/80 px-4 text-sm font-bold">
              <Coins className="h-4 w-4" aria-hidden="true" />
              {coins} coins
            </span>
            <span className="inline-flex h-11 items-center gap-1.5 rounded-full bg-card/60 px-4 text-sm font-semibold">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Level {petLevel}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-end sm:justify-end">
          <div className="rounded-3xl bg-card/40 p-2">
            <Penguin outfit={outfit} variant={variant} stage={petStage(petLevel).id} className="h-44 w-44 sm:h-32 sm:w-32 lg:h-40 lg:w-40" title={`${petName} the penguin`} />
          </div>
          <div className="w-44 sm:w-36">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>XP</span>
              <span className="tabular">
                {xp} / {xpTarget}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-card/70">
              <div className="h-full rounded-full bg-foreground/70" style={{ width: `${Math.min(100, (xp / xpTarget) * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroArrival;