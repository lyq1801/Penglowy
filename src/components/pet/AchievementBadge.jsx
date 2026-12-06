import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

// Pastel badge tones, keyed to the same brand palette the rest of Penglowy
// uses for category chips.
const TONES = {
  pink: { bg: "bg-brand-pink/70", ring: "ring-brand-pink", ink: "text-[#B4506B]", seal: "#FF9DB1" },
  mint: { bg: "bg-brand-mint/70", ring: "ring-brand-mint", ink: "text-[#3E7D53]", seal: "#9FD3A4" },
  butter: { bg: "bg-brand-butter/80", ring: "ring-brand-butter", ink: "text-[#9A7519]", seal: "#FFD36E" },
  lavender: { bg: "bg-brand-lavender/80", ring: "ring-brand-lavender", ink: "text-[#5F4B8B]", seal: "#B79BD1" },
  peach: { bg: "bg-brand-peach/80", ring: "ring-brand-peach", ink: "text-[#A05A2C]", seal: "#F1A467" },
  sky: { bg: "bg-brand-sky/70", ring: "ring-brand-sky", ink: "text-[#3A6E92]", seal: "#A9CFEC" },
};

// Small inline emblem icons so badges render identically everywhere without
// pulling in per-tone lucide colours.
const EMBLEMS = {
  egg: (
    <g>
      <ellipse cx="12" cy="12" rx="7" ry="9" fill="#FFFFFF" opacity="0.9" />
      <circle cx="10" cy="10" r="1.4" fill="#3D344B" />
      <circle cx="14" cy="10" r="1.4" fill="#3D344B" />
      <path d="M10 14 Q12 16 14 14" stroke="#3D344B" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  ),
  sprout: (
    <g>
      <path d="M12 20 V11" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 11 C12 6 8 5 5 5 C5 9 8 11 12 11 Z" fill="#FFFFFF" opacity="0.9" />
      <path d="M12 11 C12 7 15 5.5 18 5.5 C18 9 15.5 11 12 11 Z" fill="#FFFFFF" opacity="0.65" />
    </g>
  ),
  heart: (
    <g>
      <path
        d="M12 20 C5 14.5 3.5 10.5 5.5 7.5 C7.4 4.8 11 5.5 12 8 C13 5.5 16.6 4.8 18.5 7.5 C20.5 10.5 19 14.5 12 20 Z"
        fill="#FFFFFF"
        opacity="0.9"
      />
    </g>
  ),
  star: (
    <g>
      <path d="M12 3 L14.4 9 L21 9.4 L16 13.6 L17.8 20 L12 16.4 L6.2 20 L8 13.6 L3 9.4 L9.6 9 Z" fill="#FFFFFF" opacity="0.9" />
    </g>
  ),
  calendar: (
    <g>
      <rect x="4" y="6" width="16" height="14" rx="3" fill="#FFFFFF" opacity="0.9" />
      <rect x="4" y="6" width="16" height="4.5" fill="#FFFFFF" opacity="0.5" />
      <circle cx="9" cy="14" r="1.4" fill="#3D344B" />
      <circle cx="15" cy="14" r="1.4" fill="#3D344B" />
    </g>
  ),
  sparkles: (
    <g fill="#FFFFFF" opacity="0.9">
      <path d="M10 3 l1.6 4.6 L16 9.2 l-4.4 1.6 L10 15.4 L8.4 10.8 L4 9.2 l4.4 -1.6 Z" />
      <path d="M17 12 l1 2.8 2.8 1 -2.8 1 -1 2.8 -1 -2.8 -2.8 -1 2.8 -1 Z" />
    </g>
  ),
};

// One achievement as a badge card. Locked badges are grey, dashed and carry a
// lock seal with a progress bar; unlocked badges pop in with their pastel tone.
export function AchievementBadge({ achievement, profile, index = 0 }) {
  const unlocked = achievement.unlocked(profile);
  const tone = TONES[achievement.tone] || TONES.lavender;
  const { value, target } = achievement.progress(profile);
  const pct = Math.min(100, Math.round((value / target) * 100));

  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-2xl border p-3",
        unlocked ? cn("border-transparent", tone.bg, "badge-pop") : "border-dashed border-border bg-secondary/30",
      )}
      style={unlocked ? { animationDelay: `${Math.min(index, 5) * 60}ms` } : undefined}
    >
      <span
        className={cn(
          "relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full ring-2",
          unlocked ? cn("bg-foreground/10", tone.ring) : "bg-muted ring-muted-foreground/15",
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className={cn("h-7 w-7", unlocked ? tone.ink : "text-muted-foreground/60")}>
          {EMBLEMS[achievement.icon] || EMBLEMS.star}
        </svg>
        <span
          className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-card"
          style={{ background: unlocked ? tone.seal : "#C9C5CF" }}
        >
          {unlocked ? (
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round">
              <path d="M5 13 L10 18 L19 7" />
            </svg>
          ) : (
            <Lock className="h-2.5 w-2.5 text-white" aria-hidden="true" />
          )}
        </span>
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className={cn("truncate text-sm font-bold", unlocked ? tone.ink : "text-muted-foreground")}>
            {achievement.name}
          </p>
          {unlocked && (
            <span className={cn("shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide", tone.ink)}>
              ✓
            </span>
          )}
        </div>
        <p className={cn("text-xs", unlocked ? "text-foreground/75" : "text-muted-foreground")}>{achievement.blurb}</p>
        {!unlocked && (
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-foreground/40" style={{ width: `${Math.max(3, pct)}%` }} />
            </div>
            <span className="shrink-0 text-[11px] font-bold tabular text-muted-foreground">
              {value} / {target}
            </span>
          </div>
        )}
        {unlocked && achievement.metric === "level" && (
          <p className="mt-0.5 text-[11px] font-semibold text-foreground/60">Unlocked at level {target}</p>
        )}
      </div>
    </li>
  );
}

export default AchievementBadge;
