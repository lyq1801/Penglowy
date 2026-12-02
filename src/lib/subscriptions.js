// Recurring payment maths shared by the subscription tracker and the dashboard.
export const FREQUENCIES = [
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Every 3 months" },
  { id: "yearly", label: "Yearly" },
  { id: "custom", label: "Custom interval" },
];

export const PAYMENT_METHODS = ["Card", "Bank account", "E-wallet", "Cash", "Auto-debit"];

export const REMINDER_OPTIONS = [
  { id: 1, label: "1 day before" },
  { id: 3, label: "3 days before" },
  { id: 7, label: "7 days before" },
];

export const parseDay = (iso) => {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
};

export const dayISO = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const addDays = (iso, days) => {
  const date = parseDay(iso);
  date.setDate(date.getDate() + Number(days || 0));
  return dayISO(date);
};

export const frequencyLabel = (subscription) =>
  subscription?.frequency === "custom"
    ? `Every ${subscription.custom_days || 30} days`
    : FREQUENCIES.find((f) => f.id === subscription?.frequency)?.label || "Monthly";

// The next billing date after one payment.
export const nextDate = (iso, frequency, customDays = 30) => {
  const date = parseDay(iso);
  if (frequency === "weekly") date.setDate(date.getDate() + 7);
  else if (frequency === "quarterly") date.setMonth(date.getMonth() + 3);
  else if (frequency === "yearly") date.setFullYear(date.getFullYear() + 1);
  else if (frequency === "custom") date.setDate(date.getDate() + Math.max(1, Number(customDays) || 30));
  else date.setMonth(date.getMonth() + 1);
  return dayISO(date);
};

// What this subscription costs per month, whatever its billing rhythm.
export const monthlyCost = (subscription) => {
  const amount = Number(subscription?.amount) || 0;
  switch (subscription?.frequency) {
    case "weekly":
      return (amount * 52) / 12;
    case "quarterly":
      return amount / 3;
    case "yearly":
      return amount / 12;
    case "custom":
      return amount * (30.44 / Math.max(1, Number(subscription?.custom_days) || 30));
    default:
      return amount;
  }
};

export const daysUntil = (iso) => {
  const today = parseDay(dayISO(new Date()));
  const target = parseDay(iso);
  return Math.round((target - today) / 86_400_000);
};

export const dueState = (subscription) => {
  const days = daysUntil(subscription?.next_payment_date);
  if (days < 0) return { days, tone: "overdue", label: `Overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}` };
  if (days === 0) return { days, tone: "today", label: "Due today" };
  if (days === 1) return { days, tone: "soon", label: "Due tomorrow" };
  if (days <= 7) return { days, tone: "soon", label: `Due in ${days} days` };
  return { days, tone: "later", label: `Due in ${days} days` };
};

export const needsReminder = (subscription) =>
  subscription?.status === "active" && daysUntil(subscription?.next_payment_date) <= (subscription?.reminder_days ?? 3);

// Active subscriptions that are due now or coming up, soonest first.
export const upcomingSubscriptions = (subscriptions = []) =>
  subscriptions
    .filter((subscription) => subscription.status === "active")
    .sort((a, b) => daysUntil(a.next_payment_date) - daysUntil(b.next_payment_date));

export const totalMonthlyCost = (subscriptions = []) =>
  subscriptions
    .filter((subscription) => subscription.status === "active")
    .reduce((sum, subscription) => sum + monthlyCost(subscription), 0);