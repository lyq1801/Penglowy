import { categoryLabel, formatMoney } from "@/lib/finance";

// The plain-text financial snapshot handed to the AI features. Built from the
// member's own records so the model never has to invent a number.
export function buildContext({ profile, summary, prediction, behaviour }) {
  const currency = profile?.currency || "MYR";
  const money = (value) => formatMoney(value, currency);

  const categories =
    Object.entries(summary.byCategory)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([id, amount]) => `${categoryLabel(id)}: ${money(amount)}`)
      .join("; ") || "nothing recorded yet";

  const alerts =
    (behaviour || []).map((item) => `${categoryLabel(item.category)} is up ${item.pct}% vs the 4-week average`).join("; ") ||
    "no unusual patterns";

  return [
    `Month: ${summary.month}`,
    `Income this month: ${money(summary.income)}`,
    `Spent this month: ${money(summary.expense)}`,
    `Saved this month (income minus spending): ${money(summary.savings)}`,
    `Monthly savings goal: ${summary.goal ? money(summary.goal) : "not set"}`,
    `Monthly budget: ${summary.budgetLimit ? money(summary.budgetLimit) : "not set"}`,
    `Budget remaining: ${money(summary.budgetRemaining)}`,
    `Daily safe-to-spend: ${money(summary.safeToSpend)}`,
    `Spending by category: ${categories}`,
    `Last month spending: ${money(summary.prevExpense)}`,
    `Days left this month: ${summary.daysLeft}`,
    `Projected spending by month end: ${money(prediction.projectedExpense)}`,
    `Projected balance at month end: ${money(prediction.projectedBalance)}`,
    `Unusual patterns: ${alerts}`,
    `Penguin companion: ${profile?.pet_name || "Mochi"} at level ${profile?.pet_level || 1}, bond ${profile?.pet_bond || 0} of 100`,
  ].join("\n");
}