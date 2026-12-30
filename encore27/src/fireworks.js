// 倒数十秒的节奏判定、连击、烟花和过桥提示
// One optional timing target per second. Jump and rescue always get the same press.
const shells = ['蒲公英', '心愿花', '星环花', '金色瀑布'];
let lit = 0,
  chain = 0,
  bestChain = 0,
  earned = 0,
  beatState = [],
  echoes = [],
  lastTap = -1,
  lastPerfect = false,
  beatIndex = -1;
function resetFete() {
  lit = chain = bestChain = earned = 0;
  beatState = [];
  echoes = [];
  beatIndex = -1;
  lastTap = -1;
  lastPerfect = false;
}
function grade() {
  return min(3, Math.floor(hits / 4));
}
function flareAt(n, when, manual) {
  const family = grade(),
    item = styles[n % max(1, styles.length)] ?? n;
  const left = n % 2 ? 1 : -1,
    x = 640 + left * (308 + ((n * 61) % 134)),
    y = 158 + ((n * 53) % 115);
  let strength = manual ? 1.16 : 0.74;
  echoes.push({
    time: when,
    x,
    y,
    r: (115 + 13 * family) * strength,
    kind: family,
    color: (item + n + theme) % 6,
    manual,
  });
  if (manual && family >= 2)
    echoes.push({
      time: when + 0.13,
      x: 1280 - x,
      y: y + 44,
      r: 96 + family * 8,
      kind: family - 1,
      color: (item + 3) % 6,
      manual,
    });
  if (manual && family === 3)
    echoes.push({
      time: when + 0.26,
      x: x + left * 85,
      y: y - 49,
      r: 76,
      kind: 0,
      color: 0,
      manual,
    });
}
function tapFete() {
  let n = Math.floor(age),
    d = abs(age - n - 0.5);
  if (n > 9 || beatState[n] || d > 0.3) return;
  beatState[n] = true;
  lit++;
  chain++;
  bestChain = max(bestChain, chain);
  lastPerfect = d < 0.14;
  lastTap = age;
  let points = (lastPerfect ? 2 : 1) + (chain % 3 === 0 ? 2 : 0);
  earned += points;
  stars += points;
  flareAt(n, age, true);
  fireworkSound();
}
function advanceFete() {
  const n = Math.floor(age);
  if (n !== beatIndex) {
    if (beatIndex >= 0 && !beatState[beatIndex]) chain = 0;
    beatIndex = n;
  }
  // Every cleared month sends one small automatic firework, even without input.
  for (let j = 0; j < hits; j++) {
    let at = 0.19 + (j * 9.44) / max(1, hits);
    if (!autoShots[j] && age >= at) {
      autoShots[j] = true;
      flareAt(j + 3, age, false);
    }
  }
}
let autoShots = [],
  crackle;
