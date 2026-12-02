import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SectionCard } from "@/components/SectionCard";
import { formatMoney } from "@/lib/finance";
import { buildWeek } from "@/lib/weekly";

// A compact preview of the current Monday-to-Sunday report.
export function WeeklyReportCard({ transactions = [], currency = "MYR" }) {
  const week = buildWeek(transactions, 0);
  const max = Math.max(...week.days.map((day) => day.expense), 1);

  return (
    <SectionCard
      title="This week"
      subtitle={week.label}
      action={
        <Link to="/weekly" className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-xs font-bold text-muted-foreground hover:text-foreground">
          Full report <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      <div className="grid grid-cols-3 gap-2">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">Spent</p>
          <p className="text-sm font-bold tabular">{formatMoney(week.expense, currency)}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-muted-foreground">Earned</p>
          <p className="text-sm font-bold tabular text-emerald-600 dark:text-emerald-400">{formatMoney(week.income, currency)}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-muted-foreground">Net</p>
          <p className="text-sm font-bold tabular">{formatMoney(week.net, currency)}</p>
        </div>
      </div>

      <div className="mt-3 flex h-16 items-end gap-1.5">
        {week.days.map((day) => (
          <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
            <div
              className="w-full rounded-t-lg bg-brand-lavender"
              style={{ height: `${Math.max(4, (day.expense / max) * 52)}px` }}
              title={`${day.weekday}: ${formatMoney(day.expense, currency)}`}
            />
            <span className="text-[0.6rem] font-bold text-muted-foreground">{day.weekday.slice(0, 1)}</span>
          </div>
        ))}
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {week.count === 0 ? "Nothing recorded this week yet." : `${week.count} records · average ${formatMoney(week.average, currency)} a day`}
      </p>
    </SectionCard>
  );
}

export default WeeklyReportCard;