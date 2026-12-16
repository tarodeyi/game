import assert from "node:assert/strict";
import {
  createRace,
  route,
  tick,
  contact,
  release,
  items,
  courses,
} from "../src/race.js";
import { slope } from "../src/path.js";
function flight(id, seed, mode, difficulty, how = "pilot") {
  const g = createRace(id, seed, mode, difficulty),
    p = g.p;
  assert.equal(g.planes.length, 8);
  assert.equal(g.r.weather.length, mode === 1 ? 7 : 3);
  assert(g.r.sectors.length === 3);
  assert(
    g.r.path.some((v) => v.slope > 0.98) &&
      g.r.path.some((v) => v.slope < -0.98),
  );
  assert.equal(g.r.gates.at(-1).opts[0].type, "finish");
  assert(g.r.length > 9000);
  let previous = 0;
  while (!g.finished) {
    const gate = g.r.gates[p.i],
      a = gate.opts[0];
    if (how === "pilot") {
      p.tx = a.x - p.wind;
      p.ty = a.y;
    }
    tick(g, {
      boost: how === "pilot" ? a.type !== "thermal" : how === "full",
      use: how === "pilot" && p.itemAge > 1.2,
      roll: how === "pilot" && a.type === "knife" && gate.s - p.s < 44,
    });
    assert(g.elapsed < 360);
    assert(p.s >= previous);
    previous = p.s;
    if (g.ticks % 30 === 0) {
      assert.equal(new Set(g.planes.map((b) => b.rank)).size, 8);
      for (const b of g.planes) {
        assert(b.energy >= 0 && b.energy <= 100 && b.hp >= 0 && b.hp <= 100);
        assert(Number.isFinite(b.x + b.y + b.s + b.bank + slope(g.r, b.s)));
        assert(b.s <= g.r.length);
      }
    }
  }
  assert.equal(p.s, g.r.length);
  assert.equal(
    p.rank,
    1 + g.planes.filter((b) => b.finish && b.finish < p.finish).length,
  );
  if (how === "pilot") {
    assert(p.hits > g.r.count * 0.65);
    assert(p.used > 4 && p.stunts > 1);
  }
  assert(g.planes.some((b) => b.id && b.used > 0));
  return [p.rank, p.finish, p.hits, p.bumps, p.used];
}
const stats = [];
for (const id of courses.keys())
  for (const rule of [0, 1, 2]) {
    const res = flight(id, 12561 + id * 149, rule, 0);
    stats.push(res[0]);
  }
assert(stats.includes(1));
console.log("24 full flights in casual mode, ranks:", stats.join(","));
for (const d of [1, 2]) {
  const res = flight(4, 43891, 0, d);
  assert.deepEqual(flight(4, 43891, 0, d), res);
  console.log("Reproducible finish at difficulty", d, res);
}
console.log(
  "Fixed course, full throttle and idle",
  flight(0, 0, 0, 1, "full"),
  flight(0, 0, 0, 1, "idle"),
);
assert.notDeepEqual(route(0, 40533, 0).gates, route(0, 40534, 0).gates);
for (let i = 0; i < items.length; i++) {
  const g = createRace(),
    p = g.p,
    b = g.planes[1];
  p.item = i;
  release(g, p);
  assert.equal(p.item, -1);
  assert(
    [
      b.lift > 0,
      g.zones.length,
      b.slow > 0,
      b.spin > 0,
      b.freeze > 0,
      p.heat > 0,
      p.lift > 0,
      p.shield > 0,
      p.surge > 0,
      p.s > 0,
      g.zones.length,
      g.zones.length,
      g.zones.length,
    ][i],
    items[i][0],
  );
}
const g = createRace(),
  p = g.p,
  b = g.planes[1];
Object.assign(b, { x: 0, y: 0, s: 1, speed: 92, shield: 4 });
p.hp = 10;
contact(g, p, b);
assert.equal(b.hp, 100);
assert.equal(p.hp, 0);
assert.equal(p.down, 3);
for (let j = 0; j < 182; j++) tick(g);
assert(p.inv > 0 && p.hp === 100);
const up = createRace(),
  down = createRace(),
  slow = createRace();
for (let i = 0; i < 30; i++) {
  tick(up, { dy: 1 });
  tick(down, { dy: -1 });
  tick(slow, { brake: true });
}
assert(down.p.speed > up.p.speed && slow.p.speed < up.p.speed);
const repair = createRace();
const rp = repair.p;
rp.i = 6;
const gate = repair.r.gates[6],
  o = gate.opts[0];
Object.assign(rp, {
  s: gate.s - 0.01,
  x: o.x,
  y: o.y,
  hp: 60,
  damage: [25, 0, 0, 15],
});
tick(repair);
assert.equal(rp.hp, 85);
console.log("Items, collisions, re-entry, altitude, braking and repair OK");
