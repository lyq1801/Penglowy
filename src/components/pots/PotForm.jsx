import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { ICONS } from "@/components/CategoryIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CATEGORY_COLORS, CATEGORY_TONES, todayISO } from "@/lib/finance";
import { cn } from "@/lib/utils";

const POT_ICONS = ["piggy", "target", "plane", "laptop", "home", "gift", "graduation", "briefcase", "trending", "paw", "sparkles", "book"];

export function PotForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    target_amount: initial?.target_amount != null ? String(initial.target_amount) : "",
    initial_amount: "",
    target_date: initial?.target_date || "",
    description: initial?.description || "",
    icon: initial?.icon || "piggy",
    color: initial?.color || "lavender",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (patch) => setForm((current) => ({ ...current, ...patch }));

  async function submit(event) {
    event.preventDefault();
    const target = Number(String(form.target_amount).replace(",", "."));
    const start = Number(String(form.initial_amount || "0").replace(",", "."));
    if (!form.name.trim()) return setError("Give your pot a name.");
    if (!Number.isFinite(target) || target <= 0) return setError("Enter a target amount above zero.");
    if (!Number.isFinite(start) || start < 0) return setError("The starting amount cannot be negative.");
    setError("");
    setBusy(true);
    const payload = {
      name: form.name.trim(),
      target_amount: target,
      target_date: form.target_date || "",
      description: form.description.trim(),
      icon: form.icon,
      color: form.color,
    };
    try {
      if (initial?.id) {
        await base44.entities.SavingsPot.update(initial.id, payload);
        toast.success("Savings pot updated");
      } else {
        const created = await base44.entities.SavingsPot.create({ ...payload, saved_amount: start });
        if (start > 0) {
          await base44.entities.SavingsContribution.create({
            pot_id: created.id,
            pot_name: payload.name,
            amount: start,
            kind: "deposit",
            note: "Starting amount",
            date: todayISO(),
          });
        }
        toast.success(`${payload.name} created`);
      }
      onSaved?.();
    } catch {
      setError("Could not save this pot. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="pot-name">Pot name</Label>
        <Input
          id="pot-name"
          value={form.name}
          onChange={(event) => set({ name: event.target.value })}
          placeholder="New laptop"
          className="h-12 rounded-2xl text-base"
          maxLength={50}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pot-target">Target amount</Label>
          <Input
            id="pot-target"
            inputMode="decimal"
            value={form.target_amount}
            onChange={(event) => set({ target_amount: event.target.value })}
            placeholder="3000"
            className="h-12 rounded-2xl text-base"
          />
        </div>
        {initial?.id ? (
          <div className="space-y-1.5">
            <Label htmlFor="pot-date">Target date (optional)</Label>
            <Input
              id="pot-date"
              type="date"
              value={form.target_date}
              onChange={(event) => set({ target_date: event.target.value })}
              className="h-12 rounded-2xl text-base"
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <Label htmlFor="pot-start">Starting amount (optional)</Label>
            <Input
              id="pot-start"
              inputMode="decimal"
              value={form.initial_amount}
              onChange={(event) => set({ initial_amount: event.target.value })}
              placeholder="0"
              className="h-12 rounded-2xl text-base"
            />
          </div>
        )}
      </div>

      {initial?.id && (
        <div className="space-y-1.5">
          <Label htmlFor="pot-date-edit">Target date (optional)</Label>
          <Input
            id="pot-date-edit"
            type="date"
            value={form.target_date}
            onChange={(event) => set({ target_date: event.target.value })}
            className="h-12 rounded-2xl text-base"
          />
        </div>
      )}

      <div className="space-y-1.5">
        <Label>Icon</Label>
        <div className="flex flex-wrap gap-1.5">
          {POT_ICONS.map((key) => {
            const Icon = ICONS[key] || ICONS.sparkles;
            return (
              <button
                key={key}
                type="button"
                onClick={() => set({ icon: key })}
                aria-label={key}
                aria-pressed={form.icon === key}
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-xl border",
                  form.icon === key ? "border-primary bg-primary/15" : "border-border bg-background",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Colour</Label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_COLORS.map((color) => (
            <button
              key={color.id}
              type="button"
              onClick={() => set({ color: color.id })}
              aria-label={color.label}
              aria-pressed={form.color === color.id}
              className={cn("h-11 w-11 rounded-xl border-2", CATEGORY_TONES[color.id], form.color === color.id ? "border-primary" : "border-border")}
            />
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pot-description">Description (optional)</Label>
        <Input
          id="pot-description"
          value={form.description}
          onChange={(event) => set({ description: event.target.value })}
          placeholder="Saving for a new laptop"
          className="h-12 rounded-2xl text-base"
          maxLength={120}
        />
      </div>

      {error && <p className="text-sm font-semibold text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={busy} className="h-12 flex-1 rounded-full text-sm font-bold">
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {initial?.id ? "Save changes" : "Create pot"}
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

export default PotForm;