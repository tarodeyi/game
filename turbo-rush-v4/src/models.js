// Low-poly roadside landmarks and road objects share the game's mesh batcher.
import * as T from "three";
import { box as b, tube as c, rock as r, add, end } from "./art.js";

const white = 0xfff8df,
  dark = 0x182643,
  gold = 0xffbf28,
  pink = 0xff467b,
  leaf = 0x48be57,
  bark = 0x8b5038,
  ice = 0x57e4ff,
  pi = Math.PI;
function ring(color, x, y, z, R, t) {
  add(new T.TorusGeometry(R, t, 6, 18), color, x, y, z);
}
function wheel(x, y, z, color = dark) {
  c(color, x, y, z, 0.28, 0.28, 0.2, 10, pi / 2);
}
function dino(x, y, z, size, col) {
  const blob = (u, v, w, a, h, d, color = col) =>
    r(
      color,
      x + u * size,
      y + v * size,
      z + w * size,
      a * size,
      h * size,
      d * size,
    );
  blob(0, 0.65, 0, 0.6, 0.51, 0.46);
  blob(0.34, 1.18, 0, 0.5, 0.43, 0.47);
  blob(0.65, 1.05, 0, 0.48, 0.26, 0.4);
  blob(-0.6, 0.65, 0, 0.61, 0.16, 0.21);
  blob(0.62, 0.94, 0.1, 0.42, 0.07, 0.35, white);
  for (let s of [-1, 1]) {
    blob(0.4, 1.26, s * 0.4, 0.116, 0.13, 0.08, white);
    blob(0.43, 1.26, s * 0.45, 0.062, 0.082, 0.05, dark);
    blob(s * 0.29, 0.27, 0.04, 0.18, 0.35, 0.26);
    blob(s * 0.29 + 0.09, 0.09, 0.06, 0.27, 0.11, 0.28, gold);
  }
  for (let i = 0; i < 3; i++)
    blob(-0.66 + i * 0.23, 0.86 + 0.13 * i, 0, 0.14, 0.21, 0.13, gold);
}
function crate(col) {
  b(col, 0, 0.72, 0, 2.16, 1.44, 1.14);
  for (const s of [-1, 1]) {
    b(white, s * 0.93, 0.72, 0.59, 0.15, 1.45, 0.1);
    b(white, 0, 0.72 + s * 0.62, 0.59, 2.08, 0.15, 0.1);
    b(0xffcb76, 0, 0.72, 0.64, 2.05, 0.14, 0.1, 0, 0, s * 0.54);
  }
}
function vehicle(col, bus = false, ghost = false) {
  b(col, 0, 0.58, 0, 2.65, 0.75, 1.46);
  b(col, 0, 1.12, 0, bus ? 2.6 : 1.8, 0.61, 1.36);
  for (let i of [-1, 1]) {
    b(
      ghost ? 0x82ffc6 : dark,
      i * (bus ? 0.61 : 0.42),
      1.15,
      0.69,
      bus ? 1.11 : 0.7,
      0.4,
      0.055,
    );
    wheel(i * 0.85, 0.3, 0.72);
    wheel(i * 0.85, 0.3, 0.84, 0x718b9c);
  }
  b(gold, 0, 1.47, 0, 0.48, 0.14, 0.36);
  b(white, 1.31, 0.63, 0.7, 0.1, 0.2, 0.11);
}
function fan(x, y, z, size) {
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2 + 0.34;
    b(
      white,
      x - Math.sin(a) * size * 0.47,
      y + Math.cos(a) * size * 0.47,
      z,
      0.26 * size,
      size,
      0.18 * size,
      0,
      0,
      a,
    );
  }
  r(gold, x, y, z + 0.08 * size, 0.23 * size, 0.23 * size, 0.16 * size);
}
function gear(x, y, z, size) {
  ring(0x48627a, x, y, z, 0.66 * size, 0.24 * size);
  for (let i = 0; i < 10; i++) {
    let a = (i * pi) / 5;
    b(
      gold,
      x - Math.sin(a) * size * 0.9,
      y + Math.cos(a) * size * 0.9,
      z,
      0.27 * size,
      0.32 * size,
      0.35 * size,
      0,
      0,
      a,
    );
  }
  c(dark, x, y, z, 0.5 * size, 0.5 * size, 0.34 * size, 10, pi / 2);
}
export function landmark(t, x, z, i) {
  const s = Math.sign(x),
    far = x + s * 14,
    alt = i % 2 === 0;
  switch (t) {
    case 4:
      c(0x513649, far, 4, z, 4, 14, 17, 9);
      c(0xff5d1c, far, 12, z, 3.6, 5, 2.4, 9);
      for (let j = 0; j < 5; j++)
        r(
          j % 2 ? gold : 0xe85124,
          far + Math.sin(j) * 3,
          14 + j * 1.6,
          z,
          1.4,
          0.95,
          1,
        );
      for (let j = 0; j < 4; j++)
        c(
          j % 2 ? 0x483554 : 0x392a46,
          x + s * j,
          -1,
          z - j * 2,
          1,
          1.4,
          6 + j * 2,
          6,
        );
      break;
    case 5:
    case 11:
      for (let j = 0; j < 4; j++) {
        let u = x + s * (j % 2) * 4,
          v = z - j * 11,
          h = 8 + ((j * 5 + i + 50) % 6);
        c(bark, u, h * 0.4 - 1, v, 0.66, 1.5, h + 4);
        for (let k = 0; k < 3; k++)
          r(
            [0x16845d, leaf, 0x85ce42][k],
            u + s * (k - 1) * 1.9,
            h + k * 0.66,
            v,
            4.3,
            3.6,
            4.2,
          );
        for (let k of [-1, 1])
          c(0x217244, u + k * 2, h * 0.71, v, 0.12, 0.1, h * 0.73, 6);
        for (let k = 0; k < 5; k++)
          r(
            k % 2 ? leaf : 0xb7df43,
            u + Math.sin(k * 2) * 1.8,
            0.6,
            v + Math.cos(k * 2) * 2,
            1.1,
            1.45,
            1.6,
          );
      }
      if (t === 11) dino(x + s * 5, -0.5, z - 6, 5, alt ? 0x78ce52 : 0xf59539);
      else {
        b(0x378979, far, 2, z, 12, 17, 8);
        for (let j = 0; j < 4; j++)
          b(
            j % 2 ? ice : 0xcaffff,
            far - 3 + j * 2,
            3,
            z + 4.2,
            1.97,
            15,
            0.43,
          );
      }
      break;
    case 6:
      b(0x536482, far, 5, z, 14, 18, 21);
      for (let k = 0; k < 4; k++)
        b(ice, far, 2 + k * 2.9, z + 10.6, 12, 1.2, 0.3);
      for (let k = 0; k < 3; k++) {
        c(0x344962, x, -1, z - k * 12, 0.5, 0.62, 18);
        c(gold, x, 6, z - k * 12, 0.61, 0.61, 0.7);
      }
      c(0xcd6432, x, 6, z - 12, 0.64, 0.64, 30, 10, pi / 2);
      gear(x, 5, z + 2, 3);
      gear(x + s * 5, 8, z + 2, 2.65);
      break;
    case 7:
      r(0x8073b7, far, 3, z, 11, 7, 10);
      r(0x6fc66d, far, 7, z, 11, 3.5, 10);
      for (let j = 0; j < 4; j++)
        r(white, x + s * j * 2, -2, z - j * 4, 5, 3, 5);
      c(white, x, 4, z, 0.27, 0.6, 13);
      fan(x, 10, z + 0.55, 4.8);
      if (alt)
        for (let j = 0; j < 4; j++)
          ring([pink, gold, leaf, ice][j], far, 8, z, 12 + j * 0.65, 0.38);
      break;
    case 8:
      for (let j = 0; j < 3; j++) {
        let u = x + s * (3 + j * 4),
          h = 9 + j * 5;
        c(0x554772, u, h * 0.5 - 2, z - j * 5, 3, 3.4, h + 4, 8);
        c(0x301c54, u, h + 3, z - j * 5, 0, 3.8, 7, 8);
        for (let k = 0; k < 3; k++)
          b(0xffc456, u, h - 2 - k * 3, z - j * 5 + 3.12, 0.9, 1.6, 0.18);
      }
      for (let j = 0; j < 5; j++) {
        b(0x877795, x, 0, z - j * 6 - 7, 0.46, 4, 0.58);
        b(0x877795, x, 1.45, z - j * 6 - 7, 1.66, 0.39, 0.48);
      }
      break;
    case 9:
      for (let j = 0; j < 5; j++) {
        let u = x + s * (j % 2) * 4,
          v = z - j * 9,
          h = 4 + (j % 3) * 2;
        c(white, u, h / 2 - 1, v, 0.19, 0.24, h + 3);
        r([pink, ice, gold, 0x9ae754, 0xb383ff][j], u, h, v, 2.3, 2.3, 1);
        ring(white, u, h, v + 0.73, 1.38, 0.21);
        r(white, u - 0.54, h + 0.53, v + 0.95, 0.33, 0.45, 0.22);
      }
      b(0xe88158, far, 3, z, 10, 12, 10);
      c(pink, far, 11, z, 0, 9, 6, 4, 0, pi / 4);
      for (let j = -1; j <= 1; j++)
        b(white, far + j * 3, 5, z + 5.1, 1.7, 3, 0.25);
      break;
    case 10:
      r(alt ? 0x9770e7 : 0xff9455, far, 16, z, 9, 9, 9, 1);
      add(
        new T.TorusGeometry(13, 0.66, 6, 32),
        gold,
        far,
        16,
        z,
        1.26,
        0,
        0.18,
      );
      c(white, x, 2, z, 1.15, 1.65, 12);
      c(0xff483e, x, 9, z, 0, 1.2, 3);
      for (let j of [-1, 1]) {
        b(0x3766ba, x + j * 3, 4, z, 4, 2.8, 0.4);
        b(ice, x + j * 3, 4, z + 0.24, 4, 0.16, 0.08);
      }
      break;
  }
}
export function objectModel(t, k) {
  const g = new T.Group(),
    id = t * 4 + k;
  switch (id) {
    case 0:
    case 4:
    case 8:
    case 16:
    case 40:
    case 44:
      r(
        [
          0x985325,
          0xaf5935,
          white,
          0,
          0xf53b11,
          0,
          0,
          0,
          0,
          0,
          0x695683,
          0xffffbd,
        ][t],
        0,
        1,
        0,
        1.08,
        1,
        1,
        t === 2 ? 1 : 0,
      );
      for (let j = -1; j <= 1; j++)
        r(
          t === 4 ? gold : t === 2 ? ice : t === 11 ? 0x74b743 : 0x613b35,
          j * 0.44,
          1.18 - 0.38 * Math.abs(j),
          0.87 - 0.1 * Math.abs(j),
          0.2,
          0.19,
          0.13,
        );
      break;
    case 1:
    case 21:
      r(t === 0 ? 0xff4b29 : bark, 0, 0.61, 0, 0.9, 0.56, 0.64);
      for (let s of [-1, 1]) {
        r(t === 0 ? 0xff392e : white, s * 0.97, 0.82, 0.12, 0.33, 0.36, 0.23);
        r(white, s * 0.38, 1.08, 0.34, 0.2, 0.24, 0.19);
        r(dark, s * 0.38, 1.09, 0.49, 0.11, 0.15, 0.11);
        for (let j = 0; j < 3; j++)
          b(
            0xa33427,
            s * (0.5 + j * 0.25),
            0.24,
            0.2,
            0.13,
            0.53,
            0.13,
            0,
            0,
            -s * 0.46,
          );
      }
      break;
    case 2:
      r(pink, 0, 0.72, 0, 1.43, 0.68, 0.24);
      b(gold, 0, 0.71, 0.22, 2.28, 0.18, 0.08);
      break;
    case 3:
    case 7:
      for (let j = 0; j < 5; j++)
        c(
          j === 4 ? white : t === 0 ? ice : 0xe49c59,
          (j - 2) * 0.085,
          j * 0.31 + 0.16,
          0,
          1 + j * 0.08,
          0.83 + j * 0.08,
          0.36,
          9,
        );
      break;
    case 5:
      for (let j = 0; j < 6; j++)
        add(
          new T.TorusGeometry(0.8, 0.09, 4, 10),
          j % 2 ? gold : bark,
          0,
          0.87,
          0,
          j * 0.8,
          j * 0.4,
        );
      break;
    case 6:
    case 30:
      crate(t === 1 ? bark : 0x4ac4ff);
      break;
    case 9:
      for (let s of [-1, 1]) b(pink, s * 0.7, 0.14, 0, 0.2, 0.23, 2.2);
      b(bark, 0, 0.52, 0, 1.8, 0.42, 1.87);
      b(gold, 0, 0.96, -0.74, 1.76, 0.7, 0.2);
      break;
    case 10:
    case 18:
      for (let j = -1; j <= 1; j++)
        c(
          t === 2 ? ice : 0x4b3141,
          j * 0.75,
          1,
          0,
          t === 2 ? 0.02 : 0.4,
          0.53,
          j ? 1.54 : 2.4,
          6,
        );
      break;
    case 12:
    case 13:
    case 15:
    case 33:
      vehicle([gold, 0xed4859, 0, 0x338bfc][k], k === 1, t === 8);
      break;
    case 14:
      b(0xff5522, 0, 0.64, 0, 2.65, 1.28, 0.77);
      for (let i = -1; i <= 1; i++)
        b(white, i * 0.76, 0.64, 0.42, 0.29, 1.09, 0.1, 0, 0, -0.39);
      break;
    case 17:
      r(0x533641, 0, 0.92, 0, 1.3, 1, 0.99);
      ring(0xff5726, 0, 0.95, 0.65, 0.77, 0.11);
      break;
    case 19:
      c(0xff4427, 0, 0.08, 0, 1.4, 1.4, 0.15);
      for (let j = -1; j <= 1; j++)
        c(j ? 0xff5a26 : gold, j * 0.6, 0.96, 0, 0.04, 0.54, j ? 1.62 : 2, 6);
      break;
    case 20:
    case 46:
      c(bark, 0, 0.65, 0, 0.61, 0.65, 2.84, 10, 0, 0, pi / 2);
      for (let s of [-1, 1])
        c(
          t === 5 ? leaf : gold,
          s * 0.86,
          0.65,
          0,
          0.68,
          0.68,
          0.16,
          10,
          0,
          0,
          pi / 2,
        );
      break;
    case 22:
      for (let j = -2; j <= 2; j++) {
        c(leaf, j * 0.5, 1.2, 0, 0.14, 0.12, 2.4);
        r(0x99d82b, j * 0.5, 0.7 + (j % 2) * 0.22, 0, 0.45, 0.26, 0.26);
      }
      break;
    case 24:
      gear(0, 1.1, 0, 1);
      break;
    case 25:
      b(0x3976b4, 0, 0.91, 0, 2.7, 1.82, 1.46);
      for (let j = -3; j <= 3; j++)
        b(ice, j * 0.38, 0.91, 0.75, 0.1, 1.62, 0.08);
      break;
    case 26:
    case 42:
      b(dark, 0, 0.74, 0, 2.9, 1.42, 0.75);
      for (let j = -2; j <= 2; j++)
        b(
          t === 6 ? gold : pink,
          j * 0.5,
          0.74,
          0.4,
          0.24,
          1.26,
          0.08,
          0,
          0,
          0.44,
        );
      break;
    case 27:
    case 11:
    case 23:
    case 31:
    case 43:
      b(
        [0, 0, 0x89e8ff, 0, 0, 0x873d26, 0x263855, 0x4fdaee, 0, 0, 0, 0x886af8][
          t
        ],
        0,
        0.07,
        0,
        3.08,
        0.12,
        5,
      );
      for (let j = -2; j <= 2; j++)
        b(
          t === 5 ? 0xc17a38 : white,
          0,
          0.15,
          j * 0.91,
          2.38,
          0.05,
          0.21,
          0,
          j * 0.09,
        );
      break;
    case 28:
      fan(0, 1.24, 0, 1.27);
      break;
    case 29:
      b(white, 0, 0.48, 0, 2.8, 0.93, 1.8);
      b(ice, 0, 0.94, 0, 2.85, 0.18, 1.85);
      break;
    case 32:
      b(0x797292, 0, 0.86, 0, 1.8, 1.72, 0.66);
      r(0x797292, 0, 1.62, 0, 0.9, 0.64, 0.33);
      b(white, 0, 1, 0.36, 0.22, 1.37, 0.1);
      b(white, 0, 1.22, 0.36, 0.91, 0.2, 0.11);
      break;
    case 34:
      for (let j = -2; j <= 2; j++)
        r(0xff8621, j * 0.38, 0.77, 0, 0.47, 0.79 - 0.04 * j * j, 0.86);
      c(leaf, 0, 1.55, 0, 0.13, 0.19, 0.42);
      break;
    case 35:
      r(0xb6fffa, 0, 1.12, 0, 1, 1, 0.62);
      for (let j = -1; j <= 1; j++)
        r(0xb6fffa, j * 0.59, 0.52, 0, 0.45, 0.51, 0.52);
      for (let s of [-1, 1]) r(dark, s * 0.39, 1.19, 0.56, 0.16, 0.28, 0.09);
      break;
    case 36:
      ring(pink, 0, 1, 0, 0.72, 0.33);
      for (let j = 0; j < 9; j++)
        b(
          j % 2 ? white : gold,
          0.74 * Math.sin(j * 0.7),
          1 + 0.74 * Math.cos(j * 0.7),
          0.34,
          0.23,
          0.1,
          0.09,
          0,
          0,
          j,
        );
      break;
    case 37:
      r(0xc455ff, 0, 0.88, 0, 0.94, 0.87, 0.8);
      for (let s of [-1, 1])
        c(ice, s * 1.07, 0.86, 0, 0.47, 0.22, 0.66, 6, 0, 0, (-s * pi) / 2);
      break;
    case 38:
      for (let j = 0; j < 5; j++)
        b(j % 2 ? white : 0xd98b3e, 0, 0.18 + j * 0.32, 0, 2.28, 0.31, 1);
      break;
    case 39:
      c(0x4be0aa, 0, 0.47, 0, 1.07, 1.36, 0.9, 10);
      c(white, 0, 0.97, 0, 0.92, 0.99, 0.11, 10);
      r(pink, 0, 1.13, 0, 0.25, 0.25, 0.25);
      break;
    case 41:
      r(white, 0, 1, 0, 1.28, 0.87, 0.84);
      r(0x394cbe, 0, 1.24, 0.42, 1, 0.55, 0.55);
      ring(ice, 0, 1.14, 0.8, 0.48, 0.09);
      break;
    case 45:
      dino(0, 0, 0, 1.13, leaf);
      break;
    case 47:
      c(0x678e37, 0, 1, 0, 0.81, 1, 2);
      for (let j = -1; j <= 1; j++)
        r(white, j * 0.56, 0.29, 0.68, 0.37, 0.36, 0.68);
      break;
  }
  const mesh = end(g);
  mesh.geometry.computeBoundingBox();
  const bounds = mesh.geometry.boundingBox;
  mesh.position.y = -bounds.min.y;
  const size = bounds.getSize(new T.Vector3());
  g.userData = {
    w: Math.max(-bounds.min.x, bounds.max.x),
    h: size.y,
    d: Math.max(-bounds.min.z, bounds.max.z),
  };
  return g;
}
