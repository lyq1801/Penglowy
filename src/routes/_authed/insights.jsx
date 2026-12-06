import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BackHeader } from "@/components/BackHeader";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SectionCard } from "@/components/SectionCard";
import { dailySeries, detectBehaviour, monthlySeries, predictMonth, summarize, weeklySeries } from "@/lib/analytics";
import { categoryLabel, formatMoney } from "@/lib/finance";
import { useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/insights")({
  head: () => ({ meta: [{ title: "Insights · Penglowy" }] }),
  component: InsightsPage,
});

function InsightsPage() {
  const { profile, transactions } = useFinance();
  const currency = profile?.currency || "MYR";
  const summary = summarize(transactions, profile);
  const prediction = predictMonth(summary);
  const behaviour = detectBehaviour(transactions);
  const [chartRange, setChartRange] = useState("monthly");
  const series = chartRange === "daily" ? dailySeries(transactions, 7) : chartRange === "weekly" ? weeklySeries(transactions, 6) : monthlySeries(transactions, 6);
  const max = Math.max(...series.map((month) => month.expense), 1);
  const categories = Object.entries(summary.byCategory).sort((a, b) => b[1] - a[1]);
  const comparison = summary.prevExpense > 0 ? Math.round(((summary.expense - summary.prevExpense) / summary.prevExpense) * 100) : null;

  return (
    <div className="mx-auto max-w-4xl">
      <BackHeader title="Financial insights" />

      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
            <p className="text-xs font-bold text-muted-foreground">Spent this month</p>
            <p className="mt-1 font-figure text-xl font-bold tabular sm:text-2xl">{formatMoney(summary.expense, currency)}</p>
            {comparison !== null && (
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                {comparison >= 0 ? "+" : ""}
                {comparison}% vs last month
              </p>
            )}
          </div>
          <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
            <p className="text-xs font-bold text-muted-foreground">Savings rate</p>
            <p className="mt-1 font-figure text-xl font-bold tabular sm:text-2xl">{summary.savingsRate}%</p>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">of this month's income</p>
          </div>
          <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
            <p className="text-xs font-bold text-muted-foreground">Projected spend</p>
            <p className="mt-1 font-figure text-xl font-bold tabular sm:text-2xl">
              {formatMoney(prediction.projectedExpense, currency)}
            </p>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">estimate for month end</p>
          </div>
        </div>

        <SectionCard
          title="Spending"
          subtitle={chartRange === "daily" ? "Expenses per day, last 7 days" : chartRange === "weekly" ? "Expenses per week, last 6 weeks" : "Last six months of expenses"}
        >
          <div className="mb-3 flex gap-1.5">
            {[
              { id: "daily", label: "Daily" },
              { id: "weekly", label: "Weekly" },
              { id: "monthly", label: "Monthly" },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setChartRange(option.id)}
                className={`h-9 rounded-full px-4 text-sm font-bold transition-colors ${
                  chartRange === option.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:bg-secondary"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="flex h-40 items-stretch justify-between gap-2">
            {series.map((month) => (
              <div key={month.key} className="flex h-full flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-xl bg-primary transition-all"
                    style={{ height: `${Math.max(3, (month.expense / max) * 100)}%` }}
                    title={formatMoney(month.expense, currency)}
                  />
                </div>
                <span className="shrink-0 text-xs font-bold text-muted-foreground">{month.label}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="grid gap-4 lg:grid-cols-2">
          <SectionCard title="Where it went" subtitle="This month by category">
            {categories.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No expenses recorded this month yet.</p>
            ) : (
              <ul className="space-y-3">
                {categories.map(([id, amount]) => (
                  <li key={id}>
                    <div className="flex items-center gap-2">
                      <CategoryIcon category={id} size="sm" />
                      <span className="flex-1 text-sm font-bold">{categoryLabel(id)}</span>
                      <span className="text-sm font-bold tabular">{formatMoney(amount, currency)}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-secondary"
                        style={{ width: `${Math.max(3, (amount / (summary.expense || 1)) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Spending behaviour" subtitle="Compared with your last four weeks">
            {behaviour.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">
                Nothing unusual this week. Keep recording and we will spot patterns as they appear.
              </p>
            ) : (
              <ul className="space-y-3">
                {behaviour.map((item) => (
                  <li key={item.category} className="rounded-2xl border border-border bg-brand-peach/50 p-3 text-sm">
                    <p className="font-bold">
                      {categoryLabel(item.category)} is up {item.pct}% this week
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      {formatMoney(item.current, currency)} so far, against a weekly average of {formatMoney(item.average, currency)}.
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 rounded-2xl bg-brand-lavender/60 p-3 text-sm">
              <p className="font-bold">Future money</p>
              <p className="mt-0.5 text-muted-foreground">
                {prediction.overBudget
                  ? "At this pace you are likely to go over your budget before the month ends."
                  : "At this pace you are likely to stay inside your budget this month."}{" "}
                These are estimates, not guarantees.
              </p>
            </div>
          </SectionCard>
        </div>

        <div>
          <Link
            to="/weekly"
            className="flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-border bg-card text-sm font-bold shadow-sm transition-colors hover:bg-muted"
          >
            Open this week's full report
          </Link>
        </div>
      </div>
    </div>
  );
}