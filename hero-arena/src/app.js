import {
  heroes,
  modes,
  maps,
  powers,
  game,
  dt,
  current,
  hero,
  fresh,
  action,
  swap,
  step,
  upgrade,
  clamp,
} from "./game.js";
import { renderer } from "./world.js";
import { sound } from "./audio.js";
const $ = (id) => document.getElementById(id);
const set = (id, v) => {
  const el = $(id);
  if (el._v !== v) {
    el.innerHTML = v;
    el._v = v;
  }
};
const show = (id, b) => ($(id).hidden = !b);
const on = (id, f) => ($(id).onclick = f);
let draw;
try {
  draw = renderer($("scene"), $("fx"));
} catch (e) {
  document.body.innerHTML =
    '<p style="padding:10vw;color:black">需要支持 WebGL 2 的浏览器。请在新版 Chrome、Edge 或 Safari 中打开游戏，确认已启用图形加速。</p>';
  throw e;
}
const storeKey = "nova.arena.1";
const profile = fresh();
let persistent = true,
  imported = false;
for (let k of [
  storeKey,
  storeKey + ".backup",
  "nova.drop.1",
  "nova.drop.1.backup",
]) {
  try {
    const p = JSON.parse(localStorage.getItem(k));
    if (
      !p ||
      !Number.isFinite(p.rep) ||
      p.rep < 0 ||
      p.team?.length !== 3 ||
      new Set(p.team).size !== 3 ||
      !p.team.every((i) => Number.isInteger(i) && heroes[i]?.need <= p.rep)
    )
      continue;
    profile.rep = Math.floor(p.rep);
    profile.team = p.team;
    profile.muted = !!p.muted;
    if (k.startsWith("nova.arena")) {
      if (
        Array.isArray(p.best) &&
        p.best.length === 3 &&
        p.best.every(Number.isFinite)
      )
        profile.best = p.best;
      if (maps[p.stage]) profile.stage = p.stage;
      if (modes[p.mode]) profile.mode = p.mode;
      profile.won = +p.won || 0;
    } else imported = true;
    break;
  } catch {}
}
function save() {
  try {
    const old = localStorage.getItem(storeKey);
    if (old) localStorage.setItem(storeKey + ".backup", old);
    localStorage.setItem(storeKey, JSON.stringify(profile));
    persistent = true;
  } catch {
    persistent = false;
  }
}
let g = null,
  chosen = profile.team[0],
  popup = "",
  time = 0,
  lag = 0,
  last = performance.now(),
  redraw = true;
const cue = sound(profile, save, () => !popup && g);
const keys = new Set(),
  stick = { x: 0, z: 0, id: null };
