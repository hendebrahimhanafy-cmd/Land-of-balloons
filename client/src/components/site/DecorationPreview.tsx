import { useMemo } from "react";

type Props = {
  styleId: string;
  colors: string[];
  label: string;
  hasLights?: boolean;
  hasFlowers?: boolean;
  hasCake?: boolean;
};

/* ---------- أدوات لون ---------- */
function toRgb(hex: string) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
  const num = parseInt(full || "000000", 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function shade(hex: string, amount: number) {
  const { r, g, b } = toRgb(hex);
  const mix = (v: number) => {
    const target = amount > 0 ? 255 : 0;
    const p = Math.abs(amount);
    return Math.round(v + (target - v) * p);
  };
  return `#${[mix(r), mix(g), mix(b)].map(v => v.toString(16).padStart(2, "0")).join("")}`;
}

function rgba(hex: string, a: number) {
  const { r, g, b } = toRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

function seeded(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type Balloon = { x: number; y: number; rx: number; ry: number; ci: number; tilt: number; depth: number };

function buildGarland(colors: string[], styleId: string): Balloon[] {
  const n = colors.length;
  const out: Balloon[] = [];
  const isKids = styleId === "kids";
  const isBoho = styleId === "boho";
  const isModern = styleId === "modern";
  const isLuxe = styleId === "luxe";

  const layers = [
    { rx: 214, ry: 150, cy: 258, size: isKids ? 17 : 15, count: isKids ? 26 : 22, depth: 0.4 },
    { rx: 196, ry: 132, cy: 268, size: isKids ? 20 : 18, count: isKids ? 24 : 20, depth: 0.75 },
    { rx: 176, ry: 112, cy: 278, size: isKids ? 23 : 21, count: isKids ? 20 : 16, depth: 1 },
  ];

  layers.forEach((layer, li) => {
    for (let i = 0; i < layer.count; i++) {
      const t = i / (layer.count - 1);
      const startT = isModern ? 0.42 : isBoho ? 0.08 : 0;
      const endT = isModern ? 0.58 : isBoho ? 0.86 : 1;
      if (t < startT || t > endT) continue;
      const angle = Math.PI * (1 - t);
      const jitter = (seeded(i + li * 31) - 0.5) * (li === 2 ? 10 : 18);
      const x = 450 + layer.rx * Math.cos(angle) + Math.sin(angle) * jitter;
      const y = layer.cy - layer.ry * Math.sin(angle) + Math.cos(angle) * jitter;
      const s = layer.size * (0.82 + seeded(i * 3.7 + li * 11) * 0.42);
      out.push({
        x,
        y,
        rx: s,
        ry: s * 1.14,
        ci: Math.floor(seeded(i * 7.3 + li * 5) * n) % n,
        tilt: (seeded(i * 5.1 + li) - 0.5) * 14,
        depth: layer.depth,
      });
    }
  });

  // بالونات زيادة على الجانبين (ذيل الجارلاند)
  if (!isModern) {
    for (let i = 0; i < (isLuxe ? 10 : 7); i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const k = Math.floor(i / 2);
      out.push({
        x: 450 + side * (206 + k * 13 + seeded(i) * 16),
        y: 300 + k * 30 + seeded(i * 2.3) * 16,
        rx: 15 + seeded(i * 4.1) * 8,
        ry: (15 + seeded(i * 4.1) * 8) * 1.14,
        ci: Math.floor(seeded(i * 9.1) * n) % n,
        tilt: side * (8 + seeded(i) * 14),
        depth: 0.9,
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
  const c = colors.length ? colors : ["#6B3F6F", "#C9A46A", "#EFE4F1"];
  const c1 = c[0];
  const c2 = c[1] ?? c[0];
  const c3 = c[2] ?? shade(c1, 0.5);
  const c4 = c[3] ?? c2;
  const c5 = c[4] ?? c1;

  const isLuxe = styleId === "luxe";
  const isKids = styleId === "kids";
  const isBoho = styleId === "boho";
  const isModern = styleId === "modern";
  const isRomantic = styleId === "romantic";

  const uniqueColors = useMemo(() => Array.from(new Set(c)), [c]);
  const balloons = useMemo(() => buildGarland(uniqueColors, styleId), [uniqueColors, styleId]);

  const flowers = useMemo(() => {
    if (!hasFlowers) return [];
    const count = isRomantic || isLuxe ? 26 : isBoho ? 16 : 12;
    return Array.from({ length: count }, (_, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      const t = seeded(i * 3.3);
      return {
        x: 450 + side * (150 + t * 150),
        y: 300 + t * (isRomantic ? 130 : 90) - seeded(i * 7.1) * 26,
        r: 8 + seeded(i * 5.7) * 9,
        color: [c3, c2, c4, shade(c1, 0.6)][i % 4],
      };
    });
  }, [hasFlowers, isRomantic, isLuxe, isBoho, c1, c2, c3, c4]);

  const sparkles = useMemo(
    () =>
      Array.from({ length: isKids ? 20 : 14 }, (_, i) => ({
        x: 90 + seeded(i * 2.7) * 720,
        y: 80 + seeded(i * 4.9) * 300,
        r: 1.4 + seeded(i * 6.1) * 2.4,
        delay: seeded(i * 8.3) * 3,
      })),
    [isKids],
  );

  const archPath = "M 252 520 L 252 292 A 198 198 0 0 1 648 292 L 648 520 Z";
  const bohoPath = "M 250 520 C 250 296 300 208 450 198 C 600 188 656 296 648 520 Z";
  const panelPath = isModern ? "M 250 190 L 650 190 L 650 520 L 250 520 Z" : isBoho ? bohoPath : archPath;

  return (
    <svg viewBox="0 0 900 620" className="h-full w-full" role="img" aria-label={`معاينة ديكور ${label}`}>
      <defs>
        {/* بالونات: تدرج كروي لكل لون */}
        {uniqueColors.map((hex, i) => (
          <radialGradient key={hex} id={`balloon-${i}`} cx="34%" cy="28%" r="78%">
            <stop offset="0%" stopColor={shade(hex, 0.62)} />
            <stop offset="26%" stopColor={shade(hex, 0.28)} />
            <stop offset="62%" stopColor={hex} />
            <stop offset="88%" stopColor={shade(hex, -0.22)} />
            <stop offset="100%" stopColor={shade(hex, -0.42)} />
          </radialGradient>
        ))}

        {/* خلفية المكان */}
        <linearGradient id="room" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor={shade(c3, 0.55)} />
          <stop offset="45%" stopColor={shade(c3, 0.78)} />
          <stop offset="100%" stopColor="#F7F1EA" />
        </linearGradient>
        <radialGradient id="roomGlow" cx="0.5" cy="0.35" r="0.75">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* القماش */}
        <linearGradient id="drape" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={shade(c1, 0.5)} />
          <stop offset="30%" stopColor={shade(c1, 0.18)} />
          <stop offset="55%" stopColor={c1} />
          <stop offset="80%" stopColor={shade(c1, -0.18)} />
          <stop offset="100%" stopColor={shade(c1, -0.34)} />
        </linearGradient>
        <linearGradient id="foldLight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="foldDark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="50%" stopColor="#000000" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>

        {/* أرضية + انعكاس */}
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(c1, 0.62)} />
          <stop offset="45%" stopColor={shade(c3, 0.3)} />
          <stop offset="100%" stopColor={shade(c3, 0.08)} />
        </linearGradient>
        <linearGradient id="floorFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={rgba(c1, 0.55)} />
          <stop offset="100%" stopColor={rgba(c1, 0)} />
        </linearGradient>
        <linearGradient id="warm" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#FFF3E2" stopOpacity="0.3" />
          <stop offset="55%" stopColor="#FFE9D2" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#2C1630" stopOpacity="0.12" />
        </linearGradient>

        {/* كيك وطربيزة */}
        <linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor={shade(c3, 0.72)} />
          <stop offset="100%" stopColor={shade(c3, 0.55)} />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F3DFAE" />
          <stop offset="45%" stopColor="#C9A46A" />
          <stop offset="100%" stopColor="#9A7A44" />
        </linearGradient>
        <radialGradient id="foil" cx="32%" cy="26%" r="82%">
          <stop offset="0%" stopColor="#FFF4D6" />
          <stop offset="30%" stopColor="#E8C98C" />
          <stop offset="62%" stopColor="#C9A46A" />
          <stop offset="88%" stopColor="#9C7B44" />
          <stop offset="100%" stopColor="#6E5430" />
        </radialGradient>

        <radialGradient id="spot" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0%" stopColor={rgba(c2, 0.55)} />
          <stop offset="100%" stopColor={rgba(c2, 0)} />
        </radialGradient>

        <filter id="blurBig" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <filter id="blurSoft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="neon" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.78">
          <stop offset="60%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#2C1630" stopOpacity="0.34" />
        </radialGradient>

        <clipPath id="panelClip">
          <path d={panelPath} />
        </clipPath>
      </defs>

      {/* ---------- المكان ---------- */}
      <rect width="900" height="620" fill="url(#room)" />
      <rect width="900" height="620" fill="url(#roomGlow)" />
      {hasLights && (
        <>
          <ellipse cx="120" cy="430" rx="230" ry="300" fill="url(#spot)" opacity="0.55" />
          <ellipse cx="780" cy="430" rx="230" ry="300" fill="url(#spot)" opacity="0.55" />
        </>
      )}

      {/* أرضية */}
      <rect y="512" width="900" height="108" fill="url(#floor)" />
      <rect y="512" width="900" height="108" fill="url(#floorFade)" opacity="0.65" />
      <g opacity="0.26" filter="url(#blurSoft)">
        <path d={panelPath} transform="translate(0, 1024) scale(1,-1)" fill="url(#drape)" />
      </g>
      <ellipse cx="450" cy="548" rx="300" ry="30" fill={shade(c1, -0.55)} opacity="0.26" filter="url(#blurBig)" />

      {/* ستائر جانبية */}
      <g opacity="0.9" filter="url(#blurSoft)">
        {[
          { x: 0, dir: 1 },
          { x: 900, dir: -1 },
        ].map((s, si) => (
          <g key={si}>
            <path
              d={`M ${s.x} 30 C ${s.x + s.dir * 54} 150 ${s.x + s.dir * 34} 340 ${s.x + s.dir * 58} 512 L ${s.x} 512 Z`}
              fill="url(#drape)"
              opacity="0.62"
            />
            <path
              d={`M ${s.x} 10 C ${s.x + s.dir * 30} 140 ${s.x + s.dir * 16} 330 ${s.x + s.dir * 34} 512 L ${s.x} 512 Z`}
              fill={shade(c1, -0.05)}
              opacity="0.55"
            />
          </g>
        ))}
      </g>

      {/* بوكيه خفيف في الأطراف */}
      <g opacity="0.35" filter="url(#blurBig)">
        {[
          { x: 92, y: 108, r: 26 },
          { x: 148, y: 68, r: 15 },
          { x: 806, y: 96, r: 30 },
          { x: 748, y: 58, r: 17 },
        ].map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={i % 2 ? "#FFF6E4" : shade(c2, 0.55)} />
        ))}
      </g>

      {/* ---------- الخلفية الرئيسية ---------- */}
      <g>
        <path d={panelPath} fill="url(#drape)" />
        <g clipPath="url(#panelClip)">
          {/* ثنيات القماش */}
          {Array.from({ length: 13 }).map((_, i) => {
            const x = 236 + i * 34;
            return (
              <g key={i}>
                <rect x={x} y={150} width={17} height={380} fill="url(#foldLight)" opacity="0.16" />
                <rect x={x + 17} y={150} width={14} height={380} fill="url(#foldDark)" opacity="0.3" />
              </g>
            );
          })}
          {/* إضاءة دافئة من فوق */}
          <ellipse cx="450" cy="190" rx="230" ry="120" fill="#ffffff" opacity="0.14" filter="url(#blurBig)" />
        </g>
        <path d={panelPath} fill="none" stroke={rgba(c2, 0.75)} strokeWidth="2.4" />
        <path d={panelPath} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />

        {/* إطار داخلي فخم */}
        {isLuxe && (
          <path
            d="M 214 520 L 214 286 A 236 236 0 0 1 686 286 L 686 520"
            fill="none"
            stroke="url(#gold)"
            strokeWidth="5"
            opacity="0.75"
          />
        )}
        {isRomantic && (
          <g opacity="0.55">
            {[0, 1, 2, 3, 4].map(i => (
              <path
                key={i}
                d={`M ${330 + i * 60} 240 C ${296 + i * 60} 330, ${362 + i * 60} 420, ${330 + i * 60} 520`}
                stroke="#ffffff"
                strokeWidth="8"
                fill="none"
                opacity="0.1"
              />
            ))}
          </g>
        )}
      </g>

      {/* اسم المناسبة */}
      <ellipse cx="450" cy="332" rx="185" ry="66" fill={rgba(c2, 0.22)} filter="url(#blurBig)" />
      <g filter="url(#neon)">
        <text
          x="450"
          y="352"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="50"
          fontFamily="El Messiri, Tajawal, sans-serif"
          fontWeight="600"
          opacity="0.97"
        >
          {label}
        </text>
      </g>

      {/* نجف فخم */}
      {isLuxe && (
        <g opacity="0.95">
          <line x1="450" y1="0" x2="450" y2="56" stroke="url(#gold)" strokeWidth="2.5" />
          <path d="M 386 56 L 514 56 L 486 104 L 414 104 Z" fill="none" stroke="url(#gold)" strokeWidth="2.2" />
          {Array.from({ length: 7 }).map((_, i) => (
            <g key={i}>
              <line x1={396 + i * 18} y1="102" x2={396 + i * 18} y2={126 + (i % 3) * 12} stroke="url(#gold)" strokeWidth="1.4" />
              <circle cx={396 + i * 18} cy={130 + (i % 3) * 12} r="4.6" fill={c2} opacity="0.95" />
              <circle cx={396 + i * 18} cy={130 + (i % 3) * 12} r="9" fill={rgba(c2, 0.35)} filter="url(#blurSoft)" />
            </g>
          ))}
        </g>
      )}

      {/* ---------- الطربيزة والكيك ---------- */}
      {hasCake && (
        <g>
          <ellipse cx="450" cy="522" rx="170" ry="18" fill={shade(c1, -0.45)} opacity="0.3" filter="url(#blurSoft)" />
          <rect x="292" y="470" width="316" height="16" rx="8" fill="url(#cloth)" />
          <rect x="292" y="470" width="316" height="4" rx="2" fill={rgba(c2, 0.85)} />
          <path d="M 302 486 L 598 486 L 586 520 L 314 520 Z" fill="url(#cloth)" />
          {[0, 1, 2, 3, 4, 5].map(i => (
            <path
              key={i}
              d={`M ${322 + i * 46} 486 L ${318 + i * 46} 520`}
              stroke={shade(c3, 0.3)}
              strokeWidth="2"
              opacity="0.45"
            />
          ))}
          {/* الكيك */}
          <rect x="398" y="432" width="104" height="40" rx="7" fill="#FFFFFF" stroke={shade(c1, 0.55)} strokeWidth="1" />
          <rect x="398" y="432" width="104" height="9" rx="4.5" fill={c3} opacity="0.85" />
          <rect x="414" y="404" width="72" height="30" rx="6" fill={shade(c3, 0.35)} stroke={shade(c1, 0.5)} strokeWidth="1" />
          <rect x="414" y="404" width="72" height="7" rx="3.5" fill={c2} opacity="0.8" />
          <rect x="430" y="382" width="40" height="23" rx="5" fill="#FFFFFF" stroke={shade(c1, 0.5)} strokeWidth="1" />
          <circle cx="450" cy="374" r="4" fill={c2} />
          <path d="M 450 374 L 450 360" stroke={c2} strokeWidth="2" />
          <circle cx="450" cy="356" r="4.4" fill="#FFD98A" opacity="0.95">
            <animate attributeName="opacity" values="1;0.55;1" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <circle cx="450" cy="356" r="11" fill="rgba(255,214,140,0.45)" filter="url(#blurSoft)" />
        </g>
      )}

      {/* كراسي على الجانبين */}
      <g opacity="0.97">
        {[110, 790].map((x, i) => (
          <g key={i}>
            <ellipse cx={x} cy={522} rx="42" ry="9" fill={shade(c1, -0.45)} opacity="0.28" filter="url(#blurSoft)" />
            <rect x={x - 26} y={470} width="52" height="11" rx="5" fill="url(#gold)" />
            <rect x={x - 15} y={481} width="30" height="36" rx="5" fill={shade(c3, 0.6)} />
            <rect x={x - 30} y={514} width="60" height="8" rx="4" fill="url(#gold)" />
            <ellipse cx={x} cy={462} rx="19" ry="14" fill={i === 0 ? c1 : shade(c1, 0.28)} />
            <circle cx={x - 9} cy={456} r="5.4" fill={c3} opacity="0.95" />
            <circle cx={x + 8} cy={459} r="4.6" fill={c2} opacity="0.95" />
            <circle cx={x} cy={450} r="4" fill="#ffffff" opacity="0.65" />
          </g>
        ))}
      </g>

      {/* ---------- الجارلاند ---------- */}
      <g>
        {balloons
          .slice()
          .sort((a, b) => a.depth - b.depth)
          .map((b, i) => {
            const idx = b.ci % uniqueColors.length;
            const fill = `url(#balloon-${idx})`;
            const stringLen = 26 + b.depth * 26;
            return (
              <g key={i} transform={`rotate(${b.tilt} ${b.x} ${b.y})`} opacity={0.72 + b.depth * 0.28}>
                {/* خيط */}
                <path
                  d={`M ${b.x} ${b.y + b.ry} C ${b.x - 8} ${b.y + b.ry + stringLen * 0.5} ${b.x + 9} ${
                    b.y + b.ry + stringLen * 0.8
                  } ${b.x - 2} ${b.y + b.ry + stringLen}`}
                  stroke={rgba(c2, 0.35)}
                  strokeWidth="1"
                  fill="none"
                />
                {/* جسم البالون */}
                <ellipse cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill={fill} />
                {/* لمعة */}
                <ellipse
                  cx={b.x - b.rx * 0.32}
                  cy={b.y - b.ry * 0.34}
                  rx={b.rx * 0.26}
                  ry={b.ry * 0.3}
                  fill="#ffffff"
                  opacity="0.75"
                  filter="url(#blurSoft)"
                />
                <ellipse
                  cx={b.x - b.rx * 0.3}
                  cy={b.y - b.ry * 0.36}
                  rx={b.rx * 0.12}
                  ry={b.ry * 0.14}
                  fill="#ffffff"
                  opacity="0.9"
                />
                {/* عقدة */}
                <path
                  d={`M ${b.x - 3.2} ${b.y + b.ry * 0.98} L ${b.x + 3.2} ${b.y + b.ry * 0.98} L ${b.x} ${
                    b.y + b.ry * 1.12
                  } Z`}
                  fill={shade(uniqueColors[b.ci % uniqueColors.length] ?? c1, -0.25)}
                />
              </g>
            );
          })}
      </g>

      {/* ---------- ورود ---------- */}
      {[0, 1, 2].map(i => {
        const x = [372, 512, 452][i];
        const y = [196, 202, 168][i];
        return (
          <g key={`foil-${i}`}>
            <ellipse cx={x} cy={y + 3} rx="21" ry="23" fill="#000000" opacity="0.18" filter="url(#blurSoft)" />
            <ellipse cx={x} cy={y} rx="20" ry="23" fill="url(#foil)" />
            <ellipse cx={x - 7} cy={y - 9} rx="5.5" ry="7" fill="#FFFFFF" opacity="0.75" filter="url(#blurSoft)" />
            <path d={`M ${x - 3} ${y + 22} L ${x + 3} ${y + 22} L ${x} ${y + 26} Z`} fill="#8A6A3C" />
          </g>
        );
      })}

      {flowers.map((f, i) => (
        <g key={`f-${i}`}>
          <circle cx={f.x} cy={f.y} r={f.r * 1.5} fill={rgba(f.color, 0.25)} filter="url(#blurSoft)" />
          <circle cx={f.x} cy={f.y} r={f.r} fill={f.color} />
          <circle cx={f.x - f.r * 0.28} cy={f.y - f.r * 0.3} r={f.r * 0.42} fill={shade(f.color, 0.4)} opacity="0.85" />
          <circle cx={f.x - f.r * 0.34} cy={f.y - f.r * 0.36} r={f.r * 0.16} fill="#ffffff" opacity="0.7" />
        </g>
      ))}

      {/* بامباس بوهيمي */}
      {isBoho && (
        <g opacity="0.95">
          {[0, 1, 2, 3, 4].map(i => (
            <g key={i} transform={`translate(${196 + i * 10}, ${496 - i * 16})`}>
              <path d={`M 0 0 C -12 -38, -5 -68, 0 -88`} stroke={shade(c2, -0.15)} strokeWidth="2.2" fill="none" />
              {Array.from({ length: 10 }).map((_, j) => (
                <line
                  key={j}
                  x1="0"
                  y1={-36 - j * 5.6}
                  x2={-13 + j * 3}
                  y2={-50 - j * 4.6}
                  stroke={shade(c2, 0.3)}
                  strokeWidth="1.8"
                  opacity="0.8"
                />
              ))}
            </g>
          ))}
        </g>
      )}

      {/* كونفيتي للأطفال */}
      {isKids && (
        <g opacity="0.92">
          {Array.from({ length: 26 }).map((_, i) => {
            const x = 70 + seeded(i * 1.7) * 760;
            const y = 40 + seeded(i * 2.3) * 400;
            const rot = seeded(i * 3.1) * 90;
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width="7"
                height="3.4"
                rx="1.6"
                fill={[c2, c3, c4, shade(c1, 0.45)][i % 4]}
                transform={`rotate(${rot} ${x} ${y})`}
              />
            );
          })}
        </g>
      )}

      {/* هيليوم */}
      {hasLights &&
        [0, 1, 2, 3].map(i => (
          <g key={`hb-${i}`} className="float-slow" style={{ animationDelay: `${i * 0.7}s` }}>
            <path
              d={`M ${104 + i * 26} ${210 - i * 22} C ${100 + i * 26} 300 ${118 + i * 26} 380 ${110 + i * 26} 470`}
              stroke={rgba(c2, 0.4)}
              strokeWidth="1"
              fill="none"
            />
            <ellipse cx={104 + i * 26} cy={192 - i * 22} rx="15" ry="18" fill={`url(#balloon-${i % uniqueColors.length})`} />
            <ellipse cx={99 + i * 26} cy={185 - i * 22} rx="4" ry="5.5" fill="#ffffff" opacity="0.8" />
          </g>
        ))}

      {/* إضاءة */}
      {hasLights &&
        sparkles.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 3 === 0 ? c2 : "#ffffff"} opacity="0.85">
            <animate attributeName="opacity" values="0.1;0.95;0.1" dur={`${3 + s.delay}s`} repeatCount="indefinite" />
          </circle>
        ))}

      {/* فينيت وحبيبات */}
      <rect width="900" height="620" fill="url(#warm)" />
      <rect width="900" height="620" fill="url(#vignette)" />
      <rect width="900" height="620" filter="url(#grain)" opacity="0.045" />
    </svg>
  );
}
