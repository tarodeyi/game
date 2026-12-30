// 画布、灯光、垃圾桶、主角骨架和跑步动作
const $ = (s) => document.querySelector(s),
  T = THREE,
  { sin, cos, PI, abs, min, max, round } = Math,
  ink = '#1d3340',
  milk = '#fff6df',
  gold = '#ffcf62',
  mint = '#80e9ce';
function layer(s) {
  const a = $(s),
    ratio =
      s === '#b'
        ? 0.8125
        : Math.min(
            1.25,
            Math.max(0.875, (document.querySelector('main').clientWidth * devicePixelRatio) / 1280),
          );
  a.width = round(1280 * ratio);
  a.height = round(720 * ratio);
  const d = a.getContext('2d', { alpha: s !== '#b' });
  d.setTransform(a.width / 1280, 0, 0, a.height / 720, 0, 0);
  return d;
}
const bg = layer('#b'),
  ui = layer('#h');
let c = bg;
function box(x, y, w, h, r, f, l = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(f, l);
}
function paint(f, l) {
  c.fillStyle = f;
  c.fill();
  if (l) {
    c.strokeStyle = ink;
    c.lineWidth = l;
    c.stroke();
  }
}
function oval(x, y, w, h, f, l = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, 2 * PI);
  paint(f, l);
}
function txt(s, x, y, z, f = milk, l = 0, w = 390) {
  c.font = '1000 ' + z + 'px "Microsoft YaHei",sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (l) {
    c.strokeStyle = ink;
    c.lineWidth = l;
    c.strokeText(s, x, y, w);
  }
  c.fillStyle = f;
  c.fillText(s, x, y, w);
}
function line(x, y, u, v, f, z) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = f;
  c.lineWidth = z;
  c.lineCap = 'round';
  c.stroke();
}
const renderer = new T.WebGLRenderer({
    canvas: $('#g'),
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(53.13, 16 / 9, 0.1, 150);
renderer.setSize(960, 540, false);
scene.add(new T.HemisphereLight(0xfffaff, 0xffc1db, 1.65));
let sun = new T.DirectionalLight(0xfff0cc, 2.2);
sun.position.set(-4, 7, 4);
scene.add(sun);
const bin = new T.Group();
scene.add(bin);
bin.rotation.x = 0.31;
function mesh(geo, color, x, y, z) {
  let m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.39 }));
  m.position.set(x, y, z);
  bin.add(m);
  return m;
}
function ball(x, y, z, w, h, d, f) {
  let m = mesh(new T.SphereGeometry(1, 12, 8), f, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
mesh(new T.CylinderGeometry(78, 60, 129, 64), '#00b685', 0, 0, 0);
ball(0, 66, 0, 78, 3, 78, '#072b37');
let rim = mesh(new T.TorusGeometry(79, 8, 10, 52), '#23efab', 0, 67, 0);
rim.rotation.x = PI / 2;
let legs = [],
  brows = [];
for (let i of [-1, 1]) {
  ball(i * 77, 27, 0, 14, 19, 16, '#067763');
  ball(i * 23, 25, 70, 21, 23, 12, '#fffbea');
  ball(i * 19, 25, 81, 9, 13, 5, ink);
  ball(i * 19 - 3, 30, 86, 3, 4, 2, 'white');
  ball(i * 46, 7, 56, 10, 5, 5, '#ff7482');
  brows.push(ball(i * 25, 47, 79, 22, 5, 6, ink));
  legs.push([
    ball(i * 32, -76, 0, 7, 24, 8, ink),
    ball(i * 37, -95, 5, 24, 12, 17, '#ff493c'),
    ball(i * 37, -102, 5, 25, 5, 18, milk),
  ]);
}
ball(0, 0, 72, 12, 6, 4, ink);
ball(2, -3, 76, 6, 3, 1, '#ff6688');
let label = document.createElement('canvas');
label.width = 384;
label.height = 144;
c = label.getContext('2d');
box(4, 4, 376, 136, 30, gold, 8);
txt('2026', 192, 79, 128, ink);
let tag = mesh(new T.PlaneGeometry(91, 34), 'white', 0, -31, 69);
tag.material = new T.MeshBasicMaterial({ map: new T.CanvasTexture(label) });

function item(i, x, y, s, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  if (i === 0) {
    box(-54, -40, 108, 76, 10, '#7670ba', 5);
    box(-45, -32, 90, 57, 5, '#91edff', 3);
    box(-64, 30, 128, 14, 6, '#c5c3ff', 4);
    box(-12, 32, 24, 5, 2, ink);
  }
  if (i === 1) {
    for (let j of [-1, 1]) {
      line(j * 19, 25, j * 30, 44, ink, 8);
      oval(32 * j, -33, 21, 14, '#ff514f', 4);
    }
    oval(0, 0, 44, 44, '#ff534e', 4);
    oval(0, 0, 35, 35, milk, 3);
    line(0, -27, 0, -16, ink, 4);
  }
  if (i === 2) {
    for (let j = -2; j <= 2; j++)
      oval(j * 18, -21 + abs(j) * 4, 19, 21, j % 2 ? '#ff7851' : '#9bdd50', 4);
    box(-53, -10, 106, 53, [6, 6, 44, 44], '#fff4c0', 4);
    c.translate(0, 11);
  }
  if (i === 3 || i === 7 || i === 8) {
    box(-40, -47, 80, 94, 8, milk, 4);
    box(-40, -47, 80, 27, 6, '#ff504f', 3);
    txt(i === 3 ? '59 分' : i === 8 ? '账 单' : '星期一', 0, -32, 19);
    c.translate(0, 8);
  }
  if (i === 4) {
    box(-33, -51, 66, 102, 10, '#ff87b9', 5);
    box(-26, -36, 52, 72, 5, milk);
    txt('···', 0, -23, 20, ink);
    txt('♥', 0, 25, 15, 'red');
  }
  if (i === 5) {
    box(-54, -36, 108, 71, 22, gold, 5);
    txt('▼', -25, 37, 22, ink);
    txt('哈哈哈', 0, -22, 14, ink);
  }
  if (i === 6) {
    for (let j of [-1, 1]) oval(j * 34, -31, 12, 23, gold, 4);
    oval(0, 0, 52, 43, '#bc86ff', 5);
  }
  if (i === 9 || i === 10) {
    box(-37, -38, 74, 82, 14, i === 9 ? '#c4faff' : '#e78c51', 4);
    box(-42, -43, 84, 12, 5, milk, 4);
    txt(i === 9 ? '雪' : '咖', 0, 27, 17, ink);
  }
  for (let j of [-1, 1]) {
    oval(14 * j, -3, 5, 8, ink);
    oval(22 * j, 6, 5, 3, '#ff7778');
    line(j * 9, -11, j * 20, -15, ink, 3);
  }
  oval(0, 7, 6, 4, ink);
  c.restore();
}
function beep(freq) {
  if (muted) return;
  ac ??= new AudioContext();
  ac.resume();
  let o = ac.createOscillator(),
    v = ac.createGain();
  o.frequency.value = freq;
  o.frequency.exponentialRampToValueAtTime(freq * 1.7, ac.currentTime + 0.13);
  o.connect(v).connect(ac.destination);
  v.gain.value = 0.055;
  v.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
  o.start();
  o.stop(ac.currentTime + 0.19);
}
const hero = new T.Group(),
  limbs = [],
  red = '#ff303e',
  navy = '#1e4051',
  pink = '#ff5ca8',
  cl = (x, a, b) => max(a, min(b, x));
scene.add(hero);
cam.position.set(0, 3.82, 0);
cam.setViewOffset(1280, 720, 0, 148, 1280, 720);
function part(parent, x, y, z, w, h, d, color, geo = new T.SphereGeometry(1, 12, 8)) {
  let m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.64 }));
  parent.add(m);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  return m;
}
const body = new T.Group(),
  head = new T.Group(),
  satchel = new T.Group(),
  scarf = [];
