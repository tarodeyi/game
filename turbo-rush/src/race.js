import { height, depth, bend, slope } from "./course.js";
import { jumpRamp } from "./art.js";
import { save, store, specs, award, garage } from "./garage.js";
import { generateRoad, disposeObject, courses } from "./art.js";
import { unlock, audioState, play, motor, thud, fanfare } from "./sound.js";
import * as T from "three";
import {
  arch,
  car,
  finish,
  scenery,
  place,
  path,
  yaw,
  obstacle,
} from "./art.js";
const $ = (s) => document.getElementById(s),
  canvas = $("game");
let ren;
try {
  ren = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
} catch (e) {
  $("home").hidden = true;
  $("tools").hidden = false;
  $("tools").style.display = "none";
  $("modal").hidden = false;
  $("panel").textContent =
    "请用支持 WebGL 2 的浏览器打开游戏，并开启硬件加速。";
  throw e;
}
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(58, 1, 0.08, 320),
  cpuNames = ["你", "闪电", "薄荷", "紫电", "流星", "青焰"];
let landscape,
  theme = save.last,
  ready = false;
function nextTrack() {
  if (ready) return;
  if (landscape) disposeObject(landscape.scene);
  // Draw each theme once per tour and avoid a repeat at the boundary.
  const candidates = courses
    .map((_, i) => i)
    .filter((i) => !save.tour.includes(i) && i !== save.last);
  theme = save.last < 0 ? 0 : candidates[rand(candidates.length)];
  generateRoad();
  landscape = scenery(scene, theme);
  $("route").textContent = courses[theme];
  place(line, 0, 2300);
  ready = true;
}

const tracks = [-3.9, 0, 3.9],
  teams = [0xff2a26, 0x109bff, 0x38e5a1, 0xad54fc, 0xffaf0a, 0x14d7ff],
  names = ["冲刺", "护盾", "磁吸"],
  paint = ["#e72f47", "#0177ec", "#dd8c00"];
