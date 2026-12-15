import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { place, yaw } from "./course.js";
import { species, spells, length } from "./run.js";
const black = 0x1b1229,
  bone = 0xffe5ab,
  tooth = 0xfffbda;
const palettes = [
  [0x62263a, 0xdc4621, 0xff922b, 0xffea51, 0x321a37],
  [0x342461, 0x7838ca, 0xf04fb9, 0x61fff7, 0x150f39],
  [0x19416c, 0x217cc3, 0x84eefd, 0xfffd85, 0x152440],
  [0x440f2f, 0x9b2545, 0xff491a, 0xffdc40, 0x260d24],
  [0x18474b, 0x1ba391, 0xaff846, 0xfff669, 0x0b2d30],
];
const V = (p) => new T.Vector3(...p);
const up = new T.Vector3(0, 1, 0);
const lit = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  flatShading: true,
});
const glow = new T.MeshBasicMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
// Bake one mesh for each moving joint, with unlit facets for the markings.
function sculpt(parent, build, x = 0, y = 0, z = 0) {
  const group = new T.Group();
  parent.add(group);
  group.position.set(x, y, z);
  const buckets = [[], []];
  function bake(geo, c, p, bright = false) {
    if (geo.index) geo = geo.toNonIndexed();
    geo.deleteAttribute("uv");
    geo.translate(...p);
    const color = new T.Color(c),
      a = new Float32Array(geo.attributes.position.count * 3);
    for (let j = 0; j < a.length; j += 3) color.toArray(a, j);
    geo.setAttribute("color", new T.BufferAttribute(a, 3));
    buckets[+bright].push(geo);
  }
  function oval(c, p, s, angle = 0, bright = false) {
    bake(
      new T.IcosahedronGeometry(1, 1).scale(...s).rotateZ(angle),
      c,
      p,
      bright,
    );
  }
  function bar(c, a, b, r, r2 = r, bright = false, n = 7) {
    const u = V(a),
      v = V(b),
      d = v.clone().sub(u);
    const geo = new T.CylinderGeometry(r2, r, d.length(), n).applyQuaternion(
      new T.Quaternion().setFromUnitVectors(up, d.normalize()),
    );
    bake(geo, c, u.lerp(v, 0.5).toArray(), bright);
  }
  function tri(c, a, b, d, bright = false) {
    const geo = new T.BufferGeometry();
    geo.setAttribute(
      "position",
      new T.Float32BufferAttribute([...a, ...b, ...d], 3),
    );
    geo.computeVertexNormals();
    bake(geo, c, [0, 0, 0], bright);
  }
  build(oval, bar, tri);
  buckets.forEach((all, i) => {
    if (all.length) group.add(new T.Mesh(mergeGeometries(all), i ? glow : lit));
  });
  return group;
}
function beast(kind, zone) {
  const root = new T.Group(),
    body = new T.Group();
  root.add(body);
  const royal = kind === "king",
    big = royal || kind === "claw" || kind === "wyvern",
    flying = kind === "wing" || kind === "wyvern" || (royal && zone === 1);
  const bug = kind === "beetle" || kind === "claw",
    dog = kind === "hound",
    pack = kind === "swarm",
    lion = royal && zone === 0,
    ice = royal && zone === 2,
    fire = royal && zone === 3;
  const [hide, shell, trim, light, night] =
    palettes[
      royal
        ? zone
        : {
            claw: 0,
            wyvern: 1,
            swarm: 4,
            beetle: 2,
            hound: 3,
            brute: 0,
            wing: 1,
          }[kind]
    ];
  const limbs = [],
    wings = [];
  const sides = [-1, 1];
  const belly = bug ? 1.18 : dog ? 0.94 : 1.88;
  sculpt(body, (o, b) => {
    o(night, [0, belly, 0], [1.07, 1.08, 1.08]);
    o(hide, [0, belly + 0.24, 0], [1.21, 1, 0.96]);
    if (bug || dog) o(shell, [0, belly + 0.1, -0.84], [1.14, 1.03, 1.47]);
    for (let k of sides) {
      o(shell, [k * 0.56, belly + 0.25, 0.67], [0.67, 0.43, 0.46], k * 0.27);
      for (let j = 0; j < 3; j++) {
        b(
          trim,
          [k * 0.17, belly - 0.15 - j * 0.2, 0.99],
          [k * (0.87 - 0.08 * j), belly + 0.1 - j * 0.21, 0.67],
          0.09,
          0.04,
        );
      }
      if (!pack)
        for (let j = 0; j < 3; j++) {
          const loc = [k * (0.58 + j * 0.14), belly + 0.68, -0.34 - j * 0.37];
          b(
            j === 1 ? trim : shell,
            loc,
            [k * (1.02 + j * 0.2), belly + 1.51 - j * 0.08, -0.74 - j * 0.41],
            0.27,
            0.015,
          );
        }
    }
    o(night, [0, belly + 0.04, 1.05], [0.34, 0.41, 0.16]);
    o(light, [0, belly + 0.04, 1.16], [0.195, 0.28, 0.1], 0, true);
    if (bug) {
      b(hide, [0, 1, -1.42], [0, 2.82, -2.2], 0.42, 0.28);
      b(shell, [0, 2.82, -2.2], [0, 3.81, -1.21], 0.34, 0.32);
      o(trim, [0, 3.8, -1.24], [0.51, 0.49, 0.53]);
      b(bone, [0, 3.86, -1.24], [0, 3.19, 0.01], 0.32, 0.01);
    }
  });
  const head = sculpt(
    body,
    (o, b, t) => {
      if (lion) {
        for (let i = 0; i < 16; i++) {
          let a = (i * Math.PI) / 8,
            dx = Math.cos(a),
            dy = Math.sin(a);
          b(
            ice ? 0xd1f5ff : i % 2 ? hide : shell,
            [dx * 0.78, dy * 0.74, -0.4],
            [dx * (1.28 + 0.31 * (i % 2)), dy * (1.49 + 0.23 * (i % 2)), -0.55],
            0.44,
            0.02,
          );
        }
      }
      o(night, [0, -0.24, 0.05], [0.95, 0.86, 0.77]);
      o(shell, [0, 0.19, -0.04], [1.05, 0.88, 0.84]);
      o(hide, [0, -0.54, 0.48], [0.82, 0.51, 0.53]);
      o(black, [0, -0.47, 0.83], [0.68, 0.38, 0.32]);
      o(0xc32f59, [0, -0.68, 1.02], [0.34, 0.14, 0.11]);
      for (let k of sides) {
        const U = (x, y, z) => [k * x, y, z];
        if (!pack && !ice && !fire && !bug && !dog) {
          b(night, U(0.7, 0.62, 0), U(1.21, 0.91, 0.06), 0.36, 0.24);
          b(
            fire ? trim : bone,
            U(1.21, 0.91, 0.06),
            U(1.33, 1.41, 0.25),
            0.245,
            0.14,
          );
          b(
            fire ? light : tooth,
            U(1.33, 1.41, 0.25),
            U(1.17, 1.88, 0.41),
            0.145,
            0.009,
          );
        }
        if (ice) {
          // A crown of translucent-looking facets and a flat silver brow.
          for (let j = 0; j < 3; j++) {
            let x = 0.19 + j * 0.32,
              top = 1.93 - j * 0.24;
            b(
              j % 2 ? trim : 0xe2fdff,
              U(x, 0.64, 0.06),
              U(x * 1.5, top, 0.06),
              0.33,
              0.008,
              false,
              5,
            );
            t(
              0x85dfff,
              U(x - 0.14, 0.72, 0.31),
              U(x + 0.12, 0.66, 0.33),
              U(x * 1.5, top, 0.06),
            );
          }
          o(0x91cff5, U(0.92, -0.07, 0.02), [0.24, 0.33, 0.24]);
          o(0xdaefff, U(0.64, -0.31, 0.55), [0.28, 0.52, 0.42], -0.36 * k);
        }
        if (fire) {
          b(night, U(0.55, 0.54, 0), U(1.38, 0.77, 0.02), 0.44, 0.31);
          b(trim, U(1.38, 0.77, 0.02), U(1.62, 1.46, 0.05), 0.32, 0.18);
          b(night, U(1.62, 1.46, 0.05), U(1.38, 2.3, 0.01), 0.21, 0.01);
          for (let j = 0; j < 3; j++)
            b(
              trim,
              U(0.6 + j * 0.04, -0.03 - j * 0.19, 0.61),
              U(1.31 - j * 0.14, -0.37 - j * 0.35, 0.32),
              0.17,
              0.01,
            );
        }
        if (bug) {
          for (let j = 0; j < 2; j++) {
            o(
              night,
              U(0.78 + j * 0.18, 0.45 + j * 0.17, 0.48),
              [0.21, 0.21, 0.22],
            );
            o(
              light,
              U(0.78 + j * 0.18, 0.45 + j * 0.17, 0.63),
              [0.13, 0.13, 0.15],
              0,
              true,
            );
          }
          b(shell, U(0.22, 0.6, 0.38), U(0.45, 1.3, 0.33), 0.16, 0.07);
        }
        if (dog || flying || pack)
          t(
            trim,
            U(0.52, 0.62, 0.26),
            U(1.4, 1.23, -0.17),
            U(0.86, 0.11, 0.49),
          );
        o(black, U(0.445, 0.076, 0.718), [0.49, 0.315, 0.22], k * 0.32);
        o(light, U(0.435, 0.084, 0.902), [0.292, 0.145, 0.08], k * 0.37, true);
        if (big)
          o(
            black,
            U(0.403, 0.086, 0.987),
            [0.036, 0.094, 0.025],
            -0.1 * k,
            true,
          );
        b(
          royal ? trim : hide,
          U(0.07, 0.226, 0.948),
          U(1.04, 0.59, 0.601),
          0.147,
          0.208,
        );
        t(
          trim,
          U(0.24, -0.08, 0.95),
          U(1.14, 0.22, 0.62),
          U(0.78, -0.41, 0.72),
        );
        if (ice) {
          o(0xa4dffa, U(0.21, -0.22, 1), [0.26, 0.16, 0.2]);
          o(black, U(0.11, -0.205, 1.21), [0.05, 0.08, 0.038]);
        }
        if (lion || dog)
          o(0xf3974b, U(0.218, -0.23, 1.054), [0.32, 0.208, 0.209]);
        if (!ice)
          b(tooth, U(0.45, -0.26, 1.1), U(0.39, -0.81, 1.186), 0.137, 0.006);
        b(bone, U(0.65, -0.64, 0.9), U(0.91, -0.13, 1.04), 0.166, 0.008);
        b(bone, U(0.18, -0.716, 1.12), U(0.12, -0.5, 1.16), 0.074, 0.009);
        if (bug) b(trim, U(0.65, -0.53, 0.6), U(0.97, 0.33, 1.46), 0.21, 0.02);
      }
      o(night, [0, -0.165, 1.097], [0.23, 0.14, 0.13]);
      t(trim, [0, 0.26, 0.99], [-0.36, 0.9, 0.59], [0.36, 0.9, 0.59]);
      if (royal && !ice) {
        b(trim, [0, 0.68, 0.42], [0, 1.56, 0.36], 0.38, 0.015);
        o(light, [0, 0.78, 0.79], [0.13, 0.22, 0.06], 0, true);
      }
    },
    0,
    belly + (bug ? 0.4 : dog ? 0.61 : 1.15),
    bug || dog ? 1.13 : 0.56,
  );
  if (pack) head.scale.setScalar(0.83);
  if (ice) head.scale.set(1.25, 0.88, 1);
  if (fire) {
    head.scale.set(0.85, 1.12, 0.9);
    sculpt(body, (o, b, t) => {
      // Floating volcanic shards framing the shoulders.
      for (let k of sides)
        for (let j = 0; j < 3; j++) {
          const x = k * (1.44 + j * 0.52);
          b(
            night,
            [x * 0.72, 2.05, -0.8],
            [x, 4.84 - j * 0.51, -1],
            0.46,
            0.002,
            false,
            5,
          );
          b(
            trim,
            [x * 0.8, 2.55, -0.38],
            [x, 4.86 - j * 0.51, -0.98],
            0.19,
            0.003,
            true,
            5,
          );
        }
    });
  }
  for (let k of sides) {
    const P = (x, y, z) => [k * x, y, z];
    if (flying) {
      const wing = sculpt(
        body,
        (o, b, t) => {
          const ribs = [
            P(0.05, -0.31, 0),
            P(0.79, -0.8, -0.03),
            P(1.77, -0.55, -0.13),
            P(2.83, -0.26, -0.26),
            P(3.78, 0.91, -0.6),
          ];
          const peak = P(1.84, 1.39, -0.25);
          for (let j = 0; j < 4; j++) {
            const a = ribs[j],
              d = ribs[j + 1];
            const f = P(
              Math.abs(a[0] + d[0]) * 0.5,
              (a[1] + d[1]) * 0.5 + 0.39,
              -0.12,
            );
            t(shell, peak, a, f);
            t(j % 2 ? hide : trim, peak, f, d);
            b(night, peak, d, 0.124, 0.04);
          }
          t(hide, peak, ribs[0], P(0.1, 0.3, 0));
          b(night, P(0, 0.14, 0), peak, 0.25, 0.18);
          b(trim, peak, ribs[4], 0.15, 0.02);
          b(bone, peak, P(2.04, 1.94, -0.23), 0.14, 0.001);
        },
        k * 0.87,
        belly + 0.66,
        -0.44,
      );
      wings.push({ wing, k });
    }
    const pairs = bug ? 3 : dog ? 2 : 1;
    for (let j = 0; j < pairs; j++) {
      let hip = bug ? 1.14 : dog ? 0.98 : 1.24;
      let joint = sculpt(
        body,
        (o, b) => {
          let knee = P(bug ? 0.91 : 0.24, bug ? 0.26 : -0.52, 0.16),
            ankle = P(bug ? 1.3 : 0.26, -hip + 0.21, 0.03);
          b(hide, [0, 0, 0], knee, 0.35, 0.27);
          o(shell, knee, [0.33, 0.32, 0.34]);
          b(night, knee, ankle, 0.26, bug ? 0.055 : 0.27);
          if (!bug) {
            o(night, ankle, [0.4, 0.24, 0.53]);
            for (let j = -1; j <= 1; j++)
              b(
                bone,
                [ankle[0] + 0.17 * j, -hip + 0.2, 0.41],
                [ankle[0] + 0.21 * j, -hip + 0.055, 0.69],
                0.105,
                0.006,
              );
          }
        },
        k * (bug ? 0.81 : 0.57),
        hip,
        j * -0.88 + 0.13,
      );
      limbs.push({ joint, k: k * (j % 2 ? -1 : 1), leg: true });
    }
    if (!dog) {
      const joint = sculpt(
        body,
        (o, b) => {
          const bulky = kind === "brute" || ice || fire;
          o(night, [0, 0, 0], [0.67, 0.65, 0.67]);
          o(shell, P(0.09, 0.16, 0.03), [0.72, 0.53, 0.68]);
          if (!pack && !ice)
            for (let j = 0; j < 3; j++)
              b(
                j === 1 ? bone : trim,
                P(0.19, 0.24, 0.24 - j * 0.19),
                P(0.75 + j * 0.2, 1.18 - j * 0.27, 0.24 - j * 0.19),
                0.203,
                0.008,
              );
          if (ice) {
            o(0xc9f6ff, P(0.05, 0.22, 0.09), [0.83, 0.62, 0.83]);
            for (let j = 0; j < 3; j++)
              b(
                trim,
                P(0.46 + j * 0.13, 0.14, 0.25 - j * 0.3),
                P(0.73 + j * 0.13, -0.6, -j * 0.29),
                0.16,
                0.012,
              );
          }
          b(hide, P(0, -0.13, 0), P(0.38, -0.76, 0.43), 0.42, 0.34);
          o(night, P(0.39, -0.88, 0.79), [bulky ? 0.727 : 0.53, 0.59, 0.69]);
          o(trim, P(0.39, -0.81, 0.815), [bulky ? 0.744 : 0.55, 0.215, 0.72]);
          if (bug) {
            for (let i of sides) {
              o(
                shell,
                P(0.42 + i * 0.24, -0.64, 1.4),
                [0.34, 0.46, 0.8],
                0.3 * i,
              );
              b(
                bone,
                P(0.42 + i * 0.39, -0.66, 1.58),
                P(0.42 + i * 0.04, -0.54, 2.59),
                0.31,
                0.007,
              );
            }
          } else {
            o(hide, P(0.4, -1, 1.3), [0.59, 0.54, 0.53]);
            if (ice) {
              for (let j = -1; j <= 1; j++)
                o(0x9fe7ff, P(0.4 + 0.32 * j, -1, 1.69), [0.25, 0.33, 0.29]);
            } else
              for (let j = -1; j <= 1; j++)
                b(
                  tooth,
                  P(0.41 + 0.28 * j, -1.08, 1.62),
                  P(0.39 + 0.32 * j, -1.61, 1.87),
                  0.15,
                  0.012,
                );
          }
        },
        k * (pack ? 0.85 : 1.16),
        belly + 0.43,
        0.09,
      );
      if (pack || flying) joint.scale.setScalar(0.65);
      if (ice) joint.scale.set(1.36, 1.34, 1.14);
      limbs.push({ joint, k, leg: false });
    }
  }
  const scale = royal
    ? 1.94
    : big
      ? 1.61
      : kind === "brute"
        ? 1.06
        : bug
          ? 0.75
          : dog
            ? 0.695
            : pack
              ? 0.5
              : 0.62;
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 18),
    new T.MeshBasicMaterial({
      color: 0x200f29,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.083;
  shadow.scale.set(scale * 1.94, scale * 1.32, 1);
  root.add(shadow);
  body.scale.setScalar(scale);
  root.animate = (time, gate) => {
    const hit = gate?.hurt || 0,
      frozen = gate?.chill > 0;
    const f = time * (big ? 5 : 11),
      run = Math.sin(f);
    const wind = gate?.wind > 0,
      slam = gate?.burst > 0;
    body.position.y =
      (flying
        ? scale * 1.23 + 0.49 * Math.sin(f * 0.77)
        : 0.12 * Math.abs(run)) +
      hit * 0.89;
    body.rotation.x = -hit * 0.95 + (slam ? 0.33 : 0);
    head.rotation.y = Math.sin(f * 0.42) * 0.13;
    head.rotation.z = Math.sin(f * 0.58) * 0.057;
    for (let { wing, k } of wings) wing.rotation.z = k * (run * 0.39 + 0.12);
    for (let { joint, k, leg } of limbs) {
      joint.rotation.x = leg
        ? k * run * (bug ? 0.18 : 0.39)
        : wind
          ? -1.01
          : slam
            ? 0.49
            : k * run * 0.23;
      joint.rotation.z = leg ? 0 : k * (wind ? 0.48 : 0.06 * run);
    }
    body.rotation.z = frozen ? -0.13 : 0.03 * run;
  };
  return root;
}
export function encounterView(scene, zone, leg) {
  const root = new T.Group();
  scene.add(root);
  const models = {},
    counts = {};
  function draw(kind, x, s, time, gate) {
    const pool = (models[kind] ??= []);
    const index = counts[kind] || 0;
    const m = (pool[index] ??= beast(kind, zone));
    if (!m.parent) root.add(m);
    counts[kind] = index + 1;
    m.visible = true;
    place(m, x, s);
    m.scale.setScalar(gate?.dead ? gate.death / 0.82 : 1);
    if (gate) m.rotation.y += Math.atan2(-x, 20);
    m.animate(time, gate);
    return m;
  }
  function mesh(geo, color, alpha = 1) {
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        color,
        transparent: alpha < 1,
        opacity: alpha,
        depthWrite: alpha === 1,
        side: T.DoubleSide,
      }),
    );
    root.add(m);
    return m;
  }
  const walls = [-1, 1].map((k) =>
    mesh(new T.BoxGeometry(8.95, 6.86, 0.57), 0x301f35),
  );
  const stripes = Array.from({ length: 12 }, () =>
    mesh(new T.BoxGeometry(9, 0.16, 0.06), 0xff333e),
  );
  const warning = Array.from({ length: 2 }, () =>
    mesh(new T.BoxGeometry(1, 0.035, 22), 0xff3721, 0.56),
  );
  const field = mesh(new T.IcosahedronGeometry(1, 1), 0x6bfeff, 0.3);
  const splashes = Array.from({ length: 4 }, () => ({
    rays: Array.from({ length: 6 }, () =>
      mesh(new T.CylinderGeometry(0.086, 0.086, 1, 5), 0xffff77, 0.95),
    ),
    ring: mesh(new T.TorusGeometry(1, 0.045, 6, 32), 0xffb235, 0.8),
    light: mesh(new T.IcosahedronGeometry(1, 1), 0xffbb23, 0.8),
  }));
  const a = new T.Vector3(),
    d = new T.Vector3(),
    v = new T.Vector3();
  function pos(x, s, y) {
    place(rootMarker, x, s, y);
    return rootMarker.position.clone();
  }
  const rootMarker = new T.Object3D();
  function update(g, time, preview) {
    for (const kind in models) {
      models[kind].forEach((m) => (m.visible = false));
      counts[kind] = 0;
    }
    for (const m of [field, ...warning, ...walls, ...stripes])
      m.visible = false;
    for (const fx of splashes)
      for (const m of [...fx.rays, fx.light, fx.ring]) m.visible = false;
    if (preview) {
      const hero = draw(preview, 0, 0, time);
      hero.rotation.y = 0.4 * Math.sin(time * 0.73);
      return;
    }
    if (!g) return;
    let b = g.gate,
      s = g.s;
    for (let e of g.events) {
      if (e.used || e.s < s - 3 || e.s > s + 122 || !species.includes(e.k))
        continue;
      draw(e.k, e.x, e.s, time + e.s);
      if (e.k === "swarm") {
        for (let k of [-1, 1])
          draw("swarm", e.x + 1.25 * k, e.s + 1.24, time + e.s + k);
      }
    }
    if (length - s < 172 && !b.dead) {
      walls.forEach((m, i) => {
        m.visible = true;
        place(m, i ? 4.48 : -4.48, length, 3.45);
      });
      stripes.forEach((m, i) => {
        m.visible = true;
        place(
          m,
          i % 2 ? 4.49 : -4.49,
          length - 0.37,
          0.81 + Math.floor(i / 2) * 1.04,
        );
      });
    }
    if (b.active && (!b.dead || b.death > 0)) {
      const dist = 18 + Math.sin(b.age * 2) * 1.2;
      draw(["claw", "wyvern", "king"][leg], b.x, s + dist, b.age, b);
      if (!b.dead && (b.wind > 0 || b.burst > 0))
        b.marks.forEach((x, i) => {
          let m = warning[i];
          m.visible = true;
          place(m, x, s + 7, 0.118);
          m.scale.x = b.width * 2;
          m.material.opacity = b.burst
            ? 0.82
            : 0.36 + 0.21 * Math.sin(time * 17);
          m.material.color.set(b.burst ? 0xffd034 : 0xff2246);
        });
      if (b.chill || b.hurt) {
        field.visible = true;
        field.scale.set(4.7, 5.3, 3.6);
        place(field, b.x, s + dist, 4.6);
        field.material.color.set(b.chill ? 0x54f9ff : 0xffffff);
        field.material.opacity = b.hurt ? 0.33 : 0.21;
      }
    }
    g.casts.forEach((c, i) => {
      const fx = splashes[i];
      if (!fx) return;
      const color = spells[c.id].color,
        t = c.age / 0.51;
      const y = c.live ? 4.8 : 1.6,
        x = c.live ? b.x : c.x,
        target = c.live ? s + 17 : Math.max(c.s, s + 4);
      d.copy(pos(x, target, y));
      a.copy(pos(g.x, s + 1, 3.6));
      if (c.id === 2) a.copy(pos(x + 2, target, 20));
      for (let j = 0; j < 6; j++) {
        const ray = fx.rays[j];
        ray.visible = t < 0.73;
        v.copy(a).lerp(d, 1 / (6 - j));
        if (j !== 5 && c.id === 0) {
          v.x += 1.6 * Math.sin(19 * j + 52 * t);
          v.y += 0.8 * Math.sin(9 * j + 32 * t);
        }
        ray.position.copy(v).lerp(a, 0.5);
        ray.scale.set(c.id + 1, v.distanceTo(a) + 0.08, c.id + 1);
        ray.quaternion.setFromUnitVectors(up, v.clone().sub(a).normalize());
        ray.material.color.set(j % 2 ? color : 0xf4ffec);
        a.copy(v);
      }
      const { light, ring } = fx;
      for (const m of [light, ring]) {
        m.visible = true;
        m.position.copy(d);
        m.material.color.set(color);
        m.material.opacity = 1 - t;
      }
      ring.rotation.y = yaw(s);
      ring.scale.setScalar(0.5 + 6 * t);
      light.scale.setScalar(0.3 + Math.sin(t * Math.PI) * (c.id + 1) * 0.86);
    });
  }
  return {
    update,
    dispose() {
      root.removeFromParent();
      root.traverse((m) => {
        m.geometry?.dispose();
        if (m.material && m.material !== lit && m.material !== glow)
          m.material.dispose();
      });
    },
  };
}
