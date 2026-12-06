import { useEffect, useId, useRef, useState } from "react";
import { BodyWear, EyeWear, HeadWear } from "@/components/penguin/OutfitLayers";

// The Penglowy mascot, drawn as four genuinely different characters — one per
// evolution stage. Each stage is its own illustration with its own silhouette,
// proportions, face and feathers, not the same penguin with extras bolted on:
//
//   baby    (level 1-2)  a tiny round fluffball with an eggshell cap
//   little  (level 3-4)  standing upright, first scarf, cheerful closed eyes
//   growing (level 5-7)  taller, open sparkling eyes, lashes, wing pin
//   evolved (level 8+)   regal adult, crest feathers, golden glow, chest plumes
//
// Outfits from the shop are layered over every stage; the face patch and eye
// line stay close to the shared outfit coordinates so glasses, bows and shirts
// still land where they were drawn.
const SCARVES = {
  classic: { base: "#D0B8E1", check: "#B79BD1" },
  mint: { base: "#C3E7C6", check: "#9FD3A4" },
  lavender: { base: "#C6B2EC", check: "#A88FDA" },
};

// Levels 1-10 map to Baby / Little / Growing / Fully Evolved.
export const STAGE_IDS = ["baby", "little", "growing", "evolved"];

function normalizeStage(stage) {
  if (stage === "mature") return "growing"; // pre-redesign name
  if (stage === "special") return "evolved"; // pre-redesign name
  return STAGE_IDS.includes(stage) ? stage : "baby";
}

