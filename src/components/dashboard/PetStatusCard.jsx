import { Link } from "@tanstack/react-router";
import { Gamepad2, Heart } from "lucide-react";
import { Penguin } from "@/components/Penguin";
import { SectionCard } from "@/components/SectionCard";
import { petStage } from "@/lib/petProgress";

export function PetStatusCard({ petName, level, xp, xpTarget, bond, outfit, variant }) {
  return (
    <SectionCard
      title="Your little companion"
      action={
        <span className="rounded-full bg-brand-lavender/80 px-3 py-1 text-xs font-bold">Level {level}</span>
      }
    >
      <div className="flex items-center gap-4">
        <div className="shrink-0 rounded-3xl bg-brand-lavender/50 p-2">
          <Penguin outfit={outfit} variant={variant} stage={petStage(level).id} className="h-24 w-24" title={`${petName} the penguin`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold">{petName}</p>
          <p className="text-sm text-muted-foreground">Growing with your healthy money habits</p>
          <div className="mt-2">
            <div className="flex items-center justify-between text-sm font-bold">
              <span className="tabular">
                {xp} / {xpTarget} XP
              </span>
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Heart className="h-3.5 w-3.5" aria-hidden="true" /> Bond {bond}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (xp / xpTarget) * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link
          to="/pet/shop"
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-secondary px-3 text-sm font-bold text-secondary-foreground"
        >
          <Heart className="h-4 w-4" aria-hidden="true" /> Feed
        </Link>
        <Link
          to="/pet/games"
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-accent px-3 text-sm font-bold text-accent-foreground"
        >
          <Gamepad2 className="h-4 w-4" aria-hidden="true" /> Play
        </Link>
      </div>
    </SectionCard>
  );
}

export default PetStatusCard;