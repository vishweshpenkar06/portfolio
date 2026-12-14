"use client";

import { useEffect, useRef } from "react";
import { drawOperator } from "@/game/sprites";
import { subscribe } from "@/game/scheduler";
import { useSparks } from "./SparkContext";

/** Operator portrait (P34): original plumber-inspired avatar, idle/blink/wave cycle. */
export default function BitPortrait() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { animationsOn } = useSparks();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const px = 8;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, c.width, c.height);
      const pose = t % 4 > 3.82 ? "blink" : t % 7 > 5.2 && t % 7 < 6.2 ? "wave" : "idle";
      drawOperator(ctx, pose, c.width / 2, c.height, px);
    };
    draw(0);
    if (!animationsOn || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return subscribe(c, (t) => draw(t));
  }, [animationsOn]);

  return (
    <canvas
      ref={ref}
      width={24 * 8}
      height={24 * 8}
      aria-label="Pixel portrait of Vishwesh's operator avatar: orange cap, teal work shirt and brown overalls"
      role="img"
      className="h-[210px] w-auto [image-rendering:pixelated]"
    />
  );
}
