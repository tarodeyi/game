import assert from "node:assert/strict";
import { newRun, step, leap, move, lane, low, dt } from "../src/run.js";
const types = ["crate", "log", "rock", "arm", "shark", "whirl", "whale"];
function fake(type, at = 0) {
  const g = newRun(345);
  g.objects = [
    {
      type,
      hazard: true,
      phase: 0,
      base: type === "whale" ? -lane / 2 : 0,
      s: at,
      wide: type === "whale",
      open: 1,
      x: type === "whale" ? -lane / 2 : 0,
    },
  ];
  return g;
}
for (let type of types) {
  let g = fake(type);
  step(g);
  assert(g.space < 40, type);
  const gap = g.space;
  for (let i = 0; i < 34; i++) step(g);
  assert(gap - g.space < 1);
  g = fake(type);
  g.shield = true;
  step(g);
  assert(!g.shield && g.space > 51);
  g = fake(type, 4.8);
  leap(g);
  assert(!leap(g));
  for (let i = 0; i < 36; i++) step(g);
  assert.equal(g.tricks, low.has(type) ? 1 : 0, type);
  assert.equal(g.space < 40, !low.has(type));
  g = fake(type, 9);
  move(g, 1);
  for (let i = 0; i < 68; i++) step(g);
  assert(g.space > 50);
}
let g = newRun(42);
g.objects = [{ type: "turtle", x: 0, s: 0 }];
step(g);
assert(g.shield);
g.shell = 7;
g.objects = [{ type: "shell", x: 0, s: g.dist }];
step(g);
step(g);
assert(g.air > 6 && g.saved === 1 && g.shell === 0);
assert.equal(leap(g), false);
g.objects = [{ type: "rock", hazard: true, x: 0, s: g.dist }];
step(g);
assert(g.shield);
for (let i = 0; i < 385; i++) step(g);
assert(g.air === 0 && g.inv > 1);
console.log("Collision, leap, lane, shield, dolphin checks passed");
