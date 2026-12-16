// Arc-length samples of the flight corridor. Local -Z is forward.
import { Vector3, Quaternion, Euler } from "three";
const step = 4,
  TAU = 2 * Math.PI;
export function buildPath(r) {
  const a = new Vector3(),
    q = new Quaternion(),
    rot = new Euler(),
    f = new Vector3();
  r.path = [];
  const start = 1700 + Math.floor(r.phase * 100);
  r.sectors = [
    { s: start, n: 1480, name: "VERTICAL LOOP" },
    { s: Math.round(0.49 * r.length), n: 1210, name: "CORKSCREW" },
    { s: r.length - 2470, n: 1190, name: "INVERTED TUNNEL" },
  ];
  for (let s = -400; s < r.length + 1210; s += step) {
    let pitch =
        0.165 * Math.sin(s * 0.005 + r.lift) + 0.083 * Math.sin(s * 0.0102),
      yaw =
        0.33 * Math.sin(s * 0.004 * r.bend + r.phase) +
        0.13 * Math.cos(s * 0.008),
      bank = 0.14 * Math.sin(s * 0.005 + r.phase);
    if (s < 460) {
      let t = Math.max(0, (s - 80) / 380);
      pitch *= t;
      yaw *= t;
      bank *= t;
    }
    for (let i = 0; i < 3; i++) {
      let sec = r.sectors[i],
        t = (s - sec.s) / sec.n;
      if (t < 0 || t > 1) continue;
      const k = t - Math.sin(t * TAU) / TAU;
      if (i === 0) {
        pitch += TAU * (0.72 * t + 0.28 * k);
        yaw += 0.22 * Math.sin(TAU * t);
      }
      if (i === 1) {
        pitch += 0.48 * Math.sin(t * TAU);
        yaw += 0.46 * (1 - Math.cos(t * TAU));
        bank -= TAU * k;
      }
      if (i === 2)
        bank +=
          (Math.PI *
            (t < 0.34
              ? 1 - Math.cos((t / 0.34) * Math.PI)
              : t > 0.66
                ? 1 - Math.cos(((1 - t) / 0.34) * Math.PI)
                : 2)) /
          2;
    }
    q.setFromEuler(rot.set(pitch, -yaw, bank, "YXZ"));
    f.set(0, 0, -1).applyQuaternion(q);
    r.path.push({ p: a.clone(), q: q.clone(), slope: f.y });
    a.addScaledVector(f, step);
  }
}
export function slope(r, s) {
  return r.path[Math.floor((s + 400) / step)].slope;
}
export function place(r, s, x, y, p, q) {
  const n = (s + 400) / step,
    i = Math.floor(n),
    a = r.path[i],
    b = r.path[i + 1];
  q.copy(a.q).slerp(b.q, n - i);
  p.set(x, y, 0)
    .applyQuaternion(q)
    .add(a.p)
    .addScaledVector(offset.subVectors(b.p, a.p), n - i);
  return p;
}
const offset = new Vector3();
