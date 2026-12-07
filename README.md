# 🐧 Penglowy

**Penglowy** is a penguin-themed personal finance companion web app. Track your money, and a clay-styled penguin mascot grows with your habits: feed it, dress it up, play minigames with it, and let it wander around the screen while you manage your budget.

**Live app:** [https://penglowy-73857d75.base44.app](https://penglowy-d8e25a15.base44.app/)
**Built for:** a hackathon submission — judges can register a free account and try everything.

## What Penglowy does

- **Money tracking** — record income and expenses, browse them in a list and a calendar view, with categories and custom category colours.
- **Budgets** — set a monthly budget (and per-category budgets), see spending progress at a glance, and get a calm icon-based alert when spending passes the budget.
- **Insights** — daily / weekly / monthly spending charts, category breakdowns, spending-behaviour detection and a month-end projection.
- **AI receipt scanner** — snap a receipt, and the AI reads the items and suggests the transaction for you.
- **Savings pots** — create named goals (e.g. "laptop"), deposit and withdraw, and track progress per pot.
- **Bill split** — scan a restaurant receipt, invite friends with a link, and everyone picks what they ate.
- **Subscriptions** — track recurring payments so nothing sneaks up on you.
- **The penguin companion** — a clay-render penguin that levels up as you build healthy money habits. Feed it snacks, buy it accessories (bows, glasses, hats…) in the pet shop, play five minigames with it to earn coins and XP, and watch it stroll around the page — tap it and it will follow your cursor, tap again to let it waddle off and nap at the bottom of the screen.
- **Dark / light mode** — one-tap switch in the top-right corner.

## Tech stack

| Piece | What it is |
| --- | --- |
| Frontend | React 19 (plain JavaScript), TanStack Start with file-based routes, Tailwind CSS + shadcn/ui |
| Backend | Base44 — server functions, entities (data tables), auth and hosting |
| AI | Base44 AI gateway (TanStack AI) for the receipt scanner, companion chat and weekly reports |
| Mascot | A clay-render artwork with hand-drawn SVG accessory layers and a physics loop (steering + friction) for the cursor-chasing behaviour |
| Games | Five self-built minigames (memory match, catch the fish, café memory, ice puzzle, rhythm dance) with server-authoritative rewards |

## Try it locally

```bash
npm ci
base44 login   # one-time per machine
base44 link    # one-time per clone
base44 dev     # local backend + app together
```

## Build and publish

```bash
npm run build   # -> dist/client (assets) + dist/server (the Worker)
base44 deploy   # or publish from the Base44 builder
```

There is no `index.html`: the HTML document is rendered on the server from `src/routes/__root.jsx`. The build runs through the Cloudflare Vite plugin, so dev and build both execute server code in `workerd`.

## How the pieces fit

- **Pages** are files in `src/routes/`. Gated pages (everything signed-in) live under `src/routes/_authed/`; the login gate resolves the session before any child loader runs.
- **Server functions** (`src/lib/server-fns.js`, `src/lib/game-fns.js`, `src/lib/split-fns.js`) are RPCs created with `createServerFn`. `src/start.js` runs every one through `authMiddleware`, so `context.getBase44()` acts as the visitor and entity access rules apply. Reward payouts (coins/XP) are computed **server-side only** — the client never decides what a round pays.
- **Entities** (`base44/entities/*.jsonc`): Profile (pet level, coins, equipped items), Transaction, SavingsPot, SavingsContribution, BillSplit, BillParticipant, Subscription, GameSession, LoginReward, Category, ChatMessage, User.
- **The mascot** lives in `src/components/Penguin.jsx` (artwork + accessory layering) and `src/components/pet/RunningPenguin.jsx` (the wandering/chasing physics loop).
- **Secrets** are read in server code with `import { secrets } from "base44:runtime"` → `secrets.get("NAME")`. Never `process.env`, never in client code.
- **AI** runs on the Base44 AI gateway via `gatewayModel(context.getBase44())` in `src/lib/ai.server.js`.

## Project structure (the short version)

```
src/
  routes/            # one page per file (_authed/ = signed-in pages)
  components/        # UI: dashboard cards, pet, games, shop, pots, split…
  lib/               # finance math, analytics, game rewards, AI glue
  assets/            # the clay penguin artwork
base44/              # entity definitions (data schema)
```

## Credits

**Built on [Base44](https://base44.com)** — the app's foundation, full-stack architecture, backend entities, authentication, hosting, and AI capabilities (receipt scanner, companion chat, weekly reports via the Base44 AI gateway) were built on the Base44 platform.

**Development:** Code written by **ILMUcode**, powered by `ilmu-glm-5.3-flash` — the AI coding agent of the ILMUcode platform.

The penguin artwork is a clay-render illustration; accessories and the running animation are drawn in code around it.
