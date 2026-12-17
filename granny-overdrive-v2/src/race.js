import { layout, checkGate, missed } from "./special.js";
export const length = 5400,
  dt = 1 / 60,
  lane = 2.65,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const zones = [
  "SUNNY REST",
  "DOGWOOD PARK",
  "DOWNTOWN",
  "FARMERS' MARKET",
  "EXPRESSWAY",
  "HARD HAT HILL",
  "MEGA MALL",
  "EGG MART",
];
export const borders = [0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.8, 0.9, 1];
export function zone(s) {
  let z = 0;
  while (z < 7 && s >= length * borders[z + 1]) z++;
  return z;
}
export const colors = [
  0xe83426, 0x305df4, 0xff4f97, 0xff931c, 0x08c6be, 0x8a54e8, 0x232d4b,
];
export const quips = [
  "MY NEW CAR!",
  "NO WAY!",
  "IS THAT GRAN?!",
  "NOT AGAIN!",
  "ERROR 404!",
  "SHE'S SHOPPING?!",
  "I RETIRE.",
];
export const powers = [
  "tea",
  "cabbage",
  "bag",
  "dog",
  "umbrella",
  "cart",
  "horn",
];
export const names = {
  tea: "TURBO TEA!",
  cabbage: "CABBAGE DROP!",
  bag: "BAG ATTACK!",
  dog: "GO, BISCUIT!",
  umbrella: "GRANNY AIR!",
  cart: "MEGA CART!",
  horn: "FLASH SALE!",
};
export const isItem = (k) => powers.includes(k) || k === "egg";
export const flyovers = [
  [1415, 1630, 1],
  [3860, 4040, 1],
];
export function elevation(s, x) {
  const f = flyovers.find(([a, b, sign]) => s >= a && s < b && sign * x > 3.65);
  return f
    ? Math.sin((Math.PI * (s - f[0])) / (f[1] - f[0])) ** 2 *
        3.54 *
        clamp((Math.abs(x) - 3.65) / 1.19)
    : 0;
}
export const cut = (s) =>
  [
    [605, 925, 1],
    [1415, 1630, 1],
    [2450, 2735, -1],
    [3860, 4040, 1],
    [4520, 4760, -1],
  ].find(([a, b]) => s >= a && s < b)?.[2] || 0;
