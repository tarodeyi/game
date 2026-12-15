// Pure 60 Hz arena simulation. IDs 0–7 match the supplied art edition.
export const heroes = [
  [
    "钢铁侠",
    "IRON MAN",
    "脉冲齐射",
    "高速连发，技能锁定多名敌人。",
    0,
    115,
    6.6,
    21,
    0.26,
    7.6,
    "#ea3425",
    "#ffbe3b",
    "#63faff",
  ],
  [
    "蜘蛛侠",
    "SPIDER-MAN",
    "蛛网禁锢",
    "蛛网缠住整群怪物，减速并定身。",
    0,
    102,
    7.7,
    34,
    0.35,
    6.7,
    "#e62a39",
    "#154bb7",
    "#eafaff",
  ],
  [
    "雷神",
    "THOR",
    "落雷风暴",
    "普攻连锁附近目标，落雷轰击全场。",
    0,
    145,
    6,
    42,
    0.51,
    6.3,
    "#465d88",
    "#ffca49",
    "#70d8ff",
  ],
  [
    "绿巨人",
    "HULK",
    "震地猛击",
    "近身范围重击，震退怪物并回血。",
    30,
    198,
    5.9,
    80,
    0.65,
    3.55,
    "#68c741",
    "#6b3888",
    "#a5ff45",
  ],
  [
    "美国队长",
    "CAPTAIN AMERICA",
    "守护力场",
    "飞盾来回弹射，展开护盾反击。",
    75,
    158,
    6.5,
    36,
    0.42,
    6.6,
    "#2964bb",
    "#f3f6fc",
    "#6dbdff",
  ],
  [
    "幻视",
    "VISION",
    "密度转移",
    "贯穿光线，短暂无敌并提升移速。",
    125,
    127,
    6.9,
    53,
    0.46,
    8.4,
    "#af3246",
    "#ffc33f",
    "#fff378",
  ],
  [
    "绯红女巫",
    "SCARLET WITCH",
    "混沌漩涡",
    "爆裂魔法，将敌群拉到一起。",
    200,
    111,
    6.5,
    39,
    0.38,
    7.3,
    "#b01846",
    "#78234e",
    "#ff5087",
  ],
  [
    "黑寡妇",
    "BLACK WIDOW",
    "电弧追击",
    "双重电击，短时间内攻速翻倍。",
    300,
    120,
    7.4,
    20,
    0.29,
    6.7,
    "#242838",
    "#f03c30",
    "#71eaff",
  ],
  [
    "黑豹",
    "BLACK PANTHER",
    "振能爆发",
    "敏捷近战，闪避后释放能量冲击。",
    420,
    148,
    8.2,
    52,
    0.33,
    3.85,
    "#29233f",
    "#9974f6",
    "#d692ff",
  ],
  [
    "鹰眼",
    "HAWKEYE",
    "星雨降临",
    "精准穿透，标记范围内持续降下星雨。",
    560,
    110,
    7,
    70,
    0.5,
    9,
    "#483661",
    "#ab81db",
    "#ffc85c",
  ],
].map(
  (
    [name, en, skill, desc, need, hp, speed, power, rate, range, a, b, c],
    id,
  ) => ({
    name,
    en,
    skill,
    desc,
    need,
    hp,
    speed,
    power,
    rate,
    range,
    a,
    b,
    c,
    id,
  }),
);
export const maps = [
  [
    "庆典市集",
    0x72d559,
    0xffdd97,
    0xeead52,
    0xf24d42,
    0x0aad83,
    0x228a57,
    0x61c0fa,
  ],
  [
    "极光雪镇",
    0xd9efff,
    0x97d0ed,
    0x70a3d2,
    0x665cf3,
    0xdf4d70,
    0x1c88a7,
    0x8bd5fd,
  ],
  [
    "暮光遗迹",
    0x8471c8,
    0xffbf95,
    0xcf715e,
    0x99355b,
    0x4051ba,
    0xff6295,
    0x8d6ed8,
  ],
];
export const modes = ["怪潮突围", "无尽入侵", "限时狂潮"];
export const powers = [
  ["超频", "普攻间隔缩短 15%", "↯", 4],
  ["强击", "全队伤害提升 25%", "✦", 6],
  ["分裂", "普攻额外锁定 1 个目标，近战伤害 +31%", "✧", 3],
  ["星环", "增加 1 颗环绕攻击的星核", "◎", 4],
  ["急救", "全队恢复 38% 生命，复起倒下英雄", "+", 99],
  ["吸引", "拾取半径增加 1.5 米", "⊙", 3],
  ["轻盈", "移速 +12%，闪避冷却缩短", "»", 3],
  ["聚能", "技能冷却缩短 15%", "◇", 4],
  ["连爆", "击倒怪物时爆炸概率增加 30%", "✹", 2],
  ["复苏", "每击倒 5 只怪物回复 6 生命", "♥", 3],
  ["冰霜", "普攻命中减速 35%", "❄", 1],
  ["巨人", "全队生命上限 +25%，补满新增生命", "▲", 3],
];
export const species = [
  ["角魔", 112, 2.15, 11, 0.48, 0x8740d3, 0xff4e87],
  ["软泥怪", 68, 3.36, 7, 0.39, 0x70db36, 0xe4ff55],
  ["魔眼", 138, 1.95, 10, 0.5, 0x2f97ea, 0x5df6ff],
  ["冲撞兽", 234, 2.22, 17, 0.64, 0xef5328, 0xffac32],
  ["石甲怪", 390, 1.65, 21, 0.76, 0x394f72, 0xfcb732],
  ["裂隙领主", 3080, 1.85, 28, 1.25, 0x522783, 0xff3c72],
];
export const tents = [
  [-6.9, 6.7],
  [6.9, 6.7],
  [-7.5, -6],
  [7.5, -6],
  [-13, 1.3],
  [13, 1.3],
  [-2, -13],
  [3, 13],
  [-16, -16],
  [16, 16],
  [16, -16],
  [-16, 16],
  [-25, -6],
  [25, 6],
  [6, -25],
  [-6, 25],
  [-24, 17],
  [24, -17],
  [-15, -25],
  [15, 25],
];
export const wells = [
  { x: 0, z: -21, type: 0, name: "北庭 · 充能", color: "#ae72ff" },
  { x: 21, z: 0, type: 1, name: "东港 · 狂热", color: "#ff9029" },
  { x: 0, z: 21, type: 2, name: "南园 · 恢复", color: "#42ee8a" },
  { x: -21, z: 0, type: 3, name: "西塔 · 护盾", color: "#53ddff" },
];
export const limit = 30,
  dt = 1 / 60,
  TAU = 2 * Math.PI,
  clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  dst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const fresh = () => ({
  rep: 0,
  team: [0, 1, 2],
  best: [0, 0, 0],
  muted: false,
  won: 0,
  stage: 0,
  mode: 0,
});
export const current = (g) => g.team[g.index],
  hero = (g) => heroes[current(g).id];
