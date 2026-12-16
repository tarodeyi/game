import * as A from "./arcade.js";
import { cockpit } from "./cockpit.js";
import * as T from "three";
import {
  createRace,
  tick,
  DT,
  courses,
  nearest,
  clamp,
  modes,
  moving,
  items,
  pilots,
} from "./race.js";
import { place } from "./path.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { plane } from "./plane.js";
import { world } from "./world.js";
import * as sound from "./audio.js";
const $ = (s) => document.querySelector(s),
  txt = (id, t) => {
    const e = $("#" + id);
    if (e.textContent !== String(t)) e.textContent = t;
  },
  click = (id, f) => ($("#" + id).onclick = f),
  show = (id, on) => ($("#" + id).hidden = !on);
const fmt = (t) => {
  const c = Math.round(t * 100);
  return (
    String(Math.floor(c / 6000)).padStart(2, "0") +
    ":" +
    ((c % 6000) / 100).toFixed(2).padStart(5, "0")
  );
};
const colors = ["Coral", "Lagoon", "Amber", "Violet"],
  levels = ["Rookie", "Sport", "Ace"];
let code = rollCode();
const data = {
  id: 4,
  rule: 0,
  skin: 0,
  hard: 1,
  view: 2,
  low: false,
  mute: false,
  records: {},
};
try {
  Object.assign(data, JSON.parse(localStorage.skybreak3));
} catch {}
function save() {
  try {
    localStorage.skybreak3 = JSON.stringify(data);
    return true;
  } catch {
    return false;
  }
}
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(53, 1, 0.1, 1900);
let ren;
try {
  ren = new T.WebGLRenderer({
    canvas: $("#view"),
    antialias: true,
    powerPreference: "high-performance",
  });
} catch {
  document.body.innerHTML = "<p>Please open SKYBREAK in a WebGL 2 browser.</p>";
  throw Error("WebGL 2 required");
}
const fx = $("#fx").getContext("2d"),
  pad = $("#pad").getContext("2d");
scene.add(new T.HemisphereLight(0xfffcff, 0x899edc, 1.54));
const sun = new T.DirectionalLight(0xffebc7, 2.86);
sun.position.set(5, 8, 4);
scene.add(sun);

const fleet = colors.map((_, i) => plane(scene, i));
function rivalMesh(id) {
  const root = plane(scene, id),
    list = [];
  root.updateMatrixWorld();
  root.traverse((o) => {
    if (!o.isMesh || o === root.userData.jet) return;
    const geo = o.geometry.index
      ? o.geometry.toNonIndexed()
      : o.geometry.clone();
    geo.applyMatrix4(o.matrixWorld);
    geo.deleteAttribute("uv");
    geo.deleteAttribute("color");
    const a = geo.getAttribute("position");
    const rgb = [];
    for (let i = 0; i < a.count; i++) rgb.push(...o.material.color.toArray());
    geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    list.push(geo);
  });
  const jet = root.userData.jet;
  root.clear();
  root.add(
    new T.Mesh(
      mergeGeometries(list),
      new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    ),
    jet,
  );
  return root;
}
const rivals = Array.from({ length: 7 }, (_, i) => rivalMesh(i + 1));
const bubbles = Array.from({ length: 8 }, () => {
  const m = new T.Mesh(
    new T.SphereGeometry(5, 16, 12),
    new T.MeshBasicMaterial({
      color: 0x51ffed,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    }),
  );
  scene.add(m);
  return m;
});
let g,
  env,
  plane3,
  mode = "home",
  w,
  h,
  unit,
  lag = 0,
  clock = 0,
  startIn = 0,
  last = performance.now(),
  noteTime = 0,
  flash = 0,
  flashColor = "",
  steer = null,
  keys = new Set(),
  priority = 0,
  actions = {},
  presses = new Map();
