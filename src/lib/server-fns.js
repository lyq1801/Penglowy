import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const CATEGORY_IDS = ["food", "groceries", "transport", "shopping", "bills", "entertainment", "health", "education", "savings", "income", "other"];

const RECEIPT_SCHEMA = {
  type: "object",
  properties: {
    merchant: { type: "string" },
    amount: { type: "number" },
    date: { type: "string" },
    category: { type: "string", enum: CATEGORY_IDS },
    description: { type: "string" },
    items: {
      type: "array",
      items: { type: "object", properties: { name: { type: "string" }, price: { type: "number" } }, required: ["name"] },
    },
  },
  required: ["merchant", "amount", "category", "description"],
};

const BANK_SCHEMA = {
  type: "object",
  properties: {
    merchant: { type: "string" },
    amount: { type: "number" },
    date: { type: "string" },
    category: { type: "string", enum: CATEGORY_IDS },
    description: { type: "string" },
    direction: { type: "string", enum: ["expense", "income", "transfer"] },
    reference: { type: "string" },
  },
  required: ["merchant", "amount", "category", "description", "direction"],
};

const PHOTO_SCHEMA = {
  type: "object",
  properties: {
    merchant: { type: "string" },
    category: { type: "string", enum: CATEGORY_IDS },
    description: { type: "string" },
  },
  required: ["category", "description"],
};

const PROMPTS = {
  receipt:
    "You are reading a photo of a purchase receipt. Extract the merchant name, the final total paid, the purchase date (YYYY-MM-DD), a one line description of the purchase and every line item with its price. Pick the single best category id from: " +
    CATEGORY_IDS.join(", ") +
    ". Use the currency shown on the receipt; if none is visible assume MYR. Never invent items that are not printed. If a value is unreadable, use 0 for amount and an empty string for text.",
  bank:
    "You are reading a screenshot of a banking or e-wallet transaction. Extract the merchant or recipient, the transaction amount as a positive number, the transaction date (YYYY-MM-DD), the reference if visible, a short description, and decide the direction: 'expense' when money left the account, 'income' when money arrived, and 'transfer' when it moved between the user's own accounts or wallets (for example a top-up from a bank into an e-wallet). A transfer is not spending. Pick the best category id from: " +
    CATEGORY_IDS.join(", ") +
    ". Assume MYR when no currency is visible.",
  photo:
    "You are looking at a photo of something the user bought. Recognise what it is and suggest the single best expense category id from: " +
    CATEGORY_IDS.join(", ") +
    ", plus a short, friendly description of the item (for example 'Iced latte'). You cannot know the price from the photo, so do not guess an amount. Set merchant to the brand or shop name only if it is clearly readable.",
};

// Reads a receipt, a banking screenshot or a photo of a purchase and returns
// structured fields for the user to review before anything is saved.
export const scanExpense = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      fileUrl: z.string().min(1).max(2000),
      kind: z.enum(["receipt", "bank", "photo"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const schema = data.kind === "receipt" ? RECEIPT_SCHEMA : data.kind === "bank" ? BANK_SCHEMA : PHOTO_SCHEMA;
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: PROMPTS[data.kind],
      file_urls: [data.fileUrl],
      response_json_schema: schema,
    });
    return { kind: data.kind, fields: result || {} };
  });

// Answers a money question using the summary the app computed from the
// signed-in user's own transactions.
export const askCompanion = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      question: z.string().min(1).max(500),
      context: z.string().max(4000),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const prompt = [
      "You are Penglowy, a warm, encouraging penguin financial companion inside a money tracking app.",
      "Answer the user's question using ONLY the figures below, which come from their own recorded transactions.",
      "Be specific with their numbers and currency. Never invent a transaction or a number that is not in the figures.",
      "Keep it under 110 words, plain language, no markdown tables. End with one small, doable next step.",
      "",
      "Their figures:",
      data.context,
      "",
      `Their question: ${data.question}`,
    ].join("\n");
    const answer = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return { answer: String(answer || "").trim() };
  });

