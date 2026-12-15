import { buildPath, slope } from "./path.js";
export const courses = [
  {
    title: "风车群岛",
    en: "WIND ATOLL",
    count: 30,
    gap: 159,
    top: "#006ce1",
    haze: "#b5f2ff",
    mist: "#e9fbff",
    rock: 0x465992,
    cap: 0x72ce70,
    base: 0x008ec6,
    bpm: 138,
  },
  {
    title: "赤霞峡湾",
    en: "EMBER MESA",
    count: 34,
    gap: 151,
    top: "#7e46c1",
    haze: "#ff9978",
    mist: "#ffdc91",
    rock: 0x873a55,
    cap: 0xff9d50,
    base: 0xdf6c5e,
    bpm: 148,
  },
  {
    title: "极光冰脊",
    en: "POLAR RIFT",
    count: 38,
    gap: 148,
    top: "#132668",
    haze: "#29b5c6",
    mist: "#d0f4ff",
    rock: 0x3466a8,
    cap: 0xe6ffff,
    base: 0x318aac,
    bpm: 156,
  },
  {
    title: "星夜空港",
    en: "NOVA PORT",
    count: 44,
    gap: 144,
    top: "#0e0e43",
    haze: "#6949bb",
    mist: "#ed8ec8",
    rock: 0x262454,
    cap: 0x6844b7,
    base: 0x282752,
    bpm: 164,
  },
  {
    title: "樱岚云寺",
    en: "BLOOM SUMMIT",
    count: 34,
    gap: 167,
    top: "#2678ec",
    haze: "#ffbfdc",
    mist: "#fff1c6",
    rock: 0x455294,
    cap: 0x7cce9b,
    base: 0xcb84ad,
    bpm: 144,
  },
  {
    title: "熔岩裂谷",
    en: "MAGMA FALLS",
    count: 42,
    gap: 151,
    top: "#3e164f",
    haze: "#ff5a27",
    mist: "#ffa151",
    rock: 0x492546,
    cap: 0xff671d,
    base: 0xff3711,
    bpm: 162,
  },
  {
    title: "蓝湾跨海桥",
    en: "TIDAL RUN",
    count: 38,
    gap: 162,
    top: "#075cc8",
    haze: "#55deff",
    mist: "#e8ffff",
    rock: 0x0e7091,
    cap: 0x32d2c3,
    base: 0x009aa2,
    bpm: 152,
  },
  {
    title: "星环轨道站",
    en: "ORBIT NINE",
    count: 46,
    gap: 148,
    top: "#060523",
    haze: "#342580",
    mist: "#7186ed",
    rock: 0x303762,
    cap: 0x97a1c9,
    base: 0x0a1032,
    bpm: 168,
  },
];
export const clamp = (n, l, r) => Math.min(r, Math.max(l, n));
export const mix = (a, b, t) => a + (b - a) * t;
export const DT = 1 / 60,
  limits = [23, 18];
