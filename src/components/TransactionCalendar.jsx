import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { categoryLabel, formatMoney } from "@/lib/finance";
import { useCategories } from "@/lib/useCategories";
import { cn } from "@/lib/utils";

const pad = (value) => String(value).padStart(2, "0");
const isoOf = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parse = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, m - 1, d);
};
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LEVELS = ["", "bg-brand-mint/60", "bg-brand-butter/80", "bg-brand-pink/70"];
const VIEWS = [
  { id: "month", label: "Month" },
  { id: "week", label: "Week" },
  { id: "day", label: "Day" },
];

const mondayOf = (date) => {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() - ((copy.getDay() + 6) % 7));
  return copy;
};

// A real calendar over the member's own records: month grid, week strip and
// single day, with the totals of whatever is on screen.
export function TransactionCalendar({ transactions = [], currency = "MYR" }) {
  const { custom } = useCategories();
  const today = isoOf(new Date());
  const [view, setView] = useState("month");
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(today);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const tx of transactions) {
      if (!tx.date) continue;
      const entry = map.get(tx.date) || { expense: 0, income: 0, items: [] };
      if (tx.type === "income") entry.income += Number(tx.amount) || 0;
      else entry.expense += Number(tx.amount) || 0;
      entry.items.push(tx);
      map.set(tx.date, entry);
    }
    return map;
  }, [transactions]);

  const monthPrefix = `${cursor.getFullYear()}-${pad(cursor.getMonth() + 1)}`;

  const monthCells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = mondayOf(first);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return { iso: isoOf(date), day: date.getDate(), inMonth: date.getMonth() === cursor.getMonth(), weekend: [0, 6].includes(date.getDay()) };
    });
  }, [cursor]);

  const weekCells = useMemo(() => {
    const start = mondayOf(cursor);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return { iso: isoOf(date), day: date.getDate(), weekday: WEEKDAYS[index] };
    });
  }, [cursor]);

  const maxMonthExpense = useMemo(
    () =>
      monthCells.reduce((max, cell) => {
        const expense = grouped.get(cell.iso)?.expense || 0;
        return Math.max(max, expense);
      }, 0),
    [monthCells, grouped],
  );

  const levelFor = (amount) => {
    if (!amount || !maxMonthExpense) return 0;
    const share = amount / maxMonthExpense;
    if (share > 0.66) return 3;
    if (share > 0.33) return 2;
    return 1;
  };

  // Totals for whatever range is on screen.
  const period = useMemo(() => {
    const dates =
      view === "month"
        ? monthCells.filter((cell) => cell.inMonth).map((cell) => cell.iso)
        : view === "week"
          ? weekCells.map((cell) => cell.iso)
          : [selected];
    const entries = dates.map((iso) => ({ iso, ...(grouped.get(iso) || { expense: 0, income: 0, items: [] }) }));
    const expense = entries.reduce((sum, entry) => sum + entry.expense, 0);
    const income = entries.reduce((sum, entry) => sum + entry.income, 0);
    const recorded = entries.filter((entry) => entry.items.length > 0);
    const highest = recorded.reduce((best, entry) => (!best || entry.expense > best.expense ? entry : best), null);
    return {
      expense,
      income,
      average: dates.length ? expense / dates.length : 0,
      days: dates.length,
      recordedDays: recorded.length,
      highest,
    };
  }, [view, monthCells, weekCells, selected, grouped]);

  const dayEntry = grouped.get(selected) || { expense: 0, income: 0, items: [] };

  const shift = (direction) => {
    const next = new Date(cursor);
    if (view === "month") next.setMonth(next.getMonth() + direction);
    else if (view === "week") next.setDate(next.getDate() + direction * 7);
    else next.setDate(next.getDate() + direction);
    setCursor(next);
    if (view === "day") setSelected(isoOf(next));
  };

  const periodLabel =
    view === "month"
      ? cursor.toLocaleDateString("en-GB", { month: "long", year: "numeric" })
      : view === "week"
        ? `${parse(weekCells[0].iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${parse(weekCells[6].iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`
        : parse(selected).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  const pickDay = (iso) => {
    setSelected(iso);
    if (view === "month") {
      setCursor(parse(iso));
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => shift(-1)} aria-label="Previous" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => shift(1)} aria-label="Next" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="ml-1 font-display text-base font-bold">{periodLabel}</span>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-muted p-1">
            {VIEWS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setView(option.id)}
                aria-pressed={view === option.id}
                className={cn(
                  "min-h-9 rounded-full px-3 text-xs font-bold transition-colors",
                  view === option.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {view === "month" && (
          <div className="mt-3">
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted-foreground">
              {WEEKDAYS.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {monthCells.map((cell) => {
                const entry = grouped.get(cell.iso);
                const level = levelFor(entry?.expense);
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => pickDay(cell.iso)}
                    aria-label={`${cell.iso}, ${formatMoney(entry?.expense || 0, currency)} spent`}
                    aria-pressed={selected === cell.iso}
                    className={cn(
                      "flex min-h-[3.5rem] flex-col items-center justify-center gap-0.5 rounded-xl border px-0.5 py-1 text-center transition-colors",
                      cell.inMonth ? "border-transparent" : "border-transparent opacity-40",
                      level > 0 ? LEVELS[level] : "bg-muted/40",
                      selected === cell.iso ? "ring-2 ring-primary" : "hover:border-border",
                      cell.iso === today && "border-primary/60",
                    )}
                  >
                    <span className={cn("text-xs font-bold tabular", cell.weekend && "text-muted-foreground")}>{cell.day}</span>
                    {entry?.expense > 0 && <span className="text-[0.65rem] font-bold leading-none tabular">{formatMoney(entry.expense, currency, { compact: true })}</span>}
                    {entry?.income > 0 && <span className="text-[0.65rem] font-bold leading-none text-emerald-700 dark:text-emerald-300">+</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {view === "week" && (
          <div className="mt-3 grid grid-cols-7 gap-1">
            {weekCells.map((cell) => {
              const entry = grouped.get(cell.iso);
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => pickDay(cell.iso)}
                  aria-pressed={selected === cell.iso}
                  className={cn(
                    "flex min-h-[5.5rem] flex-col items-center justify-between gap-1 rounded-xl border px-1 py-2 text-center",
                    selected === cell.iso ? "border-primary bg-primary/10" : "border-border bg-background hover:bg-muted",
                    cell.iso === today && "ring-1 ring-primary/60",
                  )}
                >
                  <span className="text-xs font-bold text-muted-foreground">{cell.weekday}</span>
                  <span className="text-sm font-bold tabular">{cell.day}</span>
                  <span className="text-[0.65rem] font-bold leading-tight tabular">
                    {entry?.expense > 0 ? formatMoney(entry.expense, currency, { compact: true }) : "–"}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {view === "day" && (
          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-muted/50 p-3">
            <Sparkles className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">
              {dayEntry.items.length === 0
                ? "Nothing recorded on this day."
                : `${dayEntry.items.length} record${dayEntry.items.length === 1 ? "" : "s"} on this day.`}
            </p>
          </div>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "Expenses", value: formatMoney(period.expense, currency) },
            { label: "Income", value: formatMoney(period.income, currency) },
            { label: "Average / day", value: formatMoney(period.average, currency) },
            {
              label: "Highest day",
              value: period.highest ? `${parse(period.highest.iso).getDate()} · ${formatMoney(period.highest.expense, currency, { compact: true })}` : "—",
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-muted/50 px-3 py-2">
              <p className="text-xs font-semibold text-muted-foreground">{stat.label}</p>
              <p className="text-sm font-bold tabular">{stat.value}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">
          {period.recordedDays} of {period.days} days have records
        </p>
      </div>

      <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-bold">
            {parse(selected).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          </h3>
          <span className="text-xs font-bold text-muted-foreground">{dayEntry.items.length} records</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-2 text-sm font-bold">
          <span className="rounded-full bg-brand-peach/70 px-3 py-1">-{formatMoney(dayEntry.expense, currency)}</span>
          <span className="rounded-full bg-brand-mint/70 px-3 py-1">+{formatMoney(dayEntry.income, currency)}</span>
        </div>

        {dayEntry.items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No transactions on this day.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {dayEntry.items.map((tx) => (
              <li key={tx.id} className="flex items-center gap-3 py-2.5">
                <CategoryIcon category={tx.category} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{tx.description || categoryLabel(tx.category, custom)}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {categoryLabel(tx.category, custom)}
                    {tx.merchant ? ` · ${tx.merchant}` : ""}
                  </p>
                </div>
                <span className={cn("shrink-0 text-sm font-bold tabular", tx.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-foreground")}>
                  {tx.type === "income" ? "+" : "-"}
                  {formatMoney(tx.amount, currency)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default TransactionCalendar;