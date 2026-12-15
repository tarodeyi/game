// Stations are metres along the centre line. Positive yaw turns left.
const COUNT = 3480,
  ORIGIN = 70;
const X = new Float64Array(COUNT),
  Z = new Float64Array(COUNT),
  Y = new Float64Array(COUNT),
  A = new Float64Array(COUNT);
const patterns = [
  [
    [0, 0],
    [56, 0.63],
    [145, -0.61],
    [226, 0.39],
    [300, 0],
  ],
  [
    [0, 0],
    [85, 0.81],
    [135, 0.81],
    [230, -0.54],
    [300, 0],
  ],
  [
    [0, 0],
    [45, 0.32],
    [108, -0.52],
    [179, 0.59],
    [248, -0.33],
    [300, 0],
  ],
  [
    [0, 0],
    [62, 0.55],
    [126, 0.4],
    [212, -0.83],
    [253, -0.73],
    [300, 0],
  ],
  [
    [0, 0],
    [57, 0.13],
    [142, -0.85],
    [234, 0.69],
    [300, 0],
  ],
];
const ease = (t) => (1 - Math.cos(Math.PI * t)) * 0.5;
function between(table, d) {
  let j = 1;
  while (j < table.length - 1 && d > table[j][0]) j++;
  const [a, u] = table[j - 1],
    [b, v] = table[j];
  return u + (v - u) * ease((d - a) / (b - a));
}
export function generateRoad(zone = 0) {
  let prev = -1;
  // Integrate the heading rather than squeezing steep bends onto one axis.
  for (let k = 0; k < 10; k++) {
    let id = k
      ? Math.floor(Math.random() * patterns.length)
      : Math.random() < 0.5
        ? 0
        : 2;
    if (id === prev) id = (id + 1) % patterns.length;
    prev = id;
    const sign = Math.random() < 0.5 ? -1 : 1;
    const strength = [0.79, 0.92, 0.74, 0.87][zone] + Math.random() * 0.18;
    const peak = 105 + Math.random() * 72,
      high = [5, 1.5, 4, 7][zone] + Math.random() * [5, 1.5, 5, 5][zone];
    const hills =
      k % 2
        ? [
            [0, 0],
            [86, (4 + Math.random() * 3) * (zone === 1 ? 0.4 : 1)],
            [151, 2],
            [217, high * 0.82],
            [300, 0],
          ]
        : [
            [0, 0],
            [peak, high],
            [300, 0],
          ];
    for (let d = 0; d < 300; d++) {
      let n = ORIGIN + 18 + k * 300 + d;
      A[n] = (k >= 7 ? 0.23 : 1) * sign * strength * between(patterns[id], d);
      Y[n] = (k >= 7 ? 0.4 : 1) * between(hills, d);
    }
  }
  Z[0] = ORIGIN;
  for (let n = 1; n < COUNT; n++) {
    const a = (A[n] + A[n - 1]) * 0.5;
    X[n] = X[n - 1] - Math.sin(a);
    Z[n] = Z[n - 1] - Math.cos(a);
  }
}
function at(arr, s) {
  const f = Math.max(0, Math.min(COUNT - 1.001, s + ORIGIN)),
    i = Math.floor(f);
  return arr[i] + (arr[i + 1] - arr[i]) * (f - i);
}
export const path = (s) => at(X, s),
  depth = (s) => at(Z, s),
  height = (s) => at(Y, s),
  yaw = (s) => at(A, s);
export const slope = (s) => Math.atan((height(s + 1.5) - height(s - 1.5)) / 3);
export const bend = (s) => (yaw(s + 5) - yaw(s - 5)) / 10;
export function place(obj, x, s, y = 0) {
  const a = yaw(s);
  obj.position.set(
    path(s) + x * Math.cos(a),
    height(s) + y,
    depth(s) - x * Math.sin(a),
  );
  obj.rotation.set(slope(s), a, 0, "YXZ");
}
// Sweep road strips, painted markings and scenery on the same station grid.
export function sweep(mesh, scenery = false) {
  const geo = mesh.geometry,
    pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const s = -pos.getZ(i),
      x = pos.getX(i),
      a = yaw(s);
    const offset = Math.max(-18, Math.min(18, x));
    const h = scenery
      ? height(s) * Math.max(0, Math.min(1, (19 - Math.abs(x)) / 11))
      : height(s);
    pos.setXYZ(
      i,
      path(s) + x + offset * (Math.cos(a) - 1),
      pos.getY(i) + h,
      depth(s) - offset * Math.sin(a),
    );
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return mesh;
}
