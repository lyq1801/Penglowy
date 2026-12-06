// Layered SVG clothing and accessories drawn on the original Penglowy mascot.
// Coordinates match the mascot's viewBox (200 x 212): the eyes sit at y 62
// (cx 85 and 115), the head is the wide upper part of the body, and the belly
// runs from y 72 to 184. Glasses therefore cover the eyes, bows sit on the left
// of the head and clothing wraps the body without floating.

const BOWS = {
  bow: { wing: "#FF9DB1", fold: "#FF8AA2", knot: "#F77894" },
  bow_lavender: { wing: "#CDB8F2", fold: "#BFA6EC", knot: "#A98FE0" },
  bow_yellow: { wing: "#FFE49B", fold: "#FFD977", knot: "#F3C55B" },
};

export function HeadWear({ id }) {
  const bow = BOWS[id];
  if (bow) {
    return (
      <g>
        <ellipse cx="47" cy="54" rx="13" ry="9" fill={bow.wing} transform="rotate(-18 47 54)" />
        <ellipse cx="75" cy="44" rx="13" ry="9" fill={bow.fold} transform="rotate(14 75 44)" />
        <circle cx="61" cy="49" r="6" fill={bow.knot} />
        <circle cx="61" cy="49" r="2" fill="#FFFFFF" opacity="0.45" />
      </g>
    );
  }

  if (id === "hat") {
    return (
      <g>
        <ellipse cx="100" cy="44" rx="41" ry="9" fill="#F7D9B6" />
        <path d="M67 44 C67 20 80 8 100 8 C120 8 133 20 133 44 Z" fill="#FFF0D9" />
        <path d="M68 39 C80 45 120 45 132 39" stroke="#FFB7B2" strokeWidth="7" fill="none" strokeLinecap="round" />
        <circle cx="118" cy="22" r="4" fill="#FFD36E" />
        <circle cx="126" cy="30" r="3" fill="#E2F0CB" />
      </g>
    );
  }

  if (id === "flower") {
    return (
      <g>
        {[0, 72, 144, 216, 288].map((deg) => (
          <circle
            key={deg}
            cx={57 + 8 * Math.cos((deg * Math.PI) / 180)}
            cy={50 + 8 * Math.sin((deg * Math.PI) / 180)}
            r="5"
            fill="#FFFFFF"
          />
        ))}
        <circle cx="57" cy="50" r="4.5" fill="#FFD36E" />
      </g>
    );
  }

  if (id === "party_hat") {
    return (
      <g>
        <path d="M100 4 L124 44 L76 44 Z" fill="#FFB7B2" />
        <path d="M88 30 L112 30" stroke="#FFF3C4" strokeWidth="4" />
        <path d="M83 40 L117 40" stroke="#FFF3C4" strokeWidth="4" />
        <circle cx="100" cy="4" r="6" fill="#FFF3C4" />
      </g>
    );
  }

  if (id === "crown") {
    return (
      <g>
        <path
          d="M70 42 L78 18 L88 34 L100 12 L112 34 L122 18 L130 42 Z"
          fill="#FFD36E"
          stroke="#E9B94F"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="100" cy="26" r="3.5" fill="#FF8FA3" />
        <circle cx="78" cy="22" r="2.5" fill="#E2F0CB" />
        <circle cx="122" cy="22" r="2.5" fill="#E2F0CB" />
      </g>
    );
  }

  if (id === "headphones") {
    return (
      <g>
        <path d="M52 58 A48 46 0 0 1 148 58" stroke="#7C6A93" strokeWidth="8" fill="none" strokeLinecap="round" />
        <rect x="42" y="56" width="17" height="28" rx="8" fill="#7C6A93" />
        <rect x="141" y="56" width="17" height="28" rx="8" fill="#7C6A93" />
      </g>
    );
  }

  return null;
}

const FRAMES = {
  glasses: { stroke: "#3D344B", width: 4, fill: "#FFFFFF", fillOpacity: 0.35 },
  glasses_pink: { wing: "#F58BA7" },
  glasses_lavender: { wing: "#B49BE8" },
};

