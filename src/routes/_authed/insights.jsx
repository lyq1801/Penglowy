import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BackHeader } from "@/components/BackHeader";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SectionCard } from "@/components/SectionCard";
import { buildContext } from "@/lib/aiContext";
import { detectBehaviour, dailySeries, monthlySeries, predictMonth, summarize, weeklySeries } from "@/lib/analytics";
import { categoryLabel, formatMoney } from "@/lib/finance";
import { aiInsights } from "@/lib/server-fns";
import { useFinance } from "@/lib/useFinance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/insights")({
  head: () => ({ meta: [{ title: "Insights · Penglowy" }] }),
  component: InsightsPage,
});

const PERIODS = [
  { id: "daily", label: "Daily", build: (transactions) => dailySeries(transactions, 14) },
  { id: "weekly", label: "Weekly", build: (transactions) => weeklySeries(transactions, 6) },
  { id: "monthly", label: "Monthly", build: (transactions) => monthlySeries(transactions, 6) },
];

function InsightsPage() {
  const { profile, transactions } = useFinance();
  const currency = profile?.currency || "MYR";
  const summary = summarize(transactions, profile);
  const prediction = predictMonth(summary);
  const behaviour = detectBehaviour(transactions);
  const [period, setPeriod] = useState("monthly");
  const series = PERIODS.find((option) => option.id === period).build(transactions);
  const max = Math.max(...series.map((month) => month.expense), 1);
  const runInsights = useServerFn(aiInsights);

  const context = useMemo(
    () => buildContext({ profile, summary, prediction, behaviour }),
    [profile, summary, prediction, behaviour],
  );

  const [brief, setBrief] = useState(null);
  const [briefBusy, setBriefBusy] = useState(false);
  const briefRef = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const node = briefRef.current;
    if (!node || !profile || started.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || started.current) return;
        started.current = true;
        observer.disconnect();
        setBriefBusy(true);
        runInsights({ data: { context } })
          .then((result) => setBrief(result))
          .catch(() => setBrief(null))
          .finally(() => setBriefBusy(false));
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [profile, context, runInsights]);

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
          subtitle={
            period === "daily"
              ? "Daily expenses over the last two weeks"
              : period === "weekly"
                ? "Weekly expenses over the last six weeks"
                : "Last six months of expenses"
          }
          action={
            <div className="flex gap-1 rounded-full bg-muted p-1">
              {PERIODS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPeriod(option.id)}
                  aria-pressed={period === option.id}
                  className={cn(
                    "min-h-8 rounded-full px-3 text-xs font-bold transition-colors",
                    period === option.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          }
        >
          <div className="flex h-40 items-end justify-between gap-2">
            {series.map((bucket) => (
              <div key={bucket.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-xl bg-primary transition-all"
                    style={{ height: `${Math.max(4, (bucket.expense / max) * 100)}%` }}
                    title={formatMoney(bucket.expense, currency)}
                  />
                </div>
                <span className="max-w-full truncate text-xs font-bold text-muted-foreground">{bucket.label}</span>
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

        <div ref={briefRef}>
          <SectionCard title="Penglowy's brief" subtitle="Written from your own numbers">
            {briefBusy ? (
              <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Reading your month…
              </p>
            ) : brief ? (
              <div className="space-y-3">
                <p className="flex items-center gap-1.5 font-display text-lg font-bold">
                  <Sparkles className="h-4 w-4" aria-hidden="true" /> {brief.headline}
                </p>
                <ul className="space-y-2">
                  {(brief.insights || []).map((item, index) => (
                    <li key={index} className="rounded-2xl bg-secondary/50 p-3 text-sm">
                      <p className="font-bold">{item.title}</p>
                      <p className="mt-0.5 text-muted-foreground">{item.body}</p>
                    </li>
                  ))}
                </ul>
                {brief.next_step && (
                  <p className="rounded-2xl bg-brand-butter/70 p-3 text-sm font-semibold">Next step: {brief.next_step}</p>
                )}
              </div>
            ) : (
              <p className="py-6 text-sm text-muted-foreground">The brief will appear once there is a little more to read.</p>
            )}
          </SectionCard>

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