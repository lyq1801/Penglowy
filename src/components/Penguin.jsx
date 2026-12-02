import { useId } from "react";
import { BodyWear, EyeWear, HeadWear } from "@/components/penguin/OutfitLayers";

// The Penglowy mascot: a chubby charcoal penguin with a cream heart-shaped face
// patch, closed smiling eyes, a soft orange beak, rosy cheeks, orange feet and a
// checkered scarf. Outfits are layered on the exact eye/head positions so
// glasses and sunglasses cover the eyes and the bow sits on the left of the head.
const SCARVES = {
  classic: { base: "#D0B8E1", check: "#B79BD1" },
  mint: { base: "#C3E7C6", check: "#9FD3A4" },
  lavender: { base: "#C6B2EC", check: "#A88FDA" },
};

// `viewBox` lets the shop show a head close-up for bows and glasses, and the
// whole body for clothing, using the very same illustration.
export function Penguin({
  outfit = [],
  variant = "classic",
  className = "",
  title = "Penguin companion",
  viewBox = "0 0 200 212",
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const scarf = SCARVES[variant] || SCARVES.classic;
  const patternId = `scarf-${uid}`;

  const worn = (outfit || []).map((id) => ({ id, slot: slotFor(id) })).filter((item) => item.slot);
  const body = worn.filter((item) => item.slot === "body");
  const head = worn.filter((item) => item.slot === "head");
  const eyes = worn.filter((item) => item.slot === "eyes");

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={scarf.base} />
          <rect width="6" height="6" fill={scarf.check} opacity="0.55" />
          <rect x="6" y="6" width="6" height="6" fill={scarf.check} opacity="0.55" />
        </pattern>
      </defs>

      <ellipse cx="100" cy="202" rx="48" ry="6" fill="#000000" opacity="0.08" />

      {/* feet */}
      <ellipse cx="78" cy="192" rx="16" ry="9" fill="#F1A467" />
      <ellipse cx="122" cy="192" rx="16" ry="9" fill="#F1A467" />

      {/* arms */}
      <ellipse cx="44" cy="124" rx="17" ry="30" fill="#35383E" transform="rotate(-24 44 124)" />
      <ellipse cx="156" cy="124" rx="17" ry="30" fill="#35383E" transform="rotate(24 156 124)" />

      {/* body */}
      <ellipse cx="100" cy="112" rx="62" ry="80" fill="#35383E" />
      <ellipse cx="100" cy="128" rx="44" ry="56" fill="#F7F0ED" />

      {body.map((item) => (
        <BodyWear key={item.id} id={item.id} />
      ))}

      {/* cream heart face patch */}
      <path
        d="M100 98 C 80 84 62 72 62 55 C 62 41 76 35 88 41 C 94 44 98 49 100 53 C 102 49 106 44 112 41 C 124 35 138 41 138 55 C 138 72 120 84 100 98 Z"
        fill="#F7F0ED"
      />

      {/* cheeks */}
      <circle cx="70" cy="79" r="8" fill="#F6B4B3" opacity="0.95" />
      <circle cx="130" cy="79" r="8" fill="#F6B4B3" opacity="0.95" />

      {/* closed smiling eyes */}
      <path d="M78 62 Q85 70 92 62" stroke="#35383E" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <path d="M108 62 Q115 70 122 62" stroke="#35383E" strokeWidth="4.5" fill="none" strokeLinecap="round" />

      {/* beak */}
      <path d="M92 73 Q100 68 108 73 Q105 85 100 88 Q95 85 92 73 Z" fill="#F1A467" />

      {/* scarf */}
      <path d="M52 94 C 74 110 126 110 148 94 L 150 112 C 126 128 74 128 50 112 Z" fill={`url(#${patternId})`} />
      <path
        d="M130 106 C 148 116 152 140 146 158 C 143 170 133 176 126 174 C 120 170 121 160 125 150 C 130 136 128 120 120 110 Z"
        fill={`url(#${patternId})`}
      />

      {head.map((item) => (
        <HeadWear key={item.id} id={item.id} />
      ))}

      {eyes.map((item) => (
        <EyeWear key={item.id} id={item.id} />
      ))}
    </svg>
  );
}

function slotFor(id) {
  if (HEAD_IDS.includes(id)) return "head";
  if (EYE_IDS.includes(id)) return "eyes";
  if (BODY_IDS.includes(id)) return "body";
  return null;
}

const HEAD_IDS = ["bow", "bow_lavender", "bow_yellow", "hat", "flower", "party_hat", "crown", "headphones"];
const EYE_IDS = ["glasses", "glasses_pink", "glasses_lavender", "sunglasses", "sunglasses_pink"];
const BODY_IDS = ["shirt_pink", "shirt_lavender", "outfit_mint", "dress", "seasonal"];

export default Penguin;