import { Check, Users } from "lucide-react";
import { formatMoney } from "@/lib/finance";
import { cn } from "@/lib/utils";

// A guest's own picks. Tapping an item claims it; when more than one person
// claims the same dish its price is shared between them.
export function GuestItems({ items, selected, counts, currency, locked, onToggle }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => {
        const mine = selected.includes(String(item.id));
        const sharers = counts[String(item.id)] || 0;
        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onToggle(String(item.id))}
              disabled={locked}
              aria-pressed={mine}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors disabled:opacity-70",
                mine ? "border-transparent bg-brand-mint/50" : "border-border bg-card",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                  mine ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-background",
                )}
                aria-hidden="true"
              >
                {mine && <Check className="h-4 w-4" />}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">
                  {item.name}
                  {Number(item.qty) > 1 && <span className="font-normal text-muted-foreground"> ×{item.qty}</span>}
                </span>
                {sharers > 1 && (
                  <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" aria-hidden="true" />
                    Shared by {sharers} people
                  </span>
                )}
              </span>

              <span className="tabular shrink-0 text-sm font-bold">{formatMoney(item.amount, currency)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default GuestItems;