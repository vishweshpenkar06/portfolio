"use client";

import { useEffect, useRef, useState } from "react";
import { createPlayer, step, WORLD_WIDTH, type Player } from "@/game/physics";
import { drawScene, DOORWAYS, HERO_SPARKS, type Doorway } from "@/game/scene";
import { drawBit, poseFor, BIT_W, BIT_H } from "@/game/sprites";
import { attachKeyboard, createKeyInput } from "@/game/input";
import { sfx } from "@/game/sound";
import { useSparks } from "@/components/ui/SparkContext";

type Burst = { x: number; y: number; vx: number; vy: number; life: number; col: string };

export default function HeroGameInner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { collect, collected, soundOn } = useSparks();
  const [activeDoor, setActiveDoor] = useState<Doorway | null>(null);
  const [focused, setFocused] = useState(false);
  const stateRef = useRef<{
    player: Player; camX: number; t: number; view: { w: number; h: number };
    activeDoorId: string | null; collectedSet: Set<string>; sound: boolean; bursts: Burst[];
  } | null>(null);
  const activeDoorRef = useRef<Doorway | null>(null);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const collectedRef = useRef(collected);
  collectedRef.current = collected;

  const goTo = (d: Doorway | null) => {
    if (!d) return;
    sfx.open(soundRef.current);
    const el = document.getElementById(d.id);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = wrap.clientWidth, H = wrap.clientHeight;
    const groundY = () => H - 56;

    const player = createPlayer(180, groundY());
    stateRef.current = {
      player, camX: 0, t: 0, view: { w: W, h: H },
      activeDoorId: null, collectedSet: new Set(collectedRef.current), sound: false, bursts: [],
    };
    const st = stateRef.current;
    const input = createKeyInput();
    (canvas as unknown as { __nbInput?: typeof input }).__nbInput = input;
    const detach = attachKeyboard(canvas, input, () => goTo(activeDoorRef.current));

    const resize = () => {
      W = wrap.clientWidth; H = wrap.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      st.view = { w: W, h: H };
      // keep player feet planted if viewport height changed before any play
      if (st.player.grounded) st.player = { ...st.player, y: groundY() };
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const render = () => {
      const px = W < 768 ? 2 : 3;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const p = st.player;
      drawScene(ctx, {
        W, H, camX: st.camX, t: st.t, px, groundY: groundY(),
        activeDoor: st.activeDoorId, collected: st.collectedSet,
      });
      // sparks + bursts (screen-space bursts)
      for (const b of st.bursts) {
        ctx.fillStyle = b.col;
        ctx.fillRect(Math.round(b.x), Math.round(b.y), 5, 5);
      }
      const bx = Math.round((p.x - st.camX - (BIT_W * px) / 2) / px) * px;
      const by = Math.round((p.y - BIT_H * px) / px) * px;
      drawBit(ctx, poseFor({ grounded: p.grounded, moving: p.moving, justLanded: p.justLanded, t: st.t }), bx, by, px, p.face);
    };

    const onFireworks = () => {
      const cols = ["#ffd166", "#4ade9a", "#5cc8ff", "#ff6b8b"];
      for (let i = 0; i < 46; i++) {
        const a = (i / 46) * Math.PI * 2;
        st.bursts.push({
          x: W / 2, y: 90, vx: Math.cos(a) * (60 + (i % 5) * 22), vy: Math.sin(a) * (60 + (i % 5) * 22),
          life: 1.1, col: cols[i % cols.length],
        });
      }
    };
    window.addEventListener("nb-fireworks", onFireworks);

    if (reduced) {
      render();
      return () => { detach(); ro.disconnect(); window.removeEventListener("nb-fireworks", onFireworks); };
    }

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(wrap);

    let raf = 0, last = performance.now(), acc = 0;
    const FIXED = 1 / 60;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      acc += dt;
      let steps = 0;
      while (acc >= FIXED && steps < 5) {
        acc -= FIXED;
        steps++;
        const jp = input.jumpQueued;
        input.jumpQueued = false;
        const prevGrounded = st.player.grounded;
        const prevVy = st.player.vy;
        st.player = step(st.player, { left: input.left, right: input.right, jumpPressed: jp }, FIXED, groundY());
        if (prevGrounded && !st.player.grounded && st.player.vy < 0) sfx.jump(soundRef.current);
        if (!prevGrounded && st.player.grounded && st.player.justLanded) sfx.land(soundRef.current);
        void prevVy;
        st.t += FIXED;
      }
      // camera follow + bounds
      st.camX = Math.min(Math.max(0, st.player.x - W / 2), Math.max(0, WORLD_WIDTH - W));
      // doorways
      const d = DOORWAYS.find((dw) => Math.abs(st.player.x - (dw.x + 22)) < 46) ?? null;
      if ((d?.id ?? null) !== st.activeDoorId) {
        st.activeDoorId = d?.id ?? null;
        activeDoorRef.current = d;
        setActiveDoor(d);
      }
      // hero sparks (collect by walking/jumping into them)
      for (const s of HERO_SPARKS) {
        if (st.collectedSet.has(s.id)) continue;
        const sy = groundY() - s.yOff;
        if (Math.abs(st.player.x - s.x) < 30 && Math.abs(st.player.y - 20 - sy) < 64) {
          st.collectedSet.add(s.id);
          collect(s.id);
          sfx.spark(soundRef.current);
        }
      }
      // bursts physics
      st.bursts = st.bursts.filter((b) => b.life > 0);
      for (const b of st.bursts) {
        b.life -= dt;
        b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt;
      }
      render();
    };
    raf = requestAnimationFrame(tick);
    const onVis = () => { last = performance.now(); };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      detach();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("nb-fireworks", onFireworks);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const touchBtn = (label: string, aria: string, down: () => void, up: () => void) => (
    <button
      type="button"
      aria-label={aria}
      className="touch-ctrl"
      onPointerDown={(e) => { e.preventDefault(); down(); }}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label}
    </button>
  );

  // Touch buttons write into the same input object the loop reads via closure:
  // we reach it through a data attribute bridge set in the effect below.
  const setTouch = (key: "left" | "right" | "jumpHeld", v: boolean) => {
    const el = canvasRef.current;
    const store = (el as unknown as { __nbInput?: { left: boolean; right: boolean; jumpHeld: boolean; jumpQueued: boolean } })?.__nbInput;
    if (store) {
      if (key === "jumpHeld" && v && !store.jumpHeld) store.jumpQueued = true;
      store[key] = v;
    }
  };

  return (
    <div ref={wrapRef} className="relative h-[340px] md:h-[420px]">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="application"
        aria-label="Playable rooftop. Use left and right arrows or A and D to walk Bit the robot, Space to jump, E to enter a doorway. Or scroll to read the portfolio without playing."
        className="absolute inset-0 h-full w-full cursor-pointer [image-rendering:pixelated] focus:outline-none"
        onFocus={() => setFocused(true)}
        onBlur={() => { setFocused(false); setTouch("left", false); setTouch("right", false); setTouch("jumpHeld", false); }}
        onClick={() => canvasRef.current?.focus()}
      />
      {!focused && (
        <p className="pointer-events-none absolute bottom-3 left-4 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#b9b6d6]" aria-hidden="true">
          Click / tap the rooftop to play · or just scroll ↓
        </p>
      )}
      {activeDoor && (
        <button
          type="button"
          onClick={() => goTo(activeDoor)}
          className="btn-pixel absolute bottom-14 left-1/2 -translate-x-1/2 whitespace-nowrap"
        >
          Enter ▸ {activeDoor.label}
        </button>
      )}
      <div className="touch-controls" aria-hidden="false">
        <div className="absolute bottom-3 left-3 flex gap-2">
          {touchBtn("◀", "Walk left", () => setTouch("left", true), () => setTouch("left", false))}
          {touchBtn("▶", "Walk right", () => setTouch("right", true), () => setTouch("right", false))}
        </div>
        <div className="absolute bottom-3 right-3">
          {touchBtn("▲", "Jump", () => setTouch("jumpHeld", true), () => setTouch("jumpHeld", false))}
        </div>
      </div>
    </div>
  );
}
