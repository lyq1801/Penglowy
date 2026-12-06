// Clay-style accessories drawn over the clay penguin render (viewBox 409x387).
// Everything uses the same recipe as the artwork: soft rounded silhouettes, a
// light source from the top-left (highlight top-left, shade bottom-right),
// gentle gradients and slightly darker rims — so items read as moulded clay
// instead of flat stickers.
//
// Key landmarks of the artwork (409x387):
//   head top     y ≈ 28
//   eyes         (148, 100) and (256, 100)
//   beak         (202, 118)
//   cheeks       (108, 128) and (296, 128)
//   head sides   x ≈ 96 and x ≈ 312 at y ≈ 100
//   scarf        y ≈ 168..218
//   belly        below y ≈ 220

const CLAY = {
  // soft drop shadow shared by every item so it sits ON the penguin
  shadow: "rgba(61,52,75,0.25)",
};

const rim = (tone) => tone; // rims use a darker variant of each fill

function ClayDefs({ uid, from, to }) {
  return (
    <defs>
      <linearGradient id={`clay-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={from} />
        <stop offset="100%" stopColor={to} />
      </linearGradient>
    </defs>
  );
}

/* ---------------------------------- bows ---------------------------------- */

function ClayBow({ from, to, knot, uid }) {
  return (
    <g>
      <ClayDefs uid={uid} from={from} to={to} />
      {/* shadow under the knot */}
      <ellipse cx="100" cy="98" rx="30" ry="10" fill={CLAY.shadow} opacity="0.18" />
      {/* left wing — rounded clay loop */}
      <path
        d="M96 80 C 62 58, 34 66, 40 92 C 44 110, 72 110, 96 92 C 100 89, 100 84, 96 80 Z"
        fill={`url(#clay-${uid})`}
        stroke={to}
        strokeWidth="2.5"
      />
      {/* right wing */}
      <path
        d="M96 80 C 66 60, 52 84, 70 100 C 84 112, 100 98, 100 88 Z"
        fill={`url(#clay-${uid})`}
        stroke={to}
        strokeWidth="2"
        opacity="0.92"
      />
      {/* centre knot — chunky clay ball */}
      <circle cx="97" cy="84" r="15" fill={knot} stroke={to} strokeWidth="2.5" />
      <ellipse cx="92" cy="78" rx="6" ry="4.5" fill="#FFFFFF" opacity="0.55" />
      <ellipse cx="103" cy="91" rx="7" ry="4" fill={to} opacity="0.35" />
    </g>
  );
}

/* -------------------------------- headwear -------------------------------- */

export function HeadWear({ id, uidSuffix = "" }) {
  const uid = `${id}${uidSuffix}`;

  if (id === "bow" || id === "bow_lavender" || id === "bow_yellow") {
    const tones = {
      bow: { from: "#FFA9B6", to: "#E86C7E", knot: "#F795A5" },
      bow_lavender: { from: "#D5BFF5", to: "#A88FDA", knot: "#C3A8EC" },
      bow_yellow: { from: "#FFE9A8", to: "#EDC25E", knot: "#F6D87E" },
    }[id];
    return <ClayBow {...tones} uid={uid} />;
  }

  if (id === "hat") {
    return (
      <g>
        <ClayDefs uid={uid} from="#FFE9C9" to="#F4C98F" />
        <ellipse cx="204" cy="70" rx="118" ry="26" fill={CLAY.shadow} opacity="0.18" />
        {/* dome */}
        <path
          d="M112 74 C 112 34, 152 14, 204 14 C 256 14, 296 34, 296 74 C 250 60, 158 60, 112 74 Z"
          fill={`url(#clay-${uid})`}
          stroke="#E3B57F"
          strokeWidth="3"
        />
        {/* rolled brim */}
        <path
          d="M104 74 C 104 60, 140 52, 204 52 C 268 52, 304 60, 304 74 C 304 88, 268 94, 204 94 C 140 94, 104 88, 104 74 Z"
          fill="#FFF3DD"
          stroke="#E3B57F"
          strokeWidth="3"
        />
        <ellipse cx="150" cy="36" rx="26" ry="12" fill="#FFFFFF" opacity="0.5" />
        {/* pompom */}
        <circle cx="204" cy="14" r="17" fill="#FFF7EA" stroke="#E3B57F" strokeWidth="3" />
        <ellipse cx="198" cy="9" rx="6" ry="4" fill="#FFFFFF" opacity="0.7" />
      </g>
    );
  }

  if (id === "flower") {
    return (
      <g>
        {/* petals with clay shading */}
        {[0, 60, 120, 180, 240, 300].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const px = 296 + Math.cos(rad) * 26;
          const py = 66 + Math.sin(rad) * 26;
          return (
            <ellipse
              key={deg}
              cx={px}
              cy={py}
              rx="17"
              ry="13"
              transform={`rotate(${deg} ${px} ${py})`}
              fill="#FFFFFF"
              stroke="#E8DCD6"
              strokeWidth="2.5"
            />
          );
        })}
        {([0, 180].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <ellipse
              key={deg}
              cx={296 + Math.cos(rad) * 26}
              cy={66 + Math.sin(rad) * 26}
              rx="8"
              ry="5"
              transform={`rotate(${deg} 296 66)`}
              fill="#FFFFFF"
              opacity="0.7"
            />
          );
        }))}
        {/* golden centre, domed */}
        <circle cx="296" cy="66" r="14" fill="#FFD36E" stroke="#E9B94F" strokeWidth="2.5" />
        <ellipse cx="292" cy="61" rx="5.5" ry="3.5" fill="#FFF3C4" opacity="0.9" />
      </g>
    );
  }

  if (id === "party_hat") {
    return (
      <g>
        <ClayDefs uid={uid} from="#D9C4F7" to="#A88FDA" />
        {/* soft cone with curved sides, leaning like clay */}
        <path
          d="M186 96 C 176 60, 188 24, 214 8 C 232 30, 244 68, 236 96 C 220 104, 200 104, 186 96 Z"
          fill={`url(#clay-${uid})`}
          stroke="#9779C9"
          strokeWidth="3"
        />
        {/* frosting stripes */}
        <path d="M188 72 C 204 80, 222 80, 234 70" stroke="#FCFCFC" strokeWidth="9" strokeLinecap="round" opacity="0.75" fill="none" />
        <path d="M192 46 C 204 54, 218 52, 228 44" stroke="#FCFCFC" strokeWidth="8" strokeLinecap="round" opacity="0.75" fill="none" />
        {/* ball on top */}
        <circle cx="216" cy="10" r="14" fill="#FFB7C1" stroke="#E899A8" strokeWidth="3" />
        <ellipse cx="211" cy="5" rx="5" ry="3.5" fill="#FFFFFF" opacity="0.7" />
      </g>
    );
  }

  if (id === "crown") {
    return (
      <g>
        <ClayDefs uid={uid} from="#FFE9A8" to="#EDC25E" />
        {/* chunky clay crown with rounded points */}
        <path
          d="M140 84 C 134 60, 142 36, 152 30 C 164 40, 174 52, 180 62 C 190 44, 198 26, 204 22 C 210 26, 218 44, 228 62 C 234 52, 244 40, 256 30 C 266 36, 274 60, 268 84 C 268 96, 140 96, 140 84 Z"
          fill={`url(#clay-${uid})`}
          stroke="#D9A93F"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* band */}
        <path
          d="M136 84 C 136 98, 272 98, 272 84 C 272 92, 136 106, 136 84 Z"
          fill="#F6D87E"
          stroke="#D9A93F"
          strokeWidth="2.5"
        />
        <ellipse cx="164" cy="46" rx="7" ry="5" fill="#FFF3C4" opacity="0.85" />
        {/* jewel */}
        <circle cx="204" cy="62" r="9" fill="#FF8FA3" stroke="#E86C7E" strokeWidth="2.5" />
        <ellipse cx="201" cy="59" rx="3" ry="2" fill="#FFFFFF" opacity="0.8" />
      </g>
    );
  }

  if (id === "headphones") {
    return (
      <g>
        <ClayDefs uid={uid} from="#8F7BAE" to="#6A5588" />
        {/* headband hugs the head */}
        <path
          d="M92 118 C 92 42, 156 18, 204 18 C 252 18, 316 42, 316 118"
          fill="none"
          stroke="#6A5588"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          d="M92 118 C 92 42, 156 18, 204 18 C 252 18, 316 42, 316 118"
          fill="none"
          stroke="#8F7BAE"
          strokeWidth="16"
          strokeLinecap="round"
        />
        {/* ear cups */}
        <rect x="66" y="104" width="46" height="66" rx="22" fill={`url(#clay-${uid})`} stroke="#59477A" strokeWidth="3" />
        <rect x="296" y="104" width="46" height="66" rx="22" fill={`url(#clay-${uid})`} stroke="#59477A" strokeWidth="3" />
        <ellipse cx="82" cy="122" rx="10" ry="6" fill="#FFFFFF" opacity="0.35" />
        <ellipse cx="312" cy="122" rx="10" ry="6" fill="#FFFFFF" opacity="0.35" />
      </g>
    );
  }

  return null;
}

