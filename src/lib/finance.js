export const CURRENCIES = [
  { code: "MYR", symbol: "RM" },
  { code: "SGD", symbol: "S$" },
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "IDR", symbol: "Rp" },
  { code: "PHP", symbol: "₱" },
  { code: "THB", symbol: "฿" },
  { code: "INR", symbol: "₹" },
  { code: "AUD", symbol: "A$" },
];

export const symbolFor = (currency = "MYR") =>
  CURRENCIES.find((c) => c.code === currency)?.symbol || currency;

export const formatMoney = (value, currency = "MYR", { compact = false } = {}) => {
  const amount = Number(value) || 0;
  const sign = amount < 0 ? "-" : "";
  const absolute = Math.abs(amount);
  if (compact && absolute >= 1000) {
    return `${sign}${symbolFor(currency)}${(absolute / 1000).toFixed(1)}k`;
  }
  return `${sign}${symbolFor(currency)}${absolute.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

// Cute, pastel category identity used everywhere a category appears.
// `color` keys map to the pastel palette below, `icon` keys to the icon set
// in CategoryIcon. Expense and income categories never mix.
export const CATEGORY_TONES = {
  pink: "bg-brand-pink/60 cat-ink-pink",
  mint: "bg-brand-mint/70 cat-ink-mint",
  butter: "bg-brand-butter/80 cat-ink-butter",
  lavender: "bg-brand-lavender/80 cat-ink-lavender",
  peach: "bg-brand-peach/80 cat-ink-peach",
  sky: "bg-brand-sky/60 cat-ink-sky",
  neutral: "bg-muted cat-ink-neutral",
};

export const CATEGORY_COLORS = [
  { id: "pink", label: "Pink" },
  { id: "mint", label: "Mint" },
  { id: "butter", label: "Butter" },
  { id: "lavender", label: "Lavender" },
  { id: "peach", label: "Peach" },
  { id: "sky", label: "Sky" },
  { id: "neutral", label: "Grey" },
];

export const CATEGORY_ICONS = [
  "coffee",
  "basket",
  "bus",
  "bag",
  "receipt",
  "gamepad",
  "stethoscope",
  "book",
  "droplet",
  "plane",
  "gift",
  "sparkles",
  "wallet",
  "handcoins",
  "laptop",
  "briefcase",
  "graduation",
  "trending",
  "refund",
  "piggy",
  "home",
  "paw",
];

export const EXPENSE_CATEGORIES = [
  { id: "food", label: "Food & Drinks", icon: "coffee", color: "peach", type: "expense" },
  { id: "groceries", label: "Groceries", icon: "basket", color: "mint", type: "expense" },
  { id: "transport", label: "Transport", icon: "bus", color: "sky", type: "expense" },
  { id: "shopping", label: "Shopping", icon: "bag", color: "pink", type: "expense" },
  { id: "bills", label: "Bills & Utilities", icon: "receipt", color: "butter", type: "expense" },
  { id: "entertainment", label: "Entertainment", icon: "gamepad", color: "lavender", type: "expense" },
  { id: "health", label: "Health & Medical", icon: "stethoscope", color: "mint", type: "expense" },
  { id: "education", label: "Education", icon: "book", color: "lavender", type: "expense" },
  { id: "personal_care", label: "Personal Care", icon: "droplet", color: "pink", type: "expense" },
  { id: "travel", label: "Travel", icon: "plane", color: "sky", type: "expense" },
  { id: "gifts", label: "Gifts", icon: "gift", color: "pink", type: "expense" },
  { id: "other", label: "Other Expenses", icon: "sparkles", color: "neutral", type: "expense" },
];

export const INCOME_CATEGORIES = [
  { id: "salary", label: "Salary", icon: "wallet", color: "mint", type: "income" },
  { id: "allowance", label: "Allowance", icon: "handcoins", color: "butter", type: "income" },
  { id: "freelance", label: "Freelance", icon: "laptop", color: "sky", type: "income" },
  { id: "business", label: "Business Income", icon: "briefcase", color: "lavender", type: "income" },
  { id: "scholarship", label: "Scholarship", icon: "graduation", color: "butter", type: "income" },
  { id: "investment", label: "Investment Returns", icon: "trending", color: "mint", type: "income" },
  { id: "gift_received", label: "Gifts Received", icon: "gift", color: "pink", type: "income" },
  { id: "refund", label: "Refunds", icon: "refund", color: "lavender", type: "income" },
  { id: "other_income", label: "Other Income", icon: "sparkles", color: "neutral", type: "income" },
];

export const CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

const labelFromId = (id = "") =>
  String(id)
    .split(/[_-]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ") || "Other";

// Built-in categories for one type, plus the member's own custom ones.
export const categoriesFor = (type, custom = []) => [
  ...(type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES),
  ...(custom || []).filter((c) => !type || c.type === type),
];

export const categoryMeta = (id, custom = []) =>
  [...CATEGORIES, ...(custom || [])].find((c) => c.id === id) || {
    id,
    label: labelFromId(id),
    icon: "sparkles",
    color: "neutral",
    type: "expense",
  };

export const categoryLabel = (id, custom = []) => categoryMeta(id, custom).label;

export const categoryTone = (meta) => CATEGORY_TONES[meta?.color] || CATEGORY_TONES.neutral;

export const SOURCE_LABELS = {
  manual: "Manual",
  receipt: "Receipt scan",
  bank: "Bank scan",
  photo: "Photo to expense",
  subscription: "Subscription",
  split: "Bill split",
};

export const monthKey = (date = new Date()) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

export const monthLabel = (key) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

// Level curve: each level needs a little more than the last.
export const xpForLevel = (level = 1) => 100 + (Math.max(1, level) - 1) * 25;

// A stronger bond makes every experience gain count for more.
export const bondMultiplier = (bond = 0) => 1 + Math.min(100, Math.max(0, bond)) / 100;

export const applyXp = (profile, baseAmount) => {
  const gain = Math.round(baseAmount * bondMultiplier(profile?.pet_bond ?? 0));
  let level = profile?.pet_level || 1;
  let xp = (profile?.pet_xp || 0) + gain;
  let leveled = 0;
  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
    leveled += 1;
  }
  return { pet_level: level, pet_xp: xp, gain, leveled };
};

export const addBond = (bond, amount) => Math.min(100, Math.max(0, (bond || 0) + amount));

// Counts a calendar day of pet care (feeding, petting, recording a
// transaction…) exactly once, no matter how many care actions happened.
export const addCareDay = (profile, dateKey = new Date().toISOString().slice(0, 10)) => {
  const careDays = profile?.care_days || [];
  if (profile?.last_care_date === dateKey) return { care_days: careDays };
  return { care_days: [...careDays, dateKey].slice(-400), last_care_date: dateKey };
};