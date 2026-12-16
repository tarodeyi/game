// Dev only. Bundle instrumentation in memory, never into docs/index.html.
import { build } from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const dir = ".scratch/review";
fs.mkdirSync(dir, { recursive: true });
const code =
  fs
    .readFileSync("src/race.js", "utf8")
    .replace("requestAnimationFrame(frame);\n", "")
    .replace(/requestAnimationFrame\(frame\);\s*$/, "") +
  `
globalThis.lab={
 camera(){return [...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov]},
 pick(i,n){
   save.field=n; if(mode!=="home")home();
   if(theme!==i){disposeObject(landscape.scene);theme=i;landscape=scenery(scene,i);$("route").textContent=courses[theme]}
   start();this.draw();
 },
 tick(n){for(let i=0;i<n&&mode==="race"&&!paused;i++)step(1/60);this.draw();return this.info()},
 draw(){if(mode==="end")return;if(mode==="race")cars.flat().forEach(g=>g.visible=false);draw(0,performance.now())},
 info(){const r=racers[0];return {mode,t,theme,paused,hp:r?.hp,s:r?.s,lane:r?.lane,rank:r&&position(r),points:save.points,jump:r?.lift,nitro:r?.nitro,drift:r?.swing,field:racers.length,fever:r?.fever,calls:ren.info.render.calls}},
 testDrive(){
  let jumps=0,peak=0;
  for(let n=0;n<11000&&mode==="race";n++){
   const me=racers[0];
   if(n%12===0&&t>0){
    const near=hazards.find(e=>!e.broken&&e.s>me.s&&e.s-me.s<me.speed*.59&&Math.abs(e.at.x-me.x)<e.w+1.1);
    if(near&&!me.flight&&!me.jumpLock){launch(me);jumps++}
    if(activeEvent?.lanes.includes(me.lane)&&!me.turn)move(0,me.lane<4?1:-1);
    if(me.fuel>32)keys.add(" ");else if(me.fuel<3)keys.delete(" ");
   }
   step(1/60);
   peak=Math.max(peak,me.fever);
  }
  return {...this.info(),jumps,peak};
 },
 impacts(){
  const outcomes=[];
  for(const r of [racers[0],racers[1]]){
   const e=hazards[0], hp=r.hp;
   r.s=e.s;r.prevS=r.s-1;r.prevX=r.x=e.at.x;r.lift=0;r.safe=0;r.shield=0;r.nitro=false;
   checkRoad(r);checkRoad(r);outcomes.push(hp-r.hp);
   e.seen.delete(r.i);r.safe=0;r.shield=1;checkRoad(r);outcomes.push(r.shield,hp-r.hp);
   e.seen.delete(r.i);r.safe=0;r.lift=3;checkRoad(r);outcomes.push(hp-r.hp);
  }
  const e=hazards[0];racers[0].nitro=true;racers[0].lift=0;e.seen.clear();checkRoad(racers[0]);
  return [outcomes,e.broken,racers[0].hp];
 },
 testObstacles(){
  const saved=hazards;
  let checked=0;
  for(const e of saved){
    if(e.broken||(checked & (1<<e.type)))continue;
    const test={...e,at:{solid:true,x:tracks[e.lane],y:0},seen:new Set()};
    hazards=[test];
    for(const base of racers.slice(0,2)){
      test.broken=false;
      const r={...base,s:e.s,prevS:e.s-1,x:test.at.x,prevX:test.at.x,lift:0,
        safe:1,shield:0,fever:0,nitro:true,hp:5};
      checkRoad(r);checkRoad(r);
      if(r.hp!==4||!!test.broken!==!!test.light)throw Error(e.name+" damage or smash failed");
    }
    checked|=1<<e.type;
  }
  hazards=saved;
  return checked;
 },
 damageDemo(){
  t=6;
  $("counter").hidden=true;
  const r=racers[0],states=[];
  for(const e of [hazards[0],hazards[1]]){
   Object.assign(r,{x:e.at.x,prevX:e.at.x,lane:e.lane,target:e.lane,s:e.s-1,prevS:e.s-2,shield:0,flight:0,lift:0,nitro:false,fever:0});
   checkRoad(r);checkRoad(r);
   states.push(r.hp);
  }
  this.draw();
  return states;
 },
 scenario(which){
  let r=racers[0];
  if(which==="event"){schedule=[0];step(1/60);this.tick(70)}
  if(which==="fever"){skill(r,100,"");this.tick(18)}
  if(which==="gate"){r.s=gateset[0].s-24;this.tick(1)}
  if(which==="block"){let e=hazards.find(e=>e.s>240);r.s=e.s-16;r.lane=r.target=e.lane;r.x=tracks[r.lane];this.tick(1)}
  this.draw();
 },
};lab.draw();`;
const js = (
  await build({
    stdin: { contents: code, resolveDir: resolve("src") },
    bundle: true,
    write: false,
  })
).outputFiles[0].text;
const html = fs
  .readFileSync("docs/index.html", "utf8")
  .replace(/<script>[\s\S]*?<\/script>/, () => "<script>" + js + "</script>");
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 400, height: 580 } });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("PAGE ERROR", e.message);
  });
  const shot = async (name) => {
    await page.evaluate(() => lab.draw());
    await page.screenshot({ path: dir + "/" + name + ".png", timeout: 20000 });
  };
  await page.route("**/index.html", (r) =>
    r.fulfill({ contentType: "text/html", body: html }),
  );
  await page.addInitScript(() => {
    let seed = 20261215;
    Math.random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  });
  await page.goto(pathToFileURL(resolve("docs/index.html")).href);
  await page.evaluate(() => document.fonts.ready);
  await shot("01-enter");
  const initial = await page.evaluate(() => lab.camera());
  for (let i = 0; i < 10; i++) {
    await page.waitForTimeout(505);
    assert.deepEqual(
      await page.evaluate(() => {
        lab.draw();
        return lab.camera();
      }),
      initial,
    );
  }
  console.log(
    "Camera stationary for 5 seconds. Position, orientation and FOV unchanged.",
  );
  await page.evaluate(() => lab.pick(0, 12));
  assert.deepEqual(await page.evaluate(() => lab.impacts()), [
    [1, 0, 1, 1, 1, 0, 1, 1],
    true,
    3,
  ]);
  await page.evaluate(() => {
    document.querySelector("#pause").click();
    document.querySelector("#quit").click();
  });
  const tick = (n) => page.evaluate((n) => lab.tick(n), n);
  const trigger = (selector) => page.locator(selector).click({ timeout: 6000 });
  await trigger("#field");
  await trigger("#one");
  console.log("start", await tick(187));
  await page.keyboard.down("Space");
  await tick(57);
  await shot("08-nitro");
  await page.keyboard.up("Space");
  await page.keyboard.press("ArrowUp");
  console.log("jump", await tick(27));
  await shot("08-jump");
  await tick(104);
  await page.keyboard.press("Shift");
  console.log("drift", await tick(18));
  await shot("08-drift");
  await trigger("#pause");
  await shot("18-pause");
  await trigger("#quit");
  const sizes = [
    [400, 580],
    [360, 520],
    [400, 720],
    [375, 812],
  ];
  await trigger("#shop");
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(110);
    for (let tab = 0; tab < 3; tab++) {
      await trigger('[data-tab="' + tab + '"]');
      await trigger('[data-item="' + (tab ? 2 : 4) + '"]');
      await page.evaluate(() => lab.draw());
      await shot("11-shop-" + width + "-" + height + "-" + tab);
    }
  }
  await trigger('[data-tab="0"]');
  await trigger('[data-item="1"]');
  await trigger("#buy");
  assert.equal((await tick(0)).points, 60);
  await trigger("#back");
  await trigger("#one");
  await tick(258);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(110);
    await tick(1);
    const hits = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          "#tools button,.rank,.bar,.stat,.heat,.panelcar,#drive button",
        ),
      ]
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return (
            r.width &&
            (r.x < 0 ||
              r.right > innerWidth + 0.01 ||
              r.bottom > innerHeight + 0.01 ||
              r.y < 0 ||
              (r.top < 68 && r.right > innerWidth - 200))
          );
        })
        .map((e) => e.id || e.className),
    );
    assert.deepEqual(hits, []);
    await shot("13-race-" + width + "-" + height);
  }
  await page.setViewportSize({ width: 400, height: 580 });
  let results = [];
  for (let i = 0; i < 12; i++) {
    const n = [8, 12, 20][i % 3];
    await page.evaluate(([i, n]) => lab.pick(i, n), [i, n]);
    assert.equal(await page.evaluate(() => lab.testObstacles()), 15);
    await tick(252);
    await shot("05-course-" + String(i + 1).padStart(2, "0"));
    if (i === 0) {
      for (const id of ["gate", "block", "event", "fever"]) {
        await page.evaluate((id) => lab.scenario(id), id);
        await shot("10-" + id);
      }
      await page.evaluate(() => lab.pick(0, 8));
    }
    const res = await page.evaluate(() => lab.testDrive());
    console.log(JSON.stringify(res));
    results.push(res);
    assert.equal(res.mode, "end");
    assert.ok(Number.isSafeInteger(res.points));
    assert.ok(res.rank >= 1 && res.rank <= n);
    if (i === 2) await shot("19-results");
  }
  await trigger("#retry");
  assert.equal((await tick(1)).mode, "race");
  assert.deepEqual(await page.evaluate(() => lab.damageDemo()), [4, 3]);
  await shot("08-durability");
  console.log(
    "All 48 obstacle types damaged player and AI once, including under car protection.",
  );
  fs.writeFileSync(dir + "/metrics.json", JSON.stringify(results, null, 2));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
