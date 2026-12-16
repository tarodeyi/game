import { effects } from "./effects.js";
import {
  themes,
  tracks,
  grid,
  startS,
  styles,
  nearest,
  layout,
  pose,
  contact,
} from "./tour.js";
import { objectModel } from "./models.js";
import { height, depth, bend, slope } from "./course.js";
import { jumpRamp } from "./art.js";
import { save, store, specs, award, garage } from "./garage.js";
import { generateRoad, disposeObject, courses } from "./art.js";
import { unlock, audioState, play, motor, thud, fanfare } from "./sound.js";
import * as T from "three";
import { arch, car, finish, scenery, place, path, yaw } from "./art.js";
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
  cam = new T.PerspectiveCamera(58, 1, 0.32, 320),
  cpuNames = [
    "你",
    "闪电",
    "薄荷",
    "紫电",
    "流星",
    "青焰",
    "夜鹰",
    "柠檬",
    "逆风",
    "火狐",
    "蓝鲸",
    "银河",
    "黑豹",
    "星影",
    "白鲨",
    "极光",
    "猎风",
    "海盐",
    "风暴",
    "银翼",
  ];
const weather = effects(scene);
let low = false,
  slowFrames = 0,
  fastFrames = 0,
  orbit = 0,
  zoom = 1,
  drag = null;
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

const teams = [
    0xff2a26, 0x109bff, 0x38e5a1, 0xad54fc, 0xffaf0a, 0x14d7ff, 0x96ef32,
    0xe83e9e, 0x53528d, 0xff6d30, 0x33baff, 0x9d67d8, 0x182235, 0x6372db,
    0xeeeeff, 0x33ccb8, 0xc9304b, 0x6cd5f0, 0xfda10e, 0xaabbd9,
  ],
  names = ["冲刺", "护盾", "磁吸"],
  paint = ["#e72f47", "#0177ec", "#dd8c00"];
