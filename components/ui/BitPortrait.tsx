"use client";

import { useEffect, useRef } from "react";
import { drawBit, type BitPose } from "@/game/sprites";
import { subscribe } from "@/game/scheduler";
import { useSparks } from "./SparkContext";

/** Bit portrait: the robot guide himself, big — idle/blink/wave cycle (same sprite as hero/divider). */
export default function BitPortrait() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { animationsOn } = useSparks();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const px = 9;
    const poseAt = (t: number): BitPose =>
      t % 4 > 3.82 ? "idle1" : t % 7 > 5.2 && t % 7 < 6.2 ? "wave" : "idle0";
    const draw = (t: number) => {
      ctx.clearRect(0, 0, c.width, c.height);
      drawBit(ctx, poseAt(t), c.width / 2, c.height - 2, px, 1);
    };
    draw(0);
    if (!animationsOn || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return subscribe(c, (t) => draw(t));
  }, [animationsOn]);

  return (
    <canvas
      ref={ref}
      width={20 * 9}
      height={24 * 9}
      aria-label="Pixel portrait of Bit, the robot guide of this portfolio: white body, blue visor, red scarf and antenna spark"
      role="img"
      className="h-[212px] w-auto [image-rendering:pixelated]"
    />
  );
}
