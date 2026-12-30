// 月份物品、赛道配置、实例化渲染和背包
const cyan = '#5af6fa',
  cream = '#fff7dd',
  coral = '#ff5269',
  dark = '#142e3ff2',
  lav = '#a881ff',
  pal = [gold, coral, cyan, pink, mint, lav, cream];
const choices = [
  [
    ['计划又泡汤', 3],
    ['减肥第一天', 2],
    ['新年早八', 1],
  ],
  [
    ['亲戚催婚', 5],
    ['红包赤字', 8],
    ['节后消息', 4],
  ],
  [
    ['开学焦虑', 6],
    ['加班电脑', 0],
    ['调休周一', 7],
  ],
  [
    ['月底账单', 8],
    ['冷空气', 9],
    ['春困咖啡', 10],
  ],
  [
    ['假日加班', 0],
    ['人挤人', 5],
    ['调休通知', 7],
  ],
  [
    ['期末试卷', 3],
    ['毕业焦虑', 6],
    ['通宵赶稿', 0],
  ],
  [
    ['空调电费', 8],
    ['冰饮刺客', 9],
    ['身材焦虑', 2],
  ],
  [
    ['减肥餐', 2],
    ['失眠怪兽', 6],
    ['前任消息', 4],
  ],
  [
    ['早八闹钟', 1],
    ['开学试卷', 3],
    ['开学周一', 7],
  ],
  [
    ['返工咖啡', 10],
    ['假期群聊', 4],
    ['无效社交', 5],
  ],
  [
    ['购物账单', 8],
    ['尾款闹钟', 1],
    ['寒潮来袭', 9],
  ],
  [
    ['年终总结', 0],
    ['遗憾小怪兽', 6],
    ['最后的周一', 7],
  ],
];
const skills = [
  '蓄力重砸',
  '延迟震波',
  '菜叶陷阱',
  '五连散射',
  '追踪消息',
  '笑脸分身',
  '怪兽扑击',
  '从天而降',
  '回旋账单',
  '冰冻爆破',
  '咖啡连发',
];
const zones = [
  '气球庆典街',
  '跨年演唱会',
  '冰雪迎新村',
  '烟花港口',
  '午夜钟楼',
  '霓虹舞池',
  '新年礼物街',
  '迎新大桥',
];
const zoneTips = [
  '气球助飞 · 滞空时自动追踪',
  '踩着音浪 · 落地前投掷翻倍',
  '冰面打滑 · 提前松手',
  '火箭加倍 · 追踪时间更长',
  '跟着钟摆 · 注意突然折返',
  '踩中亮格 · 双倍好运',
  '礼盒大道 · 每排都有惊喜',
  '迎新加速 · 道具来得更快',
];
const events = [
  '全城熄灯',
  '烟花失控',
  '全民蹦迪',
  '巨大化',
  '时间倒流',
  '好运红包雨',
  '分身捣乱',
  '狂欢速投',
];
const hints = [
  '跟着亮光瞄准',
  '腾空也能扔',
  '趁它跳舞快扔',
  '命中范围翻倍',
  '追逐倒放',
  '好运星翻倍',
  '认准写着 2026 的桶',
  '快速连投',
];
const pick = (a) => a[Math.floor(random() * a.length)],
  shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
const world = new T.Group();
scene.add(world);
scene.fog = new T.FogExp2('#6855ac', 0.016);
const cube = new T.BoxGeometry(),
  sph = new T.SphereGeometry(1, 8, 6),
  cyl = new T.CylinderGeometry(1, 1, 1, 12),
  cone = new T.ConeGeometry(1, 1, 8),
  ring = new T.TorusGeometry(1, 0.047, 6, 36);
const streams = [],
  obj = new T.Object3D(),
  colors3D = new Map();
