"use client";

import { useEffect, useRef } from "react";
import { drawBit } from "@/game/sprites";

/**
 * A small Bit walks along the bottom of a district divider when it scrolls
 * into view (FIX_SPEC Phase 3). One-shot walk, then he rests at the right end.
 */
export default function DividerBit() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const drawFrame = (prog: number, t: number) => {
      const W = c.clientWidth, H = c.clientHeight;
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#2F3670";
      ctx.fillRect(0, H - 6, W, 3);
      const px = W < 768 ? 2 : 2;
      const x = 12 + prog * (W - 24);
      const walking = prog > 0 && prog < 1;
      const pose = walking
        ? (["walk0", "walk1", "walk2", "walk3"] as const)[Math.floor(t * 8) % 4]
        : "idle0";
      drawBit(ctx, pose, x, H - 6, px, 1);
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.max(1, Math.round(c.clientWidth * dpr));
      c.height = Math.max(1, Math.round(c.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };
    resize();
    drawFrame(reduced ? 1 : 0, 0);
    if (reduced) return;

    let started = false;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started) {
        started = true;
        const t0 = performance.now();
        const loop = (now: number) => {
          const elapsed = (now - t0) / 1000;
          const prog = Math.min(1, elapsed / 3.2);
          drawFrame(prog, elapsed);
          if (prog < 1 && !document.hidden) raf = requestAnimationFrame(loop);
          else if (document.hidden) {
            const again = () => { if (!document.hidden) loop(performance.now() - (elapsed * 1000 - (performance.now() - now))); };
            void again;
            raf = requestAnimationFrame(loop);
          }
        };
        raf = requestAnimationFrame(loop);
      }
    }, { threshold: 0.35 });
    io.observe(c);
    const ro = new ResizeObserver(() => { resize(); drawFrame(1, 0); });
    ro.observe(c);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return <canvas ref={ref} className="h-[52px] w-full [image-rendering:pixelated]" aria-hidden="true" />;
}
