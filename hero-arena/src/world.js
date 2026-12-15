import * as T from "three";
import {
  species,
  heroes,
  maps,
  tents,
  wells,
  limit,
  TAU,
  hero,
} from "./game.js";
const shapes = {
  box: new T.BoxGeometry(),
  round: new T.CylinderGeometry(0.5, 0.5, 1, 32),
  post: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  cone: new T.CylinderGeometry(0.045, 0.5, 1, 7),
  leaf: new T.DodecahedronGeometry(0.55, 0),
  gem: new T.OctahedronGeometry(0.59, 0),
  ball: new T.SphereGeometry(0.5, 10, 8),
  ring: new T.TorusGeometry(0.5, 0.028, 5, 48).rotateX(-Math.PI / 2),
  thin: new T.TorusGeometry(0.5, 0.012, 5, 36).rotateX(-Math.PI / 2),
};
const mat = new T.MeshLambertMaterial({ flatShading: true });
const shine = new T.MeshBasicMaterial();
const smoke = new T.MeshBasicMaterial({
  transparent: true,
  opacity: 0.26,
  depthWrite: false,
});
const color = new T.Color(),
  tmp = new T.Object3D(),
  rot = new T.Matrix4(),
  basis = new T.Matrix4();

// Draw calls are grouped by primitive and material, including animated actors.
class Batch {
  constructor(scene, shadow = false) {
    this.scene = scene;
    this.shadow = shadow;
    this.groups = new Map();
  }
  reset() {
    for (const mesh of this.groups.values()) mesh.count = 0;
  }
  push(type, col, x, y, z, w, h, d, rz = 0, rx = 0, ry = 0, light = 0) {
    const key = type + light;
    let m = this.groups.get(key);
    if (!m || m.count >= m.instanceMatrix.count) {
      const size = m ? m.instanceMatrix.count * 2 : type === "box" ? 2048 : 128;
      const next = new T.InstancedMesh(
        shapes[type],
        light === 1 ? shine : light === 2 ? smoke : mat,
        size,
      );
      next.frustumCulled = false;
      next.castShadow = this.shadow && !light;
      next.receiveShadow = !light;
      next.count = 0;
      if (m) {
        for (let i = 0; i < m.count; i++) {
          m.getMatrixAt(i, rot);
          next.setMatrixAt(i, rot);
          m.getColorAt(i, color);
          next.setColorAt(i, color);
        }
        next.count = m.count;
        this.scene.remove(m);
        m.dispose();
      }
      m = next;
      this.groups.set(key, m);
      this.scene.add(m);
    }
    tmp.position.set(x, y, z);
    tmp.rotation.set(rx, ry, rz, "YXZ");
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
    tmp.matrix.premultiply(basis);
    m.setMatrixAt(m.count, tmp.matrix);
    m.setColorAt(m.count++, color.set(col));
  }
  flush() {
    for (const m of this.groups.values()) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
}
let batch;
function root(x = 0, z = 0, y = 0, yaw = 0, s = 1) {
  basis.makeRotationY(yaw);
  basis.scale(scale.set(s, s, s));
  basis.setPosition(x, y, z);
}
const scale = new T.Vector3();
const box = (col, x, y, z, w, h, d, rz, rx, ry, l) =>
  batch.push("box", col, x, y, z, w, h, d, rz, rx, ry, l);
const cyl = (col, x, y, z, w, h, d = w, l = 0) =>
  batch.push("round", col, x, y, z, w, h, d, 0, 0, 0, l);
const globe = (col, x, y, z, w, h = w, d = w, l = 0) =>
  batch.push("ball", col, x, y, z, w, h, d, 0, 0, 0, l);
const cone = (col, x, y, z, w, h, d = w, ang = 0) =>
  batch.push("cone", col, x, y, z, w, h, d, ang);
const ring = (col, x, y, z, r, thin = false) =>
  batch.push(thin ? "thin" : "ring", col, x, y, z, r, 0.9, r, 0, 0, 0, 1);
const leaf = (col, x, y, z, w, h = w, d = w) =>
  batch.push("leaf", col, x, y, z, w, h, d);
const white = 0xfffaf0,
  gold = 0xffbf17,
  ink = 0x171937,
  red = 0xdf2328;
function world(stage) {
  const [, grass, path, trim, cloth, alt, tree, water] = maps[stage];
  root();
  box(water, 0, -1.25, 0, 180, 1.5, 180);
  box(grass, 0, -0.4, 0, 65, 0.8, 65);
  for (let j = 0; j < 2; j++) {
    root(0, 0, 0, (j * Math.PI) / 2);
    box(trim, 0, 0.001, 0, 4.9, 0.024, 64);
    box(path, 0, 0.019, 0, 4.6, 0.024, 64);
    for (const x of [-21, -9, 9, 21]) {
      box(trim, x, 0.007, 0, 3.65, 0.02, 62);
      box(path, x, 0.022, 0, 3.41, 0.023, 62);
    }
    for (let i = -12; i <= 12; i++)
      for (const z of [-30.95, 30.95]) {
        box(0x946045, i * 2.5, 0.58, z, 0.22, 1.35, 0.22);
        box(white, i * 2.5, 1.24, z, 0.27, 0.12, 0.27);
        if (i < 12) box(0xda8650, i * 2.5 + 1.25, 0.59, z, 2.54, 0.32, 0.13);
      }
  }
  root();
  for (const [x, z] of [
    [0, 0],
    [-10, 10],
    [10, -10],
  ]) {
    const r = x ? 5.5 : 10.8;
    cyl(trim, x, 0.015, z, r + 0.4, 0.14);
    cyl(0xfff1cf, x, 0.06, z, r, 0.1);
    cyl(path, x, 0.09, z, r - 0.54, 0.062);
    ring(trim, x, 0.136, z, r - 0.87, true);
    if (!x) {
      cyl(trim, 0, 0.13, 0, 4.2, 0.025);
      cyl(cloth, 0, 0.15, 0, 3.8, 0.022);
      for (let i = 0; i < 5; i++) {
        root(0, 0, 0, (i * TAU) / 5);
        box(white, 0, 0.17, 0.45, 0.38, 0.02, 1.87, 0, 0, 0.35);
      }
      root();
    }
  }
  for (const w of wells) {
    root(w.x, w.z);
    cyl(trim, 0, 0.04, 0, 10, 0.15);
    cyl(0xfff3ce, 0, 0.083, 0, 9.7, 0.089);
    cyl(path, 0, 0.097, 0, 8.9, 0.077);
    cyl(ink, 0, 0.115, 0, 4.5, 0.12);
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      const x = Math.sin(a) * 4.6,
        z = Math.cos(a) * 4.6;
      if (i % 2) {
        box(ink, x, 1, z, 0.18, 2, 0.18);
        box(w.color, x, 1.75, z, 0.6, 0.94, 0.62, 0, 0, a);
        box(gold, x, 2.25, z, 0.68, 0.14, 0.68, 0, 0, a);
        cone(ink, x, 2.55, z, 0.88, 0.57);
      }
      box(
        w.color,
        Math.sin(a) * 3.33,
        0.155,
        Math.cos(a) * 3.33,
        0.68,
        0.04,
        0.88,
        0,
        0,
        a,
      );
    }
  }
  root();
  for (let i = 0; i < 36; i++) {
    const a = (i * TAU) / 36;
    if (i % 9 === 0 || i % 9 === 1 || i % 9 === 8) continue;
    const x = Math.sin(a) * 5.47,
      z = Math.cos(a) * 5.47;
    if (i % 3 === 0) {
      cyl(0x7a4a30, x, 0.99, z, 0.16, 2.05);
      cyl(gold, x, 0.28, z, 0.28, 0.35);
      globe(gold, x, 2.09, z, 0.34);
      cyl(cloth, x, 1.55, z, 0.2, 0.76);
    }
  }
  for (let i = 0; i < tents.length; i++) {
    const [x, z] = tents[i],
      stripe = i % 2 ? alt : cloth;
    root(x, z, 0, i % 2 ? 0.065 : -0.065);
    box(0x864622, 0, 0.54, 0, 2.82, 1.02, 1.58);
    box(0xfbc160, 0, 0.98, 0, 3.07, 0.12, 1.8);
    for (let j = 0; j < 7; j++)
      box(
        j % 2 ? 0xaa542b : 0xd88a43,
        (j - 3) * 0.39,
        0.52,
        0.8,
        0.355,
        0.74,
        0.04,
      );
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        box(0x874535, 1.31 * a, 1.4, 0.71 * b, 0.13, 2.82, 0.13);
    for (let j = -4; j <= 4; j++) {
      let col = j % 2 ? white : stripe;
      for (const k of [-1, 1]) {
        box(col, j * 0.399, 2.67, k * 0.63, 0.4, 0.11, 1.4, 0, k * 0.41);
        box(col, j * 0.399, 2.19, k * 1.27, 0.4, 0.44, 0.09);
      }
      globe(
        [0xff4916, 0xffdb35, 0x88da33][(j + 4) % 3],
        j * 0.29,
        1.19,
        Math.sin(j * 3) * 0.41,
        0.37,
      );
    }
  }
  let seed = 785 + stage;
  const rnd = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let j = 0; j < 4; j++) {
    root(0, 0, 0, (j * TAU) / 4);
    for (let i = -7; i <= 7; i++) {
      const x = i * 4.4,
        z = (j === 0 ? 33.8 : 32.6) + rnd() * 1.2,
        s = (0.7 + rnd() * 0.68) * (j === 0 ? 0.62 : 1);
      box(0x8f522b, x, 1.04, z, 0.61, 2.1, 0.61);
      if (stage === 1) {
        cone(tree, x, 2.5, z, 3 * s, 3.3 * s);
        cone(white, x, j === 0 ? 2.75 : 3.56, z, 2.6 * s, 3.6 * s);
      } else {
        leaf(tree, x, j === 0 ? 2.26 : 2.77, z, 3.45 * s, 3.74 * s);
        leaf(
          stage === 2 ? 0xff9469 : 0x86db41,
          x - 0.74,
          j === 0 ? 2.4 : 3.15,
          z + 0.55,
          2.4 * s,
        );
        leaf(tree, x + 0.99, j === 0 ? 2.19 : 2.66, z + 0.2, 2.1 * s);
      }
      const ht = 3 + rnd() * (j === 0 ? 1.5 : 7);
      box(
        [cloth, alt, 0xffdc77, white][Math.abs(i) % 4],
        x,
        ht * 0.5 - 1,
        38.5,
        4,
        ht,
        4,
      );
      for (let k = 1; k < ht - 1; k += 1.5)
        box(0x395581, x, k, 36.46, 3.5, 0.76, 0.05);
    }
  }
  root();
  for (let k = 0; k < 450; k++) {
    let x = rnd() * 60 - 30,
      z = rnd() * 60 - 30;
    if (
      Math.hypot(x, z) < 5.8 ||
      wells.some((w) => Math.hypot(w.x - x, w.z - z) < 5.1) ||
      Math.abs(Math.abs(x) - 21) < 2 ||
      Math.abs(Math.abs(z) - 21) < 2 ||
      Math.min(
        Math.abs(x),
        Math.abs(z),
        Math.abs(Math.abs(x) - 9),
        Math.abs(Math.abs(z) - 9),
      ) < 2.6
    )
      continue;
    for (let j = 0; j < 2; j++)
      box(
        j ? tree : stage === 1 ? white : 0xb7eb66,
        x + j * 0.15,
        0.038,
        z,
        0.31,
        0.013,
        0.12,
        0,
        0,
        rnd(),
      );
    if (k % 4 === 0) {
      globe(white, x, 0.14, z, 0.28);
      globe(gold, x, 0.24, z, 0.17);
    }
  }
}
// Articulated low-poly interpretations of the supplied character sheets.
function avenger(id, t, step, attack, flash, walk = true) {
  const h = heroes[id],
    a = flash ? white : h.a,
    b = flash ? white : h.b,
    c = h.c;
  const skin = 0xffbe88,
    steel = 0x414965,
    blue = 0x172b76;
  const beef = id === 3,
    hair = [2, 3, 5, 6, 7, 9].includes(id),
    face = hair ? (beef ? a : id === 5 ? 0xbe3345 : skin) : a;
  const body = beef ? 1.06 : 0.78,
    legs = beef ? 0x64336a : id === 7 || id === 9 ? ink : a;
  const s = Math.sin(step) * 0.55 * (walk ? 1 : 0),
    air = [0, 5, 6].includes(id);
  for (let k of [-1, 1]) {
    const swing = air && walk ? k * 0.17 + 0.18 : k * s;
    box(
      legs,
      k * body * 0.246,
      0.51,
      0.24 * Math.sin(swing),
      0.34,
      0.7,
      0.38,
      0,
      -swing,
    );
    box(
      id === 4 || id === 1 ? red : id === 3 ? a : id === 0 ? 0xb92521 : ink,
      k * body * 0.246,
      0.23,
      Math.sin(swing) * 0.49 + 0.064,
      0.355,
      0.33,
      0.52,
      0,
      -swing,
    );
    if (air && walk) cone(c, k * 0.22, 0.03, 0, 0.15, 0.31, 0.15, Math.PI);
  }
  if ([2, 5, 6].includes(id)) {
    const cape = id === 5 ? gold : 0xbb1428;
    box(
      cape,
      0,
      0.99,
      -0.55,
      1.09,
      1.27,
      0.11,
      0,
      0.31 + Math.sin(t * 4) * 0.05,
    );
    for (const k of [-1, 1])
      box(cape, k * 0.48, 1, -0.51, 0.27, 1.22, 0.14, k * 0.18, 0.27);
  }
  box(a, 0, 1.15, 0, body, 0.82, 0.54);
  box(
    beef ? 0x70d853 : id === 2 ? ink : id === 9 ? ink : a,
    0,
    1.34,
    0,
    body + 0.09,
    0.46,
    0.595,
  );
  box(id === 0 ? b : ink, 0, 0.88, 0, body + 0.03, 0.145, 0.57);
  box(id === 7 ? red : b, 0, 0.88, 0.31, 0.23, 0.13, 0.05);
  for (const k of [-1, 1]) {
    const punch =
        attack === 2 ? 1.7 : attack === k || attack === true ? 1.37 : 0,
      sw = punch - s * k + 0.12;
    const dx = k * (body / 2 + 0.185);
    box(
      id === 1 ? red : a,
      dx,
      1.39,
      0,
      beef ? 0.54 : 0.38,
      beef ? 0.58 : 0.39,
      0.49,
      k * 0.11,
    );
    box(
      [0, 2].includes(id) ? (id === 0 ? b : skin) : a,
      dx,
      1.37 - 0.255 * Math.cos(sw),
      Math.sin(sw) * 0.26,
      beef ? 0.49 : 0.31,
      0.58,
      0.36,
      0,
      -sw,
    );
    box(
      [4, 1].includes(id) ? red : beef ? a : id === 2 ? steel : a,
      dx,
      1.37 - 0.522 * Math.cos(sw),
      Math.sin(sw) * 0.535,
      beef ? 0.56 : 0.365,
      beef ? 0.54 : 0.36,
      beef ? 0.58 : 0.398,
      0,
      -sw,
    );
    if (id === 0)
      globe(
        c,
        dx,
        1.37 - 0.54 * Math.cos(sw),
        Math.sin(sw) * 0.535 + 0.193,
        0.16,
        0.15,
        0.046,
        1,
      );
  }
  if (id === 0) {
    box(b, 0, 1.43, 0.309, 0.65, 0.106, 0.05);
    globe(c, 0, 1.28, 0.34, 0.3, 0.29, 0.1, 1);
    box(0xf85c35, 0, 1.36, -0.318, 0.58, 0.17, 0.05);
    box(c, 0, 1.36, -0.35, 0.33, 0.058, 0.032, 0, 0, 0, 1);
  } else if (id === 1) {
    box(red, 0, 1.33, 0, 0.45, 0.57, 0.633);
    for (let k of [-1, 1])
      for (let z of [-0.336, 0.336])
        box(z > 0 ? ink : red, 0, 1.33, z, 0.48, 0.057, 0.03, k * 0.56);
    box(ink, 0, 1.31, 0.34, 0.146, 0.28, 0.08);
  } else if (id === 4) {
    for (let i = -1; i <= 1; i++)
      box(white, i * 0.22, 1.06, 0.295, 0.106, 0.29, 0.058);
    for (let k = 0; k < 3; k++)
      box(white, 0, 1.39, 0.32, 0.365, 0.08, 0.053, (k * Math.PI) / 3);
    for (let j = 0; j < 4; j++)
      globe(
        [red, white, red, blue][j],
        -0.59,
        1,
        0.37 + j * 0.035,
        0.94 - j * 0.197,
        0.94 - j * 0.197,
        0.15,
      );
    for (let j = 0; j < 3; j++)
      box(white, -0.59, 1, 0.568, 0.24, 0.06, 0.05, (j * Math.PI) / 3);
  } else if (id === 2) {
    for (let k of [-1, 1])
      for (let j = 0; j < 2; j++)
        globe(0xc9deed, k * 0.225, 1.19 + j * 0.243, 0.307, 0.2, 0.2, 0.1);
  } else if (id === 8) {
    for (let k of [-1, 1])
      for (let i = 0; i < 3; i++)
        box(
          0xcccfff,
          k * (0.075 + i * 0.129),
          1.28 + i * 0.074,
          0.32,
          0.065,
          0.18,
          0.058,
          k * 0.4,
        );
  } else if (!beef) box(b, 0, 1.31, 0.31, 0.245, 0.245, 0.05, 0.785);
  const hw = beef ? 0.91 : 0.86;
  box(face, 0, 1.955, 0, hw, 0.81, 0.79);
  if (id === 0) {
    box(b, 0, 1.97, 0.405, 0.655, 0.56, 0.09);
    box(a, 0, 2.24, 0.46, 0.286, 0.22, 0.05);
    box(0xa41318, 0, 1.76, -0.404, 0.63, 0.108, 0.032);
    box(b, 0, 1.77, 0.464, 0.48, 0.23, 0.044);
    for (const k of [-1, 1]) {
      globe(a, k * 0.43, 1.94, 0, 0.14, 0.36, 0.35);
      box(0x931624, k * 0.335, 1.652, 0.457, 0.158, 0.24, 0.06, -k * 0.47);
    }
    box(ink, 0, 1.748, 0.502, 0.37, 0.046, 0.02);
  } else if (hair) {
    const hc = [
      0, 0, 0xffc236, 0x203429, 0, 0x373048, 0x961e27, 0xb52e21, 0, 0x4b3146,
    ][id];
    box(hc, 0, 2.296, -0.026, hw + 0.09, 0.24, 0.91);
    box(hc, 0, 1.93, -0.359, 0.91, 0.79, 0.22);
    for (let k of [-1, 1]) box(hc, k * 0.418, 2.08, 0.012, 0.13, 0.325, 0.81);
    if (id === 2 || id === 6 || id === 7) {
      for (let k of [-1, 1])
        box(hc, k * 0.39, 1.88, -0.24, 0.255, 1.025, 0.57, k * 0.14);
    }
    if (id === 2 || id === 5) {
      box(b, 0, 2.263, 0.409, 0.84, 0.124, 0.096);
      if (id === 2)
        for (let k of [-1, 1])
          box(white, k * 0.5, 2.411, 0.02, 0.2, 0.585, 0.36, -k * 0.52);
    }
    if (id === 6 || id === 7)
      box(hc, -0.192, 2.236, 0.425, 0.53, 0.196, 0.159, 0.268);
    if (id === 9) {
      box(0x241e35, 0, 1.88, -0.147, 1.036, 1.07, 0.85);
      box(ink, 0, 1.755, 0.43, 0.83, 0.36, 0.098);
    }
  } else if (id === 1) {
    box(red, 0, 1.953, 0, 0.881, 0.834, 0.816);
    for (let i of [-1, 1])
      box(0x981635, i * 0.165, 1.94, 0.414, 0.022, 0.786, 0.018, -i * 0.344);
  } else if (id === 4) {
    box(skin, 0, 1.732, 0.402, 0.71, 0.26, 0.036);
    for (let i of [-1, 1]) {
      box(white, i * 0.062, 2.24, 0.419, 0.048, 0.18, 0.025, i * 0.34);
      box(white, i * 0.437, 2.02, 0, 0.034, 0.174, 0.253);
    }
    box(white, 0, 2.226, 0.419, 0.117, 0.037, 0.032);
  } else if (id === 8) {
    for (const k of [-1, 1]) {
      cone(a, k * 0.31, 2.43, 0.04, 0.34, 0.48, 0.49, -k * 0.21);
      box(b, k * 0.235, 1.86, 0.4, 0.049, 0.35, 0.048, -k * 0.72);
    }
  }
  for (const k of [-1, 1]) {
    const glow = id === 0 || id === 1 || id === 8,
      w = id === 1 ? 0.28 : 0.232,
      y = id === 1 ? 1.981 : 1.992,
      z = id === 0 ? 0.488 : id === 1 ? 0.444 : 0.419;
    box(
      ink,
      k * 0.194,
      y,
      z,
      w + 0.06,
      id === 1 ? 0.31 : 0.14,
      0.043,
      k * (id === 1 ? 0.5 : 0.17),
    );
    box(
      glow || id === 5 ? c : white,
      k * 0.194,
      y,
      z + 0.03,
      w,
      id === 1 ? 0.227 : 0.07,
      0.042,
      k * (id === 1 ? 0.5 : 0.17),
      0,
      0,
      1,
    );
    if (hair && !glow && id !== 5)
      box(ink, k * 0.17, y, z + 0.059, 0.071, 0.118, 0.036);
  }
}
function enemy(b, t) {
  const [, , , , , col, trim] = species[b.type],
    a = b.flash > 0.055 ? 0xfffada : col,
    c = trim,
    phase = Math.sin(t * 9 + b.id);
  const boss = b.type === 5,
    rock = b.type === 4,
    eye = b.type === 2,
    slime = b.type === 1;
  if (slime) {
    globe(a, 0, 0.52, 0, 1.32, 1.14 + phase * 0.13, 1.22);
    globe(0xafff43, 0, 0.34, 0, 1.38, 0.54, 1.27);
    globe(0xefffb9, -0.21, 0.87, 0.39, 0.26, 0.135, 0.084);
    globe(c, 0.09, 1, 0, 0.27, 0.36, 0.29);
    for (let j of [-1, 1])
      globe(ink, j * 0.23, 0.53, 0.545, 0.113, 0.246, 0.088);
    box(ink, 0, 0.38, 0.641, 0.21, 0.07, 0.036);
    return;
  }
  if (eye) {
    globe(a, 0, 1.27, 0, 1.32, 1.39, 1.21);
    globe(white, 0, 1.29, 0.44, 1.04, 1.02, 0.48);
    globe(ink, 0, 1.3, 0.624, 0.642, 0.633, 0.24);
    globe(0xff3572, 0, 1.3, 0.747, 0.312, 0.312, 0.087, 1);
    for (const j of [-1, 1]) {
      box(
        0x422882,
        j * 0.811,
        1.298,
        0,
        0.74,
        0.31,
        0.36,
        j * (phase * 0.46 + 0.25),
      );
      box(c, j * 1.149, 1.428 + phase * 0.204, 0, 0.38, 0.16, 0.28, j * 0.89);
    }
    return;
  }
  for (const j of [-1, 1]) {
    box(ink, j * 0.271, 0.297, 0.091 + j * phase * 0.154, 0.345, 0.51, 0.457);
    box(a, j * 0.25, 0.766, 0, 0.681, 0.88, 0.716);
    box(
      rock ? 0x8a98b6 : a,
      j * 0.626,
      1.02,
      0.05,
      0.396,
      0.521,
      0.578,
      j * 0.24,
    );
    box(
      boss ? gold : ink,
      j * 0.656,
      0.698,
      0.22 - j * phase * 0.11,
      0.41,
      0.46,
      0.44,
    );
    if (rock || boss) cone(c, j * 0.728, 1.43, 0, 0.32, 0.54, 0.394, -j * 0.36);
  }
  box(c, 0, 0.865, 0.408, 0.255, 0.255, 0.14, 0.785);
  box(a, 0, 1.446, 0, 1.14, 0.926, 0.974);
  box(ink, 0, 1.44, 0.426, 1.046, 0.572, 0.2);
  for (const j of [-1, 1]) {
    cone(
      boss ? gold : c,
      j * 0.394,
      1.98,
      0.05,
      0.367,
      boss ? 0.78 : 0.576,
      0.432,
      -j * 0.45,
    );
    box(
      boss ? 0xff525c : 0xffed58,
      j * 0.217,
      1.512,
      0.543,
      0.313,
      0.142,
      0.05,
      j * 0.314,
      0,
      0,
      1,
    );
    box(white, j * 0.204, 1.211, 0.551, 0.129, 0.18, 0.116);
  }
  if (b.type === 3) cone(white, 0, 1.73, 0.611, 0.31, 0.629, 0.325);
  if (rock) box(0x92abc8, 0, 1.885, 0.05, 1.246, 0.24, 1.11);
  if (boss || b.elite) {
    box(gold, 0, 1.934, 0, 1.15, 0.245, 1.096);
    batch.push("gem", 0xfa345b, 0, 2.02, 0.58, 0.45, 0.661, 0.26, 0, 0, 0, 1);
    for (const j of [-1, 0, 1]) cone(gold, j * 0.4, 2.213, 0.395, 0.285, 0.59);
  }
}
function ray(x, z, a, b, col, r = 0.08, y = 1.12) {
  const len = Math.hypot(a - x, b - z);
  box(
    col,
    (x + a) / 2,
    y,
    (z + b) / 2,
    r,
    r,
    len,
    0,
    0,
    Math.atan2(a - x, b - z),
    1,
  );
}
const ee = new T.Vector3();
export function renderer(canvas, hud) {
  const ren = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 150);
  const ctx = hud.getContext("2d"),
    land = new Batch(scene, true),
    figures = new Batch(scene);
  const sun = new T.DirectionalLight(0xfff4e5, 1.99);
  sun.position.set(27, 46.5, 22.5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    top: 46,
    bottom: -46,
    left: -46,
    right: 46,
    near: 0.5,
    far: 120,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.028;
  sun.shadow.bias = -0.00038;
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = T.BasicShadowMap;
  ren.shadowMap.autoUpdate = false;
  scene.add(sun, new T.HemisphereLight(0xfff9fa, 0xffdeea, 1.77));
  // Render the active hero over props so crowds and tent roofs cannot hide the controls' target.
  const front = new T.Scene(),
    player = new Batch(front);
  const keyLight = sun.clone();
  keyLight.castShadow = false;
  front.add(keyLight, new T.HemisphereLight(0xfff9fa, 0xffdeea, 1.77));
  let W,
    H,
    stage = -1,
    ratio = 1;
  function resize() {
    W = innerWidth;
    H = innerHeight;
    ratio = Math.min(2, devicePixelRatio, Math.sqrt(1400000 / (W * H)));
    ren.setPixelRatio(ratio);
    ren.setSize(W, H, false);
    hud.width = Math.floor(W * ratio);
    hud.height = Math.floor(H * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  resize();
  addEventListener("resize", resize);
  function project(x, y, z) {
    ee.set(x, y, z).project(cam);
    return [(0.5 + ee.x / 2) * W, (0.5 - ee.y / 2) * H];
  }
  function tag(str, x, y, size, col, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.font = "900 italic " + size + "px Impact,Arial,Drop,sans-serif";
    ctx.lineWidth = size * 0.22;
    ctx.strokeStyle = "#1c1636";
    ctx.lineJoin = "round";
    ctx.textAlign = "center";
    ctx.strokeText(str, x, y);
    ctx.fillText(str, x, y);
    ctx.globalAlpha = 1;
  }
  function draw(g, profile, chosen, t) {
    if (W !== innerWidth || H !== innerHeight) resize();
    let m = profile.stage;
    if (stage !== m) {
      stage = m;
      ren.shadowMap.needsUpdate = true;
      batch = land;
      land.reset();
      world(m);
      land.flush();
      scene.background = new T.Color(maps[m][7]);
    }
    const menu = !g,
      portrait = W / H < 0.92,
      h = heroes[chosen],
      p = g?.p;
    let span = menu
      ? portrait
        ? 6.95
        : (9.35 * W) / H
      : Math.max(12.85, (13.35 * W) / H);
    const vspan = (span * H) / W;
    let cx = menu ? (portrait ? 0 : (-W / H) * 1.75) : p.x,
      cz = menu ? (portrait ? vspan * 0.052 : 0) : p.z;
    let pitch = menu ? 0.36 : 0.695;
    if (g?.shock) {
      cx += Math.cos(t * 97) * g.shock * 0.48;
      cz += Math.sin(t * 194) * g.shock * 0.44;
    }
    cam.left = -span / 2;
    cam.right = span / 2;
    cam.top = vspan / 2;
    cam.bottom = -vspan / 2;
    cam.position.set(
      cx,
      45 * Math.sin(pitch) + (menu ? 1.2 : 0),
      cz + 45 * Math.cos(pitch),
    );
    cam.lookAt(cx, menu ? 1.2 : 0, cz);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    figures.reset();
    batch = figures;
    root();
    if (menu) {
      const s = portrait ? Math.min(vspan * 0.119, 1.82) : 1.72;
      root(0, 0);
      cyl(ink, 0, 0.27, 0, 5.3, 0.39);
      cyl(h.b, 0, 0.454, 0, 5.22, 0.095);
      cyl(0x25375c, 0, 0.558, 0, 4.95, 0.186);
      ring(h.c, 0, 0.672, 0, 4.57);
      cyl(ink, -0.46, 0.684, -0.28, 2.77, 0.02, 1.37, 2);
      root(0, 0, 0.65, -0.33 + Math.sin(t * 0.93) * 0.19, s);
      avenger(chosen, t, 0, false, false, false);
      root();
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4 + t * 0.45;
        const y = ((i * 0.71 + t * 0.59) % 3.75) + 0.7;
        batch.push(
          "gem",
          i % 2 ? white : h.c,
          Math.sin(a) * 2.13,
          y,
          Math.cos(a) * 2.13,
          0.082,
          0.168,
          0.095,
          0,
          0,
          t,
          1,
        );
      }
    } else {
      const a = hero(g);
      cyl(0x171931, p.x - 0.37, 0.188, p.z - 0.28, 2.25, 0.01, 1.35, 2);
      for (const w of g.wells) {
        ring(w.cd ? 0x56617c : w.color, w.x, 0.216, w.z, 4.25);
        if (w.cd) continue;
        const y = 1.35 + Math.cos(t * 3) * 0.24;
        batch.push(
          "gem",
          w.color,
          w.x,
          y,
          w.z,
          1.53,
          2.41,
          1.53,
          0,
          0,
          t * 1.8,
        );
        ring(w.color, w.x, y, w.z, 2.45, true);
        for (let i = 0; i < 6; i++) {
          let theta = t * 1.9 + (i * TAU) / 6;
          globe(
            white,
            w.x + Math.cos(theta) * 1.42,
            (i * 0.41 + t) % 2.5,
            w.z + Math.sin(theta) * 1.42,
            0.14,
          );
        }
      }
      if (g.holding || g.focus) {
        ring(gold, p.x, 0.262, p.z, g.focus ? 3.2 : 3.7 - 2.6 * g.power);
        if (g.holding) {
          ring(0xffe070, p.x, 0.25, p.z, 12.9, true);
          for (let j = 0; j < 12; j++) {
            const th = (j * TAU) / 12 + t * 4,
              r = (1 - g.power / 0.66) * 3.3 + 0.85;
            batch.push(
              "gem",
              j % 2 ? white : gold,
              p.x + r * Math.sin(th),
              0.34 + g.power * 1.7,
              p.z + r * Math.cos(th),
              0.16,
              0.2,
              0.56,
              0,
              0,
              th,
              1,
            );
          }
        }
      }
      ring(white, p.x, 0.209, p.z, 2.15);
      ring(0x00f9e9, p.x, 0.221, p.z, 2.01);

      if (g.guard) ring(0x96fff5, p.x, 0.32, p.z, 3);
      if (g.burst) {
        for (let j = 0; j < 3; j++) {
          const theta = (j * TAU) / 3 + t * 2.5,
            r = 1.6 + 2.8 * Math.abs(0.69 - g.burst);
          root(
            p.x + Math.sin(theta) * r,
            p.z + Math.cos(theta) * r,
            0.45,
            theta,
            0.87,
          );
          avenger(g.team[j].id, t, 0, true, false, false);
        }
      }
      player.reset();
      batch = player;
      root();
      if (g.guard || g.inv)
        globe(g.guard ? 0x38f2ff : white, p.x, 1.3, p.z, 2.85, 3.1, 2.85, 2);
      root(
        p.x,
        p.z,
        0.2 +
          (p.moving
            ? Math.abs(Math.sin(p.walk)) * 0.092
            : 0.035 * Math.sin(t * 3)),
        p.dir,
        a.id === 3 ? 1.14 : 1,
      );
      if (g.strike > 0)
        basis.multiply(rot.makeRotationX(0.28 * Math.sin(g.strike * 10)));
      else if (g.holding) basis.multiply(rot.makeRotationX(-0.19));
      else if (g.recoil)
        basis.multiply(rot.makeRotationY((-0.18 * g.swing * g.recoil) / 0.16));
      avenger(
        a.id,
        t,
        p.walk,
        g.holding || g.strike ? 2 : g.recoil ? g.swing : 0,
        g.inv > 0.4,
        p.moving,
      );
      root();
      batch = figures;
      for (const b of g.monsters) {
        cyl(
          0x15192b,
          b.x - b.r * 0.4,
          0.184,
          b.z - b.r * 0.25,
          b.r * 2.8,
          0.01,
          b.r * 1.94,
          2,
        );
        if (b.warning > 0) {
          if (b.dashing) {
            ray(
              b.x,
              b.z,
              b.x + b.ux * 7.4,
              b.z + b.uz * 7.4,
              0xff3444,
              0.59,
              0.23,
            );
          } else {
            cyl(
              0xef213b,
              b.x,
              0.224,
              b.z,
              b.radius * 2,
              0.019,
              b.radius * 2,
              2,
            );
            ring(0xff3036, b.x, 0.236, b.z, b.radius * 2);
          }
        }
        if (b.stun) ring(0x84eaff, b.x, 0.26, b.z, b.r * 2.3);
        if (b.boss || b.elite) ring(gold, b.x, 0.235, b.z, b.r * 2.68);
        const size = (b.r / 0.552) * Math.max(0.02, 1 - b.born * 2.7);
        root(
          b.x,
          b.z,
          0.18 + Math.abs(Math.cos(b.clock * 6)) * 0.079,
          b.dir,
          size,
        );
        if (b.kick) basis.multiply(rot.makeRotationX(-b.kick * 1.55));
        if (b.weak) basis.multiply(rot.makeRotationZ(Math.sin(t * 12) * 0.14));
        enemy(b, t);
        root();
      }
      for (const l of g.loot) {
        const y = 0.47 + 0.077 * Math.cos(t * 4 + l.id);
        if (l.v < 0) {
          box(0xff3b4f, l.x, y, l.z, 0.68, 0.47, 0.5);
          box(white, l.x, y + 0.24, l.z, 0.44, 0.04, 0.128);
          box(white, l.x, y + 0.24, l.z, 0.121, 0.04, 0.39);
        } else {
          batch.push(
            "gem",
            0x006ec5,
            l.x,
            y,
            l.z,
            0.387,
            0.575,
            0.37,
            0,
            0,
            t * 3,
          );
          batch.push(
            "gem",
            0x36ffef,
            l.x,
            y + 0.03,
            l.z,
            0.304,
            0.422,
            0.395,
            0,
            0,
            t * 3 + 0.5,
            1,
          );
        }
      }
      for (let j = 0; j < g.boosts[3]; j++) {
        const th = t * 3.3 + (j * TAU) / g.boosts[3];
        globe(
          0xffde32,
          p.x + 2.45 * Math.sin(th),
          0.96,
          p.z + 2.45 * Math.cos(th),
          0.53,
          0.53,
          0.53,
          1,
        );
      }
      for (const s of g.shots) {
        const r = s.enemy ? 0.54 : 0.36;
        globe(s.color, s.x, 1.04, s.z, r, r, r, 1);
        if (s.enemy) ring(red, s.x, 0.25, s.z, 0.79);
        else if (s.target) {
          const theta = Math.atan2(s.target.x - s.x, s.target.z - s.z);
          ray(
            s.x,
            s.z,
            s.x - 0.79 * Math.sin(theta),
            s.z - 0.79 * Math.cos(theta),
            s.color,
            0.106,
            1.04,
          );
        }
      }
      for (const f of g.fx) {
        const k = f.t / f.life;
        if (f.type === "arc") {
          const r = (1 - k * 0.82) * f.r;
          for (let i = 0; i < 26; i++) {
            const th = (i * TAU) / 26 + k;
            box(
              i % 3 ? f.c : white,
              f.x + Math.sin(th) * r,
              0.75 + Math.sin(th) * 0.31,
              f.z + Math.cos(th) * r,
              r * 0.26,
              0.035 + k * 0.22,
              0.09 + 0.17 * k,
              0,
              0,
              th,
              1,
            );
          }
        }
        if (f.type === "bolt") {
          for (let i = 0; i < 6; i++)
            box(
              i % 2 ? white : f.c,
              f.x + (i % 2 ? 0.28 : 0),
              1 + i * 0.95,
              f.z,
              0.23 * k,
              0.998,
              0.19 * k,
              i % 2 ? 0.6 : -0.6,
              0,
              0,
              1,
            );
        }
        if (f.type === "ray")
          ray(f.x, f.z, f.to.x, f.to.z, f.c, f.r * (0.4 + k));
        if (f.type === "ring")
          ring(f.c, f.x, 0.31, f.z, f.r * (1 - k) * 2, true);
        if (f.type === "pop")
          for (let j = 0; j < 9; j++) {
            const d = f.r * (1 - k) * 1.29;
            box(
              j % 2 ? gold : f.c,
              f.x + Math.cos(j * 2.4) * d,
              0.33 + Math.sin(k * 3) * 1.19,
              f.z + Math.sin(j * 2.4) * d,
              0.19 * k,
              0.26 * k,
              0.18 * k,
              j,
              k,
              0,
              1,
            );
          }
      }
    }
    figures.flush();
    ren.render(scene, cam);
    if (!menu) {
      player.flush();
      ren.autoClear = false;
      ren.clearDepth();
      ren.render(front, cam);
      ren.autoClear = true;
    }
    ctx.clearRect(0, 0, W, H);
    if (!g) return;
    const u = Math.min(1.5, Math.max(0.85, W / 530));
    for (const b of g.monsters) {
      const [x, y] = project(
        b.x,
        b.r * (b.type === 1 ? 2.5 : 4.05) + 0.63,
        b.z,
      );
      if ((b.hp < b.max || b.armor) && x > 0 && x < W && y > 0 && y < H) {
        const w = Math.round((34 * u * b.r) / 0.6);
        ctx.fillStyle = "#2c1537";
        ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
        ctx.fillStyle = "#fff8bb";
        ctx.fillRect(x - w / 2, y, (w * b.trail) / b.max, 4);
        if (b.armor) {
          ctx.fillStyle = "#1a1b32";
          ctx.fillRect(x - w / 2 - 1, y + 4, w + 2, 5);
          ctx.fillStyle = b.weak ? "#ffd52f" : "#45eeff";
          ctx.fillRect(
            x - w / 2,
            y + 5,
            w * (b.weak ? b.weak / 2.6 : 1 - b.poise / b.armor),
            3,
          );
        }
        ctx.fillStyle = b.elite ? "#ffc834" : "#ff5161";
        ctx.fillRect(x - w / 2, y, (w * b.hp) / b.max, 4);
      }
      const [sx, sy] = project(b.x, 1, b.z);
      if (
        (g.monsters.length < 5 || b.boss || b.elite) &&
        (sx < 0 || sx > W || sy < 0 || sy > H)
      ) {
        const dx = sx - W / 2,
          dy = sy - H / 2,
          k = Math.max(
            Math.abs(dx) / (W * 0.5 - 18),
            Math.abs(dy) / (H * 0.5 - 65),
          );
        ctx.save();
        ctx.translate(W / 2 + dx / k, H / 2 + dy / k);
        ctx.rotate(Math.atan2(dy, dx));
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-7, -8);
        ctx.lineTo(-7, 8);
        ctx.closePath();
        ctx.strokeStyle = "#39203c";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = b.boss ? "#ffbf12" : "#ff4762";
        ctx.fill();
        ctx.restore();
      }
    }
    for (const w of g.wells) {
      const [x, y] = project(w.x, 2.85, w.z);
      if (x > 0 && x < W && y > H * 0.19 && y < H * 0.76)
        tag(
          w.name + (w.cd ? " " + Math.ceil(w.cd) + "s" : ""),
          x,
          y,
          16 * u,
          w.cd ? "white" : w.color,
        );
    }
    for (const f of g.fx) {
      const k = f.t / f.life;
      if (f.type === "spark") {
        const [x, y] = project(f.x, 1.17, f.z);
        const r = f.r * 19 * u;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(k * 0.6 + f.x);
        ctx.globalAlpha = Math.min(1, k * 2);
        ctx.strokeStyle = f.c;
        ctx.lineWidth = 2.6 * u;
        ctx.fillStyle = "#fffbea";
        ctx.beginPath();
        for (let j = 0; j < 16; j++) {
          const a = (j * TAU) / 16,
            d = j % 2 ? 0.16 * r * k : r * (j % 4 ? 0.68 : 1) * Math.sqrt(k);
          ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
        for (let j = 0; j < 7; j++) {
          ctx.rotate(TAU / 7);
          ctx.fillStyle = j % 2 ? f.c : "#ffbb26";
          ctx.fillRect(r * (1.44 - k), 0, r * 0.52 * k, 3 * u);
        }
        ctx.restore();
      }
    }
    for (const f of g.fx)
      if (f.type === "text" || f.type === "label") {
        const k = f.t / f.life,
          [x, y] = project(
            f.x + (f.drift || 0) * (1.3 - k),
            (f.type === "label" ? 4.3 : 2.1) + (1 - k) * 1.72,
            f.z,
          );
        tag(
          f.r,
          x,
          y,
          Math.round(
            (f.c === "white" ? 16 : 22) *
              u *
              (1 + 0.38 * Math.sin(Math.min(1, (1 - k) * 3.6) * Math.PI)),
          ),
          f.c,
          Math.min(1, k * 2.45),
        );
      }
    // The radar uses the same world coordinates as collisions and pickups.
    const size = Math.min(94, W * 0.203, H * 0.164),
      ox = W * 0.04,
      oy = H * 0.64 - size;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = "#111a3dcc";
    ctx.strokeStyle = "#fff9";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, 10);
    ctx.fill();
    ctx.stroke();
    ctx.translate(size / 2, size / 2);
    const sc = (size - 10) / (limit * 2);
    ctx.fillStyle = "#c2e2ff35";
    for (const i of [-21, 0, 21]) {
      ctx.fillRect(-size * 0.46, sc * i - 1, size * 0.92, 2);
      ctx.fillRect(sc * i - 1, -size * 0.46, 2, size * 0.92);
    }
    for (const w of g.wells) {
      ctx.fillStyle = w.cd ? "#647189" : w.color;
      ctx.fillRect(w.x * sc - 3.3, w.z * sc - 3.3, 6.6, 6.6);
    }
    for (const b of g.monsters) {
      ctx.fillStyle = b.elite || b.boss ? "#ffce3e" : "#ff5469";
      ctx.beginPath();
      ctx.arc(b.x * sc, b.z * sc, b.boss ? 4 : b.elite ? 3 : 1.85, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = "#18254d";
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(p.x * sc, p.z * sc, 4.1, 0, TAU);
    ctx.stroke();
    ctx.fill();
    ctx.restore();
    const [x, y] = project(p.x, 3.03, p.z);
    if (g.holding) {
      const w = 60 * u;
      ctx.fillStyle = "#251b26";
      ctx.fillRect(x - w / 2 - 2, y - 22, w + 4, 9);
      ctx.fillStyle = "#ffcc28";
      ctx.fillRect(x - w / 2, y - 20, (w * g.power) / 0.62, 5);
    }
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 9);
    ctx.lineTo(x + 8, y - 9);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.strokeStyle = inkToCSS;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#76fff0";
    ctx.fill();
  }
  return draw;
}
const inkToCSS = "#141739";
