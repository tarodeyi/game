// 开局与重开、投掷命中、跳跃、触控与键鼠输入
function clear() {
  stick = charge = null;
  keys = {};
  vel = 0;
}
function state(m) {
  mode = m;
  age = 0;
  clear();
}
function reset(roll = true) {
  stopHits();
  if (roll) newTheme();
  resetFete();
  gait = 0;
  seed ??= 324;
  state('ready');
  cardPick = -1;
  fromRace = false;
  cashOut = cardTime = 0;
  hp = maxHP = kind === 2 ? 5 : 7;
  armor = healShots = evaded = slowUntil = damageFlash = breakReady = phaseIndex = 0;
  exhausted = powerShot = false;
  hitType = 0;
  threat = null;
  paused = false;
  lift = guard = 0;
  t =
    elapsed =
    road =
    px =
    bx =
    cx =
    phase =
    vel =
    hits =
    tries =
    stars =
    boostTime =
    ft =
    impact =
    ready =
    passed =
    fall =
    combo =
    topCombo =
    flare =
      0;
  fly = null;
  launchAt = -10;
  rocket = false;
  holes = [];
  jumps = [];
  styles = [];
  boost = '';
  ev = -1;
  route = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4);
  weapons = choices.map(pick);
  pack.forEach((g, i) => (g.userData.face.material.map = icons[weapons[11 - i][1]]));
  evs = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4);
  stage = 0;
  bendSeed = random() * 6;
  drops = [];
  for (let i = 0; i < 5; i++) newRow(20 + 17 * i);
}
function newRow(z) {
  let list = shuffle([-3, 0, 3]);
  drops.push({
    z,
    items: list.map((lane, i) => ({
      lane,
      type:
        i === 0
          ? route[stage] === 6
            ? '礼盒'
            : route[stage] === 3 && random() < 0.58
              ? '火箭'
              : pick(['箭头', '磁铁', '礼盒', '火箭'])
          : '星',
    })),
  });
}
function say(s, d = 1.05) {
  feedback = s;
  ft = d;
}
function cross() {
  resetFete();
  autoShots = [];
  rocket = false;
  jumps = [];
  guard = (stars >= 24 ? 1 : 0) + (has(6) ? 1 : 0);
  state('bridge');
  launchAt = -10;
  ev = -1;
  boostTime = ft = 0;
  fly = null;
  px = 0;
  cx = 0;
  let order = [10, 6, 3, 8, 1, 5, 11, 2, 9, 4, 7, 0];
  holes = order.slice(0, 12 - hits).sort((a, b) => a - b);
  clocks = holes.map((i) => 1.12 + (i + 0.5) * 0.69);
  beep(580);
}
function boom(success) {
  if (!success && !exhausted && rescue()) return;
  finishAge = age;
  finishX = px;
  finishY = hero.position.y;
  finishCam = cx;
  finishPose = hero.rotation.z;
  fly = null;
  threat = null;
  complete(success);
  state(success ? 'win' : 'fail');
  if (success) {
    hs = max(hs, stars);
    try {
      localStorage.bridgeStar = hs;
    } catch {}
  }
  beep(success ? 780 : 105);
}
function action(dx = 0, p = 0.1) {
  if (mode === 'ready') {
    initRun(0);
    return;
  }
  if (mode === 'win' || mode === 'fail') {
    if (resultReady()) reset();
    return;
  }
  if (mode === 'bridge') {
    tapFete();
    if (hits <= 2) {
      if (age >= 3.2 && age <= 6.7 && !rocket) {
        rocket = true;
        launchAt = age;
        beep(820);
      } else if (rocket && lastTap === age) beep(lastPerfect ? 785 : 575);
      return;
    }
    let q = clocks.findIndex((v, i) => !jumps[i] && age < v + 0.17);
    if (q >= 0 && clocks[q] - age < 0.84) {
      jumps[q] = true;
      launchAt = age;
      beep(710);
    } else if (lastTap === age) beep(lastPerfect ? 785 : 575);
    return;
  }
  if (mode !== 'play' || cashOut > 0 || stun > 0 || fly || ready > 0) return;
  let i = weaponNow(),
    track =
      (has(11) && (tries + 1) % 3 === 0) ||
      (lift > 0.42 && route[stage] === 0) ||
      i === 4 ||
      i === 6 ||
      (boostTime > 0 && boost === '火箭'),
    manual = abs(dx) > 0.22;
  let auto = !manual && abs(px - bx) < 1.65 + (ev === 3 ? 1.25 : 0) + (i === 0 ? p : 0);
  let aim = track || auto ? bx : cl(px + dx, -5, 5);
  let dur = [0.53, 0.79, 0.68, 0.45, 0.5, 0.42, 0.6, 0.62, 0.84, 0.54, 0.41][i];
  fly = {
    charged: powerShot,
    wide: route[stage] === 1 && lift > 0.3,
    i,
    start: t,
    dur,
    aim,
    x: px,
    lock: track || auto,
    p,
  };
  powerShot = false;
  tries++;
  beep(285);
}
function resolve() {
  let { i, aim, lock, p, wide, charged } = fly;
  fly = null;
  let radius = [1.65 + p, 2.5, 2.2, 3, 1.4, 2.7, 1.65, 2.1, 2.4, 2.15, 2][i] + (ev === 3 ? 1.3 : 0);
  if (lock || abs(aim - bx) < radius * (wide ? 2 : 1) * (has(0) ? 1.75 : 1) + (has(4) ? 1.9 : 0)) {
    hitType = i;
    impact = 0.72;
    combo++;
    topCombo = max(combo, topCombo);
    ready = ev === 7 ? 0.16 : 0.5;
    if (hits === 12) {
      healShots++;
      stars++;
      blast = 0.72;
      if (healShots === 4) {
        healShots = 0;
        if (hp < maxHP) {
          hp++;
          say('烟花反击！恢复 1 ♥');
        } else {
          stars += 4;
          say('满血奖励！+4 ★');
        }
      } else say('烟花命中  ' + healShots + ' / 4', 0.53);
      playHit('spark');
      return;
    }
    armor += charged ? 2 : 1;
    if (armor < armorNeed()) {
      say('击碎一层护甲！再投 ' + (armorNeed() - armor) + ' 次', 0.76);
      playHit('armor', charged);
      return;
    }
    armor = 0;
    styles.push(i);
    hits++;
    playHit('basket', charged);
    if (hits === 12) {
      threat = null;
      attackAt = elapsed + 1.55;
      impact = 0;
    }

    say(
      hits === 12
        ? '金桥完成！用烟花反击回血'
        : '桥梁 +1  ·  ' +
            [
              '准点下班！',
              '睡个好觉！',
              '今晚加餐！',
              '交卷！',
              '一键拉黑！',
              '下次一定！',
              '放过自己！',
              '周一退散！',
              '一笔勾销！',
              '解冻快乐！',
              '再也不熬夜！',
            ][i],
    );
    if (has(3)) iced = 1.6;
    if (has(7)) {
      stars += 3;
      blast = 1.05;
      blockAttack();
    }
    combine(i);
    if (
      elapsed < limit &&
      ((hits === 4 && chosen.length === 1) || (hits === 8 && chosen.length === 2))
    ) {
      cashOut = 0.8;
      threat = null;
      clear();
    }
  } else {
    ready = 0.12;
    combo = 0;
    say('靠近对手，亮圈再扔！', 0.7);
    beep(130);
  }
}
function coords(e) {
  const a = surface.getBoundingClientRect();
  // 竖屏容器内画布顺时针旋转，输入坐标相应逆旋转。
  if (a.height > a.width)
    return [((e.clientY - a.top) * 1280) / a.height, ((a.right - e.clientX) * 720) / a.width];
  return [((e.clientX - a.left) * 1280) / a.width, ((e.clientY - a.top) * 720) / a.height];
}
function pause() {
  if (['play', 'bridge'].includes(mode)) {
    paused = !paused;
    clear();
  }
}
surface.onpointerdown = (e) => {
  let [x, y] = coords(e);
  surface.setPointerCapture(e.pointerId);
  const preview = mode === 'ready' && x > 855 && x < 1192 && y >= 90 && y < 151;
  if (preview || (y < 87 && x > 1108 && x <= 1192)) {
    // 第一次点音符应当开启声音。尚未成功播放时也允许一键重试。
    muted = !preview && !muted && (isMusicPlaying() || (paused && armed));
    if (!muted) unlock();
    sound();
    return;
  }
  unlock();
  if (menuEvent(x, y)) return;
  if (mode === 'play' && !paused && cashOut > 0 && y > 100) return;
  if (mode === 'play' && !paused && x > 935 && y > 320 && y < 427) {
    jumpNow();
    return;
  }
  if (y < 87 && x > 1192) {
    reset();
    return;
  }

  if (paused || (y < 87 && x > 1026)) {
    pause();
    return;
  }
  if (mode !== 'play') {
    action();
    return;
  }
  if (x < 394) {
    stick = { id: e.pointerId, x, v: cl((x - 143) / 65, -1, 1) };
    return;
  }
  if (!charge) charge = { id: e.pointerId, x, start: t, aim: 0 };
};
surface.onpointermove = (e) => {
  let [x] = coords(e);
  if (stick?.id === e.pointerId) stick.v = cl((x - 143) / 65, -1, 1);
  if (charge?.id === e.pointerId) charge.aim = cl((x - charge.x) / 47, -8, 8);
};
function release(id) {
  if (stick?.id === id) stick = null;
  if (charge?.id === id) {
    let h = charge;
    charge = null;
    action(h.aim, min(1, (t - h.start) * 1.5));
  }
}
surface.onpointerup = (e) => release(e.pointerId);
surface.onpointercancel = clear;
window.onkeydown = (e) => {
  let k = e.code;
  if (k === 'Space') e.preventDefault();
  if (e.repeat) return;
  if (k === 'KeyR') {
    reset();
    return;
  }
  if (mode === 'draft') {
    if (!selectable()) return;
    if (/^Digit[123]$/.test(k)) choose(+k[5] - 1);
    else if (k === 'ArrowLeft') focus = (focus + 2) % 3;
    else if (k === 'ArrowRight') focus = (focus + 1) % 3;
    else if (k === 'Enter' || k === 'Space') choose(focus);
    return;
  }
  if (mode === 'collection') {
    if (k === 'Escape' || k === 'Space') state('ready');
    return;
  }
  if (mode === 'ready' && ['Digit1', 'Digit2', 'Digit3', 'KeyC'].includes(k)) {
    if (k === 'KeyC') state('collection');
    else initRun(+k[5] - 1);
    return;
  }
  if ((k === 'KeyW' || k === 'ArrowUp') && mode === 'bridge' && !paused) {
    action();
    return;
  }
  if (k === 'KeyW' || k === 'ArrowUp') jumpNow();
  if (k === 'Escape' || k === 'KeyP' || paused) {
    pause();
    return;
  }
  if (cashOut) return;
  keys[k] = true;
  if (k === 'Space') {
    if (mode === 'play') charge = { id: k, start: t, aim: 0 };
    else action();
  }
};
window.onkeyup = (e) => {
  keys[e.code] = false;
  release(e.code);
};
window.onblur = () => {
  clear();
  if (!paused) pause();
  sound();
};
document.onvisibilitychange = () => {
  if (document.hidden) window.onblur();
};
