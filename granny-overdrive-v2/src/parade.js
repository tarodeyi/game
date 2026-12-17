import * as T from "three";
import { box, ball, cyl, ring, bake, group, PI } from "./geo.js";
import { label, prop } from "./props.js";
import { layout, offset, chapters } from "./special.js";
import { clamp } from "./race.js";
const red = 0xf52b42,
  yellow = 0xffbf15,
  navy = 0x19203e,
  white = 0xfffbd6;
function crowd(p, i) {
  const b = group(p);
  for (let h of [-1, 1]) {
    cyl(b, navy, h * 0.24, 0.44, 0, 0.099, 0.082, 0.78).rotation.z = h * 0.23;
    ball(b, white, h * 0.31, 0.108, 0.05, 0.17, 0.09, 0.22);
    cyl(
      b,
      i % 2 ? 0xd427ac : red,
      h * 0.47,
      1.5,
      0,
      0.103,
      0.132,
      0.89,
    ).rotation.z = -h * 0.75;
    ball(b, 0xffb091, h * 0.79, 1.84, 0, 0.123);
    ball(b, 0xff587b, h * 0.87, 2.06, 0, 0.29, 0.31, 0.058);
  }
  cyl(b, i % 2 ? 0xe6269b : red, 0, 1.06, 0, 0.29, 0.433, 0.79);
  ball(b, 0xffb091, 0, 1.77, 0, 0.381);
  ball(b, navy, 0, 1.955, -0.09, 0.398, 0.31, 0.36);
  ball(b, navy, 0, 2.219, -0.1, 0.17);
  for (let h of [-1, 1])
    ball(b, navy, h * 0.144, 1.795, 0.341, 0.035, 0.059, 0.024);
  ball(b, red, 0, 1.65, 0.361, 0.086, 0.042, 0.031);
  return bake(b);
}
function model(e) {
  const root = group(),
    p = group(root),
    actors = [],
    k = e.k;
  const stripe = (y, w) => {
    box(p, yellow, 0, y, 0, w, 0.63, 0.44);
    for (let i = -6; i <= 6; i++)
      box(p, navy, i, y, 0.23, 0.41, 0.68, 0.041).rotation.z = -0.45;
  };
  if (k === "dog") {
    for (let h of [-1, 1]) {
      let hot = group(p, h * 3.6, 1.5, 0);
      ball(hot, 0xff9f30, 0, 0, 0, 1.22, 0.456, 0.5);
      ball(hot, 0xe64421, 0, 0.13, 0.28, 1.34, 0.24, 0.279);
      for (let i = -6; i <= 6; i++)
        ball(
          hot,
          yellow,
          i * 0.135,
          0.148 + 0.076 * Math.sin(i * 1.3),
          0.548,
          0.098,
          0.069,
          0.031,
        );
      ring(hot, 0xfff248, 0, 0, 0, 1.54, 0.064);
    }
  }
  if (k === "door" || k === "bar") {
    for (let d of [-1, 1]) box(p, navy, d * 7, 3, 0, 0.36, 6, 0.5);
    if (k === "door")
      for (let j = 0; j < 11; j++)
        box(
          p,
          j % 2 ? 0x6683af : 0x93abd3,
          0,
          3 + j * 0.33,
          0,
          13.6,
          0.328,
          0.24,
        );
    stripe(2.55, 13.8);
  }
  if (k === "gap") {
    box(p, 0x10132a, 0, 0.065, 0, 17, 0.06, 5.9);
    for (let h of [-1, 1]) {
      box(p, red, 0, 0.13, h * 3.02, 16, 0.12, 0.33);
      for (let i = -7; i <= 7; i += 2)
        box(p, yellow, i, 0.16, h * 3.02, 0.91, 0.16, 0.349);
    }
    for (let i = -2; i <= 2; i++)
      for (let h of [-1, 1])
        box(
          p,
          0x27ffe6,
          2.65 * i + h * 0.45,
          0.13,
          5.6,
          1.22,
          0.14,
          0.38,
        ).rotation.y = -h * 0.59;
  }
  if (k === "pipe") {
    for (let h of [-1, 1]) {
      box(p, 0xed6b15, 5.12 * h, 2.1, 0, 4.52, 4.2, 3);
      for (let i = 0; i < 4; i++)
        box(p, navy, 5.12 * h, 1.02 * i + 0.56, 1.55, 4.48, 0.39, 0.07);
    }
    for (let i = 0; i < 8; i++)
      ring(
        p,
        i === 0 || i === 7 ? yellow : 0x68839b,
        0,
        2.39,
        1.5 - i * 0.45,
        2.7,
        0.29,
      );
    for (let i of [-1, 1])
      box(p, 0x53ffbf, i * 0.55, 0.126, 3.32, 1.56, 0.07, 0.51).rotation.y =
        -i * 0.56;
  }
  if (["bus", "train"].includes(k)) {
    const blue = k === "train";
    box(p, blue ? 0xa7cdf6 : yellow, 0, 1.59, 0, 10.4, 2.99, 2.1, 0.32);
    box(p, blue ? 0x1551db : red, 0, 1.31, 1.06, 10.1, 0.31, 0.06);
    for (let i = -4; i <= 4; i++)
      box(p, navy, i, 2.22, 1.052, 0.855, 1.14, 0.075, 0.031);
    for (let h of [-1, 1]) {
      cyl(p, navy, h * 3.15, 0.51, 0.918, 0.565, 0.565, 0.34).rotation.x =
        PI / 2;
      cyl(p, white, h * 3.15, 0.51, 1.095, 0.264, 0.264, 0.056).rotation.x =
        PI / 2;
      box(p, white, h * 4.84, 0.77, 1.022, 0.38, 0.29, 0.09);
    }
  }
  bake(p);
  if (k === "pipe" || k === "bar" || k === "door") {
    const m = label(
      k === "pipe" ? "THROUGH HERE" : k === "door" ? "CLOSING!" : "GET LOW!",
      "#e82446",
      "#fffad1",
      5.36,
      1.16,
    );
    p.add(m);
    m.position.set(0, k === "pipe" ? 5.24 : 3.47, 1.91);
  }
  if (e.a) {
    for (let j = 0; j < 5; j++) {
      if (k === "dance") actors.push(crowd(root, j));
      if (k === "melon") {
        const m = group(root);
        ball(m, 0x77c915, 0, 0, 0, 0.83, 0.81, 0.8);
        for (let i = -2; i <= 2; i++)
          ring(
            m,
            0x087440,
            i * 0.275,
            0,
            0,
            Math.sqrt(0.81 ** 2 - (i * 0.26) ** 2),
            0.047,
          ).rotation.y = PI / 2;
        actors.push(bake(m));
      }
      if (k === "cart" && j < 4) {
        const m = group(root);
        for (let h of [-1, 1]) {
          box(m, 0x1c82bd, h * 0.77, 1.04, 0, 0.09, 1.06, 1.3);
          for (let z of [-0.48, 0.48])
            ball(m, navy, h * 0.58, 0.18, z, 0.15, 0.18, 0.18);
        }
        for (let i = -4; i <= 4; i++)
          box(m, 0x42bce9, i * 0.166, 0.96, 0.64, 0.069, 1.036, 0.06);
        for (let y of [0.46, 1, 1.52])
          box(m, red, 0, y, 0.635, 1.61, 0.078, 0.091);
        for (let h of [-1, 1])
          ball(m, h === 1 ? 0xf93526 : 0x90cc34, h * 0.32, 1.13, 0.18, 0.46);
        actors.push(bake(m));
      }
    }
  }
  const path = group(root);
  for (let j = 0; j < 4; j++)
    for (let h of [-1, 1])
      box(
        path,
        0x02ffbe,
        h * 0.63,
        0.11,
        2 + j * 2.29,
        1.66,
        0.08,
        0.55,
      ).rotation.y = -h * 0.52;
  bake(path);
  return { root, p, actors, path };
}
export function parade(scene) {
  const metro = group(scene);
  for (let z = 0; z < 7; z++) {
    for (let h of [-1, 1]) {
      box(metro, navy, h * 7.45, 3.57, z * 7, 0.39, 7.2, 0.41);
      box(metro, 0x008ca9, h * 7.46, 1.26, z * 7, 0.49, 2.41, 0.501);
      box(metro, 0x50fcfe, h * 3.9, 7.08, z * 7, 3.39, 0.166, 0.39);
    }
    box(metro, navy, 0, 7.37, z * 7, 15.34, 0.41, 1.29);
  }
  bake(metro);
  const station = label("M  •  CENTRAL", "#086588", "#fffbce", 7.41, 1.4);
  metro.add(station);
  station.position.set(0, 6.55, 42);
  const shows = layout(0).map((e) => {
    const a = model(e);
    scene.add(a.root);
    return a;
  });
  const signs = chapters.map(([key]) =>
    label(key, "#d50b47", "#fff7ae", 2.97, 0.563),
  );
  signs.forEach((m) => scene.add(m));
  const gifts = chapters.map((_, i) => {
    const a = group(scene);
    if (i === 0) {
      box(a, 0x924420, 0, 0, 0, 1.14, 0.85, 0.25, 0.095);
      box(a, yellow, 0.31, 0, 0.15, 0.53, 0.23, 0.1, 0.045);
      ball(a, 0xf9f6ac, 0.19, 0.02, 0.198, 0.079);
    }
    if (i === 1) {
      for (let j = -1; j <= 1; j++)
        ball(a, white, j * 0.342, 0, 0, 0.186, 0.257, 0.18);
      box(a, 0x3bc495, 0, -0.167, 0, 1.18, 0.22, 0.47, 0.04);
    }
    if (i === 2 || i === 8) {
      cyl(a, yellow, 0, 0.19, 0, 0.442, 0.191, 0.56);
      cyl(a, yellow, 0, -0.22, 0, 0.087, 0.183, 0.34);
      box(a, navy, 0, -0.43, 0, 0.73, 0.15, 0.49);
      for (let h of [-1, 1]) ring(a, yellow, h * 0.355, 0.26, 0, 0.19, 0.041);
    }
    if (i === 3) {
      cyl(a, red, 0, 0, 0, 0.562, 0.562, 0.123, 32).rotation.x = PI / 2;
      box(a, white, 0, 0, 0.09, 0.86, 0.187, 0.069, 0.031);
    }
    if (i === 4) {
      for (let j of [-1, 1]) {
        ball(a, 0x99471a, 0.33 * j, 0.25, 0, 0.137, 0.32, 0.125).rotation.z =
          0.4 * j;
        ball(a, navy, 0.126 * j, 0, 0.298, 0.055);
      }
      ball(a, 0xc67928, 0, 0, 0, 0.41, 0.422, 0.319);
      ball(a, white, 0, -0.13, 0.29, 0.26, 0.164, 0.139);
      ball(a, navy, 0, -0.08, 0.42, 0.078);
      ball(a, red, 0, -0.28, 0.36, 0.072, 0.145, 0.042);
    }
    if (i === 5) {
      for (let h of [-1, 1]) {
        ball(a, 0xff2673, h * 0.215, 0, 0, 0.188, 0.425, 0.161);
        ball(a, 0xffe897, h * 0.216, 0.133, 0.098, 0.141, 0.186, 0.073);
      }
    }
    if (i === 6) {
      box(a, 0x13815f, 0, 0, 0, 1.3, 0.67, 0.16, 0.066);
      box(a, white, 0, 0, 0.11, 0.89, 0.136, 0.093);
      for (let h of [-1, 1])
        box(a, white, 0.308, h * 0.123, 0.11, 0.43, 0.12, 0.091).rotation.z =
          -h * 0.69;
    }
    if (i === 7) {
      ring(a, navy, 0, 0, 0, 0.378, 0.132);
      for (let j = 0; j < 4; j++)
        box(a, red, 0, 0, 0, 0.77, 0.061, 0.1).rotation.z = j * 0.786;
      ball(a, yellow, 0, 0, 0.076, 0.116);
    }
    if (i === 9) {
      box(a, white, 0, 0, 0, 0.99, 0.92, 0.13, 0.051);
      box(a, red, 0, 0.34, 0.075, 1, 0.214, 0.1);
      for (let j of [-1, 1])
        box(a, red, 0, -0.084, 0.123, 0.628, 0.106, 0.085).rotation.z =
          j * 0.72;
    }
    return bake(a);
  });
  const conf = group(scene);
  for (let i = 0; i < 28; i++)
    box(
      conf,
      [yellow, red, 0x20eabc, 0xff72c8][i % 4],
      Math.cos(i * 2.4) * (1.23 + i * 0.1),
      i * 0.21,
      Math.sin(i * 2.4) * 1.7,
      0.152,
      0.23,
      0.046,
    ).rotation.z = i;
  bake(conf);
  return (g, t, s, front, end, put, ending) => {
    metro.visible = !front && s > 2530 && s < 2770;
    if (metro.visible) {
      put(metro, 2750);
      metro.rotation.y = 0;
    }
    signs.forEach((m, i) => {
      m.visible = end && g.page === i && ending > 1.12;
      if (m.visible) {
        m.position.set(0.06, 3.85 + 0.026 * Math.sin(t * 5), -1.36);
        m.rotation.z = -0.034;
      }
    });
    gifts.forEach((a, i) => {
      a.visible = end && g.page === i && ending > 1.19;
      if (a.visible) {
        a.position.set(0.996, 1.61 + 0.09 * Math.sin(t * 5), -0.14);
        a.scale.setScalar(clamp((ending - 1.19) * 3));
        a.rotation.y = 0.44 * Math.sin(4 * t);
        a.rotation.z = i === 7 ? t * 9 : 0.14 * Math.sin(t * 5);
      }
    });
    conf.visible = end && ending > 1.5;
    conf.position.y = 2 - ((ending * 2) % 4);
    conf.rotation.y = t * 1.6;
    shows.forEach(({ root, p, actors, path }, i) => {
      const e = g.gates[i],
        d = e.s - s,
        k = e.k;
      root.visible = !front && d < 165 && d > -0.05;
      if (!root.visible) return;
      put(root, e.s);
      const a = e.a,
        f = offset(e, g.t),
        z = clamp((d - 6) / 58);
      path.visible = !!a;
      path.position.x = f;
      if (k === "door" || k === "bar") p.position.y = z * 3.44;
      if (k === "bus" || k === "train")
        p.position.x = f - a * 7.6 + a * z * 2.8;
      for (let [j, m] of actors.entries()) {
        m.position.x = f - a * (3.57 + j * (k === "cart" ? 2.13 : 1.82));
        if (k === "dance") {
          m.position.y = 0.22 * Math.abs(Math.sin(t * 6.7 + j * 0.36));
          m.rotation.z = Math.sin(t * 6 + j * 0.46) * 0.24;
        }
        if (k === "melon") {
          m.position.y = 0.88 + 0.33 * Math.abs(Math.cos(t * 5 + j));
          m.rotation.x = t * 6 + j;
          m.rotation.z = 0.19 * Math.sin(t * 4 + j);
        }
        if (k === "cart") {
          m.rotation.y = 0.38 * Math.sin(j * 2 + t * 4);
          m.position.z = 0.4 * Math.cos(t * 6 + j);
        }
      }
    });
  };
}
