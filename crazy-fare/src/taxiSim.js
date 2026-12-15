const clip = (v, a, b) => Math.max(a, Math.min(b, v)),
  pi = Math.PI;
export const cell = 40,
  edge = 120,
  lane = 8;
export const fleet = [
  ["阳光经典", 0, 0xffbf10, 18, 1],
  ["蜜桃迷你", 420, 0xf66b8e, 16, 1.42],
  ["薄荷礼宾", 820, 0x18e2be, 17, 0.86],
  ["紫电快车", 1450, 0x9765fc, 22, 1.1],
];
export const people = [
  [
    "迟到的社畜",
    "到站剩下 18 秒",
    "晚打卡一分钟，就扣一天！",
    "我的咖啡！",
    "快，趁电梯还没关！",
  ],
  [
    "晕车的奶奶",
    "急转不超过 2 次",
    "慢点拐，我带了汤。",
    "我的汤要洒啦！",
    "转弯悠着点！",
  ],
  [
    "瞌睡虫",
    "别按喇叭，别碰撞",
    "到了……再叫我……",
    "地震了？！",
    "呼噜……呼噜……",
  ],
  [
    "甜点师",
    "保护蛋糕，零碰撞",
    "奶油可不能塌。",
    "只剩一层了！",
    "蛋糕要滑走了！",
  ],
  [
    "赶婚礼的新郎",
    "剩下 12 秒，别碰撞",
    "戒指带了，新娘还在等！",
    "礼服！我的礼服！",
    "我说的赶，是稍微赶！",
  ],
  [
    "特技演员",
    "冲上粉色跳台飞一次",
    "找个跳台，让我飞！",
    "刺激过头了！",
    "再快点，别眨眼！",
  ],
  [
    "星际访客",
    "累计腾空 1.2 秒",
    "这里的重力太强了。",
    "地球人都这么开车吗？",
    "检测到重力异常。",
  ],
  [
    "遛狗达人",
    "先到公园打卡",
    "它一看到公园就会摇尾巴！",
    "汪汪汪！",
    "它把头伸出去了！",
  ],
  [
    "节奏歌手",
    "跟节拍按喇叭 3 次",
    "跟着亮灯，给我打拍子！",
    "这句唱跑调了！",
    "再来一段副歌！",
  ],
  [
    "旅行博主",
    "途经两座相机地标",
    "我想拍到全城最美的风景。",
    "镜头糊了！",
    "快看窗外！",
  ],
  [
    "侦探先生",
    "在蓝色车附近跟车 3 秒",
    "别跟丢那辆蓝车。",
    "我们暴露了！",
    "保持距离，别惊动它。",
  ],
  [
    "神秘富豪",
    "20 秒无碰撞，再按一次喇叭",
    "表演不错的话，车费翻倍。",
    "这算特别服务吗？",
    "我喜欢这条路！",
  ],
];
export const names = [
  "中央车站",
  "云朵机场",
  "港口码头",
  "向阳公园",
  "海风剧院",
  "金融大厦",
  "灯塔酒店",
  "环岛夜市",
  "星河商场",
  "彩虹街口",
  "椰林海滩",
  "婚礼礼堂",
];
export const points = [
  [0, 120],
  [120, -120],
  [-120, 120],
  [0, 0],
  [-80, -40],
  [40, -80],
  [120, 80],
  [-40, 80],
  [80, 0],
  [-40, -120],
  [-120, 40],
  [80, 120],
];
export const ramps = [
  [0, 60],
  [40, -20],
  [-80, 20],
  [80, 60],
  [0, -100],
  [-40, -60],
  [120, -60],
  [20, 0],
  [-60, 80],
  [-20, -80],
  [60, -120],
  [100, 40],
  [-100, 0],
  [-20, 120],
];
export const snap = (x) => Math.round(x / cell) * cell,
  delta = (x) => Math.abs(x - snap(x)),
  dist = (a, b) => Math.hypot(a.x - b[0], a.z - b[1]),
  wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function street(x, z) {
  return (
    Math.max(Math.abs(x), Math.abs(z)) <= edge + lane &&
    (delta(x) <= lane || delta(z) <= lane)
  );
}
export function fare(id, index = 0, day = 1, vehicle = 0, from = 0) {
  const pos = points[from],
    car = fleet[vehicle];
  const ends = points
    .map((p, i) => i)
    .filter(
      (i) =>
        Math.abs(points[i][0] - pos[0]) + Math.abs(points[i][1] - pos[1]) >=
          200 &&
        (id !== 7 || i !== 3),
    );
  const to = ends[(id * 7 + index * 3 + day - 1) % ends.length],
    goal = points[to],
    meters = Math.abs(goal[0] - pos[0]) + Math.abs(goal[1] - pos[1]);
  const startAngle =
    Math.abs(pos[1] - goal[1]) >= 40
      ? pos[1] > goal[1]
        ? 0
        : pi
      : pos[0] > goal[0]
        ? -pi / 2
        : pi / 2;
  const time =
    31 + Math.floor(meters / 10) + (id >= 5 ? 19 : 0) + (index === 2 ? 5 : 0);
  const traffic = Array.from({ length: 14 }, (_, i) => ({
    axis: i >= 7,
    dir: i % 2 ? 1 : -1,
    road: ((i % 7) - 3) * 40,
    p: ((37 * i + day * 51) % 248) - 124,
    speed: 5 + (i % 5),
    x: 0,
    z: 0,
  }));
  const g = {
    car,
    id,
    index,
    day,
    from,
    to,
    goal,
    meters,
    x: pos[0],
    z: pos[1],
    yaw: startAngle,
    lean: 0,
    v: 0,
    t: 0,
    time,
    limit: time,
    park: 0,
    mood: 75,
    hits: 0,
    sharp: 0,
    lock: 0,
    turnCd: 0,
    air: 0,
    jumps: 0,
    height: 0,
    flight: 0,
    horns: 0,
    beats: 0,
    lastBeat: -1,
    chain: 0,
    best: 0,
    follow: 0,
    proof: 0,
    visits: 0,
    out: "",
    speech: people[id][2],
    talk: 3.2,
    traffic,
    rain: index === 1 && day % 2 === 1,
    reverse: 0,
    offer: 0,
    errand: 0,
  };
  g.stops =
    id === 7
      ? [[0, 0]]
      : id === 9
        ? [
            [0, 40],
            [40, -40],
          ]
        : [];
  g.tempo = (116 + index * 3) / 60;
  locate();
  function locate() {
    for (let c of traffic) {
      c.x = c.axis ? c.p : c.road + c.dir * 3;
      c.z = c.axis ? c.road + c.dir * 3 : c.p;
    }
  }
  function say(s, t = 2) {
    g.speech = s;
    g.talk = t;
  }
  function horn() {
    if (g.out) return;
    g.horns++;
    if (id === 2) {
      g.mood -= 22;
      say("谁按的喇叭？！");
    } else if (id === 8) {
      const beat = Math.round(g.t * g.tempo);
      if (Math.abs(g.t * g.tempo - beat) < 0.24 && beat !== g.lastBeat) {
        g.beats++;
        g.lastBeat = beat;
        say("就是这个拍子！ " + g.beats + " / 3", 0.7);
      } else say("亮黄灯时按！", 0.55);
    } else if (id === 11 && g.best >= 20) {
      g.proof = 1;
      say("成交，赏你双倍！");
    } else
      say(["别吓我呀！", "借过，借过！", "前面让一让！"][g.horns % 3], 1.1);
  }
  function crash(notify) {
    if (g.lock > 0) return;
    g.lock = 1.3;
    g.hits++;
    g.chain = 0;
    g.mood -=
      ([2, 3, 4].includes(id) ? 27 : id === 5 ? 10 : 16) *
      (vehicle === 2 ? 0.72 : 1);
    g.v *= -0.19;
    say(people[id][3]);
    notify("hit");
  }
  function tick(dt, input, notify = () => {}) {
    if (g.out) return;
    g.t += dt;
    g.time -= dt;
    g.talk -= dt;
    g.lock -= dt;
    g.turnCd -= dt;
    g.chain += dt;
    g.best = Math.max(g.chain, g.best);
    const { aim, gas, brake, turn } = input;
    let w = aim != null ? wrap(aim - g.yaw) : 0;
    const rate = (g.rain ? 2.36 : 3.22) * car[4];
    const rot = aim != null ? clip(w, -rate * dt, rate * dt) : turn * dt * rate;
    if (Math.abs(rot) > 0.001 && Math.abs(g.v) > 11.2 && g.turnCd < 0) {
      g.turnCd = 1.3;
      g.sharp++;
      if ([1, 2, 3].includes(id)) g.mood -= id === 1 ? 10 : 5;
      if (g.talk <= 0) say(people[id][4]);
    }
    g.yaw = wrap(g.yaw + rot);
    g.lean = rot / dt;
    if (brake) {
      if (g.v > 0) {
        g.v = Math.max(0, g.v - (g.rain ? 21 : 27) * dt);
        g.reverse = 0;
      } else {
        g.reverse += dt;
        if (g.reverse > 0.48 && dist(g, g.goal) >= 7.6)
          g.v = Math.max(-6, g.v - 10 * dt);
      }
    } else {
      g.reverse = 0;
      if (gas) g.v = Math.min(car[3], g.v + 10 * dt);
      else g.v = Math.sign(g.v) * Math.max(0, Math.abs(g.v) - 6 * dt);
    }
    if (Math.abs(w) > 0.39 && g.v > 8) g.v -= dt * 18;
    const dx = Math.sin(g.yaw) * g.v * dt,
      dz = -Math.cos(g.yaw) * g.v * dt;
    if (street(g.x + dx, g.z + dz)) {
      g.x += dx;
      g.z += dz;
    } else {
      if (street(g.x + dx, g.z)) g.x += dx;
      if (street(g.x, g.z + dz)) g.z += dz;
      if (Math.abs(g.v) > 4) crash(notify);
      else g.v = 0;
    }
    if (!brake && aim == null && !turn && g.v > 0) {
      const axis = (Math.round(g.yaw / (pi / 2)) * pi) / 2;
      if (Math.abs(g.yaw - axis) < 0.18)
        g.yaw += wrap(axis - g.yaw) * Math.min(1, dt * 9);
    }
    if (g.talk < 0 && g.v > 15 && g.t % 9 < dt + 0.001) say(people[id][4]);
    if (
      g.flight <= 0 &&
      Math.abs(g.v) > 8 &&
      ramps.some((p) => dist(g, p) < 3.6)
    ) {
      g.flight = 0.76;
      g.jumps++;
      g.mood += id === 5 || id === 6 ? 16 : -4;
      say(id === 5 || id === 6 ? "芜湖！再飞一次！" : "我坐的是出租车啊！");
      notify("jump");
    }
    if (g.flight > 0) {
      g.flight = Math.max(0, g.flight - dt);
      g.height = Math.sin((pi * g.flight) / 0.76) * 2.7;
      g.air += dt;
    }
    for (let [i, c] of traffic.entries()) {
      c.p += dt * c.dir * c.speed;
      if (Math.abs(c.p) > 128) c.p = -Math.sign(c.p) * 128;
    }
    locate();
    for (const [i, c] of traffic.entries()) {
      let d = Math.hypot(c.x - g.x, c.z - g.z);
      if (g.height < 1 && d < 2.26 && g.t > 2 && dist(g, goal) > 7.6)
        crash(notify);
      if (id === 10 && i === 3 && d < 22 && d > 2.3 && Math.abs(g.v) > 2)
        g.follow += dt;
    }
    if (g.stops[g.visits] && dist(g, g.stops[g.visits]) < 9) {
      g.visits++;
      say(id === 7 ? "公园到了！汪！" : "拍到了！ " + g.visits + " / 2");
      g.mood += 10;
      notify("visit");
    }
    if (index === 1 && g.t >= 9 && !g.offer) {
      g.offer = 1;
      say("顺路去中心广场？加 $60", 3);
    }
    if (g.errand === 1 && dist(g, [0, 0]) < 9) {
      g.errand = 2;
      say("谢谢！额外加 $60");
      notify("visit");
    }
    if (g.offer === 1 && g.t > 18) g.offer = 2;
    if (g.t > 3 && Math.abs(g.v) < 0.1 && dist(g, goal) > 9)
      g.mood -= dt * 0.95;
    if (g.hits === 0 && g.v > 2) g.mood += dt * 0.48;
    g.mood = clip(g.mood, 0, 100);
    const inZone = dist(g, goal) < 7.6;
    g.park = inZone && Math.abs(g.v) < 0.45 ? g.park + dt : 0;
    if (g.mood <= 0 || g.time <= 0)
      g.out = g.mood <= 0 ? "乘客要求下车" : "订单超时";
    else if (g.park > 0.48) {
      g.out = "顺利送达";
      g.ok = true;
      g.bonus = met(g);
      g.mood = clip(g.mood + (g.bonus ? 12 : -13), 0, 100);
      g.tip =
        Math.floor(g.mood * 0.56) +
        (g.bonus ? 48 : 0) +
        (g.errand === 2 ? 60 : 0);
      g.pay =
        Math.max(20, 72 + Math.floor(g.time * 0.65) + g.tip - 6 * g.hits) *
        (id === 11 && g.bonus ? 2 : 1);
    }
  }
  return { g, tick, horn };
}
export function met(g) {
  return [
    g.time >= 18,
    g.sharp <= 2,
    !g.horns && !g.hits,
    !g.hits,
    g.time >= 12 && !g.hits,
    g.jumps > 0,
    g.air >= 1.2,
    g.visits >= 1,
    g.beats >= 3,
    g.visits >= 2,
    g.follow >= 3,
    g.proof,
  ][g.id];
}
export function guide(g) {
  let goal = g.errand === 1 ? [0, 0] : g.stops[g.visits] || g.goal;
  const vertical = delta(g.x) < delta(g.z);
  let x = snap(g.x),
    z = snap(g.z);
  if (vertical && Math.abs(g.z - z) > 4)
    z =
      goal[1] === z
        ? z
        : (goal[1] > g.z ? Math.ceil(g.z / 40) : Math.floor(g.z / 40)) * 40;
  if (!vertical && Math.abs(g.x - x) > 4)
    x =
      goal[0] === x
        ? x
        : (goal[0] > g.x ? Math.ceil(g.x / 40) : Math.floor(g.x / 40)) * 40;
  let path = [[g.x, g.z]];
  if (Math.abs(g.x - x) > 5 || Math.abs(g.z - z) > 5) path.push([x, z]);
  if ((vertical || Math.abs(Math.cos(g.yaw)) > 0.66) && goal[1] !== z)
    path.push([x, goal[1]]);
  else if (goal[0] !== x) path.push([goal[0], z]);
  path.push(goal);
  return path.filter(
    (p, i) =>
      i === path.length - 1 ||
      p[0] !== path[i + 1][0] ||
      p[1] !== path[i + 1][1],
  );
}
