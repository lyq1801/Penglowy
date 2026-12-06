import { createFileRoute, Link } from "@tanstack/react-router";
import { Coins, Gamepad2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BackHeader } from "@/components/BackHeader";
import { Penguin } from "@/components/Penguin";
import { OutfitCard } from "@/components/shop/OutfitCard";
import { TryOnDialog } from "@/components/shop/TryOnDialog";
import { Button } from "@/components/ui/button";
import { FOODS, OUTFITS, itemById, outfitGroups, outfitIds } from "@/lib/petItems";
import { petStage } from "@/lib/petProgress";
import { useFinance } from "@/lib/useFinance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/pet_/shop")({
  head: () => ({ meta: [{ title: "Pet shop · Penglowy" }] }),
  component: ShopPage,
});

function ShopPage() {
  const { profile, updateProfile, isLoading } = useFinance();
  const [tab, setTab] = useState("outfits");
  const [trying, setTrying] = useState(null);

  if (isLoading || !profile) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Opening the shop…</p>;
  }

  const coins = profile.coins || 0;
  const owned = profile.owned_items || [];
  const inventory = profile.food_inventory || {};
  const equipped = profile.equipped || {};
  const outfit = outfitIds(equipped);
  const ownedOutfits = OUTFITS.filter((item) => owned.includes(item.id));

  const buyOutfit = async (item) => {
    if (owned.includes(item.id)) return;
    if (coins < item.price) {
      toast.error("Not enough coins yet. Play a minigame to earn more.");
      return;
    }
    await updateProfile({ coins: coins - item.price, owned_items: [...owned, item.id] });
    toast.success(`${item.name} is yours · tap Wear to put it on`);
  };

  const buyFood = async (item) => {
    if (coins < item.price) {
      toast.error("Not enough coins yet. Play a minigame to earn more.");
      return;
    }
    await updateProfile({
      coins: coins - item.price,
      food_inventory: { ...inventory, [item.id]: (inventory[item.id] || 0) + 1 },
    });
    toast.success(`${item.name} added to the snack bag`);
  };

  const wear = async (item) => {
    const wearing = equipped[item.slot] === item.id;
    const next = { ...equipped };
    if (wearing) delete next[item.slot];
    else next[item.slot] = item.id;
    await updateProfile({ equipped: next });
  };

  const previewOutfit = (item) =>
    outfitIds(equipped)
      .filter((id) => itemById(id)?.slot !== item.slot)
      .concat(item.id);

  return (
    <div className="mx-auto max-w-4xl">
      <BackHeader
        title="Pet shop"
        action={
          <span className="inline-flex h-11 items-center gap-1.5 rounded-full bg-brand-butter/80 px-3 text-sm font-bold">
            <Coins className="h-4 w-4" aria-hidden="true" /> {coins}
          </span>
        }
      />

      <div className="mb-4 flex items-center gap-3 rounded-[var(--radius)] border border-border bg-gradient-to-br from-brand-lavender/70 via-brand-pink/40 to-brand-butter/50 p-4">
        <Penguin
          outfit={outfit}
          variant={profile.pet_variant}
          stage={petStage(profile.pet_level).id}
          className="h-20 w-20 shrink-0"
          title={`${profile.pet_name} the penguin`}
        />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold">{profile.pet_name}</p>
          <p className="text-sm text-muted-foreground">Try everything on, then buy only what you love.</p>
        </div>
        <Button asChild variant="secondary" className="h-11 shrink-0 rounded-full px-3 text-xs font-bold">
          <Link to="/pet/games">
            <Gamepad2 className="mr-1 h-4 w-4" aria-hidden="true" /> Earn
          </Link>
        </Button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
        {[
          { id: "outfits", label: "Outfits" },
          { id: "food", label: "Food" },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setTab(option.id)}
            aria-pressed={tab === option.id}
            className={cn(
              "min-h-11 rounded-full text-sm font-bold transition-colors",
              tab === option.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {tab === "outfits" ? (
        <div className="space-y-5">
          {ownedOutfits.length > 0 && (
            <section className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
              <h2 className="text-sm font-bold">My wardrobe · {ownedOutfits.length} owned</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {ownedOutfits.map((item) => {
                  const wearing = equipped[item.slot] === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => wear(item)}
                        aria-pressed={wearing}
                        className={cn(
                          "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-bold",
                          wearing ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                        )}
                      >
                        {item.name}
                        <span className="font-normal">{wearing ? "· on" : "· wear"}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {outfitGroups()
            .filter((group) => group.name !== "Clothing")
            .map((group) => (
            <section key={group.name} className="mt-5">
              <h2 className="mb-2 font-display text-lg font-bold">{group.name}</h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {group.items.map((item) => (
                  <OutfitCard
                    key={item.id}
                    item={item}
                    owned={owned.includes(item.id)}
                    wearing={equipped[item.slot] === item.id}
                    coins={coins}
                    onTry={setTrying}
                    onBuy={buyOutfit}
                    onWear={wear}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : null}

      {tab === "food" && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {FOODS.map((item) => (
            <li key={item.id} className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="text-3xl" aria-hidden="true">
                  {item.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    +{item.xp} XP · +{item.bond} bond · {inventory[item.id] || 0} in bag
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-brand-butter/70 px-2 py-1 text-xs font-bold">{item.price}</span>
              </div>
              <Button
                onClick={() => buyFood(item)}
                disabled={coins < item.price}
                className="mt-3 h-11 w-full rounded-full text-sm font-bold"
              >
                Buy for {item.price} coins
              </Button>
            </li>
          ))}
        </ul>
      )}

      <TryOnDialog
        item={trying}
        open={!!trying}
        onOpenChange={(open) => !open && setTrying(null)}
        previewOutfit={trying ? previewOutfit(trying) : outfit}
        petName={profile.pet_name || "Mochi"}
        variant={profile.pet_variant}
        stage={petStage(profile.pet_level).id}
        owned={trying ? owned.includes(trying.id) : false}
        wearing={trying ? equipped[trying.slot] === trying.id : false}
        coins={coins}
        onBuy={async (item) => {
          await buyOutfit(item);
          setTrying(null);
        }}
        onWear={async (item) => {
          await wear(item);
        }}
      />
    </div>
  );
}