export function game(profile, seed = Date.now()) {
  let g = {
    profile,
    mode: profile.mode,
    stage: profile.stage,
    rand: () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    p: { x: 0, z: 0, dir: 0, walk: 0, moving: false },
    team: profile.team.map((id) => ({
      id,
      max: heroes[id].hp,
      hp: heroes[id].hp,
      down: 0,
      cool: 0,
    })),
    index: 0,
    wave: 0,
    num: 0,
    remaining: 0,
    total: 0,
    next: 0,
    gap: 0,
    time: 0,
    kills: 0,
    rep: 0,
    level: 1,
    xp: 0,
    need: 7,
    charge: 0,
    wells: wells.map((w) => ({ ...w, cd: 0 })),
    power: 0,
    holding: false,
    smash: 0,
    focus: 0,
    stop: 0,
    swing: 0,
    rhythm: 0,
    chain: 0,
    chainTime: 0,
    breaks: 0,
    maxChain: 0,
    perfects: 0,
    wind: 0,
    strike: 0,
    monsters: [],
    shots: [],
    fx: [],
    loot: [],
    hits: [],
    boosts: powers.map(() => 0),
    attack: 0,
    aim: 0,
    inv: 0,
    guard: 0,
    haste: 0,
    swap: 0,
    dash: 0,
    dodge: 0,
    dx: 0,
    dz: 1,
    slide: 0,
    burst: 0,
    rain: 0,
    storm: 0,
    recoil: 0,
    choice: null,
    result: null,
    streak: 0,
    maxStreak: 0,
    combo: 0,
    shock: 0,
    comboCD: 0,
    joins: 0,
    notice: "",
    note: 0,
    sounds: [],
  };
  wave(g);
  return g;
}
function say(g, t, s = "") {
  g.notice = t;
  g.note = 1.65;
  if (s) g.sounds.push(s);
}
function fx(g, type, p, c, r = 1, t = 0.32, target = null) {
  if (g.fx.length >= 120) g.fx.shift();
  g.fx.push({
    type,
    x: p.x,
    z: p.z,
    c,
    r,
    t,
    life: t,
    to: target ? { x: target.x, z: target.z } : null,
  });
}
function bound(p, r = 0.48, steer = false) {
  for (let [x, z] of tents) {
    const dx = p.x - x,
      dz = p.z - z;
    const a = 1.46 + r - Math.abs(dx),
      b = 0.84 + r - Math.abs(dz);
    if (a > 0 && b > 0) {
      if (a < b) {
        p.x += Math.sign(dx || 1) * a;
        if (steer) p.z += Math.sign(dz || 1) * 0.095;
      } else {
        p.z += Math.sign(dz || 1) * b;
        if (steer) p.x += Math.sign(dx || 1) * 0.095;
      }
    }
  }
  p.x = clamp(p.x, -limit, limit);
  p.z = clamp(p.z, -limit, limit);
}
function spawn(g, type, elite = false, angle, rad) {
  const [, base, v, d, r] = species[type],
    boss = type === 5;
  const hp = Math.ceil(
    base *
      (1 + 0.105 * (g.wave - 1)) *
      (elite ? 3.2 : 1) *
      (g.mode === 2 ? 0.78 : 1),
  );
  const b = {
    id: g.num++,
    type,
    elite,
    boss,
    x: 0,
    z: 0,
    r: r * (elite ? 1.3 : 1),
    hp,
    max: hp,
    trail: hp,
    kick: 0,
    weak: 0,
    poise: 0,
    armor: boss ? 12 : elite ? 7 : type === 4 ? 4 : type === 3 ? 3 : 0,
    v: v * (1 + Math.min(0.55, g.wave * 0.021)),
    d: Math.round(d * (1 + g.wave * 0.035)),
    dir: 0,
    cd: 0.6 + g.rand(),
    warning: 0,
    run: 0,
    slow: 0,
    flash: 0,
    stun: 0,
    born: 0.33,
    orb: 0,
    clock: g.rand() * 5,
    special: 0,
  };
  for (let n = 0; n < 15; n++) {
    const a = n ? g.rand() * TAU : (angle ?? g.rand() * TAU),
      d = rad ?? (boss ? 7.2 : 6.4 + g.rand() * 3.7);
    b.x = g.p.x + Math.sin(a) * d;
    b.z = g.p.z + Math.cos(a) * d;
    bound(b, b.r, true);
    if (dst(g.p, b) > Math.min(5, d - 0.2)) break;
  }
  g.monsters.push(b);
  if (boss) g.boss = b;
  fx(g, "ring", b, "#e35fff", b.r * 1.7, 0.43);
}
function wave(g) {
  g.wave++;
  g.gap = 0;
  g.next = 0.75;
  const boss = g.wave % 8 === 0;
  g.total = g.remaining = boss ? 13 : Math.min(40, 10 + g.wave * 3);
  if (g.mode === 2) g.total = g.remaining += 7;
  say(
    g,
    boss
      ? "裂隙领主降临"
      : "第 " +
          g.wave +
          " 波 · " +
          (g.wave % 3 === 0 ? "精英入侵" : "怪潮来袭"),
    boss ? "alarm" : "wave",
  );
  if (boss) {
    spawn(g, 5);
    g.remaining--;
  }
  if (g.wave % 3 === 0 && !boss) {
    spawn(g, 4, true);
    g.remaining--;
  }
  for (let i = 0; i < Math.min(g.wave + 6, 10); i++) {
    spawn(
      g,
      // Introduce one armored target immediately so a single blast leaves a follow-up.
      g.wave <= 2 && i === 2
        ? 4
        : g.wave === 1
          ? i % 2
          : Math.floor(g.rand() * Math.min(5, g.wave + 1)),
      false,
      g.wave === 1 ? 2.15 + (i * TAU) / 7 : undefined,
      g.wave === 1 ? 4.65 + i * 0.21 : undefined,
    );
    g.remaining--;
  }
}
function addRep(g, n) {
  const p = g.profile,
    prev = p.rep;
  p.rep += n;
  g.rep += n;
  g.dirty = true;
  for (const h of heroes)
    if (h.need > prev && h.need <= p.rep) {
      say(g, h.name + " 已解锁！", "win");
      g.newHero = h.name;
    }
}
function end(g, win, title) {
  if (g.result) return;
  g.result = { win, title };
  g.choice = null;
  if (win && g.mode === 0) {
    g.profile.won++;
    addRep(g, 35);
  }
  g.profile.best[g.mode] = Math.max(g.profile.best[g.mode], g.kills);
  g.sounds.push(win ? "win" : "alarm");
  g.dirty = true;
}
function heal(g, pct, revive = false) {
  for (const a of g.team)
    if (!a.down || revive) {
      a.down = 0;
      a.hp = Math.min(a.max, a.hp + a.max * pct);
    }
}
function level(g) {
  if (g.choice || g.result || g.xp < g.need) return;
  g.xp -= g.need;
  g.need = Math.min(38, g.need + 4);
  g.level++;
  const options = g.boosts
    .map((v, i) => i)
    .filter(
      (i) =>
        g.boosts[i] < powers[i][3] &&
        (i !== 4 || g.team.some((a) => a.hp < a.max * 0.85)),
    );
  if (options.length < 3) {
    g.charge = 100;
    heal(g, 0.25);
    return;
  }
  const choices = [];
  for (let i = 0; i < 3; i++) {
    let j = Math.floor(g.rand() * options.length);
    if (!i && g.team.some((a) => a.down) && options.includes(4))
      j = options.indexOf(4);
    choices.push(options.splice(j, 1)[0]);
  }
  g.choice = choices;
  g.sounds.push("level");
}
export function upgrade(g, id) {
  if (!g.choice?.includes(id)) return;
  g.choice = null;
  g.boosts[id]++;
  if (id === 4) heal(g, 0.38, true);
  if (id === 11)
    for (const a of g.team) {
      a.max += heroes[a.id].hp * 0.25;
      if (!a.down) a.hp += heroes[a.id].hp * 0.25;
    }
  g.inv = Math.max(g.inv, 0.7);
  say(g, powers[id][0] + "  +1", "swap");
}
export function swap(g, i) {
  if (
    g.result ||
    g.choice ||
    g.swap ||
    g.index === i ||
    !g.team[i] ||
    g.team[i].down
  )
    return;
  g.holding = false;
  g.power = 0;
  g.rhythm = 0;
  g.wind = 0;
  g.index = i;
  g.swap = 1.35;
  g.attack = 0;
  g.inv = Math.max(g.inv, 0.36);
  fx(g, "ring", g.p, hero(g).c, 2.4);
  say(g, hero(g).name + " 出战", "swap");
}
function hurt(g, n, enemy) {
  if (g.inv || g.guard || g.result) return;
  const a = current(g);
  a.hp = Math.max(0, a.hp - n);
  g.inv = 0.56;
  g.shock = 0.2;
  fx(g, "text", g.p, "#ff605d", "−" + n, 0.64);
  g.sounds.push("ouch");
  if (!a.hp) {
    a.down = 24;
    const i = g.team.findIndex((b) => b.hp > 0);
    if (i < 0) {
      end(g, false, "全队倒下");
      return;
    }
    g.swap = 0;
    swap(g, i);
    g.inv = 2.2;
    say(g, heroes[a.id].name + " 休整中 · 自动换人");
  }
}
function hit(g, b, n, knock = 0, h = hero(g)) {
  if (b.hp <= 0 || g.result) return;
  g.hits = g.hits.filter((e) => e.id !== h.id && g.time - e.t < 6);
  g.hits.push({ id: h.id, t: g.time });
  if (g.hits.length === 3 && !g.comboCD) {
    g.comboCD = 13;
    g.joins++;
    g.burst = 1.2;
    g.guard = Math.max(1.6, g.guard);
    say(g, "三人集结 · 联盟合击！", "ult");
  }
  g.chainTime = 1.65;
  g.maxChain = Math.max(++g.chain, g.maxChain);
  const crit = g.rand() < 0.105;
  const heavy = n >= 105 || crit || g.crushing;
  if (b.armor && !b.weak) {
    b.poise += g.crushing ? 5 : heavy ? 2 : 1;
    if (b.poise >= b.armor) {
      b.poise = 0;
      b.weak = 2.6;
      b.warning = 0;
      b.run = 0;
      b.stun = 1.25;
      b.cd = 1.6;
      g.breaks++;
      fx(g, "label", b, "#72faff", "破防", 0.76);
      fx(g, "pop", b, "#74ffff", 1.5, 0.4);
      g.sounds.push("break");
      g.stop = Math.max(g.stop, 0.062);
    }
  }
  const dmg = Math.round(
    n *
      (1 + g.boosts[1] * 0.25) *
      (1 + (g.hits.length - 1) * 0.1) *
      (crit ? 1.65 : 1) *
      (b.weak ? 1.55 : 1),
  );
  b.hp -= dmg;
  b.flash = heavy ? 0.145 : 0.092;
  b.kick = heavy ? 0.22 : 0.13;
  if (heavy) {
    g.shock = Math.max(g.shock, g.crushing ? 0.29 : 0.14);
    if (g.crushing || b.hp <= 0)
      g.stop = Math.max(g.stop, g.crushing ? 0.052 : 0.024);
  }
  g.sounds.push(heavy ? "impact" : "tap");
  fx(
    g,
    "spark",
    b,
    crit ? "#ffb327" : h.c,
    heavy ? 1.65 : 1,
    heavy ? 0.24 : 0.16,
  );
  if (!knock && heavy && !b.warning && !b.run) knock = 0.19;
  g.charge = Math.min(100, g.charge + (b.boss ? 1.15 : 0.64));
  if (knock && !b.boss) {
    let d = dst(g.p, b) || 1;
    b.x += ((b.x - g.p.x) / d) * knock;
    b.z += ((b.z - g.p.z) / d) * knock;
    bound(b, b.r);
  }
  if (g.boosts[10]) b.slow = 1.5;
  fx(
    g,
    "text",
    b,
    crit ? "#ffdb38" : heavy ? "#ffda8a" : "white",
    crit ? "暴击 " + dmg : dmg,
    heavy ? 0.65 : 0.5,
  );
  g.fx.at(-1).drift = ((g.chain % 3) - 1) * 0.72;
  if (b.hp > 0) return;
  g.kills++;
  g.streak++;
  g.combo = 2.4;
  g.maxStreak = Math.max(g.streak, g.maxStreak);
  g.sounds.push("kill");
  fx(g, "pop", b, hero(g).c, b.boss ? 3 : 1, 0.39);
  addRep(g, b.boss ? 18 : b.elite ? 5 : 1);
  g.charge = Math.min(100, g.charge + (b.elite ? 12 : 2.35));
  g.loot.push({ x: b.x, z: b.z, v: b.boss ? 12 : b.elite ? 6 : 1, id: b.id });
  if (b.elite || g.kills % 16 === 0)
    g.loot.push({ x: b.x + 0.4, z: b.z, v: -1, id: b.id });
  if (g.boosts[9] && g.kills % 5 === 0)
    current(g).hp = Math.min(current(g).max, current(g).hp + 6 * g.boosts[9]);
  if (b.boss) g.boss = null;
  if (g.rand() < 0.3 * g.boosts[8]) {
    fx(g, "ring", b, "#ff8c24", 2.8);
    for (const o of g.monsters)
      if (o.hp > 0 && dst(o, b) < 2.8) hit(g, o, 37, 0, h);
  }
}
const targets = (g) =>
  g.monsters
    .filter((b) => b.hp > 0 && b.born < 0.17)
    .sort((a, b) => dst(a, g.p) - dst(b, g.p));
