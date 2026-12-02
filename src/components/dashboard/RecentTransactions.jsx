import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SectionCard } from "@/components/SectionCard";
import { formatMoney, SOURCE_LABELS } from "@/lib/finance";

export function RecentTransactions({ transactions, currency }) {
  return (
    <SectionCard
      title="Recent transactions"
      action={
        <Link to="/transactions" className="inline-flex h-9 items-center rounded-full bg-muted px-3 text-xs font-bold text-muted-foreground hover:text-foreground">
          See all
        </Link>
      }
    >
      {transactions.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">No transactions yet. Record your first one.</p>
      ) : (
        <ul className="divide-y divide-border">
          {transactions.map((tx) => (
            <li key={tx.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <CategoryIcon category={tx.category} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{tx.description || tx.merchant || "Transaction"}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  {tx.date}
                  {tx.source !== "manual" && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-brand-lavender/80 px-1.5 py-0.5 text-xs font-bold text-foreground">
                      <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> {SOURCE_LABELS[tx.source]}
                    </span>
                  )}
                </p>
              </div>
              <span
                className={`shrink-0 text-sm font-bold tabular ${tx.type === "income" ? "text-foreground" : "text-foreground"}`}
              >
                {tx.type === "income" ? "+" : "-"}
                {formatMoney(tx.amount, currency)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export default RecentTransactions;