function fireworkSound() {
  if (!ac || muted || ac.state !== 'running') return;
  if (!crackle) {
    crackle = ac.createBuffer(1, Math.ceil(ac.sampleRate * 0.66), ac.sampleRate);
    const data = crackle.getChannelData(0);
    for (let j = 0; j < data.length; j++) data[j] = 2 * Math.random() - 1;
  }
  const now = ac.currentTime,
    src = ac.createBufferSource(),
    filter = ac.createBiquadFilter(),
    v = ac.createGain();
  src.buffer = crackle;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1300, now);
  filter.frequency.exponentialRampToValueAtTime(145, now + 0.35);
  v.gain.setValueAtTime(0.001, now);
  v.gain.linearRampToValueAtTime(0.135, now + 0.012);
  v.gain.exponentialRampToValueAtTime(0.001, now + 0.61);
  src.connect(filter).connect(v).connect(ac.destination);
  src.start();
}
function paintFete(now) {
  const shades = ['#ffcb66', '#ff96ab', '#88f4eb', '#ffb475', '#cbb0ff', '#fff3b6'];
  c.save();
  for (let e of echoes) {
    const { x, y, r, kind, color, manual } = e,
      q = (now - e.time) / 1.55,
      col = shades[color];
    if (q < 0 || q >= 1) continue;
    let glow = c.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, col + '70');
    glow.addColorStop(1, col + '00');
    c.globalAlpha = (1 - q) ** 2;
    oval(x, y, r, r, glow);
    let count = manual ? 72 : 38;
    const d = 1 - (1 - q) ** 3,
      gravity = q * q * (kind === 3 ? 143 : 65);
    c.globalAlpha = (1 - q * q) * (manual ? 1 : 0.87);
    for (let j = 0; j < count; j++) {
      let a = (2 * PI * j) / count,
        dx = sin(a),
        dy = cos(a),
        rad = r * (0.93 + 0.07 * sin(j * 37));
      if (kind === 1) {
        dx = sin(a) ** 3;
        dy = -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16;
      }
      if (kind === 2) {
        if (j % 2) {
          dy = dy * 0.32 - dx * 0.34;
          rad *= 1.21;
        } else rad *= 0.59;
      }
      if (kind === 3) {
        rad *= 0.64 + 0.4 * abs(sin(31 * j));
        dy -= 0.22;
      }
      if (kind === 0 && j % 3 === 0) rad *= 0.61;
      let u = x + dx * rad * d,
        v = y + dy * rad * d + gravity;
      let f = kind === 3 ? (j % 3 ? gold : cream) : j % 3 ? col : cream;
      const trail = 0.16 * (1 - q) + 0.023;
      line(
        u - dx * rad * trail,
        v - dy * rad * trail - gravity * (kind === 3 ? 0.33 : 0.15),
        u,
        v,
        f,
        manual ? 2.78 : 1.75,
      );
      if (j % 3 === 0) oval(u, v, manual ? 2.4 : 1.44, manual ? 2.4 : 1.44, cream);
    }
  }
  c.restore();
}
function bridgeHud() {
  const n = Math.floor(age),
    rem = 10 - n,
    f = age - n,
    j = clocks.findIndex((v, i) => !jumps[i]),
    d = clocks[j] - age;
  const urgent = !rocket && hits > 2 && j >= 0 && d < 0.84,
    needRocket = hits <= 2 && !rocket;
  paintFete(age);
  pill(25, 23, 320, 57);
  txt('金桥 ' + hits + '/12   ·   ' + shells[grade()], 185, 52, 23, gold);
  pill(25, 90, 259, 47);
  txt('点燃 ' + lit + '/10     +' + earned + ' ★', 155, 114, 21, milk);
  if (guard && hits > 2) {
    pill(25, 147, 188, 40);
    txt('好运护盾 ×' + guard, 119, 167, 19, mint);
  }
  oval(640, 94, 74, 74, dark, 3);
  txt(rem, 640, 82, 73, cream);
  txt(
    ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN'][rem],
    640,
    135,
    20,
    gold,
  );
  let pulse = 1 - abs(f - 0.5) * 2;
  c.beginPath();
  c.arc(640, 94, 71, -PI * 0.5, PI * (2 * f - 0.5));
  c.strokeStyle = gold;
  c.lineWidth = 6;
  c.stroke();
  if (age - lastTap < 0.72) {
    let r = (age - lastTap) / 0.72;
    c.save();
    c.globalAlpha = 1 - r * r;
    txt(
      (lastPerfect ? '完美！' : '点亮！') + (chain > 1 ? ' ×' + chain : ''),
      866,
      322 - r * 52,
      34,
      gold,
      6,
    );
    c.restore();
  }
  if (needRocket && age >= 2.5) {
    pill(316, 527, 648, 64);
    box(537, 537, 206, 44, 18, gold);
    oval(342 + age * 60, 559, 12, 23, cream, 3);
    txt('进入金色区，点击或按空格抓火箭！', 640, 642, 31, milk, 6, 700);
    return;
  }
  if (urgent) for (let i of [-1, 1]) txt('↑', 640 + 130 * i, 451, 76, gold, 8);
  if (ft > 0) txt(feedback, 225, 361, 27, mint, 6);
  const special = urgent
    ? '现在跳！  ·  同时点火'
    : beatState[n]
      ? '已点燃  ·  等下一拍'
      : '光点到金色区时，点按或空格';
  c.save();
  c.translate(1030, 605);
  c.scale(0.79, 0.92);
  c.translate(-640, -610);
  pill(353, 541, 574, 139, '#172e40f0');
  txt(special, 640, 579, 28, urgent ? gold : milk, 0, 524);
  box(398, 617, 484, 17, 9, '#516979');
  box(495, 616, 290, 19, 10, '#d89143');
  box(573, 613, 134, 25, 11, gold);
  oval(
    398 + 484 * (n % 2 ? 1 - f : f),
    626,
    12 + 4 * pulse,
    12 + 4 * pulse,
    beatState[n] ? mint : cream,
    3,
  );
  for (let i = 0; i < 10; i++)
    oval(501 + 31 * i, 658, 5, 5, beatState[i] ? gold : i === n ? milk : '#567183');
  c.restore();
  if (needRocket) txt('先放烟花，再抓火箭！', 1030, 510, 23, cream, 5);
  if (j >= 0 && hits > 2 && !rocket) {
    pill(26, 573, 294, 65);
    txt(
      urgent ? '现在起跳！' : '前方还有 ' + (clocks.length - j) + ' 处缺口',
      173,
      606,
      25,
      urgent ? gold : cream,
    );
  }
}
