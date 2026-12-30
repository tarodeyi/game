// 初始化、道具、桥面缺口、逐帧模拟和 3D 渲染
reset();
wear(book.skin);

function bend(z) {
  return mode === 'play' || mode === 'ready' || mode === 'draft' || (mode === 'fail' && exhausted)
    ? (max(0, z - 13) ** 2 / (z + 8)) *
        (0.24 * sin(road * 0.037 + bendSeed) + 0.13 * sin(road * 0.071))
    : 0;
}
function X(x, z) {
  return 640 + ((x - cx) * 720) / z;
}
function Y(y, z) {
  return 212 + ((3.82 - y) * 720) / z;
}
function sparkle(x, y, q, r, h, k = 0) {
  if (q < 0 || q >= 1) return;
  c.save();
  c.globalAlpha = (1 - q * q) * 0.93;
  c.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 68; j++) {
    let a = (PI * 2 * j) / 68,
      d = r * Math.sqrt(q) * (j % 2 ? 0.72 : 1),
      u = cos(a) * d,
      v = sin(a) * d;
    if (k === 4) {
      u = d * sin(a) ** 3;
      v = (-d * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))) / 16;
    }
    if (k === 1 && j % 5 === 0) {
      u *= 0.64;
      v *= 0.64;
    }
    if (k === 2) {
      u *= 0.78 + 0.21 * cos(a * 5);
      v *= 0.78 + 0.21 * cos(a * 5);
    }
    if (k === 7) {
      u *= 0.8 + 0.2 * cos(a * 8);
      v *= 0.8 + 0.2 * cos(a * 8);
    }
    if (k === 10) {
      u += sin(q * 8) * r * 0.25;
      v += r * q * 0.55;
    }
    if (k === 6) {
      v += sin(a * 6) * d * 0.21;
      u += cos(a * 6) * d * 0.23;
    }
    if (k === 8) {
      v *= 0.45;
      u *= 0.74;
    }
    if (k === 3) {
      u *= 0.6;
      v *= 1.24;
    }
    let f = pal[(h + (j % 4 === 0 ? 2 : 0)) % 7];
    line(x + u * 0.8, y + v * 0.8 + q * q * 41, x + u, y + v + q * q * 41, f, 1.9);
    if (j % 3 === 0) oval(x + u, y + v + q * q * 41, 2.1, 2.1, milk);
  }
  if (k === 6) {
    for (let b of [-1, 1]) oval(x + b * r * 0.33, y - r * 0.15, r * 0.065, r * 0.105, gold);
    c.beginPath();
    c.arc(x, y, r * 0.49, 0.39, PI - 0.39);
    c.strokeStyle = gold;
    c.lineWidth = 3;
    c.stroke();
  }
  if (k === 8) txt('¥', x, y, 42, gold);
  if (k === 9) txt('❄', x, y, 54, cyan);
  if (k === 1) {
    line(x, y, x, y - r * Math.sqrt(q) * 0.65, gold, 3);
    line(x, y, x + r * q * 0.32, y, cream, 3);
  }
  c.restore();
}

function gift(x, y, z, k, f) {
  block(x, y + k * 0.5, z, k, k, k, f);
  block(x, y + k, z, k * 1.1, k * 0.2, k * 1.08, f);
  glow(x, y + 0.55 * k, z, 0.19 * k, 1.13 * k, 1.1 * k, gold);
  for (let i of [-1, 1])
    ball3(x + i * k * 0.17, y + 1.19 * k, z, 0.22 * k, 0.13 * k, 0.14 * k, gold, i * 0.4);
}

