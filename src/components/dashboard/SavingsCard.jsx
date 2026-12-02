import { Link } from "@tanstack/react-router";
import { Target } from "lucide-react";
import { SectionCard } from "@/components/SectionCard";
import { formatMoney } from "@/lib/finance";

function Ring({ pct }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dash = (Math.min(100, Math.max(0, pct)) / 100) * circumference;
  return (
    <svg viewBox="0 0 110 110" className="h-24 w-24 -rotate-90 sm:h-28 sm:w-28" aria-hidden="true">
      <circle cx="55" cy="55" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
      <circle
        cx="55"
        cy="55"
        r={radius}
        fill="none"
        stroke="hsl(var(--primary))"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circumference}`}
      />
    </svg>
  );
}

export function SavingsCard({ goal, saved, currency }) {
  const pct = goal > 0 ? Math.round((saved / goal) * 100) : 0;
  return (
    <SectionCard
      title="Monthly savings goal"
      action={
        <Link to="/savings" className="inline-flex h-9 items-center rounded-full bg-muted px-3 text-xs font-bold text-muted-foreground hover:text-foreground">
          Edit
        </Link>
      }
    >
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative flex shrink-0 items-center justify-center">
          <Ring pct={pct} />
          <div className="absolute text-center">
            <p className="font-figure text-lg font-bold leading-none tabular">{pct}%</p>
            <p className="text-xs font-semibold text-muted-foreground">saved</p>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-figure text-xl font-bold tracking-tight tabular sm:text-2xl">{formatMoney(saved, currency)}</p>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">of {formatMoney(goal, currency)}</p>
          <p className="mt-2 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-brand-mint/70 px-2.5 py-1 text-xs font-bold">
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
            {goal > 0 ? `${formatMoney(Math.max(0, goal - saved), currency)} to go` : "Set a goal"}
          </p>
        </div>
      </div>
    </SectionCard>
  );
}

export default SavingsCard;