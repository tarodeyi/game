import assert from "node:assert/strict";
import {
  generateRoad,
  path,
  depth,
  height,
  yaw,
  slope,
  bend,
} from "../src/course.js";

let seed = 417;
const originalRandom = Math.random;
try {
  Math.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const tracks = new Set();
  for (let n = 0; n < 20; n++) {
    generateRoad();
    let turns = 0,
      peak = 0;
    for (let s = 0; s <= 2300; s++) {
      assert.ok(
        [path, depth, height, yaw, slope, bend].every((f) =>
          Number.isFinite(f(s)),
        ),
      );
      if (s > 0)
        assert.ok(
          Math.abs(
            Math.hypot(path(s) - path(s - 1), depth(s) - depth(s - 1)) - 1,
          ) < 1e-6,
        );
      if (Math.abs(yaw(s)) > 0.3) turns++;
      peak = Math.max(peak, height(s));
    }
    assert.ok(turns > 100 && peak > 4);
    assert.equal(yaw(2300), 0);
    tracks.add(path(960));
  }
  assert.equal(tracks.size, 20);
} finally {
  Math.random = originalRandom;
}
console.log("20 race courses passed geometry checks.");
await import("./tour.mjs");
