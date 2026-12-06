import { Coins } from "lucide-react";
import { Penguin } from "@/components/Penguin";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Live try-on: the mascot is rendered with the item in its slot, replacing
// whatever was worn there, so the preview matches the real outfit.
export function TryOnDialog({ item, open, onOpenChange, previewOutfit, petName, variant, stage, owned, wearing, coins, onBuy, onWear }) {
  if (!item) return null;
  const tooDear = coins < item.price;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-[var(--radius)]">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">{item.name}</DialogTitle>
          <DialogDescription className="text-xs">{item.blurb}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center rounded-2xl bg-gradient-to-br from-brand-lavender/70 via-brand-pink/40 to-brand-butter/50 p-4">
          <div className="pet-pop">
            <Penguin
              outfit={previewOutfit}
              variant={variant}
              stage={stage}
              className="h-48 w-48"
              title={`${petName} trying on the ${item.name}`}
            />
          </div>
          <p className="mt-1 text-xs font-semibold text-foreground/70">
            {petName} trying on the {item.name.toLowerCase()}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-butter/80 px-3 py-1.5 text-sm font-bold">
            <Coins className="h-4 w-4" aria-hidden="true" /> {item.price}
          </span>
          <span className="text-xs font-bold text-muted-foreground">{owned ? "In your wardrobe" : `${coins} coins saved`}</span>
        </div>

        {owned ? (
          <Button
            onClick={() => onWear(item)}
            variant={wearing ? "secondary" : "default"}
            className="h-12 rounded-full text-sm font-bold"
          >
            {wearing ? "Take it off" : "Wear it now"}
          </Button>
        ) : (
          <Button onClick={() => onBuy(item)} disabled={tooDear} className="h-12 rounded-full text-sm font-bold">
            {tooDear ? `Need ${item.price - coins} more coins` : `Buy for ${item.price} coins`}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default TryOnDialog;