export const random = (n) => () =>
  (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 2 ** 32;
export const modes = ["空域争霸", "风暴突围", "逐风滑翔"];
const difficulty = [0, 1, 2, 3, 0, 2, 1, 3];
// Each row is a hand-flown figure. Consecutive figures are mirrored and flipped
// by the seeded generator, then constrained to keep the next gate reachable.
// Local terrain favours slalom, steep dives, rolling arcs or opposing bends.
const favourites = [
  [0, 1],
  [3, 4],
  [2, 3],
  [1, 4],
  [0, 2],
  [2, 4],
  [1, 3],
  [2, 0],
];
const localGates = [
  "fork",
  "under",
  "drift",
  "knife",
  "fork",
  "over",
  "under",
  "drift",
];
const figures = [
  [
    [-8, 4],
    [-15, 10],
    [-10, 13],
    [5, 8],
    [14, 0],
    [12, -9],
    [2, -12],
    [-8, -4],
  ],
  [
    [-12, 0],
    [0, 7],
    [13, -2],
    [3, -10],
    [-12, 0],
    [0, 10],
    [13, -2],
    [0, -7],
  ],
  [
    [1, 11],
    [5, 14],
    [13, 5],
    [9, -7],
    [0, -14],
    [-11, -9],
    [-15, 4],
    [-3, 10],
  ],
  [
    [-7, -9],
    [4, -13],
    [14, -10],
    [9, -1],
    [3, 12],
    [-10, 9],
    [-15, -2],
    [0, -6],
  ],
  [
    [0, 10],
    [-12, 2],
    [-15, -9],
    [0, -12],
    [12, -4],
    [14, 9],
    [0, 12],
    [-12, 4],
  ],
];
export function route(id, seed = 0, rule = 0) {
  const c = courses[id],
    level = difficulty[id],
    glide = rule === 2;
  const rand = random(((seed + 31) * 17431 + id * 5377) >>> 0),
    gates = [];
  const phase = rand() * 6,
    bend = 1 + rand() * 0.17,
    lift = rand() * 5;
  const count = 29 + c.count + (seed ? Math.floor(rand() * 5) - 2 : 0);
  let s = 0,
    pattern = -1,
    side = 1,
    flip = 1,
    wx = 0,
    oldX = 0,
    oldY = 0,
    types = [];
  for (let i = 0; i < count; i++) {
    const index = i % 8,
      section = Math.floor(i / 8);
    if (index === 0) {
      const pick =
        rand() < 0.56
          ? favourites[id][Number(rand() < 0.5)]
          : Math.floor(rand() * figures.length);
      pattern =
        pick === pattern
          ? (pick + 1 + Math.floor(rand() * (figures.length - 1))) %
            figures.length
          : pick;
      side = rand() > 0.5 ? 1 : -1;
      flip = rand() > 0.5 ? 1 : -1;
      wx = (rand() > 0.5 ? 1 : -1) * (3.6 + level * 0.55 + rand() * 1.2);

      const initial = section === 0;
      const beam = rand() < 0.5 ? "under" : "over";
      const special = [beam, "drift", "knife", localGates[id]];
      types = [
        initial
          ? "item"
          : id === 6
            ? beam
            : id === 7
              ? "drift"
              : special[Math.floor(rand() * 4)],
        initial ? "hoop" : "item",
        initial ? "drift" : rand() > 0.5 ? "drift" : "knife",
        "fork",
        "item",
        glide ? "thermal" : initial ? "knife" : special[Math.floor(rand() * 4)],
        "repair",
        "check",
      ];
    }
    const first = i < 2,
      last = i === count - 1,
      type = last ? "finish" : types[index];
    const [fx, fy] = figures[pattern][index];
    let x = clamp(
      Math.round(fx * side * (0.9 + level * 0.055) + (rand() - 0.5) * 4),
      -17,
      17,
    );
    let y = clamp(Math.round(fy * flip * (0.82 + level * 0.045)), -13, 13);
    if (i === 0 || last) x = y = 0;
    if (i === 1) {
      x = side * 8;
      y = 4;
    }
    if (type === "under") y = -10;
    if (type === "over") y = 10;
    if (type === "fork") {
      y = 10;
      x = side * 8;
    }
    if (type === "drift") {
      x = clamp(x, -12, 12);
      y = clamp(y, -10, 10);
    }
    const edge = type === "knife";
    const rx =
      type === "check"
        ? 14
        : type === "item" || type === "repair"
          ? 11
          : last
            ? 12
            : edge
              ? 7.5 - 0.24 * level
              : first
                ? 9.6
                : 10 - 0.42 * level;
    const opts = [
      { x, y, rx, ry: edge ? 10 : rx, type, anchorX: x, anchorY: y },
    ];
    if (type === "fork")
      opts.push({ x: -x, y: -9, rx: 6, ry: 6, type: "fast" });
    const span = Math.max(Math.abs(x - oldX), Math.abs(y - oldY));
    s +=
      i === 0
        ? 151
        : Math.max(
            Math.round(c.gap + rand() * 42 - 21),
            Math.round(76 + span * 3.7),
            edge ? 173 : 0,
          );
    const wind = section > 0 && index <= 2 ? wx : 0;
    gates.push({
      s,
      opts,
      i,
      wind,
      section,
      pattern,
      phase: rand() * 6.28,
      dir: side,
    });
    oldX = x;
    oldY = y;
  }

  const fronts = ["雷云", "强横风", "顺风带", "乱流", "冰雹"];
  const weather = [];
  for (let k = 0; k < (rule === 1 ? 7 : 3); k++) {
    const start = 830 + (k * (s - 1400)) / (rule === 1 ? 7 : 3) + rand() * 260;
    weather.push({
      start,
      end: start + (rule === 1 ? 730 : 550),
      name: fronts[(k + Math.floor(rand() * 4)) % 5],
    });
  }
  const r = {
    ...c,
    id,
    seed,
    rule,
    glide,
    length: s,
    count,
    gates,
    level,
    phase,
    bend,
    lift,
    weather,
  };
  buildPath(r);
  return r;
}
export function moving(gate, t) {
  const o = gate.opts[0];
  if (o.type === "drift") {
    o.x = o.anchorX + 6.3 * Math.sin(t * 1.65 + gate.phase);
    o.y = o.anchorY + 3.6 * Math.cos(t * 1.65 + gate.phase);
  }
  return o;
}
export const pilots = [
  "你",
  "疾风",
  "赤隼",
  "浮光",
  "夜航",
  "晴岚",
  "追电",
  "北辰",
];
export const items = [
  ["龙卷气流", "掀起附近对手，打乱飞行高度", "↟"],
  ["积雨云", "在身后留下短暂遮挡视线的云团", "☁"],
  ["逆向气流", "让前方对手减速", "≋"],
  ["乱流翻转", "使附近对手短暂失衡", "↻"],
  ["寒冷气团", "减慢前方对手的转向", "❄"],
  ["彩虹气流", "留下所有人都能利用的高速通道", "»"],
  ["上升热流", "抬高机头并恢复动力", "↑"],
  ["稳定气泡", "持续五秒免受碰撞和气象干扰", "◇"],
  ["真空领域", "四秒内降低阻力并加速", "∞"],
  ["空间折跃", "向前跳跃至下一门前，最多 115 米", "✧"],
];
const starts = [
  [0, 0, 0],
  [-9, 3, 24],
  [8, -2, 17],
  [0, 5, 44],
  [14, 6, 52],
  [-14, -5, 51],
  [5, 9, 68],
  [-5, 0, 76],
];
function pilot(id) {
  const [x, y, s] = starts[id];
  return {
    id,
    s,
    x,
    y,
    tx: x,
    ty: y,
    vx: 0,
    vy: 0,
    bank: 0,
    i: 0,
    speed: 63,
    energy: 100,
    hp: 100,
    damage: [0, 0, 0, 0],
    item: -1,
    itemAge: 0,
    roll: 0,
    cool: 0,
    heat: 0,
    slow: 0,
    wind: 0,
    shield: 0,
    freeze: 0,
    fog: 0,
    spin: 0,
    inv: 0,
    push: 0,
    lift: 0,
    down: 0,
    combo: 0,
    hits: 0,
    passes: 0,
    bumps: 0,
    stunts: 0,
    perfect: 0,
    burst: 0,
    wake: 0,
    wakeId: -1,
    drafts: 0,
    best: 0,
    rank: 8 - id,
    finish: 0,
    boosting: false,
    trail: [],
    penalties: 0,
    weather: "",
    weatherTime: 0,
    spent: false,
    aiGate: -1,
    surge: 0,
    graze: 0,
    link: 0,
    chain: 0,
    bestChain: 0,
    used: 0,
    drop: 0,
  };
}
export function createRace(id = 0, seed = 0, rule = 0, hard = 1) {
  const r = route(id, seed, rule),
    planes = pilots.map((_, i) => pilot(i));
  return {
    r,
    planes,
    p: planes[0],
    hard,
    elapsed: 0,
    finished: false,
    rng: random(25743 + seed + id * 2357 + rule * 321),
    zones: [],
    ticks: 0,
    order: planes.slice().reverse(),
    events: [],
  };
}
export function nearest(p, r) {
  const [a, b] = r.gates[p.i]?.opts || [];
  if (b && Math.hypot(p.x - b.x, p.y - b.y) < Math.hypot(p.x - a.x, p.y - a.y))
    return b;
  return a;
}
function tell(g, p, msg, kind = "gate", priority = 1) {
  if (p.id === 0) g.events.push({ msg, kind, priority });
}
function wear(p, n, part) {
  if (p.shield > 0 || p.inv > 0 || p.down > 0) return;
  p.hp = Math.max(0, p.hp - n);
  p.damage[part] += n;
  if (p.hp === 0) p.down = 3;
}
function recover(p, n) {
  const k = 1 - Math.min(n, 100 - p.hp) / Math.max(1, 100 - p.hp);
  p.damage = p.damage.map((v) => v * k);
  p.hp = Math.min(100, p.hp + n);
}
function pickup(g, p) {
  const pool =
    p.rank >= 6
      ? [5, 6, 7, 8, 9, 8, 9, 2, 3, 0, 4]
      : p.rank <= 2
        ? [0, 1, 1, 3, 5, 6, 7, 7, 8]
        : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  p.item = pool[Math.floor(g.rng() * pool.length)];
  p.itemAge = 0;
  tell(g, p, "获得 " + items[p.item][0] + " · 点击释放", "rush", 3);
}
export function release(g, p) {
  const i = p.item;
  if (i === -1 || p.down || p.finish) return;
  p.item = -1;
  p.used++;
  let num = 0;
  if ([0, 2, 3, 4].includes(i)) {
    for (const b of g.planes) {
      if (b === p || b.finish || b.down || b.shield || b.inv) continue;
      const d = b.s - p.s;
      if (i === 0 || i === 3 ? Math.abs(d) > 90 : d < 0 || d > 215) continue;
      if (i === 0) b.lift += 62;
      if (i === 2) b.slow = Math.max(1.65, b.slow);
      if (i === 3) {
        b.spin = 0.85;
        b.push = b.x < p.x ? -34 : 34;
      }
      if (i === 4) b.freeze = 2.8;
      num++;
      tell(g, b, pilots[p.id] + " · " + items[i][0], "miss", 4);
    }
    g.zones.push({ s: p.s, x: p.x, y: p.y, i, life: 0.65, owner: p.id });
  }
  if (i === 1 || i === 5)
    g.zones.push({ s: p.s, x: p.x, y: p.y, i, life: 4, owner: p.id });
  if (i === 5) p.heat = 2.8;
  if (i === 6) {
    p.ty = 16;
    p.lift += 40;
    p.energy = Math.min(100, p.energy + 40);
  }
  if (i === 7) p.shield = 5;
  if (i === 8) p.surge = 4;
  if (i === 9) {
    const gap = g.r.gates[p.i].s - p.s;
    p.s += clamp(gap - 9, 0, 115);
    p.inv = 0.75;
    p.heat = 1.25;
  }
  tell(
    g,
    p,
    items[i][0] +
      (num
        ? " · 影响 " + num + " 架"
        : [0, 2, 3, 4].includes(i)
          ? " · 超出范围"
          : ""),
    "rush",
    4,
  );
}
function bot(g, p, gate) {
  const a = gate.opts[0],
    id = p.id;
  if (p.aiGate !== p.i) {
    p.aiGate = p.i;
    p.aim = gate.opts.length > 1 && g.rng() < (id === 6 ? 0.96 : 0.45) ? 1 : 0;
    const miss = g.rng() < (g.hard === 0 ? 0.24 : g.hard === 1 ? 0.15 : 0.075);
    p.ox = (g.rng() - 0.5) * (miss ? 33 : 12);
    p.oy = (g.rng() - 0.5) * (miss ? 31 : 10);
    p.tryRoll = g.rng() < 0.66;
  }
  const o = gate.opts[p.aim],
    t = g.elapsed;
  p.tx = o.x + p.ox - p.wind * 0.74 + Math.cos(t * 2 + id) * 1.7;
  p.ty = o.y + p.oy + Math.sin(t * 2.6 + id) * 1.6;
  if (id === 2 && Math.abs(g.p.s - p.s) < 18 && gate.s - p.s > 90) {
    p.tx = g.p.x;
    p.ty = g.p.y;
  }
  if (id === 4 && p.rank === 1) p.tx += Math.sin(t * 3) * 3;
  if (id === 3) p.ox *= 0.992;
  if (id === 5 && o.type === "item") p.oy *= 0.97;
  if (id === 1 && gate.s - p.s > 90) p.ty += 4;
  if (p.item !== -1 && p.itemAge > (id === 5 ? 1 : 1.8) + id * 0.26)
    release(g, p);
  const late = g.r.length - p.s < 680;
  return {
    roll: p.tryRoll && a.type === "knife" && gate.s - p.s < p.speed * 0.53,
    boost:
      (late || Math.sin(t * 1.1 + id) > 0.26 || p.rank >= 6) &&
      (!g.r.glide || o.type !== "thermal"),
    brake: false,
  };
}
function trick(g, p, label) {
  p.stunts++;
  p.chain = p.link > 0 ? p.chain + 1 : 1;
  p.link = 4.3;
  p.bestChain = Math.max(p.chain, p.bestChain);
  if (p.chain % 3 === 0) {
    p.surge = Math.max(2.65, p.surge);
    p.energy = Math.min(100, p.energy + 12);
    tell(g, p, "特技 ×" + p.chain + " · 超频飞行", "rush", 4);
  } else tell(g, p, label + (p.chain > 1 ? " ×" + p.chain : ""), "rush", 2);
}
function cross(g, p, gate) {
  const a = nearest(p, g.r),
    t = a.type;
  const r = Math.hypot((p.x - a.x) / a.rx, (p.y - a.y) / a.ry);
  const beam =
    t === "over" ? p.y < 1 && p.y > -10 : t === "under" && p.y > -1 && p.y < 10;
  p.i++;
  if (beam && !p.shield && !p.inv) {
    wear(p, 17, 3);
    p.slow = 1.4;
    p.spin = 0.85;
    tell(g, p, "碰到横梁 · 引擎磨损", "miss", 4);
  }
  if (r > 1 || (t === "thermal" && p.boosting)) {
    p.combo = 0;
    if (t === "check") {
      p.penalties++;
      p.slow = 2.4;
      p.speed *= 0.66;
      tell(g, p, "错过检查门 · 限速 2.4 秒", "miss", 4);
    } else if (t === "thermal" && r <= 1)
      tell(g, p, "借风时请松开加速", "miss", 2);
    return;
  }
  p.hits++;
  p.combo++;
  if (r < 0.45) p.perfect++;
  const stunt = p.roll > 0;
  if (stunt) {
    const inverted = Math.cos(p.bank) < -0.66;
    trick(g, p, inverted ? "倒飞穿环" : "翻滚穿环");
    p.heat = Math.max(p.heat, inverted ? 2.35 : 1.65);
  } else if (t === "knife" && p.combo >= 2) trick(g, p, "狭缝连穿");
  p.energy = Math.min(100, p.energy + (g.r.glide ? 1.6 : r < 0.45 ? 11 : 7));
  p.heat = Math.max(
    p.heat,
    t === "fast" ? 2.1 : p.combo % 4 === 0 ? 1.5 : r < 0.45 ? 0.8 : 0.43,
  );
  let msg = stunt
    ? "翻滚穿环 · 特技冲刺"
    : t === "fast"
      ? "低空捷径 · 冲刺"
      : t === "check"
        ? "检查门通过"
        : p.combo % 4 === 0
          ? "连穿 " + p.combo + " 环 · 冲刺"
          : r < 0.45
            ? "完美穿心"
            : "穿环成功";
  if (t === "item" && p.item === -1) {
    pickup(g, p);
    return;
  }
  if (t === "repair") {
    const n = Math.min(25, 100 - p.hp);
    recover(p, 25);
    msg = n ? "修复云 · 耐久 +" + n : "机体完好 · 穿云加速";
  }
  if (t === "thermal") {
    p.energy = Math.min(100, p.energy + 32);
    msg = "上升气流 · 动力回充";
  }
  if (t === "fork") {
    p.energy = Math.min(100, p.energy + 14);
    msg = "高空补能";
  }
  if (!stunt) tell(g, p, msg, t === "fast" ? "rush" : "gate", 1);
}
function wake(g, p) {
  let best = 99,
    id = -1;
  for (const b of g.planes) {
    const d = b.s - p.s;
    if (b === p || b.down || b.finish || d < 8 || d > 85 || d >= best) continue;
    const target = b.trail.find((v) => v.s <= p.s) || b.trail.at(-1) || b;
    if (Math.hypot(p.x - target.x, p.y - target.y) < 8) {
      best = d;
      id = b.id;
    }
  }
  p.wakeId = id;
  p.wake = clamp(p.wake + (id < 0 ? -2 : 1) * DT, 0, 1.5);
  if (p.wake >= 1.5) {
    p.wake = 0;
    p.heat = 2.15;
    p.energy = Math.min(100, p.energy + 12);
    p.drafts++;
    tell(g, p, "尾流超车 · 脱离加速", "rush", 3);
  }
}
function advance(g, p, input) {
  const dt = DT,
    t = g.elapsed,
    r = g.r;
  if (p.finish) return;
  if (p.down) {
    p.down = Math.max(0, p.down - dt);
    if (!p.down) {
      recover(p, 100);
      p.inv = 4;
      p.x = p.y = p.tx = p.ty = p.push = p.lift = 0;
      p.energy = 80;
      p.speed = 72;
      p.spin = p.slow = 0;
      tell(g, p, "重新入场 · 保护 4 秒", "rush", 5);
    }
    return;
  }
  for (const k of [
    "cool",
    "heat",
    "slow",
    "shield",
    "inv",
    "spin",
    "freeze",
    "fog",
    "roll",
    "surge",
    "graze",
    "burst",
    "link",
  ])
    p[k] = Math.max(0, p[k] - dt);
  p.itemAge += dt;
  const gate = r.gates[p.i];
  moving(gate, t);
  if (p.id) input = bot(g, p, gate);
  if (input.use) release(g, p);
  if (input.roll && !p.cool) {
    p.roll = 0.78;
    p.cool = 2.35;
    p.energy = Math.min(100, p.energy + (r.glide ? 1 : 4));
    p.inv = Math.max(p.inv, 0.61);
    p.rollSide = p.vx < 0 ? 1 : -1;
  }
  p.tx = clamp(p.tx + (input.dx || 0) * dt * 34, -23, 23);
  p.ty = clamp(p.ty + (input.dy || 0) * dt * 32, -18, 18);
  const safe = p.shield || p.inv;
  const weather =
    r.weather.find((w) => p.s >= w.start && p.s < w.end)?.name || "";
  p.weather = weather;
  p.weatherTime = weather ? p.weatherTime + dt : 0;
  if (!safe && weather === "冰雹" && p.y > 0 && p.weatherTime > 1.2) {
    wear(p, 4, 2);
    p.weatherTime = 0;
    tell(g, p, "冰雹 · 降到低处躲避", "miss", 2);
  }
  const gust =
    weather === "强横风"
      ? 9 * Math.sign(gate.dir)
      : weather === "乱流"
        ? 8 * Math.sin(3 * t)
        : 0;
  p.wind = mix(p.wind, safe ? 0 : gate.wind + gust, 0.048);
  for (const z of g.zones) {
    if (z.owner === p.id || Math.hypot(p.x - z.x, p.y - z.y) > 13) continue;
    const d = p.s - z.s;
    if (z.i === 1 && d > -26 && d < 18 && !safe) p.fog = 1.35;
    if (z.i === 5 && d > 0 && d < 155) p.heat = Math.max(0.9, p.heat);
  }
  wake(g, p);
  const a = clamp(45 - (p.speed - 65) * 0.35, 26, 48) * (p.freeze ? 0.5 : 1);
  const bias = clamp((p.damage[1] - p.damage[0]) * 0.1, -3, 3);
  const oldY = p.y;
  const wobble = Math.sin(t * 4) * Math.min(2, p.damage[2] * 0.09);
  p.vx = mix(
    p.vx,
    clamp((p.tx + p.wind + bias + wobble - p.x) * 8, -a, a) + p.push,
    0.18,
  );
  p.vy = mix(p.vy, clamp((p.ty - p.y) * 8, -a, a) + p.lift, 0.18);
  p.x = clamp(p.x + dt * p.vx, -23, 23);
  p.y = clamp(p.y + dt * p.vy, -18, 18);
  p.push *= 0.963;
  p.lift *= 0.963;
  p.bank =
    clamp(-p.vx * 0.018, -0.68, 0.68) +
    (p.roll ? p.rollSide * Math.PI * 2 * (1 - p.roll / 0.78) : 0) +
    (p.spin ? Math.PI * 2 * (1 - p.spin / 0.85) : 0);
  if (p.energy <= 0.001) p.spent = true;
  if (p.energy > 18) p.spent = false;
  p.boosting = !!input.boost && !input.brake && !p.spent;
  const low = p.y < -14 && [0, 6].includes(r.id);
  p.energy = clamp(
    p.energy +
      dt *
        ((p.boosting ? (r.glide ? -5.55 : -14) : r.glide ? 0 : 6) +
          (low ? 5 : 0)),
    0,
    100,
  );
  const grade = slope(r, p.s);
  if (p.vy < -21 || grade < -0.57) p.drop += dt;
  else {
    if (p.drop > 0.46) {
      p.heat = Math.max(p.heat, 0.96);
      trick(g, p, "俯冲拉起");
    }
    p.drop = 0;
  }
  const target =
    (input.brake ? 47 : p.boosting ? 98 : r.glide && p.spent ? 56 : 70) +
    (p.heat ? 15 : 0) +
    (p.surge ? 24 : 0) +
    (p.wakeId >= 0 ? 6 : 0) +
    (weather === "顺风带" ? 14 : 0) -
    (p.slow ? 27 : 0) -
    Math.min(7, p.damage[3] * 0.21) -
    grade * 23;
  // Rivals vary their effort between gates. No teleporting to the player's position.
  let pace = 0;
  if (p.id) {
    const diff = g.p.s - p.s;
    pace =
      [-19, -11, -4][g.hard] +
      Math.sin(t * 0.64 + p.id * 2) * 4 +
      (p.id === 7 ? 2 : 0) +
      clamp(
        diff * 0.12,
        -21,
        16 + Math.min(12, Math.max(0, diff - 100) * 0.075),
      ) *
        clamp((r.length - p.s) / 640, 0, 1);
  }
  p.speed = clamp(
    mix(p.speed, target + pace, dt * (input.brake ? 3.4 : 1.88)) +
      (oldY - p.y) * 0.7,
    35,
    134,
  );
  p.best = Math.max(p.best, p.speed);
  p.s += dt * p.speed;
  if (g.ticks % 4 === 0) {
    p.trail.unshift({ s: p.s, x: p.x, y: p.y });
    if (p.trail.length > 39) p.trail.pop();
  }
  if (p.s >= gate.s) cross(g, p, gate);
  if (p.i === r.count) {
    p.finish = t - (p.s - r.length) / p.speed;
    p.s = r.length;
  }
}
export function contact(g, a, b) {
  if (a.finish || b.finish || a.down || b.down || a.inv || b.inv) return;
  const dx = a.x - b.x,
    dy = a.y - b.y,
    dz = a.s - b.s;
  if (Math.abs(dz) > 6) return;
  const d = Math.hypot(dx / 7, dy / 3.45, dz / 5.8);
  if (d > 1) {
    if (d < 1.55 && !a.graze && a.speed > b.speed + 2) {
      a.graze = 2;
      a.energy = Math.min(100, a.energy + 10);
      trick(g, a, "擦翼超越 · 动力 +10");
    }
    return;
  }
  const hit = (p, q, dir) => {
    if (p.shield) {
      p.inv = 1.6;
      tell(g, p, "气泡挡下碰撞", "rush", 3);
      return;
    }
    const heavy = q.shield || q.speed > p.speed + 5 || q.vy < -19;
    const index =
      Math.abs(dx) > 2 ? (dx * dir > 0 ? 0 : 1) : dz * dir > 0 ? 2 : 3;
    wear(p, heavy ? 16 : 8, index);
    p.inv = 1.6;
    p.push = (dx * dir > 0 ? 1 : -1) * (heavy ? 88 : 51);
    p.lift = (dy * dir > 0 ? 1 : -1) * (heavy ? 60 : 31);
    p.speed *= heavy ? 0.77 : 0.91;
    p.burst = 0.35;
    if (heavy) p.spin = 0.85;
    tell(
      g,
      p,
      (heavy ? "被撞飞 · " : "擦碰 · ") +
        ["左翼", "右翼", "机尾", "引擎"][index] +
        "磨损",
      "miss",
      4,
    );
  };
  a.bumps++;
  b.bumps++;
  hit(a, b, 1);
  hit(b, a, -1);
}
export function tick(g, input = {}) {
  if (g.finished) return;
  g.events.length = 0;
  g.elapsed += DT;
  g.ticks++;
  for (const z of g.zones) z.life -= DT;
  g.zones = g.zones.filter((z) => z.life > 0);
  const prev = g.p.rank;
  for (const p of g.planes) advance(g, p, input);
  for (let i = 0; i < 7; i++)
    for (let j = i + 1; j < 8; j++) contact(g, g.planes[i], g.planes[j]);
  g.order.sort((a, b) =>
    a.finish && b.finish
      ? a.finish - b.finish
      : a.finish
        ? -1
        : b.finish
          ? 1
          : b.s - a.s,
  );
  g.order.forEach((p, i) => (p.rank = i + 1));
  if (prev > g.p.rank && g.elapsed > 1) {
    g.p.passes += prev - g.p.rank;
    tell(g, g.p, "超越！ 第 " + g.p.rank + " 名", "rush", 2);
  }
  if (g.p.finish) g.finished = true;
}
