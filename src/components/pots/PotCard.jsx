import { ArrowDownLeft, ArrowUpRight, History, Pencil, Trash2 } from "lucide-react";
import { ICONS } from "@/components/CategoryIcon";
import { CATEGORY_TONES, formatMoney } from "@/lib/finance";
import { cn } from "@/lib/utils";

export function PotCard({ pot, currency, onDeposit, onWithdraw, onEdit, onHistory, onDelete }) {
  const saved = Number(pot.saved_amount) || 0;
  const target = Number(pot.target_amount) || 0;
  const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
  const remaining = Math.max(0, target - saved);
  const Icon = ICONS[pot.icon] || ICONS.piggy;
  const complete = target > 0 && saved >= target;

  return (
    <div className="flex flex-col rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border/60", CATEGORY_TONES[pot.color] || CATEGORY_TONES.lavender)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold">{pot.name}</p>
          {pot.description && <p className="truncate text-xs text-muted-foreground">{pot.description}</p>}
        </div>
        <div className="relative h-14 w-14 shrink-0">
          <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.5" className="stroke-muted" />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              strokeWidth="3.5"
              strokeLinecap="round"
              className={complete ? "stroke-secondary" : "stroke-primary"}
              strokeDasharray={`${(pct / 100) * 97.4} 97.4`}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular">{pct}%</span>
        </div>
      </div>

      <div className="mt-3 space-y-1">
        <p className="text-lg font-bold tabular">
          {formatMoney(saved, currency)} <span className="text-sm font-semibold text-muted-foreground">of {formatMoney(target, currency)}</span>
        </p>
        <p className="text-xs font-semibold text-muted-foreground">
          {complete ? "Goal reached!" : `${formatMoney(remaining, currency)} to go`}
          {pot.target_date ? ` · by ${new Date(pot.target_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : ""}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => onDeposit(pot)}
          className="inline-flex min-h-11 items-center justify-center gap-1 rounded-full bg-secondary px-3 text-xs font-bold text-secondary-foreground"
        >
          <ArrowDownLeft className="h-4 w-4" aria-hidden="true" /> Add
        </button>
        <button
          type="button"
          onClick={() => onWithdraw(pot)}
          className="inline-flex min-h-11 items-center justify-center gap-1 rounded-full bg-accent px-3 text-xs font-bold text-accent-foreground"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" /> Withdraw
        </button>
      </div>

      <div className="mt-1.5 flex items-center justify-between">
        <button type="button" onClick={() => onHistory(pot)} className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-xs font-bold text-muted-foreground hover:text-foreground">
          <History className="h-4 w-4" aria-hidden="true" /> History
        </button>
        <div className="flex">
          <button type="button" onClick={() => onEdit(pot)} aria-label={`Edit ${pot.name}`} className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onDelete(pot)} aria-label={`Delete ${pot.name}`} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-destructive hover:bg-muted">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default PotCard;