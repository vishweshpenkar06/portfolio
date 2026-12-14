"use client";

import { useEffect, useRef, useState } from "react";
import { createPlayer, step, type Player } from "@/game/physics";
import { drawLevel, type LevelParticle } from "@/game/level-render";
import {
  LEVEL_WIDTH, LEVELS, platformsAt, platformTopAt, steamActive, seededLevel, daySeed, dayKey, BLOCK_SIZE, type LevelData, type LivePlatform,
} from "@/game/level";
import { poseFor, BIT_FRAMES } from "@/game/sprites";
import { attachKeyboard, createKeyInput } from "@/game/input";
import { subscribe } from "@/game/scheduler";
import { sfx } from "@/game/sound";
import { useSparks } from "@/components/ui/SparkContext";

type Hud = { sparks: number; time: number; won: boolean; started: boolean; starSec: number };

export default function LevelGame({ levelId = "1" }: { levelId?: "1" | "2" | "3" | "daily" }) {
  const data: LevelData = levelId === "daily" ? seededLevel(LEVELS["1"], daySeed()) : LEVELS[levelId];
  const ghostKey = levelId === "daily" ? `nb-ghost-daily-${dayKey()}` : `nb-ghost-${levelId}`;
  const bestKey = levelId === "daily" ? `nb-best-daily-${dayKey()}` : `nb-best-${levelId}`;
  const [best, setBest] = useState<string | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(bestKey);
      if (raw) {
        const t = (JSON.parse(raw) as { time?: number }).time;
        if (typeof t === "number") setBest(`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}.${Math.floor((t % 1) * 10)}`);
      }
    } catch { /* private mode */ }
  }, [bestKey]);
  const totalSparks = data.sparks.length + data.pigeons.length + (data.blocks?.filter((b) => b.type === "question" && (b.item ?? "spark") === "spark").length ?? 0);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { soundOn, showToast, animationsOn, unlock } = useSparks();
  const [hud, setHud] = useState<Hud>({ sparks: 0, time: 0, won: false, started: false, starSec: 0 });
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const inputRef = useRef(createKeyInput());
  const restartRef = useRef<() => void>(() => {});
  const startRef = useRef<() => void>(() => {});

  useEffect(() => {
    const stage = stageRef.current, canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(prefers-reduced-data: reduce)").matches || !animationsOn;
    const groundYOf = () => stage.clientHeight - 72;
    const platforms = (): LivePlatform[] => [
      ...platformsAt(data, groundYOf(), st.t),
      ...(data.blocks ?? []).map((b) => ({ x1: b.x, x2: b.x + BLOCK_SIZE, top: groundYOf() - b.topDy })),
    ];

    const st = {
      t: 0, started: false, won: false, startClock: 0,
      player: createPlayer(120, groundYOf()),
      camX: 0, collected: new Set<string>(), bonkedAt: new Map<string, number>(),
      checkpointIdx: 0, particles: [] as LevelParticle[], invulnUntil: 0,
      stepAcc: 0, stepAlt: false, squashUntil: 0, lastStarted: false, prevMoving: new Map<number, { x1: number; top: number }>(), lastHud: { sparks: -1, sec: -1, won: false, starSec: -1 }, grown: false, starUntil: 0,
      bossBonks: 0, bossFlyStart: null as number | null, bossWarnAt: 0, winAt: 0, blockStates: new Map<string, { type: string; bumpT: number }>(),
      splits: [] as number[], record: [] as { t: number; x: number; y: number; pose: string }[], recAcc: 0,
      ghost: null as { t: number; x: number; y: number; pose: string }[] | null, ghostIdx: 0, lastPose: "idle0" as string,
    };

    try {
      const raw = localStorage.getItem(ghostKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { samples?: { t: number; x: number; y: number; pose: string }[]; time?: number };
        if (parsed.samples?.length) {
          const valid = new Set(Object.keys(BIT_FRAMES));
          st.ghost = parsed.samples.map((g) => ({ ...g, pose: valid.has(g.pose) ? g.pose : "idle0" }));
        }
      }
    } catch { /* private mode — no ghost */ }

    const resize = () => {
      // Crisp backing store (matches hero): full CSS resolution, capped HiDPI — no 4x upscale blur.
      const scale = stage.clientWidth < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.max(1, Math.round(stage.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(stage.clientHeight * scale));
      ctx.setTransform(canvas.width / Math.max(1, stage.clientWidth), 0, 0, canvas.height / Math.max(1, stage.clientHeight), 0, 0);
      ctx.imageSmoothingEnabled = false;
      if (st.player.grounded) {
        const top = platformTopAt(data, st.player.x, groundYOf(), st.t);
        if (top !== null) st.player = { ...st.player, y: top };
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (!reduced) ro.observe(stage);

    const burst = (x: number, y: number, cols: string[], n: number, speed = 90) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        st.particles.push({
          x, y, vx: Math.cos(a) * speed * (0.5 + (i % 3) * 0.3), vy: Math.sin(a) * speed - 40,
          life: 0.8, col: cols[i % cols.length], size: 5,
        });
      }
    };

    const restart = () => {
      st.player = createPlayer(120, groundYOf());
      st.collected.clear();
      st.bonkedAt.clear();
      st.checkpointIdx = 0;
      st.started = false;
      st.won = false;
      st.particles = [];
      st.camX = 0;
      st.bossBonks = 0;
      st.bossFlyStart = null;
      st.grown = false;
      st.starUntil = 0;
      st.winAt = 0;
      st.blockStates.clear();
      st.splits = [];
      st.record = [];
      st.ghostIdx = 0;
      setHud({ sparks: 0, time: 0, won: false, started: false, starSec: 0 });
    };
    restartRef.current = restart;

    const detach = attachKeyboard(stage, inputRef.current, () => {});
    const start = () => {
      if (reduced || st.won) return;
      if (!st.started) {
        st.started = true;
        st.startClock = st.t;
      }
      inputRef.current.jumpQueued = true;
    };
    restartRef.current = restart;
    startRef.current = start;

    const render = () => {
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      const gy = groundYOf();
      const p = st.player;
      const currentPose = poseFor({ grounded: p.grounded, vy: p.vy, moving: p.moving, justLanded: p.justLanded && st.t < st.squashUntil, waving: false, t: st.t });
      st.lastPose = currentPose;
      drawLevel(ctx, {
        W, H, camX: st.camX, t: st.t, groundY: gy,
        bitX: p.x, bitFeetY: p.y,
        pose: currentPose,
        face: p.face, squash: p.justLanded && st.t < st.squashUntil,
        collected: st.collected, bonkedAt: st.bonkedAt,
        checkpointIdx: st.checkpointIdx, won: st.won, particles: st.particles,
        level: data, movingRects: platforms().filter((pl) => pl.movingIdx !== undefined),
        bossBonks: st.bossBonks, bossFlyStart: st.bossFlyStart, grown: st.grown, starActive: st.t < st.starUntil,
        flagDrop: st.won ? Math.min(1, (st.t - st.winAt) / 0.8) : 0,
        blocks: (data.blocks ?? []).map((b) => {
          const key = `${b.x}:${b.topDy}`;
          const bs = st.blockStates.get(key);
          const age = st.t - (bs?.bumpT ?? -9);
          const bump = age < 0.6 ? -Math.sin(age * 18) * 6 * (1 - age / 0.6) : 0;
          return { x: b.x, top: groundYOf() - b.topDy, type: bs?.type ?? b.type, bump };
        }),
        ghost: (() => {
          if (!st.ghost || !st.started || st.won) return null;
          const runT = st.t - st.startClock;
          while (st.ghostIdx < st.ghost.length - 1 && st.ghost[st.ghostIdx + 1].t <= runT) st.ghostIdx++;
          const g = st.ghost[st.ghostIdx];
          return g ? { x: g.x, y: g.y, pose: g.pose as never } : null;
        })(),
      });
      stage.dataset.bitx = String(Math.round(p.x));
      stage.dataset.gy = String(Math.round(groundYOf()));
      stage.dataset.moving = platforms().filter((pl) => pl.movingIdx !== undefined).map((pl) => `${Math.round(pl.x1)}:${Math.round(pl.top)}`).join(",");
      stage.dataset.sparks = String(st.collected.size + st.bonkedAt.size);
      stage.dataset.won = String(st.won);
    };

    if (reduced) {
      render();
      const ro2 = new ResizeObserver(() => { resize(); render(); });
      ro2.observe(stage);
      return () => { detach(); ro.disconnect(); ro2.disconnect(); };
    }

    const unsub = subscribe(canvas, (_t, dt) => {
      if (document.hidden) return;
      st.t += dt;
      const input = inputRef.current;
      if (!st.started && !st.won && (inputRef.current.jumpQueued || inputRef.current.left || inputRef.current.right)) start();
      if (st.started && !st.won) {
        const jp = input.jumpQueued;
        input.jumpQueued = false;
        // Moving-platform carry: shift the player by the platform's delta from last tick.
        {
          const cur = platforms().filter((pl) => pl.movingIdx !== undefined);
          for (const mp of cur) {
            const prev = st.prevMoving.get(mp.movingIdx!);
            if (prev && st.player.grounded && Math.abs(mp.top - st.player.y) < 8 && st.player.x >= mp.x1 - 6 && st.player.x <= mp.x2 + 6) {
              st.player = { ...st.player, x: st.player.x + (mp.x1 - prev.x1), y: mp.top };
            }
            st.prevMoving.set(mp.movingIdx!, { x1: mp.x1, top: mp.top });
          }
        }
        const prevGrounded = st.player.grounded;
        const prevHead = st.player.y - 42;
        st.player = step(st.player, { left: input.left, right: input.right, jumpPressed: jp }, dt, groundYOf(), platforms(), LEVEL_WIDTH);
        // Head-bump blocks (P35): rising into a block bottom triggers it
        if (st.player.vy < 0) {
          for (const b of data.blocks ?? []) {
            const key = `${b.x}:${b.topDy}`;
            const bottom = groundYOf() - b.topDy + BLOCK_SIZE;
            const overlapX = st.player.x >= b.x - 8 && st.player.x <= b.x + BLOCK_SIZE + 8;
            if (overlapX && prevHead >= bottom - 2 && st.player.y - 42 <= bottom) {
              const cur = st.blockStates.get(key) ?? { type: b.type, bumpT: 0 };
              st.player = { ...st.player, vy: 130 };
              cur.bumpT = st.t;
              if (cur.type === "question") {
                cur.type = "used";
                st.blockStates.set(key, cur);
                const item = b.item ?? "spark";
                if (item === "shroom") {
                  st.grown = true;
                  burst(b.x + BLOCK_SIZE / 2, groundYOf() - b.topDy - 18, ["#FFD166", "#4ADE9A"], 16, 110);
                  sfx.powerup(soundRef.current);
                  showToast("Spark Shroom — BIGGER BIT! Smash bricks from below");
                } else if (item === "star") {
                  st.starUntil = st.t + 6;
                  burst(b.x + BLOCK_SIZE / 2, groundYOf() - b.topDy - 18, ["#FFD166", "#FFF7E6"], 16, 110);
                  sfx.starJingle(soundRef.current);
                  showToast("Star route — invincible for 6s!");
                } else {
                  st.collected.add(`block-${key}`);
                  burst(b.x + BLOCK_SIZE / 2, groundYOf() - b.topDy - 18, ["#FFD166", "#FFF7E6"], 12, 90);
                  sfx.ding(soundRef.current);
                }
              } else if (cur.type === "brick" && st.grown) {
                cur.type = "broken";
                st.blockStates.set(key, cur);
                burst(b.x + BLOCK_SIZE / 2, groundYOf() - b.topDy + 20, ["#B85C2E", "#8A6D3B", "#15111F"], 18, 130);
                sfx.brickBreak(soundRef.current);
              } else {
                st.blockStates.set(key, cur);
                sfx.land(soundRef.current);
              }
              break;
            }
          }
        }
        if (prevGrounded && !st.player.grounded && st.player.vy < 0) sfx.jump(soundRef.current);
        if (!prevGrounded && st.player.grounded && st.player.justLanded) {
          st.squashUntil = st.t + 0.1;
          sfx.land(soundRef.current);
        }
        // variable jump height: release early = cut upward velocity
        if (!input.jumpHeld && st.player.vy < -300) st.player = { ...st.player, vy: -300 };
        // Wind zone (Level 2): pushes airborne Bit sideways
        if (data.wind && !st.player.grounded && st.player.x >= data.wind.x1 && st.player.x <= data.wind.x2) {
          st.player = { ...st.player, vx: Math.max(-320, Math.min(320, st.player.vx + data.wind.force * dt)) };
        }

        const gy = groundYOf();
        const p = st.player;
        // checkpoints
        data.checkpoints.forEach((cx, i) => {
          if (p.x >= cx && i > st.checkpointIdx) {
            st.checkpointIdx = i;
            const splitT = st.t - st.startClock;
            st.splits.push(splitT);
            burst(cx, gy - 90, ["#4ADE9A", "#FFD166"], 10, 60);
            sfx.spark(soundRef.current);
            if (i > 0) showToast(`Checkpoint split ${splitT.toFixed(1)}s`);
          }
        });
        // fell into a gap → respawn at checkpoint
        if (p.y > gy + 170) {
          const cpx = data.checkpoints[st.checkpointIdx];
          const top = platformTopAt(data, cpx, gy, st.t) ?? gy;
          st.player = { ...createPlayer(cpx, top), face: 1 };
          st.grown = false;
          burst(cpx, top - 20, ["#B9B6D6"], 8, 50);
          sfx.land(soundRef.current);
        }
        // steam hazards (knockback, brief invulnerability)
        if (st.t > st.invulnUntil && st.t >= st.starUntil) {
          for (const v of data.vents) {
            if (steamActive(st.t, v.phase) && Math.abs(p.x - v.x) < 24 && p.y > gy - 110 && p.y <= gy + 4) {
              const away = p.x >= v.x ? 1 : -1;
              st.player = { ...st.player, vy: -540, vx: away * 240, grounded: false };
              st.invulnUntil = st.t + 1;
              burst(p.x, p.y - 30, ["#B9B6D6", "#F2F0FF"], 10, 80);
              sfx.jump(soundRef.current);
              break;
            }
          }
        }
        // sparks
        for (const s of data.sparks) {
          if (st.collected.has(s.id)) continue;
          const top = platformTopAt(data, s.x, gy, st.t) ?? gy;
          const sy = top - s.rise;
          if (Math.abs(p.x - s.x) < 34 && Math.abs(p.y - 24 - sy) < 56) {
            st.collected.add(s.id);
            if (s.secret) unlock("secret-spark", "Secret spark found");
            burst(s.x, sy, ["#FFD166", "#FFF7E6"], 12, 95);
            sfx.spark(soundRef.current);
          }
        }
        // Star trail sparkles while invincible
        if (st.t < st.starUntil) {
          for (let ti = 0; ti < 2; ti++) {
            st.particles.push({
              x: p.x + Math.sin(st.t * 9 + ti * 2) * 26, y: p.y - 20 - ti * 16,
              vx: -p.face * 30, vy: -10, life: 0.5, col: ti ? "#FFF7E6" : "#FFD166", size: 5,
            });
          }
        }
        // pigeon bonks (falling onto one)
        for (const pg of data.pigeons) {
          if (st.bonkedAt.has(pg.id)) continue;
          const top = platformTopAt(data, pg.x, gy, st.t) ?? gy;
          if (Math.abs(p.x - pg.x) < 30 && (p.vy > 40 || st.t < st.starUntil) && Math.abs(p.y - (top - 8)) < 44) {
            st.bonkedAt.set(pg.id, st.t);
            burst(pg.x, top - 16, ["#F2F0FF", "#B9AEE6"], 12, 110);
            sfx.spark(soundRef.current);
            unlock("pigeon-bonk", "Pigeon bonk");
          }
        }
        // footstep dust + ticks
        if (p.moving && p.grounded) {
          st.stepAcc += dt;
          if (st.stepAcc > 0.16) {
            st.particles.push({ x: p.x - p.face * 12, y: p.y - 2, vx: -p.face * 26, vy: -16, life: 0.4, col: "#B9B6D6", size: 4 });
            st.stepAlt = !st.stepAlt;
            const under = platforms().find((pl) => Math.abs(pl.top - p.y) < 4 && p.x >= pl.x1 - 6 && p.x <= pl.x2 + 6);
            const surface = under?.movingIdx !== undefined ? "wood" : under && under.top < gy - 4 ? "metal" : "concrete";
            sfx.step(soundRef.current, st.stepAlt, surface);
            st.stepAcc = 0;
          }
        }
        // Boss pigeon (P28): bonk it from above; gate stays shut until it flies off
        if (data.boss && st.bossBonks < data.boss.bonksNeeded && st.bossFlyStart === null) {
          const bobY = gy - 150 + Math.sin(st.t * 2.2) * 6;
          if (Math.abs(p.x - data.boss.x) < 46 && p.vy > 40 && Math.abs(p.y - (bobY + 30)) < 48) {
            st.bossBonks++;
            burst(data.boss.x, bobY + 16, ["#F2F0FF", "#B9AEE6"], 16, 120);
            sfx.spark(soundRef.current);
            if (st.bossBonks >= data.boss.bonksNeeded) {
              st.bossFlyStart = st.t;
              showToast("Boss pigeon bonked — gate open!");
            } else {
              showToast(`Boss pigeon bonked ${st.bossBonks}/${data.boss.bonksNeeded} — again!`);
            }
          }
        }
        if (data.boss && st.bossBonks < data.boss.bonksNeeded && p.x > data.gateX - 36) {
          st.player = { ...st.player, x: data.gateX - 36, vx: -160 };
          if (st.t - st.bossWarnAt > 3) {
            st.bossWarnAt = st.t;
            showToast("Bonk the boss pigeon first!");
          }
        }
        // win at the gate
        if (p.x >= data.gateX && !st.won && (!data.boss || st.bossBonks >= data.boss.bonksNeeded)) {
          st.won = true;
          st.winAt = st.t;
          burst(data.gateX, gy - 120, ["#FFD166", "#4ADE9A", "#5CC8FF", "#FF6B8B", "#FFF7E6"], 46, 170);
          sfx.flagpole(soundRef.current);
          showToast(`Level clear in ${Math.max(0, st.t - st.startClock).toFixed(1)}s — sunrise reached!`);
          try {
            const key = ghostKey;
            const prevRaw = localStorage.getItem(key);
            const prevTime = prevRaw ? (JSON.parse(prevRaw) as { time?: number }).time : undefined;
            const runTime = Math.max(0, st.t - st.startClock);
            if (prevTime === undefined || runTime < prevTime) {
              localStorage.setItem(key, JSON.stringify({ samples: st.record, time: runTime }));
              st.ghost = st.record;
              st.ghostIdx = 0;
            }
            const bestRaw = localStorage.getItem(bestKey);
            const prevBest = bestRaw ? (JSON.parse(bestRaw) as { time?: number }).time : undefined;
            if (prevBest === undefined || runTime < prevBest) {
              localStorage.setItem(bestKey, JSON.stringify({ time: runTime, sparks: st.collected.size + st.bonkedAt.size, date: dayKey() }));
              setIsNewBest(true);
              setBest(`${Math.floor(runTime / 60)}:${String(Math.floor(runTime % 60)).padStart(2, "0")}.${Math.floor((runTime % 1) * 10)}`);
            }
          } catch { /* private mode — ghost not saved */ }
        }
      }
      // Ghost recording (10Hz) while playing
      if (st.started && !st.won) {
        st.recAcc += dt;
        if (st.recAcc >= 0.1) {
          st.recAcc = 0;
          st.record.push({ t: st.t - st.startClock, x: st.player.x, y: st.player.y, pose: st.lastPose });
        }
      }
      // particles
      for (const pt of st.particles) {
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 260 * dt;
      }
      st.particles = st.particles.filter((pt) => pt.life > 0);
      // camera follow (lerp, clamped)
      const camTarget = Math.min(Math.max(0, st.player.x - stage.clientWidth / 2), Math.max(0, LEVEL_WIDTH - stage.clientWidth));
      st.camX += (camTarget - st.camX) * 0.12;
      render();
      // HUD sync (throttled by change)
      const secs = st.started ? Math.floor(st.t - st.startClock) : 0;
      const sparkCount = st.collected.size + st.bonkedAt.size;
      const starSec = Math.max(0, Math.ceil(st.starUntil - st.t));
      if (sparkCount !== st.lastHud.sparks || secs !== st.lastHud.sec || st.won !== st.lastHud.won || st.started !== st.lastStarted || starSec !== st.lastHud.starSec) {
        st.lastHud = { ...st.lastHud, sparks: sparkCount, sec: secs, won: st.won, starSec };
        st.lastStarted = st.started;
        setHud({ sparks: sparkCount, time: secs, won: st.won, started: st.started, starSec });
      }
    });

    const onKeyStart = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        if (!st.started) start();
      }
      if (e.key === "r" || e.key === "R") restart();
    };
    stage.addEventListener("keydown", onKeyStart);

    return () => {
      unsub();
      detach();
      ro.disconnect();
      stage.removeEventListener("keydown", onKeyStart);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animationsOn]);

  const touch = (key: "left" | "right" | "jumpHeld", v: boolean) => {
    const inp = inputRef.current;
    if (key === "jumpHeld" && v && !inp.jumpHeld) { inp.jumpQueued = true; startRef.current(); }
    inp[key] = v;
    if (v && key === "jumpHeld") {
      stageRef.current?.focus();
    }
  };

  const hudTime = `${Math.floor(hud.time / 60)}:${String(hud.time % 60).padStart(2, "0")}`;

  return (
    <div className="relative">
      <div
        ref={stageRef}
        tabIndex={0}
        role="application"
        aria-label="Sparks Run level. Press Space or tap Start, then use left and right arrows or A and D to run, Space to jump. Collect sparks, bonk pigeons, reach the sunrise gate."
        className="relative h-[420px] touch-none overflow-hidden border-[3px] border-[#15111F] bg-[#0F1226] shadow-[8px_8px_0_#15111F] outline-none md:h-[540px]"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          stageRef.current?.focus();
          startRef.current();
        }}
        onPointerUp={() => { inputRef.current.jumpHeld = false; }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full [image-rendering:pixelated]" />
        {/* HUD */}
        <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex items-start justify-between gap-3 p-3">
          <p className="border-[3px] border-[#15111F] bg-[#FFF7E6] px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[13px] text-[#15111F]">
            ✦ {hud.sparks}/{totalSparks}
          </p>
          <div className="mx-2 mt-1 h-[14px] min-w-[120px] flex-1 border-[3px] border-[#15111F] bg-[#FFF7E6]/80 p-[2px]" aria-hidden="true">
            <div className="h-full bg-[#74C48C] transition-[width] duration-200" style={{ width: `${Math.min(100, (hud.sparks / totalSparks) * 100)}%` }} />
          </div>
          <p className="border-[3px] border-[#15111F] bg-[#FFF7E6] px-2.5 py-1 font-[family-name:var(--font-jetbrains)] text-[13px] text-[#15111F]">⏱ {hudTime}</p>
          {hud.starSec > 0 && (
            <p className="absolute left-1/2 top-14 -translate-x-1/2 border-[3px] border-[#15111F] bg-[#F8CC47] px-2.5 py-1 font-[family-name:var(--font-pixelify)] text-[14px] text-[#15111F]">★ STAR {hud.starSec}s</p>
          )}
        </div>
        {!hud.started && !hud.won && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-[#0F1226]/55 p-4">
            <div className="px-box bg-[#FFF7E6] p-6 text-center text-[#15111F]">
              <p className="font-[family-name:var(--font-pixelify)] text-[28px] leading-none">SPARKS RUN</p>
              <p className="mx-auto mt-2 max-w-[320px] text-[15px] leading-[1.55] text-[#15111F]/75">
                {data.tagline}
              </p>
              <button
                type="button"
                className="mt-4 border-[3px] border-[#15111F] bg-[#15111F] px-6 py-2.5 font-[family-name:var(--font-pixelify)] text-[18px] text-[#FFF7E6] shadow-[5px_5px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
                onClick={() => { stageRef.current?.focus(); startRef.current(); }}
              >
                START ▸
              </button>
              <p className="mt-3 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#15111F]/80">← → run · Space jump · R restart</p>
              {best && <p className="mt-1 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#1E5B3E]">Best: {best}</p>}
            </div>
          </div>
        )}
        {hud.won && (
          <div className="absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-center gap-3 p-4">
            <p className="border-[3px] border-[#15111F] bg-[#F8CC47] px-4 py-2 font-[family-name:var(--font-pixelify)] text-[18px] text-[#15111F]">LEVEL CLEAR ✦ {hud.sparks}/{totalSparks} · {hudTime}{isNewBest ? " · NEW BEST!" : best ? ` · BEST ${best}` : ""}</p>
            <button
              type="button"
              onClick={() => { restartRef.current(); stageRef.current?.focus(); }}
              className="border-[3px] border-[#15111F] bg-[#FFF7E6] px-5 py-2.5 font-[family-name:var(--font-pixelify)] text-[17px] text-[#15111F] shadow-[5px_5px_0_#15111F] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            >
              RUN IT AGAIN ↻
            </button>
          </div>
        )}
        {/* Touch controls */}
        <div className="touch-controls absolute inset-x-0 bottom-3 z-20">
          <div className="absolute bottom-0 left-3 flex gap-2">
            <button type="button" aria-label="Run left" className="touch-ctrl" onPointerDown={(e) => { e.preventDefault(); touch("left", true); }} onPointerUp={() => touch("left", false)} onPointerLeave={() => touch("left", false)} onPointerCancel={() => touch("left", false)}>◀</button>
            <button type="button" aria-label="Run right" className="touch-ctrl" onPointerDown={(e) => { e.preventDefault(); touch("right", true); }} onPointerUp={() => touch("right", false)} onPointerLeave={() => touch("right", false)} onPointerCancel={() => touch("right", false)}>▶</button>
          </div>
          <div className="absolute bottom-0 right-3">
            <button type="button" aria-label="Jump" className="touch-ctrl" onPointerDown={(e) => { e.preventDefault(); touch("jumpHeld", true); }} onPointerUp={() => touch("jumpHeld", false)} onPointerLeave={() => touch("jumpHeld", false)} onPointerCancel={() => touch("jumpHeld", false)}>▲</button>
          </div>
        </div>
      </div>
      <p className="mt-3 font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#B9AEE6]">
        ← → run · Space jump (hold = higher) · R restart · steam knocks you back — time your gaps
      </p>
    </div>
  );
}
