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

export function createPlayer(startX: number, groundY: number): Player {
  return {
    x: startX, y: groundY, vx: 0, vy: 0,
    grounded: true, coyote: 0, buffer: 0, face: 1, moving: false, justLanded: false,
  };
}

export function step(p: Player, input: Input, dt: number, groundY: number): Player {
  const s = { ...p, justLanded: false };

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
  s.x = clamp(s.x + s.vx * dt, PLAYER_W / 2 + 8, WORLD_WIDTH - PLAYER_W / 2 - 8);
  s.y += s.vy * dt;

  // Ground collision.
  if (s.y >= groundY) {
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
