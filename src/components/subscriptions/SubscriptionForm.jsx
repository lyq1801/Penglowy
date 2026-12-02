import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { CategoryPicker } from "@/components/CategoryPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { dayISO } from "@/lib/subscriptions";
import { FREQUENCIES, PAYMENT_METHODS, REMINDER_OPTIONS } from "@/lib/subscriptions";

const today = () => dayISO(new Date());

export function SubscriptionForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    amount: initial?.amount != null ? String(initial.amount) : "",
    category: initial?.category || "bills",
    frequency: initial?.frequency || "monthly",
    custom_days: initial?.custom_days != null ? String(initial.custom_days) : "30",
    next_payment_date: initial?.next_payment_date || today(),
    payment_method: initial?.payment_method || PAYMENT_METHODS[0],
    description: initial?.description || "",
    reminder_days: initial?.reminder_days ?? 3,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (patch) => setForm((current) => ({ ...current, ...patch }));

  async function submit(event) {
    event.preventDefault();
    const amount = Number(String(form.amount).replace(",", "."));
    if (!form.name.trim()) return setError("Give the subscription a name.");
    if (!Number.isFinite(amount) || amount <= 0) return setError("Enter an amount above zero.");
    if (!form.next_payment_date) return setError("Pick the next payment date.");
    setError("");
    setBusy(true);
    const payload = {
      name: form.name.trim(),
      amount,
      category: form.category,
      frequency: form.frequency,
      custom_days: form.frequency === "custom" ? Math.max(1, Number(form.custom_days) || 30) : undefined,
      next_payment_date: form.next_payment_date,
      payment_method: form.payment_method,
      description: form.description.trim(),
      reminder_days: Number(form.reminder_days) || 3,
      status: initial?.status || "active",
    };
    try {
      if (initial?.id) await base44.entities.Subscription.update(initial.id, payload);
      else await base44.entities.Subscription.create(payload);
      toast.success(initial?.id ? "Subscription updated" : `${payload.name} added`);
      onSaved?.();
    } catch {
      setError("Could not save this subscription. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="sub-name">Subscription name</Label>
        <Input
          id="sub-name"
          value={form.name}
          onChange={(event) => set({ name: event.target.value })}
          placeholder="Netflix"
          className="h-12 rounded-2xl text-base"
          maxLength={60}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="sub-amount">Amount</Label>
          <Input
            id="sub-amount"
            inputMode="decimal"
            value={form.amount}
            onChange={(event) => set({ amount: event.target.value })}
            placeholder="0.00"
            className="h-12 rounded-2xl text-base"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sub-date">Next payment</Label>
          <Input
            id="sub-date"
            type="date"
            value={form.next_payment_date}
            onChange={(event) => set({ next_payment_date: event.target.value })}
            className="h-12 rounded-2xl text-base"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Billing frequency</Label>
        <Select value={form.frequency} onValueChange={(value) => set({ frequency: value })}>
          <SelectTrigger className="h-12 rounded-2xl text-left text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FREQUENCIES.map((option) => (
              <SelectItem key={option.id} value={option.id} className="py-3 text-sm">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {form.frequency === "custom" && (
          <Input
            inputMode="numeric"
            value={form.custom_days}
            onChange={(event) => set({ custom_days: event.target.value })}
            placeholder="Every how many days?"
            className="mt-2 h-12 rounded-2xl text-base"
            aria-label="Custom interval in days"
          />
        )}
      </div>

      <div className="space-y-1.5">
        <Label>Category</Label>
        <CategoryPicker type="expense" value={form.category} onChange={(value) => set({ category: value })} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Payment method</Label>
          <Select value={form.payment_method} onValueChange={(value) => set({ payment_method: value })}>
            <SelectTrigger className="h-12 rounded-2xl text-left text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_METHODS.map((option) => (
                <SelectItem key={option} value={option} className="py-3 text-sm">
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Remind me</Label>
          <Select value={String(form.reminder_days)} onValueChange={(value) => set({ reminder_days: Number(value) })}>
            <SelectTrigger className="h-12 rounded-2xl text-left text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REMINDER_OPTIONS.map((option) => (
                <SelectItem key={option.id} value={String(option.id)} className="py-3 text-sm">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="sub-description">Description (optional)</Label>
        <Input
          id="sub-description"
          value={form.description}
          onChange={(event) => set({ description: event.target.value })}
          placeholder="Family plan"
          className="h-12 rounded-2xl text-base"
          maxLength={120}
        />
      </div>

      {error && <p className="text-sm font-semibold text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={busy} className="h-12 flex-1 rounded-full text-sm font-bold">
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {initial?.id ? "Save changes" : "Add subscription"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel} className="h-12 rounded-full text-sm font-bold">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export default SubscriptionForm;