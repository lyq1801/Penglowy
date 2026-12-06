import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { centsToAmount, computeBillShares } from "@/lib/billSplit";
import { todayISO } from "@/lib/finance";

// Every guest action lands here, never in the browser: guests hold no session,
// so the invite token plus their own random participant secret is the only
// thing that authorises a write, and it can only ever touch their own record.
const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const INVITE_DAYS = 7;
const MAX_PARTICIPANTS = 30;

const randomHex = (bytes) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) => byte.toString(16).padStart(2, "0")).join("");
const newToken = () => `${crypto.randomUUID().replace(/-/g, "")}${randomHex(8)}`;
const newSecret = () => randomHex(24);
const expiresAt = () => new Date(Date.now() + INVITE_DAYS * 86_400_000).toISOString();

const optionalUser = async (context) => {
  try {
    return await context.getBase44().auth.me();
  } catch (error) {
    if (error?.status === 401 || error?.status === 403) return null;
    throw error;
  }
};

// The organiser's own record, or a 403 for anyone else.
const ownedBill = async (service, billId, user) => {
  const bill = await service.entities.BillSplit.get(billId).catch((error) => {
    if (error?.status === 404) return null;
    throw error;
  });
  if (!bill) return { bill: null };
  if (bill.created_by_id !== user.id && user.role !== "admin") return { bill: null, denied: true };
  return { bill };
};

// A valid, unexpired invitation. Expiry is checked on every read and write so
// a leaked link stops working on its own.
const loadByToken = async (service, token) => {
  const bill = rows(await service.entities.BillSplit.filter({ invite_token: token }))[0];
  if (!bill) return { error: "This invitation link is not valid any more." };
  const expiry = bill.token_expires_at ? new Date(bill.token_expires_at).getTime() : 0;
  if (!expiry || expiry < Date.now()) {
    return { error: "This invitation link has expired. Ask the organiser for a fresh one." };
  }
  return { bill };
};

const publicBill = (bill) => ({
  id: bill.id,
  restaurant: bill.restaurant,
  currency: bill.currency || "MYR",
  items: bill.items || [],
  subtotal: bill.subtotal || 0,
  service_charge: bill.service_charge || 0,
  tax: bill.tax || 0,
  discount: bill.discount || 0,
  total: bill.total || 0,
  allocation: bill.allocation || "proportional",
  status: bill.status || "open",
  organiser_name: bill.organiser_name || "",
  token_expires_at: bill.token_expires_at || "",
});

const RECEIPT_SCHEMA = {
  type: "object",
  properties: {
    restaurant: { type: "string" },
    currency: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          qty: { type: "number" },
          amount: { type: "number" },
        },
        required: ["name", "amount"],
      },
    },
    subtotal: { type: "number" },
    service_charge: { type: "number" },
    tax: { type: "number" },
    discount: { type: "number" },
    total: { type: "number" },
  },
  required: ["restaurant", "items", "total"],
};

// Reads a restaurant receipt into a draft the organiser reviews and corrects.
export const scanSplitReceipt = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ fileUrl: z.string().min(1).max(2000) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: [
        "You are reading a photo of a restaurant receipt so a group can split it.",
        "Copy the printed figures exactly: the restaurant name, every line item with its quantity and its line amount, the subtotal, any service charge, any tax or SST, any discount, and the final total.",
        "Never invent a charge, never apply a guessed tax or service percentage, and never add an item that is not printed.",
        "If a value is not printed, use 0. If the quantity is not printed, use 1. Use the currency code shown, otherwise MYR.",
        "If the total is unreadable, add subtotal plus service charge plus tax minus discount.",
      ].join(" "),
      file_urls: [data.fileUrl],
      response_json_schema: RECEIPT_SCHEMA,
    });
    return result || { restaurant: "", items: [], total: 0 };
  });

const ItemInput = z.object({
  id: z.string().min(1).max(60).optional(),
  name: z.string().min(1).max(120),
  qty: z.number().min(0).max(999).optional(),
  amount: z.number().min(0).max(10_000_000),
});

