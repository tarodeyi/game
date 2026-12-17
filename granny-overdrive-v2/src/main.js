import {
  epilogue,
  chapters,
  fashions,
  offers,
  title,
  cueFor,
} from "./special.js";
import { fire, crouch } from "./race.js";
import { world } from "./world.js";
import {
  dt,
  course,
  steer,
  release,
  race,
  pump,
  step,
  jump,
  clamp,
  quips,
  colors,
  zones,
  names,
  cut,
  length,
} from "./race.js";
import * as music from "./music.js";
const $ = (id) => document.getElementById(id),
  show = (id, on) => ($(id).hidden = !on),
  txt = (id, s) => {
    if ($(id).textContent !== String(s)) $(id).textContent = s;
  },
  click = (id, fn) => ($(id).onclick = fn);
const scene = world($("game")),
  ctx = $("fx").getContext("2d"),
  key = "granny-overdrive.1";
let save = {
  pages: [],
  cash: 0,
  owned: ["0-0", "1-0", "2-0"],
  dress: [0, 0, 0],
  round: 0,
  lastPage: -1,
  mute: false,
  low: false,
  best: 0,
  wins: 0,
};
try {
  Object.assign(save, JSON.parse(localStorage[key] || "{}"));
} catch {}
function persist() {
  try {
    localStorage[key] = JSON.stringify(save);
  } catch {}
}
let g = race(),
  mode = "home",
  time = 0,
  last = performance.now(),
  lag = 0,
  ending = 0,
  prior,
  press,
  keys = new Set(),
  msg = 0,
  priority = 0,
  quote = 0,
  parts = [],
  flash = 0,
  w,
  h,
  unit;
function logo() {
  const c = $("brand").getContext("2d");
  c.translate(591, 300);
  c.rotate(-0.082);
  c.lineJoin = "round";
  c.textAlign = "center";
  for (let d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    for (let j = 0; j < 4; j++) {
      c.fillStyle = j % 2 ? "#ffea29" : "#ff3857";
      c.beginPath();
      c.moveTo(285, -46 + j * 37);
      c.lineTo(605 - j * 35, -70 + j * 40);
      c.lineTo(334, -9 + j * 36);
      c.fill();
    }
    for (let x = 0; x < 5; x++)
      for (let j = 0; j < 3; j++) {
        c.fillStyle = (x + j) % 2 ? "#211945" : "#fffaf0";
        c.beginPath();
        for (let [a, b] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ]) {
          let i = x + a,
            k = j + b;
          c.lineTo(
            353 + i * 41 - k * 24,
            -145 + k * 38 + 16 * Math.sin(i * 1.07),
          );
        }
        c.closePath();
        c.fill();
      }
    c.restore();
  }
  function word(s, y, size, width, top, low, shadow) {
    c.save();
    c.translate(0, y);
    c.transform(1, 0, -0.15, 1, 0, 0);
    c.font = "1000 " + size + "px Arial, sans-serif";
    c.scale(width / c.measureText(s).width, 1);
    const grad = c.createLinearGradient(0, -size * 0.74, 0, 0);
    grad.addColorStop(0, top);
    grad.addColorStop(0.48, top);
    grad.addColorStop(0.53, low);
    grad.addColorStop(1, low);
    for (let [dy, l, col] of [
      [22, 45, "#181338"],
      [11, 38, "#201641"],
      [13, 12, shadow],
      [0, 8, low],
    ]) {
      c.lineWidth = l;
      c.strokeStyle = col;
      c.strokeText(s, 0, dy);
    }
    c.fillStyle = grad;
    c.fillText(s, 0, 0);
    c.restore();
  }
  word("GRANNY", -16, 225, 850, "#fffefa", "#ffedce", "#ff4c59");
  word("OVERDRIVE", 153, 209, 1048, "#fff34c", "#ffb316", "#eb4721");
}
logo();
function resize() {
  w = innerWidth;
  h = innerHeight;
  unit = Math.min(w, h * 0.7) / 400;
  const r = Math.min(2, devicePixelRatio);
  $("fx").width = w * r;
  $("fx").height = h * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  scene.resize(w, h, save.low);
}
addEventListener("resize", resize);
resize();
function wipe() {
  press = null;
  show("garage", false);
  keys.clear();
  parts = [];
  msg = priority = quote = flash = lag = ending = 0;
  for (let k of ["banner", "hint", "drifting", "cutscene"]) txt(k, "");
  $("quipper").classList.remove("talk");
  $("banner").className = "";
  show("veil", false);
  show("cutscene", false);
}
let tab = 0,
  idx = 0;
