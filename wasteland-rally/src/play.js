let mode = "home",
  W,
  H,
  scalePx,
  steering = 0,
  wheel = null,
  braking = null,
  keys = new Set(),
  last = 0,
  lag = 0,
  message = "",
  until = 0,
  lastTick = 0,
  historyData = {};
try {
  historyData = JSON.parse(localStorage.getItem("duskRally1")) || {};
} catch {}
let ac,
  motor,
  gain,
  enabled = historyData.audio !== false;
function save() {
  try {
    localStorage.setItem("duskRally1", JSON.stringify(historyData));
  } catch {}
}
function initAudio() {
  if (!enabled) return;
  try {
    if (!ac) {
      ac = new AudioContext();
      motor = ac.createOscillator();
      gain = ac.createGain();
      motor.type = "triangle";
      motor.connect(gain);
      gain.gain.value = 0;
      gain.connect(ac.destination);
      motor.start();
    }
    ac.resume();
  } catch {}
}
function tone(f, t, end = f, vol = 0.055, type = "triangle") {
  if (!enabled || !ac) return;
  const g = ac.createGain(),
    o = ac.createOscillator(),
    a = ac.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f, a);
  o.frequency.exponentialRampToValueAtTime(end, a + t);
  g.gain.setValueAtTime(vol, a);
  g.gain.exponentialRampToValueAtTime(0.0001, a + t);
  o.connect(g);
  g.connect(ac.destination);
  o.start();
  o.stop(a + t);
}
function sound(s) {
  if (s === "supply") {
    tone(525, 0.38, 1050);
    tone(789, 0.29, 1578);
  }
  if (s === "pulse") tone(970, 0.43, 93, 0.07, "sine");
  if (s === "bump") tone(92, 0.2, 43, 0.05, "sawtooth");
  if (s === "drift") tone(110, 0.52, 550, 0.07);
  if (s === "crash") tone(131, 0.33, 24, 0.12, "sawtooth");
}
function music() {
  if (!enabled || !ac) return;
  const a = ac.currentTime;
  motor.frequency.setTargetAtTime(35 + me.v * 0.26, a, 0.06);
  gain.gain.setTargetAtTime(0.065, a, 0.11);
  const t = Math.floor(clock * 4);
  if (t === lastTick) return;
  lastTick = t;
  if (t <= 0) {
    if (t % 4 === 0) tone(t ? 420 : 840, 0.35);
    return;
  }
  let b = [55, 55, 65.4, 49][(t >> 3) % 4];
  if (t % 2 === 0) tone(b * (t % 8 === 6 ? 2 : 1), 0.35, b, 0.08);
  if (t % 4 === 0) tone(145, 0.22, 30, 0.13, "sine");
  if (t % 4 === 2) tone(321, 0.09, 75, 0.028, "sawtooth");
  if ([1, 6, 9, 11, 14].includes(t % 16))
    tone(
      b * [4, 6, 8, 6, 4][[1, 6, 9, 11, 14].indexOf(t % 16)],
      0.42,
      2 * b,
      0.028,
    );
}
function quiet() {
  if (gain) gain.gain.setTargetAtTime(0, ac.currentTime, 0.03);
}
function swapSound() {
  enabled = !enabled;
  historyData.audio = enabled;
  save();
  if (!enabled) quiet();
  else {
    initAudio();
    tone(495, 0.21, 660);
  }
  $("sound").textContent = audioText();
  if ($("toggle")) $("toggle").textContent = audioText();
}
function audioText() {
  return "声音 · " + (enabled ? "开" : "关");
}
function size() {
  W = $("app").clientWidth;
  H = $("app").clientHeight;
  scalePx = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * scalePx;
  canvas.height = H * scalePx;
  c.setTransform(scalePx, 0, 0, scalePx, 0, 0);
  if (mode === "home") poster();
  else render();
}
function format(t) {
  const val = Math.round(Math.max(0, t) * 100);
  return [Math.floor(val / 6000), Math.floor(val / 100) % 60, val % 100]
    .map((v) => String(v).padStart(2, "0"))
    .join(":")
    .replace(/:(\d\d)$/, ".$1");
}
function home() {
  mode = "home";
  quiet();
  release();
  $("app").classList.remove("active");
  $("menu").hidden = false;
  $("hud").hidden = true;
  $("modal").hidden = true;
  $("sector").textContent = "SECTOR  0" + (zone + 1) + "    /    03";
  $("name").textContent = maps[zone].name;
  $("info").textContent = maps[zone].grade + "   ·   1.69 KM   ·   4 车拉力";
  $("record").textContent = historyData[zone]
    ? "最佳 " + format(historyData[zone])
    : "抢先抵达安全基地";
  $("sound").textContent = audioText();
  size();
}
function dialog(title, body, action, callback, more = []) {
  const card = $("card");
  card.innerHTML =
    "<h2>" +
    title +
    "</h2>" +
    body +
    '<button class="cta" id="confirm">' +
    action +
    '</button><div id="extra"></div>';
  $("confirm").onclick = callback;
  for (let [id, txt, call] of more) {
    let b = document.createElement("button");
    b.id = id;
    b.textContent = txt;
    b.onclick = call;
    $("extra").appendChild(b);
  }
  $("modal").hidden = false;
}
function help() {
  dialog(
    "驾驶手册",
    "<p><b>第一个进基地就赢。</b>卡车自动给油，拖动左下方向盘或按住两侧转向。松开回正，蹭到路肩会掉速。</p><p><b>手刹甩尾</b>　转弯时按住手刹，看到“松开提速”就松手。电脑用 A / D 或左右键，空格拉手刹，Esc 暂停。</p><p><b>岔路选择</b>　黄线近路有尸群，绿线土路较慢，驶过十字标志就能救人。别撞上废车和巨怪。</p><p><b>收集黄箱</b>　1 箱扩车厢，3 箱加装甲，6 箱获得自动驱散尸群的脉冲塔。装甲耗尽即退赛。</p>",
    "出 发",
    start,
    [["back", "返回", home]],
  );
}
function start() {
  initAudio();
  build();
  release();
  mode = "play";
  lag = 0;
  last = performance.now();
  lastTick = -13;
  until = -10;
  $("app").classList.add("active");
  $("menu").hidden = true;
  $("hud").hidden = false;
  $("modal").hidden = true;
  size();
}
function pause() {
  if (mode !== "play") return;
  quiet();
  release();
  mode = "pause";
  dialog(
    "休整",
    "<p>" +
      map.name +
      "　·　距基地 " +
      Math.ceil((finish - me.y) * metre) +
      " 米</p><p>拖动方向盘控制转向，转弯拉手刹后松开可提速。绿线救人，黄线抄近路。</p>",
    "继续比赛",
    resume,
    [
      ["retry", "重跑", start],
      ["toggle", audioText(), swapSound],
      ["quit", "主菜单", home],
    ],
  );
}
function resume() {
  initAudio();
  last = performance.now();
  lag = 0;
  mode = "play";
  $("modal").hidden = true;
}
function finishRace() {
  quiet();
  release();
  mode = "finish";
  let best = me.done && (!historyData[zone] || me.done < historyData[zone]);
  if (best) {
    historyData[zone] = me.done;
    save();
  }
  if (result.success) {
    tone(330, 0.8, 660);
    tone(495, 0.9, 990);
  } else tone(360, 0.6, 80);
  const title = result.success ? "突围成功" : me.done ? "抵达基地" : "救援失败";
  let line = me.done
    ? "第 " +
      result.rank +
      " 名　·　" +
      format(me.done) +
      (best ? "　新纪录" : "")
    : "装甲耗尽，距基地 " + Math.ceil((finish - me.y) * metre) + " 米";
  let text =
    "<p><b>" +
    map.name +
    "　" +
    line +
    "</b></p><p>救援 " +
    me.crew +
    " 人　 /　物资 " +
    me.boxes +
    " 箱　 /　驱散 " +
    me.repelled +
    " 只</p><p>" +
    (result.success
      ? "你率先冲进基地，赢下这场拉力赛。"
      : me.done
        ? "成功撤离。试试在弯中拉手刹，松开提速争第一。"
        : "沿绿线接上修理工，收集黄箱加固装甲。") +
    "</p>";
  dialog(title, text, "再跑一次", start, [
    ["back", "主菜单", home],
    [
      "another",
      "下一赛区",
      () => {
        zone = (zone + 1) % 3;
        start();
      },
    ],
  ]);
}
function notify(s, life = 1) {
  message = s;
  until = clock + life;
}
function hud() {
  const pos = rank(),
    r = road(me.y),
    speed = Math.round(me.v * metre * 3.6);
  $("rank").innerHTML = pos + "<i> /4</i>";
  $("clock").textContent = format(clock);
  $("distance").textContent =
    "基地 " + Math.max(0, Math.ceil((finish - me.y) * metre)) + " m";
  $("meter").style.width = clamp((me.y / finish) * 100, 0, 100) + "%";
  document.querySelectorAll(".track i").forEach((el, i) => {
    el.style.left = clamp((trucks[i + 1].y / finish) * 100, 0, 99) + "%";
    el.style.background = trucks[i + 1].col;
    el.hidden = trucks[i + 1].hp <= 0;
  });
  $("health").textContent = "装甲  " + Math.ceil(me.hp);
  $("health").style.color = me.hp < 35 ? "#ff7657" : mint;
  $("crew").textContent = "获救 " + me.crew + " 人";
  $("rig").textContent = levels[me.level] + " · " + me.boxes + " 箱";
  $("km").textContent = speed;
  $("knob").style.left = 50 + steering * 29 + "%";
  $("knob").style.transform =
    "translateX(-50%) rotate(" + steering * 92 + "deg)";
  $("brake").classList.toggle("held", me.braking);
  $("brake").lastElementChild.textContent =
    me.charge >= 0.22
      ? "松开提速"
      : me.cd > 0
        ? me.cd.toFixed(1) + " s"
        : "按住过弯";
  let hint = "";
  if (clock < 0) hint = "率先进基地 · 赢得比赛";
  else if (me.y < 272) hint = "拖动左下方向盘 · 对准黄箱";
  else if (me.y > finish - 500) hint = "安全基地 · 最后冲刺";
  else if (r.d > 488 && r.d < 1090)
    hint = (r.side < 0 ? "‹ 左侧救援" : "右侧救援 ›") + "  ·  " + roles[r.j];
  else if (
    r.d > 1240 &&
    r.d < 1680 &&
    (zone || r.j) &&
    Math.abs(me.x - r.x) < 90
  )
    hint = "巨怪横穿 · 注意避让";
  else if (me.off) hint = "擦到路肩 · 向路中转";
  else if (me.y < 3250 && r.d > 2040 && r.d < 2500)
    hint = "转弯拉手刹 · 松开提速";
  $("message").textContent = hint;
  $("message").hidden = !hint;
  $("report").hidden = clock > until;
  $("report").textContent = message;
  $("count").textContent =
    clock < 0 ? Math.ceil(-clock) : clock < 0.55 ? "GO!" : "";
}
function release() {
  keys.clear();
  steering = 0;
  wheel = null;
  braking = null;
}
function turn(e) {
  const box = $("steer").getBoundingClientRect();
  steering = clamp(
    (e.clientX - box.left - box.width / 2) / (box.width * 0.29),
    -1,
    1,
  );
}
$("steer").onpointerdown = (e) => {
  if (mode === "play" && wheel === null) {
    wheel = e.pointerId;
    e.currentTarget.setPointerCapture(wheel);
    turn(e);
  }
};
$("steer").onpointermove = (e) => {
  if (wheel === e.pointerId) turn(e);
};
$("brake").onpointerdown = (e) => {
  if (mode === "play" && braking === null) {
    braking = e.pointerId;
    e.currentTarget.setPointerCapture(braking);
  }
};
for (let event of ["pointerup", "pointercancel", "lostpointercapture"])
  window.addEventListener(event, (e) => {
    if (e.pointerId === wheel) {
      wheel = null;
      steering = 0;
    }
    if (e.pointerId === braking) braking = null;
  });
