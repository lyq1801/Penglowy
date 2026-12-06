import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import confetti from "canvas-confetti";
import { Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { BackHeader } from "@/components/BackHeader";
import { Penguin } from "@/components/Penguin";
import { PotCard } from "@/components/pots/PotCard";
import { PotForm } from "@/components/pots/PotForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";
import { addBond, applyXp, formatMoney, todayISO } from "@/lib/finance";
import { outfitIds } from "@/lib/petItems";
import { petStage } from "@/lib/petProgress";
import { useFinance } from "@/lib/useFinance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/pots")({
  head: () => ({ meta: [{ title: "Savings pots · Penglowy" }] }),
  component: PotsPage,
});

const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const POT_REWARD = 25;

function PotsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { profile, updateProfile } = useFinance();
  const currency = profile?.currency || "MYR";
  const petName = profile?.pet_name || "Mochi";

  const potsQuery = useQuery({
    queryKey: ["pots", user?.id],
    queryFn: async () => rows(await base44.entities.SavingsPot.list({ sort: "-created_date", limit: 100 })),
    enabled: !!user,
    staleTime: 15_000,
  });
  const historyQuery = useQuery({
    queryKey: ["pot-history", user?.id],
    queryFn: async () => rows(await base44.entities.SavingsContribution.list({ sort: "-date", limit: 300 })),
    enabled: !!user,
    staleTime: 15_000,
  });
  const pots = potsQuery.data ?? [];
  const contributions = historyQuery.data ?? [];

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [money, setMoney] = useState(null); // { pot, kind }
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [historyPot, setHistoryPot] = useState(null);

  const reload = () => {
    queryClient.invalidateQueries({ queryKey: ["pots"] });
    queryClient.invalidateQueries({ queryKey: ["pot-history"] });
  };

  const totalSaved = pots.reduce((sum, pot) => sum + (Number(pot.saved_amount) || 0), 0);
  const totalTarget = pots.reduce((sum, pot) => sum + (Number(pot.target_amount) || 0), 0);

  async function move(event) {
    event.preventDefault();
    if (!money) return;
    const value = Number(String(amount).replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) {
      toast.error("Enter an amount above zero");
      return;
    }
    const pot = money.pot;
    const saved = Number(pot.saved_amount) || 0;
    const target = Number(pot.target_amount) || 0;
    if (money.kind === "withdraw" && value > saved) {
      toast.error("You cannot withdraw more than this pot holds");
      return;
    }
    setBusy(true);
    const nextSaved = money.kind === "withdraw" ? saved - value : saved + value;
    const reached = target > 0 && nextSaved >= target && !pot.completed_at;
    const patch = { saved_amount: nextSaved };
    if (reached) {
      patch.completed_at = todayISO();
      patch.reward_granted = true;
    }
    try {
      await base44.entities.SavingsPot.update(pot.id, patch);
      await base44.entities.SavingsContribution.create({
        pot_id: pot.id,
        pot_name: pot.name,
        amount: value,
        kind: money.kind,
        note: note.trim(),
        date: todayISO(),
      });
      if (reached && !pot.reward_granted) {
        const next = applyXp(profile, 60);
        await updateProfile({
          coins: (profile?.coins || 0) + POT_REWARD,
          pet_level: next.pet_level,
          pet_xp: next.pet_xp,
          pet_bond: addBond(profile?.pet_bond, 8),
        });
        confetti({ particleCount: 120, spread: 70, origin: { y: 0.7 } });
        toast.success(`${pot.name} complete! ${petName} is so proud. +${POT_REWARD} coins`);
      } else {
        toast.success(money.kind === "withdraw" ? `Withdrew ${formatMoney(value, currency)} from ${pot.name}` : `${formatMoney(value, currency)} added to ${pot.name}`);
      }
      setMoney(null);
      setAmount("");
      setNote("");
      reload();
    } catch {
      toast.error("Could not update that pot");
    } finally {
      setBusy(false);
    }
  }

  async function remove(pot) {
    try {
      await base44.entities.SavingsPot.delete(pot.id);
      reload();
      toast.success(`${pot.name} deleted`);
    } catch {
      toast.error("Could not delete that pot");
    }
  }

  const potHistory = historyPot ? contributions.filter((item) => item.pot_id === historyPot.id) : [];

  return (
    <div className="mx-auto max-w-4xl space-y-3">
      <BackHeader
        title="Savings pots"
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="h-11 rounded-full px-4 text-sm font-bold"
          >
            <Plus className="mr-1 h-4 w-4" aria-hidden="true" /> New pot
          </Button>
        }
      />

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground">Saved</p>
          <p className="font-figure text-base font-bold tabular">{formatMoney(totalSaved, currency)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground">Targets</p>
          <p className="font-figure text-base font-bold tabular">{formatMoney(totalTarget, currency)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground">Pots</p>
          <p className="font-figure text-base font-bold tabular">{pots.length}</p>
        </div>
      </div>

      {potsQuery.isLoading ? (
        <div className="h-40 animate-pulse rounded-[var(--radius)] bg-muted" />
      ) : pots.length === 0 ? (
        <div className="rounded-[var(--radius)] border border-border bg-card p-6 text-center shadow-sm">
          <span className="pet-pop mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-brand-lavender/60 p-1.5">
            <Penguin outfit={outfitIds(profile?.equipped)} variant={profile?.pet_variant} stage={petStage(profile?.pet_level).id} className="h-full w-full" title={petName} />
          </span>
          <p className="mt-3 text-sm font-bold">No savings pots yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Make one pot for your laptop, one for a holiday and one for emergencies. {petName} will cheer each one on.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {pots.map((pot) => (
            <PotCard
              key={pot.id}
              pot={pot}
              currency={currency}
              onDeposit={(item) => {
                setMoney({ pot: item, kind: "deposit" });
                setAmount("");
                setNote("");
              }}
              onWithdraw={(item) => {
                setMoney({ pot: item, kind: "withdraw" });
                setAmount("");
                setNote("");
              }}
              onEdit={(item) => {
                setEditing(item);
                setFormOpen(true);
              }}
              onHistory={setHistoryPot}
              onDelete={remove}
            />
          ))}
        </div>
      )}

      <p className="text-center text-xs text-muted-foreground">
        Pot contributions are tracked separately from your income and expenses, so nothing is counted twice.
      </p>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto scroll-contain">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit savings pot" : "New savings pot"}</DialogTitle>
          </DialogHeader>
          <PotForm
            initial={editing}
            onCancel={() => setFormOpen(false)}
            onSaved={() => {
              setFormOpen(false);
              reload();
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!money} onOpenChange={(open) => !open && setMoney(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto scroll-contain">
          <DialogHeader>
            <DialogTitle>
              {money?.kind === "withdraw" ? "Withdraw from" : "Add to"} {money?.pot?.name}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={move} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="pot-amount">Amount</Label>
              <Input
                id="pot-amount"
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                className="h-14 rounded-2xl text-2xl font-bold"
                autoFocus
              />
              <p className="text-xs text-muted-foreground">
                Currently saved: {formatMoney(money?.pot?.saved_amount || 0, currency)}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pot-note">Note (optional)</Label>
              <Input
                id="pot-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Salary top-up"
                className="h-12 rounded-2xl text-base"
                maxLength={80}
              />
            </div>
            <Button type="submit" disabled={busy} className="h-12 w-full rounded-full text-sm font-bold">
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {money?.kind === "withdraw" ? "Withdraw" : "Add money"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!historyPot} onOpenChange={(open) => !open && setHistoryPot(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto scroll-contain">
          <DialogHeader>
            <DialogTitle>{historyPot?.name} history</DialogTitle>
          </DialogHeader>
          {potHistory.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No contributions yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {potHistory.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {item.kind === "withdraw" ? "Withdrawal" : "Deposit"}
                      {item.note ? ` · ${item.note}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <span className={cn("shrink-0 text-sm font-bold tabular", item.kind === "withdraw" ? "text-destructive" : "text-emerald-600 dark:text-emerald-400")}>
                    {item.kind === "withdraw" ? "-" : "+"}
                    {formatMoney(item.amount, currency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}