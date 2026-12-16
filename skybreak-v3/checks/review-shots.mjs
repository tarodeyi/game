import { build } from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const dir = ".scratch/review";
fs.mkdirSync(dir, { recursive: true });
const read = (f) => fs.readFileSync("src/" + f, "utf8");
const code =
  read("main.js").replaceAll("requestAnimationFrame(frame);", "") +
  `
globalThis.lab={
 pick(id,view,rule=0){data.view=view;viewLabel();mode="home";layout(true);code=51668;data.rule=rule;choose(id);draw()},
 draw(){draw()},
 run(n){startIn=-1; for(let i=0;i<n&&!g.finished;i++){let p=g.p,o=g.r.gates[p.i].opts[0];p.tx=o.x;p.ty=o.y; tick(g,{boost:o.type!=="thermal",use:p.itemAge>1});if(i>n-45)for(let e of g.events)flashEvent(e);clock+=DT;}hud();draw();return [g.p.i,g.p.rank,g.p.score,g.p.trapHits]},
 trap(){const p=g.p;g.zones.push({s:p.s+42,x:p.x+3,y:p.y-1,owner:3,i:10,life:4,armedAt:0});hud();draw()},
 end(){this.run(11000);finish()},
 view(i){data.view=i;viewLabel();cam.fov=[58,67,80][i];hud();draw()},
 action(){frame(last+34);return [g.p.item,g.p.used,g.zones.filter(z=>z.owner===0&&z.i>=10).length]},
 status(){return [mode,g.p.item,g.p.used,g.p.score,g.p.i,g.p.hp]},
};`;
const js = (
  await build({
    stdin: { contents: code, resolveDir: resolve("src") },
    bundle: true,
    write: false,
  })
).outputFiles[0].text;
const html = read("index.html")
  .replace("/*JS*/", () => js.replaceAll("</script", "<\\/script"))
  .replace("/*CSS*/", () =>
    read("style.css").replace(
      "FONT_DATA",
      fs.readFileSync("src/title.otf").toString("base64"),
    ),
  );
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
const errs = [];
const track = (p) => {
  p.on("pageerror", (e) => {
    errs.push(e.message);
    console.log(e.stack?.slice(0, 400));
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      console.log(m.text().slice(0, 200));
      errs.push(m.text().slice(0, 200));
    }
  });
};
try {
  const page = await browser.newPage({
    viewport: { width: 400, height: 720 },
    hasTouch: true,
    isMobile: true,
  });
  track(page);
  await page.route("**/index.html", (r) =>
    r.fulfill({ contentType: "text/html", body: html }),
  );
  const url = pathToFileURL(resolve("docs/index.html")).href;
  await page.goto(url);
  page.setDefaultTimeout(4500);
  const capture = async (k) => {
    await page.waitForTimeout(230);
    await page.screenshot({ path: dir + "/" + k + ".png" });
  };
  for (let [width, height] of [
    [400, 720],
    [360, 520],
    [400, 580],
    [375, 812],
  ]) {
    const key = width + "-" + height;
    await page.setViewportSize({ width, height });
    await page.evaluate(() => lab.pick(4, 0));
    await capture("home-" + key);
    await page.tap("#start");
    console.log(key, await page.evaluate(() => lab.run(108)));
    await page.evaluate(() => lab.view(0));
    await capture("chase-" + key);
    await page.evaluate(() => lab.view(2));
    await capture("cockpit-" + key);
    if (height === 720) {
      await page.evaluate(() => lab.trap());
      await capture("danger");
      await page.tap("#use");
      assert.deepEqual(await page.evaluate(() => lab.action()), [-1, 1, 1]);
      await capture("deployed");
      await page.tap("#pause");
      await capture("pause");
      await page.tap("#b0");
      await page.evaluate(() => lab.end());
      await capture("result");
      await page.tap("#b0");
      assert.deepEqual(await page.evaluate(() => lab.status()), [
        "race",
        -1,
        0,
        0,
        0,
        100,
      ]);
    }
  }
  for (let i = 0; i < 8; i++) {
    await page.evaluate((i) => {
      lab.pick(i, i % 3, i % 3);
      document.querySelector("#start").click();
      lab.run(322);
      lab.view(i % 3);
    }, i);
    await capture("course-" + i);
  }
  await page.setViewportSize({ width: 400, height: 720 });
  await page.evaluate(() => {
    lab.pick(0, 2);
    document.querySelector("#start").click();
    lab.run(85);
    lab.view(2);
  });
  await capture("pickup");
  await page.close();
  const pub = await browser.newPage({
    viewport: { width: 400, height: 720 },
    hasTouch: true,
    isMobile: true,
  });
  track(pub);
  await pub.addInitScript(() => {
    const original = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (node, ...args) {
      if (node instanceof AudioDestinationNode) {
        const a = this.context.createAnalyser();
        original.call(this, a);
        window.level = () => {
          const d = new Float32Array(a.fftSize);
          a.getFloatTimeDomainData(d);
          return Math.max(...d.map(Math.abs));
        };
      }
      return original.call(this, node, ...args);
    };
  });
  await pub.goto(url);
  assert.equal(await pub.textContent("#camera"), "Cockpit");
  await pub.tap("#camera");
  await pub.tap("#start");
  await pub.waitForFunction(
    () => document.querySelector("#timer").textContent > "00:00.00",
    null,
    { timeout: 20000 },
  );
  await pub.waitForFunction(() => window.level?.() > 0.001);
  await pub.tap("#music");
  await pub.waitForTimeout(460);
  assert((await pub.evaluate(() => window.level())) < 0.0005);
  await pub.tap("#music");
  await pub.keyboard.press("c");
  await pub.tap("#pause");
  await pub.tap("#b2");
  await pub.tap("#b0");
  await pub.tap("#pause");
  await pub.tap("#b1");
  await pub.tap("#pause");
  await pub.tap("#b4");
  assert(await pub.isVisible("#home"));
  await pub.tap("#help");
  await pub.tap("#b1");
  assert((await pub.textContent("article")).includes("Snare"));
  await pub.tap("#b0");
  await pub.tap("#b2");
  await pub.tap("#stats");
  await pub.tap("#map7");
  assert.equal(await pub.textContent("#courseName"), "ORBIT NINE");
  await pub.reload();
  assert.equal(await pub.textContent("#courseName"), "ORBIT NINE");
  assert.equal(errs.length, 0);
  console.log("Release controls, views, pause, effects, retry and hangar OK");
} finally {
  await browser.close();
}
