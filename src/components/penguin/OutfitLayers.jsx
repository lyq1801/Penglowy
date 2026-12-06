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
  // Sits high on the head's left, above the eye line (eyes are at y 100).
  // Slightly shorter wings than the first pass so it reads compact.
  return (
    <g>
      <ClayDefs uid={uid} from={from} to={to} />
      {/* soft shadow beneath the whole bow */}
      <ellipse cx="126" cy="58" rx="40" ry="9" fill={CLAY.shadow} opacity="0.18" />
      {/* left wing — rounded clay loop folding towards the knot */}
      <path
        d="M122 50 C 100 34, 76 38, 73 55 C 71 67, 90 73, 112 65 C 121 61, 125 55, 122 50 Z"
        fill={`url(#clay-${uid})`}
        stroke={to}
        strokeWidth="2.5"
      />
      {/* left wing fold shadow */}
      <path d="M112 65 C 99 70, 85 70, 76 64 C 87 75, 105 74, 114 68 Z" fill={to} opacity="0.3" />
      {/* right wing — mirrored loop */}
      <path
        d="M132 50 C 154 34, 178 38, 181 55 C 183 67, 164 73, 142 65 C 133 61, 129 55, 132 50 Z"
        fill={`url(#clay-${uid})`}
        stroke={to}
        strokeWidth="2.5"
      />
      {/* right wing fold shadow */}
      <path d="M142 65 C 155 70, 169 70, 178 64 C 167 75, 149 74, 140 68 Z" fill={to} opacity="0.3" />
      {/* centre knot — chunky clay ball */}
      <circle cx="127" cy="54" r="14" fill={knot} stroke={to} strokeWidth="2.5" />
      <ellipse cx="122" cy="48" rx="5.5" ry="4" fill="#FFFFFF" opacity="0.55" />
      <ellipse cx="132" cy="60" rx="6.5" ry="3.5" fill={to} opacity="0.35" />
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
    // Covers the whole head: wide brim from side to side (x 88..320), dome
    // over the crown, brim edge resting just above the eyes (y 98).
    return (
      <g>
        <ClayDefs uid={uid} from="#FFE9C9" to="#F4C98F" />
        <ellipse cx="204" cy="92" rx="124" ry="24" fill={CLAY.shadow} opacity="0.18" />
        {/* dome — from the brim up over the crown */}
        <path
          d="M96 76 C 96 30, 142 4, 204 4 C 266 4, 312 30, 312 76 C 260 58, 148 58, 96 76 Z"
          fill={`url(#clay-${uid})`}
          stroke="#E3B57F"
          strokeWidth="3"
        />
        {/* rolled brim wrapping the whole head */}
        <path
          d="M88 78 C 88 60, 134 50, 204 50 C 274 50, 320 60, 320 78 C 320 92, 274 98, 204 98 C 134 98, 88 92, 88 78 Z"
          fill="#FFF3DD"
          stroke="#E3B57F"
          strokeWidth="3"
        />
        <ellipse cx="140" cy="34" rx="28" ry="13" fill="#FFFFFF" opacity="0.5" />
        {/* pompom on top */}
        <circle cx="204" cy="4" r="17" fill="#FFF7EA" stroke="#E3B57F" strokeWidth="3" />
        <ellipse cx="198" cy="-1" rx="6" ry="4" fill="#FFFFFF" opacity="0.7" />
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
      {/* cosy clay sweater wrapping the belly: follows the artwork's body curve,
          under the scarf (y 218) down to just above the feet (y 350) */}
      <path
        d="M100 232 C 100 218, 150 210, 204 210 C 258 210, 308 218, 308 232 C 312 268, 306 330, 204 334 C 102 330, 96 268, 100 232 Z"
        fill={`url(#clay-${uid})`}
        stroke={to}
        strokeWidth="3"
      />
      {/* collar tucked under the scarf */}
      <path d="M132 224 C 164 240, 244 240, 276 224" fill="none" stroke={trim} strokeWidth="14" strokeLinecap="round" />
      {/* sleeve seams along the body sides */}
      <path d="M112 240 C 104 274, 108 308, 124 326" fill="none" stroke={to} strokeWidth="3.5" opacity="0.6" />
      <path d="M296 240 C 304 274, 300 308, 284 326" fill="none" stroke={to} strokeWidth="3.5" opacity="0.6" />
      {/* soft top-left highlight */}
      <ellipse cx="156" cy="252" rx="30" ry="16" fill="#FFFFFF" opacity="0.32" />
      {/* shell buttons down the front */}
      <circle cx="204" cy="272" r="8" fill={buttons} stroke={to} strokeWidth="2" />
      <ellipse cx="201" cy="269" rx="3" ry="2" fill="#FFFFFF" opacity="0.6" />
      <circle cx="204" cy="298" r="8" fill={buttons} stroke={to} strokeWidth="2" />
      <ellipse cx="201" cy="295" rx="3" ry="2" fill="#FFFFFF" opacity="0.6" />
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
        {/* swishy clay dress, fitted to the body and flaring at the hem */}
        <path
          d="M108 230 C 108 216, 150 208, 204 208 C 258 208, 300 216, 300 230 C 316 274, 326 322, 204 330 C 82 322, 92 274, 108 230 Z"
          fill={`url(#clay-${uid})`}
          stroke="#E86C7E"
          strokeWidth="3"
        />
        {/* sash under the scarf */}
        <path d="M120 244 C 168 258, 240 258, 288 244" fill="none" stroke="#FFB3C7" strokeWidth="16" strokeLinecap="round" />
        {/* ribbon bow at the chest */}
        <circle cx="204" cy="252" r="11" fill="#FF9DB1" stroke="#E86C7E" strokeWidth="2.5" />
        <ellipse cx="200" cy="248" rx="4" ry="3" fill="#FFFFFF" opacity="0.6" />
        {/* hem highlight */}
        <ellipse cx="156" cy="296" rx="26" ry="12" fill="#FFFFFF" opacity="0.25" />
      </g>
    );
  }

  if (id === "seasonal") {
    return (
      <g>
        <ClayDefs uid={uid} from="#DBEAFB" to="#9FBCDF" />
        {/* winter coat with a fluffy collar */}
        <path
          d="M100 234 C 100 218, 150 210, 204 210 C 258 210, 308 218, 308 234 C 314 272, 308 330, 204 336 C 100 330, 94 272, 100 234 Z"
          fill={`url(#clay-${uid})`}
          stroke="#8FADCF"
          strokeWidth="3"
        />
        {/* fluffy clay collar peeking under the scarf */}
        <path
          d="M124 228 C 150 216, 258 216, 284 228 C 278 244, 254 250, 204 250 C 154 250, 130 244, 124 228 Z"
          fill="#FFF7EA"
          stroke="#E3D3B8"
          strokeWidth="3"
        />
        <ellipse cx="160" cy="232" rx="14" ry="8" fill="#FFFFFF" opacity="0.8" />
        <ellipse cx="248" cy="232" rx="14" ry="8" fill="#FFFFFF" opacity="0.8" />
        {/* centre seam + poms */}
        <path d="M204 252 L 204 330" stroke="#9FBCDF" strokeWidth="4" />
        <circle cx="218" cy="276" r="7" fill="#FFF7EA" stroke="#E3D3B8" strokeWidth="2" />
        <circle cx="218" cy="304" r="7" fill="#FFF7EA" stroke="#E3D3B8" strokeWidth="2" />
        {/* arm seams */}
        <path d="M110 246 C 102 278, 106 308, 124 328" fill="none" stroke="#9FBCDF" strokeWidth="3.5" opacity="0.7" />
        <path d="M298 246 C 306 278, 302 308, 284 328" fill="none" stroke="#9FBCDF" strokeWidth="3.5" opacity="0.7" />
      </g>
    );
  }

  return null;
}
