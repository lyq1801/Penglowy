import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Plus, ReceiptText, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { BackHeader } from "@/components/BackHeader";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/finance";
import { useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/split/")({
  head: () => ({ meta: [{ title: "Bill Splitter · Penglowy" }] }),
  component: SplitHubPage,
});

const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);

function SplitHubPage() {
  const { profile } = useFinance();
  const currency = profile?.currency || "MYR";

  const query = useQuery({
    queryKey: ["bills"],
    queryFn: async () => rows(await base44.entities.BillSplit.filter({}, { sort: "-created_date", limit: 50 })),
    staleTime: 10_000,
  });

  const bills = query.data ?? [];

  return (
    <div className="space-y-4">
      <BackHeader
        title="Bill Splitter"
        action={
          <Button asChild className="h-11 rounded-full px-4 text-sm font-bold">
            <Link to="/split/new">
              <Plus className="h-4 w-4" aria-hidden="true" /> New split
            </Link>
          </Button>
        }
      />

      <section className="rounded-[var(--radius)] border border-border bg-gradient-to-br from-brand-peach/60 via-brand-butter/40 to-brand-mint/40 p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-card/90">
            <ReceiptText className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold">Split a restaurant bill</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Snap the receipt, share one link, and everyone picks what they ate. Charges are spread fairly and the
              shares always add up to the printed total.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
        <h2 className="mb-3 font-display text-base font-bold">Your bills</h2>
        {query.isLoading ? (
          <div className="space-y-2">
            {[0, 1].map((index) => (
              <div key={index} className="h-16 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : bills.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-bold">No bills yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Scan a receipt to start your first split.</p>
            <Button asChild className="mt-4 h-11 rounded-full px-5 text-sm font-bold">
              <Link to="/split/new">Scan a receipt</Link>
            </Button>
          </div>
        ) : (
          <ul className="space-y-2">
            {bills.map((bill) => (
              <li key={bill.id}>
                <Link
                  to="/split/$billId"
                  params={{ billId: bill.id }}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-3 transition-colors hover:bg-muted"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-pink/60 cat-ink-pink">
                    <Users className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{bill.restaurant}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {bill.created_date
                        ? new Date(bill.created_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })
                        : ""}
                      {" · "}
                      {bill.status === "finalized" ? "Finalised" : "Open"}
                    </span>
                  </span>
                  <span className="tabular shrink-0 text-sm font-bold">
                    {formatMoney(bill.total, bill.currency || currency)}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}