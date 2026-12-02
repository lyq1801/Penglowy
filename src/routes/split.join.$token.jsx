import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, ReceiptText, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { BillBreakdown } from "@/components/split/BillBreakdown";
import { GuestItems } from "@/components/split/GuestItems";
import { GuestJoinForm } from "@/components/split/GuestJoinForm";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";
import { computeBillShares } from "@/lib/billSplit";
import { formatMoney } from "@/lib/finance";
import { getGuestBill, joinBill, recordMyShare, updateMySelection } from "@/lib/split-fns";
import { cn } from "@/lib/utils";

// Public page: friends open this link, type a name and pick their items with no
// account. Their place is remembered by a private secret on this device.
export const Route = createFileRoute("/split/join/$token")({
  ssr: false,
  head: () => ({ meta: [{ title: "Split a bill · Penglowy" }] }),
  component: JoinBillPage,
});

function JoinBillPage() {
  const { token } = Route.useParams();
  const storageKey = `penglowy:split:${token}`;
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const fetchBill = useServerFn(getGuestBill);
  const join = useServerFn(joinBill);
  const updateSelection = useServerFn(updateMySelection);
  const record = useServerFn(recordMyShare);

  const [identity, setIdentity] = useState(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setIdentity(JSON.parse(raw));
    } catch {
      setIdentity(null);
    }
    setReady(true);
  }, [storageKey]);

  const queryKey = ["guest-bill", token, identity?.participantId || ""];
  const query = useQuery({
    queryKey,
    queryFn: () =>
      fetchBill({ data: { token, participantId: identity?.participantId, secret: identity?.secret } }),
    enabled: ready,
    refetchInterval: 4000,
  });

  const data = query.data;
  const bill = data?.bill;
  const me = data?.me;
  const locked = bill?.status !== "open";

  const normalized = useMemo(
    () =>
      (data?.participants || []).map((person) => ({
        id: person.id,
        name: person.name,
        item_ids: person.itemIds,
        paid: person.paid,
        is_organiser: person.isOrganiser,
      })),
    [data],
  );
  const computed = useMemo(() => computeBillShares(bill, normalized), [bill, normalized]);
  const myShare = me ? computed.shares.find((share) => share.id === me.id) : null;

  const counts = useMemo(
    () =>
      normalized.reduce((acc, person) => {
        (person.item_ids || []).forEach((id) => {
          acc[id] = (acc[id] || 0) + 1;
        });
        return acc;
      }, {}),
    [normalized],
  );

  async function handleJoin(name) {
    setBusy(true);
    setError("");
    try {
      const result = await join({ data: { token, name } });
      if (!result?.ok) {
        setError(result?.error || "Could not join this bill");
        return;
      }
      const next = { participantId: result.participantId, secret: result.secret };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // A blocked storage still works for this visit.
      }
      setIdentity(next);
      await queryClient.invalidateQueries({ queryKey: ["guest-bill", token] });
    } catch {
      setError("Could not join right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleItem(itemId) {
    if (!me || !identity) return;
    const next = me.itemIds.includes(itemId)
      ? me.itemIds.filter((id) => id !== itemId)
      : [...me.itemIds, itemId];

    queryClient.setQueryData(queryKey, (old) =>
      old
        ? {
            ...old,
            me: { ...old.me, itemIds: next },
            participants: old.participants.map((person) =>
              person.id === me.id ? { ...person, itemIds: next } : person,
            ),
          }
        : old,
    );

    setSaving(true);
    const result = await updateSelection({
      data: { token, participantId: me.id, secret: identity.secret, itemIds: next },
    });
    setSaving(false);
    if (!result?.ok) {
      toast.error(result?.error || "Could not save that pick");
      await queryClient.invalidateQueries({ queryKey: ["guest-bill", token] });
    }
  }

  async function saveShare() {
    if (!me || !bill) return;
    setBusy(true);
    const result = await record({ data: { billId: bill.id, participantId: me.id } });
    setBusy(false);
    if (result?.ok) {
      toast.success(`${formatMoney(result.amount, bill.currency)} added to your transactions`);
      queryClient.invalidateQueries({ queryKey: ["finance"] });
    } else {
      toast.error(result?.error || "Could not save your share");
    }
    await queryClient.invalidateQueries({ queryKey: ["guest-bill", token] });
  }

  function forget() {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Nothing stored, nothing to clear.
    }
    setIdentity(null);
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="safe-top safe-bottom mx-auto w-full max-w-2xl px-4 py-6">
        <div className="mb-5 flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-pink/60 cat-ink-pink">
            <ReceiptText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Penglowy</p>
            <p className="font-display text-base font-bold">Bill splitter</p>
          </div>
        </div>

        {!ready || query.isLoading ? (
          <div className="flex flex-col items-center gap-2 rounded-[var(--radius)] border border-border bg-card p-10 text-center">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            <p className="text-sm font-bold">Opening the bill…</p>
          </div>
        ) : data && !data.ok ? (
          <div className="rounded-[var(--radius)] border border-border bg-card p-8 text-center">
            <p className="text-sm font-bold">This link is not working</p>
            <p className="mt-1 text-sm text-muted-foreground">{data.error}</p>
          </div>
        ) : !bill ? (
          <div className="rounded-[var(--radius)] border border-border bg-card p-8 text-center">
            <p className="text-sm font-bold">We could not open this bill</p>
            <p className="mt-1 text-sm text-muted-foreground">Check your connection and pull down to try again.</p>
          </div>
        ) : !me ? (
          <GuestJoinForm
            bill={bill}
            participantCount={data.participants.length}
            busy={busy}
            error={error}
            onJoin={handleJoin}
          />
        ) : (
          <div className="space-y-4">
            <section className="rounded-[var(--radius)] border border-border bg-gradient-to-br from-brand-lavender/60 via-brand-sky/40 to-brand-mint/40 p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Splitting</p>
                  <h1 className="truncate font-display text-2xl font-bold">{bill.restaurant}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatMoney(bill.total, bill.currency)} total · you are {me.name}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1 text-xs font-bold",
                    locked ? "bg-card/90 text-muted-foreground" : "bg-card/90 cat-ink-mint",
                  )}
                >
                  {locked ? "Final" : "Live"}
                </span>
              </div>
            </section>

            <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold">Pick what you had</h2>
                {saving && <span className="text-xs text-muted-foreground">Saving…</span>}
              </div>
              <GuestItems
                items={bill.items || []}
                selected={me.itemIds}
                counts={counts}
                currency={bill.currency}
                locked={locked}
                onToggle={toggleItem}
              />
              <p className="mt-3 text-xs text-muted-foreground">
                {locked
                  ? "The organiser has locked this bill, so picks can no longer change."
                  : "Sharing a dish? Everyone who picks it splits its price between them."}
              </p>
            </section>

            <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Your share</p>
              <p className="mt-1 font-heading text-3xl font-bold tabular">
                {formatMoney(myShare?.amount || 0, bill.currency)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {locked
                  ? "This is the final amount for your items, charges and discount."
                  : "A live estimate. It updates as everyone picks their items."}
              </p>

              {locked && me.hasAccount && isAuthenticated && (
                <div className="mt-3">
                  {me.transactionId ? (
                    <p className="flex items-center gap-1.5 text-sm font-bold cat-ink-mint">
                      <Check className="h-4 w-4" aria-hidden="true" /> Saved to your transactions
                    </p>
                  ) : (
                    <>
                      <Button
                        onClick={saveShare}
                        disabled={busy || !myShare?.items.length}
                        className="h-11 w-full rounded-full text-sm font-bold"
                      >
                        <Wallet className="h-4 w-4" aria-hidden="true" />
                        {busy ? "Saving…" : "Save my share to my transactions"}
                      </Button>
                      <p className="mt-1.5 text-[11px] text-muted-foreground">
                        Only your own share is added. This never records anything for the other people.
                      </p>
                    </>
                  )}
                </div>
              )}
            </section>

            <section className="rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm">
              <h2 className="mb-1 font-display text-base font-bold">Everyone's share</h2>
              <p className="mb-2 text-xs text-muted-foreground">
                Payment status is marked by the organiser. Penglowy never moves money itself.
              </p>
              <BillBreakdown shares={computed.shares} currency={bill.currency} />
            </section>

            <button
              type="button"
              onClick={forget}
              className="mx-auto block min-h-11 text-xs font-bold text-muted-foreground underline"
            >
              Not you? Join with a different name
            </button>
          </div>
        )}
      </div>
    </div>
  );
}