export function Penguin({
  outfit = [],
  variant = "classic",
  stage = "baby",
  className = "",
  title = "Penguin companion",
  viewBox = "0 0 200 212",
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const scarf = SCARVES[variant] || SCARVES.classic;
  const stageName = normalizeStage(stage);
  const patternId = `scarf-${uid}`;
  const glowId = `glow-${uid}`;

  const worn = (outfit || []).map((id) => ({ id, slot: slotFor(id) })).filter((item) => item.slot);
  const body = worn.filter((item) => item.slot === "body");
  const head = worn.filter((item) => item.slot === "head");
  const eyes = worn.filter((item) => item.slot === "eyes");

  // Evolution animation: whenever the stage changes while mounted (a level-up
  // crossing a stage threshold), replay the evolve burst once.
  const [evolving, setEvolving] = useState(false);
  const previousStage = useRef(stageName);
  useEffect(() => {
    if (previousStage.current === stageName) return undefined;
    previousStage.current = stageName;
    setEvolving(true);
    const timer = setTimeout(() => setEvolving(false), 1300);
    return () => clearTimeout(timer);
  }, [stageName]);

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={scarf.base} />
          <rect width="6" height="6" fill={scarf.check} opacity="0.55" />
          <rect x="6" y="6" width="6" height="6" fill={scarf.check} opacity="0.55" />
        </pattern>
        {stageName === "evolved" && (
          <radialGradient id={glowId} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFD36E" stopOpacity="0.4" />
            <stop offset="70%" stopColor="#FFE3C9" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFD36E" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {evolving && <rect x="-40" y="-40" width="280" height="292" fill="#FFFFFF" className="penguin-evolve-flash" />}
      <g className={evolving ? "penguin-evolve" : undefined}>
        {stageName === "evolved" && <circle cx="100" cy="112" r="94" fill={`url(#${glowId})`} />}

        <ellipse cx="100" cy={stageName === "baby" ? 196 : 202} rx={stageName === "baby" ? 36 : 48} ry="6" fill="#000000" opacity="0.08" />

        {stageName === "baby" && <BabyPenguin patternId={patternId} />}
        {stageName === "little" && <LittlePenguin patternId={patternId} />}
        {stageName === "growing" && <GrowingPenguin patternId={patternId} />}
        {stageName === "evolved" && <EvolvedPenguin patternId={patternId} glowId={glowId} />}

        {body.map((item) => (
          <BodyWear key={item.id} id={item.id} />
        ))}

        {head.map((item) => (
          <HeadWear key={item.id} id={item.id} />
        ))}

        {eyes.map((item) => (
          <EyeWear key={item.id} id={item.id} />
        ))}
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------- baby ----
// A tiny round fluffball: head and body are one soft ball, stub wings, closed
// happy eyes pushed wide apart, oversized cheeks and a cracked eggshell cap.
function BabyPenguin({ patternId }) {
  return (
    <g>
      {/* feet peeking under the fluff */}
      <ellipse cx="80" cy="193" rx="13" ry="7" fill="#F1A467" />
      <ellipse cx="120" cy="193" rx="13" ry="7" fill="#F1A467" />

      {/* stub wings hugging the round body */}
      <ellipse cx="52" cy="130" rx="13" ry="24" fill="#3E424A" transform="rotate(-18 52 130)" />
      <ellipse cx="148" cy="130" rx="13" ry="24" fill="#3E424A" transform="rotate(18 148 130)" />

      {/* one soft round body, no neck */}
      <ellipse cx="100" cy="122" rx="66" ry="74" fill="#35383E" />
      <ellipse cx="82" cy="66" rx="28" ry="20" fill="#FFFFFF" opacity="0.1" />

      {/* cream belly + heart face patch merged into one big fluff patch */}
      <ellipse cx="100" cy="146" rx="40" ry="46" fill="#F7F0ED" />
      <path
        d="M100 96 C 82 82 64 70 64 54 C 64 41 78 35 89 41 C 95 44 98 48 100 52 C 102 48 105 44 111 41 C 122 35 136 41 136 54 C 136 70 118 82 100 96 Z"
        fill="#F7F0ED"
      />

      {/* eggshell cap with a zigzag crack */}
      <path
        d="M64 46 C 66 28 82 16 100 16 C 118 16 134 28 136 46 L 128 40 L 120 48 L 112 40 L 104 48 L 96 40 L 88 48 L 80 40 L 72 48 Z"
        fill="#FFF7EE"
        stroke="#F0E1D4"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="86" cy="30" r="3.5" fill="#FFD9E2" />
      <circle cx="114" cy="28" r="3" fill="#D9ECFF" />

      {/* oversized cheeks */}
      <circle cx="68" cy="82" r="9.5" fill="#F6B4B3" opacity="0.95" />
      <circle cx="132" cy="82" r="9.5" fill="#F6B4B3" opacity="0.95" />

      {/* closed happy ^ ^ eyes, big and round with tiny lashes */}
      <path d="M76 66 Q84 56 92 66" stroke="#35383E" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M108 66 Q116 56 124 66" stroke="#35383E" strokeWidth="5" fill="none" strokeLinecap="round" />

      {/* tiny beak */}
      <path d="M93 74 Q100 70 107 74 Q104 84 100 86 Q96 84 93 74 Z" fill="#F1A467" />

      {/* one soft fluff tuft poking out of the shell */}
      <path d="M104 15 C 106 8 112 6 118 8 C 114 12 112 15 112 19 Z" fill="#3E424A" />
    </g>
  );
}

// -------------------------------------------------------------- little ----
// Standing upright on the ice for the first time: an egg-shaped body, the
// first checkered scarf, cheerful closed smiling eyes and raised stub flippers.
function LittlePenguin({ patternId }) {
  return (
    <g>
      {/* planted feet */}
      <ellipse cx="78" cy="196" rx="16" ry="8" fill="#F1A467" />
      <ellipse cx="122" cy="196" rx="16" ry="8" fill="#F1A467" />

      {/* short flippers, lifted in a cheerful wave */}
      <ellipse cx="50" cy="118" rx="14" ry="27" fill="#35383E" transform="rotate(-30 50 118)" />
      <ellipse cx="150" cy="118" rx="14" ry="27" fill="#35383E" transform="rotate(30 150 118)" />

      {/* egg-shaped body, slightly taller than the baby ball */}
      <ellipse cx="100" cy="118" rx="58" ry="80" fill="#35383E" />
      <ellipse cx="82" cy="56" rx="24" ry="18" fill="#FFFFFF" opacity="0.09" />

      {/* cream belly */}
      <ellipse cx="100" cy="134" rx="42" ry="58" fill="#F7F0ED" />
      <ellipse cx="100" cy="166" rx="22" ry="16" fill="#FFFFFF" opacity="0.35" />

      {/* cream heart face patch */}
      <path
        d="M100 96 C 81 83 63 71 63 54 C 63 41 77 35 88 41 C 94 44 98 49 100 53 C 102 49 106 44 112 41 C 123 35 137 41 137 54 C 137 71 119 83 100 96 Z"
        fill="#F7F0ED"
      />

      {/* proud little three-feather tuft */}
      <g fill="#3E424A">
        <path d="M94 34 C 90 24 94 16 102 14 C 99 20 99 27 102 33 Z" />
        <path d="M104 33 C 104 22 110 15 118 15 C 113 21 112 27 112 33 Z" />
      </g>

      {/* cheeks */}
      <circle cx="70" cy="80" r="8.5" fill="#F6B4B3" opacity="0.95" />
      <circle cx="130" cy="80" r="8.5" fill="#F6B4B3" opacity="0.95" />

      {/* closed smiling eyes, a touch bigger than the baby's */}
      <path d="M77 62 Q85 71 93 62" stroke="#35383E" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <path d="M107 62 Q115 71 123 62" stroke="#35383E" strokeWidth="4.5" fill="none" strokeLinecap="round" />

      {/* little open smile beak */}
      <path d="M91 73 Q100 67 109 73 Q106 86 100 89 Q94 86 91 73 Z" fill="#F1A467" />
      <path d="M94 78 Q100 82 106 78" stroke="#E08F52" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* the first scarf */}
      <path d="M54 96 C 76 112 124 112 146 96 L 148 114 C 124 130 76 130 52 114 Z" fill={`url(#${patternId})`} />
      <path
        d="M130 108 C 148 118 152 142 146 160 C 143 172 133 178 126 176 C 120 172 121 162 125 152 C 130 138 128 122 120 112 Z"
        fill={`url(#${patternId})`}
      />
    </g>
  );
}

// ------------------------------------------------------------- growing ----
// A confident teenager: taller and slimmer, open sparkling eyes with lashes, a
// gold pin earned on the scarf and longer flippers with blush feathers.
function GrowingPenguin({ patternId }) {
  return (
    <g>
      <ellipse cx="100" cy="202" rx="46" ry="6" fill="#000000" opacity="0.08" />

      {/* longer feet, mid-stride */}
      <ellipse cx="74" cy="194" rx="18" ry="9" fill="#F1A467" />
      <ellipse cx="126" cy="194" rx="18" ry="9" fill="#F1A467" />

      {/* longer flippers reaching down, one pointing ahead */}
      <ellipse cx="44" cy="122" rx="15" ry="34" fill="#35383E" transform="rotate(-20 44 122)" />
      <ellipse cx="158" cy="118" rx="15" ry="34" fill="#35383E" transform="rotate(34 158 118)" />
      <ellipse cx="49" cy="140" rx="5" ry="10" fill="#F6B4B3" opacity="0.4" transform="rotate(-20 49 140)" />

      {/* taller, slimmer body with a hint of a neck */}
      <ellipse cx="100" cy="114" rx="56" ry="84" fill="#35383E" />
      <ellipse cx="80" cy="48" rx="24" ry="17" fill="#FFFFFF" opacity="0.09" />
      <path d="M76 32 C 82 40 118 40 124 32 L 124 44 C 112 50 88 50 76 44 Z" fill="#35383E" />

      {/* cream belly with scallop feather rows */}
      <ellipse cx="100" cy="130" rx="42" ry="60" fill="#F7F0ED" />
      <g stroke="#E8DCD6" strokeWidth="2.4" fill="none" strokeLinecap="round">
        <path d="M76 122 Q88 130 100 122 Q112 130 124 122" />
        <path d="M78 142 Q90 150 100 142 Q112 150 122 142" />
      </g>
      <ellipse cx="100" cy="164" rx="22" ry="16" fill="#FFFFFF" opacity="0.35" />

      {/* cream heart face patch */}
      <path
        d="M100 94 C 81 81 63 69 63 52 C 63 39 77 33 88 39 C 94 42 98 47 100 51 C 102 47 106 42 112 39 C 123 33 137 39 137 52 C 137 69 119 81 100 94 Z"
        fill="#F7F0ED"
      />

      {/* swept-back crest feathers */}
      <g fill="#3E424A">
        <path d="M96 32 C 92 20 96 10 106 8 C 102 16 102 25 106 31 Z" />
        <path d="M106 31 C 106 18 114 10 124 10 C 118 17 116 25 116 32 Z" />
      </g>

      {/* cheeks */}
      <circle cx="69" cy="78" r="8" fill="#F6B4B3" opacity="0.95" />
      <circle cx="131" cy="78" r="8" fill="#F6B4B3" opacity="0.95" />

      {/* open sparkling eyes with lashes — the biggest facial change yet */}
      <g>
        <ellipse cx="85" cy="61" rx="9" ry="10.5" fill="#FFFFFF" stroke="#35383E" strokeWidth="3.5" />
        <ellipse cx="115" cy="61" rx="9" ry="10.5" fill="#FFFFFF" stroke="#35383E" strokeWidth="3.5" />
        <circle cx="87" cy="63" r="4.6" fill="#35383E" />
        <circle cx="113" cy="63" r="4.6" fill="#35383E" />
        <circle cx="88.5" cy="60.5" r="1.6" fill="#FFFFFF" />
        <circle cx="114.5" cy="60.5" r="1.6" fill="#FFFFFF" />
        <g stroke="#35383E" strokeWidth="2.4" strokeLinecap="round">
          <path d="M74 53 L70 49" />
          <path d="M126 53 L130 49" />
        </g>
      </g>

      {/* beak */}
      <path d="M92 72 Q100 67 108 72 Q105 85 100 88 Q95 85 92 72 Z" fill="#F1A467" />
      <path d="M95 75 Q100 72 105 75" stroke="#E08F52" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* scarf with the earned gold pin */}
      <path d="M52 92 C 74 108 126 108 148 92 L 150 110 C 126 126 74 126 50 110 Z" fill={`url(#${patternId})`} />
      <path
        d="M130 104 C 148 114 152 138 146 156 C 143 168 133 174 126 172 C 120 168 121 158 125 148 C 130 134 128 118 120 108 Z"
        fill={`url(#${patternId})`}
      />
      <circle cx="138" cy="102" r="5" fill="#FFD36E" stroke="#E9B94F" strokeWidth="1.5" />
      <circle cx="138" cy="102" r="2" fill="#FFF3C4" />
    </g>
  );
}

// ------------------------------------------------------------- evolved ----
// The fully evolved adult: regal posture, three-feather crest, broad chest with
// layered plumes, golden glow, wing badge and flowing scarf tail.
function EvolvedPenguin({ patternId, glowId }) {
  return (
    <g>
      <ellipse cx="100" cy="202" rx="50" ry="6" fill="#000000" opacity="0.08" />

      {/* firm planted feet */}
      <ellipse cx="72" cy="195" rx="19" ry="9" fill="#F1A467" />
      <ellipse cx="128" cy="195" rx="19" ry="9" fill="#F1A467" />

      {/* broad wings held confidently, blush feather accents */}
      <ellipse cx="42" cy="120" rx="17" ry="36" fill="#35383E" transform="rotate(-16 42 120)" />
      <ellipse cx="158" cy="120" rx="17" ry="36" fill="#35383E" transform="rotate(16 158 120)" />
      <ellipse cx="47" cy="136" rx="5.5" ry="11" fill="#F6B4B3" opacity="0.4" transform="rotate(-16 47 136)" />
      <ellipse cx="153" cy="136" rx="5.5" ry="11" fill="#F6B4B3" opacity="0.4" transform="rotate(16 153 136)" />

      {/* broad adult body with shoulders */}
      <ellipse cx="100" cy="112" rx="64" ry="86" fill="#35383E" />
      <ellipse cx="76" cy="42" rx="26" ry="16" fill="#FFFFFF" opacity="0.09" />
      <path d="M70 26 C 78 36 122 36 130 26 L 130 42 C 116 50 84 50 70 42 Z" fill="#35383E" />

      {/* cream chest with layered scalloped plumes */}
      <ellipse cx="100" cy="128" rx="46" ry="62" fill="#F7F0ED" />
      <g stroke="#E8DCD6" strokeWidth="2.4" fill="none" strokeLinecap="round">
        <path d="M72 118 Q86 127 100 118 Q114 127 128 118" />
        <path d="M72 136 Q86 145 100 136 Q114 145 128 136" />
        <path d="M76 154 Q88 162 100 154 Q112 162 124 154" />
      </g>
      <ellipse cx="100" cy="166" rx="24" ry="16" fill="#FFFFFF" opacity="0.35" />

      {/* cream heart face patch */}
      <path
        d="M100 92 C 81 79 63 67 63 50 C 63 37 77 31 88 37 C 94 40 98 45 100 49 C 102 45 106 40 112 37 C 123 31 137 37 137 50 C 137 67 119 79 100 92 Z"
        fill="#F7F0ED"
      />

      {/* three-feather crest, the mark of a fully evolved penguin */}
      <g fill="#3E424A">
        <path d="M88 32 C 82 20 84 8 94 4 C 92 13 93 23 98 31 Z" />
        <path d="M98 30 C 98 14 106 4 118 2 C 112 12 110 22 112 31 Z" />
        <path d="M112 32 C 116 22 124 16 134 16 C 128 23 126 29 124 34 Z" />
      </g>

      {/* cheeks */}
      <circle cx="67" cy="76" r="8.5" fill="#F6B4B3" opacity="0.95" />
      <circle cx="133" cy="76" r="8.5" fill="#F6B4B3" opacity="0.95" />

      {/* bright open eyes, larger and more expressive */}
      <g>
        <ellipse cx="84" cy="59" rx="10" ry="11.5" fill="#FFFFFF" stroke="#35383E" strokeWidth="3.5" />
        <ellipse cx="116" cy="59" rx="10" ry="11.5" fill="#FFFFFF" stroke="#35383E" strokeWidth="3.5" />
        <circle cx="86" cy="61.5" r="5.4" fill="#35383E" />
        <circle cx="114" cy="61.5" r="5.4" fill="#35383E" />
        <circle cx="87.8" cy="58.5" r="2" fill="#FFFFFF" />
        <circle cx="115.8" cy="58.5" r="2" fill="#FFFFFF" />
        <circle cx="83" cy="65" r="1.1" fill="#FFFFFF" opacity="0.7" />
        <circle cx="111" cy="65" r="1.1" fill="#FFFFFF" opacity="0.7" />
        <g stroke="#35383E" strokeWidth="2.6" strokeLinecap="round">
          <path d="M72 50 L67 46" />
          <path d="M128 50 L133 46" />
        </g>
      </g>

      {/* beak */}
      <path d="M91 71 Q100 66 109 71 Q106 85 100 88 Q94 85 91 71 Z" fill="#F1A467" />
      <path d="M94 74 Q100 71 106 74" stroke="#E08F52" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* flowing scarf with a long trailing tail */}
      <path d="M50 90 C 74 106 126 106 150 90 L 152 110 C 126 128 74 128 48 110 Z" fill={`url(#${patternId})`} />
      <path
        d="M132 104 C 152 116 156 142 150 162 C 147 175 136 181 128 178 C 122 174 123 163 128 152 C 134 136 130 118 120 108 Z"
        fill={`url(#${patternId})`}
      />

      {/* golden wing badge and sparkles */}
      <g>
        <circle cx="140" cy="102" r="6" fill="#FFD36E" stroke="#E9B94F" strokeWidth="1.5" />
        <path d="M140 98 L140 106 M136 102 L144 102" stroke="#FFF3C4" strokeWidth="1.8" strokeLinecap="round" />
        <g fill="#FFD36E">
          <path className="penguin-sparkle" d="M40 80 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z" />
          <path className="penguin-sparkle-slow" d="M164 146 l1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4 3.4 -1.4 Z" />
          <path className="penguin-sparkle-slow" d="M58 170 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 Z" />
        </g>
      </g>
    </g>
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
