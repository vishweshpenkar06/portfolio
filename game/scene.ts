/**
 * Night Build world — pinned-scroll hero scene (art-directed redraw, P1).
 * Textured layers: dithered sky, two-tone buildings with roof clutter,
 * creek + train, physical billboard signs, detailed rooftops, silhouette
 * foreground. Seeded RNG, all art drawn in code. World coords are CSS px;
 * the canvas backing store is 1/4 resolution (chunky pixels like the template).
 */

export const WORLD_WIDTH = 3200;

const C = {
  skyTop: "#0F1226", skyBottom: "#2F3670", star: "#F2F0FF", moon: "#FFD166", moonShade: "#E8B84B",
  far: "#2F3670", farLit: "#3D477E", farShade: "#232862", haze: "#6B5B95", window: "#FFD166", windowCool: "#5CC8FF",
  creek: "#5CC8FF", near: "#141836", nearLit: "#1D2148", nearShade: "#0D1029", roof: "#1B2045", roofEdge: "#2F3670",
  door: "#5CC8FF", spark: "#FFD166", signal: "#4ADE9A", alert: "#FF6B8B", ink: "#F2F0FF", dim: "#B9B6D6",
  wood: "#8A6D3B", crate: "#6B5B95", pipe: "#3D477E", puddle: "#2F3670", cloth1: "#6B5B95", cloth2: "#5CC8FF", cloth3: "#FF6B8B",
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
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mod = (n: number, m: number) => ((n % m) + m) % m;

const rng = mulberry32(20261213);
const STARS = Array.from({ length: 120 }, () => ({ x: rng(), y: rng() * 0.5, cyc: 1.5 + rng() * 2.5, ph: rng() * 6, big: rng() > 0.86 }));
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

/** Recruiter-run coins: spinning gold coins floating along the rooftop route; collecting awards a spark. */
export const HERO_COINS = Array.from({ length: 14 }, (_, i) => ({
  id: `coin-${i}`,
  x: 430 + i * 200,
  yOff: 95 + (i % 3) * 42,
}));

const VENTS = [520, 1180, 1740, 2320, 2860];
const CAT_X = 1180;
const PIGEONS = [760, 1660, 2240];
const PUDDLES = [240, 880, 1360, 1960, 2520, 2920];

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Two-tone building face: lit left portion, shaded right portion. */
function twoTone(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, lit: string, shade: string) {
  rect(ctx, x, y, w * 0.62, h, lit);
  rect(ctx, x + w * 0.62, y, w * 0.38, h, shade);
  rect(ctx, x, y, w, 4, shade); // parapet shadow line
}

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

export const HERO_BLOCKS = [
  { id: "hero-q-0", x: 600, topDy: 170 },
  { id: "hero-q-1", x: 1500, topDy: 170 },
  { id: "hero-q-2", x: 2400, topDy: 170 },
];

export type SceneOpts = {
  W: number; H: number; camX: number; t: number; progress: number;
  groundY: number; bitX: number; density: 1 | 0.5;
  collected: Set<string>;
  rain?: boolean;
  flash?: { x: number; y: number } | null;
  usedBlocks?: Set<string>;
  hoverId?: string | null;
};

export function drawScene(ctx: CanvasRenderingContext2D, o: SceneOpts) {
  const { W, H, camX, t, progress, groundY } = o;
  const starCount = o.density === 1 ? STARS.length : 60;

  // Sky — vertical gradient + dither bands (checkerboard rows every 6px, fading near horizon)
  const warm = progress * 0.18;
  const grad = ctx.createLinearGradient(0, 0, 0, groundY);
  grad.addColorStop(0, mix(C.skyTop, "#3A2B5C", warm));
  grad.addColorStop(1, C.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#FFFFFF";
  for (let by = 6; by < groundY * 0.72; by += 12) {
    const a = 0.05 * (1 - by / (groundY * 0.72));
    if (a <= 0.01) continue;
    ctx.globalAlpha = a;
    for (let bx = ((by / 12) % 2) * 6; bx < W; bx += 12) ctx.fillRect(bx, by, 6, 6);
  }
  ctx.globalAlpha = 1;

  // Stars (0.02) — twinkle + a few sparkle crosses
  for (let i = 0; i < starCount; i++) {
    const s = STARS[i];
    const sx = mod(s.x * (WORLD_WIDTH + W) - camX * 0.02, W + 24) - 12;
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * (6.283 / s.cyc) + s.ph));
    rect(ctx, sx, s.y * groundY, s.big ? 5 : 3, s.big ? 5 : 3, C.star);
    if (s.big) {
      rect(ctx, sx - 5, s.y * groundY + 2, 15, 2, C.star);
      rect(ctx, sx + 2, s.y * groundY - 5, 2, 15, C.star);
    }
  }
  ctx.globalAlpha = 1;

  // Shooting star: one streak every ~9s (deterministic per cycle, screen space)
  const shootCycle = Math.floor(t / 9), shootT = t % 9;
  if (shootT < 0.8) {
    const sx0 = ((shootCycle * 373) % 1000) + 120, sy0 = 50 + ((shootCycle * 97) % 130);
    ctx.globalAlpha = (1 - shootT / 0.8) * 0.9;
    for (let i = 0; i < 7; i++) {
      const seg = 1 - i / 7;
      rect(ctx, sx0 - shootT * 260 - i * 14, sy0 + shootT * 90 + i * 5, 12 * seg + 2, 2.5, i === 0 ? C.star : C.door);
    }
    ctx.globalAlpha = 1;
  }

  // Moon (0.05) — stacked-row pixel disc, craters, pulsing diamond halo
  const mx = W - 120 - mod(camX * 0.05, 80), my = 52;
  ctx.globalAlpha = 0.10 + 0.07 * Math.sin(t * (6.283 / 6));
  ctx.fillStyle = C.moon;
  ctx.beginPath();
  ctx.moveTo(mx + 24, my - 16); ctx.lineTo(mx + 64, my + 24); ctx.lineTo(mx + 24, my + 64); ctx.lineTo(mx - 16, my + 24);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  const moonRows: [number, number][] = [[14, 8], [4, 18], [0, 12], [0, 24], [0, 12], [4, 8]];
  let mry = my;
  for (const [off, hh] of moonRows) {
    rect(ctx, mx + off, mry, 48 - off * 2, hh, C.moon);
    mry += hh;
  }
  rect(ctx, mx + 30, my + 14, 12, 12, C.moonShade);
  rect(ctx, mx + 12, my + 34, 8, 8, C.moonShade);
  rect(ctx, mx + 36, my + 40, 6, 6, C.moonShade);

  // Clouds (0.1) — two-tone flat-bottom pixel clouds
  for (const cl of CLOUDS) {
    const span = WORLD_WIDTH + W;
    const x = mod(cl.x - t * cl.v - camX * 0.1, span) - 120;
    const y = cl.y, s = cl.s;
    rect(ctx, x + 26 * s, y - 8 * s, 56 * s, 12 * s, "#2F3670");
    rect(ctx, x, y, 108 * s, 16 * s, "#232862");
    rect(ctx, x + 12 * s, y + 14 * s, 82 * s, 8 * s, "#1D2148");
  }

  // Blimp (every 25s) + sliced sine banner
  const blimpPhase = t % 25;
  if (blimpPhase < 12) {
    const bp = blimpPhase / 12;
    const bx = -260 + bp * (W + 520) - mod(camX * 0.08, 200);
    const by = 84 + Math.sin(t * 0.8) * 5;
    rect(ctx, bx + 12, by - 8, 96, 10, C.haze);
    rect(ctx, bx, by, 120, 30, C.haze);
    rect(ctx, bx + 12, by + 28, 96, 8, "#5A4A80");
    rect(ctx, bx - 14, by + 6, 16, 18, C.alert);
    rect(ctx, bx + 44, by + 30, 34, 12, C.roofEdge);
    rect(ctx, bx + 30, by + 10, 10, 8, C.signal); rect(ctx, bx + 62, by + 10, 10, 8, C.spark);
    rect(ctx, bx + 100, by + 12, 8, 8, C.ink);
    const banner = getBanner();
    const bw = 300, bh = 24;
    const bnx = bx + 130, bny = by + 44;
    ctx.strokeStyle = C.dim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx + 116, by + 28); ctx.lineTo(bnx, bny + 4); ctx.stroke();
    const sliceW = 4;
    for (let sx = 0; sx < bw; sx += sliceW) {
      const oy = Math.sin(sx * 0.045 + t * 6) * 5;
      ctx.drawImage(banner, (sx / bw) * banner.width, 0, (sliceW / bw) * banner.width, banner.height, bnx + sx, bny + oy, sliceW, bh);
    }
  }

  // Far skyline (0.15) — two-tone, windows toggle 2–5s, roof clutter silhouettes
  for (const b of FAR) {
    const x = b.x - camX * 0.15;
    if (x + b.w < -20 || x > W + 20) continue;
    const top = groundY - b.h;
    twoTone(ctx, x, top, b.w, b.h, C.farLit, C.farShade);
    // clutter: tank / antenna / AC block on some roofs
    const cl = hash1(b.seed * 3);
    if (cl > 0.55) rect(ctx, x + b.w * 0.2, top - 16, 22, 16, C.farShade);
    if (cl > 0.75) { rect(ctx, x + b.w * 0.7, top - 26, 3, 26, C.farShade); rect(ctx, x + b.w * 0.7 - 3, top - 30, 9, 6, Math.sin(t * 2 + b.seed) > 0 ? C.alert : C.farShade); }
    if (cl < 0.3) rect(ctx, x + b.w * 0.45, top - 10, 18, 10, C.farShade);
    for (let wy = 12; wy < b.h - 14; wy += 20) {
      for (let wx = 10; wx < b.w - 14; wx += 22) {
        const period = 2 + (b.seed + wx) % 3 + (wy % 5) * 0.4;
        const h = hash1(b.seed * 91 + wx * 3 + wy + Math.floor(t / period) * 17);
        if (h > 0.30) rect(ctx, x + wx, top + wy, 8, 10, h > 0.92 ? C.windowCool : C.window);
      }
    }
  }

  // Hills + creek band with shimmer (0.3 base)
  ctx.fillStyle = C.haze;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= W; x += 40) {
    const y = groundY - 26 - Math.sin((x + camX * 0.3) * 0.008) * 22 - Math.sin((x + camX * 0.3) * 0.02) * 8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, groundY);
  ctx.closePath();
  ctx.fill();
  rect(ctx, 0, groundY - 8, W, 8, C.creek);
  for (let i = 0; i < 26; i++) {
    const sx = mod(i * 173 - camX * 0.3 + Math.sin(t * 1.7 + i) * 6, W + 40) - 20;
    rect(ctx, sx, groundY - 5, 14, 2, "#BFEAFF", );
  }

  // Creek bridge (0.3) + train every 14s with lit windows and headlamp
  const bridgeX = 1500 - camX * 0.3;
  if (bridgeX > -400 && bridgeX < W + 400) {
    rect(ctx, bridgeX, groundY - 52, 340, 8, C.creek);
    rect(ctx, bridgeX, groundY - 56, 340, 4, "#2F3670");
    for (let i = 0; i < 6; i++) {
      rect(ctx, bridgeX + 24 + i * 58, groundY - 86, 4, 36, C.creek);
      rect(ctx, bridgeX + 20 + i * 58, groundY - 94, 12, 10, Math.sin(t * 2 + i) > -0.3 ? C.spark : C.creek);
    }
    rect(ctx, bridgeX + 30, groundY - 52, 10, 44, "#232862");
    rect(ctx, bridgeX + 300, groundY - 52, 10, 44, "#232862");
    const trainPhase = t % 14;
    if (trainPhase < 7) {
      const tp = trainPhase / 7;
      const tx = bridgeX - 220 + tp * 640;
      rect(ctx, tx, groundY - 80, 150, 26, C.signal);
      rect(ctx, tx, groundY - 80, 150, 6, "#8FE3B0");
      for (let i = 0; i < 6; i++) rect(ctx, tx + 10 + i * 24, groundY - 74, 14, 12, C.ink);
      rect(ctx, tx + 150, groundY - 76, 12, 18, C.spark);
      ctx.globalAlpha = 0.25;
      rect(ctx, tx + 162, groundY - 72, 26, 10, C.spark);
      ctx.globalAlpha = 1;
      rect(ctx, tx - 30, groundY - 84, 30, 22, "#2F7A5B");
    }
  }

  // Near buildings (0.6) — two-tone, tanks, dishes, AC units, laundry spans
  for (const b of NEAR) {
    const x = b.x - camX * 0.6;
    if (x + b.w < -30 || x > W + 30) continue;
    const top = groundY - b.h;
    twoTone(ctx, x, top, b.w, b.h, C.nearLit, C.nearShade);
    // water tank with legs + lid
    const tankX = x + b.w * 0.16;
    rect(ctx, tankX + 2, top - 12, 4, 12, C.nearShade); rect(ctx, tankX + 24, top - 12, 4, 12, C.nearShade);
    rect(ctx, tankX, top - 38, 34, 26, C.nearShade);
    rect(ctx, tankX - 3, top - 44, 40, 7, C.roofEdge);
    // rooftop garden box with flower dots (some buildings)
    if (b.seed % 2 === 0) {
      const gx = x + b.w * 0.55;
      rect(ctx, gx, top - 12, 52, 12, "#5A4A2F");
      rect(ctx, gx - 3, top - 16, 58, 6, C.signal);
      for (let fi = 0; fi < 5; fi++) rect(ctx, gx + 4 + fi * 11, top - 20, 5, 5, fi % 2 ? C.spark : C.alert);
    }
    // dish antenna on some roofs
    if (b.seed % 3 === 0) {
      rect(ctx, x + b.w * 0.66, top - 26, 4, 26, C.nearShade);
      ctx.fillStyle = C.haze;
      ctx.beginPath(); ctx.arc(x + b.w * 0.66 + 2, top - 34, 13, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(x + b.w * 0.66 + 2, top - 34); ctx.fill();
      rect(ctx, x + b.w * 0.66, top - 36, 3, 3, C.spark);
    }
    // AC units + pipes on facade
    for (let k = 0; k < 2; k++) {
      const ay = top + 40 + k * 52 + (b.seed % 17);
      if (ay < groundY - 20) {
        rect(ctx, x + 14 + k * (b.w * 0.45), ay, 26, 18, C.roofEdge);
        rect(ctx, x + 18 + k * (b.w * 0.45), ay + 5, 18, 3, C.nearShade);
      }
    }
    rect(ctx, x + b.w - 14, top + 10, 5, b.h - 22, C.pipe);
    // antenna blink
    rect(ctx, x + b.w * 0.62, top - 44, 4, 44, C.nearShade);
    rect(ctx, x + b.w * 0.62 - 3, top - 52, 10, 10, Math.sin(t * 2.4 + b.seed) > 0 ? C.alert : C.nearShade);
    // windows varied temps
    const wr = mulberry32(b.seed * 31);
    for (let wy = 16; wy < b.h - 18; wy += 26) {
      for (let wx = 12; wx < b.w - 16; wx += 30) {
        const v = wr();
        if (v > 0.55) rect(ctx, x + wx, top + wy, 11, 14, v > 0.9 ? C.windowCool : C.window);
        else if (v > 0.45) rect(ctx, x + wx, top + wy, 11, 14, "#0D1029");
      }
    }
    void wr;
  }
  // Laundry spans between near buildings (swaying cloths on a line)
  for (let span = 0; span < 3; span++) {
    const baseX = span * 1150 + 300 - camX * 0.6;
    const x1 = mod(baseX, W + 900) - 450;
    if (x1 < -500 || x1 > W + 200) continue;
    const y1 = groundY - 210 + (span % 2) * 40;
    ctx.strokeStyle = C.haze; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(x1 + 190, y1 + 26, x1 + 380, y1 + 4); ctx.stroke();
    const clothCols = [C.cloth1, C.cloth2, C.cloth3];
    for (let cIdx = 0; cIdx < 4; cIdx++) {
      const cxp = x1 + 36 + cIdx * 88;
      const sway = Math.sin(t * 1.9 + span * 3 + cIdx) * 4;
      const cyy = y1 + 10 + cIdx * 2;
      rect(ctx, cxp + sway, cyy, 30, 36, clothCols[cIdx % 3]);
      rect(ctx, cxp + sway, cyy, 30, 5, C.ink, );
    }
  }

  // Billboards (0.8) — physical signs on posts with brackets, bolts, base weights
  for (const b of BILLBOARDS) {
    const x = b.x - camX * 0.8;
    if (x < -340 || x > W + 80) continue;
    const signY = groundY - 150;
    // warp pipe support: green pipe with rim under the sign
    const pipeX = x + BILLBOARD_W / 2 - 21, pipeTop = signY + BILLBOARD_H;
    rect(ctx, pipeX + 4, pipeTop + 16, 34, groundY - pipeTop - 16, "#256A4C");
    rect(ctx, pipeX - 4, pipeTop, 50, 18, "#3FA34D");
    rect(ctx, pipeX - 4, pipeTop, 50, 5, "#7BC96F");
    rect(ctx, pipeX + 6, pipeTop + 20, 8, groundY - pipeTop - 20, "#1E5B3E");
    const nearBit = Math.abs(o.bitX - (b.x + BILLBOARD_W / 2)) < 420;
    const flick = nearBit ? (Math.sin(t * 17 + b.x) > -0.85 ? 1 : 0.35) : 0.55;
    ctx.globalAlpha = flick;
    rect(ctx, x, signY, BILLBOARD_W, BILLBOARD_H, "#07091A");
    ctx.strokeStyle = C.spark; ctx.lineWidth = 3;
    ctx.strokeRect(x + 3, signY + 3, BILLBOARD_W - 6, BILLBOARD_H - 6);
    // corner bolts
    rect(ctx, x + 9, signY + 9, 6, 6, C.dim); rect(ctx, x + BILLBOARD_W - 15, signY + 9, 6, 6, C.dim);
    rect(ctx, x + 9, signY + BILLBOARD_H - 15, 6, 6, C.dim); rect(ctx, x + BILLBOARD_W - 15, signY + BILLBOARD_H - 15, 6, 6, C.dim);
    // top lamp dots
    for (let li = 0; li < 4; li++) rect(ctx, x + 34 + li * 56, signY - 10, 10, 10, nearBit ? C.spark : C.haze);
    ctx.fillStyle = nearBit ? C.spark : C.door;
    ctx.font = `bold ${Math.max(13, Math.floor(BILLBOARD_W / (b.label.length * 0.62)))}px monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(b.label, x + BILLBOARD_W / 2, signY + BILLBOARD_H / 2);
    ctx.globalAlpha = 1;
    if (o.hoverId === b.id) {
      // hover glow: pulsing gold frame + corner brackets (recruiter affordance)
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 6);
      ctx.strokeStyle = C.spark; ctx.lineWidth = 6;
      ctx.strokeRect(x - 8, signY - 8, BILLBOARD_W + 16, BILLBOARD_H + 16);
      ctx.globalAlpha = 1;
      const bY = signY + BILLBOARD_H + 26;
      rect(ctx, x + BILLBOARD_W / 2 - 34, bY, 68, 6, C.spark);
    }
    // wooden finger signpost under the board (diegetic doorway marker)
    const spX = x + 76, spY = groundY - 96;
    rect(ctx, spX + 34, spY + 24, 8, 72, C.wood);
    rect(ctx, spX, spY, 86, 24, C.wood);
    rect(ctx, spX, spY, 86, 4, "#A8824C");
    // arrow head pointing forward (direction of travel)
    rect(ctx, spX + 86, spY + 5, 12, 14, C.wood);
    rect(ctx, spX + 98, spY + 9, 8, 6, C.wood);
    const accCols = ["#74C48C", "#8ED2F2", "#F8CC47", "#F29B38", "#B9AEE6", "#E14B3B"];
    const bIdx = BILLBOARDS.findIndex((bb) => bb.id === b.id);
    rect(ctx, spX + 8, spY + 8, 22, 8, accCols[bIdx % accCols.length]);
    rect(ctx, spX + 38, spY + 8, 30, 8, "#5A4A2F");
  }

  // Route coins (spinning, collectible) — drawn in front of billboards, behind Bit
  for (let ci = 0; ci < HERO_COINS.length; ci++) {
    const coin = HERO_COINS[ci];
    if (o.collected.has(coin.id)) continue;
    const cx = coin.x - camX;
    if (cx < -30 || cx > W + 30) continue;
    const cy = groundY - coin.yOff + Math.sin(t * 3 + ci * 1.3) * 5;
    const squish = Math.abs(Math.sin(t * 4 + ci * 0.9));
    const rw = 4 + 7 * squish, rh = 11;
    ctx.globalAlpha = 0.16;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw + 6, rh + 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#F8CC47"; ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#F8CC47"; ctx.fill();
    ctx.strokeStyle = "#B7791F"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(1.5, rw * 0.55), rh * 0.58, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#FFE08A"; ctx.fill();
    if (squish > 0.72) rect(ctx, cx + rw - 2, cy - rh - 4, 3, 3, C.ink);
  }

  // Rooftops (1.0) — segments, gaps+planks, panel seams, cracks, puddles, string lights
  rect(ctx, 0, groundY, W, H - groundY, C.roof);
  const segLen = 520;
  const firstSeg = Math.floor(camX / segLen) * segLen;
  for (let sx = firstSeg; sx < camX + W + segLen; sx += segLen) {
    const x = sx - camX;
    rect(ctx, x, groundY, segLen - 90, H - groundY, C.roof);
    rect(ctx, x, groundY, segLen - 90, 7, C.roofEdge);
    // panel seams
    for (let pxp = 64; pxp < segLen - 90; pxp += 64) rect(ctx, x + pxp, groundY + 16, 3, 18, C.nearShade);
    // cracks (deterministic short polylines)
    const cr = mulberry32(Math.floor(sx / 10) + 99);
    ctx.strokeStyle = C.nearShade; ctx.lineWidth = 2;
    for (let cIdx = 0; cIdx < 2; cIdx++) {
      let cxp = x + 40 + cr() * (segLen - 180);
      let cyp = groundY + 12 + cr() * 22;
      ctx.beginPath(); ctx.moveTo(cxp, cyp);
      for (let sIdx = 0; sIdx < 4; sIdx++) { cxp += 10 + cr() * 14; cyp += (cr() - 0.4) * 8; ctx.lineTo(cxp, cyp); }
      ctx.stroke();
    }
    // gap + plank bridge with rope rails
    rect(ctx, x + segLen - 90, groundY + 4, 90, H - groundY - 4, "#07091A");
    ctx.save();
    ctx.translate(x + segLen - 90, groundY + 2);
    ctx.rotate(0.02);
    rect(ctx, -6, -4, 102, 8, C.wood);
    rect(ctx, -6, -4, 102, 3, "#A8824C");
    ctx.restore();
    ctx.strokeStyle = C.haze; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + segLen - 88, groundY - 16); ctx.quadraticCurveTo(x + segLen - 45, groundY - 26, x + segLen - 2, groundY - 16); ctx.stroke();
    // crates + barrel
    const cSeed = sx / 10;
    if (hash1(cSeed) > 0.12) {
      const cx = x + 60 + hash1(cSeed + 1) * 240;
      rect(ctx, cx, groundY - 26, 26, 26, C.crate);
      rect(ctx, cx + 3, groundY - 23, 20, 20, C.roofEdge);
      rect(ctx, cx + 3, groundY - 23, 20, 4, C.haze);
      if (hash1(cSeed + 2) > 0.5) rect(ctx, cx + 5, groundY - 48, 22, 22, C.crate);
      if (hash1(cSeed + 3) > 0.6) { rect(ctx, cx + 34, groundY - 30, 16, 30, C.pipe); rect(ctx, cx + 34, groundY - 34, 16, 5, C.roofEdge); }
    }
  }
  // puddles with sky reflection + sparkle
  for (const px0 of PUDDLES) {
    const x = px0 - camX;
    if (x < -160 || x > W + 160) continue;
    rect(ctx, x, groundY + 22, 120, 8, C.puddle);
    rect(ctx, x + 12, groundY + 24, 96, 3, "#5CC8FF");
    if (Math.sin(t * 2 + px0) > 0.55) rect(ctx, x + 30 + (px0 % 40), groundY + 23, 14, 2, C.spark);
  }
  // string lights sagging between vents
  for (let li = 0; li < VENTS.length - 1; li++) {
    const x1 = VENTS[li] + 14 - camX, x2 = VENTS[li + 1] - 14 - camX;
    if (x2 < -40 || x1 > W + 40) continue;
    const y1 = groundY - 52;
    ctx.strokeStyle = "#07091A"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 + 30, x2, y1); ctx.stroke();
    for (let dI = 1; dI < 8; dI++) {
      const f = dI / 8;
      const lx = x1 + (x2 - x1) * f;
      const ly = y1 + 30 * 2 * f * (1 - f);
      const on = Math.sin(t * 3 + li * 7 + dI * 1.7) > -0.4;
      rect(ctx, lx - 3, ly, 6, 9, on ? C.spark : C.roofEdge);
    }
  }

  // Vents + steam puffs
  for (const vx of VENTS) {
    const x = vx - camX;
    if (x < -90 || x > W + 90) continue;
    rect(ctx, x, groundY - 34, 26, 34, C.roofEdge);
    rect(ctx, x + 3, groundY - 30, 4, 30, C.nearShade);
    rect(ctx, x - 4, groundY - 40, 34, 8, C.haze);
    for (let i = 0; i < 3; i++) {
      const ph = ((t * 0.5 + i / 3 + vx * 0.001) % 1);
      ctx.globalAlpha = 0.5 * (1 - ph);
      const s = 8 + ph * 26;
      rect(ctx, x + 6 + ph * 18, groundY - 44 - ph * 46, s, s * 0.7, "#B9B6D6");
    }
    ctx.globalAlpha = 1;
  }

  // Cat — head + tail flick as Bit passes
  {
    const x = CAT_X - camX;
    if (x > -80 && x < W + 80) {
      const look = clamp((o.bitX - CAT_X) / 220, -1, 1);
      rect(ctx, x, groundY - 16, 30, 16, "#2F3670");
      rect(ctx, x + 4, groundY - 20, 20, 5, "#3D477E");
      const tailLift = Math.sin(t * 3.1) > 0.6 ? -8 : 0;
      rect(ctx, x + 28, groundY - 14 + tailLift * 0.4, 18, 5, "#2F3670");
      rect(ctx, x + 40, groundY - 24 + tailLift, 6, 12, "#2F3670");
      const hx = x + 2 + (look > 0 ? 6 : 0);
      rect(ctx, hx, groundY - 30, 18, 15, "#2F3670");
      rect(ctx, hx + 2, groundY - 36, 5, 7, "#2F3670"); rect(ctx, hx + 12, groundY - 36, 5, 7, "#2F3670");
      rect(ctx, hx + (look >= 0 ? 11 : 3), groundY - 24, 4, 4, C.signal);
    }
  }

  // Pigeons — burst upward with wing flap as Bit closes in
  for (const px0 of PIGEONS) {
    const x0 = px0 - camX;
    if (x0 < -120 || x0 > W + 160) continue;
    const dist = o.bitX - px0;
    const lift = dist > -40 && dist < 260 ? Math.pow(1 - Math.abs(dist - 110) / 170, 1) : 0;
    const fly = clamp(lift, 0, 1);
    const pxp = x0 + fly * 150, pyp = groundY - 26 - fly * 130;
    const flap = Math.sin(t * 14 + px0) > 0 ? -8 : 6;
    rect(ctx, pxp, pyp, 22, 12, "#B9B6D6");
    rect(ctx, pxp + 4, pyp + 3, 12, 5, "#8E8BB8");
    rect(ctx, pxp + 16, pyp - 6, 10, 9, "#6B5B95");
    rect(ctx, pxp + 23, pyp - 4, 4, 5, C.spark);
    rect(ctx, pxp + 2, pyp - 4 + flap, 16, 5, "#6B5B95");
    if (fly < 0.05) { rect(ctx, pxp + 6, pyp + 12, 3, 7, C.spark); rect(ctx, pxp + 14, pyp + 12, 3, 7, C.spark); }
  }

  // Hero ?-blocks (P38): bonkable from below during the pinned walk
  for (const hb of HERO_BLOCKS) {
    const bx = hb.x - camX;
    if (bx < -80 || bx > W + 80) continue;
    const by = groundY - hb.topDy;
    const used = o.usedBlocks?.has(hb.id);
    if (used) {
      rect(ctx, bx, by, 44, 44, "#9A6A48");
      rect(ctx, bx, by, 44, 5, "#B0825A");
      rect(ctx, bx + 5, by + 5, 4, 4, "#5A3E26"); rect(ctx, bx + 35, by + 5, 4, 4, "#5A3E26");
      rect(ctx, bx + 5, by + 35, 4, 4, "#5A3E26"); rect(ctx, bx + 35, by + 35, 4, 4, "#5A3E26");
    } else {
      const shim = 0.85 + 0.15 * Math.sin(t * 5 + hb.x);
      ctx.globalAlpha = shim;
      rect(ctx, bx, by, 44, 44, "#F8CC47");
      ctx.globalAlpha = 1;
      rect(ctx, bx, by, 44, 5, "#FFE38A");
      rect(ctx, bx, by + 39, 44, 5, "#D9A416");
      rect(ctx, bx, by, 5, 44, "#FFE38A");
      rect(ctx, bx + 39, by, 5, 44, "#D9A416");
      ctx.fillStyle = "#15111F";
      ctx.font = "bold 30px monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("?", bx + 22, by + 24);
    }
  }

  // Route sparks — layered diamond sparkle, bob with sine (every 4th is a spinning coin)
  for (let sparkIdx = 0; sparkIdx < ROUTE_SPARKS.length; sparkIdx++) {
    const s = ROUTE_SPARKS[sparkIdx];
    if (o.collected.has(s.id)) continue;
    const x = s.x - camX;
    if (x < -40 || x > W + 40) continue;
    const y = groundY - s.yOff + Math.sin(t * 2.2 + s.x * 0.01) * 6;
    if (sparkIdx % 4 === 3) {
      // spinning coin (P38): width oscillates with the spin
      const cw = 6 + Math.abs(Math.sin(t * 4 + s.x)) * 14;
      rect(ctx, x - cw / 2, y - 12, cw, 24, C.spark);
      rect(ctx, x - cw / 2, y - 12, cw, 4, "#FFE38A");
      rect(ctx, x - cw / 2, y + 8, cw, 4, "#D9A416");
      if (cw > 12) rect(ctx, x - 2, y - 5, 4, 10, "#B57E0A");
      continue;
    }
    const pulse = 1 + Math.sin(t * 3 + s.x) * 0.18;
    ctx.fillStyle = C.spark;
    ctx.beginPath();
    ctx.moveTo(x, y - 15 * pulse); ctx.lineTo(x + 5 * pulse, y - 5 * pulse); ctx.lineTo(x + 15 * pulse, y);
    ctx.lineTo(x + 5 * pulse, y + 5 * pulse); ctx.lineTo(x, y + 15 * pulse); ctx.lineTo(x - 5 * pulse, y + 5 * pulse);
    ctx.lineTo(x - 15 * pulse, y); ctx.lineTo(x - 5 * pulse, y - 5 * pulse);
    ctx.closePath(); ctx.fill();
    rect(ctx, x - 3, y - 3, 6, 6, C.ink);
  }

  // Rain (P21): slanted streaks + splash rings on the rooftop line
  if (o.rain) {
    ctx.strokeStyle = "rgba(174,194,224,0.55)";
    ctx.lineWidth = 1.6;
    const drops = o.density === 1 ? 90 : 45;
    ctx.beginPath();
    for (let i = 0; i < drops; i++) {
      const rx = hash1(i * 7.7 + Math.floor(t * 9) * 13.1) * (W + 120) - 60;
      const ry = hash1(i * 11.3 + Math.floor(t * 13) * 7.7) * groundY;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 17);
    }
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const sx = hash1(i * 19.7 + Math.floor(t * 2.4) * 31) * W;
      const ph2 = (t * 1.8 + i * 0.37) % 1;
      ctx.globalAlpha = 0.4 * (1 - ph2);
      ctx.strokeStyle = "#8ED2F2";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sx, groundY + 6, 4 + ph2 * 12, 2.5 + ph2 * 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Foreground silhouettes (1.3) — dark rooftop corners framing the walkway + sagging cable
  ctx.fillStyle = "#07091A";
  const fgL = mod(-camX * 1.3, 900);
  for (let i = -1; i < 3; i++) {
    const bx = i * 900 - fgL - 100;
    ctx.fillRect(Math.round(bx), Math.round(groundY + 26), 340, H - groundY - 26);
    ctx.fillRect(Math.round(bx + 40), Math.round(groundY + 2), 90, 26); // rooftop bulkhead
    ctx.fillRect(Math.round(bx + 200), Math.round(groundY + 12), 50, 16); // vent box
  }
  ctx.strokeStyle = "#07091A"; ctx.lineWidth = 4;
  for (let i = 0; i < 2; i++) {
    const bx = mod(i * 900 - camX * 1.3 + Math.sin(t * 0.7 + i) * 5, W + 720) - 360;
    ctx.beginPath();
    ctx.moveTo(bx, 20 + i * 30);
    ctx.quadraticCurveTo(bx + 360, 84 + i * 30 + Math.sin(t * 1.1 + i) * 5, bx + 720, 16 + i * 30);
    ctx.stroke();
  }
  // drifting leaves in foreground air
  for (let i = 0; i < 7; i++) {
    const lx = mod(i * 420 + t * (14 + i * 2) - camX * 1.3, W + 60) - 30;
    const ly = groundY - 60 - ((i * 67) % 150) + Math.sin(t * 1.6 + i * 2) * 7;
    rect(ctx, lx, ly, 8, 5, i % 2 ? C.signal : C.haze);
  }

  // Cursor flashlight (P21): darkness closes in beyond the pointer radius
  if (o.flash) {
    const r = 300;
    const fg = ctx.createRadialGradient(o.flash.x, o.flash.y, r * 0.35, o.flash.x, o.flash.y, r);
    fg.addColorStop(0, "rgba(3,5,12,0)");
    fg.addColorStop(1, "rgba(3,5,12,0.52)");
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, W, H);
  }

  // Animated film grain — sparse flickering specks, bucketed by time (P14 texture)
  const bucket = Math.floor(t * 8);
  for (let i = 0; i < 42; i++) {
    const gx = hash1(i * 17.3 + bucket * 131.7) * W;
    const gy = hash1(i * 29.1 + bucket * 57.3) * H * 0.75;
    ctx.globalAlpha = 0.05;
    rect(ctx, gx, gy, 3, 3, i % 2 ? "#F2F0FF" : "#000000");
  }
  ctx.globalAlpha = 1;
}

function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
}
