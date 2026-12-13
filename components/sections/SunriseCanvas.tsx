"use client";

import { useEffect, useRef } from "react";
import { drawBit } from "@/game/sprites";
import { subscribe } from "@/game/scheduler";
import { useSparks } from "@/components/ui/SparkContext";

/**
 * Signal-section sunrise (FIX_SPEC Phase 3): scroll drives the sun up behind a
 * skyline; stars fade, birds cross, Bit sits on a ledge swinging his legs.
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

    const draw = (t: number) => {
      const W = c.clientWidth, H = c.clientHeight;
      if (!W || !H) return;
      const rect = c.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = reduced ? 0.65 : Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      const groundY = H - 54;

      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, mix("#0F1226", "#6B5B95", progress));
      sky.addColorStop(1, mix("#2F3670", "#FF9E7A", progress * 0.85));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // stars fade as sun rises
      ctx.globalAlpha = Math.max(0, 1 - progress * 1.6);
      ctx.fillStyle = "#F2F0FF";
      for (let i = 0; i < 40; i++) {
        const x = (i * 137.5) % W, y = (i * 89.3) % (groundY * 0.6);
        ctx.fillRect(x, y, 3, 3);
      }
      ctx.globalAlpha = 1;

      // sun rises behind skyline
      const sunY = groundY - 10 - progress * (H * 0.52);
      const sunX = W * 0.72;
      ctx.globalAlpha = 0.25 + progress * 0.3;
      ctx.fillStyle = "#FFD166";
      ctx.beginPath(); ctx.arc(sunX, sunY, 52, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();

      // skyline silhouette
      ctx.fillStyle = "#141836";
      let x = -10;
      let i = 0;
      while (x < W + 10) {
        const bw = 46 + ((i * 53) % 70);
        const bh = 60 + ((i * 97) % 120);
        ctx.fillRect(x, groundY - bh, bw, bh);
        ctx.fillRect(x + bw * 0.3, groundY - bh - 12, 16, 12); // tank
        x += bw + 6;
        i++;
      }
      ctx.fillRect(0, groundY, W, H - groundY);

      // birds cross
      for (let b = 0; b < 3; b++) {
        const bt = ((t * (0.03 + b * 0.008) + b * 0.37) % 1.3) - 0.15;
        const bx = bt * W, by = 60 + b * 34 + Math.sin(t * 1.5 + b * 2) * 5;
        const wing = Math.sin(t * 6 + b * 2) > 0 ? -5 : 4;
        ctx.strokeStyle = "#F2F0FF"; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx - 12, by + wing); ctx.lineTo(bx, by); ctx.lineTo(bx + 12, by + wing);
        ctx.stroke();
      }

      // Ledge + Bit sitting, legs swinging
      const ledgeX = W * 0.14, ledgeY = groundY - 44;
      ctx.fillStyle = "#2F3670";
      ctx.fillRect(ledgeX - 30, ledgeY, 170, 10);
      const swing = Math.sin(t * 2.4) * 4;
      drawBit(ctx, Math.sin(t * 2.4) > 0 ? "sit0" : "sit1", ledgeX + 40, ledgeY + 16, 2, 1);
      ctx.fillStyle = "#B9B6D6";
      ctx.fillRect(ledgeX + 26 + swing, ledgeY + 22, 8, 12);
      ctx.fillRect(ledgeX + 44 - swing, ledgeY + 22, 8, 12);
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

  return <canvas ref={ref} className="h-[340px] w-full [image-rendering:pixelated] md:h-[420px]" role="img" aria-label="Pixel sunrise over a city skyline. Bit sits on a ledge watching the sun rise." />;
}
