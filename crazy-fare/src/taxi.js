import {
  T,
  $,
  group,
  box,
  stage,
  loop,
  text,
  ui,
  clamp,
  pi,
  clear,
  bake,
  shadow,
} from "./kit.js";
import { cab, beacon, town } from "./city.js";
import {
  people,
  points,
  names,
  fare,
  fleet,
  ramps,
  dist,
  guide,
  met,
  wrap,
} from "./taxiSim.js";
import { portrait } from "./rider.js";
const { scene, cam, ren, sun } = stage(true);
const { state, tools, save, act, pad, modal, close, release, held, audio } = ui(
  "cab.v3",
  { cash: 0, own: [0], car: 0, day: 1, book: [], count: 0, best: 0 },
  pause,
);
const root = group(scene),
  cull = town(root),
  layer = $("#layer"),
  player = group(scene),
  mark = beacon(scene);
const cars = Array.from({ length: 14 }, (_, i) =>
  cab(
    scene,
    i === 3 ? 0x008aff : [0xff684c, 0x6c5ecb, 0x5ad8b5, 0xe2dfff][i % 4],
    false,
  ),
);
const path = Array.from({ length: 23 }, () => {
  let b = group(scene);
  for (const s of [-1, 1])
    box(b, 0x26ffcb, s * 0.41, 0.091, 0, 0.33, 0.073, 1.3).rotation.y = s * 0.8;
  return bake(b);
});
const mirror = '<canvas width="300" height="140"';
let mode = "home",
  trip,
  g,
  car,
  job = 0,
  total,
  win,
  streak,
  from,
  picked = [],
  choices,
  route = [],
  aim = null,
  dtLeft = 0,
  flash = "",
  flashTime = 0,
  day,
  shift = 0;
const ortho = new T.OrthographicCamera(-20, 20, 40, -40, 0.1, 180);
const rank = () =>
  ["实习司机", "城市熟手", "五星司机", "金牌司机", "城市传奇"][
    Math.min(4, Math.floor(state.count / 3))
  ];
const title = (s) => '<span class="stamp">CRAZY FARE　//　' + s + "</span>";
const button = (id, txt) =>
  '<button class="primary" id="' + id + '">' + txt + "</button>";