hero.add(body);
body.add(head, satchel);
body.position.y = 0.86;
head.position.y = 1.03;
part(body, 0, 0.32, 0, 0.39, 0.565, 0.304, red);
part(body, 0, 0.014, 0, 0.455, 0.19, 0.344, red);
part(body, 0, 0.64, 0.052, 0.466, 0.194, 0.355, '#ed9031');
part(body, 0, 0.71, 0.08, 0.465, 0.112, 0.36, '#ffd164');
part(head, 0, -0.06, -0.042, 0.435, 0.438, 0.415, '#ffba89');
part(head, 0, 0.03, 0.078, 0.48, 0.446, 0.424, '#492c32');
for (let j = -2; j <= 2; j++)
  part(
    head,
    j * 0.155,
    -0.16 + 0.038 * abs(j),
    0.349 - 0.044 * abs(j),
    0.154,
    0.219,
    0.153,
    j % 2 ? '#4a3032' : '#563531',
  ).rotation.z = j * -0.16;
part(head, -0.045, 0.287, 0, 0.524, 0.365, 0.501, red).rotation.z = 0.16;
part(head, 0, 0.161, 0, 0.55, 0.107, 0.515, '#ffe5af');
part(head, -0.182, 0.616, 0.042, 0.15, 0.146, 0.15, '#fff1c0');
satchel.position.set(0, 0.238, 0.307);
part(satchel, 0, 0, 0, 0.4, 0.414, 0.245, '#713c2b');
part(satchel, 0, 0, 0.093, 0.37, 0.349, 0.22, '#b66a36');
part(satchel, 0, 0.111, 0.177, 0.368, 0.193, 0.157, '#df9149');
part(satchel, 0, 0.025, 0.334, 0.064, 0.078, 0.033, '#ffdd80');
for (let i of [-1, 1]) {
  part(head, i * 0.432, -0.084, 0, 0.086, 0.121, 0.097, '#ef9a65');
  let arm = new T.Group(),
    elbow = new T.Group(),
    leg = new T.Group(),
    knee = new T.Group(),
    boot = new T.Group();
  body.add(arm);
  hero.add(leg);
  arm.add(elbow);
  leg.add(knee);
  knee.add(boot);
  arm.position.set(i * 0.366, 0.528, 0);
  leg.position.set(i * 0.175, 0.86, 0);
  elbow.position.y = -0.328;
  knee.position.y = -0.371;
  boot.position.y = -0.354;
  part(arm, 0, -0.154, 0, 0.138, 0.236, 0.149, red);
  part(elbow, 0, -0.113, 0, 0.12, 0.204, 0.131, red);
  part(elbow, 0, -0.257, 0, 0.118, 0.069, 0.126, milk);
  part(elbow, 0, -0.36, 0, 0.112, 0.124, 0.126, '#663b2b');
  part(leg, 0, -0.163, 0, 0.145, 0.271, 0.147, '#274156');
  part(knee, 0, -0.154, 0, 0.112, 0.256, 0.118, '#273f52');
  part(knee, 0, -0.213, 0, 0.126, 0.056, 0.133, '#efc98d');
  part(boot, 0, 0.056, -0.046, 0.145, 0.156, 0.222, '#783c2c');
  part(boot, 0, -0.044, -0.06, 0.155, 0.071, 0.235, '#422c2c');
  limbs.push({ arm, leg, i, knee, elbow, boot });
}
let ribbon = body;
for (let j = 0; j < 6; j++) {
  let joint = new T.Group();
  ribbon.add(joint);
  joint.position.set(j ? 0 : -0.314, j ? 0 : 0.69, j ? 0.188 : 0.187);
  part(
    joint,
    0,
    0,
    0.092,
    0.204,
    0.052,
    0.218,
    j === 4 ? '#ffe693' : '#fca32d',
    new T.BoxGeometry(),
  );
  scarf.push(joint);
  ribbon = joint;
}
let gait = 0;
function poseRunner(running, jump) {
  const lift = cl(jump * 2.8, 0, 1),
    stride = running ? 1 : 0,
    s = sin(gait),
    bounce = running ? 0.041 * s * s - 0.024 : 0.012 * sin(t * 3);
  hero.position.set(px, jump + bounce, -7);
  hero.rotation.set(0, -vel * 0.26, running ? -0.11 * vel + 0.024 * s : 0);
  body.rotation.set(
    running ? -0.23 + 0.055 * cos(gait * 2) : -0.04,
    -0.176 * s * stride,
    -0.033 * s * stride,
  );
  head.rotation.set(0.086 + 0.04 * sin(gait * 2), 0.16 * s * stride, 0.045 * s);
  satchel.position.y = 0.232 + 0.042 * stride * sin(gait * 2 - 0.7);
  scarf.forEach((g, j) =>
    g.rotation.set(
      (j === 0 ? (running ? 0.04 : 1.04) : 0) + 0.149 * sin(t * 10 - j * 0.84) + 0.06 * lift,
      (j === 0 ? -0.76 : 0) + 0.095 * cos(t * 6 - j * 0.66),
      0,
    ),
  );
  for (let { arm, leg, i, knee, elbow, boot } of limbs) {
    const f = s * i * stride,
      back = max(0, -i * cos(gait)) * stride;
    const flex =
      (0.195 + 0.38 * (1 - abs(f)) + 0.91 * back) * (1 - lift) + lift * (i === 1 ? 1.16 : 1.48);
    leg.rotation.x = (f * 0.615 + 0.38 * flex) * (1 - lift) + lift * (i === 1 ? 1.29 : -0.09);
    knee.rotation.x = -flex;
    boot.rotation.x = -0.71 * (leg.rotation.x - flex) - 0.32 * back;
    arm.rotation.set(
      (-1.08 * f - 0.31) * stride - 0.19,
      (running ? 0.04 : 0) * i,
      i * (0.26 + 0.24 * back + 1.02 * lift),
    );
    elbow.rotation.x = running ? 1.15 + 0.22 * f - 0.78 * lift : 0.26;
    if (i === 1 && fly) {
      let q = cl((t - fly.start) / 0.39, 0, 1);
      arm.rotation.x = 2.53 - 2.8 * q * q;
      elbow.rotation.x = 0.21 + 0.82 * q;
    }
  }
}
