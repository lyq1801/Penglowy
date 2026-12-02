import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BackHeader } from "@/components/BackHeader";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { summarize } from "@/lib/analytics";
import { categoriesFor, formatMoney, symbolFor } from "@/lib/finance";
import { useCategories } from "@/lib/useCategories";
import { useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/budget")({
  head: () => ({ meta: [{ title: "Budget · Penglowy" }] }),
  component: BudgetPage,
});

function BudgetPage() {
  const { profile, transactions, updateProfile } = useFinance();
  const { custom } = useCategories();
  const currency = profile?.currency || "MYR";
  const summary = summarize(transactions, profile);
  const [total, setTotal] = useState("");
  const [limits, setLimits] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setTotal(profile.monthly_budget ? String(profile.monthly_budget) : "");
    setLimits(profile.category_budgets || {});
  }, [profile?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    setBusy(true);
    try {
      const cleaned = Object.entries(limits).reduce((acc, [key, value]) => {
        const amount = Number(value);
        if (amount > 0) acc[key] = amount;
        return acc;
      }, {});
      await updateProfile({ monthly_budget: Number(total) || 0, category_budgets: cleaned });
      toast.success("Budget saved");
    } catch {
      toast.error("Could not save your budget");
    } finally {
      setBusy(false);
    }
  };

  const pct = summary.budgetLimit > 0 ? Math.min(100, Math.round((summary.expense / summary.budgetLimit) * 100)) : 0;

  return (
    <div className="mx-auto max-w-3xl">
      <BackHeader title="Budget" />
      <div className="space-y-4">
        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold">Monthly spending limit</h2>
          <div className="mt-3 flex items-center gap-2 rounded-2xl border border-input bg-background px-4">
            <span className="text-sm font-bold text-muted-foreground">{symbolFor(currency)}</span>
            <Input
              inputMode="decimal"
              value={total}
              onChange={(event) => setTotal(event.target.value)}
              className="h-14 border-0 bg-transparent px-0 font-figure text-2xl font-bold tabular shadow-none focus-visible:ring-0"
              aria-label="Monthly spending limit"
              placeholder="0.00"
            />
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full ${pct >= 100 ? "bg-destructive" : pct >= 80 ? "bg-brand-peach" : "bg-primary"}`}
              style={{ width: `${Math.max(pct, 2)}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-1 text-sm">
            <span className="text-muted-foreground">
              Spent {formatMoney(summary.expense, currency)} of {formatMoney(summary.budgetLimit, currency)}
            </span>
            <span className="font-bold">{formatMoney(summary.budgetRemaining, currency)} left</span>
          </div>
          {pct >= 100 && (
            <p className="mt-3 flex items-center gap-1.5 rounded-2xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" /> You have reached your monthly limit.
            </p>
          )}
          {pct >= 80 && pct < 100 && (
            <p className="mt-3 flex items-center gap-1.5 rounded-2xl bg-brand-peach/70 p-3 text-sm font-semibold">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" /> You are at {pct}% of your budget.
            </p>
          )}
        </section>

        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold">Category budgets</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Leave a box blank for no limit.</p>
          <div className="mt-2 divide-y divide-border">
            {categoriesFor("expense", custom).map((c) => {
              const limit = Number(limits[c.id]) || 0;
              const spent = summary.byCategory[c.id] || 0;
              const usage = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
              return (
                <div key={c.id} className="py-3">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={c.id} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{c.label}</p>
                      <p className="text-xs text-muted-foreground tabular">
                        {formatMoney(spent, currency)} spent ·{" "}
                        {limit > 0 ? `${usage}% of ${formatMoney(limit, currency)}` : "no limit yet"}
                      </p>
                    </div>
                    <Input
                      inputMode="decimal"
                      value={limits[c.id] ?? ""}
                      onChange={(event) => setLimits((old) => ({ ...old, [c.id]: event.target.value }))}
                      placeholder="Limit"
                      className="h-11 w-20 shrink-0 rounded-xl text-right text-sm"
                      aria-label={`${c.label} budget`}
                    />
                  </div>
                  {limit > 0 && (
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${usage >= 100 ? "bg-destructive" : usage >= 80 ? "bg-brand-peach" : "bg-secondary"}`}
                        style={{ width: `${Math.max(usage, 2)}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <Button onClick={save} disabled={busy} className="mt-5 h-12 w-full rounded-full text-sm font-bold">
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            Save budget
          </Button>
        </section>

        <div className="rounded-[var(--radius)] border border-border bg-brand-lavender/50 p-5 text-sm">
          <p className="font-bold">Daily safe-to-spend</p>
          <p className="mt-1 text-muted-foreground">
            With {summary.daysLeft} days left this month you can spend about{" "}
            <span className="font-bold text-foreground">{formatMoney(summary.safeToSpend, currency)}</span> a day and still stay
            inside your budget.
          </p>
        </div>
      </div>
    </div>
  );
}