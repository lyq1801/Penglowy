import { Link } from "@tanstack/react-router";
import { ChevronRight, Users } from "lucide-react";

// The dashboard entry point for the bill splitter: a soft banner under the
// quick actions, so it is reachable from home without a new nav tab.
export function SplitBanner() {
  return (
    <Link
      to="/split"
      className="flex items-center gap-3 rounded-[var(--radius)] border border-border bg-gradient-to-r from-brand-lavender/70 via-brand-sky/50 to-brand-mint/50 p-4 shadow-sm transition-opacity hover:opacity-90"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-card/90 cat-ink-lavender">
        <Users className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-sm font-bold">Split a restaurant bill</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          Scan the receipt, share one link, and everyone picks what they ate.
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}

export default SplitBanner;