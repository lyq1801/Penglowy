// Builds a Monday-to-Sunday report from real transaction records.
const pad = (value) => String(value).padStart(2, "0");

export const dayISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseDay = (iso) => {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
};

export const startOfWeek = (offset = 0) => {
  const today = new Date();
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const weekday = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - weekday + offset * 7);
  return date;
};

export const weekLabel = (start) => {
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const left = start.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const right = end.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return `${left} – ${right}`;
};

const emptyWeek = (start) => {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(date.getDate() + index);
    return {
      date: dayISO(date),
      weekday: date.toLocaleDateString("en-GB", { weekday: "short" }),
      day: date.getDate(),
      expense: 0,
      income: 0,
      count: 0,
    };
  });
  return days;
};

const totalsFor = (transactions) => {
  const income = transactions.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  const expense = transactions.filter((tx) => tx.type !== "income").reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  return { income, expense, net: income - expense, count: transactions.length };
};

export function buildWeek(transactions = [], offset = 0) {
  const start = startOfWeek(offset);
  const days = emptyWeek(start);
  const startISO = days[0].date;
  const endISO = days[6].date;

  const inWeek = transactions.filter((tx) => tx.date >= startISO && tx.date <= endISO);
  const previousStart = new Date(start);
  previousStart.setDate(previousStart.getDate() - 7);
  const previousStartISO = dayISO(previousStart);
  const previousEndISO = dayISO(new Date(previousStart.getFullYear(), previousStart.getMonth(), previousStart.getDate() + 6));
  const previous = transactions.filter((tx) => tx.date >= previousStartISO && tx.date <= previousEndISO);

  const byCategory = new Map();
  for (const tx of inWeek) {
    const key = tx.category || "other";
    const entry = byCategory.get(key) || { category: key, amount: 0, count: 0 };
    if (tx.type === "income") {
      entry.count += 1;
    } else {
      entry.amount += Number(tx.amount) || 0;
      entry.count += 1;
    }
    byCategory.set(key, entry);
  }

  for (const tx of inWeek) {
    const day = days.find((item) => item.date === tx.date);
    if (!day) continue;
    day.count += 1;
    if (tx.type === "income") day.income += Number(tx.amount) || 0;
    else day.expense += Number(tx.amount) || 0;
  }

  const spentDays = days.filter((day) => day.expense > 0);
  const highest = spentDays.reduce((best, day) => (!best || day.expense > best.expense ? day : best), null);
  const lowest = spentDays.reduce((best, day) => (!best || day.expense < best.expense ? day : best), null);
  const current = totalsFor(inWeek);
  const before = totalsFor(previous);
  const expenseChange = before.expense > 0 ? ((current.expense - before.expense) / before.expense) * 100 : null;

  const categories = [...byCategory.values()].filter((item) => item.amount > 0).sort((a, b) => b.amount - a.amount);

  return {
    offset,
    start,
    startISO,
    endISO,
    label: weekLabel(start),
    days,
    transactions: inWeek.slice().sort((a, b) => (a.date < b.date ? 1 : -1)),
    income: current.income,
    expense: current.expense,
    net: current.net,
    count: current.count,
    average: current.expense / 7,
    highest,
    lowest,
    spentDayCount: spentDays.length,
    categories,
    topCategory: categories[0] || null,
    previous: before,
    expenseChange,
  };
}