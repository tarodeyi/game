const maps = [
  {
    name: "锈港封锁区",
    grade: "入门",
    turn: 140,
    seed: 461,
    ground: "#ae6846",
    asphalt: "#484644",
    roof: "#6a4637",
    accent: "#ed9c4d",
    threat: 1,
  },
  {
    name: "余烬旧城",
    grade: "进阶",
    turn: 187,
    seed: 837,
    ground: "#885049",
    asphalt: "#413f49",
    roof: "#59414a",
    accent: "#ff9755",
    threat: 1.25,
  },
  {
    name: "雾湾工业带",
    grade: "挑战",
    turn: 210,
    seed: 122,
    ground: "#5a7069",
    asphalt: "#303e42",
    roof: "#405255",
    accent: "#ecc46c",
    threat: 1.48,
  },
];
const stage = 2700,
  finish = 11250,
  metre = 0.15,
  carColors = ["#ff9d21", "#72bedb", "#e16253", "#c99fe7"],
  bots = ["你", "蓝鲸", "野火", "幽灵"];
let zone = 0,
  map,
  legs,
  things,
  scenery,
  trucks,
  me,
  clock,
  fx,
  skids,
  result;
function smooth(t) {
  return 0.5 - 0.5 * cos(pi * clamp(t, 0, 1));
}
function road(y) {
  const j = clamp(Math.floor(y / stage), 0, 3),
    k = legs[j],
    d = y - j * stage;
  const x =
    mix(k.from, k.x, smooth((d - 245) / 620)) +
    k.dog * smooth((d - 2060) / 600);
  const u = smooth((d - 790) / 465) * smooth((2150 - d) / 465);
  return {
    x,
    b: x + k.side * 220 * u,
    w: 118 - u * 39,
    v: 64,
    side: k.side,
    j,
    d,
    u,
  };
}
function limit(x, a, b) {
  return clamp(x, a - b, a + b);
}
function route(x, y, space = 0) {
  const { x: a, b, w, v } = road(y),
    p = limit(x, a, w - space),
    q = limit(x, b, v - space);
  return Math.abs(x - p) < Math.abs(x - q) ? p : q;
}
function build() {
  map = maps[zone];
  legs = [];
  things = [];
  scenery = [];
  fx = [];
  skids = [];
  result = null;
  let rand = dice(map.seed),
    dir = zone === 1 ? -1 : 1,
    from = 0;
  function add(type, x, y, opt = {}) {
    things.push({ type, x, y, used: 0, phase: rand() * 6, ...opt });
  }
  for (let j = 0; j < 4; j++) {
    let side = [-1, 1, 1, -1][(j + zone) % 4],
      x = from + dir * map.turn * (0.85 + rand() * 0.32),
      dog = dir * (j === 3 ? 0 : map.turn * (j === 1 ? 0.6 : -0.87));
    legs.push({ from, x, dog, side });
    from = x + dog;
    dir *= -1;
  }
  for (let j = 0; j < 4; j++) {
    const y = j * stage,
      { side, x } = legs[j];
    let crate = (d, f) => add("crate", road(y + d).x + f, y + d);
    crate(330, j ? side * 30 : -24);
    crate(715, 0);
    add("crew", x + side * 220, y + 1420, { role: j });
    for (let d of [1200, 1655]) add("crate", road(y + d).b, y + d);
    crate(1910, -side * 25);
    crate(2480, side * 35);
    for (let d of [510, 2230])
      add("wreck", road(y + d).x + (d === 510 ? -1 : 1) * side * 64, y + d);
    for (let k = 0; k < 3; k++) {
      const cy = y + [932, 1440, 2400][k];
      for (let i = 0; i < (k === 1 ? 10 : 5) * map.threat; i++) {
        let s = cy + rand() * 236 - 80;
        add("swarm", road(s).x + (rand() - 0.5) * (k === 1 ? 128 : 181), s);
      }
    }
    if (j > 0 || zone > 0) add("giant", x, y + 1735, { side });
    if (zone > 0) add("wreck", x + side * 40, y + 1250);
  }
  for (let y = -900; y < finish + 960; y += 95) {
    for (let sign of [-1, 1]) {
      const r = road(y),
        x =
          (sign < 0
            ? Math.min(r.x - r.w, r.b - r.v)
            : Math.max(r.x + r.w, r.b + r.v)) +
          sign * (68 + rand() * 75);
      scenery.push({
        x,
        y,
        sign,
        kind: Math.floor(rand() * 6),
        seed: rand() * 1e6,
        w: 63 + rand() * 80,
      });
    }
  }
  trucks = carColors.map((col, i) => ({
    x: [-26, 31, -81, 84][i],
    y: i === 0 ? 0 : [0, 42, 47, -13][i],
    a: 0,
    v: 0,
    slip: 0,
    i,
    col,
    hp: 100,
    boxes: 0,
    crew: 0,
    roles: 0,
    level: 0,
    boost: 0,
    immune: 0,
    pulse: 0,
    cd: 0,
    charge: 0,
    drifting: false,
    done: 0,
    hit: 0,
    braking: false,
    off: false,
    repelled: 0,
  }));
  me = trucks[0];
  clock = -2.8;
}
const roles = ["修理工", "电气师", "领航员", "急救员"],
  bonuses = [
    "修复 35 · 持续维护",
    "脉冲范围扩大",
    "极速提升 8%",
    "装甲修复 55",
  ];
