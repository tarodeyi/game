import { encounterView } from "./beasts.js";
import * as T from "three";
import { environment, themes, truck } from "./art.js";
import { path, depth, yaw, height, place, slope, bend } from "./course.js";
import {
  newRun,
  next,
  service,
  choices,
  step,
  cast,
  spells,
  encounter,
  length,
  clamp,
} from "./run.js";
import {
  unlock,
  score,
  volume,
  beat,
  driveSound,
  mute,
  sfx,
  jingle,
} from "./audio.js";
const $ = (id) => document.getElementById(id),
  show = (id, v) => ($(id).hidden = !v),
  txt = (id, t) => {
    if ($(id).textContent !== String(t)) $(id).textContent = t;
  };
const canvas = $("screen");
let ren;
try {
  ren = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
} catch {
  document.body.innerHTML =
    "<p>本游戏需要 WebGL 2。请在支持硬件加速的现代浏览器中打开。</p>";
  throw Error("WebGL 2 unavailable");
}
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(58, 1, 0.12, 420),
  rig = truck(),
  sun = new T.DirectionalLight(0xffecd0, 2.08),
  sky = new T.HemisphereLight(0xe5faff, 0xf99980, 1.91);
sun.position.set(-28, 40, 12);
scene.add(sun, sky, rig);
let profile = {};
try {
  profile = JSON.parse(localStorage.dustDrive || "{}");
} catch {}
function save() {
  try {
    localStorage.dustDrive = JSON.stringify(profile);
  } catch {}
}
let creatures,
  retryState,
  bookIndex = 0;
let g,
  world,
  index = 0,
  state = "home",
  clock = 0,
  last = performance.now(),
  timer = 0,
  lag = 0,
  camTier = 0,
  wide = 0,
  duelView = 0,
  trackPlaying = false,
  display = 0,
  prior = 0;
const buttons = new Map(),
  keys = new Set(),
  held = (id) => [...buttons.values()].includes(id);
let flare = 0,
  fx = [],
  flash = 0;
