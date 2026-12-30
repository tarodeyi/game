// 天赋、皮肤、存档、攻击逻辑和结局判定
const talents = [
  ['天生神力', '投掷物变大', '命中半径增加 75%', '巨'],
  ['好运磁铁', '吸收整排星星', '不用追着星星跑', '★'],
  ['脚底生风', '横移速度提升 40%', '适合闪避红色预警', '»'],
  ['冷静一下', '建桥时冻结对手 1.6 秒', '已发射的攻击仍要躲避', '冰'],
  ['双倍投掷', '每次多扔一件', '覆盖相邻的跑道', '×2'],
  ['时间大师', '攻击预警延长 0.4 秒', '多一点时间闪避反击', '缓'],
  ['拒绝内耗', '额外获得一层护盾', '自动抵挡一次漏跳', '盾'],
  ['烟花狂人', '命中炸出 3 颗好运星', '每 10 秒可打断一次普通攻击', '爆'],
  ['黑洞引力', '瞄准线吸引对手', '拉近后再投掷', '◎'],
  ['摸鱼大师', '自动扔掉下一件烦恼', '直接建好一段桥', '休'],
  ['天选之人', '过桥失败时复活一次', '也能救回错过的火箭', '♥'],
  ['火箭人生', '每第三投自动追踪', '腾空越过赛道机关', '↑'],
];
const bosses = ['捣蛋桶', '暴躁桶', '社恐桶', '戏精桶', '赛博桶', '究极 2026'],
  tones = ['#00bc87', '#ef3047', '#8743c8', '#ffaa24', '#1388ff', '#292549'];
const rules = [
  '左右佯攻，投掷纸团',
  '蓄力后正面冲撞',
  '隐身潜行，再抛出账单',
  '假摔诱敌，突然折返',
  '瞬移后发射电球',
  '三阶段变身，冲撞与导弹',
];
const endings = [
  '平安跨年',
  '完美告别',
  '暴富跨年',
  '极限飞跃',
  '太空跨年',
  '烟花大师',
  '终结 2026',
];
const endsHow = [
  '顺利走过金桥',
  '搭满 12 段桥',
  '收集 38 颗星',
  '搭 3 至 5 段桥',
  '抓住救援火箭',
  '触发 3 次组合',
  '清空究极桶',
];
const skins = ['派对红', '熊猫黑', '冰川蓝', '恐龙绿', '招财橙', '太空银', '冠军金', '垃圾桶绿'],
  dyes = [red, '#26243e', '#48baff', '#7ad443', '#ff8c32', '#d1dafa', gold, '#1cbb81'];
const outfits = [
  '默认装扮',
  '完成 2 局',
  '累计 100 星',
  '连中 8 次',
  '累计 300 星',
  '火箭跨年',
  '满桥 3 次',
  '战胜究极桶',
];
const recipes = ['烟花电脑', '冰震闹钟', '火箭弹幕', '磁力账单', '极速咖啡', '巨型怪兽'];
let book = {
  stars: 0,
  games: 0,
  wins: 0,
  skin: 0,
  ends: [],
  best: 0,
  full: 0,
  recipes: [],
  daily: {},
  style: 0,
};
try {
  Object.assign(book, JSON.parse(localStorage.encore27 || '{}'));
} catch {}
const openSkin = () => [
  true,
  book.games >= 2,
  book.stars >= 100,
  book.best >= 8,
  book.stars >= 300,
  book.ends.includes(4),
  book.full >= 3,
  book.ends.includes(6),
];
function saveBook() {
  try {
    localStorage.encore27 = JSON.stringify(book);
  } catch {}
}
let hp,
  maxHP,
  armor,
  healShots,
  evaded,
  powerShot,
  savedHit,
  hitType,
  slowUntil,
  damageFlash,
  breakReady,
  exhausted,
  phaseIndex;
const armorNeed = () => 2 + Number(hits >= 4) + Number(hits >= 8) + Number(kind === 2);
const weaponNow = () => (hits >= 12 ? 10 : weapons[hits][1]);
const attackNames = [
  '纸团炮',
  '野蛮冲撞',
  '隐身账单',
  '假摔反击',
  '瞬移电球',
  '追击导弹',
  '烟花轰炸',
  '时针横扫',
  '天降礼盒',
  '三连炮',
  '封锁两道',
];
function blockAttack() {
  if (!threat || elapsed < breakReady || threat.type >= 7 || phaseIndex === 3) return;
  threat = null;
  attackAt = elapsed + 1.05;
  breakReady = elapsed + 10;
}
const limit = 60;
let seed,
  kind = 0,
  boss = 0,
  chosen = [],
  offers = [],
  focus = 0,
  threat,
  attackAt,
  turn,
  iced,
  stun,
  hop,
  revive,
  links,
  story,
  losses,
  newEnd,
  day,
  dayGoal,
  clean,
  clockNo,
  gotHit,
  blast,
  album,
  liveTask,
  previous = -1;
