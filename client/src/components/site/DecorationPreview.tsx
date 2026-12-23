import { useMemo } from "react";

type Props = {
  styleId: string;
  colors: [string, string, string];
  label: string;
  hasLights?: boolean;
  hasFlowers?: boolean;
  hasCake?: boolean;
};

function shade(hex: string, amount: number) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const mix = (v: number) => {
    const target = amount > 0 ? 255 : 0;
    const p = Math.abs(amount);
    return Math.round(v + (target - v) * p);
  };
  return `#${[mix(r), mix(g), mix(b)].map(v => v.toString(16).padStart(2, "0")).join("")}`;
}

/** random ثابت لكل فهرس عشان المعاينة متتحركش مع كل render */
function seeded(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type Balloon = { x: number; y: number; r: number; color: string; tilt: number };

function buildBalloons(colors: [string, string, string], styleId: string): Balloon[] {
  const [c1, c2, c3] = colors;
  const palette = [c1, c2, shade(c1, 0.35), c3, shade(c1, -0.15), c2];
  const density = styleId === "kids" ? 34 : styleId === "boho" ? 18 : styleId === "modern" ? 20 : 30;
  const rows = styleId === "luxe" ? 3 : 2;
  const out: Balloon[] = [];

  for (let row = 0; row < rows; row++) {
    const rx = 212 + row * 16;
    const ry = 412 + row * 14;
    const count = Math.round(density / (row + 1)) + 5;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const startT = styleId === "modern" ? 0.34 : 0;
      const endT = styleId === "boho" ? 0.78 : 1;
      if (t < startT || t > endT) continue;
      const angle = Math.PI * (1 - t);
      const jitter = (seeded(i + row * 37) - 0.5) * (row === 0 ? 8 : 20);
      const x = 450 + rx * Math.cos(angle) + Math.sin(angle) * jitter;
      const y = 520 - ry * Math.sin(angle) + Math.cos(angle) * jitter;
      const r = 14 + seeded(i * 3 + row * 11) * (styleId === "kids" ? 15 : 10);
      out.push({
        x,
        y,
        r,
        color: palette[Math.floor(seeded(i * 7 + row * 5) * palette.length) % palette.length],
        tilt: (seeded(i * 5 + row) - 0.5) * 16,
      });
    }
  }
  return out;
}

