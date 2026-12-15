import * as T from "three";
const { PI } = Math;
export function part(p, geo, mat, x, y, z) {
  const m = new T.Mesh(geo, mat);
  p.add(m);
  m.position.set(x, y, z);
  return m;
}
export function group(p, x = 0, y = 0, z = 0) {
  const a = new T.Group();
  p.add(a);
  a.position.set(x, y, z);
  return a;
}
const materials = new Map();
export function paint(c) {
  if (!materials.has(c))
    materials.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        roughness: 0.54,
        metalness: 0.14,
        side: T.DoubleSide,
      }),
    );
  return materials.get(c);
}
export function plane(parent, style = 0, ghost = false) {
  const root = group(parent),
    p = group(root);
  const [red, accent] = [
    [0xfa3732, 0xffbd27],
    [0x00c6c8, 0xff5278],
    [0xffb414, 0x5c49ed],
    [0x7654fb, 0x74ffa4],
    [0x2276ff, 0x53fdfb],
    [0xff329c, 0xfffc34],
    [0x6de11d, 0x174ab2],
    [0x273167, 0xffc736],
  ][style];
  const white = 0xfffaf1,
    ink = 0x152947,
    silver = 0x899aba;
  function shell(c, rows) {
    const pts = [],
      faces = [];
    const n = 16;
    for (let i = 0; i < rows.length; i++) {
      const [z, y, w, h] = rows[i];
      for (let k = 0; k < n; k++) {
        const a = (2 * PI * k) / n;
        pts.push(w * Math.cos(a), y + h * Math.sin(a), z);
        if (!i) continue;
        const u = (i - 1) * n + k,
          v = (i - 1) * n + ((k + 1) % n);
        faces.push(u, v, u + n, u + n, v, v + n);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    return part(p, geo, paint(c), 0, 0, 0);
  }
  function plate(c, points, dy = 0.025) {
    let geo = new T.BufferGeometry(),
      p2 = points.map(([x, y, z]) => [x, y - dy, z]),
      pts = points.concat(p2).flat(),
      idx = [];
    const n = points.length;
    for (let k = 1; k < n - 1; k++) idx.push(0, k, k + 1, n, n + k + 1, n + k);
    for (let i = 0; i < n; i++) {
      let j = (i + 1) % n;
      idx.push(i, j, i + n, j, j + n, i + n);
    }
    geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    geo.setIndex(idx);
    geo = geo.toNonIndexed();
    geo.computeVertexNormals();
    return part(p, geo, paint(c), 0, 0, 0);
  }
  shell(red, [
    [-3.95, 0, 0.02, 0.02],
    [-3.54, 0, 0.29, 0.25],
    [-3.2, 0, 0.43, 0.37],
    [-2.66, 0, 0.54, 0.481],
  ]);
  shell(ink, [
    [-2.69, 0, 0.54, 0.48],
    [-2.53, 0, 0.57, 0.51],
  ]);
  shell(white, [
    [-2.56, 0, 0.57, 0.51],
    [-1.57, 0, 0.76, 0.67],
    [-0.35, 0, 0.79, 0.72],
    [0.95, 0, 0.67, 0.61],
    [2.37, 0.02, 0.46, 0.45],
    [2.79, 0.04, 0.42, 0.41],
  ]);
  shell(red, [
    [1.84, 0, 0.555, 0.54],
    [2.46, 0.02, 0.47, 0.46],
    [2.95, 0.03, 0.44, 0.41],
  ]);
  shell(ink, [
    [-2, 0.45, 0.05, 0.05],
    [-1.41, 0.48, 0.47, 0.44],
    [-0.92, 0.57, 0.53, 0.58],
    [-0.36, 0.56, 0.48, 0.51],
    [0.62, 0.58, 0.06, 0.03],
  ]);
  const canopy = shell(0x0b5384, [
    [-1.89, 0.52, 0.07, 0.09],
    [-1.37, 0.57, 0.45, 0.36],
    [-0.92, 0.61, 0.51, 0.556],
    [-0.36, 0.62, 0.47, 0.45],
    [0.44, 0.63, 0.055, 0.065],
  ]);
  canopy.material = new T.MeshStandardMaterial({
    color: 0x08427a,
    emissive: 0x051732,
    metalness: 0.35,
    roughness: 0.16,
    side: T.DoubleSide,
  });
  shell(0x112c57, [
    [-0.44, 0.62, 0.497, 0.48],
    [-0.36, 0.62, 0.485, 0.47],
  ]);
  for (let s of [-1, 1]) {
    const wing = (c, arr, h) =>
      plate(
        c,
        arr.map(([x, z, y = 0.049 * x]) => [x * s, y, z]),
        h,
      );
    wing(
      white,
      [
        [0.42, -1.24],
        [4.35, 0.67],
        [4.42, 1.32],
        [0.53, 1.11],
      ],
      0.16,
    );
    wing(
      red,
      [
        [0.54, -1.25, 0.05],
        [4.36, 0.66, 0.246],
        [4.43, 1.33, 0.25],
        [3.37, 1.28, 0.21],
        [3.26, 0.44, 0.19],
        [0.56, -0.88, 0.064],
      ],
      0.08,
    );
    wing(ink, [
      [2.93, 0.14, 0.18],
      [3.14, 0.24, 0.193],
      [3.27, 1.28, 0.21],
      [3.04, 1.26, 0.197],
    ]);
    wing(accent, [
      [2.69, 0.02, 0.16],
      [2.82, 0.087, 0.166],
      [2.91, 1.26, 0.185],
      [2.77, 1.24, 0.166],
    ]);
    wing(silver, [
      [0.78, 0.86, 0.085],
      [2.47, 1.01, 0.158],
      [2.5, 1.19, 0.151],
      [0.72, 1.09, 0.07],
    ]);
    wing(
      red,
      [
        [4.26, 0.68, 0.246],
        [4.51, 1.04, 0.79],
        [4.52, 1.34, 0.86],
        [4.39, 1.34, 0.23],
      ],
      0.075,
    );
    wing(
      white,
      [
        [0.26, 1.46, 0.18],
        [1.97, 2.35, 0.24],
        [2.07, 2.88, 0.24],
        [0.29, 2.64, 0.21],
      ],
      0.11,
    );
    wing(
      red,
      [
        [1.43, 2.04, 0.26],
        [1.98, 2.34, 0.265],
        [2.09, 2.87, 0.27],
        [1.62, 2.82, 0.26],
      ],
      0.06,
    );
    const intake = shell(ink, [
      [-0.91, 0, 0.22, 0.24],
      [-0.42, -0.04, 0.29, 0.29],
      [0.38, -0.04, 0.25, 0.22],
      [1.38, -0.04, 0.05, 0.07],
    ]);
    intake.position.x = 0.65 * s;
    const flash = shell(red, [
      [-2.45, 0, 0.045, 0.045],
      [-1.15, 0, 0.099, 0.09],
      [0.54, 0.081, 0.12, 0.105],
      [1.97, 0.23, 0.03, 0.03],
    ]);
    const arr = flash.geometry.attributes.position;
    for (let i = 0; i < arr.count; i++) {
      const z = arr.getZ(i);
      arr.setX(
        i,
        arr.getX(i) + s * (z < -2 ? 0.6 : z < 0 ? 0.74 : z < 1 ? 0.7 : 0.47),
      );
    }
    flash.geometry.computeVertexNormals();
    const glare = part(
      p,
      new T.SphereGeometry(1, 8, 6),
      paint(0x48e9ff),
      s * 0.309,
      0.981,
      -1.07,
    );
    glare.scale.set(0.035, 0.037, 0.25);
    glare.rotation.x = -0.24;
  }
  // Vertical tail, sponsor bands and rear turbine.
  for (const s of [-1, 1]) {
    const fin = (c, l, d) =>
      plate(
        c,
        l.map(([z, y]) => [d * s, y, z]),
        0.012,
      );
    fin(
      red,
      [
        [0.62, 0.56],
        [2.14, 2.13],
        [2.62, 2.17],
        [2.58, 0.35],
      ],
      0.065,
    );
    fin(
      white,
      [
        [1.62, 1.53],
        [2.61, 1.84],
        [2.61, 1.46],
        [1.29, 1.18],
      ],
      0.074,
    );
    fin(
      ink,
      [
        [1.1, 1.03],
        [2.6, 1.33],
        [2.6, 1.17],
        [0.94, 0.83],
      ],
      0.08,
    );
  }
  const tube = (r, z, h, co) => {
    let m = part(
      p,
      new T.CylinderGeometry(r, r, h, 18),
      paint(co),
      0,
      0.018,
      z,
    );
    m.rotation.x = PI / 2;
    return m;
  };
  tube(0.44, 2.96, 0.25, ink);
  tube(0.4, 3.13, 0.14, silver);
  tube(0.36, 3.215, 0.09, ink);
  const flame = tube(0.293, 3.275, 0.05, 0x23e7ff);
  flame.material = new T.MeshBasicMaterial({ color: 0x38ebff });
  const jet = part(
    p,
    new T.ConeGeometry(0.268, 1, 16),
    new T.MeshBasicMaterial({
      color: 0xb9feff,
      transparent: true,
      opacity: 0.79,
      depthWrite: false,
    }),
    0,
    0.016,
    3.78,
  );
  jet.rotation.x = PI / 2;
  if (ghost) {
    const glass = new T.MeshBasicMaterial({
      color: 0xc5f2ff,
      transparent: true,
      opacity: 0.33,
      depthWrite: false,
    });
    p.traverse((m) => {
      if (m.isMesh) m.material = glass;
    });
    root.userData.ghost = glass;
  }
  root.userData.jet = jet;
  return root;
}
