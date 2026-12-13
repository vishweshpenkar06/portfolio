"use client";

import { useEffect, useRef } from "react";
import { drawBit, BIT_W, BIT_H } from "@/game/sprites";

/** Tiny static Bit sprite (Phase 3 hover companion). px=2 → 32×40. */
export default function MiniBit({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    drawBit(ctx, "idle0", BIT_W, BIT_H * 2, 2, 1);
  }, []);

  return <canvas ref={ref} width={BIT_W * 2} height={BIT_H * 2} className={className} aria-hidden="true" />;
}
