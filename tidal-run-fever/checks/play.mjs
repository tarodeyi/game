import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
const errors = [];
const url = pathToFileURL(resolve(process.argv[2] || "docs/index.html")).href;
try {
  const page = await browser.newPage({
    viewport: { width: 400, height: 580 },
    hasTouch: true,
    isMobile: true,
  });
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.stack.slice(0, 600));
  });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 500));
  });
  await page.addInitScript(() => {
    const original = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest instanceof AudioDestinationNode) {
        let a = this.context.createAnalyser();
        original.call(this, a);
        window.level = () => {
          let d = new Float32Array(a.fftSize);
          a.getFloatTimeDomainData(d);
          return Math.max(...d.map(Math.abs));
        };
      }
      return original.call(this, dest, ...args);
    };
  });
  await page.goto(url);
  page.setDefaultTimeout(18000);
  const tap = (id) => page.tap("#" + id);
  await tap("next");
  assert.match(await page.textContent("#board"), /Orca/);
  await tap("prev");
  await tap("help");
  assert(await page.isVisible("#copy"));
  await tap("primary");
  await page.waitForFunction(
    () =>
      window.level?.() > 0.001 &&
      parseFloat(document.querySelector("#timer").textContent) > 0.2,
  );
  console.log("Web Audio active", await page.evaluate(() => window.level()));
  await page.touchscreen.tap(62, 345);
  await tap("jump");
  await page.keyboard.press("ArrowRight");
  await tap("pause");
  const time = await page.textContent("#timer");
  await page.waitForTimeout(330);
  assert.equal(time, await page.textContent("#timer"));
  await tap("secondary");
  await tap("primary");
  await tap("mute");
  await page.waitForTimeout(440);
  assert(await page.evaluate(() => window.level() < 0.0006));
  await tap("mute");
  await page.waitForFunction(() => window.level() > 0.001);
  await page.keyboard.press("Escape");
  await tap("tertiary");
  assert(await page.isVisible("#start"));
  assert(await page.isHidden("#veil"));
  await page.reload();
  assert(
    (await page.evaluate(() => JSON.parse(localStorage["tidal-run.surf.v1"])))
      .low,
  );
  await tap("start");
  await page.waitForFunction(
    () => parseFloat(document.querySelector("#timer").textContent) > 0.4,
  );
  await tap("pause");
  assert.equal(await page.textContent("#secondary"), "Effects · Low");
  await tap("primary");
  assert.deepEqual(errors, []);
  console.log(
    "Unmodified release passed touch, keyboard, jump, mute, audio output, help, pause, quality, quit, local persistence and restart checks",
  );
} finally {
  await browser.close();
}
