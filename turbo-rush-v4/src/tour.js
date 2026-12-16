// All lateral dimensions are in metres, in the road's local coordinate system.
export const tracks = Array.from({ length: 8 }, (_, i) => (i - 3.5) * 3.9);
export const nearest = (x) =>
  Math.max(0, Math.min(7, Math.round(x / 3.9 + 3.5)));
export const themes = [
  // name, sky, horizon, ground, road, curb, event, four obstacle families
  [
    "晴空海湾",
    0x199fff,
    0xa8efff,
    0x25cbd8,
    0x475675,
    0xff5535,
    "巨浪过境",
    "椰果 螃蟹 冲浪板 海浪",
  ],
  [
    "落日峡谷",
    0xb14474,
    0xffcb74,
    0xe99b53,
    0x744b50,
    0xff8336,
    "沙尘暴",
    "滚石 风滚草 木箱 旋风",
  ],
  [
    "冰川松岭",
    0x376dcd,
    0xd6f6ff,
    0xcdeaff,
    0x506993,
    0x22bcfb,
    "雪崩",
    "雪球 雪橇 冰锥 冰面",
  ],
  [
    "霓虹都心",
    0x110b44,
    0x823990,
    0x1d1541,
    0x342d5c,
    0xf939ae,
    "连环追尾",
    "出租车 公交车 水马 路口车流",
  ],
  [
    "熔岩火山",
    0x44123e,
    0xff9256,
    0xff5923,
    0x453440,
    0xff792b,
    "火山喷发",
    "火球 熔岩石 岩柱 喷发口",
  ],
  [
    "原始丛林",
    0x16a9cf,
    0xc4f7c8,
    0x2d9863,
    0x5b6153,
    0x91dc4b,
    "兽群迁徙",
    "倒木 野猪 藤蔓 泥潭",
  ],
  [
    "机械工厂",
    0x375182,
    0xf6c998,
    0x434556,
    0x424e66,
    0xffbd21,
    "机械失控",
    "齿轮 集装箱 液压门 传送带",
  ],
  [
    "天空之城",
    0x417ee8,
    0xb2faff,
    0xe1f4ff,
    0x5872a5,
    0xffab36,
    "强风带",
    "风轮 浮台 云箱 气流",
  ],
  [
    "幽灵古堡",
    0x211552,
    0xaa82c7,
    0x352e55,
    0x453c65,
    0xb384ff,
    "幽灵夜行",
    "墓碑 幽灵车 南瓜 幽灵",
  ],
  [
    "糖果世界",
    0xff79ba,
    0xffefd6,
    0x995347,
    0x995d82,
    0x56e5db,
    "糖果雨",
    "甜甜圈 巨糖 威化饼 果冻",
  ],
  [
    "太空基地",
    0x040727,
    0x424384,
    0x141937,
    0x303f64,
    0x22e3fc,
    "陨石雨",
    "陨石 漂浮舱 激光门 低重力区",
  ],
  [
    "恐龙世界",
    0x1688af,
    0xffe28d,
    0x7baf47,
    0x776352,
    0xffbd38,
    "霸王龙追击",
    "恐龙蛋 小恐龙 枯木 巨足",
  ],
];
export const courses = themes.map((a) => a[0]);
export const styles = [
  "全能",
  "极速",
  "防守",
  "漂移",
  "激进",
  "飞跃",
  "氮气",
  "收集",
  "干扰",
  "稳健",
];
export const grid = [
  3, 4, 2, 5, 1, 6, 0, 7, 3, 4, 2, 5, 1, 6, 0, 7, 3, 4, 2, 5,
];
export const startS = (i) =>
  i === 0 ? 0 : i < 8 ? 7 + (i % 3) * 2 : i < 16 ? -9 + (i % 3) * 1.5 : -18;
