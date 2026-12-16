import { landmark } from "./models.js";
import { themes } from "./tour.js";
export { courses } from "./tour.js";
import { path, height, depth, yaw, bend, sweep } from "./course.js";
export { path, yaw, place, generateRoad } from "./course.js";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
const enamel = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.49,
  metalness: 0.12,
  side: T.DoubleSide,
});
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
const ink = 0x11203b,
  white = 0xfff9e7;
export function car(color, lv, kit = {}) {
  const stripe = kit.stripe ?? white;
  const group = new T.Group();
  group.axles = [];
  const shape = kit.shape ?? 0;
  const black = 0x101831;
  hull(black, [
    [0.14, 0.88, -1.54, 1.6, 0.24],
    [0.31, 1, -1.7, 1.7, 0.2],
  ]);
  hull(color, [
    [0.28, 0.97, -1.66, 1.66, 0.23],
    [0.54, 1.04, -1.72, 1.72, 0.22],
    [0.79, 0.98, -1.59, 1.62, 0.22],
    [0.86, 0.9, -1.39, 1.48, 0.2],
  ]);
  hull(ink, [
    [0.85, 0.89, -1.16, 1.11, 0.19],
    [1.32, 0.72, -0.58, 0.64, 0.17],
  ]);
  hull(color, [
    [1.305, 0.74, -0.6, 0.67, 0.17],
    [1.395, 0.68, -0.51, 0.56, 0.16],
  ]);
  box(black, 0, 0.58, 1.705, 1.65, 0.255, 0.055);
  box(black, 0, 0.25, 1.69, 1.43, 0.26, 0.1);
  box(0xeafcff, 0, 0.45, 1.75, 0.47, 0.14, 0.04);
  box(0x143253, 0, 0.45, 1.775, 0.34, 0.055, 0.01);
  for (const s of [-1, 1]) {
    box(stripe, s * 0.158, 1.403, 0.025, 0.225, 0.015, 1.03);
    box(stripe, s * 0.158, 0.865, 1.29, 0.225, 0.015, 0.37);
    box(stripe, s * 0.158, 0.826, 1.55, 0.225, 0.018, 0.162, 0.47);
    box(color, s * 0.796, 1.08, 0.24, 0.06, 0.5, 0.095, 0, 0, s * 0.35);
    box(black, s * 0.97, 0.275, 0, 0.15, 0.17, 1.72);
    box(color, s * 1.075, 1, -0.61, 0.28, 0.15, 0.19, 0, -s * 0.21);
    box(ink, s * 1.075, 1, -0.51, 0.225, 0.095, 0.012, 0, -s * 0.21);
    for (const z of [-1.04, 1.075]) {
      const bodyParts = parts;
      parts = [];
      tube(0x131934, s * 0.93, 0.373, z, 0.385, 0.385, 0.378, 20, 0, 0, pi / 2);
      tube(0x485876, s * 1.123, 0.373, z, 0.27, 0.27, 0.022, 16, 0, 0, pi / 2);
      tube(ink, s * 1.14, 0.373, z, 0.21, 0.21, 0.019, 16, 0, 0, pi / 2);
      for (let j = 0; j < 3; j++)
        box(0xb3c3d0, s * 1.16, 0.373, z, 0.025, 0.45, 0.06, (j * pi) / 3);
      tube(color, s * 1.19, 0.373, z, 0.095, 0.095, 0.028, 10, 0, 0, pi / 2);
      const tire = end(group);
      tire.geometry.translate(0, -0.373, -z);
      tire.position.set(0, 0.373, z);
      group.axles.push(tire);
      parts = bodyParts;
    }
    tube(0x768397, s * 0.544, 0.24, 1.75, 0.122, 0.122, 0.18, 12, pi / 2);
    tube(black, s * 0.544, 0.24, 1.845, 0.085, 0.085, 0.025, 12, pi / 2);
    if (lv > 0) {
      box(ink, s * 0.63, 0.992, 1.37, 0.08, 0.29, 0.13);
      box(ink, s * 1.1, 1.15, 1.38, 0.08, 0.27, 0.46);
    }
    if (lv > 1) {
      box(0xffbd11, s * 1.11, 0.24, 0, 0.14, 0.14, 1.38);
      box(color, s * 1.05, 0.65, 1.01, 0.12, 0.18, 1.03);
    }
    if (lv > 2) {
      tube(0x243451, s * 0.9, 0.42, 1.69, 0.205, 0.205, 0.38, 10, pi / 2);
      tube(0x3bfeff, s * 0.9, 0.42, 1.9, 0.15, 0.15, 0.05, 10, pi / 2);
    }
  }
  if (lv > 0) {
    box(ink, 0, 1.12, 1.38, 2.22, 0.085, 0.36);
    box(color, 0, 1.17, 1.39, 2.17, 0.045, 0.35);
  }
  if (kit.crown) {
    tube(0xffaf08, 0, 1.48, 0, 0.335, 0.32, 0.16);
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3;
      tube(
        0xffd731,
        0.265 * Math.cos(a),
        1.665,
        0.265 * Math.sin(a),
        0.012,
        0.144,
        0.31,
        5,
      );
      rock(
        0xff396b,
        0.27 * Math.cos(a),
        1.836,
        0.27 * Math.sin(a),
        0.061,
        0.061,
        0.061,
      );
    }
  }
  if (kit.blade) {
    for (const side of [-1, 1]) {
      add(
        new T.OctahedronGeometry().scale(0.15, 0.31, 0.82),
        0x395fff,
        side * 1.08,
        0.82,
        1.12,
        -0.53,
        side * 0.22,
        -side * 0.4,
      );
      add(
        new T.OctahedronGeometry().scale(0.084, 0.18, 0.93),
        0x65fff6,
        side * 1.19,
        0.97,
        1.2,
        -0.52,
        side * 0.22,
        -side * 0.4,
      );
    }
  }
  if (shape) {
    const accent = kit.stripe;
    if ([3, 4, 8].includes(shape)) {
      box(color, 0, 1.37, 0.25, 1.5, shape === 4 ? 0.8 : 0.42, 1.39);
      box(ink, 0, 1.51, 0.965, 1.28, 0.28, 0.04);
      box(accent, 0, shape === 4 ? 1.81 : 1.61, 0.24, 1.53, 0.08, 1.45);
    }
    if ([1, 5, 7, 9].includes(shape)) {
      box(accent, 0, 1.46, 1.44, 2.42, 0.1, 0.38);
      for (const s of [-1, 1]) box(ink, s * 0.87, 1.15, 1.43, 0.12, 0.64, 0.21);
    }
    for (const s of [-1, 1]) {
      box(accent, s * 1.04, 0.54, 0, 0.055, 0.16, 1.62);
      if (shape === 2 || shape === 6 || shape === 10)
        box(accent, s * 0.76, 1.01, 1.44, 0.14, 0.62, 0.89, -0.48);
    }
    if (shape === 8) tube(ink, 0, 1.13, 1.55, 0.45, 0.45, 0.36, 14, pi / 2);
    if (shape === 9) box(0xffc838, 0, 1.43, 0.15, 0.44, 0.07, 1.05);
  }
  end(group, enamel);
  for (const s of [-1, 1]) {
    box(0xff2438, s * 0.54, 0.602, 1.744, 0.505, 0.149, 0.015);
    box(0xffc980, s * 0.54, 0.61, 1.754, 0.423, 0.048, 0.02);
    box(0xe2faff, s * 0.57, 0.59, -1.7, 0.44, 0.14, 0.04);
  }
  box(0xff5431, 0, 0.633, 1.741, 0.24, 0.039, 0.02);
  end(group, flat);
  const shade = new T.Mesh(
    new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({
      color: 0x132040,
      transparent: true,
      opacity: 0.47,
      depthWrite: false,
    }),
  );
  shade.rotation.x = -pi / 2;
  shade.scale.set(1.38, 2.12, 1);
  shade.position.y = 0.034;
  group.add(shade);
  group.shade = shade;
  const boost = new T.Group();
  group.add(boost);
  for (const s of [-1, 1]) {
    tube(
      kit.fire ?? 0x27dbff,
      s * 0.544,
      0.24,
      2.34,
      0.012,
      0.133,
      1.08,
      9,
      pi / 2,
    );
    tube(white, s * 0.544, 0.24, 2.03, 0.02, 0.1, 0.42, 9, pi / 2);
  }
  end(boost, flat);
  group.boost = boost;
  if (shape) {
    group.scale.set(
      ...[
        [1, 1, 1],
        [1.04, 0.83, 1.09],
        [1.06, 0.94, 1.04],
        [1, 1.1, 1],
        [1.08, 1.13, 1.09],
        [0.96, 1, 0.96],
        [0.87, 0.85, 0.85],
        [1.02, 0.78, 1.06],
        [1.05, 1, 1],
        [1, 1, 1],
        [1.03, 0.89, 1.04],
      ][shape],
    );
  }
  return group;
}
export function disposeObject(root) {
  root.removeFromParent();
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (
      o.material &&
      o.material !== enamel &&
      o.material !== lit &&
      o.material !== flat
    )
      o.material.dispose();
  });
}

