// 选卡、纪念册、预警和结局演出
function menuEvent(x, y) {
  if (mode === 'draft') {
    let j = Math.floor((x - 81) / 378);
    if (y > 183 && y < 595 && j >= 0 && j < 3 && (x - 81) % 378 < 360) choose(j);
    return true;
  }
  if (mode === 'collection') {
    if (y > 595) {
      state('ready');
      return true;
    }
    if (y > 360 && y < 568 && x >= 106 && x < 1174) {
      let i = Math.floor((x - 106) / 267) + (y >= 465 ? 4 : 0);
      if (openSkin()[i]) {
        wear(i);
        beep(550);
      }
    }
    return true;
  }
  if (mode === 'ready') {
    if (x > 990 && y < 90) return false;
    if (x > 482 || y < 420) return true;
    if (y < 537) initRun(0);
    else if (y < 613) initRun(x < 250 ? 1 : 2);
    else state('collection');
    return true;
  }
  if (mode === 'win' || mode === 'fail') {
    if (resultReady() && y >= 550 && y <= 655) {
      if (x >= 325 && x <= 629) reset();
      else if (x >= 642 && x < 957) initRun(kind);
    }
    return true;
  }
  return false;
}
function panel(x, y, w, h, f) {
  box(x, y + 6, w, h, 25, ink);
  box(x, y, w, h, 25, f, 4);
}
function small(x, y, w, s, f = milk) {
  panel(x, y, w, 53, f);
  txt(s, x + w / 2, y + 27, 22, ink, 0, w - 18);
}
function pickHud() {
  const out = cardPick < 0 ? 0 : smooth(cardTime / 0.55),
    enter = smooth(age / 0.36),
    intro = fromRace ? '金桥已建 ' + hits + ' / 12  ·  选择强化' : '选一个新年天赋';
  c.save();
  c.globalAlpha = enter * (1 - out);

  box(0, 0, 1280, 720, 0, '#10092cd9');
  txt(intro, 640, 73 - 19 * (1 - enter), 47, milk, 6, 800);
  txt(
    (kind === 1 ? '今日挑战 · ' + missions[dayGoal] + '    ' : '') +
      bosses[boss] +
      '   /   ' +
      rules[boss] +
      '   ·   ' +
      env.name,
    640,
    140,
    24,
    gold,
    0,
    1050,
  );
  txt(
    fromRace
      ? '战斗已暂停  ·  选择后继续追逐'
      : '点击卡片或按 1 / 2 / 3   ·   躲过攻击，下一投破两层甲',
    640,
    652,
    23,
    milk,
    0,
    900,
  );
  c.restore();
  offers.forEach((id, j) => {
    let x = 81 + j * 378,
      y = 205 + (focus === j ? -12 : 0),
      u = x + 180,
      a = talents[id],
      f = [mint, lav, gold, coral][Math.floor(id / 3)];
    let p = rise((age - 0.055 * j) / 0.39),
      chosenCard = j === cardPick;
    const travel = smooth((cardTime - 0.13) / 0.57);
    c.save();
    c.globalAlpha = chosenCard ? 1 : p * (1 - out);
    let v = y + 186;
    c.translate(u, v + 83 * (1 - p) + (cardPick >= 0 && !chosenCard ? out * 70 : 0));
    let scale = chosenCard ? 1 + 0.047 * sin(PI * cl(cardTime / 0.27, 0, 1)) : 0.95 + 0.05 * p;
    c.scale(scale, scale);
    c.translate(-u, -v);
    if (chosenCard) {
      c.globalAlpha = 1 - smooth((cardTime - 0.12) / 0.23);
      c.translate(0, -15 * travel);
    }
    panel(x, y, 360, 372, focus === j ? gold : cream);
    pill(x + 27, y + 22, 98, 36, navy);
    txt(['普通', '稀有', '史诗', '传说'][Math.floor(id / 3)], x + 76, y + 40, 19, f);
    oval(u, y + 108, 58, 58, navy);
    txt(a[3], u, y + 107, 51, f);
    txt(a[0], u, y + 202, 32, ink);
    txt(a[1], u, y + 251, 22, ink);
    txt(a[2], u, y + 283, 21, ink);
    pill(x + 98, y + 315, 164, 40, navy);
    txt(chosenCard ? '已选择' : '选择   ' + (j + 1), u, y + 335, 19, milk);
    c.restore();
    if (chosenCard) {
      const at = u + (49 + chosen.length * 55 - u) * travel,
        up = y + 108 + (243 - y - 108) * travel - 67 * sin(travel * PI),
        size = 58 - 36 * travel;
      oval(at, up, size, size, navy, 3);
      txt(a[3], at, up, size * 0.86, gold);
      if (cardTime > 0.34) {
        c.save();
        c.globalAlpha = smooth((cardTime - 0.34) / 0.2) * (1 - smooth((cardTime - 0.77) / 0.3));
        pill(461, 517, 358, 58, navy);
        txt(a[0] + (fromRace ? '  ·  继续追！' : '  ·  出发！'), 640, 547, 25, gold);
        c.restore();
      }
    }
  });
}
function bookHud() {
  box(0, 0, 1280, 720, 0, '#100932ef');
  txt('跨年纪念册', 640, 55, 38, gold);
  txt(
    '累计 ★ ' +
      book.stars +
      '   /   成功 ' +
      book.wins +
      ' 局    /   道具组合 ' +
      book.recipes.length +
      ' / 6',
    640,
    110,
    22,
    milk,
    0,
    940,
  );
  endings.forEach((s, i) => {
    let x = 143 + i * 165;
    txt(book.ends.includes(i) ? '★' : '◇', x, 170, 37, book.ends.includes(i) ? gold : lav);
    txt(s, x, 216, 22, milk);
    txt(endsHow[i], x, 251, 16, cyan, 0, 152);
  });
  txt(
    recipes.map((n, i) => (book.recipes.includes(i) ? '◆ ' : '◇ ') + n).join('    '),
    640,
    303,
    19,
    gold,
    0,
    1150,
  );
  txt('装扮   ·   点击已解锁的颜色更换', 640, 351, 21, milk);
  skins.forEach((name, i) => {
    let x = 106 + (i % 4) * 267,
      y = 378 + Math.floor(i / 4) * 99;
    panel(x, y, 251, 81, book.skin === i ? gold : openSkin()[i] ? milk : '#a097bd');
    oval(x + 36, y + 41, 20, 20, dyes[i], 2);
    txt(name, x + 148, y + 28, 22, ink);
    txt(
      book.skin === i ? '使用中' : openSkin()[i] ? '点击换装' : outfits[i],
      x + 148,
      y + 56,
      17,
      ink,
    );
  });
  small(479, 609, 322, '返回派对', gold);
}
function attackHud() {
  let name = bosses[boss],
    rush = hits === 12;
  pill(919, 165, 340, 45, navy);
  txt(
    name +
      '  ·  ' +
      (rush ? '终极反扑' : iced > 0 ? '冰封中' : '攻击阶段 ' + (phaseIndex + 1) + '/4'),
    1089,
    188,
    21,
    rush ? gold : milk,
  );
  pill(23, 154, 278, 54, navy);
  txt('♥', 53, 182, 30, coral);
  for (let i = 0; i < maxHP; i++)
    box(80 + i * 30, 169, 25, 23, 6, i < hp ? (hp <= 2 ? coral : mint) : '#51496e');
  chosen.forEach((v, i) => {
    let x = 49 + i * 55;
    oval(x, 243, 22, 22, ink);
    txt(talents[v][3], x, 242, 18, gold);
  });
  let jump = false;
  if (threat) {
    let v = threat.type,
      d = max(0, threat.at - elapsed),
      open = v === 10,
      ok = open ? abs(px - threat.safe) <= 1.38 : abs(px - threat.x) > (v === 1 ? 1.52 : 1.29);
    jump = v === 7 && d < 0.62;
    let tip =
      v === 7
        ? jump
          ? '现在跳！'
          : '准备跳跃'
        : open
          ? ok
            ? '守住绿道'
            : threat.safe === 0
              ? '进中间绿道'
              : threat.safe > 0
                ? '去右边绿道'
                : '去左边绿道'
          : v === 9
            ? '横移躲开，不能跳'
            : ok
              ? '保持位置'
              : '离开红线';
    pill(406, 153, 468, 49, jump ? '#e34625' : v !== 7 && ok ? '#08755f' : '#a51d52');
    txt(attackNames[v] + ' · ' + tip + '  ' + d.toFixed(1), 640, 179, 22, milk, 0, 435);
    if (v === 7) for (let i of [-1, 1]) txt('↑', 640 + i * 147, 443, 56, jump ? gold : cream, 7);
  }
  if (damageFlash > 0) {
    c.save();
    c.globalAlpha = damageFlash * 1.7;
    c.lineWidth = 32;
    c.strokeStyle = coral;
    c.strokeRect(0, 0, 1280, 720);
    c.restore();
  }
  if (blast > 0) sparkle(X(bx, 13.8), 300, 1 - blast / 1.05, 215, 0, 4);
  pill(971, 347, 186, 63, jump ? gold : hop > 0 ? lav : mint);
  txt(jump ? '现在跳！' : '跳跃  W', 1064, 379, 24, ink);
}
function finale() {
  if (story === 2)
    for (let i = 0; i < 56; i++) {
      let x = (i * 277) % 1280,
        y = (i * 53 + age * 203) % 730;
      oval(x, y, 12, 16, gold, 2);
      txt('¥', x, y, 17, ink);
    }
  if (story === 4 && age > 1.6) {
    c.save();
    c.globalAlpha = smooth((age - 1.6) / 0.62);
    box(0, 0, 1280, 720, 0, '#0b0b36bd');
    oval(640, 1185, 920, 718, cyan);
    oval(640, 1210, 920, 724, '#336fc6');
    for (let i = 0; i < 72; i++) txt('✦', (i * 137) % 1280, (i * 71) % 486, 9, milk);
    c.restore();
  }
  if (story === 6 || story === 1 || story === 5)
    for (let j = 0; j < 6; j++)
      sparkle(
        120 + 205 * j,
        113 + (j % 2) * 210,
        (age * 0.6 + j * 0.28) % 1,
        155,
        story === 1 ? 0 : j,
        story === 5 ? 6 : story === 6 ? 1 : 0,
      );
  if (story === 3)
    for (let j = 0; j < 8; j++)
      line(0, 60 + j * 70, 100 + 55 * sin(age * 6 + j), 120 + j * 52, gold, 5);
}
