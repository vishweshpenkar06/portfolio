/**
 * Bit v2 — hand-authored 20×24 sprite sheet (P8).
 * Base grid authored by hand; frames derived by patching legs/arms/visor/scarf.
 * Palette: K outline #07091A · B body #B9B6D6 · b mid-shade #8E8BB8 · d shade #6B5B95 ·
 *          W highlight #F2F0FF · V visor #5CC8FF · Y spark #FFD166 · R scarf #E14B3B
 */
export const BIT_PALETTE: Record<string, string> = {
  // Plumber hero palette (original artwork): R cap/shirt, U overalls, S skin, H hair/shoes/mustache, W gloves/emblem
  K: "#171214", R: "#E1402E", U: "#2B5FE3", S: "#FFC79A", s: "#E8A06A",
  H: "#6B3410", W: "#FFF7E6", Y: "#FFD166", d: "#B7791F",
};

const IDLE = [
  ".......RRRRRR.......",
  ".....RRRRRRRRRR.....",
  "....RRWWRRRRRRRR....",
  "..RRRRRRRRRRRRRRRR..",
  "....HHSSSSSSSSHH....",
  "...HSSSKSSSSKSSSH...",
  "...HSSSSSSSSSSSSH...",
  "...HSSSSSssSSSSSH...",
  "....SHHHHHHHHHHS....",
  ".....SSSSSSSSSS.....",
  "......SSSSSSSS......",
  "......SSRRRRSS......",
  "...RRRRUUUUUURRRR...",
  "..RRRUUUUUUUUUURRR..",
  "..RRRUUUUUUUUUURRR..",
  ".WWRRUUUUUUUUUURRWW.",
  "..WWRRUUUUUUUURRWW..",
  ".....UUUU..UUUU.....",
  ".....UUUU..UUUU.....",
  "....UUUU....UUUU....",
  "....UUUU....UUUU....",
  "...HHHHH....HHHHH...",
  "...HHHHH....HHHHH...",
  "....................",
];

type Grid = string[][];
const clone = (src: string[]): Grid => src.map((r) => r.split(""));
const rowsOf = (g: Grid): string[] => g.map((r) => r.join(""));
function set(g: Grid, x: number, y: number, ch: string) {
  if (g[y] && x >= 0 && x < 20) g[y][x] = ch;
}
function patchRow(g: Grid, y: number, row: string) {
  for (let x = 0; x < 20; x++) set(g, x, y, row[x] ?? ".");
}

function blink(): string[] {
  const g = clone(IDLE);
  set(g, 7, 5, "S"); set(g, 12, 5, "S"); // closed eyes
  return rowsOf(g);
}

const LEG_STAND = [
  ".....UUUU..UUUU.....",
  ".....UUUU..UUUU.....",
  "....UUUU....UUUU....",
  "....UUUU....UUUU....",
  "...HHHHH....HHHHH...",
  "...HHHHH....HHHHH...",
];
const LEG_FWD = [
  "....UUUU.....UUUU...",
  "...UUUU.......UUUU..",
  "...UUUU.......UUUU..",
  "..UUUU.........UUUU.",
  "..HHHHH.........HHHH",
  "..HHHHH.........HHHH",
];
const LEG_PASS = [
  "......UUUUUU........",
  "......UUUUUU........",
  ".......UUUU.........",
  "......UUHHUU........",
  ".....HHHH..HHHH.....",
  "....HHHH....HHHH....",
];
const LEG_BACK = [
  "...UUUU.....UUUU....",
  "..UUUU.......UUUU...",
  "..UUUU.......UUUU...",
  ".UUUU.........UUUU..",
  ".HHHH.........HHHHH.",
  ".HHHH.........HHHHH.",
];
const LEG_TUCK = [
  ".....UUUUUUU........",
  "....UUUU...UUUU.....",
  "....UUUU...UUUU.....",
  "...HHHHH...HHHHH....",
  "....................",
  "....................",
];
const LEG_EXT = [
  ".....UUUU..UUUU.....",
  ".....UUUU..UUUU.....",
  ".....UUUU..UUUU.....",
  ".....UUUU..UUUU.....",
  "....HHHHH..HHHHH....",
  "....HHHHH..HHHHH....",
];
const LEG_SIT_A = [
  "....UUUU....UUUU....",
  "....UUUU....UUUU....",
  "...UUUUU....UUUUU...",
  "....UUUU....UUUU....",
  "...HHHHH....HHHHH...",
  "...HHHHH....HHHHH...",
];
const LEG_SIT_B = [
  ".....UUUU..UUUU.....",
  ".....UUUU..UUUU.....",
  "......UU....UU......",
  ".....UUUU..UUUU.....",
  "....HHHHH..HHHHH....",
  "....HHHHH..HHHHH....",
];

