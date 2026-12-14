/** Sparks Run renderer (P16): lean level scene drawn in CSS px, chunky backing applied by caller. */
import { drawBit, type BitPose } from "./sprites";
import { GATE_X, steamActive, type LevelData, type LivePlatform } from "./level";

export type LevelParticle = { x: number; y: number; vx: number; vy: number; life: number; col: string; size: number };

const C = {
  skyTop: "#0F1226", skyBottom: "#2F3670", star: "#F2F0FF", moon: "#FFD166",
  far: "#232862", farLit: "#2F3670", roof: "#1B2045", roofEdge: "#2F3670", side: "#141836",
  spark: "#FFD166", signal: "#4ADE9A", steam: "#B9B6D6", wood: "#8A6D3B", crate: "#6B5B95", gate: "#FF9E7A", alert: "#FF6B8B",
};

const hash1 = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export type LevelRenderOpts = {
  W: number; H: number; camX: number; t: number; groundY: number;
  bitX: number; bitFeetY: number; pose: BitPose; face: 1 | -1; squash: boolean;
  collected: Set<string>; bonkedAt: Map<string, number>;
  checkpointIdx: number; won: boolean; particles: LevelParticle[];
  level: LevelData; movingRects: LivePlatform[];
  bossBonks?: number; bossFlyStart?: number | null;
  ghost?: { x: number; y: number; pose: BitPose } | null;
  blocks?: { x: number; top: number; type: string; bump: number }[];
  flagDrop?: number;
  grown?: boolean; starActive?: boolean;
};