export function routeCut(g, s) {
  const d = cut(s);
  return d && g.seed % 2 && (s < 950 || s > 4300) ? -d : d;
}
export function course(seed = 0) {
  const objs = [],
    add = (k, l, s) => objs.push({ k, x: l * lane, s, done: false, ai: 0 });
  const threats = [
    ["hedge", "cone", "bench"],
    ["bench", "hedge", "spray"],
    ["taxi", "cone", "rail"],
    ["fruit", "fruit", "crate"],
    ["taxi", "rail", "cone"],
    ["rail", "crate", "cone"],
    ["crate", "fruit", "bench"],
    ["cone", "crate", "fruit"],
  ];
  let r = 0,
    s = 64,
    prev = 0,
    p = 0;
  for (; s < length - 90; s += s < 400 ? 60 : s < 2200 ? 56 : 50, r++) {
    const z = zone(s),
      line = [0, 0, -1, 0, 1, 2, 1, 0, -1, -2, -1, -1, 0, 1, 0, -1, 0, 0, 1, 1][
        r % 20
      ],
      side = routeCut({ seed }, s);
    const safe = side ? 2 * side : line * (seed % 2 ? -1 : 1);
    const count = r < 2 ? 0 : r < 9 ? 1 : 2 + (r % 5 === 2 ? 1 : 0);
    const choices = [-2, -1, 0, 1, 2].filter(
      (x) => x !== safe && !(x === prev && Math.abs(prev - safe) > 1),
    );
    for (let i = 0; i < count; i++) {
      const c = choices[(r * 3 + i + 1) % choices.length];
      add(threats[z][(r + i * 2) % 3], c, s);
    }
    const jump = (z === 5 && r % 2 === 1) || r === 6 || r === 29 || r === 64;
    if (jump) add("ramp", safe, s);
    else if (r % 4 === 2) {
      add(powers[(p++ + Math.floor(seed / 2)) % 7], safe, s);
      add("egg", safe, s - 11);
    } else {
      for (let j = 0; j < (r < 3 || r % 3 === 0 ? 3 : 2); j++)
        add("egg", safe, s - 10 + j * 10);
    }
    prev = safe;
  }
  const events = layout(seed);
  return objs
    .filter(
      (o) =>
        !events.some((e) => Math.abs(o.s - e.s) < (e.k === "gap" ? 86 : 59)),
    )
    .sort((a, b) => a.s - b.s);
}
export const pos = (g) => 1 + g.cars.filter((c) => c.s > g.s).length;
export function race(seed = 0, offer = 0) {
  return {
    s: 0,
    v: 0,
    x: 0,
    to: 0,
    y: 0,
    turn: 0,
    t: 0,
    clock: 0,
    charge: 0,
    taps: 0,
    heat: 0,
    rush: 0,
    prepare: 0,
    boost: 0,
    cart: 0,
    puppy: 0,
    glide: 0,
    bag: 0,
    hit: 0,
    shield: 0,
    jump: 0,
    hang: 1,
    drift: 0,
    held: 0,
    dir: 0,
    chain: 0,
    combo: 0,
    peak: 0,
    eggs: 0,
    passes: 0,
    crashes: 0,
    rushes: 0,
    fast: 0,
    perfect: 0,
    place: 8,
    zone: 0,
    ended: false,
    events: [],
    items: course(seed),
    seed,
    offer,
    stock: 10,
    duck: 0,
    rest: 0,
    drifts: 0,
    clears: 0,
    ready: false,
    lastPass: -10,
    bonus: 0,
    level: 0,
    batch: 0,
    draft: 0,
    gates: layout(seed),
    blink: 0,
    hero: 0,
    after: 0,
    slipper: 0,
    sip: 0,
    debris: [],
    cars: Array.from({ length: 7 }, (_, i) => ({
      i,
      s: 9 + i * 6.4,
      v: 9 + i * 0.84,
      x: lane * [1, -1, 0, 1, -1, 0, 1][i],
      goal: 0,
      hit: 0,
      air: 0,
      roll: 0,
      passed: false,
      taunt: 0,
      stuck: 0,
      gate: 0,
      duck: 0,
      near: 0,
      finish: 0,
      mood: 0,
      turn: 0,
      think: 0,
    })),
  };
}
function emit(g, ...args) {
  g.events.push(args);
}
export function pump(g) {
  g.taps = Math.min(14, g.taps + 1);
  emit(g, "tap", g.taps);
}
export function steer(g, d) {
  g.to = clamp(g.to + d, -2, 2);
  g.dir = d;
  g.held = 0.001;
}
export function release(g) {
  if (g.drift >= 0.45 && !g.hit) {
    const n = g.drift > 1.62 ? 3 : g.drift > 0.96 ? 2 : 1;
    g.boost = Math.max(g.boost, 0.47 + n * 0.37);
    g.drifts++;
    heat(g, n * 4);
    emit(g, "drift", n);
  }
  g.dir = g.drift = g.held = 0;
}
export function jump(g, forced = false) {
  if (forced) g.duck = 0;
  if (g.duck || (g.jump && !forced) || g.ended || g.hit > 0.36) return;
  g.hang = g.glide ? 2.55 : forced ? 1.48 : 0.94;
  g.jump = g.hang;
  emit(g, forced ? "ramp" : "jump");
}
export function crouch(g) {
  if (g.jump || g.duck || g.rest || g.ended) return false;
  g.duck = 0.89;
  g.rest = 1.08;
  emit(g, "duck");
  return true;
}
export function fire(g) {
  if (g.heat < 100 || g.prepare || g.rush || g.ended) return false;
  g.prepare = 0.68;
  g.heat = 0;
  g.ready = false;
  g.shield = Math.max(0.84, g.shield);
  emit(g, "deal");
  return true;
}
function heat(g, q) {
  if (!g.rush && !g.prepare) {
    const prev = g.heat;
    g.heat = Math.min(100, g.heat + q);
    if (prev < 100 && g.heat >= 100) {
      g.ready = true;
      emit(g, "ready");
    }
    if (prev < 64 && g.heat >= 64 && g.heat < 87) emit(g, "horn");
  }
}
function clip(g, c, hard = false) {
  c.hit = hard ? 1.46 : 0.73;
  c.v *= hard ? 0.48 : 0.7;
  c.roll = hard ? 1.14 : 0;
  if (hard) emit(g, "toss", c.i);
}
function item(g, k) {
  if (k === "egg") {
    g.eggs++;
    heat(g, 4);
    emit(g, "egg", g.eggs);
    return;
  }
  emit(g, "item", k);
  if (k === "tea") {
    g.sip = 1.21;
    g.boost = 2.24;
    g.v = Math.max(50, g.v);
    g.hit = 0;
  }
  if (k === "cabbage") g.debris.push({ s: g.s - 1, x: g.x, life: 4.4 });
  if (k === "bag") g.bag = 4.3;
  if (k === "dog") g.puppy = 4.5;
  if (k === "umbrella") {
    g.glide = 2.68;
    jump(g, true);
  }
  if (k === "cart") g.cart = 4.8;
  if (k === "horn") {
    if (g.rush) g.rush = Math.min(6, g.rush + 1);
    else heat(g, 100);
  }
}
function ai(g, c) {
  if (c.finish) return;
  for (let key of [
    "think",
    "air",
    "hit",
    "roll",
    "near",
    "duck",
    "taunt",
    "stuck",
  ])
    c[key] = Math.max(0, c[key] - dt);
  const gate = g.gates[c.gate],
    delta = gate ? gate.s - c.s : 1e5;
  const aware =
    gate && delta < Math.max(c.v, 25) * 1.25 && (c.i + gate.i * 3) % 8 !== 0;
  if (aware && !c.hit && delta < Math.max(12, c.v * 0.37)) {
    if (gate.k === "gap" && !c.air) c.air = 0.84;
    if (gate.k === "door" || gate.k === "bar") {
      c.duck = 0.62;
      c.air = 0;
    }
  }
  if (!c.think && !c.hit) {
    c.think = 0.21 + c.i * 0.014;
    c.mood++;
    let best = -Infinity;
    const upcoming = g.items.filter(
      (q) =>
        !q.done &&
        !isItem(q.k) &&
        q.k !== "ramp" &&
        q.s > c.s &&
        q.s < c.s + Math.max(20, c.v * 1.08),
    );
    for (let k = -1; k <= 1; k++) {
      const x = k * lane,
        penalty = upcoming.filter((q) => Math.abs(q.x - x) < 1.49).length;
      let score =
        4 * Math.sin(c.i * 23 + k * 7.3 + Math.floor(c.mood / 9) * 1.9) -
        Math.abs(c.x - x) * 1.4 -
        14 * penalty;
      for (let other of g.cars)
        if (
          other !== c &&
          Math.abs(other.x - x) < 1.8 &&
          Math.abs(other.s - c.s) < 10
        )
          score -= 10;
      if (Math.abs(g.x - x) < 1.72 && Math.abs(g.s - c.s) < 6) score -= 6;
      if (score > best) {
        best = score;
        c.goal = x;
      }
    }
  }
  if (aware && gate.a) c.goal = gate.a * lane;
  else if (aware && gate.k === "pipe") c.goal = 0;
  const vx = clamp((c.goal - c.x) * 4, -6.7, 6.7);
  c.turn = vx * 0.12;
  c.x += dt * vx;
  const target =
    45 +
    c.i * 3.86 +
    clamp((g.s - c.s - 14) / 64, -1, 1) * [2, 4, 5, 8, 9, 11, 14][c.i] +
    (c.i === 2 && g.zone === 3 ? 7 : 0) +
    (c.i === 4 && g.zone === 4 ? 5 : 0) +
    Math.sin(g.t * 0.59 + c.i * 2.3) * 2.55 +
    (Math.sin(g.t * 0.8 + c.i * 8) > 0.84 ? 4 : 0);
  c.v += clamp(
    target - c.v,
    -12 * dt,
    (c.hit ? 1 : 10.6 + c.i * 0.81 + (c.s < g.s - 18 ? 5 : 0)) * dt,
  );
  c.s += c.v * dt;
  if (gate && c.s >= gate.s) {
    if (missed(gate, c.x, c.air > 0.14 ? 1.55 : 0, c.duck, g.t)) clip(g, c);
    c.gate++;
  }
  for (let o of g.items) {
    if (o.s < c.s - 1.2 || o.broken || o.ai & (1 << c.i) || isItem(o.k))
      continue;
    if (o.s > c.s + 12) break;
    if (Math.abs(o.x - c.x) > 1.61) continue;
    if (o.s - c.s > 2) {
      if (
        o.k !== "taxi" &&
        o.k !== "hedge" &&
        o.k !== "ramp" &&
        (c.i + c.mood) % 3 === 0 &&
        !c.air
      )
        c.air = 0.82;
      continue;
    }
    o.ai |= 1 << c.i;
    if (o.k === "ramp") c.air = 1.1;
    else if (!c.hit && c.air < 0.14) clip(g, c);
  }
  for (let o of g.debris)
    if (
      !c.hit &&
      o.life > 0 &&
      Math.abs(o.x - c.x) < 2 &&
      Math.abs(o.s - c.s) < 2.9
    ) {
      clip(g, c, true);
      o.life = 0;
      c.stuck = 2;
      emit(g, "cabbage");
    }
  const ds = c.s - g.s,
    dx = c.x - g.x,
    attack = g.cart || g.rush || g.bag;
  if (
    !c.near &&
    !c.roll &&
    g.y < 1.35 &&
    Math.abs(ds) < (attack ? 4.9 : 2.7) &&
    Math.abs(dx) < (g.bag ? 4.9 : attack ? 2.35 : 1.43)
  ) {
    c.near = 1.24;
    if (attack) clip(g, c, true);
    else if (!g.shield && ds > 0 && g.v > c.v) {
      g.v *= 0.86;
      g.shield = 0.86;
      g.hit = 0.24;
      emit(g, "bump");
      c.goal = clamp(c.x + (dx >= 0 ? lane : -lane), -lane, lane);
    }
  }
  if (ds > 9 && c.passed && g.t - (c.last || 0) > 4) c.passed = false;
  if (ds < -0.3 && !c.passed) {
    c.taunt = 1.35;
    c.last = g.lastPass = g.t;
    c.passed = true;
    g.passes++;
    g.chain = g.combo ? g.chain + 1 : 1;
    g.combo = 4;
    heat(g, 12);
    emit(g, "pass", c.i, g.chain);
  }
  if (c.s >= length) {
    c.finish = g.t - (c.s - length) / c.v;
    c.s = length;
  }
}
export function step(g) {
  if (g.ended) return;
  g.t += dt;
  const air = g.jump,
    r = g.rush,
    was = g.prepare;
  for (let key of [
    "jump",
    "boost",
    "cart",
    "puppy",
    "bag",
    "glide",
    "shield",
    "hit",
    "combo",
    "rush",
    "prepare",
    "duck",
    "rest",
    "blink",
    "after",
    "slipper",
    "sip",
  ])
    g[key] = Math.max(0, g[key] - dt);
  if (was && !g.prepare) {
    g.rush = 6;
    g.rushes++;
    g.blink = 0.52;
    g.slipper = 0.9;
    if (g.offer === 1) g.cart = 7.5;
    if (g.offer === 2) g.batch = 7;
    if (g.offer === 3) g.after = 9;
    if (g.offer === 4) g.bag = 7.8;
    if (g.offer === 5) g.puppy = 8.5;
    if (g.offer === 6) g.bonus += 8;
    g.hit = 0;
    emit(g, "rush");
  }
  if (g.batch && g.rush <= g.batch * 0.83) {
    g.debris.push({ s: g.s - 1, x: g.x, life: 4.4 });
    g.batch--;
  }
  if (g.heat >= 100 && !g.ready) {
    g.ready = true;
    emit(g, "ready");
  }
  if (r && !g.rush) emit(g, "settle");
  if (g.held) {
    g.held += dt;
    if (g.held > 0.18) g.drift = Math.min(2, g.drift + dt);
  }
  const prev = g.x;
  g.x += (g.to * lane - g.x) * 0.146;
  g.turn +=
    0.135 *
    (clamp((g.x - prev) * 2.7 + g.dir * g.drift * 0.43, -1, 1) - g.turn);
  g.y = g.jump
    ? Math.sin((1 - g.jump / g.hang) * Math.PI) *
      (g.glide ? 4 : g.hang > 1 ? 3.66 : 2.42)
    : 0;
  if (air && !g.jump) emit(g, "land");
  g.roof = elevation(g.s, g.x);
  const shortcut = routeCut(g, g.s),
    side = Math.abs(g.x) > 4.42,
    fast = side && shortcut === Math.sign(g.x);
  if (fast && !g.fast) emit(g, "cut");
  g.fast = fast;
  g.draft = g.cars.some(
    (c) => c.s - g.s > 4 && c.s - g.s < 22 && Math.abs(c.x - g.x) < 1.2,
  );
  const target = g.rush
    ? g.offer === 0
      ? 91
      : 87
    : g.after
      ? 73
      : g.puppy
        ? 69
        : g.boost
          ? 63
          : fast
            ? 66
            : g.cart
              ? 59
              : side && !shortcut
                ? 40
                : g.draft
                  ? 53
                  : 45.5;
  const accel = g.rush
    ? 76
    : g.puppy || g.boost || fast
      ? 45
      : g.hit
        ? 3
        : 10.2;
  g.v += clamp(target - g.v, -dt * 14, dt * accel);
  g.s += g.v * dt;
  const tier = [30, 60, 100, 160, 220, 300].filter(
    (k) => g.v * 3.6 >= k,
  ).length;
  if (tier > g.hero) {
    g.hero = tier;
    emit(g, "tier", tier);
  }
  g.level = tier;
  for (const e of g.gates) {
    if (e.done) continue;
    if (!e.seen && e.s - g.s < Math.max(77, g.v * 2.1)) {
      e.seen = true;
      emit(g, "warn", e.k);
    }
    if (g.s >= e.s) {
      e.done = true;
      const result = checkGate(g, e);
      emit(g, result, e.k);
      if (result === "gate") heat(g, 14);
    }
    break;
  }
  g.peak = Math.max(g.peak, g.v * 3.6);
  const z = zone(g.s);
  if (z !== g.zone) {
    g.zone = z;
    emit(g, "zone", z);
  }
  if (g.s > length - 350 && !g.final) {
    g.final = true;
    emit(g, "final");
  }
  for (const c of g.cars) ai(g, c);
  for (const o of g.items) {
    const d = o.s - g.s;
    if (o.done || d < -3) continue;
    if (d > 3) break;
    const dx = Math.abs(o.x - g.x);
    if (g.roof > 1.4 && Math.abs(o.x) < 4) continue;
    if (isItem(o.k)) {
      if (dx < (g.rush ? 3.1 : 1.42) && Math.abs(d) < 1.61) {
        o.done = true;
        item(g, o.k);
      }
      continue;
    }
    if (Math.abs(d) < 1.51 && dx < (o.k === "taxi" ? 1.52 : 1.31)) {
      o.done = true;
      if (o.k === "ramp") {
        jump(g, true);
        g.boost = 1.57;
        continue;
      }
      if (g.y + (g.roof || 0) > (o.k === "taxi" ? 1.35 : 0.72)) {
        g.perfect++;
        heat(g, 12);
        emit(g, "clear");
        continue;
      }
      if (g.rush || g.cart || g.bag || g.puppy) {
        o.broken = true;
        emit(g, "smash", o.k);
        heat(g, 5);
        continue;
      }
      if (!g.shield) {
        g.crashes++;
        g.v = Math.max(9, g.v * 0.49);
        g.hit = 0.68;
        g.shield = 1.14;
        g.boost = g.drift = 0;
        emit(g, "hit", o.k);
      }
    } else if (d < -1.57 && dx < 2.23) {
      o.done = true;
      heat(g, 4);
      emit(g, "skim");
    }
  }
  for (const b of g.debris) {
    b.life -= dt;
    b.s -= dt * 12;
  }
  g.debris = g.debris.filter((o) => o.life > 0);
  g.place = pos(g);
  const stock = Math.max(
    1,
    10 -
      Number(g.s >= 1850) -
      Number(g.s >= 3830) -
      g.cars.filter((c) => c.finish || c.s >= 4900).length,
  );
  if (stock !== g.stock) {
    g.stock = stock;
    emit(g, "stock", stock);
  }
  if (g.s >= length) {
    g.finish = g.t - (g.s - length) / g.v;
    g.s = length;
    g.place = 1 + g.cars.filter((c) => c.finish && c.finish < g.finish).length;
    g.stock = Math.min(g.stock, 9 - g.place);
    g.ended = true;
    emit(g, "finish");
  }
}