export default function DecorationPreview({
  styleId,
  colors,
  label,
  hasLights = true,
  hasFlowers = true,
  hasCake = true,
}: Props) {
  const [c1, c2, c3] = colors;
  const balloons = useMemo(() => buildBalloons(colors, styleId), [colors, styleId]);

  const isLuxe = styleId === "luxe";
  const isKids = styleId === "kids";
  const isBoho = styleId === "boho";
  const isModern = styleId === "modern";
  const isRomantic = styleId === "romantic";

  const flowers = useMemo(() => {
    if (!hasFlowers) return [];
    const count = isRomantic || isLuxe ? 22 : isBoho ? 14 : 10;
    return Array.from({ length: count }, (_, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      const t = seeded(i * 3.3);
      return {
        x: 450 + side * (170 + t * 130),
        y: 520 - t * (isRomantic ? 120 : 70) - seeded(i * 7.1) * 30,
        r: 9 + seeded(i * 5.7) * 9,
        color: i % 3 === 0 ? shade(c3, 0.25) : i % 3 === 1 ? c2 : shade(c1, 0.55),
      };
    });
  }, [hasFlowers, isRomantic, isLuxe, isBoho, c1, c2, c3]);

  const sparkles = useMemo(
    () =>
      Array.from({ length: isKids ? 18 : 12 }, (_, i) => ({
        x: 90 + seeded(i * 2.7) * 720,
        y: 90 + seeded(i * 4.9) * 330,
        r: 1.6 + seeded(i * 6.1) * 2.6,
        delay: seeded(i * 8.3) * 3,
      })),
    [isKids],
  );

  const archPath = "M 250 520 L 250 280 A 200 200 0 0 1 650 280 L 650 520 Z";
  const bohoPath =
    "M 250 520 C 250 300 300 210 450 200 C 600 190 660 300 650 520 Z";

  return (
    <svg
      viewBox="0 0 900 620"
      className="h-full w-full"
      role="img"
      aria-label={`معاينة ديكور ${label}`}
    >
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(c3, 0.72)} />
          <stop offset="100%" stopColor="#FBF6F1" />
        </linearGradient>
        <linearGradient id="backdrop" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor={shade(c1, 0.34)} />
          <stop offset="52%" stopColor={c1} />
          <stop offset="100%" stopColor={shade(c1, -0.16)} />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(c1, 0.82)} />
          <stop offset="100%" stopColor={shade(c1, 0.9)} />
        </linearGradient>
        <linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor={shade(c3, 0.45)} />
        </linearGradient>
        <radialGradient id="lightBeam" cx="0.5" cy="1" r="0.8">
          <stop offset="0%" stopColor={c2} stopOpacity="0.55" />
          <stop offset="100%" stopColor={c2} stopOpacity="0" />
        </radialGradient>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* خلفية الحائط */}
      <rect width="900" height="620" fill="url(#wall)" />
      <ellipse cx="150" cy="520" rx="230" ry="300" fill="url(#lightBeam)" opacity="0.75" />
      <ellipse cx="750" cy="520" rx="230" ry="300" fill="url(#lightBeam)" opacity="0.75" />

      {/* الأرضية */}
      <rect y="520" width="900" height="100" fill="url(#floor)" />
      <ellipse cx="450" cy="560" rx="300" ry="34" fill={shade(c1, -0.1)} opacity="0.16" filter="url(#soft)" />

      {/* درابيه على الجانبين */}
      <g opacity="0.7">
        <path d="M 0 80 C 46 150 28 330 58 520 L 0 520 Z" fill={shade(c1, 0.2)} opacity="0.5" />
        <path d="M 900 80 C 854 150 872 330 842 520 L 900 520 Z" fill={shade(c1, 0.2)} opacity="0.5" />
        <path d="M 0 60 C 34 130 18 320 40 520 L 0 520 Z" fill={shade(c1, -0.05)} opacity="0.28" />
        <path d="M 900 60 C 866 130 882 320 860 520 L 900 520 Z" fill={shade(c1, -0.05)} opacity="0.28" />
      </g>

      {/* الخلفية الرئيسية حسب الستايل */}
      <g>
        {isModern && (
          <>
            <rect x="238" y="150" width="424" height="372" fill="url(#backdrop)" rx="6" />
            <rect x="258" y="170" width="384" height="332" fill="none" stroke={c2} strokeWidth="2.5" opacity="0.85" />
            <rect x="272" y="184" width="356" height="304" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.45" />
          </>
        )}
        {isBoho && <path d={bohoPath} fill="url(#backdrop)" />}
        {!isModern && !isBoho && (
          <>
            <path d={archPath} fill="url(#backdrop)" />
            <path d={archPath} fill="none" stroke={c2} strokeWidth="3" opacity="0.7" />
            <path
              d="M 268 520 L 268 284 A 182 182 0 0 1 632 284 L 632 520"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.4"
              opacity="0.4"
            />
          </>
        )}
        {isLuxe && (
          <path
            d="M 200 520 L 200 268 A 250 250 0 0 1 700 268 L 700 520"
            fill="none"
            stroke={c2}
            strokeWidth="6"
            opacity="0.5"
          />
        )}
        {(isRomantic || isLuxe) && (
          <g opacity="0.5">
            {[0, 1, 2, 3, 4].map(i => (
              <path
                key={i}
                d={`M ${330 + i * 60} 250 C ${300 + i * 60} 330, ${360 + i * 60} 420, ${330 + i * 60} 520`}
                stroke="#ffffff"
                strokeWidth="7"
                fill="none"
                opacity="0.13"
              />
            ))}
          </g>
        )}
      </g>

      {/* اسم المناسبة كنيون */}
      <ellipse cx="450" cy="330" rx="190" ry="70" fill={c2} opacity="0.18" filter="url(#soft)" />
      <g filter="url(#neon)">
        <text
          x="450"
          y="352"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="52"
          fontFamily="El Messiri, Tajawal, sans-serif"
          fontWeight="600"
          opacity="0.96"
        >
          {label}
        </text>
      </g>

      {/* نجف للستايل الفخم */}
      {isLuxe && (
        <g opacity="0.9">
          <line x1="450" y1="0" x2="450" y2="70" stroke={c2} strokeWidth="3" />
          <path d="M 380 70 L 520 70 L 490 120 L 410 120 Z" fill="none" stroke={c2} strokeWidth="2.5" />
          {Array.from({ length: 7 }).map((_, i) => (
            <g key={i}>
              <line x1={392 + i * 20} y1="118" x2={392 + i * 20} y2={140 + (i % 3) * 14} stroke={c2} strokeWidth="1.6" />
              <circle cx={392 + i * 20} cy={144 + (i % 3) * 14} r="5" fill={c2} />
            </g>
          ))}
        </g>
      )}

      {/* إضاءة */}
      {hasLights &&
        sparkles.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 3 === 0 ? c2 : "#ffffff"} opacity="0.9">
            <animate
              attributeName="opacity"
              values="0.15;1;0.15"
              dur={`${3 + s.delay}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}

      {/* توزيع بالونات هيليوم لو فيه إضاءة */}
      {hasLights &&
        [0, 1, 2].map(i => (
          <g key={`hb-${i}`} className="float-slow" style={{ animationDelay: `${i * 0.8}s` }}>
            <ellipse cx={120 + i * 34} cy={200 - i * 26} rx="16" ry="19" fill={i % 2 ? c2 : c1} opacity="0.95" />
            <path d={`M ${120 + i * 34} ${220 - i * 26} C ${118 + i * 34} ${300} ${132 + i * 34} ${380} ${126 + i * 34} 440`} stroke={shade(c1, 0.4)} strokeWidth="1.2" fill="none" opacity="0.7" />
          </g>
        ))}

      {/* الترابيزة والكيك */}
      {hasCake && (
        <g>
          <rect x="300" y="470" width="300" height="14" rx="7" fill={shade(c3, 0.3)} />
          <rect x="316" y="484" width="268" height="40" rx="6" fill="url(#cloth)" />
          <rect x="316" y="484" width="268" height="8" fill={c2} opacity="0.75" />
          <path d="M 340 484 L 330 524 M 560 484 L 570 524" stroke={shade(c1, 0.5)} strokeWidth="2" opacity="0.5" />
          {/* كيك */}
          <rect x="404" y="430" width="92" height="40" rx="6" fill="#FFFFFF" stroke={shade(c1, 0.5)} strokeWidth="1.4" />
          <rect x="418" y="400" width="64" height="30" rx="6" fill={shade(c3, 0.5)} stroke={shade(c1, 0.4)} strokeWidth="1.2" />
          <rect x="432" y="378" width="36" height="22" rx="5" fill="#FFFFFF" stroke={shade(c1, 0.4)} strokeWidth="1" />
          <circle cx="450" cy="370" r="4" fill={c2} />
          <path d="M 450 370 L 450 356" stroke={c2} strokeWidth="2" />
          <circle cx="450" cy="352" r="4" fill="#FFD166" opacity="0.95">
            <animate attributeName="opacity" values="1;0.6;1" dur="1.6s" repeatCount="indefinite" />
          </circle>
        </g>
      )}

      {/* ورود */}
      {flowers.map((f, i) => (
        <g key={`f-${i}`}>
          <circle cx={f.x} cy={f.y} r={f.r} fill={f.color} opacity="0.95" />
          <circle cx={f.x - f.r * 0.3} cy={f.y - f.r * 0.3} r={f.r * 0.35} fill="#ffffff" opacity="0.55" />
        </g>
      ))}

      {/* بامباس بوهيمي */}
      {isBoho && (
        <g>
          {[0, 1, 2, 3].map(i => (
            <g key={i} transform={`translate(${200 + i * 8}, ${480 - i * 20})`}>
              <path d={`M 0 0 C -14 -40, -6 -70, 0 -92`} stroke={shade(c2, -0.1)} strokeWidth="2.4" fill="none" />
              {Array.from({ length: 9 }).map((_, j) => (
                <line
                  key={j}
                  x1="0"
                  y1={-40 - j * 6}
                  x2={-12 + j * 3}
                  y2={-56 - j * 5}
                  stroke={shade(c2, 0.25)}
                  strokeWidth="2"
                  opacity="0.85"
                />
              ))}
            </g>
          ))}
        </g>
      )}

      {/* كونفيتي للأطفال */}
      {isKids && (
        <g>
          {Array.from({ length: 26 }).map((_, i) => {
            const x = 70 + seeded(i * 1.7) * 760;
            const y = 40 + seeded(i * 2.3) * 420;
            const rot = seeded(i * 3.1) * 90;
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width="7"
                height="3.4"
                rx="1.6"
                fill={i % 3 === 0 ? c2 : i % 3 === 1 ? c3 : shade(c1, 0.45)}
                transform={`rotate(${rot} ${x} ${y})`}
                opacity="0.9"
              />
            );
          })}
        </g>
      )}

      {/* البالونات */}
      <g>
        {balloons.map((b, i) => (
          <g key={`b-${i}`} transform={`rotate(${b.tilt} ${b.x} ${b.y})`}>
            <ellipse cx={b.x} cy={b.y} rx={b.r} ry={b.r * 1.16} fill={b.color} />
            <ellipse
              cx={b.x - b.r * 0.3}
              cy={b.y - b.r * 0.35}
              rx={b.r * 0.28}
              ry={b.r * 0.36}
              fill="#ffffff"
              opacity="0.5"
            />
            <path
              d={`M ${b.x - 3} ${b.y + b.r * 1.14} L ${b.x + 3} ${b.y + b.r * 1.14} L ${b.x} ${b.y + b.r * 1.3} Z`}
              fill={shade(b.color, -0.15)}
            />
          </g>
        ))}
      </g>

      {/* كراسي/طاولات خفيفة على الجانبين */}
      <g opacity="0.95">
        {[86, 814].map((x, i) => (
          <g key={i}>
            <rect x={x - 22} y={452} width="44" height="9" rx="4.5" fill={c2} opacity="0.85" />
            <rect x={x - 12} y={461} width="24" height="59" rx="5" fill={shade(c3, 0.25)} />
            <rect x={x - 26} y={515} width="52" height="7" rx="3.5" fill={c2} opacity="0.7" />
            <ellipse cx={x} cy={446} rx="17" ry="13" fill={i === 0 ? c1 : shade(c1, 0.35)} opacity="0.95" />
            <circle cx={x - 9} cy={440} r="5" fill={c3} opacity="0.9" />
            <circle cx={x + 8} cy={443} r="4.4" fill={c2} opacity="0.9" />
            <circle cx={x + 1} cy={434} r="4" fill="#ffffff" opacity="0.7" />
          </g>
        ))}
      </g>
    </svg>
  );
}
