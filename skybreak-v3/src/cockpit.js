// Painted canopy over the pilot camera. All flight instruments use live telemetry.
export function cockpit(c, w, h, p, time, low) {
  const u = Math.min(w, h * 0.68),
    cx = w / 2,
    pi = Math.PI;
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  const path = (d, col, width = 0) => {
    let a = new Path2D(d);
    if (width) {
      c.strokeStyle = col;
      c.lineWidth = width;
      c.stroke(a);
    } else {
      c.fillStyle = col;
      c.fill(a);
    }
  };
  const grad = (y, z, ...colors) => {
    let g = c.createLinearGradient(0, y, 0, z);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  const circle = (x, y, r, col, line = 0) => {
    c.beginPath();
    c.arc(x, y, r, 0, pi * 2);
    if (line) {
      c.strokeStyle = col;
      c.lineWidth = line;
      c.stroke();
    } else {
      c.fillStyle = col;
      c.fill();
    }
  };
  const arc = (r, s, e, col, l) => {
    c.beginPath();
    c.arc(0, 0, r, s, e);
    c.lineWidth = l;
    c.strokeStyle = col;
    c.stroke();
  };
  const strut = grad(0, h, "#081126", "#345073", "#13223a", "#04091a");
  for (let d of [-1, 1]) {
    c.save();
    c.translate(cx, 0);
    c.scale((d * w) / 400, h / 740);
    path(
      "M-8 44 Q 140 40 180 188 Q206 345 176 480 L214 601 223 0 -8 0Z",
      grad(20, 490, "#051329e5", "#0e2348a6", "#67d4ff3f"),
    );
    path("M-5 59 Q143 45 180 196 C207 339 169 445 181 496 L211 562", strut, 17);
    path(
      "M-5 67 Q139 52 172 198 C199 336 161 449 173 498 L206 570",
      "#8bdafaad",
      2.4,
    );
    path(
      "M-5 56 Q148 42 184 196 C209 339 174 439 186 494 L215 562",
      "#010916",
      3.5,
    );
    path("M205 362 L142 503 147 532 207 464Z", "#152743");
    path("M200 371 L143 503 147 531", "#7391ac", 3);
    path("M200 428 L164 492 200 472Z", "#ff683e");
    path("M200 441 L173 485 184 480 200 455Z", "#fff4d4");
    for (let [x, y] of [
      [114, 98],
      [157, 140],
      [184, 225],
      [188, 302],
      [183, 392],
      [176, 468],
    ]) {
      circle(x, y, 3.8, "#000b1e");
      circle(x - 0.6, y - 1, 2.2, "#94aec5");
    }
    if (!low) {
      path("M137 168 Q166 193 162 290 L154 252 Q154 210 137 168", "#e7ffff32");
      path("M144 271 L125 395 140 357Z", "#aff4ff20");
    }
    c.restore();
  }
  // Collimated pitch ladder and bank index
  c.save();
  c.translate(cx, h * 0.473);
  c.scale(u / 400, u / 400);
  c.rotate(-p.bank * 0.49);
  c.translate(0, p.vy * 0.34);
  c.shadowBlur = 3;
  c.shadowColor = "#142343";
  c.strokeStyle = "#bfffffb8";
  c.lineWidth = 1.35;
  for (let i = -2; i <= 2; i++) {
    let y = i * 19;
    for (let d of [-1, 1]) {
      c.beginPath();
      c.moveTo(d * 43, y);
      c.lineTo(d * (i === 0 ? 91 : 62), y);
      c.lineTo(d * (i === 0 ? 91 : 62), y + 3);
      c.stroke();
    }
  }
  c.restore();
  c.save();
  c.translate(cx, Math.min(h * 0.786, h - u * 0.435));
  c.scale(u / 400, u / 400);
  const fascia =
    "M-1200 55 L-205 15 -137 1 -91 -33 -65 -40 65 -40 91 -33 137 1 205 15 1200 55 1200 500 -1200 500Z";
  path(fascia, "#061228", 12);
  path(fascia, "#8599ac", 4);
  path(fascia, grad(-45, 110, "#415777", "#0d1b31", "#020818"));
  path("M-92 -22 L-66 -34 66 -34 92 -22 77 30 -77 30Z", "#0a1426");
  for (let d of [-1, 1]) {
    c.save();
    c.translate(d * 55, -4);
    circle(0, 0, 25, "#71839a");
    circle(0, 0, 23.4, "#020c1c");
    let f = d === 1 ? (p.y + 18) / 36 : p.speed / 134;
    arc(19, 2.3, 7.12, "#283952", 3);
    arc(19, 2.3, 2.3 + 4.82 * f, d === 1 ? "#78ecff" : "#ffd04d", 3);
    for (let i = 0; i <= 12; i++) {
      let a = 2.3 + 0.4 * i;
      circle(15.8 * Math.cos(a), 15.8 * Math.sin(a), 0.85, "#e8ffff");
    }
    c.fillStyle = "white";
    c.font = "bold 12px Arial";
    c.textAlign = "center";
    c.fillText(
      d === 1
        ? (p.y >= 0 ? "+" : "") + Math.round(p.y)
        : Math.round(p.speed * 3.6),
      0,
      3,
    );
    c.fillStyle = "#82d6f4";
    c.font = "bold 7px Arial";
    c.fillText(d === 1 ? "Δ ALT" : "KM/H", 0, 13);
    c.restore();
  }
  c.save();
  c.translate(0, -5);
  circle(0, 0, 26, "#5c7796");
  circle(0, 0, 24, "#061129");
  circle(0, 0, 21, "#1685c5");
  c.clip();
  c.rotate(-p.bank);
  c.fillStyle = "#87472e";
  c.fillRect(-34, p.vy * 0.25, 68, 36);
  c.fillStyle = "white";
  c.fillRect(-34, p.vy * 0.25, 68, 1.4);
  c.restore();
  path("M-15 -5 L-6 -5 0 -1 6 -5 15 -5", "#ffe464", 2);
  for (let i = -4; i <= 4; i++) {
    c.fillStyle = i < Math.floor(p.energy * 0.09) - 4 ? "#41e2f5" : "#21455e";
    c.fillRect(i * 6 - 2, 30, 4, 6);
  }
  c.restore();
  c.restore();
}
