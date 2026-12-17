import assert from "node:assert/strict";
import {
  race,
  step,
  fire,
  crouch,
  steer,
  jump,
  release,
  dt,
  lane,
  isItem,
  elevation,
} from "../src/race.js";
import { missed, epilogue, layout, offers, offset } from "../src/special.js";
for (let n = 0; n < 7; n++) {
  const g = race(n, n);
  g.items = [];
  g.cars = [];
  g.gates = [];
  g.heat = 100;
  step(g);
  assert(g.ready && fire(g) && !fire(g));
  for (let i = 0; i < 65; i++) step(g);
  assert(
    g.rush > 5 &&
      [
        g.v > 0,
        g.cart > 6,
        g.debris.length,
        g.after > 7,
        g.bag > 6,
        g.puppy > 6,
        g.bonus === 8,
      ][n],
  );
}
for (let seed = 0; seed < 14; seed++) {
  const g = race(seed, seed % 7);
  g.v = 13;
  const seen = new Set();
  for (let t = 0; t < 12000 && !g.ended; t++) {
    const e = g.gates.find((e) => !e.done);
    const pick = g.items.find(
      (p) => p.s > g.s && !p.done && (isItem(p.k) || p.k === "ramp"),
    );
    let to = pick && pick.s - g.s < g.v * 0.72 ? pick.x / lane : g.to;
    if (e && e.s - g.s < g.v * 1.34) {
      if (e.a) to = e.a;
      if (e.k === "pipe") to = 0;
      if (e.s - g.s < g.v * 0.32) {
        if (e.k === "gap") jump(g);
        if (["bar", "door"].includes(e.k)) crouch(g);
      }
    }
    if (to !== g.to && t % 8 === 0) {
      steer(g, Math.sign(to - g.to));
      release(g);
    }
    if (g.ready) fire(g);
    step(g);
    seen.add(g.zone);
    assert(
      Number.isFinite(g.x + g.s + g.v + g.roof) &&
        g.stock > 0 &&
        g.stock <= 10 &&
        g.place >= 1 &&
        g.place <= 8,
    );
    g.events.length = 0;
  }
  assert(
    g.ended && seen.size === 8 && g.gates.every((e) => e.done) && g.rushes >= 1,
  );
  console.log(
    seed,
    offers[g.offer][0],
    g.place,
    g.finish.toFixed(2),
    g.clears,
    g.crashes,
    g.rushes,
  );
}
for (let seed of [0, 1]) {
  for (let e of layout(seed)) {
    const t = 3.11,
      solid = missed(e, 0, 0, 0, t);
    if (e.k === "dog") {
      assert(!solid);
      continue;
    }
    if (e.k === "pipe") {
      assert(!solid && missed(e, 3, 0, 0, t));
      continue;
    }
    assert(solid);
    assert(!missed(e, e.a ? offset(e, t) : 0, e.k === "gap" ? 1 : 0, 1, t));
  }
}
assert(elevation(1523, 5.3) > 3 && elevation(1523, 0) === 0);
for (let i = 0; i < 10; i++) {
  const g = {
    place: i === 1 ? 8 : 1,
    eggs: 60,
    crashes: i === 2 ? 0 : 8,
    drifts: 8,
    peak: 320,
    passes: 7,
    t: 84,
    lastPass: 83,
  };
  const save = {
    wins: 4,
    lastPage: -1,
    pages: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((k) => k !== i),
  };
  assert.equal(epilogue(g, save), i);
}
console.log(
  "14 complete races, 7 deals, 12 event gates, both route polarities and 10 album triggers passed",
);
