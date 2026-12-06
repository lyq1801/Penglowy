import { Link } from "@tanstack/react-router";
import { CircleAlert, Wallet } from "lucide-react";

// One quiet banner, shown only when the month's spending passes the budget.
// Icon-first, a single line, and a tap-through to the budget page — no toasts,
// no repetition anywhere else in the app.
export function BudgetAlert({ pct, over, remaining, currency, formatMoney }) {
  if (!over) return null;

  return (
    <Link
      to="/budget"
      aria-label="Over budget — open budget"
      className="flex min-h-14 items-center gap-3 rounded-[var(--radius)] border border-destructive/40 bg-destructive/15 px-4 py-3 shadow-sm transition-colors hover:bg-destructive/25"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/20">
        <CircleAlert className="h-5 w-5 text-destructive" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-destructive">Over budget · {pct}%</span>
        <span className="block text-xs font-semibold text-muted-foreground tabular">
          {formatMoney(remaining, currency)} over · tap to review
        </span>
      </span>
      <Wallet className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}

export default BudgetAlert;
