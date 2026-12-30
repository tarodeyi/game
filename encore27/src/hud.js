// 主菜单、战斗界面和结算
function pill(x, y, w, h, color = dark) {
  box(x, y, w, h, h * 0.5, color, 2);
}
function button(x, y, w, h, s) {
  pill(x, y + 6, w, h, ink);
  pill(x, y, w, h, gold);
  txt(s, x + w / 2, y + h * 0.51, h * 0.45, ink, 0, w - 25);
}
function clockHud(v) {
  let seconds = 86400 - max(1, Math.ceil(v));
  pill(497, 18, 286, 65, '#171535f5');
  txt(
    '23 : ' + (Math.floor(seconds / 60) % 60) + ' : ' + String(seconds % 60).padStart(2, '0'),
    640,
    52,
    34,
    gold,
  );
  if (mode === 'play' || mode === 'draft') {
    pill(399, 84, 482, 47, '#151536ef');
    for (let j = 0; j < 12; j++) {
      let x = 417 + j * 28,
        up = j === hits - 1 && impact > 0 ? sin((impact / 0.72) * PI) * 8 : 0,
        y = 103 - up;
      box(x, y, 26, 13, 3, j < hits ? '#ed7442' : '#534775');
      box(x, y - 4, 26, 11, 3, j < hits ? gold : '#8373a6');
      if (j === 3 || j === 7) txt('✦', x + 13, y + 4, 22, j < hits ? mint : gold, 4);
    }
    txt('搭桥 ' + hits + '/12', 810, 108, 21, milk);
  }
}
function topButtons() {
  for (let [x, s] of [
    [1068, paused ? '▶' : 'Ⅱ'],
    [1152, muted ? '静' : '♪'],
    [1232, '↻'],
  ]) {
    oval(x, 51, 31, 31, '#171537df', 2);
    txt(s, x, 52, 30, milk);
  }
}
function hud() {
  const drafting = mode === 'draft';
  let zone = route[stage],
    pre = mode === 'ready',
    run = mode === 'play' || drafting;
  if (zone === 2 && mode === 'play')
    for (let j = 0; j < 49; j++)
      oval(
        (j * 231 + t * 23) % 1280,
        (j * 71 + t * (53 + (j % 41))) % 720,
        1 + (j % 3),
        1 + (j % 3),
        '#ffffffcc',
      );
  if (drafting) {
    const opacity =
      cardPick < 0 ? (fromRace ? 1 - smooth(age / 0.32) : 0) : smooth((cardTime - 0.52) / 0.51);
    if (!opacity) {
      pickHud();
      return;
    }
    c.save();
    c.globalAlpha = opacity;
  }
  if (mode === 'collection') {
    bookHud();
    return;
  }
  if (mode === 'win' || mode === 'fail') {
    endScreen();
    return;
  }
  if (ev === 0) box(0, 0, 1280, 720, 0, '#0b002c83');
  if (pre) {
    let grad = c.createLinearGradient(0, 0, 735, 0);
    grad.addColorStop(0, '#102937ee');
    grad.addColorStop(0.5, '#102937b0');
    grad.addColorStop(1, '#10293700');
    box(0, 0, 850, 720, 0, grad);
    pill(52, 53, 299, 41, '#b74939');
    txt('12.31    ✦    ' + env.name, 201, 74, 22, milk);
    c.save();
    c.translate(258, 210);
    c.rotate(-0.044);
    c.shadowColor = '#13222daf';
    c.shadowOffsetY = 5;
    c.shadowBlur = 5;
    txt('别把烦恼', 0, -50, 90, milk, 9, 456);
    txt('带进 2027', 5, 50, 97, gold, 10, 474);
    c.restore();
    txt('✦', 469, 99, 34, milk, 3);
    txt('✦', 495, 134, 17, gold, 2);
    txt('70 秒跨年  ·  追逐 60 秒 + 烟花 10 秒', 253, 352, 25, milk, 5, 455);
    txt('A / D  横移    ·    空格  投掷    ·    W  跳跃', 254, 394, 19, mint, 4, 440);
    button(48, 434, 408, 82, '经典跨年   →');
    small(49, 542, 195, '今日挑战', mint);
    small(260, 542, 195, '地狱模式', coral);
    small(49, 619, 406, '纪念册  ' + book.ends.length + ' / 7    ·    更换装扮', milk);
    pill(862, 24, 219, 54);
    txt('累计 ★  ' + book.stars, 970, 52, 24, gold);
    oval(1152, 51, 31, 31, navy, 3);
    txt(muted ? '静' : '♪', 1152, 51, 28, milk);
    const label = muted ? '点按取消静音' : isMusicPlaying() ? '正在播放' : '点按试听';
    pill(857, 94, 328, 48, '#142e3ff2');
    txt('♫  ' + scores[theme].name + ' · ' + label, 1021, 119, 21, muted ? milk : gold, 0, 305);
    return;
  }
  if (run) {
    let x = X(bx, 13.8),
      y = Y(1.8, 13.8),
      h = X(px, 7),
      hy = Y(hero.position.y + 1, 7),
      i = weaponNow();
    if (impact > 0) {
      let q = 1 - impact / 0.72,
        f = hitType;
      sparkle(x, y, q, 147, f % 7, f);
      if (f === 6 || f === 7 || f === 3)
        item(f, x, y - 70 - q * 65, 1.08 - q * 0.4, 0.35 * sin(q * 16));
      if (f === 9 || f === 1)
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          c.arc(x, y, 34 + q * 77 + j * 18, 0, 2 * PI);
          c.strokeStyle = f === 9 ? cyan : gold;
          c.lineWidth = 4;
          c.stroke();
        }
      if (f === 4 || f === 0)
        for (let j = -1; j <= 1; j++) {
          let u = x + j * 147 * sin(PI * q),
            v = y - 45 - q * 93 + abs(j) * 36;
          pill(u - 68, v - 19, 136, 38, milk);
          txt(f === 4 ? '在吗？' : '改一下？', u, v, 21, ink);
        }
    }
    if (fly) {
      let k = cl((t - fly.start) / fly.dur, 0, 1),
        a = fly.i,
        u = X(fly.lock ? bx : fly.aim, 13.8),
        v = X(fly.x, 7) + 60;
      let bx1 = v + (u - v) * k,
        by = hy + (y - hy) * k - 173 * sin(k * PI);
      if (a === 7) {
        bx1 = u;
        by = -80 + (y + 80) * k * k;
      }
      if (a === 8) bx1 += 125 * sin(k * PI);
      if (a === 2) by = hy + (Y(0, 13.8) - hy) * k - 36 * sin(k * PI);
      if (a === 1 && k > 0.62) {
        bx1 = u;
        by = y + 12 * sin(t * 45);
      }
      if (has(4)) item(a, bx1 + (px > bx ? -97 : 97), by, 0.65, k * 6);
      if ([3, 5, 10].includes(a))
        for (let j of a === 3 ? [-2, -1, 1, 2] : [-1, 1])
          item(a, bx1 + sin(k * PI) * j * 61, by + j * 12, 0.48, k * 5);
      if (hits === 12) {
        line(v, hy, bx1, by, gold, 5);
        txt('✦', bx1, by, 58, milk, 5);
      } else
        item(
          a,
          bx1,
          by,
          (a === 6 ? 0.5 + k : a === 7 ? 1.53 : 0.69 + 0.34 * fly.p) * (has(0) ? 1.6 : 1),
          k * 6.28,
        );
    } else if (ready <= 0) {
      if (hits === 12) {
        txt('✦', h + 63, hy - 12, 68, gold, 6);
      } else item(i, h + 65, hy - 13, 0.6, -0.19);
      let lock =
        (has(11) && (tries + 1) % 3 === 0) ||
        abs(px - bx) < 1.65 + (ev === 3 ? 1.25 : 0) ||
        i === 6 ||
        i === 4 ||
        (lift > 0.42 && zone === 0) ||
        (boostTime > 0 && boost === '火箭');
      if (charge && abs(charge.aim) > 0.22) {
        let u = X(cl(px + charge.aim, -5, 5), 13.8);
        for (let j = 1; j <= 12; j++) {
          let k = j / 12;
          oval(h + 58 + (u - h - 58) * k, hy + (y - hy) * k - 157 * sin(k * PI), 5, 5, gold, 1);
        }
        lock = abs(u - x) < 85;
      }
      c.strokeStyle = lock ? mint : milk;
      c.lineWidth = 5;
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.arc(x, y, 104, (j * PI) / 2 + 0.46, (j * PI) / 2 + 1.11);
        c.stroke();
      }
      if (!threat) txt(lock ? '已瞄准 · 扔！' : '追上对手', x, y - 125, 23, lock ? mint : milk, 5);
    }
    pill(22, 20, 257, 59);
    txt('0' + (stage + 1) + '  ' + zones[zone], 150, 50, 24, cream);
    pill(294, 20, 125, 59);
    txt('★ ' + stars, 356, 50, 26, gold);
    clockHud(limit - elapsed + 10);
    attackHud();
    if (elapsed - flare < 2.4) {
      pill(21, 94, 366, 44, '#272046f2');
      txt(zoneTips[zone], 204, 116, 19, mint, 0, 338);
    }
    txt(stars >= 24 ? '护盾就绪' : '24 星换护盾', 355, 82, 16, mint, 4);
    if (ev >= 0) {
      pill(24, 94, 324, 44, '#af2957');
      txt(events[ev] + ' · ' + hints[ev], 186, 116, 19, milk, 0, 298);
    }
    if (boostTime > 0)
      txt(
        { 磁铁: '好运磁铁', 火箭: '火箭追踪', 箭头: '加速冲刺' }[boost] +
          ' ' +
          boostTime.toFixed(1) +
          's',
        1125,
        129,
        22,
        cyan,
        5,
      );
    if (cashOut || (drafting && fromRace && cardPick < 0)) {
      const q = 1 - cashOut / 0.8;
      c.save();
      c.globalAlpha *= smooth(q * 5);
      pill(436, 510 + 16 * (1 - q), 408, 62, navy);
      txt('第 ' + hits + ' 段桥点亮  ·  天赋升级', 640, 542 + 16 * (1 - q), 26, gold);
      c.restore();
    } else if (!drafting && limit - elapsed < 3.1) {
      c.save();
      c.globalAlpha = smooth((3.1 - limit + elapsed) / 0.45);
      pill(413, 520, 454, 57, navy);
      txt('登桥放烟花  ·  ' + Math.ceil(limit - elapsed) + ' 秒', 640, 550, 26, mint);
      c.restore();
    } else if (!drafting && ft > 0) txt(feedback, 640, 552, 28, gold, 6, 582);
    oval(143, 559, 101, 101, '#1511399c', 3);
    txt('◀       ▶', 143, 560, 31, milk);
    oval(143 + (stick?.v || vel) * 57, 559, 40, 40, '#beb2fa', 4);
    txt('移动  A / D', 143, 691, 21, milk, 4);
    oval(1132, 563, 99, 99, ink);
    oval(1132, 554, 95, 95, charge ? mint : gold, 4);
    txt(charge ? '松手' : '投掷', 1132, 554, 40, ink);
    txt('点击 / 拖动 / 空格', 1132, 690, 21, milk, 4);
    pill(430, 615, 420, 87);
    if (hits < 12) {
      txt(hits + 1 + ' 月  ·  ' + weapons[hits][0], 640, 643, 24, milk);
      txt(
        (powerShot ? '闪避破甲 ×2' : skills[i]) + '  ·  护甲 ' + (armorNeed() - armor) + ' 层',
        640,
        677,
        20,
        powerShot ? gold : mint,
      );
    } else {
      txt('烟花反击   ' + healShots + ' / 4', 640, 643, 26, gold);
      txt('每命中 4 次回 1 ♥，坚持到倒计时', 640, 676, 19, milk);
    }
  } else {
    bridgeHud();
  }
  topButtons();
  if (drafting) {
    c.restore();
    pickHud();
    return;
  }
  if (paused) {
    box(0, 0, 1280, 720, 0, '#120b38b8');
    txt('跨年暂停中', 640, 305, 59, milk, 6);
    button(469, 394, 342, 76, '继续追逐');
  }
}
function endScreen() {
  let ok = mode === 'win',
    show = smooth((age - (ok ? 1.63 : 0.72)) / 0.67);
  c.save();
  c.globalAlpha = show;
  box(0, 0, 1280, 720, 0, ok ? '#130a3abb' : '#170f38c9');
  c.restore();
  if (ok) {
    paintFete(10 + age);
    finale();
    for (let j = 0; j < styles.length; j++) {
      let q = (age - j * 0.25) % 3.4;
      if (q >= 0 && q < 1.65) {
        let k = styles[j];
        sparkle(
          105 + ((j * 293) % 1090),
          87 + ((j * 161) % 305),
          q / 1.65,
          122 + (j % 4) * 24,
          [2, 0, 4, 5, 3, 0, 5, 1, 0, 2, 6][k],
          k,
        );
      }
    }
    for (let j = 0; j < 120; j++) {
      let x = (j * 179 + sin(t * 3 + j) * 39) % 1280,
        y = (j * 211 + t * 96) % 732;
      line(x, y, x + sin(t * 6 + j) * 7, y + 6, pal[j % 6], 4);
    }
  }
  if (ok) {
    const p = smooth(age / 0.47);
    c.save();
    c.globalAlpha = p * (1 - show);
    txt('00 : 00 : 00', 640, 83, 36, mint, 6);
    txt('新年快乐！', 640, 196 + 26 * (1 - p), 74, gold, 11, 770);
    txt('好了，都扔掉了。 2027，轻装上阵！', 640, 571, 32, milk, 6, 820);
    c.restore();
    for (let i of [-1, 1]) sparkle(640 + i * 321, 276, age / 1.67, 178, i > 0 ? 0 : 2, 4);
  } else {
    c.save();
    c.globalAlpha = smooth(age / 0.21) * (1 - show);
    txt(exhausted ? '先歇一歇…' : '差一点！', 640, 284, 49, cream, 7);
    c.restore();
  }
  c.save();
  c.globalAlpha = show;
  c.translate(0, 28 * (1 - show));
  txt(
    ok ? '2027' : exhausted ? '生命耗尽' : '差一点就跨年了',
    640,
    155,
    ok ? 135 : 75,
    gold,
    12,
    950,
  );
  txt(
    ok
      ? (newEnd ? '新结局  ·  ' : '') + endings[story]
      : exhausted
        ? '横移避开红线，时针扫来时跳跃'
        : hits <= 2
          ? '下次看准金色区，抓住火箭'
          : '再扔掉几件烦恼，桥就更好走了',
    640,
    274,
    ok ? 57 : 36,
    milk,
    8,
    910,
  );
  txt(
    ok
      ? shells[grade()] +
          '  ·  点燃 ' +
          lit +
          '/10  ·  最长连击 ' +
          bestChain +
          '  ·  +' +
          earned +
          ' ★'
      : '闪避 ' + evaded + ' 次   ·   受击 ' + losses + ' 次',
    640,
    354,
    30,
    milk,
    5,
    650,
  );
  c.restore();
  const stats = smooth((age - (ok ? 1.99 : 1.16)) / 0.49);
  c.save();
  c.globalAlpha = stats;
  c.translate(0, 32 * (1 - stats));
  pill(242, 411, 796, 74);
  txt(
    '搭桥 ' +
      hits +
      '/12     最高连中 ' +
      topCombo +
      '     好运 ★ ' +
      stars +
      '     成功纪录 ★ ' +
      hs,
    640,
    449,
    26,
    milk,
    0,
    746,
  );
  txt(
    kind === 1
      ? book.daily[day]
        ? '今日挑战完成！'
        : '今日目标：' + missions[dayGoal] + '并通关'
      : '本局入账 ★ ' +
          stars * (kind === 2 ? 2 : 1) +
          '   ·   已收集 ' +
          book.ends.length +
          ' / 7 种结局',
    640,
    520,
    23,
    mint,
    4,
    840,
  );
  c.restore();
  const buttons = smooth((age - (ok ? 2.25 : 1.48)) / 0.37);
  c.save();
  c.globalAlpha = buttons;
  c.translate(0, 20 * (1 - buttons));
  small(344, 572, 267, '返回首页');
  small(662, 572, 267, '再来一局  ↻', gold);
  c.restore();
}
let last = performance.now();
