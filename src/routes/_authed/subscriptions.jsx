import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { BackHeader } from "@/components/BackHeader";
import { SubscriptionCard } from "@/components/subscriptions/SubscriptionCard";
import { SubscriptionForm } from "@/components/subscriptions/SubscriptionForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";
import { formatMoney } from "@/lib/finance";
import { awardForTransaction } from "@/lib/rewards";
import {
  dayISO,
  daysUntil,
  dueState,
  needsReminder,
  nextDate,
  parseDay,
  totalMonthlyCost,
  upcomingSubscriptions,
} from "@/lib/subscriptions";
import { useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/subscriptions")({
  head: () => ({ meta: [{ title: "Subscriptions · Penglowy" }] }),
  component: SubscriptionsPage,
});

const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);

function SubscriptionsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { profile, transactions, reload, updateProfile } = useFinance();
  const currency = profile?.currency || "MYR";
  const key = ["subscriptions", user?.id];

  const subscriptionsQuery = useQuery({
    queryKey: key,
    queryFn: async () => rows(await base44.entities.Subscription.list({ sort: "created_date", limit: 100 })),
    enabled: !!user,
    staleTime: 15_000,
  });
  const subscriptions = subscriptionsQuery.data ?? [];
  const reloadSubscriptions = () => queryClient.invalidateQueries({ queryKey: ["subscriptions"] });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const active = upcomingSubscriptions(subscriptions);
  const paused = subscriptions.filter((subscription) => subscription.status !== "active");
  const reminders = active.filter(needsReminder);
  const monthly = totalMonthlyCost(subscriptions);

  async function markPaid(subscription) {
    const due = subscription.next_payment_date;
    if (transactions.some((tx) => tx.subscription_id === subscription.id && tx.date === due)) {
      toast.info(`${subscription.name} is already recorded for this billing date`);
      return;
    }
    setBusyId(subscription.id);
    try {
      await base44.entities.Transaction.create({
        amount: Number(subscription.amount) || 0,
        type: "expense",
        category: subscription.category || "bills",
        description: subscription.name,
        merchant: subscription.name,
        date: due,
        account: subscription.payment_method || "Card",
        source: "subscription",
        subscription_id: subscription.id,
      });
      await base44.entities.Subscription.update(subscription.id, {
        last_paid_date: due,
        next_payment_date: nextDate(due, subscription.frequency, subscription.custom_days),
      });
      await awardForTransaction(profile, updateProfile);
      await Promise.all([reload(), reloadSubscriptions()]);
      toast.success(`${subscription.name} recorded as paid`);
    } catch {
      toast.error("Could not record that payment");
    } finally {
      setBusyId(null);
    }
  }

  async function setStatus(subscription, status) {
    try {
      await base44.entities.Subscription.update(subscription.id, { status });
      await reloadSubscriptions();
      toast.success(
        status === "active"
          ? `${subscription.name} reactivated`
          : status === "cancelled"
            ? `${subscription.name} cancelled`
            : `${subscription.name} paused`,
      );
    } catch {
      toast.error("Could not change that subscription");
    }
  }

  const toggleStatus = (subscription) => setStatus(subscription, subscription.status === "active" ? "paused" : "active");
  const cancelSubscription = (subscription) => setStatus(subscription, "cancelled");

  async function remove(subscription) {
    try {
      await base44.entities.Subscription.delete(subscription.id);
      await reloadSubscriptions();
      toast.success(`${subscription.name} deleted`);
    } catch {
      toast.error("Could not delete that subscription");
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <BackHeader
        title="Subscriptions"
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
            className="h-11 rounded-full px-4 text-sm font-bold"
          >
            <Plus className="mr-1 h-4 w-4" aria-hidden="true" /> Add
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground">Monthly cost</p>
          <p className="font-figure text-lg font-bold tabular">{formatMoney(monthly, currency)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground">Active</p>
          <p className="font-figure text-lg font-bold tabular">{active.length}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground">Next payment</p>
          <p className="font-display text-lg font-bold">
            {active[0] ? parseDay(active[0].next_payment_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—"}
          </p>
        </div>
      </div>

      {reminders.length > 0 && (
        <div className="rounded-2xl border border-border bg-brand-butter/60 p-3">
          <p className="flex items-center gap-1.5 text-sm font-bold">
            <Bell className="h-4 w-4" aria-hidden="true" /> {reminders.length} payment{reminders.length === 1 ? "" : "s"} coming up
          </p>
          <ul className="mt-1 space-y-0.5">
            {reminders.map((subscription) => {
              const days = daysUntil(subscription.next_payment_date);
              return (
                <li key={subscription.id} className="text-sm text-foreground/80">
                  {subscription.name} · {formatMoney(subscription.amount, currency)} ·{" "}
                  {days < 0 ? `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue` : days === 0 ? "due today" : `in ${days} day${days === 1 ? "" : "s"}`}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
        <h2 className="text-base font-bold">Active subscriptions</h2>
        {subscriptionsQuery.isLoading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading your subscriptions…</p>
        ) : active.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-bold">No subscriptions yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Add Netflix, Spotify or your phone bill and Penglowy will remind you before each payment.</p>
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {active.map((subscription) => (
              <SubscriptionCard
                key={subscription.id}
                subscription={subscription}
                state={dueState(subscription)}
                currency={currency}
                busy={busyId === subscription.id}
                onPay={markPaid}
                onEdit={(item) => {
                  setEditing(item);
                  setOpen(true);
                }}
                onToggle={toggleStatus}
                onCancel={cancelSubscription}
                onDelete={remove}
              />
            ))}
          </ul>
        )}
      </div>

      {paused.length > 0 && (
        <div className="rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm">
          <h2 className="text-base font-bold">Paused &amp; cancelled</h2>
          <ul className="mt-3 space-y-2">
            {paused.map((subscription) => (
              <SubscriptionCard
                key={subscription.id}
                subscription={subscription}
                state={dueState(subscription)}
                currency={currency}
                busy={busyId === subscription.id}
                onPay={markPaid}
                onEdit={(item) => {
                  setEditing(item);
                  setOpen(true);
                }}
                onToggle={toggleStatus}
                onDelete={remove}
              />
            ))}
          </ul>
        </div>
      )}

      <p className="text-center text-xs text-muted-foreground">
        A payment is only recorded as an expense after you confirm it.
      </p>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto scroll-contain">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit subscription" : "New subscription"}</DialogTitle>
          </DialogHeader>
          <SubscriptionForm
            initial={editing}
            onCancel={() => setOpen(false)}
            onSaved={async () => {
              setOpen(false);
              await reloadSubscriptions();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}