import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categoriesFor, categoryLabel, formatMoney, todayISO } from "@/lib/finance";
import { awardForTransaction } from "@/lib/rewards";
import { useCategories } from "@/lib/useCategories";
import { useFinance } from "@/lib/useFinance";

// Review screen for AI extraction: nothing is saved until the member confirms,
// and every field stays editable.
// The model sometimes fills a field with a placeholder word; treat those as empty.
const clean = (value) => {
  const text = typeof value === "string" ? value.trim() : "";
  return /^(unknown|n\/a|none|null|not visible|not readable)$/i.test(text) ? "" : text;
};

export function ScanReview({ draft, onCancel, onSaved }) {
  const { profile, reload, updateProfile } = useFinance();
  const { custom } = useCategories();
  const currency = profile?.currency || "MYR";
  const [merchant, setMerchant] = useState(clean(draft.merchant));
  const [amount, setAmount] = useState(draft.amount ? String(draft.amount) : "");
  const [date, setDate] = useState(draft.date && /^\d{4}-\d{2}-\d{2}$/.test(draft.date) ? draft.date : todayISO());
  const [category, setCategory] = useState(draft.category || "other");
  const [description, setDescription] = useState(clean(draft.description));
  const [type, setType] = useState(draft.direction === "income" ? "income" : "expense");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isTransfer = draft.kind === "bank" && draft.direction === "transfer";
  const items = Array.isArray(draft.items) ? draft.items.filter((item) => item?.name) : [];

  async function confirm() {
    const value = Number(String(amount).replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) {
      setError("Confirm the amount before saving.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await base44.entities.Transaction.create({
        amount: value,
        type,
        category,
        description: description.trim() || merchant || categoryLabel(category),
        merchant,
        date,
        account: "Cash wallet",
        source: draft.kind,
        items,
      });
      const reward = await awardForTransaction(profile, updateProfile);
      await reload();
      toast.success(
        reward?.leveled
          ? `Saved · +2 coins · ${profile?.pet_name || "Your penguin"} reached level ${reward.pet_level}!`
          : "Saved · +2 coins for recording",
      );
      onSaved?.();
    } catch (err) {
      setError(err?.message || "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-brand-lavender/50 p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> AI extraction
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Check every field below. Nothing is saved until you confirm.
        </p>
      </div>

      {isTransfer && (
        <div className="rounded-2xl border border-border bg-brand-peach/70 p-4 text-sm">
          <p className="font-bold">This looks like a transfer between your own accounts.</p>
          <p className="mt-1 text-muted-foreground">
            Moving money between your bank and your e-wallet is not spending, so it will not be recorded. You can discard it
            and record the purchase that follows instead.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="review-merchant" className="text-sm">
            Merchant
          </Label>
          <Input id="review-merchant" value={merchant} onChange={(event) => setMerchant(event.target.value)} className="h-12 rounded-2xl" placeholder="Shop or recipient" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="review-amount" className="text-sm">
            Amount ({currency})
          </Label>
          <Input
            id="review-amount"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="h-12 rounded-2xl text-base font-bold"
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm">Category</Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="h-12 w-full rounded-2xl border-input bg-background text-left text-sm font-semibold">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categoriesFor(type, custom).map((c) => (
              <SelectItem key={c.id} value={c.id} className="py-3 text-sm">
                <span className="flex items-center gap-2">
                  <CategoryIcon category={c.id} size="sm" />
                  {c.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="review-description" className="text-sm">
          Description
        </Label>
        <Input id="review-description" value={description} onChange={(event) => setDescription(event.target.value)} className="h-12 rounded-2xl" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="review-date" className="text-sm">
            Date
          </Label>
          <Input id="review-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-12 rounded-2xl" />
        </div>
        <div className="space-y-2">
          <Label className="text-sm">Type</Label>
          <div className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
            {["expense", "income"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setType(option)}
                aria-pressed={type === option}
                className={`min-h-11 rounded-full text-sm font-bold capitalize ${type === option ? "bg-card shadow-sm" : "text-muted-foreground"}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {items.length > 0 && (
        <div className="rounded-2xl border border-border p-4">
          <p className="text-xs font-bold text-muted-foreground">Items found</p>
          <ul className="mt-2 space-y-1.5">
            {items.map((item, index) => (
              <li key={`${item.name}-${index}`} className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate">{item.name}</span>
                <span className="shrink-0 tabular text-muted-foreground">{item.price ? formatMoney(item.price, currency) : "—"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && <p className="text-sm font-semibold text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={onCancel} className="h-12 flex-1 rounded-full text-sm font-bold">
          Discard
        </Button>
        <Button type="button" onClick={confirm} disabled={busy || isTransfer} className="h-12 flex-[2] rounded-full text-sm font-bold">
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {isTransfer ? "Not an expense" : "Confirm and save"}
        </Button>
      </div>
    </div>
  );
}

export default ScanReview;