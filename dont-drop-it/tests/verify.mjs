import assert from "node:assert/strict";
import { delivery, orders } from "../src/cargoSim.js";
function driveParcel(n, v) {
  let { g, tick } = delivery(n);
  for (let i = 0; i < 16000 && !g.out; i++) tick(g.v < v, false);
  return g;
}
for (let n = 0; n < orders.length; n++) {
  const g = driveParcel(n, 9.4);
  assert(g.stars > 0, orders[n][0] + " " + g.out);
  assert(g.pay > 0);
}
assert.equal(driveParcel(0, 18).stars, 0);
let wait = delivery();
wait.g.time = 0.001;
wait.tick(false, false);
assert.equal(wait.g.out, "配送超时");
console.log("14 cargo orders passed, overspeed loss and timeout verified");
