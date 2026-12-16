import * as T from "three";
import { group, mesh, box, ball, bake, PI, tau } from "./models.js";
// Cross sections describe the silhouette from the soles to the crown.
function form(p, c, rows, round = 1, n = 24) {
  const ps = [],
    ix = [],
    last = rows.length - 1,
    steps = last * 3;
  function value(j, t) {
    const a = Math.min(last - 1, Math.floor(t)),
      u = t - a;
    const at = (i) => rows[Math.min(last, Math.max(0, i))][j] || 0;
    return (
      0.5 *
      (2 * at(a) +
        (at(a + 1) - at(a - 1)) * u +
        (2 * at(a - 1) - 5 * at(a) + 4 * at(a + 1) - at(a + 2)) * u * u +
        (-at(a - 1) + 3 * at(a) - 3 * at(a + 1) + at(a + 2)) * u * u * u)
    );
  }
  const power = (x) => Math.sign(x) * Math.pow(Math.abs(x), round);
  for (let i = 0; i <= steps; i++) {
    const [y, w, d, x, z] = [0, 1, 2, 3, 4].map((j) => value(j, i / 3));
    for (let k = 0; k < n; k++) {
      const a = (k * tau) / n;
      ps.push(
        x + Math.max(0.001, w) * power(Math.sin(a)),
        y,
        z + Math.max(0.001, d) * power(Math.cos(a)),
      );
      const q = i * n + k,
        r = i * n + ((k + 1) % n);
      if (i < steps) ix.push(q, r, q + n, r, r + n, q + n);
    }
  }
  for (let k = 1; k < n - 1; k++) {
    const b = n * steps;
    ix.push(0, k + 1, k, b, b + k, b + k + 1);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(ps, 3));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  return mesh(p, geo, c);
}
function seam(p, c, pts, r, closed = false) {
  const curve = new T.CatmullRomCurve3(
    pts.map((v) => new T.Vector3(...v)),
    closed,
  );
  return mesh(
    p,
    new T.TubeGeometry(curve, Math.max(10, pts.length * 3), r, 6, closed),
    c,
  );
}
const tan = 0xe89c6c,
  blush = 0xce7251,
  navy = 0x17253f,
  citrus = 0xff751f,
  coral = 0xef3829,
  ice = 0xfffaec,
  hair = 0x281910;
