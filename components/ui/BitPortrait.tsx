"use client";

import { useEffect, useRef } from "react";
import { drawBit, BIT_W, BIT_H } from "@/game/sprites";
import { subscribe } from "@/game/scheduler";
import { useSparks } from "./SparkContext";

/** Operator ID portrait: Bit idles and blinks every ~4s (shared scheduler). */
export default function BitPortrait() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { animationsOn } = useSparks();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const px = 3;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, c.width, c.height);
      const blink = animationsOn && t % 4 > 3.82;
      drawBit(ctx, blink ? "idle1" : "idle0", (BIT_W * px) / 2 + 2, BIT_H * px, px, 1, false);
    };
    draw(0);
    if (!animationsOn || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return subscribe(c, (t) => draw(t));
  }, [animationsOn]);

  return <canvas ref={ref} width={BIT_W * 3 + 4} height={BIT_H * 3} aria-label="Pixel portrait of Bit, Vishwesh's robot mascot" role="img" className="[image-rendering:pixelated]" />;
}
