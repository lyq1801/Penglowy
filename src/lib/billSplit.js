// The one place a split bill is turned into money. Runs on the client for the
// live breakdown and again on the server before a share is written to a ledger,
// so the amount a member sees is exactly the amount that gets recorded.

export const toCents = (value) => Math.round((Number(value) || 0) * 100);
export const centsToAmount = (cents) => Math.round(Number(cents) || 0) / 100;

// Splits `total` cents across entries by weight, in whole cents, using the
// largest-remainder method: the parts always add back up to the total.
export function allocate(total, entries) {
  if (!entries.length) return new Map();
  const weights = entries.map((entry) => ({ id: entry.id, weight: Math.max(0, Number(entry.weight) || 0) }));
  const weightSum = weights.reduce((sum, entry) => sum + entry.weight, 0);
  const scaled = weightSum > 0 ? weights : weights.map((entry) => ({ id: entry.id, weight: 1 }));
  const scaledSum = scaled.reduce((sum, entry) => sum + entry.weight, 0) || 1;

  const parts = scaled.map((entry) => {
    const exact = (total * entry.weight) / scaledSum;
    const cents = Math.floor(exact);
    return { id: entry.id, cents, fraction: exact - cents };
  });

  let left = Math.round(total) - parts.reduce((sum, part) => sum + part.cents, 0);
  const order = [...parts].sort((a, b) => b.fraction - a.fraction);
  let index = 0;
  while (left > 0) {
    order[index % order.length].cents += 1;
    left -= 1;
    index += 1;
  }
  return new Map(parts.map((part) => [part.id, part.cents]));
}

// Everyone's share of the food, then of the service charge, tax and discount,
// then a final pass so the amounts add up to the receipt total to the cent.
export function computeBillShares(bill, participants) {
  const items = (bill?.items || []).map((item) => ({
    id: String(item.id),
    name: item.name || "Item",
    qty: Number(item.qty) || 1,
    cents: toCents(item.amount),
  }));

  const people = (participants || []).map((person) => ({
    id: person.id,
    name: person.name || "Friend",
    itemIds: (person.item_ids || []).map(String),
    paid: !!person.paid,
    isGuest: !!person.is_guest,
    isOrganiser: !!person.is_organiser,
    userId: person.user_id || null,
    transactionId: person.transaction_id || null,
  }));

  const claimers = new Map(items.map((item) => [item.id, []]));
  people.forEach((person) => {
    person.itemIds.forEach((id) => {
      if (claimers.has(id)) claimers.get(id).push(person.id);
    });
  });

  const weight = new Map(people.map((person) => [person.id, 0]));
  const unclaimed = [];
  items.forEach((item) => {
    const list = claimers.get(item.id) || [];
    if (!list.length) {
      unclaimed.push(item);
      return;
    }
    const perPerson = item.cents / list.length;
    list.forEach((id) => weight.set(id, (weight.get(id) || 0) + perPerson));
  });

  const itemsTotal = items.reduce((sum, item) => sum + item.cents, 0);
  // Food nobody picked still has to be paid for, so it rides along with each
  // person's own items (or is spread evenly when nobody has picked anything).
  const food = allocate(itemsTotal, people.map((person) => ({ id: person.id, weight: weight.get(person.id) || 0 })));

  const chargeCents = toCents(bill?.service_charge) + toCents(bill?.tax);
  const discountCents = toCents(bill?.discount);
  const chargeWeights = people.map((person) => ({
    id: person.id,
    weight: bill?.allocation === "equal" ? 1 : food.get(person.id) || 0,
  }));
  const charges = allocate(chargeCents, chargeWeights);
  const discounts = allocate(discountCents, chargeWeights);

  const declared = toCents(bill?.total);
  const totalCents = declared > 0 ? declared : itemsTotal + chargeCents - discountCents;

  const raw = people.map(
    (person) => (food.get(person.id) || 0) + (charges.get(person.id) || 0) - (discounts.get(person.id) || 0),
  );
  const rawSum = raw.reduce((sum, value) => sum + value, 0);
  const final =
    rawSum === totalCents
      ? new Map(people.map((person, index) => [person.id, raw[index]]))
      : allocate(totalCents, people.map((person, index) => ({ id: person.id, weight: Math.max(0, raw[index]) })));

  const shares = people.map((person) => ({
    id: person.id,
    name: person.name,
    paid: person.paid,
    isGuest: person.isGuest,
    isOrganiser: person.isOrganiser,
    userId: person.userId,
    transactionId: person.transactionId,
    foodCents: food.get(person.id) || 0,
    chargesCents: charges.get(person.id) || 0,
    discountCents: discounts.get(person.id) || 0,
    totalCents: final.get(person.id) || 0,
    amount: centsToAmount(final.get(person.id) || 0),
    items: items
      .filter((item) => person.itemIds.includes(item.id))
      .map((item) => {
        const sharers = (claimers.get(item.id) || []).length || 1;
        return { id: item.id, name: item.name, cents: Math.round(item.cents / sharers), sharers };
      }),
  }));

  return {
    items,
    unclaimed,
    unclaimedCents: unclaimed.reduce((sum, item) => sum + item.cents, 0),
    itemsTotal,
    chargeCents,
    discountCents,
    totalCents,
    shares,
    claimedCount: items.length - unclaimed.length,
    assignedCents: shares.reduce((sum, share) => sum + share.totalCents, 0),
  };
}

// "3 items" / "1 item" for the small labels.
export const itemCountLabel = (count) => `${count} ${count === 1 ? "item" : "items"}`;