/* -------------------------------- eyewear --------------------------------- */

function ClayGlasses({ uid, frame, frameDark, lensTint }) {
  return (
    <g>
      <ClayDefs uid={uid} from={frame} to={frameDark} />
      {/* temple arms reaching the head sides */}
      <path d="M116 96 L 74 106" stroke={frameDark} strokeWidth="10" strokeLinecap="round" />
      <path d="M292 96 L 334 106" stroke={frameDark} strokeWidth="10" strokeLinecap="round" />
      {/* chunky clay rims */}
      <circle cx="148" cy="102" r="36" fill="none" stroke={frameDark} strokeWidth="13" />
      <circle cx="148" cy="102" r="36" fill="none" stroke={frame} strokeWidth="7" />
      <circle cx="256" cy="102" r="36" fill="none" stroke={frameDark} strokeWidth="13" />
      <circle cx="256" cy="102" r="36" fill="none" stroke={frame} strokeWidth="7" />
      {/* lens glass with a soft tint */}
      <circle cx="148" cy="102" r="29" fill={lensTint} opacity="0.35" />
      <circle cx="256" cy="102" r="29" fill={lensTint} opacity="0.35" />
      {/* glass shine */}
      <ellipse cx="136" cy="88" rx="10" ry="6" transform="rotate(-24 136 88)" fill="#FFFFFF" opacity="0.6" />
      <ellipse cx="244" cy="88" rx="10" ry="6" transform="rotate(-24 244 88)" fill="#FFFFFF" opacity="0.6" />
      {/* chunky bridge */}
      <path d="M182 96 Q 202 86, 222 96" fill="none" stroke={frameDark} strokeWidth="11" strokeLinecap="round" />
    </g>
  );
}

