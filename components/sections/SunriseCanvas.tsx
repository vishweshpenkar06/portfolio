"use client";

import { useEffect, useRef } from "react";
import { drawBit } from "@/game/sprites";
import { subscribe } from "@/game/scheduler";
import { useSparks } from "@/components/ui/SparkContext";

/**
 * Signal-section sunrise (redesigned): banded dither dawn sky, pixel sun with
 * rotating rays, three skyline layers with lit windows and roof clutter,
 * drifting clouds, flapping birds — and a big seated Bit on a rooftop ledge
 * (string lights, potted plant) swinging his legs as the sun rises with scroll.
 */
export default function SunriseCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { animationsOn, unlock } = useSparks();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const owl = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { unlock("night-owl", "Night owl — reached the sunrise"); owl.disconnect(); }
    }, { threshold: 0.15 });
    owl.observe(c);
    return () => owl.disconnect();
  }, [unlock]);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !animationsOn;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.max(1, Math.round(c.clientWidth * dpr));
      c.height = Math.max(1, Math.round(c.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };
    resize();

    const mix = (a: string, b: string, t: number) => {
      const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
      const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
      return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
    };
    const R = (x: number, y: number, w: number, h: number, col: string) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const hash = (n: number) => {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const draw = (t: number) => {
      const W = c.clientWidth, H = c.clientHeight;
      if (!W || !H) return;
      const rect = c.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = reduced ? 0.7 : Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      const groundY = H - 26;

      // Sky: horizontal dither bands night → violet → peach, warming with progress
      const bands = 26;
      for (let i = 0; i < bands; i++) {
        const f = i / (bands - 1);
        const col = f < 0.45
          ? mix("#141736", "#3A2B5C", f / 0.45 + progress * 0.25)
          : mix("#6B5B95", "#FF9E7A", (f - 0.45) / 0.55 * (0.45 + progress * 0.55));
        R(0, (H * f), W, H / bands + 1, col);
        // dither speckle on band boundary rows
        ctx.globalAlpha = 0.5;
        for (let dx = (i % 2) * 8; dx < W; dx += 16) R(dx, H * f, 4, 3, col);
        ctx.globalAlpha = 1;
      }

      // Stars fade as the sun climbs
      ctx.globalAlpha = Math.max(0, 1 - progress * 1.7);
      for (let i = 0; i < 46; i++) {
        const sx = (i * 137.5) % W, sy = (i * 89.3) % (groundY * 0.45);
        ctx.globalAlpha *= 0.6 + 0.4 * Math.abs(Math.sin(t * 1.3 + i));
        R(sx, sy, 3, 3, "#F2F0FF");
      }
      ctx.globalAlpha = 1;

      // Sun: pixel disc + quantized rotating rays + halo rings, rises with scroll
      const sunX = W * 0.68;
      const sunY = groundY - 30 - progress * (H * 0.55);
      const sunR = 44;
      ctx.globalAlpha = 0.16 + progress * 0.12;
      R(sunX - sunR - 26, sunY - sunR - 26, (sunR + 26) * 2, (sunR + 26) * 2, "#FFD166");
      ctx.globalAlpha = 0.28 + progress * 0.15;
      R(sunX - sunR - 12, sunY - sunR - 12, (sunR + 12) * 2, (sunR + 12) * 2, "#FFD166");
      ctx.globalAlpha = 1;
      // rays (8 directions, stepped rotation)
      const rayA = Math.floor(t * 2) * (Math.PI / 8);
      ctx.strokeStyle = "#FFD166";
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        const a = rayA + (i * Math.PI) / 4;
        if (i % 2 === 1 && Math.sin(t * 3 + i) > 0.3) continue; // twinkle-skip alternate rays
        ctx.beginPath();
        ctx.moveTo(sunX + Math.cos(a) * (sunR + 8), sunY + Math.sin(a) * (sunR + 8));
        ctx.lineTo(sunX + Math.cos(a) * (sunR + 26), sunY + Math.sin(a) * (sunR + 26));
        ctx.stroke();
      }
      // disc rows (pixel circle)
      const rows: [number, number][] = [[-30, 18], [-18, 40], [-6, 56], [2, 64], [10, 56], [18, 40], [26, 18]];
      let ry = sunY - sunR;
      for (const [off, hh] of rows) {
        R(sunX - sunR + off + 14, ry, sunR * 2 - (off + 14) * 2 + 28, hh, off < 0 ? "#FFD166" : "#F8CC47");
        ry += hh;
      }
      R(sunX - sunR, sunY - 6, sunR * 2, 12, "#FFD166");

      // Clouds (two-tone, drift)
      for (let ci = 0; ci < 3; ci++) {
        const cxp = ((hash(ci * 7.1) * (W + 300) + t * (6 + ci * 3)) % (W + 300)) - 150;
        const cyp = 44 + ci * 52 + Math.sin(t * 0.4 + ci) * 4;
        const s = 0.9 + ci * 0.25;
        R(cxp + 26 * s, cyp - 10 * s, 64 * s, 16 * s, "#8A7BC0");
        R(cxp, cyp, 116 * s, 18 * s, "#5A4A80");
        R(cxp + 14 * s, cyp + 16 * s, 88 * s, 10 * s, "#463A68");
      }

      // Birds: flap by sign of sine, drift left→right then wrap
      for (let b = 0; b < 4; b++) {
        const bt = ((t * (0.035 + b * 0.007) + b * 0.31) % 1.25) - 0.12;
        const bx = bt * W, by = 58 + b * 30 + Math.sin(t * 1.5 + b * 2) * 6;
        const up = Math.sin(t * 7 + b * 2.1) > 0;
        ctx.strokeStyle = "#FFF7E6";
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (up) {
          ctx.moveTo(bx - 13, by - 6); ctx.lineTo(bx, by); ctx.lineTo(bx + 13, by - 6);
        } else {
          ctx.moveTo(bx - 13, by + 5); ctx.lineTo(bx, by); ctx.lineTo(bx + 13, by + 5);
        }
        ctx.stroke();
      }

      // Skyline layers: far (haze) → mid (plum) → near (ink) with windows + clutter
      const layer = (base: number, colA: string, colB: string, seedOff: number, minH: number, maxH: number, windowP: number) => {
        let x = -10, i = 0;
        while (x < W + 20) {
          const bw = 60 + hash(i * 3.1 + seedOff) * 110;
          const bh = minH + hash(i * 7.7 + seedOff) * (maxH - minH);
          const top = base - bh;
          R(x, top, bw * 0.62, bh, colA);
          R(x + bw * 0.62, top, bw * 0.38, bh, colB);
          R(x, top, bw, 5, colB);
          // roof clutter
          const cl = hash(i * 5.3 + seedOff);
          if (cl > 0.5) R(x + bw * 0.2, top - 14, 24, 14, colB);
          if (cl > 0.78) { R(x + bw * 0.7, top - 30, 4, 30, colB); R(x + bw * 0.7 - 3, top - 36, 10, 8, Math.sin(t * 2.4 + i) > 0 ? "#FF6B8B" : colB); }
          // windows
          for (let wy = 12; wy < bh - 12; wy += 18) {
            for (let wx = 8; wx < bw - 10; wx += 18) {
              if (hash(i * 31 + wx + wy + seedOff) > windowP) {
                R(x + wx, top + wy, 7, 9, hash(i + wx) > 0.85 ? "#5CC8FF" : "#FFD166");
              }
            }
          }
          x += bw + 7;
          i++;
        }
      };
      layer(groundY, "#4B3D6E", "#3A2F5C", 11, 90, 210, 0.78);
      layer(groundY + 6, "#2A2142", "#1E1836", 47, 60, 160, 0.62);

      // Castle silhouette (P41): towers + battlements + waving flag, right horizon
      {
        const cx0 = W * 0.78, cbase = groundY;
        R(cx0, cbase - 92, 150, 92, "#141836");
        R(cx0 - 12, cbase - 140, 36, 140, "#141836");
        R(cx0 + 126, cbase - 122, 36, 122, "#141836");
        for (let mi = 0; mi < 6; mi++) R(cx0 + 8 + mi * 24, cbase - 104, 12, 12, "#141836");
        R(cx0 - 18, cbase - 152, 48, 12, "#141836");
        R(cx0 + 120, cbase - 134, 48, 12, "#141836");
        R(cx0 + 70, cbase - 168, 5, 30, "#141836");
        ctx.fillStyle = "#E14B3B";
        ctx.beginPath();
        ctx.moveTo(cx0 + 75, cbase - 168);
        ctx.lineTo(cx0 + 118 + Math.sin(t * 5) * 4, cbase - 160);
        ctx.lineTo(cx0 + 75, cbase - 152);
        ctx.closePath(); ctx.fill();
        R(cx0 + 60, cbase - 64, 10, 14, "#FFD166");
        R(cx0 + 92, cbase - 44, 10, 14, "#FFD166");
        R(cx0 + 2, cbase - 110, 9, 12, "#5CC8FF");
        R(cx0 + 140, cbase - 92, 9, 12, "#FFD166");
      }

      // Ground rooftop band
      R(0, groundY, W, H - groundY, "#141836");
      R(0, groundY, W, 4, "#3D477E");

      // Foreground ledge: slab + railing + string lights + potted plant
      const ledgeX = W * 0.30, ledgeY = groundY - 64, ledgeW = 380;
      R(ledgeX - 24, ledgeY, ledgeW + 48, 14, "#2F3670");
      R(ledgeX - 24, ledgeY + 14, ledgeW + 48, H - ledgeY - 14, "#1B2045");
      R(ledgeX - 24, ledgeY, ledgeW + 48, 4, "#4B3D6E");
      // railing posts behind Bit (left section only, so Bit sits clear)
      for (let rp = 0; rp < 5; rp++) R(ledgeX - 6 + rp * 26, ledgeY - 34, 5, 34, "#3D477E");
      R(ledgeX - 10, ledgeY - 38, 118, 6, "#3D477E");
      // string lights sag under ledge front edge
      ctx.strokeStyle = "#07091A";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ledgeX - 10, ledgeY + 16);
      ctx.quadraticCurveTo(ledgeX + ledgeW / 2, ledgeY + 44, ledgeX + ledgeW + 10, ledgeY + 16);
      ctx.stroke();
      for (let li = 0; li < 9; li++) {
        const f = (li + 0.5) / 9;
        const lx = ledgeX - 10 + (ledgeW + 20) * f;
        const ly = ledgeY + 16 + 26 * 2 * f * (1 - f);
        const on = Math.sin(t * 3 + li * 1.7) > -0.3;
        R(lx - 3, ly, 6, 9, on ? "#FFD166" : "#3D477E");
      }
      // potted plant on ledge (right end)
      const potX = ledgeX + ledgeW - 44;
      R(potX, ledgeY - 18, 26, 18, "#8A6D3B");
      R(potX - 3, ledgeY - 22, 32, 6, "#A8824C");
      R(potX + 9, ledgeY - 36, 8, 16, "#2F7A5B");
      R(potX - 2, ledgeY - 40, 12, 12, "#74C48C");
      R(potX + 16, ledgeY - 38, 10, 10, "#74C48C");

      // Bit sitting on the ledge, legs swinging (big: px=4 → 80×96)
      const sitPose = Math.sin(t * 2.4) > 0 ? "sit0" : "sit1";
      const bitX = ledgeX + 150;
      drawBit(ctx, sitPose, bitX, ledgeY + 34, 4, 1);
      // dangling boot swing accents below ledge front
      const swing = Math.sin(t * 2.4) * 5;
      R(bitX - 22 + swing, ledgeY + 36, 14, 10, "#15111F");
      R(bitX + 10 - swing, ledgeY + 36, 14, 10, "#15111F");
    };

    draw(0);
    if (reduced) {
      const ro = new ResizeObserver(() => { resize(); draw(0); });
      ro.observe(c);
      return () => ro.disconnect();
    }
    const unsubscribe = subscribe(c, (t) => draw(t));
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    return () => { unsubscribe(); ro.disconnect(); };
  }, [animationsOn]);

  return <canvas ref={ref} className="h-[380px] w-full [image-rendering:pixelated] md:h-[460px]" role="img" aria-label="Pixel sunrise over a city skyline. Pip sits on a rooftop ledge watching the sun rise." />;
}
