import { titles as encounters } from "./encounters.js";
import { spectacle } from "./spectacle.js";
import { zones, extent, bend, bank, heightAt, specials } from "./course.js";
import { hazard } from "./land.js";
import * as T from "three";
import {
  newRun,
  step,
  dt,
  move,
  leap,
  lane,
  clamp,
  boards,
  low,
  width,
} from "./run.js";
import { dolphin, object, group, ball, ring, PI, tau } from "./models.js";
import { rider, pose } from "./lifeguard.js";
import { environment } from "./ocean.js";
import * as music from "./audio.js";

const $ = (id) => document.getElementById(id),
  text = (id, str) => {
    if ($(id).textContent !== String(str)) $(id).textContent = str;
  },
  show = (id, on) => ($(id).hidden = !on),
  click = (id, f) => ($(id).onclick = f);
const storeKey = "tidal-run.surf.v1";
let save = { far: 0, seen: 1, best: 0, board: 0, muted: false, low: false };
try {
  Object.assign(save, JSON.parse(localStorage.getItem(storeKey)) || {});
} catch {}
function persist() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(save));
  } catch {}
}
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(55, 1, 0.15, 188);
let engine;
try {
  engine = new T.WebGLRenderer({
    canvas: $("ocean"),
    powerPreference: "high-performance",
    alpha: false,
    antialias: true,
  });
} catch {
  document.body.innerHTML =
    "Tidal Run needs WebGL 2. Open it in a modern browser.";
  throw Error("WebGL unavailable");
}
const ctx = $("sparks").getContext("2d");
scene.add(new T.HemisphereLight(0xfff9ed, 0x9ad7ff, 1.72));
const sun = new T.DirectionalLight(0xffedcb, 2.39);
sun.position.set(-5, 9, 6);
scene.add(sun);
const rim = new T.DirectionalLight(0xb4f5ff, 1.07);
rim.position.set(4, 4, -8);
scene.add(rim);
const fxScene = spectacle(scene);
const world = environment(scene),
  hero = rider(),
  buddy = dolphin();
scene.add(hero, buddy);
const dome = new T.Mesh(
  new T.SphereGeometry(1.58, 24, 18),
  new T.MeshStandardMaterial({
    color: 0x6dfff1,
    transparent: true,
    opacity: 0.17,
    roughness: 0.15,
    depthWrite: false,
  }),
);
scene.add(dome);
const bubbleRing = ring(
  dome,
  new T.MeshBasicMaterial({
    color: 0x73fffc,
    transparent: true,
    opacity: 0.78,
  }),
  0,
  0,
  0,
  1.57,
  0.019,
);
bubbleRing.rotation.x = 0.47;
const dropShadow = ball(
  scene,
  new T.MeshBasicMaterial({
    color: 0x003a62,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  }),
  0,
  0.098,
  0,
  0.773,
  0.012,
  1.69,
);
const foam = new T.InstancedMesh(
  new T.SphereGeometry(1, 7, 5),
  new T.MeshBasicMaterial({ color: 0xc4ffff }),
  134,
);
foam.frustumCulled = false;
scene.add(foam);
const fo = new T.Object3D(),
  models = {},
  free = {},
  active = new Map();
for (let k of [
  ...specials,
  "whale",
  "log",
  "shark",
  "shell",
  "star",
  "whirl",
  "rock",
  "arm",
  "crate",
  "turtle",
]) {
  models[k] = specials.includes(k) ? hazard(k) : object(k);
  free[k] = [];
}
function releaseAll() {
  for (const [o, m] of active) {
    m.visible = false;
    free[o.type].push(m);
  }
  active.clear();
}
function addObject(o) {
  let m = free[o.type].pop();
  if (!m) {
    m = models[o.type].clone();
    scene.add(m);
    if (o.hazard) {
      const c = new T.MeshBasicMaterial({
        color: 0xff4836,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      });
      const warn = ring(scene, c, 0, 0, 0, 1.17, 0.049, 5.96);
      warn.rotation.order = "YXZ";
      warn.rotation.x = -PI / 2;
      if (o.wide)
        ball(
          warn,
          new T.MeshBasicMaterial({
            color: 0x071738,
            transparent: true,
            opacity: 0.63,
            depthWrite: false,
          }),
          0,
          0,
          -0.012,
          1.12,
          1.02,
          0.024,
        );
      m.userData.warning = warn;
    }
  }
  m.visible = true;
  active.set(o, m);
  return m;
}
let g = newRun(),
  mode = "home",
  t = 0,
  w,
  h,
  u,
  last = performance.now(),
  lag = 0,
  pressed = null,
  board = save.board,
  bannerTime = 0,
  smallTime = 0,
  flash = 0,
  shock = 0,
  overTime = 0,
  record = false,
  comboFX = [],
  bannerPr = 0,
  heroX = 0;
