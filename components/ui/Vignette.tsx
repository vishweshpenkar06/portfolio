"use client";

import { useEffect, useRef } from "react";
import { subscribe } from "@/game/scheduler";
import { useSparks } from "./SparkContext";
import { drawBit, type BitPose } from "@/game/sprites";

const C = {
  bg: "#07091A", panel: "#1B2045", line: "#2F3670", haze: "#6B5B95",
  spark: "#FFD166", signal: "#4ADE9A", beam: "#5CC8FF", alert: "#FF6B8B",
  ink: "#F2F0FF", dim: "#B9B6D6", wood: "#8A6D3B", floor: "#232862", roof: "#2F3670",
};

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function frame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  r(ctx, x, y, w, 2, col); r(ctx, x, y + h - 2, w, 2, col); r(ctx, x, y, 2, h, col); r(ctx, x + w - 2, y, 2, h, col);
}
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Filled backdrop: gradient wall, star dots, far skyline, floor strip. */
function backdrop(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, groundY = H - 14) {
  const g = ctx.createLinearGradient(0, 0, 0, groundY);
  g.addColorStop(0, "#0B0E24");
  g.addColorStop(1, "#1B2045");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.dim;
  for (let i = 0; i < 16; i++) {
    const x = (i * 37.7) % W, y = (i * 23.3) % 34;
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.9 + i));
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  ctx.globalAlpha = 1;
  // distant rooftops
  ctx.fillStyle = C.line;
  let x = -4, i = 0;
  while (x < W + 10) {
    const bw = 18 + hash(i * 3 + 1) * 22;
    const bh = 14 + hash(i * 7 + 2) * 22;
    ctx.fillRect(Math.round(x), Math.round(groundY - bh), Math.round(bw), Math.round(bh));
    if (hash(i * 11) > 0.45) {
      ctx.fillStyle = C.spark;
      ctx.fillRect(Math.round(x + bw * 0.3), Math.round(groundY - bh + 5), 4, 5);
      ctx.fillStyle = C.line;
    }
    x += bw + 3;
    i++;
  }
  r(ctx, 0, groundY, W, H - groundY, C.floor);
  r(ctx, 0, groundY, W, 2, C.haze);
}

function cameo(ctx: CanvasRenderingContext2D, pose: BitPose, x: number, feetY: number, face: 1 | -1 = 1) {
  drawBit(ctx, pose, x, feetY, 1, face);
}