function resize() {
  w = innerWidth;
  h = innerHeight;
  unit = Math.min(w, h * 0.6);
  const d = Math.min(
    data.low ? 1 : 2,
    devicePixelRatio,
    Math.sqrt(2200000 / (w * h)),
  );
  ren.setPixelRatio(d);
  ren.setSize(w, h, false);
  fx.canvas.width = Math.round(w * d);
  fx.canvas.height = Math.round(h * d);
  fx.setTransform(d, 0, 0, d, 0, 0);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
resize();
addEventListener("resize", resize);

function clearInput() {
  keys.clear();
  steer = null;
  presses.clear();
  actions = {};
  for (const b of document.querySelectorAll("#lower button"))
    b.classList.remove("held");
}
function toggleMusic() {
  $("#music").innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" d="' +
    (data.mute ? "M16 9l6 6m0-6-6 6" : "M16 8q4 4 0 8m3-11q6 7 0 14") +
    '"/></svg>';
}
click("music", () => {
  data.mute = !data.mute;
  toggleMusic();
  sound.unlock(data.mute);
  save();
});
addEventListener("pointerdown", () => sound.unlock(data.mute), { once: true });
function rollCode(prev = 0) {
  const n = 10000 + Math.floor(Math.random() * 90000);
  return n === prev ? 10000 + ((n + 1) % 90000) : n;
}
function recolor() {
  fleet.forEach((p, i) => (p.visible = data.skin === i));
  plane3 = fleet[data.skin];
  txt("color", colors[data.skin]);
  save();
}
const views = ["Chase", "Wing", "Cockpit"];
function viewLabel() {
  txt("camera", views[data.view]);
  $("#camera").title = "Change view (C)";
  document.body.dataset.view = data.view;
}
function changeView() {
  data.view = (data.view + 1) % 3;
  viewLabel();
  save();
}
click("camera", changeView);
viewLabel();
function layout(home) {
  document.body.classList.toggle("flying", !home);
  for (let i of ["logo", "home", "help"]) show(i, home);
  show("pause", !home);
  show("flight", !home);
  show("cover", false);
  clearInput();
  flash = 0;
}
function modal(title, sub, content, buttons) {
  clearInput();
  show("cover", true);
  sound.tune(g.r, true);
  $("article").innerHTML =
    '<div class="inside"><div class="eyebrow">' +
    sub +
    "</div><h2>" +
    title +
    "</h2>" +
    content +
    buttons
      .map(
        ([name], k) =>
          '<button class="' +
          (k ? "" : "cta") +
          '" id="b' +
          k +
          '">' +
          name +
          "</button>",
      )
      .join("") +
    "</div>";
  $("article").scrollTop = 0;
  buttons.forEach(([, fn], i) => click("b" + i, fn));
}
function close() {
  show("cover", false);
}
function key() {
  return [data.id, data.rule, code, data.hard].join("-");
}
function choose(id) {
  data.id = (id + 8) % 8;
  g = createRace(data.id, code, data.rule, data.hard);
  if (env) env.dispose();
  env = world(scene, g.r);
  const r = g.r,
    b = data.records[key()];
  txt("courseName", r.en);
  txt("region", "CIRCUIT  0" + (r.id + 1) + "  /  08");
  txt(
    "details",
    (r.length / 1000).toFixed(1) +
      " km  ·  " +
      g.target +
      " pts  ·  " +
      ["Finish first", "7 storms", "Thermals"][r.rule],
  );
  txt("seed", code ? "#" + code + " ↻" : "Fixed route");
  txt("level", "Rivals · " + levels[data.hard] + "　›");
  txt("pb", b ? "Best #" + b.rank + "" : "No record");
  $("#dots").innerHTML = courses
    .map((_, i) => '<i class="' + (i === data.id ? "on" : "") + '"></i>')
    .join("");
  document
    .querySelectorAll(".rules button")
    .forEach((b, i) => b.classList.toggle("active", i === data.rule));
  recolor();
  sound.tune(r, true);
}
function home() {
  if (mode !== "home" && code) code = rollCode(code);
  mode = "home";
  layout(true);
  choose(data.id);
}
click("next", () => choose(data.id + 1));
click("prev", () => choose(data.id - 1));
click("paint", () => {
  data.skin = (data.skin + 1) % 4;
  recolor();
});
click("level", () => {
  data.hard = (data.hard + 1) % 3;
  choose(data.id);
});
for (let i = 0; i < 3; i++)
  click("rule" + i, () => {
    data.rule = i;
    choose(data.id);
  });
click("seed", () =>
  modal(
    "Route code",
    "COURSE　//　" + g.r.en,
    '<p>Enter a five-digit code to repeat a route. Choose a fixed route for practice or shuffle for a new layout.</p><input id="entry" aria-label="code" inputmode="numeric" maxlength="5" value="' +
      (code || "") +
      '"><p id="error"></p>',
    [
      [
        "Load code",
        () => {
          const v = $("#entry").value;
          if (!/^[1-9][0-9]{4}$/.test(v)) {
            txt("error", "Enter 10000–99999");
            return;
          }
          code = +v;
          close();
          choose(data.id);
        },
      ],
      [
        "Shuffle",
        () => {
          code = rollCode(code);
          close();
          choose(data.id);
        },
      ],
      [
        "Fixed route",
        () => {
          code = 0;
          close();
          choose(data.id);
        },
      ],
      ["Cancel", close],
    ],
  ),
);
click("stats", () => {
  const list = Object.values(data.records).sort((a, b) => b.stamp - a.stamp);
  modal(
    "Flight log",
    "FLIGHT　LOG",
    '<p>Pick a circuit or revisit a saved flight.</p><div id="atlas">' +
      courses
        .map(
          (c, i) =>
            '<button id="map' +
            i +
            '" class="recordrow">0' +
            (i + 1) +
            "　" +
            c.en +
            "</button>",
        )
        .join("") +
      "</div>" +
      list
        .map(
          (b, i) =>
            '<button id="rec' +
            i +
            '" class="recordrow">' +
            courses[b.id].en +
            " · " +
            modes[b.rule] +
            " · " +
            levels[b.hard] +
            (b.seed ? " #" + b.seed : " Fixed") +
            "<br><strong>#" +
            b.rank +
            "  ·  " +
            fmt(b.time) +
            (b.score ? " · " + b.score + " pts" : "") +
            "</strong></button>",
        )
        .join(""),
    [["Hangar", close]],
  );
  courses.forEach((c, i) =>
    click("map" + i, () => {
      close();
      choose(i);
    }),
  );
  list.forEach((b, i) =>
    click("rec" + i, () => {
      code = b.seed;
      data.rule = b.rule;
      data.hard = b.hard;
      close();
      choose(b.id);
    }),
  );
});
function start() {
  layout(false);
  mode = "race";
  g = createRace(data.id, code, data.rule, data.hard);
  lag = 0;
  startIn = 2.65;
  noteTime = priority = 0;
  $("#grade")
    .getAnimations()
    .forEach((a) => a.cancel());
  $("#finishPulse")
    .getAnimations()
    .forEach((a) => a.cancel());
  sound.unlock(data.mute);
  sound.tune(g.r, false);
  sound.tone(440);
  sound.radio("start", true);
  $("#grade").style.opacity = 0;
  last = performance.now();
  hud();
}
click("start", start);
function pause() {
  if (mode !== "race") return;
  mode = "pause";
  const p = g.p;
  modal(
    "Paused",
    g.r.en + "  /  " + levels[data.hard],
    "<p>#" +
      p.rank +
      " · " +
      Math.ceil(g.r.length - p.s) +
      " m left · " +
      p.score +
      " / " +
      g.target +
      " pts</p><p>Damage · Left / Right / Tail / Engine<br>" +
      p.damage.map(Math.round).join(" / ") +
      "</p><p>" +
      (p.item < 0
        ? "Fly through a violet crystal to collect a trap."
        : items[p.item][0] + " · " + items[p.item][1]) +
      "</p>",
    [
      ["Resume", resume],
      ["Restart", start],
      [
        "Effects · " + (data.low ? "Low" : "Full"),
        () => {
          data.low = !data.low;
          resize();
          save();
          mode = "race";
          pause();
        },
      ],
      ["Flight manual", manual],
      ["Hangar", home],
    ],
  );
}
function resume() {
  mode = "race";
  close();
  sound.tune(g.r, false);
  last = performance.now();
}
click("pause", pause);
function manual() {
  modal(
    "Flight manual",
    "AIR RIVALS  /  PILOT NOTES",
    "<p><strong>Win the race</strong> · Finish first with at least " +
      g.target +
      " points. Drag the radar cross onto each dot or drag the sky. Diamonds show the next gate. Hold Boost for speed, brake to turn faster.</p>" +
      "<p><strong>Set a trap</strong> · Fly through violet crystals and tap the item to drop it behind you. The first rival through it within 5.5 s earns you 125 points. Dodge red traps or roll through them. Yellow crystals give other items. One slot, no swapping.</p>" +
      "<p><strong>Find your rhythm</strong> · Center hits earn 100 points. Every eighth note lands a chord. Eight perfect hits trigger four seconds of Fever. Hold a chain of 5, 10, 15, 20 or 30 rings to evolve. Smaller gold rings grant a bonus.</p>" +
      "<p><strong>Take a line</strong> · At forks go high for energy or low for speed. Missing a blue checkpoint slows you down. In Glide release Boost at lime thermals. Fly low over water to recharge. Green crosses repair 25 hull.</p>" +
      "<p><strong>Stunts</strong> · Roll through gates, skim rivals or pull out of dives. Link three within 4.3 s of each other for a surge. Draft for 1.5 s to slingshot past.</p>" +
      "<p><strong>Keys</strong> · Arrows or WASD steer, Shift or E boosts, Q brakes, Space rolls, F uses an item, C changes view, Esc pauses.</p>",
    [
      [
        mode === "pause" ? "Resume" : "Launch",
        mode === "pause" ? resume : start,
      ],
      ["Item guide", catalog],
      ["Hangar", home],
    ],
  );
}
function catalog() {
  modal(
    "Item guide",
    "POWER-UPS  /  TRAPS",
    items
      .map(
        ([a, b, c]) =>
          "<p><strong>" + c + "　" + a + "</strong>　" + b + "</p>",
      )
      .join(""),
    [["Back", manual]],
  );
}
click("help", manual);
function finish() {
  mode = "end";
  const p = g.p,
    b = data.records[key()],
    prevScore = b?.score || 0,
    best = !b || p.rank < b.rank || (p.rank === b.rank && p.finish < b.time);
  let ok = true;
  if (best) {
    data.records[key()] = {
      score: Math.max(b?.score || 0, p.score),
      rank: p.rank,
      time: p.finish,
      stamp: Date.now(),
      seed: code,
      id: data.id,
      rule: data.rule,
      hard: data.hard,
    };
    for (const k of Object.keys(data.records)
      .sort((a, b) => data.records[b].stamp - data.records[a].stamp)
      .slice(50))
      delete data.records[k];
    ok = save();
  }
  if (!best && p.score > (b.score || 0)) {
    b.score = p.score;
    ok = save();
  }
  const won = p.rank === 1 && p.score >= g.target,
    gap =
      g.order[0].finish && g.order[1].finish
        ? Math.abs(g.order[1].finish - g.order[0].finish)
        : 0;
  const rows = [
    ["Score / target", p.score + " / " + g.target],
    ["Rings / perfect", p.hits + " / " + p.perfect],
    ["Best chain / stunts", p.bestCombo + " / " + p.bestChain],
    ["Passes / best combo", p.passes + " / " + p.bestPass],
    ["Items / trap hits", p.used + " / " + p.trapHits],
    ["Top speed", Math.round(p.best * 3.6) + " km/h"],
  ];
  modal(
    won ? "Champion!" : p.rank === 1 ? "Target missed" : "Finish #" + p.rank,
    g.r.en + "  /  " + levels[g.hard] + "  /  " + (code || "Fixed"),
    '<div class="medal">' +
      fmt(p.finish) +
      "</div><p>" +
      (p.rank === 1 && g.elapsed - p.lastPass < 1 ? "WHAT A FINISH! · " : "") +
      (p.score < g.target ? g.target - p.score + " pts short · " : "") +
      (gap ? "Top two " + gap.toFixed(3) + " s apart · " : "") +
      (!ok
        ? "Save unavailable"
        : best
          ? "Personal best"
          : p.score > (prevScore || 0)
            ? "New high score"
            : "#" + p.rank + " of 8") +
      "</p>" +
      rows
        .map(
          ([a, b]) =>
            '<div class="row"><span>' +
            a +
            "</span><strong>" +
            b +
            "</strong></div>",
        )
        .join(""),
    [
      ["Same track retry", start],
      [
        "Shuffle",
        () => {
          code = rollCode(code);
          choose(data.id);
          start();
        },
      ],
      ["Hangar", home],
    ],
  );
  sound.finish(won);
}
function flashEvent(e) {
  sound.event(e);
  if (e.kind === "preview") return;
  if (e.kind === "music") {
    const el = $("#grade");
    el.textContent = e.msg;
    el.style.color = e.grade === "PERFECT" ? "#fff790" : "white";
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { opacity: 1, transform: "translate(-50%,6px) scale(.9)" },
        { opacity: 1, offset: 0.5 },
        { opacity: 0, transform: "translate(-50%,-10px)" },
      ],
      760,
    );
    if (e.grade === "PERFECT" && !data.low) navigator.vibrate?.(14);
    flashColor = "255,227,104";
    flash = 0.42;
    return;
  }
  if (
    noteTime > 0.3 &&
    e.priority < priority &&
    e.kind !== "drop" &&
    e.kind !== "hit"
  )
    return;
  priority = e.priority;
  noteTime = 1.05;
  const m = $(".message");
  m.textContent = e.msg;
  m.style.color = e.kind === "miss" ? "#ffaba9" : "#abfff0";
  flashColor = e.kind === "miss" ? "255,65,107" : "86,249,255";
  flash = e.kind === "gate" ? 0.34 : 0.78;
  m.animate([{ scale: ".85" }, { scale: "1.05" }, { scale: "1" }], 190);
}
const padEl = $("#pad");
function aim(e) {
  if (steer?.id !== e.pointerId) return;
  const p = g.p;
  if (steer.map) {
    const r = padEl.getBoundingClientRect();
    p.tx = clamp(((e.clientX - r.x) / r.width - 0.5) * 52, -23, 23);
    p.ty = clamp((0.5 - (e.clientY - r.y) / r.height) * 42, -18, 18);
  } else {
    p.tx = clamp(p.tx + ((e.clientX - steer.x) * 67) / unit, -23, 23);
    p.ty = clamp(p.ty - ((e.clientY - steer.y) * 67) / unit, -18, 18);
  }
  steer.x = e.clientX;
  steer.y = e.clientY;
}
addEventListener("pointerdown", (e) => {
  if (mode !== "race") return;
  const b = e.target.closest("button");
  if (b) {
    if (!b.closest("#lower")) return;
    presses.set(e.pointerId, b.id);
    b.classList.add("held");
    if (b.id === "roll" || b.id === "use") actions[b.id] = true;
    b.setPointerCapture(e.pointerId);
    return;
  }
  if (steer) return;
  steer = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    map: e.target === padEl,
  };
  e.target.setPointerCapture(e.pointerId);
  aim(e);
});
addEventListener("pointermove", aim);
for (const k of ["pointerup", "pointercancel", "lostpointercapture"])
  addEventListener(k, (e) => {
    if (steer?.id === e.pointerId) steer = null;
    const id = presses.get(e.pointerId);
    if (id) $("#" + id).classList.remove("held");
    presses.delete(e.pointerId);
  });
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "c" && !e.repeat && $("#cover").hidden) changeView();
  if (k === "escape" && !e.repeat) {
    if (mode === "race") pause();
    else if (mode === "pause") resume();
    else if (mode === "home") close();
    return;
  }
  if (mode !== "race") return;
  if (k === " " || k.startsWith("arrow")) e.preventDefault();
  keys.add(k);
  if (!e.repeat && k === " ") actions.roll = true;
  if (!e.repeat && k === "f") actions.use = true;
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
addEventListener("contextmenu", (e) => e.preventDefault());
function held(...args) {
  return args.some(
    (k) => keys.has(k) || Array.from(presses.values()).includes(k),
  )
    ? 1
    : 0;
}
function tint(o) {
  return (
    {
      trap: "#eea1ff",
      gold: "#ffde36",
      knife: "#ff8ec6",
      item: "#ffe149",
      fast: "#ffaa45",
      check: "#85caff",
      finish: "#ffe64b",
      repair: "#80ffaf",
      drift: "#efacff",
      thermal: "#c1ff79",
    }[o.type] || "#62fff1"
  );
}
function radar(gate) {
  const c = pad;
  c.clearRect(0, 0, 320, 268);
  c.beginPath();
  c.roundRect(3, 3, 314, 262, 34);
  c.fillStyle = "#041c3ebd";
  c.fill();
  c.strokeStyle = "#cbf2ffbb";
  c.lineWidth = 3;
  c.stroke();
  c.fillStyle = "#ffffff40";
  c.fillRect(160, 8, 2, 252);
  c.fillRect(8, 133, 304, 2);
  const px = (x) => 160 + (x * 320) / 52,
    py = (y) => 134 - (y * 268) / 42;
  const preview = g.r.gates[g.p.i + 1];
  if (preview) {
    moving(preview, g.elapsed);
    for (const o of preview.opts) {
      const x = px(o.x),
        y = py(o.y);
      c.beginPath();
      c.moveTo(x, y - 10);
      c.lineTo(x + 10, y);
      c.lineTo(x, y + 10);
      c.lineTo(x - 10, y);
      c.closePath();
      c.strokeStyle = tint(o) + "c9";
      c.lineWidth = 3;
      c.stroke();
    }
  }
  for (let o of gate.opts) {
    c.beginPath();
    c.ellipse(px(o.x), py(o.y), o.rx * 4.4, o.ry * 4.4, 0, 0, Math.PI * 2);
    c.fillStyle = tint(o) + "40";
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = tint(o);
    c.stroke();
    c.beginPath();
    c.arc(px(o.x), py(o.y), 7, 0, Math.PI * 2);
    c.fillStyle = tint(o);
    c.fill();
  }
  c.save();
  for (const z of g.zones)
    if (z.i >= 10 && z.owner !== 0 && z.s > g.p.s && z.s - g.p.s < 185) {
      c.strokeStyle = "#ff463f";
      c.lineWidth = 6;
      c.beginPath();
      c.arc(px(z.x), py(z.y), 30, 0, 6.29);
      c.stroke();
    }
  c.translate(px(g.p.x), py(g.p.y));
  c.rotate(-g.p.bank);
  c.fillStyle = "white";
  c.shadowColor = "#071337";
  c.shadowBlur = 6;
  c.fillRect(-26, -3, 52, 6);
  c.fillRect(-3, -17, 6, 34);
  c.restore();
}
$("#pack").innerHTML = "<i></i>".repeat(8);
const tags = {
  knife: "Knife edge",
  trap: "Trap pickup",
  gold: "Gold bonus",
  item: "Power-up",
  check: "Checkpoint",
  fast: "Low boost",
  fork: "High power · Low boost",
  over: "Fly over",
  under: "Fly under",
  drift: "Moving ring",
  thermal: "Release boost",
  repair: "Repair +25",
  finish: "Finish",
};
let lastDanger;
function hud() {
  const p = g.p,
    r = g.r,
    gate = r.gates[p.i];
  if (!gate) return;
  const o = nearest(p, r),
    d = r.length - p.s;
  txt("rank", p.rank);
  txt("health", p.hp + "%");
  txt("power", Math.round(p.energy) + "%");
  $("#hp").style.width = p.hp + "%";
  $("#hp").style.background = p.hp < 30 ? "#ff7c63" : "#64ffe3";
  $("#energy").style.width = p.energy + "%";
  $("#fill").style.width = (100 * p.s) / r.length + "%";
  const dots = $("#pack").children;
  g.planes.forEach(
    (a, i) => (dots[7 - i].style.left = (100 * a.s) / r.length + "%"),
  );
  txt("remain", Math.ceil(d) + " m");
  txt("timer", fmt(g.elapsed));
  const lead = p.rank === 1 ? p.s - g.order[1].s : g.order[p.rank - 2].s - p.s;
  txt("delta", (p.rank === 1 ? "Lead " : "Gap ") + Math.round(lead) + " m");
  txt("speed", Math.round(p.speed * 3.6));
  txt("score", p.score + " / " + g.target);
  $("#score").style.color = p.score >= g.target ? "#74ffbf" : "#ffdf6a";
  const next = A.stages[A.tier(p) + 1];
  txt(
    "streak",
    "×" +
      p.combo +
      (next ? " → " + next : " MAX") +
      "   ♫ " +
      (p.combo % 8 || (p.combo ? 8 : 0)) +
      "/8",
  );
  txt(
    "combo",
    p.fever
      ? "FEVER " + p.fever.toFixed(1)
      : p.slow
        ? "SLOW"
        : p.wakeId !== -1
          ? "DRAFT " + Math.floor((100 * p.wake) / 1.5) + "%"
          : p.surge
            ? "SURGE"
            : p.boosting
              ? "BOOST"
              : p.spent
                ? "GLIDE"
                : "CRUISE",
  );
  const threat = A.danger(g, p);
  if (threat && threat !== lastDanger) {
    sound.event({ kind: "warn" });
    lastDanger = threat;
  }
  txt(
    "call",
    threat
      ? "TRAP · ROLL OR EVADE"
      : (gate.opts[1]?.type === "gold"
          ? "Gold option"
          : o.type === "trap"
            ? items[o.payload][0] + " pickup"
            : tags[o.type] || "Ring") +
          "  ·  " +
          Math.ceil(gate.s - p.s) +
          " m",
  );
  $("#call").style.color = threat ? "#ffb5a3" : tint(o);
  const sec = r.sectors.find((a) => p.s > a.s - 100 && p.s < a.s + a.n);
  const lock = p.item >= 10 && A.rearTarget(g, p);
  const behind = g.planes
    .filter(
      (b) =>
        b.id && b.s < p.s && !b.down && Math.hypot(b.x - p.x, b.y - p.y) < 10,
    )
    .sort((a, b) => b.s - a.s)[0];
  const buff = p.fever
    ? "FEVER " + p.fever.toFixed(1) + " s"
    : p.freeze
      ? "FROST"
      : p.shield || p.shieldCharge
        ? "SHIELD"
        : p.inv
          ? "PROTECTED"
          : p.second
            ? "2ND CHANCE"
            : p.assist
              ? "MAGNET ×" + p.assist
              : p.rainbow
                ? "RECHARGE"
                : behind && p.s - behind.s < 100
                  ? "Rear · " + Math.ceil(p.s - behind.s) + " m"
                  : "";
  txt(
    "sky",
    [
      p.weather === "Hail"
        ? "HAIL · FLY LOW"
        : p.weather || sec?.name || (d < 1000 ? "FINAL RUSH" : ""),
      Math.abs(p.wind) > 2 ? (p.wind > 0 ? "→" : "←") : "",
      buff,
    ]
      .filter(Boolean)
      .join("  "),
  );
  const item = items[p.item];
  const deployed = g.zones.find(
    (z) => z.owner === 0 && z.i >= 10 && z.life > 0,
  );
  txt("glyph", item ? item[2] : deployed ? "◎" : "◇");
  txt(
    "item",
    item ? item[0] : deployed ? deployed.life.toFixed(1) + " s" : "Item",
  );
  $("#use").classList.toggle("deployed", !!deployed && !item);
  $("#use").classList.toggle("trap", p.item >= 10);
  $("#use").classList.toggle("armed", !!item);
  $("#boost").classList.toggle("cool", p.spent);
  $("#roll").classList.toggle("cool", !!p.cool);
  $("#roll b").textContent = p.cool ? Math.ceil(p.cool) : "⟳";
  txt(
    "countdown",
    p.down
      ? "Reset " + Math.ceil(p.down)
      : startIn > 0
        ? Math.ceil(startIn)
        : g.elapsed < 0.55
          ? "GO!"
          : "",
  );
  $(".message").hidden = noteTime <= 0 || p.down > 0;
  const tip =
    p.i === 0
      ? "Drag radar to steer · Hold Boost"
      : p.item >= 10
        ? lock
          ? "Drop now · " + Math.round(p.s - lock.s) + " m back"
          : "Tap " + item[0] + " to drop behind"
        : item && p.itemAge < 3
          ? item[1]
          : p.hp < 40
            ? "Green cross repairs hull"
            : p.spent && r.glide
              ? "Coast through lime rings"
              : "";
  $("#use").classList.toggle("locked", !!lock);
  txt("tip", tip);
  show("tip", !!tip);
  radar(gate);
}
const vec = new T.Vector3(),
  tmp = new T.Quaternion(),
  eye = new T.Vector3(),
  follow = new T.Vector3(),
  turn = new T.Quaternion(),
  localRot = new T.Euler();
