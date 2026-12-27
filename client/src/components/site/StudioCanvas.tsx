import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { asset } from "@/data/site";
import {
  backdropMaterials,
  studioProps,
  venues,
  type BackdropMaterialId,
  type BackdropShape,
  type BalloonDensity,
  type BalloonFinish,
  type FrameFinish,
  type GarlandLayout,
  type StudioState,
} from "@/data/studio";

export interface ExportMeta {
  eventLabel: string;
  styleLabel: string;
  packLabel: string;
  deliveryLabel: string;
  priceRange: string;
  colors: string[];
  materialLabel: string;
  balloonFinishLabel: string;
  venueLabel: string;
}

export interface StudioCanvasHandle {
  exportCard: (meta: ExportMeta) => Promise<Blob | null>;
}

interface Props {
  state: StudioState;
  colors: string[];
  styleId: string;
  ariaLabel: string;
}

const W = 1200;
const H = 900;

/* ---------- Image cache ---------- */
const imageCache = new Map<string, HTMLImageElement>();
const pendingCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadImg(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  const pending = pendingCache.get(src);
  if (pending) return pending;

  const p = new Promise<HTMLImageElement | null>(resolve => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageCache.set(src, img);
      pendingCache.delete(src);
      resolve(img);
    };
    img.onerror = () => {
      pendingCache.delete(src);
      resolve(null);
    };
    img.src = src;
  });
  pendingCache.set(src, p);
  return p;
}