export function EyeWear({ id }) {
  const frame = FRAMES[id];
  if (frame && !frame.wing) {
    return (
      <g fill="none" stroke={frame.stroke || "#3D344B"} strokeWidth="4" strokeLinecap="round">
        <circle cx="85" cy="62" r="15" fill="#FFFFFF" fillOpacity={frame.fillOpacity} />
        <circle cx="115" cy="62" r="15" fill="#FFFFFF" fillOpacity={frame.fillOpacity} />
        <path d="M100 62 h0" />
        <path d="M70 59 L60 55" />
        <path d="M130 59 L140 55" />
      </g>
    );
  }

  if (frame && frame.wing) {
    return (
      <g>
        <circle cx="85" cy="62" r="15" fill="#FFFFFF" fillOpacity="0.4" stroke={frame.wing} strokeWidth="4" />
        <circle cx="115" cy="62" r="15" fill="#FFFFFF" fillOpacity="0.4" stroke={frame.wing} strokeWidth="4" />
        <path d="M100 62 h0" stroke={frame.wing} strokeWidth="4" strokeLinecap="round" />
        <path d="M70 59 L60 55" stroke={frame.wing} strokeWidth="4" strokeLinecap="round" />
        <path d="M130 59 L140 55" stroke={frame.wing} strokeWidth="4" strokeLinecap="round" />
        <circle cx="79" cy="56" r="2.4" fill="#FFFFFF" opacity="0.8" />
        <circle cx="109" cy="56" r="2.4" fill="#FFFFFF" opacity="0.8" />
      </g>
    );
  }

  if (id === "sunglasses") {
    return (
      <g>
        <rect x="69" y="49" width="31" height="26" rx="10" fill="#2B2633" />
        <rect x="100" y="49" width="31" height="26" rx="10" fill="#2B2633" />
        <rect x="98" y="57" width="4" height="7" rx="2" fill="#2B2633" />
        <circle cx="78" cy="57" r="3" fill="#FFFFFF" opacity="0.45" />
        <circle cx="109" cy="57" r="3" fill="#FFFFFF" opacity="0.45" />
      </g>
    );
  }

  if (id === "sunglasses_pink") {
    return (
      <g>
        <rect x="69" y="49" width="31" height="26" rx="10" fill="#E27C99" />
        <rect x="100" y="49" width="31" height="26" rx="10" fill="#E27C99" />
        <rect x="69" y="49" width="31" height="26" rx="10" fill="none" stroke="#C96280" strokeWidth="2" />
        <rect x="100" y="49" width="31" height="26" rx="10" fill="none" stroke="#C96280" strokeWidth="2" />
        <rect x="98" y="57" width="4" height="7" rx="2" fill="#C96280" />
        <circle cx="78" cy="57" r="3" fill="#FFFFFF" opacity="0.6" />
        <circle cx="109" cy="57" r="3" fill="#FFFFFF" opacity="0.6" />
      </g>
    );
  }

  return null;
}

function Shirt({ fill, trim, button }) {
  return (
    <g>
      <path
        d="M100 94 C130 94 150 112 150 140 C150 168 132 188 100 188 C68 188 50 168 50 140 C50 112 70 94 100 94 Z"
        fill={fill}
      />
      <path d="M84 96 C92 110 108 110 116 96" stroke={trim} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="132" r="2.8" fill={button} />
      <circle cx="100" cy="152" r="2.8" fill={button} />
      <circle cx="100" cy="172" r="2.8" fill={button} />
    </g>
  );
}

export function BodyWear({ id }) {
  if (id === "shirt_pink") return <Shirt fill="#FFC2D1" trim="#FFA8BF" button="#FF8FA9" />;
  if (id === "shirt_lavender") return <Shirt fill="#D9CBF5" trim="#C0ACEC" button="#A98FE0" />;

  if (id === "outfit_mint") {
    return (
      <g>
        <path
          d="M100 94 C130 94 148 112 148 140 C148 168 130 188 100 188 C70 188 52 168 52 140 C52 112 70 94 100 94 Z"
          fill="#CBECD3"
        />
        <rect x="78" y="84" width="10" height="18" rx="5" fill="#A9DDB6" />
        <rect x="112" y="84" width="10" height="18" rx="5" fill="#A9DDB6" />
        <rect x="74" y="148" width="52" height="28" rx="13" fill="#B7E4C1" />
        <circle cx="100" cy="118" r="2.6" fill="#7FC494" />
        <circle cx="100" cy="134" r="2.6" fill="#7FC494" />
      </g>
    );
  }

  if (id === "dress") {
    return (
      <g>
        <path
          d="M100 94 C122 94 136 108 136 126 L152 184 C130 194 70 194 48 184 L64 126 C64 108 78 94 100 94 Z"
          fill="#FFD3E0"
        />
        <path d="M64 128 C80 137 120 137 136 128" stroke="#FFB3C7" strokeWidth="4" fill="none" />
        <circle cx="100" cy="128" r="5" fill="#FF9DB1" />
        <path d="M96 128 C88 122 88 134 96 131 Z" fill="#FF9DB1" />
        <path d="M104 128 C112 122 112 134 104 131 Z" fill="#FF9DB1" />
      </g>
    );
  }

  if (id === "seasonal") {
    return (
      <g>
        <path
          d="M100 92 C132 92 152 112 152 142 C152 170 132 190 100 190 C68 190 48 170 48 142 C48 112 68 92 100 92 Z"
          fill="#CFE3F7"
        />
        <path d="M100 92 C112 100 112 118 100 124 C88 118 88 100 100 92 Z" fill="#EAF3FC" />
        <path d="M100 124 L100 188" stroke="#B4CFEA" strokeWidth="3" />
        <circle cx="112" cy="138" r="2.8" fill="#8FB4D8" />
        <circle cx="112" cy="156" r="2.8" fill="#8FB4D8" />
        <circle cx="112" cy="174" r="2.8" fill="#8FB4D8" />
        <path d="M52 140 C60 146 66 150 70 156" stroke="#B4CFEA" strokeWidth="3" fill="none" />
        <path d="M148 140 C140 146 134 150 130 156" stroke="#B4CFEA" strokeWidth="3" fill="none" />
      </g>
    );
  }

  return null;
}