// Shared metadata for the five minigames: names, instructions, illustrations
// and the reward wording shown on the cards and the play screen.
export const GAMES = [
  {
    id: "catch_fish",
    name: "Catch the Fish",
    emoji: "🐟",
    tone: "from-brand-sky/80 via-brand-sky/40 to-brand-lavender/60",
    blurb: "Fish fall from the top. Slide Pip left and right to catch them and dodge the boots.",
    duration: "30 seconds",
    reward: "Up to 25 coins · XP · bond",
    how: [
      "Fish fall from the top of the pool.",
      "Move Pip with the arrow keys, the on-screen buttons, or by dragging.",
      "Each fish is 1 point. Boots cost you a point.",
      "The round ends when the 30 second timer runs out.",
    ],
  },
  {
    id: "memory_match",
    name: "Memory Match",
    emoji: "🃏",
    tone: "from-brand-lavender/80 via-brand-pink/40 to-brand-butter/50",
    blurb: "Flip two cards at a time and pair up fish, hearts, penguins and cake.",
    duration: "Until all pairs match",
    reward: "Up to 20 coins · XP · bond",
    how: [
      "Pick a difficulty: 6, 8 or 10 pairs.",
      "Tap two cards to turn them over.",
      "Matching cards stay face up.",
      "Fewer moves and a quicker finish earn more coins.",
    ],
  },
  {
    id: "penguin_cafe",
    name: "Penguin Café",
    emoji: "☕",
    tone: "from-brand-peach/80 via-brand-butter/50 to-brand-pink/50",
    blurb: "Memory cooking. Pip reads out a customer's order and you serve the ingredients back in the exact same order.",
    duration: "6 orders",
    reward: "Up to 20 coins · XP · bond",
    how: [
      "Watch Pip read the order: the ingredients light up one by one.",
      "Tap the same ingredients in the same order to serve it.",
      "Each served order gets longer than the last.",
      "One wrong ingredient ends the shift, so take your time.",
    ],
  },
  {
    id: "ice_puzzle",
    name: "Pip's Ice Puzzle",
    emoji: "🧊",
    tone: "from-brand-sky/70 via-brand-mint/50 to-brand-lavender/50",
    blurb: "Pip slides across the ice and cannot stop until a wall blocks the way. Collect every fish in three puzzles.",
    duration: "3 sliding puzzles",
    reward: "Up to 22 coins · XP · bond",
    how: [
      "Tap an arrow, or use the arrow keys, to slide Pip.",
      "Pip keeps sliding until a wall stops them, so plan the path.",
      "Collect every fish on the ice to clear the puzzle.",
      "Fewer slides and all three puzzles earn more coins.",
    ],
  },
  {
    id: "rhythm_dance",
    name: "Pip's Rhythm Dance",
    emoji: "🎵",
    tone: "from-brand-lavender/80 via-brand-pink/50 to-brand-butter/60",
    blurb: "Notes drift down four lanes. Tap each arrow right on the line to keep Pip's combo going.",
    duration: "About 30 seconds",
    reward: "Up to 24 coins · XP · bond",
    how: [
      "Pick a tempo: Easy, Normal or Hard.",
      "Arrows drift down four lanes towards the glowing line.",
      "Tap the matching arrow the moment a note reaches it.",
      "Perfect and Good keep your combo alive. Misses reset it.",
    ],
  },
];

export const gameById = (id) => GAMES.find((game) => game.id === id);