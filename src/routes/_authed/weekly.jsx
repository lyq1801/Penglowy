import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { BackHeader } from "@/components/BackHeader";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Penguin } from "@/components/Penguin";
import { Button } from "@/components/ui/button";
import { categoryLabel, formatMoney } from "@/lib/finance";
import { outfitIds } from "@/lib/petItems";
import { petStage } from "@/lib/petProgress";
import { useCategories } from "@/lib/useCategories";
import { useFinance } from "@/lib/useFinance";
import { buildWeek, parseDay } from "@/lib/weekly";

export const Route = createFileRoute("/_authed/weekly")({
  head: () => ({ meta: [{ title: "Weekly report · Penglowy" }] }),
  component: WeeklyPage,
});

function WeeklyPage() {
  const { profile, transactions, isLoading } = useFinance();
  const { custom } = useCategories();
  const currency = profile?.currency || "MYR";
  const petName = profile?.pet_name || "Mochi";
  const [offset, setOffset] = useState(0);

  const week = useMemo(() => buildWeek(transactions, offset), [transactions, offset]);
  const money = (value) => formatMoney(value, currency);

  const insights = [];
  if (week.topCategory) {
    insights.push(`You spent ${money(week.topCategory.amount)} on ${categoryLabel(week.topCategory.category, custom)} this week.`);
  }
  if (week.expenseChange !== null && week.previous.expense > 0) {
    insights.push(
      week.expenseChange >= 0
        ? `Your spending is ${Math.round(week.expenseChange)}% higher than last week (${money(week.previous.expense)}).`
        : `You spent ${Math.round(Math.abs(week.expenseChange))}% less than last week. Nice one.`,
    );
  }
  const mostFrequent = [...week.categories].sort((a, b) => b.count - a.count)[0];
  if (mostFrequent && mostFrequent.count > 1) {
    insights.push(
      `${categoryLabel(mostFrequent.category, custom)} was your most frequent category with ${mostFrequent.count} records.`,
    );
  }
  if (week.highest) {
    insights.push(
      `${parseDay(week.highest.date).toLocaleDateString("en-GB", { weekday: "long" })} was your highest spending day at ${money(week.highest.expense)}.`,
    );
  }
  if (week.lowest && week.lowest.date !== week.highest?.date) {
    insights.push(
      `${parseDay(week.lowest.date).toLocaleDateString("en-GB", { weekday: "long" })} was your lightest day at ${money(week.lowest.expense)}.`,
    );
  }
  if (week.net > 0) {
    insights.push(`You kept ${money(week.net)} of what came in this week.`);
  } else if (week.count > 0) {
    insights.push(`You spent ${money(Math.abs(week.net))} more than you earned this week.`);
  }

  const pip =
    week.count === 0
      ? `Nothing recorded this week yet. Add one small expense and I will start reading your week, ${profile?.display_name?.split(" ")[0] || "friend"}.`
      : week.net > 0
        ? `You kept ${money(week.net)} this week. ${petName} thinks that deserves a little happy waddle.`
        : week.expenseChange !== null && week.expenseChange < 0
          ? `Your spending went down ${Math.round(Math.abs(week.expenseChange))}% compared with last week. Keep it going.`
          : `${petName} is here. One smaller day this week would make a real difference.`;

  const chartData = week.days.map((day) => ({ day: day.weekday, amount: Math.round(day.expense * 100) / 100 }));

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <BackHeader title="Weekly report" />

      <div className="flex items-center justify-between rounded-[var(--radius)] border border-border bg-card p-3 shadow-sm">
        <button type="button" onClick={() => setOffset((value) => value - 1)} aria-label="Previous week" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="text-center">
          <p className="text-sm font-bold">{week.label}</p>
          <p className="text-xs text-muted-foreground">{offset === 0 ? "This week" : offset === -1 ? "Last week" : `${Math.abs(offset)} weeks ago`}</p>
        </div>
        <button
          type="button"
          onClick={() => setOffset((value) => Math.min(0, value + 1))}
          disabled={offset >= 0}
          aria-label="Next week"
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-[var(--radius)] bg-muted" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: "Income", value: money(week.income) },
              { label: "Expenses", value: money(week.expense) },
              { label: "Net", value: money(week.net) },
              { label: "Average / day", value: money(week.average) },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-border bg-card p-3 shadow-sm">
                <p className="text-xs font-semibold text-muted-foreground">{stat.label}</p>
                <p className="font-figure text-base font-bold tabular">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-bold">Daily spending</h2>
              <span className="text-xs font-semibold text-muted-foreground">{week.count} transactions</span>
            </div>
            <div className="mt-2 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} />
                  <Tooltip formatter={(value) => formatMoney(value, currency)} cursor={{ fill: "hsl(var(--muted))" }} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]} fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              <p>Highest: {week.highest ? `${parseDay(week.highest.date).toLocaleDateString("en-GB", { weekday: "short" })} ${money(week.highest.expense)}` : "—"}</p>
              <p className="text-right">Lowest: {week.lowest ? `${parseDay(week.lowest.date).toLocaleDateString("en-GB", { weekday: "short" })} ${money(week.lowest.expense)}` : "—"}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
              <h2 className="text-base font-bold">Where it went</h2>
              {week.categories.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground">No spending recorded this week.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {week.categories.slice(0, 6).map((item) => {
                    const share = week.expense > 0 ? Math.round((item.amount / week.expense) * 100) : 0;
                    return (
                      <li key={item.category} className="flex items-center gap-2">
                        <CategoryIcon category={item.category} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-sm font-bold">{categoryLabel(item.category, custom)}</span>
                            <span className="shrink-0 text-sm font-bold tabular">{money(item.amount)}</span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-brand-lavender" style={{ width: `${Math.max(share, 3)}%` }} />
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
              <h2 className="text-base font-bold">This week vs last week</h2>
              <dl className="mt-2 space-y-1.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Expenses</dt>
                  <dd className="font-bold tabular">
                    {money(week.expense)} <span className="text-muted-foreground">vs {money(week.previous.expense)}</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Income</dt>
                  <dd className="font-bold tabular">
                    {money(week.income)} <span className="text-muted-foreground">vs {money(week.previous.income)}</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Days with records</dt>
                  <dd className="font-bold tabular">{week.spentDayCount} of 7</dd>
                </div>
              </dl>
              <div className="mt-3 flex items-start gap-2 rounded-2xl bg-brand-lavender/40 p-3">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <ul className="space-y-1 text-sm">
                  {insights.length === 0 ? <li className="text-muted-foreground">Record a few days and insights will appear here.</li> : insights.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-mint/60 p-1">
              <Penguin outfit={outfitIds(profile?.equipped)} variant={profile?.pet_variant} stage={petStage(profile?.pet_level).id} className="h-full w-full" title={petName} />
            </span>
            <div>
              <p className="text-sm font-bold">{petName} says</p>
              <p className="text-sm text-muted-foreground">{pip}</p>
            </div>
          </div>

          <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-bold">This week's records</h2>
              <span className="text-xs font-semibold text-muted-foreground">{week.transactions.length}</span>
            </div>
            {week.transactions.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">No transactions in this week.</p>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {week.transactions.map((tx) => (
                  <li key={tx.id} className="flex items-center gap-3 py-2.5">
                    <CategoryIcon category={tx.category} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{tx.description || categoryLabel(tx.category, custom)}</p>
                      <p className="text-xs text-muted-foreground">
                        {parseDay(tx.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })} · {categoryLabel(tx.category, custom)}
                      </p>
                    </div>
                    <span className={`shrink-0 text-sm font-bold tabular ${tx.type === "income" ? "text-emerald-600 dark:text-emerald-400" : ""}`}>
                      {tx.type === "income" ? "+" : "-"}
                      {money(tx.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Button asChild variant="ghost" className="h-11 w-full rounded-full text-sm font-bold">
            <Link to="/transactions">See every transaction</Link>
          </Button>
        </>
      )}
    </div>
  );
}