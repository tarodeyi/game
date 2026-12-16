import assert from "node:assert/strict";
import {
  newRun,
  step,
  move,
  leap,
  section,
  pace,
  width,
  lane,
  low,
} from "../src/run.js";
import { indexAt, extent, zones, shape, events } from "../src/course.js";
const types = new Set(),
  sizes = new Set();
for (let i = 0; i < 36; i++) {
  const g = newRun();
  g.objects = [];
  section(g, i);
  const rows = new Map();
  for (const o of g.objects.filter((o) => o.hazard)) {
    types.add(o.type);
    if (!rows.has(o.s)) rows.set(o.s, []);
    rows.get(o.s).push(o);
  }
  for (const [s, obs] of rows) {
    const n = extent(s);
    sizes.add(n * 2 + 1);
    let clear = [];
    for (let c = -n; c <= n; c++) {
      if (
        obs.every((o) =>
          [-0.74, -0.4, 0, 0.4, 0.76].every(
            (d) => Math.abs(shape(o, s - d) - c * lane) > width(o) + 0.1,
          ),
        )
      )
        clear.push(c);
    }
    assert(clear.length > 0, "No clear lane in " + i + " at " + s);
    for (let o of g.objects.filter((o) => o.s === s && !o.hazard))
      assert(clear.includes(o.base / lane), o.type + " unsafe at " + s);
  }
}
assert.deepEqual([...sizes], [3, 5, 7]);
assert.equal(zones.length, 12);
for (let i = 1; i < 26; i++) {
  const g = newRun();
  g.objects = [];
  g.dist = 300 * i - 0.14;
  g.stage = i - 1;
  g.zone = (i - 1) % 12;
  g.loaded = i + 1;
  g.space = 24;
  step(g);
  assert.equal(g.stage, i);
  assert.equal(g.zone, i % 12);
  assert(g.space > 33.9);
  assert.equal(g.zoneScore, 300);
  const score = g.score;
  step(g);
  assert.equal(g.score, score);
}
for (let n = 1; n <= 4; n++) {
  const g = newRun();
  g.objects = [];
  section(g, 3 * n - 1);
  const e = g.objects.find((o) => o.boss && o.s > 900 * n - 56);
  g.to = Math.round(e.base / lane);
  g.x = g.to * lane;
  g.dist = e.s - 0.22;
  g.loaded = n * 3 + 1;
  g.zone = n * 3 - 1;
  g.stage = g.zone;
  g.waveEvent = n - 1;
  step(g);
  assert(g.eventMiss);
  assert(g.space < 35);
  g.dist = n * 900 - 0.01;
  step(g);
  assert.equal(g.clears, 0);
}
const flight = (goal, keepShells = true) => {
  const g = newRun(),
    seen = new Set(),
    warn = [],
    damage = [],
    gates = [];
  let tries = 0;
  while (g.dist < goal && !g.ended && tries++ < 90000) {
    const prior = g.dist;
    const upcoming = g.objects
      .filter(
        (o) =>
          !o.done &&
          o.s >= g.dist - 0.01 &&
          !o.hazard &&
          (g.air ? o.type === "star" : o.type !== "star" && o.type !== "pearl"),
      )
      .sort((a, b) => a.s - b.s)[0];
    let next = g.to;
    if (g.waveEvent >= 0) next = g.aim;
    else if (upcoming && upcoming.s - g.dist < g.speed * 0.56)
      next = Math.round(upcoming.base / lane);
    if (next !== g.to && tries % 5 === 0) move(g, Math.sign(next - g.to));
    step(g);
    assert(g.dist > prior && Number.isFinite(g.x + g.speed + g.space));
    for (const [type, item] of g.events) {
      if (type === "warning") warn.push(item);
      if (type === "hit") damage.push([item, Math.floor(g.dist)]);
      if (type === "zone") gates.push(g.stage);
    }
    seen.add(g.zone);
    g.events.length = 0;
  }
  console.log({
    dist: Math.floor(g.dist),
    fever: g.fevers,
    saved: g.saved,
    stars: g.stars,
    score: g.score,
    clears: g.clears,
    damage,
    warn,
    gates,
  });
  assert(g.dist >= goal);
  assert.equal(damage.length, 0);
  assert(g.fevers > 10);
  assert.equal(seen.size, 12);
  assert.deepEqual(warn.slice(0, 4), [4, 5, 7, 0]);
  assert(g.clears >= 4);
  assert(g.saved > 4 && g.stars > 0);
  return [g.score, g.space, g.dist, g.saved];
};
console.log("Fixed stages", types.size, [...types]);
assert.deepEqual(flight(18500), flight(18500));
const idle = newRun();
for (let i = 0; i < 6000 && !idle.ended; i++) step(idle);
assert(idle.ended);
console.log(
  "Five full laps and a sixth start, deterministic progression and loss verified",
);
