import { path, height, depth, yaw, bend, place, sweep } from "./course.js";
export { path, yaw, place, generateRoad } from "./course.js";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
const lit = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
const flat = new T.MeshBasicMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
let parts = [];
const pi = Math.PI;
function add(g, c, x, y, z, rx = 0, ry = 0, rz = 0) {
  if (g.index) g = g.toNonIndexed();
  g.deleteAttribute("uv");
  g.rotateX(rx);
  g.rotateZ(rz);
  g.rotateY(ry);
  g.translate(x, y, z);
  let rgb = new T.Color(c),
    a = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) rgb.toArray(a, i);
  g.setAttribute("color", new T.BufferAttribute(a, 3));
  parts.push(g);
}
function end(parent, mat = lit) {
  const m = new T.Mesh(mergeGeometries(parts), mat);
  parts = [];
  parent.add(m);
  return m;
}
const box = (c, x, y, z, w, h, d, ...r) =>
  add(new T.BoxGeometry(w, h, d), c, x, y, z, ...r);
const tube = (c, x, y, z, a, b, h, n = 8, ...r) =>
  add(new T.CylinderGeometry(a, b, h, n), c, x, y, z, ...r);
const rock = (c, x, y, z, w, h, d, detail = 0) =>
  add(new T.DodecahedronGeometry(1, detail).scale(w, h, d), c, x, y, z);
function hull(c, rows) {
  const pts = [],
    v = rows.map(([y, w, f, b, r]) => [
      [-w + r, y, f],
      [w - r, y, f],
      [w, y, f + r],
      [w, y, b - r],
      [w - r, y, b],
      [-w + r, y, b],
      [-w, y, b - r],
      [-w, y, f + r],
    ]);
  for (let i = 1; i < v.length; i++)
    for (let j = 0; j < 8; j++) {
      const a = v[i - 1],
        b = v[i],
        k = (j + 1) % 8;
      pts.push(...a[j], ...b[j], ...b[k], ...a[j], ...b[k], ...a[k]);
    }
  const t = v.at(-1);
  for (let j = 1; j < 7; j++) pts.push(...t[0], ...t[j + 1], ...t[j]);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.computeVertexNormals();
  add(g, c, 0, 0, 0);
}
const ink = 0x142132,
  grey = 0x506076,
  white = 0xfff4cf,
  yellow = 0xffbd18,
  orange = 0xff570b,
  red = 0xff3041,
  aqua = 0x32fff5;
