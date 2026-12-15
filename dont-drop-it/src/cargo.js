import {
  T,
  $,
  group,
  clear,
  stage,
  loop,
  text,
  shadow,
  ui,
  clamp,
} from "./kit.js";
import { farm, pickup, parcel } from "./farm.js";
import {
  delivery,
  zones,
  orders,
  trucks,
  stepSize,
  types,
} from "./cargoSim.js";
const { cam, scene, ren } = stage();
const { tools, modal, close, act, pad, save, state, audio, held, release } = ui(
  "fruit.v2",
  { car: 0, own: [0], cash: 0, score: {}, last: 0 },
  pause,
);
let game,
  g,
  mode = "home",
  lag = 0,
  n = state.last,
  showRoad,
  toastTime = 0,
  preview = -1;
const bg = group(scene),
  body = group(scene),
  layer = $("#layer"),
  v = new T.Vector3(),
  target = new T.Vector3(),
  up = new T.Vector3(0, 1, 0);
function load() {
  game = delivery(n, state.car);
  g = game.g;
  if (preview !== n) {
    clear(bg);
    showRoad = farm(scene, bg, g.road);
    preview = n;
  }
  clear(body);
  pickup(body, state.car);
  for (const o of g.items) {
    o.mesh = parcel(body, o.k, o.r);
    o.shade = shadow(body, 0, 1.38, 0, o.r * 2.9, o.r * 2.9, 0.42);
  }
  audio.tune(n >> 1);
}
function home() {
  release();
  close();
  mode = "home";
  load();
  tools(help);
  layer.className = "";
  layer.innerHTML =
    '<div class="coin bubble"><i>$</i> ' +
    state.cash +
    '</div><div class="brand">我的货物<b>不能掉！</b><small>DON’T DROP IT!</small></div><div class="dock"><div class="tag">' +
    zones[n >> 1] +
    "　·　" +
    orders[n][0] +
    '</div><button class="primary" id="start">开始配送　▶</button><div class="row"><button id="orders">配送订单</button><button id="shop">我的车库</button></div></div>';
  act("start", start);
  act("orders", list);
  act("shop", shop);
}
function help() {
  modal(
    '<h2>稳稳送到家</h2><p>车会自己转弯。右手按油门，松手滑行，左手轻点刹车。看到坡道限速，提前收油。绿色长跳坡保持奖励区间可赚金币。</p><p>货物往车尾滚，轻点刹车。往前冲，轻点油门。危险时会短暂慢放，救回货物有奖励。</p><p>限时送达三成获一星，七成两星，完整送达三星。易碎品看完整度。方向键 ↑ ↓ 或 W S 控制油门和刹车。</p><button id="back" class="primary">知道了</button>',
    { back: close },
  );
}
function list() {
  let html = "",
    events = { back: close };
  orders.forEach(([name], i) => {
    html +=
      '<button id="l' +
      i +
      '" class="' +
      (i === n ? "active" : state.score[i] ? "done" : "") +
      '"><small>' +
      zones[i >> 1] +
      " · " +
      (i + 1) +
      "</small>" +
      name +
      "<small>" +
      ("★".repeat(state.score[i] || 0) || "未配送") +
      "</small></button>";
    events["l" + i] = () => {
      n = i;
      state.last = n;
      save();
      home();
    };
  });
  modal(
    '<h2>挑一张订单</h2><div class="list">' +
      html +
      '</div><button id="back">返回首页</button>',
    events,
  );
}
function shop() {
  let html = "",
    events = { back: home };
  trucks.forEach(([name, cost, color, speed, side], i) => {
    const own = state.own.includes(i);
    html +=
      '<button class="fleet" id="c' +
      i +
      '"><i style="background:#' +
      color.toString(16) +
      '"></i><b>' +
      name +
      "<small>极速 " +
      Math.round(speed * 64.8) +
      " km/h · 挡板 " +
      Math.round(side * 100) +
      "%</small></b>" +
      (state.car === i ? "使用中" : own ? "选用" : "$ " + cost) +
      "</button>";
    events["c" + i] = () => {
      if (!own) {
        if (state.cash < cost) {
          text("balance", "金币不足，先去送货吧");
          return;
        }
        state.cash -= cost;
        state.own.push(i);
      }
      state.car = i;
      save();
      home();
    };
  });
  modal(
    '<h2>我的车库</h2><p id="balance">金币 $ ' +
      state.cash +
      "</p>" +
      html +
      '<button id="back">返回首页</button>',
    events,
  );
}
function start() {
  release();
  close();
  mode = "go";
  lag = 0;
  toastTime = 0;
  state.last = n;
  save();
  load();
  tools();
  layer.innerHTML =
    '<div class="tracking row"><div class="bubble" id="time"></div><div class="bubble" id="load"></div></div><div class="route"><div class="row"><span>' +
    orders[n][0] +
    '</span><b id="dist"></b></div><div><div id="bar"></div></div></div><div id="advice" class="tag"></div><div id="toast" hidden class="bubble toast"></div><div class="drive"><button class="pedal" id="brake"><i></i>刹车</button><div class="bubble gauge"><b id="speed">0</b><small>km/h</small></div><button class="pedal" id="gas"><i></i>油门</button></div>';
  pad("gas");
  pad("brake");
  audio.tone(594, 0.35, "triangle", 0.19, 900);
  hud();
}
function pause(auto) {
  if (mode === "paused" && !auto) {
    mode = "go";
    close();
    return;
  }
  if (mode !== "go") return;
  mode = "paused";
  release();
  modal(
    '<h2>配送暂停</h2><p>坡前收油，轻点刹车，留意车尾。</p><button id="resume" class="primary">继续配送</button><div class="row"><button id="retry">重新装车</button><button id="back">返回首页</button></div>',
    { resume: () => pause(), retry: start, back: home },
  );
}
function finish() {
  mode = "end";
  release();
  audio.win(!!g.stars);
  if (g.stars) {
    state.score[n] = Math.max(state.score[n] || 0, g.stars);
    state.cash += g.pay;
    state.last = (n + 1) % orders.length;
    save();
  }
  const line = g.stars
    ? "送达 " +
      g.live +
      "/" +
      g.items.length +
      " 件 · 极限救货 " +
      g.save +
      " 次<br>飞跃奖金 $ " +
      g.bonus +
      " · 运费及奖励　$ " +
      g.pay
    : "坡前提前松油，控制在建议速度内。";
  modal(
    "<h2>" +
      g.out +
      '</h2><div class="stars">' +
      "★".repeat(g.stars) +
      "☆".repeat(3 - g.stars) +
      "</div><p>" +
      line +
      '</p><button id="next" class="primary">' +
      (g.stars ? "下一张订单" : "再试一次") +
      '</button><div class="row"><button id="retry">重新装车</button><button id="back">返回首页</button></div>',
    {
      next: () => {
        if (g.stars) n = (n + 1) % orders.length;
        start();
      },
      retry: start,
      back: () => {
        n = state.last;
        home();
      },
    },
  );
}
function notice(k, o) {
  const loss = k === "loss",
    risk = k === "danger";
  if (k === "jump") {
    text("toast", "平稳飞跃！　+$15");
    toastTime = 1.2;
    audio.tone(466, 0.33, "triangle", 0.21, 990);
    return;
  }
  if (loss) o.drop = { p: o.b.position.clone(), t: 0 };
  if (loss || risk || toastTime < 0.36) {
    text(
      "toast",
      loss
        ? types[o.k] + " 掉了！　−1 件"
        : risk
          ? "小心！轻点刹车稳住"
          : "极限救货！　+$20",
    );
    toastTime = 1.22;
  }
  audio.tone(
    loss ? 350 : 550,
    0.31,
    loss ? "triangle" : "sine",
    0.15,
    loss ? 71 : risk ? 390 : 990,
  );
}
function hud() {
  text("time", "◷ " + Math.ceil(Math.max(0, g.time)) + " s");
  text("load", "货物 " + g.live + "/" + g.items.length);
  text("dist", Math.max(0, Math.ceil(g.road.len - g.s)) + " m");
  $("#bar").style.width = (g.s / g.road.len) * 100 + "%";
  const damaged = g.items.some((o) => !o.lost && o.integrity < 100);
  if (damaged)
    text(
      "load",
      "完好 " +
        Math.round(
          g.items.reduce((x, o) => x + (o.lost ? 0 : o.integrity), 0) /
            g.items.length,
        ) +
        "%",
    );
  const b = g.road.bumps.find((b) => b.s + b.w > g.s),
    near = b && b.s - g.s < 43,
    fast = near && g.v > b.safe + 0.2;
  let tip = near
    ? b.name +
      "　" +
      (b.s > g.s ? Math.ceil(b.s - g.s) + " m · " : "") +
      (b.name === "长跳坡" ? "奖励 27~" : "建议 ") +
      Math.round(b.safe * 3.6) +
      " km/h"
    : g.s < 8
      ? "按住右侧油门出发"
      : !b
        ? "前方终点！可以加速"
        : "平路 · 可以加速";
  if (g.fall > 0.1) tip = "弯道侧倾！快减速";
  else if (g.slow > 0) tip = "危险！稳住货物";
  text("advice", tip);
  $("#advice").style.background = fast ? "#ff9361" : "#fff9cc";
  text("speed", Math.round(g.v * 3.6));
  $("#toast").hidden = toastTime <= 0;
  layer.classList.toggle("alarm", g.slow > 0 || g.fall > 0.1);
  audio.tune(
    g.road.zone,
    g.time < 12 || (g.live === 1 && g.items.length > 1) || g.slow > 0,
  );
}
function render(dt, t) {
  const menu = mode === "home",
    r = g.road,
    s = g.s,
    yaw = r.yaw(s),
    pitch = r.pitch(s);
  body.position.set(r.x(s), (r.y(s - 1.5) + r.y(s + 1.5)) * 0.5, -s);
  body.position.y += g.lift;
  body.rotation.set(pitch, yaw, g.tilt, "YXZ");
  for (let o of g.items) {
    const p = o.b.position,
      m = o.mesh;
    m.position.set(p.x, p.y + 1.36, p.z);
    m.quaternion.copy(o.b.quaternion);
    o.shade.position.x = p.x;
    o.shade.position.z = p.z;
    o.shade.visible = !o.lost;
    if (o.drop) {
      o.drop.t += dt;
      const d = o.drop.t;
      m.position.x += Math.sign(p.x) * d * 3;
      m.position.z += d * 10;
      m.position.y += d * (1 - 10 * d);
      m.visible = d < 0.7;
    }
    if (o.k === 4)
      m.scale.y = 1 + 0.18 * Math.sin(t * 7 + p.x) * clamp(g.v / 10, 0, 1);
  }
  let f = Math.max(1, 0.52 / cam.aspect);
  const angle = menu
    ? yaw + 0.84 + Math.sin(t * 0.42) * 0.09
    : r.yaw(s + 1) + 0.29;
  const d = (menu ? 13.75 : g.slow > 0 ? 10.65 : 11.65) * f;
  v.set(Math.sin(angle) * d, (menu ? 8.25 : 7.55) * f, Math.cos(angle) * d).add(
    body.position,
  );
  v.z -= (menu ? 0.98 : 0.15) * Math.cos(yaw);
  v.x -= (menu ? 0.98 : 0.15) * Math.sin(yaw);
  target.set(body.position.x, 1.5 + body.position.y, -s - (menu ? 0.93 : 1.78));
  if (g.fall > 0) body.rotation.z += Math.sign(g.tilt) * g.fall * 0.4;
  if (menu) target.x -= 0.93 * Math.sin(yaw);
  if (!menu) {
    target.x = r.x(s + 1.78);
    target.y += pitch * 1.15 - g.lift * 0.77;
  }
  cam.position.copy(v);
  cam.lookAt(target);
  showRoad(s);
  ren.render(scene, cam);
}
home();
loop((dt, t) => {
  if (mode === "go") {
    const gas = held("gas", "arrowup", "w", " "),
      brake = held("brake", "arrowdown", "s");
    toastTime -= dt;
    lag += dt * (g.slow > 0 ? 0.46 : 1);
    while (lag >= stepSize && !g.out) {
      game.tick(gas, brake, notice);
      lag -= stepSize;
    }
    hud();
    if (g.out) finish();
  }
  if (mode === "go" || mode === "home") render(dt, t);
});