export function EyeWear({ id, uidSuffix = "" }) {
  const uid = `${id}${uidSuffix}`;

  if (id === "glasses") return <ClayGlasses uid={uid} frame="#5A6470" frameDark="#3E4550" lensTint="#DCE9F5" />;
  if (id === "glasses_pink") return <ClayGlasses uid={uid} frame="#F492AC" frameDark="#D96E8E" lensTint="#FFE1EA" />;
  if (id === "glasses_lavender") return <ClayGlasses uid={uid} frame="#B49BE8" frameDark="#8F74C4" lensTint="#EDE4FB" />;

  if (id === "sunglasses") {
    return (
      <g>
        <ClayDefs uid={uid} from="#4A4250" to="#2B2530" />
        <path d="M116 94 L 74 104" stroke="#2B2530" strokeWidth="11" strokeLinecap="round" />
        <path d="M292 94 L 334 104" stroke="#2B2530" strokeWidth="11" strokeLinecap="round" />
        {/* chunky rounded lenses */}
        <ellipse cx="148" cy="102" rx="40" ry="34" fill={`url(#clay-${uid})`} stroke="#1F1A24" strokeWidth="5" />
        <ellipse cx="256" cy="102" rx="40" ry="34" fill={`url(#clay-${uid})`} stroke="#1F1A24" strokeWidth="5" />
        {/* glossy reflections */}
        <ellipse cx="134" cy="88" rx="12" ry="7" transform="rotate(-24 134 88)" fill="#FFFFFF" opacity="0.4" />
        <ellipse cx="242" cy="88" rx="12" ry="7" transform="rotate(-24 242 88)" fill="#FFFFFF" opacity="0.4" />
        <path d="M186 98 Q 202 90, 218 98" fill="none" stroke="#2B2530" strokeWidth="10" strokeLinecap="round" />
      </g>
    );
  }

  if (id === "sunglasses_pink") {
    return (
      <g>
        <ClayDefs uid={uid} from="#F2A0B8" to="#D96E8E" />
        <path d="M116 94 L 74 104" stroke="#C96280" strokeWidth="11" strokeLinecap="round" />
        <path d="M292 94 L 334 104" stroke="#C96280" strokeWidth="11" strokeLinecap="round" />
        <ellipse cx="148" cy="102" rx="40" ry="34" fill={`url(#clay-${uid})`} stroke="#C96280" strokeWidth="5" />
        <ellipse cx="256" cy="102" rx="40" ry="34" fill={`url(#clay-${uid})`} stroke="#C96280" strokeWidth="5" />
        <ellipse cx="134" cy="88" rx="12" ry="7" transform="rotate(-24 134 88)" fill="#FFFFFF" opacity="0.55" />
        <ellipse cx="242" cy="88" rx="12" ry="7" transform="rotate(-24 242 88)" fill="#FFFFFF" opacity="0.55" />
        <path d="M186 98 Q 202 90, 218 98" fill="none" stroke="#C96280" strokeWidth="10" strokeLinecap="round" />
      </g>
    );
  }

  return null;
}

/* ------------------------------ body clothing ----------------------------- */

