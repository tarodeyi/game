import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const b = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 400, height: 580 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(24000);
  const err = [];
  p.on("pageerror", (e) => {
    console.log(e.stack.slice(0, 500));
    err.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") err.push(m.text().slice(0, 255));
  });
  await p.addInitScript(() => {
    let decode = AudioContext.prototype.decodeAudioData;
    window.samples = 0;
    AudioContext.prototype.decodeAudioData = function (...a) {
      return decode.call(this, ...a).then((buf) => {
        window.samples++;
        return buf;
      });
    };
    const conn = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...rest) {
      if (to instanceof AudioDestinationNode) {
        let analyser = this.context.createAnalyser();
        conn.call(this, analyser);
        window.level = () => {
          let buf = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(buf);
          return Math.max(...buf.map(Math.abs));
        };
      }
      return conn.call(this, to, ...rest);
    };
  });
  await p.goto(
    pathToFileURL(resolve(process.argv[2] || "docs/index.html")).href,
  );
  const tap = (id) => p.tap("#" + id);
  await tap("help");
  assert(await p.isVisible("#body"));
  await tap("primary");
  await p.waitForFunction(
    () => window.samples === 15 && window.level?.() > 0.001,
  );
  console.log(
    "Decoded all voice samples, music output",
    await p.evaluate(() => level()),
  );
  await p.touchscreen.tap(181, 312);
  await p.waitForFunction(
    () => Number(document.getElementById("kmh").textContent) > 50,
  );
  await p.touchscreen.tap(316, 255);
  await p.keyboard.down("ArrowLeft");
  await p.waitForFunction(() =>
    document.getElementById("drifting").textContent.includes("RELEASE"),
  );
  await p.keyboard.up("ArrowLeft");
  await p.keyboard.press("Space");
  await tap("pause");
  let speed = await p.textContent("#kmh");
  await p.waitForTimeout(275);
  assert.equal(await p.textContent("#kmh"), speed);
  await tap("second");
  assert.equal(await p.textContent("#second"), "FX · Low");
  await tap("primary");
  await tap("audio");
  await p.waitForTimeout(500);
  assert(await p.evaluate(() => level() < 0.0006));
  await tap("audio");
  await p.waitForFunction(() => level() > 0.001);
  await p.keyboard.press("Escape");
  await tap("third");
  assert(await p.isVisible("#start"));
  await p.reload();
  assert(
    await p.evaluate(() => JSON.parse(localStorage["granny-overdrive.1"]).low),
  );
  await tap("start");
  await tap("pause");
  await tap("primary");
  assert.deepEqual(err, []);
  console.log(
    "Release passed help, touch, keyboard, drift, pause, settings, mute, reload and restart",
  );
} finally {
  await b.close();
}
