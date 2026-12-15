import assert from "node:assert/strict";
import {
  choices,
  step,
  newRun,
  next,
  length,
  cast,
  upgrades,
  encounter,
  service,
} from "../src/run.js";
let seed = 443;
Math.random = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
const noop = () => {},
  dt = 1 / 90;
for (let plan of [2, 1, 0]) {
  const g = newRun(0);
  for (let n = 0; n < 12; n++) {
    const cards = choices(g);
    next(
      g,
      n
        ? cards.find((c) => c[3] === "health" && g.hp < 65) ||
            cards.find((c) => c[3] === "engine") ||
            cards.find((c) => c[3] === "power") ||
            cards[0]
        : undefined,
    );
    assert.equal(g.zone, Math.floor(n / 3));
    assert.equal(new Set(cards).size, 3);
    assert.equal(g.lord, n % 3 === 2);
    assert(g.stock <= 10 + 2 * g.salvage);
    let steer = 0,
      boost = false;
    for (let k = 0; k < 9900 && !g.out; k++) {
      if (k % (plan === 2 ? 15 : 31) === 0) {
        const b = g.gate,
          goal = g.events.find(
            (e) =>
              !e.used && e.k === "crate" && e.s - g.s > 10 && e.s - g.s < 63,
          );
        let dest = goal?.x ?? g.x;
        if (b.wind > 0 && b.marks.some((m) => Math.abs(dest - m) < b.width))
          dest =
            [0, -5, 5].find((x) =>
              b.marks.every((m) => Math.abs(m - x) > b.width),
            ) ?? 0;
        if (!goal && !b.wind && Math.abs(g.x) > 6) dest = g.x * 0.65;
        let err = dest - g.x - g.dx * 0.19;
        steer = plan && Math.abs(err) > 1.15 ? Math.sign(err) : 0;
        if (g.fuel > 42) boost = true;
        if (g.fuel < 3) boost = false;
        if (b.active && !b.dead && plan) {
          for (let i of [1, 2, 0]) if (cast(g, i, noop)) break;
        }
      }
      step(g, dt, { steer, boost: plan && boost, drift: false }, noop);
    }

    if (!plan) {
      assert.notEqual(g.out, "checkpoint");
      break;
    }
    assert.equal(g.out, "checkpoint");
    assert.equal(g.s, length);
    assert.equal(g.gate.hp, 0);
    assert.equal(g.kills, n + 1);
    if (g.lord) assert.equal(g.gate.phase, 2);
  }
  if (plan) {
    assert.equal(g.tier, 4);
    assert(g.crew > 0);
    console.log(
      "Completed 12 stages including 4 chapter bosses, steering every",
      plan === 2 ? 15 : 31,
      "ticks",
    );
  }
}
function fresh() {
  const g = newRun(0);
  next(g);
  return g;
}
const tick = (g) => step(g, dt, { steer: 0, boost: false, drift: false }, noop);
{
  const g = fresh();
  g.s = encounter;
  tick(g);
  const b = g.gate;
  assert(b.active);
  assert.equal(cast(g, 0, noop), false);
  assert.equal(b.hp, b.max);
  g.stock = 10;
  b.wind = 0.5;
  b.marks = [0];
  assert(cast(g, 1, noop));
  assert.equal(b.wind, 0);
  assert(cast(g, 2, noop));
  assert.equal(b.hp, b.max - 21 - 60);
  assert(!cast(g, 2, noop));
  assert.equal(g.stock, 2);
  const remaining = g.remain;
  g.s = length - 34;
  for (const e of g.events) e.used = true;
  tick(g);
  assert.equal(g.laps, 1);
  assert(!g.out && g.remain < remaining && g.s < length - 300);
  assert.equal(b.hp, b.max - 81);
  const box = g.events.find((e) => !e.used && e.k === "crate");
  g.s = box.s;
  g.x = box.x;
  tick(g);
  assert.equal(g.stock, 3);
}
{
  const g = fresh();
  g.events = [{ k: "beetle", x: 0, s: 0 }];
  tick(g);
  assert.equal(g.hp, 100);
  assert(g.auto > 5 && g.shield > 1);
  g.stock = 3;
  assert(!cast(g, 0, noop));
  assert.equal(g.stock, 3);
  g.hp = 25;
  g.stock = 18;
  assert.deepEqual(service(g), { carry: 10, repair: 40 });
  assert(choices(g).some((c) => c[3] === "health"));
  next(
    g,
    upgrades.find((c) => c[3] === "salvage"),
  );
  assert.equal(g.hp, 65);
  assert.equal(g.stock, 12);
}
for (const mode of ["late", "damage"]) {
  const g = fresh();
  if (mode === "late") g.remain = 0.001;
  else g.hp = 0;
  tick(g);
  assert.equal(g.out, mode);
}
console.log(
  "Resource checks, ice combo, supply loop, shields, garage and failure conditions passed",
);