function tint(f) {
  let value = colors3D.get(f);
  if (!value) {
    value = new T.Color(f);
    colors3D.set(f, value);
  }
  return value;
}
function batch(geo, num, lit = true) {
  let m = new T.InstancedMesh(
    geo,
    lit ? new T.MeshLambertMaterial() : new T.MeshBasicMaterial(),
    num,
  );
  m.frustumCulled = false;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.setColorAt(0, tint(milk));
  m.instanceColor.setUsage(T.DynamicDrawUsage);
  streams.push(m);
  world.add(m);
  return (x, y, z, w, h, d, f, rz = 0, rx = 0, ry = 0) => {
    const margin = w + d + (rx || ry || rz ? h : 0);
    if (abs(x - cx) > z * 0.9 + margin || y - h - 3.82 > z * 0.3 + margin) return;
    const i = m.count++;
    if (rx || ry || rz) {
      obj.position.set(x, y, -z);
      obj.scale.set(w, h, d);
      obj.rotation.set(rx, ry, rz);
      obj.updateMatrix();
      m.setMatrixAt(i, obj.matrix);
    } else {
      const a = m.instanceMatrix.array,
        k = i * 16;
      a[k] = w;
      a[k + 5] = h;
      a[k + 10] = d;
      a[k + 1] = a[k + 2] = a[k + 4] = a[k + 6] = a[k + 8] = a[k + 9] = 0;
      a[k + 12] = x;
      a[k + 13] = y;
      a[k + 14] = -z;
    }
    m.setColorAt(i, tint(f));
  };
}
let block = batch(cube, 1900),
  glow = batch(cube, 2600, false),
  ball3 = batch(sph, 800),
  bulb = batch(sph, 550, false),
  tube = batch(cyl, 260),
  tree = batch(cone, 320),
  hoop = batch(ring, 100, false);
let plates = new Map();
function banner(text, x, y, z, w, h, bgColor = dark, fg = cream) {
  let key = text + bgColor + fg;
  if (!plates.has(key)) {
    let a = document.createElement('canvas');
    a.width = 768;
    a.height = 192;
    c = a.getContext('2d');
    box(3, 3, 762, 186, 42, bgColor, 6);
    txt(text, 384, 100, 133, fg, 0, 721);
    let map = new T.CanvasTexture(a);
    map.colorSpace = T.SRGBColorSpace;
    let p = new T.Mesh(
      new T.PlaneGeometry(),
      new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.2 }),
    );
    plates.set(key, p);
    world.add(p);
    c = ui;
  }
  let p = plates.get(key);
  p.visible = true;
  p.position.set(x, y, -z);
  p.scale.set(w, h, 1);
}
const shape = new T.Shape();
for (let j = 0; j < 10; j++) {
  let a = (j * PI) / 5,
    r = j % 2 ? 0.255 : 0.53;
  shape[j ? 'lineTo' : 'moveTo'](r * sin(a), r * cos(a));
}
shape.closePath();
let star = batch(
  new T.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelThickness: 0.05,
    bevelSize: 0.034,
    bevelSegments: 2,
  }),
  40,
  false,
);
const icons = Array.from({ length: 11 }, (_, i) => {
  let a = document.createElement('canvas');
  a.width = a.height = 160;
  c = a.getContext('2d');
  item(i, 80, 80, 1.22, 0);
  let tx = new T.CanvasTexture(a);
  tx.colorSpace = T.SRGBColorSpace;
  return tx;
});
c = ui;
const pack = [];
for (let i = 0; i < 12; i++) {
  let g = new T.Group();
  satchel.add(g);
  pack.push(g);
  let j = i % 3;
  g.position.set((j - 1) * 0.207, 0.298, 0.166);
  g.rotation.z = (j - 1) * -0.22;
  g.scale.setScalar(0.58);
  let face = new T.Mesh(
    new T.PlaneGeometry(0.5, 0.47),
    new T.MeshBasicMaterial({ map: icons[i % 11], transparent: true, alphaTest: 0.1 }),
  );
  g.add(face);
  face.position.z = 0.17;
  g.userData.face = face;
}
let lift = 0,
  guard = 0,
  mode,
  t,
  elapsed,
  age,
  road,
  px,
  bx,
  cx,
  stage,
  route,
  weapons,
  evs,
  ev,
  phase,
  vel,
  charge,
  stick,
  keys,
  fly,
  hits,
  tries,
  stars,
  drops,
  boost,
  boostTime,
  feedback,
  ft,
  impact,
  ready,
  muted = false,
  ac,
  paused,
  clocks,
  holes,
  passed,
  jumps,
  fall,
  rocket,
  launchAt,
  combo,
  topCombo,
  styles,
  bendSeed,
  flare,
  manual,
  hs = 0;
const surface = $('#h');
try {
  hs = Number(localStorage.bridgeStar) || 0;
} catch {}
