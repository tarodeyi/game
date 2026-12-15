const dark = "#151d21",
  mint = "#74ffcf",
  amber = "#ffc04c";
function building(obj) {
  const { x, y, kind, w, seed, sign } = obj,
    r = dice(seed);
  at(x, -y, 0);
  let h = 62 + r() * 62;
  if (kind < 4) {
    rect(-w / 2 + 13, -h / 2 + 19, w + 5, h, "#241f2580");
    rect(-w / 2, -h / 2, w, h + 13, "#312c2b");
    rect(-w / 2, -h / 2, w, h, map.roof);
    rect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, "#19191947");
    rect(-w / 2, -h / 2, w, 3, "#f9b7788a");
    rect(-w / 2, -h / 2, 3, h, "#eac28966");
    for (let i = -w / 2 + 5; i < w / 2 - 9; i += 15) {
      rect(i, h / 2 + 3, 9, 6, r() > 0.76 ? "#ffba54" : dark);
    }
    if (kind === 0) {
      for (let i = -18; i < 21; i += 36) {
        rect(i - 13, -17, 28, 34, dark);
        rect(i - 13, -19, 27, 29, "#786757");
        oval(i, -5, 11, 11, "#2c2e2c");
        for (let j = 0; j < 8; j++)
          line(
            "#94826a",
            2,
            i,
            -5,
            i + 10 * cos(j * 0.78),
            -5 + 10 * sin(j * 0.78),
          );
      }
    } else if (kind === 1) {
      for (let i = -h / 2 + 11; i < h / 2 - 3; i += 7)
        rect(-w / 2 + 7, i, w - 14, 2, "#e4c89b29");
      label("0" + (zone + 1), 0, -3, 32, "#fde2bf70");
    } else {
      shape(
        "#342f2e",
        -w / 2,
        -h / 2,
        0,
        -h / 2,
        -9,
        -9,
        w / 3,
        10,
        -w / 2,
        24,
      );
      for (let j = 0; j < 20; j++)
        rect(
          (r() - 0.5) * w,
          (r() - 0.5) * h,
          r() * 9,
          r() * 7,
          r() > 0.5 ? "#85624a" : "#252325",
        );
      line("#281e1a", 3, 0, -h / 2, -8, -20, 5, -10, -15, 7);
    }
  } else if (kind === 4) {
    for (let i = -1; i <= 1; i++) {
      let x = i * 30;
      rect(x - 10, -28, 29, 73, dark);
      rect(x - 13, -34, 28, 71, i === 0 ? "#9c482a" : "#5b6864");
      for (let j = -27; j < 34; j += 7) rect(x - 11, j, 24, 3, "#211b1e4d");
    }
  } else {
    for (let j = 0; j < 6; j++) {
      let tx = (r() - 0.5) * w,
        ty = (r() - 0.5) * h;
      oval(tx + 5, ty + 7, 11, 12, "#2a1e1b8a");
      oval(tx, ty, 11, 11, "#413829");
      oval(tx - 2, ty - 3, 8, 8, "#797036");
    }
  }
  c.restore();
}
function roadBand(rows, alt, delta, col) {
  let path = [];
  for (let t of rows) path.push((alt ? t.b - t.v : t.x - t.w) - delta, -t.y);
  for (let i = rows.length - 1; i >= 0; i--) {
    let t = rows[i];
    path.push((alt ? t.b + t.v : t.x + t.w) + delta, -t.y);
  }
  shape(col, ...path);
}
function lines(rows, key, offset, width, col) {
  let path = [];
  for (let t of rows) path.push(t[key] + offset(t), -t.y);
  line(col, width, ...path);
}
function tag(x, y, text, color, size = 12) {
  const w = (text.length + 0.9) * size;
  rect(x - w / 2, y - size * 0.77, w, size * 1.65, "#0d181af0");
  rect(x - w / 2, y + size * 0.78, w, 2, color);
  label(text, x, y, size, color);
}
function ground(lo, hi) {
  for (let i = Math.floor(lo / 80); i <= hi / 80; i++) {
    const random = dice(353 + i);
    for (let j = 0; j < 24; j++) {
      let x = random() * 1150 - 575,
        y = -i * 80 - random() * 80;
      shape("#32181530", x, y, x + 6, y - 2, x + 12, y + 2, x - 3, y + 2);
    }
  }
  for (let o of scenery)
    if (o.y >= lo - 150 && o.y <= hi + 150) {
      building(o);
      if (W > H)
        for (let j = 1; j < 7; j++)
          building({
            ...o,
            x: o.x + j * o.sign * 135,
            y: o.y + 14 * (j % 3),
            seed: o.seed + 718 * j,
            kind: (o.kind + j) % 6,
          });
    }
  const rows = [];
  for (let s = lo; s < hi + 16; s += 12) rows.push({ ...road(s), y: s });
  for (let [d, color] of [
    [16, "#241e1fa6"],
    [11, "#96836d"],
    [6, "#353339"],
    [2, map.asphalt],
  ]) {
    for (let isBranch of [true, false]) roadBand(rows, isBranch, d, color);
  }
  const mid = rows.filter((r) => r.u > 0.26);
  if (mid.length > 1) {
    roadBand(mid, true, -3, "#745442");
    c.setLineDash([11, 8]);
    lines(mid, "b", () => 0, 3, "#79ffd764");
    c.setLineDash([]);
  }
  roadBand(rows, false, 0, map.asphalt);
  for (let i of [-1, 1]) {
    lines(rows, "x", (t) => i * (t.w - 7), 2, "#ffe7b167");
    lines(rows, "x", () => i * 3, 1.8, "#f9b64e95");
    if (mid.length > 1) lines(mid, "b", () => i * 57, 2, "#f1d59161");
  }
  const a = Math.floor(lo / 48),
    b = Math.ceil(hi / 48);
  for (let k = a; k <= b; k++) {
    let y = k * 48,
      t = road(y),
      x = t.x,
      r = dice(k * 342);
    for (let j = 0; j < 20; j++) {
      let v = x + (r() - 0.5) * t.w * 1.95,
        h = -y + 48 * r();
      rect(
        v,
        h,
        0.7 + r() * 3,
        1 + r() * 3,
        r() > 0.65 ? "#efe6b81e" : "#180d0c30",
      );
    }
    if (k % 4 === 0) {
      const z = x + (r() - 0.5) * 80;
      line(
        "#201f223f",
        1.6,
        z,
        -y,
        z - 20,
        -y - 6,
        z - 15,
        -y - 8,
        z - 29,
        -y - 16,
      );
      for (let m of [-1, 1])
        line(
          "#201c213d",
          4,
          z + m * 10,
          -y + 83,
          z + m * 10,
          -y + 58,
          z + m * 10 + 12,
          -y + 25,
        );
    }
    for (let i of [-1, 1]) {
      if (t.side === i && t.u > 0.06 && t.u < 0.78) continue;
      at(
        x + i * (t.w + 5),
        -y,
        Math.atan2(road(y + 11).x - road(y - 11).x, 22),
      );
      rect(-4, -16, 8, 32, dark);
      rect(-4, -16, 8, 15, k % 2 ? "#ed6334" : "#fff0c2");
      c.restore();
    }
    if (k % 3 === 0 && t.u < 0.07 && y > 120 && y < finish - 100) {
      at(x, -y, Math.atan2(road(y + 25).x - road(y - 25).x, 50));
      line("#ffdb855c", 4, -15, 8, 0, -5, 15, 8);
      c.restore();
    }
  }
  // Burn barrels, abandoned checkpoints and faded quarantine marks.
  for (let k = Math.floor(lo / 320); k <= hi / 320; k++) {
    let y = k * 320 + 30,
      t = road(y),
      side = -t.side;
    at(t.x + (t.w + 36) * side, -y);
    if (k % 2) {
      for (let j = 0; j < 6; j++) {
        const q = (clock * 0.65 + j / 6 + 30) % 1;
        oval(
          q * 23,
          -12 - q * 68,
          6 + 10 * q,
          6 + 12 * q,
          "rgba(35,28,28," + (0.52 - q * 0.5) + ")",
        );
      }
      rect(-9, -6, 19, 19, "#352a27");
      rect(-9, 3, 19, 4, "#df6234");
      oval(0, -6, 10, 7, "#201c1a");
      oval(0, -7, 24, 24, "#ff701d33");
      for (let i = -1; i < 2; i++) {
        let v = i * 4;
        shape(
          "#ff7824",
          v - 5,
          -6,
          v + sin(clock * 9 + i) * 4,
          -20 - 8 * cos(clock * 12 + i * 2),
          v + 5,
          -6,
        );
        shape(
          "#ffd643",
          v - 3,
          -5,
          v,
          -15 + 3 * sin(clock * 12 + i),
          v + 3,
          -5,
        );
      }
    } else {
      rect(-14, -14, 28, 31, "#201d1b");
      rect(-12, -12, 24, 24, "#dd9333");
      label("!", 0, 1, 23, dark);
      for (let i = 0; i < 4; i++) rect(-13 + i * 7, 16, 4, 5, "#e3b462");
    }
    c.restore();
  }
  for (let j = 0; j < 4; j++) {
    let s = j * stage + 1055,
      { x, b, side } = road(s);
    if (s > lo - 120 && s < hi + 120) {
      for (let k = 0; k < 3; k++) {
        let u = s - 135 + k * 41,
          v = road(u);
        at(v.b + side * 5, -u, side * 0.57);
        line("#78f7c9ab", 5, -15, 7, 0, -5, 15, 7);
        c.restore();
      }
      tag(b + side * 10, -s, "救援", mint, 15);
      tag(x, -s, "近路", amber, 15);
    }
  }
  for (let s of [85, finish]) {
    if (s > hi + 100 || s < lo - 100) continue;
    let { x } = road(s);
    for (let i = 0; i < 22; i++)
      for (let j = 0; j < 2; j++)
        rect(
          x - 110 + 10 * i,
          -s + 10 * j,
          10.5,
          10.5,
          (i + j) % 2 ? "#151d20" : "#fff6db",
        );
    if (s === finish) {
      rect(x - 118, -s - 140, 236, 140, "#315e5088");
      for (let l of [-1, 1]) {
        rect(x + l * 126 - 19, -s - 50, 38, 60, dark);
        rect(x + l * 126 - 15, -s - 50, 30, 12, mint);
      }
      tag(x, -s - 42, "安全基地", mint, 23);
    }
  }
}
function truck(p) {
  const { col, i, level: l } = p;
  at(p.x, -p.y, p.a);
  if (p.hit > 0) c.translate(sin(clock * 63) * 2, 0);
  if (p.boost)
    for (let k of [-1, 1])
      shape(
        "#ffd45a",
        k * 8 - 3,
        19,
        k * 8 + 3,
        19,
        k * 8,
        36 + sin(clock * 59) * 6,
      );
  if (!i) {
    shape("#ffefb13b", -12, -22, -26, -85, -5, -85, -6, -22);
    shape("#ffefb13b", 12, -22, 26, -85, 5, -85, 6, -22);
  }
  let end = l ? 29 : 21;
  rect(-12, -19, 33, 27 + end, "#17151585");
  for (let d of [-1, 1]) {
    for (let y of l ? [17, 5, -17] : [11, -17]) {
      rect(d * 14 - 3, y - 5, 7, 12, "#101417");
      rect(d * 14 - 3, y - 3, 7, 2, "#383939");
    }
    rect(d * 16 - 2, -11, 5, 6, "#192126");
    if (l >= 2) {
      rect(d * 15 - 2, 0, 5, 26, "#839194");
      rect(d * 15 - 2, 4, 5, 4, "#33383c");
    }
  }
  rect(-14, -26, 28, end + 28, dark);
  rect(-12, -24, 24, l ? 52 : 44, col);
  rect(-13, -27, 26, 3, "#a3a193");
  for (let d of [-1, 1]) {
    rect(d * 9 - 3, -26, 6, 3, "#fff0ad");
    rect(d * 9 - 3, end - 2, 6, 3, p.braking ? "#fffab1" : "#ff5b2c");
  }
  rect(-5, -22, 10, 5, "#47382c");
  shape("#19272c", -11, -15, 11, -15, 13, -6, -13, -6);
  shape("#82999d", -10, -14, 4, -14, -7, -9, -11, -9);
  rect(-10, -6, 20, 10, col);
  line("#ffe6ad", 1.5, -10, -6, 10, -6);
  rect(-12, 4, 24, end - 9, "#413733");
  if (l < 3) {
    for (let v = -9; v <= 9; v += 6) rect(v - 1, 5, 2, end - 11, "#80705e");
    if (l) {
      rect(-10, 6, 20, 16, "#827455");
      for (let d of [-1, 1]) rect(d * 6 - 1, 6, 2, 16, dark);
    }
  } else {
    rect(-10, 5, 20, 19, "#465659");
    oval(0, 14, 9, 9, dark);
    ring(0, 14, 7, mint, 1.6);
    oval(0, 14, 4, 4, p.pulse > 0 ? "#416565" : mint);
  }
  if (!i) {
    shape(amber, -8, -32, 0, -41, 8, -32, 0, -35);
    rect(-3, -5, 6, 7, "#ffe492");
  }
  c.restore();
}
function creature(big) {
  let a = sin(clock * 11);
  oval(3, 5, 10, 7, "#1e141666");
  for (let k of [-1, 1]) {
    rect(k * 3 - 1, 2 + k * a, 3, 6, dark);
    line(
      big ? "#d65540" : "#8da045",
      3.4,
      k * 4,
      0,
      k * 8,
      2,
      k * 8 + a,
      7 + k * a,
    );
  }
  oval(0, 0, 7, 5, big ? "#832f2a" : "#414835");
  oval(0, -2, 5, 5, dark);
  oval(0, -1, 4, 4, big ? "#ed694b" : "#a6ba55");
  rect(-3, 0, 6, 2, dark);
  for (let i of [-2, 1]) rect(i, 0, 1.5, 1.5, "#ffed78");
}
function object(o) {
  if (o.used & 1 && o.type !== "wreck") return;
  const x = enemyX(o),
    y = -o.y;
  at(x, y);
  switch (o.type) {
    case "crew":
      ring(0, 0, 39 + sin(clock * 6) * 4, mint, 2);
      oval(0, 0, 32, 32, "#61ffcf4a");
      rect(-13, -14, 26, 28, "#183832");
      rect(-10, -12, 20, 24, mint);
      rect(-3, -8, 6, 16, dark);
      rect(-8, -3, 16, 6, dark);
      at(23, 5, sin(clock * 4) * 0.28);
      line(dark, 4, -4, 0, -10, -4, -11, -10 + sin(clock * 9) * 3);
      line(dark, 4, 4, 0, 10, -4, 11, -10 + cos(clock * 9) * 3);
      oval(0, 2, 7, 8, dark);
      oval(0, 2, 6, 6, "#218b80");
      oval(0, -3, 5, 6, "#ffca84");
      rect(-6, -8, 12, 4, "#fff4da");
      rect(-2, -10, 4, 6, "#de5337");
      c.restore();
      tag(0, -52, roles[o.role], mint, 14);
      break;
    case "crate":
      c.rotate(0.04 * sin(clock * 5));
      oval(0, 0, 21 + sin(clock * 4) * 2, 21 + sin(clock * 4) * 2, "#ffb50024");
      rect(-13, -12, 26, 26, "#38251a");
      rect(-12, -12, 24, 22, "#ffb12e");
      rect(-10, -10, 20, 17, "#7b461d");
      line(amber, 3, -9, -9, 9, 7);
      line(amber, 3, -9, 7, 9, -9);
      rect(-11, -12, 22, 3, "#ffe69c");
      break;
    case "wreck":
      c.rotate(0.6);
      rect(-17, -28, 35, 62, "#24191c84");
      rect(-16, -29, 32, 57, dark);
      rect(-14, -27, 28, 54, "#7d4d36");
      rect(-12, -17, 24, 28, "#2b2b29");
      rect(-13, -10, 26, 14, "#68534c");
      for (let k = -2; k <= 2; k++)
        line("#e8ab59", 3, k * 5 - 1, 24, k * 5 + 3, 17);
      for (let i = 0; i < 4; i++) {
        let v = (i / 4 + clock * 0.95) % 1;
        oval(
          4 + v * 13,
          -21 - 35 * v,
          5 + 4 * v,
          7 + 6 * v,
          "rgba(37,29,27," + (1 - v) * 0.85 + ")",
        );
      }
      break;
    case "swarm":
      c.rotate(sin(o.phase + clock * 4) * 0.3);
      creature(false);
      break;
    case "giant":
      oval(0, 0, 43, 43, "#ff291f40");
      ring(0, 0, 44 + sin(clock * 9) * 3, "#ff6b4a", 2);
      tag(0, -60, "巨怪", "#ff9977", 14);
      c.scale(4, 4);
      creature(true);
      break;
  }
  c.restore();
}
function render() {
  const scale = Math.min(W / 425, H / (W > H ? 615 : 775));
  const offset = H * 0.663;
  const r = road(me.y + 148);
  const focus = mix(me.x, mix(r.x, r.b, 0.42), 0.31);
  rect(0, 0, W, H, map.ground);
  at(W / 2 + (me.hit > 0 ? sin(clock * 120) * 4 : 0), offset, 0, scale);
  c.translate(-focus, me.y);
  let lo = Math.floor((me.y - (H - offset) / scale - 60) / 12) * 12,
    hi = Math.ceil(me.y + offset / scale + 70);
  ground(lo, hi);
  for (let o of things) if (o.y >= lo && o.y <= hi) object(o);
  for (let s of skids)
    for (let i of [-1, 1])
      line("#16141670", 3, s.x + i * 12, -s.y, s.u + i * 12, -s.v);
  for (let p of [...trucks].reverse())
    if (p.hp > 0 && p.y > lo && p.y < hi) truck(p);
  for (let f of fx) {
    c.globalAlpha = f.t / f.life;
    if (f.ring) ring(f.x, -f.y, (1 - f.t / f.life) * f.ring, mint, 5);
    else rect(f.x, -f.y, f.size, f.size, f.color);
  }
  c.restore();
  // Show the closest rival behind the camera while racing.
  const tail = trucks
    .slice(1)
    .filter(
      (p) => !p.done && p.hp > 0 && p.y < me.y - (H - offset) / scale + 38,
    )
    .sort((a, b) => b.y - a.y)[0];
  if (tail && me.y > 400) {
    const k = Math.min(W, H * 0.6) / 420;
    at(W * 0.5, H * 0.79, 0, k);
    tag(
      0,
      0,
      "▼ " + bots[tail.i] + "  " + Math.round((me.y - tail.y) * metre) + "m",
      tail.col,
      11,
    );
    c.restore();
  }
  if (me.hit > 0) rect(0, 0, W, H, "rgba(246,65,24," + me.hit * 0.55 + ")");
  hud();
}