// Creates the bill plus the organiser's own participant row, and mints the
// invite token.
export const createBill = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      restaurant: z.string().min(1).max(120),
      currency: z.string().min(2).max(6).optional(),
      items: z.array(ItemInput).max(80),
      service_charge: z.number().min(0).max(1_000_000).optional(),
      tax: z.number().min(0).max(1_000_000).optional(),
      discount: z.number().min(0).max(1_000_000).optional(),
      total: z.number().min(0.01).max(10_000_000),
      allocation: z.enum(["proportional", "equal"]).optional(),
      organiser_name: z.string().min(1).max(40),
      receipt_uri: z.string().max(2000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    // The organiser's own client creates the bill, so it is owned by them and
    // every later read and write can check that ownership.
    const base44 = context.getBase44();
    const service = base44.asServiceRole;
    const seen = new Set();
    const items = data.items.map((item, index) => {
      let id = item.id || `item-${index + 1}`;
      while (seen.has(id)) id = `${id}-${index + 1}`;
      seen.add(id);
      return { id, name: item.name.trim().slice(0, 120), qty: Number(item.qty) || 1, amount: Number(item.amount) || 0 };
    });
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);

    const token = newToken();
    const bill = await base44.entities.BillSplit.create({
      restaurant: data.restaurant.trim().slice(0, 120),
      currency: data.currency || "MYR",
      items,
      subtotal,
      service_charge: data.service_charge || 0,
      tax: data.tax || 0,
      discount: data.discount || 0,
      total: data.total,
      allocation: data.allocation || "proportional",
      status: "open",
      organiser_name: data.organiser_name.trim().slice(0, 40),
      invite_token: token,
      token_expires_at: expiresAt(),
      receipt_uri: data.receipt_uri || "",
    });

    await service.entities.BillParticipant.create({
      bill_id: bill.id,
      name: data.organiser_name.trim().slice(0, 40),
      user_id: context.user.id,
      is_guest: false,
      is_organiser: true,
      secret: newSecret(),
      item_ids: [],
      paid: false,
      created_by_id: context.user.id,
    });

    return { billId: bill.id, token };
  });

// Everything the organiser's screen needs, including everyone's live picks.
export const getBillDetail = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ billId: z.string().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const { bill } = await ownedBill(service, data.billId, context.user);
    if (!bill) return null;
    const participants = rows(await service.entities.BillParticipant.filter({ bill_id: bill.id }));
    return {
      bill,
      participants: participants.map(({ secret, ...person }) => person),
      expired: !bill.token_expires_at || new Date(bill.token_expires_at).getTime() < Date.now(),
    };
  });

// Organiser-only state change: lock the shares, or reopen to let people edit.
export const setBillStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ billId: z.string().min(1).max(60), status: z.enum(["open", "finalized"]) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const { bill } = await ownedBill(service, data.billId, context.user);
    if (!bill) return { ok: false, error: "That bill is not available." };
    await service.entities.BillSplit.update(bill.id, {
      status: data.status,
      finalized_at: data.status === "finalized" ? new Date().toISOString() : "",
    });
    return { ok: true };
  });

// Marks a person paid. Payment is only ever what the organiser tells us: the
// app never claims money has moved.
export const setParticipantPaid = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ billId: z.string().min(1).max(60), participantId: z.string().min(1).max(60), paid: z.boolean() }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const { bill } = await ownedBill(service, data.billId, context.user);
    if (!bill) return { ok: false, error: "That bill is not available." };
    const person = rows(await service.entities.BillParticipant.filter({ bill_id: bill.id })).find(
      (row) => row.id === data.participantId,
    );
    if (!person) return { ok: false, error: "That person is no longer on this bill." };
    await service.entities.BillParticipant.update(person.id, {
      paid: data.paid,
      paid_at: data.paid ? new Date().toISOString() : "",
    });
    return { ok: true };
  });