function palm(x, y, z, h, dir) {
  tube(
    0xa85a34,
    x + dir * 0.36,
    y + h / 2,
    z,
    0.13,
    0.26,
    h + 0.11,
    8,
    0,
    0,
    (-dir * 0.72) / h,
  );
  x += dir * 0.72;
  y += h;
  for (let i = 0; i < 9; i++) {
    const a = (i * pi * 2) / 9,
      d = i % 2 ? 0.45 : 0.28,
      col = [0x12ab66, 0x6ccf39, 0x14a951, 0x94dc32][i % 4];
    const leaf = new T.OctahedronGeometry(1).scale(0.55, 0.13, 1.65);
    add(
      leaf,
      col,
      x + Math.sin(a) * 1.15,
      y + d,
      z + Math.cos(a) * 1.15,
      -d,
      a,
    );
    add(
      new T.OctahedronGeometry(1).scale(0.41, 0.08, 1),
      col,
      x + Math.sin(a) * 2.66,
      y + d * 2 - 0.61,
      z + Math.cos(a) * 2.66,
      0.76,
      a,
    );
  }
  rock(0x875429, x, y, z, 0.38, 0.43, 0.38);
}
function windmill(x, y, z, h) {
  tube(white, x, y + h / 2, z, 0.28, 0.67, h);
  for (let j = 0; j < 3; j++) {
    const a = (j * 2 * pi) / 3 + 0.32;
    box(
      white,
      x - 2.6 * Math.sin(a),
      y + h + 2.6 * Math.cos(a),
      z + 0.34,
      0.36,
      5.2,
      0.17,
      0,
      0,
      a,
    );
  }
  rock(0xff5831, x, y + h, z + 0.54, 0.55, 0.55, 0.5);
}
export function scenery(world, theme = 0) {
  const scene = new T.Group();
  world.add(scene);
  const night = [3, 8, 10].includes(theme),
    snow = theme === 2,
    sand = theme === 1;
  const [, skyColor, haze, water, ground, edge] = themes[theme];
  const rgb = (n) =>
    [16, 8, 0].map((s) => (((n >> s) & 255) / 255).toFixed(4)).join(",");
  const top = rgb(skyColor),
    bottom = rgb(haze),
    line = night ? 0x93e7ff : white;
  world.background = new T.Color(haze);
  world.fog = new T.Fog(haze, 95, 215);
  const sky = new T.Mesh(
    new T.SphereGeometry(275, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 p;void main(){float v=clamp(normalize(p).y*1.7,0.,1.);gl_FragColor=vec4(mix(vec3(${bottom}),vec3(${top}),pow(v,.52)),1.);}`,
    }),
  );
  scene.add(sky);
  scene.add(
    new T.HemisphereLight(
      night ? 0xa495ff : 0xfffaff,
      0xaebcfa,
      night ? 1.6 : 1.94,
    ),
  );
  const sun = new T.DirectionalLight(
    sand ? 0xffc39b : night ? 0xf197ff : 0xfff5cb,
    night ? 1.48 : 2.12,
  );
  sun.position.set(7, 12, 4);
  scene.add(sun);
  const rim = new T.DirectionalLight(0xbddfff, 0.83);
  rim.position.set(-6, 4, -8);
  scene.add(rim);
  box(water, 0, -3.02, 0, 560, 0.1, 560);
  for (let i = 0; i < 550; i++)
    box(
      new T.Color(water).lerp(new T.Color(0xffffff), 0.29),
      Math.random() * 250 - 125,
      -2.92,
      Math.random() * 250 - 125,
      1 + Math.random() * 5,
      0.05,
      0.19,
    );
  const ocean = end(scene, flat);
  if (night) {
    for (let i = 0; i < 250; i++)
      rock(
        0xfffaff,
        Math.random() * 220 - 110,
        Math.random() * 76 + 6,
        -67 - Math.random() * 66,
        0.15,
        0.15,
        0.15,
      );
    rock(0xffeeae, 23, 28, -87, 7, 7, 7, 1);
  }
  if (sand) rock(0xfff097, -20, 17, -90, 11, 11, 11, 1);
  if (!night)
    for (let i = 0; i < (sand ? 10 : 32); i++) {
      const x = (Math.random() - 0.5) * 280,
        y = 9 + Math.random() * 36,
        z = -50 - Math.random() * 90;
      for (let k = -2; k < 3; k++)
        rock(
          sand ? 0xffbf8a : 0xfffefe,
          x + k * 4,
          y,
          z,
          6,
          1.65 + (2 - Math.abs(k)) * 1.7,
          5,
        );
    }
  const clouds = end(scene, flat);
  const chunks = new Map(),
    templates = new Map();
  // Reuse unbent, merged vertex data. Only a moving window is uploaded.
  function fromTemplate(key, chunk, s, decor) {
    const template = templates.get(key);
    if (!template) return false;
    const clone = new T.Mesh(
      template.geometry.clone().translate(0, 0, template.s - s),
      lit,
    );
    chunk.add(clone);
    sweep(clone, decor);
    return true;
  }
  function remember(key, chunk, s, decor) {
    const mesh = end(chunk);
    templates.set(key, { geometry: mesh.geometry.clone(), s });
    sweep(mesh, decor);
  }
  function buildChunk(s) {
    const chunk = new T.Group();
    scene.add(chunk);
    chunks.set(s, chunk);
    const roadKey = "road:" + ((s + 300) % 12);
    if (!fromTemplate(roadKey, chunk, s, false)) {
      for (let i = s; i < s + 50; i += 2) {
        const xx = 0,
          ang = 0,
          d = 2;
        box(ground, xx, -0.215, -i - 1, 34.2, 0.43, d, 0, ang);
        if (i % 6 === 0)
          for (let m = -3; m <= 3; m++)
            box(line, m * 3.9, 0.028, -i - 1, 0.12, 0.016, d);
        for (const sign of [-1, 1]) {
          const dx = (a) => xx + (a + 9.75) * sign;
          box(line, dx(5.88), 0.027, -i - 1, 0.145, 0.02, d, 0, ang);
          box(
            i % 4 ? edge : line,
            dx(6.27),
            0.025,
            -i - 1,
            0.59,
            0.06,
            d,
            0,
            ang,
          );
          box(
            night ? line : 0xddefff,
            dx(6.94),
            0.54,
            -i - 1,
            0.18,
            0.22,
            d,
            0,
            ang,
          );
          if (i % 4 === 0) {
            if (i % 12 === 0)
              box(0x58748c, dx(5.3), -7, -i - 1, 1.1, 13.55, 1.2);
            box(0x35517a, dx(6.94), 0.31, -i - 1, 0.21, 0.67, 0.22);
            box(0xffcb11, dx(6.94), 0.83, -i - 1, 0.24, 0.21, 0.24);
          }
        }
      }
      remember(roadKey, chunk, s, false);
    }
    // Chevron boards on the outside rail indicate the direction of each bend.
    for (let i = s; i < s + 50; i += 2) {
      const curve = bend(i);
      if (i % 10 || Math.abs(curve) < 0.01) continue;
      const side = Math.sign(curve),
        x = side * 16.53;
      box(0x192235, x, 1.47, -i, 1.25, 1.15, 0.13);
      box(0x26354f, x, 0.83, -i, 0.11, 0.58, 0.12);
      for (const k of [-1, 1])
        box(
          0xffe32c,
          x,
          1.47 + 0.19 * k,
          -i + 0.09,
          0.64,
          0.18,
          0.08,
          0,
          0,
          side * k * 0.69,
        );
    }
    if (parts.length) sweep(end(chunk, flat));
    const key = s <= 0 ? s : 50 + (s % 300);
    if (fromTemplate(key, chunk, s, true)) return;
    for (const side of [-1, 1]) {
      const x = side * 10;
      if (theme >= 4) {
        landmark(theme, side * 11, -s, s / 50);
        continue;
      }
      if (night) {
        for (let j = 0; j < 5; j++) {
          const z = s + j * 10;
          const h = 9 + Math.random() * 34,
            col = j % 2 ? 0x24eeff : 0xff33b5;
          const base = side * (17 + Math.random() * 13);
          box(0x1d1640, base, h / 2 - 3, -z, 9, h + 3, 9);
          box(col, base, h - 1.8, -z, 9.1, 0.4, 9.1);
          for (let k = 1; k < h - 3; k += 2.5)
            box(col, base, k, -z, 9.08, 0.26, 9.08);
          box(0x131534, side * 7.4, 2.8, -z, 0.23, 5.6, 0.23);
          box(col, side * 7.4, 4, -z, 0.26, 3, 0.26);
        }
        if (side === 1 && s % 150 === 0)
          box(0x33e6ff, 0, 9, -s, 34.5, 0.32, 0.42);
        continue;
      }
      if (snow || sand) {
        for (let j = 0; j < 6; j++) {
          const z = s + j * 8,
            b = side * (10 + Math.random() * 4);
          rock(snow ? 0xedfdff : 0xffb252, b, -1.6, -z, 3.4, 2.3, 5.1);
          if (snow) {
            const h = 3 + Math.random() * 5;
            tube(0x4f3448, b, h * 0.23, -z, 0.19, 0.22, h * 0.6);
            for (let k = 0; k < 3; k++) {
              const w = 1.9 - k * 0.33;
              tube(0x105779, b, h * (0.38 + k * 0.22), -z, 0, w, h * 0.58, 7);
              tube(
                0xf5ffff,
                b,
                h * (0.453 + k * 0.22),
                -z,
                0,
                w * 0.86,
                h * 0.49,
                7,
              );
            }
          } else if (j % 2 === 0) {
            let h = 2 + Math.random() * 2;
            tube(0x2ca077, b, h / 2, -z, 0.23, 0.31, h);
            for (const a of [-1, 1]) {
              box(
                0x38b075,
                b + 0.32 * a,
                h * 0.53 + a * 0.3,
                -z,
                0.75,
                0.35,
                0.35,
              );
              tube(
                0x38b075,
                b + 0.71 * a,
                h * 0.53 + a * 0.3 + 0.47,
                -z,
                0.18,
                0.19,
                1.2,
              );
            }
          }
        }
        const mx = x + side * 32,
          h = 18 + Math.random() * 30;
        if (snow) {
          tube(0x6379be, mx, h / 2 - 3, -s, 0, 24, h, 7);
          tube(0xf1fcff, mx, h * 0.77 - 3, -s, 0, 11.3, h * 0.46, 7);
        } else {
          for (let k = 0; k < 6; k++)
            tube(
              [0xac4642, 0xe76432, 0xff9143][k % 3],
              mx,
              (h * (k + 0.5)) / 7 - 3,
              -s,
              15 - k,
              17 - k,
              h / 7,
              7,
            );
          tube(0xffc46b, mx, (h * 6) / 7 - 3, -s, 11, 11, 1.3, 7);
        }
        continue;
      }
      for (let j = 0; j < 4; j++) {
        const p = s + j * 13;
        if (
          (s === 0 && j < 2 && side === -1) ||
          (s / 50 + j + (side + 1) / 2) % 3 === 0
        )
          continue;
        const base = side * 10.8;
        rock(0xffdc78, base, -2.55, -p, 4.8, 2.43, 7);
        rock(0x6abf34, base, -1.23, -p, 3.35, 1.8, 4);
        palm(base, 0.26, -p, 4 + Math.random() * 3, -side);
      }
      const p = s / 50 + side;
      if (p % 3 === 0 && s !== 0) {
        const bx = x + side * 24;
        rock(0xeda661, bx, -4, -s, 21, 10, 21);
        rock(0x63cb48, bx, -2, -s, 19, 11, 19);
        rock(0x39ab66, bx + side * 7, -1, -s - 6, 15, 15, 12);
        windmill(bx, 6, -s, 10);
      } else {
        const bx = s === 0 ? side * 19 : x + side * 15;
        const boatZ = s === 0 ? -25 : -s;
        box(white, bx, -2.5, boatZ, 5, 1, 1.69);
        tube(white, bx, 0.96, boatZ, 0.052, 0.052, 7);
        for (const r of [-1, 1]) {
          const g = new T.BufferGeometry();
          g.setAttribute(
            "position",
            new T.Float32BufferAttribute(
              [0, 0, 0, r * 2.65, 0, 0, 0, r === 1 ? 6 : 4, 0],
              3,
            ),
          );
          g.computeVertexNormals();
          add(g, r === 1 ? white : 0xff5951, bx + 0.16 * r, -1.56, boatZ);
        }
      }
    }
    remember(key, chunk, s, true);
  }
  return {
    scene,
    update(s) {
      const base = Math.floor(s / 50) * 50;
      for (
        let p = Math.max(-50, base - 50);
        p <= Math.min(base + 250, 2450);
        p += 50
      )
        if (!chunks.has(p)) buildChunk(p);
      for (const [p, g] of chunks) {
        if (p < base - 100 || p > base + 300) {
          disposeObject(g);
          chunks.delete(p);
        } else g.visible = p >= base - 50 && p <= base + 200;
      }
      sky.position.set(path(s), height(s), depth(s));
      clouds.position.set(path(s), 0, depth(s));
      ocean.position.set(
        Math.round(path(s) / 80) * 80,
        0,
        Math.round(depth(s) / 80) * 80,
      );
    },
  };
}
export const colors = [0xff3644, 0x008cff, 0xffb400];
export function arch(type) {
  const g = new T.Group(),
    c = colors[type];
  for (const k of [-1, 1]) {
    box(c, k * 1.824, 1.69, 0, 0.24, 3.38, 0.34);
    box(ink, k * 1.824, 0.23, 0, 0.31, 0.46, 0.52);
    box(white, k * 1.824, 1.87, 0.18, 0.08, 2.37, 0.03);
  }
  box(c, 0, 3.37, 0, 3.87, 1.04, 0.38);
  box(c, 0, 0.067, 0, 3.74, 0.047, 1.65);
  if (type === 0) {
    for (let s of [-1, 1])
      box(
        white,
        s * 0.097,
        3.37 + s * 0.146,
        0.22,
        0.19,
        0.56,
        0.025,
        0,
        0,
        -0.65,
      );
    box(white, 0, 3.37, 0.23, 0.46, 0.12, 0.025);
  } else if (type === 1) {
    const sh = new T.Shape();
    sh.moveTo(-0.37, 0.33);
    sh.lineTo(0.37, 0.33);
    sh.lineTo(0.31, -0.12);
    sh.lineTo(0, -0.39);
    sh.lineTo(-0.31, -0.12);
    add(new T.ShapeGeometry(sh), white, 0, 3.37, 0.21);
  } else add(new T.TorusGeometry(0.297, 0.097, 6, 20), white, 0, 3.37, 0.22);
  end(g, flat);
  return g;
}
export function finish() {
  const g = new T.Group();
  for (let s of [-1, 1]) box(0x0864c6, s * 16.2, 3, 0, 0.55, 6, 0.55);
  for (let i = 0; i < 60; i++)
    for (let j = 0; j < 3; j++) {
      let color = (i + j) % 2 ? white : ink;
      box(color, (i - 29.5) * 0.55, 5 + j * 0.55, 0, 0.55, 0.55, 0.6);
      box(color, (i - 29.5) * 0.55, 0.015, j * 0.55, 0.55, 0.04, 0.55);
    }
  end(g);
  return g;
}

// A 10 m incline with three luminous launch arrows bent to follow the road.
export function jumpRamp(x, s) {
  const g = new T.Group();
  for (let i = 0; i < 5; i++) {
    const z = -s + 9 - 2 * i,
      y = 0.125 * (1 + 2 * i);
    box(0x12304b, x, y - 0.088, z, 3.61, 0.21, 2.03, Math.atan(0.125));
    for (const k of [-1, 1])
      box(
        0xffd33d,
        x + 1.73 * k,
        y + 0.056,
        z,
        0.17,
        0.135,
        2.03,
        Math.atan(0.125),
      );
    if (i % 2 === 0)
      for (const k of [-1, 1])
        box(
          0x2effe2,
          x + 0.61 * k,
          y + 0.055,
          z,
          1.52,
          0.072,
          0.46,
          0.126,
          -k * 0.55,
        );
  }
  box(0x0ccfbf, x, 0.62, -s, 3.59, 1.25, 0.11);
  sweep(end(g, flat));
  return g;
}
export { box, tube, rock, add, end, flat };