export function drawLevel(ctx: CanvasRenderingContext2D, o: LevelRenderOpts) {
  const { W, H, camX, t, groundY } = o;
  const th = o.level.theme;

  // Sky gradient + dither bands
  const grad = ctx.createLinearGradient(0, 0, 0, groundY);
  grad.addColorStop(0, th.skyTop);
  grad.addColorStop(1, th.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#FFFFFF";
  for (let by = 6; by < groundY * 0.7; by += 12) {
    ctx.globalAlpha = 0.045 * (1 - by / (groundY * 0.7));
    for (let bx = ((by / 12) % 2) * 6; bx < W; bx += 12) ctx.fillRect(bx, by, 6, 6);
  }
  ctx.globalAlpha = 1;

  // Stars (hash-placed, twinkle)
  for (let i = 0; i < th.stars; i++) {
    const sx = ((hash1(i * 3.7) * 3400 - camX * 0.1) % (W + 20) + W + 20) % (W + 20) - 10;
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + i));
    rect(ctx, sx, hash1(i * 9.1) * groundY * 0.5, 3, 3, C.star);
  }
  ctx.globalAlpha = 1;

  // Celestial body per world theme
  if (th.celestial === "sun") {
    const sx = 84, sy = 46;
    ctx.globalAlpha = 0.28; rect(ctx, sx - 16, sy - 16, 86, 86, th.celestialCol); ctx.globalAlpha = 1;
    rect(ctx, sx, sy, 54, 12, th.celestialCol); rect(ctx, sx - 8, sy + 12, 70, 30, th.celestialCol); rect(ctx, sx, sy + 42, 54, 12, th.celestialCol);
  } else if (th.celestial === "duskSun") {
    const cx0 = W - 210 - (camX * 0.03) % 80, cy0 = groundY - 118;
    const rowsD: [number, number][] = [[36, 14], [10, 18], [0, 26], [0, 26], [10, 18]];
    let yy = cy0;
    for (const [off, hh] of rowsD) { rect(ctx, cx0 + off, yy, 124 - off * 2, hh, th.celestialCol); yy += hh; }
  } else if (th.celestial === "dawnSun") {
    const cx0 = W - 260 - (camX * 0.03) % 70;
    const rowsD: [number, number][] = [[44, 12], [16, 16], [0, 18], [0, 20]];
    let yy = groundY - 66;
    ctx.globalAlpha = 0.35; rect(ctx, cx0 - 24, groundY - 92, 168, 92, th.celestialCol); ctx.globalAlpha = 1;
    for (const [off, hh] of rowsD) { rect(ctx, cx0 + off, yy, 120 - off * 2, hh, th.celestialCol); yy += hh; }
  } else {
    // haloMoon: pale disc + pulsing diamond halo (Neon District)
    const mx = W - 110 - (camX * 0.04) % 60, my = 40;
    ctx.globalAlpha = 0.16 + 0.08 * Math.sin(t * 2);
    rect(ctx, mx - 14, my - 14, 72, 70, th.celestialCol); ctx.globalAlpha = 1;
    rect(ctx, mx, my, 44, 10, th.celestialCol); rect(ctx, mx - 6, my + 10, 56, 22, th.celestialCol); rect(ctx, mx, my + 32, 44, 10, th.celestialCol);
  }

  // Far skyline silhouette band (0.3)
  ctx.fillStyle = th.far;
  let fx = -(camX * 0.3 % 220);
  let fi = Math.floor(camX * 0.3 / 220);
  while (fx < W + 100) {
    const bw = 110 + hash1(fi * 7) * 90;
    const bh = 120 + hash1(fi * 13) * 150;
    ctx.fillRect(Math.round(fx), Math.round(groundY - bh), Math.round(bw), Math.round(bh));
    if (th.windows === "neon" && hash1(fi * 3.3) > 0.55) {
      // glowing neon sign on the building face
      const signCol = fi % 2 === 0 ? th.accent : "#00E5FF";
      const sgnX = fx + 12, sgnY = groundY - bh + 20;
      ctx.strokeStyle = signCol; ctx.lineWidth = 3;
      ctx.strokeRect(Math.round(sgnX), Math.round(sgnY), 36, 20);
      rect(ctx, sgnX + 6, sgnY + 6, 20, 3, signCol);
      rect(ctx, sgnX + 6, sgnY + 12, 13, 3, signCol);
    }
    fx += bw + 14;
    fi++;
  }
  // lit windows on far band
  for (let i = 0; i < 40; i++) {
    const wx = ((hash1(i * 5.3) * 3200 - camX * 0.3) % (W + 40) + W + 40) % (W + 40) - 20;
    const wy = groundY - 40 - hash1(i * 8.9) * 180;
    if (th.windows !== "none" && hash1(i * 3 + Math.floor(t / 3)) > 0.45) {
      const wcol = th.windows === "neon" ? [th.accent, "#00E5FF", "#F8CC47"][i % 3] : C.spark;
      rect(ctx, wx, wy, 7, 9, wcol);
    }
  }

  // Themed ambient atmosphere
  if (th.ambient === "embers") {
    for (let i = 0; i < 24; i++) {
      const speed = 16 + hash1(i * 1.7) * 26;
      const ex = ((hash1(i * 4.1) * 3200 - camX * 0.6) % (W + 30) + W + 30) % (W + 30) - 15;
      const ey = groundY - ((hash1(i * 6.3) * 320 + t * speed) % Math.max(80, groundY * 0.8));
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 3 + i * 1.9));
      rect(ctx, ex, ey, 3, 3, i % 2 === 0 ? "#FF9E7A" : "#FFD166");
    }
    ctx.globalAlpha = 1;
  } else if (th.ambient === "neonDust") {
    for (let i = 0; i < 30; i++) {
      const dx = ((hash1(i * 2.9) * 3200 - camX * 0.5 - t * 9) % (W + 24) + W + 24) % (W + 24) - 12;
      const dy = hash1(i * 5.1) * groundY * 0.62 + Math.sin(t * 1.6 + i * 1.4) * 7;
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 2.2 + i));
      rect(ctx, dx, dy, 3, 3, [th.accent, "#00E5FF", "#F2F0FF"][i % 3]);
    }
    ctx.globalAlpha = 1;
  } else if (th.ambient === "fireflies") {
    for (let i = 0; i < 20; i++) {
      const fx2 = (hash1(i * 7.7) * W + Math.sin(t * 0.6 + i * 2.1) * 28) % (W + 16);
      const fy2 = groundY * 0.32 + hash1(i * 3.9) * groundY * 0.34 + Math.cos(t * 0.8 + i * 1.7) * 13;
      const blink = Math.max(0, Math.sin(t * 2 + i * 1.7));
      ctx.globalAlpha = blink * 0.9;
      rect(ctx, fx2, fy2, 4, 4, i % 2 === 0 ? "#B8FF9E" : "#FFD166");
    }
    ctx.globalAlpha = 1;
  } else if (th.ambient === "clouds") {
    for (let i = 0; i < 6; i++) {
      const cxp = ((hash1(i * 4.7) * 2800 - camX * 0.22 - t * 5) % (W + 320) + W + 320) % (W + 320) - 160;
      const cyy = 34 + hash1(i * 8.3) * 104;
      const cw = 86 + hash1(i * 2.2) * 70;
      ctx.globalAlpha = 0.92;
      rect(ctx, cxp, cyy + 12, cw, 18, "#FFFFFF");
      rect(ctx, cxp + 14, cyy, cw * 0.5, 16, "#FFFFFF");
      rect(ctx, cxp + 8, cyy + 30, cw - 16, 6, "#DCEFFB");
    }
    ctx.globalAlpha = 1;
  }

  // Bumpable blocks (P35): bricks / ?-blocks / used, with bump shake offsets
  for (const b of o.blocks ?? []) {
    if (b.type === "broken") continue;
    const bx = b.x - camX;
    if (bx < -60 || bx > W + 60) continue;
    const by = b.top + b.bump;
    const BS = 44;
    if (b.type === "brick") {
      rect(ctx, bx, by, BS, BS, "#B85C2E");
      rect(ctx, bx, by, BS, 5, "#D97E4A");
      rect(ctx, bx, by + BS - 5, BS, 5, "#8A3E1E");
      ctx.fillStyle = "#7A3416";
      ctx.fillRect(Math.round(bx), Math.round(by + 14), BS, 3);
      ctx.fillRect(Math.round(bx), Math.round(by + 29), BS, 3);
      ctx.fillRect(Math.round(bx + 21), Math.round(by), 3, 14);
      ctx.fillRect(Math.round(bx + 10), Math.round(by + 17), 3, 12);
      ctx.fillRect(Math.round(bx + 32), Math.round(by + 17), 3, 12);
      ctx.fillRect(Math.round(bx + 21), Math.round(by + 32), 3, 12);
    } else if (b.type === "question") {
      const shimmer = 0.85 + 0.15 * Math.sin(t * 5 + b.x);
      ctx.globalAlpha = shimmer;
      rect(ctx, bx, by, BS, BS, "#F8CC47");
      ctx.globalAlpha = 1;
      rect(ctx, bx, by, BS, 5, "#FFE38A");
      rect(ctx, bx, by + BS - 5, BS, 5, "#D9A416");
      rect(ctx, bx, by, 5, BS, "#FFE38A");
      rect(ctx, bx + BS - 5, by, 5, BS, "#D9A416");
      ctx.fillStyle = "#15111F";
      ctx.font = "bold 30px monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("?", bx + BS / 2, by + BS / 2 + 2);
      rect(ctx, bx + 5, by + 5, 4, 4, "#15111F"); rect(ctx, bx + BS - 9, by + 5, 4, 4, "#15111F");
      rect(ctx, bx + 5, by + BS - 9, 4, 4, "#15111F"); rect(ctx, bx + BS - 9, by + BS - 9, 4, 4, "#15111F");
    } else {
      rect(ctx, bx, by, BS, BS, "#9A6A48");
      rect(ctx, bx, by, BS, 5, "#B0825A");
      rect(ctx, bx + 5, by + 5, 4, 4, "#5A3E26"); rect(ctx, bx + BS - 9, by + 5, 4, 4, "#5A3E26");
      rect(ctx, bx + 5, by + BS - 9, 4, 4, "#5A3E26"); rect(ctx, bx + BS - 9, by + BS - 9, 4, 4, "#5A3E26");
    }
  }

  // Sunrise gate (end of course)
  {
    const gx = o.level.gateX - camX;
    if (gx > -220 && gx < W + 220) {
      const glow = o.won ? 0.85 : 0.45 + 0.12 * Math.sin(t * 2);
      ctx.globalAlpha = glow * 0.5;
      rect(ctx, gx - 30, groundY - 190, 150, 190, C.gate);
      ctx.globalAlpha = 1;
      rect(ctx, gx - 8, groundY - 170, 10, 170, C.wood);
      rect(ctx, gx + 88, groundY - 170, 10, 170, C.wood);
      rect(ctx, gx - 14, groundY - 196, 118, 34, C.wood);
      rect(ctx, gx - 14, groundY - 196, 118, 5, "#A8824C");
      ctx.fillStyle = "#FFF7E6";
      ctx.font = "bold 17px monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(o.level.id === "3" ? "BLOCK PARTY" : "SUNRISE GATE", gx + 45, groundY - 178);
      if (o.level.id === "3") {
        // flagpole beside the arch: ball top, waving flag slides down on win
        const poleX = gx + 128;
        rect(ctx, poleX, groundY - 210, 6, 210, "#B9B6D6");
        rect(ctx, poleX - 5, groundY - 224, 16, 16, "#F8CC47");
        const drop = (o.flagDrop ?? 0) * 150;
        const wave = Math.sin(t * 6) * 3;
        ctx.fillStyle = "#4ADE9A";
        ctx.beginPath();
        ctx.moveTo(poleX + 6, groundY - 208 + drop);
        ctx.lineTo(poleX + 52, groundY - 196 + drop + wave);
        ctx.lineTo(poleX + 6, groundY - 182 + drop);
        ctx.closePath(); ctx.fill();
        rect(ctx, poleX - 14, groundY - 8, 34, 8, "#2F3670");
      }
      // sun disc behind gate
      ctx.fillStyle = C.spark;
      ctx.beginPath(); ctx.arc(gx + 45, groundY - 60, 30, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Wind zone streaks (Level 2): fast horizontal lines showing push direction
  if (o.level.wind) {
    const wz = o.level.wind;
    ctx.strokeStyle = "rgba(174,194,224,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 22; i++) {
      const wx = wz.x1 - camX + ((hash1(i * 7.3) * 360 + t * 340 * Math.sign(wz.force)) % 360);
      const wy = groundY - 30 - hash1(i * 11.7) * 150;
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.sign(wz.force) * 26, wy);
    }
    ctx.stroke();
  }

  // Moving platforms (P26): wood deck + dashed travel track + end arrows
  for (const mp of o.movingRects) {
    const x1 = mp.x1 - camX;
    if (x1 + (mp.x2 - mp.x1) < -40 || x1 > W + 40) continue;
    // track line
    ctx.strokeStyle = "rgba(255,209,102,0.5)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(x1 - 30, mp.top + 6);
    ctx.lineTo(x1 + (mp.x2 - mp.x1) + 30, mp.top + 6);
    ctx.stroke();
    ctx.setLineDash([]);
    rect(ctx, x1, mp.top, mp.x2 - mp.x1, 12, C.wood);
    rect(ctx, x1, mp.top, mp.x2 - mp.x1, 4, "#A8824C");
    rect(ctx, x1 + 6, mp.top + 12, 8, 18, th.side);
    rect(ctx, x1 + (mp.x2 - mp.x1) - 14, mp.top + 12, 8, 18, th.side);
  }

  // Platforms (segments) with top surface, side shade, support struts
  for (const seg of o.level.segments) {
    const x1 = seg.x1 - camX, x2 = seg.x2 - camX;
    if (x2 < -40 || x1 > W + 40) continue;
    const top = groundY - seg.dy;
    rect(ctx, x1, top, x2 - x1, H - top, th.roof);
    rect(ctx, x1, top, x2 - x1, 7, th.roofEdge);
    rect(ctx, x1, top + 7, x2 - x1, 10, th.side);
    // struts below raised segments
    if (seg.dy > 0) {
      for (let sxp = x1 + 30; sxp < x2 - 20; sxp += 90) {
        rect(ctx, sxp, top + 16, 8, H - top - 16, th.side);
      }
    }
    // panel seams + parapet ticks
    for (let pxp = x1 + 48; pxp < x2 - 8; pxp += 64) rect(ctx, pxp, top + 14, 3, 16, th.side);
  }
  // gaps: darkness + creek glint below; plank bridges across
  const gapList = [
    { x1: 700, x2: 790 }, { x1: 1400, x2: 1500 }, { x1: 2150, x2: 2240 },
  ];
  for (const gap of gapList) {
    const x1 = gap.x1 - camX, x2 = gap.x2 - camX;
    if (x2 < -20 || x1 > W + 20) continue;
    rect(ctx, x1, groundY + 30, x2 - x1, H - groundY - 30, "#07091A");
    rect(ctx, x1, H - 26, x2 - x1, 4, C.spark);
    // plank bridge at ground level
    rect(ctx, x1 - 8, groundY - 4, x2 - x1 + 16, 8, C.wood);
    rect(ctx, x1 - 8, groundY - 4, x2 - x1 + 16, 3, "#A8824C");
  }

  // Crates + barrels (deterministic per segment)
  for (const seg of o.level.segments) {
    for (let k = 0; k < 3; k++) {
      const seed = seg.x1 / 10 + k * 17;
      if (hash1(seed) < 0.35) continue;
      const cxp = seg.x1 + 60 + hash1(seed + 1) * Math.max(40, seg.x2 - seg.x1 - 140) - camX;
      if (cxp < -60 || cxp > W + 60) continue;
      const top = groundY - seg.dy;
      rect(ctx, cxp, top - 26, 26, 26, C.crate);
      rect(ctx, cxp + 3, top - 23, 20, 20, C.roofEdge);
      if (hash1(seed + 2) > 0.55) rect(ctx, cxp + 5, top - 48, 22, 22, C.crate);
    }
  }

  // Checkpoints (lantern poles; lit once passed)
  for (let i = 0; i < o.level.checkpoints.length; i++) {
    const x = o.level.checkpoints[i] - camX;
    if (x < -60 || x > W + 60) continue;
    const lit = i <= o.checkpointIdx;
    rect(ctx, x, groundY - 84, 6, 84, C.wood);
    if (lit) {
      ctx.globalAlpha = 0.3 + 0.1 * Math.sin(t * 3 + i);
      rect(ctx, x - 12, groundY - 108, 30, 30, C.spark);
      ctx.globalAlpha = 1;
    }
    rect(ctx, x - 7, groundY - 100, 20, 24, lit ? C.spark : "#3D477E");
    rect(ctx, x - 7, groundY - 100, 20, 5, C.wood);
  }

  // Steam vents hazards (timed columns)
  for (const v of o.level.vents) {
    const x = v.x - camX;
    if (x < -80 || x > W + 80) continue;
    rect(ctx, x - 10, groundY - 22, 30, 22, C.roofEdge);
    rect(ctx, x - 13, groundY - 28, 36, 7, C.wood);
    if (steamActive(t, v.phase)) {
      for (let sIdx = 0; sIdx < 6; sIdx++) {
        const ph = ((t * 0.9 + sIdx / 6) % 1);
        ctx.globalAlpha = 0.55 * (1 - ph);
        const sw = 16 + ph * 26;
        rect(ctx, x - sw / 2 + 6 + Math.sin(t * 3 + sIdx) * 4, groundY - 30 - ph * 110, sw, 18, C.steam);
      }
      ctx.globalAlpha = 1;
    }
  }

  // Route sparks (level set; diamond pulse)
  for (const s of o.level.sparks) {
    if (o.collected.has(s.id)) continue;
    const top = topAt(o.level, s.x, groundY);
    if (top === null) continue;
    const x = s.x - camX;
    if (x < -50 || x > W + 50) continue;
    const y = top - s.rise + Math.sin(t * 2.4 + s.x * 0.01) * 5;
    const pulse = 1 + Math.sin(t * 3 + s.x) * 0.16;
    ctx.fillStyle = C.spark;
    ctx.beginPath();
    ctx.moveTo(x, y - 14 * pulse); ctx.lineTo(x + 5 * pulse, y - 5 * pulse); ctx.lineTo(x + 14 * pulse, y);
    ctx.lineTo(x + 5 * pulse, y + 5 * pulse); ctx.lineTo(x, y + 14 * pulse); ctx.lineTo(x - 5 * pulse, y + 5 * pulse);
    ctx.lineTo(x - 14 * pulse, y); ctx.lineTo(x - 5 * pulse, y - 5 * pulse);
    ctx.closePath(); ctx.fill();
    rect(ctx, x - 3, y - 3, 6, 6, "#F2F0FF");
  }

  // Pigeons: perched (toward Bit when near) or flown off after bonk
  for (const p of o.level.pigeons) {
    const top = topAt(o.level, p.x, groundY);
    if (top === null) continue;
    const bonkT = o.bonkedAt.get(p.id);
    let pxp = p.x - camX;
    let pyp = top - 14;
    if (bonkT !== undefined) {
      const dt2 = t - bonkT;
      pxp += dt2 * 90;
      pyp -= dt2 * 70;
      if (dt2 > 2.5) continue; // long gone
    }
    if (pxp < -80 || pxp > W + 80) continue;
    const flap = bonkT !== undefined ? (Math.sin(t * 16) > 0 ? -7 : 5) : 0;
    rect(ctx, pxp, pyp, 22, 12, "#B9B6D6");
    rect(ctx, pxp + 16, pyp - 6, 10, 9, "#6B5B95");
    rect(ctx, pxp + 23, pyp - 4, 4, 5, C.spark);
    rect(ctx, pxp + 2, pyp - 4 + flap, 16, 5, "#6B5B95");
    if (bonkT === undefined) { rect(ctx, pxp + 6, pyp + 12, 3, 6, C.spark); rect(ctx, pxp + 14, pyp + 12, 3, 6, C.spark); }
  }

  // Boss pigeon (P28): big gate-keeper with heart pips; flies off after N bonks
  if (o.level.boss) {
    const bonks = o.bossBonks ?? 0;
    const flyDt = o.bossFlyStart != null ? t - o.bossFlyStart : -1;
    if (flyDt < 0 || flyDt < 2.5) {
      const bx = o.level.boss.x - camX + (flyDt > 0 ? flyDt * 130 : 0);
      const by = groundY - 150 - (flyDt > 0 ? flyDt * 90 : 0) + Math.sin(t * 2.2) * 6;
      if (bx > -140 && bx < W + 160) {
        const flap = Math.sin(t * 12) > 0 ? -12 : 8;
        rect(ctx, bx, by, 66, 34, "#B9B6D6");
        rect(ctx, bx + 12, by + 8, 36, 18, "#8E8BB8");
        rect(ctx, bx + 48, by - 18, 28, 24, "#6B5B95");
        rect(ctx, bx + 62, by - 12, 12, 8, C.spark);
        // King crown (P42): gold zigzag band + gem, bobs with the boss
        const crownY = by - 30;
        rect(ctx, bx + 44, crownY + 10, 42, 8, "#F8CC47");
        rect(ctx, bx + 44, crownY, 8, 12, "#F8CC47");
        rect(ctx, bx + 62, crownY - 4, 8, 16, "#F8CC47");
        rect(ctx, bx + 80, crownY, 8, 12, "#F8CC47");
        rect(ctx, bx + 62, crownY + 12, 8, 6, "#E14B3B");
        rect(ctx, bx + 56, by - 14, 6, 6, "#F2F0FF");
        rect(ctx, bx + 2, by - 12 + flap, 44, 12, "#6B5B95");
        rect(ctx, bx - 16, by + 10, 18, 10, "#6B5B95");
        for (let bi = 0; bi < o.level.boss.bonksNeeded; bi++) {
          rect(ctx, bx + 10 + bi * 22, by - 34, 14, 14, bi < o.level.boss.bonksNeeded - bonks ? C.alert : "#3D477E");
        }
      }
    }
  }

  // Ghost replay (P28): translucent previous-best Bit
  if (o.ghost) {
    ctx.globalAlpha = 0.45;
    const gpx = W < 520 ? 3 : 4;
    drawBit(ctx, o.ghost.pose, o.ghost.x - camX, o.ghost.y, gpx, 1);
    ctx.globalAlpha = 1;
  }

  // Bit shadow (shrinks with height above the platform underfoot)
  const underTop = topAt(o.level, o.bitX, groundY) ?? groundY;
  const airH = Math.max(0, underTop - o.bitFeetY);
  const shadowScale = Math.max(0.35, 1 - airH / 220);
  ctx.globalAlpha = 0.35 * shadowScale;
  ctx.fillStyle = "#07091A";
  ctx.beginPath();
  ctx.ellipse(o.bitX - camX, (topAt(o.level, o.bitX, groundY) ?? groundY) + 8, 28 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  const px = (W < 520 ? 3 : 4) * (o.grown ? 1.3 : 1);
  if (o.starActive) {
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#FFD166";
    ctx.beginPath();
    ctx.arc(o.bitX - camX, o.bitFeetY - 40, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  drawBit(ctx, o.pose, o.bitX - camX, o.bitFeetY, Math.round(px), o.face, o.squash);

  // particles (world space)
  for (const p of o.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.fillStyle = p.col;
    ctx.fillRect(Math.round(p.x - camX), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function topAt(level: LevelData, x: number, groundY: number): number | null {
  let best: number | null = null;
  for (const seg of level.segments) {
    if (x >= seg.x1 - 6 && x <= seg.x2 + 6) {
      const top = groundY - seg.dy;
      if (best === null || top < best) best = top;
    }
  }
  return best;
}

