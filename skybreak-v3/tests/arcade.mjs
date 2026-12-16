import assert from "node:assert/strict";
import { createRace, tick, release, contact } from "../src/race.js";
import * as A from "../src/arcade.js";
for (let id = 0; id < 8; id++)
  for (let mode = 0; mode < 3; mode++) {
    const g = createRace(id, 56214, mode);
    assert.equal(g.r.gates[0].opts[0].type, "trap");
    assert.equal(
      new Set(g.r.gates.map((a) => a.opts[0].payload).filter(Boolean)).size,
      3,
    );
    const gold = g.r.gates.filter((v) => v.opts[1]?.type === "gold");
    assert(gold.length >= 2);
    for (const gate of gold) {
      assert(
        ![
          "item",
          "repair",
          "check",
          "fork",
          "trap",
          "finish",
          "thermal",
        ].includes(gate.opts[0].type),
      );
      assert(Math.abs(gate.opts[1].x) < 23);
    }
  }
for (let i = 10; i < 13; i++) {
  const g = createRace(4, 51668),
    p = g.p,
    b = g.planes[1];
  const gate = g.r.gates.find((a) => a.opts[0].payload === i);
  const o = gate.opts[0];
  Object.assign(p, {
    s: gate.s - 0.3,
    i: gate.i,
    x: o.x,
    y: o.y,
    tx: o.x,
    ty: o.y,
  });
  tick(g);
  assert.equal(p.item, i);
  Object.assign(b, { s: p.s - 70, x: p.x, y: p.y });
  assert(A.rearTarget(g, p));
  release(g, p);
  assert.equal(p.item, -1);
  assert.equal(g.zones.length, 1);
  const z = g.zones[0];
  assert(z.s < p.s);
  const score = p.score;
  Object.assign(b, { s: z.s + 1, x: z.x, y: z.y });
  A.resolveTraps(g, b, z.s - 1);
  assert.equal(z.life, 5.5);
  g.elapsed += 0.24;
  A.resolveTraps(g, p, z.s - 2);
  assert.equal(z.life, 5.5);
  for (let key of ["shield", "inv", "fever", "trapGrace"]) {
    b[key] = 1;
    A.resolveTraps(g, b, z.s - 2);
    assert.equal(z.life, 5.5);
    b[key] = 0;
  }
  b.x += 9;
  A.resolveTraps(g, b, z.s - 2);
  assert.equal(z.life, 5.5);
  b.x = z.x;
  A.resolveTraps(g, b, z.s - 2);
  assert.equal(z.life, 0);
  assert.equal(p.trapHits, 1);
  assert.equal(p.score, score + 125);
  assert([b.slow === 1.6, !!b.push, b.freeze === 2][i - 10]);
  A.resolveTraps(g, g.planes[2], z.s - 2);
  assert.equal(p.trapHits, 1);
}
{
  const g = createRace(),
    p = g.p;
  p.s = 45;
  p.item = 10;
  release(g, p);
  p.item = 11;
  release(g, p);
  assert.equal(p.item, 11);
  for (let i = 0; i < 335; i++) tick(g);
  assert(!g.zones.some((z) => z.owner === 0));
  assert.equal(p.item, 11);
}
for (const roll of [true, false]) {
  const g = createRace();
  g.elapsed = 6;
  const p = g.p,
    b = g.planes[1];
  Object.assign(b, { s: 98, x: 0, y: 0, item: 10 });
  release(g, b);
  assert(g.zones.length);
  Object.assign(p, { s: 86, x: 0, y: 0 });
  g.elapsed += 0.25;
  tick(g, { roll });
  assert.equal(!!p.slow, !roll);
}
{
  const g = createRace(),
    p = g.p;
  for (let i = 1; i <= 8; i++) {
    p.combo++;
    A.ring(g, p, {}, 0.2);
  }
  assert.equal(p.fever, 4);
  assert.equal(p.perfectChain, 8);
  assert.equal(p.bestCombo, 8);
  assert.deepEqual(
    g.events.filter((e) => e.kind === "music").map((e) => e.beat),
    [0, 1, 2, 3, 4, 5, 6, 7],
  );
  p.combo++;
  A.ring(g, p, {}, 0.5);
  assert.equal(p.perfectChain, 0);
  assert.equal(p.combo, 9);
  assert.equal(p.lastGrade, "GREAT");
  p.second = true;
  A.miss(g, p);
  assert.equal(p.combo, 9);
  A.miss(g, p);
  assert.equal(p.combo, 0);
  p.evo = 5;
  for (let i = 0; i < 49; i++) A.updateArcade(g, p, 1 / 60);
  assert.equal(p.evo, 0);
  const b = g.planes[1];
  Object.assign(b, { x: 0, y: 0, s: 1 });
  contact(g, p, b);
  assert.equal(p.hp, 100);
  p.s = 20;
  g.elapsed = 10;
  A.passes(g, [b]);
  A.passes(g, [b]);
  assert.equal(p.passes, 1);
}
console.log(
  "All 3 trap pickups, single hits, arming, expiry, dodging, friendly immunity, rival deployment, gold routes, Fever, combo resets and pass cooldown OK",
);
