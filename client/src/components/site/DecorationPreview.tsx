import { useMemo } from "react";

export type BackdropShape = "arch" | "panel" | "round" | "organic" | "none";
export type GarlandLayout = "full" | "half" | "wall" | "columns" | "floor";

type Props = {
  styleId: string;
  colors: string[];
  label: string;
  backdrop?: BackdropShape;
  layout?: GarlandLayout;
  hasLights?: boolean;
  hasFlowers?: boolean;
  hasCake?: boolean;
  hasFoil?: boolean;
  hasDrapes?: boolean;
  hasChairs?: boolean;
  hasCarpet?: boolean;
  hasStringLights?: boolean;
  hasColoredLights?: boolean;
  hasCandles?: boolean;
  hasNeon?: boolean;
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

function pushBalloon(out: Balloon[], x: number, y: number, size: number, seed: number, n: number, depth: number) {
  const s = size * (0.82 + seeded(seed * 3.7) * 0.42);
  out.push({
    x,
    y,
    rx: s,
    ry: s * 1.14,
    ci: Math.floor(seeded(seed * 7.3) * n) % n,
    tilt: (seeded(seed * 5.1) - 0.5) * 14,
    depth,
  });
}

function buildBalloons(layout: GarlandLayout, colors: string[], styleId: string): Balloon[] {
  const n = colors.length;
  const out: Balloon[] = [];
  const isKids = styleId === "kids";
  const isLuxe = styleId === "luxe";
  let seed = 1;

  if (layout === "full" || layout === "half") {
    const layers = [
      { rx: 214, ry: 150, cy: 258, size: isKids ? 17 : 15, count: isKids ? 26 : 22, depth: 0.4 },
      { rx: 196, ry: 132, cy: 268, size: isKids ? 20 : 18, count: isKids ? 24 : 20, depth: 0.75 },
      { rx: 176, ry: 112, cy: 278, size: isKids ? 23 : 21, count: isKids ? 20 : 16, depth: 1 },
    ];
    layers.forEach((layer, li) => {
      for (let i = 0; i < layer.count; i++) {
        const t = i / (layer.count - 1);
        const startT = layout === "half" ? 0.46 : 0;
        if (t < startT) continue;
        const angle = Math.PI * (1 - t);
        const jitter = (seeded(i + li * 31) - 0.5) * (li === 2 ? 10 : 18);
        const x = 450 + layer.rx * Math.cos(angle) + Math.sin(angle) * jitter;
        const y = layer.cy - layer.ry * Math.sin(angle) + Math.cos(angle) * jitter;
        pushBalloon(out, x, y, layer.size, (seed += 1), n, layer.depth);
      }
    });
    // ذيل الجارلاند
    const tails = layout === "half" ? 6 : isLuxe ? 10 : 7;
    for (let i = 0; i < tails; i++) {
      const side = layout === "half" ? 1 : i % 2 === 0 ? -1 : 1;
      const k = Math.floor(i / 2);
      pushBalloon(
        out,
        450 + side * (206 + k * 13 + seeded(i) * 16),
        300 + k * 30 + seeded(i * 2.3) * 16,
        15 + seeded(i * 4.1) * 8,
        (seed += 1),
        n,
        0.9,
      );
    }
  }

  if (layout === "wall") {
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 9; col++) {
        const x = 262 + col * 46 + (row % 2 ? 22 : 0) + (seeded(row * 9 + col) - 0.5) * 8;
        const y = 200 + row * 40 + (seeded(row * 7 + col * 3) - 0.5) * 8;
        pushBalloon(out, x, y, isKids ? 21 : 19, (seed += 1), n, 0.6 + (row / 8) * 0.4);
      }
    }
  }

  if (layout === "columns") {
    for (let side = 0; side < 2; side++) {
      const baseX = side === 0 ? 258 : 642;
      for (let i = 0; i < 13; i++) {
        const y = 200 + i * 25;
        const w = 30 + Math.sin(i / 2) * 12;
        pushBalloon(out, baseX + Math.cos(i * 1.3) * w + (seeded(i + side * 20) - 0.5) * 10, y, 17, (seed += 1), n, 0.5 + i / 26);
      }
    }
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      pushBalloon(out, 450 + 190 * Math.cos(Math.PI * (1 - t)), 250 - 120 * Math.sin(Math.PI * (1 - t)), 16, (seed += 1), n, 0.8);
    }
  }

  if (layout === "floor") {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const rx = 210 + seeded(i) * 40;
      const ry = 46 + seeded(i * 2) * 16;
      pushBalloon(out, 450 + Math.cos(a) * rx, 512 + Math.sin(a) * ry, 15 + seeded(i * 3) * 9, (seed += 1), n, 0.7 + seeded(i) * 0.3);
    }
  }

  return out;
}

