import { ArrowDownLeft, ArrowUpRight, CircleAlert, CircleCheck, CircleDollarSign, Wallet } from "lucide-react";
import { SectionCard } from "@/components/SectionCard";
import { formatMoney } from "@/lib/finance";
import { cn } from "@/lib/utils";

export function BalanceCard({ balance, income, expense, budgetLimit, budgetSpent, safeToSpend, currency }) {
  const pct = budgetLimit > 0 ? Math.min(100, (budgetSpent / budgetLimit) * 100) : 0;
  const over = budgetLimit > 0 && budgetSpent > budgetLimit;
  const warn = !over && pct >= 80;
  const remaining = Math.max(0, budgetLimit - budgetSpent);
  // One icon speaks for the budget state: check (comfortable), dollar (close
  // to the limit), alert (over). No extra text anywhere.
  const StateIcon = over ? CircleAlert : warn ? CircleDollarSign : CircleCheck;
  const stateTone = over ? "text-destructive" : warn ? "text-brand-peach" : "text-primary";

  return (
    <SectionCard
      title="Total available balance"
      action={
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-mint/70">
          <Wallet className="h-4 w-4" aria-hidden="true" />
        </span>
      }
    >
      <p className="font-figure text-2xl font-bold tracking-tight tabular whitespace-nowrap sm:text-3xl">
        {formatMoney(balance, currency)}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-secondary/60 px-3 py-2.5">
          <span className="flex items-center gap-1 text-sm font-bold text-muted-foreground">
            <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" /> Income
          </span>
          <p className="mt-0.5 text-sm font-bold tabular sm:text-base">{formatMoney(income, currency)}</p>
        </div>
        <div className="rounded-2xl bg-accent px-3 py-2.5">
          <span className="flex items-center gap-1 text-sm font-bold text-muted-foreground">
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /> Expenses
          </span>
          <p className="mt-0.5 text-sm font-bold tabular sm:text-base">{formatMoney(expense, currency)}</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-sm font-bold">
          <span className="flex items-center gap-1.5">
            <StateIcon className={cn("h-4 w-4", stateTone)} aria-hidden="true" />
            <span className="text-muted-foreground">Monthly budget</span>
          </span>
          <span className="tabular">{Math.round(pct)}%</span>
        </div>
        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full transition-all", pct >= 100 ? "bg-destructive" : pct >= 80 ? "bg-brand-peach" : "bg-primary")}
            style={{ width: `${Math.max(pct, 2)}%` }}
          />
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground tabular">
          {formatMoney(budgetSpent, currency)} of {formatMoney(budgetLimit, currency)} · {formatMoney(remaining, currency)} left
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-border bg-brand-butter/60 px-3 py-2.5">
        <span className="text-sm font-bold">Daily safe-to-spend</span>
        <span className="text-sm font-bold tabular whitespace-nowrap sm:text-base">
          {formatMoney(safeToSpend, currency)}
        </span>
      </div>
    </SectionCard>
  );
}

export default BalanceCard;