// Revokes the old link by minting a new token and a fresh expiry.
export const regenerateInvite = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ billId: z.string().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const { bill } = await ownedBill(service, data.billId, context.user);
    if (!bill) return { ok: false, error: "That bill is not available." };
    const token = newToken();
    const token_expires_at = expiresAt();
    await service.entities.BillSplit.update(bill.id, { invite_token: token, token_expires_at });
    return { ok: true, token, token_expires_at };
  });

export const deleteBill = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ billId: z.string().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const { bill } = await ownedBill(service, data.billId, context.user);
    if (!bill) return { ok: false, error: "That bill is not available." };
    await service.entities.BillParticipant.deleteMany({ bill_id: bill.id });
    await service.entities.BillSplit.delete(bill.id);
    return { ok: true };
  });

// What a guest sees: the bill and everyone's picks, never a secret or an email.
export const getGuestBill = createServerFn({ method: "POST" })
  .validator(
    z.object({
      token: z.string().min(10).max(120),
      participantId: z.string().max(60).optional(),
      secret: z.string().max(120).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const found = await loadByToken(service, data.token);
    if (found.error) return { ok: false, error: found.error };

    const participants = rows(await service.entities.BillParticipant.filter({ bill_id: found.bill.id }));
    let me = null;
    if (data.participantId && data.secret) {
      const match = participants.find((person) => person.id === data.participantId && person.secret === data.secret);
      if (match) {
        me = {
          id: match.id,
          name: match.name,
          itemIds: match.item_ids || [],
          paid: !!match.paid,
          hasAccount: !!match.user_id,
          transactionId: match.transaction_id || null,
        };
      }
    }

    return {
      ok: true,
      bill: publicBill(found.bill),
      participants: participants.map((person) => ({
        id: person.id,
        name: person.name,
        itemIds: person.item_ids || [],
        paid: !!person.paid,
        isOrganiser: !!person.is_organiser,
        hasAccount: !!person.user_id,
        isMe: me?.id === person.id,
      })),
      me,
    };
  });

// A friend joins with only their name. A signed-in member is linked to their
// account; anyone else stays a guest with no account and no email.
export const joinBill = createServerFn({ method: "POST" })
  .validator(z.object({ token: z.string().min(10).max(120), name: z.string().min(1).max(40) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const found = await loadByToken(service, data.token);
    if (found.error) return { ok: false, error: found.error };
    const bill = found.bill;
    if (bill.status !== "open") return { ok: false, error: "This bill is closed to new people now." };

    const name = data.name.trim().slice(0, 40);
    if (!name) return { ok: false, error: "Please add a name so everyone knows whose share it is." };

    const participants = rows(await service.entities.BillParticipant.filter({ bill_id: bill.id }));
    const caller = await optionalUser(context);
    if (caller) {
      const mine = participants.find((person) => person.user_id === caller.id);
      if (mine) return { ok: true, participantId: mine.id, secret: mine.secret, returning: true };
    }
    if (participants.length >= MAX_PARTICIPANTS) {
      return { ok: false, error: "This bill already has as many people as it can hold." };
    }
    if (participants.some((person) => person.name.trim().toLowerCase() === name.toLowerCase())) {
      return { ok: false, error: "Someone already joined with that name. Add a surname to tell them apart." };
    }

    const person = await service.entities.BillParticipant.create({
      bill_id: bill.id,
      name,
      user_id: caller?.id || "",
      is_guest: !caller,
      is_organiser: false,
      secret: newSecret(),
      item_ids: [],
      paid: false,
      created_by_id: bill.created_by_id,
    });

    return { ok: true, participantId: person.id, secret: person.secret };
  });

// A participant changes only their own picks, and only while the bill is open.
export const updateMySelection = createServerFn({ method: "POST" })
  .validator(
    z.object({
      token: z.string().min(10).max(120),
      participantId: z.string().min(1).max(60),
      secret: z.string().min(10).max(120),
      itemIds: z.array(z.string().max(60)).max(80),
    }),
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const found = await loadByToken(service, data.token);
    if (found.error) return { ok: false, error: found.error };
    if (found.bill.status !== "open") return { ok: false, error: "The organiser has locked this bill." };

    const person = rows(await service.entities.BillParticipant.filter({ bill_id: found.bill.id })).find(
      (row) => row.id === data.participantId,
    );
    if (!person || !person.secret || person.secret !== data.secret) {
      return { ok: false, error: "We could not confirm your place on this bill. Rejoin with the invite link." };
    }

    const valid = new Set((found.bill.items || []).map((item) => String(item.id)));
    const itemIds = Array.from(new Set(data.itemIds.map(String))).filter((id) => valid.has(id));
    await service.entities.BillParticipant.update(person.id, { item_ids: itemIds });
    return { ok: true, itemIds };
  });

// The signed-in member's own picks, without needing the invite secret: the
// organiser uses this on their own bill.
export const updateMyItems = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ billId: z.string().min(1).max(60), itemIds: z.array(z.string().max(60)).max(80) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const bill = await service.entities.BillSplit.get(data.billId).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!bill) return { ok: false, error: "That bill no longer exists." };
    if (bill.status !== "open") return { ok: false, error: "The bill is locked, so picks cannot change." };

    const person = rows(await service.entities.BillParticipant.filter({ bill_id: bill.id })).find(
      (row) => row.user_id === context.user.id,
    );
    if (!person) return { ok: false, error: "You are not on this bill." };

    const valid = new Set((bill.items || []).map((item) => String(item.id)));
    const itemIds = Array.from(new Set(data.itemIds.map(String))).filter((id) => valid.has(id));
    await service.entities.BillParticipant.update(person.id, { item_ids: itemIds });
    return { ok: true, itemIds };
  });

