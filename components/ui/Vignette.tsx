"use client";

import { useEffect, useRef } from "react";

const C = {
  bg: "#07091a", panel: "#1b2045", line: "#2f3670", haze: "#6b5b95",
  spark: "#ffd166", signal: "#4ade9a", beam: "#5cc8ff", alert: "#ff6b8b", ink: "#f2f0ff", dim: "#b9b6d6",
};

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function frame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  r(ctx, x, y, w, 2, col); r(ctx, x, y + h - 2, w, 2, col); r(ctx, x, y, 2, h, col); r(ctx, x + w - 2, y, 2, h, col);
}
const loop = (t: number, n = 1) => (t % 1 + n) % n;

function draw(slug: string, ctx: CanvasRenderingContext2D, W: number, H: number, t: number) {
  r(ctx, 0, 0, W, H, C.bg);
  const ph = t % 4; // 4s cycle
  switch (slug) {
    case "mcpilot": { // switchboard: packet routes to one of five sockets; every 4th loop none fits ("—")
      frame(ctx, 8, 44, 34, 32, C.beam); r(ctx, 14, 54, 22, 3, C.ink); r(ctx, 14, 62, 16, 3, C.dim);
      const cycleIdx = Math.floor(t / 4) % 4;
      const noneFits = cycleIdx === 3;
      const locked = Math.floor(t / 4) % 5;
      for (let i = 0; i < 5; i++) {
        const y = 8 + i * 22;
        const lit = !noneFits && i === locked && ph > 2;
        frame(ctx, 118, y, 34, 16, lit ? C.signal : C.line);
        r(ctx, 126, y + 6, 18, 4, lit ? C.signal : C.haze);
      }
      if (noneFits && ph > 1.6) {
        ctx.fillStyle = C.alert;
        ctx.font = "bold 20px monospace";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("—", 82, 60);
        break;
      }
      const p = Math.min(1, Math.max(0, ph / 2));
      const targetY = 8 + locked * 22 + 8;
      const x = 42 + p * 76, y = 60 + (targetY - 60) * p;
      r(ctx, x, y - 2, 6, 5, C.spark);
      ctx.fillStyle = C.dim; ctx.fillRect(42, 60, 76, 2);
      break;
    }
    case "hnswforge": { // three layers of dots; highlighted path hops down to the nearest
      const layerY = [28, 62, 96];
      const perLayer = 7;
      layerY.forEach((y, li) => {
        for (let i = 0; i < perLayer; i++) {
          const spread = li === 0 ? 18 : li === 1 ? 22 : 26;
          const x = 80 + (i - 3) * spread + ((li * 11 + i * 5) % 7) - 3;
          const isTarget = li === 2 && i === 4;
          r(ctx, x, y, 6, 6, isTarget && ph > 2.4 ? C.signal : C.beam);
        }
      });
      const pathPts: [number, number][] = [[50, 28], [80, 62], [104, 96]];
      const seg = Math.min(2, Math.floor(ph * 1.2));
      ctx.strokeStyle = C.spark; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pathPts[0][0], pathPts[0][1]);
      for (let sIdx = 1; sIdx <= seg; sIdx++) ctx.lineTo(pathPts[sIdx][0], pathPts[sIdx][1]);
      ctx.stroke();
      const cur = pathPts[seg];
      r(ctx, cur[0] - 4, cur[1] - 4, 13, 13, C.spark);
      break;
    }
    case "repoprism": { // document -> prism -> numbered citations
      frame(ctx, 8, 30, 36, 60, C.dim); r(ctx, 14, 42, 24, 3, C.ink); r(ctx, 14, 52, 24, 3, C.dim); r(ctx, 14, 62, 18, 3, C.dim);
      ctx.strokeStyle = C.beam; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(72, 34); ctx.lineTo(96, 60); ctx.lineTo(72, 86); ctx.closePath(); ctx.stroke();
      r(ctx, 50, 59, 20, 3, C.ink);
      ["1", "2", "3"].forEach((n, i) => {
        const x = 112 + i * 16, on = ph > 1 + i * 0.7;
        frame(ctx, x, 48, 14, 14, on ? C.signal : C.line);
        ctx.fillStyle = on ? C.signal : C.haze;
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(n, x + 7, 56);
      });
      break;
    }
    case "appforge": { // text line -> anvil -> blocks
      const a = ph < 1.6 ? ph / 1.6 : 1;
      r(ctx, 10, 26, 30 * a, 4, C.ink); r(ctx, 10, 34, 22 * a, 3, C.dim);
      // anvil
      r(ctx, 62, 52, 44, 8, C.haze); r(ctx, 76, 60, 16, 14, C.line); r(ctx, 66, 74, 36, 6, C.line);
      // hammer strike at ph~1.6
      const strike = ph > 1.4 && ph < 2 ? C.spark : C.dim;
      r(ctx, 84, 30, 4, 22, strike); r(ctx, 74, 26, 24, 7, strike);
      for (let i = 0; i < 3; i++) {
        const on = ph > 1.8 + i * 0.4;
        if (on) { frame(ctx, 118 + i * 14, 66 - i * 8, 11, 11, C.signal); r(ctx, 121 + i * 14, 69 - i * 8, 5, 5, C.signal); }
      }
      break;
    }
    case "campusscope": { // telescope scanning buildings
      for (let i = 0; i < 5; i++) {
        const x = 66 + i * 19, h = 26 + ((i * 13) % 22);
        r(ctx, x, H - 14 - h, 12, h, C.line);
        r(ctx, x + 3, H - 10 - h, 3, 3, C.spark);
      }
      r(ctx, 0, H - 14, W, 3, C.haze);
      const ang = (-0.5 + 0.5 * Math.sin(t * 1.4)) * 0.5;
      ctx.strokeStyle = C.beam; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(38, 78); ctx.lineTo(38 + Math.cos(ang) * 52, 78 - Math.sin(ang) * 40 - 22); ctx.stroke();
      r(ctx, 26, 74, 14, 10, C.spark);
      ctx.fillStyle = C.signal;
      ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 4);
      ctx.fillRect(40, 30, W - 44, 5);
      ctx.globalAlpha = 1;
      break;
    }
    case "tiny-search-engine": { // magnifier scans cards; the hit jumps to the top
      const lift = Math.min(22, Math.max(0, ph - 2) * 26);
      for (let i = 0; i < 4; i++) {
        const hit = i === 1;
        const baseY = 26 + i * 22;
        const y = hit ? baseY - lift : baseY + (i > 1 && ph > 2 ? -4 : 0);
        frame(ctx, 14, y, 96, 16, hit && ph > 1 ? C.signal : C.line);
        r(ctx, 20, y + 6, 60 - i * 8, 4, hit && ph > 1 ? C.signal : C.dim);
      }
      const mx = 60 + Math.sin(t * 0.9) * 34, my = 52 + Math.cos(t * 1.3) * 22;
      ctx.strokeStyle = C.spark; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(mx, my, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mx + 11, my + 11); ctx.lineTo(mx + 22, my + 22); ctx.stroke();
      break;
    }
    case "meetingmind": { // waveform -> checklist
      const morph = Math.min(1, Math.max(0, (ph - 1.6) / 1.2));
      for (let i = 0; i < 14; i++) {
        const waveH = 6 + Math.abs(Math.sin(t * 3 + i)) * 26;
        const x = 12 + i * 7;
        r(ctx, x, 60 - waveH / 2, 4, waveH * (1 - morph), C.beam);
      }
      ctx.globalAlpha = morph;
      for (let i = 0; i < 3; i++) {
        const y = 34 + i * 20;
        frame(ctx, 108, y, 12, 12, C.signal);
        if (ph > 2.2 + i * 0.4) { r(ctx, 111, y + 5, 6, 2, C.signal); r(ctx, 114, y + 2, 2, 6, C.signal); }
        r(ctx, 126, y + 4, 26 - i * 5, 4, C.dim);
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "dinesense": { // countdown ring + bell
      r(ctx, 16, 76, 70, 6, C.line); // table
      r(ctx, 24, 66, 8, 10, C.haze); r(ctx, 64, 66, 8, 10, C.haze);
      const frac = ph / 4;
      ctx.strokeStyle = C.line; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(118, 48, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = frac > 0.85 ? C.alert : C.spark;
      ctx.beginPath(); ctx.arc(118, 48, 22, -Math.PI / 2, -Math.PI / 2 + (1 - frac) * Math.PI * 2); ctx.stroke();
      r(ctx, 114, 44, 8, 8, C.ink);
      const ringing = ph > 3.4;
      const shake = ringing ? Math.round(Math.sin(t * 30) * 2) : 0;
      r(ctx, 30 + shake, 44, 18, 10, C.signal); r(ctx, 36 + shake, 40, 6, 4, C.signal);
      r(ctx, 28 + shake, 54, 22, 3, C.signal);
      // waiter arrives with tray after the bell
      if (ph > 2.8) {
        const wp = Math.min(1, (ph - 2.8) / 0.9);
        const wx = 150 - wp * 58;
        r(ctx, wx, 58, 10, 16, C.beam); // body
        r(ctx, wx + 2, 50, 6, 8, C.ink); // head
        r(ctx, wx - 10, 58, 12, 3, C.spark); // tray
        r(ctx, wx - 4, 53, 5, 5, C.spark); // plate
      }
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

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      draw(slug, ctx, canvas.width, canvas.height, 0.5);
      return;
    }
    let raf = 0, visible = true, last = performance.now(), acc = 0;
    const obs = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
    obs.observe(canvas);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      speedRef.current += ((hoverRef.current ? 2.2 : 1) - speedRef.current) * 0.08;
      acc += dt * speedRef.current;
      draw(slug, ctx, canvas.width, canvas.height, acc);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); obs.disconnect(); };
  }, [slug]);

  return (
    <canvas
      ref={ref}
      width={160}
      height={120}
      role="img"
      aria-label={`Animated pixel scene illustrating ${title}`}
      className="h-full w-full [image-rendering:pixelated]"
      onMouseEnter={() => { hoverRef.current = true; }}
      onMouseLeave={() => { hoverRef.current = false; }}
      onFocus={() => { hoverRef.current = true; }}
      onBlur={() => { hoverRef.current = false; }}
    />
  );
}