function draw(slug: string, ctx: CanvasRenderingContext2D, W: number, H: number, t: number) {
  const ph = t % 4; // 4s seamless loop (MCPilot refusal on cycle 4)
  switch (slug) {
    case "mcpilot": {
      backdrop(ctx, W, H, t);
      // request terminal (left, big)
      frame(ctx, 8, 34, 42, 52, C.beam);
      r(ctx, 13, 42, 32, 4, C.ink); r(ctx, 13, 52, 24, 3, C.dim); r(ctx, 13, 61, 28, 3, C.dim); r(ctx, 13, 70, 16, 3, C.dim);
      if (Math.floor(t * 2) % 2 === 0) r(ctx, 31, 70, 4, 4, C.signal); // cursor blink
      r(ctx, 14, 86, 30, 6, C.line); // terminal base
      // switch pivot + arm
      const cycleIdx = Math.floor(t / 4) % 4;
      const noneFits = cycleIdx === 3;
      const locked = Math.floor(t / 4) % 5;
      const sockY = (i: number) => 10 + i * 21;
      // cables from pivot to sockets
      ctx.strokeStyle = C.haze; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(74, 60);
        ctx.quadraticCurveTo(96, 60, 118, sockY(i) + 8);
        ctx.stroke();
      }
      r(ctx, 70, 56, 9, 9, C.spark); // pivot hub
      const armA = noneFits ? 0 : ((sockY(locked) + 8 - 60) / 44) * 0.5;
      ctx.strokeStyle = C.spark; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(74, 60); ctx.lineTo(74 + Math.cos(armA) * 34, 60 + Math.sin(armA) * 34); ctx.stroke();
      // sockets (right stack)
      for (let i = 0; i < 5; i++) {
        const y = sockY(i);
        const lit = !noneFits && i === locked && ph > 2;
        frame(ctx, 118, y, 36, 16, lit ? C.signal : C.line);
        r(ctx, 126, y + 5, 20, 6, lit ? C.signal : C.haze);
        if (lit) r(ctx, 150, y + 3, 3, 3, C.spark);
      }
      // packet travels terminal → pivot → socket (or stops + "—" when none fits)
      const p = Math.min(1, Math.max(0, ph / 2));
      if (noneFits) {
        if (ph > 1.4) {
          ctx.fillStyle = C.alert;
          ctx.font = "bold 22px monospace";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("—", 82, 58);
        } else {
          r(ctx, 50 + p * 24, 58, 8, 8, C.spark);
        }
      } else {
        const targetY = sockY(locked) + 8;
        const x1 = 50 + p * 24, y1 = 60;
        const x2 = x1 + p * 40, y2 = y1 + (targetY - y1) * p;
        r(ctx, x1 - 4, y1 - 4, 8, 8, C.spark);
        r(ctx, x2 - 4, y2 - 4, 9, 9, C.signal);
      }
      r(ctx, 44, 34, 6, 52, "#232862");
      cameo(ctx, "wave", 28, 106, 1);
      break;
    }
    case "hnswforge": {
      backdrop(ctx, W, H, t);
      const layerY = [30, 62, 94];
      const target = { x: 112, y: 94 };
      // shelves + node layers with intra-layer links
      layerY.forEach((y, li) => {
        r(ctx, 10, y + 12, W - 20, 4, C.line); // shelf plank
        const n = 6;
        const pts: [number, number][] = [];
        for (let i = 0; i < n; i++) {
          const x = 24 + i * 24 + ((li * 13 + i * 7) % 9) - 4;
          pts.push([x, y]);
          const isTarget = li === 2 && Math.abs(x - target.x) < 14;
          r(ctx, x - 4, y - 4, 8, 8, isTarget && ph > 2.2 ? C.signal : C.beam);
        }
        ctx.strokeStyle = C.haze; ctx.lineWidth = 1.5;
        ctx.beginPath();
        pts.forEach(([x, y], idx) => { if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
        ctx.stroke();
      });
      // query star (top-left) + hopping path
      ctx.fillStyle = C.spark;
      ctx.font = "bold 14px monospace";
      ctx.textAlign = "center";
      ctx.fillText("★", 18, 18);
      r(ctx, 8, 26, 22, 3, C.dim);
      const pathPts: [number, number][] = [[18, 18], [52, 30], [84, 62], [112, 94]];
      const seg = Math.min(3, Math.floor(ph * 1.1));
      ctx.strokeStyle = C.spark; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pathPts[0][0], pathPts[0][1]);
      for (let sIdx = 1; sIdx <= seg; sIdx++) ctx.lineTo(pathPts[sIdx][0], pathPts[sIdx][1]);
      ctx.stroke();
      const cur = pathPts[seg];
      r(ctx, cur[0] - 5, cur[1] - 5, 11, 11, C.spark);
      cameo(ctx, "run1", 146, 112, -1);
      break;
    }
    case "repoprism": {
      backdrop(ctx, W, H, t);
      // shelf of docs behind
      r(ctx, 122, 12, 8, 30, C.alert); r(ctx, 132, 12, 8, 30, C.signal); r(ctx, 142, 12, 8, 30, C.beam);
      r(ctx, 120, 42, 32, 3, C.wood);
      // document stack left, top doc feeds prism
      for (let i = 2; i >= 0; i--) {
        frame(ctx, 8 + i * 3, 44 - i * 3, 34, 48, i === 0 ? C.dim : C.line);
      }
      r(ctx, 15, 54, 22, 3, C.ink); r(ctx, 15, 62, 22, 3, C.dim); r(ctx, 15, 70, 16, 3, C.dim); r(ctx, 15, 78, 20, 3, C.haze);
      // prism (big triangle) + incoming/outgoing beams
      ctx.strokeStyle = C.beam; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(66, 38); ctx.lineTo(94, 68); ctx.lineTo(66, 98); ctx.closePath(); ctx.stroke();
      r(ctx, 42, 66, 24, 3, C.ink);
      const beamCols = [C.alert, C.spark, C.signal];
      ctx.lineWidth = 3;
      beamCols.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.beginPath(); ctx.moveTo(94, 68); ctx.lineTo(112, 44 + i * 24); ctx.stroke();
      });
      // citation cards right with numbers + lines + ticks
      ["1", "2", "3"].forEach((n, i) => {
        const y = 34 + i * 24;
        const on = ph > 1 + i * 0.7;
        frame(ctx, 112, y, 44, 18, on ? C.signal : C.line);
        ctx.fillStyle = on ? C.signal : C.haze;
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(`[${n}]`, 124, y + 10);
        r(ctx, 134, y + 5, 18, 3, on ? C.ink : C.dim);
        r(ctx, 134, y + 11, 12, 3, on ? C.dim : C.haze);
        if (on) { r(ctx, 148, y + 15, 6, 2, C.signal); }
      });
      cameo(ctx, "carry", 30, 106, 1);
      break;
    }
    case "appforge": {
      backdrop(ctx, W, H, t);
      // pegboard wall dots
      ctx.fillStyle = C.line;
      for (let gx = 8; gx < W; gx += 16) for (let gy = 6; gy < 40; gy += 14) ctx.fillRect(gx, gy, 3, 3);
      // text slab left (shrinks as it converts)
      const a = Math.min(1, ph / 1.6);
      frame(ctx, 8, 46, 34, 40, C.dim);
      r(ctx, 13, 54, 24 * (1 - a * 0.4), 4, C.ink); r(ctx, 13, 63, 20 * (1 - a * 0.3), 3, C.dim); r(ctx, 13, 71, 14, 3, C.dim);
      r(ctx, 42, 64, 10, 3, C.dim); // conveyor nub
      // anvil on stump (center, big)
      r(ctx, 66, 62, 18, 26, C.wood); r(ctx, 62, 82, 26, 8, C.wood);
      r(ctx, 54, 46, 44, 10, C.haze); r(ctx, 90, 42, 14, 7, C.haze);
      r(ctx, 68, 56, 16, 7, C.line);
      // hammer striking (arc down at ph≈1.4–1.9) + spark burst
      const strikeP = Math.min(1, Math.max(0, (ph - 1.2) / 0.7));
      const hAng = -0.9 + strikeP * 1.1;
      const hx = 78 + Math.cos(hAng) * 26, hy = 52 + Math.sin(hAng) * 26;
      ctx.strokeStyle = C.wood; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(78, 52); ctx.lineTo(hx, hy); ctx.stroke();
      r(ctx, hx - 7, hy - 5, 16, 9, C.dim);
      if (ph > 1.7 && ph < 2.3) {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.4;
          const dist = 8 + (ph - 1.7) * 22;
          r(ctx, 76 + Math.cos(ang) * dist, 46 + Math.sin(ang) * dist * 0.6, 3, 3, C.spark);
        }
      }
      // stacked output blocks right (grow after strike)
      const blocks = ph < 1.8 ? 0 : ph < 2.4 ? 2 : 3;
      for (let i = 0; i < blocks; i++) {
        const bx = 116 + (i % 2) * 16, by = 84 - Math.floor(i / 2) * 16 - (i % 2) * 8;
        frame(ctx, bx, by, 15, 15, C.signal);
        r(ctx, bx + 5, by + 5, 5, 5, C.signal);
      }
      // hanging tools silhouette top-right
      r(ctx, 128, 8, 4, 18, C.haze); r(ctx, 140, 8, 4, 14, C.haze);
      cameo(ctx, "carry", 148, 106, -1);
      break;
    }
    case "campusscope": {
      // telescope sweeps a full campus skyline
      const groundY = H - 16;
      backdrop(ctx, W, H, t, groundY);
      const buildings = [
        { x: 58, w: 18, h: 34 }, { x: 80, w: 14, h: 48 }, { x: 98, w: 20, h: 28 },
        { x: 122, w: 14, h: 56 }, { x: 140, w: 16, h: 38 },
      ];
      const sweep = (Math.sin(t * 0.9) + 1) / 2; // 0..1
      const hitIdx = Math.floor(sweep * buildings.length) % buildings.length;
      buildings.forEach((b, i) => {
        const isHit = i === hitIdx;
        r(ctx, b.x, groundY - b.h, b.w, b.h, isHit ? C.haze : C.line);
        // roof
        ctx.fillStyle = isHit ? C.spark : C.roof;
        ctx.beginPath();
        ctx.moveTo(b.x - 2, groundY - b.h); ctx.lineTo(b.x + b.w / 2, groundY - b.h - 8); ctx.lineTo(b.x + b.w + 2, groundY - b.h);
        ctx.closePath(); ctx.fill();
        // windows
        for (let wy = 6; wy < b.h - 6; wy += 9) {
          for (let wx = 3; wx < b.w - 3; wx += 6) {
            const lit = isHit ? hash(i * 31 + wx + wy) > 0.25 : hash(i * 17 + wx) > 0.72;
            r(ctx, b.x + wx, groundY - b.h + wy, 3, 4, lit ? C.spark : C.panel);
          }
        }
        r(ctx, b.x + b.w / 2 - 2, groundY - 8, 4, 8, C.panel); // door
      });
      // trees
      [[52, groundY], [118, groundY], [152, groundY]].forEach(([tx, ty], i) => {
        r(ctx, tx + 3, ty - 10, 3, 10, C.wood);
        r(ctx, tx - 2 + Math.sin(t * 1.4 + i) * 1.5, ty - 22, 12, 12, C.signal);
      });
      // telescope foreground left + sweeping beam cone
      r(ctx, 20, groundY - 16, 12, 16, C.wood); // tripod leg block
      const target = buildings[hitIdx];
      const tx2 = target.x + target.w / 2, ty2 = groundY - target.h / 2;
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = C.beam;
      ctx.beginPath();
      ctx.moveTo(34, 74); ctx.lineTo(tx2 - 14, ty2 - 16); ctx.lineTo(tx2 + 14, ty2 + 16);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.spark; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(26, 80); ctx.lineTo(26 + Math.cos(-0.5 + sweep * 0.7) * 30, 80 - Math.sin(-0.5 + sweep * 0.7) * 24 - 6); ctx.stroke();
      r(ctx, 18, 72, 14, 12, C.spark);
      cameo(ctx, "walk1", 24, groundY + 2, 1);
      break;
    }
    case "tiny-search-engine": {
      backdrop(ctx, W, H, t);
      // desk surface + card stack (hit card jumps to top)
      const lift = Math.min(20, Math.max(0, ph - 2) * 24);
      r(ctx, 6, 102, 118, 5, C.wood);
      for (let i = 3; i >= 0; i--) {
        const hit = i === 1;
        const baseY = 34 + i * 17;
        const y = hit ? baseY - lift : baseY;
        frame(ctx, 12, y, 98, 15, hit && ph > 0.8 ? C.signal : C.line);
        r(ctx, 12, y, 16, 5, hit && ph > 0.8 ? C.signal : C.haze); // tab
        r(ctx, 18, y + 8, 66 - i * 7, 3, hit && ph > 0.8 ? C.signal : C.dim);
        if (hit && ph > 2.2) r(ctx, 96, y + 4, 8, 3, C.spark); // highlight tick
      }
      // bookend + pencil cup right
      r(ctx, 122, 78, 6, 26, C.wood);
      r(ctx, 134, 84, 16, 20, C.haze);
      r(ctx, 138, 74, 3, 12, C.spark); r(ctx, 144, 76, 3, 10, C.beam);
      // magnifier scanning
      const mx = 58 + Math.sin(t * 0.9) * 32, my = 52 + Math.cos(t * 1.25) * 20;
      ctx.strokeStyle = C.spark; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(mx, my, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mx + 12, my + 12); ctx.lineTo(mx + 24, my + 24); ctx.stroke();
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = C.spark;
      ctx.beginPath(); ctx.arc(mx, my, 15, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      cameo(ctx, "wave", 140, 104, -1);
      break;
    }
    case "meetingmind": {
      backdrop(ctx, W, H, t);
      // microphone left
      r(ctx, 16, 30, 12, 26, C.dim);
      r(ctx, 18, 34, 8, 6, C.ink);
      r(ctx, 20, 56, 4, 12, C.line);
      r(ctx, 12, 68, 20, 4, C.line);
      // waveform morphing into checklist (center → right card)
      const morph = Math.min(1, Math.max(0, (ph - 1.5) / 1.3));
      for (let i = 0; i < 12; i++) {
        const waveH = 8 + Math.abs(Math.sin(t * 3.2 + i * 1.3)) * 34;
        r(ctx, 36 + i * 6, 58 - waveH / 2, 4, waveH * (1 - morph * 0.75), C.beam);
      }
      ctx.globalAlpha = morph;
      frame(ctx, 112, 28, 44, 62, C.panel);
      r(ctx, 112, 28, 44, 6, C.line);
      for (let i = 0; i < 3; i++) {
        const y = 42 + i * 17;
        frame(ctx, 117, y, 10, 10, C.signal);
        if (ph > 2 + i * 0.45) { r(ctx, 119, y + 5, 6, 2, C.signal); r(ctx, 121, y + 2, 2, 7, C.signal); }
        r(ctx, 131, y + 3, 20 - i * 3, 4, C.dim);
      }
      ctx.globalAlpha = 1;
      // morph arrow
      ctx.fillStyle = C.spark;
      ctx.beginPath(); ctx.moveTo(102, 56); ctx.lineTo(112, 60); ctx.lineTo(102, 64); ctx.closePath(); ctx.fill();
      cameo(ctx, "wave", 22, 100, 1);
      break;
    }
    case "dinesense": {
      // restaurant interior: pendant lamps, tables, wall clock, bell, waiter
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#141836"); g.addColorStop(1, "#1B2045");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      r(ctx, 0, 104, W, 16, C.floor);
      r(ctx, 0, 104, W, 3, C.haze);
      // window with night sky right-back
      frame(ctx, 118, 14, 34, 36, C.line);
      r(ctx, 121, 17, 28, 30, "#0B0E24");
      r(ctx, 128, 22, 3, 3, C.spark); r(ctx, 140, 30, 3, 3, C.spark);
      // pendant lamps glow
      [30, 74, 118].forEach((lx, i) => {
        ctx.strokeStyle = C.line; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 16); ctx.stroke();
        ctx.globalAlpha = 0.35 + 0.12 * Math.sin(t * 2 + i * 2);
        r(ctx, lx - 12, 14, 24, 12, C.spark);
        ctx.globalAlpha = 1;
        r(ctx, lx - 7, 18, 14, 7, C.spark);
      });
      // tables with plates
      [22, 92].forEach((tx, ti) => {
        r(ctx, tx, 84, 44, 5, C.wood);
        r(ctx, tx + 18, 89, 5, 15, C.line);
        r(ctx, tx + 8, 78, 12, 6, C.ink);
        if (ti === 0) { r(ctx, tx + 26, 78, 12, 6, C.dim); }
      });
      // countdown clock (big, wall)
      const frac = ph / 4;
      ctx.strokeStyle = C.line; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(126, 66, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = frac > 0.85 ? C.alert : C.spark;
      ctx.beginPath(); ctx.arc(126, 66, 20, -Math.PI / 2, -Math.PI / 2 + (1 - frac) * Math.PI * 2); ctx.stroke();
      // clock hands (replace plain center square)
      ctx.strokeStyle = "#15111F"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(126, 66); ctx.lineTo(126, 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(126, 66); ctx.lineTo(136, 71); ctx.stroke();
      r(ctx, 123, 63, 6, 6, "#15111F");
      // service bell on counter (left)
      const ringing = ph > 3.3;
      const shake = ringing ? Math.round(Math.sin(t * 30) * 2) : 0;
      r(ctx, 14 + shake, 88, 26, 5, C.line);
      // bell dome (stepped) + knob + highlight stripe
      r(ctx, 18 + shake, 84, 18, 4, C.spark);
      r(ctx, 20 + shake, 80, 14, 4, C.spark);
      r(ctx, 23 + shake, 76, 8, 4, C.spark);
      r(ctx, 25 + shake, 73, 4, 3, C.spark);
      r(ctx, 24 + shake, 81, 3, 5, "#FFF3C4");
      if (ringing) { r(ctx, 8, 64, 3, 8, C.alert); r(ctx, 44, 64, 3, 8, C.alert); }
      // waiter arrives with tray after bell
      if (ph > 2.7) {
        const wp = Math.min(1, (ph - 2.7) / 0.9);
        const wx = 152 - wp * 62;
        r(ctx, wx, 74, 12, 22, C.beam);
        r(ctx, wx + 3, 64, 8, 10, C.ink);
        r(ctx, wx - 14, 72, 16, 3, C.spark);
        r(ctx, wx - 8, 66, 7, 6, C.spark);
        r(ctx, wx + 2, 96, 4, 10, C.panel); r(ctx, wx + 8, 96, 4, 10, C.panel);
      }
      cameo(ctx, "sit0", 78, 108, 1);
      break;
    }
    default:
      r(ctx, 20, 20, W - 40, H - 40, C.panel);
  }
}


