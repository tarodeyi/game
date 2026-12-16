import assert from "node:assert/strict";
import { newRun, step, pace, lane, move } from "../src/run.js";
import { planned, near, titles } from "../src/encounters.js";
const chart = planned(0, 3600).filter((e) => e.end <= 3600);
assert.equal(chart.length, 19);
assert.equal(new Set(chart.map((e) => e.id)).size, titles.length);
for (let start = 3600; start <= 18000; start += 3600) {
  const lap = planned(start, start + 3600).filter(
    (e) => e.end > start && e.end <= start + 3600,
  );
  assert.equal(lap.length, 30);
  assert.deepEqual(
    lap.filter((e) => e.major).map((e) => e.id),
    [0, 1, 2, 3],
  );
  for (const item of lap) {
    assert(item.rows.every((row) => Math.abs(row.col) <= item.n));
    assert((item.first - item.warn) / pace(item.end) / 1.3 >= 2);
  }
}
function isolated(heat = 0) {
  const g = newRun();
  g.heat = heat;
  g.objects = [];
  g.loaded = 20;
  return g;
}
function put(g, type, hazard = true) {
  g.objects = [{ type, x: 0, base: 0, s: g.dist, hazard, phase: 0 }];
}
let g = isolated(100);
step(g);
assert.equal(g.fever, 6);
assert.equal(g.fevers, 1);
put(g, "crate");
step(g);
assert.equal(g.smashes, 1);
assert.equal(g.score, 110);
assert(g.space > 52);
assert(Math.abs(g.speed / pace(g.dist) - 1.3) < 0.001);
put(g, "shell", false);
step(g);
assert.equal(g.score, 130);
put(g, "rock");
step(g);
assert(g.space < 36);
assert.equal(g.smashes, 1);
for (let i = 0; i < 360; i++) step(g);
assert(!g.fever);
assert.equal(g.fevers, 1);
g = isolated();
g.space = 4;
step(g);
assert(g.close);
g.space = 16.9;
step(g);
assert(!g.close);
assert.equal(g.heat, 30);
assert.equal(g.score, 200);
g = isolated();
g.shell = 8;
g.dist = 178;
step(g);
assert(!g.air);
assert.equal(g.shell, 8);
assert.equal(g.waveEvent, 4);
g = isolated();
g.dist = 259;
g.shell = 8;
step(g);
assert(!g.air);
g.dist = 265.01;
step(g);
assert(g.air > 6);
g = isolated();
g.dist = 3595;
g.stage = 11;
step(g);
g.dist = 3600;
step(g);
assert.equal(g.clears, 1);
assert(g.air > 1.55);
assert(g.air < 6.4);
while (g.air) step(g);
assert(near(g.dist).first - g.dist > g.speed * 1.65);
g = isolated();
put(g, "spring", false);
step(g);
assert(g.jump && g.shield);
g = isolated();
g.air = 3;
g.heat = 100;
step(g);
assert(!g.fever);
g.air = 0.01;
step(g);
assert.equal(g.fever, 6);
assert(!newRun().fever && !newRun().close);
console.log(
  "Event schedule, combo meter, 6s Fever, 2x points, breakables, large impacts, comeback, spring, shield and safe dolphin landings passed",
);
