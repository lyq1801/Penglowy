import { UserPlus, Utensils } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatMoney } from "@/lib/finance";
import { itemCountLabel } from "@/lib/billSplit";

// The first thing a guest sees: what the bill is, who is already on it, and a
// name field. Nothing is required beyond a display name.
export function GuestJoinForm({ bill, participantCount, busy, error, onJoin }) {
  const [name, setName] = useState("");

  return (
    <div className="space-y-4">
      <div className="rounded-[var(--radius)] border border-border bg-gradient-to-br from-brand-peach/60 via-brand-butter/40 to-brand-pink/40 p-5 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-card/90">
          <Utensils className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">You are invited to split</p>
        <h1 className="mt-1 font-display text-2xl font-bold">{bill.restaurant}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {itemCountLabel((bill.items || []).length)} · {formatMoney(bill.total, bill.currency)} total
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {bill.organiser_name ? `${bill.organiser_name} set this up` : "A friend set this up"}
          {participantCount ? ` · ${participantCount} ${participantCount === 1 ? "person" : "people"} joined` : ""}
        </p>
      </div>

      <div className="space-y-2 rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
        <Label htmlFor="guest-name">Your name</Label>
        <Input
          id="guest-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Aina"
          maxLength={40}
          autoComplete="given-name"
          className="h-12 rounded-2xl text-base"
        />
        <p className="text-xs text-muted-foreground">
          No account needed. Your name is only shown to the other people on this bill.
        </p>
        {error && <p className="text-sm font-semibold text-destructive">{error}</p>}
        <Button
          onClick={() => onJoin(name.trim())}
          disabled={busy || !name.trim()}
          className="h-12 w-full rounded-full text-sm font-bold"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          {busy ? "Joining…" : "Join this bill"}
        </Button>
      </div>
    </div>
  );
}

export default GuestJoinForm;