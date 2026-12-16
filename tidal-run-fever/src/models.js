import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const PI = Math.PI,
  tau = 2 * PI;
const mats = new Map(),
  geo = new Map();
function material(color) {
  if (color?.isMaterial) return color;
  if (!mats.has(color))
    mats.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.045 }),
    );
  return mats.get(color);
}
function geom(key, create) {
  if (!geo.has(key)) geo.set(key, create());
  return geo.get(key);
}
export function group(parent, x = 0, y = 0, z = 0) {
  const m = new T.Group();
  parent?.add(m);
  m.position.set(x, y, z);
  return m;
}
export function mesh(parent, shape, c, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(shape, material(c));
  parent.add(m);
  m.position.set(x, y, z);
  return m;
}
export function box(p, c, x, y, z, w, h, l, r = 0) {
  let m = mesh(
    p,
    r
      ? geom([w, h, l, r].join(), () => new RoundedBoxGeometry(w, h, l, 2, r))
      : geom("b", () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
  );
  if (!r) m.scale.set(w, h, l);
  return m;
}
export function ball(p, c, x, y, z, w, h = w, l = w) {
  const m = mesh(
    p,
    geom("sphere", () => new T.SphereGeometry(1, 18, 12)),
    c,
    x,
    y,
    z,
  );
  m.scale.set(w, h, l);
  return m;
}
export function cyl(p, c, x, y, z, t, b, h, n = 14) {
  return mesh(
    p,
    geom("c" + [t, b, h, n], () => new T.CylinderGeometry(t, b, h, n)),
    c,
    x,
    y,
    z,
  );
}
export function ring(p, c, x, y, z, r, b, arc = tau) {
  return mesh(
    p,
    geom("r" + [r, b, arc], () => new T.TorusGeometry(r, b, 6, 32, arc)),
    c,
    x,
    y,
    z,
  );
}
const up = new T.Vector3(0, 1, 0),
  v = new T.Vector3();
function limb(p, c, a, b, w, h = w) {
  const mid = a.map((x, i) => (x + b[i]) / 2);
  const m = box(
    p,
    c,
    ...mid,
    w,
    Math.hypot(...a.map((x, i) => x - b[i])) + 0.105,
    h,
    0.065,
  );
  m.quaternion.setFromUnitVectors(
    up,
    v
      .set(...b)
      .sub(new T.Vector3(...a))
      .normalize(),
  );
  return m;
}
// Bake static parts into one vertex-colored mesh while preserving animated pivots.
const baked = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.61,
  metalness: 0.038,
  side: T.DoubleSide,
});
export function bake(root) {
  const list = [];
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((m) => {
    if (!m.isMesh) return;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    g.deleteAttribute("uv");
    if (!g.attributes.color) {
      const c = m.material.color,
        arr = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < arr.length; i += 3) c.toArray(arr, i);
      g.setAttribute("color", new T.BufferAttribute(arr, 3));
    }
    list.push(g);
  });
  if (list.length) {
    root.clear();
    root.add(new T.Mesh(mergeGeometries(list), baked));
  }
  return root;
}
const white = 0xfffbdf,
  navy = 0x10213d,
  red = 0xff3726,
  skin = 0xf69854,
  hair = 0x381626,
  blue = 0x00b6cd;
