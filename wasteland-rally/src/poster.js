// Layered screen-printed rally poster. The origin is the middle of the truck.
function poster() {
  const r = dice(47),
    ink = "#191f22",
    rubber = "#101719",
    steel = "#394044",
    sand = "#ffd477";
  const palette = [
    ["#591f22", "#c23b20", "#ff8b37", "#ffd783", "#a13a20"],
    ["#141d38", "#5b425d", "#da6950", "#ffc478", "#743741"],
    ["#101e24", "#285459", "#49a49d", "#ffcc6b", "#525049"],
  ][zone];
  at(W / 2, H * 0.466, 0, W / 420);
  const h = (H * 420) / W;
  rect(-212, -h * 0.5, 424, h + 4, gradient(-h * 0.46, h * 0.65, palette));
  oval(38, -75, 112, 112, "#ffe19a");
  for (let i = 0; i < 50; i++) {
    let x = r() * 530 - 265,
      y = -r() * 195 - 20;
    shape(
      "#ffb9586b",
      x,
      y,
      x + 100 * r(),
      y + 3,
      x + 138,
      y + 4,
      x + 12,
      y + 6,
    );
  }
  for (let j = 0; j < 3; j++) {
    const col = ["#ba512baa", "#7c3b2f", "#46292a"][j];
    for (let x = -220; x < 216; ) {
      const w = 14 + 35 * r(),
        y = 12 + 30 * j - r() * 95 - Math.abs(x) * 0.45;
      shape(
        col,
        x,
        y,
        x + w * 0.36,
        y + 4,
        x + w * 0.48,
        y - 4,
        x + w,
        y + 2,
        x + w,
        150,
        x,
        150,
      );
      for (let i = 0; i < 6; i++) rect(x + w * r(), y - 23 * r(), 2, 40, col);
      for (let b = 0; b < 12; b++)
        rect(
          x + w * r(),
          y + 10 + 75 * r(),
          3,
          5,
          r() < 0.22 ? "#ffab45" : "#381e263d",
        );
      x += w + 3;
    }
  }
  for (let k of [-1, 1]) {
    at(k * 168, -102 + k * 20, k * 0.12);
    rect(-4, -44, 8, 204, ink);
    for (let y of [-36, -18]) {
      rect(-29, y, 58, 4, ink);
      for (let x of [-24, 24]) rect(x, y - 6, 4, 8, ink);
    }
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(-25, -39 + j * 12);
      c.quadraticCurveTo(-k * 80, 30, -k * 250, 40 + j * 5);
      c.strokeStyle = ink;
      c.lineWidth = 1.3;
      c.stroke();
    }
    c.restore();
  }
  for (let j = 0; j < 9; j++) {
    let x = r() * 180 - 108,
      y = -170 + 70 * r();
    line("#421f20", 1.6, x - 5, y - 2, x, y + 1, x + 4, y - 3);
  }
  shape("#542f21", -220, 72, 80, 5, 220, 30, 220, h, -220, h);
  for (let i = 0; i < 220; i++) {
    let x = r() * 460 - 230,
      y = r() * 142 + 31;
    shape(
      r() < 0.45 ? "#261c1b" : "#e78536a1",
      x,
      y,
      x + 4,
      y - 4,
      x + 8 + r() * 22,
      y - 2,
      x + 2,
      y + 3,
    );
  }
  for (let i = 0; i < 38; i++) {
    let x = 97 + r() * 153,
      y = r() * 59 - 5;
    oval(
      x,
      y,
      9 + 25 * r(),
      5 + 23 * r(),
      r() < 0.5 ? "#ffab4baa" : "#e56726aa",
    );
  }
  for (let i = 0; i < 8; i++) {
    let dir = i % 2 ? 1 : -1,
      x = dir * (165 + r() * 50),
      y = 10 + r() * 80;
    at(x, y, dir * 0.2, 0.65 + r() * 0.55);
    oval(0, -25, 8, 11, ink);
    shape(ink, -11, -15, 10, -17, 18, 43, -9, 45);
    line(ink, 7, -7, 0, -dir * 21, -11, -dir * 34, -27);
    rect(-dir * 4 - 3, -27, 5, 2, "#e5ed69");
    c.restore();
  }
  at(-3, 8, -0.1, 1.07);
  oval(0, 70, 176, 27, "#1a1515aa");
  function wheel(x, y, s) {
    at(x, y, 0.06, s);
    oval(-9, 0, 30, 40, rubber);
    oval(0, 0, 29, 40, ink);
    for (let j = 0; j < 16; j++) {
      let a = (j * pi) / 8;
      line(
        "#403e37",
        4,
        24 * sin(a) - 5,
        34 * cos(a),
        28 * sin(a) + 3,
        39 * cos(a),
      );
    }
    oval(1, 0, 21, 31, rubber);
    oval(3, -1, 16, 24, "#675342");
    oval(5, 1, 12, 19, steel);
    oval(7, 0, 6, 11, "#15191b");
    for (let j = 0; j < 6; j++)
      oval(
        6 + 9 * sin((j * pi) / 3),
        15 * cos((j * pi) / 3),
        1.7,
        2.4,
        "#d49b57",
      );
    c.restore();
  }
  wheel(-115, 49, 0.94);
  wheel(132, 30, 0.88);
  wheel(77, 38, 0.95);
  wheel(-18, 55, 1.12);
  // Cargo, patched armour and roof rack
  shape(ink, 32, -48, 152, -52, 165, 23, 47, 38);
  shape("#714036", 41, -39, 150, -46, 155, -6, 47, 6);
  for (let i = 0; i < 6; i++) {
    let x = 42 + i * 19;
    shape(
      "#a45024",
      x,
      -38 - i,
      x + 14,
      -39 - i,
      x + 17,
      -6 - i,
      x + 4,
      -5 - i,
    );
    line("#ffb448", 2, x, -38 - i, x + 15, -39 - i);
  }
  for (let i = 0; i < 2; i++) {
    at(88 + i * 40, -64, -0.06);
    rect(-23, -19, 43, 41, ink);
    rect(-20, -16, 36, 35, "#67613e");
    rect(-20, -16, 36, 4, "#d6aa58");
    for (let a of [-15, 7]) rect(a, -16, 5, 36, ink);
    c.restore();
  }
  line(ink, 5, 134, -49, 137, -109);
  shape("#fa461e", 138, -107, 176, -98, 138, -87);
  shape(ink, -109, -20, -78, -83, 30, -86, 64, -69, 70, 10, 45, 39, -100, 36);
  shape(
    "#e56621",
    -105,
    -23,
    -74,
    -78,
    27,
    -81,
    59,
    -66,
    65,
    9,
    39,
    30,
    -100,
    22,
  );
  shape(sand, -74, -78, -54, -88, 34, -85, 59, -66, 27, -75);
  shape(ink, -97, -27, -74, -72, 14, -71, 6, -22);
  shape("#31414a", -90, -31, -70, -67, -33, -66, -48, -29);
  shape("#455357", -41, -29, -27, -67, 7, -66, 1, -26);
  shape("#a3a492", -71, -66, -40, -66, -83, -48);
  shape(ink, 24, -67, 52, -59, 57, -25, 23, -23);
  shape("#566064", 30, -62, 48, -55, 52, -32, 28, -30);
  line(rubber, 4, -68, -41, -15, -36);
  line(rubber, 4, -24, -37, 1, -31);
  rect(-80, -89, 104, 9, ink);
  for (let i = 0; i < 5; i++) {
    rect(-75 + i * 20, -94, 15, 12, ink);
    rect(-73 + i * 20, -92, 11, 8, "#fff8c7");
  }
  rect(26, -94, 14, 10, "#ed4220");
  rect(26, -95, 12, 4, "#ffb739");
  line(rubber, 4, 44, -37, 71, -49, 70, -34);
  rect(65, -51, 10, 20, ink);
  shape("#a53e1e", 22, -18, 59, -21, 62, 9, 22, 18);
  label("07", 42, -1, 19, "#ffe5a5");
  shape(ink, -155, 3, -102, -31, 12, -26, 23, 13, -9, 23, -34, 66, -162, 55);
  shape("#ffb42d", -150, -1, -98, -26, 6, -22, -45, 5);
  shape("#ce511b", -43, 4, 11, -19, 17, 2, -29, 19);
  shape("#ffc654", -149, 0, -51, 4, -54, 46, -154, 39);
  shape(ink, -128, 3, -72, 6, -74, 41, -133, 37);
  for (let j = 0; j < 6; j++)
    line("#646055", 2, -124 + j * 9, 8, -126 + j * 9, 35);
  for (let x of [-144, -64]) {
    oval(x, 21, 13, 14, rubber);
    oval(x, 21, 9, 10, "#ffa826");
    oval(x, 20, 7, 8, "#fff5cc");
    rect(x - 7, 33, 13, 4, "#e73d12");
  }
  shape(steel, -168, 39, -45, 46, -44, 65, -168, 56);
  line("#958067", 3, -167, 40, -46, 48);
  for (let j = 0; j < 7; j++)
    shape(
      "#e5a32c",
      -166 + 16 * j,
      55,
      -156 + 16 * j,
      44,
      -149 + 16 * j,
      45,
      -159 + 16 * j,
      56,
    );
  shape(ink, -54, 30, -23, 1, 16, 1, 30, 27, 16, 32, 8, 15, -20, 16, -42, 40);
  line("#ee8428", 5, -49, 31, -21, 6, 13, 7, 26, 28);
  line("#938469", 5, 32, 26, 54, 23, 69, 6, 142, 0, 156, 16);
  for (let i = 0; i < 100; i++) {
    let x = r() * 295 - 145,
      y = r() * 66 - 33;
    rect(x, y, 1 + r() * 3, 1, "#31191877");
  }
  c.restore();
  for (let j = 0; j < 170; j++) {
    let x = r() * 450 - 225,
      y = r() * 150 + 65;
    shape(
      r() < 0.4 ? "#fa9938" : ink,
      x,
      y,
      x + 4 * r(),
      y - 5 * r(),
      x + 9 * r(),
      y,
    );
  }
  c.restore();
}
