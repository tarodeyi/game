import assert from "node:assert/strict";
import {
  race,
  fire,
  crouch,
  step,
  jump,
  release,
  steer,
  lane,
  dt,
  course,
  powers,
  length,
} from "../src/race.js";
for (let style of ["idle", "casual", "pilot", "drift"]) {
  let g = race();
  g.v = style === "idle" ? 0 : 14;
  let stats = {},
    zones = new Set(),
    first = 0;
  for (let i = 0; i < 60 * 240 && !g.ended; i++) {
    let a = g.items.find(
      (o) =>
        !o.done && o.s - g.s > 0 && ["egg", "ramp", ...powers].includes(o.k),
    );
    if (
      style !== "idle" &&
      a &&
      a.s - g.s < g.v * 0.6 + 2 &&
      i % (style === "casual" ? 17 : 5) === 0 &&
      !(style === "casual" && Math.floor(a.s / 70) % 3 === 0)
    ) {
      let d = Math.sign(a.x - g.to * lane);
      if (d) {
        release(g);
        steer(g, d);
        if (style !== "drift") release(g);
      }
    }
    if (style === "drift" && g.drift > 1) release(g);
    if (style !== "idle" && g.ready) fire(g);
    step(g);
    zones.add(g.zone);
    for (let [k] of g.events) {
      stats[k] = (stats[k] || 0) + 1;
      if (!first && k === "pass") first = g.t;
    }
    g.events.length = 0;
    assert(
      g.s >= 0 &&
        Number.isFinite(g.x + g.v + g.y) &&
        g.place >= 1 &&
        g.place <= 8,
    );
  }
  assert(g.ended && zones.size === 8);
  console.log(
    style,
    Math.round(g.finish),
    g.place,
    g.eggs,
    g.rushes,
    g.crashes,
    first.toFixed(1),
    g.cars.map((c) => Math.round(c.finish || c.s / c.v)),
  );
  if (style === "pilot") assert(g.rushes > 1);
}

for (const k of powers) {
  const g = race();
  g.cars = [];
  g.items = [{ k, s: 0.1, x: 0 }];
  step(g);
  assert(g.items[0].done, k);
  assert(
    {
      tea: g.boost,
      cabbage: g.debris.length,
      bag: g.bag,
      dog: g.puppy,
      umbrella: g.glide,
      cart: g.cart,
      horn: g.heat,
    }[k] > 0,
    k,
  );
}
{
  const g = race();
  g.items = [];
  g.cars = [];
  g.v = 42;
  g.gates = [];
  steer(g, 1);
  for (let i = 0; i < 85; i++) step(g);
  release(g);
  assert(g.boost > 1);
  g.heat = 100;
  step(g);
  assert(g.ready && !g.prepare);
  assert(fire(g) && !fire(g));
  for (let i = 0; i < 41; i++) step(g);
  assert(g.rush > 5.9);
  g.items = [{ k: "taxi", s: g.s, x: g.x }];
  step(g);
  assert(g.crashes === 0 && g.events.some(([k]) => k === "smash"));
  for (let i = 0; i < 365; i++) step(g);
  assert(!g.rush);
  g.items = [{ k: "cone", s: g.s, x: g.x }];
  step(g);
  assert.equal(g.crashes, 1);
  g.hit = 0;
  g.shield = 0;
  jump(g);
  for (let i = 0; i < 25; i++) step(g);
  g.items = [{ k: "bench", s: g.s, x: g.x }];
  step(g);
  assert.equal(g.perfect, 1);
  assert(!race().heat && !race().rush && !race().cart);
}
console.log(
  "All auto-items, drift, sale, impact, jump and clean restart passed",
);