function withLegs(legs: string[], armSwing = 0): string[] {
  const g = clone(IDLE);
  legs.forEach((row, i) => patchRow(g, 17 + i, row));
  // arm swing: white gloves shift on rows 15-16
  if (armSwing === 1) { set(g, 2, 15, "."); set(g, 1, 16, "."); set(g, 18, 15, "W"); }
  if (armSwing === -1) { set(g, 17, 15, "."); set(g, 18, 16, "."); set(g, 1, 15, "W"); }
  return rowsOf(g);
}

function jumpFrame(): string[] {
  const g = clone(IDLE);
  LEG_TUCK.forEach((row, i) => patchRow(g, 17 + i, row));
  set(g, 1, 12, "W"); set(g, 18, 12, "W"); // gloves up
  return rowsOf(g);
}
function fallFrame(): string[] {
  const g = clone(IDLE);
  LEG_EXT.forEach((row, i) => patchRow(g, 17 + i, row));
  set(g, 1, 13, "W"); set(g, 18, 13, "W");
  return rowsOf(g);
}
function waveFrame(): string[] {
  const g = clone(IDLE);
  // right arm raised high with spark hand
  set(g, 17, 10, "W"); set(g, 17, 9, "W"); set(g, 17, 8, "Y"); set(g, 17, 7, "Y");
  set(g, 17, 15, "."); set(g, 17, 16, "."); set(g, 18, 15, ".");
  return rowsOf(g);
}
function carryFrame(): string[] {
  const g = clone(IDLE);
  // crate held front-right (cols 14–19, rows 12–17)
  for (let y = 12; y <= 17; y++) for (let x = 14; x <= 19; x++) set(g, x, y, x === 14 || x === 19 || y === 12 || y === 17 ? "K" : "d");
  set(g, 16, 14, "K"); set(g, 17, 14, "K");
  set(g, 14, 15, "W"); set(g, 15, 15, "W"); // gloves under crate
  return rowsOf(g);
}

export type BitPose =
  | "idle0" | "idle1" | "walk0" | "walk1" | "walk2" | "walk3"
  | "run0" | "run1" | "run2" | "run3" | "jump" | "fall" | "land" | "wave" | "sit0" | "sit1" | "carry";

export const BIT_FRAMES: Record<BitPose, string[]> = {
  idle0: IDLE,
  idle1: blink(),
  walk0: withLegs(LEG_FWD, 1),
  walk1: withLegs(LEG_PASS, 0),
  walk2: withLegs(LEG_BACK, -1),
  walk3: withLegs(LEG_PASS, 0),
  run0: withLegs(LEG_FWD, 1),
  run1: withLegs(LEG_TUCK, 0),
  run2: withLegs(LEG_BACK, -1),
  run3: withLegs(LEG_EXT, 0),
  jump: jumpFrame(),
  fall: fallFrame(),
  land: IDLE,
  wave: waveFrame(),
  sit0: withLegs(LEG_SIT_A),
  sit1: withLegs(LEG_SIT_B),
  carry: carryFrame(),
};

export function poseFor(o: { grounded: boolean; vy: number; moving: boolean; justLanded: boolean; waving: boolean; t: number }): BitPose {
  if (o.waving) return "wave";
  if (o.justLanded) return "land";
  if (!o.grounded) return o.vy < 0 ? "jump" : "fall";
  if (o.moving) return (["walk0", "walk1", "walk2", "walk3"] as BitPose[])[Math.floor(o.t * 10) % 4];
  return Math.floor(o.t * 2) % 2 === 0 ? "idle0" : "idle1";
}

