/** Sparks Run levels (P16 + P26): segment data, moving platforms, wind, secret spark. */

export const LEVEL_WIDTH = 3200;

export type Segment = { x1: number; x2: number; dy: number };
export type MovingPlatform = {
  w: number;
  axis: "x" | "y";
  base: number; // x1 (axis x) or dy (axis y)
  range: number; // oscillation amplitude (px, ±)
  speed: number; // rad/s phase speed
  phase: number;
  dy?: number; // fixed height above ground for horizontal movers
  x?: number; // fixed x1 for vertical movers
};
export type LevelSpark = { id: string; x: number; rise: number; secret?: boolean };
export type LevelBlock = { x: number; topDy: number; type: "brick" | "question" | "used"; item?: "spark" | "shroom" | "star" };
export const BLOCK_SIZE = 44;
export type LevelData = {
  id: "1" | "2" | "3";
  name: string;
  gateX: number;
  segments: Segment[];
  moving: MovingPlatform[];
  sparks: LevelSpark[];
  checkpoints: number[];
  vents: { x: number; phase: number }[];
  pigeons: { id: string; x: number }[];
  wind?: { x1: number; x2: number; force: number };
  /** Gate-keeper boss pigeon (P28): bonk it N times to open the gate. */
  boss?: { x: number; bonksNeeded: number };
  /** Bumpable tiles (P35): top edge sits `topDy` px above the ground line. */
  blocks?: LevelBlock[];
};

export const LEVEL1: LevelData = {
  id: "1",
  name: "Sparks Run",
  gateX: 3020,
  segments: [
    { x1: 0, x2: 700, dy: 0 },
    { x1: 790, x2: 1400, dy: 0 },
    { x1: 980, x2: 1250, dy: 70 },
    { x1: 1500, x2: 2150, dy: 0 },
    { x1: 1750, x2: 2050, dy: 90 },
    { x1: 2240, x2: 3200, dy: 0 },
    { x1: 2600, x2: 2850, dy: 70 },
  ],
  moving: [],
  sparks: [220, 520, 900, 1150, 1320, 1650, 1900, 2400, 2900].map((x, i) => ({ id: `level-${i}`, x, rise: 60 + (i % 3) * 35 })),
  checkpoints: [180, 1050, 1900, 2550],
  vents: [
    { x: 1350, phase: 0 },
    { x: 2380, phase: 1.4 },
  ],
  pigeons: [
    { id: "pigeon-0", x: 880 },
    { id: "pigeon-1", x: 1680 },
    { id: "pigeon-2", x: 2720 },
  ],
  boss: { x: 2900, bonksNeeded: 3 },
};

export const LEVEL2: LevelData = {
  id: "2",
  name: "Neon District",
  gateX: 3050,
  segments: [
    { x1: 0, x2: 620, dy: 0 },
    { x1: 880, x2: 1450, dy: 0 },
    { x1: 1560, x2: 2050, dy: 120 },
    { x1: 2160, x2: 2750, dy: 0 },
    { x1: 2680, x2: 2760, dy: 85 },
    { x1: 2800, x2: 3200, dy: 0 },
  ],
  moving: [
    // horizontal shuttle across the first gap (ride it, or jump the 260px gap)
    { w: 110, axis: "x", base: 685, range: 65, speed: 1.1, phase: 0, dy: 0 },
    // vertical lift from ground to the raised Neon ledge
    { w: 110, axis: "y", base: 60, range: 60, speed: 0.9, phase: 1.2, x: 1460 },
  ],
  sparks: [
    ...[240, 520, 1000, 1300, 1700, 1950, 2400, 2620].map((x, i) => ({ id: `l2-${i}`, x, rise: 60 + (i % 3) * 35 })),
    { id: "l2-secret", x: 2720, rise: 55, secret: true },
  ],
  checkpoints: [180, 1200, 2400],
  vents: [
    { x: 1100, phase: 0.6 },
    { x: 2550, phase: 2 },
  ],
  pigeons: [
    { id: "l2-pigeon-0", x: 700 },
    { id: "l2-pigeon-1", x: 1800 },
    { id: "l2-pigeon-2", x: 2920 },
  ],
  wind: { x1: 2050, x2: 2160, force: -150 },
  boss: { x: 2980, bonksNeeded: 1 },
};

