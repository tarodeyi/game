import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const dir = ".scratch/review";
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 400, height: 580 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  const start = Date.now();
  await p.goto(pathToFileURL(resolve("docs/index.html")).href);
  const log = (...x) =>
    console.log(Math.round((Date.now() - start) / 100) / 10, ...x);
  const tap = (s) => p.locator(s).tap({ timeout: 10000 });
  await p.locator("#balance").waitFor({ state: "visible" });
  log("home", await p.locator("#balance").textContent());
  await p.waitForTimeout(5100);
  await tap("#shop");
  await tap('[data-item="1"]');
  await tap("#buy");
  log("paint purchased", await p.locator("#buy").textContent());
  await tap("#back");
  await p.reload();
  assert.equal(await p.locator("#balance").textContent(), "60 积分");
  await tap("#field");
  await tap("#one");
  await p.waitForFunction(
    () => document.querySelector("#counter").hidden,
    null,
    { timeout: 45000 },
  );
  await p.keyboard.down("Space");
  await p.waitForTimeout(700);
  await tap("#right");
  await tap("#jump");
  await p.screenshot({ path: dir + "/08-live.png" });
  await p.keyboard.up("Space");
  await tap("#pause");
  log("pause", await p.locator(".bar span").textContent());
  await tap("#go");
  await tap("#drift");
  let prev = -1,
    last = -1;
  while (!(await p.locator("#garageLink").isVisible())) {
    const v = await p.locator(".bar span").textContent();
    const d = parseInt(v);
    if (Math.floor(d / 400) !== prev) {
      prev = Math.floor(d / 400);
      log(v);
    }
    if (await p.locator("#jump.hinted:not(:disabled)").count())
      await p.keyboard.press("ArrowUp");
    if (d - last > 210) {
      last = d;
      await p.keyboard.down("Space");
    }
    if (d - last > 105) await p.keyboard.up("Space");
    if (Date.now() - start > 290000) throw Error("race timed out");
    await p.waitForTimeout(180);
  }
  log(
    "result",
    await p.locator("#panel h2").textContent(),
    await p.locator(".reward").textContent(),
  );
  await p.screenshot({ path: dir + "/19-live.png" });
  await tap("#retry");
  await p.locator("#counter").waitFor({ state: "visible" });
  await tap("#pause");
  await tap("#quit");
  log("back", await p.locator("#balance").textContent());
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
