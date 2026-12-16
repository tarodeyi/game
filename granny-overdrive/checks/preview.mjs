import { bundle } from "../build.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
const html = await bundle(`
window.lab={home(){home();time=1.09;draw()},run(n){for(let i=0;i<n;i++){if(mode==="launch"&&i%11===0)pump(g);advance(dt)}draw();return [mode,g.t,g.place,g.s]},locate(s,v=46,hot=false){
 g=race();mode="race";g.s=s;g.v=v;g.t=s/52;g.zone=[0,.10,.25,.40,.55,.70,.80,.90].filter(b=>b<=s/length).length-1;
 g.heat=62;g.rush=hot?4.2:0;g.cars.forEach((c,i)=>{c.s=s+[21,32,39,74,64,57,85][i];c.x=[-2.65,2.65,0,-2.65,0,2.65,2.65][i]});g.place=8;msg=0;quote=0;hud();draw()
 },drive(rush){
 for(let i=0;i<11200&&mode==='race';i++){
 const o=g.items.find(o=>!o.done&&o.s>g.s&&["egg","tea","cart","cabbage","bag","dog","umbrella","horn","ramp"].includes(o.k));
 if(i%12===0&&o&&o.s-g.s<g.v*.54&&Math.floor(o.s/90)%4!==1){let dx=Math.sign(o.x-g.to*2.65);if(dx){steer(g,dx);release(g)}}
 advance(dt);
 if(rush&&g.rush>3&&g.rush<4.4)break
 }
 draw();return [mode,g.s,g.rush,g.place,g.t,g.eggs,g.rushes,g.crashes]
 },info(){return [mode,g.to,g.jump,g.drift,g.boost,g.t,scene.renderer.info.render.calls,scene.renderer.info.render.triangles]}}
`);
try {
  const p = await browser.newPage({
    viewport: { width: 400, height: 720 },
    isMobile: true,
    hasTouch: true,
  });
  const err = [];
  p.on("pageerror", (e) => {
    console.log(e.stack.slice(0, 480));
    err.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      console.log(m.text().slice(0, 560));
      err.push(m.text().slice(0, 100));
    }
  });
  const base = ".scratch/review/";
  fs.mkdirSync(base, { recursive: true });
  await p.route("**/index.html", (r) =>
    r.fulfill({ body: html, contentType: "text/html" }),
  );
  await p.goto(pathToFileURL(resolve("docs/index.html")).href);
  async function snap(name) {
    await p.waitForTimeout(90);
    await p.screenshot({ path: base + name + ".png" });
  }
  await p.evaluate(() => lab.home());
  await snap("home");
  console.log(await p.evaluate(() => lab.info()));
  await p.tap("#start");
  await p.evaluate(() => lab.run(68));
  await snap("launch");
  await p.evaluate(() => lab.run(198));
  await snap("race");
  console.log(await p.evaluate(() => lab.info()));
  await p.tap("#audio");
  let boost = await p.evaluate(() => lab.drive(true));
  console.log("First rush", boost);
  assert(boost[2] > 0);
  await snap("rush");
  let result = await p.evaluate(() => lab.drive(false));
  console.log("Finish", result);
  assert.equal(result[0], "end");
  assert.equal(result[1], 5400);
  await p.evaluate(() => lab.run(144));
  await snap("end");
  await p.evaluate(() => lab.run(230));
  await snap("results");
  assert(await p.isVisible("#primary"));
  await p.tap("#primary");
  assert.equal((await p.evaluate(() => lab.info()))[0], "launch");
  for (let [name, s] of Object.entries({
    park: 701,
    city: 1640,
    market: 2330,
    fast: 3180,
    build: 4050,
    mall: 4668,
    store: 5020,
    finish: 5357,
  })) {
    await p.evaluate((s) => lab.locate(s, s === 3180 ? 87 : 48, s === 3180), s);
    await snap(name);
  }

  for (let [width, height] of [
    [360, 520],
    [400, 580],
    [375, 812],
  ]) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() => {
      dispatchEvent(new Event("resize"));
      lab.home();
    });
    await snap("home" + width);
    await p.tap("#start");
    await p.evaluate(() => lab.locate(308, 43));
    await snap("run" + width);
  }
  assert.deepEqual(err, []);
  console.log("Preview passed");
} finally {
  await browser.close();
}