function screen(s, x, y) {
  place(g.r, s, x, y, vec, tmp).project(cam);
  return [(vec.x * 0.5 + 0.5) * w, (0.5 - vec.y * 0.5) * h, vec.z];
}
function effects(menu) {
  const ctx = fx,
    u = unit / 390,
    p = g.p,
    r = g.r;
  ctx.clearRect(0, 0, w, h);
  if (menu) return;
  const gate = r.gates[p.i];
  if (!gate) {
    if (data.view === 2) cockpit(ctx, w, h, p, clock, data.low);
    return;
  }
  // Wake ribbons sample the same recent positions used by the simulation.
  const labels = [];
  const first = data.view === 2;
  for (const b of g.planes) {
    if (first && !b.id) continue;
    if (b.down || b.finish || b.s < p.s - 6 || b.s > p.s + 240) continue;
    const [x, y, z] = screen(b.s, b.x, b.y);
    if (z > 1) continue;
    if (
      b.id &&
      b.s > p.s + 9 &&
      b.s < p.s + 142 &&
      x > 15 &&
      x < w - 15 &&
      y > h * 0.19 &&
      y < h * 0.72
    )
      labels.push({
        x,
        y: y - Math.min(42 * u, (2.75 * h) / (b.s - p.s + 30)),
        text: b.rank + " " + pilots[b.id],
        id: b.id,
      });
    if (b.id && b.s < p.s + 6) continue;
    for (let side of [-1, 1]) {
      const lit = p.wakeId === b.id;
      ctx.lineCap = "round";
      let prev = null;
      for (let j = 0; j < Math.min(b.trail.length, b.id ? 16 : 5); j++) {
        const t = b.trail[j];
        if (t.s < p.s - (first ? -1 : 13)) break;
        const [ax, ay] = screen(
          t.s,
          t.x + side * (b.id ? 3.3 : 4.2) * Math.cos(b.bank),
          t.y + side * 3.5 * Math.sin(b.bank),
        );
        if (prev) {
          ctx.lineWidth = (lit ? 6 : 2.5) * u;
          ctx.strokeStyle = lit
            ? "#85ffef"
            : b.boosting || b.heat
              ? "#b9faff"
              : "#fff";
          if (!b.id) {
            ctx.lineWidth = (p.fever ? 7 : 2.6 + p.evo) * u;
            ctx.strokeStyle =
              p.fever || p.combo >= 30
                ? "hsl(" + ((j * 50 + clock * 280) % 360) + ",100%,65%)"
                : A.tints[A.tier(p)];
          }
          ctx.globalAlpha = (1 - j / 16) * (lit ? 0.88 : 0.62);
          ctx.beginPath();
          ctx.moveTo(...prev);
          ctx.lineTo(ax, ay);
          ctx.stroke();
        }
        prev = [ax, ay];
      }
      ctx.globalAlpha = 1;
    }
  }
  for (const zone of g.zones) {
    if (zone.i >= 10) continue;
    const [zx, zy, z] = screen(zone.s, zone.x, zone.y);
    if (z > 1) continue;
    ctx.save();
    ctx.translate(zx, zy);
    const size = h / Math.max(20, zone.s - p.s + 30);
    if (zone.i === 1) {
      ctx.fillStyle = "#dbeeffa6";
      for (let j = 0; j < 8; j++) {
        ctx.beginPath();
        ctx.arc(
          Math.cos(j * 4) * size * 8,
          Math.sin(j * 4) * size * 4,
          size * 6,
          0,
          6.29,
        );
        ctx.fill();
      }
    } else if (zone.i === 5) {
      for (let j = 0; j < 5; j++) {
        const [x, y] = screen(zone.s + 30 * j, zone.x, zone.y);
        ctx.strokeStyle = [
          "#ff7b8f",
          "#ffe869",
          "#73feab",
          "#60ddff",
          "#cb81ff",
        ][j];
        ctx.lineWidth = 4 * u;
        ctx.beginPath();
        ctx.arc(
          x - zx,
          y - zy,
          (h * 8) / Math.max(20, zone.s + 30 * j - p.s + 30),
          0,
          6.29,
        );
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "#ffde85";
      ctx.lineWidth = 4 * u;
      ctx.globalAlpha = zone.life;
      ctx.beginPath();
      ctx.arc(0, 0, (0.68 - zone.life) * 35 * size, 0, 6.29);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (p.weather === "Thunder" || p.weather === "Hail" || p.fog) {
    ctx.fillStyle = p.fog
      ? "rgba(236,246,255," + 0.58 * Math.min(1, p.fog * 3) + ")"
      : "rgba(33,42,92,.28)";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#ffffff9c";
    ctx.lineWidth = p.weather === "Hail" ? 3 : 1;
    if (p.weather)
      for (let j = 0; j < (data.low ? 22 : 85); j++) {
        const x = (j * 71.145 + clock * 155) % w,
          y = (j * 31.346 + clock * 655) % h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 2, y + (p.weather === "Thunder" ? 16 : 4));
        ctx.stroke();
      }
  }
  if (!first && (p.hp < 68 || p.burst)) {
    const [a, b] = screen(p.s, p.x, p.y);
    for (let j = 0; j < 18; j++) {
      const f = (clock * 2 + j * 0.132) % 1;
      ctx.fillStyle = p.burst
        ? "#ffc746"
        : "rgba(47,49,73," + 0.35 * (1 - f) + ")";
      ctx.beginPath();
      ctx.arc(
        a + Math.cos(j * 4) * f * u * (p.burst ? 119 : 44),
        b + f * u * 142,
        u * (p.burst ? 2 : 6 + 10 * f),
        0,
        6.29,
      );
      ctx.fill();
    }
  }
  ctx.font = "bold " + Math.round(11 * u) + "px Sky";
  ctx.textAlign = "center";
  const used = [];
  for (const a of labels.sort((a, b) => a.y - b.y)) {
    if (
      a.y < h * 0.215 ||
      used.some(
        (b) => Math.abs(b.x - a.x) < 54 * u && Math.abs(b.y - a.y) < 20 * u,
      )
    )
      continue;
    if (
      used.length >= 2 ||
      (Math.abs(a.x - w * 0.5) < 29 * u && Math.abs(a.y - h * 0.45) < 40 * u)
    )
      continue;
    used.push(a);
    ctx.fillStyle = a.id === p.wakeId ? "#00898eda" : "#061a3dbf";
    ctx.beginPath();
    ctx.roundRect(a.x - 25 * u, a.y - 16 * u, 50 * u, 18 * u, 5 * u);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(a.text, a.x, a.y - 3 * u);
  }
  const o = nearest(p, r);
  const [x, y] = screen(first ? Math.max(p.s + 10, gate.s) : gate.s, p.x, p.y),
    [tx, ty] = screen(first ? Math.max(p.s + 10, gate.s) : gate.s, o.x, o.y);
  const delta = Math.hypot(tx - x, ty - y);
  const inside = Math.hypot((p.x - o.x) / o.rx, (p.y - o.y) / o.ry) <= 1;
  const good = inside && (o.type !== "thermal" || !p.boosting);
  const col = good ? "#faffae" : "white";
  if (!data.low && (p.final || gate.opts[1]?.type === "gold")) {
    const special = gate.opts[1]?.type === "gold" ? gate.opts[1] : o;
    ctx.save();
    ctx.fillStyle = "#ffdf52";
    ctx.shadowColor = "#ff9d00";
    ctx.shadowBlur = 8 * u;
    for (let k = 0; k < 12; k++) {
      const a = k * 0.5235988 + clock * 2.3;
      const [xx, yy, zz] = screen(
        gate.s,
        special.x + Math.cos(a) * special.rx * 1.14,
        special.y + Math.sin(a) * special.ry * 1.14,
      );
      if (zz > 1 || zz < 0 || xx < 0 || xx > w || yy < 0 || yy > h) continue;
      ctx.beginPath();
      ctx.arc(xx, yy, (1.6 + (k % 3) * 0.6) * u, 0, 6.29);
      ctx.fill();
    }
    ctx.restore();
  }
  if (delta > 12 * u && delta < w * 2) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx, ty);
    ctx.setLineDash([3 * u, 6 * u]);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.8 * u;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (tx < 12 || tx > w - 12 || ty < h * 0.15 || ty > h * 0.8) {
    ctx.save();
    ctx.translate(clamp(tx, 19 * u, w - 19 * u), clamp(ty, h * 0.21, h * 0.71));
    ctx.rotate(Math.atan2(ty - y, tx - x));
    ctx.beginPath();
    ctx.moveTo(13 * u, 0);
    ctx.lineTo(-8 * u, -10 * u);
    ctx.lineTo(-8 * u, 10 * u);
    ctx.closePath();
    ctx.fillStyle = tint(o);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.moveTo(-18, 0);
  ctx.lineTo(-6, 0);
  ctx.moveTo(18, 0);
  ctx.lineTo(6, 0);
  ctx.moveTo(0, -15);
  ctx.lineTo(0, -7);
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#09204b8c";
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = col;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 2.4, 0, 2 * Math.PI);
  ctx.fillStyle = col;
  ctx.fill();
  ctx.restore();
  // Airflow streaks and hit feedback.
  const a = clamp((p.speed - 56) / 34, 0, 1);
  if (a > 0) {
    ctx.strokeStyle = "rgba(232,253,255," + (0.06 + a * 0.37) + ")";
    ctx.lineWidth = 1.4 * u;
    ctx.beginPath();
    for (let j = 0; j < (data.low ? 16 : p.final || p.fever ? 78 : 44); j++) {
      let ph = j * 2.4,
        d = (clock * (0.85 + (j % 5) * 0.08) + j * 0.793) % 1;
      const xx = Math.cos(ph) * w,
        yy = Math.sin(ph) * h;
      let e = 0.33 + 0.4 * d;
      ctx.moveTo(w * 0.5 + e * xx, h * 0.43 + e * yy);
      ctx.lineTo(w * 0.5 + (e + 0.09 * a) * xx, h * 0.43 + (e + 0.09 * a) * yy);
    }
    ctx.stroke();
  }
  if (flash > 0 && !data.low) {
    for (let k = 0; k < 28; k++) {
      const a = k * 2.4,
        l = (0.13 + (1 - flash) * 0.57) * (1 + (k % 4) * 0.09);
      const xx = Math.cos(a) * unit,
        yy = Math.sin(a) * unit;
      ctx.strokeStyle = "rgba(" + flashColor + "," + flash + ")";
      ctx.lineWidth = (1 + (k % 3)) * u;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + l * xx, h * 0.51 + l * yy);
      ctx.lineTo(w * 0.5 + (l + 0.055) * xx, h * 0.51 + (l + 0.055) * yy);
      ctx.stroke();
    }
    const grad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      h * 0.14,
      w * 0.5,
      h * 0.5,
      h * 0.58,
    );
    grad.addColorStop(0, "rgba(" + flashColor + ",0)");
    grad.addColorStop(1, "rgba(" + flashColor + "," + flash * 0.44 + ")");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  if (p.boom > 0 && !data.low) {
    ctx.save();
    ctx.translate(w / 2, h * 0.48);
    const t = 1 - p.boom / 0.55;
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = p.fever ? "#ffdc65" : "#b1ffff";
    ctx.lineWidth = 5 * u;
    ctx.beginPath();
    ctx.arc(0, 0, unit * (0.05 + t * 0.73), 0, 6.29);
    ctx.stroke();
    ctx.restore();
  }
  if (first) cockpit(ctx, w, h, p, clock, data.low);
  if (!first && p.combo >= 5 && !p.down) {
    const [cx, cy] = screen(p.s, p.x, p.y),
      tier = A.tier(p);
    const [wx, wy] = screen(
      p.s,
      p.x + 4.5 * Math.cos(p.bank),
      p.y + 4.5 * Math.sin(p.bank),
    );
    const radius = Math.hypot(wx - cx, wy - cy);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.atan2(wy - cy, wx - cx));
    for (let d of [-1, 1]) {
      ctx.save();
      ctx.scale(d, 1);
      const color = p.fever
        ? "#ffd732"
        : tier === 5
          ? "hsl(" + ((clock * 130 + d * 80 + 360) % 360) + ",100%,68%)"
          : A.tints[tier];
      ctx.shadowColor = color;
      ctx.shadowBlur = data.low ? 0 : 12 * u;
      ctx.strokeStyle = color;
      ctx.lineWidth = (1.5 + tier * 0.42) * u;
      ctx.beginPath();
      ctx.moveTo(radius * 0.75, 0);
      ctx.lineTo(radius * 1.08, 3 * u);
      if (tier >= 3 || p.fever) {
        ctx.lineTo(radius * 1.23, -radius * 0.12);
        ctx.lineTo(radius * 1.07, 10 * u);
        ctx.lineTo(radius * 0.66, 6 * u);
      }
      ctx.stroke();
      if (tier >= 2 && !data.low) {
        ctx.lineWidth = 1.5 * u;
        ctx.beginPath();
        for (let j = 0; j < 7; j++)
          ctx.lineTo(
            radius * (0.23 + j * 0.12),
            Math.sin(j * 8 + clock * 23) * 4 * u,
          );
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}

function flame(m, p) {
  const jet = m.userData.jet;
  jet.material.color.set(
    p ? (p.fever ? "#ffcf43" : A.tints[A.tier(p)]) : "#a7ffff",
  );
  jet.scale.x = jet.scale.z = 1 + (p?.evo || 0) * 0.15;
  jet.scale.y =
    (p?.boosting || p?.heat || p?.surge ? 4.5 : 1.2) *
      (1 + 0.12 * Math.sin(clock * 48)) +
    (p?.evo || 0) * 0.47;
  jet.position.z = 3.27 + jet.scale.y / 2;
}
function draw() {
  const menu = mode === "home",
    p = g.p,
    r = g.r,
    aspect = cam.aspect;
  const first = !menu && data.view === 2,
    close = !menu && data.view === 1;
  cam.fov = menu
    ? 48
    : cam.fov +
      ((first ? 76 : close ? 65 : 55) +
        clamp((p.speed - 72) * 0.18, 0, 9) +
        (p.fever ? 6 : 0) +
        (p.final ? 3 : 0) -
        cam.fov) *
        0.15;
  plane3.visible = !first;
  cam.updateProjectionMatrix();
  if (menu) {
    const d = Math.max(aspect > 0.65 ? 23.8 : 19.4, 11.25 / aspect);
    place(r, 0, 0, 0, eye, turn);
    cam.up.set(0, 1, 0);
    cam.position.copy(eye);
    cam.position.y += 6;
    cam.position.z += 24;
    cam.lookAt(eye.x, eye.y + 4, eye.z);
    plane3.position.set(
      -0.66,
      6 - d * (aspect > 0.65 ? 0.015 : 0.044) + 0.22 * Math.sin(clock * 1.7),
      eye.z + 24 - d,
    );
    plane3.rotation.set(
      -0.52 + Math.cos(clock * 0.8) * 0.035,
      Math.PI - 0.69 + 0.09 * Math.sin(clock * 0.43),
      0.32 + 0.067 * Math.sin(clock * 0.65),
      "YXZ",
    );
    flame(plane3);
    rivals.forEach((m, i) => {
      m.visible = i < 2;
      if (m.visible) {
        m.position.set(
          (i ? 1 : -1) * d * 0.235,
          6 + (i ? 2.6 : -0.2) + 0.4 * Math.sin(clock + i),
          eye.z + 24 - d * 1.58,
        );
        m.rotation.set(-0.32, Math.PI - 0.54, 0.25, "YXZ");
        m.scale.setScalar(0.64);
      }
    });
    bubbles.forEach((m) => (m.visible = false));
  } else {
    const d = first
      ? 0
      : close
        ? Math.max(12, 9.8 / aspect)
        : Math.max(19, 14.45 / aspect);
    place(r, p.s, p.x, p.y, eye, turn);
    const shake = data.low
      ? 0
      : p.burst * Math.cos(85 * clock) * (first ? 0.25 : 0.72) +
        (p.boosting ? 0.024 : 0) * Math.sin(clock * 27);
    cam.position
      .set(
        shake - (first ? 0 : p.vx * 0.038),
        first ? 0.85 + shake : d * 0.3 + shake - p.vy * 0.016,
        d,
      )
      .applyQuaternion(turn)
      .add(eye);
    place(
      r,
      p.s + 44,
      p.x + p.vx * (first ? 0.065 : 0.018),
      p.y + p.vy * (first ? 0.08 : 0.02),
      follow,
      tmp,
    );
    cam.up.set(0, 1, 0).applyQuaternion(turn);
    cam.lookAt(
      follow.addScaledVector(
        cam.up,
        first
          ? -1.25
          : (close ? -6 : -7.9) +
              Math.max(0, Math.min(5, (follow.y - eye.y) * 0.19)),
      ),
    );
    cam.rotateZ(
      clamp(-p.vx * 0.018, -0.68, 0.68) * (first ? 0.45 : close ? 0.24 : 0.1),
    );
    for (const a of g.planes) {
      const m = a.id ? rivals[a.id - 1] : plane3;
      m.visible =
        a.id === 0 ? !first : !a.finish && a.s > p.s - 8 && a.s < p.s + 350;
      const bubble = bubbles[a.id];
      bubble.visible = m.visible && !!(a.shield || a.shieldCharge || a.fever);
      if (!m.visible) continue;
      m.scale.setScalar(a.id ? 0.85 : 1);
      place(
        r,
        a.s,
        a.x,
        a.y - (a.down ? (3 - a.down) * 14 : 0),
        m.position,
        m.quaternion,
      );
      m.quaternion.multiply(
        tmp.setFromEuler(
          localRot.set(
            Math.atan(a.vy * 0.01),
            -Math.atan(a.vx * 0.01),
            a.bank + (a.down ? clock * 6 : 0),
            "YXZ",
          ),
        ),
      );
      bubble.material.color.set(a.fever ? 0xffc239 : 0x51ffed);
      bubble.position.copy(m.position);
      flame(m, a);
    }
  }
  env.update(cam, menu ? 0 : p.s, clock, menu, g.elapsed, g.zones, data.low);
  ren.render(scene, cam);
  effects(menu);
}
function frame(t) {
  const dt = clamp((t - last) / 1000, 0, 0.12);
  last = t;
  if (mode !== "pause" && mode !== "end") {
    clock += dt;
    if (mode === "race") {
      const old = startIn;
      startIn -= dt;
      if (old > 0 && Math.ceil(startIn) !== Math.ceil(old))
        sound.tone(startIn > 0 ? 440 : 880);
      if (startIn <= 0) {
        noteTime -= dt;
        flash = Math.max(0, flash - dt * 2.65);
        const closeFinish =
          g.r.length - g.p.s < 54 &&
          g.planes.some((b) => b.id && Math.abs(b.s - g.p.s) < 24);
        lag += dt * (closeFinish ? 0.54 : 1);
        const input = {
          dx: held("d", "arrowright") - held("a", "arrowleft"),
          dy: held("w", "arrowup") - held("s", "arrowdown"),
          boost: held("boost", "e", "shift"),
          brake: held("brake", "q"),
        };
        while (lag >= DT && !g.finished) {
          tick(g, { ...input, ...actions });
          actions = {};
          lag -= DT;
          for (const e of g.events) flashEvent(e);
        }
        sound.drive(
          g.p.speed,
          g.p.boosting || g.p.heat,
          g.p.rank <= 3,
          g.r.length - g.p.s < 1000,
          g,
          data.view,
        );
      }
      hud();
    }
    draw();
    if (g.finished && mode === "race") {
      finish();
      if (!data.low)
        $("#finishPulse").animate(
          [
            { transform: "translate(-50%,-50%) scale(.25)", opacity: 0.82 },
            { transform: "translate(-50%,-50%) scale(1.5)", opacity: 0 },
          ],
          650,
        );
    }
  }
  requestAnimationFrame(frame);
}
toggleMusic();
home();
requestAnimationFrame(frame);
