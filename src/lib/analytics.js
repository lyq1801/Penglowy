import { monthKey } from "@/lib/finance";
import { dayISO, weekLabel } from "@/lib/weekly";

const sum = (rows) => rows.reduce((total, row) => total + (Number(row.amount) || 0), 0);

export function summarize(transactions = [], profile) {
  const month = monthKey();
  const monthTx = transactions.filter((t) => String(t.date || "").startsWith(month));
  const income = sum(monthTx.filter((t) => t.type === "income"));
  const expense = sum(monthTx.filter((t) => t.type === "expense"));
  const balance = sum(transactions.filter((t) => t.type === "income")) - sum(transactions.filter((t) => t.type === "expense"));

  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);

  const budgetLimit = Number(profile?.monthly_budget) || 0;
  const budgetRemaining = Math.max(0, budgetLimit - expense);
  const safeToSpend = budgetLimit > 0 ? budgetRemaining / daysLeft : Math.max(0, balance) / daysLeft;

  const savings = Math.max(0, income - expense);
  const goal = Number(profile?.savings_goal) || 0;

  const byCategory = {};
  monthTx
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const key = t.category || "other";
      byCategory[key] = (byCategory[key] || 0) + (Number(t.amount) || 0);
    });

  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonth = monthKey(prev);
  const prevExpense = sum(
    transactions.filter((t) => t.type === "expense" && String(t.date || "").startsWith(prevMonth)),
  );

  return {
    month,
    monthTx,
    income,
    expense,
    balance,
    budgetLimit,
    budgetRemaining,
    safeToSpend,
    savings,
    goal,
    savingsPct: goal > 0 ? Math.min(100, Math.round((savings / goal) * 100)) : 0,
    byCategory,
    categoryBudgets: profile?.category_budgets || {},
    daysLeft,
    daysInMonth,
    prevExpense,
    savingsRate: income > 0 ? Math.round((savings / income) * 100) : 0,
  };
}

// Compares this week's spending with the average of the previous four weeks.
export function detectBehaviour(transactions = []) {
  const expenses = transactions.filter((t) => t.type === "expense" && t.date);
  const now = new Date();
  const dayMs = 86400000;
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(startOfToday.getTime() - 6 * dayMs);
  const baseStart = new Date(weekStart.getTime() - 28 * dayMs);

  const current = expenses.filter((t) => new Date(t.date) >= weekStart);
  const baseline = expenses.filter((t) => {
    const d = new Date(t.date);
    return d >= baseStart && d < weekStart;
  });

  const categories = new Set([...current, ...baseline].map((t) => t.category || "other"));
  const alerts = [];
  categories.forEach((category) => {
    const nowTotal = sum(current.filter((t) => (t.category || "other") === category));
    const avg = sum(baseline.filter((t) => (t.category || "other") === category)) / 4;
    if (nowTotal >= 20 && avg > 0 && nowTotal > avg * 1.2) {
      alerts.push({ category, current: nowTotal, average: avg, pct: Math.round(((nowTotal - avg) / avg) * 100) });
    }
  });
  return alerts.sort((a, b) => b.pct - a.pct).slice(0, 2);
}

export function predictMonth(summary) {
  const now = new Date();
  const daysElapsed = Math.max(1, now.getDate());
  const dailyAvg = summary.expense / daysElapsed;
  const projectedExpense = dailyAvg * summary.daysInMonth;
  const projectedBalance = summary.balance - (projectedExpense - summary.expense);
  const overBudget = summary.budgetLimit > 0 && projectedExpense > summary.budgetLimit;
  const willReachGoal = summary.goal > 0 ? Math.max(0, summary.income - projectedExpense) >= summary.goal : null;
  return { dailyAvg, projectedExpense, projectedBalance, overBudget, willReachGoal };
}

export function monthlySeries(transactions = [], months = 6) {
  const now = new Date();
  return Array.from({ length: months }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1);
    const key = monthKey(date);
    const rows = transactions.filter((t) => String(t.date || "").startsWith(key));
    return {
      key,
      label: date.toLocaleDateString("en-US", { month: "short" }),
      expense: sum(rows.filter((t) => t.type === "expense")),
      income: sum(rows.filter((t) => t.type === "income")),
    };
  });
}

// Spending grouped by day, over the last `days` calendar days including today.
// Dates are plain YYYY-MM-DD strings in the records, so grouping compares them
// directly without constructing Date objects (no timezone drift).
export function dailySeries(transactions = [], days = 14) {
  const today = new Date();
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1 - index));
    const iso = dayISO(date);
    const rows = transactions.filter((t) => t.date === iso && t.type === "expense");
    return {
      key: iso,
      label: date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      expense: sum(rows),
      income: sum(transactions.filter((t) => t.date === iso && t.type === "income")),
    };
  });
}

// Monday-to-Sunday weeks, mirroring the weekly report's week definition.
export function weeklySeries(transactions = [], weeks = 6) {
  const start = startOfCurrentWeek();
  return Array.from({ length: weeks }, (_, index) => {
    const weekStart = new Date(start.getFullYear(), start.getMonth(), start.getDate() - (weeks - 1 - index) * 7);
    const end = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6);
    const startISO = dayISO(weekStart);
    const endISO = dayISO(end);
    const rows = transactions.filter((t) => t.date >= startISO && t.date <= endISO && t.type === "expense");
    return {
      key: startISO,
      label: weekLabel(weekStart),
      expense: sum(rows),
      income: sum(transactions.filter((t) => t.date >= startISO && t.date <= endISO && t.type === "income")),
    };
  });
}

function startOfCurrentWeek() {
  const today = new Date();
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date;
}