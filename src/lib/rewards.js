import { addBond, addCareDay, applyXp, monthKey } from "@/lib/finance";

export const COINS_PER_TRANSACTION = 2;
export const COINS_FOR_GOAL = 50;
export const XP_PER_TRANSACTION = 10;

const dayBefore = (iso) => {
  const date = new Date(iso);
  date.setDate(date.getDate() - 1);
  return date.toISOString().slice(0, 10);
};

// +2 coins and companion experience for every recorded transaction.
export async function awardForTransaction(profile, updateProfile) {
  if (!profile) return null;
  const today = new Date().toISOString().slice(0, 10);
  const next = applyXp(profile, XP_PER_TRANSACTION);
  const care = addCareDay(profile, today);
  const streak =
    profile.last_record_date === today
      ? profile.streak || 1
      : profile.last_record_date === dayBefore(today)
        ? (profile.streak || 0) + 1
        : 1;

  await updateProfile({
    coins: (profile.coins || 0) + COINS_PER_TRANSACTION,
    pet_level: next.pet_level,
    pet_xp: next.pet_xp,
    pet_bond: addBond(profile.pet_bond, 1),
    last_record_date: today,
    streak,
    ...care,
  });
  return next;
}

// +50 coins the first time a month's savings reach the goal.
export async function awardForSavingsGoal(profile, updateProfile, saved) {
  if (!profile || !profile.savings_goal || saved < profile.savings_goal) return false;
  const month = monthKey();
  if (profile.savings_reward_month === month) return false;
  const next = applyXp(profile, 40);
  await updateProfile({
    coins: (profile.coins || 0) + COINS_FOR_GOAL,
    savings_reward_month: month,
    pet_level: next.pet_level,
    pet_xp: next.pet_xp,
    pet_bond: addBond(profile.pet_bond, 6),
  });
  return true;
}