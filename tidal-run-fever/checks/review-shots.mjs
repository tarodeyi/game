import { bundle } from "../build.mjs";
import { createRequire } from "node:module";
import fs from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const debug = `
globalThis.lab={
 enter(){home();t=1.21;draw()},
 start(){start();g=newRun(14332);lag=0;t=0;draw()},
 run(seconds,pilot=false){
 for(let i=0;i<Math.round(seconds*60);i++){
 if(pilot){
 let a=g.objects.filter(o=>!o.done&&o.s>=g.dist-.1&&(g.air?o.type==='star':o.type==='shell'||o.type==='turtle')).sort((a,b)=>a.s-b.s)[0];
 if(a&&a.s-g.dist<g.speed*.66)g.to=a.x/lane;
 }
 frameSkip()
 }
 draw();return this.status()},
 status(){return [mode,g.t,g.shell,g.saved,g.space,g.score,g.ended,g.air,g.stars,engine.info.render.calls]},
 threat(){g.space=7;g.warning=true;draw();hud()},
 locate(s,x=0){this.start();g.dist=s;g.t=s/14;g.stage=Math.floor(s/300);g.zone=g.stage%12;g.loaded=g.stage;g.objects=[];g.to=x;g.x=x*lane;frameSkip();hud();draw();return this.status()},
 boost(){g.heat=100;this.run(1.38,true);return [g.fever,g.dist]}, draw(){draw()},
};
function frameSkip(){
 if(mode==='play'){step(g);feedback();t+=dt;hud();bannerTime-=dt;smallTime-=dt;flash=Math.max(0,flash-dt*1.92);shock=Math.max(0,shock-dt*1.8);comboFX=comboFX.filter(p=>(p.d-=dt)>0);music.update(g)}
 if(mode==='lost'){overTime+=dt;if(overTime>.78)results()}
}`;
const html = await bundle(debug);
const base = ".scratch/review/";
fs.mkdirSync(base, { recursive: true });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
const errors = [];
const watch = (p) => {
  p.on("pageerror", (e) => {
    console.log(e.stack.slice(0, 500));
    errors.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      console.log(m.text().slice(0, 700));
      errors.push(m.text().slice(0, 500));
    }
  });
};
const url = pathToFileURL(resolve("docs/index.html")).href;
try {
  const page = await browser.newPage({
    viewport: { width: 400, height: 720 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(5000);
  watch(page);
  await page.route("**/index.html", (r) =>
    r.fulfill({ body: html, contentType: "text/html" }),
  );
  await page.goto(url);
  await page.tap("#start");
  await page.evaluate(() => lab.enter());
  const snap = async (k) => {
    await page.waitForTimeout(200);
    await page.screenshot({ path: base + k + ".png" });
  };
  for (const [width, height] of [
    [360, 520],
    [400, 580],
    [375, 812],
    [400, 720],
  ]) {
    const k = width + "-" + height;
    await page.setViewportSize({ width, height });
    await page.evaluate(() => {
      dispatchEvent(new Event("resize"));
      lab.enter();
    });
    await snap("01-home-" + k);
    await page.evaluate(() => {
      lab.start();
      lab.run(1.3, true);
    });
    await snap("02-run-" + k);
    const flight = await page.evaluate(() => lab.run(5.4, true));
    assert(flight[7] > 0);
    await snap("03-flight-" + k);
    await page.evaluate(() => lab.locate(3061));
    await snap("04-wide-" + k);
  }
  for (let [name, pos] of Object.entries({
    fish: 136,
    shark: 188,
    whale: 235,
    cruise: 558,
    tunnel: 1080,
    turtle: 1529,
    ice: 1758,
    fire: 2300,
    storm: 2474,
    spin: 2800,
    arms: 2953,
    pod: 3271,
    kraken: 3536,
    extreme: 3798,
  })) {
    await page.evaluate((s) => lab.locate(s), pos);
    await snap("set-" + name);
  }
  await page.evaluate(() => lab.locate(355));
  const boost = await page.evaluate(() => lab.boost());
  assert(boost[0] > 0);
  await snap("set-fever");
  await page.evaluate(() => lab.enter());
  await snap("new-home");
  for (let i = 0; i < 12; i++) {
    console.log(i, await page.evaluate((i) => lab.locate(300 * i + 61), i));
    await snap("zone-" + i);
  }
  for (let i = 0; i < 4; i++) {
    await page.evaluate((i) => lab.locate(i * 900 + 842), i);
    await snap("event-" + i);
  }
  await page.evaluate(() => lab.locate(275));
  await snap("gate");
  await page.evaluate(() => {
    lab.start();
    lab.run(6.6, true);
  });
  await snap("air");
  await page.evaluate(() => {
    lab.start();
    lab.run(95, false);
  });
  await snap("06-result");
  await page.tap("#primary");
  assert(await page.evaluate(() => lab.status()[0] === "play"));
  await page.evaluate(() => lab.enter());
  await page.tap("#atlas");
  await snap("09-book");
  assert.deepEqual(errors, []);
  console.log(
    "Passed all 12 areas, event previews, Fever, 4 viewports, flight, atlas and retry",
  );
} finally {
  await browser.close();
}
