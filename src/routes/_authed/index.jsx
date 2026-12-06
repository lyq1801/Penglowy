import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { HeroArrival } from "@/components/dashboard/HeroArrival";
import { BalanceCard } from "@/components/dashboard/BalanceCard";
import { SavingsCard } from "@/components/dashboard/SavingsCard";
import { PetStatusCard } from "@/components/dashboard/PetStatusCard";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { InsightCallout } from "@/components/dashboard/InsightCallout";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { BudgetAlert } from "@/components/dashboard/BudgetAlert";
import { SplitBanner } from "@/components/dashboard/SplitBanner";
import { UpcomingPayments } from "@/components/dashboard/UpcomingPayments";
import { WeeklyReportCard } from "@/components/dashboard/WeeklyReportCard";
import { detectBehaviour, summarize } from "@/lib/analytics";
import { categoryLabel, formatMoney, monthKey, xpForLevel } from "@/lib/finance";
import { outfitIds } from "@/lib/petItems";
import { COINS_FOR_GOAL, awardForSavingsGoal } from "@/lib/rewards";
import { useFinance } from "@/lib/useFinance";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Penglowy · Home" }] }),
  component: HomePage,
});

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

function HomePage() {
  const { user } = useAuth();
  const { profile, transactions, isLoading, updateProfile } = useFinance();
  const rewarded = useRef(false);

  const summary = summarize(transactions, profile);
  const behaviour = detectBehaviour(transactions);
  const currency = profile?.currency || "MYR";
  const petName = profile?.pet_name || "Mochi";
  const level = profile?.pet_level || 1;
  const xpTarget = xpForLevel(level);

  useEffect(() => {
    if (!profile || rewarded.current) return;
    if (summary.goal > 0 && summary.savings >= summary.goal && profile.savings_reward_month !== monthKey()) {
      rewarded.current = true;
      awardForSavingsGoal(profile, updateProfile, summary.savings).then((paid) => {
        if (paid) toast.success(`Savings goal reached! +${COINS_FOR_GOAL} coins for you and ${petName}`);
      });
    }
  }, [profile, summary.goal, summary.savings, updateProfile, petName]);

  if (isLoading || !profile) {
    return (
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-[var(--radius)] bg-muted" />
        <div className="grid gap-4 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-56 animate-pulse rounded-[var(--radius)] bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  const name = (profile.display_name || user?.full_name || "friend").split(" ")[0];
  const pct = summary.budgetLimit > 0 ? Math.round((summary.expense / summary.budgetLimit) * 100) : 0;

  const insight =
    transactions.length === 0
      ? "Record your first expense and I will start growing with you."
      : summary.budgetLimit > 0
        ? `You've used ${pct}% of your budget with ${summary.daysLeft} days to go. ${petName} is proud of you for tracking it.`
        : summary.savings > 0
          ? `You've saved ${formatMoney(summary.savings, currency)} this month. Keep going!`
          : "Every record helps. Add one more today and your penguin grows.";

  const alert =
    behaviour.length > 0
      ? `You spent ${formatMoney(behaviour[0].current, currency)} on ${categoryLabel(behaviour[0].category)} this week, ${behaviour[0].pct}% more than your average weekly spend.`
      : null;

  return (
    <div className="space-y-4">
      <HeroArrival
        name={name}
        greeting={greeting()}
        coins={profile.coins || 0}
        petName={petName}
        petLevel={level}
        xp={profile.pet_xp || 0}
        xpTarget={xpTarget}
        outfit={outfitIds(profile.equipped)}
        variant={profile.pet_variant}
        moodLine="growing with your healthy money habits"
      />

      <QuickActions />

      <BudgetAlert
        pct={pct}
        over={summary.budgetLimit > 0 && summary.expense > summary.budgetLimit}
        remaining={summary.expense - summary.budgetLimit}
        currency={currency}
        formatMoney={formatMoney}
      />

      <SplitBanner />

      <div className="grid gap-4 lg:grid-cols-3">
        <SavingsCard goal={summary.goal} saved={summary.savings} currency={currency} />
        <BalanceCard
          balance={summary.balance}
          income={summary.income}
          expense={summary.expense}
          budgetLimit={summary.budgetLimit}
          budgetSpent={summary.expense}
          safeToSpend={summary.safeToSpend}
          currency={currency}
        />
        <PetStatusCard
          petName={petName}
          level={level}
          xp={profile.pet_xp || 0}
          xpTarget={xpTarget}
          bond={profile.pet_bond || 0}
          outfit={outfitIds(profile.equipped)}
          variant={profile.pet_variant}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <WeeklyReportCard transactions={transactions} currency={currency} />
        <UpcomingPayments currency={currency} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentTransactions transactions={transactions.slice(0, 5)} currency={currency} />
        <InsightCallout insight={insight} alert={alert} />
      </div>
    </div>
  );
}