function ride() {
  clear(player);
  car = cab(player, fleet[state.car][2], true, state.car);
}
function home() {
  $("aside").hidden = false;
  close();
  release();
  mode = "home";
  ride();
  tools(help);
  scene.fog = new T.Fog(0xffb991, 22, 106);
  sun.color.setHex(0xffd8ab);
  audio.tune(0);
  layer.className = "";
  layer.innerHTML =
    '<div class="street">' +
    rank() +
    "　$ " +
    state.cash +
    '</div><div class="tlogo">最后一辆<strong>出租车</strong><span>CRAZY FARE</span></div><div class="desk"><div class="row"><span class="stamp">SHIFT ' +
    String(state.day).padStart(2, "0") +
    "</span><span>今日 3 单　目标 $ " +
    goalMoney() +
    '</span></div><button id="start" class="primary">出车接单<b>❯❯</b></button><div class="row"><button id="garage">换辆车开</button><button id="book">乘客手册　' +
    state.book.length +
    "/12</button></div></div>";
  act("start", start);
  act("garage", garage);
  act("book", book);
}
function goalMoney() {
  return Math.min(390, 260 + 20 * (state.day - 1));
}
function help() {
  modal(
    title("ROAD TIPS") +
      "<h2>今天去哪儿？</h2><p>三单挑战营业目标。选好乘客后，右手按油门，左手拖圆盘指向想去的方向，车头自动转过去。松手保持朝向。</p><p>跟着绿色箭头，也可以走近路。驶入黄色圆圈后踩刹车停稳。刹车按住半秒可倒车。粉色是跳台，蓝点是侦探目标。</p><p>满足乘客的额外要求多赚小费。电脑用方向键或 WASD，空格鸣笛，Esc 暂停。</p>" +
      button("back", "明白了"),
    { back: close },
  );
}
function book() {
  modal(
    title("PASSENGERS") +
      "<h2>乘客手册</h2><p>已送达 " +
      state.book.length +
      " / 12 种乘客 · 累计完成 " +
      state.count +
      ' 单</p><div id="profile">' +
      people
        .map(
          ([name, task], i) =>
            "<div>" +
            mirror +
            ' id="r' +
            i +
            '"></canvas><br>' +
            (state.book.includes(i) ? "★ " : "") +
            name +
            "<br><small>" +
            task +
            "</small></div>",
        )
        .join("") +
      "</div>" +
      button("back", "返回"),
    { back: close },
  );
  people.forEach((_, i) => portrait($("#r" + i), i));
}
function garage() {
  let s = "",
    actions = { back: home };
  fleet.forEach(([name, cost, color, speed, turn], i) => {
    const own = state.own.includes(i);
    s +=
      '<button class="row car" id="car' +
      i +
      '"><span style="color:#' +
      color.toString(16).padStart(6, "0") +
      '">▰　' +
      name +
      "<br><small>极速 " +
      Math.round(speed * 3.6) +
      " · " +
      ["均衡", "灵活", "舒适减压", "极速"][i] +
      "</small></span><b>" +
      (state.car === i ? "出勤中" : own ? "选择" : "$ " + cost) +
      "</b></button>";
    actions["car" + i] = () => {
      if (!own) {
        if (cost > state.cash) {
          text("bal", "余额不足，先去接单");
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
    title("GARAGE") +
      '<h2>司机车库</h2><p id="bal">余额 $ ' +
      state.cash +
      " · 最佳营业额 $ " +
      state.best +
      "</p>" +
      s +
      button("back", "返回"),
    actions,
  );
}
function start() {
  job = 0;
  total = win = streak = from = 0;
  picked = [];
  day = state.day;
  offer();
}
function offer() {
  mode = "pick";
  release();
  $("aside").hidden = true;
  if (!job || job === 2)
    choices =
      job === 0
        ? [((day - 1) * 3 + shift) % 12, ((day - 1) * 3 + shift + 1) % 12]
        : [4, 5, 6, 9, 10, 11]
            .filter((i) => !picked.includes(i))
            .sort(() => Math.random() - 0.5)
            .slice(0, 2);
  else
    choices = Array.from({ length: 12 }, (_, i) => i)
      .filter((i) => !picked.includes(i) && !choices.includes(i))
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
  let cards = "",
    actions = { back: home };
  choices.forEach((id, k) => {
    let r = fare(id, job, day, state.car, from).g;
    cards +=
      '<button class="job" id="job' +
      k +
      '"><div class="row">' +
      mirror +
      ' id="pp' +
      k +
      '"></canvas><div><b>' +
      people[id][0] +
      "</b><span>→ " +
      names[r.to] +
      " · " +
      r.time +
      " 秒</span></div></div><small>小费要求　" +
      people[id][1] +
      "</small></button>";
    actions["job" + k] = () => {
      picked.push(id);
      begin(id);
    };
  });
  if (!job) {
    actions.swap = () => {
      shift = (shift + 2) % 12;
      offer();
    };
  }
  modal(
    title("ORDER 0" + (job + 1) + " / 03") +
      "<h2>" +
      (job === 2 ? "最后一单 · 额外 $40" : "哪位乘客上车？") +
      "</h2><p>营业额 $ " +
      total +
      " / " +
      goalMoney() +
      "　" +
      (job === 1 && day % 2 === 1
        ? "雨天 · 留意刹车距离"
        : "满足要求多赚小费") +
      "</p>" +
      cards +
      '<p>绿箭头指路，黄圈内刹停。左手指方向，右手控油门。</p><div class="row"><button id="back">结束出车</button>' +
      (!job ? '<button id="swap">换一批 ↻</button>' : "") +
      "</div>",
    actions,
  );
  choices.forEach((id, k) => portrait($("#pp" + k), id));
}
function begin(id) {
  close();
  release();
  $("aside").hidden = false;
  tools();
  mode = "go";
  dtLeft = 0;
  aim = null;
  flashTime = 0;
  trip = fare(id, job, day, state.car, from);
  g = trip.g;
  scene.fog = null;
  sun.color.setHex(g.rain ? 0xb2d3ff : job === 2 ? 0xffb6a1 : 0xffedd4);
  audio.tune(job);
  layer.innerHTML =
    (g.rain ? '<div id="rain"></div>' : "") +
    '<div id="fare"><div class="row">' +
    mirror +
    ' id="mirror"></canvas><div><div id="clock"></div><div id="mood"></div></div></div><div id="bubble"></div></div><div class="gps"><div id="dayOrder">第 ' +
    (job + 1) +
    " 单 / 3　 ·　 $ " +
    total +
    '</div><div id="where"></div><div id="task"></div></div><canvas id="map" width="228" height="228"></canvas><button id="call" hidden>顺路加 $60 ›</button><div class="toast" id="message"></div><div class="drive"><div id="stick"><div id="knob"></div></div><button id="brake">刹车</button><button id="gas">油门</button><button id="horn">鸣笛</button><div id="meter"></div></div>';
  pad("gas");
  pad("brake");
  pad("stick", (e) => {
    const b = $("#stick").getBoundingClientRect(),
      dx = e.clientX - b.left - b.width * 0.5,
      dy = e.clientY - b.top - b.height * 0.5;
    if (Math.hypot(dx, dy) < 4) {
      aim = null;
      return;
    }
    aim = Math.atan2(dx, -dy);
    if (Math.abs(wrap(aim - (Math.round(aim / (pi / 2)) * pi) / 2)) < 0.45)
      aim = (Math.round(aim / (pi / 2)) * pi) / 2;
  });
  act("horn", honk);
  act("call", () => {
    g.offer = 2;
    g.errand = 1;
    toast("加单 · 开往中心广场");
  });
  update();
  audio.tone(460, 0.24, "triangle", 0.19, 760);
}
function pause(auto) {
  if (mode === "paused" && !auto) {
    mode = "go";
    close();
    return;
  }
  if (mode !== "go") return;
  release();
  mode = "paused";
  modal(
    title("ON BREAK") +
      "<h2>靠边休息</h2><p>第 " +
      (job + 1) +
      " 单 · " +
      people[g.id][0] +
      " → " +
      names[g.to] +
      "<br>乘客希望 " +
      people[g.id][1] +
      "<br>营业额 $ " +
      total +
      " / " +
      goalMoney() +
      "</p><p>绿箭头指路，进入黄圈后按刹车停稳。长按可倒车。</p>" +
      button("resume", "继续驾驶") +
      '<button id="back">结束出车</button>',
    { resume: () => pause(), back: home },
  );
}
function finish() {
  mode = "result";
  release();
  const extra = g.ok ? (job === 2 ? 40 : 0) + streak * 12 : 0;
  const amount = g.ok ? g.pay + extra : 0;
  if (g.ok) {
    from = g.to;
    win++;
    if (!state.book.includes(g.id)) state.book.push(g.id);
  }
  streak = g.ok && g.mood >= 80 ? streak + 1 : 0;
  total += amount;
  state.cash += amount;
  state.count += g.ok ? 1 : 0;
  state.best = Math.max(total, state.best);
  job++;
  const target = goalMoney(),
    done = job === 3,
    passed = total >= target;
  if (done && passed) state.day++;
  save();
  audio.win(done ? passed : g.ok);
  const s = g.ok
    ? "满意度 " +
      Math.round(g.mood) +
      " · 小费 $ " +
      g.tip +
      (g.bonus ? " · 心愿达成" : "") +
      "<br>本单收入 $ " +
      amount +
      "（含奖励 $ " +
      extra +
      "）"
    : "本单收入 $ 0 · " + g.out;
  modal(
    title(done ? "SHIFT REPORT" : "RECEIPT") +
      "<h2>" +
      (done ? (passed ? "今日达标！" : "差一点达标") : g.out) +
      '</h2><div class="strip"></div><p>' +
      people[g.id][0] +
      " → " +
      names[g.to] +
      "<br>" +
      s +
      "</p><p>成功送达 " +
      win +
      " / 3 单<br>今日营业额 $ " +
      total +
      " / " +
      target +
      "</p>" +
      button("next", done ? (passed ? "开始下一天" : "重新出车") : "继续接单") +
      '<button id="back">返回首页</button>',
    { next: done ? start : offer, back: home },
  );
}
function honk() {
  if (mode !== "go") return;
  trip.horn();
  audio.tone(352, 0.26, "square", 0.065);
  audio.tone(443, 0.21, "sawtooth", 0.06);
}
addEventListener("keydown", (e) => {
  if (e.key === " " && !e.repeat) honk();
});
function toast(s) {
  flash = s;
  flashTime = 1.5;
}
function event(k) {
  if (k === "hit") {
    toast("碰撞！满意度下降");
    audio.tone(145, 0.29, "sawtooth", 0.11, 44);
  }
  if (k === "jump") {
    toast("腾空！");
    audio.tone(327, 0.51, "triangle", 0.2, 845);
  }
  if (k === "visit") {
    toast("打卡成功");
    audio.tone(800, 0.42, "sine", 0.16, 1190);
  }
}
function map() {
  let c = $("#map").getContext("2d");
  c.save();
  c.clearRect(0, 0, 228, 228);
  c.translate(114, 114);
  c.scale(0.83, 0.83);
  function dot(x, z, r, color) {
    c.beginPath();
    c.arc(x, z, r, 0, pi * 2);
    c.fillStyle = color;
    c.fill();
  }
  c.strokeStyle = "#575674";
  c.lineWidth = 8;
  for (let i = -120; i <= 120; i += 40) {
    c.beginPath();
    c.moveTo(-120, i);
    c.lineTo(120, i);
    c.moveTo(i, -120);
    c.lineTo(i, 120);
    c.stroke();
  }
  c.strokeStyle = "#44ffde";
  c.lineWidth = 4.5;
  c.beginPath();
  route.forEach(([x, z], i) => (i ? c.lineTo(x, z) : c.moveTo(x, z)));
  c.stroke();
  if ([5, 6].includes(g.id)) ramps.forEach(([x, z]) => dot(x, z, 5, "#ff4897"));
  if (g.id === 10) dot(g.traffic[3].x, g.traffic[3].z, 8, "#189eff");
  dot(...g.goal, 10, "#ffcf00");
  dot(...g.goal, 4, "#19142d");
  if (route.at(-1) !== g.goal) dot(...route.at(-1), 9, "#ff75b5");
  c.translate(g.x, g.z);
  c.rotate(g.yaw);
  c.beginPath();
  c.moveTo(0, -13);
  c.lineTo(-10, 10);
  c.lineTo(0, 6);
  c.lineTo(10, 10);
  c.closePath();
  c.fillStyle = "white";
  c.fill();
  c.restore();
}
function update() {
  route = guide(g);
  const m = route
    .slice(1)
    .reduce(
      (s, p, i) => s + Math.hypot(p[0] - route[i][0], p[1] - route[i][1]),
      0,
    );
  $("#layer").classList.toggle("collision", g.lock > 1.05);
  text(
    "where",
    (g.errand === 1
      ? "中心广场"
      : g.stops[g.visits]
        ? g.id === 7
          ? "公园"
          : "拍照点"
        : names[g.to]) +
      " · " +
      Math.round(m) +
      " m",
  );
  const progress = {
    5: g.jumps + " 次",
    6: g.air.toFixed(1) + " 秒",
    8: g.beats + "/3",
    9: g.visits + "/2",
    10: g.follow.toFixed(1) + " 秒",
    11: Math.floor(g.best) + " 秒",
  };
  text(
    "task",
    met(g)
      ? "★ " + people[g.id][1]
      : people[g.id][1] + " " + (progress[g.id] || ""),
  );
  text("meter", Math.round(Math.abs(g.v) * 3.6) + " km/h");
  text("brake", g.v < 0 ? "倒车" : "刹车");
  text("clock", Math.ceil(Math.max(g.time, 0)) + " s");
  text("mood", "好感 " + Math.round(g.mood));
  text(
    "bubble",
    g.talk > 0 ? g.speech : people[g.id][0] + "　→ " + names[g.to],
  );
  $("#clock").style.color = g.time < 9 ? "#ff675a" : "";
  $("#horn").style.background =
    g.id === 8 && Math.abs(g.t * g.tempo - Math.round(g.t * g.tempo)) < 0.24
      ? "#ffde24"
      : "";
  $("#call").hidden = g.offer !== 1;
  const near = dist(g, g.goal);
  const msg =
    near < 7.6
      ? "踩住刹车停稳！"
      : flashTime > 0
        ? flash
        : near < 20
          ? "前方黄圈 · 准备刹车"
          : g.t < 4
            ? "左手指方向 · 右手按油门"
            : g.id === 10
              ? "跟随蓝车 · 蓝点在小地图上"
              : g.rain
                ? "雨天 · 提前减速"
                : "";
  $("#message").hidden = !msg;
  text("message", msg);
  $("#knob").style.transform =
    held("stick") && aim != null
      ? "translate(" + Math.sin(aim) * 78 + "%," + -Math.cos(aim) * 78 + "%)"
      : "";
  portrait(
    $("#mirror"),
    g.id,
    g.mood,
    g.t,
    g.lock > 1 ? Math.sin(g.t * 40) : clamp(-g.lean * 0.36, -1, 1),
    g.height,
    g.talk > 0,
  );
  map();
}
function draw(t) {
  const menu = mode === "home" || (mode === "pick" && !job);
  const x = menu ? 0 : g.x,
    z = menu ? 3 : g.z;
  car.scale.setScalar(menu ? 1 : 1.24);
  cull({ x, z }, menu);
  player.position.set(x, menu ? 0 : g.height, z);
  player.rotation.y = menu ? pi + 0.08 : -g.yaw;
  car.rotation.z = menu ? 0 : clamp(-g.lean * 0.019, -0.08, 0.08);
  cars.forEach((o, i) => {
    o.visible = !menu;
    if (menu) return;
    const c = g.traffic[i];
    o.position.set(c.x, 0, c.z);
    o.rotation.y = c.axis ? (-pi / 2) * c.dir : c.dir > 0 ? pi : 0;
  });
  mark.visible = !menu;
  path.forEach((o) => (o.visible = false));
  if (menu) {
    let a = cam.aspect < 0.5 ? 0.5 / cam.aspect : 1;
    cam.fov = 49;
    cam.updateProjectionMatrix();
    cam.position.set(
      (6.36 + Math.sin(0.48 * t) * 0.48) * a,
      4.02 * a,
      3 + 10.19 * a,
    );
    cam.lookAt(0, 1.38, 3);
    ren.render(scene, cam);
  } else {
    mark.position.set(g.goal[0], 0, g.goal[1]);
    mark.scale.setScalar(0.97 + 0.035 * Math.sin(t * 5));
    let idx = 0;
    for (let i = 1; i < route.length; i++) {
      const [x0, z0] = route[i - 1],
        [x1, z1] = route[i],
        dx = x1 - x0,
        dz = z1 - z0,
        l = Math.hypot(dx, dz);
      for (
        let j = (i === 1 ? 4 : 1) + ((t * 4) % 3);
        j < l && idx < path.length;
        j += 3
      ) {
        const o = path[idx++];
        o.visible = true;
        o.position.set(x0 + (dx * j) / l, 0.012, z0 + (dz * j) / l);
        o.rotation.y = Math.atan2(-dx, -dz);
      }
    }
    const w = 19.65 + Math.abs(g.v) * 0.086,
      h = w / cam.aspect;
    Object.assign(ortho, { left: -w, right: w, top: h, bottom: -h });
    ortho.updateProjectionMatrix();
    ortho.position.set(x, 76, z + 59);
    ortho.lookAt(x, 0, z);
    ren.render(scene, ortho);
  }
}
home();
loop((dt, t) => {
  if (mode === "go") {
    dtLeft += dt;
    flashTime -= dt;
    const dx = +held("d", "arrowright") - held("a", "arrowleft");
    const input = {
      aim: held("stick") ? aim : null,
      turn: dx,
      gas: held("gas", "w", "arrowup"),
      brake: held("brake", "s", "arrowdown"),
    };
    while (dtLeft >= 1 / 90 && !g.out) {
      trip.tick(1 / 90, input, event);
      dtLeft -= 1 / 90;
    }
    update();
    if (g.out) finish();
  }
  if (mode === "home" || mode === "go") draw(t);
});