export function dolphin(shark = false) {
  const m = group(),
    c = shark ? 0x385377 : 0x138adc,
    pale = shark ? 0xdae9f2 : 0xaff8ff;
  ball(m, c, 0, 0, 0, 0.465, 0.478, 1.12);
  ball(m, pale, 0, -0.154, 0.112, 0.422, 0.355, 1.03);
  ball(m, c, 0, 0.101, 0.55, 0.438, 0.418, 0.622);
  ball(m, c, 0, -0.027, 1.088, 0.254, 0.122, 0.423);
  ball(m, pale, 0, -0.111, 1.073, 0.241, 0.084, 0.426);
  const back = cyl(m, c, 0, 0.566, -0.251, 0.031, 0.29, shark ? 0.85 : 0.59, 9);
  back.rotation.x = -0.46;
  back.scale.x = 0.315;
  for (let d of [-1, 1]) {
    ball(m, c, d * 0.533, -0.123, -0.063, 0.467, 0.086, 0.195).rotation.y =
      d * 0.53;
    ball(m, 0xffffff, d * 0.359, 0.118, 0.803, 0.1, 0.123, 0.093);
    ball(m, navy, d * 0.39, 0.119, 0.839, 0.074, 0.096, 0.071);
    ball(m, 0xffffff, d * 0.423, 0.161, 0.875, 0.026);
    if (shark) {
      box(
        m,
        navy,
        d * 0.393,
        0.214,
        0.791,
        0.055,
        0.056,
        0.269,
        0.019,
      ).rotation.x = 0.46;
    }
  }
  const tail = group(m, 0, 0, -0.721);
  ball(tail, c, 0, 0.008, -0.332, 0.238, 0.287, 0.575);
  for (let d of [-1, 1])
    ball(tail, c, d * 0.254, 0.036, -0.792, 0.391, 0.071, 0.168).rotation.y =
      0.51 * d;
  bake(tail);
  m.remove(tail);
  bake(m);
  m.add(tail);
  m.userData.tail = tail;
  return m;
}
function makeShell(p) {
  const root = group(p);
  root.rotation.x = -0.16;
  for (let i = -3; i <= 3; i++) {
    const t = -i * 0.266,
      stick = group(root, 0, -0.328, 0);
    stick.rotation.z = t;
    ball(stick, i % 2 ? 0xffa009 : 0xffdb25, 0, 0.386, 0, 0.131, 0.394, 0.13);
  }
  box(root, 0xff8717, 0, -0.328, 0, 0.456, 0.156, 0.126, 0.048);
  ball(root, 0xfff8b3, 0, -0.17, 0.136, 0.106, 0.095, 0.055);
}
function star(p) {
  const path = new T.Shape();
  for (let i = 0; i < 10; i++) {
    let a = (i * PI) / 5,
      r = i % 2 ? 0.269 : 0.55;
    path[i ? "lineTo" : "moveTo"](r * Math.sin(a), r * Math.cos(a));
  }
  path.closePath();
  mesh(
    p,
    new T.ExtrudeGeometry(path, {
      depth: 0.13,
      bevelEnabled: true,
      bevelSize: 0.044,
      bevelThickness: 0.047,
      bevelSegments: 2,
    }),
    0xffd323,
  );
}
function crate(p) {
  box(p, 0xad481e, 0, 0.58, 0, 1.6, 1.33, 1.33, 0.091);
  for (let d of [-1, 1]) {
    box(p, 0xe78434, d * 0.695, 0.58, 0, 0.172, 1.43, 1.49, 0.036);
    box(p, 0xffaf50, 0, 0.58 + d * 0.603, 0, 1.63, 0.16, 1.49, 0.038);
    box(p, 0xec8c40, 0, 0.58, 0.698, 0.142, 1.58, 0.084, 0.015).rotation.z =
      d * 0.82;
  }
  box(p, 0xb62819, 0, 0.58, 0.812, 0.542, 0.542, 0.069, 0.025).rotation.z =
    0.785;
  box(p, white, 0, 0.644, 0.854, 0.084, 0.25, 0.039);
  box(p, white, 0, 0.428, 0.854, 0.086, 0.075, 0.044);
}
function turtle(p) {
  ball(p, 0x05936b, 0, 0.32, 0, 0.694, 0.414, 0.724);
  ball(p, 0xffe47d, 0, 0.204, 0, 0.698, 0.207, 0.751);
  ball(p, 0x6fee76, 0, 0.4, 0.655, 0.386, 0.31, 0.368);
  for (let d of [-1, 1]) {
    ball(p, navy, d * 0.23, 0.466, 0.908, 0.062, 0.08, 0.069);
    for (let j of [-1, 1])
      ball(
        p,
        0x30cf81,
        d * 0.64,
        0.178,
        j * 0.345,
        0.365,
        0.076,
        0.19,
      ).rotation.y = d * 0.41;
  }
  const shield = group(p, 0, 1.301, 0);
  shield.rotation.x = -0.22;
  ball(shield, 0x12e4bc, 0, 0, 0, 0.453, 0.458, 0.129);
  box(shield, white, 0, 0, 0.131, 0.131, 0.586, 0.043);
  box(shield, white, 0, 0, 0.131, 0.555, 0.131, 0.043);
}
export function object(type) {
  let m = group();
  if (type === "whale") {
    const ink = 0x133560,
      belly = 0xaccfee;
    ball(m, ink, 0, 0, 0, 2.12, 1.18, 1.07);
    ball(m, belly, 0.29, -0.42, 0.12, 1.82, 0.86, 1.01);
    ball(m, ink, 0.63, 0.127, 0.01, 1.52, 1.112, 1.068);
    ball(m, ink, -1.76, -0.08, 0, 0.91, 0.51, 0.646);
    for (let d of [-1, 1]) {
      ball(m, ink, -2.38, 0.05, d * 0.44, 0.435, 0.172, 0.713).rotation.y =
        -d * 0.59;
      ball(m, ink, -0.206, -0.29, d * 1.15, 0.394, 0.166, 0.85).rotation.y =
        -d * 0.57;
      ball(m, 0xffffff, 1.23, 0.11, d * 0.971, 0.208, 0.19, 0.105);
      ball(m, navy, 1.27, 0.13, d * 1.036, 0.123, 0.13, 0.076);
      ball(m, white, 1.29, 0.18, d * 1.086, 0.045);
      for (let i = 0; i < 4; i++)
        ball(
          m,
          0x6faacb,
          0.75 - i * 0.33,
          0.637,
          d * 0.896,
          0.094,
          0.071,
          0.041,
        );
    }
    for (let i = 0; i < 9; i++) {
      const q = i / 8;
      ball(
        m,
        0xb5f8ff,
        0.03 + q * q * 0.4,
        1.1 + q * 1.2,
        0,
        0.091 + 0.097 * q,
        0.232,
        0.112,
      );
    }
    for (let d of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const q = i / 5;
        ball(
          m,
          0xeaffff,
          0.39 + d * 0.66 * q,
          2.39 - q * q * 0.32,
          0.09,
          0.21 - 0.097 * q,
        );
      }
  }
  if (type === "crate") crate(m);
  if (type === "shell") makeShell(m);
  if (type === "star") star(m);
  if (type === "turtle") turtle(m);
  if (type === "rock") {
    for (let i = -1; i <= 1; i++) {
      const a = mesh(
        m,
        new T.DodecahedronGeometry(1, 0),
        i === 0 ? 0x403754 : 0x685071,
        0.543 * i,
        0.236,
        Math.abs(i) * 0.178,
      );
      a.scale.set(0.79, i === 0 ? 1.885 : 0.964, 0.851);
      a.rotation.z = -i * 0.31 + 0.12;
    }
    for (let d of [-1, 1])
      box(m, 0xff5131, d * 0.19, 1.06, 0.765, 0.535, 0.118, 0.078).rotation.z =
        d * 0.43;
  }
  if (type === "log") {
    const l = cyl(m, 0x793e28, 0, 0.23, 0, 0.415, 0.44, 2.35);
    l.rotation.z = PI / 2;
    for (let d of [-1, 1]) {
      cyl(m, 0xffbc42, d * 0.81, 0.23, 0, 0.448, 0.452, 0.217).rotation.z =
        PI / 2;
      cyl(m, 0xfaac61, d * 1.18, 0.23, 0, 0.358, 0.369, 0.038).rotation.z =
        PI / 2;
    }
    box(m, 0x793e28, 0.3, 0.524, 0, 0.295, 0.611, 0.261, 0.061).rotation.z =
      -0.5;
  }
  if (type === "shark") {
    m = dolphin(true);
    m.scale.setScalar(1.2);
    return m;
  }
  if (type === "arm") {
    let pts = [];
    for (let i = 0; i < 13; i++) {
      let q = i / 12;
      pts.push(
        new T.Vector3(
          0.52 * Math.sin(q * 5.42),
          q * 3.07,
          0.21 * Math.sin(q * 3.81),
        ),
      );
    }
    for (let i = 0; i < 12; i++) {
      const a = pts[i],
        b = pts[i + 1],
        v = b.clone().sub(a),
        p = a.clone().lerp(b, 0.5);
      const c = cyl(
        m,
        0x9d1f83,
        p.x,
        p.y,
        p.z,
        0.59 - i * 0.036,
        0.626 - i * 0.036,
        v.length() + 0.1,
      );
      c.quaternion.setFromUnitVectors(up, v.normalize());
      for (let d of [-1, 1])
        ball(
          m,
          0xff8f8a,
          p.x + d * (0.22 - i * 0.011),
          p.y,
          p.z + 0.522 - i * 0.034,
          0.128 - i * 0.006,
          0.107 - i * 0.005,
          0.059,
        );
    }
    ball(m, 0xcb2a91, ...pts[12].toArray(), 0.199);
  }
  if (type === "whirl") {
    for (let i = 0; i < 4; i++) {
      const a = ring(
        m,
        i % 2 ? 0xe5d4ff : 0x8b4aff,
        0,
        0.082 + i * 0.033,
        0,
        1.25 - i * 0.292,
        0.07,
        4.56,
      );
      a.rotation.order = "YXZ";
      a.rotation.x = -PI / 2;
      a.rotation.y = i * 1.58;
    }
    ball(m, 0x391672, 0, 0.013, 0, 1.29, 0.065, 1.29);
  }
  return bake(m);
}
