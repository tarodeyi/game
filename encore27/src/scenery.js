// 桥面材质、接触阴影、三套主题与场景布置
// The far plateau is a painted sky over a perspective bridge and a moving shoreline.
// Bake fine grain and the edge shading once. All moving boards use the same draw call.
const boards = batch(new T.PlaneGeometry(), 36, false);
{
  const sheet = document.createElement('canvas');
  sheet.width = 768;
  sheet.height = 192;
  const d = sheet.getContext('2d');
  d.fillStyle = '#f9f5ee';
  d.fillRect(0, 0, 768, 192);
  let val = 129;
  function rnd() {
    val = (val * 16807) % 2147483647;
    return val / 2147483647;
  }
  for (let i = 0; i < 3; i++) {
    let y = i * 64;
    d.fillStyle = ['#e9e5ed', '#faf4ea', '#efe7dc'][i];
    d.fillRect(0, y, 768, 64);
    d.fillStyle = '#fff9ef';
    d.fillRect(0, y + 2, 768, 1.8);
    d.fillStyle = '#aaa2a2';
    d.fillRect(0, y, 768, 1.9);
    for (let k = 0; k < 95; k++) {
      let x = rnd() * 800 - 56,
        v = y + 4 + 56 * rnd();
      d.fillStyle = rnd() < 0.6 ? '#80564816' : '#ffffff4a';
      d.beginPath();
      d.ellipse(x, v, 3 + 44 * rnd(), 0.4 + 0.75 * rnd(), rnd() * 0.04 - 0.02, 0, 2 * PI);
      d.fill();
    }
    for (let j of [58, 710]) {
      d.fillStyle = '#957965';
      d.beginPath();
      d.arc(j, y + 31, 2.6, 0, 2 * PI);
      d.fill();
    }
  }
  let g = d.createLinearGradient(0, 0, 768, 0);
  for (let [p, color] of [
    [0, '#40294583'],
    [0.18, '#4a32402a'],
    [0.46, '#f9f3da00'],
    [0.77, '#ffde9614'],
    [1, '#3623398c'],
  ])
    g.addColorStop(p, color);
  d.fillStyle = g;
  d.fillRect(0, 0, 768, 192);
  const tex = new T.CanvasTexture(sheet);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 2;
  streams.at(-1).material.map = tex;
}
const footShadows = [];
{
  let v = document.createElement('canvas');
  v.width = v.height = 96;
  let d = v.getContext('2d'),
    g = d.createRadialGradient(48, 48, 4, 48, 48, 47);
  g.addColorStop(0, '#22172ae8');
  g.addColorStop(0.54, '#251d36b5');
  g.addColorStop(1, '#1d162c00');
  d.fillStyle = g;
  d.fillRect(0, 0, 96, 96);
  const tex = new T.CanvasTexture(v);
  tex.colorSpace = T.SRGBColorSpace;
  for (let i = 0; i < 2; i++) {
    let m = new T.Mesh(
      new T.PlaneGeometry(),
      new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    );
    m.rotation.x = -PI / 2;
    scene.add(m);
    footShadows.push(m);
  }
}
function contactShadows(active, pre, crossing) {
  const gap = holes.includes(Math.floor((age - 1.12) / 0.69));
  for (let j = 0; j < 2; j++) {
    const s = footShadows[j],
      subject = j ? bin : hero;
    s.visible = j ? bin.visible : active || pre || mode === 'win' || (crossing && !gap);
    if (!s.visible) continue;
    let h = max(0, subject.position.y - (j ? 1.8 : 0)),
      width = (j ? 3.74 : 1.86) + h * 0.4;
    s.position.set(subject.position.x, 0.073, subject.position.z);
    s.scale.set(width, width * 0.68, 1);
    s.material.opacity = 0.78 / (1 + h * 0.76);
  }
}