const cars = teams.map((color) =>
  [0, 1, 2, 3].map((l) => {
    let g = car(color, l);
    scene.add(g);
    g.visible = false;
    return g;
  }),
);
const airShadows = teams.map(() => {
  const m = new T.Mesh(
    new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({
      color: 0x071430,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  m.geometry.rotateX(-Math.PI / 2);
  scene.add(m);
  m.visible = false;
  return m;
});
let fitted = "";
function fit(kit) {
  const id = JSON.stringify(kit);
  if (fitted === id) return;
  fitted = id;
  teams[0] = kit.color;
  cars[0].forEach(disposeObject);
  cars[0] = [0, 1, 2, 3].map((l) => {
    const g = car(kit.color, l, kit);
    g.visible = false;
    scene.add(g);
    return g;
  });
}
function previewHero() {
  const hero = cars[0][1];
  hero.visible = true;
  hero.boost.visible = mode === "shop" && save.fire;
  place(hero, 0, 0);
  hero.rotation.z = 0;
  hero.shade.visible = true;
}
const gates = [0, 1, 2].map(arch),
  block = obstacle(),
  gold = new T.Mesh(
    new T.TorusGeometry(0.49, 0.122, 7, 22),
    new T.MeshBasicMaterial({ color: 0xffdd21 }),
  );
const ribbon = new T.Group();
scene.add(ribbon);
const line = finish();
scene.add(line);
place(line, 0, 2300);
let racers = [],
  events = [],
  gateset = [],
  views = [],
  mode = "home",
  t = 0,
  paused = false,
  muted = false;
const contacts = new Set(),
  touches = new Map(),
  keys = new Set();
const HP = 5,
  players = 1;
function mix() {
  audioState(mode === "race" && !paused, muted);
}
function icon() {
  $("sound").innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="' +
    (muted ? "M16 10l5 5m0-5-5 5" : "M16 8q4 4 0 8m3-11q7 7 0 14") +
    '"/></svg>';
}
icon();
$("sound").onclick = () => {
  unlock();
  muted = !muted;
  mix();
  icon();
  play(600);
};
const rand = (n) => Math.floor(Math.random() * n);
let ramps = [];
function makeCourse() {
  for (const r of ramps) disposeObject(r.body);
  ramps = [];
  ribbon.clear();
  events = [];
  gateset = [];
  function spawn(m, x, s, y = 0) {
    const a = m.clone();
    place(a, x, s, y);
    ribbon.add(a);
    return a;
  }
  function addRamp(s, lane) {
    const body = jumpRamp(tracks[lane], s);
    ribbon.add(body);
    const ramp = { s, lane, kind: "ramp", body };
    ramps.push(ramp);
    events.push(ramp);
  }
  function barrier(s, lane) {
    events.push({
      s,
      kind: "block",
      lane,
      body: spawn(block, tracks[lane], s),
    });
  }
  // Learn the launch on an optional centre ramp before the first gate.
  addRamp(85, 1);
  barrier(103, 1);
  for (let i = 0; i < 7; i++) {
    const s = 175 + 300 * i + rand(47),
      p = [0, 1, 2];
    for (let j = 2; j > 0; j--) {
      let k = rand(j + 1);
      [p[j], p[k]] = [p[k], p[j]];
    }
    p.forEach((v, k) => spawn(gates[v], tracks[k], s));
    const e = {
      arches: ribbon.children.slice(-3),
      s,
      kind: "gate",
      p,
      first: rand(3),
      second: rand(3),
    };
    events.push(e);
    gateset.push(e);
    for (let j = 0; j < 2; j++) {
      const lane = j ? e.second : e.first,
        other = (lane + 1 + rand(2)) % 3;
      for (let k = 0; k < 4; k++) {
        let dist = s + 40 + j * 118 + k * 13 + rand(4);
        events.push({
          s: dist,
          kind: "ring",
          lane,
          mesh: spawn(gold, tracks[lane], dist, 1.07),
        });
      }
      const dist = s + 98 + j * 118 + rand(14);
      const fly = j === 1 && i % 2 === 0;
      if (fly) addRamp(dist - 18, other);
      barrier(dist, other);
      if (j === 0 && i % 2 === 1) {
        // Two staggered chicanes. Each wall leaves one lane open.
        const free = lane,
          alternate = (free + (rand(2) ? 1 : 2)) % 3;
        barrier(dist, 3 - other - free);
        for (let k = 0; k < 3; k++) if (k !== alternate) barrier(dist + 44, k);
      }
    }
  }
  events.sort((a, b) => a.s - b.s);
}
function modal(html) {
  $("panel").innerHTML = html;
  $("modal").hidden = false;
  $("tools").style.display = "none";
}
function close() {
  $("modal")
    .querySelectorAll(".spark")
    .forEach((el) => el.remove());
  $("modal").hidden = true;
  $("tools").style.display = "flex";
}
function home() {
  close();
  mode = "home";
  mix();
  clearInputs();
  paused = false;
  $("garage").hidden = true;
  $("drive").hidden = true;
  nextTrack();
  store();
  fit(specs());
  views = [];
  $("views").innerHTML = "";
  $("counter").hidden = true;
  $("home").hidden = false;
  $("pause").hidden = true;
  $("help").hidden = false;
  racers = [];
  smoke.visible = false;
  airShadows.forEach((m) => (m.visible = false));
  ribbon.visible = false;
  cars.flat().forEach((g) => (g.visible = false));
  line.visible = false;
  previewHero();
}
function shop() {
  if (mode !== "home") home();
  mode = "shop";
  $("home").hidden = true;
  $("garage").hidden = false;
  $("tools").style.display = "none";
  garage(
    (kit) => {
      fit(kit);
      previewHero();
      cars[0][1].boost.visible = !!kit.fire;
    },
    home,
    () => {
      unlock();
      play(770, 0.2, 1030);
    },
  );
}
$("shop").onclick = $("balance").onclick = shop;
$("help").onclick = () => {
  modal(
    '<h2>极速巡回</h2><p><em>与五名电脑车手竞速。抢先冲过 2300 米终点，或坚持到只剩你一辆车。</em></p><p>左右按钮或滑动换道。长按加速消耗氮气。点漂移滑向相邻车道，出弯获得氮气和短冲刺。先点方向再漂移可指定方向。</p><p>点跳跃越过路障或车辆，空中可以换道。青色箭头跳台自动弹射。看黄箭头选弯道内侧，连续路障间提前换道。</p><p>红门冲刺，蓝门加盾，金门磁吸能量环。撞车扣一格耐久，耗尽即淘汰。每穿两道门进化一次。</p><p>比赛按名次、金环、超车和漂移奖励积分，改装在本机保存。键盘可用方向键、空格加速和 Shift 漂移，↑ 或 J 跳跃。</p><button id="ok" class="primary">知道了</button>',
  );
  $("ok").onclick = close;
};
function start() {
  unlock();
  close();
  paused = false;
  mode = "race";
  nextTrack();
  save.last = theme;
  save.tour.push(theme);
  if (save.tour.length === courses.length) save.tour = [];
  ready = false;
  store();
  fit(specs());
  $("drive").hidden = false;
  t = -3;
  clearInputs();
  contacts.clear();
  mix();
  last = performance.now();
  $("counter").hidden = false;
  $("counter").textContent = "3";
  $("home").hidden = true;
  $("pause").hidden = false;
  $("help").hidden = true;
  makeCourse();
  ribbon.visible = true;
  cars.flat().forEach((g) => (g.visible = false));
  racers = teams.map((color, i) => ({
    i,
    s: [0, 7, 6, -7, -8, -14][i],
    swing: 0,
    lift: 0,
    flight: 0,
    airTime: 0,
    jumpLock: 0,
    launchHeight: 0,
    airPitch: 0,
    land: 0,
    cleared: 0,
    onRamp: false,
    driftLock: 0,
    drifts: 0,
    prevDir: 1,
    driftBoost: 0,
    pace: 0,
    nitroUntil: 0,
    lane: [1, 2, 0, 0, 2, 1][i],
    x: tracks[[1, 2, 0, 0, 2, 1][i]],
    speed: 0,
    hp: HP,
    out: 0,
    safe: 0,
    steer: 0,
    turn: null,
    target: [1, 2, 0, 0, 2, 1][i],
    fuel: 100,
    nitro: false,
    spent: false,
    thrust: 0,
    shake: 0,
    passes: 0,
    rings: 0,
    chain: 0,
    exitAt: 0,
    popUntil: 0,
    pop: "",
    lv: 0,
    count: 0,
    shield: i === 0 ? save.guard : 0,
    mag: 0,
    boost: 0,
    slow: 0,
    next: 0,
    done: 0,
    aiAt: 0,
    aiFactor: 1.02 - 0.009 * i + Math.random() * 0.018,
    until: 0,
    text: "",
  }));
  $("views").innerHTML = "";
  views = racers.slice(0, 1).map(() => {
    const v = document.createElement("div");
    v.className = "hud";
    v.innerHTML =
      '<div class="rank"></div><div class="bar"><b></b><span></span></div><div class="stat"></div><div class="notice"></div><div class="choices"></div><div class="speed"></div><div class="panelcar"><div class="hp"><span>耐久</span><div></div></div><div class="fuel"><span>长按氮气</span><div><b></b></div></div></div><div class="motion"></div><div class="flash"></div><div class="pop"></div><div class="startText"></div>';
    for (const r of racers) {
      const marker = document.createElement("i");
      marker.style.background = "#" + teams[r.i].toString(16).padStart(6, "0");
      if (r.i === $("views").children.length) marker.className = "me";
      v.children[1].append(marker);
    }
    v.rivals = racers.map(() => {
      const meter = document.createElement("div");
      meter.className = "rival";
      meter.hidden = true;
      meter.innerHTML = "<b></b>";
      v.append(meter);
      return meter;
    });
    v.querySelector(".hp div").innerHTML = "<i></i>".repeat(HP);
    v.querySelector(".motion").innerHTML = Array.from(
      { length: 24 },
      (_, i) =>
        '<i style="--angle:' +
        15 * i +
        "deg;--delay:-" +
        (i % 7) * 0.04 +
        's"></i>',
    ).join("");
    $("views").append(v);
    return v;
  });
  resize();
  last = performance.now();
  play(390);
}
$("one").onclick = start;
function pause() {
  if (mode !== "race") return;
  if (paused) {
    close();
    paused = false;
    last = performance.now();
    unlock();
    mix();
    return;
  }
  paused = true;
  clearInputs();
  mix();
  modal(
    '<h2>比赛暂停</h2><button class="primary" id="go">继续比赛</button><button class="secondary" id="retry">重新开跑</button><button class="secondary" id="quit">返回首页</button>',
  );
  $("go").onclick = pause;
  $("retry").onclick = () => start();
  $("quit").onclick = home;
}
$("pause").onclick = pause;
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "race" && !paused) pause();
});
function resize() {
  ren.setPixelRatio(Math.min(1.6, devicePixelRatio));
  ren.setSize(innerWidth, innerHeight, false);
}
addEventListener("resize", resize);
const clamp = (x, m, M) => Math.min(M, Math.max(m, x));
function clearInputs() {
  touches.clear();
  for (const b of document.querySelectorAll("#drive button"))
    b.classList.remove("down");
  heldKeys.clear();
  keys.clear();
}
function move(i, d) {
  if (mode !== "race" || paused || racers[i].out) return;
  const r = racers[i];
  if (r.swing > 0) return;
  r.prevDir = d;
  const lane = clamp(r.lane + d, 0, 2);
  if (r.lane !== lane) {
    r.lane = lane;
    play(320, 0.105, 165);
  }
}
function steer(r, dt) {
  // End every lane change with exact position, heading and zero roll.
  if (r.target !== r.lane) {
    r.target = r.lane;
    r.turn = {
      x: r.x,
      time: 0,
      duration: 0.31 + (0.08 * Math.abs(r.x - tracks[r.lane])) / 3.9,
    };
  }
  if (!r.turn) return;
  const m = r.turn,
    f = Math.min(1, (m.time += dt) / m.duration);
  const dx = tracks[r.target] - m.x;
  r.x = m.x + dx * f * f * (3 - 2 * f);
  r.steer = clamp(dx / 3.9, -1, 1) * 4 * f * (1 - f);
  if (f === 1) {
    r.x = tracks[r.target];
    r.turn = null;
    r.steer = 0;
  }
}
const heldKeys = new Map();
function drift() {
  if (mode !== "race" || paused || t < 0) return;
  const r = racers[0];
  if (r.driftLock > 0 || r.out || r.flight || r.onRamp) return;
  if (!r.turn && r.lane === r.target) {
    let d = r.lane === 0 ? 1 : r.lane === 2 ? -1 : r.prevDir;
    r.lane += d;
  }
  r.prevDir = Math.sign(tracks[r.lane] - r.x) || r.prevDir;
  r.swing = 0.69;
  r.driftLock = 3.3;
  r.target = r.lane;
  r.turn = { x: r.x, time: 0, duration: 0.69 };
  play(940, 0.43, 185);
  flash(r, "#ffa336");
}
function launch(r, ramp = false) {
  if (
    mode !== "race" ||
    paused ||
    t < 0 ||
    r.out ||
    r.flight ||
    (!ramp && r.jumpLock > 0)
  )
    return;
  r.flight = ramp ? 1.32 : 1.08;
  r.airTime = 0;
  r.jumpLock = ramp ? 1.85 : 2.1;
  r.launchHeight = ramp ? 1.25 : r.lift;
  r.peak = ramp ? 3.7 : 2.8;
  r.lift = r.launchHeight;
  if (!r.i) {
    play(245, 0.32, 1080);
    if (ramp) {
      flash(r, "#2ceeca");
      pop(r, "跳台飞跃！");
    }
  }
}
function airborne(r, dt) {
  r.jumpLock = Math.max(0, r.jumpLock - dt);
  r.land = Math.max(0, r.land - dt);
  r.onRamp = false;
  if (r.flight) {
    r.airTime += dt;
    const u = Math.min(1, r.airTime / r.flight);
    r.lift = r.launchHeight * (1 - u) + 4 * r.peak * u * (1 - u);
    r.airPitch = 0.21 * Math.sin(u * Math.PI * 2);
    if (u >= 1) {
      r.flight = 0;
      r.lift = 0;
      r.airPitch = 0;
      r.land = 0.22;
      if (!r.i) play(126, 0.16, 54);
    }
  } else {
    const ramp = ramps.find(
      (e) =>
        e.s >= r.s && e.s - r.s <= 10 && Math.abs(r.x - tracks[e.lane]) < 1.92,
    );
    r.onRamp = !!ramp;
    r.lift = ramp ? (10 - ramp.s + r.s) * 0.125 : 0;
    r.airPitch = ramp ? 0.124 : 0;
  }
}
function wantsNitro(r) {
  if (r.i) return t < r.nitroUntil;
  if (keys.has(" ") || Array.from(heldKeys.values()).includes("nitro"))
    return true;
  for (const a of touches.values()) if (t - a.at >= 0.22) return true;
  return false;
}
for (const btn of document.querySelectorAll("#drive button")) {
  btn.oncontextmenu = (e) => e.preventDefault();
  btn.onpointerdown = (e) => {
    e.preventDefault();
    if (mode !== "race" || paused || e.button !== 0) return;
    btn.setPointerCapture(e.pointerId);
    heldKeys.set(e.pointerId, btn.id);
    btn.classList.add("down");
    if (btn.id === "left" || btn.id === "right")
      move(0, btn.id === "left" ? -1 : 1);
    if (btn.id === "drift") drift();
    if (btn.id === "jump") launch(racers[0]);
  };
  btn.onlostpointercapture =
    btn.onpointerup =
    btn.onpointercancel =
      (e) => {
        heldKeys.delete(e.pointerId);
        if (!Array.from(heldKeys.values()).includes(btn.id))
          btn.classList.remove("down");
      };
  btn.onclick = (e) => {
    if (e.detail === 0) {
      if (btn.id === "drift") drift();
      if (btn.id === "jump") launch(racers[0]);
      if (["left", "right"].includes(btn.id))
        move(0, btn.id === "left" ? -1 : 1);
    }
  };
}
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "escape" && !e.repeat) {
    if (mode === "shop") home();
    else if (mode === "home") close();
    else pause();
    return;
  }
  if (mode !== "race" || paused || e.repeat) return;
  if (k === "arrowup" || k === "j") {
    e.preventDefault();
    launch(racers[0]);
    return;
  }
  if (k === " " || k === "shift") {
    e.preventDefault();
    if (k === "shift") drift();
    else keys.add(k);
  }
  if (k === "arrowleft" || k === "a") move(0, -1);
  if (k === "arrowright" || k === "d") move(0, 1);
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", clearInputs);
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  if (mode !== "race" || paused || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, { x: e.clientX, at: t });
};
canvas.onpointermove = (e) => {
  const o = touches.get(e.pointerId);
  if (o && Math.abs(e.clientX - o.x) > Math.min(54, innerWidth * 0.085)) {
    move(0, Math.sign(e.clientX - o.x));
    o.x = e.clientX;
  }
};
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e) => touches.delete(e.pointerId);
function pop(r, text) {
  if (r.i >= players) return;
  r.pop = text;
  r.popUntil = t + 0.78;
  const tag = views[r.i].querySelector(".pop");
  tag.getAnimations().forEach((a) => a.cancel());
  tag.animate(
    [
      { opacity: 0, translate: "0 10px" },
      { opacity: 1, translate: "0 0", offset: 0.2 },
      { opacity: 1, offset: 0.72 },
      { opacity: 0, translate: "0 -8px" },
    ],
    780,
  );
}
function flash(r, color) {
  if (r.i >= players) return;
  const f = views[r.i].querySelector(".flash");
  f.style.color = color;
  f.animate([{ opacity: 0.95 }, { opacity: 0 }], 440);
}
function nitrous(r, dt) {
  const held = wantsNitro(r);
  if (!held) r.spent = false;
  const active = held && !r.spent && r.fuel > 0;
  if (active && !r.nitro && r.i < players) {
    play(115, 0.37, 740);
    flash(r, "#44edff");
  }
  r.nitro = active;
  if (active) {
    r.fuel = Math.max(0, r.fuel - dt * 20 * (r.i ? 1 : 1 - 0.08 * save.tank));
    if (!r.fuel) {
      r.spent = true;
      r.nitro = false;
      pop(r, "松手回充");
    }
  } else if (!held) r.fuel = Math.min(100, r.fuel + dt * 3);
  r.thrust += (Number(r.nitro) - r.thrust) * (1 - Math.exp(-dt * 10));
}
function note(r, text, hz) {
  r.text = text;
  r.until = t + 1.25;
  if (r.i < players) play(hz, 0.22);
}
function burst(target, celebrate) {
  for (let j = 0; j < (celebrate ? 64 : 23); j++) {
    const el = document.createElement("i"),
      ang = Math.random() * Math.PI * 2;
    el.className = "spark";
    el.style.background = ["#fff777", "#ff4550", "#76fdff", "#fff", "#ffad05"][
      j % 5
    ];
    if (celebrate) {
      el.style.left = Math.random() * 100 + "%";
      el.style.top = "-12%";
    }
    target.append(el);
    const x = celebrate ? Math.sin(ang) * 110 : Math.sin(ang) * 145,
      y = celebrate ? innerHeight * 1.25 : Math.cos(ang) * 130;
    el.animate(
      [
        { opacity: 1, transform: "translate(0,0)" },
        {
          opacity: celebrate ? 0.9 : 0,
          transform: "translate(" + x + "px," + y + "px) rotate(485deg)",
        },
      ],
      {
        duration: celebrate ? 1600 + Math.random() * 1200 : 525,
        easing: celebrate ? "ease-in" : "ease-out",
      },
    ).onfinish = () => el.remove();
  }
}
function hit(r, e) {
  let lane = clamp(Math.round(r.x / 3.9) + 1, 0, 2);
  if (e.kind === "ramp") {
    if (e.lane === lane) launch(r, true);
    return;
  }
  if (e.kind === "gate") {
    const k = e.p[lane];
    if (k === 0) r.boost += 4;
    if (k === 1) {
      r.shield = Math.min(2, r.shield + 1);
      r.boost += 2;
    }
    if (k === 2) r.mag = 9;
    r.count++;
    flash(r, ["#ff572b", "#3dbeff", "#ffdd19"][k]);
    if (r.count % 2 === 0) {
      r.lv++;
      if (r.i < players) {
        burst(views[r.i], false);
        play(880, 0.26, 1047, 0.1);
        play(1175, 0.32, 1397, 0.23);
      }
    }
    note(
      r,
      (r.count % 2 ? "" : "进化！ ") + names[k] + [" 4s", " +1", " 9s"][k],
      600 + 100 * r.lv,
    );
  } else if (e.kind === "ring" && (r.mag > 0 || lane === e.lane)) {
    r.fuel = Math.min(100, r.fuel + 12);
    r.rings++;
    r.chain = t < r.exitAt ? r.chain + 1 : 1;
    r.exitAt = t + 1;
    if (r.fuel > 18) r.spent = false;
    pop(r, "金环 ×" + r.chain + (r.fuel >= 100 ? "  氮气已满" : "  氮气 +12%"));
    if (r.i < players) {
      play(810 + (e.s % 400), 0.1);
      views[r.i].querySelector(".speed").animate(
        [
          { color: "#ffed43", scale: "1.1" },
          { color: "white", scale: "1" },
        ],
        230,
      );
    }
  } else if (e.kind === "block" && lane === e.lane) {
    if (r.lift > 1.06) {
      r.cleared++;
      if (!r.i) {
        pop(r, "飞越路障！");
        play(812, 0.18, 1300);
      }
      return;
    }
    if (r.shield) {
      r.shield--;
      note(r, "护盾抵挡", 450);
      flash(r, "#3de9ff");
    } else {
      r.slow = 1.55;
      note(r, "路障减速", 95);
      flash(r, "#ff9100");
      r.shake = 0.25;
      if (r.i < players) thud();
    }
  }
  r.boost = Math.min(8, r.boost);
}
function bump(r, rear) {
  if (r.safe > 0 || r.out) return;
  r.safe = r.i ? 2 : 3.5;
  if (r.shield > 0) {
    r.shield--;
    note(r, "护盾抵挡", 530);
    flash(r, "#51eaff");
    return;
  }
  r.hp--;
  r.shake = 0.35;
  r.slow = Math.max(r.slow, rear ? 0.75 : 0.3);
  note(r, "撞车  耐久 −1", 98);
  flash(r, "#ff3737");
  if (r.i < players) thud();
  if (!r.hp) {
    r.out = t;
    r.speed = 0;
    r.nitro = false;
    r.boost = 0;
    r.thrust = 0;
    if (r.i < players) views[r.i].classList.add("eliminated");
    for (const other of racers.slice(0, players))
      if (!other.out) pop(other, driver(r) + " 已淘汰");
  }
}
function collisions() {
  for (const a of racers)
    for (const b of racers) {
      if (a.i >= b.i || a.out || b.out || a.done || b.done) continue;
      const pair = a.i * teams.length + b.i,
        dx = Math.abs(a.x - b.x),
        ds = Math.abs(a.s - b.s);
      // A sustained contact counts once. Require visible separation before rearming.
      if (dx > 2.45 || ds > 4.5) contacts.delete(pair);
      if (dx < 1.9 && ds < 3.32 && Math.abs(a.lift - b.lift) > 1.4)
        contacts.add(pair);
      if (dx < 1.9 && ds < 3.32 && !contacts.has(pair)) {
        contacts.add(pair);
        bump(a, a.s <= b.s);
        bump(b, b.s <= a.s);
      }
    }
}
function step(dt) {
  const old = t;
  t += dt;
  if (t < 0) {
    if (Math.ceil(-old) !== Math.ceil(-t)) play(390);
    $("counter").textContent = Math.ceil(-t);
  } else {
    if (old < 0) {
      play(820, 0.35);
      $("counter").textContent = "GO!";
    }
    if (t > 0.6) $("counter").hidden = true;
  }
  const before = racers.slice(0, players).map(position);
  for (const r of racers) {
    if (r.out || r.done) continue;
    const ai = r.i >= players;
    if (ai) cpu(r, dt);
    steer(r, dt);
    if (t < 0) continue;
    for (const k of ["boost", "mag", "slow", "safe", "shake"])
      r[k] = Math.max(0, r[k] - dt);
    nitrous(r, dt);
    r.swing = Math.max(0, r.swing - dt);
    r.driftLock = Math.max(0, r.driftLock - dt);
    r.driftBoost = Math.max(0, r.driftBoost - dt);
    if (!ai && r.drifting && !r.swing) {
      r.drifts++;
      r.driftBoost = 1.15;
      r.fuel = Math.min(100, r.fuel + (save.blade ? 24 : 16));
      pop(r, "漂移冲刺 · 氮气 +" + (save.blade ? 24 : 16) + "%");
      play(370, 0.24, 850);
    }
    r.drifting = r.swing > 0;
    const base = 29 + r.lv + (r.boost > 0 ? 9 : 0) + r.thrust * 13;
    const target = ai
      ? cpuSpeed(r, base, dt)
      : base + 1.2 * save.engine + (r.driftBoost ? 7 : 0) - (r.swing ? 3 : 0);
    r.speed = Math.min(t * 17, target) * (r.slow > 0 ? 0.49 : 1);
    // The inner wheels cover less distance per metre of track centreline.
    const radiusFactor = clamp(1 + r.x * bend(r.s), 0.905, 1.095);
    const progress = r.speed / radiusFactor;
    r.s += progress * dt;
    airborne(r, dt);
    while (events[r.next] && events[r.next].s <= r.s) hit(r, events[r.next++]);
    if (r.s >= 2300) {
      r.done = Math.round((t - (r.s - 2300) / progress) * 1000) / 1000;
      r.s = 2300;
      r.speed = 0;
    }
  }
  if (t < 0) return;
  if (t > 3) collisions();
  for (let i = 0; i < players; i++) {
    const r = racers[i],
      rank = position(r);
    if (!r.out && rank < before[i] && r.safe <= 0 && t > 1.7) {
      r.passes += before[i] - rank;
      pop(r, rank === 1 ? "冲到第一！" : "超车！ 第 " + rank + " 名");
      play(495, 0.14, 680);
      play(720, 0.2, 950, 0.09);
    }
  }
  const live = racers.filter((r) => !r.out);
  if (live.some((r) => r.done)) finishRace("line");
  else if (live.length <= 1) finishRace(live.length ? "last" : "draw");
  else if (live.every((r) => r.i >= players)) finishRace("out");
}
const order = () =>
  [...racers].sort(
    (a, b) =>
      Number(!!a.out) - Number(!!b.out) ||
      b.out - a.out ||
      (a.done || Infinity) - (b.done || Infinity) ||
      b.s - a.s,
  );