const panel = 0x304555;
function shadow(w, d, y = 0.035) {
  let m = new T.Mesh(
    new T.CircleGeometry(1, 18),
    new T.MeshBasicMaterial({
      color: 0x150f28,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    }),
  );
  m.rotation.x = -pi / 2;
  m.scale.set(w, d, 1);
  m.position.y = y;
  return m;
}
function tire(x, y, z, r = 0.7) {
  const k = Math.sign(x);
  tube(0x0d1623, x, y, z, r, r, 0.55, 16, 0, 0, pi / 2);
  for (let i = 0; i < 10; i++)
    box(
      ink,
      x,
      y + Math.sin(0.628 * i) * r,
      z + Math.cos(0.628 * i) * r,
      0.6,
      0.19,
      0.06,
      -0.628 * i,
    );
  for (let [c, offset, scale] of [
    [grey, 0.295, 0.71],
    [ink, 0.31, 0.54],
    [yellow, 0.33, 0.29],
  ])
    tube(
      c,
      x + offset * k,
      y,
      z,
      r * scale,
      r * scale,
      0.035,
      12,
      0,
      0,
      pi / 2,
    );
}
function stripes(x, y, z, n, step = 0.31) {
  for (let i = 0; i < n; i++)
    box(
      yellow,
      x + (i - (n - 1) / 2) * step,
      y,
      z,
      step * 0.52,
      0.29,
      0.02,
      0,
      0,
      -0.51,
    );
}
export function truck() {
  const root = new T.Group(),
    body = new T.Group();
  root.add(body);
  const shade = shadow(2.19, 4.38);
  root.add(shade);
  // Wide cab, inset glass, raised wheel arches and industrial grille.
  box(ink, 0, 0.88, 0, 2.7, 0.62, 6.55);
  hull(orange, [
    [1, 1.49, -3.51, -0.48, 0.24],
    [2, 1.52, -3.5, -0.48, 0.24],
    [2.19, 1.36, -3.25, -0.51, 0.23],
  ]);
  hull(ink, [
    [2.17, 1.35, -3.24, -0.57, 0.23],
    [3.16, 1.26, -2.89, -0.68, 0.18],
  ]);
  box(0x266083, 0, 2.67, -3.092, 2.18, 0.75, 0.052, 0.34);
  box(ink, 0, 2.67, -3.14, 0.078, 0.87, 0.05, 0.34);
  box(orange, 0, 3.21, -1.85, 2.81, 0.22, 2.49);
  box(yellow, 0, 3.32, -2.94, 2.87, 0.11, 0.51);
  box(ink, 0, 3.44, -2.68, 2.41, 0.17, 0.21);
  box(ink, 0, 1.65, -3.53, 1.55, 1, 0.13);
  for (let j = 0; j < 5; j++)
    box(grey, 0, 1.31 + j * 0.164, -3.61, 1.51, 0.066, 0.04);
  box(grey, 0, 0.91, -3.59, 3.22, 0.45, 0.38);
  box(ink, 0, 0.95, -3.82, 2.94, 0.33, 0.12);
  stripes(0, 0.95, -3.9, 9);
  box(ink, 0, 1.35, 1.42, 3.05, 0.39, 3.89);
  for (let j = 0; j < 7; j++)
    box(0x82452d, 0, 1.58, -0.35 + j * 0.57, 2.9, 0.13, 0.54);
  box(orange, 0, 1.67, 3.29, 3, 0.71, 0.21);
  box(ink, 0, 1.22, 3.46, 3.2, 0.41, 0.19);
  stripes(0, 1.22, 3.57, 6);
  for (let k of [-1, 1]) {
    for (let z of [-2.36, 1.06, 2.58]) tire(k * 1.45, 0.73, z);
    box(orange, k * 1.48, 1.48, -2.38, 0.65, 0.26, 1.9);
    box(yellow, k * 1.48, 1.86, 1.49, 0.18, 0.55, 3.62);
    for (let z of [0, 1.5, 3.13])
      box(panel, k * 1.46, 1.81, z, 0.22, 0.78, 0.16);
    box(orange, k * 1.32, 2.62, -1.4, 0.15, 1, 0.13);
    box(ink, k * 1.61, 2.57, -2.36, 0.84, 0.09, 0.12);
    box(grey, k * 1.94, 2.65, -2.42, 0.23, 0.55, 0.3);
    box(ink, k * 1.1, 1.73, -3.51, 0.58, 0.56, 0.14);
    tube(ink, k * 1.38, 2.35, -0.39, 0.15, 0.15, 2.6);
    tube(grey, k * 1.38, 3.45, -0.39, 0.19, 0.19, 0.58);
    tube(ink, k * 1.38, 3.75, -0.39, 0.14, 0.14, 0.04);
    box(ink, k * 1.15, 1.23, 3.59, 0.63, 0.33, 0.07);
    box(ink, k * 1.18, 1.77, 3.42, 0.4, 0.36, 0.06);
    box(grey, k * 1.35, 1, -0.52, 0.57, 0.55, 1.13);
  }
  box(panel, 0, 2.54, -0.56, 1.83, 0.74, 0.14);
  for (let j = 0; j < 3; j++)
    box(grey, 0, 2.33 + j * 0.2, -0.43, 1.79, 0.06, 0.08);
  // Supplies and suspended spare.
  box(0x5a715a, -0.74, 1.98, 0.29, 1.05, 0.78, 1.24);
  for (let j of [-1, 1])
    box(0x252e28, -0.74 + j * 0.26, 2, 0.29, 0.12, 0.81, 1.29);
  tube(ink, 0.57, 1.97, 0.52, 0.69, 0.69, 0.6, 14);
  tube(grey, 0.57, 2.27, 0.52, 0.42, 0.42, 0.05);
  tube(ink, 0.57, 2.31, 0.52, 0.28, 0.28, 0.05);
  end(body);
  for (let k of [-1, 1]) {
    box(white, k * 1.1, 1.81, -3.61, 0.45, 0.23, 0.04);
    box(yellow, k * 1.1, 1.59, -3.61, 0.45, 0.09, 0.04);
    box(red, k * 1.15, 1.24, 3.64, 0.49, 0.2, 0.05);
    box(white, k * 1.16, 1.77, 3.46, 0.27, 0.18, 0.05);
  }
  for (let i = -2; i <= 2; i++) {
    box(ink, i * 0.5, 3.56, -2.71, 0.42, 0.27, 0.3);
    box(white, i * 0.5, 3.57, -2.88, 0.32, 0.18, 0.02);
  }
  end(body, flat);
  const modules = [];
  function module() {
    let part = new T.Group();
    body.add(part);
    modules.push(part);
    end(part);
    return part;
  }
  for (let k of [-1, 1]) {
    box(panel, k * 1.7, 2.11, 1.49, 0.69, 1, 3.32);
    box(orange, k * 1.75, 2.48, 1.49, 0.73, 0.33, 3.39);
    for (let z of [0.28, 1.65, 2.86])
      box(grey, k * 1.68, 2.23, z, 0.91, 0.96, 0.18);
    box(yellow, k * 1.73, 2.02, 3.16, 0.52, 0.22, 0.08);
  }
  module();
  box(ink, 0, 2.55, 0.57, 3.05, 0.23, 1.99);
  box(orange, 0, 3.14, 0.58, 2.81, 1.16, 1.93);
  box(ink, 0, 3.15, 1.57, 2.38, 0.59, 0.12);
  for (let k of [-1, 1]) box(0x4ed8db, k * 0.58, 3.15, 1.65, 1.01, 0.43, 0.04);
  box(panel, 0, 3.8, 0.58, 3.13, 0.24, 2.17);
  for (let j = 0; j < 5; j++)
    box(0x358dc9, -1.1 + 0.55 * j, 3.94, 0.6, 0.51, 0.07, 1.81);
  module();
  box(ink, 0, 1.28, 4.16, 2.61, 0.55, 2.22);
  box(yellow, 0, 1.8, 4.14, 3.07, 0.57, 1.99);
  for (let k of [-1, 1]) {
    tire(k * 1.4, 0.74, 4.42);
    box(panel, k * 1.44, 2.2, 4.18, 0.23, 0.55, 1.94);
    box(ink, k * 1.19, 1.74, 5.15, 0.57, 0.37, 0.1);
    box(red, k * 1.19, 1.74, 5.23, 0.46, 0.21, 0.07);
  }
  box(panel, 0, 1.35, 5.19, 3.23, 0.35, 0.19);
  stripes(0, 1.35, 5.3, 8);
  module();
  box(panel, 0, 4.16, 0.54, 1.96, 0.44, 1.34);
  tube(grey, 0, 4.53, 0.54, 0.56, 0.71, 0.37);
  tube(aqua, 0, 4.79, 0.54, 0.55, 0.55, 0.23);
  for (let k of [-1, 1]) {
    tube(ink, 1.29 * k, 4.51, 0.56, 0.06, 0.09, 1.36);
    tube(yellow, 1.29 * k, 5.23, 0.56, 0.12, 0.12, 0.2);
  }
  module();
  const crew = [];
  for (let j = 0; j < 4; j++) {
    let g = new T.Group();
    box(
      [0xee543a, 0x32c9aa, 0x5195fc, 0xf0912a][j],
      0,
      0.34,
      0,
      0.53,
      0.66,
      0.4,
    );
    box(0xfbc296, 0, 0.86, 0, 0.4, 0.43, 0.39);
    box(ink, 0, 0.97, 0.11, 0.42, 0.29, 0.28);
    box(white, 0, 1.13, 0, 0.53, 0.21, 0.55);
    for (let k of [-1, 1]) box(0xeaaa72, k * 0.31, 0.42, 0, 0.12, 0.41, 0.22);
    end(g);
    g.position.set(
      j % 2 ? 0.57 : -0.57,
      j < 2 ? 1.64 : 2.12,
      j < 2 ? 2.45 : 4.2,
    );
    body.add(g);
    crew.push(g);
  }
  const jets = new T.Group();
  body.add(jets);
  for (let k of [-1, 1]) {
    tube(0x16dafa, k * 1.06, 0.86, 0.92, 0.035, 0.23, 1.84, 9, pi / 2);
    tube(white, k * 1.06, 0.86, 0.61, 0.053, 0.18, 1.2, 9, pi / 2);
  }
  end(jets, flat);
  const mods = {};
  for (let [idx, k] of [
    "engine",
    "armor",
    "cell",
    "wave",
    "pull",
    "power",
    "health",
    "turbo",
    "salvage",
  ].entries()) {
    const m = new T.Group();
    body.add(m);
    mods[k] = m;
    for (let d of [-1, 1]) {
      const x = d * 1.63;
      if (k === "armor" || k === "health" || k === "wave") {
        let z = [-1.38, 2.68, 0.55][["armor", "health", "wave"].indexOf(k)];
        box(panel, x, 2.6, z, 0.72, 0.87, 0.7);
        box(
          k === "armor" ? yellow : k === "health" ? 0x47ff80 : aqua,
          x,
          2.67,
          z + 0.36,
          0.46,
          0.22,
          0.09,
        );
        if (k === "health") box(white, x, 2.67, z + 0.38, 0.2, 0.56, 0.09);
      } else if (k === "engine" || k === "turbo" || k === "cell") {
        let z = [-1, 1, 2.62][["engine", "turbo", "cell"].indexOf(k)];
        tube(ink, x, 2.83, z, 0.24, 0.26, 1.48);
        tube(
          k === "engine" ? orange : k === "turbo" ? aqua : yellow,
          x,
          3.45,
          z,
          0.261,
          0.261,
          0.21,
        );
      } else {
        let z = [-0.2, 1.64, 3.1][["pull", "power", "salvage"].indexOf(k)];
        tube(grey, x, 3, z, 0.09, 0.09, 1.35);
        rock(
          k === "power" ? 0xd473ff : k === "salvage" ? yellow : aqua,
          x,
          3.77,
          z,
          0.32,
          0.48,
          0.32,
        );
      }
    }
    end(m);
  }
  root.update = (tier, n, v, turn, drift, boost, time, build = {}) => {
    for (let k in mods) mods[k].visible = !!build[k];
    modules.forEach((m, i) => (m.visible = i < tier));
    crew.forEach((m, i) => {
      m.visible = i < n && (i < 2 || tier >= 3);
      m.rotation.z = Math.sin(time * 4 + i) * 0.08;
    });
    shade.scale.y = tier >= 3 ? 5.6 : 4.38;
    shade.position.z = tier >= 3 ? 1 : 0;
    body.rotation.z = -turn * (drift ? 0.103 : 0.055);
    body.rotation.x = Math.sin(time * 18) * v * 0.00027 + (boost ? 0.018 : 0);
    body.position.y = Math.sin(time * 13) * 0.032;
    jets.visible = boost;
    jets.position.z = tier >= 3 ? 5 : 3.35;
    jets.scale.z = 1.18 + 0.3 * Math.sin(time * 34);
  };
  return root;
}

