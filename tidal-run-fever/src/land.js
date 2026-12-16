import * as T from "three";
import {
  group,
  mesh,
  box,
  ball,
  bake,
  cyl,
  ring,
  PI,
  tau,
  object,
} from "./models.js";
import { bend, bank, indexAt, extent } from "./course.js";
const white = 0xfff8e3,
  night = 0x132741,
  red = 0xf43522,
  wood = 0x73341d,
  honey = 0xffc43d,
  aqua = 0x0cffec;
function crystal(p, c, x, y, z, r, h) {
  const m = mesh(p, new T.OctahedronGeometry(), c, x, y, z);
  m.scale.set(r, h, r * 0.81);
  m.rotation.z = Math.sin(x * 24 + y) * 0.245;
  return m;
}
function funnel(p, r, h) {
  for (let i = 0; i < 11; i++) {
    const q = i / 10;
    let a = cyl(
      p,
      i % 2 ? 0x8fa2d8 : 0x506198,
      r * 0.151 * Math.cos(i * 1.83),
      q * h,
      0,
      r * (0.27 + 0.8 * q),
      r * (0.12 + 0.85 * q),
      h * 0.125,
      12,
    );
    a.rotation.z = 0.17 * Math.sin(i * 4);
  }
}
function hull(p, sail = true) {
  const c = sail ? wood : white;
  ball(p, c, 0, 0.454, 0, 2.64, 0.946, 0.922);
  box(p, sail ? 0xbb6032 : 0x128da7, 0, 0.81, 0, 4.49, 0.29, 1.51);
  for (let d of [-1, 1]) {
    box(p, c, d * 2.09, 1, 0, 0.75, 0.679, 1.31).rotation.z = d * 0.26;
    for (let k = -3; k <= 3; k++)
      ball(
        p,
        sail ? honey : night,
        k * 0.49,
        0.669,
        d * 0.838,
        0.098,
        0.098,
        0.042,
      );
  }
  if (sail) {
    for (let j = -1; j <= 1; j++) {
      const x = j * 1.48,
        y = j ? 2.32 : 2.98;
      cyl(p, wood, x, y, 0, 0.056, 0.077, y * 2, 8);
      for (let i = 0; i < 2; i++) {
        const sy = 1.73 + i * (j ? 0.93 : 1.23);
        box(p, wood, x, sy + 0.76, 0.06, 1.41, 0.089, 0.13);
        box(
          p,
          j ? white : 0x242441,
          x,
          sy + 0.274,
          0,
          1.27,
          j ? 0.887 : 1.12,
          0.144,
          0.062,
        );
        if (!j) {
          for (let d of [-1, 1])
            box(p, white, x, sy + 0.18, 0.083, 0.078, 0.89, 0.043).rotation.z =
              d * 0.95;
          ball(p, white, x, sy + 0.32, 0.088, 0.245, 0.248, 0.074);
          for (let d of [-1, 1])
            ball(
              p,
              night,
              x + d * 0.097,
              sy + 0.32,
              0.157,
              0.058,
              0.068,
              0.014,
            );
        }
      }
      box(p, red, x + 0.293, y * 2 - 0.135, 0, 0.614, 0.296, 0.075);
    }
  } else {
    box(p, white, 0, 1.25, 0, 2.186, 0.68, 1.35, 0.105);
    box(p, night, 0, 1.443, 0, 2.19, 0.381, 1.37, 0.096);
    box(p, white, 0, 1.697, 0, 2.46, 0.164, 1.52, 0.059);
    cyl(p, night, 0, 2.02, 0, 0.032, 0.032, 0.63);
  }
}
function hazard(type) {
  const p = group();
  if (type === "cargo") {
    box(p, 0xd73f23, 0, 0.96, 0, 2.16, 1.99, 1.76, 0.09);
    for (let k = -3; k <= 3; k++)
      box(p, 0xff8141, k * 0.297, 0.96, 0.9, 0.12, 1.81, 0.087);
    for (let d of [-1, 1]) {
      box(p, night, d * 1.02, 1, 0.93, 0.132, 2, 0.091);
      box(p, honey, 0, 1 + d * 0.83, 0.98, 2.12, 0.14, 0.09);
    }
    box(p, night, 0, 1, 1.03, 0.84, 0.73, 0.08);
    for (let d of [-1, 1])
      box(p, honey, 0, 1, 1.09, 0.122, 0.78, 0.06).rotation.z = d * 0.81;
  }
  if (type === "breaker") {
    for (let j = 0; j < 5; j++) {
      ball(
        p,
        [0x006da8, 0x049bc8, 0x10c4d0, 0x43e3e8, white][j],
        0,
        0.58 + j * 0.77,
        Math.sin(j * 1.6) * 0.52,
        1.29,
        0.87,
        1.22,
      );
    }
  }
  if (type === "spring") {
    const shell = object("turtle");
    shell.scale.setScalar(1.54);
    p.add(shell);
    for (let j = 0; j < 2; j++)
      ring(
        p,
        j ? honey : aqua,
        0,
        0.08,
        0.02,
        1.4 + j * 0.22,
        0.055,
      ).rotation.x = PI / 2;
  }
  if (type === "pod") {
    ring(p, aqua, 0, 1.39, 0, 1.42, 0.135);
    ring(p, honey, 0, 1.39, 0, 1.2, 0.042);
    for (let d of [-1, 1])
      box(p, white, d * 0.32, 1.4, 0, 0.83, 0.17, 0.16).rotation.z = -d * 0.6;
  }
  if (type === "pearl") {
    ball(p, 0xfff2db, 0, 0, 0, 0.335);
    ball(p, white, -0.1, 0.12, 0.27, 0.092);
    ring(p, 0xff78ad, 0, 0, 0, 0.47, 0.051);
  }
  if (type === "buoy") {
    cyl(p, red, 0, 0.34, 0, 0.57, 0.89, 0.874);
    cyl(p, white, 0, 0.56, 0, 0.625, 0.757, 0.29);
    cyl(p, night, 0, 1, 0, 0.104, 0.137, 0.53);
    ball(p, honey, 0, 1.31, 0, 0.191);
  }
  if (type === "yacht" || type === "ship") {
    hull(p, type === "ship");
    if (type === "yacht")
      p.children.forEach((m) => {
        m.position.x *= 0.425;
        m.scale.x *= 0.425;
      });
  }
  if (type === "plank" || type === "ramp") {
    const top = group(p, 0, 0.34, 0);
    if (type === "ramp") top.rotation.x = 0.39;
    for (let j = -3; j <= 3; j++)
      box(
        top,
        type === "ramp" ? 0x078987 : j % 2 ? 0xad5f27 : 0xbb7839,
        0,
        0,
        j * 0.34,
        2.1,
        0.197,
        0.312,
      );
    for (let d of [-1, 1]) {
      box(
        top,
        type === "ramp" ? 0x72ffc6 : wood,
        d * 0.99,
        0.066,
        0,
        0.12,
        0.161,
        2.44,
      );
      if (type === "ramp")
        for (let j = -1; j <= 1; j++)
          box(
            top,
            white,
            d * 0.324,
            0.119,
            j * 0.636,
            0.822,
            0.062,
            0.154,
          ).rotation.y = -d * 0.55;
      else cyl(top, wood, d * 0.878, 0, 0, 0.126, 0.152, 1.12);
    }
  }
  if (type === "barrel") {
    cyl(p, 0x915229, 0, 0.491, 0, 0.576, 0.637, 1.29, 12);
    for (let k of [0.12, 0.842]) cyl(p, night, 0, k, 0, 0.663, 0.683, 0.16);
  }
  if (type === "wreck") {
    for (let d of [-1, 1])
      box(p, wood, d * 0.589, 0.978, 0, 0.293, 2.42, 1.19).rotation.z =
        -d * 0.285;
    box(p, 0xbb6329, 0, 0.648, 0, 2.08, 0.716, 1.28);
    box(p, red, 0, 1.33, 0.631, 1.99, 0.196, 0.135).rotation.z = -0.255;
  }
  if (type === "car") {
    box(p, 0xff7727, 0, 0.434, 0, 2.164, 0.792, 1.392, 0.22);
    box(p, night, 0, 0.927, 0, 1.452, 0.691, 1.15, 0.18);
    box(p, honey, 0, 1.228, 0, 1.429, 0.127, 1.18, 0.055);
    for (let d of [-1, 1]) {
      ball(p, night, d * 0.648, 0.19, 0.612, 0.292, 0.292, 0.151);
      box(p, white, d * 0.899, 0.48, 0.692, 0.273, 0.143, 0.093);
    }
  }
  if (type === "pillar") {
    box(p, 0x243149, 0, 1.45, 0, 1.43, 3.53, 1.182);
    for (let i = 0; i < 3; i++)
      box(p, honey, 0, 0.59 + i * 0.75, 0.617, 1.4, 0.259, 0.048).rotation.z =
        0.349;
  }
  if (["ice", "floe", "avalanche"].includes(type)) {
    const h = type === "ice" ? 2.73 : type === "floe" ? 0.7 : 4.1;
    const w = type === "avalanche" ? 2.8 : 1.01;
    for (let i = -2; i <= 2; i++)
      crystal(
        p,
        [0xb5faff, 0x29abd9, 0xe1faff][(i + 3) % 3],
        w * i * 0.323,
        -0.041,
        0.322 * Math.sin(i * 4),
        w * 0.455,
        h * (1 - 0.12 * Math.abs(i)),
      );
    box(p, 0x92deff, 0, 0.127, 0, w * 2, 0.39, 1.4, 0.128);
  }
  if (type === "fire") {
    const m = mesh(p, new T.DodecahedronGeometry(1), 0x592332, 0, 0.997, 0);
    m.rotation.z = 0.426;
    for (let j = -2; j <= 2; j++)
      crystal(
        p,
        j % 2 ? 0xff5016 : 0xffab17,
        j * 0.29,
        1.5,
        0.41,
        0.281,
        1.48 - 0.31 * Math.abs(j),
      );
    ring(p, 0xff6129, 0, 0.997, 0.448, 0.881, 0.071);
  }
  if (type === "geyser" || type === "spark") {
    for (let i = -2; i <= 2; i++)
      if (type === "geyser")
        cyl(
          p,
          i % 2 ? 0xffb517 : 0xff4924,
          i * 0.297,
          1.363,
          0,
          0.056,
          0.295,
          3.75 - Math.abs(i) * 0.68,
        );
      else
        box(
          p,
          i % 2 ? honey : white,
          0.245 * Math.sin(i * 1.67),
          1.83 + i * 0.85,
          0,
          0.313,
          1.49,
          0.28,
        ).rotation.z = (i % 2 ? 1 : -1) * 0.66;
  }
  if (type === "twister" || type === "cyclone")
    funnel(p, type === "cyclone" ? 2.68 : 1.12, type === "cyclone" ? 7.5 : 3.9);
  if (type === "jelly") {
    ball(p, 0xf756c4, 0, 0.723, 0, 0.857, 0.546, 0.85);
    ball(p, 0x7b4cff, 0, 0.517, 0, 0.951, 0.277, 0.912);
    for (let k = -3; k <= 3; k++)
      cyl(
        p,
        0xffa2fb,
        k * 0.215,
        0.146,
        0.219 * Math.cos(k),
        0.061,
        0.093,
        0.74,
      );
  }
  if (type === "prism") {
    crystal(p, 0xfc4387, 0, 0.32, 0, 0.94, 0.898);
    ring(p, honey, 0, 0.369, 0, 0.744, 0.076).rotation.x = -PI / 2;
  }
  if (type === "whaleride") {
    ball(p, 0x287b9f, 0, -0.165, 0, 1.12, 0.92, 1.86);
    for (let d of [-1, 1]) {
      ball(p, night, d * 0.728, 0.32, 0.946, 0.08);
      box(p, 0x8effde, d * 0.249, 0.718, 0, 0.631, 0.055, 0.11).rotation.y =
        -d * 0.6;
    }
  }
  if (type === "sweep") {
    for (let j = -3; j <= 3; j++) {
      const arm = object("arm");
      p.add(arm);
      arm.position.set(0.71 * j, -0.46, 0.22 * Math.cos(j * 4));
      arm.scale.set(
        (j % 2 ? 1 : -1) * 0.43,
        0.8 + 0.27 * Math.cos(j * 3),
        0.85,
      );
    }
    ball(p, 0x791278, 0, 0.07, 0, 2.57, 0.64, 0.62);
  }
  if (type === "beast") {
    ball(p, 0x69186b, 0, 0.69, 0, 2.14, 1.89, 1.21);
    for (let d of [-1, 1]) {
      const arm = object("arm");
      p.add(arm);
      arm.position.set(d * 2.1, 0, 0);
      arm.scale.set(d * 0.85, 1.62, 0.9);
      ball(p, 0xffcd34, d * 0.75, 1.42, 1.068, 0.45, 0.44, 0.138);
      ball(p, night, d * 0.75, 1.42, 1.179, 0.241, 0.218, 0.092);
      box(p, night, d * 0.75, 1.781, 1.111, 1.08, 0.124, 0.145).rotation.z =
        d * 0.35;
    }
  }
  return bake(p);
}
export { hazard };
function sideModel(id, alt) {
  const g = group();
  if (id === 1) {
    if (alt) hull(g, false);
    else {
      box(g, wood, 0, 0.16, 0, 5, 0.56, 5);
      box(g, 0xfef3d4, 0, 1.74, 0, 4.3, 3, 4.1);
      box(g, 0x1d8194, 0, 2, 0, 4.36, 1.35, 4.16);
      cyl(g, 0xe64f30, 0, 4.25, 0, 0.019, 3.98, 2.36, 4).rotation.y = PI / 4;
      for (let d of [-1, 1])
        box(g, white, d * 1.568, 2, 2.12, 0.168, 2.47, 0.172);
    }
  }
  if (id === 2) {
    if (alt) hull(g);
    else {
      for (let i = -2; i <= 2; i++)
        box(g, wood, i * 0.946, 1.094, 0, 0.947, 2.86, 3.45).rotation.z =
          0.076 * i;
      cyl(g, wood, 0, 2.84, 0, 0.118, 0.143, 8);
      box(g, night, 1.39, 5.717, 0, 2.77, 1.44, 0.198);
      for (let d of [-1, 1])
        box(g, white, 1.39, 5.717, 0.111, 0.124, 1.57, 0.061).rotation.z =
          0.77 * d;
    }
  }
  if (id === 3) {
    for (let i = 0; i < 7; i++) {
      cyl(
        g,
        i === 6 ? white : i > 3 ? 0x09c9e3 : 0x075890,
        (0.153 * i * i) / 4,
        i * 0.8,
        0,
        2.95,
        3,
        1.38,
        12,
      );
    }
    for (let i = 0; i < 9; i++)
      ball(
        g,
        white,
        0.38,
        5.46,
        i * 0.585 - 2.1,
        0.676,
        0.491 + Math.sin(i) * 0.25,
        0.6,
      );
  }
  if (id === 4) {
    const h = alt ? 13 : 8;
    box(g, alt ? 0x314a78 : 0x1a305c, 0, h / 2, 0, 4.83, h, 4.6);
    for (let i = 0; i < h - 1; i++)
      for (let j = -1; j <= 1; j++) {
        const c = (i + j) % 3 ? 0x4fb4db : 0xffce5c;
        box(g, c, j * 1.44, 1 + i, 2.316, 1.056, 0.537, 0.08);
        box(g, c, -2.421, 1 + i, j * 1.39, 0.08, 0.536, 1.053);
      }
    box(g, 0xf53c6b, 0, h - 0.31, 0, 5, 0.415, 4.81);
  }
  if (id === 5) {
    for (let i = -2; i <= 2; i++)
      crystal(
        g,
        i % 2 ? 0x36ade7 : 0xc5f8ff,
        i * 0.96,
        0.061,
        i * 0.61,
        2.13,
        4 + 2.52 * Math.cos(i * 3 + alt),
      );
  }
  if (id === 6) {
    const b = object("whale");
    g.add(b);
    b.position.y = 0.32;
    b.rotation.z = 0.33;
    b.scale.setScalar(1.34);
  }
  if (id === 7) {
    cyl(g, 0x402034, 0, 2.571, 0, 1.54, 4.441, 5.496, 9);
    cyl(g, 0xff5513, 0, 5.29, 0, 1.554, 1.87, 0.62, 9);
    for (let j = -1; j <= 1; j++) {
      box(g, 0xff8522, j * 0.77, 2.762, 2.87, 0.296, 5.91, 0.174).rotation.x =
        -0.514;
      crystal(
        g,
        0xffb823,
        j * 0.531,
        5.923,
        j * 0.493,
        0.281,
        1.278 + Math.abs(j),
      );
    }
  }
  if (id === 8) {
    if (alt) funnel(g, 3.13, 10);
    else {
      for (let i = -2; i <= 2; i++)
        ball(
          g,
          0x3b415c,
          i * 1.34,
          7.49 + 0.5 * Math.cos(i),
          0,
          2.21,
          1.75,
          2.4,
        );
      const bolt = hazard("spark");
      bolt.scale.set(1.47, 1.35, 1.52);
      g.add(bolt);
    }
  }
  if (id === 9) {
    const a = object("arm");
    g.add(a);
    a.scale.setScalar(alt ? 2.17 : 1.52);
    for (let i = -1; i <= 1; i++)
      ball(g, 0xb549b2, i, 1 + i * i * 0.89, 0, 0.228);
  }
  if (id === 10) {
    for (let i = -2; i <= 2; i++) {
      const k = group(g, i * 0.646, 0, Math.sin(i * 1.2));
      k.rotation.z = -i * 0.272;
      cyl(k, i % 2 ? 0x36cce7 : 0x643ee8, 0, 1.32, 0, 0.14, 0.361, 2.94);
      ball(
        k,
        i % 2 ? 0xed60ff : 0x56ffe8,
        0,
        2.954 + 0.056 * i,
        0,
        0.573,
        0.88,
        0.598,
      );
    }
  }
  if (id === 11) {
    for (let i = -2; i <= 2; i++)
      ball(
        g,
        0xf4f6ff,
        i * 1.26,
        0.59 + 0.66 * Math.cos(i * 2),
        0,
        2.05,
        1.11,
        1.47,
      );
    for (let i = 0; i < 5; i++)
      ring(
        g,
        [0xff4575, 0xffb62b, 0x9af058, 0x24cff9, 0x8051fe][i],
        0,
        1.37,
        0,
        3.7 - i * 0.28,
        0.159,
        PI,
      );
  }
  return bake(g);
}
function arch() {
  const g = group();
  for (let d of [-1, 1]) {
    cyl(g, night, d, 3.66, 0, 0.035, 0.042, 8, 10);
    for (let i = 0; i < 4; i++)
      cyl(g, i % 2 ? white : red, d, i * 1.43 + 0.98, 0, 0.043, 0.045, 0.55, 8);
  }
  box(g, night, 0, 7.677, 0, 2.13, 0.813, 0.51);
  box(g, aqua, 0, 7.372, 0.28, 2.09, 0.142, 0.076);
  for (let i = -5; i <= 5; i++)
    box(g, i % 2 ? white : honey, i * 0.172, 7.839, 0.28, 0.104, 0.312, 0.093);
  return bake(g);
}
export function shore(scene) {
  const cache = new Map(),
    slots = Array.from({ length: 20 }, () => ({}));
  const gate = arch();
  scene.add(gate);
  const bridges = Array.from({ length: 3 }, () => {
    let b = arch();
    scene.add(b);
    return b;
  });
  const skyway = group(scene);
  for (let d of [-1, 1])
    for (let i = 0; i < 3; i++)
      box(
        skyway,
        [0xfb3c67, 0xffdc46, 0x7affdd][i],
        d * (9.4 + i * 0.25),
        0,
        0,
        0.27,
        0.15,
        3.07,
      );
  bake(skyway);
  const rails = Array.from({ length: 22 }, () => {
    const b = skyway.clone();
    scene.add(b);
    return b;
  });
  skyway.visible = false;
  return (g, t, front) => {
    const base = bend(g.dist),
      s0 = Math.floor(g.dist / 10) * 10;
    slots.forEach((slot, i) => {
      const s = s0 + ((i >> 1) - 1) * 10 + (i % 2) * 3.4,
        d = s - g.dist,
        id = indexAt(s),
        sign = i % 2 ? 1 : -1;
      if (slot.m) slot.m.visible = false;
      if (
        front ||
        !id ||
        d < -7 ||
        d > 74 ||
        (sign === 1 &&
          ((id === 1 && s % 300 > 228) ||
            (id === 4 && s % 300 > 64 && s % 300 < 158)))
      )
        return;
      const alt = (Math.round(s / 10) + i) % 2,
        k = id * 2 + alt;
      if (!cache.has(k)) cache.set(k, sideModel(id, alt));
      if (slot.k !== k) {
        if (slot.m) scene.remove(slot.m);
        slot.m = cache.get(k).clone();
        slot.k = k;
        scene.add(slot.m);
      }
      let b = slot.m;
      b.visible = true;
      const inner = extent(s) * 2.85 + 1.45;
      b.position.set(
        bend(s) - base + sign * (inner + 3.45),
        bank(s, 0) + (id === 6 ? 0.87 * Math.sin(t * 2 + s) : -0.09),
        -d,
      );
      b.rotation.y = sign * (0.073 * Math.cos(s) + 0.24);
      b.scale.x = sign;
      if (id === 3) b.scale.z = 1.93;
      if (id === 8 && alt) b.rotation.y = t * 1.51;
      if (id === 9) b.rotation.z = Math.sin(t * 1.57 + s) * 0.18;
      if (id === 10) b.position.y += 0.57 * Math.cos(t + s);
    });
    let bound = Math.round((g.dist + 113) / 300) * 300;
    gate.visible =
      !front && bound > 0 && bound - g.dist < 74 && bound - g.dist > -7;
    if (gate.visible) {
      gate.position.set(bend(bound) - base, 0, g.dist - bound);
      gate.scale.x =
        (Math.max(extent(bound - 0.1), extent(bound)) + 0.67) * 2.85;
    }
    const first = Math.floor(g.dist / 100) * 100;
    bridges.forEach((b, i) => {
      const s = first + i * 100 + 64,
        z = indexAt(s);
      b.visible =
        !front && s - g.dist > -6 && s - g.dist < 70 && [2, 4].includes(z);
      if (b.visible) {
        b.scale.set((extent(s) + 0.7) * 2.85, 1.11, 2.13);
        b.position.set(bend(s) - base, 0, g.dist - s);
      }
    });
    rails.forEach((b, i) => {
      const s = Math.floor(g.dist / 3) * 3 + (i - 1) * 3;
      b.visible = !front && indexAt(s) === 11;
      if (b.visible) {
        b.position.set(bend(s) - base, bank(s, 0), g.dist - s);
        b.rotation.x = Math.atan((bank(s + 1, 0) - bank(s - 1, 0)) * 0.5);
        b.rotation.y = -Math.atan((bend(s + 1) - bend(s - 1)) * 0.5);
      }
    });
  };
}