function position(r) {
  return order().findIndex((p) => p === r || (p.done && p.done === r.done)) + 1;
}
function driver(r) {
  return cpuNames[r.i];
}
function finishRace(why) {
  mode = "end";
  mix();
  clearInputs();
  $("counter").hidden = true;
  const list = order(),
    w = list[0],
    winners =
      why === "line"
        ? list.filter((p) => p.done === w.done)
        : why === "last"
          ? [w]
          : [];
  const won = winners.some((p) => p.i < players);
  const title =
    why === "out"
      ? "耐久耗尽 · 淘汰"
      : why === "draw"
        ? "全员淘汰 · 平局"
        : winners.length > 1
          ? "并列冠军！"
          : won
            ? "胜利！"
            : racers[0].out
              ? "耐久耗尽 · 淘汰"
              : "挑战失败";
  const reason =
    why === "line"
      ? winners.map(driver).join("、") + "率先冲过 2300 米终点"
      : why === "last"
        ? driver(w) + "成为最后一辆在场赛车"
        : why === "draw"
          ? "所有赛车的耐久都已耗尽"
          : "玩家已全部淘汰，比赛结束";
  const me = racers[0],
    reward = award(me, position(me));
  $("drive").hidden = true;
  fanfare(won);
  modal(
    "<h2>" +
      title +
      '</h2><div class="reason">' +
      reason +
      "</div>" +
      list
        .map(
          (r) =>
            '<div class="row" style="color:' +
            (r.i < players ? "#ffeb66" : "#fff") +
            '"><span>' +
            position(r) +
            "　" +
            driver(r) +
            "</span><span>" +
            (r.done
              ? r.done.toFixed(3) + " 秒"
              : r.out
                ? "淘汰 · " + Math.floor(r.s) + " m"
                : why === "last"
                  ? "胜出 · " + Math.floor(r.s) + " m"
                  : Math.floor(r.s) + " m") +
            "</span></div>",
        )
        .join("") +
      '<div class="summary">' +
      racers
        .slice(0, players)
        .map(
          (r) =>
            driver(r) +
            "　超车 " +
            r.passes +
            " 次 · 金环 " +
            r.rings +
            " 枚 · 漂移 " +
            r.drifts +
            " 次 · 耐久 " +
            r.hp +
            "/" +
            HP,
        )
        .join("<br>") +
      '<div class="reward">本局 +' +
      reward +
      " 积分　余额 " +
      save.points +
      '</div></div><button id="retry" class="primary">下一站</button><button id="quit" class="secondary">返回首页</button><button id="garageLink" class="shopLink">进入改装商店 ›</button>',
  );
  $("garageLink").onclick = shop;
  if (won) burst($("modal"), true);
  $("retry").onclick = () => start();
  $("quit").onclick = home;
}
function hud(r) {
  let v = views[r.i],
    [rank, bar, stat, notice, choices, speed] = v.children;
  rank.innerHTML = position(r) + "<small> / " + teams.length + "</small>";
  bar.firstChild.style.width = Math.max(0, r.s / 23) + "%";
  bar.children[1].textContent = Math.floor(r.s) + " / 2300 m";
  for (const p of racers)
    bar.children[p.i + 2].style.left = Math.max(0, p.s / 23) + "%";
  stat.textContent =
    "Lv." +
    (r.lv + 1) +
    (r.lv < 3 ? "　进化 " + (r.count % 2) + "/2" : "　MAX") +
    (r.shield ? "　盾 ×" + r.shield : "") +
    (r.mag ? "　磁吸 " + Math.ceil(r.mag) + "s" : "") +
    (r.boost ? "　冲刺 " + r.boost.toFixed(1) + "s" : "");
  speed.innerHTML = Math.round(r.speed * 3.6) + " <small>km/h</small>";
  const e = gateset.find((e) => e.s > r.s);
  const preview = e && e.s - r.s < 120 && !r.out;
  notice.textContent = r.out
    ? "耐久耗尽 · 已淘汰"
    : t < 0
      ? "率先冲线或淘汰所有对手！"
      : t < r.until
        ? r.text
        : t < 2.5
          ? "长按加速 · 点漂移换道"
          : preview
            ? "金环在" +
              ["左", "中", "右"][e.first] +
              "道 → " +
              ["左", "中", "右"][e.second] +
              "道"
            : r.s > 2100
              ? "最后 " + Math.ceil(2300 - r.s) + " 米 · 冲线！"
              : r.hp === 1
                ? "仅剩 1 格耐久"
                : "";
  const tag = v.querySelector(".pop");
  tag.textContent = t < r.popUntil && !r.out ? r.pop : "";
  v.querySelector(".fuel b").style.width = r.fuel + "%";
  v.querySelector(".fuel span").textContent = r.nitro
    ? "喷射中"
    : r.spent
      ? "松手回充"
      : "长按氮气";
  v.querySelector(".startText").textContent =
    t < 0 ? courses[theme] + " · 2300 米" : "";
  const upcoming = events.slice(r.next, r.next + 9);
  const ramp = upcoming.find((v) => v.kind === "ramp" && v.s - r.s < 68);
  const wall = upcoming.find(
    (v) =>
      v.kind === "block" &&
      v.lane === r.lane &&
      v.s - r.s < Math.max(23, r.speed * 0.95),
  );
  if (t >= 0 && !r.out && r.until <= t) {
    if (r.flight) notice.textContent = "腾空 " + r.lift.toFixed(1) + " m";
    else if (ramp)
      notice.textContent =
        ["左道", "中道", "右道"][ramp.lane] +
        "跳台 · " +
        Math.ceil(ramp.s - r.s) +
        " m";
    else if (wall && wall.s - r.s > 4)
      notice.textContent =
        r.jumpLock > 0 ? "前方路障 · 换道" : "前方路障 · 点跳跃";
    else if (!preview && t > 2.5 && r.s < 2100) {
      const turn = bend(r.s + 17);
      if (Math.abs(turn) > 0.013)
        notice.textContent =
          turn > 0 ? "‹ 左弯 · 靠左更快" : "右弯 · 靠右更快 ›";
    }
  }
  $("jump").disabled = t < 0 || r.jumpLock > 0;
  $("jump").querySelector("span").textContent =
    r.jumpLock > 0 ? r.jumpLock.toFixed(1) + "s" : "跳跃";
  $("jump").classList.toggle("hinted", !!wall && !r.jumpLock);
  $("drift").disabled = t < 0 || r.driftLock > 0 || !!r.flight || r.onRamp;
  $("drift").querySelector("span").textContent = r.driftLock
    ? r.driftLock.toFixed(1) + "s"
    : "漂移";
  $("nitro").classList.toggle("empty", !!r.spent);
  v.classList.toggle("firing", r.nitro);
  v.classList.toggle("low", r.hp <= 1);
  v.querySelectorAll(".hp i").forEach((el, j) =>
    el.classList.toggle("gone", j >= r.hp),
  );
  for (const p of racers) bar.children[p.i + 2].hidden = !!p.out;
  choices.innerHTML = preview
    ? e.p
        .map(
          (k, j) =>
            '<b class="' +
            (j === r.lane ? "sel" : "") +
            '" style="background:' +
            paint[k] +
            '">' +
            names[k] +
            "</b>",
        )
        .join("")
    : "";
}
function draw(i, now) {
  const w = innerWidth,
    h = innerHeight,
    a = w / h;
  ren.setViewport(0, 0, w, h);
  ren.setScissor(0, 0, w, h);
  cam.aspect = a;
  cam.clearViewOffset();
  if (mode === "home" || mode === "shop") {
    landscape.update(0);
    if (mode === "shop")
      cam.setViewOffset(
        w,
        h,
        a >= 0.8 ? w * 0.24 : 0,
        a >= 0.8 ? h * 0.06 : h * 0.265,
        w,
        h,
      );
    cam.fov = 49;
    const dist = Math.max(
      mode === "shop" ? (a >= 0.8 ? 10 : 9.8) : 8.2,
      4.78 / a,
    );
    const rot = 0.5 + 0.06 * Math.sin(now * 0.0006);
    cam.position.set(
      Math.sin(rot) * dist,
      1.02 + 0.226 * dist,
      Math.cos(rot) * dist,
    );
    cam.lookAt(-0.2, 0.76 + dist * 0.061, 0.08);
  } else {
    const owner = racers[i],
      r = owner.out ? order()[0] : owner;
    landscape.update(r.s);
    for (const p of racers) {
      const g = cars[p.i][p.lv],
        dx = p.steer;
      g.visible =
        p === r ||
        (!p.out &&
          !p.done &&
          p.s > r.s - 3 &&
          !(p.s - r.s < 2.5 && Math.abs(r.x - p.x) < 2.3));
      place(g, p.x, p.s, p.lift);
      g.rotation.x += p.airPitch;
      g.shade.visible = p.lift < 0.04;
      const shadow = airShadows[p.i];
      shadow.visible = g.visible && !g.shade.visible;
      if (shadow.visible) {
        place(shadow, p.x, p.s, 0.05);
        shadow.scale.set(1.3 + p.lift * 0.07, 1, 2.14 + p.lift * 0.08);
        shadow.material.opacity = 0.43 - 0.05 * p.lift;
      }
      g.rotation.y -= dx * 0.195;
      g.rotation.z = -dx * 0.07;
      if (p.swing) {
        const slide = Math.sin((Math.PI * p.swing) / 0.69);
        g.rotation.y -= slide * p.prevDir * 0.38;
        g.rotation.z -= slide * p.prevDir * 0.05;
      }
      g.boost.visible = p.boost > 0 || p.nitro || p.driftBoost > 0;
      g.boost.scale.z = (p.nitro ? 1.64 : 1) + Math.sin(now * 0.04) * 0.075;
      g.boost.position.z = 1.83 * (1 - g.boost.scale.z);
    }
    for (const e of gateset)
      for (const mesh of e.arches)
        mesh.visible = e.s > r.s + (r.lift > 1 ? 1.8 : -0.85);
    line.visible = r.s < 2300;
    for (const e of events)
      if (e.body) e.body.visible = e.s > r.s - 3;
      else if (e.mesh) {
        e.mesh.visible = e.s >= r.s;
        e.mesh.rotation.y = yaw(e.s) + now * 0.004;
      }
    cam.fov = (a < 0.7 ? 70 : 57) + (r.boost ? 2 : 0) + r.thrust * 6;
    const z = a < 0.7 ? 9.55 : 8.1,
      x = path(r.s) + r.x * Math.cos(yaw(r.s)),
      heading = yaw(r.s);
    const sin = Math.sin(heading),
      cos = Math.cos(heading);
    const level = height(r.s),
      rise = Math.sin(slope(r.s)),
      cz = depth(r.s) - r.x * sin;
    const bounce = r.land > 0 ? -0.16 * Math.sin((r.land / 0.22) * Math.PI) : 0;
    cam.position.set(
      x + sin * z,
      level +
        4.16 -
        rise * z * 0.72 +
        r.lift * 0.58 +
        bounce +
        0.32 * r.shake * Math.sin(now * 0.099),
      cz + cos * z,
    );
    cam.lookAt(
      x - sin * 17,
      level - 0.64 + rise * 11 + r.lift * 0.14,
      cz - cos * 17,
    );
    smokeTrail(r, now);
    hud(owner);
  }
  cam.updateProjectionMatrix();
  ren.render(scene, cam);
  if (mode === "race") {
    const self = racers[i];
    for (const rival of racers) {
      const meter = views[i].rivals[rival.i],
        body = cars[rival.i][rival.lv];
      meter.hidden =
        self.out > 0 ||
        self === rival ||
        !body.visible ||
        rival.s - self.s > 28;
      if (meter.hidden) continue;
      const point = body.position.clone();
      point.y += 1.94;
      point.project(cam);
      meter.style.left = (point.x + 1) * 50 + "%";
      meter.style.top = (1 - point.y) * 50 + "%";
      meter.style.opacity = Math.min(1, (29 - rival.s + self.s) / 8);
      meter.firstChild.style.width = (rival.hp / HP) * 100 + "%";
      meter.firstChild.style.backgroundColor = rival.shield
        ? "#4bdfff"
        : rival.hp < 3
          ? "#ff5841"
          : "#84ff85";
    }
  }
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.2, (now - last) / 1000);
  last = now;
  if (paused || mode === "end") return;
  if (mode === "race") {
    while (dt > 0 && mode === "race") {
      const delta = Math.min(dt, 1 / 60);
      step(delta);
      dt -= delta;
    }
    if (mode === "race")
      motor(
        Math.max(...racers.slice(0, players).map((r) => r.speed)),
        racers.slice(0, players).some((r) => r.nitro),
      );
    cars.flat().forEach((g) => (g.visible = false));
  }
  for (let i = 0; i < players; i++) draw(i, now);
}
// Each rival picks an open lane, then commits to it until its next decision.
function cpu(r, dt) {
  if (t < 0) return;
  const imminent = events[r.next];
  if (
    imminent?.kind === "block" &&
    imminent.s - r.s < r.speed * 0.57 &&
    imminent.lane === r.lane &&
    !r.swing &&
    r.i % 3 !== 0
  )
    launch(r);
  if (t < r.aiAt) return;
  const me = racers[0],
    gap = me.s - r.s;
  r.aiAt = t + 0.35 + Math.random() * 0.32;
  const approaching = events[r.next],
    within = approaching && approaching.s - r.s < 58;
  const scores = tracks.map((x, l) => {
    let score = Math.random() * 0.65 + (l === r.lane ? 0.63 : 0);
    if (within) {
      if (approaching.kind === "gate") {
        const weights = [2.7, r.hp < 3 ? 3.3 : 1.35, r.fuel < 23 ? 2.4 : 0.8];
        score += weights[approaching.p[l]] + Math.random() * 1.6;
      } else if (l === approaching.lane)
        score += approaching.kind === "block" ? -6 : r.fuel < 83 ? 2.2 : 0.2;
    }
    for (const p of racers) {
      if (p === r || p.out || Math.abs(p.s - r.s) > 11) continue;
      if (p.lane === l || Math.abs(x - p.x) < 2)
        score -= Math.abs(r.s - p.s) < 6 ? 5 : 1.9;
      if (!p.i && p.s > r.s && p.lane === l) score -= 2.5;
    }
    return score;
  });
  r.lane = scores.indexOf(Math.max(...scores));
  if (
    t >= r.nitroUntil + 0.55 &&
    r.fuel > 16 &&
    r.s > 64 &&
    (gap > 6 || r.s > 2010 || r.fuel > 85 || Math.random() < 0.19)
  )
    r.nitroUntil =
      t +
      Math.min(r.fuel / 20, 0.85 + Math.random() * 1.8 + (gap > 18 ? 1 : 0));
}
// Only change speed, never coordinates. Ease off the catch-up assist before the finish.
function cpuSpeed(r, base, dt) {
  const me = racers[0],
    gap = me.s - r.s;
  const pack = [0, 2, 10, 19, 29, 41][r.i];
  const fade = clamp((2220 - r.s) / 260, 0, 1);
  const boost = clamp((gap - pack) * 0.16, -7, 13) * fade;
  const pace = base * r.aiFactor + boost + 1.3;
  const follow = clamp(me.speed, 28, 54) + clamp((gap - pack) * 0.23, -8, 12);
  r.pace +=
    (pace * (1 - 0.48 * fade) + follow * 0.48 * fade - r.pace) *
    (1 - Math.exp(-dt * 3.2));
  return clamp(r.pace, 21, 57);
}
const smoke = new T.Group();
scene.add(smoke);
const puff = new T.DodecahedronGeometry(1);
for (let i = 0; i < 12; i++)
  smoke.add(
    new T.Mesh(
      puff,
      new T.MeshBasicMaterial({
        color: 0xc9eeff,
        transparent: true,
        depthWrite: false,
      }),
    ),
  );
function smokeTrail(r, now) {
  smoke.visible = !!r.swing && !r.flight;
  if (!r.swing) return;
  smoke.children.forEach((p, i) => {
    const u = (i / 12 + now / 410) % 1;
    const x = r.x + (i % 2 ? 1 : -1) * 0.85 - r.prevDir * u * 1.8;
    place(p, x, r.s - 1.4 - u * 3, 0.17 + u * 0.45);
    p.scale.setScalar(0.18 + u * 0.6);
    p.material.opacity = (1 - u) * 0.63;
  });
}

ren.setScissorTest(true);
home();
resize();
requestAnimationFrame(frame);