const shock = new T.Mesh(
  new T.RingGeometry(0.94, 1, 48),
  new T.MeshBasicMaterial({
    color: 0x56ffe7,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
  }),
);
scene.add(shock);
const debris = new T.InstancedMesh(
  new T.BoxGeometry(0.1, 0.12, 0.47),
  new T.MeshBasicMaterial({ color: 0xffffff }),
  110,
);
scene.add(debris);
debris.frustumCulled = false;
const particle = new T.Object3D();
function scatter(color, count) {
  for (let i = 0; i < count; i++)
    fx.push({
      color,
      s: g.s + Math.random() * 3,
      x: g.x + Math.random() * 2 - 1,
      dx: 16 * Math.random() - 8,
      dy: Math.random() * 9,
      life: 0.63,
    });
}
function note(str, duration = 1, priority = 1) {
  if (clock < display && priority < prior) return;
  display = clock + duration;
  prior = priority;
  txt("text", str);
}
function notice(type, n) {
  if (type === "arrival") {
    note(g.gate.name + " · 消耗物资攻击", 1.2, 1);
    sfx(190, 52, 1, 0.26, "sawtooth");
    return;
  }
  if (type === "defeat") {
    note("击败" + g.gate.name + " · 大门已解锁", 2.3, 5);
    jingle(true);
    scatter(0xffd253, 44);
    g.bank = 2;
    return;
  }
  if (type === "cast") {
    const a = spells[n.id];
    sfx(
      [1240, 850, 160][n.id],
      [190, 1650, 41][n.id],
      0.38,
      0.19,
      n.id === 2 ? "sawtooth" : "triangle",
    );
    note(
      a.name +
        (n.live ? "  −" + n.power : " · 清路") +
        (n.id === 1 && n.live ? "　冻结！" : ""),
      0.78,
      2,
    );
    return;
  }
  if (type === "empty") {
    note("前方没有目标 · 物资已保留", 0.92, 2);
    return;
  }
  if (type === "short") {
    note("需要 " + n + " 份物资 · 沿路捡黄箱", 0.88, 2);
    return;
  }
  if (type === "loop") {
    note("门未开启 · 绕行补给道", 2, 5);
    return;
  }
  if (type === "rage") {
    note("进入狂暴阶段！", 1.7, 4);
    sfx(230, 31, 0.78, 0.19, "sawtooth");
    return;
  }
  if (type === "warning") {
    sfx(520, 385, 0.27, 0.12);
    return;
  }
  if (type === "dodge") {
    note("闪避成功 · 攻击冷却缩短", 0.81, 2);
    return;
  }
  if (type === "pickup") {
    flash = 1;
    const hz = [294, 349, 440, 523, 587, 698][(n - 1) % 6];
    scatter(0xffdd39, 7);
    sfx(hz, hz * 1.25, 0.16);
    if (n % 6 === 0 && !g.laps) {
      note("连收 ×" + n + "　+0.6 秒 · 冲刺", 1, 2);
      sfx(1175, 1175, 0.3);
    } else note("物资 ×" + n, 0.65, 0);
  } else if (type === "build") {
    scatter(0xffc11d, 37);
    jingle(true);
    note(
      ["", "挂载双侧货舱", "建成双层营地", "扩建后车厢", "能量塔上线"][n],
      1.52,
      3,
    );
  } else if (type === "crew") {
    note("救援成功 · +1 秒　耐久 +9", 1.25, 2);
    scatter(0x6bffbd, 24);
    sfx(587, 1174, 0.32, 0.16);
  } else if (type === "hit") {
    note("撞击 · 耐久 −" + n, 0.9, 3);
    sfx(124, 24, 0.31, 0.24, "sawtooth");
    scatter(0xff6029, 19);
  } else if (type === "auto") {
    flare = 1;
    shock.material.color.set(0x29fff1);
    sfx(680, 87, 0.4, 0.155);
    note("自动护盾 · 已格挡", 0.85, 1);
  } else {
    sfx(125, 650, 0.34, 0.12);
    note(
      type === "drift"
        ? "甩尾提速 · 能量 +13"
        : type === "pad"
          ? "加速带 · 冲刺"
          : "突破！",
      0.75,
    );
  }
}
function load() {
  creatures?.dispose();
  creatures = encounterView(scene, g.zone, g.leg);
  world?.dispose();
  world = environment(scene, g.zone, length);
  const pal = themes[g.zone];
  sun.color.set(pal.light);
  sky.groundColor.set(
    g.zone === 1 ? 0x955cff : g.zone === 2 ? 0xb4d4ff : 0xffac85,
  );
  duelView = 0;
  camTier = g.tier;
  wide = 0;
  fx = [];
  flare = 0;
  display = 0;
}
function home() {
  state = "home";
  show("gallery", false);
  show("tools", true);
  $("overlay").hidden = true;
  show("race", false);
  show("pause", false);
  show("menu", true);
  $("base").style.opacity = 1;
  $("mask").style.opacity = 0;
  $("wind").style.opacity = 0;
  g = newRun(index);
  next(g);
  load();
  $("theme").innerHTML =
    "<strong>0" + (index + 1) + " / </strong> " + themes[index].name;
  txt("song", "♫ " + themes[index].song + "　" + themes[index].bpm + " BPM");
  txt("best", profile.best ? "最远 " + profile.best + " m" : "单人 · 无尽竞速");
  if (trackPlaying) {
    score(index);
    volume(0.51);
  }
  txt("listen", trackPlaying && !profile.muted ? "♫ 暂停试听" : "♫ 试听配乐");
  driveSound(0, false);
  clear();
}
function start(option, again = false) {
  unlock();
  if (again) g = structuredClone(retryState);
  else if (!option) g = newRun(index);
  next(g, option);
  if (again) {
    g.remain = retryState.remain;
    g.fuel = retryState.fuel;
  }
  retryState = structuredClone(g);
  load();
  trackPlaying = true;
  score(g.zone);
  state = "go";
  timer = option ? 1.05 : 2.65;
  last = performance.now();
  lag = 0;
  show("menu", false);
  show("race", true);
  show("pause", true);
  show("overlay", false);
  $("base").style.opacity = 0.42;
  txt(
    "road",
    "第" +
      (g.chapter + 1) +
      "章 · " +
      (g.leg + 1) +
      "/3 " +
      themes[g.zone].name,
  );
  clear();
}
function clear() {
  keys.clear();
  buttons.clear();
  for (let b of document.querySelectorAll("#controls button, #spells button"))
    b.classList.remove("held");
}
function toggle() {
  profile.muted = !profile.muted;
  mute(profile.muted);
  save();
  $("sound").classList.toggle("off", profile.muted);
  if (!profile.muted) {
    unlock();
    score(g.zone);
    trackPlaying = true;
  }
  if (state === "home")
    txt("listen", trackPlaying && !profile.muted ? "♫ 暂停试听" : "♫ 试听配乐");
}
$("sound").onclick = toggle;
mute(!!profile.muted);
$("sound").classList.toggle("off", !!profile.muted);
$("listen").onclick = () => {
  if (trackPlaying && !profile.muted) {
    volume(0);
    trackPlaying = false;
  } else {
    if (profile.muted) toggle();
    unlock();
    score(index);
    trackPlaying = true;
  }
  txt("listen", trackPlaying && !profile.muted ? "♫ 暂停试听" : "♫ 试听配乐");
};
$("next").onclick = () => {
  index = (index + 1) % 4;
  home();
};
$("prev").onclick = () => {
  index = (index + 3) % 4;
  home();
};
$("start").onclick = () => start();
const catalog = [
  ["swarm", "苔牙群", "群聚堵路。保持加速可以直接冲散。"],
  ["hound", "赤脊猎犬", "接近时朝车辆横扑。等它扑向你后再转向。"],
  ["beetle", "晶甲蝎", "厚壳能挡住冲撞，绕开或用雷链清路。"],
  ["wing", "暮翼蝠", "在道路上空来回扫掠。观察摆动，错开通过。"],
  ["brute", "崩岩巨兽", "横穿道路，撞上会大幅减速。提前换边。"],
  ["claw", "裂甲巨螯", "首站守门怪。红区锁定你的位置，横移躲开。"],
  ["wyvern", "噬光翼魔", "第二站守门怪。双侧同时变红时走中间。"],
  ...["赤砂狮王", "夜幕翼龙", "冰冠巨猿", "熔心魔君"].map((name, i) => [
    "king",
    name,
    themes[i].name +
      " · 章节首领。" +
      [
        "预判双区震荡，向空白侧漂移。",
        "两侧同时放电，守住中路。",
        "冰震范围大，提早大幅转向。",
        "交替覆盖中路和两侧。",
      ][i],
  ]),
];
function page(n) {
  bookIndex = (n + catalog.length) % catalog.length;
  const [kind, name, tip] = catalog[bookIndex];
  const zone = kind === "king" ? bookIndex - 7 : index;
  g = newRun(zone);
  next(g);
  load();
  if (trackPlaying) score(zone);
  show("tools", false);
  show("menu", false);
  show("gallery", true);
  txt(
    "creatureIndex",
    "BESTIARY  //  " + (bookIndex + 1) + "  /  " + catalog.length,
  );
  txt("creature", name);
  txt("behavior", tip);
  state = "book";
}
$("book").onclick = () => page(7 + index);
$("exitBook").onclick = home;
$("earlier").onclick = () => page(bookIndex - 1);
$("later").onclick = () => page(bookIndex + 1);
function modal(kicker, title, message, main, fn, extra = [], cards = []) {
  clear();
  show("overlay", true);
  driveSound(0, false);
  $("card").innerHTML =
    '<div class="sub">' + kicker + "</div><h2>" + title + "</h2>" + message;
  let picked = null;
  for (let c of cards) {
    const b = document.createElement("button");
    b.className = "choice";
    b.style.setProperty("--h", c[2]);
    b.innerHTML =
      "<div><strong>" +
      c[0] +
      "　Lv." +
      g[c[3]] +
      " → " +
      (g[c[3]] + 1) +
      "</strong><small>" +
      c[1] +
      "</small></div>";
    b.onclick = () => {
      picked = c;
      for (let node of document.querySelectorAll(".choice"))
        node.classList.toggle("selected", node === b);
      $("confirm").disabled = false;
      txt("confirm", "安装" + c[0] + " · 出发");
      sfx(480, 850, 0.12);
    };
    $("card").appendChild(b);
  }
  if (main) {
    const b = document.createElement("button");
    b.className = "go";
    b.id = "confirm";
    b.textContent = main;
    b.disabled = cards.length > 0;
    b.onclick = () => (cards.length ? start(picked) : fn());
    $("card").appendChild(b);
  }
  if (extra.length) {
    const row = document.createElement("div");
    row.id = "extra";
    for (let [t, call] of extra) {
      let b = document.createElement("button");
      b.textContent = t;
      b.onclick = call;
      row.appendChild(b);
    }
    $("card").appendChild(row);
  }
}
$("help").onclick = () =>
  modal(
    "ROAD BOOK   /   01",
    "驾驶手册",
    "<p><b>每章 9 公里，分三段。</b>每段末尾击败守门怪，第三段挑战章节首领。限时内过门，在安全区选装三种升级之一。出站保留最多 10 份物资，余量用于修复。</p><p>自动前进。转弯按漂移，松开提速。长按加速，护盾自动格挡。捡黄箱积攒物资，绿色十字救人加时。</p><p><b>主动攻击</b>　雷链花 2 份物资清路，霜锁花 3 份打断首领并增伤，星陨花 5 份重击。躲开红区，留足物资。未破门会绕回补给道。</p><p>键盘 A / D 转向，Shift 漂移，空格加速，Q / E / R 攻击，Esc 暂停。</p>",
    "出发",
    () => start(),
    [["返回", home]],
  );
