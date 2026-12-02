import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Gamepad2, HandHeart, Heart, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Penguin } from "@/components/Penguin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addBond, applyXp, xpForLevel } from "@/lib/finance";
import { FOODS, MILESTONES, itemById, outfitIds } from "@/lib/petItems";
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
    await updateProfile({ pet_bond: addBond(bond, 2), last_pet_date: today });
    toast.success(`${profile.pet_name} is glowing · bond +2`);
  };

  const feed = async (food) => {
    const count = inventory[food.id] || 0;
    if (count <= 0) return;
    const next = applyXp(profile, food.xp);
    await updateProfile({
      food_inventory: { ...inventory, [food.id]: count - 1 },
      pet_level: next.pet_level,
      pet_xp: next.pet_xp,
      pet_bond: addBond(bond, food.bond),
      coins: (profile.coins || 0) + 1,
    });
    toast.success(`${profile.pet_name} loved the ${food.name} · +1 coin`);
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

      <section className="overflow-hidden rounded-[var(--radius)] border border-border bg-gradient-to-br from-brand-lavender via-brand-pink/70 to-brand-butter p-5 shadow-sm">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col items-center gap-1">
            <div className="pet-pop rounded-[2rem] bg-card/50 p-4">
              <Penguin outfit={outfit} variant={profile.pet_variant} className="h-44 w-44" title={`${profile.pet_name} the penguin`} />
            </div>
            <p className="font-display text-2xl font-bold">{profile.pet_name}</p>
            <p className="text-sm font-semibold text-foreground/75">Level {level}</p>
          </div>

          <div className="w-full max-w-sm space-y-3">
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
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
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
                  <Button onClick={() => feed(food)} className="h-11 rounded-full px-4 text-sm font-bold">
                    Feed
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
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

      <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
        <h2 className="text-base font-bold">Growth milestones</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {MILESTONES.map((milestone) => {
            const reached = level >= milestone.level;
            return (
              <li
                key={milestone.level}
                className={cn(
                  "flex items-center gap-2 rounded-2xl border p-3 text-sm",
                  reached ? "border-transparent bg-brand-mint/60 font-bold" : "border-border text-muted-foreground",
                )}
              >
                <span className={cn("flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold", reached ? "bg-card" : "bg-muted")}>
                  {milestone.level}
                </span>
                {milestone.label}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Label({ children }) {
  return <p className="text-sm font-semibold">{children}</p>;
}