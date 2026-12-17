import * as T from "three";
import { group, bake, cyl, box, ball, PI, tau, mesh, ring } from "./geo.js";
import { pup } from "./cast.js";
import { powers } from "./race.js";
const ink = 0x172340,
  yellow = 0xffbf0b,
  white = 0xfffaea,
  red = 0xfa3024,
  green = 0x80cf28;
export function car(color, n = 0) {
  const p = group(),
    g = group(p),
    dark = 0x101831,
    glass = 0x173356,
    trim = [white, yellow, white, ink, white, 0x7ffff7, 0xffb510][n % 7];
  box(g, ink, 0, 0.29, 0, 2.01, 0.27, 4.07, 0.11);
  box(g, color, 0, 0.53, 0, 2.09, 0.57, 4.06, 0.205);
  const cab = box(g, glass, 0, 0.895, 0.033, 1.783, 0.73, 2.12, 0.31);
  box(g, color, 0, 1.21, 0, 1.53, 0.166, 1.52, 0.087);
  box(g, color, 0, 0.75, -1.24, 1.79, 0.195, 1.5, 0.064).rotation.x = 0.113;
  for (const d of [-1, 1]) {
    box(g, trim, d * 0.19, 0.82, -1.49, 0.166, 0.024, 0.94).rotation.x = 0.113;
    box(g, trim, d * 0.19, 1.297, 0, 0.17, 0.019, 1.26);
    box(g, trim, d * 0.19, 0.821, 1.54, 0.17, 0.014, 0.805);
    box(
      g,
      0xfffaab,
      d * 0.69,
      0.585,
      -2.002,
      0.5,
      0.151,
      0.102,
      0.042,
    ).rotation.z = d * 0.12;
    box(g, 0xff0033, d * 0.675, 0.579, 2.028, 0.61, 0.159, 0.082, 0.036);
    box(g, 0xff6e37, d * 0.692, 0.581, 2.083, 0.451, 0.062, 0.028);
    box(g, ink, d * 0.567, 0.923, 1.656, 0.062, 0.37, 0.231);
    box(g, color, d * 1.007, 0.952, -0.626, 0.26, 0.154, 0.235, 0.059);
    box(g, 0x90d9ff, d * 0.854, 0.977, 0.06, 0.026, 0.057, 1.24).rotation.x =
      0.18;
    cyl(g, ink, d * 0.71, 0.262, 2.034, 0.123, 0.123, 0.185).rotation.x =
      PI / 2;
    cyl(g, 0xff8637, d * 0.71, 0.262, 2.132, 0.082, 0.082, 0.062).rotation.x =
      PI / 2;
    for (let u of [-1, 1]) {
      cyl(
        g,
        dark,
        d * 0.967,
        0.354,
        u * 1.234,
        0.379,
        0.379,
        0.311,
        17,
      ).rotation.z = PI / 2;
      cyl(
        g,
        trim,
        d * 1.13,
        0.354,
        u * 1.234,
        0.248,
        0.248,
        0.026,
        12,
      ).rotation.z = PI / 2;
      cyl(
        g,
        ink,
        d * 1.15,
        0.354,
        u * 1.234,
        0.171,
        0.171,
        0.023,
        9,
      ).rotation.z = PI / 2;
      box(g, color, d * 0.84, 0.954, u * 0.77, 0.102, 0.58, 0.104).rotation.x =
        u * 0.39;
    }
  }
  box(g, ink, 0, 0.427, -2.03, 0.968, 0.214, 0.081, 0.038);
  box(g, white, 0, 0.46, 2.049, 0.432, 0.161, 0.048);
  if (n === 1) {
    for (let h of [-1, 1]) {
      box(g, trim, h * 0.83, 0.32, 1.9, 0.17, 0.053, 0.8);
      box(g, trim, h * 0.77, 1.23, 1.71, 0.072, 0.25, 0.53);
    }
    g.scale.y = 0.92;
  }
  if (n === 2) {
    for (let h of [-1, 1]) {
      ball(g, white, h * 0.36, 1.49, 0.41, 0.19, 0.288, 0.18);
      ball(g, 0xff709b, h * 0.36, 1.51, 0.531, 0.104, 0.177, 0.061);
    }
    box(g, white, 0, 0.782, 1.993, 1.37, 0.075, 0.21);
  }
  if (n === 5) {
    for (let h of [-1, 1]) {
      box(g, 0x71fffe, h * 1.027, 0.46, 0.08, 0.087, 0.129, 3.22);
      box(g, 0x11e7fa, h * 0.548, 0.76, 2.039, 1.02, 0.099, 0.111);
    }
    g.scale.y = 0.86;
  }
  if (n === 6) {
    box(g, trim, 0, 1.31, 1.71, 2.23, 0.137, 0.392);
    for (let h of [-1, 1]) {
      cyl(g, ink, h * 0.39, 0.36, 2.15, 0.144, 0.144, 0.31).rotation.x = PI / 2;
      cyl(g, 0x66f8ff, h * 0.39, 0.36, 2.32, 0.092, 0.092, 0.11).rotation.x =
        PI / 2;
    }
  }
  if (n !== 2)
    box(g, n % 2 ? color : ink, 0, 1.106, 1.736, 2.12, 0.093, 0.44, 0.033);
  if (n === 3) {
    g.scale.y = 1.24;
    box(g, ink, 0, 1.348, 0.061, 1.57, 0.126, 1.64);
  }
  if (n === 4 || n === 6) {
    g.scale.y = 0.89;
    for (let d of [-1, 1])
      box(g, trim, d * 0.865, 1.178, 1.73, 0.092, 0.406, 0.473);
  }
  if (n === 1 || n === 5) box(g, trim, 0, 1.31, -0.31, 1.51, 0.058, 0.23);
  return bake(p);
}
function tree(p, x, h, z) {
  cyl(p, 0x995631, x, h * 0.46, z, 0.16, 0.263, h * 0.92, 8);
  const leaf = (c, a, b, r) =>
    mesh(p, new T.IcosahedronGeometry(r, 1), c, x + a, b * h, z);
  leaf(0x249958, 0, 0.88, 1.61);
  leaf(0x5fc63b, 0.44, 1.09, 1.45);
  leaf(0x8ddb39, -0.46, 1.24, 1.14);
}
function house(p, z, i) {
  const c = [0xffaa5b, 0xff7273, 0x54c4cb, 0xd56b8b, 0xffdb83, 0x979bef][
      (z + i * 2) % 6
    ],
    h = [5.7, 5, 13, 7, 16, 11, 8, 9][z] + i * 2.36;
  box(p, c, 0, h / 2, 0, 7, h, 8);
  box(p, white, 0, h + 0.04, 0, 7.38, 0.425, 8.38);
  for (let j = 0; j < Math.min(5, Math.floor(h / 2)); j++) {
    for (let k = -1; k <= 1; k++) {
      box(p, ink, 3.51, 1.49 + j * 2.11, k * 2.31, 0.082, 1.39, 1.33);
      box(p, 0x83cced, 3.57, 1.68 + j * 2.11, k * 2.31, 0.079, 0.93, 1.23);
      box(p, white, 3.59, 0.847 + j * 2.11, k * 2.31, 0.33, 0.155, 1.61);
    }
  }
  if (z < 2)
    cyl(p, 0xdd4a3b, 0, h + 1, 0, 1.24, 5.88, 2.36, 4).rotation.y = PI / 4;
}
export function side(z, i) {
  const p = group();
  if (z === 1 || (z === 0 && i === 1) || (z === 4 && i === 0)) {
    tree(p, -0.3, 3.24 + i * 0.72, 1.41);
    tree(p, -2.71, 4.3, -2.53);
    box(p, 0x4ac13a, 0, 0.54, 0, 2, 1.15, 7.95, 0.37);
    for (let j = 0; j < 7; j++)
      ball(p, j % 2 ? 0xffcc22 : 0xff5587, 1.031, 0.86, j - 3, 0.164);
  } else if (z === 3) {
    for (let d of [-1, 1])
      cyl(p, 0x90361f, 0.51, 1.66, d * 2.91, 0.086, 0.086, 3.41);
    for (let j = -4; j <= 4; j++) {
      const c = j % 2 ? white : i ? 0x14aa86 : red;
      box(p, c, 0.22, 3.23, j * 0.744, 4.4, 0.27, 0.766).rotation.z = -0.17;
      box(p, c, 2.31, 2.69, j * 0.744, 0.155, 0.467, 0.749, 0.061);
    }
    box(p, 0xc47834, 0.41, 0.577, 0, 2.46, 1.18, 6.6);
    for (let j = -5; j <= 5; j++)
      for (let k = 0; k < 2; k++)
        ball(
          p,
          [0xef251c, 0xffb426, 0x9adb31][Math.floor((j + 5) / 4)],
          1 - k * 0.54,
          1.3 + k * 0.25,
          j * 0.55,
          0.306,
        );
  } else if (z === 5) {
    for (let d of [-1, 1]) box(p, yellow, d * 1.15, 5, 0, 0.34, 10, 0.405);
    for (let j = 0; j < 6; j++) {
      box(p, yellow, 0, 0.88 + j * 1.68, 0, 0.21, 2.74, 0.243).rotation.z =
        j % 2 ? 0.96 : -0.96;
      box(p, ink, 1.62, 0.6, j - 2.5, 0.46, 1.27, 0.93);
    }
    box(p, yellow, 0, 10, 0, 11.58, 0.61, 0.71);
    box(p, red, -3.38, 1.38, -1.4, 4, 2.72, 7);
  } else if (z >= 6) {
    box(p, z === 6 ? 0xffe5bf : 0x60ccce, -2, 4.82, 0, 5, 10, 8.1);
    for (let j = 0; j < 4; j++) {
      box(p, white, 1, 0.34 + j * 1.56, 0, 1.91, 0.186, 7.98);
      for (let k = 0; k < 8; k++)
        box(
          p,
          [red, yellow, 0x42b8ff, 0x91ca31, 0xff4f8b][(k + j + i) % 5],
          1.14,
          1 + j * 1.56,
          k - 3.5,
          1.21,
          1.18,
          0.871,
          0.08,
        );
    }
    box(p, z === 6 ? 0x7751b5 : red, 1.5, 6.9, 0, 0.44, 1.23, 8.05);
    if (!i) {
      box(p, 0xfff4e0, 9, 9.4, 0, 21, 0.23, 8.1);
      box(p, 0xb9f8ff, 8, 9.22, 0, 14, 0.216, 0.74);
    }
  } else {
    house(p, z, i);
    p.children.forEach((m) => (m.position.x -= 3.14));
  }
  if (z < 5 && z !== 3 && i === 0) tree(p, 1.77, 3.23, 3.68);
  return bake(p);
}
export function prop(k) {
  const p = group();
  if (k === "taxi") {
    const t = car(0xffad09, 3);
    p.add(t);
    box(p, ink, 0, 1.841, 0, 0.82, 0.32, 0.53);
  }
  if (k === "cone") {
    cyl(p, red, 0, 0.6, 0, 0.094, 0.465, 1.13);
    cyl(p, white, 0, 0.677, 0, 0.2, 0.287, 0.239);
    box(p, red, 0, 0.096, 0, 1.11, 0.172, 1.09, 0.07);
  }
  if (k === "bench" || k === "rail") {
    for (let d of [-1, 1]) box(p, ink, d * 0.81, 0.551, 0, 0.149, 1.1, 0.162);
    for (let j = 0; j < 2; j++)
      box(
        p,
        k === "bench" ? 0xb24c20 : white,
        0,
        0.49 + j * 0.454,
        0,
        2.22,
        0.386,
        0.32,
      );
    if (k === "bench") box(p, 0xe8723e, 0, 0.45, 0.29, 2.26, 0.149, 0.671);
    else
      for (let j = -2; j <= 2; j++)
        box(p, red, j * 0.44, 0.713, 0.182, 0.202, 0.838, 0.053).rotation.z =
          -0.36;
  }
  if (k === "hedge") box(p, 0x5bbc25, 0, 0.61, 0, 2.31, 1.26, 1.318, 0.241);
  if (k === "spray") {
    cyl(p, 0x25daff, 0, 1.18, 0, 0.62, 0.22, 2.36);
    for (let i = 0; i < 7; i++)
      ball(p, 0x7eefff, Math.cos(i) * 0.57, 1.84 + Math.sin(i) * 0.6, 0, 0.29);
  }
  if (k === "fruit" || k === "crate") {
    box(p, 0x995221, 0, 0.57, 0, 1.83, 1.127, 1.23, 0.05);
    for (let j = -1; j <= 1; j++)
      box(p, 0xe99a43, 0, 0.59 + j * 0.34, 0.625, 1.91, 0.278, 0.093);
    if (k === "fruit")
      for (let i = -2; i <= 2; i++)
        ball(p, i % 2 ? red : yellow, i * 0.34, 1.2, 0.11, 0.261);
    else
      for (let d of [-1, 1])
        box(p, 0xffbf70, 0, 0.6, 0.703, 1.91, 0.16, 0.058).rotation.z =
          d * 0.54;
  }
  if (k === "ramp") {
    box(p, 0x009889, 0, 0.48, 0, 2.48, 0.21, 4.1).rotation.x = 0.251;
    for (let j = -1; j <= 1; j++)
      for (let d of [-1, 1])
        box(
          p,
          0xe8ff00,
          d * 0.434,
          0.658 - 0.25 * j,
          j,
          1.21,
          0.095,
          0.36,
        ).rotation.set(0.25, -d * 0.52, 0);
  }
  if (k === "egg") {
    ball(p, white, 0, 0, 0, 0.346, 0.475, 0.337);
    ball(p, yellow, 0, -0.043, 0.258, 0.236, 0.236, 0.134);
    ring(p, 0xffbc00, 0, 0, 0, 0.558, 0.062);
  }
  if (k === "bag") {
    box(p, 0xf82363, 0, -0.106, 0, 1, 0.694, 0.391, 0.122);
    ring(p, 0x661630, 0, 0.199, 0, 0.284, 0.058);
    box(p, yellow, 0, -0.1, 0.214, 0.242, 0.186, 0.04);
  }
  if (k === "tea") {
    cyl(p, red, 0, 0, 0, 0.257, 0.251, 0.96);
    cyl(p, white, 0, 0.47, 0, 0.276, 0.276, 0.213);
    box(p, yellow, 0, 0, 0.25, 0.2, 0.314, 0.04);
  }
  if (k === "cabbage") {
    ball(p, 0x68ce23, 0, 0, 0, 0.474);
    for (let j = 0; j < 6; j++)
      ball(
        p,
        j % 2 ? 0xbdf336 : 0x2eac27,
        0.264 * Math.cos(j),
        -0.056,
        0.263 * Math.sin(j),
        0.252,
        0.393,
        0.199,
      );
  }
  if (k === "horn") {
    cyl(p, red, 0, 0, 0, 0.36, 0.124, 0.959).rotation.z = -1.19;
    box(p, ink, -0.089, -0.306, 0, 0.125, 0.522, 0.166);
  }
  if (k === "umbrella") {
    mesh(p, new T.SphereGeometry(0.558, 16, 8, 0, tau, 0, PI / 2), red);
    cyl(p, ink, 0, -0.15, 0, 0.043, 0.043, 0.701);
  }
  if (k === "dog") pup(p).scale.setScalar(1.47);
  if (k === "cart") {
    box(p, steelColor, 0, 0.06, 0, 1, 0.575, 0.652, 0.063);
    for (let d of [-1, 1]) ball(p, ink, d * 0.319, -0.34, 0, 0.13);
  }
  if (powers.includes(k)) {
    ring(p, 0x05ffe5, 0, 0, 0, 0.791, 0.085);
    ring(p, white, 0, 0, 0, 0.904, 0.036);
  }
  return bake(p);
}
const steelColor = 0x76b2cf;
export function label(str, color = "#28335e", fg = "#fff6cc", w = 7, h = 1.43) {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 160;
  const ctx = c.getContext("2d");
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(4, 4, 760, 152, 26);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#fff6ce";
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 1000 91px Arial";
  ctx.fillText(str, 384, 86, 710);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide }),
  );
}
