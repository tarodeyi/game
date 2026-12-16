import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const b = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 400, height: 580 } });
  p.on("pageerror", (e) => console.log("Page error", e));
  await p.goto(pathToFileURL(resolve("docs/index.html")).href);
  await p.locator("#one").click();
  const result = await p.evaluate(async () => {
    let swapped = false,
      back = false,
      hp,
      prev;
    const key = (k) =>
      window.dispatchEvent(
        new KeyboardEvent("keydown", { key: k, bubbles: true }),
      );
    return new Promise((resolve) => {
      function frame() {
        const d = parseInt(document.querySelector(".bar span").textContent);
        const hpNow = document.querySelectorAll(".hp i:not(.gone)").length;
        if (!swapped && d >= 30) {
          key("ArrowRight");
          swapped = true;
        }
        if (!back && d >= 85) {
          hp = hpNow;
          prev = d;
          key("ArrowLeft");
          back = true;
        }
        const message = document.querySelector(".notice").textContent;
        if (
          d >= 100 &&
          ((message.includes("椰果") && message.includes("−1")) || d >= 119)
        ) {
          resolve({ prev, hp, after: hpNow, message, d });
          return;
        }
        requestAnimationFrame(frame);
      }
      frame();
      setTimeout(() => resolve({ timeout: true }), 35000);
    });
  });
  console.log(result);
  await p.screenshot({ path: ".scratch/review/08-offline-hit.png" });
  assert.equal(result.after, result.hp - 1);
  assert.match(result.message, /椰果.*耐久/);
} finally {
  await b.close();
}