const has = (i) => chosen.includes(i);
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function initRun(k) {
  kind = k;
  day = Number(
    new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' }).replaceAll('-', ''),
  );
  if (!day) day = 20261231;
  seed = k === 1 ? day : crypto.getRandomValues(new Uint32Array(1))[0];
  boss = k === 2 ? 5 : Math.floor(random() * 6);
  if (k === 0 && boss === previous) boss = (boss + 1) % 6;
  previous = boss;
  dayGoal = day % 3;

  chosen = [];
  links = losses = iced = stun = hop = blast = turn = 0;
  threat = null;
  revive = false;
  attackAt = 2.25;
  clockNo = -1;
  story = -1;
  newEnd = false;
  reset(mode !== 'ready');
  paintBoss();
  drawCards();
}
const coat = hero.children.filter((m) => m.material?.color?.getHexString() === 'ff303e');
hero.traverse((m) => {
  if (m.material?.color?.getHexString() === 'ff303e' && !coat.includes(m)) coat.push(m);
});
const hats = skins.map(() => {
  let g = new T.Group();
  head.add(g);
  g.position.y = -1.82;
  return g;
});
for (let i of [-1, 1]) {
  part(hats[1], i * 0.48, 2.19, 0, 0.24, 0.24, 0.2, ink);
  part(hats[1], i * 0.48, 2.19, 0.16, 0.134, 0.134, 0.082, milk);
  part(hats[2], i * 0.5, 1.85, 0.03, 0.16, 0.28, 0.22, cyan);
  part(hats[4], i * 0.37, 2.31, 0, 0.24, 0.52, 0.25, '#ffa433', cone);
  part(hats[5], i * 0.51, 1.79, 0, 0.15, 0.29, 0.26, navy);
  part(hats[7], i * 0.51, 1.94, 0, 0.14, 0.1, 0.14, mint);
}
for (let j = 0; j < 5; j++) {
  part(hats[6], (j - 2) * 0.21, 2.44, 0.17, 0.14, 0.5, 0.16, gold, cone);
  part(hats[3], 0, 1.59 + 0.18 * j, 0.48 - 0.02 * j, 0.12, 0.28, 0.22, mint, cone).rotation.x = 1.4;
}
part(hats[6], 0, 2.26, 0, 0.58, 0.18, 0.58, gold, cyl);
part(hats[7], 0, 2.25, 0, 0.62, 0.18, 0.62, '#00ba93', cyl);
part(hats[5], 0, 1.8, 0, 0.62, 0.61, 0.62, '#86faff').material.transparent = true;
hats[5].children.at(-1).material.opacity = 0.27;
function wear(i) {
  book.skin = i;
  hats.forEach((g, j) => (g.visible = i === j));
  coat.forEach((m) => m.material.color.set(dyes[i]));
  saveBook();
}
function paintBoss() {
  bin.children[0].material.color.set(tones[boss]);
  bin.children[2].material.color.set(boss === 5 ? gold : tones[boss]);
}
// Transition times are independent of the chase clock.
let cashOut = 0,
  fromRace = false,
  cardPick = -1,
  cardTime = 0,
  finishAge = 0,
  finishX = 0,
  finishY = 0,
  finishCam = 0,
  finishPose = 0;
