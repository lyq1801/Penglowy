import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Gamepad2, HandHeart, Heart, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Penguin } from "@/components/Penguin";
import { AchievementBadge } from "@/components/pet/AchievementBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addBond, addCareDay, applyXp, xpForLevel } from "@/lib/finance";
import { FOODS, itemById, outfitIds } from "@/lib/petItems";
import { ACHIEVEMENTS, petStage, nextStage } from "@/lib/petProgress";
import { useFinance } from "@/lib/useFinance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/pet")({
  head: () => ({ meta: [{ title: "My pet · Penglowy" }] }),
  component: PetPage,
});

function PetPage() {
  const { profile, updateProfile, isLoading } = useFinance();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (profile) setName(profile.pet_name || "Mochi");
  }, [profile?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading || !profile) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Waking up your companion…</p>;
  }

  const level = profile.pet_level || 1;
  const xp = profile.pet_xp || 0;
  const xpTarget = xpForLevel(level);
  const bond = profile.pet_bond || 0;
  const equipped = profile.equipped || {};
  const outfit = outfitIds(equipped);
  const owned = profile.owned_items || [];
  const inventory = profile.food_inventory || {};
  const ownedFoods = FOODS.filter((food) => (inventory[food.id] || 0) > 0);
  const stage = petStage(level);
  const stageJourney = [petStage(1), petStage(3), petStage(5), petStage(8)];
  const upcomingStage = nextStage(level);
  const unlockedCount = ACHIEVEMENTS.filter((achievement) => achievement.unlocked(profile)).length;

  const saveName = async () => {
    setBusy(true);
    try {
      await updateProfile({ pet_name: name.trim() || "Mochi" });
      toast.success("Name saved");
    } finally {
      setBusy(false);
    }
  };

  const pet = async () => {
    const today = new Date().toISOString().slice(0, 10);
    if (profile.last_pet_date === today) {
      toast("You already had cuddles today. Come back tomorrow!");
      return;
    }
    await updateProfile({ pet_bond: addBond(bond, 2), last_pet_date: today, ...addCareDay(profile, today) });
    toast.success(`${profile.pet_name} is glowing · bond +2`);
  };

  const feed = async (food) => {
    const count = inventory[food.id] || 0;
    if (count <= 0) return;
    const today = new Date().toISOString().slice(0, 10);
    const next = applyXp(profile, food.xp);
    await updateProfile({
      food_inventory: { ...inventory, [food.id]: count - 1 },
      pet_level: next.pet_level,
      pet_xp: next.pet_xp,
      pet_bond: addBond(bond, food.bond),
      coins: (profile.coins || 0) + 1,
      ...addCareDay(profile, today),
    });
    toast.success(`${profile.pet_name} loved the ${food.name} · +1 coin`);
    if (next.leveled > 0) {
      const stage = petStage(next.pet_level);
      const previousStage = petStage(next.pet_level - next.leveled);
      if (stage.id !== previousStage.id) {
        toast(`${stage.name} unlocked! ${profile.pet_name} looks a little more grown up.`, { icon: "✨", duration: 5000 });
      } else {
        toast.success(`Level up! ${profile.pet_name} reached level ${next.pet_level}`);
      }
    }
  };

  const wear = async (item) => {
    const wearing = equipped[item.slot] === item.id;
    const nextEquipped = { ...equipped };
    if (wearing) delete nextEquipped[item.slot];
    else nextEquipped[item.slot] = item.id;
    await updateProfile({ equipped: nextEquipped });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold tracking-tight">My pet</h1>
        <span className="rounded-full bg-brand-butter/80 px-3 py-1.5 text-sm font-bold">{profile.coins || 0} coins</span>
      </div>

      <section className="grid gap-6 overflow-hidden rounded-[var(--radius)] border border-border bg-gradient-to-br from-brand-lavender via-brand-pink/70 to-brand-butter p-5 shadow-sm sm:p-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
        <div className="flex flex-row items-center justify-center gap-5 sm:gap-8 lg:flex-col lg:gap-2">
          <div className="pet-pop rounded-[2rem] bg-card/50 p-4">
            <Penguin outfit={outfit} variant={profile.pet_variant} stage={stage.id} className="h-36 w-36 lg:h-44 lg:w-44" title={`${profile.pet_name} the penguin`} />
          </div>
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="font-display text-2xl font-bold">{profile.pet_name}</p>
            <p className="text-sm font-semibold text-foreground/75">Level {level}</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-card/70 px-2.5 py-1 text-xs font-bold text-foreground/80">
              ✨ {stage.name}
            </span>
          </div>
        </div>

        <div className="w-full max-w-md space-y-4 justify-self-center lg:w-full lg:max-w-none">
          <div>
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Experience</span>
              <span className="tabular">
                {xp} / {xpTarget}
              </span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-card/70">
              <div className="h-full rounded-full bg-foreground/70" style={{ width: `${Math.min(100, (xp / xpTarget) * 100)}%` }} />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1">
                <Heart className="h-3.5 w-3.5" aria-hidden="true" /> Bond
              </span>
              <span className="tabular">{bond} / 100</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-card/70">
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(2, bond)}%` }} />
            </div>
            <p className="mt-1 text-xs text-foreground/75">A stronger bond makes every experience gain count for more.</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={pet} className="h-11 rounded-full text-sm font-bold">
              <HandHeart className="mr-1.5 h-4 w-4" aria-hidden="true" /> Pet
            </Button>
            <Button asChild variant="secondary" className="h-11 rounded-full text-sm font-bold">
              <Link to="/pet/games">
                <Gamepad2 className="mr-1.5 h-4 w-4" aria-hidden="true" /> Games
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div className="space-y-4">
        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold">Feed your penguin</h2>
          {ownedFoods.length === 0 ? (
            <div className="mt-3 rounded-2xl bg-secondary/40 p-4 text-center text-sm">
              <p className="text-muted-foreground">No snacks yet.</p>
              <Button asChild className="mt-3 h-11 rounded-full px-4 text-sm font-bold">
                <Link to="/pet/shop">
                  <Store className="mr-1.5 h-4 w-4" aria-hidden="true" /> Visit the shop
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {ownedFoods.map((food) => (
                <li key={food.id} className="flex items-center gap-3 rounded-2xl border border-border p-2">
                  <span className="text-2xl" aria-hidden="true">
                    {food.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{food.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {inventory[food.id]} left · +{food.xp} XP · +{food.bond} bond
                    </p>
                  </div>
                  <Button onClick={() => feed(food)} className="h-11 rounded-full px-3 text-xs font-bold">
                    Feed
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm lg:col-span-1">
          <h2 className="text-base font-bold">Wardrobe</h2>
          {owned.length === 0 ? (
            <div className="mt-3 rounded-2xl bg-secondary/40 p-4 text-center text-sm">
              <p className="text-muted-foreground">No outfits yet.</p>
              <Button asChild className="mt-3 h-11 rounded-full px-4 text-sm font-bold">
                <Link to="/pet/shop">
                  <Store className="mr-1.5 h-4 w-4" aria-hidden="true" /> Browse outfits
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {owned
                .map((id) => itemById(id))
                .filter((item) => item && item.slot)
                .map((item) => {
                const wearing = equipped[item.slot] === item.id;
                return (
                  <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-border p-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">{item.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{item.slot}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => wear(item)}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold",
                        wearing ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {wearing ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                      {wearing ? "Wearing" : "Wear"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-4">
            <Label>Rename your penguin</Label>
            <div className="mt-1.5 flex gap-2">
              <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={20} className="h-11 rounded-xl" aria-label="Penguin name" />
              <Button onClick={saveName} disabled={busy} className="h-11 rounded-full px-4 text-sm font-bold">
                Save
              </Button>
            </div>
          </div>
        </section>
        </div>

        <div className="space-y-4">
      <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold">Achievements</h2>
          <span className="rounded-full bg-brand-mint/60 px-3 py-1 text-xs font-bold">
            {unlockedCount} / {ACHIEVEMENTS.length} unlocked
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Care for {profile.pet_name} to earn every badge.</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map((achievement, index) => (
            <AchievementBadge key={achievement.id} achievement={achievement} profile={profile} index={index} />
          ))}
        </ul>
        <div className="mt-4 grid gap-4 rounded-2xl bg-secondary/40 p-3 lg:grid-cols-1">
          <div>
            <p className="text-sm font-bold">Appearance journey</p>
            <ul className="mt-2 space-y-1.5">
              {stageJourney.map((stage) => {
                const reached = level >= stage.minLevel;
                const isCurrent = stage.id === petStage(level).id;
                return (
                  <li key={stage.id} className="flex items-center gap-2 text-sm">
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                        reached ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                      aria-hidden="true"
                    >
                      {reached ? "✓" : stage.minLevel}
                    </span>
                    <span className={cn("font-semibold", reached ? "text-foreground" : "text-muted-foreground")}>
                      {stage.name}
                    </span>
                    <span className={cn("min-w-0 flex-1 truncate text-xs", reached ? "text-foreground/70" : "text-muted-foreground")}>
                      {isCurrent ? stage.blurb : `Level ${stage.minLevel}+ · ${stage.blurb}`}
                    </span>
                    {isCurrent && (
                      <span className="shrink-0 rounded-full bg-brand-butter/80 px-2 py-0.5 text-[11px] font-bold">Current</span>
                    )}
                  </li>
                );
              })}
            </ul>
            {upcomingStage && (
              <p className="mt-2 text-xs text-muted-foreground">
                Next look at level {upcomingStage.minLevel}: {upcomingStage.name}.
              </p>
            )}
          </div>
          <div className="flex flex-col justify-center rounded-2xl bg-card/80 p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Stage progress</p>
            <p className="mt-1 font-display text-lg font-bold">
              {stage.name} · Level {level}
            </p>
            <div className="mx-auto mt-2 flex w-full max-w-xs items-center gap-1.5">
              {stageJourney.map((step) => {
                const reached = level >= step.minLevel;
                return (
                  <div key={step.id} className={cn("h-2 flex-1 rounded-full", reached ? "bg-primary" : "bg-muted")} />
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {upcomingStage ? `${upcomingStage.minLevel - level} more levels to ${upcomingStage.name}` : "Your penguin is fully grown!"}
            </p>
          </div>
        </div>
      </section>
        </div>
      </div>
    </div>
  );
}

function Label({ children }) {
  return <p className="text-sm font-semibold">{children}</p>;
}