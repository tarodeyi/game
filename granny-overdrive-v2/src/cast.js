import * as T from "three";
import { ball, box, group, mesh, bake, cyl, ring, PI, tau } from "./geo.js";
const dark = 0x201935,
  rubber = 0x231f36,
  white = 0xfff9df,
  hair = 0xe6e8ff,
  skin = 0xffb47e,
  blush = 0xf46d69,
  pink = 0xf1297c,
  plum = 0x951457,
  red = 0xe72932,
  steel = 0xa0c0da,
  gold = 0xffac13;
function bar(p, c, a, b, r) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a));
  const m = cyl(p, c, ...a.map((x, i) => (x + b[i]) / 2), r, r, v.length(), 10);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return m;
}
function bow(p, x, y, z, w) {
  for (let d of [-1, 1])
    ball(
      p,
      red,
      x + d * w * 0.58,
      y,
      z,
      w * 0.61,
      w * 0.64,
      w * 0.31,
    ).rotation.z = d * 0.24;
  ball(p, gold, x, y, z + 0.06, w * 0.38);
}
function face(parent) {
  const h = group(parent, 0, 1.03, 0.095);
  ball(h, skin, 0, 0, 0, 0.576, 0.552, 0.522);
  ball(h, skin, 0, -0.15, 0.126, 0.559, 0.377, 0.435);
  ball(h, 0xbfc7e3, 0, 0.13, -0.144, 0.63, 0.588, 0.56);
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14;
    ball(
      h,
      hair,
      0.494 * Math.sin(a),
      0.272 + 0.151 * Math.cos(a) + 0.035 * Math.sin(i * 3),
      0.473 * Math.cos(a) - 0.098,
      0.206,
      0.223,
      0.189,
    );
  }
  ball(h, hair, 0, 0.663, -0.23, 0.407, 0.359, 0.364);
  for (let i = 0; i < 8; i++)
    ball(
      h,
      i % 2 ? hair : 0xd5d9f1,
      0.243 * Math.sin(i * 0.786),
      0.713,
      0.23 * Math.cos(i * 0.786) - 0.245,
      0.178,
      0.28,
      0.18,
    );
  ring(h, pink, 0, 0.56, -0.197, 0.331, 0.058).rotation.x = PI / 2;
  bow(h, 0, 0.693, 0.129, 0.192);
  for (let d of [-1, 1]) {
    ball(h, skin, d * 0.575, -0.084, 0, 0.105, 0.137, 0.067);
    ball(h, gold, d * 0.602, -0.205, 0.058, 0.061);
    ball(h, white, d * 0.61, -0.274, 0.066, 0.076);
    ball(h, blush, d * 0.367, -0.185, 0.439, 0.117, 0.065, 0.035);
    const g = group(h, d * 0.26, 0.03, 0.496);
    g.rotation.y = d * 0.147;
    ball(g, 0xfff8eb, 0, 0, 0, 0.18, 0.184, 0.083);
    ball(g, 0x553126, -d * 0.022, -0.007, 0.067, 0.099, 0.123, 0.046);
    ball(g, dark, -d * 0.02, -0.006, 0.087, 0.075, 0.096, 0.044);
    ball(g, white, -0.044, 0.049, 0.129, 0.036);
    ring(g, 0x47183b, 0, 0, 0.091, 0.233, 0.038);
    ring(g, 0xfc4971, 0, 0, 0.112, 0.243, 0.012);
    box(g, white, -0.144, 0.143, 0.134, 0.076, 0.019, 0.015).rotation.z = 0.64;
    bar(h, 0x481838, [d * 0.5, 0.067, 0.54], [d * 0.606, 0.075, 0.013], 0.024);
    ball(h, 0xfff7e2, d * 0.245, 0.301, 0.546, 0.151, 0.041, 0.034).rotation.z =
      d * 0.24;
  }
  box(h, plum, 0, 0.058, 0.564, 0.114, 0.044, 0.042);
  ball(h, skin, 0, -0.097, 0.596, 0.108, 0.085, 0.103);
  ball(h, 0xd25b4c, 0, -0.281, 0.511, 0.171, 0.076, 0.035);
  ball(h, 0x661634, 0, -0.271, 0.529, 0.148, 0.058, 0.028);
  ball(h, white, 0, -0.25, 0.551, 0.124, 0.032, 0.017);
  for (let d of [-1, 1]) {
    ball(
      h,
      0xbb534f,
      d * 0.143,
      -0.247,
      0.525,
      0.034,
      0.018,
      0.021,
    ).rotation.z = d * 0.62;
    ball(h, blush, d * 0.372, -0.223, 0.444, 0.078, 0.034, 0.029);
  }
  return bake(h);
}
export function pup(parent) {
  const p = group(parent),
    f = 0xd37521;
  ball(p, f, 0, 0, 0, 0.315, 0.3, 0.275);
  ball(p, white, 0, -0.1, 0.158, 0.245, 0.168, 0.165);
  for (let d of [-1, 1]) {
    ball(p, 0x783824, d * 0.29, 0.081, -0.004, 0.115, 0.222, 0.09).rotation.z =
      d * 0.52;
    ball(p, dark, d * 0.129, 0.013, 0.236, 0.034, 0.052, 0.031);
    ball(p, white, d * 0.133, 0.035, 0.266, 0.011);
    ball(p, dark, d * 0.13, 0.204, 0.168, 0.144, 0.129, 0.052);
    ball(p, 0x14b6da, d * 0.13, 0.203, 0.198, 0.11, 0.092, 0.047);
    ball(p, white, d * 0.13 - 0.036, 0.224, 0.241, 0.035, 0.019, 0.013);
    ball(p, white, d * 0.196, -0.276, 0.145, 0.082, 0.092, 0.099);
  }
  ball(p, dark, 0, -0.09, 0.321, 0.068, 0.045, 0.036);
  ball(p, 0xff4466, 0, -0.21, 0.295, 0.048, 0.068, 0.02);
  return bake(p);
}
import { fashions } from "./special.js";
export function granny() {
  const root = group(),
    rack = group(root),
    body = group(root, 0, 1.21, -0.41),
    suit = group(body);
  const wheels = [],
    legs = [],
    jets = [],
    arms = [];
  for (let d of [-1, 1]) {
    for (let u of [-1, 1]) {
      let x = d * 0.634,
        z = u * 0.555;
      bar(rack, steel, [x, 0.189, z], [d * 0.558, 1.425, u * 0.086], 0.048);
      bar(rack, white, [x, 0.265, z], [d * 0.613, 0.474, u * 0.44], 0.054);
      let w = group(root, x, 0.184, z);
      cyl(w, rubber, 0, 0, 0, 0.185, 0.185, 0.127, 20).rotation.z = PI / 2;
      cyl(w, red, d * 0.065, 0, 0, 0.139, 0.139, 0.036, 16).rotation.z = PI / 2;
      ball(w, gold, d * 0.093, 0, 0, 0.038, 0.058, 0.058);
      box(w, white, d * 0.093, 0.088, 0, 0.012, 0.046, 0.024);
      wheels.push(bake(w));
      const jet = group(root, d * 0.626, 0.58 + (u + 1) * 0.22, -0.415);
      const engine = group(jet);
      cyl(engine, red, 0, 0, 0, 0.137, 0.138, 0.47).rotation.x = PI / 2;
      for (let k of [-1, 1])
        cyl(engine, steel, 0, 0, k * 0.174, 0.156, 0.156, 0.083).rotation.x =
          PI / 2;
      cyl(engine, dark, 0, 0, -0.239, 0.132, 0.139, 0.043).rotation.x = PI / 2;
      bake(engine);
      const flame = group(jet, 0, 0, -0.249);
      for (let j = 0; j < 2; j++)
        cyl(
          flame,
          new T.MeshBasicMaterial({ color: j ? 0xfffcaa : 0x07deff }),
          0,
          0,
          j ? -0.286 : -0.51,
          j ? 0.079 : 0.133,
          0.001,
          j ? 0.7 : 1.09,
        ).rotation.x = PI / 2;
      jets.push({ jet, flame, d, u });
    }
    box(rack, plum, d * 0.559, 1.43, 0.007, 0.144, 0.133, 0.467, 0.059);
    const hand = group(root);
    ball(hand, skin, d * 0.561, 1.484, 0.005, 0.105, 0.11, 0.147);
    for (let j = -1; j <= 1; j++)
      ball(hand, skin, d * 0.586, 1.443, 0.091 * j, 0.103, 0.071, 0.04);
    bar(rack, steel, [d * 0.64, 0.416, 0.47], [d * 0.64, 0.416, -0.47], 0.041);
    bar(rack, red, [d * 0.618, 0.635, 0.41], [d * 0.618, 0.635, -0.37], 0.038);
    const leg = group(root, d * 0.201, 0.824, -0.407),
      shin = group(leg, 0, -0.335, 0);
    cyl(leg, skin, 0, -0.157, 0, 0.1, 0.085, 0.36);
    ball(shin, skin, 0, 0, 0, 0.088);
    cyl(shin, white, 0, -0.142, 0, 0.086, 0.071, 0.288);
    cyl(shin, pink, 0, -0.061, 0, 0.091, 0.091, 0.036);
    ball(shin, plum, 0, -0.292, 0.051, 0.126, 0.116, 0.206);
    ball(shin, white, 0, -0.361, 0.051, 0.126, 0.05, 0.209);
    bow(shin, 0, -0.224, 0.144, 0.076);
    legs.push({ leg, shin, d });
    const upper = ball(root, pink, 0, 0, 0, 0.114, 0.21, 0.114),
      fore = ball(root, skin, 0, 0, 0, 0.085, 0.23, 0.085);
    arms.push({ upper, fore, d, hand: bake(hand) });
  }
  for (let y of [0.478, 1.14])
    bar(rack, steel, [-0.614, y, 0.379], [0.614, y, 0.379], 0.051);
  const basket = group(root, 0, 0.81, 0.554);
  box(basket, red, 0, 0, 0, 1.12, 0.411, 0.598, 0.074);
  for (let j = -5; j <= 5; j++)
    box(basket, 0xb11239, j * 0.091, 0, 0.3, 0.046, 0.257, 0.017, 0.007);
  box(basket, 0xff6443, 0, 0.202, 0, 1.171, 0.076, 0.653, 0.033);
  for (let d of [-1, 1]) {
    ball(basket, 0x60b632, d * 0.387, 0.273, -0.068, 0.169, 0.155, 0.167);
    for (let j = 0; j < 3; j++)
      ball(
        basket,
        0x94de39,
        d * (0.324 + j * 0.073),
        0.396,
        0.034,
        0.063,
        0.166,
        0.07,
      ).rotation.z = -d * 0.34;
  }
  box(basket, white, 0, -0.032, 0.319, 0.427, 0.23, 0.031, 0.015);
  ball(basket, white, 0, 0.04, 0.34, 0.133, 0.14, 0.026);
  ball(basket, gold, 0, 0.028, 0.377, 0.084, 0.082, 0.025);
  bake(rack);
  bake(basket);
  const dog = pup(root);
  ball(suit, pink, 0, 0.033, 0, 0.447, 0.485, 0.351);
  cyl(suit, pink, 0, -0.169, 0, 0.38, 0.552, 0.568, 32).scale.z = 0.829;
  for (let j = 0; j < 2; j++) {
    let a = ring(
      suit,
      j ? white : plum,
      0,
      j ? -0.405 : -0.448,
      0,
      j ? 0.539 : 0.55,
      j ? 0.017 : 0.031,
    );
    a.rotation.x = PI / 2;
    a.scale.y = 0.83;
  }
  cyl(suit, plum, 0, -0.077, 0, 0.432, 0.453, 0.083, 24).scale.z = 0.799;
  for (let j = 0; j < 20; j++) {
    const a = j * 2.399,
      y = j % 3 === 0 ? -0.306 : j % 3 === 1 ? 0.104 : 0.255;
    const r = y < 0 ? 0.516 : y > 0.18 ? 0.413 : 0.453;
    const fl = group(suit, Math.sin(a) * r, y, Math.cos(a) * r * 0.83);
    fl.rotation.y = a;
    for (let k = 0; k < 5; k++)
      ball(
        fl,
        0xffccdc,
        Math.cos(k * 1.257) * 0.038,
        Math.sin(k * 1.257) * 0.038,
        0,
        0.027,
        0.027,
        0.018,
      );
    ball(fl, gold, 0, 0, 0.01, 0.022);
  }
  for (let k = 0; k < 23; k++)
    ball(
      suit,
      white,
      Math.sin(k * 0.273) * 0.36,
      0.396 - 0.089 * Math.cos(k * 0.273),
      Math.cos(k * 0.273) * 0.282,
      0.044,
    );
  ball(suit, skin, 0, 0.468, 0, 0.202, 0.203, 0.205);
  bake(suit);
  const head = face(body);
  const bag = group(root, -0.7, 0.829, -0.22);
  box(bag, 0xffac26, 0, 0, 0, 0.321, 0.495, 0.382, 0.054);
  ring(bag, 0x914125, 0, 0.284, 0, 0.148, 0.026).rotation.y = PI / 2;
  for (let k = 0; k < 3; k++)
    ball(
      bag,
      0x50b22c,
      k * 0.073 - 0.076,
      0.277,
      0.064 * k,
      0.09,
      0.225,
      0.065,
    ).rotation.z = 0.39 - k * 0.41;
  bake(bag);
  const umbrella = group(root, 0, 3.325, -0.2);
  for (let j = 0; j < 10; j++)
    mesh(
      umbrella,
      new T.SphereGeometry(1.27, 5, 5, (j * tau) / 10, tau / 10, 0, 1.46),
      j % 2 ? red : white,
    );
  cyl(umbrella, steel, 0, -0.4, 0, 0.029, 0.029, 1.76);
  umbrella.scale.y = 0.64;
  const cart = group(root);
  for (let j = 0; j < 5; j++) {
    const y = 0.37 + j * 0.22;
    box(cart, steel, 0, y, 1.1, 1.87, 0.045, 0.05);
    for (let d of [-1, 1]) box(cart, steel, 0.921 * d, y, 0, 0.041, 0.041, 2.2);
  }
  for (let j = -4; j <= 4; j++) {
    box(cart, steel, j * 0.226, 0.81, 1.1, 0.043, 0.91, 0.043);
    for (let d of [-1, 1])
      box(cart, steel, d * 0.92, 0.81, j * 0.265, 0.045, 0.91, 0.045);
  }
  box(cart, red, 0, 1.25, -1.05, 1.93, 0.11, 0.106);
  bake(cart);
  const thermos = group(root);
  cyl(thermos, 0x18cbcc, 0, 0, 0, 0.086, 0.111, 0.386);
  cyl(thermos, gold, 0, 0.22, 0, 0.103, 0.093, 0.064);
  ball(thermos, skin, 0.088, -0.021, 0, 0.107);
  bake(thermos);
  const visor = group(head),
    wing = group(root, 0, 1.26, -1.07),
    curls = group(head),
    gear = group(dog),
    cape = group(dog);
  for (let h of [-1, 1]) {
    ball(visor, 0x121635, h * 0.262, 0.03, 0.638, 0.239, 0.212, 0.05);
    box(visor, 0x4ffff2, h * 0.262, 0.092, 0.69, 0.22, 0.035, 0.02).rotation.z =
      0.36;
    box(wing, 0xfc164b, h * 0.72, 0, 0, 1.54, 0.095, 0.48, 0.045).rotation.y =
      -h * 0.25;
    box(wing, 0xffc40d, h * 1.453, 0.101, 0.159, 0.083, 0.35, 0.672, 0.035);
    bar(wing, steel, [h * 0.47, -0.62, 0.59], [h * 0.78, 0, 0], 0.045);
    for (let j = 0; j < 6; j++)
      ball(
        curls,
        hair,
        h * (0.43 + 0.38 * Math.sin(j * 0.58)),
        j * 0.166 - 0.15,
        -0.26,
        0.209,
        0.238,
        0.26,
      );
  }
  box(visor, gold, 0, 0.177, 0.638, 1.01, 0.059, 0.089);
  bake(visor);
  bake(curls);
  bake(wing);
  const medal = group(body);
  for (let i of [-1, 1])
    bar(medal, gold, [i * 0.25, 0.36, -0.2], [0, -0.09, -0.393], 0.025);
  ball(medal, gold, 0, -0.12, -0.386, 0.141, 0.141, 0.031);
  bake(medal);
  const badges = [rack, suit, basket];
  const originals = badges.map((a) =>
    a.children[0].geometry.attributes.color.array.slice(),
  );
  let style = "";
  const shirt = new T.MeshStandardMaterial({ color: pink });
  function wardrobe(dress) {
    if (style === dress.join()) return;
    style = dress.join();
    badges.forEach((ob, j) => {
      const col = ob.children[0].geometry.attributes.color,
        src = originals[j],
        a = new T.Color([steel, pink, red][j]),
        b = new T.Color(fashions[j][dress[j]][2]);
      col.array.set(src);
      if (dress[j])
        for (let i = 0; i < col.count; i++)
          if (
            Math.abs(col.getX(i) - a.r) +
              Math.abs(col.getY(i) - a.g) +
              Math.abs(col.getZ(i) - a.b) <
            0.006
          )
            col.setXYZ(i, b.r, b.g, b.b);
      col.needsUpdate = true;
    });
    for (const part of arms) {
      part.upper.material = shirt;
      shirt.color.setHex(fashions[1][dress[1]][2]);
    }
    medal.visible = dress[1] === 6;
    gear.clear();
    cape.clear();
    const n = dress[2];
    if (n === 1) {
      ball(gear, red, 0, 0.224, -0.023, 0.356, 0.224, 0.319);
      box(gear, white, 0, 0.411, 0, 0.077, 0.05, 0.272);
    }
    if (n === 2)
      for (let h of [-1, 1])
        ring(gear, gold, h * 0.129, 0.208, 0.254, 0.116, 0.02);
    if (n === 3) box(cape, red, 0, -0.089, -0.41, 0.61, 0.058, 0.81, 0.028);
    if (n === 4) bow(gear, 0, -0.275, 0.253, 0.121);
    if (n === 5)
      for (let h of [-1, 1])
        ball(
          gear,
          0xffe313,
          h * 0.244,
          0.341,
          0,
          0.157,
          0.379,
          0.129,
        ).rotation.z = -h * 0.42;
  }
  const a = new T.Vector3(),
    b = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  function link(m, pt, to) {
    a.set(...pt);
    b.set(...to);
    m.position.copy(a).lerp(b, 0.5);
    b.sub(a);
    m.scale.y = b.length() * 0.68;
    m.quaternion.setFromUnitVectors(up, b.normalize());
  }
  function pose(g, t, menu = false) {
    wardrobe(g.dress || [0, 0, 0]);
    const s = menu ? (g.walking ? 5 : 0) : g.v,
      run = Math.min(1, s / 14),
      fly = menu ? 0 : Math.min(1, Math.max(0, (s - 20) / 43)),
      full = g.rush > 0;
    const cycle = t * (9 + Math.min(17, s * 0.63)),
      bob =
        0.026 * Math.sin(t * 3) +
        0.072 * run * Math.abs(Math.sin(cycle)) * (1 - fly);
    body.position.set(
      -g.turn * 0.097,
      1.19 + bob + fly * 0.22,
      -0.415 - fly * 0.36,
    );
    body.rotation.set(
      0.078 + fly * 0.77 + (g.hit ? 0.43 : 0),
      0,
      -g.turn * 0.23,
    );
    head.rotation.set(
      -0.085 - fly * 0.59 - (g.prepare ? 0.21 : 0) + 0.03 * Math.sin(4 * t),
      menu ? 0.19 + 0.17 * Math.sin(1.4 * t) : 0.12 * Math.sin(3 * t),
      0.042 * Math.sin(t * 2) + g.turn * 0.08,
    );
    for (const { leg, shin, d } of legs) {
      leg.position.y = 0.823 + fly * 0.52 + bob;
      leg.position.z = -0.415 - fly * 0.656;
      leg.rotation.x =
        d * (0.096 + run * 0.81 * (1 - fly)) * Math.cos(cycle) +
        fly * (1.36 + 0.18 * Math.sin(t * 12 + d));
      shin.rotation.x =
        0.09 +
        (0.16 + 0.47 * run) * Math.max(0, d * Math.sin(cycle)) * (1 - fly) +
        fly * 0.24;
    }
    for (const { upper, fore, d, hand } of arms) {
      const elbow = [d * 0.562, 1.436 + bob + fly * 0.116, -0.348 - fly * 0.06];
      link(
        upper,
        [
          d * 0.354 - g.turn * 0.16,
          1.5 + bob + fly * 0.158,
          -0.413 - fly * 0.133,
        ],
        elbow,
      );
      const drink =
        d === 1 && g.sip && !menu ? Math.sin((Math.PI * g.sip) / 1.21) : 0;
      hand.visible = drink <= 0.01;
      if (d === 1) {
        thermos.visible = drink > 0.01;
        thermos.position.set(
          0.56 - 0.38 * drink,
          1.49 + 0.606 * drink,
          0.012 + 0.36 * drink,
        );
        thermos.rotation.x = -drink * 1.21;
      }
      link(fore, elbow, [
        d * 0.558 - 0.38 * drink,
        1.481 + 0.606 * drink,
        0.014 + 0.36 * drink,
      ]);
    }
    const k = menu ? 0 : g.level,
      wind = k >= 4,
      duck = !menu && g.duck > 0;
    visor.visible = k >= 3 || full || (!!g.prepare && !menu);
    wing.visible = k >= 5 || full || (!!g.prepare && !menu);
    wing.scale.x = full ? 1.23 : 1;
    wing.rotation.x = 0.09 * Math.sin(t * 14);
    curls.visible = k >= 6 || full;
    curls.scale.setScalar(1 + 0.065 * Math.sin(23 * t));
    cape.rotation.x = 0.45 * Math.sin(t * 12);
    if (duck) {
      body.position.y -= 0.34;
      body.rotation.x = 1.25;
      head.rotation.x = -0.87;
      head.position.y = 0.87;
    } else head.position.y = 1.03;
    if (!menu && g.prepare) head.rotation.y = 1.06 * Math.sin(g.prepare * 4.6);
    if (!menu && g.blink > 0) body.rotation.z += 0.08 * Math.sin(t * 58);
    if (menu && g.page === 7 && g.walking === false)
      head.rotation.z += 0.23 * Math.sin(t * 9);
    for (const w of wheels) {
      w.rotation.x = g.s * 3.7;
      w.scale.setScalar(k >= 3 ? 1.48 : 1);
      w.position.y = k >= 3 ? 0.273 : 0.184;
    }
    for (const { jet, flame, d, u } of jets) {
      jet.visible = full || (wind && u < 0) || (!menu && g.boost > 0 && u < 0);
      jet.position.x = d * (full ? 0.89 : 0.628);
      flame.scale.z = (0.8 + 0.23 * Math.sin(t * 37 + u)) * (full ? 1.69 : 1);
    }
    dog.position.set(0, 1.302 + 0.036 * Math.cos(t * 6), 0.612);
    dog.rotation.set(
      0.033 * Math.sin(t * 5),
      menu ? -0.3 + 0.42 * Math.sin(t * 2) : Math.sin(t * 4) * 0.2,
      g.turn * 0.25,
    );
    dog.visible = menu || !g.puppy;
    bag.rotation.x =
      -0.15 - fly * 0.84 + Math.sin(t * (4 + run * 11)) * (menu ? 0.081 : 0.19);
    cart.visible = !menu && g.cart > 0;
    umbrella.visible = !menu && g.glide > 0;
    umbrella.rotation.y = t * 3;
  }
  return { root, pose, dog, head };
}
