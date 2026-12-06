import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { addBond, applyXp } from "@/lib/finance";

// Every minigame reward is computed here, never on the client. A round is
// opened by startGame, which stores a pending GameSession, and only a pending
// session that has actually been running long enough can be paid out once.
const GAME_IDS = ["catch_fish", "memory_match", "penguin_cafe", "ice_puzzle", "rhythm_dance"];

const RULES = {
  catch_fish: {
    maxScore: 80,
    minSeconds: 24,
    reward: (score) => ({ coins: Math.min(25, Math.floor(score / 2)), xp: Math.min(45, 5 + score), bond: 3 }),
  },
  memory_match: {
    maxScore: 100,
    minSeconds: 6,
    reward: (score) => ({
      coins: Math.min(20, Math.max(2, Math.floor(score / 6))),
      xp: Math.min(30, 8 + Math.floor(score / 5)),
      bond: 4,
    }),
  },
  // Score is 10 per served order, 6 orders at most.
  penguin_cafe: {
    maxScore: 60,
    minSeconds: 8,
    reward: (score) => ({
      coins: Math.min(20, Math.floor(score / 3)),
      xp: Math.min(35, 6 + Math.floor(score / 2)),
      bond: 4,
    }),
  },
  ice_puzzle: {
    maxScore: 140,
    minSeconds: 4,
    reward: (score) => ({
      coins: Math.min(22, Math.floor(score / 6)),
      xp: Math.min(35, 6 + Math.floor(score / 3)),
      bond: 4,
    }),
  },
  // The score handed in by the rhythm game is an accuracy percentage, 0 to 100.
  rhythm_dance: {
    maxScore: 100,
    minSeconds: 12,
    reward: (score) => ({
      coins: Math.min(24, Math.floor(score / 4)),
      xp: Math.min(40, 5 + Math.floor(score / 2)),
      bond: 5,
    }),
  },
};

const MAX_PLAYS_PER_DAY = 10;
const MAX_COINS_PER_DAY = 120;

const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const todayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur" }).format(new Date());

export const startGame = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ game: z.enum(GAME_IDS) }))
  .handler(async ({ data, context }) => {
    // The session is created as the visitor, so the platform stamps the real
    // user as created_by_id (asServiceRole would stamp the service identity,
    // which the ownership check in finishGame would then always reject).
    const visitor = context.getBase44();
    const service = visitor.asServiceRole;
    const dateKey = todayKey();
    const played = rows(
      await service.entities.GameSession.filter({
        created_by_id: context.user.id,
        date_key: dateKey,
        status: "claimed",
      }),
    );

    if (played.length >= MAX_PLAYS_PER_DAY) {
      return { limited: true, playsLeft: 0, maxPlays: MAX_PLAYS_PER_DAY, sessionId: null };
    }

    const session = await visitor.entities.GameSession.create({
      game: data.game,
      status: "pending",
      date_key: dateKey,
      score: 0,
      coins: 0,
      xp: 0,
      bond: 0,
    });

    return {
      limited: false,
      sessionId: session.id,
      playsLeft: MAX_PLAYS_PER_DAY - played.length,
      maxPlays: MAX_PLAYS_PER_DAY,
    };
  });

export const finishGame = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ sessionId: z.string().min(1).max(64), score: z.number().min(0).max(500) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const session = await service.entities.GameSession.get(data.sessionId).catch(() => null);

    if (!session || session.created_by_id !== context.user.id) return { ok: false, reason: "missing" };
    if (session.status !== "pending") return { ok: false, reason: "already-claimed" };

    const rule = RULES[session.game];
    if (!rule) return { ok: false, reason: "missing" };

    // Only reject when we have a reliable elapsed time; a missing or unparsed
    // created_date (NaN) must not swallow a legitimate reward.
    const elapsed = (Date.now() - new Date(session.created_date).getTime()) / 1000;
    if (Number.isFinite(elapsed) && elapsed < rule.minSeconds) return { ok: false, reason: "too-fast" };

    const dateKey = session.date_key || todayKey();
    const claimed = rows(
      await service.entities.GameSession.filter({
        created_by_id: context.user.id,
        date_key: dateKey,
        status: "claimed",
      }),
    );
    if (claimed.length >= MAX_PLAYS_PER_DAY) return { ok: false, reason: "daily-limit" };

    const score = Math.max(0, Math.min(rule.maxScore, Math.round(data.score)));
    const reward = rule.reward(score);
    const earnedToday = claimed.reduce((sum, row) => sum + (row.coins || 0), 0);
    const coins = Math.max(0, Math.min(reward.coins, MAX_COINS_PER_DAY - earnedToday));

    // Claim before paying out, so the same round can never be rewarded twice.
    await service.entities.GameSession.update(session.id, {
      status: "claimed",
      score,
      coins,
      xp: reward.xp,
      bond: reward.bond,
    });

    const profile = rows(await service.entities.Profile.filter({ created_by_id: context.user.id }))[0];
    if (!profile) return { ok: false, reason: "no-profile" };

    const next = applyXp(profile, reward.xp);
    await service.entities.Profile.update(profile.id, {
      coins: (profile.coins || 0) + coins,
      pet_level: next.pet_level,
      pet_xp: next.pet_xp,
      pet_bond: addBond(profile.pet_bond, reward.bond),
    });

    return {
      ok: true,
      score,
      coins,
      xp: next.gain,
      bond: reward.bond,
      level: next.pet_level,
      leveled: next.leveled,
      balance: (profile.coins || 0) + coins,
      playsLeft: Math.max(0, MAX_PLAYS_PER_DAY - claimed.length - 1),
      capped: coins < reward.coins,
    };
  });