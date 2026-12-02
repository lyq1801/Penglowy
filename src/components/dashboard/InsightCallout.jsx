import { Link } from "@tanstack/react-router";
import { AlertTriangle, MessageCircle, Sparkles } from "lucide-react";
import { SectionCard } from "@/components/SectionCard";

// The companion's voice plus the spending-behaviour detector, side by side.
export function InsightCallout({ insight, alert }) {
  return (
    <SectionCard
      title="Penglowy says"
      action={
        <Link to="/companion" className="inline-flex h-9 items-center gap-1 rounded-full bg-muted px-3 text-xs font-bold text-muted-foreground hover:text-foreground">
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Ask
        </Link>
      }
    >
      <div className="rounded-2xl bg-brand-lavender/60 p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Daily insight
        </p>
        <p className="mt-1 text-sm leading-relaxed">{insight}</p>
      </div>

      {alert && (
        <div className="mt-3 rounded-2xl border border-border bg-brand-peach/60 p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> Spending pattern
          </p>
          <p className="mt-1 text-sm leading-relaxed">{alert}</p>
        </div>
      )}

      <Link
        to="/insights"
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground"
      >
        See full insights
      </Link>
    </SectionCard>
  );
}

export default InsightCallout;