const seasons = [
  {
    name: '落霞海港',
    water: '#79586e',
    haze: '#ffd0a1',
    timber: '#976149',
    deck: '#ae7963',
    rail: '#7c4238',
    leaf: '#56846b',
    flower: '#ff9d84',
    metal: '#5b3940',
    light: '#ffe6a8',
    flag: '#c34837',
    sun: '#ffddad',
    night: '#352d59',
  },
  {
    name: '极光雪湖',
    water: '#152c50',
    haze: '#96bcdc',
    timber: '#40627d',
    deck: '#6e8ea5',
    rail: '#30506a',
    leaf: '#185761',
    flower: '#c5f9f2',
    metal: '#273d58',
    light: '#ffdb96',
    flag: '#197e85',
    sun: '#faeddb',
    night: '#113751',
  },
  {
    name: '月夜钟城',
    water: '#132f43',
    haze: '#79a2af',
    timber: '#596575',
    deck: '#6d7282',
    rail: '#513e43',
    leaf: '#22665d',
    flower: '#ffd693',
    metal: '#263e48',
    light: '#ffda80',
    flag: '#106e69',
    sun: '#ffe7bc',
    night: '#16263e',
  },
];
let theme = -1,
  env,
  bag = [],
  lastSky = -2;
const mural = new Image();
mural.onload = () => {
  lastSky = -2;
  stillKey = '';
};
mural.src = 'skies.png';
function newTheme() {
  if (!bag.length) {
    bag = [0, 1, 2];
    for (let j = 2; j > 0; j--) {
      let i = Math.floor(Math.random() * (j + 1));
      [bag[j], bag[i]] = [bag[i], bag[j]];
    }
    let prev = theme;
    try {
      prev = Number(sessionStorage.lastFete ?? prev);
    } catch {}
    if (prev === bag[2]) [bag[2], bag[0]] = [bag[0], bag[2]];
  }
  theme = bag.pop();
  env = seasons[theme];
  try {
    sessionStorage.lastFete = theme;
  } catch {}
  lastSky = -2;
  scene.fog.color.set(env.haze);
  scene.fog.density = 0.014;
  sun.position.set(theme === 0 ? 5 : -5, 7, 3);
  sun.color.set(env.sun);
}
const backdrop = document.createElement('canvas');
backdrop.width = 1344;
backdrop.height = 720;
let cachedTheme = -1;
function sky(zone) {
  if (t >= lastSky && t - lastSky < (tier < 2 ? 0.061 : 0.041)) return;
  lastSky = t;
  if (cachedTheme !== theme && mural.naturalWidth) {
    cachedTheme = theme;
    c = backdrop.getContext('2d', { alpha: false });
    let h = mural.naturalHeight / 3,
      w = mural.naturalWidth;
    c.drawImage(mural, 0, theme * h + 5, w, h - 15, 0, 0, 1344, 403);
    c.drawImage(mural, 0, (theme + 1) * h - 11, w, 5, 0, 402, 1344, 325);
    let wash = c.createLinearGradient(0, 315, 0, 535);
    wash.addColorStop(0, env.water + '00');
    wash.addColorStop(0.42, env.water + 'bd');
    wash.addColorStop(1, env.water);
    box(0, 315, 1344, 405, 0, wash);
    for (let j = 0; j < 335; j++) {
      let y = 350 + ((j * 71) % 371),
        x = (j * 419) % 1344;
      line(x, y, x + 3 + (j % 22), y, env.light + '39', 0.6 + (j % 2));
    }
  }
  c = bg;
  if (cachedTheme === theme) c.drawImage(backdrop, -32 - cx * 4 + sin(road * 0.009) * 6, 0);
  else box(0, 0, 1280, 720, 0, env.haze);
  for (let j = 0; j < 64; j++) {
    let u = (j * 481 + sin(j + t) * 9) % 1280,
      v = 356 + ((j * 47) % 347);
    line(u, v, u + 8 + 6 * sin(t * 1.7 + j), v, env.light + '70', 1.4);
  }
  if (mode === 'bridge' || mode === 'win') {
    c.save();
    c.globalAlpha = mode === 'win' ? 1 : smooth(age / 0.75);
    box(0, 0, 1280, 720, 0, theme === 0 ? '#341d4e70' : '#11203842');
    c.restore();
  }
  if (mode === 'ready' || mode === 'play' || mode === 'draft') {
    for (let i = 0; i < 29; i++) {
      let r = t * (theme === 1 ? 22 : 13) + i * 151;
      oval(
        (i * 249 + 15 * sin(t + i) + 1280) % 1280,
        theme === 1 ? r % 604 : 520 - (r % 515),
        1.2 + (i % 3),
        1.9,
        theme === 1 ? '#efffffbc' : '#ffe5a397',
      );
    }
  }
  c = ui;
}
function lamp(x, z, k) {
  const m = env.metal,
    y = 2.52 + 0.14 * sin(k);
  tube(x, y * 0.48, z, 0.075, y, 0.075, m);
  tube(x, 0.32, z, 0.16, 0.62, 0.16, m);
  tube(x, y - 0.25, z, 0.29, 0.1, 0.29, m);
  if (theme === 2) {
    ball3(x, y + 0.15, z, 0.36, 0.48, 0.36, '#bd4a32');
    bulb(x, y + 0.15, z, 0.37, 0.34, 0.37, env.light);
    tube(x, y + 0.68, z, 0.12, 0.14, 0.12, m);
  } else {
    bulb(x, y + 0.12, z, 0.246, 0.37, 0.246, env.light);
    tree(x, y + 0.61, z, 0.4, 0.36, 0.4, m);
    bulb(x, y + 0.81, z, 0.063, 0.093, 0.063, gold);
  }
}
function sprig(x, z, id) {
  let snow = theme === 1;
  ball3(x, 0.29, z, 0.71, 0.53, 1.61, snow ? '#b6d3da' : env.leaf);
  for (let j = 0; j < 5; j++) {
    let u = x + 0.38 * sin(j * 29 + id),
      v = z + j * 0.5 - 1,
      h = 0.7 + 0.13 * sin(j * 21 + id);
    ball3(
      u,
      h - 0.21,
      v,
      0.24,
      0.35,
      0.29,
      snow ? milk : j % 2 ? '#4c8064' : env.leaf,
      0.35 * sin(j),
    );
    if (!snow) bulb(u, h + 0.097, v, 0.088, 0.092, 0.11, j % 2 ? env.flower : cream);
  }
}
function bay() {
  if (theme !== 0) return;
  for (let j = 0; j < 5; j++) {
    let z = 24 + 9 * j,
      x = (j % 2 ? 1 : -1) * (15 + j * 4) - cx * 0.08,
      sea = 3.82 - z * (0.201 + 0.009 * (j % 3)) + 0.052 * sin(t + j);
    ball3(x, sea, z, 1.6, 0.36, 0.76, env.rail);
    tube(x, sea + 1.32, z, 0.052, 2.9, 0.05, env.metal);
    tree(x + 0.49, sea + 1.61, z, 0.85, 2.43, 0.075, cream, 0.16);
  }
}
function platform(zone) {
  let k = ((road % 3) + 3) % 3,
    base = Math.floor(road / 3);
  for (let j = 0; j < 29; j++) {
    let z = 4 + j * 3 - k,
      x = bend(z),
      id = 100002 + j - base;
    let wood = zone === 2 ? '#6d94a9' : env.deck;
    block(x, -0.28, z, 11.84, 0.54, 3.04, wood);
    boards(x, 0.002, z, 11.76, 3.012, 1, wood, 0, -PI / 2);
    for (let a of [-1, 1]) {
      let edge = x + a * 5.81,
        u = edge + a * 0.25;
      block(edge, 0.13, z, 0.48, 0.35, 3.08, env.timber);
      glow(edge - a * 0.24, 0.045, z, 0.045, 0.039, 3.06, env.light);
      block(u, 1.07, z, 0.15, 0.14, 3.08, theme === 1 ? cream : env.rail);
      block(u, 0.56, z, 0.085, 0.084, 3.08, env.rail);
      block(u, 0.67, z, 0.25, 1.36, 0.25, env.rail);
      bulb(u, 1.38, z, 0.147, 0.14, 0.147, env.light);
      glow(x + a * 1.57, 0.018, z, 0.036, 0.016, 0.88, env.light);
      if (j > 14) continue;
      if (id % 4 === 0) lamp(u, z, id);
      if (id % 3 === 1 && j < 7) sprig(u + a * 0.42, z, id);
      if (zone === 5) glow(x + a * 2.82, 0.02, z, 5.43, 0.03, 0.07, id % 2 ? env.light : mint);
      if (id % 4 === 2) {
        let xx = u + a * 2.12;
        if (theme === 1 || zone === 2) {
          for (let h = 0; h < 3; h++) {
            tree(xx, 1.26 + h, z, 1.55 - h * 0.31, 2.51, 1.55 - h * 0.31, env.leaf);
            tree(xx, 1.57 + h, z, 1.37 - h * 0.3, 2.18, 1.37 - h * 0.3, '#d7ebef');
          }
        } else if (theme === 2 || zone === 4) {
          block(xx, 0.63, z, 1.82, 3.1, 2.16, env.timber);
          tree(xx, 3.23, z, 1.69, 2.32, 1.76, env.night);
          glow(xx, 1.49, z - 1.11, 0.52, 0.73, 0.066, env.light);
          bulb(xx, 4.39, z, 0.11, 0.14, 0.11, gold);
        } else {
          ball3(xx, 0.16, z, 1.67, 0.88, 1.78, env.leaf);
          for (let h = 0; h < 4; h++)
            tree(xx + h * 0.39, 0.79 + h * 0.45, z, 0.52, 2.76, 0.5, env.leaf);
        }
      }
      if (zone === 0 && id % 5 === 1)
        for (let l = 0; l < 2; l++) {
          let y = 3.3 + sin(t + id + l) * 0.32 + l * 0.74,
            xx = u + a * (0.72 + l * 0.62);
          glow(xx, y / 2, z, 0.016, y, 0.016, milk);
          ball3(xx, y, z, 0.48, 0.63, 0.48, l ? env.light : coral);
        }
      if (zone === 6 && id % 3 === 2) gift(u + a * 0.32, 0.34, z, 0.86, env.flag);
      if (zone === 3 && id % 4 === 3) {
        tube(u, 1.74, z, 0.23, 1.38, 0.23, env.flag);
        tree(u, 2.74, z, 0.35, 0.68, 0.35, gold);
      }
      if ((zone === 1 || zone === 5) && id % 3 === 1) {
        for (let h = 0; h < 3; h++) {
          let height = 1.85 + 0.89 * sin(t * 3 + id + h);
          block(u + a * 0.52, height * 0.5, z + h * 0.48, 0.34, height, 0.32, env.flag);
          glow(u + a * 0.52, height, z + h * 0.48, 0.36, 0.16, 0.36, env.light);
        }
      }
      if (zone === 7 && id % 6 === 2) {
        block(u, 3.3, z, 0.41, 6.6, 0.46, env.flag);
        glow(u, 3.68, z - 0.25, 0.095, 5.8, 0.07, env.light);
      }
    }
  }
  let z = 42 - (((road % 17) + 17) % 17),
    x = bend(z);
  for (let a of [-1, 1]) {
    let u = x + a * 5.88;
    tube(u, 3.04, z, 0.1, 6.08, 0.1, env.metal);
    bulb(u, 6.21, z, 0.2, 0.22, 0.2, env.light);
    for (let j = 0; j < 6; j++) {
      let v = 5.98 - 0.58 * sin(j * 0.43);
      glow(u - a * (j + 0.47), v, z, 0.99, 0.034, 0.035, env.metal, 0.18 * a * cos(j * 0.43));
      tree(
        u - a * (j + 0.47),
        v - 0.33,
        z,
        0.31,
        0.66,
        0.095,
        [env.flag, cream, '#eca248'][j % 3],
        PI,
      );
    }
  }
  banner(
    [
      '迎春游行',
      '新年乐会',
      '迎新雪村',
      '花火之港',
      '午夜钟楼',
      '星光舞会',
      '礼物驿站',
      '新年大桥',
    ][zone],
    x,
    5.45,
    z,
    5.64,
    1.34,
    env.flag,
    cream,
  );
}
