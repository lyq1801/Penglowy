import { cn } from "@/lib/utils";

// The soft bento card every screen is built from: 20px radius, hairline border,
// an optional title row and one action slot.
export function SectionCard({ title, subtitle, action, children, className, bodyClassName }) {
  return (
    <section className={cn("rounded-[var(--radius)] border border-border bg-card p-5 shadow-sm", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-base font-bold tracking-tight">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

export default SectionCard;