export default function Vignette({ slug, title }: { slug: string; title: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const speedRef = useRef(1);
  const hoverRef = useRef(false);
  const accRef = useRef(0);
  const { animationsOn } = useSparks();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // 2x backing store: scenes are authored on a 160x120 logical grid; the transform
    // renders them at double resolution so lines/text stay crisp at card size.
    const render = (acc: number) => {
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      draw(slug, ctx, 160, 120, acc);
    };
    if (!animationsOn) {
      render(0.5);
      return;
    }
    // Shared scheduler (Phase 4): one rAF for every canvas, on-screen only.
    return subscribe(canvas, (_t, dt) => {
      speedRef.current += ((hoverRef.current ? 2.2 : 1) - speedRef.current) * 0.08;
      accRef.current += dt * speedRef.current;
      render(accRef.current);
    });
  }, [slug, animationsOn]);

  return (
    <canvas
      ref={ref}
      width={320}
      height={240}
      role="img"
      aria-label={`Animated pixel scene illustrating ${title}`}
      className="h-full w-full object-cover [image-rendering:pixelated]"
      onMouseEnter={() => { hoverRef.current = true; }}
      onMouseLeave={() => { hoverRef.current = false; }}
      onFocus={() => { hoverRef.current = true; }}
      onBlur={() => { hoverRef.current = false; }}
    />
  );
}
