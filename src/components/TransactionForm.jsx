import { Loader2, ScanLine } from "lucide-react";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { CategoryPicker } from "@/components/CategoryPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categoriesFor, categoryLabel, todayISO } from "@/lib/finance";
import { awardForTransaction } from "@/lib/rewards";
import { useFinance } from "@/lib/useFinance";
import { cn } from "@/lib/utils";

const ACCOUNTS = ["Cash wallet", "Bank account", "E-wallet", "Credit card"];

export function TransactionForm({ initial, onSaved, submitLabel = "Save transaction" }) {
  const { profile, transactions, reload, updateProfile } = useFinance();
  const [type, setType] = useState(initial?.type || "expense");
  const [amount, setAmount] = useState(initial?.amount != null ? String(initial.amount) : "");
  const [category, setCategory] = useState(initial?.category || "food");
  const [description, setDescription] = useState(initial?.description || "");
  const [date, setDate] = useState(initial?.date || todayISO());
  const [account, setAccount] = useState(initial?.account || ACCOUNTS[0]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const value = Number(String(amount).replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount above zero.");
      return;
    }
    setError("");
    setBusy(true);
    const payload = {
      amount: value,
      type,
      category,
      description: description.trim() || categoryLabel(category),
      date,
      account,
      source: initial?.source || "manual",
      merchant: initial?.merchant || "",
      items: initial?.items || [],
    };
    try {
      if (initial?.id) {
        await base44.entities.Transaction.update(initial.id, payload);
        toast.success("Transaction updated");
      } else {
        await base44.entities.Transaction.create(payload);
        const reward = await awardForTransaction(profile, updateProfile);
        toast.success(
          reward?.leveled
            ? `+2 coins · ${profile?.pet_name || "Your penguin"} reached level ${reward.pet_level}!`
            : "+2 coins for recording",
        );
      }
      await reload();
      onSaved?.();
    } catch (err) {
      setError(err?.message || "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
        {["expense", "income"].map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => {
              setType(option);
              setCategory(categoriesFor(option)[0].id);
            }}
            aria-pressed={type === option}
            className={cn(
              "min-h-11 rounded-full text-sm font-bold capitalize transition-colors",
              type === option ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="tx-amount" className="text-sm">
          Amount
        </Label>
        <div className="flex items-center gap-2 rounded-2xl border border-input bg-background px-4">
          <span className="text-lg font-bold text-muted-foreground">{profile?.currency === "MYR" ? "RM" : ""}</span>
          <Input
            id="tx-amount"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="h-14 border-0 bg-transparent px-0 font-figure text-2xl font-bold tabular shadow-none focus-visible:ring-0"
            autoFocus
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm">Category</Label>
        <CategoryPicker
          type={type}
          value={category}
          onChange={setCategory}
          usedIds={(transactions || []).map((tx) => tx.category)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tx-description" className="text-sm">
          Description
        </Label>
        <Input
          id="tx-description"
          placeholder="Coffee at the corner cafe"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="h-12 rounded-2xl"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="tx-date" className="text-sm">
            Date
          </Label>
          <Input id="tx-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-12 rounded-2xl" />
        </div>
        <div className="space-y-2">
          <Label className="text-sm">Payment account</Label>
          <Select value={account} onValueChange={setAccount}>
            <SelectTrigger className="h-12 w-full rounded-2xl border-input bg-background text-left text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACCOUNTS.map((option) => (
                <SelectItem key={option} value={option} className="py-3 text-sm">
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && <p className="text-sm font-semibold text-destructive">{error}</p>}

      <Button type="submit" disabled={busy} className="h-12 w-full rounded-full text-sm font-bold">
        {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {submitLabel}
      </Button>

      {!initial?.id && (
        <Link
          to="/scan"
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-muted-foreground"
        >
          <ScanLine className="h-4 w-4" aria-hidden="true" /> Snap a receipt instead
        </Link>
      )}
    </form>
  );
}

export default TransactionForm;