const random = (n) => Math.floor(Math.random() * n);
const rules = [
  ["roll", "slide", "break", "push"],
  ["roll", "slide", "break", "push"],
  ["roll", "slide", "drop", "ice"],
  ["solid", "slide", "break", "slide"],
  ["roll", "drop", "solid", "vent"],
  ["solid", "slide", "swing", "mud"],
  ["roll", "slide", "press", "belt"],
  ["swing", "slide", "break", "wind"],
  ["solid", "slide", "break", "ghost"],
  ["roll", "slide", "break", "bounce"],
  ["roll", "slide", "press", "gravity"],
  ["roll", "slide", "break", "stomp"],
];
export function hazard(theme, type, lane, s) {
  const action = rules[theme][type];
  return {
    theme,
    type,
    lane,
    s,
    kind: "block",
    name: themes[theme][7].split(" ")[type],
    action,
    phase: Math.random() * 6.283,
    broken: false,
    light: action === "break" || (type === 0 && [0, 2, 9, 11].includes(theme)),
  };
}
export function pose(e, time, out = {}) {
  const u = time * 2.2 + e.phase,
    a = e.action,
    wave = Math.sin(u);
  let x = tracks[e.lane],
    y = 0,
    solid = true,
    roll = 0;
  if (a === "slide" || a === "push") x += wave * (e.travel ?? 1.65);
  if (a === "swing") x += wave * (e.travel ?? 1.9);
  if (a === "roll") roll = time * 4;
  if (a === "drop" || a === "press" || a === "stomp")
    y = 4.8 * Math.max(0, wave);
  if (a === "ghost" || a === "vent") solid = wave > -0.25;
  out.x = x;
  out.y = y;
  out.solid = solid;
  out.roll = roll;
  return out;
}
// Test the swept footprint during one physics tick, including the nose and tail.
export function contact(r, e, at) {
  if (
    e.broken ||
    !at.solid ||
    r.s + 1.69 < e.s - e.d ||
    r.prevS - 1.69 > e.s + e.d
  )
    return false;
  const dx =
    at.x -
    Math.min(Math.max(at.x, Math.min(r.x, r.prevX)), Math.max(r.x, r.prevX));
  return (
    Math.abs(dx) <= 1.04 + e.w && r.lift < at.y + e.h && r.lift + 1.38 > at.y
  );
}
// Reserve a two-lane corridor, moving it at most one lane per row.
// Dynamic hazards stay one extra lane away. The last 180 m always stay clear.
export function layout(theme) {
  const rows = [],
    ramps = [{ lane: 3, s: 85 }];
  let gap = 4,
    k = 0;
  const row = (s, n, fly = false) => {
    const prev = gap;
    gap = Math.max(0, Math.min(6, gap + random(3) - 1));
    const open = [gap, gap + 1, prev, prev + 1];
    const lanes = tracks.map((_, i) => i).filter((i) => !open.includes(i));
    const blocks = [];
    while (lanes.length && blocks.length < n) {
      const l = lanes.splice(random(lanes.length), 1)[0];
      const type = s < 300 ? 0 : k++ % 4;
      const e = hazard(theme, type, l, s);
      if (
        ["slide", "push", "swing"].includes(e.action) &&
        open.some((i) => Math.abs(i - l) <= 1)
      ) {
        lanes.push(l);
        const far = lanes.findIndex((i) =>
          open.every((j) => Math.abs(j - i) > 1),
        );
        if (far < 0) break;
        e.lane = lanes.splice(far, 1)[0];
      }
      blocks.push(e);
    }
    if (fly && blocks.length) {
      const l = blocks[0].lane;
      ramps.push({ lane: l, s: s - 19 });
      blocks[0] = hazard(theme, 0, l, s);
    }
    rows.push({ s, gap, blocks });
  };
  rows.push({ s: 103, gap: 4, blocks: [hazard(theme, 0, 3, 103)] });
  for (let i = 0; i < 7; i++) {
    const s = 264 + i * 300 + random(14);
    row(s, i < 2 ? 2 : 3 + (i % 2), i === 6);
    if (i >= 3 && i < 6) row(s + 76, 3);
    if (i < 6) row(s + 154, i < 2 ? 2 : 4, i % 2 === 0);
  }
  for (const { blocks, gap } of rows) {
    for (const e of blocks) {
      // Keep adjacent moving silhouettes apart and inside the outside rails.
      if (blocks.some((b) => b !== e && Math.abs(b.lane - e.lane) === 1))
        e.travel = 0.38;
      else if (
        e.lane === 0 ||
        e.lane === 7 ||
        e.lane === gap - 1 ||
        e.lane === gap + 2
      )
        e.travel = 1.05;
    }
  }
  return { rows, ramps };
}
export function prize(rank, count) {
  if (rank === 1) return 160;
  return Math.round(110 - (86 * (rank - 2)) / Math.max(1, count - 2));
}