// Turns the computed figures into a short written insight brief.
export const aiInsights = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ context: z.string().max(4000) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: [
        "You are Penglowy, a friendly penguin money coach. Using only the figures below, write a short insight brief.",
        "Be honest but kind. Use their currency. Do not invent numbers.",
        "The figures:",
        data.context,
      ].join("\n"),
      response_json_schema: {
        type: "object",
        properties: {
          headline: { type: "string" },
          insights: {
            type: "array",
            items: { type: "object", properties: { title: { type: "string" }, body: { type: "string" } }, required: ["title", "body"] },
          },
          next_step: { type: "string" },
        },
        required: ["headline", "insights", "next_step"],
      },
    });
    return result || { headline: "", insights: [], next_step: "" };
  });

// Deletes everything this member stored in the app, then removes their app user.
export const deleteAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const owner = { created_by_id: context.user.id };
    await base44.asServiceRole.entities.Transaction.deleteMany(owner);
    await base44.asServiceRole.entities.ChatMessage.deleteMany(owner);
    await base44.asServiceRole.entities.GameSession.deleteMany(owner);
    await base44.asServiceRole.entities.Profile.deleteMany(owner);
    let userRemoved = false;
    try {
      await base44.asServiceRole.entities.User.delete(context.user.id);
      userRemoved = true;
    } catch {
      userRemoved = false;
    }
    return { ok: true, userRemoved };
  });

const DAILY_MILESTONES = { 7: 15, 14: 25, 30: 50 };

// Day 1: 2 coins, day 2: 3, then 5 a day, with bonus coins on streak milestones.
const dailyCoins = (streak) => (streak <= 1 ? 2 : streak === 2 ? 3 : 5) + (DAILY_MILESTONES[streak] || 0);

// Claims today's login reward exactly once per calendar day, using the
// member's own timezone, and keeps the streak in step.
export const claimDailyReward = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ timezone: z.string().min(1).max(60).optional() }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);
    let timeZone = "Asia/Kuala_Lumpur";
    try {
      if (data.timezone) timeZone = data.timezone;
      new Intl.DateTimeFormat("en-CA", { timeZone });
    } catch {
      timeZone = "Asia/Kuala_Lumpur";
    }
    const formatter = new Intl.DateTimeFormat("en-CA", { timeZone });
    const today = formatter.format(new Date());
    const yesterday = formatter.format(new Date(Date.now() - 86_400_000));

    const profile = rows(await service.entities.Profile.filter({ created_by_id: context.user.id }))[0];
    if (!profile) return { claimed: false, reason: "no-profile" };

    const already = rows(
      await service.entities.LoginReward.filter({ created_by_id: context.user.id, date_key: today }),
    )[0];
    if (already) {
      return {
        claimed: false,
        alreadyToday: true,
        coins: already.coins,
        streak: profile.login_streak || already.streak,
        longest: profile.longest_login_streak || already.streak,
      };
    }

    const streak = profile.last_login_reward_date === yesterday ? (profile.login_streak || 0) + 1 : 1;
    const coins = dailyCoins(streak);
    const milestone = DAILY_MILESTONES[streak] ? streak : 0;
    const longest = Math.max(profile.longest_login_streak || 0, streak);

    // Created as the visitor so the platform stamps the real user as
    // created_by_id; asServiceRole would stamp the service identity and the
    // per-user daily check above would never match.
    const visitor = context.getBase44();
    await visitor.entities.LoginReward.create({
      date_key: today,
      streak,
      coins,
      milestone,
    });
    await service.entities.Profile.update(profile.id, {
      coins: (profile.coins || 0) + coins,
      login_streak: streak,
      longest_login_streak: longest,
      last_login_reward_date: today,
    });

    return { claimed: true, coins, streak, longest, milestone, dateKey: today };
  });