import assert from "node:assert/strict";
import {
  themes,
  tracks,
  nearest,
  contact,
  layout,
  pose,
  prize,
  hazard,
} from "../src/tour.js";
import { objectModel } from "../src/models.js";
import { scenery, generateRoad, disposeObject } from "../src/art.js";
import { Scene } from "three";
let seed = 172;
Math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
assert.equal(themes.length, 12);
assert.equal(tracks.length, 8);
tracks.forEach((x, i) => assert.equal(nearest(x), i));
for (const n of [8, 12, 20]) {
  for (let i = 1; i <= n; i++) {
    assert.ok(Number.isSafeInteger(prize(i, n)) && prize(i, n) > 0);
    if (i > 1) assert.ok(prize(i, n) < prize(i - 1, n));
  }
}
const names = new Set();
for (let t = 0; t < 12; t++) {
  const dims = [];
  for (let k = 0; k < 4; k++) {
    const model = objectModel(t, k);
    const box = model.userData;
    dims.push(box);
    assert.ok(box.w > 0 && box.w < 1.85 && box.d > 0 && box.h > 0);
    const e = { ...hazard(t, k, 4, 40), ...box };
    names.add(e.name);
    const at = { solid: true, x: tracks[4], y: 0 };
    const r = { s: 43, prevS: 36, x: at.x, prevX: at.x, lift: 0 };
    assert.ok(contact(r, e, at));
    assert.ok(
      contact({ ...r, x: at.x + e.w + 1, prevX: at.x + e.w + 1 }, e, at),
    );
    assert.ok(!contact({ ...r, lift: e.h + 0.01 }, e, at));
    assert.ok(!contact(r, e, { ...at, solid: false }));
    assert.ok(!contact(r, { ...e, broken: true }, at));
    assert.ok(!contact(r, e, { ...at, x: tracks[5] }));
    assert.ok(!contact({ ...r, s: 31, prevS: 28 }, e, at));
    disposeObject(model);
  }
  for (let j = 0; j < 100; j++) {
    const { rows, ramps } = layout(t);
    assert.equal(ramps.length, 5);
    const used = new Set();
    for (const [i, row] of rows.entries()) {
      assert.ok(row.s <= 2120);
      if (i) {
        assert.ok(row.s - rows[i - 1].s >= 74);
        assert.ok(Math.abs(row.gap - rows[i - 1].gap) <= 2);
      }
      assert.equal(
        new Set(row.blocks.map((b) => b.lane)).size,
        row.blocks.length,
      );
      for (const e of row.blocks) {
        used.add(e.type);
        for (let step = 0; step < 18; step++) {
          const p = pose(e, step * 0.17);
          for (const l of [row.gap, row.gap + 1])
            assert.ok(Math.abs(tracks[l] - p.x) > dims[e.type].w + 1.04);
        }
      }
    }
    assert.equal(used.size, 4);
  }
  if (process.env.CHECK_SCENERY) {
    generateRoad();
    const world = new Scene(),
      view = scenery(world, t);
    for (let d = 0; d <= 2300; d += 50) {
      view.update(d);
      assert.ok(view.scene.children.length <= 15);
    }
    disposeObject(view.scene);
    assert.equal(world.children.length, 0);
  }
}
assert.equal(names.size, 48);
console.log(
  "12 themes, 48 model bounds, 1200 layouts and 8/12/20-car prize tables passed.",
);
