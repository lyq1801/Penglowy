import { createFileRoute, Link } from "@tanstack/react-router";
import { List } from "lucide-react";
import { BackHeader } from "@/components/BackHeader";
import { TransactionCalendar } from "@/components/TransactionCalendar";
import { useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/calendar")({
  head: () => ({ meta: [{ title: "Calendar · Penglowy" }] }),
  component: CalendarPage,
});

function CalendarPage() {
  const { profile, transactions, isLoading } = useFinance();
  const currency = profile?.currency || "MYR";

  return (
    <div className="mx-auto max-w-4xl space-y-3">
      <BackHeader
        title="Calendar"
        action={
          <div className="flex items-center gap-1 rounded-full bg-muted p-1">
            <Link to="/transactions" className="rounded-full px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
              List
            </Link>
            <span className="rounded-full bg-card px-3 py-1.5 text-xs font-bold shadow-sm">Calendar</span>
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          <div className="h-80 animate-pulse rounded-[var(--radius)] bg-muted" />
          <div className="h-40 animate-pulse rounded-[var(--radius)] bg-muted" />
        </div>
      ) : (
        <TransactionCalendar transactions={transactions} currency={currency} />
      )}

      <Link to="/transactions" className="flex min-h-11 items-center justify-center gap-1.5 text-sm font-bold text-muted-foreground hover:text-foreground">
        <List className="h-4 w-4" aria-hidden="true" /> Back to the list view
      </Link>
    </div>
  );
}