// Every shop item, grouped the way the shop shows them. `slot` decides where
// the illustration is layered on the penguin: head, eyes or body.
export const OUTFIT_GROUPS = ["Head accessories", "Eyewear", "Clothing"];

export const OUTFITS = [
  {
    id: "bow",
    name: "Cute Pink Bow",
    price: 25,
    slot: "head",
    group: "Head accessories",
    swatch: "bg-brand-pink",
    blurb: "A soft rosy bow that sits on the left of the head.",
  },
  {
    id: "bow_lavender",
    name: "Lavender Bow",
    price: 25,
    slot: "head",
    group: "Head accessories",
    swatch: "bg-brand-lavender",
    blurb: "A dreamy lilac bow for calm money days.",
  },
  {
    id: "bow_yellow",
    name: "Pastel Yellow Bow",
    price: 25,
    slot: "head",
    group: "Head accessories",
    swatch: "bg-brand-butter",
    blurb: "Sunshine butter yellow, tied on the left.",
  },
  {
    id: "hat",
    name: "Cute Hat",
    price: 35,
    slot: "head",
    group: "Head accessories",
    swatch: "bg-brand-peach",
    blurb: "A little pastel hat that sits on top of the head.",
  },
  {
    id: "flower",
    name: "Flower Clip",
    price: 20,
    slot: "head",
    group: "Head accessories",
    swatch: "bg-brand-mint",
    blurb: "A tiny daisy tucked beside the ear.",
  },
  {
    id: "glasses",
    name: "Round Glasses",
    price: 30,
    slot: "eyes",
    group: "Eyewear",
    swatch: "bg-brand-sky",
    blurb: "Clever little frames, sitting right over the eyes.",
  },
  {
    id: "glasses_pink",
    name: "Pink Glasses",
    price: 35,
    slot: "eyes",
    group: "Eyewear",
    swatch: "bg-brand-pink",
    blurb: "Rosy frames for spotting small savings.",
  },
  {
    id: "glasses_lavender",
    name: "Lavender Glasses",
    price: 35,
    slot: "eyes",
    group: "Eyewear",
    swatch: "bg-brand-lavender",
    blurb: "Soft violet frames with a gentle glow.",
  },
  {
    id: "sunglasses",
    name: "Black Sunglasses",
    price: 40,
    slot: "eyes",
    group: "Eyewear",
    swatch: "bg-muted",
    blurb: "For sunny days and big savings.",
  },
  {
    id: "sunglasses_pink",
    name: "Pink Sunglasses",
    price: 40,
    slot: "eyes",
    group: "Eyewear",
    swatch: "bg-brand-pink",
    blurb: "Rose tinted lenses. Very cool penguin.",
  },
  {
    id: "shirt_pink",
    name: "Pastel Pink Shirt",
    price: 45,
    slot: "body",
    group: "Clothing",
    swatch: "bg-brand-pink",
    blurb: "A cosy shirt in soft marshmallow pink.",
  },
  {
    id: "shirt_lavender",
    name: "Lavender Shirt",
    price: 45,
    slot: "body",
    group: "Clothing",
    swatch: "bg-brand-lavender",
    blurb: "A lilac shirt with tiny shell buttons.",
  },
  {
    id: "outfit_mint",
    name: "Mint Green Outfit",
    price: 50,
    slot: "body",
    group: "Clothing",
    swatch: "bg-brand-mint",
    blurb: "A fresh mint romper for tidy budgets.",
  },
  {
    id: "dress",
    name: "Cute Dress",
    price: 60,
    slot: "body",
    group: "Clothing",
    swatch: "bg-brand-peach",
    blurb: "A swishy dress with a ribbon sash.",
  },
  {
    id: "seasonal",
    name: "Cozy Winter Outfit",
    price: 70,
    slot: "body",
    group: "Clothing",
    swatch: "bg-brand-sky",
    blurb: "A seasonal coat with a fluffy collar.",
  },
];

// Items from earlier versions. They still render on the penguin and stay in the
// wardrobe for anyone who already owns them.
export const LEGACY_OUTFITS = [
  { id: "party_hat", name: "Party Hat", price: 40, slot: "head", blurb: "Celebrate every milestone." },
  { id: "headphones", name: "Cozy Headphones", price: 45, slot: "head", blurb: "Lo-fi beats for budgeting." },
  { id: "crown", name: "Tiny Crown", price: 80, slot: "head", blurb: "For the ruler of the ledger." },
];

export const FOODS = [
  { id: "fish_cracker", name: "Fish Cracker", price: 5, emoji: "🐟", xp: 6, bond: 4 },
  { id: "shrimp", name: "Shrimp Snack", price: 8, emoji: "🦐", xp: 9, bond: 6 },
  { id: "ice_cream", name: "Ice Cream", price: 10, emoji: "🍦", xp: 12, bond: 8 },
  { id: "boba", name: "Boba Tea", price: 12, emoji: "🧋", xp: 14, bond: 9 },
  { id: "cake", name: "Berry Cake", price: 15, emoji: "🍰", xp: 18, bond: 12 },
];

export const ITEMS = [...OUTFITS, ...LEGACY_OUTFITS, ...FOODS];

export const itemById = (id) => ITEMS.find((item) => item.id === id);

export const outfitGroups = () =>
  OUTFIT_GROUPS.map((name) => ({ name, items: OUTFITS.filter((item) => item.group === name) }));

export const outfitIds = (equipped = {}) => Object.values(equipped || {}).filter(Boolean);

export const MILESTONES = [
  { level: 2, label: "Waddling along" },
  { level: 3, label: "Cozy companion" },
  { level: 5, label: "Budget buddy" },
  { level: 8, label: "Savings sidekick" },
  { level: 12, label: "Penguin of prosperity" },
];