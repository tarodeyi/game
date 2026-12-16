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
    geom("sphere", () => new T.SphereGeometry(1, 13, 9)),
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
// Bake static parts into one vertex-colored mesh while preserving animated pivots.
const baked = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.71,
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
