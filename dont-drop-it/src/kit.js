import * as T from "three";
export { T };
export const $ = (s) => document.querySelector(s),
  clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  mix = (a, b, t) => a + (b - a) * t,
  pi = Math.PI;
export const rng = (seed) => () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
export const text = (id, s) => {
  let el = $("#" + id);
  if (el && el.textContent !== String(s)) el.textContent = s;
};
export const group = (p, x = 0, y = 0, z = 0) => {
  let o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  return o;
};
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 14, 10),
  low = new T.DodecahedronGeometry(1, 0),
  cache = new Map();
const white = new T.MeshLambertMaterial({ vertexColors: true });
function part(p, geo, c, x, y, z, w, h, d) {
  if (!cache.has(c)) cache.set(c, new T.MeshLambertMaterial({ color: c }));
  const o = new T.Mesh(geo, cache.get(c));
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  p.add(o);
  return o;
}
export const box = (p, c, x, y, z, w, h, d) =>
  part(p, cube, c, x, y, z, w, h, d);
export const orb = (p, c, x, y, z, w, h = w, d = w, rough = false) =>
  part(p, rough ? low : ball, c, x, y, z, w, h, d);
export function cyl(p, c, x, y, z, r, h, top = r, n = 12) {
  const key = "c" + top / r + "x" + n;
  if (!cache.has(key)) cache.set(key, new T.CylinderGeometry(top / r, 1, 1, n));
  return part(p, cache.get(key), c, x, y, z, r, h, r);
}
export function bake(root) {
  const pts = [],
    ns = [],
    cs = [],
    indices = [],
    vec = new T.Vector3(),
    m = new T.Matrix3();
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mat = inv.clone().multiply(o.matrixWorld);
    m.getNormalMatrix(mat);
    const geo = o.geometry,
      { position, normal, color } = geo.attributes,
      c = o.material.color,
      idx = pts.length / 3;
    for (let i = 0; i < position.count; i++) {
      vec.fromBufferAttribute(position, i).applyMatrix4(mat);
      pts.push(vec.x, vec.y, vec.z);
      vec.fromBufferAttribute(normal, i).applyNormalMatrix(m);
      ns.push(vec.x, vec.y, vec.z);
      if (color) cs.push(color.getX(i), color.getY(i), color.getZ(i));
      else cs.push(c.r, c.g, c.b);
    }
    if (geo.index) for (const n of geo.index.array) indices.push(idx + n);
    else for (let i = 0; i < position.count; i++) indices.push(idx + i);
  });
  const geo = new T.BufferGeometry();
  for (const [k, a] of Object.entries({ position: pts, normal: ns, color: cs }))
    geo.setAttribute(k, new T.Float32BufferAttribute(a, 3));
  geo.setIndex(indices);
  root.clear();
  root.add(new T.Mesh(geo, white));
  return root;
}
export function clear(p) {
  p.traverse((o) => {
    if (o.material === white || o.userData.dispose) o.geometry.dispose();
  });
  p.clear();
}
let tex;
export function shadow(p, x, y, z, w, d, a = 0.36) {
  if (!tex) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d"),
      g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#0d1434");
    g.addColorStop(0.55, "#18102dc0");
    g.addColorStop(1, "#18102d00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    tex = new T.CanvasTexture(c);
  }
  if (!cache.has("s" + a))
    cache.set(
      "s" + a,
      new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: a,
        depthWrite: false,
      }),
    );
  if (!cache.has("flat")) cache.set("flat", new T.PlaneGeometry(1, 1));
  const o = new T.Mesh(cache.get("flat"), cache.get("s" + a));
  p.add(o);
  o.rotation.x = -pi / 2;
  o.scale.set(w, d, 1);
  o.position.set(x, y, z);
  return o;
}
export function stage(taxi = false) {
  const ren = new T.WebGLRenderer({
    canvas: $("#view"),
    antialias: true,
    alpha: true,
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(53, 1, 0.08, 220);
  scene.add(new T.HemisphereLight(0xfffbff, taxi ? 0xbcaaca : 0xd5d6e8, 1.93));
  const sun = new T.DirectionalLight(0xffefd0, 2.04);
  sun.position.set(6, 10, 4);
  scene.add(sun);
  function resize() {
    const w = $("main").clientWidth,
      h = $("main").clientHeight;
    ren.setPixelRatio(Math.min(devicePixelRatio, 2));
    ren.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe($("main"));
  resize();
  return { scene, cam, ren, sun };
}
const icons = {
  pause: "M6 4h4v16H6zm8 0h4v16h-4z",
  music:
    "M9 4l12-2v14c0 5-8 6-8 1 0-3 4-4 6-3V7l-8 1v10c0 5-8 6-8 1 0-3 4-4 6-3Z",
  mute: "M3 3l18 18-2 2L1 5zm6 1 12-2v14l-2-2V7l-6 1zM9 13l2 2v3c0 5-8 6-8 1 0-3 4-4 6-3Z",
  help: "M10 18h4v4h-4zM6 8c0-8 13-8 13 0 0 5-5 4-5 8h-4c0-7 5-5 5-8 0-3-5-3-5 0Z",
};
export function ui(key, defaults, pause) {
  let state = { ...defaults };
  try {
    Object.assign(state, JSON.parse(localStorage[key]));
  } catch {}
  const save = () => {
    try {
      localStorage[key] = JSON.stringify(state);
    } catch {}
  };
  const audio = band(key.startsWith("cab"), state);
  const icon = (i) =>
    '<svg viewBox="0 0 24 24"><path d="' + icons[i] + '"/></svg>';
  const act = (id, f) => ($("#" + id).onclick = f);
  function tools(help) {
    $("aside").innerHTML =
      '<button id="music" aria-label="音乐开关">' +
      icon(state.mute ? "mute" : "music") +
      '</button><button id="aux" aria-label="' +
      (help ? "玩法" : "暂停") +
      '">' +
      icon(help ? "help" : "pause") +
      "</button>";
    act("aux", help || pause);
    act("music", () => {
      state.mute = !state.mute;
      save();
      audio.on();
      tools(help);
    });
  }
  const close = () => {
    $("#cover").hidden = true;
    $("#cover").innerHTML = "";
    audio.dim(false);
  };
  const modal = (html, events) => {
    audio.dim(true);
    let c = $("#cover");
    c.hidden = false;
    c.innerHTML = '<div class="panel">' + html + "</div>";
    for (let id in events) act(id, events[id]);
  };
  let keys = new Set(),
    press = new Map();
  const held = (...ids) =>
    ids.some((id) => keys.has(id) || Array.from(press.values()).includes(id));
  const release = () => {
    keys.clear();
    press.clear();
    document
      .querySelectorAll(".held")
      .forEach((b) => b.classList.remove("held"));
  };
  function pad(id, fn) {
    const el = $("#" + id);
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      press.set(e.pointerId, id);
      el.classList.add("held");
      fn?.(e);
    };
    el.onpointermove = (e) => {
      if (press.get(e.pointerId) === id) fn?.(e);
    };
    el.onlostpointercapture =
      el.onpointerup =
      el.onpointercancel =
        (e) => {
          press.delete(e.pointerId);
          if (!held(id)) el.classList.remove("held");
        };
  }
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.repeat) pause();
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)
    )
      e.preventDefault();
    keys.add(e.key.toLowerCase());
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  addEventListener("blur", () => {
    release();
    pause(true);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      release();
      pause(true);
    }
    audio.dim(document.hidden || !$("#cover").hidden);
  });
  addEventListener("pointerdown", () => audio.on(), { once: true });
  addEventListener("contextmenu", (e) => e.preventDefault());
  return { tools, modal, close, act, pad, save, state, audio, held, release };
}
function band(cab, prefs) {
  let ctx,
    bus,
    when = 0,
    seq = 0,
    theme = 0,
    intense = false,
    soft = false;
  function tone(
    hz,
    time = 0.12,
    wave = "sine",
    amp = 0.07,
    to = hz,
    t = ctx?.currentTime,
  ) {
    if (!ctx || prefs.mute) return;
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(to, t + time);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(amp, t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    o.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + time + 0.02);
  }
  function tick() {
    if (!ctx || prefs.mute || document.hidden) return;
    when = Math.max(when, ctx.currentTime);
    while (when < ctx.currentTime + 0.13) {
      const j = seq % 16,
        k = (seq >> 4) % 4,
        base =
          (cab ? 110 : 130.81) *
          2 **
            (((theme % 4) * 2 + (cab ? [0, 5, 3, -2] : [0, 5, -3, -5])[k]) /
              12);
      const beat = 30 / ((cab ? 116 : 126) + theme * 3 + (intense ? 32 : 0));
      const note = (n) => base * 2 ** (n / 12),
        t = when;
      if (j % 4 === 0 || (cab && j === 7)) tone(160, 0.17, "sine", 0.17, 42, t);
      if (j % 4 === 2) {
        tone(260, 0.095, "triangle", 0.055, 96, t);
        tone(1580, 0.065, "triangle", 0.021, 420, t);
      }
      if (j % 2 || intense) tone(5100, 0.042, "square", 0.009, 3510, t);
      if ([0, 3, 4, 6, 8, 11, 14].includes(j))
        tone(
          note(j === 3 ? 7 : j === 11 ? 12 : 0),
          beat * 1.35,
          "triangle",
          0.125,
          base,
          t,
        );
      if (j % 4 === (cab ? 3 : 1))
        for (const off of [12, cab ? 15 : 16, 19])
          tone(note(off), beat * 1.24, "triangle", 0.04, note(off), t);
      const n = (
        cab
          ? [12, -1, 15, 19, -1, 22, 19, -1, 12, 15, -1, 17, 19, -1, 10, -1]
          : [16, 19, 24, -1, 21, 19, 16, -1, 14, 16, 19, 21, 19, -1, 12, -1]
      )[(j + theme * 2) % 16];
      if (n > 0)
        tone(
          note(n),
          beat * 1.35,
          cab ? "triangle" : "sine",
          0.076,
          note(n) * 1.004,
          t + 0.01,
        );
      seq++;
      when += beat;
    }
  }
  function level() {
    if (ctx)
      bus.gain.setTargetAtTime(
        prefs.mute || document.hidden ? 0 : soft ? 0.22 : 0.84,
        ctx.currentTime,
        0.05,
      );
  }
  return {
    on() {
      if (!window.AudioContext) return;
      if (!ctx) {
        ctx = new AudioContext();
        bus = ctx.createGain();
        bus.connect(ctx.destination);
        setInterval(tick, 65);
      }
      ctx.resume();
      level();
    },
    tone,
    dim(v) {
      soft = v;
      level();
    },
    tune(i, a = false) {
      theme = i;
      intense = a;
    },
    win(ok) {
      [0, 1, 2, 3].forEach((i) =>
        setTimeout(
          () =>
            tone(
              (ok ? [392, 494, 587, 784] : [330, 260, 220, 130])[i],
              0.34,
              "triangle",
              0.22,
            ),
          i * 95,
        ),
      );
    },
  };
}
export function loop(frame) {
  let last = performance.now();
  function run(now) {
    let dt = clamp((now - last) / 1000, 0, 0.095);
    last = now;
    frame(dt, now / 1000);
    requestAnimationFrame(run);
  }
  requestAnimationFrame(run);
}
