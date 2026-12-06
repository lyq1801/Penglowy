import { Check, Pause, Pencil, Play, Trash2 } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { frequencyLabel, monthlyCost, parseDay } from "@/lib/subscriptions";
import { formatMoney } from "@/lib/finance";
import { cn } from "@/lib/utils";

const TONE_CLASSES = {
  overdue: "bg-destructive/15 text-destructive",
  today: "bg-brand-pink/70 text-foreground",
  soon: "bg-brand-butter/90 text-foreground",
  later: "bg-muted text-muted-foreground",
};

export function SubscriptionCard({ subscription, state, currency, onPay, onEdit, onToggle, onCancel, onDelete, busy }) {
  const paused = subscription.status !== "active";
  const date = parseDay(subscription.next_payment_date);

  return (
    <li className="rounded-2xl border border-border bg-card p-3 shadow-sm">
      <div className="flex items-start gap-3">
        <CategoryIcon category={subscription.category || "bills"} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{subscription.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {frequencyLabel(subscription)} · {subscription.payment_method || "Card"}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-bold tabular">{formatMoney(subscription.amount, currency)}</p>
              <p className="text-xs text-muted-foreground tabular">{formatMoney(monthlyCost(subscription), currency)}/mo</p>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", paused ? "bg-muted text-muted-foreground" : TONE_CLASSES[state.tone])}>
              {paused ? (subscription.status === "cancelled" ? "Cancelled" : "Paused") : state.label}
            </span>
            <span className="text-xs text-muted-foreground">
              {date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          </div>

          {!paused && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onPay(subscription)}
                disabled={busy}
                className="inline-flex min-h-11 items-center gap-1 rounded-full bg-secondary px-3 text-xs font-bold text-secondary-foreground disabled:opacity-60"
              >
                <Check className="h-4 w-4" aria-hidden="true" /> Mark as paid
              </button>
              <button
                type="button"
                onClick={() => onEdit(subscription)}
                aria-label={`Edit ${subscription.name}`}
                className="inline-flex min-h-11 w-11 items-center justify-center rounded-full border border-border hover:bg-muted"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onToggle(subscription)}
                aria-label={subscription.status === "active" ? `Pause ${subscription.name}` : `Resume ${subscription.name}`}
                className="inline-flex min-h-11 w-11 items-center justify-center rounded-full border border-border hover:bg-muted"
              >
                {subscription.status === "active" ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => onDelete(subscription)}
                aria-label={`Delete ${subscription.name}`}
                className="inline-flex min-h-11 w-11 items-center justify-center rounded-full border border-border text-destructive hover:bg-muted"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onCancel(subscription)}
                className="inline-flex min-h-11 items-center rounded-full px-2 text-xs font-bold text-muted-foreground underline hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          )}

          {paused && (
            <div className="mt-2.5 flex gap-1.5">
              <button
                type="button"
                onClick={() => onToggle(subscription)}
                className="inline-flex min-h-11 items-center gap-1 rounded-full bg-secondary px-3 text-xs font-bold text-secondary-foreground"
              >
                <Play className="h-4 w-4" aria-hidden="true" /> Reactivate
              </button>
              <button
                type="button"
                onClick={() => onDelete(subscription)}
                aria-label={`Delete ${subscription.name}`}
                className="inline-flex min-h-11 w-11 items-center justify-center rounded-full border border-border text-destructive hover:bg-muted"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export default SubscriptionCard;