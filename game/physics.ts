/** Bit physics — spec §6 constants, fixed-step friendly. Pure & unit-tested. */

export const PHYS = {
  walkSpeed: 220, // px/s
  acceleration: 1800, // px/s²
  gravity: 2200, // px/s²
  jumpVelocity: -720, // px/s
  coyoteTime: 0.1, // s
  jumpBuffer: 0.12, // s
} as const;

export const WORLD_WIDTH = 2600;
export const PLAYER_W = 34;
export const PLAYER_H = 42;

export type Player = {
  x: number; // center-x in world px
  y: number; // feet-y (ground line when grounded)
  vx: number;
  vy: number;
  grounded: boolean;
  coyote: number;
  buffer: number;
  face: 1 | -1;
  moving: boolean;
  justLanded: boolean;
};

export type Input = {
  left: boolean;
  right: boolean;
  jumpPressed: boolean; // edge, consumed each step call where jump may fire
};

/** A floor segment for level mode (P16): land on `top` while feet cross it within [x1,x2]. */
export type Platform = { x1: number; x2: number; top: number };

export function createPlayer(startX: number, groundY: number): Player {
  return {
    x: startX, y: groundY, vx: 0, vy: 0,
    grounded: true, coyote: 0, buffer: 0, face: 1, moving: false, justLanded: false,
  };
}

export function step(
  p: Player,
  input: Input,
  dt: number,
  groundY: number,
  platforms?: Platform[],
  worldWidth: number = WORLD_WIDTH,
): Player {
  const s = { ...p, justLanded: false };
  const prevY = s.y;

  // Horizontal: accelerate toward walk speed, decelerate when idle.
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir !== 0) {
    s.vx = clamp(s.vx + dir * PHYS.acceleration * dt, -PHYS.walkSpeed, PHYS.walkSpeed);
    s.face = dir > 0 ? 1 : -1;
  } else {
    const dec = PHYS.acceleration * dt;
    s.vx = Math.abs(s.vx) <= dec ? 0 : s.vx - Math.sign(s.vx) * dec;
  }
  s.moving = Math.abs(s.vx) > 12;

  // Jump buffering + coyote time.
  if (input.jumpPressed) s.buffer = PHYS.jumpBuffer;
  else s.buffer = Math.max(0, s.buffer - dt);
  s.coyote = s.grounded ? PHYS.coyoteTime : Math.max(0, s.coyote - dt);
  if (s.buffer > 0 && (s.grounded || s.coyote > 0)) {
    s.vy = PHYS.jumpVelocity;
    s.grounded = false;
    s.coyote = 0;
    s.buffer = 0;
  }

  // Gravity + integrate.
  if (!s.grounded) s.vy = Math.min(s.vy + PHYS.gravity * dt, 1400);
  s.x = clamp(s.x + s.vx * dt, PLAYER_W / 2 + 8, worldWidth - PLAYER_W / 2 - 8);
  s.y += s.vy * dt;

  // Ground collision: single ground line, or land on the highest platform crossed this step.
  if (platforms && platforms.length > 0) {
    let landed: Platform | null = null;
    for (const plat of platforms) {
      const withinX = s.x >= plat.x1 - 6 && s.x <= plat.x2 + 6;
      const crossed = prevY <= plat.top + 2 && s.y >= plat.top;
      if (withinX && crossed && s.vy >= 0 && (!landed || plat.top < landed.top)) landed = plat;
    }
    if (landed) {
      if (!s.grounded && s.vy > 260) s.justLanded = true;
      s.y = landed.top;
      s.vy = 0;
      s.grounded = true;
    } else if (s.grounded) {
      // Walked off an edge: stay grounded only if a platform is still underfoot at same height.
      const under = platforms.find((plat) => s.x >= plat.x1 - 6 && s.x <= plat.x2 + 6 && Math.abs(plat.top - prevY) < 3);
      if (!under) s.grounded = false;
      else s.y = under.top;
    }
  } else if (s.y >= groundY) {
    if (!s.grounded && s.vy > 260) s.justLanded = true;
    s.y = groundY;
    s.vy = 0;
    s.grounded = true;
  } else {
    s.grounded = false;
  }
  return s;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
