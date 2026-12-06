import { Check, Copy, Link2, RefreshCw, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// The invitation is a plain link a friend can open without an account. It can
// be revoked at any time by minting a new one.
export function InviteCard({ token, expiresAt, status, onRegenerate, busy }) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const link = origin && token ? `${origin}/split/join/${token}` : "";
  const closed = status !== "open";

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success("Invite link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy automatically. Select the link and copy it.");
    }
  }

  return (
    <section className="rounded-[var(--radius)] border border-border bg-gradient-to-br from-brand-lavender/60 via-brand-sky/40 to-brand-mint/40 p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-card/90">
          <Users className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-base font-bold">
            {closed ? "Invitations closed" : "Invite your friends"}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {closed
              ? "Shares are finalised, so nobody new can join or change items."
              : "They open the link, type their name and pick what they ate. No account needed."}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <div className="relative flex-1">
          <Link2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            readOnly
            value={link || "Preparing your link…"}
            onFocus={(event) => event.target.select()}
            aria-label="Invitation link"
            className="h-12 rounded-2xl bg-card pl-9 text-sm"
          />
        </div>
        <Button onClick={copy} disabled={!link} className="h-12 rounded-2xl px-4 text-sm font-bold">
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {expiresAt
            ? `Link expires ${new Date(expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`
            : "This link has expired"}
        </span>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={busy}
          className="inline-flex min-h-11 items-center gap-1.5 font-bold text-foreground underline disabled:opacity-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> New link
        </button>
      </div>
    </section>
  );
}

export default InviteCard;