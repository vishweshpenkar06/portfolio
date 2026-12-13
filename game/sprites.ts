/** Bit the robot — 16×20 sprite frames as string arrays mapped to a palette (spec §6). */

const PALETTE: Record<string, string> = {
  "#": "#0f1226", // outline / dark metal
  B: "#2f3670", // body navy
  b: "#6b5b95", // body light
  V: "#5cc8ff", // visor (beam)
  W: "#f2f0ff", // visor glint
  S: "#ffd166", // spark antenna tip / chest light
  L: "#1b2045", // legs
};

const HEAD = [
  ".......S........",
  "..############..",
  ".#BBBBBBBBBBBB#.",
  ".#BVVVVVVVVVVB#.",
  ".#BVWVVVVVVVVB#.",
  ".#BVVVVVVVVVVB#.",
  ".#BBBBBBBBBBBB#.",
  "..############..",
];

const BODY = [
  "...bbbbbbbbbb...",
  "..#bbbbbbbbbb#..",
  "..#bbbbSSSSbb#..",
  "..#bbbbbbbbbb#..",
  "...bbbbbbbbbb...",
  "...##########...",
];

const LEGS_STAND = [
  "....LLL..LLL....",
  "....LLL..LLL....",
  "....LLL..LLL....",
  "...####..####...",
  "...####..####...",
  "................",
];
const LEGS_LEFT = [
  "...LLL....LLL...",
  "..LLL......LLL..",
  "..LLL.......LL..",
  "..####......###.",
  ".####...........",
  "................",
];
const LEGS_PASS = [
  ".....LLLLLL.....",
  ".....LLLLLL.....",
  "......LLLL......",
  ".....######.....",
  "....##....##....",
  "................",
];
const LEGS_RIGHT = [
  "....LLL....LLL..",
  "....LLL......LLL",
  ".....LL.......LL",
  "....###......###",
  "...........####.",
  "................",
];
const LEGS_JUMP = [
  "....LLL..LLL....",
  "...LLL....LLL...",
  "...LLL.....LL...",
  "..###......###..",
  "................",
  "................",
];
const LEGS_LAND = [
  "...LLLLLLLLLL...",
  "..LLLLLLLLLLLL..",
  "..LLLLLLLLLLLL..",
  ".#####.....#####",
  ".#####.....#####",
  "................",
];

export type BitPose = "idle0" | "idle1" | "walk0" | "walk1" | "walk2" | "walk3" | "jump" | "land";

const HEAD_BLINK = [
  "................",
  "..############..",
  ...HEAD.slice(2),
];

function frame(head: string[], legs: string[]): string[] {
  return [...head, ...BODY, ...legs];
}

export const BIT_FRAMES: Record<BitPose, string[]> = {
  idle0: frame(HEAD, LEGS_STAND),
  idle1: frame(HEAD_BLINK, LEGS_STAND),
  walk0: frame(HEAD, LEGS_LEFT),
  walk1: frame(HEAD, LEGS_PASS),
  walk2: frame(HEAD, LEGS_RIGHT),
  walk3: frame(HEAD, LEGS_PASS),
  jump: frame(HEAD, LEGS_JUMP),
  land: frame(HEAD, LEGS_LAND),
};

export function poseFor(opts: { grounded: boolean; moving: boolean; justLanded: boolean; t: number }): BitPose {
  if (opts.justLanded) return "land";
  if (!opts.grounded) return "jump";
  if (opts.moving) return (["walk0", "walk1", "walk2", "walk3"] as BitPose[])[Math.floor(opts.t * 10) % 4];
  return Math.floor(opts.t * 0.7) % 2 === 0 ? "idle0" : "idle1";
}

/** Draw a frame at integer coords. px = pixel scale (4 desktop / 3 mobile). */
export function drawBit(
  ctx: CanvasRenderingContext2D,
  pose: BitPose,
  x: number,
  y: number,
  px: number,
  face: 1 | -1,
) {
  const rows = BIT_FRAMES[pose];
  const w = 16;
  for (let ry = 0; ry < rows.length; ry++) {
    const row = rows[ry];
    for (let rx = 0; rx < w; rx++) {
      const ch = row[face === 1 ? rx : w - 1 - rx];
      const col = PALETTE[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x + rx * px, y + ry * px, px, px);
    }
  }
}

export const BIT_W = 16;
export const BIT_H = 20;