const imageRefs = ART_DATA;
const portraits = imageRefs.map((url) => {
  const pic = new Image();
  pic.src = url;
  return pic;
});
function fillHeads(parent, ids, play = false) {
  const root = $(parent);
  root.replaceChildren();
  ids.forEach((id, i) => {
    const h = heroes[id],
      locked = h.need > profile.rep,
      el = document.createElement("button");
    el.style.setProperty("--base", h.a);
    el.style.setProperty("--accent", h.b);
    el.className =
      "face" +
      (locked ? " lock" : "") +
      (!play && chosen === id ? " active" : "");
    el.id = (play ? "pick" : "face") + i;
    el.setAttribute("aria-label", h.name);
    el.title = h.name;
    el.append(portraits[id].cloneNode());
    if (id >= 8)
      el.firstChild.style.cssText =
        id === 8
          ? "height:275%;object-position:50% 0;top:-2%"
          : "height:253%;object-position:44% 0;top:-1%";
    if (play) el.insertAdjacentHTML("beforeend", "<small></small><i></i>");
    else if (locked)
      el.insertAdjacentHTML("beforeend", "<small>★ " + h.need + "</small>");
    else if (profile.team.includes(id))
      el.insertAdjacentHTML(
        "beforeend",
        "<strong>" + (profile.team.indexOf(id) + 1) + "</strong>",
      );
    el.onclick = () => {
      if (play) swap(g, i);
      else {
        select(id);
        cue("swap");
      }
    };
    root.append(el);
  });
}
function select(id) {
  chosen = id;
  const h = heroes[id],
    locked = h.need > profile.rep;
  if (!locked) {
    profile.team = [id, ...profile.team.filter((n) => n !== id)].slice(0, 3);
    save();
  }
  fillHeads(
    "heroes",
    heroes.map((h) => h.id),
  );
  set("heroName", h.name + " <small>" + h.en + "</small>");
  set("skillInfo", "<b>" + h.skill + "</b>　" + h.desc);
  set("rep", "★ " + profile.rep + " 声望");
  set(
    "deckTitle",
    "英雄集结　" +
      heroes.filter((h) => h.need <= profile.rep).length +
      "/10　 ·　点选首发，编号 1–3 出战",
  );
  set("mode", modes[profile.mode] + " ⌄");
  set("stage", maps[profile.stage][0] + " ⌄");
  $("start").classList.toggle("lock", locked);
  set(
    "start",
    locked ? "还差 " + (h.need - profile.rep) + " 声望" : "出战清怪　❯❯",
  );
}
let pressedBy = null;
function clear() {
  pressedBy = null;
  if (g) {
    g.holding = false;
    g.power = 0;
  }
  keys.clear();
  stick.x = stick.z = 0;
  stick.id = null;
  $("stick").firstElementChild.style.transform = "";
}
function modal(title, top, content, buttons, kind = "modal") {
  clear();
  popup = kind;
  redraw = true;
  show("shade", true);
  $("panel").innerHTML =
    "<em>" +
    top +
    "</em><h2>" +
    title +
    "</h2>" +
    content +
    buttons
      .map(
        ([title, fn, css], i) =>
          '<button class="' +
          (css || "") +
          '" id="b' +
          i +
          '">' +
          title +
          "</button>",
      )
      .join("");
  buttons.forEach((b, i) => on("b" + i, b[1]));
  $("panel").scrollTop = 0;
}
function close() {
  show("shade", false);
  popup = "";
  last = performance.now();
  lag = 0;
  clear();
}
function home() {
  g = null;
  close();
  show("home", true);
  show("play", false);
  select(profile.team[0]);
}
function start() {
  if (heroes[chosen].need > profile.rep) {
    collection();
    return;
  }
  close();
  show("play", true);
  show("home", false);
  g = game(profile);
  fillHeads("team", profile.team, true);
  hud();
}
on("start", start);
function collection() {
  modal(
    "英雄档案",
    "AVENGERS　/　" + profile.rep + " REP",
    "<p>每击倒一只普通怪物获得 1 声望，精英 5 点，首领 18 点。通关另奖 35 点。解锁不消耗声望。</p>" +
      (imported ? "<p>已继承此浏览器中的旧版声望和编队。</p>" : "") +
      (!persistent ? "<p>浏览器禁止存储，进度只在当前页面有效。</p>" : ""),
    [
      ...heroes.map((h) => [
        h.name +
          "　·　" +
          (h.need > profile.rep
            ? "还差 " + (h.need - profile.rep) + " 声望"
            : "已解锁") +
          "<small>" +
          h.skill +
          "　" +
          h.desc +
          "</small>",
        () => {
          select(h.id);
          close();
        },
        "row" + (chosen === h.id ? " sel" : ""),
      ]),
      ["返回", close, "yellow"],
    ],
  );
}
on("rep", collection);
on("mode", () =>
  modal("选择挑战", "MISSIONS", "", [
    ...modes.map((n, i) => [
      n +
        "　·　最佳击倒 " +
        profile.best[i] +
        "<small>" +
        [
          "清空八波怪物，最后迎战裂隙领主。",
          "每三波出现精英，每八波迎战领主。",
          "坚持 90 秒。怪物更密集，争取最高击倒数。",
        ][i] +
        "</small>",
      () => {
        profile.mode = i;
        save();
        select(chosen);
        close();
      },
      "row" + (i === profile.mode ? " sel" : ""),
    ]),
    ["返回", close],
  ]),
);
on("stage", () =>
  modal("选择场景", "ARENAS", "<p>三种市集配色，摊位布局相同。</p>", [
    ...maps.map(([n], i) => [
      n,
      () => {
        profile.stage = i;
        save();
        select(chosen);
        close();
      },
      "row" + (i === profile.stage ? " sel" : ""),
    ]),
    ["返回", close],
  ]),
);
function help() {
  modal(
    "战斗手册",
    "HERO DROP　/　3D",
    `
 <p><b>移动就会打怪</b>　左手拖摇杆，进入射程自动攻击。蓝色晶体提供经验，红色补给包为小队回血。清场时自动吸取掉落物。</p>
 <p><b>普攻与重击</b>　连续普攻第三下触发专属招式。点金色按钮快速击退，按住 0.62 秒自动打出范围重击。重击可快速削掉怪物血条下的蓝条，破防后 2.6 秒内伤害提升 55%。</p>
 <p><b>闪避反击</b>　在攻击即将命中时闪避，接下来 3 秒可点按瞬发满蓄重击。</p>
 <p><b>小地图</b>　白点是自己，红点是怪物。四个方块代表补给台，北紫充能、东橙加速攻击、南绿回复并复起队员、西蓝护盾。踩中后 24 秒恢复。</p>
 <p><b>找准时机</b>　红圈和红线是敌人出招范围。点闪避可以短暂无敌。技能独立冷却，能量满 100% 可释放终极技。</p>
 <p><b>第三击</b>　钢铁侠打出三束脉冲，蜘蛛侠撒网，雷神引雷，绿巨人震地，美国队长弹射并获得短暂护盾。幻视可贯穿，绯红女巫牵引敌群，黑寡妇电击，黑豹横扫，鹰眼扇形齐射。</p>
 <p><b>三人合击</b>　点头像换人。在 6 秒内让三名英雄分别命中怪物，触发联盟合击。倒下的队员 24 秒后复起，全员倒下则结束。</p>
 <p><b>编队</b>　在首页依次点击第三、第二、第一位出战英雄。点声望查看解锁进度。</p>
 <p><b>键盘</b>　WASD 或方向键移动，空格闪避，E 重击，Q 技能，R 终极，1 / 2 / 3 换人，Esc 暂停。</p>`,
    [["明白了", g ? pause : close, "yellow"]],
  );
}
on("help", help);
function pause() {
  if (!g || g.result || g.choice) return;
  const stats = g.boosts
    .map((n, i) => (n ? powers[i][0] + " ×" + n : ""))
    .filter(Boolean);
  modal(
    "暂停战斗",
    modes[g.mode] + "　/　" + maps[g.stage][0],
    "<p>第 " +
      g.wave +
      " 波　·　击倒 " +
      g.kills +
      "　·　声望 +" +
      g.rep +
      "</p><p>" +
      hero(g).name +
      "　" +
      hero(g).desc +
      "</p><p>" +
      stats.join("　") +
      "</p>",
    [
      ["继续战斗", close, "yellow"],
      ["操作说明", help],
      ["重新挑战", start],
      ["返回基地", home],
    ],
    "pause",
  );
}
on("pause", pause);
function levelup() {
  modal(
    "选择一项强化",
    "LEVEL " + g.level + "　//　全队生效",
    "",
    g.choice.map((id, i) => {
      const [name, desc, ico] = powers[id];
      return [
        "<i>" +
          ico +
          "</i>" +
          name +
          "　" +
          (g.boosts[id] ? "Lv." + (g.boosts[id] + 1) : "") +
          "<small>" +
          desc +
          "</small>",
        () => {
          upgrade(g, id);
          close();
        },
        "row",
      ];
    }),
    "upgrade",
  );
}
function result() {
  const added = heroes
    .filter((h) => h.need > profile.rep - g.rep && h.need <= profile.rep)
    .map((h) => h.name);
  modal(
    g.result.title,
    g.result.win ? "VICTORY　/　CLEAR" : "MISSION REPORT",
    "<p><b>第 " +
      g.wave +
      " 波　·　击倒 " +
      g.kills +
      "　·　用时 " +
      Math.floor(g.time) +
      " 秒</b></p><p>最长连击 " +
      g.maxChain +
      "　破防 " +
      g.breaks +
      " 次</p><p>完美闪避 " +
      g.perfects +
      " 次" +
      "　联盟合击 " +
      g.joins +
      " 次</p><p>获得 ★ " +
      g.rep +
      "　累计声望 " +
      profile.rep +
      "</p>" +
      (added.length
        ? "<p><b>新英雄加入　" + added.join("、") + "</b></p>"
        : "") +
      (!persistent ? "<p>浏览器禁止保存，进度只在本页有效。</p>" : ""),
    [
      ["再战一局", start, "yellow"],
      ["返回基地", home],
    ],
    "result",
  );
}
function hud() {
  const a = current(g),
    h = hero(g);
  set(
    "wave",
    g.mode === 2
      ? "剩余 " + Math.max(0, Math.ceil(90 - g.time)) + " 秒"
      : "第 " + g.wave + (g.mode === 0 ? " / 8" : "") + " 波",
  );
  set(
    "kills",
    "击倒 " + g.kills + "　剩余 " + (g.remaining + g.monsters.length),
  );
  $("life").firstElementChild.style.width = (a.hp * 100) / a.max + "%";
  $("life").firstElementChild.style.background =
    a.hp < a.max * 0.31 ? "#ff5346" : "";
  $("life").lastElementChild.textContent =
    Math.ceil(a.hp) + " / " + Math.ceil(a.max);
  $("xp").firstElementChild.style.width =
    Math.min(100, (g.xp / g.need) * 100) + "%";
  set(
    "lv",
    "Lv." +
      g.level +
      "　★ " +
      profile.rep +
      (g.chain >= 3 ? "<br><b>" + g.chain + " 连击</b>" : ""),
  );
  show("bossbar", !!g.boss);
  if (g.boss)
    set(
      "bossbar",
      "裂隙领主　" +
        Math.ceil((g.boss.hp / g.boss.max) * 100) +
        '%<div><i style="width:' +
        (g.boss.hp / g.boss.max) * 100 +
        '%"></i></div>',
    );
  set("note", g.note ? g.notice : "");
  const heavy = $("heavy");
  heavy.classList.toggle("wait", !!g.smash);
  heavy.classList.toggle("perfect", !!g.focus);
  heavy.classList.toggle("hold", g.holding);
  heavy.style.setProperty(
    "--amount",
    Math.min(100, (g.power * 100) / 0.62) + "%",
  );
  set(
    "heavy",
    "<i>" +
      (g.smash
        ? g.smash.toFixed(1)
        : g.holding
          ? Math.round((g.power * 100) / 0.62) + "%"
          : g.focus
            ? "✦"
            : "✷") +
      "</i><span>" +
      (g.focus ? "反击" : g.holding ? "蓄力" : "重击") +
      "</span>",
  );
  const hint = g.focus
    ? "点反击 · 瞬发满蓄重击"
    : g.time < 4
      ? "左手走位 · 自动攻击 · 右手放技能"
      : g.time < 9
        ? "长按金色重击键 · 蓄满自动释放"
        : g.time < 13
          ? "捡蓝晶升级 · 红色补给回血"
          : g.time < 17
            ? "蓝条打空触发破防 · 伤害 +55%"
            : g.time < 21
              ? "小地图方块是补给台 · 踩上获得增益"
              : g.time < 26
                ? "点头像换人，6 秒三人命中触发合击"
                : g.comboCD
                  ? "合击冷却 " + Math.ceil(g.comboCD) + " 秒"
                  : g.hits.filter((o) => g.time - o.t < 6).length === 2
                    ? "切换第三人，触发合击！"
                    : g.boss
                      ? "避开红圈和冲撞红线"
                      : "";
  show("hint", !!hint);
  set("hint", hint);
  g.team.forEach((v, j) => {
    const el = $("pick" + j),
      label = el.querySelector("small");
    el.classList.toggle("active", g.index === j);
    el.classList.toggle("lock", !!v.down);
    el.querySelector("i").style.width = (v.hp / v.max) * 100 + "%";
    label.textContent = v.down
      ? Math.ceil(v.down) + " 秒"
      : g.index !== j && g.swap
        ? g.swap.toFixed(1) + "s"
        : "";
  });
  for (const [id, n, cd, icon] of [
    ["skill", h.skill, a.cool, "ϟ"],
    ["dash", "闪避", g.dodge, "»"],
    ["ult", "终极", 0, g.charge >= 100 ? "✦" : Math.floor(g.charge) + "%"],
  ]) {
    const el = $(id);
    el.classList.toggle("wait", !!cd);
    el.classList.toggle("ready", id === "ult" && g.charge >= 100);
    set(id, "<i>" + (cd ? cd.toFixed(1) : icon) + "</i><span>" + n + "</span>");
  }
}
function controls() {
  const held = (...k) => (k.some((n) => keys.has(n)) ? 1 : 0);
  return {
    x: stick.x + held("d", "arrowright") - held("a", "arrowleft"),
    z: stick.z + held("s", "arrowdown") - held("w", "arrowup"),
  };
}
function steer(e) {
  if (e.pointerId !== stick.id) return;
  const rect = $("stick").getBoundingClientRect(),
    r = rect.width * 0.35;
  let x = (e.clientX - rect.left - rect.width / 2) / r,
    z = (e.clientY - rect.top - rect.height / 2) / r;
  const len = Math.max(1, Math.hypot(x, z));
  stick.x = x / len;
  stick.z = z / len;
  $("stick").firstElementChild.style.transform =
    "translate(" + stick.x * r + "px," + stick.z * r + "px)";
}
$("stick").onpointerdown = (e) => {
  stick.id = e.pointerId;
  $("stick").setPointerCapture(e.pointerId);
  steer(e);
};
addEventListener("pointermove", steer);
for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
  addEventListener(name, (e) => {
    if (e.pointerId === stick.id) {
      stick.id = null;
      stick.x = stick.z = 0;
      $("stick").firstElementChild.style.transform = "";
    }
  });
