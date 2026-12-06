import { Check, Coins, Sparkles } from "lucide-react";
import { Penguin } from "@/components/Penguin";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The product picture is the real mascot wearing the item, so what a shopper
// sees is exactly what they get. Head and eyewear items are shown as a close-up.
const TONES = {
  "bg-brand-pink": "from-brand-pink/80 via-brand-pink/30 to-brand-lavender/50",
  "bg-brand-lavender": "from-brand-lavender via-brand-lavender/40 to-brand-sky/40",
  "bg-brand-butter": "from-brand-butter via-brand-butter/50 to-brand-peach/40",
  "bg-brand-peach": "from-brand-peach via-brand-peach/50 to-brand-butter/40",
  "bg-brand-mint": "from-brand-mint via-brand-mint/50 to-brand-sky/40",
  "bg-brand-sky": "from-brand-sky via-brand-sky/50 to-brand-lavender/40",
  "bg-muted": "from-muted via-muted/60 to-brand-sky/30",
};

export function OutfitCard({ item, owned, wearing, coins, onTry, onBuy, onWear }) {
  const headShot = item.slot === "head" || item.slot === "eyes";

  return (
    <li className="flex flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-sm">
      <div
        className={cn(
          "relative flex h-36 items-center justify-center bg-gradient-to-br",
          TONES[item.swatch] || TONES["bg-brand-lavender"],
        )}
      >
        <Penguin
          outfit={[item.id]}
          className="h-32 w-32"
          viewBox={headShot ? "66 4 276 140" : "10 0 389 387"}
          title={item.name}
        />
        {owned && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-card/90 px-2 py-1 text-[11px] font-bold">
            <Check className="h-3 w-3" aria-hidden="true" /> Owned
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold leading-snug">{item.name}</p>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-butter/80 px-2 py-1 text-xs font-bold">
            <Coins className="h-3 w-3" aria-hidden="true" /> {item.price}
          </span>
        </div>
        <p className="mt-1 flex-1 text-xs text-muted-foreground">{item.blurb}</p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => onTry(item)} className="h-11 rounded-full px-2 text-xs font-bold">
            <Sparkles className="mr-1 h-3.5 w-3.5" aria-hidden="true" /> Try on
          </Button>
          {owned ? (
            <Button
              onClick={() => onWear(item)}
              variant={wearing ? "secondary" : "default"}
              className="h-11 rounded-full px-2 text-xs font-bold"
            >
              {wearing ? "Take off" : "Wear"}
            </Button>
          ) : (
            <Button
              onClick={() => onBuy(item)}
              disabled={coins < item.price}
              className="h-11 rounded-full px-2 text-xs font-bold"
            >
              Buy
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

export default OutfitCard;