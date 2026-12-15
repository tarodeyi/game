import assert from "node:assert/strict";
import {
  game,
  step,
  action,
  upgrade,
  swap,
  current,
  heroes,
  fresh,
  dt,
} from "../src/game.js";

function run(g, endTime = 320, active = true) {
  const kinds = new Set();
  for (let n = 0; n < Math.ceil(endTime / dt) && !g.result; n++) {
    if (g.choice) {
      assert.equal(new Set(g.choice).size, 3);
      const choice = active
        ? g.choice.find((i) => [1, 2, 8, 9].includes(i))
        : undefined;
      upgrade(g, choice ?? g.choice[0]);
    }
    if (active) {
      const t = g.time % 12;
      if (g.time % 3 < 0.018) action(g, "skill");
      if (t < 0.018 || (t > 1.61 && t < 1.63) || (t > 3.3 && t < 3.32))
        swap(g, (g.index + 1) % 3);
      action(g, "ult");
    }
    step(
      g,
      active ? { x: Math.sin(g.time * 1.35), z: Math.cos(g.time * 1.35) } : {},
    );
    for (const b of g.monsters) kinds.add(b.type);
    if (n % 60 === 0) {
      assert.ok(Number.isFinite(g.p.x + g.p.z));
      assert.ok(g.team.every((a) => a.hp >= 0 && a.hp <= a.max));
      assert.ok(g.monsters.every((a) => Number.isFinite(a.x + a.z + a.hp)));
    }
    g.sounds.length = 0;
  }
  return kinds;
}

for (const { id } of heroes) {
  const p = fresh();
  p.rep = 560;
  p.team = [id, (id + 1) % 10, (id + 2) % 10];
  const g = game(p, 85 + id);
  const kinds = run(g);
  assert.ok(g.result?.win, "Leader " + id);
  assert.equal(g.kills, 167);
  assert.equal(g.wave, 8);
  assert.equal(kinds.size, 6);
  assert.equal(g.rep, 227);
  assert.equal(g.profile.rep, 560 + 227);
  assert.equal(g.profile.best[0], 167);
  assert.ok(g.joins > 0);
  assert.ok(g.level > 1);
}
const timed = game({ ...fresh(), mode: 2, team: [1, 2, 3], rep: 30 }, 86);
run(timed);
assert.ok(timed.result.win && Math.abs(timed.time - 90) < 0.02);
const endless = game({ ...fresh(), mode: 1 }, 85);
run(endless, 135);
assert.ok(endless.wave > 8);
const idle = game(fresh(), 48);
run(idle, 330, false);
assert.equal(idle.result?.win, false);
assert.ok(idle.team.every((a) => !a.hp));
const d = game(fresh(), 33);
action(d, "dash", { x: 1, z: 0 });
step(d);
assert.ok(d.p.x > 0 && d.inv > 0);
swap(d, 1);
swap(d, 2);
assert.equal(current(d).id, 1);
d.choice = [0, 1, 2];
const time = d.time;
step(d);
assert.equal(d.time, time);
upgrade(d, 5);
assert.ok(d.choice);
upgrade(d, 2);
assert.equal(d.boosts[2], 1);
console.log(
  "Passed: 10 leaders, 8 waves, rewards, team combo, timers, endless, defeat, dodge, swap and upgrades.",
);

// Regression cases for manual input, the larger field and the armor window.
function dummy() {
  const g = game(fresh(), 101),
    b = g.monsters[0];
  Object.assign(b, {
    x: 2,
    z: 0,
    hp: 1400,
    max: 1400,
    trail: 1400,
    born: 0,
    armor: 4,
    cd: 12,
  });
  g.monsters = [b];
  g.attack = 6;
  g.next = 10;
  return [g, b];
}
const [fast, foe] = dummy();
action(fast, "press");
action(fast, "release");
assert.ok(foe.hp < 1400 && fast.smash > 0 && !fast.holding && !foe.weak);
const [full, armored] = dummy();
action(full, "press");
for (let i = 0; i < 38; i++) step(full);
assert.ok(
  armored.hp < foe.hp &&
    armored.weak > 2 &&
    armored.stun > 1 &&
    full.breaks === 1,
);
const hp = armored.hp;
action(full, "release");
assert.equal(armored.hp, hp);
const [perfect, target] = dummy();
Object.assign(target, { warning: 0.18, radius: 3 });
perfect.smash = 2;
action(perfect, "dash", { x: -1, z: 0 });
assert.ok(perfect.focus && perfect.perfects === 1 && perfect.smash === 0);
action(perfect, "press");
assert.ok(target.weak && !perfect.focus);
for (const well of game(fresh(), 22).wells) {
  const [field] = dummy();
  field.p.x = well.x;
  field.p.z = well.z;
  field.team[0].hp = 20;
  step(field);
  assert.ok(field.wells[well.type].cd > 23);
  assert.ok(
    [
      field.charge === 55,
      field.haste === 8,
      field.team[0].hp > 20,
      field.guard === 6,
    ][well.type],
  );
}
const [travel] = dummy();
for (let i = 0; i < 330; i++) step(travel, { x: 1 });
assert.equal(travel.p.x, 30);
console.log(
  "Passed: quick / charged / perfect counter, shield break, four wells and map bounds",
);
