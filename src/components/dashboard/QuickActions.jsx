import { Link } from "@tanstack/react-router";
import { CalendarDays, Plus, Repeat, ScanLine, Target, Wallet } from "lucide-react";

const ACTIONS = [
  { label: "Snap & Track", to: "/scan", icon: ScanLine, tone: "bg-brand-pink/70" },
  { label: "Add Record", to: "/add", icon: Plus, tone: "bg-brand-mint/80" },
  { label: "Budget", to: "/budget", icon: Wallet, tone: "bg-brand-peach/80" },
  { label: "Savings", to: "/savings", icon: Target, tone: "bg-brand-lavender/80" },
  { label: "Calendar", to: "/calendar", icon: CalendarDays, tone: "bg-brand-butter/90" },
  { label: "Subscriptions", to: "/subscriptions", icon: Repeat, tone: "bg-brand-sky/70" },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-3 gap-2 lg:grid-cols-6">
      {ACTIONS.map((action) => (
        <Link
          key={action.to}
          to={action.to}
          className="flex min-h-[4.5rem] flex-col items-center justify-center gap-1.5 rounded-2xl border border-border bg-card px-1 py-2 text-center text-xs font-bold leading-tight text-foreground shadow-sm transition-colors hover:bg-muted"
        >
          <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${action.tone}`}>
            <action.icon className="h-4 w-4" aria-hidden="true" />
          </span>
          {action.label}
        </Link>
      ))}
    </div>
  );
}

export default QuickActions;