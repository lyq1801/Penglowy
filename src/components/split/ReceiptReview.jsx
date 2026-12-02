import { Plus, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatMoney } from "@/lib/finance";
import { cn } from "@/lib/utils";

let rowSeq = 0;
const nextKey = () => `row-${++rowSeq}`;
const asText = (value) => (value === 0 || value === null || value === undefined ? "" : String(value));

const emptyRow = () => ({ key: nextKey(), name: "", qty: "1", amount: "" });

// Everything read from the receipt is editable here before a single share is
// worked out, so a misread line never reaches anyone's total.
export function ReceiptReview({ draft, currency, organiserName, busy, onCreate }) {
  const [restaurant, setRestaurant] = useState(draft?.restaurant || "");
  const [name, setName] = useState(organiserName || "");
  const [items, setItems] = useState(() => {
    const source = draft?.items?.length ? draft.items : [];
    return source.length
      ? source.map((item) => ({ key: nextKey(), name: item.name || "", qty: asText(item.qty ?? 1), amount: asText(item.amount) }))
      : [emptyRow()];
  });
  const [service, setService] = useState(asText(draft?.service_charge));
  const [tax, setTax] = useState(asText(draft?.tax));
  const [discount, setDiscount] = useState(asText(draft?.discount));
  const [total, setTotal] = useState(asText(draft?.total));
  const [allocation, setAllocation] = useState("proportional");
  const [error, setError] = useState("");

  const subtotal = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const computed = subtotal + (Number(service) || 0) + (Number(tax) || 0) - (Number(discount) || 0);
  const typedTotal = Number(total) || 0;
  const differs = Math.abs(computed - typedTotal) > 0.005;

  const updateItem = (key, patch) => setItems((rows) => rows.map((item) => (item.key === key ? { ...item, ...patch } : item)));

  function submit() {
    const cleanItems = items
      .filter((item) => item.name.trim())
      .map((item, index) => ({
        id: `item-${index + 1}`,
        name: item.name.trim(),
        qty: Number(item.qty) || 1,
        amount: Number(item.amount) || 0,
      }));
    if (!restaurant.trim()) return setError("Add the restaurant name.");
    if (!name.trim()) return setError("Add your name so friends know who set this up.");
    if (!cleanItems.length) return setError("Add at least one item from the receipt.");
    if (!typedTotal || typedTotal <= 0) return setError("Add the total printed on the receipt.");

    setError("");
    onCreate({
      restaurant: restaurant.trim(),
      currency,
      items: cleanItems,
      service_charge: Number(service) || 0,
      tax: Number(tax) || 0,
      discount: Number(discount) || 0,
      total: typedTotal,
      allocation,
      organiser_name: name.trim(),
      receipt_uri: draft?.receiptUri || "",
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="split-restaurant">Restaurant</Label>
        <Input
          id="split-restaurant"
          value={restaurant}
          onChange={(event) => setRestaurant(event.target.value)}
          placeholder="Where did you eat?"
          className="h-12 rounded-2xl text-base"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Items</Label>
          <span className="text-xs font-semibold text-muted-foreground">{formatMoney(subtotal, currency)}</span>
        </div>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.key} className="rounded-2xl border border-border bg-background/60 p-3">
              <div className="flex items-center gap-2">
                <Input
                  value={item.name}
                  onChange={(event) => updateItem(item.key, { name: event.target.value })}
                  placeholder="Item name"
                  aria-label="Item name"
                  className="h-11 flex-1 rounded-xl text-sm"
                />
                <button
                  type="button"
                  onClick={() => setItems((rows) => (rows.length > 1 ? rows.filter((row) => row.key !== item.key) : rows))}
                  aria-label={`Remove ${item.name || "item"}`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor={`qty-${item.key}`} className="text-xs text-muted-foreground">
                    Qty
                  </Label>
                  <Input
                    id={`qty-${item.key}`}
                    type="number"
                    inputMode="numeric"
                    min="1"
                    value={item.qty}
                    onChange={(event) => updateItem(item.key, { qty: event.target.value })}
                    className="h-11 w-16 rounded-xl text-center tabular text-sm"
                  />
                </div>
                <div className="flex flex-1 items-center gap-2">
                  <Label htmlFor={`amt-${item.key}`} className="text-xs text-muted-foreground">
                    Amount
                  </Label>
                  <Input
                    id={`amt-${item.key}`}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={item.amount}
                    onChange={(event) => updateItem(item.key, { amount: event.target.value })}
                    placeholder="0.00"
                    className="h-11 flex-1 rounded-xl text-right tabular text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setItems((rows) => [...rows, emptyRow()])}
          className="h-11 w-full rounded-xl text-sm font-bold"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add item
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { id: "service", label: "Service charge", value: service, set: setService },
          { id: "tax", label: "Tax / SST", value: tax, set: setTax },
          { id: "discount", label: "Discount", value: discount, set: setDiscount },
        ].map((field) => (
          <div key={field.id} className="space-y-1.5">
            <Label htmlFor={`split-${field.id}`} className="text-xs">
              {field.label}
            </Label>
            <Input
              id={`split-${field.id}`}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={field.value}
              onChange={(event) => field.set(event.target.value)}
              placeholder="0.00"
              className="h-11 rounded-xl text-right tabular text-sm"
            />
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="split-total">Total on the receipt</Label>
        <Input
          id="split-total"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={total}
          onChange={(event) => setTotal(event.target.value)}
          placeholder="0.00"
          className="h-12 rounded-2xl text-right font-heading text-lg font-bold tabular"
        />
        {differs && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-brand-butter/40 px-3 py-2 text-xs">
            <span className="font-semibold">Items and charges come to {formatMoney(computed, currency)}.</span>
            <button type="button" onClick={() => setTotal(computed.toFixed(2))} className="font-bold underline">
              Use {formatMoney(computed, currency)}
            </button>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Everyone's shares will add up to exactly this total, to the cent.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Service charge, tax and discount</Label>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { id: "proportional", label: "By what each person ordered", hint: "Fairer when orders differ" },
            { id: "equal", label: "Split equally", hint: "Same amount per person" },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setAllocation(option.id)}
              aria-pressed={allocation === option.id}
              className={cn(
                "rounded-2xl border px-3 py-2.5 text-left transition-colors",
                allocation === option.id ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-background",
              )}
            >
              <span className="block text-sm font-bold">{option.label}</span>
              <span className="block text-xs opacity-80">{option.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="split-organiser">Your name</Label>
        <Input
          id="split-organiser"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="How friends will see you"
          className="h-12 rounded-2xl text-base"
        />
      </div>

      {error && <p className="text-sm font-semibold text-destructive">{error}</p>}

      <Button onClick={submit} disabled={busy} className="h-12 w-full rounded-full text-sm font-bold">
        {busy ? "Creating your bill…" : "Create bill & invite friends"}
        {!busy && <Sparkles className="h-4 w-4" aria-hidden="true" />}
      </Button>
    </div>
  );
}

export default ReceiptReview;