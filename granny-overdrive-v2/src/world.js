import * as T from "three";
import { group, box, ball, bake, PI, ring, cyl } from "./geo.js";
import {
  race,
  zone,
  zones,
  length,
  cut,
  colors,
  isItem,
  lane,
  clamp,
  borders,
} from "./race.js";
import { car, side, prop, label } from "./props.js";
import { granny, pup } from "./cast.js";
import { elevation, flyovers, routeCut } from "./race.js";
import { parade } from "./parade.js";
const curve = (s) =>
  (s > 440
    ? 7.6 * Math.sin((s - 440) * 0.019) * Math.sin((s - 440) * 0.003) ** 2
    : 0) +
  8 * Math.sin(s * 0.009) +
  4.5 * Math.sin(s * 0.0147 + 1.23) +
  2.5 * Math.cos(s * 0.022);
const hill = (s) =>
  (s > 3500 && s < 4480
    ? 6 *
      Math.sin(((s - 3500) * Math.PI) / 245) *
      Math.sin(((s - 3500) * Math.PI) / 980)
    : 0) +
  1.6 * Math.sin(s * 0.016) +
  0.91 * Math.cos(s * 0.026);
function surface() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const b = c.getContext("2d"),
    rect = (x, y, w, h, color) => {
      b.fillStyle = color;
      b.fillRect(x, y, w, h);
    };
  rect(0, 0, 1024, 1024, "#5d647f");
  for (let k = 0; k < 4900; k++)
    rect(
      (k * 541.09) % 1024,
      (k * 313.913) % 1024,
      2,
      4,
      k % 2 ? "#ffffff0c" : "#10113a1a",
    );
  for (let s of [-1, 1]) {
    rect(512 + s * 292 - 2, 0, 4, 1024, "#fff8d2");
    rect(512 + s * 383 - 44, 0, 88, 1024, "#d4c4ad");
    rect(512 + s * 431 - (s < 0 ? 90 : 0), 0, 95, 1024, "#66c557");
    for (let i = 0; i < 16; i++)
      rect(512 + s * 317 - 18, i * 64, 36, 64, i % 2 ? "#fff3ca" : "#f64449");
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 3; i++)
        rect(512 + s * (75 + j * 150) - 3, i * 341 + 46, 6, 154, "#fff5dc");
  }
  const map = new T.CanvasTexture(c);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const geo = new T.PlaneGeometry(18, 1, 1, 92),
    m = new T.Mesh(geo, new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
  m.frustumCulled = false;
  return m;
}
function shade(p, w, h) {
  let m = ball(
    p,
    new T.MeshBasicMaterial({
      color: 0x201431,
      transparent: true,
      opacity: 0.39,
      depthWrite: false,
    }),
    0,
    0.06,
    0,
    w,
    0.024,
    h,
  );
  return m;
}
export function world(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(49, 1, 0.09, 182);
  const sky = new T.Color(0x67dafa);
  scene.background = sky;
  scene.fog = new T.Fog(0xffefcd, 33, 114);
  const sun = new T.DirectionalLight(0xffe2bd, 2.19);
  sun.position.set(-6, 9, 5);
  scene.add(sun, new T.HemisphereLight(0xffffff, 0xffc7ce, 1.85));
  const rim = new T.DirectionalLight(0x9effff, 1.43);
  rim.position.set(4, 5, -7);
  scene.add(rim);
  const skyDome = new T.Mesh(
    new T.SphereGeometry(131, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { tint: { value: sky } },
      vertexShader:
        "varying float alt;void main(){alt=position.y/131.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying float alt;uniform vec3 tint;void main(){gl_FragColor=vec4(mix(vec3(.82,.94,.98),tint,smoothstep(.0,.37,alt)),1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  scene.add(skyDome);
  const horizon = group(scene);
  for (let i = 0; i < 18; i++) {
    const x = (i - 9) * 5.8;
    box(
      horizon,
      i % 2 ? 0x3097da : 0x67caec,
      x,
      0,
      -115,
      5.6,
      16 + 16 * Math.sin(i * 31.13) + 14,
      7,
    );
    if (i % 3 === 1)
      for (let j = -1; j <= 1; j++)
        ball(
          horizon,
          0xfffbef,
          x + j * 2,
          16 + 4 * Math.sin(i * 5) - Math.abs(j),
          -64,
          3.95,
          2.2,
          2.5,
        );
  }
  bake(horizon);
  horizon.children[0].material = new T.MeshBasicMaterial({
    vertexColors: true,
    fog: false,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const road = surface();
  scene.add(road);
  box(scene, 0x6ab93e, 0, -5.98, -49, 248, 0.46, 164);
  const shows = parade(scene);
  const lanes = flyovers.map(([a, b, dir]) => {
    const pieces = group(scene);
    for (let i = 0; i < 44; i++) {
      const tile = group(pieces);
      box(tile, 0x185187, 0, -0.143, 0, 2.7, 0.28, 1);
      box(tile, 0x28bdb7, 0, 0.004, 0, 2.19, 0.034, 1);
      for (let h of [-1, 1]) {
        box(
          tile,
          i % 2 ? 0xffce20 : 0xfff9d8,
          h * 1.275,
          0.07,
          0,
          0.13,
          0.18,
          1,
        );
        if (i % 2 === 0)
          box(
            tile,
            0xfffcbd,
            h * 0.386,
            0.046,
            0,
            0.953,
            0.04,
            0.156,
          ).rotation.y = -h * 0.29;
      }
      bake(tile);
    }
    return { a, b, dir, pieces };
  });
  const sunHalo = group(scene);
  ball(
    sunHalo,
    new T.MeshBasicMaterial({ color: 0xfff192, fog: false }),
    0,
    0,
    0,
    5.5,
  );
  const scatter = group(scene);
  for (let j = 0; j < 16; j++) {
    const x = (j - 8) * 6.2,
      y = 4 + Math.sin(j * 14) * 3;
    for (let i = -1; i <= 1; i++)
      ball(
        scatter,
        0xfff8ed,
        x + i * 2.41,
        y + (i === 0 ? 1.03 : 0),
        -84 - (j % 3) * 4,
        3.46,
        1.53,
        2.11,
      );
  }
  bake(scatter);
  scatter.children[0].material = new T.MeshBasicMaterial({
    color: 0xfff7ee,
    fog: false,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });

  const rider = granny();
  const extras = [pup(scene), pup(scene)];
  const leaves = Array.from({ length: 7 }, () => {
    let m = prop("cabbage");
    scene.add(m);
    return m;
  });
  const shoe = group(scene);
  ball(shoe, 0xf62e76, 0, 0, 0, 0.22, 0.14, 0.39);
  ball(shoe, 0xffefc7, 0, -0.084, 0, 0.24, 0.078, 0.4);
  bake(shoe);
  const expressions = colors.map((q, i) => {
    const em = label(
      [
        "MY PAINT!",
        "HUH?!",
        "GRANNY?!",
        "OH NO!",
        "ERROR!",
        "WHAT?!",
        "REMATCH!",
      ][i],
      "#281d51",
      "#fffbea",
      2.83,
      0.762,
    );
    scene.add(em);
    return em;
  });
  const stuck = colors.map(() => {
    let m = prop("cabbage");
    scene.add(m);
    return m;
  });
  scene.add(rider.root);
  const shadow = shade(scene, 0.79, 1.05);
  const cars = colors.map((c, i) => {
    const a = car(c, i);
    scene.add(a);
    return { m: a, sh: shade(scene, 1.13, 2.09) };
  });
  const trackSigns = zones.map((q, i) => {
    let sign = label(q, i === 7 ? "#fa234a" : "#21304d", "#fffddb", 9, 1.72);
    scene.add(sign);
    return sign;
  });
  const decor = [],
    assets = {},
    markers = new Map();
  for (let i = 0; i < 38; i++) decor.push({});
  const cutArrows = [-1, 1].map((d) => {
    let a = group(scene);
    for (let j = 0; j < 10; j++)
      for (let q of [-1, 1])
        box(
          a,
          0xd5ff26,
          q * 0.468,
          0.096,
          j * 2.03,
          1.26,
          0.022,
          0.381,
        ).rotation.y = -q * 0.53;
    return bake(a);
  });
  const finish = group(scene),
    checker = group(finish);
  for (let d of [-1, 1])
    box(checker, 0xdd1741, d * 6.46, 3.1, 0, 0.45, 6.2, 0.5);
  for (let j = 0; j < 22; j++)
    for (let k = 0; k < 2; k++)
      box(
        checker,
        (j + k) % 2 ? 0x14142f : 0xfffae2,
        (j - 10.5) * 0.6,
        5.6 + k * 0.6,
        0,
        0.6,
        0.613,
        0.39,
      );
  bake(checker);
  const sign = label("EGG MART", "#d2103d", "#fff894", 7.2, 1.53);
  finish.add(sign);
  sign.position.set(0, 5.96, 0.281);
  const gate = group(scene);
  for (let d of [-1, 1])
    for (let j = 0; j < 9; j++)
      box(
        gate,
        j % 2 ? 0xfffbe6 : 0x17172d,
        d * (j + 0.5) * 0.726,
        0.046,
        0,
        0.731,
        0.042,
        0.9,
      );
  bake(gate);
  const dog = pup(scene);
  dog.scale.setScalar(1.49);
  const rope = cyl(scene, 0xffc31c, 0, 0, 0, 0.031, 0.031, 1.8);
  rope.rotation.x = PI * 0.45;
  const bag = prop("bag"),
    leaf = prop("cabbage");
  scene.add(bag, leaf);
  const shelf = group(scene);
  box(shelf, 0xb4794b, 0, 1.88, -0.71, 7.2, 4.14, 0.134);
  for (let j = 0; j < 4; j++) {
    box(shelf, 0xffdd9a, 0, j * 1.08, 0, 7, 0.139, 1.34);
    for (let i = -2; i <= 2; i++) {
      box(shelf, 0xb38e52, i * 1.26, j * 1.08 + 0.18, 0, 1.14, 0.198, 0.73);
      for (let k = -1; k <= 1; k++)
        ball(
          shelf,
          0x59412c,
          i * 1.26 + k * 0.32,
          j * 1.08 + 0.28,
          0.17,
          0.14,
          0.021,
          0.14,
        );
    }
  }
  bake(shelf);
  const sold = label("SOLD OUT!", "#ef1847", "#fff9e3", 2.04, 0.611);
  shelf.add(sold);
  sold.position.set(0.84, 2.68, 0.821);
  sold.rotation.z = -0.13;
  const party = group(scene);
  for (let s of [-1, 1])
    for (let i = 0; i < 19; i++) {
      const x = s * (1.7 + i * 0.209),
        y = 4.8 + 0.7 * Math.cos(i * 0.31);
      const m = cyl(
        party,
        [0xe52133, 0xffc512, 0x00b2dc, 0xffffff][i % 4],
        x,
        y,
        -5,
        0.166,
        0.004,
        0.39,
        3,
      );
      m.rotation.x = PI / 2 + 0.35;
      m.rotation.z = s * 0.2;
    }
  bake(party);
  const streaks = group(scene),
    rainbow = [0xff3030, 0xff9221, 0xffea26, 0x00fb87, 0x0ed9ff, 0x9e35ff];
  const ribbons = rainbow.map((col) => {
    let geo = new T.PlaneGeometry(0.21, 5, 1, 15),
      m = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({
          color: col,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.81,
          depthWrite: false,
        }),
      );
    m.frustumCulled = false;
    streaks.add(m);
    return m;
  });
  const trail = [];
  const skid = group(scene);
  for (let j = 0; j < 32; j++) {
    const a = box(
      skid,
      new T.MeshBasicMaterial({
        color: [0xfbfc2d, 0xfe7608, 0x62fff9, 0xfca6ff][j % 4],
      }),
      0,
      0,
      0,
      0.029,
      0.035,
      0.23,
    );
    a.rotation.x = j * 0.07;
  }
  const jets = group(scene);
  for (let d of [-1, 1])
    for (let i = 0; i < 3; i++)
      ball(
        jets,
        i % 2 ? 0xffef56 : 0xff7a18,
        d * 0.82,
        0.51 + i * 0.13,
        0.8,
        0.11,
        0.12,
        0.18,
      );

  function draw(g, t, mode, low, ending) {
    const menu = mode === "home",
      end = mode === "end" || mode === "result",
      front = menu || end,
      start = mode === "launch",
      s = menu ? 0 : end ? length : g.s;
    const base = curve(s),
      y0 = hill(s),
      angle = (curve(s + 1) - curve(s - 1)) * 0.5;
    const xx = (q) => curve(q) - base - (q - s) * angle * 0.64,
      yy = (q) => hill(q) - y0,
      zz = (q) => -(q - s) * 0.62;
    const put = (m, d, x = 0, y = 0) =>
      m.position.set(xx(d) + x, yy(d) + y, zz(d));
    sky.setHex(
      g.zone === 4 && !menu
        ? 0xffb784
        : g.zone === 5 && !menu
          ? 0x7fb3fc
          : 0x5acdf8,
    );
    shows(g, t, s, front, end, put, ending);
    sunHalo.position.set(
      15 - 18 * Math.sin(s * 0.0014),
      g.zone === 4 ? 10 : 19,
      -91,
    );
    scatter.position.set(Math.sin(t * 0.046) * 5, 8, 0);
    for (let { a, b, dir, pieces } of lanes) {
      pieces.visible = !front && s > a - 152 && s < b + 8;
      if (!pieces.visible) continue;
      const len = (b - a) / 44,
        side = dir * 5.3;
      pieces.children.forEach((m, i) => {
        const u = a + len * i,
          v = u + len,
          ax = xx(u),
          bx = xx(v),
          ay = yy(u) + elevation(u, side),
          by = yy(v) + elevation(v, side);
        m.position.set(
          (ax + bx) / 2 + side,
          (ay + by) / 2 + 0.052,
          zz((u + v) * 0.5),
        );
        m.matrixAutoUpdate = false;
        m.matrix.set(
          1,
          0,
          (ax - bx) * 1.025,
          m.position.x,
          0,
          1,
          (ay - by) * 1.025,
          m.position.y,
          0,
          0,
          len * 0.636,
          m.position.z,
          0,
          0,
          0,
          1,
        );
        m.matrixWorldNeedsUpdate = true;
      });
    }
    sold.visible = false;
    const pos = road.geometry.attributes.position,
      uv = road.geometry.attributes.uv;
    for (let j = 0; j <= 92; j++) {
      const d = s - 17 + j * 2.15;
      for (let k = 0; k < 2; k++) {
        pos.setXYZ(j * 2 + k, xx(d) + (k ? 9 : -9), yy(d), zz(d));
        uv.setXY(j * 2 + k, k, d / 28);
      }
    }
    pos.needsUpdate = uv.needsUpdate = true;
    road.material.color.setHex(
      [
        0xffffff, 0xc7ffc5, 0xe2e4ff, 0xffdab3, 0xffd3bd, 0xe8daff, 0xffe4f9,
        0xb8f4ff,
      ][g.zone],
    );
    gate.visible = s < 26 || s > length - 130;
    put(gate, s < 26 ? 0 : length);
    const first = Math.floor(s / 12);
    decor.forEach((obj, i) => {
      const d = (first + (i >> 1) - 2) * 12,
        dir = i % 2 ? 1 : -1,
        z = zone(d),
        alt = Math.abs(Math.floor(d / 12) + i) % 2,
        id = z * 2 + alt;
      if (obj.m) obj.m.visible = false;
      if (d < s - 14 || d > s + (low ? 103 : 170)) return;
      if (!assets[id]) assets[id] = side(z, alt);
      if (obj.id !== id) {
        if (obj.m) scene.remove(obj.m);
        obj.m = assets[id].clone();
        obj.id = id;
        scene.add(obj.m);
      }
      obj.m.visible = true;
      put(obj.m, d, dir * (z >= 6 ? 9.44 : z === 3 ? 9.96 : 9.45), -0.12);
      obj.m.scale.x = -dir;
    });
    trackSigns.forEach((m, i) => {
      const q = i === 0 ? 41 : length * borders[i];
      m.visible = i > 0 && !front && q - s > 1.8 && q - s < 115;
      if (m.visible) put(m, q, 0, 5.6);
    });
    cutArrows.forEach((m, j) => {
      const d = j ? 1 : -1;
      m.visible =
        !front && routeCut(g, s + 28) === d && !elevation(s + 28, 5.3);
      if (m.visible) put(m, s + 32 - (s % 3), d * 5.3, 0.015);
    });
    finish.visible = s > length - 139 && !end;
    put(finish, length);
    for (let [o, m] of markers)
      if (front || o.done || o.s < s - 1.95 || o.s > s + 158) {
        m.visible = false;
        markers.delete(o);
        (assets["pool_" + o.k] ??= []).push(m);
      }
    if (!front)
      for (let o of g.items) {
        const d = o.s - s;
        if (d > 152) break;
        if (d < -1.95 || o.done) continue;
        let m = markers.get(o);
        if (!m) {
          assets[o.k] ??= prop(o.k);
          m = assets["pool_" + o.k]?.pop() || assets[o.k].clone();
          if (!m.parent) scene.add(m);
          m.visible = true;
          markers.set(o, m);
        }
        const item = isItem(o.k);
        put(
          m,
          o.s,
          o.x,
          elevation(o.s, o.x) +
            (item ? 0.967 + 0.158 * Math.sin(t * 4 + o.s) : 0.031),
        );
        m.rotation.y = item ? Math.sin(t * 3 + d * 0.05) * 0.563 : 0;
      }
    cars.forEach(({ m, sh }, i) => {
      expressions[i].visible = stuck[i].visible = false;
      const c = g.cars[i],
        q = menu ? 4 + i * 2.7 : c.s,
        d = q - s;
      sh.visible = m.visible = menu
        ? i < 4
        : !end && d > -5.5 && d < 147 && !c.finish;
      if (!m.visible) return;
      m.scale.setScalar(menu ? 1 : clamp((d + 5.5) / 3.4));
      let x = menu ? (i % 2 ? 1 : -1) * (i < 2 ? 2.08 : 3.27) : c.x;
      if (menu) {
        m.position.set(x, 0, i < 2 ? -1.71 : -4.76);
        m.rotation.set(0, PI + (i % 2 ? -0.36 : 0.36), 0);
      } else {
        put(
          m,
          q,
          x +
            (d < 1.5
              ? Math.sign(x - g.x || (i % 2) - 0.5) *
                Math.max(0, 1.78 - Math.abs(x - g.x)) *
                clamp((1.5 - d) / 2.8)
              : 0),
          (c.roll ? Math.sin((c.roll / 1.14) * PI) * 3.05 : 0) +
            Math.sin((c.air / 1.1) * PI) * 1.56,
        );
        m.rotation.set(
          c.roll * 3,
          -c.turn * 0.34,
          c.roll * 6.16 + c.turn * 0.061,
        );
      }
      if (!menu) {
        m.scale.y *= c.duck ? 0.65 : 1;
        const em = expressions[i],
          cab = stuck[i];
        em.visible =
          d < 23 &&
          (c.hit > 0 || c.taunt > 0 || (Math.abs(d) < 6 && g.jump > 0));
        em.position.copy(m.position);
        em.position.y += 2.53;
        em.rotation.z = Math.sin(20 * t) * 0.084;
        cab.visible = c.stuck > 0;
        cab.position.copy(m.position);
        cab.position.y += 1.58;
        cab.position.z += 0.63;
      }
      sh.scale.x = 1.13 * m.scale.x;
      sh.scale.z = 2.09 * m.scale.z;
      sh.position.copy(m.position);
      sh.position.y = menu ? 0.044 : yy(q) + 0.04;
    });
    const a = cam.aspect,
      r = rider.root;
    shelf.visible = end;
    party.visible = menu;
    party.rotation.z = 0.024 * Math.sin(t * 2);
    const shake = low ? 0 : g.hit * 0.15 * Math.sin(t * 63);
    if (front) {
      cam.fov = 40;
      const dist = Math.max(7.87, 4.31 / a) + (end ? 0.79 : 0);
      cam.position.set(0.24, menu ? 2.17 : 2.21, dist);
      cam.lookAt(0, menu ? 1.88 : 1.97, 0);
      const walk = clamp(ending / 1.35);
      r.position.set(
        end ? -0.52 : 0,
        menu ? -0.02 : 0,
        end ? 1.25 - 1.61 * walk : 0,
      );
      r.rotation.set(
        0,
        menu
          ? -0.5 + 0.081 * Math.sin(t * 1.56)
          : PI * 0.88 - clamp((ending - 1.17) / 0.69) * 2.99,
        0.012 * Math.sin(3 * t),
      );
      shelf.position.set(0.0, 0.11, -2.38);
      if (end && ending > 1.15) {
        const f = clamp((ending - 1.15) / 2.1);
        if (g.page === 7) r.rotation.y += f * PI * 4;
        if (g.page === 6) r.position.x -= f * f * 5;
        if (g.page === 3) r.position.z += f * 1.32;
        if ([1, 2, 5, 8].includes(g.page))
          r.position.y += 0.46 * Math.abs(Math.sin(f * PI * 3));
        if ([0, 9].includes(g.page)) r.rotation.z -= 0.21 * f;
      }
    } else {
      cam.fov = 55 + Math.min(6, g.v * 0.084) + Math.min(g.rush * 5, 1) * 5;
      const follow = g.x * 0.77,
        high = g.y * 0.56 + (g.roof || 0) * 0.87;
      cam.position.set(
        follow + shake,
        4.84 + high + Math.max(0, 0.62 - a) * 3.9,
        Math.max(8.43, 4.86 / a) + g.y * 0.26,
      );
      cam.lookAt(
        follow * 0.91 + xx(s + 22) * 0.49,
        0.94 + high + yy(s + 11) * 0.56,
        -5.61,
      );
      cam.rotateZ(-g.turn * 0.047);
      if (g.prepare) {
        cam.position.z -= 1.41 * Math.sin(g.prepare * 4.61);
        cam.position.x += 0.91 * Math.sin(g.prepare * 4.61);
      }
      if (g.blink > 0) cam.fov += g.blink * 13;
      r.position.set(g.x, g.y + (g.roof || 0) + 0.03, 0);
      r.rotation.set(
        g.hit * 0.51,
        PI -
          g.turn * 0.48 +
          g.hit * 1.46 +
          (g.prepare ? 1.83 * Math.sin(g.prepare * 4.62) : 0),
        -g.turn * 0.119,
      );
    }
    cam.updateProjectionMatrix();
    shadow.position.set(r.position.x, front ? 0.05 : (g.roof || 0) + 0.14, 0);
    rider.pose(
      end
        ? {
            ...g,
            walking: ending < 1.28,
            rush: g.page === 6 && ending > 1.15 ? 4 : 0,
            prepare: 0,
            puppy: 0,
            hit: 0,
            turn: 0,
            s: ending * 0.86,
          }
        : g,
      t,
      front,
    );
    dog.visible = rope.visible = !front && g.puppy > 0;
    dog.position.set(
      g.x,
      (g.roof || 0) + 0.76 + 0.171 * Math.sin(20 * t),
      -3.21,
    );
    dog.rotation.y = PI;
    extras.forEach((p, i) => {
      p.visible = dog.visible && g.offer === 5 && g.rush > 0;
      p.position.copy(dog.position);
      p.position.x += (i ? 1 : -1) * 1.21;
      p.position.z -= 0.59;
      p.rotation.y = PI;
      p.scale.setScalar(1.6);
    });
    shoe.visible = !front && g.slipper > 0;
    shoe.position.set(
      g.x + 1.35,
      1 + 2 * Math.sin(g.slipper * 3.45),
      4 - g.slipper * 5,
    );
    shoe.rotation.x = t * 18;
    leaves.forEach((m, i) => {
      const f = g.debris[i + 1];
      m.visible = !!f && !front;
      if (f) {
        put(m, f.s, f.x, 0.51);
        m.rotation.x = t * 12;
      }
    });

    rope.position.set(g.x, 1 + (g.roof || 0), -2.06);
    bag.visible = !front && g.bag > 0;
    bag.position.set(
      g.x + 2.47 * Math.cos(t * 9),
      1.02,
      2.47 * Math.sin(t * 9),
    );
    bag.rotation.y = t * 10;
    leaf.visible = !front && !!g.debris.length;
    if (leaf.visible) {
      const q = g.debris[0];
      put(leaf, q.s, q.x, 0.49);
      leaf.rotation.x = t * 11;
    }
    streaks.visible = !front && g.rush > 0;
    if (streaks.visible) {
      if (!trail.length || trail[0].s !== s)
        trail.unshift({ s, x: g.x, y: g.y + (g.roof || 0) });
      if (trail.length > 35) trail.pop();
      ribbons.forEach((m, i) => {
        const attr = m.geometry.attributes.position;
        for (let j = 0; j <= 15; j++) {
          let z = 0.69 + j * 0.297,
            old = trail.find((q) => q.s < s - z / 0.62) || trail.at(-1);
          for (let k = 0; k < 2; k++)
            attr.setXYZ(
              j * 2 + k,
              old.x + (i - 3 + k) * (0.182 + j * 0.009),
              old.y + 0.16 + 0.06 * Math.cos(j * 0.6 + t * 12),
              z,
            );
        }
        attr.needsUpdate = true;
      });
    } else trail.length = 0;
    jets.visible = end && ending > 3.62;
    jets.position.set(-0.66, 0, -0.3);
    skid.visible = !front && (g.drift > 0.25 || g.rush > 0) && !low;
    if (skid.visible)
      skid.children.forEach((m, j) => {
        const f = (j * 0.2431 + t * 3.2) % 1;
        m.position.set(
          g.x + (j % 2 ? 1 : -1) * (0.601 + 0.794 * f) - g.turn * f,
          g.y +
            (g.roof || 0) +
            0.126 +
            Math.sin(f * PI) * (0.13 + 0.093 * (j % 7)),
          0.47 + 2.41 * f,
        );
        m.rotation.y = 0.47 * Math.sin(j * 0.44);
        m.scale.set(0.034, 0.036, 0.19 + g.drift * 0.075);
      });
    renderer.render(scene, cam);
  }
  return {
    draw,
    resize(w, h, low) {
      cam.aspect = w / h;
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, low ? 1 : 2, Math.sqrt(2100000 / (w * h))),
      );
      renderer.setSize(w, h, false);
    },
    renderer,
  };
}
