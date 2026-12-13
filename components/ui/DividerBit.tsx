"use client";

import { useEffect, useRef } from "react";
import { drawBit } from "@/game/sprites";
import { subscribe } from "@/game/scheduler";
import { useSparks } from "./SparkContext";

/**
 * A small Bit continuously strolls along each district divider (P16):
 * ping-pongs left→right→left with a short pause at each end, turning
 * around (flipped sprite) instead of stopping after one lap.
 * Cycle: 3.2s walk → 0.4s pause → 3.2s walk back → 0.4s pause = 7.2s loop.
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

    const drawFrame = (prog: number, t: number, face: 1 | -1, walking: boolean) => {
      const W = c.clientWidth, H = c.clientHeight;
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#2F3670";
      ctx.fillRect(0, H - 6, W, 3);
      const px = 2;
      const x = 12 + prog * (W - 24);
      const pose = walking
        ? (["walk0", "walk1", "walk2", "walk3"] as const)[Math.floor(t * 8) % 4]
        : "idle0";
      drawBit(ctx, pose, x, H - 6, px, face);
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
    const unsub = subscribe(c, (t) => {
      if (startT === null) startT = t;
      const elapsed = t - startT;
      const cycle = elapsed % 7.2;
      if (cycle < 3.2) {
        // walking right
        drawFrame(cycle / 3.2, t, 1, true);
      } else if (cycle < 3.6) {
        // pause at right end
        drawFrame(1, t, 1, false);
      } else if (cycle < 6.8) {
        // walking back left
        drawFrame(1 - (cycle - 3.6) / 3.2, t, -1, true);
      } else {
        // pause at left end
        drawFrame(0, t, -1, false);
      }
    });
    const ro = new ResizeObserver(() => { resize(); drawFrame(0, 0, 1, false); });
    ro.observe(c);
    return () => { unsub(); ro.disconnect(); };
  }, [animationsOn]);

  return <canvas ref={ref} className="block h-[52px] w-full bg-[#2A2142] [image-rendering:pixelated]" aria-hidden="true" />;
}
