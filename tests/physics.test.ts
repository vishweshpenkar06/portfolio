import { describe, expect, it } from "vitest";
import { createPlayer, PHYS, step, type Input } from "@/game/physics";

const GROUND = 300;
const IDLE: Input = { left: false, right: false, jumpPressed: false };
const run = (p = createPlayer(200, GROUND), input: Input, steps = 30) => {
  let s = p;
  for (let i = 0; i < steps; i++) s = step(s, input, 1 / 60, GROUND);
  return s;
};

describe("Bit physics (spec §6 constants)", () => {
  it("reaches walk speed and stops", () => {
    const moving = run(createPlayer(200, GROUND), { left: false, right: true, jumpPressed: false }, 60);
    expect(moving.vx).toBeCloseTo(PHYS.walkSpeed, 0);
    expect(moving.x).toBeGreaterThan(320);
    const stopped = run(moving, IDLE, 30);
    expect(stopped.vx).toBe(0);
  });

  it("jumps with -720 velocity and lands on the ground", () => {
    const airborne = step(createPlayer(200, GROUND), { ...IDLE, jumpPressed: true }, 1 / 60, GROUND);
    expect(airborne.vy).toBeLessThan(0);
    expect(airborne.grounded).toBe(false);
    const landed = run(airborne, IDLE, 90);
    expect(landed.grounded).toBe(true);
    expect(landed.y).toBe(GROUND);
  });

  it("coyote time allows a late jump just after leaving ground", () => {
    // walk off a (simulated) edge: force airborne with coyote still active
    const p = { ...createPlayer(200, GROUND), grounded: false, coyote: 0.05, vy: 40 };
    const s = step(p, { ...IDLE, jumpPressed: true }, 1 / 60, GROUND);
    expect(s.vy).toBeLessThan(0);
  });

  it("jump buffer fires on landing when pressed slightly early", () => {
    const p = { ...createPlayer(200, GROUND - 4), grounded: false, vy: 300, buffer: 0 };
    const pressed = step(p, { ...IDLE, jumpPressed: true }, 1 / 60, GROUND);
    const next = step(pressed, IDLE, 1 / 60, GROUND);
    expect(next.vy).toBeLessThan(0);
  });

  it("clamps to world bounds", () => {
    const s = run(createPlayer(200, GROUND), { left: true, right: false, jumpPressed: false }, 600);
    expect(s.x).toBeGreaterThanOrEqual(25);
  });
});