const hold = $("heavy");
function pressHeavy(source) {
  if (g && !popup && pressedBy === null) {
    pressedBy = source;
    action(g, "press");
  }
}
function endHeavy(source, cancel = false) {
  if (pressedBy !== source) return;
  pressedBy = null;
  if (!g || popup) return;
  if (cancel) {
    g.holding = false;
    g.power = 0;
  } else action(g, "release");
}
hold.onpointerdown = (e) => {
  e.preventDefault();
  hold.setPointerCapture(e.pointerId);
  pressHeavy(e.pointerId);
};
hold.onpointerup = (e) => endHeavy(e.pointerId);
hold.onpointercancel = hold.onlostpointercapture = (e) =>
  endHeavy(e.pointerId, true);
hold.oncontextmenu = (e) => e.preventDefault();
for (const id of ["skill", "ult", "dash"])
  on(id, () => action(g, id, controls()));
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (e.repeat) return;
  if (k === "escape") {
    if (g && !popup) pause();
    else if (!["upgrade", "result"].includes(popup)) close();
    return;
  }
  if (popup) return;
  if (!g) {
    if (k === "enter") start();
    return;
  }
  if (k === " " || k.startsWith("arrow")) e.preventDefault();
  keys.add(k);
  if (k === "e") pressHeavy("key");
  if (["1", "2", "3"].includes(k)) swap(g, Number(k) - 1);
  if ([" ", "q", "r"].includes(k))
    action(g, { " ": "dash", q: "skill", r: "ult" }[k], controls());
});
addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  keys.delete(k);
  if (k === "e") endHeavy("key");
});
addEventListener("blur", () => {
  if (g && !popup) pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && g && !popup) pause();
});
addEventListener("resize", () => (redraw = true));
function frame(now) {
  const d = clamp((now - last) / 1000, 0, 0.14);
  last = now;
  if (!popup) time += d;
  if (g && !popup) {
    const freeze = Math.min(g.stop, d);
    g.stop -= freeze;
    lag += d - freeze;
    const input = controls();
    while (lag >= dt && !g.choice && !g.result) {
      step(g, input);
      lag -= dt;
      if (g.stop > 0) {
        lag = 0;
        break;
      }
    }
    if (g.dirty) {
      save();
      g.dirty = false;
    }
    for (const v of new Set(g.sounds))
      if (v !== "tap" || !g.sounds.includes("impact")) cue(v);
    g.sounds.length = 0;
    hud();
    if (g.result) result();
    else if (g.choice) levelup();
  }
  if (!popup || redraw) {
    draw(g, profile, chosen, g ? g.time : time);
    redraw = false;
  }
  requestAnimationFrame(frame);
}
home();
requestAnimationFrame(frame);