const pip = $("progress").lastElementChild;
pip.innerHTML = "<i></i>".repeat(8);
function resize() {
  w = innerWidth;
  h = innerHeight;
  u = Math.min(w, h * 0.69) / 400;
  const d = Math.min(
    save.low ? 1 : 2,
    devicePixelRatio,
    Math.sqrt(2000000 / (w * h)),
  );
  engine.setPixelRatio(d);
  engine.setSize(w, h, false);
  ctx.canvas.width = Math.round(w * d);
  ctx.canvas.height = Math.round(h * d);
  ctx.setTransform(d, 0, 0, d, 0, 0);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();
function lookBoard(n) {
  board = (n + boards.length) % boards.length;
  const [name, seconds, paint, trim] = boards[board];
  if (hero.userData.main.userData.painted)
    hero.userData.main.material.dispose();
  hero.userData.main.userData.painted = true;
  hero.userData.main.material = new T.MeshStandardMaterial({
    color: paint,
    roughness: 0.29,
  });
  if (hero.userData.rail.userData.painted)
    hero.userData.rail.material.dispose();
  hero.userData.rail.userData.painted = true;
  hero.userData.rail.material = new T.MeshStandardMaterial({
    color: trim,
    roughness: 0.33,
  });
  text("board", name + (seconds > save.best ? " · " + seconds + "s" : ""));
  if (seconds <= save.best) {
    save.board = board;
    persist();
  }
  text(
    "best",
    save.best
      ? "BEST   " +
          save.best.toFixed(1) +
          "s  ·  " +
          Math.floor(save.far) +
          " m"
      : "HOW LONG CAN YOU LAST?",
  );
}
function clear() {
  pressed = null;
  comboFX = [];
  flash = shock = lag = 0;
  for (const [o, m] of active)
    if (m.userData.warning) m.userData.warning.visible = false;
  releaseAll();
  text("banner", "");
  text("gift", "");
  text("hint", "");
  text("event", "");
  bannerTime = smallTime = 0;
}
function layout(home) {
  show("home", home);
  show("play", !home);
  show("pause", !home);
  show("help", home);
  show("atlas", home);
  show("veil", false);
}
function home() {
  clear();
  mode = "home";
  layout(true);
  g = newRun();
  lookBoard(save.board);
  music.state("quiet");
}
function start() {
  clear();
  g = newRun();
  g.previousFar = save.far;
  g.previousTime = save.best;
  g.reported = false;
  layout(false);
  lookBoard(save.board);
  mode = "play";
  last = performance.now();
  music.unlock(save.muted);
  music.state("chase");
  music.cue("splash");
  hud();
}
function modal(k, title, copy, buttons) {
  text("small", k);
  text("title", title);
  $("copy").innerHTML = copy;
  ["primary", "secondary", "tertiary"].forEach((id, i) => {
    show(id, !!buttons[i]);
    if (buttons[i]) {
      text(id, buttons[i][0]);
      click(id, buttons[i][1]);
    }
  });
  show("veil", true);
}
function atlas() {
  const reached = zones.filter((v, i) => save.seen & (1 << i)).length;
  modal(
    "COURSE LOG   /   " + reached + " OF 12",
    "Your route",
    '<div class="map">' +
      zones
        .map(
          (v, i) =>
            '<div class="' +
            (save.seen & (1 << i) ? "" : "locked") +
            '"><b>' +
            String(i + 1).padStart(2, "0") +
            "   ·   " +
            i * 300 +
            " m</b>" +
            v[0] +
            "</div>",
        )
        .join("") +
      '</div><p class="line">Best · ' +
      save.best.toFixed(1) +
      "s  /  " +
      Math.floor(save.far) +
      " m</p><p>Survive 3,600 m to start an extreme lap.</p>",
    [
      ["RIDE THE TIDE", start],
      ["Beach", home],
    ],
  );
}
click("atlas", atlas);
function help() {
  if (mode !== "home") return;
  modal(
    "FIELD GUIDE",
    "Stay ahead!",
    `<p><strong>Steer</strong> · Swipe or tap left and right. On a keyboard use A / D or ← / →.</p>
 <p><strong>Jump</strong> · Swipe up, tap Jump or press Space to clear crates, logs, sharks and whirlpools. Dodge rocks and tentacles.</p>
 <p><strong>Ride a dolphin</strong> · Collect 8 gold shells. Steer through stars to escape the wave. A green turtle blocks one hit.</p>
 <p><strong>Escape</strong> · Follow the green lane through each danger. A new coast opens every 300 m. Events get closer together.</p><p><strong>Fever</strong> · Chain shells, near misses and clean jumps. For 6 seconds, score double, ride 30% faster and smash light debris.</p>
<p><strong>Beat your best</strong> · Stay ahead as long as you can. New boards unlock at 30, 60 and 100 seconds.</p>`,
    [
      ["LET'S GO", start],
      ["Back", () => show("veil", false)],
    ],
  );
}
function pause() {
  if (mode !== "play" && mode !== "pause") return;
  save.far = Math.max(save.far, g.dist);
  save.best = Math.max(g.t, save.best);
  persist();
  mode = "pause";
  music.state("quiet");
  pressed = null;
  modal(
    "TIDAL RUN",
    "Paused",
    `<p class="line">${g.t.toFixed(1)}s survived · ${Math.ceil(g.space)} m clear</p><p>Collect 8 shells to call a dolphin. Jump low hazards and steer around rocks and tentacles.</p>`,
    [
      ["RESUME", resume],
      [
        "Effects · " + (save.low ? "Low" : "Full"),
        () => {
          save.low = !save.low;
          persist();
          resize();
          pause();
        },
      ],
      ["Quit run", home],
    ],
  );
}
function resume() {
  if (mode !== "pause") return;
  mode = "play";
  last = performance.now();
  show("veil", false);
  music.unlock(save.muted);
  music.state(g.air ? "happy" : "chase");
}
function end() {
  mode = "lost";
  overTime = 0;
  pressed = null;
  music.state("quiet");
  record = g.t > (g.previousTime ?? save.best) || g.dist > (g.previousFar || 0);
  const unlocked = boards
    .filter((b) => b[1] > (g.previousTime ?? save.best) && b[1] <= g.t)
    .map((b) => b[0]);
  save.far = Math.max(g.dist, save.far);
  save.best = Math.max(g.t, save.best);
  persist();
  g.unlocked = unlocked;
  show("play", false);
  show("pause", false);
}
function results() {
  mode = "result";
  let next = boards.find((b) => b[1] > save.best);
  const summary = [
    ["Personal best", save.best.toFixed(1) + "s"],
    ["Distance", Math.floor(g.dist) + " m"],
    ["Farthest", Math.floor(save.far) + " m"],
    ["Zone", zones[g.zone][0]],
    ["Disasters escaped", g.clears],
    ["Score", g.score],
    ["Dolphin rides", g.saved],
    ["Stars / Fever runs", g.stars + " / " + g.fevers],
    ["Clean jumps", g.tricks],
  ];
  modal(
    record ? "NEW PERSONAL BEST" : "THE WAVE CAUGHT YOU",
    g.t.toFixed(1) + "s",
    summary
      .map(
        ([a, b]) =>
          '<div class="row">' + a + "<strong>" + b + "</strong></div>",
      )
      .join("") +
      '<p class="line">' +
      (g.unlocked.length
        ? g.unlocked.join(" + ") + " unlocked!"
        : next
          ? next[0] + " board at " + next[1] + "s"
          : "All boards unlocked") +
      '</p><p class="nextZone">' +
      Math.ceil(300 - (g.dist % 300)) +
      " m to " +
      zones[(g.zone + 1) % 12][0] +
      "</p>",
    [
      ["RIDE AGAIN", start],
      ["Beach", home],
      [
        "Boards",
        () => {
          home();
          lookBoard(save.board + 1);
        },
      ],
    ],
  );
}
function soundIcon() {
  $("mute").classList.toggle("off", !!save.muted);
  $("mute").setAttribute("aria-pressed", String(save.muted));
}
click("mute", () => {
  save.muted = !save.muted;
  music.unlock(save.muted);
  soundIcon();
  persist();
  if (!save.muted) music.cue("shell", 2);
});
click("help", help);
click("start", start);
click("pause", pause);
click("prev", () => lookBoard(board - 1));
click("next", () => lookBoard(board + 1));
$("jump").onpointerdown = (e) => {
  e.preventDefault();
  if (mode === "play") leap(g);
};
$("ocean").onpointerdown = (e) => {
  if (mode !== "play" || pressed) return;
  pressed = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  e.target.setPointerCapture(e.pointerId);
};
$("ocean").onpointermove = (e) => {
  const a = pressed;
  if (!a || a.id !== e.pointerId) return;
  const x = e.clientX - a.x,
    y = e.clientY - a.y;
  if (-y > 29 * u && -y > Math.abs(x)) {
    leap(g);
    a.moved = true;
    a.y = e.clientY;
  } else if (Math.abs(x) > 43 * u) {
    move(g, Math.sign(x));
    a.moved = true;
    a.x = e.clientX;
    a.y = e.clientY;
  }
};
$("ocean").onpointerup = (e) => {
  if (pressed?.id !== e.pointerId) return;
  if (!pressed.moved) move(g, e.clientX < w / 2 ? -1 : 1);
  pressed = null;
};
$("ocean").onpointercancel = () => (pressed = null);
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === "escape" || k === "p") {
    if (mode === "pause") resume();
    else if (mode === "home") show("veil", false);
    else pause();
    return;
  }
  if ([" ", "arrowup", "arrowleft", "arrowright", "enter"].includes(k))
    e.preventDefault();
  if (mode === "home" || mode === "result") {
    if (k === " " || k === "enter") start();
    return;
  }
  if (mode !== "play") return;
  if (k === "a" || k === "arrowleft") move(g, -1);
  if (k === "d" || k === "arrowright") move(g, 1);
  if (k === " " || k === "arrowup" || k === "w") leap(g);
});
addEventListener("blur", () => {
  if (mode === "play") pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "play") pause();
});
addEventListener("contextmenu", (e) => e.preventDefault());
function banner(str, color = "#fff79f", pr = 1, dur = 1.04) {
  if (bannerTime > 0.3 && pr < bannerPr) return;
  text("banner", str);
  $("banner").style.color = color;
  bannerTime = dur;
  bannerPr = pr;
  $("banner").animate(
    [
      { transform: "scale(.7)" },
      { transform: "scale(1.12)" },
      { transform: "scale(1)" },
    ],
    230,
  );
}
function feedback() {
  for (const [k, n, major] of g.events) {
    if (k === "flight") music.state("happy");
    if (k === "land") music.state("chase");
    music.cue(k, n);
    if (k === "shell" || k === "star" || k === "pearl") {
      smallTime = 0.46;
      text(
        "gift",
        "+" +
          (g.fever ? 2 : 1) *
            (k === "pearl"
              ? 60
              : k === "star"
                ? 50
                : 10 + Math.min(20, g.chain - 1) * 2) +
          (k === "star" ? " ★" : ""),
      );
      $("gift").animate(
        [
          { transform: "translateY(0)", opacity: 1 },
          { transform: "translateY(-18px)", opacity: 0 },
        ],
        460,
      );
      if (!save.low)
        for (let i = 0; i < 11; i++)
          comboFX.push({ d: 0.52, r: i * 2.4, size: (i % 3) + 2 });
    }
    if (k === "whale")
      banner(
        n > 0 ? "WHALE!  GO RIGHT ›" : "‹ GO LEFT  WHALE!",
        "#fff2b1",
        4,
        1.52,
      );
    if (k === "zone") {
      const first = !(save.seen & (1 << n));
      save.seen |= 1 << n;
      save.far = Math.max(save.far, g.dist);
      save.best = Math.max(save.best, g.t);
      persist();
      banner(
        g.stage === 12
          ? "EXTREME SURVIVAL"
          : (first ? "NEW · " : "") + zones[n][0].toUpperCase(),
        "#ffec91",
        3,
        1.45,
      );
      smallTime = 1.38;
      text("gift", (g.fever ? "+600" : "+300") + " · +10 m");
    }
    if (k === "warning") banner("FIND THE GAP!", "#ffe291", 3, 0.9);
    if (k === "drop") banner("OUTRUN THE WAVE!", "#fffacd", 2, 1.35);
    if (k === "fish") banner("FLYING FISH!", "#fffacd", 2, 1.45);
    if (k === "good")
      banner(
        n === 8 ? "BOUNCE ON THE SHELL!" : "RIDE WITH THE POD!",
        "#aafff1",
        3,
      );
    if (k === "bounce")
      banner(n > 1 ? "DOUBLE BOUNCE!" : "TURTLE JUMP!", "#aafff1", 3);
    if (k === "fever") {
      shock = 1;
      banner("FEVER!   ×2", "#fff28e", 5, 1.47);
    }
    if (k === "smash") {
      shock = 0.54;
      banner("SMASH! +110", "#fff28e", 2);
      if (!save.low)
        for (let i = 0; i < 19; i++)
          comboFX.push({ d: 0.52, r: i * 2.41, size: 3 + (i % 5) });
    }
    if (k === "escape") {
      shock = 0.56;
      banner(
        (major
          ? "UNBELIEVABLE!"
          : n === 125 || n === 250
            ? "NICE RIDE!"
            : "ESCAPED!") +
          " +" +
          n,
        "#9dffdf",
        4,
        1.01,
      );
    }
    if (k === "close") banner("TOO CLOSE!", "#ffdaab", 5);
    if (k === "comeback") banner("COMEBACK!", "#98ffed", 5);

    if (k === "ramp") banner("BIG AIR! +" + (g.fever ? 170 : 85), "#9affdf", 2);
    if (k === "hit") {
      flash = 1;
      banner(
        n === "whirl" ? "SUCKED IN  −13 m" : "WIPEOUT  −18 m",
        "#ffcabf",
        4,
      );
      if (!save.low) navigator.vibrate?.(32);
    }
    if (k === "danger") banner("WAVE CLOSING!", "#ffdf89", 3);
    if (k === "flight") {
      shock = 1;
      banner(
        n && bannerPr === 4 && bannerTime > 0.9
          ? $("banner").textContent
          : n
            ? "POD RESCUE!"
            : "DOLPHIN RIDE!",
        "#fff89a",
        5,
        1.34,
      );
    }
    if (k === "land") {
      shock = 0.74;
      banner("BACK ON THE BOARD!", "#f5ffff", 2);
    }
    if (k === "block") banner("TURTLE SAVE!", "#73fff0", 3);
    if (k === "turtle") banner("SHIELD ON!", "#89ffde", 2);
    if (k === "trick") banner("PERFECT JUMP! +" + (g.fever ? 140 : 70));
    if (k === "skim") banner("NEAR MISS! +" + (g.fever ? 70 : 35));
    if (k === "end") end();
  }
  g.events.length = 0;
}
function drawLanes() {
  const lanes = $("laneGuide"),
    n = extent(g.dist);
  lanes.hidden = n === 1 && g.waveEvent < 0;
  if (lanes.hidden) return;
  if (lanes.children.length !== n * 2 + 1)
    lanes.innerHTML = "<b></b>".repeat(n * 2 + 1);
  const ahead = g.objects
    .filter(
      (o) =>
        o.s > g.dist + 0.3 && !o.done && (g.air ? o.type === "star" : o.hazard),
    )
    .sort((a, b) => a.s - b.s);
  const nearest = ahead[0];
  for (let i = -n; i <= n; i++) {
    const el = lanes.children[i + n],
      forced = g.waveEvent >= 0;
    const block = forced
      ? !g.encounter.bonus && i !== g.aim
      : !g.air &&
        nearest &&
        nearest.s - g.dist < g.speed * 1.55 &&
        ahead.some(
          (o) => o.s === nearest.s && Math.abs(o.base - i * lane) < width(o),
        );
    const goal = forced
      ? i === g.aim
      : g.air && nearest && nearest.base === i * lane;
    el.className =
      (block ? "blocked" : goal ? "safe" : "") + (i === g.to ? " rider" : "");
  }
}
function hud() {
  text("timer", g.t.toFixed(1) + "s");
  text(
    "place",
    (g.stage >= 12 ? "★ " : String(g.zone + 1).padStart(2, "0") + "  ") +
      zones[g.zone][0].toUpperCase(),
  );
  text(
    "meters",
    Math.floor(g.dist) + " m · " + Math.ceil(300 - (g.dist % 300)) + " m left",
  );
  $("line").firstElementChild.style.width = (g.dist % 300) / 3 + "%";
  const e = g.waveEvent;
  $("heat").classList.toggle("on", g.fever > 0);
  text(
    "heatValue",
    g.fever ? "×2  " + g.fever.toFixed(1) + "s" : "FEVER " + g.heat + "%",
  );
  $("heat").querySelector("span").style.transform =
    "scaleX(" + (g.fever ? g.fever / 6 : g.heat / 100) + ")";
  $("event").classList.toggle("bonus", !!g.encounter?.bonus);
  $("event").classList.toggle("ready", e >= 0 && g.to === g.aim);
  const shift = g.aim - g.to;
  drawLanes();
  text(
    "event",
    e >= 0
      ? encounters[e].toUpperCase() +
          "   " +
          (shift === 0
            ? "· HOLD"
            : shift < 0
              ? "  ‹ LEFT ×" + -shift
              : "  RIGHT ×" + shift + " ›")
      : "",
  );
  if (g.previousFar > 0 && g.dist > g.previousFar && !g.reported) {
    g.reported = true;
    banner("NEW DISTANCE BEST!", "#ffeb78", 2);
    music.cue("zone");
  }
  text("gap", Math.ceil(g.space) + " m");
  $("threat").classList.toggle("red", g.space < 18);
  $("threat").querySelector("i").style.width = (g.space / 65) * 100 + "%";
  $("progress").classList.toggle("sky", g.air > 0);
  text("shells", g.air ? "RIDE  " + g.air.toFixed(1) + "s" : g.shell + " / 8");
  for (let i = 0; i < 8; i++)
    pip.children[i].classList.toggle(
      "lit",
      i < (g.air ? (g.air * 8) / g.airLength : g.shell),
    );
  $("jump").classList.toggle("cool", !!(g.jump || g.air));
  show("jump", !g.air);
  let o = g.objects.find(
    (o) =>
      o.hazard &&
      !o.done &&
      o.s - g.dist > 0 &&
      o.s - g.dist < g.speed * 1.42 &&
      Math.abs(o.x - g.to * lane) < width(o) + 0.1,
  );
  let tip = g.air
    ? g.air < 1
      ? "Landing · shielded"
      : "Follow the stars!"
    : g.t < 1.22
      ? "Tap left or right to steer"
      : o
        ? low.has(o.type)
          ? "Jump or switch lanes!"
          : "Dodge sideways!"
        : g.t < 4
          ? "8 shells call a dolphin"
          : g.shield
            ? "Turtle shield"
            : g.warning
              ? "Find gold shells!"
              : "";
  if (!g.air && !o && g.shell === 8) tip = "Dolphin ready";
  if (g.dist > 121 && g.dist < 157 && !g.air) tip = "Jump for pink pearls!";
  if (!g.air && !o && g.zone === 8)
    tip = g.wind > 0 ? "Crosswind  →" : "←  Crosswind";
  if (!g.air && !o && g.zone === 5) tip = "Ice · Steer early";
  if (!g.air && g.dist % 300 > 256 && g.waveEvent < 0)
    tip = "Next · " + zones[(g.zone + 1) % 12][0];
  if (g.waveEvent >= 0 && g.dist > g.encounter.last + 0.78) {
    text("event", "");
    $("laneGuide").hidden = true;
  }
  if (g.waveEvent >= 0)
    tip =
      g.dist > g.encounter.last + 0.78
        ? ""
        : g.eventMiss
          ? "Stay clear!"
          : g.to === g.aim
            ? "Hold this lane"
            : "Follow the green light";
  text("hint", tip);
  if (bannerTime <= 0) text("banner", "");
  if (smallTime <= 0) text("gift", "");
}
function objects(menu) {
  for (const [o, m] of active)
    if (
      menu ||
      o.s < g.dist - (o.hazard ? 0.88 : 5) ||
      o.broken ||
      (o.done && !o.hazard) ||
      !g.objects.includes(o)
    ) {
      m.visible = false;
      if (m.userData.warning) m.userData.warning.visible = false;
      active.delete(o);
      free[o.type].push(m);
    }
  if (menu) return;
  for (const o of g.objects) {
    const d = o.s - g.dist;
    if (
      d > 53 + Math.min(19, g.speed - 11.6) * 1.2 ||
      d < (o.hazard ? -0.88 : -5) ||
      o.broken ||
      (o.done && !o.hazard)
    )
      continue;
    let m = active.get(o) || addObject(o);
    const a = o.phase + t * 2.8;
    const high = o.type === "star",
      item = o.type === "shell" || high;
    let y = 0.035 + 0.066 * Math.sin(a);
    if (item) y += high ? 4.42 : 0.91;
    if (o.type === "pearl") y += g.air ? 1.31 + g.height : 2.39;
    if (o.type === "pod") y += 0.12;
    if (o.type === "whale") {
      const time = d / g.speed;
      y =
        -1.14 +
        2.21 * clamp(1 - Math.pow((time - 0.03) / 1.02, 2)) +
        0.18 * Math.sin(t * 6);
      if (time > 1.84) y = -4;
    }
    if (o.type === "shark") y += 0.125 + Math.sin(a) * 0.174;
    const lateral = bend(o.s) - bend(g.dist) + o.x,
      level = bank(o.s, o.x);
    y += level + heightAt(o, g.dist);
    m.position.set(lateral, y, -d);
    m.rotation.z = o.type === "arm" ? Math.sin(a) * 0.118 : 0.047 * Math.cos(a);
    m.rotation.y = item
      ? Math.sin(a * 1.19) * 0.63
      : o.type === "whirl"
        ? t * 2.83
        : o.type === "shark"
          ? 0.37 * Math.sin(a)
          : 0.12 * Math.sin(a);
    if (o.type === "whirl") {
      m.scale.setScalar(o.maelstrom ? width(o) / 1.26 : 1);
    }
    if (o.type === "ice") {
      m.scale.y = o.attack === 1 ? 1.74 : 1;
    }
    if (o.type === "shark" && o.attack === 4) {
      m.rotation.y = -o.side * 1.09;
      m.position.y += 0.32 + Math.max(0, 1 - Math.abs(d - 7) / 7) * 0.52;
      m.rotation.z = 0.26 * Math.sin(d * 0.29);
    }
    if (o.wall) {
      m.scale.x = width(o) / 2.65;
      m.rotation.z = 0.043 * Math.sin(t * 3);
      m.rotation.y = o.type === "cyclone" ? t * 2.97 : 0;
      if (o.type === "sweep") {
        m.scale.x *= o.seq === 1 ? -1 : 1;
        m.scale.y = 0.95 + 0.16 * Math.sin(a * 1.5);
        m.position.y -= Math.min(2.85, Math.max(0, (d - 13) * 0.146));
      }
      if (o.type === "beast") {
        m.scale.y = 2.22;
        m.scale.z = 1.5;
      }
      if (o.type === "cyclone") {
        m.scale.z = m.scale.x = Math.min(width(o) / 2.65, 2.97);
        m.scale.y = 1.32;
      } else if (o.type === "ship") m.scale.x *= o.side;
    }
    if (o.type === "twister") m.rotation.y = t * 4;
    if (o.wide) {
      m.rotation.z = clamp(d / g.speed, -1, 1) * 0.33;
      m.rotation.y = 0;
      m.scale.x = o.open > 0 ? 1 : -1;
    }
    if (o.type === "shark")
      m.children.at(-1).rotation.y = Math.sin(t * 8) * 0.33;
    if (o.hazard) {
      let mark = m.userData.warning;
      mark.visible =
        d <
          (o.boss
            ? g.speed * 2.4
            : o.wide
              ? g.speed * 1.88
              : Math.max(26, g.speed * 1.65)) &&
        d > -0.72 &&
        !g.air;
      mark.position.set(
        o.attack === 1 || o.attack === 4 ? lateral - o.x + o.base : lateral,
        0.147 + level,
        -d,
      );
      mark.rotation.y = o.wide || o.boss ? 0 : t * 1.69;
      mark.scale.set(1, 1, 1);
      if (o.boss)
        mark.scale.set(
          width(o) / 1.17,
          o.maelstrom ? width(o) / 1.17 : 1.32,
          1.28,
        );
      if (o.wide) mark.scale.set(2.31, 1.24, 1.8);
      mark.material.opacity = 0.62 + 0.25 * Math.sin(t * 9);
      mark.material.color.set(low.has(o.type) && !o.boss ? 0xff7528 : 0xff1646);
    }
  }
}
const projected = new T.Vector3();
function spray(menu, fly) {
  let n = save.low ? 47 : 134;
  foam.count = n;
  const delay = menu ? 0 : clamp(g.height * 0.58);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1,
      ph = (i * 0.13649 + t * (1.02 + 0.087 * (i % 7))) % 1,
      b = (i * 329.27) % 1;
    const rise = Math.sin(ph * PI),
      k = 1.06 + Math.abs(g.v) * 0.02;
    let x = side * (0.38 + ph * (1.14 + 0.62 * b)) * k,
      y = 0.087 + rise * rise * (b > 0.69 ? 0.99 : 0.225) * (0.45 + b * 0.6),
      z = 0.46 + ph * (1.7 + 1.78 * b);
    if (menu) {
      z *= -0.61;
      x += 0.35 * ph;
      y *= 1.37;
    }
    if (fly) {
      y += g.height - 1.1;
      z += 0.86;
      x -= 0.33;
    } else if (!menu) y -= delay * 0.95;
    if (!menu) x += g.x - g.v * 0.025 * ph;
    const s = (0.046 + b * 0.072) * (1 - ph * 0.65);
    fo.position.set(x, y + (menu ? 0 : bank(g.dist, g.x)), z);
    fo.scale.set(s * 1.26, s, s * (menu ? 1.4 : 2.35));
    fo.updateMatrix();
    foam.setMatrixAt(i, fo.matrix);
  }
  foam.instanceMatrix.needsUpdate = true;
}
function draw() {
  const menu = mode === "home",
    over = mode === "lost" || mode === "result",
    front = menu || over,
    fly = g.air > 0;
  const slope = front ? 0 : bank(g.dist, g.x);
  const y = slope + 0.165 + 0.045 * Math.sin(t * 4.15),
    a = cam.aspect;
  if (front) {
    cam.fov = 46;
    const z = Math.max(8.14, 4.13 / a);
    cam.position.set(0, 2.19, z);
    cam.lookAt(0, a > 0.6 ? 1.76 : 1.72, 0);
    hero.position.set(-0.13, y - (over ? overTime * 2.7 : 0), 0);
    hero.rotation.set(
      over ? -overTime : 0,
      -0.58 + Math.sin(t * 0.77) * 0.097,
      over ? overTime * 1.3 : -0.055 + 0.058 * Math.sin(t * 2.01),
    );
    buddy.visible = menu;
    buddy.position.set(
      1.32 + 0.08 * Math.sin(t * 1.78),
      1.26 + 0.42 * Math.sin(t * 2.61),
      -1.49,
    );
    buddy.scale.setScalar(0.739);
    buddy.rotation.set(-0.32 + 0.46 * Math.cos(t * 2.61), -0.94, 0.14);
    dropShadow.position.x = -0.19;
    dropShadow.rotation.y = -0.925;
  } else {
    const height = g.air ? g.height : 0;
    cam.fov =
      55 +
      (g.fever ? Math.min(1, (6 - g.fever) * 3, g.fever * 3) * 5 : 0) +
      clamp((g.speed - 11.6) / 9) * 4 +
      height * 1.25;
    const half = extent(g.dist),
      next = extent(g.dist + 34);
    const expansion = clamp(((g.dist % 300) - 266) / 34);
    const span = half + (next - half) * expansion;
    const z = Math.max(8.14, 4.86 / a) + height * 0.39 + (span - 1) * 1.29;
    const tilt = bend(g.dist + 11) - bend(g.dist);
    heroX = g.x * (span > 1 ? 0.74 : 0.625);
    cam.position.set(
      heroX + (save.low ? 0 : 0.082 * flash * Math.sin(t * 99)),
      slope * 0.91 + 5.78 + height * 0.83 + (z - 8.14) * 0.32,
      z,
    );
    cam.lookAt(
      heroX * 0.87 + tilt * 0.42,
      1.04 + height * 0.96 + slope * 0.87,
      -3.72,
    );
    cam.rotateZ(-g.v * 0.0018 - tilt * 0.021);
    hero.position.set(g.x, y + g.height, 0);
    hero.rotation.set(
      g.jump ? 0.168 * Math.sin(g.jump * 6) : fly ? 0.083 * Math.sin(t * 4) : 0,
      PI + 0.132 + 0.012 * g.v + (g.jump ? tau * (1 - g.jump / g.jumpMax) : 0),
      -0.012 * g.v +
        g.hit * 0.36 * Math.sin(t * 14) -
        (g.zone === 3 ? g.x * 0.049 : 0),
    );
    buddy.visible = fly;
    buddy.position.set(g.x + 0.22, y + g.height - 0.86, 0.177);
    buddy.scale.setScalar(1.51);
    buddy.rotation.set(
      0.163 * Math.cos(t * 4) +
        0.28 * (g.air > g.airLength - 0.5 ? 1 : g.air < 0.56 ? -1 : 0),
      PI - 0.69 + 0.014 * g.v,
      0.015 * g.v,
    );
    dropShadow.position.x = g.x;
    dropShadow.rotation.y = hero.rotation.y - 0.475;
  }
  hero.visible = !over || overTime < 0.68;
  pose(hero, t, clamp(-g.v / 29, -1, 1), g.jump > 0, fly, menu);
  buddy.userData.tail.rotation.x = 0.42 * Math.sin(t * 6);
  dropShadow.position.y = 0.098 + slope;
  dropShadow.visible = !over;
  dropShadow.material.opacity = 0.47 - g.height * 0.085;
  dome.position.copy(hero.position);
  dome.position.y += 1.11;
  dome.visible = !front && (g.shield || g.inv > 0.15) && !fly;
  bubbleRing.rotation.z = t * 1.77;
  cam.updateProjectionMatrix();
  world(t, g, menu, over, cam);
  fxScene(g, t, front, save.low);
  objects(front);
  spray(front, fly);
  engine.render(scene, cam);
  overlay(front, over);
}
function overlay(front, over) {
  ctx.clearRect(0, 0, w, h);
  const grad = ctx.createLinearGradient(0, h * 0.73, 0, h);
  grad.addColorStop(0, "#00213a00");
  grad.addColorStop(1, front ? "#022754bb" : "#02275457");
  ctx.fillStyle = grad;
  ctx.fillRect(0, h * 0.73, w, h * 0.27);
  if (front) return;
  if (g.zone === 10 && !save.low) {
    ctx.fillStyle = "#a7fff8";
    for (let i = 0; i < 52; i++) {
      let y = (t * 0.19 + i * 0.1341) % 1,
        x = (Math.sin(i * 34.2) + 1) * w * 0.5;
      ctx.globalAlpha = 0.38 + 0.17 * Math.sin(i + t * 4);
      ctx.beginPath();
      ctx.arc(x, h * (0.16 + y * 0.79), (0.8 + 1.7 * y) * u, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (g.zone === 8 && !save.low && !g.air) {
    ctx.strokeStyle = "#e0fbff60";
    ctx.lineWidth = u;
    ctx.beginPath();
    for (let i = 0; i < 54; i++) {
      const x = (i * 92.81 + t * 114) % w,
        y = (i * 43.9 + t * 559) % h;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 16);
    }
    ctx.stroke();
  }
  if (g.warning || flash > 0) {
    const r = ctx.createRadialGradient(
      w / 2,
      h * 0.55,
      h * 0.17,
      w / 2,
      h * 0.55,
      h * 0.62,
    );
    r.addColorStop(0, "rgba(255,55,0,0)");
    r.addColorStop(
      1,
      "rgba(255,35,32," +
        (flash * 0.49 + (g.warning ? 0.26 + 0.1 * Math.sin(t * 7) : 0)) +
        ")",
    );
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, w, h);
  }
  projected.set(g.x, hero.position.y + 0.93, 0).project(cam);
  const x = ((projected.x + 1) * w) / 2,
    y = ((1 - projected.y) * h) / 2;
  if (!save.low) {
    if (shock > 0) {
      ctx.strokeStyle = "rgba(162,255,243," + shock + ")";
      ctx.lineWidth = 7 * u;
      ctx.beginPath();
      ctx.arc(x, y, (1.01 - shock) * h * 0.52, 0, tau);
      ctx.stroke();
    }
    for (let p of comboFX) {
      const q = 1 - p.d / 0.52;
      ctx.fillStyle = p.r % 2 > 1 ? "#ffe030" : "#fffad7";
      ctx.globalAlpha = clamp(1 - q);
      ctx.beginPath();
      ctx.arc(
        x + Math.cos(p.r) * q * 87 * u,
        y + Math.sin(p.r) * q * 76 * u - 32 * q * u,
        p.size * u,
        0,
        tau,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (g.air || g.fever || g.dist < 35) {
      for (let i = 0; i < 29; i++) {
        const a = i * 2.399,
          r = ((i * 0.743 + t * 1.9) % 1) * 0.4 + 0.31;
        ctx.beginPath();
        ctx.strokeStyle = ["#fff58f99", "#bcfaffb3", "#ffffff9c"][i % 3];
        ctx.lineWidth = 2.5 * u;
        ctx.moveTo(
          w * 0.5 + w * r * Math.sin(a),
          h * 0.43 + h * r * Math.cos(a),
        );
        ctx.lineTo(
          w * 0.5 + w * (r + 0.07) * Math.sin(a),
          h * 0.43 + h * (r + 0.07) * Math.cos(a),
        );
        ctx.stroke();
      }
    }
  }
}
function frame(now) {
  const d = clamp((now - last) * 0.001, 0, 0.12);
  last = now;
  if (mode !== "pause" && mode !== "result") {
    t += d;
    if (mode === "play") {
      lag += d;
      while (lag >= dt && !g.ended) {
        step(g);
        feedback();
        lag -= dt;
      }
      bannerTime -= d;
      smallTime -= d;
      flash = Math.max(0, flash - d * 1.92);
      shock = Math.max(0, shock - d * 1.8);
      comboFX = comboFX.filter((p) => (p.d -= d) > 0);
      if (mode === "play") {
        music.update(g);
        hud();
      }
    }
    if (mode === "lost") {
      overTime += d;
      if (overTime >= 0.92) results();
    }
    draw();
  }
  requestAnimationFrame(frame);
}
soundIcon();
home();
requestAnimationFrame(frame);
