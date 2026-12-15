import { T, pi, rng, group, box, orb, cyl, shadow, bake } from "./kit.js";
import { trucks } from "./cargoSim.js";
const milk = 0xfff5d4,
  dark = 0x24304a,
  brown = 0xad5c37;
function tire(p, x, z) {
  const a = group(p, x, 0.535, z);
  a.rotation.z = pi / 2;
  cyl(a, dark, 0, 0, 0, 0.53, 0.44, 0.53, 20);
  cyl(a, milk, 0, 0, 0, 0.32, 0.47);
  cyl(a, 0x5dc8dc, 0, 0, 0, 0.21, 0.5);
  cyl(a, dark, 0, 0, 0, 0.094, 0.52);
}
export function pickup(p, id) {
  const tr = trucks[id],
    paint = tr[2],
    h = tr[4],
    b = group(p);
  box(b, dark, 0, 0.78, -1, 2.82, 0.44, 5.84);
  box(b, paint, 0, 1.05, -0.04, 3.4, 0.53, 4.25);
  box(b, 0xe99550, 0, 1.31, 0, 3.27, 0.09, 4);
  box(b, paint, 0, 1.25, -3.17, 3.27, 1.13, 2.29);
  box(b, paint, 0, 2.23, -3.04, 3.02, 1.43, 1.85);
  box(b, 0x254568, 0, 2.34, -3.05, 3.066, 0.98, 1.93);
  box(b, 0x68bedb, 0, 2.42, -3.06, 3.09, 0.73, 1.94);
  box(b, milk, 0, 2.98, -3.03, 3.26, 0.26, 2.14);
  box(b, milk, 0, 2.3, -2.13, 3.04, 1.19, 0.16);
  box(b, dark, 0, 2.41, -2.03, 2.38, 0.72, 0.09);
  box(b, 0x5ba8c6, 0, 2.42, -1.97, 2.22, 0.59, 0.07);
  for (let s of [-1, 1]) {
    for (let z of [1.26, -0.99, -3.24]) tire(b, s * 1.52, z);
    for (let z of [-3.88, -2.26])
      box(b, paint, s * 1.51, 2.35, z, 0.14, 1.12, 0.18);
    box(b, paint, s * 1.86, 2.35, -3.67, 0.37, 0.48, 0.23);
    box(b, dark, s * 1.85, 2.35, -3.53, 0.31, 0.39, 0.1);
    box(b, milk, s * 1.66, 1.59, -3.1, 0.06, 0.17, 2.21);
    box(b, milk, s * 1.64, 1.13, 0, 0.16, 0.17, 4.17);
    for (let z of [-1.88, -0.05, 1.93])
      box(b, paint, s * 1.62, 1.32 + h * 0.245, z, 0.13, h * 0.55, 0.16);
    for (let j of [0, 1])
      box(
        b,
        j ? 0xffc269 : 0xc17540,
        s * 1.62,
        1.44 + h * j * 0.26,
        0,
        0.125,
        h * 0.21,
        4.1,
      );
    box(b, milk, s * 1.28, 1.04, 2.14, 0.5, 0.31, 0.1);
    box(b, 0xb21f29, s * 1.28, 1.05, 2.22, 0.37, 0.21, 0.13);
    box(b, 0xffd887, s * 1.36, 1.35, -4.33, 0.36, 0.36, 0.15);
  }
  box(b, 0xf79141, 0, 1.32 + 0.205 * h, 2.02, 3.22, 0.4 * h, 0.11);
  box(b, dark, 0, 0.69, 2.16, 3.58, 0.23, 0.25);
  box(b, 0xffcf3b, 0, 0.92, 2.23, 1, 0.38, 0.08);
  for (let i = -1; i <= 1; i++)
    box(b, dark, 0.23 * i, 0.92, 2.28, 0.11, 0.2, 0.02);
  if (id !== 0) {
    box(b, paint, 0, 3.23, -3, 1.78, 0.29, 0.69);
    for (let s of [-1, 1]) orb(b, 0xffda69, s * 0.6, 3.35, -3, 0.2);
  }
  bake(b);
  shadow(p, 0, 0.094, -1, 5.3, 8, 0.59);
}
function face(p, r) {
  for (let s of [-1, 1]) {
    orb(
      p,
      dark,
      s * 0.3 * r,
      0.075 * r,
      0.92 * r,
      0.085 * r,
      0.12 * r,
      0.06 * r,
    );
    orb(
      p,
      0xff866e,
      s * 0.54 * r,
      -0.13 * r,
      0.835 * r,
      0.125 * r,
      0.066 * r,
      0.056 * r,
    );
  }
  orb(p, dark, 0, -0.13 * r, 0.986 * r, 0.09 * r, 0.057 * r, 0.04 * r);
}
export function parcel(p, k, r) {
  const b = group(p);
  const c = [
    0x65c632, 0xf6a953, 0xff7d1b, 0xff9891, 0x7ae292, 0xff90ac, 0x77c4ff,
    0xffd327, 0x78deff, 0xa76c49, 0xffbd18, 0x385592,
  ][k];
  if (k === 1 || k === 4 || k === 8) {
    box(b, c, 0, 0, 0, 0.92, 0.89, 0.92);
    if (k === 1) {
      box(b, 0xffdd87, 0, 0.08, 0, 0.21, 0.78, 0.93);
      box(b, milk, 0.21, -0.11, 0.467, 0.31, 0.26, 0.02);
      box(b, brown, 0, 0.21, 0, 0.933, 0.04, 0.933);
    }
    if (k === 8) {
      for (let y of [-0.41, 0.41]) box(b, milk, 0, y, 0, 0.98, 0.08, 0.98);
      orb(b, 0xff6b25, 0, -0.03, 0.46, 0.21, 0.13, 0.035);
      orb(b, dark, 0.13, 0, 0.49, 0.033);
    }
    if (k === 4) {
      orb(b, 0xbaf68b, 0, 0.39, 0, 0.45, 0.17, 0.45);
      face(b, r);
    }
  } else if (k === 5) {
    for (let i = 0; i < 3; i++) {
      const w = 0.99 - i * 0.2;
      cyl(b, milk, 0, -0.71 + i * 0.65, 0, w, 0.64);
      cyl(b, c, 0, -0.48 + i * 0.65, 0, w + 0.02, 0.2);
      for (let j = 0; j < 9; j++)
        orb(
          b,
          0xf53953,
          Math.sin(j * 0.698) * (w - 0.1),
          -0.31 + i * 0.65,
          Math.cos(j * 0.698) * (w - 0.1),
          0.114,
        );
    }
    cyl(b, 0xffce39, 0, 1.16, 0, 0.07, 0.5);
    orb(b, 0xff8022, 0, 1.5, 0, 0.1, 0.18, 0.1);
  } else if (k === 6) {
    orb(b, c, 0, -0.05, 0, 0.4, 0.5, 0.4);
    cyl(b, milk, 0, 0.35, 0, 0.16, 0.4, 0.25);
    cyl(b, 0x327cec, 0, -0.08, 0, 0.414, 0.08);
    cyl(b, 0xffc348, 0, 0.555, 0, 0.26, 0.06);
  } else if (k === 9) {
    box(b, c, 0, 0, 0, 0.86, 0.13, 0.82);
    for (let z of [-1, 1])
      for (let x of [-1, 1])
        box(b, brown, 0.34 * x, -0.21, 0.33 * z, 0.09, 0.52, 0.09);
    box(b, 0xd9904c, 0, 0.29, -0.38, 0.86, 0.55, 0.1);
  } else if (k === 10) {
    for (let i = 0; i < 28; i++) {
      const a = (2 * pi * i) / 28;
      box(
        b,
        c,
        0.83 * Math.sin(a),
        0.83 * Math.cos(a),
        0,
        0.23,
        0.18,
        0.29,
      ).rotation.z = -a;
    }
    orb(b, 0x73eeff, 0, 1.05, 0, 0.37, 0.34, 0.34, true);
  } else if (k === 11) {
    orb(b, c, 0, -0.08, 0, 0.48, 0.42, 0.52);
    orb(b, 0xffc387, 0, 0.39, 0, 0.33);
    orb(b, dark, 0, 0.56, -0.03, 0.36, 0.21, 0.34);
    for (let s of [-1, 1])
      box(b, dark, s * 0.13, 0.42, 0.31, 0.12, 0.032, 0.05);
  } else {
    orb(b, c, 0, 0, 0, r);
    if (k === 0 || k === 2) {
      for (let j = 0; j < (k === 0 ? 9 : 4); j++) {
        const rib = group(b);
        rib.rotation.y = (2 * pi * j) / (k === 0 ? 9 : 4);
        for (let i = -3; i <= 3; i++) {
          const a = i * 0.4;
          box(
            rib,
            k === 0 ? 0x188844 : dark,
            0,
            r * Math.sin(a),
            r * Math.cos(a),
            k === 0 ? 0.078 : 0.034,
            0.2,
            0.022,
          ).rotation.x = -a;
        }
      }
      if (k === 0) cyl(b, 0x277437, 0, 0.48, 0, 0.037, 0.14);
      else cyl(b, dark, 0, 0, 0, r + 0.005, 0.034);
    } else if (k === 3) {
      for (let s of [-1, 1]) orb(b, c, s * 0.25, 0.36, 0, 0.115, 0.14, 0.088);
      face(b, r);
      orb(b, 0xf06383, 0, -0.05, 0.45, 0.165, 0.112, 0.078);
    } else if (k === 7) {
      orb(b, c, 0, 0.33, 0.18, 0.32);
      orb(b, 0xff7722, 0, 0.3, 0.49, 0.2, 0.085, 0.14);
      for (let s of [-1, 1]) orb(b, dark, s * 0.15, 0.414, 0.46, 0.04);
    }
  }
  return bake(b);
}
const pal = [
  [0x98d947, 0xffd083, 0x46ba55, "#6bcffc", "#fffee1"],
  [0xffde8a, 0xe5996c, 0x00bc95, "#5edcff", "#ffffe2"],
  [0x81d8b0, 0x7586ad, 0x3caa73, "#86d6ff", "#fffbec"],
  [0xeaffff, 0x91c7ea, 0x329da1, "#9abff8", "#ffffff"],
  [0xffa2b4, 0xa577bf, 0xfd7487, "#ffb3a4", "#fff4d7"],
  [0xffd1ea, 0x9487fb, 0x77cbfe, "#90b2ff", "#fff7fb"],
  [0xb288cf, 0x77629c, 0x80ecfa, "#21175c", "#ab9cfe"],
];
export function farm(scene, p, r) {
  const rand = rng(499 + r.n),
    z = r.zone,
    [grass, path, leaf, sky, haze] = pal[z];
  document.querySelector("main").style.background =
    "linear-gradient(" + sky + " 2%," + haze + " 54%)";
  scene.fog = new T.Fog(haze, 28, 83);
  const chunks = [];
  for (let a = -40; a < r.len + 71; a += 40) {
    const b = group(p);
    chunks.push([a, b]);
    for (let s = a; s < a + 40; s += 1) {
      const m = group(b, r.x(s + 0.5), (r.y(s) + r.y(s + 1)) * 0.5, -s - 0.5);
      m.updateMatrix();
      m.matrixAutoUpdate = false;
      m.matrix.elements[8] = r.x(s) - r.x(s + 1);
      m.matrix.elements[9] = r.y(s) - r.y(s + 1);
      const ramp = r.bumps.find((q) => s >= q.s && s < q.s + q.w),
        w = !!ramp;
      box(m, grass, 0, -1.32, 0, 89, 2.4, 1.08);
      box(
        m,
        w ? (ramp.name === "长跳坡" ? 0x2ecaac : 0xf4a549) : path,
        0,
        -0.06,
        0,
        10,
        0.16,
        1.04,
      );
      for (let side of [-1, 1]) {
        box(
          m,
          s % 4 < 2 ? milk : 0xff6351,
          side * 4.88,
          0.03,
          0,
          0.42,
          0.085,
          1.036,
        );
        if (w && s % 2 === 0) box(m, milk, side * 3, 0.033, 0, 2, 0.019, 0.24);
        if (ramp?.s === s && ramp.name === "长跳坡") {
          for (let j = 0; j < 4; j++)
            box(
              m,
              0xfffcdf,
              side * 0.74,
              0.05,
              -j * 1.2,
              0.32,
              0.079,
              1.89,
            ).rotation.y = side * 0.92;
        }
        if (s % 4 === 0) {
          box(m, milk, side * 4.18, 0.031, 0, 0.14, 0.02, 0.9);
          box(m, 0xe9aa5b, side * 5.66, 0.33, 0, 0.23, 1.22, 0.24);
          box(m, milk, side * 5.66, 0.48, 0, 0.19, 0.31, 4.24);
        }
        if (s % 3 === 0) {
          const x = side * (9 + rand() * 5);
          for (let j = 0; j < 3; j++)
            orb(
              m,
              j === 0 ? milk : 0xffcd27,
              x + rand(),
              0.13,
              rand(),
              0.15,
              0.25,
              0.15,
              true,
            );
          if (s % 6 === 0) {
            const t = group(b, r.x(s) + x, r.y(s), -s);
            if (z === 2 || z === 4) {
              box(t, rand() > 0.5 ? 0xff7e66 : 0xffdc7a, 0, 2, 0, 3.6, 4.3, 4);
              box(t, milk, 0, 4.4, 0, 4, 0.5, 4.45);
              for (let h of [1.3, 3])
                for (let j of [-1, 1]) box(t, 0x3580aa, 0, h, j, 3.7, 1.1, 1.3);
            } else if (z === 6) {
              orb(t, 0xd1c2ee, 0, 0, 0, 2, rand() * 3, 2, true);
              cyl(t, leaf, 0, 2, 0, 0.58, 3, 0, 5);
            } else {
              cyl(t, brown, 0, 1.22, 0, 0.24, 2.73, 0.16, 7);
              if (z === 1) {
                for (let j = 0; j < 7; j++) {
                  let l = group(t, 0, 2.64, 0);
                  l.rotation.y = j * 0.9;
                  orb(l, leaf, 1, 0, 0, 1.48, 0.22, 0.44, true).rotation.z =
                    -0.18;
                }
              } else if (z === 3) {
                for (let j = 0; j < 3; j++)
                  cyl(
                    t,
                    j === 2 ? milk : leaf,
                    0,
                    1.65 + j,
                    0,
                    1.9 - j * 0.41,
                    2.5,
                    0,
                    8,
                  );
              } else {
                orb(t, leaf, 0, 2.44, 0, 1.63, 1.83, 1.54, true);
                orb(
                  t,
                  rand() < 0.45 ? leaf : 0xd0ef51,
                  0.45,
                  3.47,
                  0,
                  1.11,
                  1.38,
                  1.14,
                  true,
                );
              }
            }
          }
        }
      }
    }
    for (let side of [-1, 1]) {
      const x = r.x(a) + side * 20;
      for (let j = 0; j < 4; j++)
        orb(
          b,
          z === 0 ? 0x6bc555 : grass,
          x + side * 8,
          0,
          -a - j * 10,
          11,
          rand() * 8 + 5,
          12,
          true,
        );
      if (!z) {
        const barn = group(b, x - side * 5, r.y(a + 3), -a - 3);
        box(barn, 0xee5740, 0, 1.75, 0, 6, 4, 5);
        for (let e of [-1, 1])
          box(barn, 0x44678b, 1.56 * e, 4.44, 0, 3.87, 0.43, 5.72).rotation.z =
            -e * 0.48;
        cyl(barn, milk, 4, 2.7, 0, 1.31, 6);
        cyl(barn, 0xff5958, 4, 6.3, 0, 1.52, 1.43, 0);
      }
      for (let j = 0; j < 3; j++)
        orb(
          b,
          milk,
          side * (17 + j * 3),
          17 + (a % 3) + (j % 2),
          -a - 20,
          4,
          1.8,
          2.6,
        );
    }
    bake(b);
  }
  let flag = group(p, r.x(r.len), r.y(r.len), -r.len);
  for (let e of [-1, 1]) cyl(flag, 0xff4c48, 5 * e, 3, 0, 0.15, 6);
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 3; j++)
      box(
        flag,
        (i + j) % 2 ? milk : dark,
        i * 0.5 - 4.75,
        5.3 + j * 0.5,
        0,
        0.5,
        0.51,
        0.16,
      );
  bake(flag);
  return (s) => {
    for (const [a, b] of chunks) b.visible = a < s + 83 && a + 40 > s - 19;
  };
}
