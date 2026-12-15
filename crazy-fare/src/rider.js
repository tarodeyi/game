export function portrait(
  canvas,
  id,
  happy = 80,
  t = 0,
  sway = 0,
  jump = 0,
  speak = false,
) {
  const c = canvas.getContext("2d");
  const ink = "#19172d",
    hair = [
      "#382542",
      "#c6d2df",
      "#473885",
      "#b0333e",
      "#271f2c",
      "#f65b2d",
      "#683ce2",
      "#9a4241",
      "#4e195a",
      "#321e30",
      "#282246",
      "#ced5ec",
    ][id],
    shirt = [
      "#5089ed",
      "#b755de",
      "#6698ff",
      "#ff5495",
      "#201c38",
      "#fa5d35",
      "#9d70f1",
      "#ffb237",
      "#fc368a",
      "#36b4c7",
      "#865336",
      "#161932",
    ][id],
    skin = id === 6 ? "#80f5b6" : id === 5 || id === 8 ? "#b86c43" : "#ffbb83";
  function oval(x, y, w, h, color, line = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    if (line) {
      c.lineWidth = line;
      c.strokeStyle = ink;
      c.stroke();
    }
  }
  function line(x, y, X, Y, w, color = ink) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke();
  }
  c.save();
  c.scale(canvas.width / 240, canvas.height / 112);
  c.fillStyle = "#544577";
  c.fillRect(0, 0, 240, 112);
  c.fillStyle = "#90e1f2";
  c.fillRect(10, 0, 220, 54);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = ["#e48bc0", "#6193ce", "#89bfe8"][i % 3];
    c.fillRect(((i * 46 + t * 25) % 290) - 38, 30 - (i % 4) * 6, 34, 44);
  }
  line(0, 59, 240, 59, 14);
  for (let s of [0, 240]) oval(s, 92, 58, 75, "#3e3359", 6);
  c.translate(120 + sway * 14, 65 - jump * 4 + Math.sin(t * 5) * 1.7);
  c.rotate(sway * 0.16);
  c.lineCap = "round";
  oval(0, 60, 51, 36, shirt, 5);
  if ([0, 4, 11].includes(id)) {
    line(-14, 41, 0, 56, 9, "white");
    line(14, 41, 0, 56, 9, "white");
    line(0, 49, 0, 62, 8, "#ed3749");
  }
  for (let s of [-1, 1]) oval(s * 38, 1, 10, 12, skin, 4);
  oval(0, -5, 41, 43, skin, 4);
  if (id !== 6) {
    if (id === 1) oval(0, -44, 18, 14, hair, 4);
    oval(-1, -31, 40, 18, hair, 4);
    for (let j = 0; j < 4; j++)
      oval(-29 + 19 * j, -24 - (j % 2) * 6, 13, 10, hair);
    if (id === 3 || id === 7)
      for (let s of [-1, 1]) oval(s * 42, -22, 14, 19, hair, 4);
  }
  for (let s of [-1, 1]) {
    const x = s * 16;
    oval(s * 26, 12, 7, 4, "#f08772");
    if ((id === 2 && happy >= 60) || (t % 4 > 0.0 && t % 4 < 0.1))
      line(x - 6, 1, x + 6, 1, 4);
    else if (id === 6) oval(x, -3, 10, 15, ink);
    else {
      oval(x, 0, 6, 8, ink);
      oval(x - 1, -3, 1.9, 2.6, "white");
    }
    if (happy < 51) line(x - s * 7, -8, x + s * 6, -14, 4);
    if (id === 0 || id === 1) oval(x, 1, 14, 13, "#daffff33", 3);
    if (id === 5 || id === 10 || id === 11) {
      oval(x, 0, 16, 11, ink);
      line(x - 7, 0, x - 1, -5, 3, "#9ef4ff");
    }
    if (id === 8) oval(s * 45, -3, 9, 18, "#40f1d5", 4);
  }
  if ([0, 1, 5, 10, 11].includes(id)) line(-4, 1, 4, 1, 3);
  if (id === 10 || id === 9) {
    oval(0, -40, 31, 17, id === 10 ? "#a77539" : "#ecd77e", 4);
    oval(0, -27, 56, 8, id === 10 ? "#d7a765" : "#ffed98", 4);
  }
  if (id === 11) for (let s of [-1, 1]) oval(s * 10, 14, 12, 6, hair, 2);
  if (speak || happy < 40)
    oval(0, 21, 9, 5 + Math.abs(Math.sin(t * 13)) * 4, "#ab3246", 3);
  else {
    c.beginPath();
    c.arc(0, 14, 10, 0.27, 2.87);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.stroke();
  }
  if (happy < 55 || jump > 0) {
    line(31, -20, 36, -11, 5, "#79f9ff");
  }
  c.restore();
}