// Saves a member's own share as an expense. The amount comes from the bill on
// the server, never from the browser, and the organiser is just another
// participant here, so only their own share is ever written.
export const recordMyShare = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ billId: z.string().min(1).max(60), participantId: z.string().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const bill = await service.entities.BillSplit.get(data.billId).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!bill) return { ok: false, error: "That bill no longer exists." };
    if (bill.status !== "finalized") {
      return { ok: false, error: "The organiser still has to finalise the shares." };
    }

    const participants = rows(await service.entities.BillParticipant.filter({ bill_id: bill.id }));
    const me = participants.find((person) => person.id === data.participantId);
    if (!me || me.user_id !== context.user.id) {
      return { ok: false, error: "You can only record your own share." };
    }
    if (me.transaction_id) {
      return { ok: false, error: "This share is already in your transactions.", transactionId: me.transaction_id };
    }

    const share = computeBillShares(bill, participants).shares.find((row) => row.id === me.id);
    const amount = centsToAmount(share?.totalCents || 0);
    if (!amount || amount <= 0) {
      return { ok: false, error: "You have no items on this bill, so there is nothing to record." };
    }

    const existing = rows(
      await service.entities.Transaction.filter({ split_bill_id: bill.id, created_by_id: context.user.id }),
    )[0];
    if (existing) {
      await service.entities.BillParticipant.update(me.id, {
        transaction_id: existing.id,
        recorded_at: new Date().toISOString(),
      });
      return { ok: false, error: "This share is already in your transactions.", transactionId: existing.id };
    }

    // Written with the member's own client so the expense belongs to them.
    const transaction = await context.getBase44().entities.Transaction.create({
      amount,
      type: "expense",
      category: "food",
      description: `My share at ${bill.restaurant}`,
      merchant: bill.restaurant,
      date: todayISO(),
      account: "Cash wallet",
      source: "split",
      split_bill_id: bill.id,
    });

    await service.entities.BillParticipant.update(me.id, {
      transaction_id: transaction.id,
      recorded_at: new Date().toISOString(),
    });

    return { ok: true, amount, transactionId: transaction.id };
  });