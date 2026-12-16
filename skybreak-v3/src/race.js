import * as A from "./arcade.js";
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
    bpm: 148,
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
    bpm: 152,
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
    bpm: 146,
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
    bpm: 154,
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
    bpm: 150,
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
    bpm: 155,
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
    bpm: 149,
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
    bpm: 153,
  },
];
export const clamp = (n, l, r) => Math.min(r, Math.max(l, n));
export const mix = (a, b, t) => a + (b - a) * t;
export const DT = 1 / 60,
  limits = [23, 18];
export const random = (n) => () =>
  (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 2 ** 32;
export const modes = ["Sprint", "Storm", "Glide"];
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

  const fronts = ["Thunder", "Crosswind", "Tailwind", "Turbulence", "Hail"];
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
  A.prepare(r, random(84353 + seed + id * 65537));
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
  "You",
  "Jet",
  "Kite",
  "Flux",
  "Nova",
  "Lynx",
  "Volt",
  "Astra",
];
export const items = [
  ["Updraft", "Lifts rivals within 90 m.", "↟"],
  ["Cloud", "Obscures the view behind you.", "☁"],
  ["Gust", "Slows rivals ahead.", "≋"],
  ["Spin", "Throws nearby rivals off course.", "↻"],
  ["Chill", "Slows steering ahead.", "❄"],
  ["Slipstream", "Creates a fast lane for the pack.", "»"],
  ["Thermal", "Climb and recover 40 power.", "↑"],
  ["Bubble", "5 s of protection.", "◇"],
  ["Vacuum", "Boost for 4 s.", "∞"],
  ["Warp", "Jump up to 115 m ahead.", "✧"],
  ...A.trapTypes,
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
    ...A.stats(),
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
    target: A.goal(r, hard),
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
  if (
    b &&
    Math.hypot((p.x - b.x) / b.rx, (p.y - b.y) / b.ry) <
      Math.hypot((p.x - a.x) / a.rx, (p.y - a.y) / a.ry)
  )
    return b;
  return a;
}
function tell(g, p, msg, kind = "gate", priority = 1) {
  if (p.id === 0) g.events.push({ msg, kind, priority });
}
function wear(p, n, part) {
  if (p.fever || p.shield > 0 || p.inv > 0 || p.down > 0) return;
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
  tell(g, p, items[p.item][0].toUpperCase() + " READY", "rush", 3);
}
export function release(g, p) {
  const i = p.item;
  if (i === -1 || p.down || p.finish) return;
  if (i >= 10) {
    if (A.launchTrap(g, p, i)) {
      p.item = -1;
      p.used++;
    }
    return;
  }
  p.item = -1;
  p.used++;
  let num = 0;
  if ([0, 2, 3, 4].includes(i)) {
    for (const b of g.planes) {
      if (b === p || b.finish || b.down || b.shield || b.fever || b.inv)
        continue;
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
        ? " · HIT " + num + ""
        : [0, 2, 3, 4].includes(i)
          ? " · OUT OF RANGE"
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
  const threat = A.danger(g, p);
  if (threat && id % 3 && threat.s - p.s > 10) {
    p.tx = threat.x + (threat.x > 0 ? -11 : 11);
  }
  if (p.item >= 10) {
    if (p.itemAge > 0.6 && (A.rearTarget(g, p) || p.itemAge > 3.1 + id * 0.2))
      release(g, p);
  } else if (p.item !== -1 && p.itemAge > (id === 5 ? 1 : 1.8) + id * 0.26)
    release(g, p);
  const late = g.r.length - p.s < 680;
  return {
    roll:
      (threat && id % 3 === 0 && threat.s - p.s < p.speed * 0.32) ||
      (p.tryRoll && a.type === "knife" && gate.s - p.s < p.speed * 0.53),
    boost:
      (late || Math.sin(t * 1.1 + id) > 0.26 || p.rank >= 6) &&
      (!g.r.glide || o.type !== "thermal"),
    brake: false,
  };
}
function trick(g, p, label) {
  p.stunts++;
  p.score += 60;
  p.chain = p.link > 0 ? p.chain + 1 : 1;
  p.link = 4.3;
  p.bestChain = Math.max(p.chain, p.bestChain);
  if (p.chain % 3 === 0) {
    p.surge = Math.max(2.65, p.surge);
    p.energy = Math.min(100, p.energy + 12);
    tell(g, p, "STUNT ×" + p.chain + " · SURGE", "rush", 4);
  } else tell(g, p, label + (p.chain > 1 ? " ×" + p.chain : ""), "rush", 2);
}
function cross(g, p, gate) {
  const a = nearest(p, g.r),
    t = a.type;
  const r = Math.hypot((p.x - a.x) / a.rx, (p.y - a.y) / a.ry);
  const beam =
    t === "over" ? p.y < 1 && p.y > -10 : t === "under" && p.y > -1 && p.y < 10;
  p.i++;
  if (beam && !p.fever && !p.shield && !p.inv && p.shieldCharge) {
    p.shieldCharge = false;
    p.inv = 0.7;
  }
  if (beam && !p.shield && !p.inv && !p.fever) {
    wear(p, 17, 3);
    p.slow = 1.4;
    p.spin = 0.85;
    tell(g, p, "BEAM HIT  −17", "miss", 4);
  }
  if (r > 1 || (t === "thermal" && p.boosting)) {
    A.miss(g, p);
    if (t === "check") {
      p.penalties++;
      p.slow = 2.4;
      p.speed *= 0.66;
      tell(g, p, "CHECKPOINT MISSED", "miss", 4);
    } else if (t === "thermal" && r <= 1)
      tell(g, p, "RELEASE BOOST", "miss", 2);
    return;
  }
  p.hits++;
  p.combo++;
  if (p.assist) p.assist--;
  A.ring(g, p, a, r);
  if (r < 0.45) p.perfect++;
  const stunt = p.roll > 0;
  if (stunt) {
    const inverted = Math.cos(p.bank) < -0.66;
    trick(g, p, inverted ? "INVERTED" : "BARREL ROLL");
    p.heat = Math.max(p.heat, inverted ? 2.35 : 1.65);
  } else if (t === "knife" && p.combo >= 2) trick(g, p, "KNIFE EDGE");
  p.energy = Math.min(100, p.energy + (g.r.glide ? 1.6 : r < 0.45 ? 11 : 7));
  p.heat = Math.max(
    p.heat,
    t === "fast" ? 2.1 : p.combo % 4 === 0 ? 1.5 : r < 0.45 ? 0.8 : 0.43,
  );
  let msg = t === "fast" ? "SHORTCUT" : t === "check" ? "CHECKPOINT" : "";
  if (t === "trap" && p.item === -1) {
    p.item = a.payload;
    p.itemAge = 0;
    A.signal(
      g,
      p,
      items[p.item][0].toUpperCase() + " READY · TAP TO DROP",
      "rush",
      3,
    );
    return;
  }
  if (t === "item" && p.item === -1) {
    pickup(g, p);
    return;
  }
  if (t === "repair") {
    const n = Math.min(25, 100 - p.hp);
    recover(p, 25);
    msg = n ? "REPAIR +" + n : "FULL HULL";
  }
  if (t === "thermal") {
    p.energy = Math.min(100, p.energy + 32);
    msg = "RECHARGE";
  }
  if (t === "fork") {
    p.energy = Math.min(100, p.energy + 14);
    msg = "HIGH LINE";
  }
  if (!stunt && msg) tell(g, p, msg, t === "fast" ? "rush" : "gate", 1);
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
    tell(g, p, "SLIPSTREAM BOOST", "rush", 3);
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
      for (const k of [
        "combo",
        "perfectChain",
        "evo",
        "fever",
        "sonic",
        "boom",
        "freeze",
        "fog",
        "shield",
        "rainbow",
        "roll",
        "burst",
        "assist",
        "heat",
        "surge",
        "link",
        "wake",
        "wind",
        "trapGrace",
        "vx",
        "vy",
        "cool",
        "bank",
      ])
        p[k] = 0;
      p.shieldCharge = p.second = false;
      p.passList = [];
      p.inv = 4;
      p.x = p.y = p.tx = p.ty = p.push = p.lift = 0;
      p.energy = 80;
      p.speed = 72;
      p.spin = p.slow = 0;
      tell(g, p, "BACK IN · SHIELDED", "rush", 5);
    }
    return;
  }
  for (const k of [
    "fever",
    "sonic",
    "boom",
    "rainbow",
    "trapGrace",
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
  const safe = p.shield || p.inv || p.fever;
  if (p.assist || p.fever) {
    const o = nearest(p, r);
    const k = dt * (p.fever ? 1.45 : 1.1);
    p.tx = mix(p.tx, o.x, k);
    p.ty = mix(p.ty, o.y, k);
  }
  const weather =
    r.weather.find((w) => p.s >= w.start && p.s < w.end)?.name || "";
  p.weather = weather;
  p.weatherTime = weather ? p.weatherTime + dt : 0;
  if (!safe && weather === "Hail" && p.y > 0 && p.weatherTime > 1.2) {
    wear(p, 4, 2);
    p.weatherTime = 0;
    tell(g, p, "HAIL · FLY LOW", "miss", 2);
  }
  const gust =
    weather === "Crosswind"
      ? 9 * Math.sign(gate.dir)
      : weather === "Turbulence"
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
          (low ? 5 : 0) +
          (p.rainbow ? 20 : 0)),
    0,
    100,
  );
  const grade = slope(r, p.s);
  if (p.vy < -21 || grade < -0.57) p.drop += dt;
  else {
    if (p.drop > 0.46) {
      p.heat = Math.max(p.heat, 0.96);
      trick(g, p, "PULL UP");
    }
    p.drop = 0;
  }
  const target =
    (input.brake ? 47 : p.boosting ? 98 : r.glide && p.spent ? 56 : 70) +
    (input.brake ? 0 : p.evo * 3.5 + (p.fever ? 12 : 0)) +
    (p.heat ? 15 : 0) +
    (p.surge ? 24 : 0) +
    (p.wakeId >= 0 ? 6 : 0) +
    (weather === "Tailwind" ? 14 : 0) -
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
  const prevS = p.s;
  p.s += dt * p.speed;
  A.resolveTraps(g, p, prevS);
  if (g.ticks % 4 === 0) {
    p.trail.unshift({ s: p.s, x: p.x, y: p.y });
    if (p.trail.length > 39) p.trail.pop();
  }
  if (p.s >= gate.s) cross(g, p, gate);
  A.updateArcade(g, p, dt);
  if (p.i === r.count) {
    p.finish = t - (p.s - r.length) / p.speed;
    p.s = r.length;
  }
}
export function contact(g, a, b) {
  if (
    a.finish ||
    b.finish ||
    a.down ||
    b.down ||
    a.inv ||
    b.inv ||
    a.fever ||
    b.fever
  )
    return;
  const dx = a.x - b.x,
    dy = a.y - b.y,
    dz = a.s - b.s;
  if (Math.abs(dz) > 6) return;
  const d = Math.hypot(dx / 7, dy / 3.45, dz / 5.8);
  if (d > 1) {
    if (d < 1.55 && !a.graze && a.speed > b.speed + 2) {
      a.graze = 2;
      a.energy = Math.min(100, a.energy + 10);
      trick(g, a, "NEAR MISS +10 PWR");
    }
    return;
  }
  const hit = (p, q, dir) => {
    if (p.shield || p.shieldCharge) {
      if (!p.shield) p.shieldCharge = false;
      p.inv = 1.6;
      tell(g, p, "SHIELD BLOCK", "rush", 3);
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
      (heavy ? "IMPACT · " : "CONTACT · ") +
        ["LEFT WING", "RIGHT WING", "TAIL", "ENGINE"][index] +
        " −" +
        (heavy ? 16 : 8),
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
  const ahead = g.planes.filter((b) => !b.finish && !b.down && b.s > g.p.s);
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
  A.passes(g, ahead);
  if (g.p.finish) g.finished = true;
}
