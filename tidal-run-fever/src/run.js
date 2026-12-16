import { near, planned, addSet, target } from "./encounters.js";
import { zones, extent, shape } from "./course.js";
export const clamp = (v, l = 0, h = 1) => Math.min(h, Math.max(l, v));
export const lane = 2.85,
  dt = 1 / 60,
  airTime = 6.4;
export const boards = [
  ["Citrus", 0, 0xfff6df, 0x00c9d9],
  ["Orca", 30, 0x152240, 0x11f2d4],
  ["Guava", 60, 0xff386c, 0xffef8b],
  ["Aurora", 100, 0x853aff, 0x53fff3],
];
export const low = new Set([
  "crate",
  "log",
  "whirl",
  "shark",
  "buoy",
  "plank",
  "barrel",
  "car",
  "floe",
  "jelly",
  "prism",
]);
export const width = (o) =>
  o.size ??
  (o.wide ? 2.62 : o.type === "log" || o.type === "plank" ? 1.27 : 1.08);
export const pace = (s) =>
  11.6 *
  (1 + Math.min(0.6, s / 6000) + Math.min(0.22, Math.max(0, s - 3600) / 24000));
function spawn(g, type, col, s, extra = {}) {
  const o = {
    id: ++g.seq,
    type,
    x: col * lane,
    base: col * lane,
    s,
    phase: (s * 0.317 + col * 2.4) % 6.28,
    done: false,
    ...extra,
  };
  g.objects.push(o);
  return o;
}
const tutorial = [0, -1, -1, 0, 0, 1, 1, 0, -1, 0, 1, 1, 0, -1, 0, 0];
// The pick-up line moves by at most one lane per row. Every row is reproducible.
// Flying stars have a separate pattern and never change ground obstacle placement.
export function section(g, number) {
  const start = number * 300,
    z = number % 12,
    n = zones[z][2],
    cycle = Math.floor(number / 12);
  const plans = planned(start, start + 300),
    limit = 286;
  if (!number) {
    for (let j = 0; j < 5; j++)
      spawn(g, "pearl", 0, 141 + j * 4, { bonus: true });
  }
  const rows = Math.floor(
    limit / (18.2 - Math.min(4.9, z * 0.33 + cycle * 0.73)),
  );
  const types = zones[z][7];
  let col = 0;
  for (let r = 0; r < rows; r++) {
    const s = start + 12 + (r * (limit - 12)) / (rows - 1),
      seed = r * 7 + z * 5;
    let next = n - Math.abs(((r + 2 * n + z) % (4 * n)) - 2 * n);
    if (r === 0) next = 0;
    if (r >= rows - n) next = 0;
    if (z === 0) next = tutorial[r % tutorial.length];
    col += Math.sign(next - col);
    if (
      plans.some(
        (e) => s >= e.warn - 6 && s <= e.end + Math.min(24, pace(s) * 1.16),
      ) ||
      (!number && s >= 130 && s < 167)
    )
      continue;
    const options = [];
    for (let k = -n; k <= n; k++) if (k !== col) options.push(k);
    const count =
      number === 0 && r === 0
        ? 0
        : Math.min(
            2 * n,
            1 +
              Math.floor(z * 0.33) +
              (seed % 4 === 1 && r > 3 ? 1 : 0) +
              Math.min(2, cycle),
          );
    const ramp =
      ([1, 2, 4, 11].includes(z) && r % 5 === 2) || (z === 11 && r % 5 === 4);
    const whale = z === 6 && r % 4 === 2;
    if (whale) {
      const dir = col > 0 ? 1 : col < 0 ? -1 : 1;
      spawn(g, "whale", -dir * 1.43, s, {
        hazard: true,
        open: dir,
        wide: true,
      });
      spawn(g, "whaleride", col, s);
    } else {
      for (let k = 0; k < count; k++) {
        const c = options[(seed + k * (options.length - 1)) % options.length];
        let type = types[(r + k + z) % 4];
        if (z === 0 && r < 4) type = ["log", "crate", "rock", "log"][r];
        if (type === "whale") type = "shark";
        spawn(g, type, c, s, { hazard: true });
      }
      if (ramp) spawn(g, "ramp", col, s);
      else if (r === 6 || (z === 6 && r % 6 === 3)) spawn(g, "turtle", col, s);
      else {
        const num = number === 0 && r < 5 ? 2 : r % 5 === 0 ? 2 : 1;
        for (let i = 0; i < num; i++)
          spawn(g, "shell", col, s + (i - (num - 1) / 2) * 3.4);
      }
    }
  }
  for (const e of plans)
    if (e.end > start && e.end <= start + 300)
      addSet(e, (type, col, s, props) => spawn(g, type, col, s, props));
}
export function fill(g) {
  while (g.loaded * 300 < g.dist + 115) section(g, g.loaded++);
}
export function newRun() {
  const g = {
    t: 0,
    x: 0,
    to: 0,
    v: 0,
    jump: 0,
    jumpMax: 0.86,
    air: 0,
    height: 0,
    speed: 11.6,
    dist: 0,
    space: 52,
    shield: false,
    inv: 0,
    hit: 0,
    score: 0,
    chain: 0,
    peak: 0,
    shell: 0,
    saved: 0,
    stars: 0,
    zone: 0,
    ended: false,
    objects: [],
    events: [],
    loaded: 0,
    seq: 0,
    loss: "",
    tricks: 0,
    warning: false,
    stage: 0,
    waveEvent: -1,
    encounter: null,
    aim: 0,
    heat: 0,
    fever: 0,
    fevers: 0,
    smashes: 0,
    close: false,
    airLength: airTime,
    bonusRide: false,
    fish: false,
    bounce: 0,
    intro: true,
    eventMiss: false,
    clears: 0,
    wind: 0,
    ramp: false,
    slide: 0,
    zoneScore: 0,
  };
  fill(g);
  return g;
}
export function move(g, dir) {
  if (!g.ended) g.to = clamp(g.to + dir, -extent(g.dist), extent(g.dist));
}
export function leap(g, lift = false) {
  if (g.ended || g.air || (!lift && g.jump > 0)) return false;
  g.jumpMax = lift ? 1.12 : 0.86;
  g.jump = g.jumpMax;
  g.ramp = lift;
  g.events.push([lift ? "ramp" : "jump"]);
  return true;
}
const restore = (g, n) => (g.space = Math.min(65, g.space + n));
const light = new Set([
  "crate",
  "barrel",
  "plank",
  "log",
  "buoy",
  "prism",
  "floe",
  "car",
]);
function power(g, amount) {
  if (!g.fever) g.heat = Math.min(100, g.heat + amount);
}
function points(g, value) {
  const p = value * (g.fever ? 2 : 1);
  g.score += p;
  return p;
}
function flight(g, rescue = false, duration = airTime) {
  g.takeoff = g.height;
  g.air = g.airLength = duration;
  g.saved++;
  if (!rescue) g.shell = 0;
  g.jump = 0;
  g.hit = 0;
  points(g, 250);
  if (!rescue) restore(g, 10);
  let col = g.to;
  for (let i = 0; i < 11 && i * 0.45 + 0.78 < duration - 0.4; i++) {
    const s = g.dist + (i * 0.45 + 0.78) * pace(g.dist) * 1.19,
      n = extent(s);
    if (i % 3 === 2)
      col = col === 0 ? ((g.saved + i) % 2 ? 1 : -1) : col - Math.sign(col);
    col = clamp(col, -n, n);
    spawn(g, "star", col, s);
  }
  g.events.push(["flight", rescue]);
}
function progression(g) {
  const stage = Math.floor(g.dist / 300);
  if (stage !== g.stage) {
    g.zone = stage % 12;
    g.stage = stage;
    restore(g, 10);
    points(g, 300);
    g.zoneScore += 300;
    g.events.push(["zone", g.zone]);
  }
  const e = near(g.dist);
  if (g.encounter && g.dist >= g.encounter.end) {
    const prior = g.encounter;
    if (!g.eventMiss && (!prior.bonus || g.bounce)) {
      if (!prior.bonus) g.clears++;
      const prize = points(g, prior.major ? 500 : prior.bonus ? 125 : 200);
      restore(g, prior.major ? 17 : Math.min(17, 5 + g.dist * 0.003));
      power(g, prior.bonus ? 8 : 19);
      g.events.push(["escape", prize, prior.major]);
      if (prior.major || prior.id === 13) g.bonusRide = true;
    }
    g.waveEvent = -1;
    g.encounter = null;
    g.eventMiss = false;
    g.bounce = 0;
  }
  if (g.dist >= e.warn && !g.encounter) {
    g.encounter = e;
    g.waveEvent = e.id;
    g.events.push([e.bonus ? "good" : "warning", e.id]);
  }
  if (g.encounter) g.aim = target(e, g.dist);
  if (!g.fish && g.dist >= 125 && g.dist < 165) {
    g.fish = true;
    g.events.push(["fish"]);
  }
  if (g.intro && g.dist > 2) {
    g.intro = false;
    if (g.dist < 10) g.events.push(["drop"]);
  }
  // Hold the reward through a warning. Limit airborne time so there is always room to steer before impact.
  const room = (e.first - g.dist - 2) / (pace(g.dist + 180) * 1.19) - 1.75;
  if (!g.air && !g.fever) {
    if (g.heat >= 100 && (!g.bonusRide || room < 1.55)) {
      g.fever = 6;
      g.heat = 0;
      g.fevers++;
      g.events.push(["fever"]);
    } else if (
      !g.encounter &&
      (g.bonusRide || g.shell >= 8) &&
      room >= 1.55 &&
      !g.ramp
    ) {
      const rescue = g.bonusRide;
      g.bonusRide = false;
      flight(g, rescue, Math.min(airTime, room));
    }
  }
}
export function step(g) {
  if (g.ended) return;
  const wasAir = g.air > 0,
    wasJump = g.jump > 0;
  g.t += dt;
  for (let key of ["inv", "jump", "air", "hit", "fever"])
    g[key] = Math.max(0, g[key] - dt);
  if (wasAir && !g.air) {
    g.inv = 1.3;
    g.events.push(["land"]);
  }
  if (wasJump && !g.jump) {
    g.ramp = false;
    g.events.push(["splash"]);
  }
  const old = g.x,
    n = extent(g.dist);
  g.to = clamp(g.to, -n, n);
  g.wind = g.zone === 8 && !g.air ? Math.sin(g.dist * 0.107) * 0.69 : 0;
  if (!g.air && [2, 11].includes(g.waveEvent))
    g.wind += clamp(-g.to, -1, 1) * (g.waveEvent === 2 ? 0.76 : 0.88);
  const target = clamp(g.to * lane + g.wind, -n * lane, n * lane);
  if (g.zone === 5 && !g.air) {
    g.slide = 0.68 * g.slide + 0.056 * (target - g.x);
    g.x = clamp(g.x + g.slide, -n * lane, n * lane);
  } else {
    g.x += (target - g.x) * 0.212;
    g.slide = 0;
  }
  g.v = clamp((g.x - old) / dt, -40, 40);
  const progress = 1 - g.jump / g.jumpMax;
  g.height = g.air
    ? 3.3 * clamp(Math.min(g.airLength - g.air, g.air) / 0.55) +
      g.takeoff * clamp(1 - (g.airLength - g.air) / 0.55)
    : g.jump
      ? (g.ramp ? 3.35 : 2.3) * 4 * progress * (1 - progress)
      : 0;
  g.speed =
    pace(g.dist) * (g.air ? 1.19 : g.fever ? 1.3 : 1) * (1 - g.hit * 0.48);
  g.dist += dt * g.speed;
  if (!g.air) g.space -= dt * (1.09 + Math.min(2.95, g.dist * 0.00079));
  fill(g);
  progression(g);
  for (const o of g.objects) {
    if (o.done) continue;
    const d = o.s - g.dist;
    if (d > 76) continue;
    o.x = shape(o, g.dist);
    const dx = Math.abs(o.x - g.x);
    if (o.hazard) {
      if (o.wide && !o.boss && d < g.speed * 1.82 && d > 0 && !o.called) {
        o.called = true;
        if (!g.air) g.events.push(["whale", o.open]);
      }
      if (d < 0.76 && d > -0.74 && dx < width(o)) {
        if (g.air || g.inv) {
          o.done = true;
          continue;
        }
        if (g.fever && light.has(o.type)) {
          o.done = true;
          o.broken = true;
          g.smashes++;
          points(g, 55);
          restore(g, 1);
          g.events.push(["smash"]);
          continue;
        }
        if (
          low.has(o.type) &&
          !o.maelstrom &&
          g.height >
            (o.type === "whirl" ? 0.25 : o.type === "log" ? 0.57 : 1.07)
        ) {
          if (d > 0.05) continue;
          o.done = true;
          g.tricks++;
          g.chain++;
          points(g, 70);
          power(g, 13);
          restore(g, 2.4);
          g.events.push(["trick", o.type]);
          continue;
        }
        if (g.shield) {
          g.shield = false;
          g.inv = 1.42;
          g.events.push(["block"]);
          o.done = true;
          continue;
        }
        if (o.boss) g.eventMiss = true;
        g.chain = 0;
        g.space -= o.type === "whirl" ? 13 : 18;
        g.hit = 0.77;
        g.inv = 1.38;
        g.loss = o.type;
        g.events.push(["hit", o.type]);
        o.done = true;
      } else if (d < -0.75) {
        o.done = true;
        if (!g.inv && !g.air && dx < width(o) + 0.73 && dx > width(o) + 0.11) {
          points(g, 35);
          power(g, o.type === "shark" ? 18 : 10);
          restore(g, 1);
          g.events.push(["skim"]);
        }
      }
    } else if (Math.abs(d) < 1.09 && dx < 1.17) {
      if (o.type === "pearl") {
        if (g.height > 1.05) {
          o.done = true;
          points(g, 60);
          power(g, 2);
          g.events.push(["pearl", 1 + Math.round((o.s - 141) / 4)]);
        }
        continue;
      }
      if ((o.type === "star" && !g.air) || (o.type !== "star" && g.air))
        continue;
      o.done = true;
      if (o.type === "spring" || o.type === "pod") {
        g.bounce++;
        if (o.type === "spring") {
          leap(g, true);
          g.shield = true;
          g.events.push(["bounce", g.bounce]);
        } else g.events.push(["pod"]);
        restore(g, 3);
      }
      if (o.type === "ramp" || o.type === "whaleride") {
        leap(g, true);
        points(g, 85);
        power(g, 6);
        restore(g, 2);
      }
      if (o.type === "turtle") {
        g.shield = true;
        points(g, 50);
        restore(g, 3);
        g.events.push(["turtle"]);
      }
      if (o.type === "star") {
        g.stars++;
        points(g, 50);
        restore(g, 0.95);
        g.events.push(["star", g.stars]);
      }
      if (o.type === "shell") {
        g.shell = Math.min(8, g.shell + 1);
        points(g, 10 + Math.min(g.chain, 20) * 2);
        power(g, g.chain >= 3 ? 4 : 2);
        g.chain++;
        restore(g, 0.6);
        g.events.push(["shell", g.shell]);
      }
    }
  }
  g.peak = Math.max(g.peak, g.chain);
  g.objects = g.objects.filter(
    (o) => o.s > g.dist - 7 && (!o.done || o.hazard),
  );
  if (g.space > 0 && g.space < 5 && !g.close) {
    g.close = true;
    g.events.push(["close"]);
  }
  if (g.close && g.space >= 16) {
    g.close = false;
    power(g, 30);
    points(g, 200);
    g.events.push(["comeback"]);
  }
  const danger = g.space < 16;
  if (danger && !g.warning) g.events.push(["danger"]);
  g.warning = danger;
  if (g.space <= 0) {
    g.space = 0;
    g.ended = true;
    g.events.push(["end"]);
  }
}
