import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Coins, Layers, Loader2, Target, TrendingUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { BackHeader } from "@/components/BackHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { predictMonth, summarize } from "@/lib/analytics";
import { formatMoney, monthKey, symbolFor } from "@/lib/finance";
import { COINS_FOR_GOAL, awardForSavingsGoal } from "@/lib/rewards";
import { useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/savings")({
  head: () => ({ meta: [{ title: "Savings · Penglowy" }] }),
  component: SavingsPage,
});

function SavingsPage() {
  const { profile, transactions, updateProfile } = useFinance();
  const currency = profile?.currency || "MYR";
  const summary = summarize(transactions, profile);
  const prediction = predictMonth(summary);
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);
  const rewarded = useRef(false);

  useEffect(() => {
    if (profile) setGoal(profile.savings_goal ? String(profile.savings_goal) : "");
  }, [profile?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!profile || rewarded.current) return;
    if (summary.goal > 0 && summary.savings >= summary.goal && profile.savings_reward_month !== monthKey()) {
      rewarded.current = true;
      awardForSavingsGoal(profile, updateProfile, summary.savings).then((paid) => {
        if (paid) toast.success(`Goal reached! +${COINS_FOR_GOAL} coins for you and your penguin`);
      });
    }
  }, [profile, summary.goal, summary.savings, updateProfile]);

  const save = async () => {
    setBusy(true);
    try {
      await updateProfile({ savings_goal: Number(goal) || 0 });
      toast.success("Savings goal saved");
    } catch {
      toast.error("Could not save your goal");
    } finally {
      setBusy(false);
    }
  };

  const pct = summary.savingsPct;
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const dash = (pct / 100) * circumference;
  const rewardPaid = profile?.savings_reward_month === monthKey();

  return (
    <div className="mx-auto max-w-3xl">
      <BackHeader title="Savings goal" />

      <Link
        to="/pots"
        className="mb-3 flex items-center gap-3 rounded-[var(--radius)] border border-border bg-card p-4 shadow-sm transition-colors hover:bg-muted"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-lavender/80">
          <Layers className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">Multiple savings pots</span>
          <span className="block text-xs text-muted-foreground">Save for a laptop, a trip and emergencies side by side</span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>

      <div className="space-y-4">
        <section className="rounded-[var(--radius)] border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
            <div className="relative flex items-center justify-center">
              <svg viewBox="0 0 160 160" className="h-40 w-40 -rotate-90" aria-hidden="true">
                <circle cx="80" cy="80" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="14" />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${circumference}`}
                />
              </svg>
              <div className="absolute text-center">
                <p className="font-figure text-2xl font-bold leading-none tabular">{pct}%</p>
                <p className="text-xs font-semibold text-muted-foreground">of goal</p>
              </div>
            </div>
            <div className="text-center sm:text-left">
              <p className="font-figure text-2xl font-bold tracking-tight tabular sm:text-3xl">
                {formatMoney(summary.savings, currency)}
              </p>
              <p className="text-sm text-muted-foreground">
                saved this month of {summary.goal > 0 ? formatMoney(summary.goal, currency) : "no goal yet"}
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-mint/70 px-3 py-1.5 text-sm font-bold">
                <Target className="h-4 w-4" aria-hidden="true" />
                {summary.goal > 0 ? `${formatMoney(Math.max(0, summary.goal - summary.savings), currency)} to go` : "Set a goal below"}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <Label htmlFor="savings-goal">Monthly savings goal</Label>
            <div className="flex gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-2xl border border-input bg-background px-4">
                <span className="text-sm font-bold text-muted-foreground">{symbolFor(currency)}</span>
                <Input
                  id="savings-goal"
                  inputMode="decimal"
                  value={goal}
                  onChange={(event) => setGoal(event.target.value)}
                  className="h-12 border-0 bg-transparent px-0 text-lg font-bold shadow-none focus-visible:ring-0"
                  placeholder="0.00"
                />
              </div>
              <Button onClick={save} disabled={busy} className="h-12 rounded-full px-5 text-sm font-bold">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : "Save"}
              </Button>
            </div>
          </div>

          <div className={`mt-4 flex items-center gap-2 rounded-2xl p-3 text-sm ${rewardPaid ? "bg-brand-mint/70" : "bg-brand-lavender/60"}`}>
            <Coins className="h-4 w-4 shrink-0" aria-hidden="true" />
            {rewardPaid ? (
              <span className="font-semibold">You earned your +{COINS_FOR_GOAL} coin goal reward this month. Well done!</span>
            ) : (
              <span>Reach your goal this month and you both get +{COINS_FOR_GOAL} coins.</span>
            )}
          </div>
        </section>

        <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <TrendingUp className="h-4 w-4" aria-hidden="true" /> At this pace
          </h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-secondary/50 p-3">
              <dt className="text-xs font-bold text-muted-foreground">Income this month</dt>
              <dd className="text-lg font-bold tabular">{formatMoney(summary.income, currency)}</dd>
            </div>
            <div className="rounded-2xl bg-accent p-3">
              <dt className="text-xs font-bold text-muted-foreground">Spent this month</dt>
              <dd className="text-lg font-bold tabular">{formatMoney(summary.expense, currency)}</dd>
            </div>
            <div className="rounded-2xl bg-brand-butter/60 p-3">
              <dt className="text-xs font-bold text-muted-foreground">Projected month-end balance</dt>
              <dd className="text-lg font-bold tabular">{formatMoney(prediction.projectedBalance, currency)}</dd>
            </div>
            <div className="rounded-2xl bg-brand-lavender/60 p-3">
              <dt className="text-xs font-bold text-muted-foreground">On track for your goal?</dt>
              <dd className="text-lg font-bold">
                {summary.goal === 0 ? "Set a goal" : prediction.willReachGoal ? "Looking likely" : "Needs a little push"}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">
            These are estimates based on your recorded spending so far, not guarantees.
          </p>
        </section>
      </div>
    </div>
  );
}