import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Lock, Unlock, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { BackHeader } from "@/components/BackHeader";
import { SectionCard } from "@/components/SectionCard";
import { BillBreakdown } from "@/components/split/BillBreakdown";
import { GuestItems } from "@/components/split/GuestItems";
import { InviteCard } from "@/components/split/InviteCard";
import { Button } from "@/components/ui/button";
import { centsToAmount, computeBillShares } from "@/lib/billSplit";
import { formatMoney } from "@/lib/finance";
import {
  deleteBill,
  getBillDetail,
  recordMyShare,
  regenerateInvite,
  setBillStatus,
  setParticipantPaid,
  updateMyItems,
} from "@/lib/split-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/split/$billId")({
  head: () => ({ meta: [{ title: "Your split · Penglowy" }] }),
  component: BillPage,
});

function BillPage() {
  const { billId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const getDetail = useServerFn(getBillDetail);
  const changeStatus = useServerFn(setBillStatus);
  const changePaid = useServerFn(setParticipantPaid);
  const refreshInvite = useServerFn(regenerateInvite);
  const removeBill = useServerFn(deleteBill);
  const record = useServerFn(recordMyShare);
  const saveItems = useServerFn(updateMyItems);

  const [busy, setBusy] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const query = useQuery({
    queryKey: ["bill", billId],
    queryFn: () => getDetail({ data: { billId } }),
    refetchInterval: 4000,
  });

  const bill = query.data?.bill;
  const participants = useMemo(() => query.data?.participants ?? [], [query.data]);
  const computed = useMemo(() => computeBillShares(bill, participants), [bill, participants]);

  const myRecord = participants.find((person) => person.is_organiser);
  const mine = computed.shares.find((share) => share.isOrganiser);
  const currency = bill?.currency || "MYR";
  const locked = bill?.status !== "open";

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["bill", billId] });

  async function toggleItem(itemId) {
    if (!myRecord) return;
    const current = myRecord.item_ids || [];
    const itemIds = current.includes(itemId) ? current.filter((id) => id !== itemId) : [...current, itemId];
    queryClient.setQueryData(["bill", billId], (old) =>
      old
        ? {
            ...old,
            participants: old.participants.map((person) =>
              person.id === myRecord.id ? { ...person, item_ids: itemIds } : person,
            ),
          }
        : old,
    );
    const result = await saveItems({ data: { billId, itemIds } });
    if (!result?.ok) {
      toast.error(result?.error || "Could not save that pick");
      await refresh();
    }
  }

  async function togglePaid(share) {
    setBusy(share.id);
    const result = await changePaid({ data: { billId, participantId: share.id, paid: !share.paid } });
    if (!result?.ok) toast.error(result?.error || "Could not update that payment");
    await refresh();
    setBusy("");
  }

  async function updateStatus(status) {
    setBusy(status);
    const result = await changeStatus({ data: { billId, status } });
    if (!result?.ok) toast.error(result?.error || "Could not update this bill");
    await refresh();
    setBusy("");
  }

  async function newInvite() {
    setBusy("invite");
    const result = await refreshInvite({ data: { billId } });
    if (result?.ok) toast.success("A fresh link is ready. The old one stopped working.");
    else toast.error(result?.error || "Could not create a new link");
    await refresh();
    setBusy("");
  }

  async function saveShare() {
    if (!mine) return;
    setBusy("record");
    const result = await record({ data: { billId, participantId: mine.id } });
    if (result?.ok) {
      toast.success(`${formatMoney(result.amount, currency)} added to your transactions`);
      queryClient.invalidateQueries({ queryKey: ["finance"] });
    } else {
      toast.error(result?.error || "Could not record your share");
    }
    await refresh();
    setBusy("");
  }

  async function destroy() {
    setBusy("delete");
    const result = await removeBill({ data: { billId } });
    if (result?.ok) {
      toast.success("Bill deleted");
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      navigate({ to: "/split" });
      return;
    }
    toast.error(result?.error || "Could not delete this bill");
    setBusy("");
  }

  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 animate-pulse rounded-[var(--radius)] bg-muted" />
        <div className="h-40 animate-pulse rounded-[var(--radius)] bg-muted" />
      </div>
    );
  }

  if (!bill) {
    return (
      <div className="space-y-4">
        <BackHeader title="Bill Splitter" />
        <div className="rounded-[var(--radius)] border border-border bg-card p-8 text-center shadow-sm">
          <p className="text-sm font-bold">This bill is not available</p>
          <p className="mt-1 text-sm text-muted-foreground">It may have been deleted, or it belongs to someone else.</p>
          <Button asChild className="mt-4 h-11 rounded-full px-5 text-sm font-bold">
            <Link to="/split">Back to your bills</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <BackHeader
        title={bill.restaurant}
        action={
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-bold",
              locked ? "bg-muted text-muted-foreground" : "bg-brand-mint/70 cat-ink-mint",
            )}
          >
            {locked ? "Finalised" : "Open"}
          </span>
        }
      />

      <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Receipt total</p>
        <p className="mt-1 font-heading text-3xl font-bold tabular">{formatMoney(bill.total, currency)}</p>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
          {[
            { label: "Items", value: centsToAmount(computed.itemsTotal) },
            { label: "Service", value: bill.service_charge || 0 },
            { label: "Tax", value: bill.tax || 0 },
            { label: "Discount", value: -(bill.discount || 0) },
          ].map((row) => (
            <div key={row.label}>
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="font-bold tabular">{formatMoney(row.value, currency)}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 text-xs text-muted-foreground">
          {computed.claimedCount} of {computed.items.length} items picked ·{" "}
          {bill.allocation === "equal" ? "Charges split equally" : "Charges by what each person ordered"}
        </p>

        {computed.unclaimed.length > 0 && (
          <p className="mt-2 rounded-xl bg-brand-butter/50 px-3 py-2 text-xs font-semibold">
            {computed.unclaimed.length === 1
              ? "1 item has not been picked by anyone yet."
              : `${computed.unclaimed.length} items have not been picked by anyone yet.`}{" "}
            They are shared across everyone by their order until someone claims them.
          </p>
        )}

        <p className="mt-2 text-xs font-bold tabular">
          Shares add up to {formatMoney(centsToAmount(computed.assignedCents), currency)}
        </p>
      </section>

      <InviteCard
        token={bill.invite_token}
        expiresAt={bill.token_expires_at}
        status={bill.status}
        busy={busy === "invite"}
        onRegenerate={newInvite}
      />

      {myRecord && (
        <SectionCard title="Your items" subtitle={locked ? "Locked while the shares are finalised" : "Pick what you ate and drank"}>
          <GuestItems
            items={bill.items || []}
            selected={(myRecord.item_ids || []).map(String)}
            counts={computed.shares.reduce((acc, share) => {
              share.items.forEach((item) => {
                acc[item.id] = (acc[item.id] || 0) + 1;
              });
              return acc;
            }, {})}
            currency={currency}
            locked={locked}
            onToggle={toggleItem}
          />
        </SectionCard>
      )}

      <SectionCard title="Who owes what" subtitle="Tap the circle to mark a payment by hand">
        <BillBreakdown
          shares={computed.shares}
          currency={currency}
          canManage
          busyId={busy}
          onTogglePaid={togglePaid}
        />
      </SectionCard>

      <SectionCard title="Finish up">
        {locked ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-2xl bg-brand-mint/40 px-3 py-2 text-xs font-semibold">
              <Lock className="h-4 w-4" aria-hidden="true" /> Shares are final. Nobody can change their items now.
            </div>
            {mine && (
              <div className="rounded-2xl border border-border p-3">
                <p className="text-xs text-muted-foreground">Your share</p>
                <p className="font-heading text-xl font-bold tabular">{formatMoney(mine.amount, currency)}</p>
                {mine.transactionId ? (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-bold cat-ink-mint">
                    <Check className="h-4 w-4" aria-hidden="true" /> Saved to your transactions
                  </p>
                ) : (
                  <>
                    <Button
                      onClick={saveShare}
                      disabled={busy === "record" || !mine.items.length}
                      className="mt-2 h-11 w-full rounded-full text-sm font-bold"
                    >
                      <Wallet className="h-4 w-4" aria-hidden="true" />
                      {busy === "record" ? "Saving…" : "Save my share to transactions"}
                    </Button>
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      Only your own share is recorded. Friends' shares are never added to your expenses.
                    </p>
                  </>
                )}
              </div>
            )}
            <Button
              variant="outline"
              onClick={() => updateStatus("open")}
              disabled={busy === "open"}
              className="h-11 w-full rounded-full text-sm font-bold"
            >
              <Unlock className="h-4 w-4" aria-hidden="true" /> Reopen for changes
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Button
              onClick={() => updateStatus("finalized")}
              disabled={busy === "finalized"}
              className="h-11 w-full rounded-full text-sm font-bold"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              {busy === "finalized" ? "Finalising…" : "Finalise shares"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Locks everyone's picks so the amounts stop moving. You can reopen later if someone remembers an extra
              drink.
            </p>
          </div>
        )}

        <div className="mt-4 border-t border-border pt-3">
          {confirmDelete ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="flex-1 text-xs font-bold">Delete this bill for everyone?</p>
              <Button variant="outline" onClick={() => setConfirmDelete(false)} className="h-10 rounded-full px-4 text-xs font-bold">
                Keep
              </Button>
              <Button
                variant="destructive"
                onClick={destroy}
                disabled={busy === "delete"}
                className="h-10 rounded-full px-4 text-xs font-bold"
              >
                {busy === "delete" ? "Deleting…" : "Delete"}
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-11 text-xs font-bold text-muted-foreground underline"
            >
              Delete this bill
            </button>
          )}
        </div>
      </SectionCard>
    </div>
  );
}