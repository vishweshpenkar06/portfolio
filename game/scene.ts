/**
 * Night Build world — pinned-scroll hero scene (FIX_SPEC Phase 2).
 * Layers back→front with parallax factors; all art drawn in code, seeded RNG.
 * World coordinates are CSS px; camera is applied per layer.
 */

export const WORLD_WIDTH = 3200;

const C = {
  skyTop: "#0F1226", skyBottom: "#2F3670", star: "#F2F0FF", moon: "#FFD166",
  far: "#2F3670", haze: "#6B5B95", window: "#FFD166", creek: "#5CC8FF",
  near: "#141836", roof: "#1B2045", roofEdge: "#2F3670", door: "#5CC8FF",
  spark: "#FFD166", signal: "#4ADE9A", alert: "#FF6B8B", ink: "#F2F0FF", dim: "#B9B6D6",
  wood: "#8A6D3B", crate: "#6B5B95",
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash1 = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const rng = mulberry32(20261213);
const STARS = Array.from({ length: 120 }, () => ({ x: rng(), y: rng() * 0.5, cyc: 1.5 + rng() * 2.5, ph: rng() * 6 }));
const CLOUDS = Array.from({ length: 6 }, (_, i) => ({ x: rng() * WORLD_WIDTH, y: 30 + rng() * 90, s: 0.7 + rng() * 0.9, v: 6 + rng() * 8, i }));
const FAR = Array.from({ length: 34 }, (_, i) => ({ x: i * 165 + rng() * 70, w: 100 + rng() * 110, h: 130 + rng() * 190, seed: i * 13 + 7 }));
const NEAR = Array.from({ length: 16 }, (_, i) => ({ x: i * 430 + rng() * 130, w: 190 + rng() * 150, h: 150 + rng() * 140, seed: i * 7 + 3 }));

export const BILLBOARDS = [
  { x: 480, id: "builds", label: "THE ARCADE" },
  { x: 980, id: "side", label: "SIDE QUESTS" },
  { x: 1480, id: "operator", label: "OPERATOR FILE" },
  { x: 1980, id: "kit", label: "TOOLBELT" },
  { x: 2480, id: "process", label: "HOW I BUILD" },
  { x: 2980, id: "contact", label: "SEND A SIGNAL" },
] as const;
export const BILLBOARD_W = 230;
export const BILLBOARD_H = 86;

export const ROUTE_SPARKS = Array.from({ length: 12 }, (_, i) => ({
  id: `route-${i}`,
  x: 350 + i * 235,
  yOff: 110 + (i % 3) * 45,
}));

const VENTS = [520, 1180, 1740, 2320, 2860];
const CAT_X = 1180;
const PIGEONS = [760, 1660, 2240];

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Pre-rendered blimp banner cloth (sliced + sine-offset at draw time).
let bannerCanvas: HTMLCanvasElement | null = null;
function getBanner(): HTMLCanvasElement {
  if (bannerCanvas) return bannerCanvas;
  const c = document.createElement("canvas");
  c.width = 560; c.height = 36;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1B2045"; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#FFD166"; g.lineWidth = 3; g.strokeRect(2, 2, c.width - 4, c.height - 4);
  g.fillStyle = "#F2F0FF";
  g.font = "bold 21px monospace";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("VISHWESH PENKAR · AI/ML BUILDER", c.width / 2, c.height / 2 + 1);
  bannerCanvas = c;
  return c;
}

export type SceneOpts = {
  W: number; H: number; camX: number; t: number; progress: number;
  groundY: number; bitX: number; density: 1 | 0.5;
  collected: Set<string>;
};

export function drawScene(ctx: CanvasRenderingContext2D, o: SceneOpts) {
  const { W, H, camX, t, progress, groundY } = o;
  const starCount = o.density === 1 ? STARS.length : 60;

  // Sky (0) — warms slightly with progress
  const warm = progress * 0.18;
  const top = mix(C.skyTop, "#3A2B5C", warm);
  const grad = ctx.createLinearGradient(0, 0, 0, groundY);
  grad.addColorStop(0, top);
  grad.addColorStop(1, C.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Stars (0.02) — twinkle cycles 1.5–4s
  for (let i = 0; i < starCount; i++) {
    const s = STARS[i];
    const sx = mod(s.x * (WORLD_WIDTH + W) - camX * 0.02, W + 24) - 12;
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * (6.283 / s.cyc) + s.ph));
    rect(ctx, sx, s.y * groundY, 3, 3, C.star);
  }
  ctx.globalAlpha = 1;

  // Moon (0.05) — 48px pixel moon, halo pulses over 6s
  const mx = W - 120 - mod(camX * 0.05, 80), my = 52;
  const haloA = 0.10 + 0.07 * Math.sin(t * (6.283 / 6));
  ctx.globalAlpha = haloA;
  rect(ctx, mx - 18, my - 16, 84, 80, C.moon);
  ctx.globalAlpha = 1;
  rect(ctx, mx, my, 48, 12, C.moon); rect(ctx, mx - 8, my + 12, 64, 24, C.moon); rect(ctx, mx, my + 36, 48, 12, C.moon);
  rect(ctx, mx + 30, my + 14, 12, 12, C.skyTop);

  // Clouds (0.1) — pixel clouds drifting left, wrap
  for (const cl of CLOUDS) {
    const span = WORLD_WIDTH + W;
    const x = mod(cl.x - t * cl.v - camX * 0.1, span) - 120;
    const y = cl.y, s = cl.s;
    ctx.globalAlpha = 0.85;
    rect(ctx, x, y, 90 * s, 16 * s, "#232862");
    rect(ctx, x + 18 * s, y - 10 * s, 52 * s, 14 * s, "#232862");
    rect(ctx, x + 30 * s, y + 14 * s, 44 * s, 10 * s, "#232862");
    ctx.globalAlpha = 1;
  }

  // Blimp (every 25s, ~12s crossing) towing rippling banner
  const blimpPhase = t % 25;
  if (blimpPhase < 12) {
    const bp = blimpPhase / 12;
    const bx = -260 + bp * (W + 520) - mod(camX * 0.08, 200);
    const by = 84 + Math.sin(t * 0.8) * 5;
    // airship body (pixel ellipse via rects)
    rect(ctx, bx, by, 120, 30, C.haze);
    rect(ctx, bx + 12, by - 8, 96, 10, C.haze); rect(ctx, bx + 12, by + 28, 96, 8, C.haze);
    rect(ctx, bx - 14, by + 6, 16, 18, C.alert); // tail fin
    rect(ctx, bx + 44, by + 28, 34, 12, C.roofEdge); // gondola
    rect(ctx, bx + 30, by + 10, 10, 8, C.signal); rect(ctx, bx + 62, by + 10, 10, 8, C.spark);
    // tow lines + sliced cloth banner
    const banner = getBanner();
    const bw = 300, bh = 24;
    const bnx = bx + 130, bny = by + 44;
    ctx.strokeStyle = C.dim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx + 116, by + 26); ctx.lineTo(bnx, bny + 4); ctx.stroke();
    const sliceW = 4;
    for (let sx = 0; sx < bw; sx += sliceW) {
      const oy = Math.sin(sx * 0.045 + t * 6) * 5;
      ctx.drawImage(banner, (sx / bw) * banner.width, 0, (sliceW / bw) * banner.width, banner.height, bnx + sx, bny + oy, sliceW, bh);
    }
  }

  // Far skyline (0.15) — windows switch on/off every 2–5s
  for (const b of FAR) {
    const x = b.x - camX * 0.15;
    if (x + b.w < -20 || x > W + 20) continue;
    rect(ctx, x, groundY - b.h, b.w, b.h, C.far);
    const r = mulberry32(b.seed);
    for (let wy = 12; wy < b.h - 14; wy += 20) {
      for (let wx = 10; wx < b.w - 14; wx += 22) {
        const period = 2 + (b.seed + wx) % 3 + (wy % 5) * 0.4;
        const on = hash1(b.seed * 91 + wx * 3 + wy + Math.floor(t / period) * 17) > 0.42;
        if (on) rect(ctx, x + wx, groundY - b.h + wy, 8, 10, C.window);
        void r;
      }
    }
  }

  // Creek bridge (0.3) with lamps + local train every 14s
  const bridgeX = 1500 - camX * 0.3;
  if (bridgeX > -400 && bridgeX < W + 400) {
    rect(ctx, bridgeX, groundY - 52, 340, 8, C.creek);
    for (let i = 0; i < 6; i++) {
      rect(ctx, bridgeX + 24 + i * 58, groundY - 86, 4, 36, C.creek);
      rect(ctx, bridgeX + 20 + i * 58, groundY - 94, 12, 10, Math.sin(t * 2 + i) > -0.3 ? C.spark : C.creek);
    }
    const trainPhase = t % 14;
    if (trainPhase < 7) {
      const tp = trainPhase / 7;
      const tx = bridgeX - 220 + tp * 640;
      rect(ctx, tx, groundY - 78, 150, 24, C.signal);
      for (let i = 0; i < 6; i++) rect(ctx, tx + 10 + i * 24, groundY - 72, 14, 12, C.ink);
      rect(ctx, tx + 150, groundY - 74, 10, 16, C.spark);
    }
  }

  // Near buildings (0.6) — tanks, antennas, clotheslines sway
  for (const b of NEAR) {
    const x = b.x - camX * 0.6;
    if (x + b.w < -30 || x > W + 30) continue;
    rect(ctx, x, groundY - b.h, b.w, b.h, C.near);
    rect(ctx, x + b.w * 0.18, groundY - b.h - 26, 34, 26, C.near);
    rect(ctx, x + b.w * 0.18, groundY - b.h - 30, 38, 6, C.roofEdge);
    rect(ctx, x + b.w * 0.62, groundY - b.h - 44, 4, 44, C.near);
    rect(ctx, x + b.w * 0.62 - 3, groundY - b.h - 50, 10, 10, Math.sin(t * 2.4 + b.seed) > 0 ? C.alert : C.near);
    if (Math.sin(t * 0.9 + b.seed) > 0.15) rect(ctx, x + 14, groundY - b.h + 26, 12, 15, C.window);
    // clothesline + swaying cloth
    ctx.strokeStyle = C.haze; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 16, groundY - b.h + 64); ctx.lineTo(x + 96, groundY - b.h + 72); ctx.stroke();
    const sway = Math.sin(t * 1.8 + b.seed) * 3;
    rect(ctx, x + 28 + sway, groundY - b.h + 66, 16, 20, C.haze);
    rect(ctx, x + 58 - sway, groundY - b.h + 69, 13, 16, C.door);
  }

  // Billboards (0.8) — neon district signs, flicker on as Bit approaches
  for (const b of BILLBOARDS) {
    const x = b.x - camX * 0.8;
    if (x < -320 || x > W + 80) continue;
    rect(ctx, x + 96, groundY - 60, 10, 60, C.roofEdge);
    const nearBit = Math.abs(o.bitX - (b.x + BILLBOARD_W / 2)) < 420;
    const flick = nearBit ? (Math.sin(t * 17 + b.x) > -0.85 ? 1 : 0.35) : 0.5;
    ctx.globalAlpha = flick;
    rect(ctx, x, groundY - 60 - BILLBOARD_H, BILLBOARD_W, BILLBOARD_H, "#07091A");
    ctx.strokeStyle = C.spark; ctx.lineWidth = 3;
    ctx.strokeRect(x + 3, groundY - 60 - BILLBOARD_H + 3, BILLBOARD_W - 6, BILLBOARD_H - 6);
    ctx.fillStyle = nearBit ? C.spark : C.door;
    ctx.font = `bold ${Math.max(13, Math.floor(BILLBOARD_W / (b.label.length * 0.62)))}px monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(b.label, x + BILLBOARD_W / 2, groundY - 60 - BILLBOARD_H / 2);
    ctx.globalAlpha = 1;
  }

  // Rooftops (1.0) — platform with gaps bridged by planks, crates, vents+steam
  rect(ctx, 0, groundY, W, H - groundY, C.roof);
  const segLen = 520;
  for (let sx = Math.floor(camX / segLen) * segLen; sx < camX + W + segLen; sx += segLen) {
    const x = sx - camX;
    rect(ctx, x, groundY, segLen - 90, H - groundY, C.roof);
    rect(ctx, x, groundY, segLen - 90, 7, C.roofEdge);
    // gap + plank bridge
    rect(ctx, x + segLen - 90, groundY + 4, 90, H - groundY - 4, "#07091A");
    ctx.save();
    ctx.translate(x + segLen - 90, groundY + 2);
    ctx.rotate(0.02);
    rect(ctx, -6, -4, 102, 8, C.wood);
    ctx.restore();
    // crates
    const cSeed = sx / 10;
    if (hash1(cSeed) > 0.35) {
      const cx = x + 60 + hash1(cSeed + 1) * 240;
      rect(ctx, cx, groundY - 26, 26, 26, C.crate);
      rect(ctx, cx + 3, groundY - 23, 20, 20, C.roofEdge);
      if (hash1(cSeed + 2) > 0.55) rect(ctx, cx + 5, groundY - 48, 22, 22, C.crate);
    }
  }

  // Vents + steam puffs (deterministic cycle)
  for (const vx of VENTS) {
    const x = vx - camX;
    if (x < -80 || x > W + 80) continue;
    rect(ctx, x, groundY - 34, 26, 34, C.roofEdge);
    rect(ctx, x - 4, groundY - 40, 34, 8, C.haze);
    for (let i = 0; i < 3; i++) {
      const ph = ((t * 0.5 + i / 3 + vx) % 1);
      ctx.globalAlpha = 0.5 * (1 - ph);
      const s = 8 + ph * 26;
      rect(ctx, x + 6 + ph * 18, groundY - 44 - ph * 46, s, s * 0.7, "#B9B6D6");
    }
    ctx.globalAlpha = 1;
  }

  // Cat (head turns as Bit passes)
  {
    const x = CAT_X - camX;
    if (x > -80 && x < W + 80) {
      const look = clamp((o.bitX - CAT_X) / 220, -1, 1);
      rect(ctx, x, groundY - 16, 30, 16, "#2F3670"); // body
      rect(ctx, x + 24, groundY - 13, 16, 5, "#2F3670"); // tail base
      const hx = x + 2 + (look > 0 ? 6 : 0);
      rect(ctx, hx, groundY - 30, 18, 15, "#2F3670"); // head
      rect(ctx, hx + 2, groundY - 36, 5, 7, "#2F3670"); rect(ctx, hx + 12, groundY - 36, 5, 7, "#2F3670"); // ears
      rect(ctx, hx + (look >= 0 ? 11 : 3), groundY - 24, 4, 4, C.signal); // eye follows Bit
    }
  }

  // Pigeons — fly off as Bit gets close
  for (const px0 of PIGEONS) {
    const x0 = px0 - camX;
    if (x0 < -120 || x0 > W + 160) continue;
    const dist = o.bitX - px0;
    const lift = dist > -40 && dist < 260 ? Math.pow(1 - Math.abs(dist - 110) / 170, 1) : 0;
    const fly = clamp(lift, 0, 1);
    const pxp = x0 + fly * 130, pyp = groundY - 26 - fly * 120;
    const flap = Math.sin(t * 14 + px0) > 0 ? -7 : 5;
    rect(ctx, pxp, pyp, 22, 12, "#B9B6D6");
    rect(ctx, pxp + 16, pyp - 6, 10, 9, "#6B5B95");
    rect(ctx, pxp + 20, pyp - 4, 3, 6, C.spark);
    rect(ctx, pxp + 2, pyp - 4 + flap, 16, 5, "#6B5B95");
  }

  // Route sparks — bob + collected burst handled by caller particles
  for (const s of ROUTE_SPARKS) {
    if (o.collected.has(s.id)) continue;
    const x = s.x - camX;
    if (x < -40 || x > W + 40) continue;
    const y = groundY - s.yOff + Math.sin(t * 2.2 + s.x * 0.01) * 6;
    rect(ctx, x - 3, y - 11, 6, 22, C.spark);
    rect(ctx, x - 11, y - 3, 22, 6, C.spark);
    rect(ctx, x - 7, y - 7, 14, 14, C.spark);
  }

  // Foreground (1.3) — sagging cables + leaves, gentle sway
  ctx.strokeStyle = "#07091A"; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const bx = mod(i * 700 - camX * 1.3 + Math.sin(t * 0.7 + i) * 6, W + 720) - 360;
    ctx.beginPath();
    ctx.moveTo(bx, 18 + i * 26);
    ctx.quadraticCurveTo(bx + 360, 74 + i * 26 + Math.sin(t * 1.1 + i) * 5, bx + 720, 14 + i * 26);
    ctx.stroke();
    if (i === 1) {
      rect(ctx, bx + 300, 52, 10, 12, C.signal);
      rect(ctx, bx + 420, 60, 9, 11, C.haze);
    }
  }
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}
function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
}
