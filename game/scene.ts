/** Rooftop night scene — 5 parallax layers (spec §6), deterministic seed. */

const C = {
  skyTop: "#0f1226", skyBottom: "#1b2045", star: "#f2f0ff", moon: "#ffd166",
  far: "#2f3670", window: "#ffd166", haze: "#6b5b95", creek: "#5cc8ff",
  near: "#141836", roof: "#1b2045", roofEdge: "#2f3670", door: "#5cc8ff", doorGlow: "#ffd166", alert: "#ff6b8b",
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261213);
const STARS = Array.from({ length: 110 }, () => ({ x: rand(), y: rand() * 0.55, s: rand() > 0.8 ? 3 : 2 }));
const FAR_BUILDINGS = Array.from({ length: 26 }, (_, i) => ({
  x: i * 210 + rand() * 60, w: 120 + rand() * 90, h: 120 + rand() * 160, seed: i * 7 + 3,
}));
const NEAR_BUILDINGS = Array.from({ length: 14 }, (_, i) => ({
  x: i * 420 + rand() * 120, w: 200 + rand() * 140, h: 150 + rand() * 130, seed: i * 11 + 5,
}));

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export type Doorway = { x: number; id: string; label: string };

export const DOORWAYS: Doorway[] = [
  { x: 420, id: "builds", label: "The Arcade" },
  { x: 820, id: "side", label: "Side Quests" },
  { x: 1220, id: "operator", label: "Operator File" },
  { x: 1620, id: "kit", label: "Toolbelt" },
  { x: 2020, id: "process", label: "How I Build" },
  { x: 2400, id: "contact", label: "Send a Signal" },
];

export const HERO_SPARKS = [300, 620, 980, 1400, 1800, 2200].map((x, i) => ({
  id: `hero-${i}`,
  x,
  yOff: i % 2 === 0 ? 120 : 170, // alternating heights — some need a jump
}));

export function drawScene(
  ctx: CanvasRenderingContext2D,
  opts: { W: number; H: number; camX: number; t: number; px: number; groundY: number; activeDoor: string | null; collected: Set<string> },
) {
  const { W, H, camX, t, groundY } = opts;

  // 1. Sky + stars + moon (0.05)
  const grad = ctx.createLinearGradient(0, 0, 0, groundY);
  grad.addColorStop(0, C.skyTop);
  grad.addColorStop(1, C.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  for (const s of STARS) {
    const sx = ((s.x * 3000 - camX * 0.05) % (W + 20) + W + 20) % (W + 20) - 10;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.3 + s.x * 40));
    ctx.globalAlpha = tw;
    rect(ctx, sx, s.y * groundY, s.s, s.s, C.star);
  }
  ctx.globalAlpha = 1;
  const moonX = W - 110 - camX * 0.05 % 60, moonY = 44;
  rect(ctx, moonX, moonY, 34, 8, C.moon); rect(ctx, moonX - 6, moonY + 8, 46, 20, C.moon); rect(ctx, moonX, moonY + 28, 34, 8, C.moon);
  rect(ctx, moonX + 24, moonY + 10, 8, 8, C.skyBottom);

  // 2. Far skyline (0.15)
  for (const b of FAR_BUILDINGS) {
    const x = b.x - camX * 0.15;
    if (x + b.w < -20 || x > W + 20) continue;
    rect(ctx, x, groundY - b.h, b.w, b.h, C.far);
    const r = mulberry32(b.seed);
    for (let wy = 12; wy < b.h - 14; wy += 18) {
      for (let wx = 10; wx < b.w - 14; wx += 20) {
        if (r() > 0.72) rect(ctx, x + wx, groundY - b.h + wy, 7, 9, Math.sin(t * 0.7 + b.seed + wx) > -0.92 ? C.window : C.far);
      }
    }
  }

  // 3. Hills + creek bridge suggestion (0.3)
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
  const bridgeX = 900 - camX * 0.3;
  if (bridgeX > -200 && bridgeX < W + 200) {
    rect(ctx, bridgeX, groundY - 34, 180, 5, C.creek);
    for (let i = 0; i < 5; i++) rect(ctx, bridgeX + 18 + i * 36, groundY - 44, 3, 12, C.creek);
  }

  // 4. Near buildings with tanks/antennas/clotheslines (0.6)
  for (const b of NEAR_BUILDINGS) {
    const x = b.x - camX * 0.6;
    if (x + b.w < -30 || x > W + 30) continue;
    rect(ctx, x, groundY - b.h, b.w, b.h, C.near);
    rect(ctx, x + b.w * 0.2, groundY - b.h - 22, 26, 22, C.near); // water tank
    rect(ctx, x + b.w * 0.62, groundY - b.h - 34, 3, 34, C.near); // antenna
    rect(ctx, x + b.w * 0.62 - 2, groundY - b.h - 38, 7, 7, Math.sin(t * 2 + b.seed) > 0 ? C.alert : C.near);
    const lit = Math.sin(t * 0.9 + b.seed) > 0.2;
    if (lit) rect(ctx, x + 12, groundY - b.h + 24, 9, 12, C.window);
    // clothesline
    ctx.strokeStyle = C.haze; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 14, groundY - b.h + 52); ctx.lineTo(x + 84, groundY - b.h + 58); ctx.stroke();
    rect(ctx, x + 26, groundY - b.h + 54, 12, 14, C.haze);
    rect(ctx, x + 52, groundY - b.h + 56, 10, 12, C.door);
  }

  // 5. Playable rooftop (1.0)
  rect(ctx, 0, groundY, W, H - groundY, C.roof);
  rect(ctx, 0, groundY, W, 6, C.roofEdge);
  for (let x = -(camX % 48); x < W; x += 48) rect(ctx, x, groundY + 14, 30, 4, C.roofEdge);

  // Doorways
  for (const d of DOORWAYS) {
    const x = d.x - camX;
    if (x < -80 || x > W + 80) continue;
    const active = opts.activeDoor === d.id;
    rect(ctx, x - 4, groundY - 104, 52, 104, active ? C.doorGlow : C.door);
    rect(ctx, x + 4, groundY - 96, 36, 96, C.skyTop);
    rect(ctx, x + 16, groundY - 78, 12, 12, active ? C.doorGlow : C.door);
  }

  // Hero sparks
  for (const s of HERO_SPARKS) {
    if (opts.collected.has(s.id)) continue;
    const x = s.x - camX, y = groundY - s.yOff + Math.sin(t * 2.4 + s.x) * 4;
    if (x < -30 || x > W + 30) continue;
    rect(ctx, x - 3, y - 10, 6, 20, C.doorGlow);
    rect(ctx, x - 10, y - 3, 20, 6, C.doorGlow);
  }
}