function area(
  g,
  center,
  rad,
  dmg,
  color,
  knock = 0,
  stun = 0,
  owner = hero(g),
) {
  fx(g, "ring", center, color, rad, 0.4);
  for (const b of [...g.monsters])
    if (b.hp > 0 && dst(center, b) < rad + b.r) {
      hit(g, b, dmg, knock, owner);
      if (stun) b.stun = Math.max(b.stun, stun * (b.boss ? 0.25 : 1));
    }
}
function zap(g, p, b, dmg, color, owner = hero(g)) {
  fx(g, "ray", p, color, 0.09, 0.16, b);
  hit(g, b, dmg, 0, owner);
}
// Every third attack has its own signature. Projectiles already in flight keep their owner.
function finisher(g, a, list) {
  const b = list[0],
    p = g.p,
    c = a.c,
    n = a.power * (1 + 0.18 * g.boosts[2]);
  g.swing = 2;
  g.strike = 0.24;
  g.sounds.push("swish");
  const slash = (s, r) => fx(g, "arc", s, c, r, 0.27, p);
  switch (a.id) {
    case 0: // Converging pulse burst
      for (let i = -1; i <= 1; i++) {
        const o = list[(i + 1) % Math.min(3, list.length)];
        zap(
          g,
          {
            x: p.x + i * 0.66 * Math.cos(p.dir),
            z: p.z - i * 0.66 * Math.sin(p.dir),
          },
          o,
          n * 0.94,
          c,
        );
      }
      break;
    case 1:
      for (const o of list.slice(0, 4)) {
        fx(g, "ray", b, c, 0.05, 0.37, o);
        o.slow = 1.5;
      }
      area(g, b, 2.65, n * 1.7, c, 0, 0.56);
      break;
    case 2:
      fx(g, "bolt", b, c, 1, 0.3);
      area(g, b, 3.3, n * 1.83, c, 0.35);
      break;
    case 3:
      slash(p, 4.4);
      area(g, p, 4.4, n * 1.67, c, 0.95, 0.42);
      break;
    case 4:
      for (const o of list.slice(0, 4)) {
        zap(g, p, o, n * 1.44, c);
        fx(g, "ring", o, c, 1.42);
      }
      g.guard = Math.max(g.guard, 0.36);
      break;
    case 5:
    case 9: {
      const lines = a.id === 9 ? [-0.37, 0, 0.37] : [0];
      for (const offset of lines) {
        const x = Math.sin(p.dir + offset),
          z = Math.cos(p.dir + offset);
        fx(g, "ray", p, c, a.id === 9 ? 0.19 : 0.46, 0.26, {
          x: p.x + x * 11,
          z: p.z + z * 11,
        });
        for (const o of list) {
          const rx = o.x - p.x,
            rz = o.z - p.z;
          if (
            rx * x + rz * z >= 0 &&
            Math.abs(rx * z - rz * x) < o.r + (a.id === 9 ? 0.38 : 1.16)
          )
            hit(g, o, n * (a.id === 5 ? 2.45 : 1.55), 0.16);
        }
      }
      break;
    }
    case 6:
      area(g, b, 3.7, n * 1.66, c, -0.64, 0.3);
      fx(g, "ring", b, c, 2, 0.26);
      break;
    case 7:
      for (const o of list.slice(0, 3)) {
        zap(g, p, o, n * 2.23, c);
        o.stun = Math.max(o.stun, 0.29);
      }
      break;
    case 8:
      slash(p, 4.3);
      area(g, p, 4.3, n * 1.84, c, 0.45);
      break;
  }
}
function smash(g) {
  const a = hero(g),
    p = g.p,
    full = g.power >= 0.62 || g.focus > 0;
  g.holding = false;
  g.power = 0;
  const r = full ? 6.45 : 4.25;
  const first = targets(g).find((b) => dst(p, b) < r + b.r);
  if (!first) {
    say(g, "靠近怪物再重击");
    return;
  }
  g.focus = 0;
  g.smash = full ? 4.4 : 2.25;
  p.dir = Math.atan2(first.x - p.x, first.z - p.z);
  g.crushing = full;
  g.swing = 2;
  g.recoil = 0.23;
  g.strike = 0.31;
  g.aim = 0.26;
  const c = full ? "#ffc32b" : a.c;
  fx(g, "arc", p, c, r, 0.32, first);
  area(g, p, r, full ? 184 : 79, c, full ? 1.2 : 0.38, full ? 0.78 : 0.26);
  g.inv = Math.max(g.inv, full ? 0.42 : 0.18);
  g.sounds.push("swish");
  g.crushing = false;
}
function basic(g) {
  const a = hero(g),
    p = g.p,
    id = a.id;
  const list = targets(g).filter((b) => dst(p, b) < a.range + b.r);
  if (!list.length) return;
  g.attack = a.rate * Math.pow(0.85, g.boosts[0]) * (g.haste ? 0.52 : 1);
  g.recoil = 0.16;
  g.aim = 0.25;
  p.dir = Math.atan2(list[0].x - p.x, list[0].z - p.z);
  g.rhythm = g.wind ? (g.rhythm + 1) % 3 : 1;
  g.wind = 1.65;
  g.swing = g.rhythm === 1 ? 1 : -1;
  if (!g.rhythm) {
    finisher(g, a, list);
    return;
  }
  g.sounds.push("fire");
  const count = 1 + g.boosts[2] + (id === 7 ? 1 : 0);
  if (id === 3 || id === 8) {
    area(
      g,
      p,
      a.range,
      a.power * (1 + g.boosts[2] * 0.31),
      a.c,
      id === 3 ? 0.48 : 0.19,
    );
    return;
  }
  for (let i = 0; i < count; i++) {
    let b = list[i % list.length];
    if (b.hp <= 0) continue;
    const n = a.power * (i === 0 || id === 7 ? 1 : 0.63);
    if (id === 0 || id === 1 || id === 6 || id === 7)
      g.shots.push({
        x: p.x,
        z: p.z,
        target: b,
        v: 28,
        dmg: n,
        color: a.c,
        kind: id,
        ttl: 0.6,
      });
    else {
      zap(g, p, b, n, a.c);
      if (id === 2 || id === 4) {
        let from = b,
          done = [b];
        for (let j = 0; j < (id === 4 ? 2 : 1); j++) {
          const to = list.find(
            (o) => o.hp > 0 && dst(from, o) < 3.8 && !done.includes(o),
          );
          if (to) {
            zap(g, from, to, n * 0.64, a.c);
            from = to;
            done.push(to);
          }
        }
      } else {
        const dx = b.x - p.x,
          dz = b.z - p.z,
          d = Math.hypot(dx, dz) || 1;
        for (const o of list)
          if (
            o !== b &&
            Math.abs(dx * (o.z - p.z) - dz * (o.x - p.x)) < d * 0.85 &&
            dx * (o.x - p.x) + dz * (o.z - p.z) > 0
          )
            zap(g, p, o, n * 0.8, a.c);
      }
    }
  }
}
export function action(g, k, input = {}) {
  if (!g || g.choice || g.result) return;
  const a = current(g),
    h = hero(g),
    p = g.p,
    id = h.id;
  if (k === "press" && !g.smash && !g.holding) {
    g.holding = true;
    g.power = 0;
    if (g.focus) smash(g);
    else g.sounds.push("windup");
    return;
  }
  if (k === "release" && g.holding) {
    smash(g);
    return;
  }
  if (k === "dash" && !g.dodge) {
    const danger =
      g.monsters.some((b) => {
        if (b.hp <= 0 || b.stun || b.warning <= 0 || b.warning > 0.34)
          return false;
        if (!b.dashing) return dst(p, b) < b.radius;
        const x = p.x - b.x,
          z = p.z - b.z,
          along = x * b.ux + z * b.uz;
        return (
          along >= 0 && along <= 7.4 && Math.abs(x * b.uz - z * b.ux) < 1.35
        );
      }) ||
      g.shots.some(
        (s) =>
          s.enemy &&
          dst(s, p) < 1.65 &&
          s.vx * (p.x - s.x) + s.vz * (p.z - s.z) > 0,
      );
    if (danger) {
      g.perfects++;
      g.smash = 0;
      g.focus = 3;
      g.charge = Math.min(100, g.charge + 12);
      say(g, "完美闪避 · 重击瞬发！", "break");
      fx(g, "ring", p, "#ffdf57", 4.4, 0.45);
    }
    const x = input.x || 0,
      z = input.z || 0,
      d = Math.hypot(x, z);
    g.dx = d ? x / d : Math.sin(p.dir);
    g.dz = d ? z / d : Math.cos(p.dir);
    g.dash = 0.2;
    g.dodge = 2.4 - g.boosts[6] * 0.25;
    g.inv = Math.max(0.4, g.inv);
    fx(g, "ring", p, h.c, 1.8);
    g.sounds.push("swap");
  } else if (k === "skill" && !a.cool) {
    if (
      [0, 2].includes(id) &&
      !targets(g).some((b) => dst(p, b) < (id === 0 ? 10 : 8.5))
    ) {
      say(g, "靠近怪物再放技能");
      return;
    }
    a.cool = 6.2 * Math.pow(0.85, g.boosts[7]);
    say(g, h.skill, "blast");
    if (id === 0) {
      const group = targets(g)
        .filter((b) => dst(p, b) < 10)
        .slice(0, 8);
      for (const b of group) zap(g, p, b, 174, h.c);
      if (group.length === 1) hit(g, group[0], 155);
    } else if (id === 1) area(g, p, 7.5, 135, h.c, 0, 3);
    else if (id === 2) {
      for (const b of targets(g))
        if (dst(b, p) < 8.5) zap(g, { x: b.x + 0.6, z: b.z - 5 }, b, 208, h.c);
    } else if (id === 3) {
      area(g, p, 6, 255, h.c, 2, 1);
      heal(g, 0.08);
    } else if (id === 4) {
      g.guard = 3.2;
      area(g, p, 6.4, 145, h.c, 1.2);
    } else if (id === 5) {
      g.guard = 2.8;
      g.haste = 3.3;
      area(g, p, 4, 125, h.c);
    } else if (id === 6) {
      const spot = targets(g)[0] || p,
        center = { x: spot.x, z: spot.z };
      for (const b of g.monsters)
        if (dst(center, b) < 8 && !b.boss) {
          b.x = (b.x + center.x * 2) / 3;
          b.z = (b.z + center.z * 2) / 3;
          bound(b, b.r);
        }
      area(g, center, 5, 182, h.c, 0, 1);
    } else if (id === 7) {
      g.haste = 4;
      area(g, p, 5.8, 94, h.c, 0, 1);
    } else if (id === 8) {
      g.guard = 1.2;
      area(g, p, 6.8, 221, h.c, 1.6);
    } else {
      g.rain = 3.6;
      g.storm = 0;
    }
    fx(g, "ring", p, h.c, 2.8);
  } else if (k === "ult" && g.charge >= 100) {
    g.guard = 2.2;
    g.charge = 0;
    g.shock = 0.26;
    g.nova = 2.05;
    g.tickNova = 0;
    say(g, "终极技 · 星核爆发", "ult");
  }
}
function ai(g, b) {
  const p = g.p;
  for (const k of [
    "flash",
    "kick",
    "weak",
    "stun",
    "slow",
    "born",
    "orb",
    "cd",
  ])
    b[k] = Math.max(0, b[k] - dt);
  b.trail = Math.max(b.hp, b.trail - b.max * dt * (b.flash ? 0.09 : 0.8));
  if (b.stun || b.born) return;
  if (!b.boss && dst(p, b) > 20) {
    const a = g.rand() * TAU;
    b.x = p.x + 10 * Math.sin(a);
    b.z = p.z + 10 * Math.cos(a);
    bound(b, b.r);
    if (dst(p, b) < 5) {
      b.x = p.x - Math.sign(p.x || 1) * 9;
      b.z = p.z;
      bound(b, b.r);
    }
    b.born = 0.43;
    b.run = b.warning = 0;
    b.check = null;
    fx(g, "ring", b, "#cb52ff", 1.65, 0.44);
    return;
  }
  b.clock += dt;
  const d = dst(b, p) || 0.001,
    ux = (p.x - b.x) / d,
    uz = (p.z - b.z) / d;
  let v = b.v * (b.slow ? 0.65 : 1);
  if (b.warning > 0) {
    b.warning -= dt;
    if (b.warning <= 0) {
      if (b.dashing) b.run = 0.49;
      else {
        fx(g, "ring", b, "#ff4832", b.radius);
        if (d < b.radius) hurt(g, b.d, b);
        if (b.elite)
          for (let j = 0; j < 6; j++)
            orb(g, b, Math.sin((TAU * j) / 6), Math.cos((TAU * j) / 6));
        if (b.boss && b.hp < b.max * 0.7) {
          for (let i = 0; i < 9; i++)
            orb(g, b, Math.cos((TAU * i) / 9), Math.sin((TAU * i) / 9));
        }
      }
      b.cd = b.boss ? 1.8 : b.elite ? 1.35 : 1.15;
    }
    return;
  }
  if (b.run > 0) {
    b.run -= dt;
    b.x += b.ux * dt * 15;
    b.z += b.uz * dt * 15;
    if (d < 1.5) hurt(g, b.d, b);
  } else {
    b.dir = Math.atan2(ux, uz);
    if (b.type === 2) {
      if (d < 5.75 && !b.cd) {
        orb(g, b, ux, uz);
        if (g.wave >= 5 && b.special++ % 2 === 0) {
          for (const offset of [-0.39, 0.39])
            orb(g, b, Math.sin(b.dir + offset), Math.cos(b.dir + offset));
          fx(g, "ring", b, "#ff4687", 1.35, 0.27);
        }
        b.cd = 2.65;
      }
      if (d < Math.min(4.6, hero(g).range - 0.4)) v = 0;
    } else if (
      !b.cd &&
      ((b.type === 3 && d < 6.6) || (b.boss && d < 7) || d < 1.25 + b.r)
    ) {
      b.dashing = b.type === 3 || (b.boss && b.special++ % 3 === 1);
      b.radius = b.boss ? 4.65 : b.elite ? 3.1 : 1.55 + b.r;
      b.ux = ux;
      b.uz = uz;
      b.warning = b.boss ? 1.18 : b.type === 3 ? 0.79 : 0.49;
      return;
    }
    if (d > b.r + 0.49) {
      let mx = ux,
        mz = uz;
      for (const [cx, cz] of tents) {
        const dx = b.x - cx,
          dz = b.z - cz,
          wx = 1.46 + b.r,
          wz = 0.84 + b.r;
        if (Math.abs(dx) > wx + 0.12 || Math.abs(dz) > wz + 0.12) continue;
        if (
          Math.abs(dx) >= wx - 0.03 &&
          dx * ux < 0 &&
          Math.abs(dz) < wz + 0.08
        ) {
          mx = 0;
          mz = Math.sign(dz + 0.08 * uz || 1);
        } else if (
          Math.abs(dz) >= wz - 0.03 &&
          dz * uz < 0 &&
          Math.abs(dx) < wx + 0.08
        ) {
          mz = 0;
          mx = Math.sign(dx + 0.08 * ux || 1);
        }
      }
      b.x += mx * v * dt;
      b.z += mz * v * dt;
      if (!b.check) b.check = { x: b.x, z: b.z, t: g.time };
      if (g.time - b.check.t > 3) {
        if (dst(b, b.check) < 0.9 && d > 6) {
          const angle = g.rand() * TAU;
          b.x = p.x + 6 * Math.sin(angle);
          b.z = p.z + 6 * Math.cos(angle);
          b.born = 0.5;
          fx(g, "ring", b, "#cb52ff", 1.5);
        }
        b.check = null;
      }
    }
    if (d < b.r + 0.64 && b.type === 2) hurt(g, b.d, b);
  }
  bound(b, b.r, true);
}
function orb(g, b, x, z) {
  g.shots.push({
    enemy: true,
    x: b.x,
    z: b.z,
    vx: x * 4.8,
    vz: z * 4.8,
    color: "#ff4687",
    dmg: b.d * 0.72,
    ttl: 3,
  });
}
function shots(g) {
  for (const s of g.shots) {
    s.ttl -= dt;
    if (s.enemy) {
      s.x += s.vx * dt;
      s.z += s.vz * dt;
      if (dst(g.p, s) < 0.74) {
        hurt(g, Math.ceil(s.dmg));
        s.ttl = 0;
      }
    } else {
      let b = s.target;
      if (b.hp <= 0) b = s.target = targets(g).find((a) => dst(a, s) < 4);
      if (!b) {
        s.ttl = 0;
        continue;
      }
      let d = dst(b, s) || 0.01;
      if (d < s.v * dt + b.r * 0.65) {
        s.ttl = 0;
        hit(g, b, s.dmg, 0, heroes[s.kind]);
        if (s.kind === 1) b.slow = 0.82;
        if (s.kind === 6)
          area(g, b, 1.9, s.dmg * 0.4, s.color, 0, 0, heroes[s.kind]);
      } else {
        s.x += ((b.x - s.x) * s.v * dt) / d;
        s.z += ((b.z - s.z) * s.v * dt) / d;
      }
    }
  }
  g.shots = g.shots.filter((s) => s.ttl > 0);
}
export function step(g, input = {}) {
  if (g.choice || g.result) return;
  g.time += dt;
  for (const k of [
    "swap",
    "dash",
    "dodge",
    "inv",
    "attack",
    "guard",
    "aim",
    "combo",
    "comboCD",
    "haste",
    "recoil",
    "burst",
    "note",
    "shock",
    "storm",
    "rain",
    "nova",
    "tickNova",
    "wind",
    "strike",
    "chainTime",
    "smash",
    "focus",
  ])
    g[k] = Math.max(0, (g[k] || 0) - dt);
  if (!g.chainTime) g.chain = 0;
  if (!g.combo) g.streak = 0;
  if (g.holding) {
    g.power += dt;
    if (g.power >= 0.62) smash(g);
  }
  for (const w of g.wells) {
    w.cd = Math.max(0, w.cd - dt);
    if (w.cd || dst(g.p, w) > 2.05) continue;
    w.cd = 24;
    if (w.type === 0) g.charge = Math.min(100, g.charge + 55);
    if (w.type === 1) g.haste = Math.max(g.haste, 8);
    if (w.type === 2) heal(g, 0.42, true);
    if (w.type === 3) g.guard = Math.max(g.guard, 6);
    fx(g, "ring", w, w.color, 4.6, 0.52);
    say(g, w.name + [" +55%", " 8 秒", " +42%", " 6 秒"][w.type], "level");
  }
  for (const a of g.team) {
    if (a.down && (a.down = Math.max(0, a.down - dt)) === 0)
      a.hp = a.max * 0.45;
    a.cool = Math.max(0, a.cool - dt);
  }
  for (const f of g.fx) f.t -= dt;
  g.fx = g.fx.filter((f) => f.t > 0);
  const p = g.p,
    h = hero(g),
    x = input.x || 0,
    z = input.z || 0,
    m = Math.hypot(x, z),
    speed = h.speed * (1 + 0.12 * g.boosts[6]) * (g.haste ? 1.28 : 1);
  p.moving = m > 0.04 || g.dash > 0;
  if (g.dash) {
    p.x += g.dx * 21 * dt;
    p.z += g.dz * 21 * dt;
    if (h.id === 8 && g.dash < dt) area(g, p, 3.7, 105, h.c);
  } else if (m > 0.04) {
    if (!g.aim) p.dir = Math.atan2(x, z);
    p.x += ((speed * x) / Math.max(1, m)) * dt;
    p.z += ((speed * z) / Math.max(1, m)) * dt;
  }
  if (p.moving) p.walk += dt * 14;
  bound(p);
  if (g.mode === 2 && g.time >= 90) {
    end(g, true, "坚持了 90 秒");
    return;
  }
  if (!g.attack && g.strike < 0.14) basic(g);
  if (g.burst && g.burst < 0.81 && !g.hitBurst) {
    g.hitBurst = true;
    area(g, p, 10.8, 360, "#ffde46", 1.8, 1);
    g.shock = 0.3;
  }
  if (!g.burst) g.hitBurst = false;
  if (g.nova && !g.tickNova) {
    g.tickNova = 0.43;
    area(g, p, 8, 118, h.c, 0.28, 0.34);
  }
  if (g.rain && !g.storm) {
    g.storm = 0.36;
    for (const b of targets(g).slice(0, 6))
      zap(g, { x: b.x, z: b.z - 4 }, b, 45, heroes[9].c, heroes[9]);
  }
  for (const b of g.monsters)
    if (b.hp > 0) {
      ai(g, b);
      for (let i = 0; i < g.boosts[3] && !b.orb; i++) {
        const a = g.time * 3.3 + (i * TAU) / g.boosts[3];
        if (
          Math.hypot(
            b.x - p.x - 2.45 * Math.sin(a),
            b.z - p.z - 2.45 * Math.cos(a),
          ) <
          b.r + 0.66
        ) {
          hit(g, b, 58);
          b.orb = 0.37;
        }
      }
    }
  if (g.result) return;
  for (let i = 0; i < g.monsters.length; i++) {
    const a = g.monsters[i];
    for (let j = i + 1; j < g.monsters.length; j++) {
      const b = g.monsters[j],
        d = dst(a, b) || 0.01,
        push = (a.r + b.r + 0.08 - d) * 0.34;
      if (push > 0) {
        const x = ((b.x - a.x) * push) / d,
          z = ((b.z - a.z) * push) / d;
        if (!a.warning) {
          a.x -= x;
          a.z -= z;
        }
        if (!b.warning) {
          b.x += x;
          b.z += z;
        }
      }
    }
  }
  shots(g);
  g.monsters = g.monsters.filter((b) => b.hp > 0);
  for (const l of g.loot) {
    const d = dst(p, l) || 0.01;
    if (d < 0.87) {
      if (l.v > 0) g.xp += l.v;
      else {
        heal(g, 0.21);
        fx(g, "text", p, "#7eff8d", "+21%", 0.72);
      }
      l.gone = true;
    } else if (
      d < 3.35 + 1.5 * g.boosts[5] ||
      (!g.monsters.length && !g.remaining)
    ) {
      const k = Math.min(1, (dt * 18) / d);
      l.x += (p.x - l.x) * k;
      l.z += (p.z - l.z) * k;
    }
  }
  g.loot = g.loot.filter((l) => !l.gone);
  if (g.remaining > 0 && (g.next -= dt) <= 0 && g.monsters.length < 29) {
    const n = Math.min(
      g.remaining,
      g.mode === 2 ? 5 : Math.min(5, 2 + Math.floor(g.wave / 3)),
    );
    for (let j = 0; j < n; j++) {
      spawn(g, Math.floor(g.rand() * Math.min(5, 1 + g.wave)));
      g.remaining--;
    }
    g.next = g.mode === 2 ? 0.74 : 1.32;
  }
  if (!g.monsters.length && !g.remaining) {
    if (!g.gap) {
      if (g.wave >= 8 && g.mode === 0) {
        end(g, true, "怪潮已击退");
        return;
      }
      heal(g, 0.07);
      g.shots = [];
      g.gap = 1.85;
      say(g, "清场！全队回复 7%", "wave");
    }
    g.gap = Math.max(0, g.gap - dt);
    if (!g.gap) wave(g);
  }
  level(g);
}