const smooth = (v) => {
  v = cl(v, 0, 1);
  return v * v * (3 - 2 * v);
};
const rise = (v) => 1 - (1 - cl(v, 0, 1)) ** 3;
const selectable = () => mode === 'draft' && cardPick < 0 && age >= 0.49;
const resultReady = () => age >= (mode === 'win' ? 2.62 : 1.84);
function drawCards() {
  fromRace = mode === 'play';
  cardPick = -1;
  cardTime = 0;
  cashOut = 0;
  threat = null;
  damageFlash = 0;
  stun = 0;

  state('draft');
  focus = 1;
  offers = shuffle(talents.map((_, i) => i).filter((i) => !has(i))).slice(0, 3);
  beep(562);
}
function choose(i) {
  if (!selectable() || i < 0 || i > 2) return;
  focus = cardPick = i;
  cardTime = 0;
  beep(890);
}
function applyCard() {
  const i = cardPick;
  let id = offers[i];
  chosen.push(id);

  if (id === 9 && hits < 12) {
    armor = 0;
    hitType = weapons[hits][1];
    styles.push(weapons[hits][1]);
    hits++;
    impact = 0.72;
  }
  if (id === 10) revive = true;
  state('play');
  ready = 0.06;
  stun = 0;
  threat = null;
  attackAt = elapsed + 1.75;
  cardPick = -1;
  cashOut = 0;
  impact = id === 9 ? 0.72 : 0;
  blast = 0;
  ft = 0;
}
function syncBoss(dt) {
  const hard = kind === 2,
    track = threat;
  phaseIndex = min(3, Math.floor((elapsed * 4) / limit));
  iced = max(0, iced - dt);
  damageFlash = max(0, damageFlash - dt);
  if (!track && elapsed >= attackAt && elapsed < limit - 2.25) {
    let special = boss === 5 ? [1, 4, 5, 5][phaseIndex] : boss;
    let pattern = [
      [special, 7, 6, special],
      [special, 9, 7, 8],
      [10, special, 7, 9, 6],
      [9, 7, 10, special, 7, 9],
    ][phaseIndex];
    let type = pattern[turn % pattern.length];
    if (hits === 12 && turn % 3 === 0 && type !== 7) type = 10;
    let duration =
      (hard ? 1.29 : 1.62) - phaseIndex * 0.11 + (type === 10 ? 0.27 : 0) + (has(5) ? 0.4 : 0);
    let safe = px < -0.9 ? pick([0, 3]) : px > 0.9 ? pick([-3, 0]) : pick([-3, 3]);
    turn++;
    threat = {
      type,
      x: px,
      from: bx,
      at: elapsed + duration,
      duration,
      safe,
      shots: 0,
      damaged: false,
    };
    beep(166);
    return;
  }
  if (!track) return;
  let d = track.at - elapsed,
    progress = cl(1 - d / track.duration, 0, 1);
  if (track.type === 1) bx = track.from + (track.x - track.from) * min(1, progress * 1.5);
  if (track.type === 4 && d < 0.8) bx = -track.from;
  if (track.type === 3) bx = d > 0.52 ? track.from : -track.from;
  if (d > 0) return;
  let lateral = abs(px - track.x) < (track.type === 1 ? 1.52 : 1.29);
  let struck =
    track.type === 7
      ? hop <= 0.035
      : track.type === 10
        ? abs(px - track.safe) > 1.38
        : track.type === 9
          ? lateral
          : lateral && hop < 0.04;
  if (struck && !track.damaged) {
    track.damaged = true;
    hp--;
    losses++;
    stun = 0.56;
    damageFlash = 0.4;
    combo = 0;
    stars = max(0, stars - 2);
    say('受击  −1 ♥    −2 ★', 0.88);
    beep(99);
    if (hp <= 0) {
      if (revive) {
        revive = false;
        hp = 2;
        say('天选复活！恢复 2 点生命');
      } else {
        exhausted = true;
        boom(false);
        return;
      }
    }
  }
  if (track.type === 9 && track.shots < 2) {
    track.shots++;
    track.at += 0.29;
    return;
  }
  if (!track.damaged) {
    evaded++;
    stars += 2;
    powerShot = true;
    say(hits < 12 ? '闪避成功 · 下一投破甲！' : '闪避成功  +2 ★', 0.73);
    beep(710);
  }
  if (track.type === 6 && abs(bx - track.x) < 1.55) {
    iced = 1.55;
    say('烟花炸晕了对手！');
  }
  threat = null;
  attackAt =
    elapsed +
    max(0.66, (hard ? 1.32 : 1.91) - 0.26 * phaseIndex - (hits === 12 ? 0.25 : 0)) +
    random() * 0.39;
}
function jumpNow() {
  if (mode === 'play' && !cashOut && !paused && hop <= 0 && stun <= 0) {
    hop = 0.83;
    beep(425);
  }
}
function hazards() {
  if (mode !== 'play') return;
  if (has(11) && fly && tries % 3 === 0) {
    tube(px, 0.64, 7, 0.26, 1, 0.26, coral);
    bulb(px, 0.24, 7, 0.21, 0.27, 0.21, gold);
  }
  if (iced > 0) hoop(bx, 1.8, 13.7, 1.98, 1.98, 2, cyan);
  if (boss === 5) {
    for (let j of [-1, 1]) {
      tube(bx + j * 1.55, 1.66, 13.8, 0.36, 2, 0.36, navy);
      tree(bx + j * 1.55, 2.95, 13.8, 0.42, 0.84, 0.42, gold);
      bulb(bx + j * 1.55, 0.57, 13.8, 0.22, 0.62, 0.22, coral);
    }
  }
  if (!threat) return;
  let { x, type, at, from, duration, safe, shots } = threat,
    d = at - elapsed,
    p = cl(1 - d / duration, 0, 1),
    z = 13.8 - 6.8 * p;
  if (type === 7) {
    glow(0, 0.62, z, 11, 0.23, 0.24, coral);
    for (let k = -4; k <= 4; k++) glow(k, 0.62, z, 0.45, 0.25, 0.27, gold);
    for (let i of [-1, 1]) star(i * 4.6, 0.68, z, 0.9, 0.9, 0.9, gold, t * 7);
  } else if (type === 10) {
    for (let u of [-3, 0, 3]) {
      let f = u === safe ? mint : coral;
      for (let j = 0; j < 7; j++) glow(u, 0.089, 7 + j, 2.84, 0.026, 0.26, f);
      if (u === safe) {
        for (let i of [-1, 1]) glow(u + i * 1.33, 0.11, 9, 0.12, 0.07, 6, mint);
      } else
        for (let j = -1; j <= 1; j++) {
          let pos = 13.8 - 6.8 * p;
          ball3(u + j * 0.86, 1.16 + sin(p * PI) * 0.73, pos, 0.46, 0.46, 0.46, coral);
          hoop(u + j * 0.86, 1.16 + sin(p * PI) * 0.73, pos, 0.52, 0.52, 0.52, gold);
        }
    }
  } else {
    let w = type === 1 ? 1.52 : 1.29;
    for (let j of [-1, 1]) glow(x + j * w, 0.075, 10, 0.1, 0.04, 7.3, coral);
    for (let j = 0; j < 6; j++)
      glow(x, 0.073, 7 + ((t * 4 + j) % 6), w * 2, 0.02, 0.25, p > 0.72 ? gold : coral);
    if (type === 6 || type === 8) {
      hoop(x, 0.1, 7, 1.33, 1.33, 1.33, gold, 0, PI / 2);
      if (type === 8) gift(x, 1 + d * 4, 7, 0.94, pink);
      else tree(x, 1 + d * 4, 7, 0.49, 1.25, 0.49, coral);
    } else if (type !== 1)
      for (let j = shots; j < (type === 9 ? 3 : 1); j++) {
        let v = cl(1 - (d + 0.29 * (j - shots)) / duration, 0, 1),
          u = from + (x - from) * v,
          zz = 13.8 - 6.8 * v,
          y = 1.08 + sin(v * PI) * 1.34;
        ball3(u, y, zz, 0.48, 0.48, 0.48, type === 4 ? cyan : coral);
        hoop(u, y, zz, 0.53, 0.53, 0.53, gold);
      }
  }
}
function combine(i) {
  let n =
    i === 0 && has(7)
      ? 0
      : i === 1 && (has(3) || iced > 0)
        ? 1
        : (boostTime > 0 && boost === '火箭') || (has(11) && tries % 3 === 0)
          ? 2
          : i === 8 && (has(1) || (boostTime > 0 && boost === '磁铁'))
            ? 3
            : i === 10 && (has(2) || (boostTime > 0 && boost === '箭头'))
              ? 4
              : i === 6 && (has(0) || ev === 3)
                ? 5
                : -1;
  if (n < 0) return;
  links++;
  stars += 4;
  blast = 1.05;
  iced = 1.6;
  blockAttack();
  if (!book.recipes.includes(n)) book.recipes.push(n);
  saveBook();
  say(recipes[n] + '  ·  连锁 +4 ★');
}
function complete(success) {
  story = !success
    ? -1
    : rocket
      ? 4
      : boss === 5 && hits === 12
        ? 6
        : links >= 3
          ? 5
          : hits === 12
            ? 1
            : hits <= 5
              ? 3
              : stars >= 38
                ? 2
                : 0;
  if (success) {
    book.wins++;
    if (hits === 12) book.full++;
    if (!book.ends.includes(story)) newEnd = true;
    for (let e of [
      story,
      hits === 12 ? 1 : -1,
      stars >= 38 ? 2 : -1,
      hits >= 3 && hits <= 5 ? 3 : -1,
      links >= 3 ? 5 : -1,
    ])
      if (e >= 0 && !book.ends.includes(e)) book.ends.push(e);
  }
  book.stars += stars * (kind === 2 ? 2 : 1);
  book.games++;
  book.best = max(book.best, topCombo);
  if (kind === 1 && success && [hits >= 10, stars >= 26, topCombo >= 5][dayGoal])
    book.daily[day] = true;
  saveBook();
}
const missions = ['搭好 10 段桥', '收集 26 颗星', '达成 5 连中'];
function rescue() {
  if (!revive) return false;
  revive = false;
  beep(760);
  say('天选复活！', 1);
  if (hits <= 2) {
    rocket = true;
    launchAt = age;
  } else {
    let j = clocks.findIndex((v, i) => !jumps[i]);
    if (j >= 0) jumps[j] = true;
    launchAt = age;
  }
  return true;
}
