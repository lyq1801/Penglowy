import { Check, Clock } from "lucide-react";
import { formatMoney } from "@/lib/finance";
import { itemCountLabel } from "@/lib/billSplit";
import { cn } from "@/lib/utils";

const initial = (name = "") => name.trim().charAt(0).toUpperCase() || "?";

// Who owes what, and whether they have handed it over. Payment is only ever
// what the organiser marks by hand, so the wording never claims a transfer.
export function BillBreakdown({ shares, currency, canManage = false, onTogglePaid, busyId }) {
  if (!shares.length) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Nobody has joined yet.</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {shares.map((share) => (
        <li key={share.id} className="flex items-center gap-3 py-3">
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-heading text-sm font-bold",
              share.isOrganiser ? "bg-brand-lavender/80 cat-ink-lavender" : "bg-brand-sky/60 cat-ink-sky",
            )}
            aria-hidden="true"
          >
            {initial(share.name)}
          </span>

          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-sm font-bold">
              {share.name}
              {share.isOrganiser && (
                <span className="rounded-full bg-brand-lavender/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                  You
                </span>
              )}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {share.items.length ? itemCountLabel(share.items.length) : "No items yet"} ·{" "}
              {share.paid ? "Paid" : "Unpaid"}
            </p>
          </div>

          <p className="tabular text-sm font-bold">{formatMoney(share.amount, currency)}</p>

          {canManage ? (
            <button
              type="button"
              onClick={() => onTogglePaid(share)}
              disabled={busyId === share.id}
              aria-label={share.paid ? `Mark ${share.name} unpaid` : `Mark ${share.name} paid`}
              className={cn(
                "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors disabled:opacity-50",
                share.paid
                  ? "border-transparent bg-brand-mint/80 cat-ink-mint"
                  : "border-border bg-background text-muted-foreground",
              )}
            >
              {share.paid ? <Check className="h-5 w-5" aria-hidden="true" /> : <Clock className="h-4 w-4" aria-hidden="true" />}
            </button>
          ) : (
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold",
                share.paid ? "bg-brand-mint/70 cat-ink-mint" : "bg-muted text-muted-foreground",
              )}
            >
              {share.paid ? "Paid" : "Unpaid"}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default BillBreakdown;