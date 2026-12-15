import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const layout = fs.readFileSync("src/layout.html", "utf8");
const start = layout.indexOf("pi = Math.PI"),
  end = layout.indexOf("function rect(", start);
assert.ok(start > 0 && end > start);
const math = "const " + layout.slice(start, end);
const road = fs.readFileSync("src/road.js", "utf8");
vm.runInNewContext(math + "\n" + road + "\n(" + check.toString() + ")()", {
  assert,
});
function check() {
  assert.equal(maps.length, 3);
  for (zone = 0; zone < maps.length; zone++) {
    build();
    assert.equal(trucks.length, 4);
    assert.equal(legs.length, 4);
    assert.equal(things.filter((x) => x.type === "crew").length, 4);
    assert.ok(things.filter((x) => x.type === "crate").length >= 6);
    for (let y = 0; y <= finish; y += 5) {
      const r = road(y);
      assert.ok(Number.isFinite(r.x + r.b + r.w + r.v));
      assert.equal(route(r.x, y), r.x);
    }
    for (let j = 0; j < 4; j++) {
      const r = road(j * stage + 1420);
      assert.ok(Math.abs(r.b - r.x) > 200);
    }
    const sample = JSON.stringify(things);
    build();
    assert.equal(JSON.stringify(things), sample);
  }
}
console.log("3 rally zones passed fork and spawn checks.");