function processDrops(dt, speed) {
  for (let row of drops) {
    row.z -= speed * dt;
    if (row.z < 7.68 && !row.used) {
      row.used = true;
      let d = row.items.find((d) => abs(d.lane - px) < 1.22);
      if (has(1) || (boostTime > 0 && boost === '磁铁'))
        stars += row.items.filter((a) => a !== d && a.type === '星').length;
      if (d) {
        let v = d.type === '礼盒' ? pick(['箭头', '火箭', '磁铁', '大礼包']) : d.type;
        if (v === '星' || v === '大礼包') {
          stars +=
            (v === '星' ? 1 : 5) * (ev === 5 || (route[stage] === 5 && d.lane === 0) ? 2 : 1);
          if (v !== '星') say('好运大礼包  +5 ★');
          beep(900);
        } else {
          boost = v;
          boostTime = v === '箭头' ? 2.7 : v === '火箭' && route[stage] === 3 ? 7 : 4;
          beep(650);
        }
      }
    }
  }
  while (drops[0].z < 3) {
    drops.shift();
    newRow(drops[drops.length - 1].z + 14 + random() * 7);
  }
}
function presents() {
  for (let row of drops)
    if (row.z < 58 && !row.used)
      for (let d of row.items) {
        let z = row.z,
          x = d.lane + bend(z),
          y = 0.86 + 0.15 * sin(t * 4 + x);
        if (d.type === '星') {
          star(x, y, z, 1, 1, 1, gold, 0.18 * sin(t * 4 + x), 0, 0.52 * sin(t * 4));
          if (ev === 5) block(x, y, z + 0.1, 0.73, 0.94, 0.16, red);
        } else if (d.type === '火箭') {
          tube(x, y, z, 0.24, 0.91, 0.24, red);
          tree(x, y + 0.63, z, 0.38, 0.49, 0.38, gold);
          bulb(x, y - 0.61, z, 0.16, 0.29, 0.17, gold);
        } else if (d.type === '箭头') {
          for (let j = 0; j < 3; j++)
            for (let a of [-1, 1])
              glow(x + a * 0.36, 0.06, z + j * 0.61, 0.86, 0.075, 0.24, mint, 0, 0, 0.49 * a);
        } else if (d.type === '磁铁') {
          hoop(x, y, z, 0.47, 0.47, 0.47, cyan);
          for (let i of [-1, 1]) block(x + i * 0.23, y, z, 0.16, 0.63, 0.22, i > 0 ? red : cyan);
          block(x, y - 0.3, z, 0.54, 0.18, 0.2, cyan);
        } else gift(x, y - 0.44, z, 0.86, pink);
      }
}
function bridge() {
  const runTime =
    mode === 'bridge' ? age : finishAge + (mode === 'win' ? 0.26 * rise(age / 0.87) : 0);
  let pos = ((runTime - 1.12) * 7) / 0.69,
    finish = 7 + 84 - pos;
  if (pos < 6) {
    block(0, -0.32, 7 - pos - 10, 12, 0.6, 20, env.deck);
    for (let i = 0; i < 7; i++)
      boards(0, 0.003, 7 - pos - 1.49 - 3 * i, 11.96, 3.01, 1, env.deck, 0, -PI / 2);
  }
  for (let j = 0; j < 12; j++) {
    let z = 7 + (j + 0.5) * 7 - pos,
      off = holes.includes(j);
    if (z < 1) continue;
    if (!off) {
      let rise = max(0, 1 - runTime * 2 + j * 0.07);
      block(0, -0.31 - rise * 4, z, 7.2, 0.6, 6.89, '#ff9e3d');
      glow(0, 0.01 - rise * 4, z, 6.7, 0.05, 6.64, '#e5ad5e');
      for (let u = -2; u <= 2; u++)
        glow(0, 0.046 - rise * 4, z + u * 1.35, 6.62, 0.01, 0.033, '#cb8148');
      for (let u of [-1, 1]) glow(u * 2.95, 0.05 - rise * 4, z, 0.06, 0.02, 6.7, cream);
      for (let i of [-1, 1]) {
        glow(i * 3.38, 0.18 - rise * 4, z, 0.16, 0.36, 6.95, cream);
        bulb(i * 3.42, 0.57 - rise * 4, z, 0.21, 0.24, 0.21, cream);
      }
    } else {
      for (let i of [-1, 1]) {
        glow(i * 3.5, 0.01, z, 0.12, 0.06, 6.9, coral);
        glow(0, 0.035, z + i * 3.24, 7, 0.065, 0.17, coral);
      }
      if (hits > 2 && hits < 9) {
        tube(0, -0.58, z, 1.56, 0.45, 1.56, pink);
        hoop(0, -0.33, z, 1.4, 1.4, 1.4, gold, 0, PI / 2);
      }
    }
  }
  block(0, -0.4, finish + 13, 18, 0.78, 26, env.deck);
  for (let j = 0; j < 7; j++) {
    for (let a of [-1, 1]) {
      let z = finish + j * 3;
      if (z > 1) {
        block(a * 7.2, 0.21, z, 0.24, 0.5, 3.03, env.rail);
        lamp(a * 7.2, z, j);
        glow(a * 3.3, 0.017, z, 0.064, 0.03, 3, env.light);
      }
    }
    if (finish + 3 * j > 1)
      boards(0, 0.004, finish + 3 * j + 1.5, 17.98, 3.015, 1, env.deck, 0, -PI / 2);
  }
  for (let i of [-1, 1]) {
    glow(i * 5, 3.7, finish + 2, 0.45, 7.4, 0.57, cyan);
    for (let k = 0; k < 9; k++) {
      gift(i * (5 + k), 0, finish + 4, 1 + sin(k) * 0.35, pal[k % 6]);
    }
  }
  banner('★  2027  ★', 0, 7, finish + 2, 13, 3.25, navy, gold);
}
function step(dt) {
  if (cashOut > 0 && mode === 'play') {
    cashOut = max(0, cashOut - dt);
    impact = max(0, impact - dt);
    ft = max(0, ft - dt);
    blast = max(0, blast - dt);
    gait += dt * cashOut * 13;
    t += dt * (0.06 + 0.6 * cashOut);
    road += dt * cashOut * 4;
    hop = max(0, hop - dt);
    if (!cashOut) drawCards();
    return;
  }
  t += dt;
  age += dt;
  ready = max(0, ready - dt);
  boostTime = max(0, boostTime - dt);
  ft -= dt;
  impact = max(0, impact - dt);
  if (mode === 'play') {
    hop = max(0, hop - dt);
    blast = max(0, blast - dt);
    stun = max(0, stun - dt);
    elapsed = min(limit, elapsed + dt);
    let prev = stage;
    stage = min(3, Math.floor(elapsed / (limit / 4)));
    if (prev !== stage) {
      flare = elapsed;
      drops
        .filter((row) => row.z > 16)
        .forEach((row) => {
          if (route[stage] === 6) row.items[0].type = '礼盒';
          if (route[stage] === 3) row.items[0].type = '火箭';
        });
    }
    ev =
      elapsed - flare > 2.4 + stage * 0.12 && elapsed - flare < 6.9
        ? evs[stage]
        : elapsed - flare > 9.1 && elapsed - flare < 12.6
          ? evs[(stage + 2) % 4]
          : -1;
    let zone = route[stage],
      speed =
        (9 + hits * 0.48) *
        (zone === 7 ? 1.28 : 1) *
        (boostTime > 0 && boost === '箭头' ? 1.58 : 1);
    lift =
      zone === 0
        ? max(0, sin(elapsed * 1.72)) * 1.13
        : zone === 1
          ? abs(sin(elapsed * 3.35)) * 0.72
          : 0;
    road += dt * speed * (ev === 4 ? -0.68 : 1);
    processDrops(dt, speed);
    gait += dt * (8 + speed * 0.36);
    let input =
      stick?.v ?? (keys.KeyD || keys.ArrowRight || 0) - (keys.KeyA || keys.ArrowLeft || 0);
    vel += (input - vel) * min(1, dt * (zone === 2 ? 5 : 21));
    px = cl(px + vel * dt * 7.95 * (has(2) ? 1.4 : 1) * (stun > 0 ? 0.27 : 1), -4.18, 4.18);
    if (!iced)
      phase +=
        dt * (1.11 + 0.12 * stage) * (kind === 2 ? 1.31 : 1) * (ev === 4 ? -1 : ev === 2 ? 0.2 : 1);
    if (!iced) bx = 3.54 * (zone === 4 ? (Math.asin(sin(phase)) * 2) / PI : sin(phase));
    if (!iced && has(8)) bx = bx * 0.55 + px * 0.45;
    syncBoss(dt);
    if (mode !== 'play') return;
    if (fly && t - fly.start >= fly.dur) resolve();
    if (mode === 'draft' || cashOut) return;
    if (elapsed >= limit) cross();
  } else if (mode === 'bridge') {
    advanceFete();
    gait += dt * 12.6;
    if (hits <= 2) {
      if (age > 6.7 && !rocket) boom(false);
    } else
      for (let j = 0; j < clocks.length; j++)
        if (age > clocks[j] + 0.17 && !jumps[j]) {
          if (guard) {
            guard--;
            jumps[j] = true;
            launchAt = age;
            beep(855);
            say('好运护盾救了你！', 1.1);
          } else {
            boom(false);
            break;
          }
        }
    if (mode === 'bridge' && age >= 10) boom(true);
    else if (mode === 'bridge' && Math.floor(age) !== Math.floor(age - dt))
      beep(age > 6 ? 740 : 400);
  } else if (mode === 'win' || mode === 'fail') fall = min(1, age * 1.55);
  cx += (px * 0.83 + 0.92 - cx) * min(1, dt * 7);
  if (mode !== 'play') cx = mode === 'ready' ? -1.35 : mode === 'fail' ? finishCam : 0;
}
function models() {
  let active = mode === 'play' || mode === 'draft' || (mode === 'fail' && exhausted),
    pre = mode === 'ready',
    crossing = mode === 'bridge',
    running = active || crossing;
  let a = running ? gait : t * 14,
    jump = 0,
    dance = ev === 2,
    ih = hitType,
    r = sin((PI * impact) / 0.72);
  if (active)
    jump =
      lift ||
      (ev === 1
        ? 1.75 * abs(sin(t * 3.4))
        : boostTime > 0 && boost === '火箭'
          ? 1.14 + 0.14 * sin(a)
          : 0);
  if (active)
    jump = max(
      jump,
      2 * sin((PI * hop) / 0.83),
      has(11) && fly && tries % 3 === 0 ? 1.6 * sin((PI * (t - fly.start)) / fly.dur) : 0,
    );
  if (crossing) {
    jump = rocket
      ? min(2, (age - launchAt) * 6)
      : hits <= 2
        ? 0
        : max(0, sin(cl((age - launchAt) / 0.86, 0, 1) * PI)) * 1.89;
    if (hits <= 2 && !rocket) block(0, -0.26, 7, 4, 0.44, 4, navy);
    if (rocket) {
      tube(0, jump - 0.4, 7, 0.41, 0.95, 0.41, red);
      tree(0, jump - 0.97, 7, 0.24, 0.74, 0.24, gold);
    }
  }
  let size = ev === 3 ? 1.1 : 0.88;
  hero.visible = true;
  hero.scale.setScalar(size);
  poseRunner(running, jump);
  if (mode === 'win') {
    const sprint = rise(age / 0.98),
      leap = sin(PI * cl((age - 0.1) / 0.87, 0, 1)),
      cheer = smooth(age / 0.38);
    hero.position.set(
      0,
      finishY * (1 - sprint) + leap * 1.28 + 0.095 * abs(sin(age * 6)) * cheer,
      -7 - 2.8 * sprint,
    );
    hero.rotation.set(-0.15 * leap, 0, 0.06 * sin(age * 6));
    limbs.forEach(({ arm, leg, i }) => {
      arm.rotation.set(0, 0, i * (0.4 + cheer * 1.92 + 0.13 * sin(age * 7)));
      leg.rotation.x = i * (1 - sprint) * sin(age * 14);
    });
  } else if (mode === 'fail') {
    const q = rise(age / 0.83);
    hero.position.set(
      finishX,
      exhausted ? finishY * (1 - q) + 0.18 * sin(q * PI) : finishY - 5 * smooth(age / 0.85),
      -7,
    );
    hero.rotation.set(
      exhausted ? -0.78 * q : 0.17 * q,
      0,
      finishPose * (1 - q) + (exhausted ? 0.1 : 1.2) * q,
    );
    limbs.forEach(({ arm, leg, i }) => {
      arm.rotation.x = 0;
      arm.rotation.z = i * (exhausted ? 0.09 : q * 2.2);
      leg.rotation.x = 0;
    });
  }
  pack.forEach((g, i) => {
    g.visible = i < 12 - hits && i >= 9 - hits;
    g.rotation.y = sin(t * 5 + i) * 0.08;
  });
  bin.visible = pre || (active && !(threat?.type === 2 && threat.at - elapsed > 0.4));
  if (active && threat?.type === 3 && threat.at - elapsed > 0.52) r = 0.84;
  let z = 13.8,
    flat = r * (ih === 7 || ih === 0 ? 0.73 : 0.18);
  bin.position.set(
    bx + bend(z),
    1.8 * (1 - flat) + 0.084 * abs(sin(a)) + (dance ? 0.68 * abs(sin(a * 0.48)) : 0),
    -z,
  );
  if (active && threat?.type === 1)
    bin.position.z += 6 * cl(1 - (threat.at - elapsed) / 0.88, 0, 1);
  bin.scale.set(0.017 * (1 + flat * 0.38), 0.017 * (1 - flat), 0.017);
  bin.rotation.set(
    0.095,
    ih === 5 ? r * 4 : 0,
    0.07 * sin(a) +
      (ih === 2 ? (impact / 0.72) * PI * 4 : ih === 1 ? 0.32 * r * sin(36 * t) : r * 0.28) +
      (dance ? 0.33 * sin(t * 9) : 0),
  );
  legs.forEach((l, j) =>
    l.forEach((m, k) => {
      let f = sin(a + j * PI);
      m.position.y = [-76, -95, -102][k] + (running ? max(0, f) * 27 : 0);
      m.position.z = f * 32;
    }),
  );
  if (active && route[stage] === 0 && lift > 0.02) {
    for (let j of [-1, 1]) {
      glow(px + j * 0.53, 2.28 + jump, 7, 0.019, 1.72, 0.019, milk, -j * 0.36);
      ball3(px + j * 0.85, 3.26 + jump, 7, 0.4, 0.47, 0.4, j > 0 ? gold : pink);
    }
  }
  contactShadows(active, pre, crossing);
  if (active || pre) {
    if (ev === 6)
      for (let i of [-1, 1]) {
        let x = cl(bx + i * 2.9, -4.8, 4.8);
        if (abs(x - bx) > 1.75) {
          tube(x, 1.36, 15, 1, 1.87, 1, lav);
          tube(x, 2.33, 15, 1.12, 0.2, 1.12, pink);
          for (let j of [-1, 1]) {
            ball3(x + j * 0.36, 1.76, 14, 0.18, 0.23, 0.12, milk);
            ball3(x + j * 0.36, 1.76, 13.88, 0.09, 0.14, 0.07, ink);
          }
        }
      }
  }
}
function renderWorld() {
  for (let m of streams) m.count = 0;
  for (let p of plates.values()) p.visible = false;
  let zone = route[stage];
  sun.intensity = ev === 0 ? 0.44 : 2.2;
  cam.position.x = cx;
  sky(zone);
  bay();
  if (mode === 'play' || mode === 'ready' || mode === 'draft' || (mode === 'fail' && exhausted)) {
    platform(zone);
    presents();
    hazards();
  } else if (mode === 'bridge' || mode === 'win' || mode === 'fail') bridge();
  models();
  for (const m of streams) {
    m.visible = m.count > 0;
    if (!m.visible) continue;
    for (const buf of [m.instanceMatrix, m.instanceColor]) {
      buf.clearUpdateRanges();
      buf.addUpdateRange(0, m.count * buf.itemSize);
      buf.needsUpdate = true;
    }
  }
  renderer.render(scene, cam);
  c = ui;
  c.clearRect(0, 0, 1280, 720);
}
