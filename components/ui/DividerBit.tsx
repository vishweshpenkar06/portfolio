"use client";

import { useEffect, useRef } from "react";
import { drawBit } from "@/game/sprites";
import { subscribe } from "@/game/scheduler";
import { useSparks } from "./SparkContext";

type Dust = { x: number; y: number; vx: number; vy: number; life: number };

/**
 * Bit strolls continuously along each district divider (v2): a calm
 * ping-pong (walk → pause → turn → walk back) on a taller strip with
 * footstep dust, so he never freezes after one lap.
 * Cycle: 4.5s walk → 0.3s pause → 4.5s back → 0.3s pause = 9.6s loop.
 */
export default function DividerBit() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { animationsOn } = useSparks();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !animationsOn;
    const particles: Dust[] = [];
    let dustAcc = 0;
    let lastX = 0;
    let lastFace: 1 | -1 = 1;

    const drawFrame = (prog: number, t: number, face: 1 | -1, walking: boolean) => {
      const W = c.clientWidth, H = c.clientHeight;
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      // Block-tile ground strip (P41): alternating dirt tiles with mortar seams
      const tileW = 44;
      for (let tx = 0, ti = Math.floor(prog * 4); tx < W; tx += tileW, ti++) {
        ctx.fillStyle = ti % 2 ? "#6B4A2F" : "#59391F";
        ctx.fillRect(tx, H - 14, tileW, 14);
        ctx.fillStyle = "#A8824C";
        ctx.fillRect(tx, H - 14, tileW, 3);
        ctx.fillStyle = "#3A2817";
        ctx.fillRect(tx + tileW - 2, H - 14, 2, 14);
      }
      const px = 3;
      const x = 16 + prog * (W - 32);
      const pose = walking
        ? (["walk0", "walk1", "walk2", "walk3"] as const)[((Math.floor(t * 7) % 4) + 4) % 4]
        : "idle0";
      // dust puffs at his feet
      for (const p of particles) {
        ctx.globalAlpha = Math.min(1, p.life * 2.4);
        ctx.fillStyle = "#B9B6D6";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 5, 5);
      }
      ctx.globalAlpha = 1;
      drawBit(ctx, pose, x, H - 14, px, face);
      lastX = x;
      lastFace = face;
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.max(1, Math.round(c.clientWidth * dpr));
      c.height = Math.max(1, Math.round(c.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };
    resize();
    drawFrame(reduced ? 1 : 0, 0, 1, false);
    if (reduced) return;

    let startT: number | null = null;
    const unsub = subscribe(c, (t, dt) => {
      if (startT === null) startT = t;
      const elapsed = t - startT;
      const cycle = elapsed % 9.6;
      let prog: number, face: 1 | -1, walking: boolean;
      if (cycle < 4.5) { prog = cycle / 4.5; face = 1; walking = true; }
      else if (cycle < 4.8) { prog = 1; face = 1; walking = false; }
      else if (cycle < 9.3) { prog = 1 - (cycle - 4.8) / 4.5; face = -1; walking = true; }
      else { prog = 0; face = -1; walking = false; }
      // spawn dust at feet while walking
      if (walking) {
        dustAcc += dt;
        if (dustAcc > 0.17) {
          dustAcc = 0;
          const W = c.clientWidth, H = c.clientHeight;
          particles.push({
            x: lastX - face * 16 + (Math.sin(t * 40) * 6),
            y: H - 17,
            vx: -face * (24 + Math.abs(Math.sin(t * 13)) * 20),
            vy: -14 - Math.abs(Math.sin(t * 7)) * 12,
            life: 0.55,
          });
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 60 * dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      void lastFace;
      drawFrame(prog, t, face, walking);
    });
    const ro = new ResizeObserver(() => { resize(); drawFrame(0, 0, 1, false); });
    ro.observe(c);
    return () => { unsub(); ro.disconnect(); };
  }, [animationsOn]);

  return <canvas ref={ref} className="block h-[80px] w-full bg-[#2A2142] [image-rendering:pixelated]" aria-hidden="true" />;
}