const levels = ["旧卡车", "扩建车厢", "加固装甲", "脉冲塔"];
function pickup(p, o) {
  const i = p.i;
  if (o.type === "crew") {
    p.crew++;
    p.roles |= 1 << o.role;
    p.hp = Math.min(100, p.hp + [35, 10, 10, 55][o.role]);
    if (!i) notify(roles[o.role] + "上车 · " + bonuses[o.role], 2);
  } else {
    p.boxes++;
    const stage = p.boxes >= 6 ? 3 : p.boxes >= 3 ? 2 : 1;
    const upgrade = stage > p.level;
    if (upgrade) {
      p.level = stage;
      p.hp = Math.min(100, p.hp + 12);
    } else if (p.level === 3) {
      p.boost = 1.25;
      p.hp = Math.min(100, p.hp + 5);
    } else p.hp = Math.min(100, p.hp + 4);
    if (!i)
      notify(
        upgrade
          ? "改装完成 · " + levels[stage]
          : stage === 3
            ? "物资 · 提速修复"
            : "物资 +1 · " + p.boxes + " / " + (stage === 1 ? 3 : 6),
        upgrade ? 1.5 : 0.85,
      );
  }
  if (!i) {
    burst(p.x, p.y, "#7dffdf", 14);
    sound("supply");
  }
}
function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    let a = Math.random() * pi * 2,
      s = 30 + Math.random() * 75;
    fx.push({
      x,
      y,
      vx: s * cos(a),
      vy: s * sin(a),
      color,
      t: 0.45,
      life: 0.45,
      size: 1 + 3 * Math.random(),
    });
  }
}
function harm(p, amount, factor) {
  if (p.immune > 0 || p.hp <= 0) return;
  p.hp = Math.max(0, p.hp - Math.ceil(amount * (p.level >= 2 ? 0.6 : 1)));
  p.immune = 0.6;
  p.v *= factor;
  p.hit = 0.34;
  if (!p.i) {
    sound("crash");
    burst(p.x, p.y, "#ff8042", 9);
    notify("装甲受损  −" + Math.ceil(amount * (p.level >= 2 ? 0.6 : 1)), 0.67);
  }
}
function enemyX(o) {
  if (o.type === "giant") return o.x + 51 * sin(clock * 2.5 + o.phase);
  if (o.type === "swarm") return o.x + 16 * sin(clock * 3.9 + o.phase);
  return o.x;
}
function contact(p) {
  const mask = 1 << p.i,
    range = p.roles & 2 ? 152 : 106;
  let fire = false;
  for (let o of things) {
    let dy = o.y - p.y;
    if (dy < -42 || dy > range || o.used & mask) continue;
    let dx = Math.abs(enemyX(o) - p.x);
    if (
      o.type === "swarm" &&
      p.level >= 3 &&
      p.pulse <= 0 &&
      dx * dx + dy * dy < range * range
    ) {
      fire = true;
      break;
    }
  }
  if (fire) {
    p.pulse = p.roles & 2 ? 1.1 : 1.75;
    for (let o of things)
      if (
        o.type === "swarm" &&
        !(o.used & mask) &&
        Math.abs(o.y - p.y) < range &&
        Math.hypot(o.y - p.y, enemyX(o) - p.x) < range
      ) {
        o.used |= mask;
        p.repelled++;
        if (!p.i) burst(o.x, o.y, "#b0f26a", 4);
      }
    if (!p.i) {
      fx.push({ x: p.x, y: p.y, t: 0.4, life: 0.4, ring: range });
      sound("pulse");
    }
  }
  for (let o of things) {
    if (Math.abs(o.y - p.y) > 31 || o.used & mask) continue;
    if (p.hp <= 0) break;
    let dx = Math.abs(enemyX(o) - p.x);
    if (o.type === "crew" || o.type === "crate") {
      if (dx < (o.type === "crew" ? 59 : 40)) {
        o.used |= mask;
        pickup(p, o);
      }
    } else if (o.type === "swarm" && dx < 20) {
      o.used |= mask;
      harm(p, 6, 0.83);
    } else if (o.type === "wreck" && dx < 32) {
      o.used |= mask;
      harm(p, 14, 0.54);
    } else if (o.type === "giant" && dx < 43) {
      o.used |= mask;
      harm(p, 24, 0.38);
    }
  }
}
function computer(p) {
  const next = road(p.y + 108),
    k = next.j;
  const detour = (p.i + k + zone) % 3 === 0 || p.hp < 30;
  let target = detour ? next.b : next.x + (p.i - 2) * 31;
  for (let o of things) {
    if (o.y < p.y || o.y > p.y + 139 || o.used & (1 << p.i)) continue;
    if (o.type === "crate" && Math.abs(target - o.x) < 46) target = o.x;
    if (o.type === "wreck" && Math.abs(target - o.x) < 42)
      target += target > o.x ? 47 : -47;
  }
  for (let q of trucks) {
    if (
      q === p ||
      q.done ||
      q.hp <= 0 ||
      q.y < p.y ||
      q.y - p.y > 77 ||
      Math.abs(q.x - p.x) > 38
    )
      continue;
    let side = q.x > p.x ? -1 : 1;
    if (Math.abs(route(q.x + side * 41, p.y + 62, 17) - q.x) < 29) side = -side;
    target = mix(target, q.x + side * 40, 0.45);
    break;
  }
  return clamp(Math.atan2(target - p.x, 92) / 0.94, -1, 1);
}
function drive(p, dt, steer, brake) {
  if (p.done || p.hp <= 0) return;
  for (let key of ["boost", "immune", "hit", "pulse", "cd"])
    p[key] = Math.max(0, p[key] - dt);
  if (p.roles & 1) p.hp = Math.min(100, p.hp + dt * 0.85);
  if (brake && Math.abs(steer) > 0.32 && p.v > 94 && !p.cd)
    p.charge = Math.min(0.7, p.charge + dt);
  if (!brake) {
    if (p.charge >= 0.22) {
      p.boost = 1.12;
      p.cd = 2.35;
      if (!p.i) {
        notify("甩尾出弯 · 提速", 0.92);
        sound("drift");
      }
    }
    p.charge = 0;
  }
  p.braking = brake;
  const angle = steer * (brake ? 1.21 : 0.96);
  p.a = mix(p.a, angle, 1 - Math.exp(-dt * (brake ? 12 : 7)));
  p.slip = mix(p.slip, p.a, 1 - Math.exp(-dt * (brake ? 6 : 12)));
  const top = p.i ? [0, 218, 228, 237][p.i] + zone * 6 : 252;
  let target =
    top * (p.boost ? 1.29 : 1) * (p.roles & 4 ? 1.08 : 1) * (brake ? 0.57 : 1);
  const r = road(p.y);
  if (r.u > 0.6 && Math.abs(p.x - r.b) < r.v) target *= 0.87;
  if (p.i)
    target *=
      1 +
      clamp((me.y - p.y - 115) / 3400, 0, 0.14) *
        clamp((finish - p.y) / 1450, 0, 1);
  if (p.off) target *= 0.55;
  p.v = mix(p.v, target, 1 - Math.exp(-dt * (brake ? 5 : 2)));
  const prev = p.y;
  p.x += dt * sin(p.slip) * p.v;
  p.y += dt * cos(p.slip) * p.v;
  const boundary = route(p.x, p.y, 15),
    penalty = Math.abs(p.x - boundary);
  if (penalty > 0.01) {
    if (!p.off && p.v > 165) {
      p.v *= 0.71;
      if (!p.i) {
        burst(p.x, p.y, "#f5c282", 5);
        sound("bump");
      }
    }
    p.x = boundary;
    p.off = true;
  } else p.off = false;
  contact(p);
  if (p.y >= finish && p.hp > 0)
    p.done = clock - (dt * (p.y - finish)) / (p.y - prev);
}
function rank() {
  return (
    1 +
    trucks
      .slice(1)
      .filter(
        (p) =>
          p.hp > 0 &&
          (p.done ? !me.done || p.done < me.done : !me.done && p.y > me.y),
      ).length
  );
}
function step(dt, steer, brake) {
  clock += dt;
  if (clock < 0) return;
  for (let p of trucks) drive(p, dt, p.i ? computer(p) : steer, !p.i && brake);
  // Separate adjacent trucks on the road, with less lateral kick for the player.
  for (let pass = 0; pass < 2; pass++)
    for (let p of trucks)
      for (let q of trucks) {
        if (q.i <= p.i || p.done || q.done || p.hp <= 0 || q.hp <= 0) continue;
        const dy = p.y - q.y;
        if (Math.abs(dy) >= 50) continue;
        const dx = p.x - q.x;
        let gap = 32 * Math.sqrt(1 - (dy * dy) / 2500);
        if (Math.abs(dx) >= gap) continue;
        const push = (dx < 0 ? -1 : 1) * (gap - Math.abs(dx));
        const part = push * (p.i ? 0.5 : 0.17);
        const ax = route(p.x + part, p.y, 15);
        const bx = route(q.x - push + (ax - p.x), q.y, 15);
        p.x = route(p.x + push + (bx - q.x), p.y, 15);
        q.x = bx;
      }
  for (let f of fx) {
    f.t -= dt;
    if (!f.ring) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
  }
  fx = fx.filter((f) => f.t > 0);
  if (me.done || me.hp <= 0)
    result = { rank: rank(), success: !!me.done && rank() === 1 };
}
