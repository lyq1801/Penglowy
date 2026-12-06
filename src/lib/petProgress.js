// Level stages and achievement badges, all derived from the profile itself so
// progression can never drift out of sync with the pet's real state.

// Appearance stages: each stage is its own character illustration in
// src/components/Penguin.jsx — different body proportions, face and feathers —
// not just extra accessories. Every stage also names the range so badges and
// the pet page describe the same progression with the same words.
export const STAGES = [
  { id: "baby", minLevel: 1, name: "Baby Penguin", blurb: "A tiny fluffball still wearing its eggshell." },
  { id: "little", minLevel: 3, name: "Little Penguin", blurb: "First scarf, first proud little waddles." },
  { id: "growing", minLevel: 5, name: "Growing Penguin", blurb: "Confident stance, a shiny pin on the scarf." },
  { id: "evolved", minLevel: 8, name: "Fully Evolved Penguin", blurb: "A radiant grown-up penguin with a golden glow." },
];

export const petStage = (level = 1) =>
  STAGES.slice()
    .reverse()
    .find((stage) => level >= stage.minLevel) || STAGES[0];

// The next stage above `level`, or null once the penguin is fully grown.
export const nextStage = (level = 1) => STAGES.find((stage) => stage.minLevel > level) || null;

// Every achievement is a pure function of the profile, so unlocking is
// automatic, idempotent and identical everywhere it is computed.
export const ACHIEVEMENTS = [
  {
    id: "first_steps",
    name: "First Steps",
    blurb: "Reach Level 2",
    icon: "egg",
    tone: "mint",
    metric: "level",
    target: 2,
    unlocked: (p) => (p?.pet_level || 1) >= 2,
    progress: (p) => ({ value: p?.pet_level || 1, target: 2 }),
  },
  {
    id: "growing_penguin",
    name: "Growing Penguin",
    blurb: "Reach Level 5", // matches the stage that unlocks at level 5
    icon: "sprout",
    tone: "lavender",
    metric: "level",
    target: 5,
    unlocked: (p) => (p?.pet_level || 1) >= 5,
    progress: (p) => ({ value: p?.pet_level || 1, target: 5 }),
  },
  {
    id: "dedicated_caregiver",
    name: "Dedicated Caregiver",
    blurb: "Care for your penguin on 7 different days",
    icon: "heart",
    tone: "pink",
    metric: "care_days",
    target: 7,
    unlocked: (p) => (p?.care_days || 0) >= 7,
    progress: (p) => ({ value: p?.care_days || 0, target: 7 }),
  },
  {
    id: "big_milestone",
    name: "Big Milestone",
    blurb: "Reach Level 10",
    icon: "star",
    tone: "butter",
    metric: "level",
    target: 10,
    unlocked: (p) => (p?.pet_level || 1) >= 10,
    progress: (p) => ({ value: p?.pet_level || 1, target: 10 }),
  },
  {
    id: "consistent_care",
    name: "Consistent Care",
    blurb: "Care for your penguin on 30 different days",
    icon: "calendar",
    tone: "sky",
    metric: "care_days",
    target: 30,
    unlocked: (p) => (p?.care_days || 0) >= 30,
    progress: (p) => ({ value: p?.care_days || 0, target: 30 }),
  },
  {
    id: "best_friends",
    name: "Best Friends Forever",
    blurb: "Fill the bond meter to 100",
    icon: "sparkles",
    tone: "peach",
    metric: "bond",
    target: 100,
    unlocked: (p) => (p?.pet_bond || 0) >= 100,
    progress: (p) => ({ value: p?.pet_bond || 0, target: 100 }),
  },
];

export const unlockedAchievements = (profile) =>
  ACHIEVEMENTS.filter((achievement) => achievement.unlocked(profile));
