import { generateRoad, bend } from "./course.js";
export const length = 3000,
  encounter = 2250,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const species = ["swarm", "hound", "beetle", "wing", "brute"];
export const spells = [
  { name: "雷链", cost: 2, power: 16, delay: 1.65, color: 0xb472ff, key: "q" },
  { name: "霜锁", cost: 3, power: 21, delay: 5.5, color: 0x52faff, key: "e" },
  { name: "星陨", cost: 5, power: 47, delay: 4.8, color: 0xff8438, key: "r" },
];
export const upgrades = [
  ["狂飙引擎", "极速 +2.1 米/秒", "#eaff60", "engine", 5],
  ["复合装甲", "减伤 +12% · 额外修复 18 点", "#ffb647", "armor", 4],
  ["储能电芯", "每秒回能 +1.6 · 补满能量", "#47dfff", "cell", 5],
  ["自动护盾", "格挡冷却 −0.65 秒", "#d69bff", "wave", 5],
  ["磁吸挂架", "物资和救援范围 +0.7 米", "#5cffc5", "pull", 4],
  ["共鸣核心", "三种攻击伤害 +12%", "#ff89b8", "power", 6],
  ["维修舱", "耐久上限 +10 · 额外修复 25 点", "#6effbd", "health", Infinity],
  ["增压涡轮", "每次漂移冲刺延长 0.16 秒", "#ffbd55", "turbo", Infinity],
  ["回收舱", "每站出发追加 2 份物资", "#ffdd7b", "salvage", Infinity],
];
export function newRun(first) {
  const g = {
    first,
    stage: 0,
    hp: 100,
    maxHp: 100,
    fuel: 100,
    boxes: 0,
    stock: 0,
    crew: 0,
    tier: 0,
    chain: 0,
    best: 0,
    clears: 0,
    kills: 0,
  };
  upgrades.forEach((c) => (g[c[3]] = 0));
  return g;
}
export function choices(g) {
  let bag = upgrades.filter((c) => g[c[3]] < c[4]);
  const result = [];
  function take(pool) {
    const c = pool[Math.floor(Math.random() * pool.length)];
    result.push(c);
    bag.splice(bag.indexOf(c), 1);
  }
  take(bag.filter((c) => ["engine", "turbo", "cell"].includes(c[3])));
  take(
    bag.filter((c) =>
      g.hp < 55
        ? c[3] === "health"
        : ["armor", "wave", "health"].includes(c[3]),
    ),
  );
  take(bag.filter((c) => ["salvage", "power", "pull"].includes(c[3])));
  return result;
}
export function service(g) {
  const carry = Math.min(g.stock, 10);
  return { carry, repair: 32 + g.stock - carry };
}
export function next(g, option) {
  if (option) {
    g.stage++;
    const k = option[3];
    g[k]++;
    if (k === "health") {
      g.maxHp += 10;
      g.hp += 25;
    }
    if (k === "armor") g.hp += 18;
    if (k === "cell") g.fuel = 100;
    const { repair, carry } = service(g);
    g.hp = Math.min(g.maxHp, g.hp + repair);
    g.fuel = Math.min(100, g.fuel + 45);
    g.stock = carry + g.salvage * 2;
  }
  const chapter = Math.floor(g.stage / 3),
    leg = g.stage % 3,
    zone = (g.first + chapter) % 4;
  const lord = leg === 2;
  const hp = [132, 178, 286][leg] + Math.min(chapter, 6) * (lord ? 21 : 14);
  generateRoad(zone);
  Object.assign(g, {
    zone,
    chapter,
    leg,
    lord,
    elapsed: 0,
    s: 0,
    x: 0,
    dx: 0,
    v: 0,
    turn: 0,
    horde: 118,
    auto: 0,
    shield: 0,
    hit: 0,
    lock: 0,
    off: false,
    boost: false,
    sliding: false,
    slow: 0,
    drift: 0,
    bank: 0,
    chain: 0,
    chainLife: 0,
    remain: 91 - Math.min(17, g.stage * 1.65) + (lord ? 4 : 0),
    out: "",
    events: [],
    cd: [0, 0, 0],
    casts: [],
    laps: 0,
    gate: {
      active: false,
      dead: false,
      hp,
      max: hp,
      hurt: 0,
      chill: 0,
      age: 0,
      x: 0,
      until: 3.5,
      wind: 0,
      marks: [],
      wave: 0,
      burst: 0,
      phase: 1,
      death: 0,
      name: lord
        ? ["赤砂狮王", "夜幕翼龙", "冰冠巨猿", "熔心魔君"][zone]
        : ["裂甲巨螯", "噬光翼魔"][leg],
    },
  });
  const add = (k, s, x) => g.events.push({ k, s, x, base: x, used: false });
  // Alternate safe lines with slaloms, long sweeps and pairs of bends.
  let last = 0;
  for (let j = 0; j < 19; j++) {
    const s = 33 + j * 116;
    const side =
      j % 6 === 4 || j % 6 === 1 ? 1 : j % 6 === 3 ? -1 : j % 2 ? 1 : -1;
    const d = j === 0 ? 0 : side * (3.6 + Math.random() * 1.95);
    for (let i = 0; i < 3; i++)
      add("crate", s + i * 14, last + (d - last) * [0.47, 0.78, 1][i]);
    if (j % 5 === 2) add("crew", s + 45, d);
    else if (j % 3 === 0 || (zone === 1 && j % 4 === 1)) add("pad", s + 43, d);
    const foe = species[(j + g.zone + g.leg) % species.length];
    if (j % 4 === 1) {
      for (let x of [5.55, 2.4, -0.75]) add("wreck", s + 75, -side * x);
      if (j > 2) add("wing", s + 101, side * 1.9);
    } else {
      add(foe, s + 68, j === 0 ? 0 : -side * 2.7);
      if (j % 3 !== 0 || zone === 3)
        add(species[(j + 2) % 5], s + 95, side * 4.6);
    }
    last = d;
  }
  // Moving supply drops during the confrontation, also reused on a blocked gate.
  for (let j = 0; j < 10; j++) {
    const x = [0, -4, 4, 0, 4, -4, 0, -4, 4, 0][j];
    for (let i = 0; i < 2; i++)
      add("crate", encounter + 27 + j * 69 + i * 12, x);
  }
  g.events.sort((a, b) => a.s - b.s);
}
function damage(g, n, notify, guardable = true) {
  if (g.lock > 0 || g.shield > 0) return;
  if (guardable && g.auto <= 0) {
    g.auto = 5.25 - 0.65 * g.wave;
    g.shield = 1.34;
    g.clears++;
    notify("auto");
    return;
  }
  const hit = Math.ceil(n * (1 - g.armor * 0.12));
  g.hp = Math.max(0, g.hp - hit);
  g.v *= 0.62;
  g.horde = Math.max(0, g.horde - 9);
  if (n >= 15) g.slow = 0.64;
  g.hit = 0.37;
  g.lock = 1.02;
  g.chain = 0;
  notify("hit", hit);
}
export function cast(g, id, notify) {
  const a = spells[id],
    b = g.gate;
  if (!a || g.out || g.cd[id] > 0) return false;
  const live = b.active && !b.dead;
  const targets = g.events.filter(
    (e) => !e.used && e.s >= g.s && e.s < g.s + 112 && species.includes(e.k),
  );
  if (!live && !targets.length) {
    notify("empty");
    return false;
  }
  if (g.stock < a.cost) {
    notify("short", a.cost);
    return false;
  }
  g.stock -= a.cost;
  g.cd[id] = a.delay;
  const power = Math.round(
    a.power * (1 + g.power * 0.12) * (b.chill > 0 && id !== 1 ? 1.28 : 1),
  );
  for (let e of targets.slice(0, id === 0 ? 3 : id === 1 ? 2 : 5)) {
    e.used = true;
    g.clears++;
  }
  const target = live ? { s: g.s + 18, x: b.x } : targets[0];
  g.casts.push({ id, x: target.x, s: target.s, from: g.x, age: 0, live });
  if (live) {
    b.hp = Math.max(0, b.hp - power);
    b.hurt = 0.28;
    if (id === 1) {
      b.chill = 2.35;
      b.wind = 0;
      b.marks = [];
      b.until = Math.max(0.05, b.until - 0.8);
    }
    if (!b.hp) {
      b.dead = true;
      b.death = 0.82;
      b.wind = 0;
      b.burst = 0;
      b.marks = [];
      g.kills++;
      g.clears++;
      notify("defeat");
      return true;
    }
    if (g.lord && b.phase === 1 && b.hp <= b.max * 0.5) {
      b.phase = 2;
      b.chill = 0;
      b.until = 0.4;
      notify("rage");
    }
  }
  notify("cast", { id, power, live });
  return true;
}
function battle(g, dt, notify) {
  const b = g.gate;
  if (!b.active) {
    b.active = true;
    notify("arrival");
  }
  b.hurt = Math.max(0, b.hurt - dt);
  b.death = Math.max(0, b.death - dt);
  if (b.dead) return;
  b.burst = Math.max(0, b.burst - dt);
  if (b.chill > 0) {
    b.chill = Math.max(0, b.chill - dt);
    return;
  }
  b.age += dt;
  b.x = Math.sin(b.age * (g.leg === 1 ? 1.46 : 0.91)) * (g.lord ? 1.6 : 2.65);
  if (b.wind > 0) {
    b.wind = Math.max(0, b.wind - dt);
    if (!b.wind) {
      if (b.marks.some((x) => Math.abs(g.x - x) < b.width))
        damage(g, g.lord ? 23 : 16, notify);
      else {
        g.fuel = Math.min(100, g.fuel + 9);
        g.cd = g.cd.map((x) => Math.max(0, x - 0.85));
        notify("dodge");
      }
      b.burst = 0.36;
      b.until = (g.lord ? 1.65 : 2.1) - (b.phase === 2 ? 0.6 : 0);
    }
  } else {
    b.until -= dt;
    if (b.until <= 0) {
      b.wave++;
      b.wind = b.phase === 2 ? 1.17 : 1.52;
      b.width = g.lord && g.zone === 2 ? 3.65 : 2.87;
      let x = clamp(g.x, -5.5, 5.5);
      b.marks = [x];
      if (g.lord) {
        if (g.zone === 1 || (g.zone === 3 && b.wave % 2 === 0))
          b.marks = [-5, 5];
        else if (b.phase === 2 || (g.zone === 0 && b.wave % 2 === 0))
          b.marks = [x, x > 0 ? -5 : 5];
      } else if (g.leg === 1 && b.wave % 2 === 0) b.marks = [-5, 5];
      notify("warning");
    }
  }
}
export function step(g, dt, input, notify) {
  const { steer, boost, drift } = input;
  for (let k of ["auto", "hit", "lock", "shield", "bank", "chainLife", "slow"])
    g[k] = Math.max(0, g[k] - dt);
  if (!g.chainLife) g.chain = 0;
  g.elapsed += dt;
  g.remain -= dt;
  for (let i = 0; i < 3; i++) g.cd[i] = Math.max(0, g.cd[i] - dt);
  g.casts = g.casts.filter((c) => (c.age += dt) < 0.51);
  g.sliding = drift && Math.abs(steer) > 0.05 && g.v > 15;
  if (g.sliding) g.drift += dt;
  else if (g.drift) {
    if (g.drift > 0.19) {
      g.bank = Math.max(
        g.bank,
        0.53 + Math.min(1.7, g.turbo * 0.16) + Math.min(0.72, g.drift),
      );
      g.fuel = Math.min(100, g.fuel + 13);
      notify("drift");
    }
    g.drift = 0;
  }
  g.boost = boost && g.fuel > 0;
  if (g.boost) g.fuel = Math.max(0, g.fuel - 23 * dt);
  else if (!boost) g.fuel = Math.min(100, g.fuel + dt * (4.6 + g.cell * 1.6));
  const surge = g.boost || g.bank > 0;
  const turnForce = bend(g.s + 3);
  g.turn += (steer - g.turn) * (1 - Math.exp(-dt * 11));
  const driftSpeed = g.sliding ? 15.1 : 11.4;
  const vx =
    g.turn * driftSpeed + turnForce * g.v * g.v * (g.sliding ? 0.07 : 0.13);
  g.dx +=
    (vx - g.dx) *
    (1 - Math.exp(-dt * (g.sliding ? 6 : g.zone === 2 ? 6.7 : 9.8)));
  g.x += g.dx * dt;
  const edge = 7.66 - (g.tier ? 0.34 : 0);
  if (Math.abs(g.x) > edge) {
    if (!g.off && g.v > 23) damage(g, 5, notify, false);
    g.x = clamp(g.x, -edge, edge);
    g.dx = 0;
  }
  g.off = Math.abs(g.x) > edge - 0.4;
  let goal =
    (g.slow > 0 ? 0.42 : 1) *
    (35.4 + g.engine * 2.1 + Math.min(1.6, g.crew * 0.18)) *
    (surge ? 1.39 : 1) *
    (g.sliding ? 0.89 : 1) *
    (g.off ? 0.51 : 1);
  g.v += (goal - g.v) * (1 - Math.exp(-dt * (surge ? 3 : 1.73)));
  g.s += (dt * g.v) / clamp(1 + turnForce * g.x, 0.91, 1.1);
  g.horde = clamp(
    g.horde + dt * (g.v - 34.7 - Math.min(7.5, g.stage * 0.7)),
    0,
    125,
  );
  if (g.horde < 1) damage(g, 9, notify, false);
  if (g.s >= encounter && g.hp > 0) battle(g, dt, notify);
  if (g.hp > 0)
    for (let e of g.events) {
      if (e.used || e.s < g.s - 4 || e.s > g.s + 185) continue;
      const dist = e.s - g.s;
      if (e.k === "hound" && dist < 50 && dist > 9)
        e.x += clamp(g.x - e.x, -1, 1) * dt * 4.2;
      if (e.k === "wing")
        e.x = e.base * 0.52 + 3.8 * Math.sin(g.elapsed * 2.9 + e.s);
      if (e.k === "brute")
        e.x = e.base * 0.42 + 4.5 * Math.sin(g.elapsed * 1.82 + e.s);
      if (dist > 3.3 || dist < -2.9) continue;
      const dx = Math.abs(e.x - g.x);
      if (e.k === "crate" && dx < 2.66 + g.pull * 0.7) {
        g.stock++;
        g.boxes++;
        e.used = true;
        g.chain++;
        g.chainLife = 3.1;
        g.best = Math.max(g.chain, g.best);
        g.fuel = Math.min(100, g.fuel + 5);
        const tier = [5, 26, 64, 115].filter((n) => g.boxes >= n).length;
        if (tier > g.tier) {
          g.tier = tier;
          g.hp = Math.min(g.maxHp, g.hp + 6);
          notify("build", tier);
        } else notify("pickup", g.chain);
        if (g.chain % 6 === 0 && g.laps === 0) {
          g.hp = Math.min(g.maxHp, g.hp + 4);
          g.remain += 0.6;
          g.bank = Math.max(g.bank, 1.12);
        }
      } else if (e.k === "crew" && dx < 2.96 + g.pull * 0.7) {
        e.used = true;
        g.crew++;
        g.hp = Math.min(g.maxHp, g.hp + 9);
        g.remain += 1;
        notify("crew");
      } else if (e.k === "pad" && dx < 2.91) {
        e.used = true;
        g.bank = Math.max(g.bank, 1.52);
        notify("pad");
      } else if (
        (species.includes(e.k) || e.k === "wreck") &&
        dx < (e.k === "brute" ? 3.4 : 2.8)
      ) {
        e.used = true;
        if (surge && ["swarm", "hound", "wing"].includes(e.k)) {
          g.clears++;
          notify("smash");
        } else
          damage(
            g,
            { swarm: 6, hound: 8, wing: 8, beetle: 12, brute: 15, wreck: 13 }[
              e.k
            ],
            notify,
          );
        if (!g.hp) break;
      }
    }
  if (!g.hp) g.out = "damage";
  else if (g.remain <= 0) g.out = "late";
  else if (g.s >= length - 35 && !g.gate.dead) {
    // A blocked pass returns the driver to the circulating supply road.
    g.laps++;
    g.s = length - 397;
    g.chain = 0;
    g.casts = [];
    for (let e of g.events) if (e.s > g.s && e.k === "crate") e.used = false;
    notify("loop");
  } else if (g.s >= length && g.gate.dead) {
    g.s = length;
    g.out = "checkpoint";
  }
}
