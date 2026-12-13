/** Sparks Run level data (P16): segments live above `groundY` by `dy` px. */

export const LEVEL_WIDTH = 3200;
export const GATE_X = 3020;

export type Segment = { x1: number; x2: number; dy: number };

export const SEGMENTS: Segment[] = [
  { x1: 0, x2: 700, dy: 0 },
  { x1: 790, x2: 1400, dy: 0 },
  { x1: 980, x2: 1250, dy: 70 },
  { x1: 1500, x2: 2150, dy: 0 },
  { x1: 1750, x2: 2050, dy: 90 },
  { x1: 2240, x2: 3200, dy: 0 },
  { x1: 2600, x2: 2850, dy: 70 },
];

/** Gaps between ground segments get plank bridges (visual + forgiving crossing). */
export const GAPS = [
  { x1: 700, x2: 790 },
  { x1: 1400, x2: 1500 },
  { x1: 2150, x2: 2240 },
];

export function platformTopAt(x: number, groundY: number): number | null {
  // highest segment under x
  let best: number | null = null;
  for (const s of SEGMENTS) {
    if (x >= s.x1 - 6 && x <= s.x2 + 6) {
      const top = groundY - s.dy;
      if (best === null || top < best) best = top;
    }
  }
  return best;
}

export const LEVEL_SPARKS = [220, 520, 900, 1150, 1320, 1650, 1900, 2400, 2900].map((x, i) => ({
  id: `level-${i}`,
  x,
  rise: 60 + (i % 3) * 35,
}));

export const CHECKPOINTS = [180, 1050, 1900, 2550];

export const STEAM_VENTS = [
  { x: 1350, phase: 0 },
  { x: 2380, phase: 1.4 },
];

/** Steam column is active 1.2s of every 3s cycle, offset per vent. */
export function steamActive(t: number, phase: number): boolean {
  return ((t + phase) % 3) < 1.2;
}

export const LEVEL_PIGEONS = [
  { id: "pigeon-0", x: 880 },
  { id: "pigeon-1", x: 1680 },
  { id: "pigeon-2", x: 2720 },
];

export const LEVEL_SPARK_TOTAL = LEVEL_SPARKS.length + LEVEL_PIGEONS.length;
