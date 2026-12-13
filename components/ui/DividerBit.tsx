"use client";

import { useEffect, useRef } from "react";
import { drawBit } from "@/game/sprites";
import { subscribe } from "@/game/scheduler";
import { useSparks } from "./SparkContext";

/**
 * A small Bit walks along the bottom of a district divider when it scrolls
 * into view (FIX_SPEC Phase 3) — driven by the shared scheduler (Phase 4).
 */
export default function DividerBit() {
  const ref = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef(false);
  const { animationsOn } = useSparks();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !animationsOn;

    const drawFrame = (prog: number, t: number) => {
      const W = c.clientWidth, H = c.clientHeight;
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#2F3670";
      ctx.fillRect(0, H - 6, W, 3);
      const px = 2;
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

    doneRef.current = false;
    let startT: number | null = null;
    const unsub = subscribe(c, (t) => {
      if (doneRef.current) return;
      if (startT === null) startT = t;
      const prog = Math.min(1, (t - startT) / 3.2);
      drawFrame(prog, t);
      if (prog >= 1) doneRef.current = true;
    });
    const ro = new ResizeObserver(() => { resize(); drawFrame(doneRef.current ? 1 : 0, 0); });
    ro.observe(c);
    return () => { unsub(); ro.disconnect(); };
  }, [animationsOn]);

  return <canvas ref={ref} className="block h-[52px] w-full bg-[#2A2142] [image-rendering:pixelated]" aria-hidden="true" />;
}