function getCached(src?: string): HTMLImageElement | null {
  if (!src) return null;
  const img = imageCache.get(src);
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

/* ---------- Color & math helpers ---------- */
function toRgb(hex: string) {
  const h = (hex || "#6B3F6F").replace("#", "");
  const full = h.length === 3 ? h.split("").map(c => c + c).join("") : h.padEnd(6, "0");
  const num = parseInt(full, 16) || 0;
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbStr(r: number, g: number, b: number, a = 1) {
  return `rgba(${Math.max(0, Math.min(255, Math.round(r)))},${Math.max(0, Math.min(255, Math.round(g)))},${Math.max(0, Math.min(255, Math.round(b)))},${a})`;
}

function shade(hex: string, amount: number, alpha = 1) {
  const { r, g, b } = toRgb(hex);
  const t = amount >= 0 ? 255 : 0;
  const p = Math.abs(amount);
  return rgbStr(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p, alpha);
}

function rgba(hex: string, a: number) {
  const { r, g, b } = toRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

function luminance(hex: string) {
  const { r, g, b } = toRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function seeded(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/* ---------- Offscreen helpers ---------- */
let scratchCanvas: HTMLCanvasElement | null = null;
function getScratch(w = W, h = H) {
  if (!scratchCanvas) {
    scratchCanvas = document.createElement("canvas");
  }
  if (scratchCanvas.width !== w || scratchCanvas.height !== h) {
    scratchCanvas.width = w;
    scratchCanvas.height = h;
  }
  return scratchCanvas;
}

let grainPatternCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas() {
  if (grainPatternCanvas) return grainPatternCanvas;
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 160;
  const g = c.getContext("2d");
  if (g) {
    const img = g.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(seeded(i * 0.37) * 255);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  grainPatternCanvas = c;
  return c;
}

/* ---------- Backdrop path builders ---------- */
function traceArchPath(ctx: CanvasRenderingContext2D, cx: number, topY: number, width: number, bottomY: number) {
  const rx = width / 2;
  const arcCenterY = topY + rx;
  ctx.beginPath();
  ctx.moveTo(cx - rx, bottomY);
  ctx.lineTo(cx - rx, arcCenterY);
  ctx.arc(cx, arcCenterY, rx, Math.PI, 0, false);
  ctx.lineTo(cx + rx, bottomY);
  ctx.closePath();
}

function tracePanelPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = 12) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function traceCirclePath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
}

function traceHexagonPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/* ---------- Vertical Fairy Light Curtain (Signature Square/Hex Kosheh Lighting) ---------- */
function drawCurtainLights(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  eveningDim: boolean,
) {
  ctx.save();
  const strands = 15;
  const bulbsPerStrand = 10;
  for (let s = 0; s < strands; s++) {
    const sx = x + ((s + 0.5) / strands) * w;
    // Delicate shimmering strand line
    ctx.strokeStyle = eveningDim ? "rgba(255, 236, 195, 0.28)" : "rgba(255, 240, 205, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx, y + 6);
    ctx.lineTo(sx, y + h - 18);
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let b = 0; b < bulbsPerStrand; b++) {
      const by = y + 26 + (b / (bulbsPerStrand - 1)) * (h - 56) + (seeded(s * 7 + b) - 0.5) * 10;
      const glowR = eveningDim ? 19 : 13;
      const g = ctx.createRadialGradient(sx, by, 0, sx, by, glowR);
      g.addColorStop(0, "rgba(255, 248, 222, 0.96)");
      g.addColorStop(0.38, "rgba(255, 218, 142, 0.45)");
      g.addColorStop(1, "rgba(255, 205, 115, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, by, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFDF6";
      ctx.beginPath();
      ctx.arc(sx, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

/* ---------- Sheer Tied Side Chiffon Curtains for Square Gate & Hexagon ---------- */
function drawSideCurtainDrape(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  bottomY: number,
  width: number,
  side: "left" | "right",
  tint: string,
) {
  const chTex = getCached(asset("/images/studio/tex-chiffon.webp"));
  const sign = side === "left" ? 1 : -1;
  const tieY = topY + (bottomY - topY) * 0.62;
  const edgeX = x;
  const innerTopX = x + sign * width * 1.15;
  const tieInnerX = x + sign * width * 0.24;
  const flareBottomX = x + sign * width * 0.78;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(edgeX, topY);
  ctx.lineTo(innerTopX, topY);
  ctx.quadraticCurveTo(x + sign * width * 0.9, topY + (tieY - topY) * 0.55, tieInnerX, tieY);
  ctx.quadraticCurveTo(x + sign * width * 0.62, tieY + (bottomY - tieY) * 0.55, flareBottomX, bottomY);
  ctx.lineTo(edgeX, bottomY);
  ctx.closePath();
  ctx.clip();

  if (chTex) {
    ctx.globalAlpha = 0.88;
    ctx.drawImage(chTex, Math.min(edgeX, innerTopX) - 10, topY, width * 1.4, bottomY - topY);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = shade(tint, 0.72, 0.42);
    ctx.fillRect(Math.min(edgeX, innerTopX) - 10, topY, width * 1.4, bottomY - topY);
  } else {
    ctx.fillStyle = "rgba(252, 248, 244, 0.82)";
    ctx.fill();
  }
  ctx.restore();

  // Delicate gold tieback ribbon
  ctx.save();
  ctx.strokeStyle = "#D4B072";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(edgeX, tieY);
  ctx.lineTo(tieInnerX, tieY);
  ctx.stroke();
  ctx.restore();
}

/* ---------- Render single textured backdrop panel ---------- */
function drawTexturedPanel(
  ctx: CanvasRenderingContext2D,
  tracePath: (c: CanvasRenderingContext2D) => void,
  bounds: { x: number; y: number; w: number; h: number },
  materialId: BackdropMaterialId,
  color: string,
  frameFinish: FrameFinish,
  castShadow = true,
) {
  const mat = backdropMaterials.find(m => m.id === materialId) ?? backdropMaterials[0];
  const texImg = getCached(mat.tex);

  // 1. Cast architectural drop shadow onto room/back panel
  if (castShadow) {
    ctx.save();
    ctx.shadowColor = "rgba(18, 9, 24, 0.36)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 10;
    tracePath(ctx);
    ctx.fillStyle = "rgba(25, 14, 30, 0.9)";
    ctx.fill();
    ctx.restore();
  }

  // 2. Render material inside clipped offscreen scratch so blend modes stay isolated
  const sc = getScratch(W, H);
  const sctx = sc.getContext("2d");
  if (!sctx) return;
  sctx.clearRect(0, 0, W, H);
  sctx.save();
  tracePath(sctx);
  sctx.clip();

  if (materialId === "acrylic") {
    const g = sctx.createLinearGradient(bounds.x, bounds.y, bounds.x + bounds.w, bounds.y + bounds.h);
    g.addColorStop(0, shade(color, 0.28));
    g.addColorStop(0.45, color);
    g.addColorStop(1, shade(color, -0.22));
    sctx.fillStyle = g;
    sctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);

    // Glossy diagonal studio reflection bands
    const gloss = sctx.createLinearGradient(bounds.x, bounds.y, bounds.x + bounds.w * 0.9, bounds.y + bounds.h * 0.8);
    gloss.addColorStop(0, "rgba(255,255,255,0)");
    gloss.addColorStop(0.28, "rgba(255,255,255,0.06)");
    gloss.addColorStop(0.36, "rgba(255,255,255,0.34)");
    gloss.addColorStop(0.42, "rgba(255,255,255,0.04)");
    gloss.addColorStop(0.68, "rgba(255,255,255,0)");
    gloss.addColorStop(0.75, "rgba(255,255,255,0.16)");
    gloss.addColorStop(0.8, "rgba(255,255,255,0)");
    sctx.fillStyle = gloss;
    sctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
  } else if (texImg) {
    // Draw texture cover-fitted without distortion
    const scale = Math.max(bounds.w / texImg.width, bounds.h / texImg.height);
    const dw = texImg.width * scale;
    const dh = texImg.height * scale;
    const dx = bounds.x + (bounds.w - dw) / 2;
    const dy = bounds.y + (bounds.h - dh) / 2;
    sctx.drawImage(texImg, dx, dy, dw, dh);

    if (materialId === "oakwood") {
      sctx.globalCompositeOperation = "multiply";
      sctx.fillStyle = "#CFA474";
      sctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
      sctx.globalCompositeOperation = "soft-light";
      sctx.fillStyle = "rgba(255, 232, 198, 0.35)";
      sctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
    } else if (mat.tintable) {
      const lum = luminance(color);
      // Natural color tint via multiply
      sctx.globalCompositeOperation = "multiply";
      const tintAlpha = materialId === "sequin" ? 0.72 : materialId === "chiffon" ? 0.76 : 0.88;
      sctx.fillStyle = rgba(color, tintAlpha);
      sctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);

      // For very dark colors, lift micro-texture slightly so fibers/folds stay legible
      if (lum < 0.35) {
        sctx.globalCompositeOperation = "screen";
        sctx.globalAlpha = materialId === "sequin" ? 0.3 : 0.16;
        sctx.drawImage(texImg, dx, dy, dw, dh);
        sctx.globalAlpha = 1;
      }

      // Preserve specular shimmer for sequins & soft sheen for velvet/chiffon
      if (materialId === "sequin") {
        sctx.globalCompositeOperation = "overlay";
        sctx.globalAlpha = 0.48;
        sctx.drawImage(texImg, dx, dy, dw, dh);
        sctx.globalAlpha = 1;
        // Real sparkling sequin glints
        sctx.globalCompositeOperation = "screen";
        for (let i = 0; i < 42; i++) {
          const gx = bounds.x + seeded(i * 4.3 + 1) * bounds.w;
          const gy = bounds.y + seeded(i * 7.1 + 2) * bounds.h;
          const gr = 2 + seeded(i * 2.9) * 5;
          const gg = sctx.createRadialGradient(gx, gy, 0, gx, gy, gr * 2.4);
          gg.addColorStop(0, "rgba(255,252,240,0.95)");
          gg.addColorStop(0.35, "rgba(255,244,214,0.45)");
          gg.addColorStop(1, "rgba(255,244,214,0)");
          sctx.fillStyle = gg;
          sctx.beginPath();
          sctx.arc(gx, gy, gr * 2.4, 0, Math.PI * 2);
          sctx.fill();
        }
      } else if (materialId === "velvet" || materialId === "chiffon") {
        sctx.globalCompositeOperation = "soft-light";
        const sheen = sctx.createRadialGradient(
          bounds.x + bounds.w * 0.45,
          bounds.y + bounds.h * 0.25,
          20,
          bounds.x + bounds.w * 0.5,
          bounds.y + bounds.h * 0.45,
          bounds.w * 0.8,
        );
        sheen.addColorStop(0, "rgba(255,252,248,0.34)");
        sheen.addColorStop(1, "rgba(0,0,0,0.18)");
        sctx.fillStyle = sheen;
        sctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
      }
    }
  } else {
    // Fallback while texture loads
    const g = sctx.createLinearGradient(bounds.x, bounds.y, bounds.x, bounds.y + bounds.h);
    g.addColorStop(0, shade(color, 0.16));
    g.addColorStop(1, shade(color, -0.18));
    sctx.fillStyle = g;
    sctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
  }

  // Directional room lighting & bottom floor AO
  sctx.globalCompositeOperation = "source-over";
  const topLight = sctx.createRadialGradient(
    bounds.x + bounds.w * 0.5,
    bounds.y + bounds.h * 0.12,
    10,
    bounds.x + bounds.w * 0.5,
    bounds.y + bounds.h * 0.35,
    bounds.w * 0.9,
  );
  topLight.addColorStop(0, "rgba(255,250,242,0.14)");
  topLight.addColorStop(1, "rgba(20,10,25,0.14)");
  sctx.fillStyle = topLight;
  sctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);

  const floorAO = sctx.createLinearGradient(0, bounds.y + bounds.h - 48, 0, bounds.y + bounds.h);
  floorAO.addColorStop(0, "rgba(18,8,22,0)");
  floorAO.addColorStop(1, "rgba(18,8,22,0.28)");
  sctx.fillStyle = floorAO;
  sctx.fillRect(bounds.x, bounds.y + bounds.h - 48, bounds.w, 48);

  sctx.restore();
  ctx.drawImage(sc, 0, 0);

  // 3. 3D architectural frame / rim
  if (frameFinish !== "none") {
    ctx.save();
    tracePath(ctx);
    const fg = ctx.createLinearGradient(bounds.x, bounds.y, bounds.x + bounds.w, bounds.y + bounds.h);
    if (frameFinish === "gold") {
      fg.addColorStop(0, "#F6E4BE");
      fg.addColorStop(0.28, "#C9A46A");
      fg.addColorStop(0.55, "#E9D19E");
      fg.addColorStop(0.8, "#99753E");
      fg.addColorStop(1, "#DFC289");
    } else if (frameFinish === "silver") {
      fg.addColorStop(0, "#FFFFFF");
      fg.addColorStop(0.3, "#BCC4CD");
      fg.addColorStop(0.58, "#EFF2F6");
      fg.addColorStop(0.82, "#87909B");
      fg.addColorStop(1, "#D5DCE3");
    } else {
      fg.addColorStop(0, "#FFFFFF");
      fg.addColorStop(1, "#E5DED6");
    }
    ctx.lineWidth = 8.5;
    ctx.strokeStyle = fg;
    ctx.stroke();

    // Inner bright metallic catchlight
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.save();
    tracePath(ctx);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.stroke();
    ctx.restore();
  }
}

/* ---------- Organic 3D Balloon Cluster Generator ---------- */
interface BalloonItem {
  x: number;
  y: number;
  r: number;
  aspect: number;
  tilt: number;
  ci: number;
  depth: number;
  kind: "matte" | "chrome" | "pearl" | "confetti";
  seed: number;
}

function resolveBalloonKind(finish: BalloonFinish, seed: number, ci: number): BalloonItem["kind"] {
  if (finish === "matte") return "matte";
  if (finish === "chrome") return "chrome";
  if (finish === "pearl") return "pearl";
  if (finish === "mix") {
    return seeded(seed * 13.7) < 0.34 || ci === 1 && seeded(seed * 3.1) < 0.55 ? "chrome" : "matte";
  }
  // confetti mix
  const r = seeded(seed * 17.3);
  if (r < 0.24) return "confetti";
  if (r < 0.48) return "chrome";
  return "matte";
}

function generateBalloons(
  layout: GarlandLayout,
  shape: BackdropShape,
  density: BalloonDensity,
  finish: BalloonFinish,
  colorCount: number,
  gy: number,
): BalloonItem[] {
  const out: BalloonItem[] = [];
  if (layout === "none") return out;
  const dMul = density === "light" ? 0.62 : density === "lush" ? 1.38 : 1;
  let s = 1;

  const add = (x: number, y: number, r: number, depth: number, ciOverride?: number) => {
    s += 1;
    const ci = ciOverride !== undefined ? ciOverride % colorCount : Math.floor(seeded(s * 7.13) * colorCount);
    out.push({
      x,
      y,
      r,
      aspect: 1.05 + seeded(s * 5.3) * 0.1,
      tilt: (seeded(s * 9.7) - 0.5) * 0.45,
      ci,
      depth,
      kind: resolveBalloonKind(finish, s, ci),
      seed: s,
    });
  };

  // Helper: organic volumetric tube along parametric curve
  // Color-blocked clusters along curve (matches real luxury organic balloon installations!)
  let clusterSeedOffset = 0;
  const buildOrganicCurve = (
    sample: (t: number) => { x: number; y: number; thick: number },
    steps: number,
    clustersCount?: number,
  ) => {
    const count = Math.max(12, Math.round(steps * dMul));
    const blocks = clustersCount ?? Math.max(colorCount, Math.min(colorCount * 2, Math.round(steps / 10)));
    const blockOffset = clusterSeedOffset++;
    const clusterColorAt = (t: number, jitterSeed: number) => {
      const jitter = (seeded(jitterSeed) - 0.5) * 0.14;
      const idx = Math.floor(Math.max(0, Math.min(0.999, t + jitter)) * blocks);
      return (idx + blockOffset) % colorCount;
    };
    // Back bulk balloons
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const pt = sample(t);
      const spread = pt.thick;
      const angle = seeded(i * 3.7 + 1) * Math.PI * 2;
      const dist = (0.2 + seeded(i * 5.1) * 0.8) * spread;
      const ci = clusterColorAt(t, i * 11.7 + blockOffset * 3);
      add(pt.x + Math.cos(angle) * dist, pt.y + Math.sin(angle) * dist, (21 + seeded(i * 2.9) * 14) * (0.78 + spread / 78), 0.25 + seeded(i * 1.9) * 0.3, ci);
    }
    // Hero jumbo + front medium balloons
    const heroCount = Math.max(8, Math.round(steps * 0.58 * dMul));
    for (let i = 0; i < heroCount; i++) {
      const t = (i + 0.3) / heroCount;
      const pt = sample(t);
      const isJumbo = seeded(i * 11.3) < 0.34;
      const angle = seeded(i * 6.7 + 9) * Math.PI * 2;
      const dist = seeded(i * 4.3) * pt.thick * 0.68;
      const rad = isJumbo ? 33 + seeded(i * 8.1) * 12 : 19 + seeded(i * 2.3) * 11;
      const ci = clusterColorAt(t, i * 7.9 + blockOffset * 5);
      add(pt.x + Math.cos(angle) * dist, pt.y + Math.sin(angle) * dist, rad, 0.58 + seeded(i * 3.3) * 0.28, ci);
    }
    // 5-inch crevice micro-cluster fillers (the secret of real organic garlands!)
    const microClusters = Math.max(10, Math.round(steps * 0.55 * dMul));
    for (let i = 0; i < microClusters; i++) {
      const t = seeded(i * 14.1);
      const pt = sample(t);
      const cx = pt.x + (seeded(i * 3.9) - 0.5) * pt.thick * 1.45;
      const cy = pt.y + (seeded(i * 8.3) - 0.5) * pt.thick * 1.35;
      const ci = clusterColorAt(t, i * 5.7 + blockOffset * 7);
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + seeded(i + k);
        add(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, 8.5 + seeded(i * 2 + k) * 5.5, 0.85 + k * 0.05, ci);
      }
    }
  };

  // Special signature balloon setups for openRing & hollowCombo!
  if (shape === "openRing") {
    // Lush 360° full circular organic balloon ring framing sheer chiffon curtain!
    const cx = 600;
    const cy = 425;
    const r = 246;
    buildOrganicCurve(t => {
      const a = t * Math.PI * 2 - Math.PI / 2;
      // Slightly fuller base pooling onto the floor just like real open balloon rings
      const baseBoost = Math.sin(a) > 0.35 ? 18 : 0;
      return {
        x: cx + Math.cos(a) * r,
        y: Math.min(gy - 18, cy + Math.sin(a) * r),
        thick: 38 + baseBoost + Math.cos(a * 3) * 6,
      };
    }, 68, Math.max(4, colorCount * 2));
    return out.sort((a, b) => a.depth - b.depth);
  }

  if (shape === "hollowCombo" && (layout === "full" || layout === "half")) {
    // Left flank + sweeping crown across main backdrop + stacked color-blocked balloons INSIDE the right hollow arch!
    buildOrganicCurve(t => ({
      x: 248 + Math.sin(t * Math.PI) * -10,
      y: gy - 55 - t * (gy - 275),
      thick: 28 + t * 10,
    }), 20, Math.max(3, colorCount));
    buildOrganicCurve(t => ({
      x: 280 + t * 440,
      y: 158 - Math.sin(t * Math.PI) * 24,
      thick: 38 + Math.sin(t * Math.PI) * 14,
    }), 28, Math.max(3, colorCount));
    // Lush stacked color-blocked balloons nestled cleanly INSIDE the right hollow arch cutout!
    buildOrganicCurve(t => ({
      x: 778 + Math.sin(t * Math.PI * 2.5) * 32,
      y: 288 + t * (gy - 335),
      thick: 52 + Math.sin(t * Math.PI) * 12,
    }), 34, Math.max(3, colorCount));
    return out.sort((a, b) => a.depth - b.depth);
  }

  if (layout === "full") {
    const isSquareLike =
      shape === "squareFrame" || shape === "panel" || shape === "multiRect" || shape === "layeredMulti";

    if (isSquareLike) {
      // Rectangular Π-shaped organic garland hugging vertical pillars & straight top beam!
      const leftX = shape === "multiRect" ? 202 : shape === "layeredMulti" ? 256 : 312;
      const rightX = shape === "multiRect" ? 998 : shape === "layeredMulti" ? 948 : 888;
      const topY = shape === "multiRect" ? 150 : 156;
      const leftDrop = gy - 155;
      const rightDrop = gy - 235;

      // Left pillar climb
      buildOrganicCurve(t => ({
        x: leftX + Math.sin(t * Math.PI) * -10,
        y: leftDrop - t * (leftDrop - topY),
        thick: 30 + t * 16,
      }), 22);
      // Straight top horizontal beam with lush organic wave
      buildOrganicCurve(t => ({
        x: leftX + t * (rightX - leftX),
        y: topY + Math.sin(t * Math.PI * 2) * 8 - Math.sin(t * Math.PI) * 10,
        thick: 36 + Math.sin(t * Math.PI) * 14 + (t < 0.3 || t > 0.7 ? 10 : 0),
      }), 32);
      // Right pillar cascade
      buildOrganicCurve(t => ({
        x: rightX + Math.sin(t * Math.PI) * 10,
        y: topY + t * (rightDrop - topY),
        thick: 34 - t * 10,
      }), 18);
      // Bottom-right floor counter-cluster
      buildOrganicCurve(t => ({
        x: rightX - 24 + t * 52,
        y: gy - 98 + t * 84,
        thick: 24 + t * 14,
      }), 10);
    } else if (shape === "hexagon") {
      // Follow upper hexagonal facets gracefully
      const cx = 600;
      const cy = 425;
      const r = 270;
      const verts = [3, 4, 5, 0].map(i => {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
      });
      for (let seg = 0; seg < verts.length - 1; seg++) {
        const p0 = verts[seg];
        const p1 = verts[seg + 1];
        buildOrganicCurve(t => ({
          x: p0.x + (p1.x - p0.x) * t,
          y: Math.min(gy - 16, p0.y + (p1.y - p0.y) * t),
          thick: 30 + (seg === 1 ? 14 : 6),
        }), 18);
      }
      buildOrganicCurve(t => ({
        x: 842 + t * 44,
        y: gy - 102 + t * 88,
        thick: 22 + t * 14,
      }), 10);
    } else {
      const cx = shape === "doubleArch" ? 595 : 600;
      const rx = shape === "tripleArch" ? 335 : 258;
      const ry = shape === "tripleArch" ? 245 : 228;
      const cy = 382;
      buildOrganicCurve(t => {
        // Sweep from bottom-left floor up over arch crown down right flank
        const angle = Math.PI * 1.18 - t * Math.PI * 1.24;
        const x = cx + Math.cos(angle) * rx;
        const y = Math.min(gy - 14, cy - Math.sin(angle) * ry);
        // Organic asymmetry: thicker on upper-left shoulder & bottom-left pool
        const thick = 34 + Math.sin(t * Math.PI) * 18 + (t < 0.35 ? 14 : 0);
        return { x, y, thick };
      }, 52);

      // Subtle right floor counter-cluster
      buildOrganicCurve(t => ({
        x: cx + rx - 15 + t * 48,
        y: gy - 115 + t * 102,
        thick: 24 + t * 16,
      }), 12);
    }
  } else if (layout === "half") {
    const isSquareLike =
      shape === "squareFrame" || shape === "panel" || shape === "multiRect" || shape === "layeredMulti";
    if (isSquareLike) {
      const leftX = shape === "multiRect" ? 202 : shape === "layeredMulti" ? 256 : 312;
      const topY = shape === "multiRect" ? 150 : 156;
      buildOrganicCurve(t => ({
        x: leftX,
        y: gy - 60 - t * (gy - 60 - topY),
        thick: 32 + t * 14,
      }), 22);
      buildOrganicCurve(t => ({
        x: leftX + t * 380,
        y: topY + Math.sin(t * Math.PI) * -8,
        thick: 38 - t * 14,
      }), 20);
    } else {
      // Modern editorial diagonal sweep on left + upper arch crown
      buildOrganicCurve(t => {
        const angle = Math.PI * 1.15 - t * Math.PI * 0.72;
        const x = 575 + Math.cos(angle) * 255;
        const y = Math.min(gy - 14, 385 - Math.sin(angle) * 228);
        const thick = 32 + Math.sin(t * Math.PI) * 22 + (1 - t) * 12;
        return { x, y, thick };
      }, 38);
    }
    // Floor cluster pooling bottom-left
    buildOrganicCurve(t => ({
      x: 295 + t * 115,
      y: gy - 26 + Math.sin(t * Math.PI) * -18,
      thick: 26 + (1 - t) * 12,
    }), 10);
  } else if (layout === "ring") {
    const cx = 600;
    const cy = 415;
    const r = 258;
    buildOrganicCurve(t => {
      const angle = Math.PI * 1.32 - t * Math.PI * 1.48;
      return {
        x: cx + Math.cos(angle) * r,
        y: Math.min(gy - 14, cy - Math.sin(angle) * r),
        thick: 30 + Math.sin(t * Math.PI) * 18,
      };
    }, 54);
  } else if (layout === "columns") {
    // Left column
    buildOrganicCurve(t => ({
      x: 318 + Math.sin(t * Math.PI * 2) * 12,
      y: gy - 18 - t * (gy - 220),
      thick: 36 - t * 10,
    }), 24);
    // Right column
    buildOrganicCurve(t => ({
      x: 882 - Math.sin(t * Math.PI * 2) * 12,
      y: gy - 18 - t * (gy - 220),
      thick: 36 - t * 10,
    }), 24);
    // Top arch bridge
    buildOrganicCurve(t => {
      const a = Math.PI * (1 - t);
      return {
        x: 600 + Math.cos(a) * 282,
        y: 235 - Math.sin(a) * 108,
        thick: 28 + Math.sin(a) * 12,
      };
    }, 24);
  } else if (layout === "wall") {
    const rows = density === "light" ? 7 : density === "lush" ? 10 : 8;
    const cols = density === "light" ? 10 : density === "lush" ? 14 : 12;
    const x0 = 328;
    const x1 = 872;
    const y0 = 174;
    const y1 = gy - 20;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tx = c / (cols - 1);
        const ty = r / (rows - 1);
        const x = x0 + tx * (x1 - x0) + (r % 2 ? 18 : 0) + (seeded(r * 17 + c) - 0.5) * 18;
        const y = y0 + ty * (y1 - y0) + (seeded(r * 11 + c * 5) - 0.5) * 16;
        const rad = 22 + seeded(r * 9 + c * 3) * 16;
        add(x, y, rad, 0.35 + ty * 0.45 + seeded(r + c) * 0.2);
      }
    }
    // Filler micro clusters for realistic lush wall
    for (let i = 0; i < Math.round(35 * dMul); i++) {
      add(
        x0 + seeded(i * 4.7) * (x1 - x0),
        y0 + seeded(i * 9.3) * (y1 - y0),
        10 + seeded(i * 2.1) * 7,
        0.92,
      );
    }
  } else if (layout === "floor") {
    buildOrganicCurve(t => ({
      x: 245 + t * 185,
      y: gy - 18 - Math.sin(t * Math.PI) * 34,
      thick: 28 + Math.sin(t * Math.PI) * 14,
    }), 18);
    buildOrganicCurve(t => ({
      x: 770 + t * 185,
      y: gy - 18 - Math.sin(t * Math.PI) * 34,
      thick: 28 + Math.sin(t * Math.PI) * 14,
    }), 18);
  }

  return out.sort((a, b) => a.depth - b.depth);
}

/* ---------- Physically-inspired 3D Balloon Painter ---------- */
function traceBalloonShape(ctx: CanvasRenderingContext2D, r: number, aspect: number) {
  const rx = r;
  const ry = r * aspect;
  // Subtle natural organic teardrop-sphere (slightly fuller crown, gently rounded neck)
  ctx.beginPath();
  ctx.moveTo(0, -ry);
  ctx.bezierCurveTo(rx * 0.72, -ry, rx * 1.04, -ry * 0.48, rx * 0.98, ry * 0.06);
  ctx.bezierCurveTo(rx * 0.92, ry * 0.62, rx * 0.48, ry * 1.02, 0, ry);
  ctx.bezierCurveTo(-rx * 0.48, ry * 1.02, -rx * 0.92, ry * 0.62, -rx * 0.98, ry * 0.06);
  ctx.bezierCurveTo(-rx * 1.04, -ry * 0.48, -rx * 0.72, -ry, 0, -ry);
  ctx.closePath();
}

function drawRealisticBalloon(
  ctx: CanvasRenderingContext2D,
  b: BalloonItem,
  color: string,
  accentColor: string,
  showKnot = false,
) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.tilt);

  const r = b.r;
  const ry = r * b.aspect;

  // 1. Inter-balloon Ambient Occlusion contact shadow behind balloon
  const ao = ctx.createRadialGradient(r * 0.14, ry * 0.22, r * 0.2, r * 0.14, ry * 0.22, r * 1.28);
  ao.addColorStop(0, "rgba(22, 10, 26, 0.34)");
  ao.addColorStop(0.68, "rgba(22, 10, 26, 0.15)");
  ao.addColorStop(1, "rgba(22, 10, 26, 0)");
  ctx.fillStyle = ao;
  ctx.beginPath();
  ctx.arc(r * 0.14, ry * 0.22, r * 1.28, 0, Math.PI * 2);
  ctx.fill();

  if (b.kind === "confetti") {
    // Crystal-clear translucent latex sphere + metallic confetti inside!
    traceBalloonShape(ctx, r, b.aspect);
    const glass = ctx.createRadialGradient(-r * 0.3, -ry * 0.32, r * 0.05, 0, 0, ry * 1.06);
    glass.addColorStop(0, "rgba(255,255,255,0.46)");
    glass.addColorStop(0.45, "rgba(255,255,255,0.10)");
    glass.addColorStop(0.8, "rgba(235,230,245,0.22)");
    glass.addColorStop(1, "rgba(255,255,255,0.52)");
    ctx.fillStyle = glass;
    ctx.fill();

    // Confetti flakes inside lower curved interior
    ctx.save();
    traceBalloonShape(ctx, r * 0.94, b.aspect);
    ctx.clip();
    const flakeCount = Math.max(9, Math.round(r * 0.55));
    for (let k = 0; k < flakeCount; k++) {
      const a = seeded(b.seed * 7 + k * 3.1) * Math.PI * 2;
      const d = Math.sqrt(seeded(b.seed * 11 + k * 5.3)) * r * 0.78;
      const fx = Math.cos(a) * d;
      const fy = Math.sin(a) * d * 0.85 + ry * 0.15;
      ctx.fillStyle = k % 3 === 0 ? "#F5D993" : k % 3 === 1 ? "#C9A46A" : rgba(accentColor, 0.9);
      ctx.beginPath();
      ctx.ellipse(fx, fy, 1.8 + seeded(k + b.seed) * 2.2, 1.2 + seeded(k * 2) * 1.6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Crisp specular curved studio window reflection
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -ry * 0.36, r * 0.22, ry * 0.12, -0.58, 0, Math.PI * 2);
    ctx.fill();

    traceBalloonShape(ctx, r, b.aspect);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  } else {
    traceBalloonShape(ctx, r, b.aspect);

    // 2. Physically-inspired 3D sphere shading per finish
    const grad = ctx.createRadialGradient(-r * 0.32, -ry * 0.34, r * 0.04, r * 0.04, ry * 0.06, ry * 1.12);
    if (b.kind === "chrome") {
      grad.addColorStop(0, shade(color, 0.76));
      grad.addColorStop(0.22, shade(color, 0.35));
      grad.addColorStop(0.54, color);
      grad.addColorStop(0.78, shade(color, -0.44));
      grad.addColorStop(0.94, shade(color, -0.22)); // Metallic environment bounce rim!
      grad.addColorStop(1, shade(color, -0.48));
    } else if (b.kind === "pearl") {
      grad.addColorStop(0, shade(color, 0.72));
      grad.addColorStop(0.32, shade(color, 0.34));
      grad.addColorStop(0.68, color);
      grad.addColorStop(0.92, shade(color, -0.2));
      grad.addColorStop(1, shade(color, -0.1));
    } else {
      // Matte velvet latex
      grad.addColorStop(0, shade(color, 0.32));
      grad.addColorStop(0.38, shade(color, 0.08));
      grad.addColorStop(0.74, shade(color, -0.14));
      grad.addColorStop(0.94, shade(color, -0.32));
      grad.addColorStop(1, shade(color, -0.26));
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // 3. Soft ambient bounce light on lower-right edge (crucial for real photography!)
    ctx.save();
    traceBalloonShape(ctx, r, b.aspect);
    ctx.clip();
    const bounce = ctx.createRadialGradient(r * 0.48, ry * 0.52, r * 0.05, r * 0.42, ry * 0.46, r * 0.72);
    bounce.addColorStop(0, "rgba(255, 245, 232, 0.24)");
    bounce.addColorStop(1, "rgba(255, 245, 232, 0)");
    ctx.fillStyle = bounce;
    ctx.fillRect(-r, -ry, r * 2, ry * 2);

    // 4. Studio softbox specular reflection tailored to material finish
    if (b.kind === "chrome") {
      // Sharp crisp curved specular reflection + micro catchlight
      const spec = ctx.createRadialGradient(-r * 0.34, -ry * 0.36, 0, -r * 0.34, -ry * 0.36, r * 0.44);
      spec.addColorStop(0, "rgba(255,255,255,0.92)");
      spec.addColorStop(0.35, "rgba(255,255,255,0.42)");
      spec.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = spec;
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -ry * 0.36, r * 0.32, ry * 0.2, -0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.ellipse(-r * 0.36, -ry * 0.38, r * 0.13, ry * 0.075, -0.62, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.kind === "pearl") {
      const spec = ctx.createRadialGradient(-r * 0.3, -ry * 0.32, 0, -r * 0.3, -ry * 0.32, r * 0.56);
      spec.addColorStop(0, "rgba(255,252,255,0.62)");
      spec.addColorStop(0.55, "rgba(255,244,250,0.22)");
      spec.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = spec;
      ctx.beginPath();
      ctx.ellipse(-r * 0.3, -ry * 0.32, r * 0.42, ry * 0.3, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Matte diffused broad window highlight
      const spec = ctx.createRadialGradient(-r * 0.3, -ry * 0.32, 0, -r * 0.3, -ry * 0.32, r * 0.58);
      spec.addColorStop(0, "rgba(255,252,248,0.28)");
      spec.addColorStop(0.6, "rgba(255,252,248,0.08)");
      spec.addColorStop(1, "rgba(255,252,248,0)");
      ctx.fillStyle = spec;
      ctx.beginPath();
      ctx.ellipse(-r * 0.28, -ry * 0.32, r * 0.45, ry * 0.32, -0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (showKnot) {
      ctx.fillStyle = shade(color, -0.28);
      ctx.beginPath();
      ctx.moveTo(-3.5, ry * 0.96);
      ctx.lineTo(3.5, ry * 0.96);
      ctx.lineTo(0, ry + 6);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

/* ---------- 3D Metallic Explosion Star Foil Balloon ---------- */
/* ---------- Boho Dried Palm Spear Fan (tucked behind balloons like real Hello Baby work!) ---------- */
function drawPalmSpear(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Slim natural stem
  ctx.strokeStyle = "#A9895E";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, -len * 0.45);
  ctx.stroke();

  // Pleated dried fan silhouette
  const rays = 15;
  const spread = 1.05;
  for (let i = 0; i < rays; i++) {
    const u0 = -spread / 2 + (i / rays) * spread;
    const u1 = -spread / 2 + ((i + 1) / rays) * spread;
    const um = (u0 + u1) / 2;
    const edgeScale = 0.72 + Math.cos(um * 1.4) * 0.28;
    const r0 = len * edgeScale;
    const r1 = len * (0.72 + Math.cos(u1 * 1.4) * 0.28);
    ctx.fillStyle = i % 2 === 0 ? "#D8BF98" : "#BA9B6E";
    ctx.beginPath();
    ctx.moveTo(0, -len * 0.12);
    ctx.lineTo(Math.sin(u0) * r0, -Math.cos(u0) * r0);
    ctx.lineTo(Math.sin(u1) * r1, -Math.cos(u1) * r1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/* ---------- Dainty 3D Metallic Gold Butterfly (perched on hero balloons!) ---------- */
function drawGoldButterfly(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rot: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.shadowColor = "rgba(24, 12, 8, 0.35)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 3;

  const drawWing = (sign: number) => {
    const g = ctx.createLinearGradient(0, -size, sign * size, size * 0.8);
    g.addColorStop(0, "#FFF2BE");
    g.addColorStop(0.45, "#DFB85B");
    g.addColorStop(1, "#A67C28");
    ctx.fillStyle = g;
    // Upper forewing
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(sign * size * 0.45, -size * 1.15, sign * size * 1.28, -size * 0.72, sign * size * 0.92, 0.08 * size);
    ctx.bezierCurveTo(sign * size * 0.65, size * 0.25, sign * size * 0.22, size * 0.14, 0, 0.05 * size);
    ctx.closePath();
    ctx.fill();
    // Lower hindwing
    ctx.beginPath();
    ctx.moveTo(0, 0.06 * size);
    ctx.bezierCurveTo(sign * size * 0.82, size * 0.15, sign * size * 0.85, size * 0.98, sign * size * 0.25, size * 0.85);
    ctx.bezierCurveTo(sign * size * 0.08, size * 0.72, sign * size * 0.04, size * 0.35, 0, 0.12 * size);
    ctx.closePath();
    ctx.fill();
  };
  drawWing(-1);
  drawWing(1);

  // Delicate dark-gold body crease
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#7D5817";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.32);
  ctx.lineTo(0, size * 0.52);
  ctx.stroke();
  ctx.restore();
}

function drawFoilStarburst(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, tint: string) {
  const spikes = 10;
  ctx.save();
  ctx.translate(cx, cy);

  // Soft shadow behind starburst
  ctx.shadowColor = "rgba(18, 8, 22, 0.32)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;

  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * Math.PI * 2 - Math.PI / 2;
    const len = radius * (i % 2 === 0 ? 1 : 0.78);
    ctx.save();
    ctx.rotate(a);

    // Left bright facet of cone spike
    const lg = ctx.createLinearGradient(0, -len, 0, 0);
    lg.addColorStop(0, shade(tint, 0.75));
    lg.addColorStop(0.45, shade(tint, 0.25));
    lg.addColorStop(1, shade(tint, -0.28));
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(-radius * 0.16, -radius * 0.12);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    // Right deeper metallic facet of cone spike
    const rg = ctx.createLinearGradient(0, -len, 0, 0);
    rg.addColorStop(0, shade(tint, 0.3));
    rg.addColorStop(0.55, shade(tint, -0.22));
    rg.addColorStop(1, shade(tint, -0.52));
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(radius * 0.16, -radius * 0.12);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Center specular glint
  ctx.shadowBlur = 0;
  const centerGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.32);
  centerGlow.addColorStop(0, "rgba(255,255,255,0.95)");
  centerGlow.addColorStop(0.45, rgba(tint, 0.5));
  centerGlow.addColorStop(1, rgba(tint, 0));
  ctx.fillStyle = centerGlow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ---------- 3D Light-Up Marquee Number ---------- */
function drawMarqueeNumber(ctx: CanvasRenderingContext2D, text: string, cx: number, bottomY: number) {
  const clean = text.trim().slice(0, 4);
  if (!clean) return;

  ctx.save();
  const fontSize = clean.length === 1 ? 215 : clean.length === 2 ? 175 : 125;
  ctx.font = `900 ${fontSize}px "Tajawal", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";

  // Floor contact shadow
  const m = ctx.measureText(clean);
  const w = Math.max(90, m.width + 26);
  const shadow = ctx.createRadialGradient(cx, bottomY + 4, 8, cx, bottomY + 4, w * 0.65);
  shadow.addColorStop(0, "rgba(18, 9, 24, 0.45)");
  shadow.addColorStop(1, "rgba(18, 9, 24, 0)");
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(cx, bottomY + 4, w * 0.65, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm ambient light pool on floor
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const pool = ctx.createRadialGradient(cx, bottomY - 55, 10, cx, bottomY - 55, w * 0.9);
  pool.addColorStop(0, "rgba(255, 224, 155, 0.35)");
  pool.addColorStop(1, "rgba(255, 224, 155, 0)");
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.arc(cx, bottomY - 55, w * 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3D wooden white extruded sides
  for (let d = 14; d >= 1; d--) {
    ctx.fillStyle = d > 9 ? "#D8CFC4" : "#EAE4DC";
    ctx.fillText(clean, cx + d * 0.7, bottomY - d * 0.25);
  }

  // Front crisp matte-white marquee face with recessed bevel stroke
  ctx.fillStyle = "#FCFBF9";
  ctx.fillText(clean, cx, bottomY);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#E6DFD6";
  ctx.strokeText(clean, cx, bottomY);

  // Sample filled text mask offscreen to place warm glowing incandescent bulbs right inside the number strokes!
  const maskW = Math.min(420, Math.ceil(w + 40));
  const maskH = Math.ceil(fontSize + 40);
  const mc = document.createElement("canvas");
  mc.width = maskW;
  mc.height = maskH;
  const mctx = mc.getContext("2d");
  if (mctx) {
    mctx.font = ctx.font;
    mctx.textAlign = "center";
    mctx.textBaseline = "bottom";
    mctx.fillStyle = "#fff";
    mctx.fillText(clean, maskW / 2, maskH - 12);
    const data = mctx.getImageData(0, 0, maskW, maskH).data;
    const step = clean.length === 1 ? 25 : clean.length === 2 ? 22 : 18;
    const ox = cx - maskW / 2;
    const oy = bottomY - (maskH - 12);

    ctx.save();
    for (let py = 14; py < maskH - 14; py += step) {
      for (let px = 14; px < maskW - 14; px += step) {
        const aCenter = data[(py * maskW + px) * 4 + 3];
        // Ensure bulb sits comfortably inside the stroke thickness
        const aL = data[(py * maskW + Math.max(0, px - 6)) * 4 + 3];
        const aR = data[(py * maskW + Math.min(maskW - 1, px + 6)) * 4 + 3];
        const aU = data[(Math.max(0, py - 6) * maskW + px) * 4 + 3];
        const aD = data[(Math.min(maskH - 1, py + 6) * maskW + px) * 4 + 3];
        if (aCenter > 200 && aL > 140 && aR > 140 && aU > 140 && aD > 140) {
          const bx = ox + px;
          const by = oy + py;
          // Golden halo
          const hg = ctx.createRadialGradient(bx, by, 1, bx, by, 18);
          hg.addColorStop(0, "rgba(255, 240, 195, 0.92)");
          hg.addColorStop(0.4, "rgba(255, 210, 125, 0.42)");
          hg.addColorStop(1, "rgba(255, 200, 100, 0)");
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(bx, by, 18, 0, Math.PI * 2);
          ctx.fill();

          // Bulb glass core
          ctx.fillStyle = "#FFFDF5";
          ctx.beginPath();
          ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(201,164,106,0.45)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

/* ---------- Helper: grounded PNG prop with realistic floor shadow ---------- */
function drawGroundedProp(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  bottomY: number,
  targetW: number,
  opts?: { shadowW?: number; shadowH?: number; shadowAlpha?: number; flipX?: boolean; rot?: number; eveningDim?: boolean },
) {
  if (!img) return null;
  const targetH = (img.height / img.width) * targetW;
  const x = cx - targetW / 2;
  const y = bottomY - targetH;

  // Dual-layer realistic contact shadow (tight dark core + wide soft penumbra)
  if ((opts?.shadowAlpha ?? 0.42) > 0) {
    const sw = opts?.shadowW ?? targetW * 0.48;
    const sh = opts?.shadowH ?? Math.max(12, targetW * 0.065);
    const alpha = opts?.shadowAlpha ?? 0.42;

    const wide = ctx.createRadialGradient(cx, bottomY - 4, sw * 0.15, cx, bottomY - 4, sw * 1.18);
    wide.addColorStop(0, `rgba(18, 8, 22, ${alpha * 0.55})`);
    wide.addColorStop(1, "rgba(18, 8, 22, 0)");
    ctx.fillStyle = wide;
    ctx.beginPath();
    ctx.ellipse(cx, bottomY - 4, sw * 1.18, sh * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const core = ctx.createRadialGradient(cx, bottomY - 5, sw * 0.05, cx, bottomY - 5, sw * 0.85);
    core.addColorStop(0, `rgba(14, 6, 18, ${alpha})`);
    core.addColorStop(1, "rgba(14, 6, 18, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(cx, bottomY - 5, sw * 0.85, sh * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(cx, y + targetH / 2);
  if (opts?.rot) ctx.rotate(opts.rot);
  if (opts?.flipX) ctx.scale(-1, 1);
  if (opts?.eveningDim) {
    ctx.filter = "brightness(0.88) contrast(1.04) saturate(0.95)";
  }
  ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH);
  ctx.restore();

  return { x, y, w: targetW, h: targetH };
}

/* ---------- Main Canvas Render Pipeline ---------- */
function renderScene(
  ctx: CanvasRenderingContext2D,
  state: StudioState,
  colors: string[],
  styleId: string,
) {
  const c = colors.length ? colors : ["#6B3F6F", "#C9A46A", "#EFE4F1"];
  const c1 = c[0];
  const c2 = c[1] ?? shade(c1, 0.35);
  const c3 = c[2] ?? shade(c1, 0.62);
  const c4 = c[3] ?? c2;
  const venue = venues.find(v => v.id === state.venue) ?? venues[0];
  const gy = Math.round(H * venue.groundY);
  const eveningDim = state.eveningMood || venue.dark;

  ctx.clearRect(0, 0, W, H);

  /* 1. REAL PHOTOGRAPHIC VENUE BACKGROUND */
  const venueImg = getCached(venue.img);
  if (venueImg) {
    ctx.save();
    if (state.eveningMood && !venue.dark) {
      ctx.filter = "brightness(0.62) contrast(1.12) saturate(0.9)";
    }
    ctx.drawImage(venueImg, 0, 0, W, H);
    ctx.restore();
  } else {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#EFE9E2");
    bg.addColorStop(0.78, "#E3D9CE");
    bg.addColorStop(1, "#D2C4B5");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
  }

  /* 2. ROOM UPLIGHTS & THEATRICAL COLORED BEAMS (behind backdrop) */
  if (state.hasUplights) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const spots = [
      { x: 250, y: gy - 110, r: 320, col: "#FFE5B8", a: eveningDim ? 0.38 : 0.2 },
      { x: 950, y: gy - 110, r: 320, col: "#FFE5B8", a: eveningDim ? 0.38 : 0.2 },
      { x: 600, y: 240, r: 380, col: "#FFF0D6", a: eveningDim ? 0.22 : 0.14 },
    ];
    for (const sp of spots) {
      const g = ctx.createRadialGradient(sp.x, sp.y, 12, sp.x, sp.y, sp.r);
      g.addColorStop(0, rgba(sp.col, sp.a));
      g.addColorStop(1, rgba(sp.col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (state.hasColoredLights) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const beams = [
      { pts: [40, gy + 10, 220, gy + 10, 440, 40, 140, 40], col: c1 },
      { pts: [1160, gy + 10, 980, gy + 10, 760, 40, 1060, 40], col: c4 },
    ];
    for (const bm of beams) {
      const g = ctx.createLinearGradient(0, gy, 0, 40);
      g.addColorStop(0, rgba(bm.col, eveningDim ? 0.48 : 0.28));
      g.addColorStop(1, rgba(bm.col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bm.pts[0], bm.pts[1]);
      ctx.lineTo(bm.pts[2], bm.pts[3]);
      ctx.lineTo(bm.pts[4], bm.pts[5]);
      ctx.lineTo(bm.pts[6], bm.pts[7]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /* 3. FAIRY STRING LIGHTS (warm catenary arcs across upper venue) */
  if (state.hasStringLights) {
    ctx.save();
    const strands = [
      { x1: 20, y1: 68, cx: 600, cy: 190, x2: 1180, y2: 68, n: 22 },
      { x1: 70, y1: 145, cx: 600, cy: 255, x2: 1130, y2: 145, n: 18 },
    ];
    for (const st of strands) {
      ctx.strokeStyle = eveningDim ? "rgba(255,235,195,0.28)" : "rgba(75,58,42,0.38)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(st.x1, st.y1);
      ctx.quadraticCurveTo(st.cx, st.cy, st.x2, st.y2);
      ctx.stroke();

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 1; i < st.n; i++) {
        const t = i / st.n;
        const bx = (1 - t) * (1 - t) * st.x1 + 2 * (1 - t) * t * st.cx + t * t * st.x2;
        const by = (1 - t) * (1 - t) * st.y1 + 2 * (1 - t) * t * st.cy + t * t * st.y2 + 6;
        const glowR = eveningDim ? 22 : 14;
        const hg = ctx.createRadialGradient(bx, by, 0, bx, by, glowR);
        hg.addColorStop(0, "rgba(255, 245, 210, 0.95)");
        hg.addColorStop(0.35, "rgba(255, 216, 138, 0.45)");
        hg.addColorStop(1, "rgba(255, 200, 100, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(bx, by, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FFFDF4";
        ctx.beginPath();
        ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  /* 4. FLOOR RUG / AISLE RUNNER */
  if (state.rug !== "none") {
    ctx.save();
    if (state.rug === "glossy") {
      // Sleek reflective white acrylic aisle runner
      ctx.beginPath();
      ctx.moveTo(270, gy - 8);
      ctx.lineTo(930, gy - 8);
      ctx.lineTo(1060, H);
      ctx.lineTo(140, H);
      ctx.closePath();
      const rg = ctx.createLinearGradient(0, gy - 8, 0, H);
      rg.addColorStop(0, "rgba(255,253,250,0.88)");
      rg.addColorStop(0.55, "rgba(246,242,248,0.92)");
      rg.addColorStop(1, "rgba(232,226,236,0.95)");
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.strokeStyle = "rgba(201,164,106,0.75)";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Glossy diagonal sheen
      ctx.clip();
      const sheen = ctx.createLinearGradient(250, gy, 950, H);
      sheen.addColorStop(0, "rgba(255,255,255,0)");
      sheen.addColorStop(0.45, "rgba(255,255,255,0.45)");
      sheen.addColorStop(0.6, "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(140, gy - 10, 920, H - gy + 10);
    } else if (state.rug === "velvet") {
      ctx.beginPath();
      ctx.ellipse(600, gy + 56, 445, 76, 0, 0, Math.PI * 2);
      ctx.closePath();
      const vGrad = ctx.createRadialGradient(600, gy + 45, 40, 600, gy + 56, 445);
      vGrad.addColorStop(0, shade(c1, 0.14, 0.92));
      vGrad.addColorStop(1, shade(c1, -0.22, 0.95));
      ctx.fillStyle = vGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(201,164,106,0.55)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else if (state.rug === "jute") {
      ctx.beginPath();
      ctx.ellipse(600, gy + 58, 430, 74, 0, 0, Math.PI * 2);
      const jg = ctx.createRadialGradient(600, gy + 55, 20, 600, gy + 58, 430);
      jg.addColorStop(0, "#DEC6A4");
      jg.addColorStop(0.7, "#C7A77F");
      jg.addColorStop(1, "#AE8D64");
      ctx.fillStyle = jg;
      ctx.fill();
      ctx.strokeStyle = "rgba(120, 88, 52, 0.32)";
      ctx.lineWidth = 1.6;
      for (let k = 1; k <= 7; k++) {
        ctx.beginPath();
        ctx.ellipse(600, gy + 58, (430 * k) / 7, (74 * k) / 7, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* 5. REALISTIC MARBLE FLOOR REFLECTION OF BACKDROP */
  if (venue.reflective > 0.1 && state.backdropShape !== "none" && state.rug === "none") {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, gy, W, H - gy);
    ctx.clip();
    const refGrad = ctx.createLinearGradient(0, gy, 0, H);
    refGrad.addColorStop(0, rgba(c1, venue.reflective * 0.55));
    refGrad.addColorStop(0.55, rgba(c2, venue.reflective * 0.2));
    refGrad.addColorStop(1, rgba(c1, 0));
    ctx.fillStyle = refGrad;
    ctx.fillRect(300, gy, 600, H - gy);
    ctx.restore();
  }

  /* 6. BACKDROP STRUCTURE WITH REAL PHOTOGRAPHIC MATERIALS */
  // Floor ambient shadow line under backdrop
  if (state.backdropShape !== "none") {
    const baseShadow = ctx.createRadialGradient(600, gy + 4, 40, 600, gy + 4, 380);
    baseShadow.addColorStop(0, "rgba(16, 8, 22, 0.42)");
    baseShadow.addColorStop(1, "rgba(16, 8, 22, 0)");
    ctx.fillStyle = baseShadow;
    ctx.beginPath();
    ctx.ellipse(600, gy + 4, 380, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const shape = state.backdropShape;
  if (shape === "arch") {
    drawTexturedPanel(
      ctx,
      c2d => traceArchPath(c2d, 600, 148, 480, gy),
      { x: 360, y: 148, w: 480, h: gy - 148 },
      state.backdropMaterial,
      c1,
      state.frameFinish,
    );
  } else if (shape === "doubleArch") {
    // Tall back arch (right) with secondary material & c3/c2
    drawTexturedPanel(
      ctx,
      c2d => traceArchPath(c2d, 698, 128, 360, gy),
      { x: 518, y: 128, w: 360, h: gy - 128 },
      state.secondaryMaterial,
      c3,
      state.frameFinish,
    );
    // Primary main arch (left-center, overlapping in front!)
    drawTexturedPanel(
      ctx,
      c2d => traceArchPath(c2d, 540, 174, 430, gy),
      { x: 325, y: 174, w: 430, h: gy - 174 },
      state.backdropMaterial,
      c1,
      state.frameFinish,
    );
  } else if (shape === "tripleArch") {
    drawTexturedPanel(
      ctx,
      c2d => traceArchPath(c2d, 342, 208, 240, gy),
      { x: 222, y: 208, w: 240, h: gy - 208 },
      state.secondaryMaterial,
      c3,
      state.frameFinish,
    );
    drawTexturedPanel(
      ctx,
      c2d => traceArchPath(c2d, 858, 208, 240, gy),
      { x: 738, y: 208, w: 240, h: gy - 208 },
      state.secondaryMaterial,
      c3,
      state.frameFinish,
    );
    drawTexturedPanel(
      ctx,
      c2d => traceArchPath(c2d, 600, 132, 410, gy),
      { x: 395, y: 132, w: 410, h: gy - 132 },
      state.backdropMaterial,
      c1,
      state.frameFinish,
    );
  } else if (shape === "panel") {
    drawTexturedPanel(
      ctx,
      c2d => tracePanelPath(c2d, 310, 152, 580, gy - 152, 12),
      { x: 310, y: 152, w: 580, h: gy - 152 },
      state.backdropMaterial,
      c1,
      state.frameFinish,
    );
  } else if (shape === "squareFrame") {
    // Signature Land of Balloons Square Wedding/Engagement Gate Frame with sheer drape & vertical fairy-light curtain!
    const fx = 310;
    const fy = 152;
    const fw = 580;
    const fh = gy - fy;
    drawTexturedPanel(
      ctx,
      c2d => tracePanelPath(c2d, fx, fy, fw, fh, 6),
      { x: fx, y: fy, w: fw, h: fh },
      state.backdropMaterial,
      state.backdropMaterial === "chiffon" ? shade(c3, 0.45) : c1,
      "none",
    );
    // Vertical glowing curtain fairy lights across the inner square frame
    drawCurtainLights(ctx, fx + 24, fy + 10, fw - 48, fh - 12, eveningDim);
    // Graceful tied sheer chiffon curtains framing left & right pillars
    drawSideCurtainDrape(ctx, fx + 8, fy + 8, gy - 2, 108, "left", c3);
    drawSideCurtainDrape(ctx, fx + fw - 8, fy + 8, gy - 2, 108, "right", c3);

    // Architectural square wood/metallic outer gate frame (top beam + left & right pillars)
    ctx.save();
    const beamW = 16;
    const frameCol =
      state.frameFinish === "silver"
        ? "#D4DCE4"
        : state.frameFinish === "white"
          ? "#F8F4EE"
          : state.frameFinish === "none"
            ? "#E6DCCE"
            : "#C9A46A";
    const fg = ctx.createLinearGradient(fx, fy, fx + fw, gy);
    fg.addColorStop(0, shade(frameCol, 0.35));
    fg.addColorStop(0.5, frameCol);
    fg.addColorStop(1, shade(frameCol, -0.25));
    ctx.fillStyle = fg;
    ctx.shadowColor = "rgba(18, 9, 24, 0.34)";
    ctx.shadowBlur = 14;
    // Left pillar, Right pillar, Top crossbeam
    ctx.fillRect(fx - 2, fy, beamW, fh);
    ctx.fillRect(fx + fw - beamW + 2, fy, beamW, fh);
    ctx.fillRect(fx - 6, fy - 2, fw + 12, beamW + 2);
    ctx.restore();
  } else if (shape === "multiRect") {
    // Signature 3 Stepped Square/Rectangular Multi-Backdrop Setup (Boss Baby / Mermaid / Unicorn / Sky style!)
    // Left stepped rectangular panel
    drawTexturedPanel(
      ctx,
      c2d => tracePanelPath(c2d, 198, 206, 250, gy - 206, 10),
      { x: 198, y: 206, w: 250, h: gy - 206 },
      state.secondaryMaterial,
      c3,
      state.frameFinish,
    );
    // Right stepped rectangular panel
    drawTexturedPanel(
      ctx,
      c2d => tracePanelPath(c2d, 752, 224, 250, gy - 224, 10),
      { x: 752, y: 224, w: 250, h: gy - 224 },
      state.secondaryMaterial,
      c2,
      state.frameFinish,
    );
    // Center hero tall square/rectangular panel overlapping in front
    drawTexturedPanel(
      ctx,
      c2d => tracePanelPath(c2d, 412, 144, 376, gy - 144, 10),
      { x: 412, y: 144, w: 376, h: gy - 144 },
      state.backdropMaterial,
      c1,
      state.frameFinish,
    );
  } else if (shape === "layeredMulti") {
    // Modern Multi-Backdrop Mix: Tall Square Panel (left) + Stepped Accent Panel (right) + Overlapping Front Arch!
    drawTexturedPanel(
      ctx,
      c2d => tracePanelPath(c2d, 252, 154, 355, gy - 154, 10),
      { x: 252, y: 154, w: 355, h: gy - 154 },
      state.secondaryMaterial,
      c3,
      state.frameFinish,
    );
    drawTexturedPanel(
      ctx,
      c2d => tracePanelPath(c2d, 720, 220, 232, gy - 220, 10),
      { x: 720, y: 220, w: 232, h: gy - 220 },
      state.secondaryMaterial,
      c2,
      state.frameFinish,
    );
    drawTexturedPanel(
      ctx,
      c2d => traceArchPath(c2d, 615, 174, 385, gy),
      { x: 422, y: 174, w: 385, h: gy - 174 },
      state.backdropMaterial,
      c1,
      state.frameFinish,
    );
  } else if (shape === "hollowCombo") {
    // Main wide arched backdrop on left-center + Hollow Open Arch Cutout Frame on right (stuffed with stacked balloons!)
    drawTexturedPanel(
      ctx,
      c2d => traceArchPath(c2d, 462, 158, 430, gy),
      { x: 247, y: 158, w: 430, h: gy - 158 },
      state.backdropMaterial,
      c1,
      state.frameFinish,
    );
    // Hollow Arch Cutout Frame on the right (rendered with evenodd cutout!)
    ctx.save();
    ctx.shadowColor = "rgba(18, 9, 24, 0.34)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 8;
    const hx = 780;
    const hTop = 212;
    const hW = 296;
    const pad = 28;
    ctx.beginPath();
    // Outer arch clockwise
    ctx.moveTo(hx - hW / 2, gy);
    ctx.lineTo(hx - hW / 2, hTop + hW / 2);
    ctx.arc(hx, hTop + hW / 2, hW / 2, Math.PI, 0, false);
    ctx.lineTo(hx + hW / 2, gy);
    ctx.closePath();
    // Inner cutout counter-clockwise
    const inW = hW - pad * 2;
    const inTop = hTop + pad;
    ctx.moveTo(hx + inW / 2, gy);
    ctx.lineTo(hx + inW / 2, inTop + inW / 2);
    ctx.arc(hx, inTop + inW / 2, inW / 2, 0, Math.PI, true);
    ctx.lineTo(hx - inW / 2, gy);
    ctx.closePath();
    const frameCol =
      state.frameFinish === "gold"
        ? "#E4CFA2"
        : state.frameFinish === "silver"
          ? "#DCE3EA"
          : "#FBF8F4";
    ctx.fillStyle = frameCol;
    ctx.fill("evenodd");
    ctx.strokeStyle = "rgba(120,90,65,0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  } else if (shape === "openRing") {
    // Soft translucent sheer chiffon drapery hanging behind a 360° open organic balloon ring (with sleek top rod & side drapes!)
    const cx = 320;
    const cy = 132;
    const cw = 560;
    const ch = gy - cy;
    const chTex = getCached(asset("/images/studio/tex-chiffon.webp"));
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx, cy, cw, ch);
    ctx.clip();
    if (chTex) {
      ctx.globalAlpha = 0.86;
      ctx.drawImage(chTex, cx, cy, cw, ch);
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = shade(c3, 0.78, 0.34);
      ctx.fillRect(cx, cy, cw, ch);
    } else {
      ctx.fillStyle = "rgba(252,248,244,0.8)";
      ctx.fillRect(cx, cy, cw, ch);
    }
    ctx.restore();
    // Soft side gathered drape curtains framing the edges gracefully
    drawSideCurtainDrape(ctx, cx, cy + 4, gy, 76, "left", c3);
    drawSideCurtainDrape(ctx, cx + cw, cy + 4, gy, 76, "right", c3);
    // Slim metallic drapery rod at top
    ctx.save();
    ctx.strokeStyle = state.frameFinish === "silver" ? "#D5DCE3" : "#C9A46A";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 2);
    ctx.lineTo(cx + cw + 12, cy + 2);
    ctx.stroke();
    ctx.restore();
    if (state.hasStringLights) {
      drawCurtainLights(ctx, cx + 40, cy + 12, cw - 80, ch - 16, eveningDim);
    }
    // Subtle metallic circle hoop ring guide
    ctx.save();
    traceCirclePath(ctx, 600, 425, 248);
    ctx.strokeStyle = state.frameFinish === "silver" ? "#D5DCE3" : "#C9A46A";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  } else if (shape === "hexagon") {
    // Geometric Gold Hexagon Arch Frame (matching real work photos #10 & #40)
    ctx.save();
    ctx.strokeStyle = state.frameFinish === "silver" ? "#CBD3DC" : state.frameFinish === "white" ? "#F7F3ED" : "#C9A46A";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(455, 622);
    ctx.lineTo(428, gy);
    ctx.moveTo(745, 622);
    ctx.lineTo(772, gy);
    ctx.moveTo(395, gy);
    ctx.lineTo(805, gy);
    ctx.stroke();
    ctx.restore();

    drawTexturedPanel(
      ctx,
      c2d => traceHexagonPath(c2d, 600, 425, 265),
      { x: 335, y: 160, w: 530, h: 530 },
      state.backdropMaterial,
      c1,
      state.frameFinish === "none" ? "gold" : state.frameFinish,
    );

    // Subtle vertical fairy curtain inside hexagon if chiffon or string lights enabled
    if (state.backdropMaterial === "chiffon" || state.hasStringLights) {
      ctx.save();
      traceHexagonPath(ctx, 600, 425, 256);
      ctx.clip();
      drawCurtainLights(ctx, 370, 180, 460, 470, eveningDim);
      ctx.restore();
    }
    // Diagonal draped side fabric accent on left hexagon edge
    ctx.save();
    traceHexagonPath(ctx, 600, 425, 258);
    ctx.clip();
    drawSideCurtainDrape(ctx, 365, 195, 675, 115, "left", c2);
    ctx.restore();
  } else if (shape === "round") {
    // Sleek gold stand feet supporting circle ring
    ctx.save();
    ctx.strokeStyle = state.frameFinish === "silver" ? "#CBD3DC" : "#C9A46A";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(475, 620);
    ctx.lineTo(445, gy);
    ctx.moveTo(725, 620);
    ctx.lineTo(755, gy);
    ctx.moveTo(410, gy);
    ctx.lineTo(790, gy);
    ctx.stroke();
    ctx.restore();

    drawTexturedPanel(
      ctx,
      c2d => traceCirclePath(c2d, 600, 415, 252),
      { x: 348, y: 163, w: 504, h: 504 },
      state.backdropMaterial,
      c1,
      state.frameFinish === "none" ? "gold" : state.frameFinish,
    );
  }

  /* 7. HANGING REAL PHOTOGRAPHIC CRYSTAL CHANDELIER */
  /* 8. FLOATING HELIUM BALLOONS (side bouquets) */
  if (state.hasHelium || state.layout === "floor") {
    const heliumPts = [
      { x: 162, y: 245, r: 28, ci: 0 },
      { x: 198, y: 210, r: 24, ci: 1 },
      { x: 138, y: 295, r: 22, ci: 2 },
      { x: 1038, y: 250, r: 27, ci: 1 },
      { x: 1002, y: 215, r: 23, ci: 0 },
      { x: 1062, y: 300, r: 21, ci: 2 },
    ];
    ctx.save();
    for (const h of heliumPts) {
      ctx.strokeStyle = "rgba(201,164,106,0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y + h.r * 1.1);
      ctx.bezierCurveTo(h.x - 14, h.y + 180, h.x + 12, gy - 120, h.x > 600 ? 1025 : 175, gy - 6);
      ctx.stroke();

      drawRealisticBalloon(
        ctx,
        {
          x: h.x,
          y: h.y,
          r: h.r,
          aspect: 1.12,
          tilt: h.x > 600 ? -0.08 : 0.08,
          ci: h.ci,
          depth: 0.9,
          kind: state.balloonFinish === "matte" ? "matte" : "chrome",
          seed: h.x,
        },
        c[h.ci % c.length],
        c2,
        true,
      );
    }
    ctx.restore();
  }

  /* 9. REALISTIC 3D ORGANIC BALLOON GARLAND */
  const balloons = generateBalloons(state.layout, state.backdropShape, state.density, state.balloonFinish, c.length, gy);
  // Boho Dried Palm Spears anchored dynamically behind REAL generated balloons (never floating in empty space!)
  if (state.florals === "pampas" && balloons.length > 0) {
    const heroBalloons = balloons.filter(b => b.r >= 22 && b.y < gy - 65);
    const spearCount = 6;
    const step = Math.max(1, Math.floor(heroBalloons.length / spearCount));
    for (let i = 0; i < spearCount && i * step < heroBalloons.length; i++) {
      const b = heroBalloons[i * step];
      const outwardAngle = Math.atan2(b.y - 450, b.x - 600) + Math.PI / 2;
      drawPalmSpear(ctx, b.x, b.y, 96 + seeded(b.seed) * 24, outwardAngle);
    }
  }
  // Cast soft garland shadow onto backdrop in fast radial passes (60fps on iOS/Android & zero ctx.filter overhead)
  ctx.save();
  for (let i = 0; i < balloons.length; i += 3) {
    const b = balloons[i];
    const sr = b.r * 1.45;
    const sx = b.x + 10;
    const sy = b.y + 14;
    const sg = ctx.createRadialGradient(sx, sy, b.r * 0.2, sx, sy, sr);
    sg.addColorStop(0, "rgba(18, 8, 24, 0.22)");
    sg.addColorStop(1, "rgba(18, 8, 24, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  for (const b of balloons) {
    drawRealisticBalloon(ctx, b, c[b.ci % c.length], c2, false);
  }

  // 3D Metallic Gold Butterflies perched organically across hero balloons!
  if (state.hasButterflies && balloons.length > 0) {
    const frontBalloons = balloons.filter(b => b.depth > 0.5 && b.r >= 19);
    const count = Math.min(12, frontBalloons.length);
    const step = Math.max(1, Math.floor(frontBalloons.length / Math.max(1, count)));
    for (let i = 0; i < count; i++) {
      const b = frontBalloons[i * step];
      const rot = (seeded(b.seed * 3.1) - 0.5) * 0.95;
      drawGoldButterfly(ctx, b.x + b.r * 0.1, b.y - b.r * 0.08, 16 + seeded(b.seed) * 6, rot);
    }
  }

  /* 10. METALLIC FOIL EXPLOSION STARS */
  if (state.hasFoil && state.layout !== "none") {
    const foilTint = luminance(c2) > 0.3 ? c2 : "#D4AF6A";
    const stars =
      state.layout === "floor"
        ? [
            { x: 320, y: gy - 45, r: 42 },
            { x: 880, y: gy - 45, r: 42 },
          ]
        : state.layout === "half"
          ? [
              { x: 430, y: 215, r: 48 },
              { x: 330, y: 360, r: 38 },
              { x: 560, y: 158, r: 34 },
            ]
          : [
              { x: 435, y: 202, r: 48 },
              { x: 765, y: 212, r: 44 },
              { x: 595, y: 152, r: 38 },
            ];
    for (const st of stars) {
      drawFoilStarburst(ctx, st.x, st.y, st.r, foilTint);
    }
  }

  /* 11. REAL PHOTOGRAPHIC FLORAL SWAGS (draped organically over arch shoulders & floor) */
  if (state.florals === "white" || state.florals === "blush") {
    const flImg = getCached(state.florals === "white" ? studioProps.flowersWhite : studioProps.flowersBlush);
    if (flImg) {
      const isSquareLike =
        state.backdropShape === "squareFrame" ||
        state.backdropShape === "panel" ||
        state.backdropShape === "multiRect" ||
        state.backdropShape === "layeredMulti";

      if (isSquareLike) {
        const leftCornerX = state.backdropShape === "multiRect" ? 238 : state.backdropShape === "layeredMulti" ? 290 : 345;
        const rightCornerX = state.backdropShape === "multiRect" ? 962 : state.backdropShape === "layeredMulti" ? 912 : 855;
        const cornerY = 178;
        // Lush top-left square corner swag
        ctx.save();
        ctx.translate(leftCornerX, cornerY);
        ctx.rotate(-0.18);
        ctx.scale(-1, 1);
        if (eveningDim) ctx.filter = "brightness(0.88)";
        const fw1 = 270;
        const fh1 = (flImg.height / flImg.width) * fw1;
        ctx.drawImage(flImg, -fw1 / 2, -fh1 / 2, fw1, fh1);
        ctx.restore();

        // Lush top-right square corner swag
        ctx.save();
        ctx.translate(rightCornerX, cornerY);
        ctx.rotate(0.18);
        if (eveningDim) ctx.filter = "brightness(0.88)";
        const fw2 = 270;
        const fh2 = (flImg.height / flImg.width) * fw2;
        ctx.drawImage(flImg, -fw2 / 2, -fh2 / 2, fw2, fh2);
        ctx.restore();

        // Extra top-center floral crown + vertical pillar garland for Square Gate Kosheh!
        if (state.backdropShape === "squareFrame") {
          ctx.save();
          ctx.translate(600, 154);
          if (eveningDim) ctx.filter = "brightness(0.88)";
          const fwC = 320;
          const fhC = (flImg.height / flImg.width) * fwC;
          ctx.drawImage(flImg, -fwC / 2, -fhC / 2, fwC, fhC);
          ctx.restore();

          // Left & right vertical floral columns hugging the square gate pillars
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(600 + side * 288, 365);
            ctx.rotate(side * Math.PI * 0.5);
            if (eveningDim) ctx.filter = "brightness(0.88)";
            const vw = 250;
            const vh = (flImg.height / flImg.width) * vw;
            ctx.drawImage(flImg, -vw / 2, -vh / 2, vw, vh);
            ctx.restore();
          }
        }
      } else {
        // Upper-right arch/hexagon floral accent
        ctx.save();
        ctx.translate(state.backdropShape === "hexagon" ? 758 : 792, state.backdropShape === "hexagon" ? 235 : 238);
        ctx.rotate(0.5);
        if (eveningDim) ctx.filter = "brightness(0.88)";
        const fw = 248;
        const fh = (flImg.height / flImg.width) * fw;
        ctx.drawImage(flImg, -fw / 2, -fh / 2, fw, fh);
        ctx.restore();

        // Upper-left floral accent (for lush/romantic)
        if (state.density !== "light" || styleId === "romantic") {
          ctx.save();
          ctx.translate(state.backdropShape === "hexagon" ? 442 : 398, state.backdropShape === "hexagon" ? 235 : 246);
          ctx.rotate(-0.48);
          ctx.scale(-1, 1);
          if (eveningDim) ctx.filter = "brightness(0.88)";
          const fw2 = 212;
          const fh2 = (flImg.height / flImg.width) * fw2;
          ctx.drawImage(flImg, -fw2 / 2, -fh2 / 2, fw2, fh2);
          ctx.restore();
        }
      }

      // Ground floral base left-front
      drawGroundedProp(ctx, flImg, 352, gy + 36, 250, { shadowAlpha: 0.36, eveningDim });
    }
  }

  /* 11b. HANGING REAL PHOTOGRAPHIC CRYSTAL CHANDELIER (foreground above crown so crystals sparkle cleanly) */
  if (state.hasChandelier) {
    const chImg = getCached(studioProps.chandelier);
    if (chImg) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cg = ctx.createRadialGradient(600, 108, 10, 600, 108, 210);
      cg.addColorStop(0, "rgba(255, 232, 175, 0.42)");
      cg.addColorStop(1, "rgba(255, 220, 145, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(600, 108, 210, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const cw = 215;
      const ch = (chImg.height / chImg.width) * cw;
      ctx.drawImage(chImg, 600 - cw / 2, -16, cw, ch);
    }
  }

  /* 12. CUSTOM NEON OR 3D GOLD ACRYLIC SIGNAGE */
  if (state.signStyle !== "none" && state.signText.trim()) {
    const txt = state.signText.trim();
    const isLatin = /^[A-Za-z0-9\s&'!.♥❤️-]+$/.test(txt);
    const signCenterX =
      state.backdropShape === "hollowCombo"
        ? 462
        : state.backdropShape === "doubleArch"
          ? 545
          : state.backdropShape === "layeredMulti"
            ? 615
            : 600;
    const signY = state.furniture === "plinths" && state.hasCake ? 336 : 352;

    ctx.save();
    const maxW =
      state.backdropShape === "doubleArch" ||
      state.backdropShape === "hollowCombo" ||
      state.backdropShape === "layeredMulti" ||
      state.backdropShape === "multiRect"
        ? 320
        : 410;
    let fs = isLatin ? 58 : 54;
    const family = isLatin ? '"Playfair Display", "El Messiri", serif' : '"El Messiri", "Tajawal", sans-serif';
    ctx.font = `${isLatin ? "italic 600" : "700"} ${fs}px ${family}`;
    while (ctx.measureText(txt).width > maxW && fs > 26) {
      fs -= 2;
      ctx.font = `${isLatin ? "italic 600" : "700"} ${fs}px ${family}`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Over dense balloon wall or no backdrop, add subtle luxury frosted acrylic sign plaque for crystal readability
    if (state.layout === "wall" || state.backdropShape === "none") {
      const tw = ctx.measureText(txt).width + 64;
      const th = fs + 42;
      ctx.fillStyle = "rgba(38, 20, 44, 0.56)";
      tracePanelPath(ctx, signCenterX - tw / 2, signY - th / 2, tw, th, 18);
      ctx.fill();
      ctx.strokeStyle = "rgba(201,164,106,0.72)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (state.signStyle === "warmNeon" || state.signStyle === "colorNeon") {
      const glowCol = state.signStyle === "warmNeon" ? "#FFCC7A" : luminance(c2) > 0.35 ? c2 : "#FF9BE0";
      // Ambient light splash onto backdrop behind neon
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const amb = ctx.createRadialGradient(signCenterX, signY, 10, signCenterX, signY, 210);
      amb.addColorStop(0, rgba(glowCol, eveningDim ? 0.45 : 0.28));
      amb.addColorStop(1, rgba(glowCol, 0));
      ctx.fillStyle = amb;
      ctx.beginPath();
      ctx.ellipse(signCenterX, signY, 220, 82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Multi-pass realistic glass neon tube glow
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = 32;
      ctx.fillStyle = glowCol;
      ctx.fillText(txt, signCenterX, signY);

      ctx.shadowBlur = 14;
      ctx.fillStyle = "#FFF7E8";
      ctx.fillText(txt, signCenterX, signY);

      ctx.shadowBlur = 4;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(txt, signCenterX, signY);
    } else if (state.signStyle === "goldAcrylic") {
      // Cast shadow onto backdrop
      ctx.shadowColor = "rgba(18, 8, 22, 0.48)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 6;
      const ag = ctx.createLinearGradient(0, signY - fs / 2, 0, signY + fs / 2);
      ag.addColorStop(0, "#FFF1C8");
      ag.addColorStop(0.35, "#D9B26F");
      ag.addColorStop(0.65, "#A37C3C");
      ag.addColorStop(1, "#F0D398");
      ctx.fillStyle = ag;
      ctx.fillText(txt, signCenterX, signY);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,250,235,0.55)";
      ctx.lineWidth = 1;
      ctx.strokeText(txt, signCenterX, signY);
    }
    ctx.restore();
  }

  /* 13. SIDE FLOOR PAMPAS VASES */
  if (state.florals === "pampas" || state.hasPampasVases) {
    const pmImg = getCached(studioProps.pampas);
    drawGroundedProp(ctx, pmImg, 248, gy + 36, 178, { shadowAlpha: 0.4, eveningDim });
    drawGroundedProp(ctx, pmImg, 956, gy + 34, 162, { shadowAlpha: 0.38, flipX: true, eveningDim });
  }

  /* 14. CENTERPIECE FURNITURE + CAKE + DESSERT BAR (REAL TRANSPARENT PNGs!) */
  const cakeImg = getCached(studioProps.cake);
  const dessertsImg = getCached(studioProps.desserts);

  if (state.furniture === "plinths") {
    const plImg = getCached(studioProps.plinths);
    const box = drawGroundedProp(ctx, plImg, 600, gy + 44, 345, { shadowW: 175, shadowH: 20, shadowAlpha: 0.44, eveningDim });
    if (box) {
      // Exact measured surface tops of prop-plinths.webp: center tall = (50%, 0.03), right short = (80%, 0.43), left med = (20%, 0.21)
      if (state.hasCake && cakeImg) {
        drawGroundedProp(ctx, cakeImg, box.x + box.w * 0.50, box.y + box.h * 0.068, 134, {
          shadowW: 48,
          shadowH: 7,
          shadowAlpha: 0.32,
          eveningDim,
        });
      }
      if (state.hasDesserts && dessertsImg) {
        drawGroundedProp(ctx, dessertsImg, box.x + box.w * 0.83, box.y + box.h * 0.468, 132, {
          shadowW: 46,
          shadowH: 7,
          shadowAlpha: 0.28,
          eveningDim,
        });
      }
    }
  } else if (state.furniture === "table") {
    const tbImg = getCached(studioProps.table);
    const box = drawGroundedProp(ctx, tbImg, 600, gy + 46, 410, { shadowW: 215, shadowH: 20, shadowAlpha: 0.44, eveningDim });
    if (box) {
      const topSurface = box.y + box.h * 0.075;
      if (state.hasCake && cakeImg) {
        drawGroundedProp(ctx, cakeImg, 600 - (state.hasDesserts ? 62 : 0), topSurface, 142, {
          shadowW: 52,
          shadowH: 8,
          shadowAlpha: 0.3,
          eveningDim,
        });
      }
      if (state.hasDesserts && dessertsImg) {
        drawGroundedProp(ctx, dessertsImg, 600 + (state.hasCake ? 88 : 0), topSurface + 6, 148, {
          shadowW: 52,
          shadowH: 8,
          shadowAlpha: 0.26,
          eveningDim,
        });
      }
    }
  } else if (state.furniture === "chairs") {
    const chImg = getCached(studioProps.chairs);
    drawGroundedProp(ctx, chImg, 600, gy + 54, 385, { shadowW: 195, shadowH: 22, shadowAlpha: 0.45, eveningDim });
  } else if (state.furniture === "sofa") {
    const sfImg = getCached(studioProps.sofa);
    drawGroundedProp(ctx, sfImg, 600, gy + 56, 445, { shadowW: 225, shadowH: 24, shadowAlpha: 0.48, eveningDim });
  }

  /* 15. FOREGROUND FLOOR ACCENTS: LANTERNS, HURRICANE CANDLES, LIGHT-UP MARQUEE NUMBER */
  if (state.hasLanterns) {
    const lnImg = getCached(studioProps.lanterns);
    drawGroundedProp(ctx, lnImg, 285, gy + 58, 225, { shadowAlpha: 0.42, eveningDim });
    // Warm candlelight glow around lanterns
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const lg = ctx.createRadialGradient(285, gy - 5, 10, 285, gy - 5, 145);
    lg.addColorStop(0, "rgba(255, 215, 130, 0.35)");
    lg.addColorStop(1, "rgba(255, 200, 100, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(285, gy - 5, 145, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (state.hasCandles) {
    const cnImg = getCached(studioProps.candles);
    const cx = state.marqueeNumber.trim() ? 335 : 880;
    drawGroundedProp(ctx, cnImg, cx, gy + 64, 178, { shadowAlpha: 0.42, eveningDim });
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const cg = ctx.createRadialGradient(cx, gy - 10, 8, cx, gy - 10, 140);
    cg.addColorStop(0, "rgba(255, 212, 128, 0.42)");
    cg.addColorStop(1, "rgba(255, 200, 100, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, gy - 10, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (state.marqueeNumber.trim()) {
    drawMarqueeNumber(ctx, state.marqueeNumber, 915, gy + 54);
  }

  /* 16. UNIFIED DSLR PHOTOGRAPHIC FINISHING PASS (Warm Grade + Soft Vignette + Subtle Film Grain) */
  ctx.save();
  const warmGrade = ctx.createLinearGradient(0, 0, W * 0.4, H);
  warmGrade.addColorStop(0, eveningDim ? "rgba(255, 224, 185, 0.06)" : "rgba(255, 244, 230, 0.09)");
  warmGrade.addColorStop(1, eveningDim ? "rgba(26, 12, 34, 0.16)" : "rgba(44, 22, 48, 0.06)");
  ctx.fillStyle = warmGrade;
  ctx.fillRect(0, 0, W, H);

  const vig = ctx.createRadialGradient(W * 0.5, H * 0.46, W * 0.34, W * 0.5, H * 0.5, W * 0.72);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, eveningDim ? "rgba(18, 8, 24, 0.36)" : "rgba(38, 20, 44, 0.20)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  const pat = ctx.createPattern(getGrainCanvas(), "repeat");
  if (pat) {
    ctx.globalAlpha = 0.028;
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/* ---------- React Component ---------- */
const StudioCanvas = forwardRef<StudioCanvasHandle, Props>(function StudioCanvas(
  { state, colors, styleId, ariaLabel },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tick, setTick] = useState(0);
  const [ready, setReady] = useState(false);

  // Preload active scene assets immediately & trigger crisp redraw as soon as loaded
  useEffect(() => {
    let alive = true;
    const venue = venues.find(v => v.id === state.venue);
    const mat1 = backdropMaterials.find(m => m.id === state.backdropMaterial);
    const mat2 = backdropMaterials.find(m => m.id === state.secondaryMaterial);

    const needed = new Set<string>();
    if (venue?.img) needed.add(venue.img);
    if (mat1?.tex) needed.add(mat1.tex);
    if (mat2?.tex) needed.add(mat2.tex);
    if (state.furniture === "plinths") needed.add(studioProps.plinths);
    if (state.furniture === "table") needed.add(studioProps.table);
    if (state.furniture === "chairs") needed.add(studioProps.chairs);
    if (state.furniture === "sofa") needed.add(studioProps.sofa);
    if (state.hasCake) needed.add(studioProps.cake);
    if (state.hasDesserts) needed.add(studioProps.desserts);
    if (state.florals === "white") needed.add(studioProps.flowersWhite);
    if (state.florals === "blush") needed.add(studioProps.flowersBlush);
    if (state.florals === "pampas" || state.hasPampasVases) needed.add(studioProps.pampas);
    if (state.hasChandelier) needed.add(studioProps.chandelier);
    if (state.hasCandles) needed.add(studioProps.candles);
    if (state.hasLanterns) needed.add(studioProps.lanterns);

    const list = Array.from(needed);
    Promise.all(list.map(loadImg)).then(() => {
      if (!alive) return;
      setReady(true);
      setTick(t => t + 1);
    });
    return () => {
      alive = false;
    };
  }, [
    state.venue,
    state.backdropMaterial,
    state.secondaryMaterial,
    state.furniture,
    state.hasCake,
    state.hasDesserts,
    state.florals,
    state.hasPampasVases,
    state.hasChandelier,
    state.hasCandles,
    state.hasLanterns,
  ]);

  // Also ensure fonts are loaded so Neon / Gold Acrylic Arabic/Latin renders sharply
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) setTick(t => t + 1);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Paint scene whenever state, colors, or assets change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderScene(ctx, state, colors, styleId);
  }, [state, colors, styleId, tick]);

  // Expose high-resolution branded card export
  useImperativeHandle(
    ref,
    () => ({
      exportCard: async (meta: ExportMeta) => {
        await document.fonts?.ready;
        const src = canvasRef.current;
        if (!src) return null;

        const outW = 1200;
        const bandH = 205;
        const outH = H + bandH;
        const out = document.createElement("canvas");
        out.width = outW;
        out.height = outH;
        const ctx = out.getContext("2d");
        if (!ctx) return null;

        ctx.fillStyle = "#2C1630";
        ctx.fillRect(0, 0, outW, outH);
        ctx.drawImage(src, 0, 0, outW, H);

        // Gold hairline divider
        const goldLine = ctx.createLinearGradient(0, H, outW, H);
        goldLine.addColorStop(0, "#9E7B42");
        goldLine.addColorStop(0.5, "#F2DCAC");
        goldLine.addColorStop(1, "#9E7B42");
        ctx.fillStyle = goldLine;
        ctx.fillRect(0, H, outW, 4);

        // Right-aligned Arabic brand & specs
        ctx.direction = "rtl";
        ctx.textAlign = "right";
        ctx.fillStyle = "#FFFFFF";
        ctx.font = '700 40px "El Messiri", "Tajawal", sans-serif';
        ctx.fillText("Land of Balloons", outW - 44, H + 56);

        ctx.fillStyle = "rgba(255,255,255,0.84)";
        ctx.font = '500 24px "Tajawal", sans-serif';
        ctx.fillText(
          `${meta.eventLabel} • ${meta.styleLabel} • ${meta.venueLabel}`,
          outW - 44,
          H + 98,
        );

        ctx.fillStyle = "rgba(255,255,255,0.68)";
        ctx.font = '400 21px "Tajawal", sans-serif';
        ctx.fillText(
          `الخلفية: ${meta.materialLabel}  |  البالونات: ${meta.balloonFinishLabel}  |  ${meta.packLabel}`,
          outW - 44,
          H + 134,
        );

        // Color swatches row
        let sx = outW - 58;
        for (const col of meta.colors.slice(0, 6)) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(sx, H + 170, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 2;
          ctx.stroke();
          sx -= 32;
        }

        // Price & WhatsApp on left side
        ctx.direction = "ltr";
        ctx.textAlign = "left";
        ctx.fillStyle = "#E8C98A";
        ctx.font = '700 26px "Tajawal", sans-serif';
        ctx.fillText(meta.priceRange, 168, H + 84);
        ctx.fillStyle = "rgba(255,255,255,0.72)";
        ctx.font = '500 20px "Tajawal", sans-serif';
        ctx.fillText("Alexandria • WhatsApp: 0122 237 7567", 168, H + 122);
        ctx.fillStyle = "rgba(255,255,255,0.52)";
        ctx.font = '400 18px "Tajawal", sans-serif';
        ctx.fillText(meta.deliveryLabel, 168, H + 154);

        // Circular brand logo
        const logo = await loadImg(asset("/images/logo-icon.png"));
        if (logo) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(92, H + bandH / 2, 54, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(logo, 38, H + bandH / 2 - 54, 108, 108);
          ctx.restore();
          ctx.strokeStyle = "#C9A46A";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(92, H + bandH / 2, 54, 0, Math.PI * 2);
          ctx.stroke();
        }

        return await new Promise<Blob | null>(res => out.toBlob(res, "image/png", 0.95));
      },
    }),
    [],
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#241528]">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        role="img"
        aria-label={ariaLabel}
        className="block h-full w-full object-cover"
      />
      {!ready && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-plum/20 backdrop-blur-[2px]">
          <span className="rounded-full bg-white/90 px-4 py-1.5 text-xs font-bold text-plum shadow">
            جاري تجهيز المعاينة الواقعية…
          </span>
        </div>
      )}
    </div>
  );
});

export default StudioCanvas;
