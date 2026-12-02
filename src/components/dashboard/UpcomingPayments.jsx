import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SectionCard } from "@/components/SectionCard";
import { useAuth } from "@/lib/AuthContext";
import { formatMoney } from "@/lib/finance";
import { dueState, upcomingSubscriptions } from "@/lib/subscriptions";

const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);

// The next few subscription payments, read from the same data as the tracker.
export function UpcomingPayments({ currency = "MYR" }) {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ["subscriptions", user?.id],
    queryFn: async () => rows(await base44.entities.Subscription.list({ sort: "created_date", limit: 100 })),
    enabled: !!user,
    staleTime: 15_000,
  });

  const upcoming = upcomingSubscriptions(query.data ?? []).slice(0, 3);

  return (
    <SectionCard
      title="Upcoming payments"
      action={
        <Link to="/subscriptions" className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-xs font-bold text-muted-foreground hover:text-foreground">
          Manage <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {upcoming.length === 0 ? (
        <p className="py-2 text-sm text-muted-foreground">
          No subscriptions yet.{" "}
          <Link to="/subscriptions" className="font-bold text-foreground underline">
            Add one
          </Link>{" "}
          so nothing slips through.
        </p>
      ) : (
        <ul className="space-y-2">
          {upcoming.map((subscription) => {
            const state = dueState(subscription);
            return (
              <li key={subscription.id} className="flex items-center gap-2.5">
                <CategoryIcon category={subscription.category || "bills"} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{subscription.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{state.label}</p>
                </div>
                <span className="shrink-0 text-sm font-bold tabular">{formatMoney(subscription.amount, currency)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

export default UpcomingPayments;