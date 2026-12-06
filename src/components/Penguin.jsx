import ART from "@/assets/pip-penguin.png";

// The Penglowy mascot — the clay penguin render, always facing the viewer.
// `outfit` holds accessory ids from src/lib/petItems.js; accessories are drawn
// on top of the artwork at measured positions.
const W = 409;
const H = 387;
const EYE_L = { x: 148, y: 100 };
const EYE_R = { x: 256, y: 100 };
const LENS = 30;

export const STAGE_IDS = ["baby", "little", "growing", "evolved"];

// The artwork is one character, so every level maps to the same stage id.
// petProgress.js still calls petStage(level).id and passes it through.
const normalizeStage = () => "baby";

/**
 * Glasses sit on the measured eye positions; every other accessory keeps the
 * coordinates from the original clay-penguin artwork.
 */
export function Penguin({
  outfit = [],
  variant = "classic",
  stage = "baby",
  className = "",
  title = "Penguin companion",
  viewBox = "0 0 409 387",
}) {
  const has = (id) => (outfit || []).includes(id);
  // The three companions differ by scarf colour. The artwork's own scarf is
  // lavender, so mint and lilac variants tint it with a soft colour wash.
  const SCARF_TINT = {
    classic: null,
    mint: "#9FD3A4",
    lavender: "#A88FDA",
  };
  const scarfTint = SCARF_TINT[variant] || null;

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

      {has("glasses") && (
        <g>
          <circle cx={EYE_L.x} cy={EYE_L.y} r={LENS} fill="#FFFFFF" fillOpacity="0.2" stroke="#3B3F42" strokeWidth="6" />
          <circle cx={EYE_R.x} cy={EYE_R.y} r={LENS} fill="#FFFFFF" fillOpacity="0.2" stroke="#3B3F42" strokeWidth="6" />
          <path d={`M${EYE_L.x + LENS} ${EYE_L.y}h${EYE_R.x - EYE_L.x - LENS * 2}`} stroke="#3B3F42" strokeWidth="6" />
          <path
            d={`M${EYE_L.x - LENS} ${EYE_L.y - 4}l-18-7M${EYE_R.x + LENS} ${EYE_L.y - 4}l18-7`}
            stroke="#3B3F42"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      )}

      {has("glasses_pink") && (
        <g>
          <circle cx={EYE_L.x} cy={EYE_L.y} r={LENS} fill="#FFFFFF" fillOpacity="0.25" stroke="#E27C99" strokeWidth="6" />
          <circle cx={EYE_R.x} cy={EYE_R.y} r={LENS} fill="#FFFFFF" fillOpacity="0.25" stroke="#E27C99" strokeWidth="6" />
          <path d={`M${EYE_L.x + LENS} ${EYE_L.y}h${EYE_R.x - EYE_L.x - LENS * 2}`} stroke="#E27C99" strokeWidth="6" />
          <path
            d={`M${EYE_L.x - LENS} ${EYE_L.y - 4}l-18-7M${EYE_R.x + LENS} ${EYE_L.y - 4}l18-7`}
            stroke="#E27C99"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      )}

      {has("glasses_lavender") && (
        <g>
          <circle cx={EYE_L.x} cy={EYE_L.y} r={LENS} fill="#FFFFFF" fillOpacity="0.25" stroke="#B49BE8" strokeWidth="6" />
          <circle cx={EYE_R.x} cy={EYE_R.y} r={LENS} fill="#FFFFFF" fillOpacity="0.25" stroke="#B49BE8" strokeWidth="6" />
          <path d={`M${EYE_L.x + LENS} ${EYE_L.y}h${EYE_R.x - EYE_L.x - LENS * 2}`} stroke="#B49BE8" strokeWidth="6" />
          <path
            d={`M${EYE_L.x - LENS} ${EYE_L.y - 4}l-18-7M${EYE_R.x + LENS} ${EYE_L.y - 4}l18-7`}
            stroke="#B49BE8"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      )}

      {has("sunglasses") && (
        <g>
          <circle cx={EYE_L.x} cy={EYE_L.y} r={LENS} fill="#2B2626" stroke="#2B2626" strokeWidth="6" />
          <circle cx={EYE_R.x} cy={EYE_L.y} r={LENS} fill="#2B2626" stroke="#2B2626" strokeWidth="6" />
          <path d={`M${EYE_L.x + LENS} ${EYE_L.y}h${EYE_R.x - EYE_L.x - LENS * 2}`} stroke="#2B2626" strokeWidth="7" />
          <path
            d={`M${EYE_L.x - LENS} ${EYE_L.y - 4}l-18-7M${EYE_R.x + LENS} ${EYE_L.y - 4}l18-7`}
            stroke="#2B2626"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={`M${EYE_L.x - 12} ${EYE_L.y - 8}l9-7M${EYE_R.x - 12} ${EYE_L.y - 8}l9-7`}
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.45"
          />
        </g>
      )}

      {has("sunglasses_pink") && (
        <g>
          <circle cx={EYE_L.x} cy={EYE_L.y} r={LENS} fill="#E27C99" stroke="#C96280" strokeWidth="6" />
          <circle cx={EYE_R.x} cy={EYE_L.y} r={LENS} fill="#E27C99" stroke="#C96280" strokeWidth="6" />
          <path d={`M${EYE_L.x + LENS} ${EYE_L.y}h${EYE_R.x - EYE_L.x - LENS * 2}`} stroke="#C96280" strokeWidth="7" />
          <path
            d={`M${EYE_L.x - LENS} ${EYE_L.y - 4}l-18-7M${EYE_R.x + LENS} ${EYE_L.y - 4}l18-7`}
            stroke="#C96280"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d={`M${EYE_L.x - 12} ${EYE_L.y - 8}l9-7M${EYE_R.x - 12} ${EYE_L.y - 8}l9-7`}
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.5"
          />
        </g>
      )}

      {has("bow") && (
        <g transform="translate(96 74) scale(1.7)">
          <path d="M0 0l-24-15v30z" fill="#E86C78" />
          <path d="M0 0l24-15v30z" fill="#E86C78" />
          <circle r="7" fill="#D95B69" />
          <circle cx="-12" cy="-7" r="3.4" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}

      {has("bow_lavender") && (
        <g transform="translate(96 74) scale(1.7)">
          <path d="M0 0l-24-15v30z" fill="#C9B6E4" />
          <path d="M0 0l24-15v30z" fill="#C9B6E4" />
          <circle r="7" fill="#B49BE8" />
          <circle cx="-12" cy="-7" r="3.4" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}

      {has("bow_yellow") && (
        <g transform="translate(96 74) scale(1.7)">
          <path d="M0 0l-24-15v30z" fill="#F7D774" />
          <path d="M0 0l24-15v30z" fill="#F7D774" />
          <circle r="7" fill="#E9C55B" />
          <circle cx="-12" cy="-7" r="3.4" fill="#FFFFFF" opacity="0.4" />
        </g>
      )}

      {has("hat") && (
        <g>
          <path d="M118 64a86 62 0 01172 0z" fill="#A8D5BA" />
          <rect x="108" y="56" width="192" height="20" rx="10" fill="#8FC7A9" />
          <circle cx="204" cy="10" r="14" fill="#8FC7A9" />
          <path d="M140 60a64 46 0 01128 0" stroke="#FCFCFC" strokeWidth="4" opacity="0.5" fill="none" />
        </g>
      )}

      {has("flower") && (
        <g transform="translate(96 74)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={12 * Math.cos((deg * Math.PI) / 180)}
              cy={12 * Math.sin((deg * Math.PI) / 180)}
              r="9"
              fill="#FFFFFF"
            />
          ))}
          <circle r="8" fill="#F7D774" />
        </g>
      )}

      {has("party_hat") && (
        <g>
          <path d="M204 2l-54 90h108z" fill="#C9B6E4" />
          <path d="M182 40h44M172 64h64" stroke="#FCFCFC" strokeWidth="7" opacity="0.75" />
          <circle cx="204" cy="2" r="10" fill="#F9B8B8" />
        </g>
      )}

      {has("crown") && (
        <g>
          <path
            d="M144 62 L160 20 L182 50 L204 12 L226 50 L248 20 L264 62 Z"
            fill="#F7D774"
            stroke="#E9C55B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="204" cy="36" r="6" fill="#F9B8B8" />
        </g>
      )}

      {has("headphones") && (
        <g>
          <path d="M112 96a92 74 0 01184 0" stroke="#7C6A93" strokeWidth="16" fill="none" strokeLinecap="round" />
          <rect x="92" y="90" width="34" height="54" rx="16" fill="#7C6A93" />
          <rect x="282" y="90" width="34" height="54" rx="16" fill="#7C6A93" />
        </g>
      )}

      {has("shirt_pink") && (
        <g opacity="0.85">
          <path d="M118 200q86 44 172 0l8 52q-94 40-188 0z" fill="#FFC2D1" />
        </g>
      )}

      {has("shirt_lavender") && (
        <g opacity="0.85">
          <path d="M118 200q86 44 172 0l8 52q-94 40-188 0z" fill="#D9CBF5" />
        </g>
      )}

      {has("outfit_mint") && (
        <g opacity="0.85">
          <path d="M118 200q86 44 172 0l8 52q-94 40-188 0z" fill="#CBECD3" />
        </g>
      )}

      {has("dress") && (
        <g opacity="0.85">
          <path d="M118 198q86 46 172 0l14 78q-100 46-200 0z" fill="#FFD3E0" />
          <path d="M140 262q64 26 128 0" stroke="#FFB3C7" strokeWidth="6" fill="none" />
        </g>
      )}

      {has("seasonal") && (
        <g>
          <path d="M118 196q86 46 172 0l10 62q-96 44-192 0z" fill="#CFE3F7" />
          <path d="M124 200q80 40 160 0" stroke="#EAF3FC" strokeWidth="12" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export default Penguin;