export const themes = [
  {
    name: "赤砂峡谷",
    song: "沙暴回响",
    bpm: 144,
    top: "#269ad9",
    sky: "#ffe3aa",
    ground: 0xf69549,
    road: 0x57465a,
    edge: 0xff6724,
    rock: 0xc95d34,
    light: 0xffefd5,
  },
  {
    name: "霓虹废城",
    song: "午夜电流",
    bpm: 150,
    top: "#160c42",
    sky: "#ee5995",
    ground: 0x392658,
    road: 0x282443,
    edge: 0x10efff,
    rock: 0x382869,
    light: 0xe8d8ff,
  },
  {
    name: "极光雪岭",
    song: "冰裂碎拍",
    bpm: 172,
    top: "#2688c0",
    sky: "#d8fcff",
    ground: 0xd9f6ff,
    road: 0x54789d,
    edge: 0x2371fb,
    rock: 0x759dc7,
    light: 0xf2ffff,
  },
  {
    name: "熔炉禁区",
    song: "熔芯过载",
    bpm: 156,
    top: "#531632",
    sky: "#ff9e43",
    ground: 0x742535,
    road: 0x362639,
    edge: 0xff4114,
    rock: 0x3d283b,
    light: 0xffdfbd,
  },
];
function prop(type, zone) {
  const g = new T.Group(),
    pal = themes[zone];
  if (type === "large") {
    if (zone === 0) {
      tube(0xb94728, 0, 4, 0, 4, 5.5, 8, 7);
      tube(0xe87139, 0, 10, 0, 3.3, 4, 5, 7);
      tube(0xffac55, 0, 12.7, 0, 3.4, 3.5, 0.8, 7);
      tube(0x9b392a, 2, 2, 2, 3, 4.3, 4, 7);
    } else if (zone === 1) {
      box(0x292448, 0, 14, 0, 10, 28, 10);
      box(0x3e3769, 0, 28, 0, 8, 2, 8);
      box(0x362247, 2, 30, 1, 2, 5, 2);
      end(g);
      for (let j = 0; j < 16; j++) {
        let color = j % 3 === 0 ? 0xf268ff : 0x39cdff;
        box(color, 0, 2 + j * 1.55, 5.03, j % 2 ? 8 : 5, 0.3, 0.1);
        for (let k of [-1, 1])
          box(color, k * 5.03, 2 + j * 1.55, 0, 0.1, 0.27, j % 2 ? 6 : 9);
      }
      box(0xff36be, -4.8, 14, 5.08, 0.24, 27, 0.1);
    } else if (zone === 2) {
      tube(pal.rock, 0, 7, 0, 0.1, 10, 16, 6);
      tube(0xf2ffff, 0, 13, 0, 0.1, 4.5, 7, 6);
    } else {
      tube(0x342738, 0, 7, 0, 1.7, 2.6, 14);
      for (let j = 0; j < 4; j++)
        tube(0xb54d37, 0, 3 + j * 3, 0, 2.25, 2.4, 0.85);
      rock(0x4c3041, 1, 16, 0, 2.5, 2.3, 2);
      rock(0x563142, 3, 19, 0, 3, 3, 3);
      end(g);
      tube(0xff7116, 0, 14, 0, 1.95, 1.95, 0.88);
    }
  } else if (type === "small") {
    if (zone === 0) {
      tube(0x22846a, 0, 1.75, 0, 0.24, 0.37, 3.5, 6);
      for (let k of [-1, 1]) {
        box(0x317d51, k * 0.52, 1.36 + 0.46 * k, 0, 0.93, 0.38, 0.4);
        tube(0x3a965e, k * 0.9, 1.79 + 0.53 * k, 0, 0.14, 0.22, 1.25, 6);
      }
      rock(0xff4d3b, 0, 3.6, 0, 0.25, 0.24, 0.24);
    } else if (zone === 1) {
      box(ink, 0, 3.4, 0, 0.28, 7, 0.28);
      box(ink, 0, 6.91, 0, 4, 0.3, 0.5);
      end(g);
      box(0x36eef9, 0, 6.68, 0, 3.65, 0.21, 0.49);
    } else if (zone === 2) {
      tube(ink, 0, 1, 0, 0.2, 0.27, 2, 6);
      for (let j = 0; j < 3; j++) {
        tube(0x226276, 0, 2 + j, 0, 0.05, 1.68 - j * 0.32, 2.7, 7);
        tube(white, 0, 2.35 + j, 0, 0.02, 1.51 - j * 0.32, 2.35, 7);
      }
    } else {
      rock(0x322039, 0, 0.6, 0, 1.9, 1.7, 1.74);
      end(g);
      tube(0xff601c, 0, 2, 0, 0.09, 0.77, 2.26, 5);
    }
  } else if (type === "sky") {
    tube(pal.rock, 0, 0, 0, zone === 1 ? 11 : 2, 12, 29, 6);
  } else if (type === "sign") {
    box(ink, 0, 1, 0, 0.16, 2, 0.25);
    box(ink, 0, 2.16, 0, 1.9, 1.48, 0.24);
    end(g);
    for (let k of [-1, 1])
      box(
        yellow,
        0.05,
        k * 0.29 + 2.16,
        0.15,
        0.91,
        0.23,
        0.1,
        0,
        0,
        -k * 0.61,
      );
  } else if (type === "crate") {
    box(0xb4530b, 0, 0.81, 0, 1.45, 1.45, 1.45);
    for (let k of [-1, 1]) {
      box(yellow, k * 0.61, 0.8, 0, 0.21, 1.53, 1.5);
      box(yellow, 0, 0.8 + k * 0.62, 0, 1.58, 0.21, 1.55);
    }
    end(g);
    for (let k of [-1, 1])
      box(white, 0, 0.81, 0.77, 1.44, 0.17, 0.06, 0, 0, k * 0.78);
    box(0xffda39, 0, 1.97, 0, 0.45, 0.45, 0.45, 0, 0, 0.785);
  } else if (type === "crew") {
    box(0x008e84, 0, 1.1, 0, 2.25, 2.2, 0.47);
    end(g);
    box(0x3cffa4, 0, 0.1, 0, 3.3, 0.09, 3.2);
    box(white, 0, 1.2, 0.25, 1.45, 0.47, 0.05);
    box(white, 0, 1.2, 0.26, 0.47, 1.45, 0.05);
  } else if (type === "wreck") {
    box(ink, 0, 0.53, 0, 2.88, 0.9, 2);
    box(0x77282a, 0, 1.2, 0, 2, 0.61, 1.7);
    box(0x222434, 0, 1.27, 0.87, 1.76, 0.43, 0.08);
    box(0xbd3c20, 0, 0.56, 1.04, 3, 0.89, 0.14);
    for (let i = -2; i <= 2; i++)
      box(white, i * 0.56, 0.56, 1.13, 0.24, 0.83, 0.06, 0, 0, -0.35);
  } else if (type === "pad") {
    box(0x045269, 0, 0.027, 0, 3.85, 0.05, 5.6);
    end(g);
    for (let k of [-1, 1])
      for (let j = -1; j <= 1; j++)
        box(
          0x5effec,
          k * 0.82,
          0.074,
          j * 1.46,
          1.84,
          0.03,
          0.43,
          0,
          -k * 0.47,
        );
  } else if (type === "gate") {
    for (let k of [-1, 1]) {
      box(ink, k * 9, 4, 0, 1, 8, 1);
      box(0x169687, k * 9, 4, 0.57, 0.56, 8, 0.22);
    }
    box(ink, 0, 8, 0, 19.4, 2, 1.2);
    end(g);
    for (let i = -10; i <= 10; i++)
      for (let j = 0; j <= 1; j++)
        box(
          (i + j) % 2 ? white : ink,
          i * 0.85,
          7.54 + j * 0.85,
          0.61,
          0.85,
          0.85,
          0.05,
        );
    for (let k of [-1, 1]) box(aqua, k * 8.86, 4, 0.71, 0.27, 7, 0.04);
  }
  if (parts.length)
    end(
      g,
      ["sign", "gate", "pad", "crew", "crate"].includes(type) ||
        ((type === "large" || type === "small") && [1, 3].includes(zone))
        ? flat
        : lit,
    );
  return g;
}
// One draw call per material for all visible copies of a road prop.
export function environment(scene, zone, finish) {
  const t = themes[zone],
    root = new T.Group();
  scene.add(root);
  scene.fog = new T.Fog(t.sky, 46, 174);
  const pool = {},
    dummy = new T.Object3D();
  for (let kind of [
    "large",
    "small",
    "sign",
    "sky",
    "pad",
    "crate",
    "crew",

    "wreck",

    "gate",
  ]) {
    const source = prop(kind, zone);
    pool[kind] = source.children.map((m) => {
      const b = new T.InstancedMesh(m.geometry, m.material, 100);
      b.frustumCulled = false;
      root.add(b);
      return b;
    });
  }
  function item(kind, x, s, y = 0, scale = 1, rot = 0, bank = 0) {
    place(dummy, x, s, y);
    dummy.rotation.y += rot;
    dummy.rotation.z = bank;
    dummy.scale.setScalar(scale);
    if (kind === "sign") dummy.scale.x *= x > 0 ? -1 : 1;
    dummy.updateMatrix();
    for (let b of pool[kind])
      if (b.count < 100) b.setMatrixAt(b.count++, dummy.matrix);
  }
  // Ground and road ribbons follow the same three-dimensional frame.
  function strip(
    x,
    w,
    y,
    col,
    step = 3,
    start = -60,
    max = finish + 210,
    len = step,
  ) {
    let arr = [];
    for (let a = start; a < max; a += step) {
      let z = -a,
        b = -a - len,
        u = x - w / 2,
        v = x + w / 2;
      arr.push(u, y, z, v, y, z, v, y, b, u, y, z, v, y, b, u, y, b);
    }
    let geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    add(geo, col, 0, 0, 0);
  }
  strip(0, 18.2, 0, t.road);
  for (let k of [-1, 1]) {
    strip(k * 8.55, 0.3, 0.014, white);
    strip(k * 9.49, 0.99, 0.02, t.edge);
    strip(k * 9.49, 1, 0.032, white, 6, -60, finish + 130, 2.7);
    strip(k * 3.22, 0.16, 0.021, 0xffeab4, 9, -60, finish + 130, 4.2);
    strip(k * 10.46, 0.33, 0.015, zone === 1 ? aqua : ink);
    strip(k * 6.5, 0.26, 0.017, zone === 2 ? 0xa2c4e5 : 0x352a44);
  }
  sweep(end(root, flat));
  strip(0, 435, -0.14, t.ground);
  sweep(end(root, flat), true);
  const skyGeo = new T.SphereGeometry(270, 32, 24);
  const sky = new T.Mesh(
    skyGeo,
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        zen: { value: new T.Color(t.top) },
        low: { value: new T.Color(t.sky) },
      },
      vertexShader:
        "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v;uniform vec3 zen,low;void main(){
 vec3 n=normalize(v);float y=n.y;
 vec3 color=mix(low,zen,smoothstep(-0.035,.53,y));
 float sun=distance(n,normalize(vec3(.156,.185,-1.)));
 color+=vec3(1.,.61,.18)*.27*exp(-sun*8.);
 if(sun<.086)color=vec3(1.,.96,.62);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  root.add(sky);
  const decor = [];
  for (let i = -4; i < finish / 8 + 25; i++) {
    let s = i * 8;
    for (let k of [-1, 1]) {
      const u = Math.random();
      if (u < 0.68) decor.push(["small", k * (12.8 + u * 4), s, 0, 0.7 + u]);
      if (i % 2 === 0)
        decor.push([
          "large",
          k * (23 + u * 12),
          s,
          -1,
          0.69 + 1.12 * Math.random(),
          u * 0.5,
        ]);
      if (i % 3 === 0)
        decor.push(["sky", k * (42 + u * 37), s, 0, 1 + Math.random() * 1.8]);
      if (i % 2 === 0 && bend(s) * k > 0.011)
        decor.push(["sign", k * 10.6, s, 0, 1.18]);
    }
  }
  return {
    update(s, cam, events, time, menu) {
      sky.position.copy(cam.position);
      sky.rotation.y = menu
        ? Math.atan2(cam.position.x, cam.position.z)
        : yaw(s);
      for (let list of Object.values(pool)) for (let b of list) b.count = 0;
      for (let p of decor)
        if (p[2] > s - 50 && p[2] < s + 188) {
          if (menu && ["large", "sky"].includes(p[0]) && p[2] < 58) {
            if (p[0] === "large")
              item("large", p[1] * 1.32, p[2], -1, p[4] * 0.45, p[5]);
          } else item(...p);
        }
      for (let e of events) {
        if (e.used || e.s < s - 6 || e.s > s + 160) continue;
        if (!pool[e.k]) continue;
        item(
          e.k,
          e.x,
          e.s,
          e.k === "crate" ? 0.3 + Math.sin(time * 4 + e.s) * 0.19 : 0,
          1,
          e.k === "crate" ? time * 1.7 : e.k === "wreck" ? 0.17 : 0,
        );
      }
      item("gate", 0, finish);
      for (let list of Object.values(pool))
        for (let b of list) b.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      root.removeFromParent();
      root.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        o.geometry?.dispose();
      });
      sky.material.dispose();
    },
  };
}
