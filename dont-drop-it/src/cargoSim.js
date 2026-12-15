import * as C from "cannon-es";
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const types = [
  "西瓜",
  "纸箱",
  "篮球",
  "小猪",
  "果冻",
  "蛋糕",
  "古董",
  "橡皮鸭",
  "鱼缸",
  "椅子",
  "金戒指",
  "瞌睡老板",
];
export const zones = [
  "奶油农场",
  "汽水海岸",
  "积木街区",
  "薄荷雪岭",
  "糖果工厂",
  "天空游乐园",
  "月球基地",
];
export const orders = [
  ["西瓜大丰收", 0],
  ["纸箱摩天楼", 1],
  ["蹦跳篮球队", 2],
  ["小猪出逃记", 3],
  ["草莓婚礼", 5],
  ["搬家大作战", 9, 1],
  ["抹茶大果冻", 4],
  ["冰上水族馆", 8],
  ["古董专列", 6],
  ["小鸭狂想曲", 7, 2],
  ["老板在午睡", 11, 1],
  ["滚动的婚戒", 10],
  ["零重力拼盘", 0, 2, 4],
  ["月球大派送", 3, 6, 7],
];
export const trucks = [
  ["番茄皮卡", 0, 0xf34832, 1, 1],
  ["蓝莓小巴", 320, 0x3874fe, 0.9, 1.2],
  ["柠檬搬家王", 660, 0xffb611, 1.13, 0.82],
  ["薄荷邮差", 1120, 0x13b798, 1.06, 1.08],
];
export const stepSize = 1 / 90;
export function route(n) {
  const zone = n >> 1,
    len = 580 + 30 * n,
    time = Math.round(len / (7.25 + 0.12 * n) + 8),
    bumps = [];
  for (
    let i = 0, s = 48;
    s < len - 23;
    i++, s += 54 + ((i * 7 + n * 11) % 29)
  ) {
    const k = (i + zone + n) % 5;
    const [width, h, name, safe] = [
      [8, 0.64, "小拱桥", 11],
      [13, 1.1, "长跳坡", 12],
      [7, 0.56, "减速带", 10],
      [17, -1.72, "下沉路", 13],
      [9, 0.84, "波浪坡", 10],
    ][k];
    for (let j = 0; j < (k === 4 ? 3 : k === 2 ? 2 : 1); j++)
      bumps.push({
        s: s + j * (width + 2),
        w: width,
        h: h * (1 + n * 0.014),
        safe: safe - (zone === 6 ? 2 : 0),
        name,
      });
  }
  function y(s) {
    let height = 0.83 * Math.sin(s * 0.061) + 1.15 * Math.sin(s * 0.031 + n);
    for (const b of bumps)
      if (s > b.s && s < b.s + b.w)
        height += b.h * Math.sin((Math.PI * (s - b.s)) / b.w) ** 2;
    return height;
  }
  const x = (s) => Math.sin(s * 0.045 + n) * 5.1 + Math.sin(s * 0.024) * 7;
  const pitch = (s) => Math.atan((y(s + 1.65) - y(s - 1.65)) / 3.3);
  const yaw = (s) => -Math.atan((x(s + 1) - x(s - 1)) * 0.5);
  return { zone, n, len, time, bumps, y, x, pitch, yaw };
}
export function delivery(n = 0, vehicle = 0) {
  const road = route(n),
    truck = trucks[vehicle],
    world = new C.World({ gravity: new C.Vec3(0, -13, 0) });
  world.solver.iterations = 9;
  world.defaultContactMaterial.friction = 0.43;
  const base = new C.Body({ mass: 0 });
  function wall(x, y, z, a, b, c) {
    base.addShape(
      new C.Box(new C.Vec3(a / 2, b / 2, c / 2)),
      new C.Vec3(x, y, z),
    );
  }
  wall(0, -0.13, 0, 3.32, 0.26, 4.1);
  wall(0, 0.21 * truck[4], 2.02, 3.36, 0.42 * truck[4], 0.11);
  wall(0, 0.78, -2, 3.36, 1.56, 0.15);
  for (let x of [-1.62, 1.62])
    wall(x, 0.25 * truck[4], 0, 0.13, 0.5 * truck[4], 4);
  world.addBody(base);
  let list = orders[n].slice(1),
    items = [],
    count = list[0] === 5 || list[0] === 10 ? 1 : list[0] === 1 ? 12 : 9;
  if (n === 10) count = 7;
  const g = {
    n,
    vehicle,
    road,
    items,
    time: road.time,
    v: 0,
    s: 0,
    t: 0,
    save: 0,
    slow: 0,
    cd: 0,
    live: count,
    loss: 0,
    stars: 0,
    out: "",
    fall: 0,
    tilt: 0,
    air: 0,
    lift: 0,
    bonus: 0,
  };
  for (let i = 0; i < count; i++) {
    const k = n === 10 ? (i ? 1 : 11) : list[i % list.length],
      big = count === 1,
      r = big ? 0.91 : 0.465;
    const block = [1, 4, 8, 9, 11].includes(k),
      h = k === 5 ? 1.05 : block ? 0.45 : k === 6 ? 0.55 : r;
    const shape =
      block || k === 5 ? new C.Box(new C.Vec3(r, h, r)) : new C.Sphere(r);
    const b = new C.Body({
      mass: k === 7 ? 0.56 : k === 6 ? 1.32 : 1,
      shape,
      angularDamping: k === 2 ? 0.24 : 0.69,
      linearDamping: 0.24,
    });
    const m = new C.Material();
    world.addContactMaterial(
      new C.ContactMaterial(world.defaultMaterial, m, {
        friction: block ? 0.48 : 0.32,
        restitution: k === 2 ? 0.78 : k === 7 ? 0.5 : k === 0 ? 0.19 : 0.08,
      }),
    );
    base.material = world.defaultMaterial;
    b.material = m;
    b.position.set(
      big ? 0 : ((i % 3) - 1) * 1.015,
      h + 0.025 + (i >= 9 ? 0.93 : 0),
      big ? -0.35 : ((Math.floor(i / 3) % 3) - 1) * 1.09,
    );
    world.addBody(b);
    const item = {
      k,
      b,
      r,
      h,
      integrity: 100,
      lost: false,
      danger: false,
      cd: 0,
    };
    b.addEventListener("collide", (e) => {
      let impulse = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (item.cd <= 0 && [5, 6, 8, 11].includes(k) && impulse > 4.4) {
        item.integrity -= Math.min(65, Math.round((impulse - 4) * 9));
        item.cd = 0.45;
      }
    });
    items.push(item);
  }
  function tick(gas, brake, notify = () => {}) {
    if (g.out) return;
    const dt = stepSize,
      { x, y, pitch, yaw } = road,
      ice = road.zone === 3;
    g.t += dt;
    g.time -= dt;
    g.cd -= dt;
    g.slow -= dt;
    const slope = pitch(g.s),
      a = brake ? (ice ? -8 : -13) : gas ? 5.65 * truck[3] : -2.85;
    if (g.air > 0) {
      g.air = Math.max(0, g.air - dt);
      g.lift = Math.sin((g.air * Math.PI) / 0.63) * 0.79;
    }
    const prev = g.v;
    g.v = clamp(g.v + (a - 2.9 * Math.sin(slope)) * dt, 0, 18 * truck[3]);
    const accel = (g.v - prev) / dt;
    g.s += dt * g.v;
    const s = g.s,
      avg = (z) => (y(z - 1.5) + y(z + 1.5)) * 0.5;
    const vert =
      ((avg(s + 1.4) + avg(s - 1.4) - 2 * avg(s)) / 1.96) * g.v * g.v;
    const curve = (yaw(s + 1) - yaw(s - 1)) * 0.5 * g.v * g.v;
    g.tilt += (clamp(-curve * 0.013, -0.22, 0.22) - g.tilt) * 0.08;
    world.gravity.set(
      curve * 1.44,
      -(road.zone === 6 ? 7 : 13) - clamp(vert * 0.72, -31, 30),
      accel * 1.22 + Math.sin(slope) * 12,
    );
    for (let i = 0; i < count; i++) {
      const { k, b, lost } = items[i];
      if (lost) continue;
      if (k === 3) {
        b.velocity.x += dt * 2.45 * Math.sin(i + g.t * 3);
        if ((g.t + i * 0.6) % 3 < dt && b.position.y < 0.55)
          b.velocity.y = 2.45;
      }
      if (
        k === 2 &&
        g.v > 3 &&
        (g.t + i * 0.3) % 2.75 < dt &&
        b.position.y < 0.6
      )
        b.velocity.y = 2.08;
    }
    for (const r of road.bumps) {
      const peak = r.s + r.w * 0.43;
      if (s >= peak && s - dt * g.v < peak) {
        if (r.name === "长跳坡" && g.v >= 7.3) {
          g.air = 0.63;
          if (g.v <= r.safe + 0.08) {
            g.bonus += 15;
            notify("jump");
          }
        }
        const kick = clamp((g.v - r.safe + 0.7) * 0.89, 0, 7);
        if (kick > 0)
          for (let i = 0; i < count; i++) {
            const o = items[i];
            if (o.lost) continue;
            const u = o.b.velocity;
            u.y +=
              kick *
              (0.7 + 0.18 * Math.cos(i * 7 + s)) *
              (o.k === 2 ? 1.24 : 1);
            u.z += kick * (0.24 + 0.16 * Math.sin(i + s));
            u.x += kick * 0.23 * Math.cos(i * 9 + s);
          }
      }
    }
    world.step(dt);
    for (let o of items) {
      const { b, k } = o,
        p = b.position;
      if (o.lost) continue;
      o.cd -= dt;
      if (
        k === 5 &&
        Math.abs(
          b.quaternion.w * b.quaternion.w + b.quaternion.y * b.quaternion.y,
        ) < 0.76
      )
        o.integrity -= dt * 48;
      if (
        k === 8 &&
        Math.abs(
          b.quaternion.w * b.quaternion.w + b.quaternion.y * b.quaternion.y,
        ) < 0.74
      )
        o.integrity -= dt * 16;
      if (
        p.z > 2.34 ||
        p.z < -2.58 ||
        Math.abs(p.x) > 1.98 ||
        p.y < -0.32 ||
        o.integrity <= 0
      ) {
        o.lost = true;
        g.live--;
        g.loss++;
        world.removeBody(b);
        notify("loss", o);
        continue;
      }
      const risk = p.z > 1.54 || Math.abs(p.x) > 1.38;
      if (!o.danger && g.cd <= 0 && risk && p.y > o.h + 0.18) {
        g.cd = 4;
        g.slow = 0.72;
        o.danger = true;
        notify("danger", o);
      }
      if (o.danger && !risk && p.y < o.h + 0.17) {
        o.danger = false;
        g.save++;
        notify("save", o);
      }
    }
    if (Math.abs(g.tilt) > 0.046 && g.v > 17.25) g.fall += dt;
    else g.fall = Math.max(0, g.fall - dt);
    if (g.fall > 1.26) g.out = "车辆侧翻";
    else if (g.live === 0) g.out = "货物全掉了";
    else if (g.time <= 0) g.out = "配送超时";
    else if (g.s >= road.len) {
      const ratio =
        items.reduce((a, o) => a + (o.lost ? 0 : o.integrity), 0) /
        (count * 100);
      g.stars = ratio >= 0.999 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.3 ? 1 : 0;
      g.perfect = g.stars === 3 && g.time > road.time * 0.12;
      g.out = g.stars
        ? g.perfect
          ? "完美配送！"
          : "送达成功！"
        : "货物不足三成";
      g.pay = g.stars
        ? g.stars * 68 +
          g.save * 20 +
          g.bonus +
          Math.floor(g.time) +
          (g.perfect ? 55 : 0)
        : 0;
    }
  }
  return { g, tick };
}