export const LEVEL3: LevelData = {
  id: "3",
  name: "Block Party",
  gateX: 3050,
  segments: [
    { x1: 0, x2: 620, dy: 0 },
    { x1: 720, x2: 1300, dy: 0 },
    { x1: 1300, x2: 1480, dy: 0 },
    { x1: 1320, x2: 1400, dy: 45 },
    { x1: 1400, x2: 1480, dy: 90 },
    { x1: 1480, x2: 2050, dy: 110 },
    { x1: 2160, x2: 2750, dy: 0 },
    { x1: 2850, x2: 3200, dy: 0 },
    { x1: 2960, x2: 3040, dy: 45 },
    { x1: 3040, x2: 3120, dy: 90 },
  ],
  moving: [],
  sparks: [250, 560, 950, 1250, 1700, 1950, 2350, 2550, 2950].map((x, i) => ({ id: `l3-${i}`, x, rise: 60 + (i % 3) * 35 })),
  checkpoints: [180, 1200, 2400],
  vents: [
    { x: 1150, phase: 0.8 },
    { x: 2650, phase: 2 },
  ],
  pigeons: [
    { id: "l3-pigeon-0", x: 850 },
    { id: "l3-pigeon-1", x: 1700 },
    { id: "l3-pigeon-2", x: 2900 },
  ],
  wind: { x1: 2050, x2: 2180, force: -120 },
  blocks: [
    { x: 300, topDy: 100, type: "question", item: "shroom" },
    { x: 760, topDy: 100, type: "question", item: "spark" },
    { x: 900, topDy: 100, type: "brick" },
    { x: 944, topDy: 100, type: "brick" },
    { x: 988, topDy: 100, type: "brick" },
    { x: 1000, topDy: 100, type: "question", item: "star" },
    { x: 1600, topDy: 210, type: "brick" },
    { x: 1644, topDy: 210, type: "brick" },
    { x: 1688, topDy: 210, type: "brick" },
    { x: 2400, topDy: 100, type: "question", item: "spark" },
    { x: 2600, topDy: 100, type: "used" },
  ],
};

export const LEVELS: Record<"1" | "2" | "3", LevelData> = { "1": LEVEL1, "2": LEVEL2, "3": LEVEL3 };

/** Deterministic daily remix of Level 1 (P30): same date → same layout everywhere. */
export function seededLevel(base: LevelData, seed: number): LevelData {
  let s = seed >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  return {
    ...base,
    name: `${base.name} — Daily`,
    sparks: base.sparks.map((sp) => ({ ...sp, rise: 55 + Math.floor(rnd() * 80) })),
    vents: base.vents.map((v) => ({ ...v, phase: rnd() * 3 })),
    pigeons: base.pigeons.map((pg) => ({ ...pg, x: Math.round(pg.x + (rnd() - 0.5) * 90) })),
  };
}

export function daySeed(d = new Date()): number {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export type LivePlatform = { x1: number; x2: number; top: number; movingIdx?: number };

/** Resolve static segments + moving platforms to absolute rects at time t. */
export function platformsAt(level: LevelData, groundY: number, t: number): LivePlatform[] {
  const out: LivePlatform[] = level.segments.map((s) => ({ x1: s.x1, x2: s.x2, top: groundY - s.dy }));
  level.moving.forEach((m, idx) => {
    const osc = Math.sin(t * m.speed + m.phase) * m.range;
    if (m.axis === "x") {
      const x1 = m.base + osc;
      out.push({ x1, x2: x1 + m.w, top: groundY - (m.dy ?? 0), movingIdx: idx });
    } else {
      const dy = m.base + osc;
      out.push({ x1: m.x ?? 0, x2: (m.x ?? 0) + m.w, top: groundY - dy, movingIdx: idx });
    }
  });
  return out;
}

export function platformTopAt(level: LevelData, x: number, groundY: number, t = 0): number | null {
  let best: number | null = null;
  for (const p of platformsAt(level, groundY, t)) {
    if (x >= p.x1 - 6 && x <= p.x2 + 6 && (best === null || p.top < best)) best = p.top;
  }
  return best;
}

/** Steam column is active 1.2s of every 3s cycle, offset per vent. */
export function steamActive(t: number, phase: number): boolean {
  return ((t + phase) % 3) < 1.2;
}

export const LEVEL_SPARK_TOTAL = LEVEL1.sparks.length + LEVEL1.pigeons.length;

// Back-compat re-exports for existing imports
export const SEGMENTS = LEVEL1.segments;
export const GATE_X = LEVEL1.gateX;
export const LEVEL_SPARKS = LEVEL1.sparks;
export const LEVEL_PIGEONS = LEVEL1.pigeons;
export const CHECKPOINTS = LEVEL1.checkpoints;
export const STEAM_VENTS = LEVEL1.vents;