function preview() {
  g.dress = [...save.dress];
  g.dress[tab] = idx;
  const [name, price] = fashions[tab][idx],
    key = tab + "-" + idx,
    own = save.owned.includes(key);
  txt("set", name);
  txt("funds", "PENSION  $" + save.cash);
  txt(
    "buy",
    save.dress[tab] === idx ? "EQUIPPED" : own ? "EQUIP" : "UNLOCK   $" + price,
  );
  $("buy").disabled = save.dress[tab] === idx || (!own && save.cash < price);
  Array.from($("tabs").children).forEach((btn, j) =>
    btn.classList.toggle("chosen", j === tab),
  );
}
for (let [i, k] of ["WALKER", "OUTFIT", "BISCUIT"].entries()) {
  const button = document.createElement("button");
  button.textContent = k;
  button.onclick = () => {
    tab = i;
    idx = save.dress[tab];
    preview();
  };
  $("tabs").append(button);
}
click("shop", () => {
  mode = "garage";
  show("home", false);
  show("help", false);
  show("garage", true);
  idx = save.dress[tab];
  preview();
});
click("left", () => {
  idx = (idx + fashions[tab].length - 1) % fashions[tab].length;
  preview();
});
click("right", () => {
  idx = (idx + 1) % fashions[tab].length;
  preview();
});
click("buy", () => {
  const key = tab + "-" + idx,
    p = fashions[tab][idx][1];
  if (!save.owned.includes(key)) {
    if (save.cash < p) return;
    save.cash -= p;
    save.owned.push(key);
  }
  save.dress[tab] = idx;
  persist();
  preview();
});
click("done", home);
function album() {
  modal(
    "FINISH LINE FILMS",
    save.pages.length + " / 10",
    chapters
      .map(
        ([n, b], i) =>
          '<div class="row"><span>' +
          String(i + 1).padStart(2, "0") +
          "</span><strong>" +
          (save.pages.includes(i) ? n : "? ? ?") +
          "</strong></div>" +
          (save.pages.includes(i) ? "<p>" + b + "</p>" : ""),
      )
      .join(""),
    [["BACK", home]],
  );
}
click("book", album);
click("rush", () => {
  if (mode === "race") fire(g);
});
function home() {
  wipe();
  g = race();
  g.dress = [...save.dress];
  mode = "home";
  music.state("off", g);
  show("home", true);
  show("hud", false);
  show("pause", false);
  show("help", true);
  txt(
    "record",
    save.best
      ? "BEST  " + save.best.toFixed(2) + " s    •    " + save.wins + " WINS"
      : "7 SUPERCARS • 1 WALKER • NO BRAKES",
  );
}
function start() {
  wipe();
  g = race(save.round % 14, save.round % 7);
  g.dress = [...save.dress];
  save.round++;
  persist();
  mode = "launch";
  show("home", false);
  show("hud", true);
  show("pause", true);
  show("help", false);
  music.unlock(save.mute);
  music.state("launch", g);
  last = performance.now();
  hud();
}
function modal(tag, title, body, actions) {
  txt("eyebrow", tag);
  txt("title", title);
  $("body").innerHTML = body;
  for (const [i, id] of ["primary", "second", "third"].entries()) {
    const a = actions[i];
    show(id, !!a);
    if (a) {
      txt(id, a[0]);
      click(id, a[1]);
    }
  }
  show("veil", true);
}
function help() {
  modal(
    "GRANNY’S FIELD GUIDE",
    "EGGS OR BUST!",
    "<p><strong>Tap fast</strong> for a two-second head start. The walker accelerates on its own.</p><p><strong>Tap or swipe</strong> left and right to steer. Hold a side to drift, then release for a boost. Swipe up to jump.</p><p><strong>Follow the eggs.</strong> Grab glowing items to use them instantly. Green arrows mark narrow shortcuts.</p><p><strong>Half price!</strong> Fill the meter, then tap RUSH or E for six seconds of rocket power. Swipe down or press S to duck. Follow the turquoise arrows past moving hazards. Earn a bigger pension by beating the other shoppers to checkout.</p><p>Keyboard · A / D or arrows, Space to jump, P to pause.</p>",
    [
      ["LET’S ROLL!", start],
      ["Back", home],
    ],
  );
}
function pause() {
  if (!["launch", "race"].includes(mode)) return;
  prior = mode;
  mode = "pause";
  press = null;
  keys.clear();
  release(g);
  music.state("off", g);
  modal(
    "PIT STOP",
    "TEA BREAK",
    "<p><strong>" +
      offers[g.offer][0] +
      " · " +
      offers[g.offer][1] +
      "</strong></p><p>" +
      offers[g.offer][2] +
      "</p><p><strong>" +
      Math.round(g.s) +
      " / " +
      length +
      " m</strong>  ·  " +
      g.eggs +
      " eggs</p>",
    [
      ["RESUME", resume],
      [
        "FX · " + (save.low ? "Low" : "Full"),
        () => {
          save.low = !save.low;
          persist();
          resize();
          mode = prior;
          pause();
        },
      ],
      ["Quit", home],
    ],
  );
}
function resume() {
  mode = prior;
  music.unlock(save.mute);
  music.state(mode, g);
  show("veil", false);
  last = performance.now();
}
click("start", start);
click("help", help);
click("pause", pause);
const sound = () => {
  $("audio").classList.toggle("off", save.mute);
  $("audio").setAttribute("aria-pressed", String(save.mute));
};
click("audio", () => {
  save.mute = !save.mute;
  persist();
  sound();
  music.unlock(save.mute);
  if (!save.mute) music.cue("egg", 1);
});
function ordinal(n) {
  return n + (["", "ST", "ND", "RD"][n] || "TH");
}
function end() {
  mode = "end";
  ending = 0;
  show("hud", false);
  show("pause", false);
  show("cutscene", true);
  txt("cutscene", ordinal(g.place) + " PLACE!");
  music.state("end", g);
  music.cue("finish");
  g.pb = !save.best || g.finish < save.best;
  if (g.pb) save.best = g.finish;
  if (g.place === 1) save.wins++;
  g.page = epilogue(g, save);
  save.lastPage = g.page;
  if (!save.pages.includes(g.page)) save.pages.push(g.page);
  g.reward = 12 + g.stock * 4 + g.clears * 2 + Math.floor(g.eggs / 3) + g.bonus;
  save.cash += g.reward;
  persist();
  if (!save.low) burst(49, true);
}
function results() {
  mode = "result";
  show("cutscene", false);
  music.state("off", g);
  const rows = [
    ["Finish", g.finish.toFixed(2) + " s"],
    ["Best time", save.best.toFixed(2) + " s"],
    ["Top speed", Math.round(g.peak) + " km/h"],
    ["Eggs collected", g.eggs],
    ["Overtakes / jumps", g.passes + " / " + g.perfect],
    ["Rushes / events cleared", g.rushes + " / " + g.clears],
    ["Pension earned", "+$" + g.reward],
  ];
  modal(
    g.pb ? "NEW PERSONAL BEST" : "EGG MART GRAND PRIX",
    ordinal(g.place) + " PLACE!",
    rows
      .map(
        ([a, b]) =>
          '<div class="row">' + a + "<strong>" + b + "</strong></div>",
      )
      .join("") +
      '<p style="text-align:center;color:#69ffef">' +
      chapters[g.page][1] +
      "</p>",
    [
      ["RACE AGAIN!", start],
      [
        "Garage",
        () => {
          home();
          $("shop").click();
        },
      ],
      ["Home", home],
    ],
  );
}
function burst(n, confetti = false) {
  if (save.low) return;
  for (let j = 0; j < n; j++)
    parts.push({
      x: w / 2 + (confetti ? Math.random() - 0.5 : g.x * 0.061) * w,
      y: h * (confetti ? 0.14 : 0.64),
      dx: (Math.random() - 0.5) * 395,
      dy: -170 + Math.random() * 140,
      life: confetti ? 2.5 : 0.55,
      col: ["#ff476a", "#fff69a", "#56f4ff", "#ffba04", "#74ff8a"][j % 5],
    });
}
function say(s, p = 1, d = 0.94) {
  if (msg > 0.24 && priority > p) return;
  msg = d;
  priority = p;
  txt("banner", s);
  $("banner").animate(
    [
      { transform: "scale(.65) rotate(-5deg)" },
      { transform: "scale(1.09)" },
      { transform: "scale(1)" },
    ],
    205,
  );
}
function feedback() {
  for (const [k, n, j] of g.events) {
    music.cue(k, n, j);
    if (k === "pass") {
      say(j > 1 ? "PASS COMBO ×" + j : "SEE YA!", 2);
      quote = 1.29;
      txt("mouth", ["⊙O⊙", "•o•", "ಠ_ಠ", ">ᴗ<", "@_@", "•O•", "°Д°"][n]);
      $("mouth").style.setProperty(
        "--car",
        "#" + colors[n].toString(16).padStart(6, "0"),
      );
      txt(
        "quip",
        g.y > 1
          ? "SHE CAN FLY?!"
          : g.rush
            ? "IS THAT LEGAL?!"
            : g.puppy
              ? "BEATEN BY A DOG?!"
              : quips[n],
      );
      $("quipper").classList.add("talk");
    }
    if (k === "ready") say("RUSH READY!", 5, 1);
    if (k === "gate") {
      burst(18);
      say("CLEAN ESCAPE!", 3);
    }
    if (k === "dog") say("BISCUIT! NOOO!", 4);
    if (k === "stock") say(n === 1 ? "LAST ONE!" : n + " LEFT!", 3);
    if (k === "tier" && n >= 3)
      say(
        ["", "", "", "SHADES ON!", "TWIN JETS!", "WINGS OUT!", "SUPERSONIC!"][
          n
        ],
        2,
        0.8,
      );
    if (k === "egg") burst(4);
    if (k === "item") {
      say(names[n], 3);
      burst(17);
    }
    if (k === "hit" || k === "bump") {
      flash = 0.37;
      burst(14);
      if (!save.low) navigator.vibrate?.(28);
      say(k === "hit" ? "MY GROCERIES!" : "WATCH IT!", 2);
    }
    if (k === "cut") say(g.roof ? "SKYWAY!" : "GRANNY SHORTCUT!", 2);
    if (k === "cabbage") say("CABBAGE HIT!", 2);
    if (k === "drift")
      say(["", "NICE DRIFT!", "SUPER DRIFT!", "TURBO DRIFT!"][n], 2);
    if (k === "jump") say("HOP!", 1, 0.5);
    if (k === "ramp") say("GRANNY AIR!", 2);
    if (k === "clear") say("CLEAN JUMP!", 2);
    if (k === "skim") say("TOO CLOSE!", 1, 0.55);
    if (k === "smash" || k === "toss") {
      burst(16);
      say(k === "toss" ? "MOVE IT!" : "CRUNCH!", 2);
    }
    if (k === "deal") say("MOVE IT, SONNY!", 6, 0.64);
    if (k === "rush") {
      say(offers[g.offer][1].toUpperCase() + "!", 6, 1.16);
      if (!save.low) navigator.vibrate?.([32, 33, 65]);
      burst(25);
    }
    if (k === "zone") say(zones[n] + "!", 3);
    if (k === "final") say("LAST CALL!", 5, 1.4);
    if (k === "finish") end();
  }
  g.events.length = 0;
}
function hud() {
  let launch = mode === "launch";
  txt("stock", offers[g.offer][0] + "  •  " + g.stock + " LEFT");
  $("stock").classList.toggle("last", g.stock < 4);
  show("rush", !launch && g.ready);
  $("power").classList.toggle("ready", g.ready);
  const hazard = g.gates.find((q) => !q.done),
    dist = hazard ? hazard.s - g.s : 999;
  const danger = !launch && hazard && dist < Math.max(77, g.v * 2.1);
  show("warning", danger);
  if (danger) {
    const dir = hazard.k === "dog" ? "GO!" : cueFor(hazard, dist, g.v);
    txt(
      "warning",
      title[hazard.k] +
        "  ·  " +
        (g.rush > dist / Math.max(1, g.v) + 0.04 ? "BLAST THROUGH!" : dir),
    );
    $("warning").classList.toggle("good", !!(g.rush || hazard.k === "dog"));
  }
  $("banner").style.visibility = danger ? "hidden" : "visible";
  $("quipper").style.visibility = danger ? "hidden" : "visible";
  $("banner").classList.toggle("launch", launch);
  txt("kmh", Math.round(g.v * 3.6));
  txt("rank", g.place);
  txt("location", zones[g.zone]);
  $("roadLine").style.transform =
    "scaleX(" + Math.max(0.022, g.s / length) + ")";
  const value = launch
    ? g.taps / 14
    : g.rush
      ? g.rush / 6
      : g.prepare
        ? 1
        : g.heat / 100;
  txt(
    "sale",
    launch
      ? "START POWER"
      : g.prepare
        ? "IGNITION"
        : g.rush
          ? "TURBO GRANNY"
          : g.ready
            ? "TAP RUSH!"
            : "HALF PRICE",
  );
  txt(
    "count",
    g.rush ? g.rush.toFixed(1) + "s" : Math.round(value * 100) + "%",
  );
  $("fill").style.transform = "scaleX(" + value + ")";
  $("power").classList.toggle("hot", !!(g.rush || g.prepare));
  if (launch)
    txt("banner", "TAP FAST!\n" + Math.max(0, 2 - g.clock).toFixed(1));
  else if (!msg) txt("banner", "");
  if (!quote) $("quipper").classList.remove("talk");
  let tip = launch
    ? offers[g.offer][0] + " 50% OFF · TAP FAST!"
    : g.t < 3
      ? "Swipe left or right to steer"
      : g.t < 6
        ? "Hold to drift · release to boost"
        : g.t < 9
          ? "Swipe up to jump"
          : g.fast
            ? "Shortcut!"
            : g.rush
              ? "Smash through traffic!"
              : g.bag
                ? "Shopping bag shield"
                : g.cart
                  ? "Cart armor"
                  : g.puppy
                    ? "Biscuit is pulling!"
                    : g.glide
                      ? "Gliding!"
                      : "";
  txt(
    "hint",
    g.drift > 0.15
      ? ""
      : g.prepare
        ? "Jets armed!"
        : g.duck
          ? "DUCK!"
          : g.ready
            ? "Tap RUSH or press E"
            : tip || (g.draft ? "SLIPSTREAM" : ""),
  );
  txt(
    "drifting",
    g.drift > 0.15
      ? g.drift < 0.45
        ? "CHARGING…"
        : g.drift > 1.62
          ? "GOLD · RELEASE!"
          : g.drift > 0.96
            ? "SUPER · RELEASE!"
            : "RELEASE TO BOOST"
      : "",
  );
}
function advance(d) {
  time += d;
  if (mode === "race" || mode === "launch") {
    lag += d;
    while (lag >= dt && (mode === "race" || mode === "launch")) {
      if (mode === "launch") {
        g.clock += dt;
        g.v = 2 + g.taps * 0.83;
        if (g.clock >= 2) {
          mode = "race";
          g.v = 2.9 + g.taps * 0.817;
          if (g.taps >= 8) g.boost = 0.44;
          music.state("race", g);
          music.cue("launch");
          say(g.taps >= 8 ? "PERFECT START!" : "GO, GRANNY!", 3);
        }
      } else step(g);
      feedback();
      lag -= dt;
    }
    if (mode === "race" || mode === "launch") {
      msg = Math.max(0, msg - d);
      quote = Math.max(0, quote - d);
      flash = Math.max(0, flash - d);
      hud();
      music.update(g);
    }
  } else if (mode === "end") {
    const before = ending;
    ending += d;
    if (before < 1.19 && ending >= 1.19) {
      txt("cutscene", "PENSION +$" + g.reward);
      music.cue("sold");
    }
    if (before < 2.86 && ending >= 2.86) {
      txt("cutscene", chapters[g.page][1]);
      music.cue("end");
      burst(20, true);
    }
    if (ending > 5.23) results();
  }
  parts = parts.filter((p) => {
    p.life -= d;
    p.x += d * p.dx * unit;
    p.y += d * p.dy * unit;
    p.dy += d * 530;
    return p.life > 0;
  });
}
function draw() {
  scene.draw(g, time, mode === "garage" ? "home" : mode, save.low, ending);
  ctx.clearRect(0, 0, w, h);
  const menu = mode === "home";
  let grad = ctx.createLinearGradient(0, h * 0.7, 0, h);
  grad.addColorStop(0, "#11102a00");
  grad.addColorStop(1, menu ? "#0b0b30da" : "#0c17465c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, h * 0.7, w, 0.3 * h);
  if (menu && !save.low) {
    for (let i = 0; i < 16; i++) {
      const x = w * 0.5 + Math.sin(i * 89) * w * 0.47,
        y = h * (0.23 + 0.51 * ((i * 0.371) % 1)),
        r = unit * (1 + Math.max(0, Math.sin(i + time * 3)) ** 6 * 8);
      ctx.beginPath();
      for (let j = 0; j < 8; j++) {
        const a = j * 0.7854,
          s = j % 2 ? r * 0.225 : r;
        ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s * 1.5);
      }
      ctx.closePath();
      ctx.fillStyle = "#fffce3";
      ctx.fill();
    }
  }
  if (mode === "race" && !save.low) {
    if (g.rush || g.boost || g.puppy || g.fast || g.v > 56) {
      for (let i = 0; i < 38; i++) {
        const a = i * 2.39,
          r = 0.33 + ((i * 0.183 + time * 2.35) % 1) * 0.38;
        ctx.beginPath();
        ctx.moveTo(w * (0.5 + Math.sin(a) * r), h * (0.45 + Math.cos(a) * r));
        ctx.lineTo(
          w * (0.5 + Math.sin(a) * (r + 0.099)),
          h * (0.45 + Math.cos(a) * (r + 0.099)),
        );
        ctx.strokeStyle = g.rush
          ? ["#faea78ab", "#ff7292ba", "#77eeffb0", "#ffffffc9"][i % 4]
          : "#fff9d48e";
        ctx.lineWidth = unit * (g.rush ? 4 : 2);
        ctx.stroke();
      }
    }
    if (g.blink > 0) {
      const f = 1 - g.blink / 0.52;
      ctx.globalAlpha = 1 - f;
      ctx.strokeStyle = "#fffacf";
      ctx.lineWidth = unit * 8;
      ctx.beginPath();
      ctx.ellipse(
        w * 0.5,
        h * 0.643,
        unit * (20 + 300 * f),
        unit * (9 + 155 * f),
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (flash) {
      ctx.fillStyle = "rgba(245,31,53," + flash * 0.4 + ")";
      ctx.fillRect(0, 0, w, h);
    }
  }
  for (const p of parts) {
    ctx.fillStyle = p.col;
    ctx.globalAlpha = Math.min(1, p.life * 3);
    ctx.fillRect(p.x, p.y, 6 * unit, 9 * unit);
  }
  ctx.globalAlpha = 1;
}
$("game").onpointerdown = (e) => {
  if (mode === "end" && ending > 0.5) {
    results();
    return;
  }
  if (mode === "launch") {
    pump(g);
    return;
  }
  if (mode !== "race" || press) return;
  press = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    origin: e.clientX,
    used: false,
    t: g.t,
  };
  e.target.setPointerCapture(e.pointerId);
};
$("game").onpointermove = (e) => {
  if (!press || press.id !== e.pointerId) return;
  let dx = e.clientX - press.x,
    dy = e.clientY - press.y;
  if (dy > 26 * unit && dy > Math.abs(dx)) {
    crouch(g);
    press.used = true;
    press.y = e.clientY;
  } else if (dy < -26 * unit && -dy > Math.abs(dx)) {
    jump(g);
    press.used = true;
    press.y = e.clientY;
  } else if (Math.abs(dx) > 36 * unit) {
    const d = Math.sign(dx);
    if (g.dir !== d) release(g);
    if (g.dir === d) g.to = clamp(g.to + d, -2, 2);
    else steer(g, d);
    press.used = true;
    press.x = e.clientX;
    press.y = e.clientY;
  }
};
$("game").onpointerup = (e) => {
  if (!press || press.id !== e.pointerId) return;
  if (!press.used) steer(g, press.origin < w * 0.5 ? -1 : 1);
  release(g);
  press = null;
};
$("game").onpointercancel = () => {
  release(g);
  press = null;
};
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if ([" ", "arrowleft", "arrowright", "arrowup"].includes(k))
    e.preventDefault();
  if (e.repeat) return;
  if (k === "p" || k === "escape") {
    if (mode === "pause") resume();
    else if (mode === "home" || mode === "garage") home();
    else pause();
    return;
  }
  if (["home", "result"].includes(mode) && [" ", "enter"].includes(k)) {
    start();
    return;
  }
  if (mode === "launch") {
    pump(g);
    return;
  }
  if (mode !== "race") return;
  if (k === "e") fire(g);
  if (k === "s" || k === "arrowdown") crouch(g);
  if ([" ", "arrowup", "w"].includes(k)) jump(g);
  if (["a", "d", "arrowleft", "arrowright"].includes(k)) {
    release(g);
    steer(g, k === "a" || k === "arrowleft" ? -1 : 1);
    keys.add(k);
  }
});
addEventListener("keyup", (e) => {
  if (keys.delete(e.key.toLowerCase()) && mode === "race") release(g);
});
addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
addEventListener("contextmenu", (e) => e.preventDefault());
function frame(now) {
  const d = clamp((now - last) / 1000, 0, 0.12);
  last = now;
  if (!["pause", "result"].includes(mode)) {
    if (press && !press.used && g.t - press.t > 0.14) {
      steer(g, press.origin < w * 0.5 ? -1 : 1);
      press.used = true;
    }
    advance(d);
    draw();
  }
  requestAnimationFrame(frame);
}
sound();
home();
requestAnimationFrame(frame);
