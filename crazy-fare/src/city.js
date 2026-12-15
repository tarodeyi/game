import {
  T,
  pi,
  group,
  box,
  orb,
  cyl,
  bake,
  shadow,
  rng,
  clamp,
} from "./kit.js";
import { ramps, points } from "./taxiSim.js";
const ink = 0x17162e,
  foam = 0xfff4d6,
  glass = 0x354668,
  yellow = 0xffca1d;
export function cab(p, c, player = true, model = 0) {
  const root = group(p),
    b = group(root),
    l = model === 1 ? 0.88 : model === 2 ? 1.15 : 1;
  box(b, ink, 0, 0.44, 0, 2.19, 0.38, 4.38);
  box(b, c, 0, 0.92, 0, 2.24, 0.84, 4.51);
  box(b, c, 0, 1.31, -0.03, 2.14, 0.18, 4.26);
  box(b, glass, 0, 1.7, 0.12, 1.99, 0.86, 2.55);
  box(b, c, 0, 2.145, 0.15, 2.1, 0.16, 2.57);
  box(b, 0x7296ae, 0, 1.84, -1.15, 1.9, 0.61, 0.08).rotation.x = 0.18;
  box(b, 0xa8e4da, 0, 1.97, -1.208, 1.8, 0.08, 0.035);
  box(b, ink, 0, 0.91, -2.27, 1.06, 0.47, 0.09);
  for (let i = -2; i <= 2; i++)
    box(b, 0x798499, 0.187 * i, 0.94, -2.326, 0.063, 0.31, 0.03);
  for (let s of [-1, 1]) {
    box(b, 0xc7d3dc, 0, 0.56, s * 2.287, 2.28, 0.18, 0.15);
    box(b, yellow, 0, 0.565, s * 2.38, 0.64, 0.18, 0.052);
    box(b, ink, s * 0.826, 1, -2.265, 0.51, 0.39, 0.1);
    box(b, 0xfff8b9, s * 0.826, 1, -2.32, 0.42, 0.285, 0.06);
    box(b, 0xff3436, s * 0.75, 0.98, 2.27, 0.61, 0.32, 0.08);
    box(b, c, s * 0.96, 1.79, -1.15, 0.136, 0.86, 0.12).rotation.x = 0.18;
    box(b, c, s * 0.98, 1.78, 1.35, 0.139, 0.87, 0.18);
    box(b, ink, s, 1.77, 0.04, 0.1, 0.8, 0.13);
    box(b, ink, 1.19 * s, 1.54, -0.95, 0.32, 0.155, 0.24);
    for (let z of [-1.48, 1.45]) {
      let w = group(b, s * 1.056, 0.48, z);
      w.rotation.z = pi / 2;
      cyl(w, ink, 0, 0, 0, 0.477, 0.31, 0.477, 16);
      cyl(w, foam, 0, 0, 0, 0.277, 0.33);
      cyl(w, glass, 0, 0, 0, 0.183, 0.355);
    }
    if (player)
      for (let i = 0; i < 13; i++)
        for (let j = 0; j < 2; j++)
          box(
            b,
            (i + j) % 2 ? ink : foam,
            s * 1.135,
            1 + j * 0.176,
            1.05 - i * 0.175,
            0.04,
            0.181,
            0.18,
          );
  }
  if (player) {
    box(b, ink, 0, 2.278, 0, 1.44, 0.12, 0.62);
    box(b, 0xffd520, 0, 2.48, 0, 1.34, 0.36, 0.55);
    const chars = [
      "111010010010010",
      "010101111101101",
      "101101010101101",
      "111010010010111",
    ];
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 15; j++)
        if (+chars[k][j])
          for (let s of [-1, 1])
            box(
              b,
              ink,
              s * ((k - 1.5) * 0.254 + ((j % 3) - 1) * 0.06),
              2.49 + (2 - Math.floor(j / 3)) * 0.058,
              0.286 * s,
              0.062,
              0.06,
              0.021,
            );
    if (model === 3) box(b, 0xff549e, 0, 1.59, 2, 2.35, 0.12, 0.48);
  }
  b.scale.z = l;
  bake(b);
  shadow(root, 0, 0.083, 0, 3.85, 6.2 * l, 0.81);
  return root;
}
function tree(p, x, z, palm) {
  cyl(p, 0x90455b, x, 1.4, z, 0.195, 2.8, 0.13, 6);
  if (palm) {
    const t = group(p, x, 3, z);
    for (let i = 0; i < 6; i++) {
      const o = group(t);
      o.rotation.y = i * 1.047;
      orb(
        o,
        i % 2 ? 0x13b68c : 0x00d799,
        1,
        0,
        0,
        1.45,
        0.18,
        0.53,
        true,
      ).rotation.z = -0.22;
    }
  } else {
    orb(p, 0x00ae8b, x, 2.59, z, 1.45, 1.81, 1.45, true);
    orb(p, 0x82df71, x + 0.25, 3.35, z, 1.13, 1.3, 1.07, true);
  }
}
export function town(p) {
  const dice = rng(915),
    tiles = [];
  const water = group(p);
  box(water, 0x18c6d3, 0, -0.68, 0, 600, 0.77, 600);
  for (let i = 0; i < 420; i++) {
    const x = dice() * 400 - 200,
      z = dice() * 400 - 200;
    if (Math.max(Math.abs(x), Math.abs(z)) > 131)
      box(water, 0x95f2e2, x, -0.272, z, 3 + dice() * 5, 0.03, 0.27);
  }
  box(water, 0x414263, 0, -0.14, 0, 259, 0.28, 259);
  for (let s of [-130, 130]) {
    box(water, foam, s, 0.12, 0, 1.1, 0.32, 260);
    box(water, foam, 0, 0.12, s, 260, 0.32, 1.1);
  }
  bake(water);
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      const b = group(p, i * 40, 0, j * 40);
      tiles.push(b);
      for (let k = 0; k < 2; k++) {
        const o = group(b);
        o.rotation.y = (k * pi) / 2;
        if (k ? i === 3 : j === 3) continue;
        for (let z = 12; z < 30; z += 4)
          box(o, 0xffe29a, 0, 0.025, z, 0.155, 0.029, 2.1);
        for (let s of [-1, 1]) {
          box(o, 0x9a9bc1, s * 7.9, 0.029, 20, 0.14, 0.037, 21);
          for (let q = -4; q <= 4; q++)
            box(o, 0xb4b4cc, q * 1.35, 0.03, 20 + 10 * s, 0.64, 0.036, 1.74);
        }
      }
      if (i < 3 && j < 3) {
        const signal = group(b, 9.92, 0, 9.92);
        cyl(signal, ink, 0, 2, 0, 0.115, 4);
        box(signal, ink, 0, 3.7, 0, 0.72, 1.72, 0.66);
        for (let u of [-1, 1])
          for (let k = 0; k < 3; k++)
            box(
              signal,
              [0x38f8a8, 0xffcd39, 0xff4857][k],
              0,
              3.19 + k * 0.51,
              u * 0.34,
              0.42,
              0.37,
              0.06,
            );
        const walker = group(b, 10.25, 0, 16 + dice() * 9);
        cyl(walker, dice() < 0.5 ? 0xff665a : yellow, 0, 1.05, 0, 0.33, 0.94);
        orb(walker, 0xf5b381, 0, 1.76, 0, 0.36, 0.38, 0.36, true);
        orb(walker, ink, 0, 1.96, -0.049, 0.398, 0.24, 0.39, true);
        for (let s of [-1, 1])
          box(walker, ink, s * 0.145, 0.56, 0, 0.16, 0.59, 0.24);

        const t = group(b, 20, 0, 20);
        box(t, 0xd4cbd9, 0, 0.153, 0, 22.4, 0.32, 22.4);
        const park = (i === -1 && j === 0) || (i * 3 + j + 18) % 7 === 0;
        if (park) {
          box(t, 0x5dd389, 0, 0.38, 0, 19.5, 0.24, 19.5);
          cyl(t, foam, 0, 0.68, 0, 5.6, 0.46, 5.6, 16);
          cyl(t, 0x3acbef, 0, 0.92, 0, 5, 0.1, 5, 16);
          cyl(t, foam, 0, 1.58, 0, 0.72, 1.5, 1);
          cyl(t, 0x77fbff, 0, 2.39, 0, 2, 0.31, 2.26);
          for (let e of [-1, 1])
            for (let h of [-1, 1]) tree(t, 6.9 * e, 6.9 * h, 0);
        } else {
          const walls = [
            0xf77e81, 0x5b83d6, 0xffcb67, 0x5cc6c9, 0xc487df, 0xff9865,
          ];
          for (let k of [-1, 1])
            for (let m of [-1, 1]) {
              const color = walls[Math.floor(dice() * walls.length)],
                a = group(t, k * 4.72, 0, m * 4.72),
                h = (2 + Math.floor(dice() * 3)) * 2.3;
              box(a, 0xa39ab7, -0.66, 0.36, -0.83, 9.86, 0.08, 10.28);
              box(a, color, 0, h * 0.5, 0, 8.62, h, 8.62);
              for (let r = 1.5; r < h; r += 2.3) {
                box(a, glass, 0, r, 0, 8.735, 1.22, 8.745);
                for (let q of [-3, 0, 3]) {
                  box(a, color, 0, r, q, 8.82, 1.28, 0.45);
                  box(a, color, q, r, 0, 0.45, 1.28, 8.82);
                }
              }
              box(a, foam, 0, h + 0.08, 0, 9.02, 0.48, 9.02);
              box(a, color, 0, h + 0.34, 0, 7.9, 0.15, 7.9);
              box(a, 0x525a91, -1.36, h + 0.67, 0.68, 3, 0.53, 3.57);
              for (let q = 0; q < 4; q++)
                box(
                  a,
                  0x7b95b3,
                  -1.36,
                  h + 0.97,
                  -0.55 + 0.76 * q,
                  2.7,
                  0.1,
                  0.43,
                );
              for (let u = 0; u < 6; u++)
                box(
                  a,
                  u % 2 ? foam : 0xfb4368,
                  (u - 2.5) * 1.31,
                  2.52,
                  m * 4.76,
                  1.32,
                  0.25,
                  1.14,
                ).rotation.x = m * 0.25;
            }
          tree(t, -9.83, 0, true);
          tree(t, 9.83, 0, true);
          tree(t, 0, -9.83, false);
          tree(t, 0, 9.83, false);
        }
      }
      bake(b);
    }
  for (let pos of ramps) {
    const r = group(p, pos[0], 0, pos[1]);
    r.rotation.y = pos[0] % 40 ? pi / 2 : 0;
    box(r, 0xff4187, 0, 0.128, 0, 6, 0.22, 4.4);
    for (let s of [-1, 1])
      for (let j of [-1, 1])
        box(r, foam, s * 0.92, 0.26, j * 0.83, 2.25, 0.045, 0.45).rotation.y =
          -s * 0.43;
    bake(r);
  }
  return (g, menu) => {
    for (let o of tiles)
      o.visible = menu
        ? o.position.z < g.z + 22 &&
          o.position.z > g.z - 135 &&
          Math.abs(o.position.x - g.x) < 85
        : Math.abs(o.position.x + 20 - g.x) < 60 &&
          Math.abs(o.position.z + 20 - g.z) < 80;
  };
}
export function beacon(p) {
  const b = group(p);
  for (let i = 0; i < 28; i++) {
    const a = (i * pi) / 14;
    box(
      b,
      i % 2 ? 0xffd019 : 0xfff9bc,
      Math.sin(a) * 7.32,
      0.089,
      Math.cos(a) * 7.32,
      1.46,
      0.092,
      0.66,
    ).rotation.y = a;
  }
  for (let x of [-1.4, 1.4]) box(b, yellow, x, 0.092, 0, 0.34, 0.06, 4.7);
  for (let z of [-2.17, 2.17]) box(b, yellow, 0, 0.092, z, 3, 0.062, 0.34);
  return bake(b);
}