function ClayShirt({ uid, from, to, trim, buttons }) {
  return (
    <g>
      <ClayDefs uid={uid} from={from} to={to} />
      {/* cosy clay sweater wrapping the belly */}
      <path
        d="M112 208 C 118 196, 150 188, 204 188 C 258 188, 290 196, 296 208 C 302 244, 292 296, 204 296 C 116 296, 106 244, 112 208 Z"
        fill={`url(#clay-${uid})`}
        stroke={to}
        strokeWidth="3"
      />
      {/* collar */}
      <path d="M138 200 C 164 214, 244 214, 270 200" fill="none" stroke={trim} strokeWidth="12" strokeLinecap="round" />
      {/* sleeve seams */}
      <path d="M126 210 C 120 240, 122 268, 132 288" fill="none" stroke={to} strokeWidth="3" opacity="0.6" />
      <path d="M282 210 C 288 240, 286 268, 276 288" fill="none" stroke={to} strokeWidth="3" opacity="0.6" />
      {/* soft highlight */}
      <ellipse cx="160" cy="222" rx="24" ry="12" fill="#FFFFFF" opacity="0.3" />
      {/* shell buttons */}
      <circle cx="204" cy="238" r="7" fill={buttons} stroke={to} strokeWidth="2" />
      <circle cx="204" cy="262" r="7" fill={buttons} stroke={to} strokeWidth="2" />
    </g>
  );
}

export function BodyWear({ id, uidSuffix = "" }) {
  const uid = `${id}${uidSuffix}`;

  if (id === "shirt_pink") return <ClayShirt uid={uid} from="#FFD3DC" to="#F2A0B4" trim="#FFB9C8" buttons="#E86C7E" />;
  if (id === "shirt_lavender") return <ClayShirt uid={uid} from="#E3D6FA" to="#B49BE8" trim="#C9B2EE" buttons="#9F7FD6" />;
  if (id === "outfit_mint") return <ClayShirt uid={uid} from="#DDF2DF" to="#A9D3AE" trim="#BFDFC4" buttons="#7FC494" />;

  if (id === "dress") {
    return (
      <g>
        <ClayDefs uid={uid} from="#FFDFE9" to="#F2A0B4" />
        {/* swishy clay dress */}
        <path
          d="M130 196 C 150 188, 258 188, 278 196 C 296 244, 312 296, 204 306 C 96 296, 112 244, 130 196 Z"
          fill={`url(#clay-${uid})`}
          stroke="#E86C7E"
          strokeWidth="3"
        />
        {/* sash */}
        <path d="M136 228 C 168 240, 240 240, 272 228" fill="none" stroke="#FFB3C7" strokeWidth="14" strokeLinecap="round" />
        {/* ribbon bow at the chest */}
        <circle cx="204" cy="230" r="10" fill="#FF9DB1" stroke="#E86C7E" strokeWidth="2.5" />
        <ellipse cx="200" cy="226" rx="4" ry="3" fill="#FFFFFF" opacity="0.6" />
        <ellipse cx="176" cy="260" rx="20" ry="10" fill="#FFFFFF" opacity="0.25" />
      </g>
    );
  }

  if (id === "seasonal") {
    return (
      <g>
        <ClayDefs uid={uid} from="#DBEAFB" to="#9FBCDF" />
        {/* winter coat */}
        <path
          d="M112 206 C 118 194, 150 186, 204 186 C 258 186, 290 194, 296 206 C 304 246, 294 300, 204 302 C 114 300, 104 246, 112 206 Z"
          fill={`url(#clay-${uid})`}
          stroke="#8FADCF"
          strokeWidth="3"
        />
        {/* fluffy clay collar */}
        <path
          d="M130 202 C 150 190, 258 190, 278 202 C 272 216, 254 222, 204 222 C 154 222, 136 216, 130 202 Z"
          fill="#FFF7EA"
          stroke="#E3D3B8"
          strokeWidth="3"
        />
        <ellipse cx="164" cy="204" rx="12" ry="7" fill="#FFFFFF" opacity="0.8" />
        <ellipse cx="244" cy="204" rx="12" ry="7" fill="#FFFFFF" opacity="0.8" />
        {/* centre seam + poms */}
        <path d="M204 224 L 204 296" stroke="#9FBCDF" strokeWidth="4" />
        <circle cx="218" cy="242" r="6" fill="#FFF7EA" stroke="#E3D3B8" strokeWidth="2" />
        <circle cx="218" cy="268" r="6" fill="#FFF7EA" stroke="#E3D3B8" strokeWidth="2" />
        {/* arm seams */}
        <path d="M124 214 C 118 244, 120 272, 132 292" fill="none" stroke="#9FBCDF" strokeWidth="3" opacity="0.7" />
        <path d="M284 214 C 290 244, 288 272, 276 292" fill="none" stroke="#9FBCDF" strokeWidth="3" opacity="0.7" />
      </g>
    );
  }

  return null;
}
