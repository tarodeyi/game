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
const colors = ["珊瑚红", "海盐青", "日光橙", "星云紫"],
  levels = ["休闲", "标准", "高手"];
let code = rollCode();
const data = { id: 4, rule: 0, skin: 0, hard: 1, mute: false, records: {} };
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
  document.body.innerHTML =
    "<p>请用支持 WebGL 2 的浏览器打开《冲破云霄》。</p>";
  throw Error("WebGL 2 required");
}
const fx = $("#fx").getContext("2d"),
  pad = $("#pad").getContext("2d");
scene.add(new T.HemisphereLight(0xfffcff, 0xb7ceff, 1.93));
const sun = new T.DirectionalLight(0xfff2d2, 2.3);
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
  const d = Math.min(2, devicePixelRatio, Math.sqrt(2200000 / (w * h)));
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
  txt("courseName", r.title);
  txt("region", "0" + (r.id + 1) + "　" + r.en);
  txt(
    "details",
    (r.length / 1000).toFixed(1) +
      " km　·　8 架同场　·　" +
      ["争夺冠军", "穿越 7 片风区", "借风续航"][r.rule],
  );
  txt("seed", code ? "#" + code + " ↻" : "固定航线");
  txt("level", "◈ 对手难度 · " + levels[data.hard] + "　›");
  txt("pb", b ? "最佳 第" + b.rank + "名" : "暂无纪录");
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
    "选择航线",
    "COURSE　//　" + g.r.en,
    '<p>输入五位编号重现同一张图，或切换至固定航线反复练习。随机航线在赛后返回首页时刷新。</p><input id="entry" aria-label="编号" inputmode="numeric" maxlength="5" value="' +
      (code || "") +
      '"><p id="error"></p>',
    [
      [
        "使用编号",
        () => {
          const v = $("#entry").value;
          if (!/^[1-9][0-9]{4}$/.test(v)) {
            txt("error", "请输入 10000 至 99999");
            return;
          }
          code = +v;
          close();
          choose(data.id);
        },
      ],
      [
        "随机换图",
        () => {
          code = rollCode(code);
          close();
          choose(data.id);
        },
      ],
      [
        "固定航线",
        () => {
          code = 0;
          close();
          choose(data.id);
        },
      ],
      ["取消", close],
    ],
  ),
);
click("stats", () => {
  const list = Object.values(data.records).sort((a, b) => b.stamp - a.stamp);
  modal(
    "航图与纪录",
    "FLIGHT　LOG",
    '<p>点选地图或重飞已保存的比赛。</p><div id="atlas">' +
      courses
        .map(
          (c, i) =>
            '<button id="map' +
            i +
            '" class="recordrow">0' +
            (i + 1) +
            "　" +
            c.title +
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
            courses[b.id].title +
            " · " +
            modes[b.rule] +
            " · " +
            levels[b.hard] +
            (b.seed ? " #" + b.seed : " 定线") +
            "<br><strong>第 " +
            b.rank +
            " 名　" +
            fmt(b.time) +
            "</strong></button>",
        )
        .join(""),
    [["返回首页", close]],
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
  sound.unlock(data.mute);
  sound.tune(g.r, false);
  sound.tone(440);
  last = performance.now();
  hud();
}
click("start", start);
function pause() {
  if (mode !== "race") return;
  mode = "pause";
  const p = g.p;
  modal(
    "暂停飞行",
    g.r.title + "　" + (code ? "#" + code : "定线") + "　" + levels[data.hard],
    "<p>第 " +
      p.rank +
      " 名　剩余 " +
      Math.ceil(g.r.length - p.s) +
      " m<br>左翼 / 右翼 / 机尾 / 引擎磨损<br>" +
      p.damage.map((n) => Math.round(n)).join("　/　") +
      "</p><p>" +
      (p.item === -1
        ? "穿过金色晶体获得气象道具。"
        : items[p.item][0] + "　" + items[p.item][1]) +
      "</p>",
    [
      ["继续飞行", resume],
      ["重新起飞", start],
      ["玩法", manual],
      ["返回首页", home],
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
    "飞行手册",
    "AIR RIVALS　//　03",
    `
<p><strong>八机争冠</strong>　主航线会自动转弯和翻转。拖左下雷达，让白十字对准彩色圆点。空心菱形预告下一门。也可直接拖动画面。</p>
<p><strong>抢占高度</strong>　按住加速耗动力，松手巡航。减速能更快转向。爬升蓄势，俯冲提速。沿对手尾迹跟飞 1.5 秒获得冲刺。蓝色方格门漏过会限速，其他环可自由选择。双环上路补能，下路冲刺。</p>
<p><strong>翻滚避撞</strong>　翻滚短暂无碰撞，翻滚穿环可加速，倒飞穿环加速更久。俯冲拉起、擦翼超越和穿窄门可以连接特技，4.3 秒内接上下一次，三连触发超频。机翼磨损会偏航，机尾磨损会晃动，引擎受损会减速。绿十字修复 25 点。机体归零后 3 秒重返赛道。</p>
<p><strong>天气与道具</strong>　飞过金晶环可持有一个道具，点图标释放。风暴突围有七片天气区。逐风滑翔没有自然回充，松开加速通过黄绿气流门借风。海面低飞也能补能。</p>
<p><strong>电脑操作</strong>　WASD 或方向键移动，Shift / E 加速，Q 减速，空格翻滚，F 使用道具，Esc 暂停。</p>`,
    [
      [
        mode === "pause" ? "继续飞行" : "起飞参赛",
        mode === "pause" ? resume : start,
      ],
      ["道具图鉴", catalog],
      ["返回首页", home],
    ],
  );
}
function catalog() {
  modal(
    "气象道具",
    "ATMOSPHERE",
    items
      .map(
        ([a, b, c]) =>
          "<p><strong>" + c + "　" + a + "</strong>　" + b + "</p>",
      )
      .join(""),
    [["返回手册", manual]],
  );
}
click("help", manual);
function finish() {
  mode = "end";
  const p = g.p,
    b = data.records[key()],
    best = !b || p.rank < b.rank || (p.rank === b.rank && p.finish < b.time);
  let ok = true;
  if (best) {
    data.records[key()] = {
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
  sound.cue(p.rank <= 3 ? "win" : "gate");
  const rows = [
    ["超越 / 碰撞", p.passes + " / " + p.bumps + " 次"],
    ["特技 / 尾流冲刺", p.stunts + " / " + p.drafts + " 次"],
    ["最长特技连锁", p.bestChain + " 次"],
    ["穿环 / 漏检查门", p.hits + " / " + p.penalties],
    ["道具 / 最高时速", p.used + " 次 / " + Math.round(p.best * 3.6) + " km/h"],
  ];
  modal(
    p.rank === 1 ? "冠军 · 冲破云霄" : "抵达终点 · 第 " + p.rank + " 名",
    g.r.title + "　" + levels[g.hard] + "　" + (code ? "#" + code : "定线"),
    '<div class="medal">' +
      fmt(p.finish) +
      "</div><p>" +
      (!ok ? "当前环境无法保存纪录。" : best ? "刷新个人纪录！　" : "") +
      "冲线时前三　" +
      g.order
        .slice(0, 3)
        .map((v) => pilots[v.id])
        .join(" · ") +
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
      ["原图再战", start],
      [
        "换图再飞",
        () => {
          code = rollCode(code);
          choose(data.id);
          start();
        },
      ],
      ["返回首页", home],
    ],
  );
}
function flashEvent(e) {
  if (noteTime > 0.3 && e.priority < priority) return;
  priority = e.priority;
  noteTime = 1.05;
  const m = $(".message");
  m.textContent = e.msg;
  m.style.color = e.kind === "miss" ? "#ffaba9" : "#abfff0";
  flashColor = e.kind === "miss" ? "255,65,107" : "86,249,255";
  flash = e.kind === "gate" ? 0.34 : 0.78;
  sound.cue(e.kind, g.p.combo);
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
  knife: "窄门 · 翻滚加速",
  item: "金晶 · 随机道具",
  check: "检查门",
  fast: "低空冲刺",
  fork: "上补能 · 下冲刺",
  over: "越过横梁",
  under: "下穿横梁",
  drift: "追踪移动环",
  thermal: "松开加速借风",
  repair: "修复云 +25",
  finish: "终点",
};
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
  const lead = g.order[0] === p ? p.s - g.order[1].s : g.order[0].s - p.s;
  txt("delta", (p.rank === 1 ? "领先 " : "距首位 ") + Math.round(lead) + " m");
  txt("speed", Math.round(p.speed * 3.6));
  txt(
    "combo",
    p.wakeId !== -1
      ? "尾流 " + Math.floor((100 * p.wake) / 1.5) + "%"
      : p.slow
        ? "限速"
        : p.link && p.chain > 1
          ? "特技 ×" + p.chain
          : p.spent
            ? "滑翔"
            : p.heat
              ? "冲刺"
              : p.boosting
                ? "加速"
                : p.combo > 1
                  ? "连穿 ×" + p.combo
                  : "巡航",
  );
  txt(
    "call",
    (o.type === "item" && p.item !== -1
      ? "道具已满 · 点右侧释放"
      : tags[o.type] || "穿过光环") +
      "　" +
      Math.ceil(gate.s - p.s) +
      " m",
  );
  $("#call").style.color = tint(o);
  const sector = r.sectors.find(
    (sec) => p.s > sec.s - 100 && p.s < sec.s + sec.n,
  );
  const warning = g.planes.find(
    (b) =>
      b.id &&
      p.s - b.s > 0 &&
      p.s - b.s < 23 &&
      Math.abs(b.x - p.x) < 10 &&
      !b.finish,
  );
  const state = p.shield
    ? "护盾 " + p.shield.toFixed(1) + "s"
    : p.freeze
      ? "转向迟缓"
      : p.inv
        ? "保护中"
        : p.surge
          ? "真空加速"
          : warning
            ? "后方接近 · " + pilots[warning.id]
            : "";
  txt(
    "sky",
    [
      p.weather === "冰雹" ? "冰雹 · 低飞" : p.weather || sector?.name,
      Math.abs(p.wind) > 2 ? (p.wind > 0 ? "风 →" : "← 风") : "",
      state,
    ]
      .filter(Boolean)
      .join("　"),
  );
  const item = items[p.item];
  txt("glyph", item ? item[2] : "◇");
  txt("item", item ? item[0] : "道具");
  $("#use").classList.toggle("armed", !!item);
  $("#boost").classList.toggle("cool", p.spent);
  $("#roll").classList.toggle("cool", !!p.cool);
  $("#roll b").textContent = p.cool ? Math.ceil(p.cool) : "⟳";
  txt(
    "countdown",
    p.down
      ? "恢复 " + Math.ceil(p.down)
      : startIn > 0
        ? Math.ceil(startIn)
        : g.elapsed < 0.55
          ? "GO!"
          : "",
  );
  $(".message").hidden = noteTime <= 0 || p.down > 0;
  const tip =
    p.i < 1
      ? "左手拖动雷达 · 右手按住加速"
      : item && p.itemAge < 4
        ? item[1]
        : p.i < 3
          ? "白十字对准圆点 · 菱形是下一门"
          : p.hp < 40
            ? "寻找绿十字修复机体"
            : p.y < -14 && [0, 6].includes(r.id)
              ? "贴海补能"
              : p.wakeId >= 0
                ? "保持跟飞 1.5 秒"
                : p.spent && r.glide
                  ? "找黄绿环借风"
                  : d < 1000
                    ? "最后冲刺！"
                    : o.type === "check"
                      ? "漏过方格门会被限速"
                      : "";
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
  if (!gate) return;
  // Wake ribbons sample the same recent positions used by the simulation.
  const labels = [];
  for (const b of g.planes) {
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
        if (t.s < p.s - 13) break;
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
  if (p.weather === "雷云" || p.weather === "冰雹" || p.fog) {
    ctx.fillStyle = p.fog
      ? "rgba(236,246,255," + 0.58 * Math.min(1, p.fog * 3) + ")"
      : "rgba(33,42,92,.28)";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#ffffff9c";
    ctx.lineWidth = p.weather === "冰雹" ? 3 : 1;
    if (p.weather)
      for (let j = 0; j < 85; j++) {
        const x = (j * 71.145 + clock * 155) % w,
          y = (j * 31.346 + clock * 655) % h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 2, y + (p.weather === "雷云" ? 16 : 4));
        ctx.stroke();
      }
  }
  if (p.hp < 68 || p.burst) {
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
    used.push(a);
    ctx.fillStyle = a.id === p.wakeId ? "#00898eda" : "#061a3dbf";
    ctx.beginPath();
    ctx.roundRect(a.x - 25 * u, a.y - 16 * u, 50 * u, 18 * u, 5 * u);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(a.text, a.x, a.y - 3 * u);
  }
  const o = nearest(p, r);
  const [x, y] = screen(gate.s, p.x, p.y),
    [tx, ty] = screen(gate.s, o.x, o.y);
  const delta = Math.hypot(tx - x, ty - y);
  const inside = Math.hypot((p.x - o.x) / o.rx, (p.y - o.y) / o.ry) <= 1;
  const good = inside && (o.type !== "thermal" || !p.boosting);
  const col = good ? "#faffae" : "white";
  if (delta > 12 * u) {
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
    for (let j = 0; j < 50; j++) {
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
  if (flash > 0) {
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
    grad.addColorStop(1, "rgba(" + flashColor + "," + flash * 0.78 + ")");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
}

function flame(m, p) {
  const jet = m.userData.jet;
  jet.scale.y =
    (p?.boosting || p?.heat || p?.surge ? 4.5 : 1.2) *
    (1 + 0.12 * Math.sin(clock * 48));
  jet.position.z = 3.27 + jet.scale.y / 2;
}
function draw() {
  const menu = mode === "home",
    p = g.p,
    r = g.r,
    aspect = cam.aspect;
  cam.fov = menu ? 48 : 55 + clamp((p.speed - 72) * 0.2, 0, 8);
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
    const d = Math.max(19, 14.45 / aspect);
    place(r, p.s, p.x, p.y, eye, turn);
    const shake = p.burst * Math.cos(85 * clock);
    cam.position
      .set(shake, d * 0.3 + shake, d)
      .applyQuaternion(turn)
      .add(eye);
    place(r, p.s + 44, p.x, p.y, follow, tmp);
    cam.up.set(0, 1, 0).applyQuaternion(turn);
    cam.lookAt(
      follow.addScaledVector(
        cam.up,
        -7.9 + Math.max(0, Math.min(5, (follow.y - eye.y) * 0.19)),
      ),
    );
    cam.rotateZ(clamp(p.bank, -0.75, 0.75) * 0.037);
    for (const a of g.planes) {
      const m = a.id ? rivals[a.id - 1] : plane3;
      m.visible = !a.id || (!a.finish && a.s > p.s - 8 && a.s < p.s + 350);
      const bubble = bubbles[a.id];
      bubble.visible = m.visible && !!a.shield;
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
      bubble.position.copy(m.position);
      flame(m, a);
    }
  }
  env.update(cam, menu ? 0 : p.s, clock, menu, g.elapsed);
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
        );
      }
      hud();
    }
    draw();
    if (g.finished && mode === "race") finish();
  }
  requestAnimationFrame(frame);
}
toggleMusic();
home();
requestAnimationFrame(frame);
