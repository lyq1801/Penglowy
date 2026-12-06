import { useId } from "react";
import ART from "@/assets/pip-penguin.png";
import { BodyWear, EyeWear, HeadWear } from "@/components/penguin/OutfitLayers";

// The Penglowy mascot — the clay penguin render, always facing the viewer.
// `outfit` holds accessory ids from src/lib/petItems.js; clay-style accessory
// layers (OutfitLayers.jsx) are drawn on top at the artwork's coordinates.
const W = 409;
const H = 387;

export const STAGE_IDS = ["baby", "little", "growing", "evolved"];

// The artwork is one character, so every level maps to the same stage id.
// petProgress.js still calls petStage(level).id and passes it through.
const normalizeStage = () => "baby";

export function Penguin({
  outfit = [],
  variant = "classic",
  stage = "baby",
  className = "",
  title = "Penguin companion",
  viewBox = "0 0 409 387",
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  // The three companions differ by scarf colour. The artwork's own scarf is
  // lavender, so mint and lilac variants tint it with a soft colour wash.
  const SCARF_TINT = {
    classic: null,
    mint: "#9FD3A4",
    lavender: "#A88FDA",
  };
  const scarfTint = SCARF_TINT[variant] || null;

  const worn = (outfit || []).map((id) => ({ id, slot: slotFor(id) })).filter((item) => item.slot);
  const body = worn.filter((item) => item.slot === "body");
  const head = worn.filter((item) => item.slot === "head");
  const eyes = worn.filter((item) => item.slot === "eyes");

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      <title>{title}</title>
      <image href={ART} x="0" y="0" width={W} height={H} preserveAspectRatio="xMidYMid meet" />

      {scarfTint && (
        // The artwork's scarf sits roughly between y 168 and y 218; a soft
        // blob tinted with the variant colour brings it out without touching
        // the rest of the penguin.
        <g style={{ mixBlendMode: "multiply" }} opacity="0.85">
          <path d="M118 168q86 34 172 0l6 44q-92 34-184 0z" fill={scarfTint} />
        </g>
      )}

      {body.map((item) => (
        <BodyWear key={item.id} id={item.id} uidSuffix={uid} />
      ))}

      {head.map((item) => (
        <HeadWear key={item.id} id={item.id} uidSuffix={uid} />
      ))}

      {eyes.map((item) => (
        <EyeWear key={item.id} id={item.id} uidSuffix={uid} />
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
