"use client";

import { useEffect, useRef } from "react";
import { drawBit, BIT_W, BIT_H } from "@/game/sprites";

/** Operator ID portrait: Bit idles at 2fps and blinks every ~4s. */
export default function BitPortrait() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const px = 3;
    const draw = (blink: boolean, frame: number) => {
      ctx.clearRect(0, 0, c.width, c.height);
      drawBit(ctx, blink ? "idle1" : frame === 0 ? "idle0" : "idle0", (BIT_W * px) / 2 + 2, BIT_H * px, px, 1, false);
    };
    draw(false, 0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(c);
    let tick = 0;
    const timer = window.setInterval(() => {
      if (!visible || document.hidden) return;
      tick++;
      // blink for 1 tick every ~8 ticks (0.5s each ≈ 4s)
      draw(tick % 8 === 7, 0);
    }, 500);
    return () => { window.clearInterval(timer); io.disconnect(); };
  }, []);

  return <canvas ref={ref} width={BIT_W * 3 + 4} height={BIT_H * 3} aria-label="Pixel portrait of Bit, Vishwesh's robot mascot" role="img" className="[image-rendering:pixelated]" />;
}
