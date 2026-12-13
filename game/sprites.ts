/**
 * Bit — 16×20 grid, frames derived from the spec IDLE grid (FIX_SPEC Phase 2).
 * Palette: K outline #07091a · B body #B9B6D6 · W highlight #F2F0FF ·
 *          V visor #5CC8FF · Y spark #FFD166 · `.` transparent
 */
export const BIT_PALETTE: Record<string, string> = {
  K: "#07091a", B: "#B9B6D6", W: "#F2F0FF", V: "#5CC8FF", Y: "#FFD166",
};

export const IDLE = [
  ".......YY.......",
  ".......YY.......",
  ".......KK.......",
  "...KKKKKKKKKK...",
  "..KWWWWWWWWWWK..",
  "..KBBBBBBBBBBK..",
  "..KBVVVVVVVVBK..",
  "..KBVVWVVVVVBK..",
  "..KBBBBBBBBBBK..",
  "...KKKKKKKKKK...",
  "....KBBBBBBK....",
  "..KKKBBYYBBKKK..",
  "..KBKBBYYBBKBK..",
  "..KBKBBBBBBKBK..",
  "..KKKBBBBBBKKK..",
  "....KKKKKKKK....",
  ".....KBKKBK.....",
  ".....KBKKBK.....",
  "....KKBKKBKK....",
  "....KKKKKKKK....",
];

type Grid = string[][];

function clone(src: string[]): Grid {
  return src.map((r) => r.split(""));
}
function set(g: Grid, x: number, y: number, ch: string) {
  if (g[y] && x >= 0 && x < 16) g[y][x] = ch;
}
function rows(g: Grid): string[] {
  return g.map((r) => r.join(""));
}

// Blink: close the visor (eyes shut) for one frame.
function blink(): string[] {
  const g = clone(IDLE);
  for (let x = 3; x <= 12; x++) { set(g, x, 6, "B"); set(g, x, 7, "B"); }
  set(g, 12, 7, "K");
  return rows(g);
}

// Walk frames: legs alternate (rows 16–19), arms swing (rows 12–14 edges), 1px bob applied at draw time.
function walk(phase: 0 | 1 | 2 | 3): string[] {
  const g = clone(IDLE);
  const legs: Record<number, [number, string][]> = {
    0: [[4, "K"], [5, "B"], [6, "B"], [7, "K"], [10, "K"], [11, "B"], [12, "B"], [13, "K"]],
    1: [[5, "K"], [6, "B"], [7, "B"], [8, "K"], [9, "K"], [10, "B"], [11, "B"], [12, "K"]],
    2: [[7, "K"], [8, "B"], [9, "B"], [10, "K"], [5, "K"], [6, "B"], [7, "B"], [8, "K"]],
    3: [[5, "K"], [6, "B"], [7, "B"], [8, "K"], [9, "K"], [10, "B"], [11, "B"], [12, "K"]],
  };
  for (const [x, ch] of legs[phase]) set(g, x, 17, ch);
  // feet rows
  const footL = phase === 0 ? 2 : phase === 2 ? 8 : 4;
  const footR = phase === 2 ? 2 : phase === 0 ? 8 : 6;
  for (let x = footL; x < footL + 4; x++) set(g, x, 19, "K");
  for (let x = footR; x < footR + 4; x++) set(g, x, 19, "K");
  // arm swing: left arm forward on even phases, right arm back, and vice versa
  if (phase % 2 === 0) { set(g, 13, 13, "B"); set(g, 2, 13, "."); }
  else { set(g, 2, 13, "B"); set(g, 13, 13, "."); }
  return rows(g);
}

function jump(): string[] {
  const g = clone(IDLE); // legs tucked
  for (let x = 0; x < 16; x++) { set(g, x, 18, "."); set(g, x, 19, "."); }
  for (let x = 5; x <= 7; x++) set(g, x, 17, "K");
  for (let x = 9; x <= 11; x++) set(g, x, 17, "K");
  set(g, 5, 18, "K"); set(g, 11, 18, "K");
  return rows(g);
}

function fall(): string[] {
  const g = clone(IDLE); // legs extended down
  for (let x = 5; x <= 6; x++) for (let y = 16; y <= 19; y++) set(g, x, y, x === 5 ? "K" : "B");
  for (let x = 10; x <= 11; x++) for (let y = 16; y <= 19; y++) set(g, x, y, x === 10 ? "K" : "B");
  return rows(g);
}

function wave(): string[] {
  const g = clone(IDLE); // right arm raised, antenna spark big
  set(g, 13, 8, "B"); set(g, 13, 9, "B"); set(g, 13, 10, "K"); set(g, 13, 7, "Y");
  set(g, 2, 13, ".");
  return rows(g);
}

export type BitPose = "idle0" | "idle1" | "walk0" | "walk1" | "walk2" | "walk3" | "jump" | "fall" | "land" | "wave";

export const BIT_FRAMES: Record<BitPose, string[]> = {
  idle0: IDLE,
  idle1: blink(),
  walk0: walk(0), walk1: walk(1), walk2: walk(2), walk3: walk(3),
  jump: jump(), fall: fall(), land: IDLE, wave: wave(),
};

export function poseFor(o: { grounded: boolean; vy: number; moving: boolean; justLanded: boolean; waving: boolean; t: number }): BitPose {
  if (o.waving) return "wave";
  if (o.justLanded) return "land";
  if (!o.grounded) return o.vy < 0 ? "jump" : "fall";
  if (o.moving) return (["walk0", "walk1", "walk2", "walk3"] as BitPose[])[Math.floor(o.t * 10) % 4];
  return Math.floor(o.t * 2) % 2 === 0 ? "idle0" : "idle1";
}

/** Draw at integer coords. px = pixel scale (4 desktop / 3 mobile). Feet at (xCenter, yFeet). */
export function drawBit(
  ctx: CanvasRenderingContext2D,
  pose: BitPose,
  xCenter: number,
  yFeet: number,
  px: number,
  face: 1 | -1,
  squash = false,
) {
  const frame = BIT_FRAMES[pose];
  const bob = pose.startsWith("walk") && Math.floor(performance.now() / 100) % 2 === 0 ? -px : 0;
  const sy = squash ? px * 0.72 : px;
  const x0 = Math.round((xCenter - 8 * px) / px) * px;
  const y0 = Math.round((yFeet - 20 * sy + bob) / px) * px;
  for (let ry = 0; ry < 20; ry++) {
    const row = frame[ry];
    for (let rx = 0; rx < 16; rx++) {
      const ch = row[face === 1 ? rx : 15 - rx];
      const col = BIT_PALETTE[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x0 + rx * px, y0 + Math.round(ry * sy), px, Math.ceil(sy));
    }
  }
}

export const BIT_W = 16;
export const BIT_H = 20;
