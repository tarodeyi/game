'use strict';
// 圣诞方块保卫战 V3.1：规则与模拟（不碰画面，浏览器和 node 机器人共用）
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Keep = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const CS = .78, COLS = 5, ROWS = 8, HALF = COLS * CS / 2, MAXLV = 3;
  const cellX = c => (c - (COLS - 1) / 2) * CS, cellY = r => (r + .5) * CS;
  // 歪斜：离中间越远、盖得越高，越容易歪
  const LEAN = 1.6, WARN = 7, DANGER = 13, MAX_ANGLE = 21, TIP_TIME = 5, SPAWN_X = 4.2;

  const SHAPES = {
    one: [[0, 0]], i2: [[0, 0], [1, 0]], l3: [[0, 0], [1, 0], [0, 1]], i3: [[0, 0], [1, 0], [2, 0]],
    o4: [[0, 0], [1, 0], [0, 1], [1, 1]], l4: [[0, 0], [1, 0], [2, 0], [0, 1]], t4: [[0, 0], [1, 0], [2, 0], [1, 1]],
  };
  const SHAPE_WEIGHT = { one: 2.2, i2: 3, l3: 2.4, i3: 1.6, o4: 1.5, l4: 1, t4: 1 };
  // 大块更划算一点，因为更难摆
  const PRICE_K = [0, 1, 1.75, 2.45, 3], POWER_K = [0, 1, 1.8, 2.6, 3.4], LV_K = [0, 1, 1.75, 2.7];

  const ROOMS = {
    crossbow: { name: '雪球弩', tip: '打得快，天上地下都打', price: 9, dmg: 10, cd: .75, range: 4.6, air: true, speed: 13, w: 1 },
    mint: { name: '礼物坊', tip: '自己会生金币', price: 12, gold: 1.6, cd: 4.5, w: 1 },
    mortar: { name: '可可炮', tip: '一炮炸一片，打不到天上', price: 17, dmg: 24, cd: 1.8, range: 4.4, splash: 1.1, air: false, speed: 7.5, w: 1 },
    frost: { name: '糖霜房', tip: '打中就冻慢', price: 15, dmg: 7, cd: 1.3, range: 4.4, splash: .9, slow: 2.2, air: true, speed: 10, w: 1 },
    bell: { name: '大金钟', tip: '一下震飞一片，特别沉（双倍重量）', price: 28, dmg: 50, cd: 2.6, range: 5, splash: 1.5, knock: .5, air: true, speed: 10, w: 2 },
  };

  const ENEMIES = {
    bandit: { code: 'b', name: '麻袋贼', hp: 120, spd: .5, dmg: 6, cd: 1.3, bounty: 3, armor: 0 },
    penguin: { code: 'p', name: '铁桶企鹅', hp: 180, spd: .75, dmg: 7, cd: 1.2, bounty: 4, armor: 3, tip: '戴铁桶，小雪球打它很费劲' },
    bomber: { code: 'm', name: '炸弹雪人', hp: 270, spd: .44, dmg: 20, cd: 0, bounty: 5, armor: 0, boom: true, tip: '贴到墙就炸，把塔震得直晃' },
    flyer: { code: 'f', name: '气球飞贼', hp: 125, spd: .52, dmg: 6, cd: 1.3, bounty: 4, armor: 0, fly: 2.4, tip: '在天上飞，可可炮够不着' },
    yeti: { code: 'Y', name: '雪怪王', hp: 2000, spd: .22, dmg: 16, cd: 2, bounty: 30, armor: 2, boss: true, tip: '皮厚，一拳能把塔震歪' },
  };
  const BY_CODE = Object.fromEntries(Object.entries(ENEMIES).map(([k, v]) => [v.code, k]));

  // 每关只添一样新东西；每一波写成 “种类+数量”。hp 由机器人试出来（qa/tune.js）
  const LEVELS = [
    { name: '第一个小偷', gold: 62, hp: 1.5, gap: 1.7, unlock: ['crossbow'], waves: ['b6', 'b9', 'b12'] },
    { name: '金币哗啦啦', gold: 64, hp: 1.02, gap: 1.3, unlock: ['mint'], waves: ['b10', 'b15', 'b20'] },
    { name: '铁桶企鹅', gold: 68, hp: 1.4, gap: 1.5, unlock: ['mortar'], meet: 'penguin', waves: ['b9', 'b6 p4', 'p7 b8', 'b12 p7'] },
    { name: '雪怪王来了', gold: 74, hp: 1.35, gap: 1.45, meet: 'yeti', waves: ['b10 p3', 'b12 p6', 'b14 p6', 'b10 Y1 p5'] },
    { name: '当心爆炸', gold: 70, hp: 1.4, gap: 1.35, unlock: ['frost'], meet: 'bomber', waves: ['b12 m1', 'p8 m3', 'b16 m3', 'p9 b10 m4'] },
    { name: '天上有贼', gold: 74, hp: 1.65, gap: 1.3, meet: 'flyer', waves: ['b12 f3', 'p8 f6', 'b12 m3 f4', 'p12 f9'] },
    { name: '起风了', gold: 80, hp: 1.8, gap: 1.25, wind: 4, waves: ['b14 p4', 'f8 b12', 'm4 p10', 'b16 f6', 'p12 Y1 f6'] },
    { name: '钟声响起', gold: 90, hp: 2.4, gap: 1.15, unlock: ['bell'], waves: ['b18 p5', 'f8 b14', 'm6 p12', 'b16 f8 m4', 'p14 Y1 f8'] },
    { name: '两面夹击', gold: 100, hp: 2.6, gap: 1.05, waves: ['b18 f6', 'p14 m4', 'b16 Y1', 'f12 p12', 'm7 b16 Y1'] },
    { name: '暴风雪夜', gold: 108, hp: 1.75, gap: 1.0, wind: 6, waves: ['p16 f6', 'b20 m6', 'f14 p12', 'm9 b16', 'p16 f10 Y1'] },
    { name: '爆竹街', gold: 116, hp: 2.85, gap: .95, waves: ['m7 b16', 'p18 f8', 'm10 f10', 'b20 p14 m6', 'Y2 f10 m6'] },
    { name: '平安夜决战', gold: 130, hp: 3.2, gap: .9, wind: 5, waves: ['b20 p12', 'f14 m8', 'p18 Y1 f8', 'm12 b18 f10', 'Y2 p14 f12', 'Y3 m8 f10'] },
  ];

  // 关卡之间花雪花币买的永久强化
  const META = [
    { id: 'power', name: '弹药加料', desc: '所有伤害 +10%', cost: [30, 55, 90, 130, 180] },
    { id: 'hp', name: '礼物堆加固', desc: '礼物血量 +15%', cost: [25, 45, 70, 100, 140] },
    { id: 'gold', name: '压岁钱', desc: '开局金币 +10', cost: [25, 45, 70, 100, 140] },
    { id: 'bounty', name: '招财铃铛', desc: '赏金和产金 +10%', cost: [40, 70, 110, 160] },
    { id: 'sturdy', name: '雪橇加宽轨', desc: '塔更不容易歪', cost: [35, 75, 130] },
  ];
  const unlockedAt = i => LEVELS.slice(0, i + 1).flatMap(l => l.unlock || []);

  const rotate = (shape, rot) => {
    let p = SHAPES[shape].map(c => c.slice());
    for (let i = 0; i < rot % 4; i++) p = p.map(([x, y]) => [y, -x]);
    const mx = Math.min(...p.map(c => c[0])), my = Math.min(...p.map(c => c[1]));
    return p.map(([x, y]) => [x - mx, y - my]);
  };
  const size = cells => [Math.max(...cells.map(c => c[0])) + 1, Math.max(...cells.map(c => c[1])) + 1];
  const price = (type, shape) => Math.round(ROOMS[type].price * PRICE_K[SHAPES[shape].length]);
  const momentOf = (type, cells) => cells.reduce((a, [x, y]) => a + ROOMS[type].w * (x - (COLS - 1) / 2) * (1 + .1 * y), 0);
  const stars = (won, hpRatio) => !won ? 0 : hpRatio >= .75 ? 3 : hpRatio >= .4 ? 2 : 1;
  const reward = (level, won, st, best) => !won ? 10 + level * 2 : Math.round((30 + level * 6) * (best ? .5 : 1) + Math.max(0, st - best) * 12);

  function create(level, meta = {}, rng = Math.random) {
    const L = LEVELS[level], types = unlockedAt(level), m = k => meta[k] || 0;
    const power = 1 + .1 * m('power'), greed = 1 + .1 * m('bounty'), lean = LEAN * (1 - .12 * m('sturdy'));
    const g = {
      level, L, types, phase: 'build', wave: 0, waves: L.waves.length, timer: null, time: 0,
      gold: L.gold + 10 * m('gold'), maxHp: Math.round(100 * (1 + .15 * m('hp'))), rooms: [], enemies: [], shots: [],
      grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)), lit: [], hand: [], rerollCost: 4, kills: 0, fallen: 0,
      queue: [], clock: 0, events: [], wind: 0, angle: 0, tip: 0,
    };
    g.hp = g.maxHp;
    let uid = 1, windDir = rng() < .5 ? -1 : 1;
    const paidRows = [];
    const emit = (type, data) => g.events.push({ type, ...data });

    /* ---------- 歪斜 ---------- */
    g.moment = () => g.rooms.reduce((a, r) => a + momentOf(r.type, r.cells), 0);
    g.angleOf = moment => Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, moment * lean + g.wind));
    const updateAngle = () => { g.angle = g.angleOf(g.moment()); };
    g.predict = (c, at) => g.angleOf(g.moment() + momentOf(c.type, at.cells));
    function blowWind() { g.wind = (L.wind || 0) * windDir; windDir = -windDir; updateAngle(); if (g.wind) emit('wind', { wind: g.wind }); }
    // 房间现在在画面上的实际位置（跟着塔一起歪）
    g.worldOf = r => {
      const a = g.angle * Math.PI / 180;
      return { x: r.x * Math.cos(a) + r.y * Math.sin(a), y: -r.x * Math.sin(a) + r.y * Math.cos(a) };
    };

    /* ---------- 手牌 ---------- */
    const pick = pool => { let s = pool.reduce((a, b) => a + b[1], 0) * rng(); for (const [k, w] of pool) if ((s -= w) <= 0) return k; return pool[0][0]; };
    function card() {
      const counts = g.rooms.filter(r => r.type === 'mint').length + g.hand.filter(c => c && c.type === 'mint').length;
      const type = pick(types.map(t => [t, t === 'crossbow' ? 3.2 : t === 'mint' ? (counts < 2 ? 2 : .5) : t === 'bell' ? 1.1 : 1.8]));
      // 越盖越挤，多给小块
      const full = g.rooms.reduce((a, r) => a + r.cells.length, 0) / (COLS * ROWS);
      const shape = pick(Object.keys(SHAPES).map(s => [s, SHAPE_WEIGHT[s] * (SHAPES[s].length > 2 ? Math.max(.25, 1 - full) : 1 + full)]));
      return { id: uid++, type, shape, rot: 0, price: price(type, shape) };
    }
    function guarantee() {
      // 手里至少有一张能打人的、一张便宜的
      if (!g.hand.some(c => c.type !== 'mint')) g.hand[0] = { ...g.hand[0], type: 'crossbow', price: price('crossbow', g.hand[0].shape) };
      if (!g.hand.some(c => c.shape === 'one' || c.shape === 'i2')) { const c = g.hand[2]; c.shape = rng() < .5 ? 'one' : 'i2'; c.price = price(c.type, c.shape); c.rot = 0; }
    }
    g.hand = [card(), card(), card()];
    if (level === 0) g.hand = [['crossbow', 'i2'], ['crossbow', 'one'], ['crossbow', 'l3']].map(([type, shape]) => ({ id: uid++, type, shape, rot: 0, price: price(type, shape) }));
    else guarantee();
    blowWind();

    /* ---------- 摆放 ---------- */
    g.cellsOf = c => rotate(c.shape, c.rot);
    g.landing = (c, col) => {
      const cells = g.cellsOf(c), [w, h] = size(cells);
      const x = Math.max(0, Math.min(COLS - w, Math.round(col - (w - 1) / 2)));
      const free = y => cells.every(([cx, cy]) => !g.grid[y + cy][x + cx]);
      let y = ROWS - h;
      if (!free(y)) return { ok: false, x, y, cells: cells.map(([cx, cy]) => [x + cx, y + cy]) };
      while (y > 0 && free(y - 1)) y--;
      return { ok: true, x, y, cells: cells.map(([cx, cy]) => [x + cx, y + cy]) };
    };
    g.fits = c => { for (let r = 0; r < 4; r++) for (let col = 0; col < COLS; col++) if (g.landing({ ...c, rot: r }, col).ok) return true; return false; };
    g.rotateCard = i => { g.hand[i].rot = (g.hand[i].rot + 1) % 4; };
    function relight() {
      for (let r = 0; r < ROWS; r++) {
        g.lit[r] = g.grid[r].every(Boolean);
        if (g.lit[r] && !paidRows[r]) { paidRows[r] = true; const bonus = 12 + level; g.gold += bonus; emit('row', { row: r, bonus }); }
      }
      for (const room of g.rooms) room.boost = room.cells.some(([, y]) => g.lit[y]) ? 1.3 : 1;
    }
    const over = () => g.phase === 'won' || g.phase === 'lost';
    g.place = (i, col) => {
      const c = g.hand[i];
      if (over() || !c || g.gold < c.price) return false;
      const at = g.landing(c, col);
      if (!at.ok) return false;
      g.gold -= c.price;
      const xs = at.cells.map(p => p[0]), ys = at.cells.map(p => p[1]);
      const room = { id: uid++, type: c.type, shape: c.shape, rot: c.rot, cells: at.cells, lv: 1, paid: c.price, cd: .35, boost: 1,
        x: cellX((Math.min(...xs) + Math.max(...xs)) / 2), y: (cellY(Math.min(...ys)) + cellY(Math.max(...ys))) / 2, row: Math.min(...ys), face: -1 };
      for (const [cx, cy] of at.cells) g.grid[cy][cx] = room.id;
      g.rooms.push(room);
      emit('place', { room });
      relight(); updateAngle();
      g.hand[i] = card(); guarantee();
      if (g.phase === 'build' && g.timer === null) g.timer = level === 0 ? 7 : 10;
      return room;
    };
    g.upCost = r => r.lv >= MAXLV ? 0 : Math.round(r.paid * (r.lv === 1 ? .6 : .9));
    g.upgrade = id => {
      const r = g.rooms.find(r => r.id === id), cost = r && g.upCost(r);
      if (!cost || g.gold < cost || over()) return false;
      g.gold -= cost; r.lv++; emit('upgrade', { room: r });
      return true;
    };
    g.reroll = () => {
      if (g.gold < g.rerollCost || over()) return false;
      g.gold -= g.rerollCost; g.rerollCost += 2;
      g.hand = [card(), card(), card()]; guarantee(); emit('reroll', {});
      return true;
    };

    // 歪过头太久，重的那边最上面的房间掉下去
    function dropOne() {
      const side = Math.sign(g.angle);
      let best = null, score = 0;
      for (const r of g.rooms) {
        if (!r.cells.every(([x, y]) => y === ROWS - 1 || !g.grid[y + 1][x] || g.grid[y + 1][x] === r.id)) continue;
        const s = momentOf(r.type, r.cells) * side;
        if (s > score) { score = s; best = r; }
      }
      if (!best) return;
      const at = g.worldOf(best);
      for (const [x, y] of best.cells) g.grid[y][x] = null;
      g.rooms.splice(g.rooms.indexOf(best), 1);
      g.fallen++;
      relight(); updateAngle();
      emit('fall', { room: best, side, at });
    }

    /* ---------- 波次 ---------- */
    function startWave() {
      const list = [];
      for (const part of L.waves[g.wave].split(' ')) for (let i = 0; i < +part.slice(1); i++) list.push(BY_CODE[part[0]]);
      // 打乱，Boss 放中后段
      for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
      const bosses = list.filter(t => t === 'yeti'), rest = list.filter(t => t !== 'yeti');
      bosses.forEach((b, i) => rest.splice(Math.floor(rest.length * (.55 + .2 * i)), 0, b));
      let t = .5;
      g.queue = rest.map((type, i) => {
        // 只有开场第一波从一边来
        const side = level === 0 && g.wave === 0 ? 1 : (i % 2 ? -1 : 1) * (g.wave % 2 ? -1 : 1);
        const at = t; t += L.gap * (.75 + rng() * .5);
        return { at, type, side };
      });
      g.clock = 0; g.phase = 'wave'; g.timer = null; g.wave++;
      emit('wave', { wave: g.wave, boss: rest.includes('yeti') });
    }
    g.callWave = () => {
      if (g.phase !== 'build') return false;
      if (g.wave > 0 && g.timer > 0) { const b = Math.ceil(g.timer / 2); g.gold += b; emit('early', { bonus: b }); }
      startWave(); return true;
    };
    function spawn({ type, side }) {
      // 同一关里后面的波次更结实，跟着你的塔一起长
      const ramp = .45 + .85 * (g.wave - 1) / (g.waves - 1);
      const c = ENEMIES[type], hp = Math.round(c.hp * L.hp * ramp);
      const e = { id: uid++, type, side, x: side * SPAWN_X, y: c.fly ? c.fly + (rng() - .5) * .8 : 0, hp, max: hp, slow: 0, atk: .5, dead: false };
      g.enemies.push(e); emit('spawn', { enemy: e });
    }
    function hurt(e, dmg) {
      if (e.dead) return;
      const c = ENEMIES[e.type], d = Math.max(1, Math.round(dmg - c.armor * 1.4));
      e.hp -= d; emit('dmg', { enemy: e, dmg: d });
      if (e.hp <= 0) {
        e.dead = true; g.kills++;
        const coins = Math.max(1, Math.round(c.bounty * greed)); g.gold += coins; emit('kill', { enemy: e, coins });
      }
    }

    /* ---------- 每帧 ---------- */
    g.step = dt => {
      if (over()) return;
      g.time += dt;
      if (g.phase === 'build') {
        if (g.timer !== null && (g.timer -= dt) <= 0) startWave();
      } else {
        g.clock += dt;
        while (g.queue.length && g.queue[0].at <= g.clock) spawn(g.queue.shift());
      }
      // 歪过头倒计时
      if (Math.abs(g.angle) >= DANGER && g.rooms.length) {
        if (!g.tip) { g.tip = level === 0 ? TIP_TIME + 3 : TIP_TIME; emit('tipping', {}); }
        else if ((g.tip -= dt) <= 0) { g.tip = 0; dropOne(); }
      } else g.tip = 0;
      // 房间
      for (const r of g.rooms) {
        const d = ROOMS[r.type];
        r.cd -= dt;
        if (d.gold) {
          if (g.phase !== 'wave' || r.cd > 0) continue;
          r.cd = d.cd; const coins = Math.round(d.gold * r.cells.length * (.5 + .5 * r.lv) * r.boost * greed); g.gold += coins; emit('coin', { room: r, coins });
          continue;
        }
        if (r.cd > 0 || !g.enemies.length) continue;
        // 越高打得越远
        const range = d.range * (1 + .08 * r.row), p = g.worldOf(r);
        let best = null, score = 1e9;
        for (const e of g.enemies) {
          if (e.dead || Math.abs(e.x) > 3.95 || (ENEMIES[e.type].fly && !d.air)) continue;
          if (Math.hypot(e.x - p.x, e.y + .4 - p.y) > range) continue;
          const s = Math.abs(e.x) - (e.type === 'bomber' ? 1.5 : 0) - (ENEMIES[e.type].fly && r.type === 'crossbow' ? 1 : 0);
          if (s < score) { score = s; best = e; }
        }
        if (!best) continue;
        r.cd = d.cd; r.face = best.x < p.x ? -1 : 1;
        const dur = Math.max(.12, Math.hypot(best.x - p.x, best.y + .4 - p.y) / d.speed);
        const dmg = d.dmg * POWER_K[r.cells.length] * LV_K[r.lv] * r.boost * power;
        const shot = { id: uid++, room: r, type: r.type, target: best, t: 0, dur, dmg, x0: p.x, y0: p.y, x1: best.x, y1: best.y + .4 };
        g.shots.push(shot); emit('shot', { shot });
      }
      // 炮弹
      for (let i = g.shots.length - 1; i >= 0; i--) {
        const s = g.shots[i], d = ROOMS[s.type];
        s.t += dt;
        if (!s.target.dead) { s.x1 = s.target.x; s.y1 = s.target.y + .4; }
        if (s.t < s.dur) continue;
        g.shots.splice(i, 1); emit('impact', { shot: s });
        const hit = d.splash ? g.enemies.filter(e => !e.dead && Math.hypot(e.x - s.x1, e.y + .4 - s.y1) <= d.splash && (d.air || !ENEMIES[e.type].fly)) : [s.target];
        for (const e of hit) {
          if (e.dead) continue;
          if (d.slow) e.slow = d.slow;
          if (d.knock) e.x += e.side * d.knock * (ENEMIES[e.type].boss ? .15 : 1);
          hurt(e, s.dmg);
        }
      }
      // 敌人
      for (const e of g.enemies) {
        if (e.dead) continue;
        const c = ENEMIES[e.type];
        if (e.slow > 0) e.slow -= dt;
        const stop = HALF + (c.boss ? .7 : .32);
        if (Math.abs(e.x) > stop) { e.x -= e.side * c.spd * (e.slow > 0 ? .5 : 1) * dt; continue; }
        if (c.boom) { e.dead = true; g.hp -= c.dmg; emit('boom', { enemy: e, dmg: c.dmg }); continue; }
        if ((e.atk -= dt * (e.slow > 0 ? .6 : 1)) <= 0) { e.atk = c.cd; g.hp -= c.dmg; emit('hit', { enemy: e, dmg: c.dmg }); }
      }
      g.enemies = g.enemies.filter(e => !e.dead);
      if (g.hp <= 0) { g.hp = 0; g.phase = 'lost'; emit('lose', {}); return; }
      if (g.phase === 'wave' && !g.queue.length && !g.enemies.length) {
        if (g.wave >= g.waves) { g.phase = 'won'; emit('win', {}); }
        else { const bonus = 8 + level * 2 + g.wave * 3; g.gold += bonus; g.phase = 'build'; g.timer = 11; g.rerollCost = 4; emit('clear', { bonus }); blowWind(); }
      }
    };
    return g;
  }

  return { CS, COLS, ROWS, HALF, MAXLV, WARN, DANGER, MAX_ANGLE, TIP_TIME, cellX, cellY, SHAPES, ROOMS, ENEMIES, LEVELS, META, unlockedAt, rotate, size, price, momentOf, stars, reward, create };
});