export default function DecorationPreview({
  styleId,
  colors,
  label,
  backdrop = "arch",
  layout = "full",
  hasLights = true,
  hasFlowers = true,
  hasCake = true,
  hasFoil = true,
  hasDrapes = true,
  hasChairs = true,
  hasCarpet = false,
  hasStringLights = false,
  hasColoredLights = false,
  hasCandles = false,
  hasNeon = true,
}: Props) {
  const c = colors.length ? colors : ["#6B3F6F", "#C9A46A", "#EFE4F1"];
  const c1 = c[0];
  const c2 = c[1] ?? c[0];
  const c3 = c[2] ?? shade(c1, 0.5);
  const c4 = c[3] ?? c2;

  const isLuxe = styleId === "luxe";
  const isKids = styleId === "kids";
  const isBoho = styleId === "boho";
  const isModern = styleId === "modern";
  const isRomantic = styleId === "romantic";

  const uniqueColors = useMemo(() => Array.from(new Set(c)), [c]);
  const balloons = useMemo(() => buildBalloons(layout, uniqueColors, styleId), [layout, uniqueColors, styleId]);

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
  const organicPath = "M 250 520 C 250 296 300 208 450 198 C 600 188 656 296 648 520 Z";
  const roundPath = "M 268 520 L 268 320 A 182 182 0 0 1 632 320 L 632 520 Z";

  const panelPath =
    backdrop === "panel"
      ? "M 250 196 L 650 196 L 650 520 L 250 520 Z"
      : backdrop === "organic"
        ? organicPath
        : backdrop === "round"
          ? roundPath
          : archPath;

  const showPanel = backdrop !== "none";

  return (
    <svg viewBox="0 0 900 620" className="h-full w-full" role="img" aria-label={`معاينة ديكور ${label}`}>
      <defs>
        {uniqueColors.map((hex, i) => (
          <radialGradient key={hex} id={`balloon-${i}`} cx="34%" cy="28%" r="78%">
            <stop offset="0%" stopColor={shade(hex, 0.62)} />
            <stop offset="26%" stopColor={shade(hex, 0.28)} />
            <stop offset="62%" stopColor={hex} />
            <stop offset="88%" stopColor={shade(hex, -0.22)} />
            <stop offset="100%" stopColor={shade(hex, -0.42)} />
          </radialGradient>
        ))}

        <linearGradient id="room" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor={shade(c3, 0.55)} />
          <stop offset="45%" stopColor={shade(c3, 0.78)} />
          <stop offset="100%" stopColor="#F7F1EA" />
        </linearGradient>
        <radialGradient id="roomGlow" cx="0.5" cy="0.35" r="0.75">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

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

        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(c1, 0.62)} />
          <stop offset="45%" stopColor={shade(c3, 0.3)} />
          <stop offset="100%" stopColor={shade(c3, 0.08)} />
        </linearGradient>
        <linearGradient id="floorFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={rgba(c1, 0.55)} />
          <stop offset="100%" stopColor={rgba(c1, 0)} />
        </linearGradient>
        <radialGradient id="carpet" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0%" stopColor={shade(c3, 0.18)} />
          <stop offset="100%" stopColor={shade(c1, -0.05)} />
        </radialGradient>
        <linearGradient id="warm" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#FFF3E2" stopOpacity="0.3" />
          <stop offset="55%" stopColor="#FFE9D2" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#2C1630" stopOpacity="0.12" />
        </linearGradient>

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
        <linearGradient id="beamA" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={rgba(c2, 0.55)} />
          <stop offset="100%" stopColor={rgba(c2, 0)} />
        </linearGradient>
        <linearGradient id="beamB" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={rgba(c4, 0.5)} />
          <stop offset="100%" stopColor={rgba(c4, 0)} />
        </linearGradient>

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
      {hasColoredLights && (
        <>
          <path d="M 0 512 L 150 512 L 330 60 L 120 60 Z" fill="url(#beamA)" opacity="0.35" />
          <path d="M 900 512 L 750 512 L 570 60 L 780 60 Z" fill="url(#beamB)" opacity="0.35" />
        </>
      )}

      {/* أرضية */}
      <rect y="512" width="900" height="108" fill="url(#floor)" />
      <rect y="512" width="900" height="108" fill="url(#floorFade)" opacity="0.65" />
      {showPanel && (
        <g opacity="0.26" filter="url(#blurSoft)">
          <path d={panelPath} transform="translate(0, 1024) scale(1,-1)" fill="url(#drape)" />
        </g>
      )}
      <ellipse cx="450" cy="548" rx="300" ry="30" fill={shade(c1, -0.55)} opacity="0.26" filter="url(#blurBig)" />

      {hasCarpet && (
        <>
          <ellipse cx="450" cy="552" rx="330" ry="52" fill="url(#carpet)" opacity="0.92" />
          <ellipse cx="450" cy="552" rx="330" ry="52" fill="none" stroke={rgba(c2, 0.35)} strokeWidth="2" />
          <ellipse cx="450" cy="552" rx="300" ry="42" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.4" />
        </>
      )}

      {/* ستائر جانبية */}
      {hasDrapes && (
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
      )}

      {/* بوكيه */}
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

      {/* ---------- الخلفية ---------- */}
      {showPanel && (
        <g>
          <path d={panelPath} fill="url(#drape)" />
          <g clipPath="url(#panelClip)">
            {Array.from({ length: 13 }).map((_, i) => {
              const x = 236 + i * 34;
              return (
                <g key={i}>
                  <rect x={x} y={150} width={17} height={380} fill="url(#foldLight)" opacity="0.16" />
                  <rect x={x + 17} y={150} width={14} height={380} fill="url(#foldDark)" opacity="0.3" />
                </g>
              );
            })}
            <ellipse cx="450" cy="190" rx="230" ry="120" fill="#ffffff" opacity="0.14" filter="url(#blurBig)" />
          </g>
          <path d={panelPath} fill="none" stroke={rgba(c2, 0.75)} strokeWidth="2.4" />
          <path d={panelPath} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />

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
      )}

      {/* نجف */}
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

      {/* سلسلة ليدات */}
      {hasStringLights && (
        <g>
          {[
            { x1: 30, y1: 52, cx: 450, cy: 140, x2: 870, y2: 52 },
            { x1: 60, y1: 120, cx: 450, cy: 196, x2: 840, y2: 120 },
            { x1: 110, y1: 178, cx: 450, cy: 240, x2: 790, y2: 178 },
          ].map((s, si) => (
            <g key={si}>
              <path
                d={`M ${s.x1} ${s.y1} Q ${s.cx} ${s.cy} ${s.x2} ${s.y2}`}
                fill="none"
                stroke={rgba("#4A3A28", 0.7)}
                strokeWidth="1.7"
              />
              {Array.from({ length: 14 }).map((_, i) => {
                const t = i / 13;
                const x = (1 - t) * (1 - t) * s.x1 + 2 * (1 - t) * t * s.cx + t * t * s.x2;
                const y = (1 - t) * (1 - t) * s.y1 + 2 * (1 - t) * t * s.cy + t * t * s.y2;
                return (
                  <g key={i}>
                    <circle cx={x} cy={y + 6} r="13" fill="#FFE3A6" opacity="0.5" filter="url(#blurSoft)" />
                    <circle cx={x} cy={y + 6} r="3.4" fill="#FFF6D8">
                      <animate
                        attributeName="opacity"
                        values="0.5;1;0.5"
                        dur={`${2 + (i % 4) * 0.4}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      )}

      {/* كراسي */}
      {hasChairs && (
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
      )}

      {/* ---------- البالونات ---------- */}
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
                <path
                  d={`M ${b.x} ${b.y + b.ry} C ${b.x - 8} ${b.y + b.ry + stringLen * 0.5} ${b.x + 9} ${
                    b.y + b.ry + stringLen * 0.8
                  } ${b.x - 2} ${b.y + b.ry + stringLen}`}
                  stroke={rgba(c2, 0.35)}
                  strokeWidth="1"
                  fill="none"
                />
                <ellipse cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill={fill} />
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
                <path
                  d={`M ${b.x - 3.2} ${b.y + b.ry * 0.98} L ${b.x + 3.2} ${b.y + b.ry * 0.98} L ${b.x} ${
                    b.y + b.ry * 1.12
                  } Z`}
                  fill={shade(uniqueColors[idx] ?? c1, -0.25)}
                />
              </g>
            );
          })}
      </g>

      {/* اسم المناسبة */}
      {hasNeon ? (
        <>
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
        </>
      ) : (
        <text
          x="450"
          y="352"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="46"
          fontFamily="El Messiri, Tajawal, sans-serif"
          fontWeight="600"
          opacity="0.85"
        >
          {label}
        </text>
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

          {/* شموع */}
          {hasCandles && (
            <g>
              {[0, 1, 2].map(i => {
                const x = 344 + i * 106;
                return (
                  <g key={i}>
                    <rect x={x - 3} y={452} width="6" height="18" rx="2" fill="#FFF8EC" />
                    <ellipse cx={x} cy={451} rx="5.5" ry="2.4" fill="#F2E6D2" />
                    <ellipse cx={x} cy={444} rx="4" ry="6" fill="#FFD27A" opacity="0.95">
                      <animate attributeName="ry" values="6;4.4;6" dur={`${1.2 + i * 0.2}s`} repeatCount="indefinite" />
                    </ellipse>
                    <circle cx={x} cy={444} r="10" fill="rgba(255,200,110,0.4)" filter="url(#blurSoft)" />
                  </g>
                );
              })}
            </g>
          )}
        </g>
      )}

      {/* بالونات معدنية */}
      {hasFoil && (
        <g>
          {[
            { x: 372, y: 196 },
            { x: 512, y: 202 },
            { x: 452, y: 168 },
          ].map((p, i) => (
            <g key={`foil-${i}`}>
              <ellipse cx={p.x} cy={p.y + 3} rx="21" ry="23" fill="#000000" opacity="0.18" filter="url(#blurSoft)" />
              <ellipse cx={p.x} cy={p.y} rx="20" ry="23" fill="url(#foil)" />
              <ellipse cx={p.x - 7} cy={p.y - 9} rx="5.5" ry="7" fill="#FFFFFF" opacity="0.75" filter="url(#blurSoft)" />
              <path d={`M ${p.x - 3} ${p.y + 22} L ${p.x + 3} ${p.y + 22} L ${p.x} ${p.y + 26} Z`} fill="#8A6A3C" />
            </g>
          ))}
        </g>
      )}

      {/* ورود */}
      {flowers.map((f, i) => (
        <g key={`f-${i}`}>
          <circle cx={f.x} cy={f.y} r={f.r * 1.5} fill={rgba(f.color, 0.25)} filter="url(#blurSoft)" />
          <circle cx={f.x} cy={f.y} r={f.r} fill={f.color} />
          <circle cx={f.x - f.r * 0.28} cy={f.y - f.r * 0.3} r={f.r * 0.42} fill={shade(f.color, 0.4)} opacity="0.85" />
          <circle cx={f.x - f.r * 0.34} cy={f.y - f.r * 0.36} r={f.r * 0.16} fill="#ffffff" opacity="0.7" />
        </g>
      ))}

      {/* بامباس */}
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

      {/* كونفيتي */}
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

      {/* لمعة */}
      {hasLights &&
        sparkles.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 3 === 0 ? c2 : "#ffffff"} opacity="0.85">
            <animate attributeName="opacity" values="0.1;0.95;0.1" dur={`${3 + s.delay}s`} repeatCount="indefinite" />
          </circle>
        ))}

      <rect width="900" height="620" fill="url(#warm)" />
      <rect width="900" height="620" fill="url(#vignette)" />
      <rect width="900" height="620" filter="url(#grain)" opacity="0.045" />
    </svg>
  );
}
