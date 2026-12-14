/**
 * Bit v2 — hand-authored 20×24 sprite sheet (P8).
 * Base grid authored by hand; frames derived by patching legs/arms/visor/scarf.
 * Palette: K outline #07091A · B body #B9B6D6 · b mid-shade #8E8BB8 · d shade #6B5B95 ·
 *          W highlight #F2F0FF · V visor #5CC8FF · Y spark #FFD166 · R scarf #E14B3B
 */
export const BIT_PALETTE: Record<string, string> = {
  K: "#07091A", B: "#B9B6D6", b: "#8E8BB8", d: "#6B5B95",
  W: "#F2F0FF", V: "#5CC8FF", Y: "#FFD166", R: "#E14B3B",
};

export const IDLE = [
  ".........YY.........",
  "........YWWY........",
  ".........KK.........",
  ".....KKKKKKKKKK.....",
  "...KBBBBBBBBBBBBK...",
  "..KbWWWWWWWWWWWWbK..",
  ".RKBVWVVVVVVVVVVBKR.",
  ".RKBVVVWVVVVVVVVBKR.",
  "..KBbbbbbbbbbbbbBK..",
  "...KBBBBBKKKBBBBK...",
  "..RRBBBBBBBBBBBBRR..",
  ".RR....BBBBBB.......",
  "....KbBdBBBBdBbK....",
  "...KbBBBBYYBBBBbK...",
  "...bbBBBBYYBBBBbb...",
  "..KBBKBBKKBKKBKBBK..",
  "....KKKKKddKKKKK....",
  ".....KBBK..KBBK.....",
  ".....KBBK..KBBK.....",
  "....KBBK....KBBK....",
  "....KBBK....KBBK....",
  "...KBBBKKKKKBBBK....",
  "...KKKKKKKKKKKKK....",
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
  for (let x = 4; x <= 15; x++) { set(g, x, 6, "B"); set(g, x, 7, "B"); }
  set(g, 15, 7, "K");
  return rowsOf(g);
}

const LEG_STAND = [
  ".....KBBK..KBBK.....",
  ".....KBBK..KBBK.....",
  "....KBdK....KBdK....",
  "....KBdK....KBdK....",
  "...KBBBKKKKKBBBK....",
  "...KKKKKKKKKKKKK....",
];
const LEG_FWD = [
  "....KBBK.....KBBK...",
  "...KBBK.......KBBK..",
  "...KBBK........KBBK.",
  "..KBBK.........KBBK.",
  "..KBBBKKKKKKKBBBK...",
  "..KKKKKKKKKKKKKK....",
];
const LEG_PASS = [
  "......KBBBBBBK......",
  "......KBBBBBBK......",
  ".......KBBBBK.......",
  "......KBBKKBBK......",
  ".....KBBK..KBBK.....",
  "....KKKK....KKKK....",
];
const LEG_BACK = [
  "...KBBK.....KBBK....",
  "..KBBK.......KBBK...",
  ".KBBK........KBBK...",
  ".KBBK.........KBBK..",
  "...KBBBKKKKKBBBK....",
  "....KKKKKKKKKKKK....",
];
const LEG_TUCK = [
  ".....KBBBBBBBK......",
  "....KBBK...KBBK.....",
  "....KBBK....KBBK....",
  "...KBBBK...KBBBK....",
  "....................",
  "....................",
];
const LEG_EXT = [
  ".....KBBK..KBBK.....",
  ".....KBBK..KBBK.....",
  ".....KBBK..KBBK.....",
  ".....KBBK..KBBK.....",
  "....KBBBK..KBBBK....",
  "...KKKKKK..KKKKKK...",
];
const LEG_SIT_A = [
  "....KBBK....KBBK....",
  "....KBBK....KBBK....",
  "...KBBK......KBBK...",
  "....KBBK....KBBK....",
  "...KBBBK....KBBBK...",
  "...KKKKK....KKKKK...",
];
const LEG_SIT_B = [
  "....KBBK....KBBK....",
  ".....KBBK..KBBK.....",
  "......KBBKKBBK......",
  ".....KBBK..KBBK.....",
  "....KBBBK..KBBBK....",
  "....KKKKK..KKKKK....",
];

function withLegs(legs: string[], armSwing = 0): string[] {
  const g = clone(IDLE);
  legs.forEach((row, i) => patchRow(g, 17 + i, row));
  // arm swing: shift hand pixels on row 15
  if (armSwing === 1) { set(g, 2, 15, "."); set(g, 1, 15, "K"); set(g, 17, 15, "B"); }
  if (armSwing === -1) { set(g, 17, 15, "."); set(g, 18, 15, "K"); set(g, 2, 15, "B"); }
  // scarf flutter on stride frames
  patchRow(g, 11, armSwing === 1 ? "..RR...BBBBBB......." : armSwing === -1 ? "RR.....BBBBBB......." : ".RR....BBBBBB.......");
  if (armSwing === 1) set(g, 1, 10, "R");
  if (armSwing === -1) set(g, 18, 10, "R");
  return rowsOf(g);
}

