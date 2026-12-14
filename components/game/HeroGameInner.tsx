"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { drawScene, WORLD_WIDTH, BILLBOARDS, BILLBOARD_W, BILLBOARD_H, ROUTE_SPARKS, HERO_BLOCKS, HERO_COINS } from "@/game/scene";
import { site } from "@/content/site";
import { drawBit, poseFor } from "@/game/sprites";
import { sfx } from "@/game/sound";
import { useSparks } from "@/components/ui/SparkContext";
import { subscribe } from "@/game/scheduler";

type Particle = { x: number; y: number; vx: number; vy: number; life: number; col: string; size: number };

export default function HeroGameInner({ children }: { children: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offsetRef = useRef(0);
  const textRef = useRef<HTMLDivElement>(null);
  const { collect, collected, soundOn, animationsOn, rainOn, toggleRain, ambientOn, toggleAmbient } = useSparks();
  const [focused, setFocused] = useState(false);
  const jumpRef = useRef<() => void>(() => {});
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const rainRef = useRef(rainOn);
  rainRef.current = rainOn;
  const flashRef = useRef<{ x: number; y: number } | null>(null);
  const hoverRef = useRef<string | null>(null);
  const collectedRef = useRef(collected);
  collectedRef.current = collected;

  useEffect(() => {
    const wrap = wrapRef.current, stage = stageRef.current, canvas = canvasRef.current;
    if (!wrap || !stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(prefers-reduced-data: reduce)").matches || !animationsOn;
    const st = {
      t: 0, bitX: 100, prevBitX: 100, camX: 0, face: 1 as 1 | -1,
      jumpY: 0, vy: 0, grounded: true, squashUntil: 0,
      lastChange: performance.now() / 1000, particles: [] as Particle[], stepAcc: 0, stepAlt: false, flipUntil: 0,
      collectedSet: new Set<string>(collectedRef.current), usedBlocks: new Set<string>(),
    };

    const resize = () => {
      // Crisp backing store: full CSS resolution (capped HiDPI) — no upscale blur on wide screens.
      const w = stage.clientWidth, h = stage.clientHeight;
      const scale = w < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      ctx.setTransform(canvas.width / Math.max(1, w), 0, 0, canvas.height / Math.max(1, h), 0, 0);
      ctx.imageSmoothingEnabled = false;
    };
    resize();
    const ro = new ResizeObserver(resize);
    // In reduced/off mode the ro2 observer below re-renders after resize;
    // a resize-only clear here would blank the still frame, so skip it there.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && animationsOn) ro.observe(stage);

    // Template scroll-walk: progress through the 380svh pin drives Bit + camera;
    // arrow keys (while focused) scroll the page so keyboard and scroll never disagree.
    const progressOf = () => {
      if (reduced) return 0.28;
      const rect = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - window.innerHeight;
      if (total <= 0) return 0;
      return Math.min(1, Math.max(0, -rect.top / total));
    };

    const spawnBurst = (sx: number, sy: number) => {
      const cols = ["#FFD166", "#4ADE9A", "#5CC8FF", "#FF6B8B"];
      const n = stage.clientWidth < 768 ? 7 : 14; // halve particles on mobile
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        st.particles.push({ x: sx, y: sy, vx: Math.cos(a) * (50 + (i % 4) * 18), vy: Math.sin(a) * (50 + (i % 4) * 18) - 30, life: 0.7, col: cols[i % 4], size: 5 });
      }
    };
    const spawnDust = (sx: number, sy: number) => {
      for (let i = 0; i < 4; i++) {
        st.particles.push({ x: sx + (i - 1.5) * 10, y: sy - 3, vx: (i - 1.5) * 36, vy: -18 - i * 4, life: 0.45, col: "#B9B6D6", size: 4 });
      }
    };

    jumpRef.current = () => {
      if (reduced || !st.grounded) return;
      st.vy = -720;
      st.grounded = false;
      sfx.jump(soundRef.current);
    };

    const onBitflip = () => { st.flipUntil = st.t + 0.7; };
    window.addEventListener("nb-bitflip", onBitflip);
    const onFireworks = () => {
      const cols = ["#FFD166", "#4ADE9A", "#5CC8FF", "#FF6B8B"];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        st.particles.push({ x: st.camX + stage.clientWidth / 2, y: 100, vx: Math.cos(a) * (70 + (i % 5) * 24), vy: Math.sin(a) * (70 + (i % 5) * 24), life: 1.1, col: cols[i % 4], size: 5 });
      }
    };
    window.addEventListener("nb-fireworks", onFireworks);

    const render = () => {
      const W = stage.clientWidth, H = stage.clientHeight;
      if (W === 0 || H === 0) return;
      const progress = progressOf();
      const targetBitX = Math.min(WORLD_WIDTH - 100, Math.max(100, progress * (WORLD_WIDTH - 200) + 100 + offsetRef.current));
      const dxPerFrame = targetBitX - st.bitX;
      st.bitX = targetBitX;
      const moving = Math.abs(dxPerFrame) > 0.4;
      if (moving) {
        st.face = dxPerFrame > 0 ? 1 : -1;
        st.lastChange = st.t;
      }
      const waving = !reduced && !moving && st.t - st.lastChange > 3 && st.grounded;

      const groundY = H - 72;
      const px = W < 768 ? 3 : 4;
      const camTarget = Math.min(Math.max(0, st.bitX - W / 2), Math.max(0, WORLD_WIDTH - W));
      st.camX += (camTarget - st.camX) * 0.12;
      if (Math.abs(camTarget - st.camX) < 0.5) st.camX = camTarget;

      drawScene(ctx, {
        W, H, camX: st.camX, t: st.t, progress, groundY,
        bitX: st.bitX, density: W < 768 ? 0.5 : 1, collected: st.collectedSet,
        rain: rainRef.current, flash: flashRef.current, usedBlocks: st.usedBlocks, hoverId: hoverRef.current,
      });

      // Bit shadow (shrinks as he rises)
      const feetY = groundY - st.jumpY;
      const shadowScale = Math.max(0.35, 1 - st.jumpY / 220);
      ctx.globalAlpha = 0.35 * shadowScale;
      ctx.fillStyle = "#07091A";
      ctx.beginPath();
      ctx.ellipse(st.bitX - st.camX, groundY + 8, 30 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      const justLanded = st.t < st.squashUntil;
      drawBit(
        ctx,
        st.t < st.flipUntil ? "jump" : poseFor({ grounded: st.grounded, vy: st.vy, moving, justLanded, waving, t: st.t }),
        st.bitX - st.camX, feetY, px, st.face, justLanded,
      );

      // Particles (screen space: convert burst origins at spawn time)
      for (const p of st.particles) {
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.fillStyle = p.col;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Spark collection (world-space check, burst in screen space)
      const bitCenterY = feetY - 30;
      for (const s of ROUTE_SPARKS) {
        if (st.collectedSet.has(s.id)) continue;
        const sy = groundY - s.yOff + Math.sin(st.t * 2.2 + s.x * 0.01) * 6;
        if (Math.abs(st.bitX - s.x) < 40 && Math.abs(bitCenterY - sy) < 58) {
          st.collectedSet.add(s.id);
          collect(s.id);
          sfx.spark(soundRef.current);
          spawnBurst(s.x - st.camX, sy);
        }
      }

      // Route coins: touch a spinning coin (walking or jumping) to collect it
      for (const c of HERO_COINS) {
        if (st.collectedSet.has(c.id)) continue;
        const cy = groundY - c.yOff + Math.sin(st.t * 3 + c.x * 0.013) * 5;
        if (Math.abs(st.bitX - c.x) < 46 && Math.abs(bitCenterY - cy) < 62) {
          st.collectedSet.add(c.id);
          collect(c.id);
          sfx.coin(soundRef.current);
          spawnBurst(c.x - st.camX, cy);
        }
      }

      // ?-block bonks (P38): rising head crosses a block bottom → spark + counter
      if (st.jumpY > 24) {
        for (const hb of HERO_BLOCKS) {
          if (st.usedBlocks.has(hb.id)) continue;
          const bTop = groundY - hb.topDy;
          const bBottom = bTop + 44;
          const headY = feetY - 96;
          if (Math.abs(st.bitX - (hb.x + 22)) < 36 && headY <= bBottom) {
            st.usedBlocks.add(hb.id);
            collect(`hero-q-${hb.id}`);
            spawnBurst(hb.x + 22 - st.camX, bTop - 8);
            sfx.ding(soundRef.current);
          }
        }
      }

      // Hero text lifts away in the first 15% of the walk (template behaviour).
      if (textRef.current) {
        const fade = Math.min(1, Math.max(0, 1 - progress / 0.15));
        textRef.current.style.opacity = String(fade);
        textRef.current.style.transform = `translateY(${-progress * 420}px)`;
        textRef.current.style.pointerEvents = fade < 0.05 ? "none" : "none";
      }
      stage.dataset.bitx = String(Math.round(st.bitX));
      stage.dataset.camx = String(Math.round(st.camX));
      stage.dataset.progress = progress.toFixed(3);
    };

    if (reduced) {
      render();
      const ro2 = new ResizeObserver(() => { resize(); render(); });
      ro2.observe(stage);
      return () => { ro.disconnect(); ro2.disconnect(); window.removeEventListener("nb-fireworks", onFireworks); window.removeEventListener("nb-bitflip", onBitflip); };
    }

    const groundYOf = () => stage.clientHeight - 72;
    // Shared scheduler: one rAF for all canvases, runs only while the stage is on screen.
    const unsubscribe = subscribe(canvas, (_t, dt) => {
      st.t += dt;
      // Jump physics
      if (!st.grounded) {
        st.vy = Math.min(st.vy + 2200 * dt, 1400);
        st.jumpY -= st.vy * dt;
        if (st.jumpY <= 0) {
          st.jumpY = 0; st.vy = 0; st.grounded = true;
          st.squashUntil = st.t + 0.1;
          sfx.land(soundRef.current);
          spawnDust(st.bitX - st.camX, groundYOf());
        }
      }
      // particles integrate (screen space)
      for (const p of st.particles) {
        p.life -= dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 240 * dt;
      }
      st.particles = st.particles.filter((p) => p.life > 0);
      render();
      // Footstep dust puffs while walking (P1 detail pass)
      if (Math.abs(st.bitX - st.prevBitX) > 0.4 && st.grounded) {
        st.stepAcc = (st.stepAcc ?? 0) + dt;
        if (st.stepAcc > 0.16) {
          spawnDust(st.bitX - st.camX - st.face * 14, groundYOf());
          st.stepAlt = !st.stepAlt;
          sfx.step(soundRef.current, st.stepAlt);
          st.stepAcc = 0;
        }
      }
      st.prevBitX = st.bitX;
    });

    return () => {
      window.removeEventListener("nb-bitflip", onBitflip);
      unsubscribe();
      ro.disconnect();
      window.removeEventListener("nb-fireworks", onFireworks);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animationsOn]);

  const onStageKeyDown = (e: React.KeyboardEvent) => {
    const vh = window.innerHeight;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D" || e.key === "ArrowDown") {
      window.scrollBy({ top: vh * 0.14, behavior: "auto" });
      e.preventDefault();
    } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A" || e.key === "ArrowUp") {
      window.scrollBy({ top: -vh * 0.14, behavior: "auto" });
      e.preventDefault();
    } else if (e.key === " ") {
      jumpRef.current();
      e.preventDefault();
    } else if (e.key === "Escape") {
      (e.currentTarget as HTMLElement).blur();
    }
  };

  const onCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stageRef.current?.focus();
    const stage = stageRef.current, canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const worldX = parseFloat(stage.dataset.bitx ?? "100") - stage.clientWidth / 2 + (e.clientX - rect.left);
    const groundYAt = rect.height - 72;
    const y = e.clientY - rect.top;
    for (const b of BILLBOARDS) {
      const top = groundYAt - 60 - BILLBOARD_H;
      if (worldX >= b.x - 20 && worldX <= b.x + BILLBOARD_W + 20 && y >= top - 16 && y <= groundYAt - 40) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) {
          document.getElementById(b.id)?.scrollIntoView({ behavior: "auto" });
        } else {
          // Warp travel (P40): shrink into the pipe, jump to the section, pop back out.
          stage.style.transition = "transform 240ms cubic-bezier(.2,.8,.2,1)";
          stage.style.transformOrigin = "50% 100%";
          stage.style.transform = "scaleY(0.06)";
          window.setTimeout(() => {
            document.getElementById(b.id)?.scrollIntoView({ behavior: "auto", block: "start" });
            stage.style.transform = "scaleY(1)";
            window.setTimeout(() => { stage.style.transition = ""; stage.style.transform = ""; }, 300);
          }, 260);
        }
        sfx.open(soundRef.current);
        return;
      }
    }
    jumpRef.current();
  };

  return (
    <div ref={wrapRef} className="hero-pin-wrap">
      <div
        ref={stageRef}
        tabIndex={0}
        role="application"
        aria-label="Night rooftop walk. Scroll, or use arrow keys while this stage is focused, to walk Bit across the city. Space, click, or tap to jump. Neon billboards jump to each portfolio section; use Skip the walk to go straight to the projects."
        className="hero-stage focus:outline-none"
        onKeyDown={onStageKeyDown}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          flashRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          // Billboard hover (parallax 0.8 space, same mapping as click handler) → glow + pointer cursor
          const camX = parseFloat(e.currentTarget.dataset.camx ?? "0");
          const groundYAt = rect.height - 72;
          const relX = e.clientX - rect.left;
          const relY = e.clientY - rect.top;
          let hit: string | null = null;
          for (const b of BILLBOARDS) {
            const bx = b.x - camX * 0.8;
            if (relX >= bx - 12 && relX <= bx + BILLBOARD_W + 12 && relY >= groundYAt - 150 - 18 && relY <= groundYAt - 40) { hit = b.id; break; }
          }
          hoverRef.current = hit;
          e.currentTarget.style.cursor = hit ? "pointer" : "";
        }}
        onPointerLeave={() => { flashRef.current = null; }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full [image-rendering:pixelated]" onPointerDown={onCanvasPointerDown} />
        <div ref={textRef} className="hero-scrim pointer-events-none absolute inset-0 z-10 w-full">
          <div className="mx-auto max-w-[1200px] px-5 pt-28 md:pt-36">{children}</div>
        </div>
        <div className="absolute right-4 top-20 z-20 flex gap-2">
          <button
            type="button"
            aria-pressed={rainOn}
            onClick={() => toggleRain()}
            className={`min-h-[40px] border-[3px] border-[#15111F] px-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] shadow-[4px_4px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${rainOn ? "bg-[#8ED2F2] text-[#15111F]" : "bg-[#2A2142]/85 text-[#FFF7E6]"}`}
          >
            Rain: {rainOn ? "on" : "off"}
          </button>
          <button
            type="button"
            aria-pressed={ambientOn}
            onClick={() => toggleAmbient()}
            className={`min-h-[40px] border-[3px] border-[#15111F] px-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] shadow-[4px_4px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${ambientOn ? "bg-[#F8CC47] text-[#15111F]" : "bg-[#2A2142]/85 text-[#FFF7E6]"}`}
          >
            Pad: {ambientOn ? "on" : "off"}
          </button>
        </div>
        <nav aria-label="Rooftop doorways" className="absolute bottom-16 left-4 right-4 z-10 flex flex-wrap gap-x-4 gap-y-1 sm:bottom-3 sm:right-48 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] [text-shadow:0_1px_0_#0F1226,0_0_6px_#0F1226]">
          <a className="text-[#5CC8FF] underline-offset-4 hover:underline min-h-[32px] inline-flex items-center" href="#builds">The Arcade</a>
          <a className="text-[#5CC8FF] underline-offset-4 hover:underline min-h-[32px] inline-flex items-center" href="#side">Side Quests</a>
          <a className="text-[#5CC8FF] underline-offset-4 hover:underline min-h-[32px] inline-flex items-center" href="#operator">Operator File</a>
          <a className="text-[#5CC8FF] underline-offset-4 hover:underline min-h-[32px] inline-flex items-center" href="#kit">Toolbelt</a>
          <a className="text-[#5CC8FF] underline-offset-4 hover:underline min-h-[32px] inline-flex items-center" href="#process">How I Build</a>
          <a className="text-[#5CC8FF] underline-offset-4 hover:underline min-h-[32px] inline-flex items-center" href="#contact">Send a Signal</a>
        </nav>
        <a
          href="#builds"
          className="btn-pixel absolute bottom-3 right-4 z-10 !min-h-[40px] text-[12px]"
        >
          Skip <span className="hidden sm:inline">the walk </span>▾
        </a>
        <div className="absolute bottom-36 left-4 z-20 flex max-w-[calc(100vw-2rem)] flex-wrap items-center gap-2 sm:bottom-14">
          <a href="#builds" className="btn-pixel !min-h-[40px] text-[12px]">▶ View the builds</a>
          <a href={site.resumeUrl} className="inline-flex min-h-[40px] items-center border-[3px] border-[#15111F] bg-[#2A2142]/90 px-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#FFF7E6] shadow-[4px_4px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5">Résumé ↓</a>
          <a href={`mailto:${site.email}`} className="inline-flex min-h-[40px] items-center border-[3px] border-[#15111F] bg-[#2A2142]/90 px-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#FFF7E6] shadow-[4px_4px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5">✉ Email me</a>
          {!focused && (
            <span className="pointer-events-none hidden font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#B9B6D6] [text-shadow:0_1px_0_#0F1226,0_0_6px_#0F1226] md:inline" aria-hidden="true">
              Scroll to walk · click a sign to warp · Space / tap to jump · grab the coins
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