const cars = teams.map((color, i) =>
  [0, 1, 2, 3].map((l) => {
    let g = car(
      color,
      l,
      i
        ? {
            shape: 1 + ((i - 1) % 10),
            stripe: teams[(i + 6) % 20],
            fire: i % 2 ? 0xffb532 : 0x21e5ff,
          }
        : {},
    );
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
  for (const tire of hero.axles) tire.rotation.x = 0;
  hero.visible = true;
  hero.boost.visible = mode === "shop" && save.fire;
  place(hero, -9.75, 0);
  hero.rotation.z = 0;
  hero.shade.visible = true;
  hero.boost.position.z = 0;
  hero.boost.scale.z = 1;
}
const gates = [0, 1, 2].map(arch),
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
  audioState(mode === "race" && !paused, muted, theme);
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
let hazards = [],
  schedule = [],
  activeEvent = null;
const models = new Map();
const phased = new T.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.23,
  depthWrite: false,
});
function model(type) {
  const id = theme * 4 + type;
  if (!models.has(id)) models.set(id, objectModel(theme, type));
  return models.get(id);
}
function makeCourse() {
  for (const r of ramps) disposeObject(r.body);
  ramps = [];
  ribbon.clear();
  events = [];
  gateset = [];
  hazards = [];
  activeEvent = null;
  schedule = [840 + rand(100)];
  if (Math.random() < 0.72) schedule.push(1510 + rand(110));
  function spawn(m, x, s, y = 0) {
    const a = m.clone();
    place(a, x, s, y);
    ribbon.add(a);
    return a;
  }
  const plan = layout(theme);
  for (const { s, lane } of plan.ramps) {
    const body = jumpRamp(tracks[lane], s);
    ribbon.add(body);
    const ramp = { s, lane, kind: "ramp", body };
    ramps.push(ramp);
    events.push(ramp);
  }
  for (const row of plan.rows) {
    for (const e of row.blocks) {
      const base = model(e.type);
      Object.assign(e, base.userData);
      e.body = spawn(base, tracks[e.lane], e.s);
      e.seen = new Set();
      e.at = pose(e, 0);
      hazards.push(e);
    }
  }
  for (let i = 0; i < 7; i++) {
    const s = 185 + 300 * i + rand(18);
    const p = [0, 1, 2, 0, 1, 2, 0, 1];
    for (let j = p.length - 1; j > 0; j--) {
      const k = rand(j + 1);
      [p[j], p[k]] = [p[k], p[j]];
    }
    const first = rand(8),
      second = clamp(first + (rand(2) ? 1 : -1), 0, 7);
    const e = {
      s,
      kind: "gate",
      p,
      first,
      second,
      arches: p.map((v, j) => spawn(gates[v], tracks[j], s)),
    };
    events.push(e);
    gateset.push(e);
    for (let j = 0; j < 2; j++) {
      const lane = j ? second : first;
      for (let k = 0; k < 4; k++) {
        const dist = s + 36 + j * 120 + k * 12;
        if (
          dist > 2118 ||
          hazards.some(
            (b) => Math.abs(b.s - dist) < 7 && Math.abs(b.lane - lane) <= 1,
          ) ||
          ramps.some((b) => Math.abs(b.s - dist) < 13 && b.lane === lane)
        )
          continue;
        events.push({
          kind: "ring",
          lane,
          s: dist,
          mesh: spawn(gold, tracks[lane], dist, 1.07),
        });
      }
    }
  }
  events.sort((a, b) => a.s - b.s);
}
function skill(r, amount, label) {
  if (r.i || r.out) return;
  r.bonus += Math.round(amount / 5);
  if (!r.fever) r.energy = Math.min(100, r.energy + amount);
  if (r.energy === 100) {
    r.fever = 5;
    r.energy = 0;
    label = "狂热冲刺 · 5 秒";
    burst(views[0], false);
    flash(r, "#ff55ad");
    play(450, 0.44, 1450);
  }
  pop(r, label);
}
function impact(r, e) {
  // checkRoad has already marked this obstacle as seen for this racer.
  // Every contact pays its durability cost before applying special effects.
  const smash = e.light && (r.nitro || r.fever);
  const terrain = [
    "wind",
    "gravity",
    "bounce",
    "ice",
    "mud",
    "belt",
    "push",
  ].includes(e.action);
  bump(r, true, e.name, !smash && !terrain);
  if (r.out) return;
  if (e.action === "wind" || e.action === "gravity" || e.action === "bounce") {
    launch(r, true);
    if (r.flight) {
      r.flight = 1.65;
      r.peak = 4.3;
    }
    r.boost = Math.max(r.boost, 1.3);
    pop(r, e.name + " · 飞跃");
    return;
  }
  if (
    e.action === "ice" ||
    e.action === "mud" ||
    e.action === "belt" ||
    e.action === "push"
  ) {
    if (e.action === "ice") r.slip = 2.4;
    else if (e.action === "mud") r.slow = 1.1;
    else if (e.action === "belt") r.boost += 1.2;
    else r.lane = clamp(r.lane + (e.at.x > r.x ? -1 : 1), 0, 7);
    pop(
      r,
      e.name +
        " · " +
        { ice: "抓地下降", mud: "减速", belt: "加速", push: "横向推移" }[
          e.action
        ],
    );
    return;
  }
  if (smash) {
    e.broken = true;
    r.smashes = t < r.smashUntil ? r.smashes + 1 : 1;
    r.smashUntil = t + 4;
    r.fuel = Math.min(100, r.fuel + 8);
    if (!r.i) {
      r.shake = Math.max(r.shake, 0.14);
      burst(views[0], false);
      play(650, 0.16, 1310);
      skill(r, 16, "击碎 " + e.name + " ×" + r.smashes);
    }
  }
}
function checkRoad(r) {
  for (const e of hazards) {
    if (
      e.broken ||
      e.seen.has(r.i) ||
      r.s < e.s - e.d - 1.72 ||
      r.prevS > e.s + e.d + 3
    )
      continue;
    if (contact(r, e, e.at)) {
      e.seen.add(r.i);
      impact(r, e);
      if (r.out) return;
    } else if (r.s > e.s + e.d + 1.7) {
      e.seen.add(r.i);
      const clearance = Math.abs(r.x - e.at.x) - e.w - 1.04;
      if (clearance < 0 && r.lift >= e.h + e.at.y) {
        r.cleared++;
        r.clean = true;
        skill(r, 10, "飞越" + e.name);
      } else if (clearance >= 0 && clearance < 0.42 && e.at.solid && !r.flight)
        skill(r, 12, "极限擦边！");
    }
  }
}
// A moving hazard front is made from actual track objects. Mark its lanes before it arrives.
function incident() {
  const me = racers[0];
  if (!activeEvent && schedule.length && me.s >= schedule[0]) {
    schedule.shift();
    const targets = hazards.filter((e) => e.s - me.s > 90 && e.s - me.s < 610);
    const lane = clamp(me.lane, 1, 6);
    const lanes = [lane, lane + (rand(2) ? 1 : -1)];
    const exit = lane <= 3 ? Math.max(...lanes) + 1 : Math.min(...lanes) - 1;
    for (const e of targets) {
      if (
        lanes.includes(e.lane) ||
        Math.abs(e.lane - exit) <=
          (["slide", "push", "swing"].includes(e.action) ? 1 : 0)
      )
        e.broken = true;
    }
    activeEvent = { start: t, end: t + 9.6, lanes, hits: 0 };
    play(460, 0.24, 365);
    play(460, 0.24, 365, 0.34);
  }
  const event = activeEvent;
  if (!event) return;
  if (t >= event.end) {
    if (!event.hits && !me.out) {
      me.fuel = Math.min(100, me.fuel + 30);
      me.spent = false;
      me.bonus += 25;
      skill(me, 15, "成功避险 · 氮气 +30%");
    }
    activeEvent = null;
    return;
  }
  if (t - event.start < 2.6) return;
  for (const r of racers) {
    if (r.out || r.done) continue;
    if (
      !event.lanes.some((i) => Math.abs(tracks[i] - r.x) < 2.78) ||
      r.lift > 1.15
    )
      continue;
    if (r.eventHit === event) continue;
    r.eventHit = event;
    if (!r.i) event.hits++;
    bump(r, true, themes[theme][6]);
  }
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
  orbit = 0;
  $("field").textContent = save.field + " 车同场  ›";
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
  weather.hide();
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
$("field").onclick = () => {
  save.field = { 8: 12, 12: 20, 20: 8 }[save.field];
  $("field").textContent = save.field + " 车同场  ›";
  store();
  play(570, 0.12);
};
$("shop").onclick = $("balance").onclick = shop;
$("help").onclick = () => {
  modal(
    '<h2>极速巡回</h2><p><em>在八条车道上挑战电脑车手。抢先冲过 2300 米终点，或坚持到只剩你一辆车。</em></p><p>左右按钮或滑动换道。长按加速消耗氮气。点漂移滑向相邻车道，出弯获得氮气和短冲刺。先点方向再漂移可指定方向。</p><p>点跳跃越过路障或车辆，空中可以换道。青色箭头跳台自动弹射。看黄箭头选弯道内侧，连续路障间提前换道。</p><p>红门冲刺，蓝门加盾，金门磁吸能量环。每撞到一个障碍扣一格耐久，氮气或狂热撞碎轻障碍也会扣。护盾可抵挡一次。连续技巧攒满狂热，自动冲刺五秒。避开红色预警道，成功后补充 30% 氮气。每穿两道门进化一次。</p><p>比赛按名次、金环、超车和漂移奖励积分，改装在本机保存。键盘可用方向键、空格加速和 Shift 漂移，↑ 或 J 跳跃。</p><button id="ok" class="primary">知道了</button>',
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
  racers = teams.slice(0, save.field).map((color, i) => ({
    i,
    s: startS(i),
    style: i ? 1 + ((i + rand(4)) % 9) : 0,
    pack: i < 4 ? i * 2 : 5 + Math.random() * 43,
    blockUntil: 0,
    energy: 0,
    fever: 0,
    bonus: 0,
    slip: 0,
    smashes: 0,
    smashUntil: 0,
    passUntil: 0,
    combo: 0,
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
    lane: grid[i],
    x: tracks[grid[i]],
    speed: 0,
    hp: HP,
    out: 0,
    safe: 0,
    steer: 0,
    turn: null,
    target: grid[i],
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
    aiFactor: 0.938 + Math.random() * 0.07,
    until: 0,
    text: "",
  }));
  racers[1].style = 1;
  racers[1].aiFactor = 1.005;
  racers[2].style = 8;
  $("views").innerHTML = "";
  views = racers.slice(0, 1).map(() => {
    const v = document.createElement("div");
    v.className = "hud";
    v.innerHTML =
      '<div class="rank"></div><div class="bar"><b></b><span></span></div><div class="stat"></div><div class="notice"></div><div class="choices"></div><div class="speed"></div><div class="panelcar"><div class="hp"><span>耐久</span><div></div></div><div class="fuel"><span>长按氮气</span><div><b></b></div></div></div><div class="motion"></div><div class="flash"></div><div class="pop"></div><div class="startText"></div><div class="heat"><b></b><span>狂热</span></div><div class="alert"></div>';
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
  ren.setPixelRatio(Math.min(low ? 1 : 1.55, devicePixelRatio));
  ren.setSize(innerWidth, innerHeight, false);
}
addEventListener("resize", () => {
  resize();
  if (landscape) draw(0, performance.now());
});
const clamp = (x, m, M) => Math.min(M, Math.max(m, x));
function clearInputs() {
  touches.clear();
  for (const b of document.querySelectorAll("#drive button"))
    b.classList.remove("down");
  heldKeys.clear();
  keys.clear();
}
function move(i, d) {
  if (mode !== "race" || paused || racers[i].out || t < 0) return;
  const r = racers[i];
  if (r.swing > 0) return;
  r.prevDir = d;
  const lane = clamp(r.lane + d, 0, 7);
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
      duration: r.swing
        ? 0.69
        : (r.slip ? 0.49 : 0.31) +
          (0.08 * Math.abs(r.x - tracks[r.lane])) / 3.9,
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
    let d = r.lane === 0 ? 1 : r.lane === 7 ? -1 : r.prevDir;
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
      if (!r.i) {
        play(126, 0.16, 54);
        if (r.clean && Math.abs(r.x - tracks[r.lane]) < 0.36)
          skill(r, 12, "完美落地！");
      }
      r.clean = false;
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
  for (const a of touches.values())
    if (!a.ignore && t - a.at >= 0.22) return true;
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
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY, at: t });
  if (touches.size === 2) {
    const [a, b] = touches.values();
    pinch = { d: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), zoom };
    a.ignore = b.ignore = true;
  }
};
let pinch = null;
canvas.onpointermove = (e) => {
  const o = touches.get(e.pointerId);
  if (o?.ignore) {
    o.x = e.clientX;
    o.y = e.clientY;
    if (touches.size === 2 && pinch) {
      const [a, b] = touches.values();
      zoom = clamp(
        (pinch.zoom * pinch.d) / Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)),
        0.86,
        1.24,
      );
    }
    return;
  }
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
  if (r.fever > 4.35 && !text.includes("狂热")) return;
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
  const lane = nearest(r.x);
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
  }
  r.boost = Math.min(8, r.boost);
}
function bump(r, rear, obstacle, slow = true) {
  // Only car-to-car impacts share a cooldown. Each road obstacle or
  // environmental event has its own per-racer contact guard.
  if (r.out || r.done || (!obstacle && r.safe > 0)) return;
  r.safe = r.i ? 2 : 3.5;
  r.clean = false;
  if (r.shield > 0) {
    r.shield--;
    note(r, (obstacle || "撞车") + " · 护盾抵挡", 530);
    flash(r, "#51eaff");
    return;
  }
  r.hp--;
  if (!r.i) r.energy = Math.max(0, r.energy - 10);
  r.shake = 0.35;
  if (slow) r.slow = Math.max(r.slow, rear ? 0.75 : 0.3);
  r.damageUntil = t + 1.1;
  note(r, (obstacle || "撞车") + " · 耐久 −1", 98);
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
      if (Math.abs(a.lift - b.lift) > 1.4) continue;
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
  for (const e of hazards) if (!e.broken) e.at = pose(e, t, e.at);
  if (t >= 0) incident();
  const me = racers[0],
    ahead = racers.filter((p) => !p.out && p.s > me.s);
  for (const r of racers) {
    if (r.out || r.done) continue;
    const ai = r.i >= players;
    r.prevS = r.s;
    r.prevX = r.x;
    if (ai) cpu(r, dt);
    steer(r, dt);
    if (t < 0) continue;
    for (const k of ["boost", "mag", "slow", "safe", "shake", "slip", "fever"])
      r[k] = Math.max(0, r[k] - dt);
    nitrous(r, dt);
    r.swing = Math.max(0, r.swing - dt);
    r.driftLock = Math.max(0, r.driftLock - dt);
    r.driftBoost = Math.max(0, r.driftBoost - dt);
    if (ai && r.drifting && !r.swing) {
      r.driftBoost = 1.15;
      r.fuel = Math.min(100, r.fuel + 16);
    }
    if (!ai && r.drifting && !r.swing) {
      r.drifts++;
      r.driftBoost = 1.15;
      r.fuel = Math.min(100, r.fuel + (save.blade ? 24 : 16));
      skill(r, 9, "漂移冲刺 · 氮气 +" + (save.blade ? 24 : 16) + "%");
      play(370, 0.24, 850);
    }
    r.drifting = r.swing > 0;
    const base =
      29 + (r.fever ? 11 : 0) + r.lv + (r.boost > 0 ? 9 : 0) + r.thrust * 13;
    const target = ai
      ? cpuSpeed(r, base, dt)
      : base + 1.2 * save.engine + (r.driftBoost ? 7 : 0) - (r.swing ? 3 : 0);
    const desired = Math.min(t * 17, target) * (r.slow > 0 ? 0.55 : 1);
    r.speed += clamp(desired - r.speed, -dt * (r.slow ? 90 : 46), dt * 32);
    // The inner wheels cover less distance per metre of track centreline.
    const radiusFactor = clamp(1 + r.x * bend(r.s), 0.905, 1.095);
    const progress = r.speed / radiusFactor;
    r.s += progress * dt;
    airborne(r, dt);
    while (events[r.next] && events[r.next].s <= r.s) hit(r, events[r.next++]);
    checkRoad(r);
    if (r.out) continue;
    if (r.s >= 2300) {
      r.done = Math.round((t - (r.s - 2300) / progress) * 1000) / 1000;
      r.s = 2300;
      r.speed = 0;
    }
  }
  if (t < 0) return;
  if (t > 3) collisions();
  for (let i = 0; i < players; i++) {
    const r = racers[i];
    const passed = ahead.filter(
      (p) => !p.out && !p.done && p.s <= r.s && t >= (p.passAgain || 0),
    );
    if (!r.out && passed.length && r.safe <= 0 && t > 1.7) {
      const rank = position(r);
      for (const p of passed) p.passAgain = t + 2;
      r.passes += passed.length;
      r.combo = (t < r.passUntil ? r.combo : 0) + passed.length;
      r.passUntil = t + 2.2;
      skill(
        r,
        Math.min(18, 7 * passed.length),
        r.flight
          ? "空中超车！"
          : r.combo > 1
            ? "连续超车 ×" + r.combo
            : rank === 1
              ? "冲到第一！"
              : "超车！ 第 " + rank + " 名",
      );
      play(495, 0.14, 680);
      play(720, 0.2, 950, 0.09);
    }
  }
  const live = racers.filter((r) => !r.out);
  if (!live.length) finishRace("draw");
  else if (racers[0].out) finishRace("out");
  else if (racers[0].done) finishRace("line");
  else if (live.length === 1) finishRace("last");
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
  const photo =
    why === "line" &&
    won &&
    list[1] &&
    (list[1].done
      ? list[1].done - w.done < 0.2
      : !list[1].out && 2300 - list[1].s < 5);
  const title =
    why === "out"
      ? "耐久耗尽 · 淘汰"
      : why === "draw"
        ? "全员淘汰 · 平局"
        : winners.length > 1
          ? "并列冠军！"
          : won
            ? photo
              ? "压线夺冠！"
              : "胜利！"
            : racers[0].out
              ? "耐久耗尽 · 淘汰"
              : "完赛 · 第 " + position(racers[0]) + " 名";
  const reason =
    why === "line"
      ? winners.map(driver).join("、") + "率先冲过 2300 米终点"
      : why === "last"
        ? driver(w) + "成为最后一辆在场赛车"
        : why === "draw"
          ? "所有赛车的耐久都已耗尽"
          : "玩家已全部淘汰，比赛结束";
  const me = racers[0],
    reward = award(me, position(me), racers.length);
  $("drive").hidden = true;
  fanfare(won);
  modal(
    "<h2>" +
      title +
      '</h2><div class="reason">' +
      reason +
      "</div>" +
      '<div class="results">' +
      list
        .map(
          (r) =>
            '<div class="row" style="color:' +
            (r.i < players ? "#ffeb66" : "#fff") +
            '"><span>' +
            position(r) +
            "　" +
            driver(r) +
            (r.i ? " · " + styles[r.style] : "") +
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
      '</div><div class="summary">' +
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
  const board = $("panel").querySelector(".results");
  board.scrollTop = Math.max(0, (position(me) - 3) * 28);
  $("garageLink").onclick = shop;
  if (won) burst($("modal"), true);
  $("retry").onclick = () => start();
  $("quit").onclick = home;
}
function hud(r) {
  let v = views[r.i],
    [rank, bar, stat, notice, choices, speed] = v.children;
  const rankNow = position(r);
  if (v.lastRank !== rankNow) {
    rank.innerHTML = rankNow + "<small> / " + racers.length + "</small>";
    v.lastRank = rankNow;
  }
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
  const km = Math.round(r.speed * 3.6);
  if (v.km !== km) {
    speed.innerHTML = km + " <small>km/h</small>";
    v.km = km;
  }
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
            ? "金环在" + (e.first + 1) + "道 → " + (e.second + 1) + "道"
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
  const ramp = upcoming.find(
    (v) =>
      v.kind === "ramp" && Math.abs(v.lane - r.lane) <= 1 && v.s - r.s < 68,
  );
  const wall = hazards.find((v) => {
    if (v.broken || v.s < r.s || v.s - r.s > Math.max(26, r.speed * 2))
      return false;
    const at = pose(v, t + (v.s - r.s) / Math.max(14, r.speed));
    return at.solid && Math.abs(at.x - tracks[r.lane]) < v.w + 1.1;
  });
  const soon = wall && wall.s - r.s < r.speed * 0.81;
  if (t >= 0 && !r.out && r.until <= t) {
    if (r.flight) notice.textContent = "腾空 " + r.lift.toFixed(1) + " m";
    else if (ramp)
      notice.textContent =
        ramp.lane + 1 + " 道" + "跳台 · " + Math.ceil(ramp.s - r.s) + " m";
    else if (wall && wall.s - r.s > 4)
      notice.textContent =
        wall.name +
        " " +
        Math.ceil(wall.s - r.s) +
        "m · " +
        (r.jumpLock > 0 || !soon ? "换道" : "点跳跃");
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
  $("jump").classList.toggle("hinted", !!soon && !r.jumpLock);
  $("drift").disabled = t < 0 || r.driftLock > 0 || !!r.flight || r.onRamp;
  $("drift").querySelector("span").textContent = r.driftLock
    ? r.driftLock.toFixed(1) + "s"
    : "漂移";
  $("nitro").classList.toggle("empty", !!r.spent);
  v.classList.toggle("firing", r.nitro || !!r.fever);
  v.classList.toggle("hot", !!r.fever);
  const heat = v.querySelector(".heat");
  heat.firstChild.style.width = (r.fever ? r.fever * 20 : r.energy) + "%";
  heat.lastChild.textContent = r.fever
    ? "狂热 " + r.fever.toFixed(1) + " s"
    : "狂热 " + r.energy + "%";
  const alert = v.querySelector(".alert");
  alert.textContent = activeEvent
    ? themes[theme][6] +
      " · 避开 " +
      [...activeEvent.lanes]
        .sort()
        .map((i) => i + 1)
        .join(" / ") +
      " 道 " +
      Math.max(0, activeEvent.start + 2.6 - t)
        .toFixed(1)
        .replace("0.0", "")
    : "";
  if (activeEvent) notice.textContent = "";
  v.classList.toggle("low", r.hp <= 1);
  const hpLabel = v.querySelector(".hp span");
  const hurt = t < r.damageUntil;
  const label = hurt ? "耐久 −1" : "耐久 " + r.hp + "/" + HP;
  if (hpLabel.textContent !== label) hpLabel.textContent = label;
  hpLabel.style.color = hurt ? "#ff8e77" : "";
  v.querySelectorAll(".hp i").forEach((el, j) =>
    el.classList.toggle("gone", j >= r.hp),
  );
  for (const p of racers) bar.children[p.i + 2].hidden = !!p.out;
  // One compact eight-lane preview. It uses the same motion predictor as the AI.
  const row = hazards.find(
    (o) => !o.broken && o.s > r.s && o.s - r.s < Math.max(36, r.speed * 2.05),
  );
  if (activeEvent || (row && (!preview || row.s < e.s))) {
    const blocked = new Set();
    if (row)
      for (const o of hazards) {
        if (o.broken || o.s !== row.s) continue;
        const p = pose(o, t + (o.s - r.s) / Math.max(12, r.speed));
        if (p.solid)
          tracks.forEach((x, i) => {
            if (Math.abs(x - p.x) < o.w + 1.04) blocked.add(i);
          });
      }
    if (activeEvent) for (const lane of activeEvent.lanes) blocked.add(lane);
    const id = "lanes:" + r.lane + ":" + [...blocked].join(",");
    if (v.choiceKey !== id) {
      v.choiceKey = id;
      choices.innerHTML = tracks
        .map(
          (_, i) =>
            '<b class="lane ' +
            (blocked.has(i) ? "danger " : "") +
            (i === r.lane ? "sel" : "") +
            '">' +
            (i === r.lane ? "▲" : i + 1) +
            "</b>",
        )
        .join("");
    }
    return;
  }
  const key = preview ? e.s * 10 + r.lane : -1;
  if (v.choiceKey === key) return;
  v.choiceKey = key;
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
        a >= 0.8 ? h * 0.06 : h * (a < 0.55 ? 0.217 : 0.246),
        w,
        h,
      );
    cam.fov = 49;
    const dist = Math.max(
      mode === "shop" ? (a >= 0.8 ? 10 : 9.8) : h < 550 ? 9.1 : 8.5,
      4.78 / a,
    );
    const rot = 0.54 + orbit;
    cam.position.set(
      -9.75 + Math.sin(rot) * dist,
      1.02 + 0.226 * dist,
      Math.cos(rot) * dist,
    );
    cam.lookAt(-9.95, 0.76 + dist * 0.061, 0.08);
  } else {
    const owner = racers[i],
      r = owner.out ? order()[0] : owner;
    landscape.update(r.s);
    weather.paint(r, t, theme, activeEvent, low);
    for (const p of racers) {
      const g = cars[p.i][p.lv],
        dx = p.steer;
      g.visible =
        p === r ||
        (!p.out &&
          !p.done &&
          p.s > r.s - 3 &&
          p.s < r.s + 145 &&
          !(p.s - r.s < 2.5 && Math.abs(r.x - p.x) < 2.3));
      if (!g.visible) {
        airShadows[p.i].visible = false;
        continue;
      }
      place(g, p.x, p.s, p.lift + (p.flight ? 0 : 0.012 * Math.sin(p.s * 1.4)));
      for (const tire of g.axles) tire.rotation.x = -p.s / 0.385;
      g.rotation.z += p.shake * 0.2 * Math.sin(now * 0.058);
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
      g.rotation.z += -dx * 0.07;
      if (p.swing) {
        const slide = Math.sin((Math.PI * p.swing) / 0.69);
        g.rotation.y -= slide * p.prevDir * 0.38;
        g.rotation.z -= slide * p.prevDir * 0.05;
      }
      g.boost.visible =
        p.boost > 0 || p.fever > 0 || p.nitro || p.driftBoost > 0;
      g.boost.scale.z = (p.nitro ? 1.64 : 1) + Math.sin(now * 0.04) * 0.075;
      g.boost.position.z = 1.83 * (1 - g.boost.scale.z);
    }
    for (const e of gateset)
      for (const mesh of e.arches)
        mesh.visible =
          e.s < r.s + 165 && e.s > r.s + (r.lift > 1 ? 1.8 : -0.85);
    line.visible = r.s < 2300;
    for (const e of events)
      if (e.body) e.body.visible = e.s > r.s - 3 && e.s < r.s + 165;
      else if (e.mesh) {
        e.mesh.visible = e.s >= r.s && e.s < r.s + 135;
        e.mesh.rotation.y = yaw(e.s) + now * 0.004;
      }
    for (const e of hazards) {
      const g = e.body;
      g.visible = !e.broken && e.s > r.s - 3.1 && e.s < r.s + 160;
      if (!g.visible) continue;
      place(g, e.at.x, e.s, e.at.y);
      if (e.action === "ghost") {
        g.children[0].material = e.at.solid
          ? model(e.type).children[0].material
          : phased;
      }
      if (e.action === "vent") g.scale.y = e.at.solid ? 1 : 0.028;
      if (e.action === "roll") {
        const m = g.children[0];
        if (!m.geometry.userData.centered) {
          m.geometry.translate(0, m.position.y - e.h / 2, 0);
          m.geometry.userData.centered = true;
        }
        m.position.y = e.h / 2;
        if (theme === 6 || theme === 9) m.rotation.z = e.at.roll;
        else m.rotation.x = e.at.roll;
      }
    }
    cam.fov =
      (a < 0.73 ? 66 : 57) +
      (r.boost ? 2 : 0) +
      r.thrust * 5 +
      (r.fever ? 3 : 0);
    const z = (a < 0.73 ? 9.35 : 8.1) * zoom,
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
        4.65 * zoom -
        rise * z * 0.72 +
        r.lift * 0.58 +
        bounce +
        0.32 * r.shake * Math.sin(now * 0.099),
      cz + cos * z,
    );
    cam.lookAt(
      x - sin * 17,
      level - 1.76 + rise * 11 + r.lift * 0.14,
      cz - cos * 17,
    );
    smokeTrail(r, now);
    hud(owner);
  }
  cam.updateProjectionMatrix();
  ren.render(scene, cam);
  if (mode === "race") {
    const self = racers[i];
    const meters = [];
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
      const px = ((point.x + 1) * w) / 2,
        py = ((1 - point.y) * h) / 2;
      if (
        px < 23 ||
        px > w - 23 ||
        py < h * 0.33 ||
        py > h * 0.71 ||
        meters.some((m) => Math.abs(px - m[0]) < 43 && Math.abs(py - m[1]) < 12)
      ) {
        meter.hidden = true;
        continue;
      }
      meters.push([px, py]);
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
  if (dt > 0.037) {
    slowFrames++;
    fastFrames = 0;
  } else if (dt < 0.022) {
    fastFrames++;
    slowFrames = Math.max(0, slowFrames - 1);
  }
  if (!low && slowFrames >= 35) {
    low = true;
    resize();
  }
  if (low && fastFrames >= 240) {
    low = false;
    slowFrames = 0;
    resize();
  }
  if (mode === "race") {
    while (dt > 0 && mode === "race") {
      const delta = Math.min(dt, 1 / 60);
      step(delta);
      dt -= delta;
    }
    if (mode === "race")
      motor(
        Math.max(...racers.slice(0, players).map((r) => r.speed)),
        racers.slice(0, players).some((r) => r.nitro || r.fever),
      );
    if (mode === "race")
      for (const levels of cars) for (const g of levels) g.visible = false;
  }
  if (mode !== "end") for (let i = 0; i < players; i++) draw(i, now);
}
// Each rival picks an open lane, then commits to it until its next decision.
function cpu(r, dt) {
  if (t < 0) return;
  const hazard = hazards.find(
    (e) =>
      !e.broken &&
      e.s > r.s &&
      e.s - r.s < r.speed * 0.63 &&
      Math.abs(e.at.x - r.x) < e.w + 1,
  );
  if (
    hazard &&
    !r.swing &&
    !r.flight &&
    r.style !== 8 &&
    r.style !== 4 &&
    hazard.at.solid
  )
    launch(r);
  if (t < r.aiAt || r.swing) return;
  r.aiAt = t + 0.31 + Math.random() * 0.25;
  const me = racers[0],
    gap = me.s - r.s;
  let best = -Infinity,
    lane = r.lane;
  const nextGate = gateset.find((e) => e.s > r.s && e.s - r.s < 56);
  for (let l = Math.max(0, r.lane - 1); l <= Math.min(7, r.lane + 1); l++) {
    const x = tracks[l];
    let score = Math.random() * 0.84 + (l === r.lane ? 0.46 : 0);
    if (nextGate)
      score += [
        1.5,
        r.hp < 3 || r.style === 2 ? 2.5 : 1,
        r.style === 7 ? 3 : 0.55,
      ][nextGate.p[l]];
    if (activeEvent?.lanes.includes(l)) score -= 8;
    for (const e of hazards) {
      if (e.broken || e.s < r.s || e.s - r.s > Math.max(42, r.speed * 1.6))
        continue;
      const at = pose(e, t + (e.s - r.s) / Math.max(16, r.speed));
      if (at.solid && Math.abs(at.x - x) < 1.15 + e.w)
        score -= r.style === 5 ? 1 : 5;
    }
    for (let k = r.next; k < events.length && events[k].s - r.s < 45; k++) {
      const e = events[k];
      if (e.lane === l)
        score +=
          e.kind === "ramp"
            ? r.style === 5
              ? 3
              : 1.5
            : r.style === 7
              ? 1
              : 0.23;
    }
    for (const p of racers) {
      if (p === r || p.out || Math.abs(p.s - r.s) > 13) continue;
      if (p.lane === l || Math.abs(p.x - x) < 2) {
        const intercept =
          !p.i &&
          r.style === 8 &&
          r.hp >= 3 &&
          gap < 0 &&
          gap > -10 &&
          t > r.blockUntil;
        score += intercept
          ? 2.4
          : Math.abs(p.s - r.s) < 6
            ? -5
            : r.style === 4
              ? -0.6
              : -1.9;
      }
    }
    if (score > best) {
      best = score;
      lane = l;
    }
  }
  if (lane !== r.lane) {
    r.prevDir = Math.sign(lane - r.lane);
    r.lane = lane;
    if (r.style === 8 && lane === me.lane) r.blockUntil = t + 6;
    if (!r.flight && !r.driftLock && (r.style === 3 || Math.random() < 0.18)) {
      r.swing = 0.69;
      r.driftLock = 3.3;
    }
  }
  if (
    t >= r.nitroUntil + 0.7 &&
    r.fuel > 16 &&
    r.s > 65 &&
    (gap > 7 || r.s > 2000 || r.fuel > 86 || Math.random() < 0.14)
  )
    r.nitroUntil =
      t +
      Math.min(r.fuel / 20, (r.style === 6 ? 2.4 : 0.85) + Math.random() * 1.8);
}
function cpuSpeed(r, base, dt) {
  const gap = racers[0].s - r.s;
  const fade = clamp((2220 - r.s) / 260, 0, 1);
  const chase = clamp((gap - r.pack) * 0.095, -5, 5) * fade;
  const goal =
    base * r.aiFactor + chase + (r.driftBoost ? 5 : 0) - (r.swing ? 3 : 0);
  r.pace += (goal - r.pace) * (1 - Math.exp(-dt * 2.7));
  return clamp(r.pace, 16, 57);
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

for (const target of [canvas, $("garage")]) {
  target.addEventListener("pointerdown", (e) => {
    if (
      (mode === "shop" || mode === "home") &&
      !e.target.closest("button,.shelf")
    ) {
      drag = { x: e.clientX, angle: orbit };
      target.setPointerCapture(e.pointerId);
    }
  });
  target.addEventListener("pointermove", (e) => {
    if (drag) orbit = drag.angle + (e.clientX - drag.x) * 0.013;
  });
  target.addEventListener("lostpointercapture", () => (drag = null));
}
addEventListener("wheel", (e) => {
  if (mode === "race") zoom = clamp(zoom + e.deltaY * 0.00065, 0.83, 1.24);
});
ren.setScissorTest(true);
home();
resize();
requestAnimationFrame(frame);