function jumpFrame(): string[] {
  const g = clone(IDLE);
  LEG_TUCK.forEach((row, i) => patchRow(g, 17 + i, row));
  set(g, 2, 13, "B"); set(g, 17, 13, "B"); // arms up
  return rowsOf(g);
}
function fallFrame(): string[] {
  const g = clone(IDLE);
  LEG_EXT.forEach((row, i) => patchRow(g, 17 + i, row));
  set(g, 3, 14, "B"); set(g, 16, 14, "B");
  return rowsOf(g);
}
function waveFrame(): string[] {
  const g = clone(IDLE);
  // right arm raised high with spark hand
  set(g, 17, 10, "B"); set(g, 17, 9, "B"); set(g, 17, 8, "Y"); set(g, 17, 7, "Y");
  set(g, 17, 15, "."); set(g, 16, 15, ".");
  return rowsOf(g);
}
function carryFrame(): string[] {
  const g = clone(IDLE);
  // crate held front-right (cols 14–19, rows 12–17)
  for (let y = 12; y <= 17; y++) for (let x = 14; x <= 19; x++) set(g, x, y, x === 14 || x === 19 || y === 12 || y === 17 ? "K" : "d");
  set(g, 16, 14, "K"); set(g, 17, 14, "K");
  set(g, 14, 15, "B"); set(g, 15, 15, "B"); // hands under crate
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
  const bob = safePose.startsWith("walk") || safePose.startsWith("run")
    ? (Math.floor(performance.now() / 100) % 2 === 0 ? -px : 0)
    : (safePose === "idle0" || safePose === "idle1") && Math.sin(performance.now() / 650) > 0.55 ? -px : 0; // idle breathing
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
  // antenna spark glow (except land squash)
  if (!squash) {
    const gx = face === 1 ? x0 + 10 * px : x0 + 9 * px;
    ctx.fillStyle = "#FFD166";
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(performance.now() / 300);
    ctx.fillRect(gx - px, y0 - px, px * 3, px);
    ctx.fillRect(gx, y0 - px * 2, px, px);
    ctx.globalAlpha = 1;
  }
}

export const BIT_W = 20;
export const BIT_H = 24;

/* ── Operator avatar (P34): original plumber-inspired worker portrait, 24×28 ── */
export const OPERATOR_PALETTE: Record<string, string> = {
  K: "#15111F", O: "#F29B38", o: "#D97E26", S: "#F2C29B", s: "#D9A066",
  H: "#6B402F", T: "#2F7A5B", t: "#256A4C", B: "#8A5A3B", W: "#FFF7E6", Y: "#FFD166",
};

const OP_BASE = [
  ".....OOOOOYOOOO.........",
  "....OOOOOOOOOOOO........",
  "...OOOOOOOOOOOOOO.......",
  "..OOOOOOOOOOOOOOOOOO....",
  ".....HHHHHHHHHHHH.......",
  "....HHSSSSSSSSSSSSHH....",
  "....HHSSKKSSSSKKSSHH....",
  "....HHSsSSSSSSSSsSHH....",
  ".....HHSSSKKKKSSSHH.....",
  "......SSSSSSSSSSSS......",
  ".......SSSSSSSS.........",
  "..TTTTTTTTTTTTTTTTTTTT..",
  ".TTTTTTTTTTTTTTTTTTTTTT.",
  ".TTTTTBBBBBBBBTTTTTTTTT.",
  ".SSTTTBBBBBBBBBBTTTSS...",
  "..SSTTBBBBBBBBBBBBTTSS..",
  "...KKKKKKKYYKKKKKKKKK...",
  "....BBBBBB....BBBBBB....",
  "....BBBBBB....BBBBBB....",
  "....BBBBBB....BBBBBB....",
  "....BBBBBB....BBBBBB....",
  "...KKKKKKKK..KKKKKKKK...",
  "...KKKKKKKK..KKKKKKKK...",
  "........................",
  "........................",
  "........................",
  "........................",
  "........................",
];

export type OperatorPose = "idle" | "blink" | "wave";

function opFrame(pose: OperatorPose): string[][] {
  const g = OP_BASE.map((r) => r.split(""));
  const set = (x: number, y: number, ch: string) => { if (g[y] && x >= 0 && x < 24) g[y][x] = ch; };
  if (pose === "blink") {
    // closed eyes: replace eye blocks (row 6) with skin + lid line on row 7
    for (const x of [8, 9, 14, 15]) { set(x, 6, "S"); set(x, 7, "K"); }
  }
  if (pose === "wave") {
    // right arm raised with open hand + spark (new grid anatomy)
    set(21, 9, "Y"); set(21, 10, "S"); set(20, 11, "S"); set(20, 12, "T");
    set(20, 14, "."); set(20, 15, "."); set(19, 15, ".");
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