/** Draw at integer coords. px = pixel scale. Feet at (xCenter, yFeet). */
export function drawBit(
  ctx: CanvasRenderingContext2D,
  pose: BitPose,
  xCenter: number,
  yFeet: number,
  px: number,
  face: 1 | -1,
  squash = false,
) {
  // Defensive: unknown/legacy pose names (e.g. ghost data saved by an older build) fall back to idle.
  const safePose: BitPose = BIT_FRAMES[pose] ? pose : "idle0";
  const frame = BIT_FRAMES[safePose];
  const bob = safePose.startsWith("walk") || safePose.startsWith("run") ? (Math.floor(performance.now() / 100) % 2 === 0 ? -px : 0) : 0;
  const sy = squash ? px * 0.72 : px;
  const x0 = Math.round((xCenter - 10 * px) / px) * px;
  const y0 = Math.round((yFeet - 24 * sy + bob) / px) * px;
  for (let ry = 0; ry < 24; ry++) {
    const row = frame[ry];
    for (let rx = 0; rx < 20; rx++) {
      const ch = row[face === 1 ? rx : 19 - rx];
      const col = BIT_PALETTE[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x0 + rx * px, y0 + Math.round(ry * sy), px, Math.ceil(sy));
    }
  }
}

export const BIT_W = 20;
export const BIT_H = 24;

/* ── Operator avatar (P34): original plumber-inspired worker portrait, 24×28 ── */
export const OPERATOR_PALETTE: Record<string, string> = {
  K: "#171214", R: "#E1402E", U: "#2B5FE3", u: "#1D44B4", S: "#FFC79A", s: "#E8A06A",
  H: "#6B3410", W: "#FFF7E6", Y: "#FFD166", T: "#2F7A5B", B: "#8A5A3B", O: "#F29B38", o: "#D97E26", t: "#256A4C",
};

const OP_BASE = [
  "........RRRRRRRR........",
  "......RRRRRRRRRRRR......",
  "....RRRRRRRRRRRRRRRR....",
  "..RRRRRRRRRRRRRRRRRRRR..",
  ".....HHHHHHHHHHHHHH.....",
  "....HHSSSSSSSSSSSSHH....",
  "....HHSSKKSSSSKKSSHH....",
  "....HHSSKKSSSSKKSSHH....",
  "....HHsSSSSSSSSSSsHH....",
  "....HHSSSSSssSSSSSHH....",
  ".....HHHHHHHHHHHHHH.....",
  "......SSSSSSSSSSSS......",
  ".......SSSSSSSSSS.......",
  "..........SSSS..........",
  "...RRRRRRRRRRRRRRRRRR...",
  "..RRRRRRRRRRRRRRRRRRRR..",
  "..RRRRRRUUUUUUUURRRRRR..",
  ".WWRRRUUUUUUUUUUUURRRWW.",
  "..WWRRUUUUUUUUUUUURRWW..",
  "....KKKKKKKYYKKKKKKK....",
  "....UUUUUU..UUUUUU......",
  "....UUUUUU..UUUUUU......",
  "....UUUUUU..UUUUUU......",
  "....uuuuuu..uuuuuu......",
  "...HHHHHHHH..HHHHHHHH...",
  "...HHHHHHHH..HHHHHHHH...",
  "........................",
  "........................",
];

export type OperatorPose = "idle" | "blink" | "wave";

function opFrame(pose: OperatorPose): string[][] {
  const g = OP_BASE.map((r) => r.split(""));
  const set = (x: number, y: number, ch: string) => { if (g[y] && x >= 0 && x < 24) g[y][x] = ch; };
  if (pose === "blink") {
    // closed eyes: replace eye blocks (row 6) with skin + lid line on row 7
    for (const x of [8, 9, 14, 15]) { set(x, 7, "s"); }
  }
  if (pose === "wave") {
    // right arm raised with open hand + spark (new grid anatomy)
    set(21, 9, "Y"); set(20, 10, "W"); set(20, 11, "W"); set(20, 12, "R");
    set(21, 17, "."); set(21, 18, "."); set(22, 17, "."); set(22, 18, ".");
  }
  return g;
}

export const OPERATOR_FRAMES: Record<OperatorPose, string[][]> = {
  idle: opFrame("idle"),
  blink: opFrame("blink"),
  wave: opFrame("wave"),
};

export function drawOperator(ctx: CanvasRenderingContext2D, pose: OperatorPose, xCenter: number, yFeet: number, px: number) {
  const frame = OPERATOR_FRAMES[pose] ?? OPERATOR_FRAMES.idle;
  const x0 = Math.round((xCenter - 12 * px) / px) * px;
  const y0 = Math.round((yFeet - frame.length * px) / px) * px;
  for (let ry = 0; ry < frame.length; ry++) {
    const row = frame[ry];
    for (let rx = 0; rx < 24; rx++) {
      const col = OPERATOR_PALETTE[row[rx] ?? "."];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x0 + rx * px, y0 + ry * px, px, px);
    }
  }
}