function pause() {
  if (state !== "go") return;
  state = "pause";
  volume(0.12);
  modal(
    "PAUSE   /   " + themes[g.zone].song,
    "休整",
    "<p>距离安全区还有 " +
      Math.ceil(length - g.s) +
      " 米。黄箱补物资，护盾自动格挡。霜锁打断红区，再接星陨。</p>",
    "继续狂飙",
    resume,
    [
      ["重试本段", () => start(null, true)],
      ["返回首页", home],
    ],
  );
}
function resume() {
  unlock();
  state = "go";
  show("overlay", false);
  volume(0.78);
  last = performance.now();
}
$("pause").onclick = pause;
function record() {
  const meters = Math.floor(g.stage * length + g.s);
  profile.best = Math.max(meters, profile.best || 0);
  save();
  return (
    "<p><b>" +
    meters +
    " 米　·　获救 " +
    g.crew +
    " 人　·　物资 " +
    g.boxes +
    " 箱</b></p>"
  );
}
function end() {
  state = "end";
  volume(0.34);
  let win = g.out === "checkpoint";
  jingle(win);
  if (win) {
    record();
    const nextZone = themes[(g.zone + (g.lord ? 1 : 0)) % 4].name;
    modal(
      "安全区 " +
        (g.stage + 1) +
        "　/　" +
        (g.lord ? "章节通关" : "已击败 " + g.gate.name),
      "安全区车库",
      '<div class="status"><span>耐久 ' +
        g.hp +
        "/" +
        g.maxHp +
        "</span><span>物资 " +
        g.stock +
        "</span><span>里程 " +
        (g.stage + 1) * 3 +
        " km</span></div>" +
        "<p><b>货车升级 · 三选一</b>　修复 +" +
        Math.min(g.maxHp - g.hp, service(g).repair) +
        " 点<br>携带最多 10 份物资，余量用于修复<br>下一段 " +
        nextZone +
        "　" +
        (g.leg === 1 ? "章节首领" : "守门怪") +
        " · 3 km</p>",
      "选择升级后出发",
      null,
      [["安全撤离，结束本局", () => finish(true)]],
      choices(g),
    );
  } else finish(false);
}
function finish(win) {
  modal(
    "DUST DRIVE   //   " + (win ? "EXTRACT" : "RUN OVER"),
    win ? "安全撤离" : g.out === "damage" ? "装甲耗尽" : "错过撤离",
    record() +
      "<p>最远 " +
      profile.best +
      " 米　·　最高连收 ×" +
      g.best +
      "<br>突破 " +
      g.clears +
      " 组威胁　·　重卡 Lv." +
      (1 + g.tier) +
      "</p>",
    win ? "再跑一次" : "重试本段",
    () => start(null, !win),
    [["返回首页", home]],
  );
}
function fire(i) {
  if (state === "go" && timer <= 0) cast(g, i, notice);
}
for (let b of document.querySelectorAll("#controls button, #spells button")) {
  b.onpointerdown = (e) => {
    if (state !== "go") return;
    b.setPointerCapture(e.pointerId);
    buttons.set(e.pointerId, b.id);
    b.classList.add("held");
    if (b.id.startsWith("cast")) fire(+b.id.slice(-1));
  };
}
for (let ev of ["pointerup", "lostpointercapture", "pointercancel"])
  addEventListener(ev, (e) => {
    let id = buttons.get(e.pointerId);
    buttons.delete(e.pointerId);
    if (id && !held(id)) $(id).classList.remove("held");
  });
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !e.repeat) {
    if (state === "pause") resume();
    else pause();
  }
  if (state !== "go") return;
  let k = e.key.toLowerCase();
  if ([" ", "shift", "arrowleft", "arrowright", "a", "d", "e"].includes(k))
    e.preventDefault();
  if (!e.repeat && ["q", "e", "r"].includes(k)) fire("qer".indexOf(k));
  keys.add(k);
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pause();
    volume(0);
  } else
    volume(
      state === "go"
        ? 0.78
        : state === "pause"
          ? 0.12
          : trackPlaying
            ? 0.42
            : 0,
    );
});
addEventListener("contextmenu", (e) => e.preventDefault());
function hud() {
  txt("clock", Math.max(0, g.remain).toFixed(1) + "s");
  $("clock").style.color = g.remain < 7 ? "#ff6249" : "#ddff49";
  txt("rest", "安全区 " + Math.ceil(length - g.s) + " m");
  $("progress").style.width = (g.s / length) * 100 + "%";
  txt("hp", "耐久 " + g.hp);
  txt("box", "◆ 物资 " + g.stock);
  txt("people", "获救 " + g.crew);
  txt("level", "重卡 Lv." + (g.tier + 1));
  txt("km", Math.round(g.v * 3.6));
  txt("gap", "尸潮 " + Math.round(g.horde) + "m");
  $("fuel").style.width = g.fuel + "%";
  $("gap").style.color = g.horde < 30 ? "#ff735a" : "#ffe582";
  const b = g.gate,
    duel = b.active && !b.dead;
  show("opponent", duel);
  if (duel) {
    txt(
      "bosslabel",
      (g.lord ? "章节 BOSS · " : "守门怪 · ") +
        b.name +
        (b.phase === 2 ? "  狂暴" : ""),
    );
    txt("bosslife", b.hp + " / " + b.max);
    const bar = $("bar").firstElementChild;
    bar.style.width = (b.hp / b.max) * 100 + "%";
    bar.style.background = b.chill ? "#47eaff" : "";
  }
  txt(
    "guard",
    g.shield ? "格挡中" : g.auto ? "盾 " + g.auto.toFixed(1) + "s" : "自动盾",
  );
  spells.forEach((v, i) => {
    const btn = $("cast" + i),
      wait = g.cd[i] > 0 || g.stock < v.cost;
    btn.classList.toggle("wait", wait);
    btn.classList.toggle("hot", duel && !wait);
    const l = btn.querySelector("small"),
      t = g.cd[i] > 0 ? g.cd[i].toFixed(1) + "s" : "◆ " + v.cost;
    if (l.textContent !== t) l.textContent = t;
  });
  txt("count", timer > 0 ? Math.ceil(timer) : timer > -0.48 ? "GO!" : "");
  show("text", clock < display);
  const e = g.events.find(
    (a) =>
      !a.used &&
      a.s > g.s + 4 &&
      a.s < g.s + 76 &&
      ["brute", "beetle", "wreck", "crew"].includes(a.k),
  );
  let hint = "";
  if (timer > 0)
    hint = "♫ " + themes[g.zone].song + "　·　" + themes[g.zone].bpm + " BPM";
  else if (duel)
    hint =
      b.wind > 0
        ? "避开红区　·　" + b.wind.toFixed(1) + " 秒"
        : b.chill > 0
          ? "冻结增伤 · 接星陨！"
          : g.stock < 2
            ? "捡黄箱补物资，再攻击"
            : "点击攻击 · 霜锁后接星陨";
  else if (b.dead) hint = "大门已开 · 冲进安全区";
  else if (g.s > encounter - 160) hint = "前方 " + b.name + " · 预留物资";
  else if (g.s < 145) hint = "跟黄箱走 · 捡物资打守门怪";
  else if (g.horde < 17) hint = "尸潮逼近 · 快加速！";
  else if (g.off) hint = "驶离路肩！";
  else if (e)
    hint =
      e.k === "crew"
        ? "绿色救援 · 加 1 秒"
        : e.k === "brute" || e.k === "beetle"
          ? "重甲怪 · 雷链清路"
          : e.x > 0
            ? "向左避让 ‹"
            : "向右避让 ›";
  else if (g.sliding && g.drift > 0.19) hint = "松开漂移 · 出弯提速";
  else if (Math.abs(bend(g.s + 22)) > 0.014)
    hint = (bend(g.s + 22) > 0 ? "‹ 左弯" : "右弯 ›") + " · 转向＋漂移";
  show("advice", !!hint);
  txt("advice", hint);
}
function render(dt) {
  const a = innerWidth / innerHeight,
    menu = state === "home",
    s = g.s;
  const beatV = trackPlaying && !profile.muted ? beat(themes[g.zone].bpm) : 0,
    surge = !menu && (g.boost || g.bank > 0);
  wide += ((surge ? 1 : 0) - wide) * Math.min(1, dt * 6);
  camTier += (g.tier - camTier) * Math.min(1, dt * 2);
  const book = state === "book";
  rig.visible = !book;
  if (book) {
    const r = [2.6, 2.94, 3.6, 4.7, 5.6, 7.5, 10.2, 11, 11, 11.65, 12][
      bookIndex
    ];
    let z = Math.max(
      1.88 * r,
      ([1.36, 1.28, 1.48, 1.72, 1.24, 1.45, 1.92, 1.12, 2.1, 1.34, 1.3][
        bookIndex
      ] *
        r) /
        a,
    );
    cam.position.set(0, r * 0.56 + 0.1 * z, z);
    cam.lookAt(0, r * 0.44, 0);
    cam.fov = 49;
  } else if (menu) {
    $("song").style.textShadow = "0 0 " + (4 + beatV * 13) + "px #18ecff";
    rig.position.set(0, 0, 0);
    rig.rotation.set(0, 0, 0);
    rig.update(2, 2, 0, 0, false, false, clock);
    const radius = Math.max(11.6, 10.45 / a),
      angle = 0.74 + 0.15 * Math.sin(clock * 0.43);
    cam.position.set(
      Math.sin(angle) * radius,
      1.9 + radius * 0.24,
      -Math.cos(angle) * radius,
    );
    cam.lookAt(0, 1.59 - radius * 0.025, 0);
    cam.fov = 49;
  } else {
    place(rig, g.x, s, 0.035);
    rig.rotation.y -= g.turn * (0.19 + (g.sliding ? 0.31 : 0));
    rig.update(g.tier, g.crew, g.v, g.turn, g.sliding, surge, clock, g);
    const angle = yaw(s),
      cos = Math.cos(angle),
      sin = Math.sin(angle),
      rise = Math.sin(slope(s)),
      h = height(s);
    const back = 13.1 + camTier * 1.28 + Math.max(0, 0.46 - a) * 10;
    let x = path(s) + g.x * cos,
      z = depth(s) - g.x * sin;
    cam.position.set(
      x + back * sin + g.hit * Math.sin(clock * 83) * 0.68,
      h + 6.55 + camTier * 0.84 - back * rise * 0.77,
      z + back * cos,
    );
    duelView +=
      ((g.gate.active && !g.gate.dead ? 1 : 0) - duelView) *
      Math.min(1, dt * 5);
    const focus = duelView;
    const aim = focus * (g.gate.x * 0.37 - g.x * 0.81);
    cam.lookAt(
      x - 14 * sin + aim * cos,
      h + 0.52 + rise * 11 + focus * 0.7,
      z - 14 * cos - aim * sin,
    );
    cam.fov = (a < 0.8 ? 65 : 55) + wide * 7;
    hud();
    flash = Math.max(0, flash - dt * 4);
    $("box").style.transform = "scale(" + (1 + flash * 0.16) + ")";
    $("fuel").style.boxShadow = "0 0 " + (3 + beatV * 12) + "px #00edff";
    $("clock").style.textShadow =
      g.remain < 7 ? "0 0 " + (5 + beatV * 15) + "px #f62" : "";
    $("mask").style.opacity = clamp(
      g.hit * 2 + (g.horde < 22 ? 0.35 + beatV * 0.3 : 0),
      0,
      1,
    );
    $("wind").style.opacity = wide * (0.52 + beatV * 0.23);
  }
  cam.updateProjectionMatrix();
  world.update(s, cam, menu || book ? [] : g.events, clock, menu || book);
  creatures.update(
    menu || book ? null : g,
    clock,
    book ? catalog[bookIndex][0] : null,
  );
  shock.visible = flare > 0;
  if (flare > 0) {
    place(shock, g.x, s + 3, 0.42);
    shock.rotateX(-Math.PI / 2);
    shock.scale.setScalar(1 + (1 - flare) * 21);
    shock.material.opacity = flare * 0.91;
    flare -= dt * 2.54;
  }
  if (!menu && g.v > 13 && (g.sliding || surge || g.off)) {
    for (let k of [-1, 1])
      fx.push({
        s: s - 2.8,
        x: g.x + k * 1.51,
        dx: (Math.random() - 0.5) * 5,
        dy: Math.random() * 3,
        color: surge ? 0x38eeff : 0xe7be99,
        life: 0.51,
      });
  }
  fx = fx.filter((f) => f.life > 0).slice(-108);
  debris.count = 0;
  for (let f of fx) {
    f.life -= dt;
    f.x += f.dx * dt;
    let t = 0.63 - f.life;
    place(particle, f.x, f.s, Math.max(0.18, 1 + f.dy * t - 8 * t * t));
    particle.scale.setScalar(f.life * 2);
    particle.updateMatrix();
    debris.setMatrixAt(debris.count, particle.matrix);
    debris.setColorAt(debris.count++, new T.Color(f.color));
  }
  debris.instanceMatrix.needsUpdate = true;
  if (debris.instanceColor) debris.instanceColor.needsUpdate = true;
  ren.render(scene, cam);
}
function size() {
  ren.setPixelRatio(Math.min(1.6, devicePixelRatio));
  ren.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
}
function frame(now) {
  const dt = clamp((now - last) * 0.001, 0, 0.125);
  last = now;
  if (state === "go") {
    const before = timer;
    timer -= dt;
    if (before > 0 && Math.ceil(before) !== Math.ceil(timer))
      sfx(timer > 0 ? 393 : 784, timer > 0 ? 393 : 880, 0.24, 0.18);
    if (timer <= 0) {
      lag += dt;
      const input = {
        steer:
          Number(held("right") || keys.has("arrowright") || keys.has("d")) -
          Number(held("left") || keys.has("arrowleft") || keys.has("a")),
        drift: held("drift") || keys.has("shift"),
        boost: held("boost") || keys.has(" "),
      };
      while (lag >= 1 / 90 && !g.out) {
        step(g, 1 / 90, input, notice);
        lag -= 1 / 90;
      }
      driveSound(g.v, true);
    }
  }
  if (state === "go" || state === "home" || state === "book") clock += dt;
  render(dt);
  if (state === "go" && g.out) end();
  requestAnimationFrame(frame);
}
addEventListener("resize", size);
home();
size();
requestAnimationFrame(frame);