function face(parent) {
  const h = group(parent, 0, 0.954, 0.065);
  form(
    h,
    tan,
    [
      [0, 0.052, 0.083, 0, 0.097],
      [0.037, 0.114, 0.141, 0, 0.08],
      [0.108, 0.166, 0.177, 0, 0.05],
      [0.223, 0.2, 0.2, 0, 0.024],
      [0.303, 0.208, 0.212, 0, 0.008],
      [0.459, 0.207, 0.213],
      [0.557, 0.158, 0.174],
      [0.6, 0.02, 0.023],
    ],
    0.87,
    32,
  );
  for (const d of [-1, 1]) {
    ball(h, tan, d * 0.206, 0.262, 0.002, 0.052, 0.087, 0.05);
    ball(h, blush, d * 0.227, 0.262, 0.031, 0.025, 0.052, 0.017);
    const eye = group(h, d * 0.086, 0.302, 0.203);
    eye.rotation.y = 0.23 * d;
    ball(eye, 0xfffcf4, 0, 0, 0.002, 0.063, 0.043, 0.024);
    ball(eye, 0x17313c, 0, 0.001, 0.023, 0.031, 0.035, 0.012);
    ball(eye, 0x1b9f9f, 0, 0.002, 0.028, 0.026, 0.03, 0.011);
    ball(eye, 0x07101e, -d * 0.004, 0.001, 0.034, 0.018, 0.023, 0.009);
    ball(eye, 0xffffff, -0.01, 0.014, 0.043, 0.008);
    seam(
      eye,
      0x58302b,
      [
        [-0.063, -0.005, 0],
        [-0.039, 0.035, 0.012],
        [0.003, 0.046, 0.013],
        [0.038, 0.035, 0.012],
        [0.062, 0, 0.003],
      ],
      0.005,
    );
    seam(
      h,
      0x3a2118,
      [
        [d * 0.036, 0.366, 0.224],
        [d * 0.079, 0.382, 0.22],
        [d * 0.124, 0.381, 0.197],
        [d * 0.159, 0.359, 0.169],
      ],
      0.014,
    );
    for (let k = 0; k < 3; k++)
      ball(
        h,
        0xc66d44,
        d * (0.11 + 0.015 * k),
        0.239 + 0.009 * (k % 2),
        0.208 - 0.01 * k,
        0.0046,
      );
  }
  form(h, tan, [
    [0.196, 0.014, 0.012, 0, 0.227],
    [0.216, 0.047, 0.037, 0, 0.229],
    [0.242, 0.039, 0.044, 0, 0.233],
    [0.286, 0.024, 0.026, 0, 0.217],
    [0.35, 0.018, 0.018, 0, 0.198],
  ]);
  for (let d of [-1, 1])
    ball(h, 0xa05036, d * 0.027, 0.212, 0.254, 0.009, 0.004, 0.004);
  seam(
    h,
    0x81382a,
    [
      [-0.104, 0.16, 0.203],
      [-0.063, 0.135, 0.216],
      [0, 0.127, 0.232],
      [0.066, 0.14, 0.218],
      [0.104, 0.166, 0.204],
    ],
    0.011,
  );
  seam(
    h,
    ice,
    [
      [-0.084, 0.156, 0.211],
      [-0.039, 0.144, 0.23],
      [0, 0.141, 0.234],
      [0.055, 0.15, 0.224],
      [0.085, 0.159, 0.211],
    ],
    0.008,
  );
  // Layered swept-back hair, with tapered locks following the hairline.
  form(h, hair, [
    [0.104, 0.074, 0.064, 0, -0.145],
    [0.184, 0.169, 0.103, 0, -0.118],
    [0.366, 0.224, 0.16, 0, -0.075],
    [0.467, 0.23, 0.225, 0, -0.018],
    [0.568, 0.223, 0.211, 0, -0.022],
    [0.643, 0.123, 0.143, 0, -0.032],
    [0.672, 0.015, 0.03, 0, -0.05],
  ]);
  for (let i = 0; i < 26; i++) {
    const a = (i * tau) / 26,
      d = Math.sin(a),
      e = Math.cos(a);
    const p = group(h, 0.179 * d, 0.462 + 0.078 * e, 0.173 * e - 0.016);
    p.rotation.y = a;
    p.rotation.z = -0.31 + 0.13 * Math.sin(i * 9);
    form(
      p,
      [0x291a15, 0x382216, 0x45291a, 0x311c13][i % 4],
      [
        [-0.14, 0.004, 0.005, -0.011, -0.016],
        [-0.046, 0.048, 0.044, 0.008, 0.013],
        [0.042, 0.056, 0.047, 0, 0.002],
        [0.119, 0.02, 0.023, -0.04, -0.061],
        [0.145, 0.002, 0.002, -0.076, -0.113],
      ],
      1,
      10,
    );
  }
  for (let i = 0; i < 9; i++) {
    const p = group(h, (i - 4) * 0.04, 0.578 + 0.015 * Math.sin(i * 8), 0.054);
    p.rotation.z = -0.96;
    p.rotation.x = -0.27;
    ball(
      p,
      [0x38241c, 0x291812, 0x472c1d][i % 3],
      0,
      0,
      0,
      0.065,
      0.132,
      0.152,
    );
  }
  for (const d of [-1, 1]) {
    const glasses = group(h, d * 0.109, 0.47, 0.218);
    glasses.rotation.set(-0.13, d * 0.24, d * 0.057);
    box(glasses, ice, 0, 0, 0, 0.218, 0.142, 0.047, 0.023);
    box(glasses, 0x192138, 0, -0.003, 0.022, 0.19, 0.118, 0.036, 0.018);
    box(
      glasses,
      0x556882,
      -0.039,
      0.033,
      0.041,
      0.08,
      0.009,
      0.003,
      0.001,
    ).rotation.z = 0.17;
    box(glasses, 0xb4cee2, 0.052, -0.028, 0.041, 0.036, 0.024, 0.004, 0.002);
    seam(
      h,
      ice,
      [
        [d * 0.197, 0.49, 0.197],
        [d * 0.222, 0.459, 0.12],
        [d * 0.234, 0.378, -0.002],
        [d * 0.225, 0.331, -0.044],
      ],
      0.013,
    );
  }
  box(h, ice, 0, 0.497, 0.225, 0.078, 0.029, 0.036, 0.012);
  h.scale.set(1.085, 1.048, 1.078);
  bake(h);
  return h;
}
function torso(p) {
  const suit = group(p);
  form(suit, navy, [
    [-0.063, 0.275, 0.164],
    [0.125, 0.292, 0.17],
    [0.56, 0.352, 0.211],
    [0.796, 0.437, 0.193],
    [0.88, 0.29, 0.161],
    [0.916, 0.146, 0.12],
  ]);
  form(suit, tan, [
    [0.821, 0.131, 0.12, 0, 0.028],
    [1.01, 0.122, 0.108, 0, 0.045],
    [1.162, 0.122, 0.112, 0, 0.041],
  ]);
  const jacket = group(suit);
  form(
    jacket,
    coral,
    [
      [0.07, 0.291, 0.178],
      [0.094, 0.327, 0.204],
      [0.171, 0.327, 0.205],
      [0.388, 0.351, 0.224],
      [0.428, 0.34, 0.213],
    ],
    0.77,
  );
  form(
    jacket,
    citrus,
    [
      [0.403, 0.347, 0.218],
      [0.45, 0.367, 0.239],
      [0.62, 0.394, 0.247],
      [0.782, 0.369, 0.22],
      [0.878, 0.325, 0.184],
      [0.904, 0.258, 0.141],
      [0.9045, 0.184, 0.131],
    ],
    0.79,
  );
  form(
    jacket,
    0xe95722,
    [
      [0.396, 0.356, 0.226],
      [0.415, 0.36, 0.227],
      [0.431, 0.35, 0.223],
    ],
    0.76,
  );
  form(
    jacket,
    0xff7618,
    [
      [0.068, 0.304, 0.184],
      [0.08, 0.327, 0.205],
      [0.093, 0.326, 0.206],
    ],
    0.8,
  );
  form(jacket, navy, [
    [0.607, 0.004, 0.009, 0, 0.243],
    [0.741, 0.079, 0.028, 0, 0.217],
    [0.858, 0.153, 0.045, 0, 0.166],
    [0.91, 0.162, 0.033, 0, 0.127],
  ]);
  for (const d of [-1, 1]) {
    seam(
      jacket,
      0xc34323,
      [
        [0.016 * d, 0.079, 0.204],
        [0.018 * d, 0.32, 0.224],
        [0.016 * d, 0.597, 0.248],
        [0.08 * d, 0.75, 0.243],
        [0.17 * d, 0.9, 0.152],
        [0.184 * d, 0.914, 0],
        [0.14 * d, 0.89, -0.16],
      ],
      0.012,
    );
    seam(
      jacket,
      0xff943a,
      [
        [d * 0.284, 0.875, -0.158],
        [d * 0.344, 0.789, -0.166],
        [d * 0.386, 0.609, -0.107],
        [d * 0.405, 0.532, 0],
        [d * 0.375, 0.583, 0.144],
        [d * 0.35, 0.749, 0.159],
        [d * 0.318, 0.856, 0.13],
      ],
      0.014,
    );
    for (let y of [0.187, 0.325])
      box(
        jacket,
        navy,
        d * (0.327 + (y - 0.187) * 0.125),
        y,
        0,
        0.035,
        0.049,
        0.273,
        0.011,
      );
  }
  box(jacket, ice, 0.191, 0.63, 0.232, 0.152, 0.051, 0.022, 0.008).rotation.y =
    0.24;
  box(jacket, ice, 0.191, 0.63, 0.233, 0.053, 0.154, 0.023, 0.008).rotation.y =
    0.24;
  seam(
    jacket,
    0x242434,
    [
      [0, 0.079, 0.21],
      [0, 0.335, 0.23],
      [0, 0.513, 0.255],
      [0, 0.63, 0.255],
    ],
    0.009,
  );
  for (let i = 0; i < 11; i++)
    box(
      jacket,
      0xdd9d59,
      0,
      0.123 + i * 0.034,
      0.221 + 0.003 * i,
      0.019,
      0.006,
      0.012,
    );
  box(jacket, 0x455162, 0, 0.42, 0.262, 0.038, 0.114, 0.034, 0.009);
  box(jacket, 0xe3eef0, 0, 0.403, 0.275, 0.026, 0.058, 0.017, 0.006);
  bake(suit);
}
function arm(parent, d) {
  const p = group(parent, d * 0.362, 0.755, 0);
  form(
    p,
    navy,
    [
      [-0.316, 0.123, 0.125, d * 0.06],
      [-0.251, 0.131, 0.141, d * 0.053],
      [-0.058, 0.152, 0.151, d * 0.02],
      [0.052, 0.127, 0.136, 0, 0],
      [0.101, 0.074, 0.091, 0, 0],
      [0.114, 0.01, 0.01],
    ],
    0.94,
  );
  form(p, 0x283855, [
    [-0.326, 0.125, 0.129, d * 0.062],
    [-0.306, 0.126, 0.13, d * 0.061],
  ]);
  form(p, tan, [
    [-0.88, 0.056, 0.059, d * 0.106, 0.135],
    [-0.793, 0.071, 0.074, d * 0.095, 0.1],
    [-0.642, 0.097, 0.111, d * 0.091, 0.05],
    [-0.534, 0.091, 0.106, d * 0.085, 0.018],
    [-0.485, 0.084, 0.09, d * 0.078, 0.015],
    [-0.364, 0.107, 0.119, d * 0.064, 0],
    [-0.27, 0.115, 0.114, d * 0.047, 0],
  ]);
  const hand = group(p, d * 0.107, -0.86, 0.137);
  hand.rotation.x = -0.27;
  ball(hand, tan, 0, -0.069, 0, 0.08, 0.118, 0.046);
  for (let k = 0; k < 4; k++) {
    const finger = ball(
      hand,
      tan,
      d * (k - 1.5) * 0.036,
      -0.174 + 0.014 * Math.abs(k - 1),
      0.013,
      0.021,
      0.082 - 0.01 * Math.abs(k - 1),
      0.023,
    );
    finger.rotation.z = (k - 1.5) * d * 0.113;
    finger.rotation.x = -0.16;
  }
  ball(hand, tan, -d * 0.069, -0.083, 0.031, 0.029, 0.066, 0.029).rotation.z =
    -d * 0.51;
  return bake(p);
}
function legs(p) {
  const base = group(p);
  form(base, 0x0086af, [
    [1.016, 0.239, 0.148, 0, -0.05],
    [1.119, 0.284, 0.179, 0, -0.055],
    [1.226, 0.267, 0.167, 0, -0.076],
  ]);
  for (const d of [-1, 1]) {
    const ankle = [0.29 * d, -0.419 * d],
      knee = [0.289 * d, -0.272 * d + 0.079],
      thigh = [0.16 * d, -0.095 * d - 0.018];
    const leg = group(base);
    form(leg, tan, [
      [0.172, 0.071, 0.076, ...ankle],
      [0.265, 0.073, 0.086, ...ankle],
      [0.466, 0.105, 0.108, d * 0.304, -0.352 * d + 0.051],
      [0.59, 0.096, 0.105, knee[0] * 0.965, knee[1] - 0.041],
      [0.681, 0.107, 0.11, ...knee],
      [0.807, 0.115, 0.111, ...knee],
    ]);
    const shorts = group(leg);
    form(
      shorts,
      0x00b9d6,
      [
        [0.65, 0.15, 0.153, ...knee],
        [0.697, 0.154, 0.156, ...knee],
        [0.874, 0.172, 0.179, d * 0.218, -0.174 * d + 0.052],
        [1.065, 0.17, 0.182, ...thigh],
        [1.182, 0.131, 0.139, d * 0.14, -d * 0.055 - 0.045],
      ],
      0.88,
    );
    form(
      shorts,
      ice,
      [
        [0.663, 0.154, 0.155, ...knee],
        [0.684, 0.155, 0.16, ...knee],
      ],
      0.89,
    );
    // Sew the diagonal panel into the short leg. Sample the same ring vertices so the hem stays flush.
    const cloth = shorts.children[0].geometry,
      verts = cloth.getAttribute("position");
    function piping(y0, y1, color) {
      const pts = [],
        ix = [];
      for (let j = 0; j <= 24; j++) {
        const k = j % 24;
        for (const y of [y0, y1]) {
          let q = y + Math.sin((k * PI) / 12) * 1.56 * d,
            i = Math.floor(q),
            u = q - i;
          const a = new T.Vector3().fromBufferAttribute(verts, 24 * i + k),
            b = new T.Vector3().fromBufferAttribute(verts, 24 * (i + 1) + k);
          a.lerp(b, u);
          a.x += Math.sin((k * PI) / 12) * 0.003;
          a.z += Math.cos((k * PI) / 12) * 0.003;
          pts.push(a.x, a.y, a.z);
        }
        if (j < 24) {
          const p = j * 2;
          ix.push(p, p + 2, p + 1, p + 1, p + 2, p + 3);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      mesh(shorts, g, color);
    }
    piping(3.52, 4.64, ice);
    piping(4.65, 5.1, coral);
    const foot = group(leg, ankle[0], 0.145, ankle[1]);
    foot.rotation.y = d * 0.35;
    ball(foot, tan, 0, 0.026, 0.052, 0.096, 0.067, 0.168);
    ball(foot, tan, 0, 0.048, -0.034, 0.079, 0.087, 0.086);
    for (let i = 0; i < 5; i++)
      ball(
        foot,
        tan,
        d * (i - 2) * 0.034,
        0.006,
        0.203 - 0.011 * i,
        0.024,
        0.032,
        0.055,
      );
  }
  bake(base);
}
function board(parent) {
  const deck = group(parent);
  deck.rotation.y = -0.505;
  const surf = (x, z) =>
    0.123 - 0.042 * x * x + 0.115 * Math.pow(Math.abs(z) / 1.86, 4);
  const strip = (lo, hi, c, y, base = false) => {
    const ps = [],
      ix = [];
    for (let i = 0; i <= 48; i++) {
      const z = 1.86 * (i / 24 - 1),
        a = z / 1.86,
        w =
          0.562 * Math.pow(Math.max(0.001, 1 - a * a), 0.668) * (1 - 0.067 * a);
      for (let j = 0; j <= 12; j++) {
        const x = w * (lo + ((hi - lo) * j) / 12);
        ps.push(x, surf(x, z) + y - (base ? 0.053 * (x / w) ** 8 : 0), z);
        if (i < 48 && j < 12) {
          let q = i * 13 + j;
          ix.push(q, q + 13, q + 1, q + 1, q + 13, q + 14);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(ps, 3));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    return mesh(
      deck,
      geo,
      new T.MeshStandardMaterial({
        color: c,
        side: T.DoubleSide,
        roughness: 0.37,
      }),
    );
  };
  const main = strip(-1, 1, ice, 0, true),
    rail = strip(-0.19, 0.19, 0x0fc4ce, 0.003);
  strip(-0.28, -0.215, 0xffbf19, 0.004);
  strip(0.211, 0.278, 0xffbf19, 0.004);
  strip(-0.088, 0.088, 0xfce23b, 0.005);
  strip(-0.765, -0.65, 0xf45635, 0.005);
  for (let d of [-1, 1]) {
    const points = [];
    for (let i = 0; i <= 32; i++) {
      let a = i / 16 - 1,
        z = a * 1.86,
        x =
          0.556 *
          Math.pow(Math.max(0.001, 1 - a * a), 0.668) *
          (1 - 0.067 * a) *
          d;
      points.push([x, surf(x, z) - 0.05, z]);
    }
    seam(deck, 0xfff0d9, points, 0.038);
  }
  ball(deck, 0x0b99b8, 0, -0.038, 0, 0.55, 0.13, 1.788);
  return { deck, main, rail };
}
export function rider() {
  const root = group(),
    body = group(root, 0, 1.164, -0.065);
  torso(body);
  legs(root);
  const head = face(body),
    arms = [arm(body, -1), arm(body, 1)];
  root.userData = { body, head, arms, ...board(root) };
  return root;
}
export function pose(root, t, lean, jumping, fly, home) {
  const { head, body, arms, deck } = root.userData;
  body.rotation.z =
    0.053 * Math.sin(t * 2.3) + lean * 0.155 + (home ? 0.042 : 0);
  body.rotation.y = home ? 0.197 : -0.034;
  body.rotation.x = home ? 0.035 : 0.172 + (jumping ? 0.14 : 0);
  body.position.y = 1.16 + 0.012 * Math.sin(t * 4.8) - Math.abs(lean) * 0.035;
  head.rotation.y = home ? 0.244 + 0.076 * Math.sin(t * 1.34) : -0.22 * lean;
  head.rotation.z = -body.rotation.z * 0.58;
  arms.forEach((p, i) => {
    let side = i * 2 - 1;
    p.rotation.z =
      side *
        ((fly ? 1.79 : jumping ? 1.56 : home ? 0.837 : 1.108) +
          0.098 * Math.sin(t * 3 + i)) -
      0.28 * lean;
    p.rotation.x = -0.17 + 0.14 * Math.sin(t * 3 + i);
  });
  deck.rotation.x = -0.021 + 0.019 * Math.sin(t * 3);
}