window.addEventListener("keydown", (e) => {
  let k = e.key.toLowerCase();
  if (k === "escape" && !e.repeat) {
    if (mode === "pause") resume();
    else pause();
  }
  if (
    mode === "play" &&
    [" ", "a", "d", "arrowleft", "arrowright"].includes(k)
  ) {
    e.preventDefault();
    keys.add(k);
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("resize", size);
window.addEventListener("contextmenu", (e) => e.preventDefault());
$("next").onclick = () => {
  zone = (zone + 1) % 3;
  home();
};
$("prev").onclick = () => {
  zone = (zone + 2) % 3;
  home();
};
$("start").onclick = start;
$("help").onclick = help;
$("pause").onclick = pause;
$("sound").onclick = swapSound;
function frame(now) {
  if (mode === "play") {
    const elapsed = clamp((now - last) / 1000, 0, 0.12);
    last = now;
    lag += elapsed;
    if (wheel === null) {
      let right = keys.has("d") || keys.has("arrowright"),
        left = keys.has("a") || keys.has("arrowleft");
      steering = Number(right) - Number(left);
    }
    let prevX = me.x,
      prevY = me.y;
    while (lag >= 1 / 90 && !result) {
      step(1 / 90, steering, braking !== null || keys.has(" "));
      lag -= 1 / 90;
    }
    if (me.braking && me.v > 76)
      skids.push({ x: prevX, y: prevY, u: me.x, v: me.y });
    if (skids.length && skids[0].y < me.y - 640)
      skids = skids.filter((s) => s.y > me.y - 640);
    music();
    render();
    if (result) finishRace();
  }
  requestAnimationFrame(frame);
}
home();
requestAnimationFrame(frame);
