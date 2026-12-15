import assert from "node:assert/strict";
import { dist, guide, wrap, fare, met, street } from "../src/taxiSim.js";
const stepSize = 1 / 90;
for (let from = 0; from < 12; from++)
  for (let id = 0; id < 12; id++) {
    let { g, tick } = fare(id, id % 3, 1, id % 4, from);
    for (let j = 0; j < 10000 && !g.out; j++) {
      const p = guide(g),
        a = p[1] || g.goal;
      const angle = Math.atan2(a[0] - g.x, g.z - a[1]);
      let stop =
        dist(g, g.goal) < Math.max(5, (g.v * g.v) / (g.rain ? 40 : 51) + 2);
      let turn = Math.abs(wrap(angle - g.yaw)) > 0.48;
      tick(1 / 90, {
        aim: angle,
        gas: !stop && !turn,
        brake: stop || (turn && g.v > 4),
        turn: 0,
      });
    }
    assert(g.ok);
    assert(g.pay > 0);
    assert(street(g.x, g.z));
    assert(dist(g, g.goal) < 7.6);
  }
console.log("12 origins x 12 passenger jobs reached a full stop");
const quiet = fare(2);
assert(met(quiet.g));
quiet.horn();
assert(!met(quiet.g));
const singer = fare(8);
for (let i = 0; i < 3; i++) {
  singer.g.t = i / singer.g.tempo;
  singer.horn();
}
assert(met(singer.g));
const empty = { gas: false, aim: null, brake: true, turn: 0 };
const reverse = fare(1);
for (let i = 0; i < 60; i++) reverse.tick(stepSize, empty);
assert(reverse.g.v < 0);
const fail = fare(3);
fail.g.time = 0.001;
fail.tick(stepSize, empty);
assert.equal(fail.g.out, "订单超时");
const awake = fare(2);
for (let i = 0; i < 5; i++) awake.horn();
awake.tick(stepSize, empty);
assert.equal(awake.g.out, "乘客要求下车");
console.log("Passenger preferences, reversing, anger and timeout verified");
