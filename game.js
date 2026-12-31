import panda from "./pet4.webp"
import cat from "./pet5.webp"
import frog from "./pet6.webp"
import raccoon from "./pet7.webp"
import diceSound from "./dice.mp3"
import popSound from "./pop.mp3"
import coinsSound from "./coins.mp3"
import foxURL from "./pet0.webp"
import penguinURL from "./pet1.webp"
import bunnyURL from "./pet2.webp"
import bearURL from "./pet3.webp"
const icons3d = [
  foxURL,
  penguinURL,
  bunnyURL,
  bearURL,
  panda,
  cat,
  frog,
  raccoon,
]
const sprites = icons3d.map((src) => {
  const img = new Image()
  img.onload = () => {
    if (state) draw()
  }
  img.src = src
  return img
})
import boardURL from "./board.webp"
import coords from "./coords.json"
function renderer() {
  const canvas = document.querySelector("canvas")
  if (location.hash !== "#lite") {
    try {
      const webgl = new T.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
      })
      canvas.addEventListener("webglcontextlost", () => {
        location.hash = "lite"
        location.reload()
      })
      return webgl
    } catch {}
  }
  const el = canvas.cloneNode(false)
  canvas.replaceWith(el)
  const ctx = el.getContext("2d"),
    img = new Image()
  img.onload = () => draw()
  img.src = boardURL
  document.querySelector("#follow").hidden = true
  const wide = document.querySelector("#wide")
  wide.hidden = true
  wide.insertAdjacentHTML("afterend", "<span>兼容模式 · 固定全景</span>")
  return {
    domElement: el,
    shadowMap: {},
    setPixelRatio() {},
    setSize(w, h) {
      el.width = w * 2
      el.height = h * 2
      el.style.width = w + "px"
      el.style.height = h + "px"
    },
    render() {
      const w = innerWidth,
        h = innerHeight,
        short = h <= 470
      const scale =
        Math.min(short ? w * 0.54 : w * 0.99, short ? h * 0.96 : h - 260) / 890
      ctx.setTransform(2, 0, 0, 2, 0, 0)
      ctx.clearRect(0, 0, w, h)
      if (!img.naturalWidth) return
      ctx.translate(w / 2, h / 2 + (short ? 0 : 25))
      ctx.scale(scale, scale)
      ctx.translate(-550, -560)
      ctx.drawImage(img, 0, 0)
      if (!state) return
      for (const key of Object.keys(state.traps || {})) {
        const [x, y] = coords[key]
        ctx.fillStyle = "#ff3044"
        ctx.fillRect(x - 17, y - 19, 34, 32)
        ctx.fillStyle = "#ffda31"
        ctx.fillRect(x - 3, y - 19, 6, 32)
        ctx.fillRect(x - 17, y - 6, 34, 6)
      }
      const dot = (x, y, r, c) => {
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      const active = state.a.indexOf(P)
      for (const i of [...state.a.keys()]
        .filter((i) => i !== active)
        .concat(active)) {
        const p = state.a[i],
          current = i === active
        const pos = current ? track : p.j,
          j = Math.floor(pos) % 48,
          t = pos % 1
        const [x, y] = coords[j],
          [nx, ny] = coords[(j + 1) % 48]
        const same = state.a.filter((q) => q.j === p.j && q !== P)
        const offset = current
          ? 0
          : state.a.some((q) => q === P && q.j === p.j)
            ? [-1, 1, -1.8][same.indexOf(p)]
            : same.indexOf(p) - (same.length - 1) / 2
        ctx.save()
        ctx.translate(
          x + (nx - x) * t + offset * 34,
          y + (ny - y) * t - 32 * Math.sin(t * Math.PI),
        )
        if (!current) ctx.scale(0.78, 0.78)
        const img = sprites[state.order[i]]
        if (net(p) > 0 && net(p) < 10) {
          ctx.fillStyle = "#f93900"
          ctx.font = "bold 38px sans-serif"
          ctx.fillText("♛", -14, -82)
        }
        if (current) dot(0, -4, 29, "#ffdc33")
        if (img.naturalWidth) ctx.drawImage(img, -45, -85, 90, 90)
        ctx.restore()
      }
    },
  }
}
import * as T from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
const $ = (s) => document.querySelector(s),
  r = renderer(),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(40, 1, 0.1, 150),
  sun = new T.DirectionalLight(0xffeedc, 2.55)
sun.position.set(-6, 12, 5)
scene.add(sun, new T.HemisphereLight(0xffffff, 0xbbceff, 1.35))
const group = (parent = scene) => {
    let g = new T.Group()
    parent.add(g)
    return g
  },
  geo = {},
  mat = {}
function obj(g, c, x, y, z, w, h, d = w, t = 0) {
  let key = t === 1 ? "sphere" : t === 2 ? "round" : t ? [w, h, d, t] : "box"
  let shape = (geo[key] ??=
    t === 1
      ? new T.SphereGeometry(0.5, 20, 14)
      : t === 2
        ? new T.CylinderGeometry(0.5, 0.5, 1, 32)
        : t
          ? new RoundedBoxGeometry(w, h, d, 2, t)
          : new T.BoxGeometry())
  let a = new T.Mesh(
    shape,
    typeof c === "object"
      ? c
      : (mat[c] ??= new T.MeshStandardMaterial({ color: c })),
  )
  if (!t || t >= 1) a.scale.set(w, h, d)
  a.position.set(x, y, z)
  a.castShadow = !c.map
  a.receiveShadow = true
  g.add(a)
  return a
}
const B = (...a) => obj(scene, ...a),
  ink = 0x173054,
  cream = 0xfff6dd,
  yellow = 0xffbb16,
  red = 0xff4840
function label(txt, c, bg) {
  let e = document.createElement("canvas")
  e.width = e.height = 128
  let a = e.getContext("2d")
  a.fillStyle = bg
  a.beginPath()
  a.roundRect ? a.roundRect(1, 1, 126, 126, 19) : a.rect(1, 1, 126, 126)
  a.fill()
  a.fillStyle = c
  a.font = "900 90px sans-serif"
  a.textAlign = "center"
  a.textBaseline = "middle"
  if (txt === "↗") {
    a.strokeStyle = c
    a.lineWidth = 13
    a.beginPath()
    a.moveTo(30, 98)
    a.lineTo(95, 33)
    a.lineTo(95, 85)
    a.moveTo(95, 33)
    a.lineTo(43, 33)
    a.stroke()
  } else a.fillText(txt, 64, 68)
  let m = new T.CanvasTexture(e)
  m.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map: m, transparent: true })
}
const icons = ["¥", "★", "?", "♛", "↗", "♥", "◆", "!"],
  colors = [
    "#ffce32",
    "#ff7260",
    "#9c74ff",
    "#ff9ec5",
    "#51cbff",
    "#58dfad",
    "#ffb433",
    "#fff7e6",
  ],
  faces = icons.map((s, i) => label(s, i === 7 ? "#243454" : "#fff", colors[i]))
function point(j) {
  return [
    [6 - j, 6],
    [-6, 18 - j],
    [j - 30, -6],
    [6, j - 42],
  ][Math.floor(j / 12)]
}
const type = (j) => (j ? 1 + ((j * 3 + Math.floor(j / 7)) % 7) : 0)
B(ink, 0, -0.78, 0, 13.55, 0.95, 13.55, 0.36)
B(0xffc451, 0, -0.36, 0, 13.5, 0.27, 13.5, 0.12)
B(0x68cb8c, 0, -0.18, 0, 13.31, 0.3, 13.31, 0.14)
for (let j = 0; j < 48; j++) {
  let [x, z] = point(j)
  B(cream, x, 0.09, z, 0.98, 0.28, 0.98, 0.09)
  B(faces[type(j)], x, 0.235, z, 0.87, 0.012, 0.87)
}
for (let n of [-3, 3]) {
  B(0x536889, n, 0, 0, 1.35, 0.06, 10.9)
  B(0x536889, 0, 0.01, n, 10.9, 0.06, 1.35)
  for (let i = -5; i <= 5; i++) {
    B(cream, n, 0.05, i, 0.05, 0.02, 0.45)
    B(cream, i, 0.05, n, 0.45, 0.02, 0.05)
  }
}
function tower(x, z, h, c) {
  B(0x379e81, x + 0.17, 0, z + 0.14, 1.58, 0.08, 1.41, 0.04)
  B(c, x, h / 2, z, 1.42, h, 1.27, 0.09)
  B(cream, x, h, z, 1.49, 0.17, 1.33, 0.06)
  B(c, x, h + 0.18, z, 0.84, 0.28, 0.76, 0.06)
  for (let y = 0.4; y < h - 0.1; y += 0.47)
    for (let i = -1; i <= 1; i++)
      B(ink, x + i * 0.39, y, z + 0.64, 0.26, 0.28, 0.035)
  for (let side of [-1, 1])
    for (let y = 0.4; y < h - 0.1; y += 0.47) {
      for (let j of [-1, 0, 1])
        B(0x214067, x + side * 0.716, y, z + j * 0.35, 0.025, 0.29, 0.23)
      B(ink, x, y, z - 0.64, 1.09, 0.27, 0.028)
    }
  B(0x5380ab, x, h + 0.34, z, 0.57, 0.05, 0.5)
}
for (let [i, h] of [1.2, 2.4, 3.45, 1.6, 2.7, 1.4].entries())
  tower(
    [-4.46, -2.1, -0.48, 1.18, 2.83, 4.48][i],
    -4.05,
    h * 1.29,
    [red, 0x46b5dd, 0x4786d2, yellow, 0xb791ef, red][i],
  )
for (let s of [-1, 1]) {
  tower(4.48, s * 1.2, s < 0 ? 2.9 : 1.62, s < 0 ? 0xff8858 : 0x58afd7)
  tower(-4.48, s * 1.32, 1.15, s < 0 ? yellow : 0xff8886)
  for (let i = -4; i <= 4; i++) {
    let x = i * 1.16,
      z = s > 0 ? 4.8 : -2.03
    if (s < 0 && Math.abs(i) < 3) continue
    B(0x3ba580, x + 0.1, 0.03, z, 0.95, 0.08, 0.66, 2)
    B(0x914731, x, 0.4, z, 0.15, 0.74)
    B(i % 2 ? 0x17bd70 : 0x91dc36, x, 0.89, z, 0.83, 1.14, 0.83, 1)
  }
}
for (let [x, z, c] of [
  [-3.31, 1, red],
  [3.31, -1, yellow],
  [-2.7, -2, cream],
  [2.7, 2, 0xff7591],
]) {
  B(c, x, 0.29, z, 0.5, 0.42, 0.96, 0.1)
  B(ink, x, 0.52, z, 0.44, 0.23, 0.54, 0.09)
  B(c, x, 0.65, z, 0.4, 0.05, 0.32)
}
B(0x328469, 0, 0.08, 0, 4.6, 0.18, 4.6, 2)
B(yellow, 0, 0.26, 0, 4.31, 0.28, 4.31, 2)
B(cream, 0, 0.42, 0, 4, 0.1, 4, 2)
const pig = group()
pig.position.y = 2.04
pig.rotation.x = -0.22
pig.rotation.y = 0.38
const pink = 0xff888c
obj(pig, pink, 0, 0, 0, 3.4, 2.85, 2.6, 1)
for (let s of [-1, 1]) {
  obj(pig, red, s * 1.04, 1, -0.1, 0.78, 1, 0.54, 1).rotation.z = -s * 0.52
  obj(pig, ink, s * 0.68, 0.24, 1.18, 1.17, 0.77, 0.22, 0.1)
  obj(pig, cream, s * 0.68 - 0.21, 0.31, 1.3, 0.11, 0.36, 0.03).rotation.z =
    -0.5
  obj(pig, pink, s * 0.84, -1.05, 0.32, 0.69, 0.81, 0.81, 1)
  obj(pig, 0xaa374c, s * 0.22, -0.39, 1.73, 0.16, 0.28, 0.09, 1)
}
obj(pig, ink, 0, 0.29, 1.24, 0.46, 0.14, 0.08)
obj(pig, 0xff576f, 0, -0.4, 1.36, 1.35, 0.86, 0.76, 1)
obj(pig, yellow, 0, 1.48, 0, 1.11, 0.46, 1.11, 2)
for (let x of [-0.42, 0, 0.42])
  obj(pig, yellow, x, 1.81, 0, 0.31, 0.49, 0.31).rotation.z = 0.78
for (let j = 0; j < 290; j++)
  B(
    0xa3f6ed,
    Math.sin(832 * j) * 22,
    -1.35,
    Math.cos(137 * j) * 16,
    0.21 + (j % 7) * 0.08,
    0.022,
    0.06,
  )
import { species, colors as palette, animal } from "./animals.js"
const models = palette.map((_, i) => animal(i, group, obj))
let pawns = [...models]
r.shadowMap.enabled = true
r.shadowMap.type = T.PCFSoftShadowMap
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
Object.assign(sun.shadow.camera, {
  left: -11,
  right: 11,
  bottom: -11,
  top: 11,
  near: 0.1,
  far: 40,
})
sun.shadow.normalBias = 0.025
sun.shadow.bias = -0.00025
let yaw = 0.56,
  tilt = 0.63,
  zoom = 1,
  follow = true,
  orbit = 0,
  track = 0
const tau = Math.PI / 2
function bearing(j) {
  const side = Math.floor(j / 12),
    t = j - 12 * side
  return 1.02 - tau * (side + T.MathUtils.smoothstep(t, 8.8, 12))
}
function followView(w, h, short) {
  const heading = bearing(track),
    angle = heading + orbit
  const [x, z] = point(Math.floor(track) % 48),
    [xx, zz] = point((Math.floor(track) + 1) % 48)
  const f = track % 1
  const pivot = new T.Vector3(x + (xx - x) * f, 0.67, z + (zz - z) * f)
  const radius = Math.max(9.6, (6.2 * h) / w) / zoom
  cam.position
    .setFromSphericalCoords(radius, Math.PI / 2 - tilt, angle)
    .add(pivot)
  cam.lookAt(pivot)
  cam.setViewOffset(w, h, -0.062 * w, -h * (short ? 0.08 : 0.125), w, h)
  pawns.forEach((g) => (g.rotation.y = angle))
  draw()
}
const music = $("#music"),
  bg = $("audio")
let sound = true,
  started = false
try {
  sound = localStorage.bayMusic !== "off"
} catch {}
bg.volume = 0.43
function soundLabel() {
  music.textContent = sound ? "♫ 声音开" : "♫ 声音关"
  music.setAttribute("aria-pressed", sound)
}
function play() {
  if (sound && started && !document.hidden && bg.paused)
    bg.play().catch(() => {
      if (sound && bg.paused && !document.hidden) music.textContent = "♫ 播放"
    })
}
function activate(e) {
  if (e.target !== music) {
    started = true
    play()
  }
}
document.addEventListener("pointerdown", activate, true)
document.addEventListener("keydown", activate, true)
document.addEventListener("visibilitychange", () =>
  document.hidden ? bg.pause() : play(),
)
music.onclick = () => {
  sound = !sound || music.textContent === "♫ 播放"
  started = true
  if (sound) play()
  else bg.pause()
  try {
    localStorage.bayMusic = sound ? "on" : "off"
  } catch {}
  soundLabel()
}
soundLabel()

const cv = r.domElement,
  points = new Map()
cv.style.touchAction = "none"
function view() {
  let w = innerWidth,
    h = innerHeight,
    short = h <= 470
  cam.aspect = w / h
  cam.zoom = 1
  cam.clearViewOffset()
  if (follow) return followView(w, h, short)
  cam.position.setFromSphericalCoords(29, Math.PI / 2 - tilt, yaw)
  cam.lookAt(0, 0, 0)
  cam.updateMatrixWorld()
  let l = Infinity,
    u = l,
    b = -l,
    a = b
  for (let x of [-6.85, 6.85])
    for (let z of [-6.85, 6.85])
      for (let y of [-1.27, 1.45]) {
        let v = new T.Vector3(x, y, z).project(cam)
        l = Math.min(l, v.x)
        a = Math.max(a, v.x)
        u = Math.min(u, v.y)
        b = Math.max(b, v.y)
      }
  let k =
    zoom *
    Math.min(
      (short ? 1 : 1.94) / (a - l),
      (2 * (short ? 0.94 : 1 - 239 / h)) / (b - u),
    )
  cam.zoom = k
  cam.setViewOffset(
    w,
    h,
    (w * k * (l + a)) / 4,
    (-h * k * (u + b)) / 4 - (short ? 0 : 20),
    w,
    h,
  )
  pawns.forEach((g) => (g.rotation.y = yaw))
  draw()
}
function size() {
  r.setPixelRatio(Math.min(devicePixelRatio, 2))
  r.setSize(innerWidth, innerHeight)
  view()
}
function scale(v) {
  zoom = Math.min(follow ? 1.45 : 2.3, Math.max(follow ? 0.6 : 0.8, v))
  view()
}
cv.onpointerdown = (e) => {
  cv.setPointerCapture(e.pointerId)
  points.set(e.pointerId, e)
}
cv.onlostpointercapture =
  cv.onpointercancel =
  cv.onpointerup =
    (e) => points.delete(e.pointerId)
cv.onpointermove = (e) => {
  let p = points.get(e.pointerId)
  if (!p) return
  points.set(e.pointerId, e)
  if (points.size === 1) {
    if (follow)
      orbit = T.MathUtils.clamp(
        orbit - (e.clientX - p.clientX) * 0.009,
        -0.65,
        0.98,
      )
    else yaw -= (e.clientX - p.clientX) * 0.009
    tilt = Math.max(
      follow ? 0.42 : 0.28,
      Math.min(1.38, tilt + (e.clientY - p.clientY) * 0.007),
    )
    view()
  } else if (points.size === 2) {
    let q = [...points.values()].find((v) => v !== e),
      dist = (v) =>
        Math.max(5, Math.hypot(v.clientX - q.clientX, v.clientY - q.clientY))
    scale((zoom * dist(e)) / dist(p))
  }
}
cv.onwheel = (e) => {
  e.preventDefault()
  scale(zoom * Math.exp(-e.deltaY * 0.001))
}
function mode(on) {
  follow = on
  orbit = 0
  yaw = 0.56
  tilt = 0.63
  zoom = 1
  $("#follow").classList.toggle("gold", on)
  $("#wide").classList.toggle("gold", !on)
  view()
}
$("#follow").onclick = () => mode(true)
$("#wide").onclick = () => mode(false)
function draw() {
  r.render(scene, cam)
}
onresize = size
const markers = Array.from({ length: 48 }, (_, j) => {
  const [x, z] = point(j),
    g = group()
  obj(g, 0xff3444, 0, 0, 0, 0.54, 0.41, 0.47, 0.065)
  obj(g, 0xffdd18, 0, 0, 0.005, 0.115, 0.437, 0.492)
  obj(g, 0xffdd18, 0, 0, 0, 0.56, 0.09, 0.485)
  g.position.set(x, 0.49, z)
  g.visible = false
  return g
})
const modal = $("dialog"),
  roll = $("#roll"),
  die = $("#die"),
  key = "brokeBay4",
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  names = ["王多余", "钱多多", "李亏亏", "张老板"],
  items = ["疯狂消费", "强制红包", "遥控骰子", "拒绝暴富", "投资暴雷"],
  projects = [
    "沙漠滑雪场",
    "深夜减肥烧烤",
    "珠峰外卖",
    "海底电影院",
    "危房收购",
    "无糖白开水",
  ],
  wait = (n) => new Promise((f) => setTimeout(f, n))
let state,
  busy = false,
  P,
  ai
function start(n = 3, h = 1) {
  state = {
    h,
    t: 0,
    a: names
      .slice(0, n)
      .map((name, i) => ({
        name,
        m: 100,
        j: 0,
        bag: [2, 1, pick([3, 5, 6, 7, 8, 9, 10, 12])],
        invest: [],
      })),
    history: [],
    used: false,
  }
  ready()
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {}
}
function note(s, p = P) {
  state.history.unshift(p.name + " · " + s)
  state.history = state.history.filter(Boolean).slice(0, 80)
}
function net(p) {
  return p.m + p.invest.reduce((s, v) => s + v.cost, 0)
}
function ui() {
  let { a, t, h, order } = state
  track = P.j
  pawns = order.map((n) => models[n])
  models.forEach((g) => (g.visible = false))
  $("section").innerHTML = a
    .map(
      (p, i) =>
        `<article class="${(p === P ? "active" : "") + (near(p) ? " danger" : "")}"><img src="${icons3d[order[i]]}" alt="${species[order[i]]}"><div>${i >= h ? "AI " : i ? "P" + (i + 1) + " " : "你 "}${p.name}<b>${net(p)}万</b></div></article>`,
    )
    .join("")
  pawns.forEach((g, i) => {
    g.visible = !!a[i]
    g.userData.crown.visible = !!a[i] && near(a[i])
    if (!a[i]) return
    let [x, z] = point(a[i].j),
      same = a.filter((p) => p.j === a[i].j),
      offset = same.indexOf(a[i]) - (same.length - 1) / 2
    if (same.includes(P) && a[i] !== P) {
      const k = same.filter((p) => p !== P).indexOf(a[i])
      offset = [1, -1, -1.85][k]
    } else if (a[i] === P) offset = 0
    const angle = bearing(a[i].j)
    g.position.set(
      x + offset * 0.965 * Math.cos(angle),
      0.25,
      z - offset * 0.965 * Math.sin(angle),
    )
    g.scale.setScalar(a[i] === P ? 1.02 : 0.69)
  })
  $("#cards small").textContent = P.bag.length + " 张"
  $("#log small").textContent = "第 " + (1 + Math.floor(t / a.length)) + " 轮"
  $("aside").innerHTML =
    "<span>" +
    (busy
      ? P.name + " 行动中…"
      : state.t || P.lock
        ? P.name + " · 现金 " + P.m + "万 ｜ 在投 " + (net(P) - P.m) + "万"
        : $("#follow").hidden
          ? "开局 100 万 · 谁先败光谁赢！"
          : "谁先败光谁赢 · 拖动旋转，双指缩放") +
    "</span>"
  document
    .querySelectorAll("footer button,#menu,#pet,#wheel")
    .forEach((b) => (b.disabled = busy))
  roll.textContent = busy ? "行动中…" : "掷骰子"
  indicators()
  view()
}
modal.oncancel = (e) => e.preventDefault()
function ask(title, desc, opts = ["继续"]) {
  modal.className = ""
  modal.innerHTML = "<h2></h2><p></p>"
  modal.children[0].textContent = title
  modal.children[1].textContent = desc
  return new Promise((f) => {
    opts.forEach((o, i) => {
      let b = document.createElement("button")
      b.textContent = o
      if (!i) b.className = "gold"
      b.onclick = () => {
        modal.close()
        f(i)
      }
      modal.append(b)
    })
    modal.showModal()
    modal.scrollTop = 0
  })
}
async function setup() {
  let n =
    2 +
    (await ask("开几人局？", "同一台设备轮流操作", ["2 人", "3 人", "4 人"]))
  let h =
    1 +
    (await ask(
      "几位真人？",
      "空位由电脑补齐",
      names.slice(0, n).map((_, i) => i + 1 + " 位真人"),
    ))
  start(n, h)
}
async function hop() {
  const from = P.j,
    g = pawns[state.a.indexOf(P)]
  const [x, z] = point(from),
    [xx, zz] = point((from + 1) % 48)
  const time = matchMedia("(prefers-reduced-motion:reduce)").matches
    ? 0
    : ai
      ? 165
      : 255
  await new Promise((done) => {
    let start = performance.now()
    function frame(now) {
      let f = time ? T.MathUtils.clamp((now - start) / time, 0, 1) : 1
      track = from + f
      const bounce = Math.sin(f * Math.PI)
      const { head, body, ears } = g.userData
      body.rotation.z = 0.125 * bounce * (from % 2 ? 1 : -1)
      head.rotation.x = -0.37 - 0.15 * bounce
      ears.forEach((ear) => (ear.rotation.x = -0.38 * bounce))
      g.position.set(
        x + (xx - x) * f,
        0.25 + 0.38 * Math.sin(Math.PI * f),
        z + (zz - z) * f,
      )
      view()
      if (f < 1) requestAnimationFrame(frame)
      else done()
    }
    requestAnimationFrame(frame)
  })
  P.j = (from + 1) % 48
  ui()
}
const skills = [
  "精明算计",
  "冰上滑行",
  "疯狂购物",
  "大胃王",
  "带薪休假",
  "九条命",
  "超级跳跃",
  "顺手牵羊",
]
const descriptions = [
  "下一笔收入转给对手",
  "掷骰后自选多走 1～3 格",
  "下一笔消费翻倍",
  "举办宴会，消费 12 万",
  "经过起点免领工资",
  "重抽下一次随机事件",
  "跳到前方指定特殊格",
  "随机偷取对手一张牌",
]
const short = [
  "转送收入",
  "加走几格",
  "双倍消费",
  "宴会 −12万",
  "免领工资",
  "事件重抽",
  "自选跳跃",
  "偷道具",
]
items.push(
  "最佳员工",
  "乾坤挪移",
  "黑金卡",
  "吸金磁铁",
  "双倍骰子",
  "暴富陷阱",
  "商业间谍",
  "截胡",
)
const effects = [
  "消费 5 万",
  "对手领 10 万",
  "选择 1～6 点立即走",
  "挡下一笔收入",
  "首个投资亏光",
  "对手连续 3 回合领 5 万",
  "和对手交换位置",
  "下次消费翻倍",
  "下次收入转给对手",
  "立即掷两颗骰子",
  "选前方一格埋下 15 万",
  "对方首个项目必赚",
  "替对手付下笔消费",
]
const events = [
  "金融危机",
  "购物狂欢",
  "全民红包",
  "项目缩水",
  "暴富星期五",
  "台风登陆",
  "税务检查",
  "财神降临",
]
const info = [
  "本轮到期项目只有 5% 机会爆红",
  "本轮每笔消费翻倍",
  "所有玩家获得 10 万",
  "所有在投项目账面价值下跌约 40%",
  "本轮所有收入翻倍",
  "每人支付 8 万维修费",
  "缴纳正现金的 15%，向上取整",
  "一名幸运儿收到 30 万",
]
const dice = () => pick([1, 2, 3, 4, 5, 6]),
  idx = (p) => state.a.indexOf(p),
  pet = (p) => state.order[idx(p)],
  round = () => 1 + Math.floor(state.t / state.a.length)
const near = (p) => net(p) > 0 && net(p) < 10,
  won = () => state.a.some((p) => net(p) <= 0),
  opponents = () =>
    state.a.filter((p) => p !== P).sort((a, b) => net(a) - net(b))
const reduce = matchMedia("(prefers-reduced-motion:reduce)")
const remaining = () => Math.max(0, (P.cd || 0) - round()),
  wheelWait = () => Math.max(0, (P.wheel || 0) - round())
const sounds = [diceSound, popSound, coinsSound].map((url) => new Audio(url))
function sfx(i) {
  if (!sound || document.hidden) return
  const a = sounds[i]
  a.currentTime = 0
  a.volume = 0.58
  a.play().catch(() => {})
}
function burst(kind, who = P) {
  sfx(kind === 0 ? 1 : 2)
  if (reduce.matches) return
  const pos = $("section").children[idx(who)].getBoundingClientRect()
  for (let i = 0; i < 16; i++) {
    const chip = document.createElement("div")
    chip.className = "burst"
    chip.textContent = "¥"
    document.body.append(chip)
    const x = 155 * Math.cos(i * 2.4),
      y = 125 * Math.sin(i * 2.4)
    chip.animate(
      [
        { transform: "scale(.2)" },
        {
          transform: "translate(" + x + "px," + y + "px) rotate(140deg)",
          offset: 0.5,
        },
        {
          transform:
            "translate(" +
            (pos.left + pos.width / 2 - innerWidth / 2) +
            "px," +
            (pos.top - innerHeight / 2) +
            "px) scale(.2)",
          opacity: 0,
        },
      ],
      { duration: 620 + i * 19, direction: kind < 0 ? "reverse" : "normal" },
    ).onfinish = () => chip.remove()
  }
}
function attack(text, target = P) {
  sfx(1)
  const q = $("section").children[idx(target)].getBoundingClientRect()
  const a = document.createElement("div")
  a.className = "fly"
  a.textContent = text
  document.body.append(a)
  a.animate(
    [
      { transform: "translate(-50%,20px) scale(.65)" },
      { transform: "translate(-50%,-35px) scale(1.15)", offset: 0.55 },
      {
        transform:
          "translate(calc(-50% + " +
          (q.left + q.width / 2 - innerWidth / 2) +
          "px)," +
          (q.bottom - innerHeight / 2) +
          "px) scale(.4)",
        opacity: 0.15,
      },
    ],
    { duration: reduce.matches ? 1 : 870 },
  ).onfinish = () => a.remove()
}
function indicators() {
  markers.forEach((g, j) => (g.visible = state.traps[j] != null))
  document.body.dataset.event = state.event ?? -1
  sun.color.set(
    state.event === 5 ? 0x99bcff : state.event === 4 ? 0xffb06d : 0xffeedc,
  )
  const danger = state.a.filter(near)
  const tags = [
    danger.length
      ? "破产警报 · " +
        danger.map((p) => p.name + " " + net(p) + "万").join(" / ")
      : "",
    state.event >= 0 ? events[state.event] : "",
  ]
  const status = $("#status")
  status.innerHTML = ""
  if (tags.some(Boolean)) {
    const tag = document.createElement("span")
    tag.textContent = tags.filter(Boolean).join(" · ")
    tag.style.background = danger.length ? "#c22a44" : "#603fb0"
    status.append(tag)
  }
  bg.playbackRate = danger.length ? 1.14 : 1
  $("#pet").textContent = P.lock ? "角色" : "选动物"
  $("#cards small").textContent = state.used ? "已用" : P.bag.length + " 张"
  $("#skill small").textContent =
    pet(P) === 4 ? "被动" : remaining() ? remaining() + " 轮" : short[pet(P)]
  $("#wheel small").textContent = wheelWait() ? wheelWait() + " 轮" : "可转"
  $("#wheel").disabled = busy || wheelWait() > 0
}
function addCard(p, id = pick(items.map((_, i) => i))) {
  const lost = p.bag.length >= 5 ? p.bag.shift() : null
  p.bag.push(id)
  const msg =
    "获得「" +
    items[id] +
    "」" +
    (lost != null ? "，替换「" + items[lost] + "」" : "")
  note(msg, p)
  return msg
}
function change(p, n, reason) {
  p.m += n
  const msg = reason + " " + (n > 0 ? "+" : "") + n + "万"
  note(msg, p)
  return msg
}
function income(p, n, why) {
  let q = p
  if (p.gift != null) {
    q = state.a[p.gift]
    delete p.gift
    why += " → " + q.name
    note(why, p)
  }
  if (q.shield) {
    q.shield = false
    note(why + " 已拒收", q)
    return why + " 已拒收"
  }
  return change(q, n * (state.event === 4 ? 2 : 1), why)
}
function spend(p, n, why) {
  let q = p
  if (p.steal != null) {
    q = state.a[p.steal]
    delete p.steal
    why += " · " + q.name + " 截胡"
    note(why, p)
  }
  const cost = n * (q.double ? 2 : 1) * (state.event === 1 ? 2 : 1)
  q.double = false
  return change(q, -cost, why)
}
function swap(q) {
  const t = P.j
  P.j = q.j
  q.j = t
  return "和" + q.name + "交换位置"
}
async function choose(list, title) {
  if (!list.length || ai) return list[0]
  const n = await ask(
    title,
    "选择对手",
    list.map((q) => q.name + " · " + net(q) + " 万").concat("取消"),
  )
  return list[n]
}
function lock() {
  P.lock = true
}
const failure = (msg) => (ai ? null : ask("暂时无法使用", msg))
async function useCard(k) {
  const id = P.bag[k],
    title = items[id]
  let q,
    steps = 0,
    rollNow = false,
    msg = title
  if (id == null || state.used) return
  if ([1, 5, 6, 8, 11, 12].includes(id)) {
    const targets = opponents().filter((p) =>
      id === 11
        ? p.invest.length && !p.invest[0].boom
        : id === 12
          ? p.steal == null
          : id !== 5 || !p.salary,
    )
    if (!targets.length) return failure("没有符合条件的对手")
    if (id === 8 && P.gift != null) return failure("收入转移已生效")
    q = await choose(targets, title)
    if (!q) return
  }
  if (id === 0) msg = spend(P, 5, title)
  if (id === 1) msg = income(q, 10, q.name + " 收到红包")
  if (id === 2 || id === 10) {
    const slots = Array.from({ length: 6 }, (_, i) => i + 1).filter(
      (d) => id === 2 || !state.traps[(P.j + d) % 48],
    )
    if (!slots.length) return failure("前方已布满陷阱")
    const n = ai
      ? pick(slots)
      : slots[
          await ask(
            title,
            id === 2 ? "选择落点，立即移动" : "下一个停在这里的对手收入 15 万",
            slots.map((d) => landing(d)).concat("取消"),
          )
        ]
    if (!n) return
    if (id === 2) {
      steps = n
      rollNow = true
    } else {
      state.traps[(P.j + n) % 48] = idx(P)
      msg += " · 第 " + (((P.j + n) % 48) + 1) + " 格"
    }
  }
  if (id === 3) {
    if (P.shield) return failure("已有保护")
    P.shield = true
  }
  if (id === 4) {
    if (!P.invest.length) return failure("需要有在投项目")
    msg = P.invest.shift().name + " 暴雷"
  }
  if (id === 5) q.salary = 3
  if (id === 6) msg = swap(q)
  if (id === 7) {
    if (P.double) return failure("已有双倍消费")
    P.double = true
  }
  if (id === 8) P.gift = idx(q)
  if (id === 9) rollNow = true
  if (id === 11) q.invest[0].boom = true
  if (id === 12) q.steal = idx(P)
  P.bag.splice(k, 1)
  state.used = true
  lock()
  note(title + (q ? " → " + q.name : ""))
  attack(title, q || P)
  if (won()) return finish()
  if (rollNow) return go(steps, id === 9)
  ui()
  if (!ai) save()
  $("aside").innerHTML = "<span>" + msg + (q ? " · " + q.name : "") + "</span>"
}
$("#cards").onclick = async () => {
  if (state.used || !P.bag.length)
    return ask(
      "道具袋",
      state.used ? "每回合限用一张" : "每两轮补牌，◆ 格也可购买",
    )
  const k = await ask(
    "道具袋 · " + P.bag.length + "/5",
    "每回合限用一张，满袋会替换最早的牌",
    P.bag.map((id) => items[id] + " · " + effects[id]).concat("返回"),
  )
  if (k < P.bag.length) await useCard(k)
}
function landing(d) {
  const n = (P.j + d) % 48
  return (
    "前进 " +
    d +
    " 格　" +
    icons[type(n)] +
    (state.traps[n] != null ? " · 陷阱" : "")
  )
}
$("#pet").onclick = async () => {
  const order = state.order
  if (P.lock)
    return ask(
      species[pet(P)] + " · " + skills[pet(P)],
      descriptions[pet(P)] + "\n本局已锁定，下局首次行动前可重选。",
    )
  const available = order.filter((n) => !state.a[order.indexOf(n)]?.lock)
  const task = ask(
    "选择动物",
    "首次行动后锁定，选中同伴时互换棋子",
    available.map((i) => species[i]).concat("返回"),
  )
  modal.className = "roster"
  modal.querySelectorAll("button").forEach((b, j) => {
    const n = available[j]
    if (n == null) {
      b.className = ""
      return
    }
    b.className = n === pet(P) ? "gold" : ""
    b.innerHTML =
      '<img src="' +
      icons3d[n] +
      '">' +
      species[n] +
      "<small>" +
      short[n] +
      "</small>"
  })
  const n = available[await task]
  if (n == null) return
  const j = order.indexOf(n),
    old = pet(P)
  order[idx(P)] = n
  order[j] = old
  save()
  ui()
}
async function skill() {
  const id = pet(P),
    label = skills[id],
    desc = descriptions[id]
  if (id === 4 || remaining())
    return ai
      ? null
      : ask(
          label,
          desc +
            "\n" +
            (id === 4
              ? "被动技能 · 自动生效"
              : "还需等待 " + remaining() + " 轮"),
        )
  if (
    (id === 0 && P.gift != null) ||
    (id === 2 && P.double) ||
    (id === 5 && P.reroll) ||
    (id === 1 && P.slide)
  )
    return failure("技能效果仍在等待触发")
  let q, d
  if (id === 0 || id === 7) {
    const eligible = opponents().filter((p) => id !== 7 || p.bag.length)
    if (!eligible.length) return failure("对手都没有牌")
    q = await choose(eligible, label + " · " + desc)
    if (!q) return
  } else if (id === 6) {
    const slots = Array.from({ length: 10 }, (_, j) => j + 1).filter((n) =>
      [2, 6, 7].includes(type((P.j + n) % 48)),
    )
    d = ai
      ? pick(slots)
      : slots[
          await ask(
            label,
            "跳到前方 10 格内的事件格或道具格，替代掷骰",
            slots.map(landing).concat("返回"),
          )
        ]
    if (!d) return
  } else if (
    !ai &&
    (await ask(label, desc + "\n每 4 轮可用一次", ["发动技能", "返回"]))
  )
    return
  if (id === 0) P.gift = idx(q)
  if (id === 1) P.slide = true
  if (id === 2) P.double = true
  if (id === 3) spend(P, 12, "大胃王宴会")
  if (id === 5) P.reroll = true
  let extra = ""
  if (id === 7)
    extra = addCard(
      P,
      q.bag.splice(Math.floor(Math.random() * q.bag.length), 1)[0],
    )
  P.cd = round() + 4
  lock()
  note(label + (q ? " → " + q.name : ""))
  attack(label, q || P)
  if (won()) return finish()
  if (d) return go(d)
  ui()
  if (!ai) save()
  $("aside").innerHTML = "<span>" + label + " · " + (extra || desc) + "</span>"
}
$("#skill").onclick = () => skill()
const wedges = [
  "−5万",
  "−10万",
  "−20万",
  "道具",
  "+10万",
  "换位",
  "+30万",
  "减半",
]
const limits = [25, 45, 60, 75, 85, 90, 95, 100]
function prize(k) {
  if (k < 3) return spend(P, [5, 10, 20][k], "转盘消费")
  if (k === 3) return addCard(P)
  if (k === 5) return swap(pick(opponents()))
  if (k === 7) return change(P, -Math.ceil(Math.max(0, P.m) / 2), "现金减半")
  return income(P, k === 4 ? 10 : 30, "转盘奖金")
}
async function wheel() {
  if (wheelWait() || (busy && !ai)) return
  const spinValue = Math.random() * 100,
    k = limits.findIndex((v) => v > spinValue)
  if (!ai) {
    const task = ask("存钱猪大转盘", "每 3 轮可转一次 · 扇区大小代表概率", [
      "转起来！",
      "先不转",
    ])
    const el = document.createElement("div")
    el.id = "spin"
    el.innerHTML = '<div id="disk"></div><div id="snout"></div>'
    modal.querySelector("p").after(el)
    const disk = $("#disk"),
      parts = []
    const colors = [
      "#ffe395",
      "#4bdfc1",
      "#ffc849",
      "#76d4ff",
      "#ff97aa",
      "#bcabff",
      "#ff7482",
      "#75ef99",
    ]
    limits.forEach((lim, i) => {
      const from = limits[i - 1] || 0
      parts.push(colors[i] + " " + from + "% " + lim + "%")
      const b = document.createElement("b")
      b.textContent = wedges[i]
      b.style.transform = "rotate(" + (from + lim) * 1.8 + "deg)"
      if (i > 4)
        b.innerHTML = '<strong class="spoke">' + wedges[i] + "</strong>"
      disk.append(b)
    })
    disk.style.background = "conic-gradient(" + parts.join(",") + ")"
    el.onclick = () => modal.querySelector("button")?.click()
    if (await task) return
    busy = true
    ui()
    modal.querySelectorAll("button").forEach((b) => b.remove())
    modal.showModal()
    const deg = 1800 - ((limits[k - 1] || 0) + limits[k]) * 1.8
    sfx(0)
    await disk.animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(" + deg + "deg)" }],
      {
        easing: "cubic-bezier(.16,.7,.12,1)",
        duration: reduce.matches ? 50 : 2140,
        fill: "forwards",
      },
    ).finished
    $("#snout").className = k < 3 || k === 7 ? "good" : "bad"
    modal.querySelector("h2").textContent = "转到「" + wedges[k] + "」"
    await wait(550)
    modal.close()
  }
  lock()
  P.wheel = round() + 3
  const msg = prize(k)
  note("转盘 · " + msg)
  if (!reduce.matches && !$("#follow").hidden) {
    const then = performance.now()
    function wobble(now) {
      const t = Math.min(1, (now - then) / 490)
      pig.rotation.z = 0.3 * Math.sin(t * Math.PI * 2)
      pig.position.y = 2.04 + Math.sin(t * Math.PI) * 0.45
      draw()
      if (t < 1) requestAnimationFrame(wobble)
    }
    requestAnimationFrame(wobble)
  }
  if (!ai) save()
  ui()
  burst(k < 3 || k === 7 ? -1 : 1)
  $("aside").innerHTML = "<span>" + P.name + " · " + msg + "</span>"
  if (won()) return finish()
  await wait(ai ? 550 : 830)
  if (!ai) {
    busy = false
    ui()
    $("aside").innerHTML = "<span>" + msg + "</span>"
  }
}
$("#wheel").onclick = () => wheel()
let down
cv.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]))
cv.addEventListener("click", (e) => {
  if (
    !down ||
    busy ||
    wheelWait() ||
    modal.open ||
    Math.hypot(down[0] - e.clientX, down[1] - e.clientY) > 6
  )
    return
  const ray = new T.Raycaster()
  ray.setFromCamera(
    new T.Vector2(
      (2 * e.clientX) / innerWidth - 1,
      1 - (2 * e.clientY) / innerHeight,
    ),
    cam,
  )
  if (!$("#follow").hidden && ray.intersectObject(pig, true).length) wheel()
  else if (
    $("#follow").hidden &&
    Math.hypot(innerWidth / 2 - e.clientX, innerHeight / 2 + 25 - e.clientY) <
      Math.min(innerWidth, innerHeight - 260) * 0.11
  )
    wheel()
})
function globalEvent() {
  const e = (state.event = pick(
    events.map((_, i) => i).filter((i) => i !== state.lastEvent),
  ))
  state.lastEvent = e
  const lines = []
  if (e === 7) {
    let p = pick(state.a)
    lines.push(income(p, 30, p.name + " 收到财神红包"))
  }
  for (const p of state.a) {
    if (e === 2) lines.push(income(p, 10, p.name + " 领红包"))
    if (e === 3) {
      const before = net(p)
      p.invest.forEach((v) => (v.cost = Math.round(v.cost * 0.6)))
      const line = p.name + " 项目减值 " + (before - net(p)) + "万"
      lines.push(line)
      note(line, p)
    }
    if (e === 5) lines.push(change(p, -8, p.name + " 维修"))
    if (e === 6)
      lines.push(
        change(p, -Math.ceil(Math.max(0, p.m) * 0.15), p.name + " 交税"),
      )
  }
  note("全场 · " + events[e])
  return lines.join("\n")
}
async function ready() {
  state.order = state.order || [0, 1, 2, 3]
  for (let i = 0; i < 8; i++) if (!state.order.includes(i)) state.order.push(i)
  state.traps ??= {}
  orbit = 0
  P = state.a[state.t % state.a.length]
  ai = idx(P) >= state.h
  busy = true
  if (state.end || won()) return finish()
  if (state.opened !== state.t) {
    state.opened = state.t
    if (idx(P) === 0) {
      state.event = -1
      if (round() % 4 === 0) {
        const lines = globalEvent()
        ui()
        save()
        sfx(1)
        await ask(
          "第 " + round() + " 轮 · " + events[state.event],
          info[state.event] + "\n" + lines,
          ["全场生效"],
        )
        if (won()) return finish()
      }
    }
    if (round() % 2 === 0 && P.bag.length < 5) addCard(P)
    if (P.salary) {
      P.salary--
      income(P, 5, "最佳员工奖金")
    }
  }
  busy = ai
  save()
  ui()
  if (!ai) return
  await wait(480)
  if (!wheelWait() && net(P) > 15 && Math.random() < 0.54) {
    await wheel()
    if (state.end || won() || !ai) return
  }
  if (
    !remaining() &&
    [0, 1, 2, 3, 5, 7].includes(pet(P)) &&
    Math.random() < 0.62
  ) {
    await skill()
    if (state.end || won() || !ai) return
    await wait(420)
  }
  const k = P.bag.findIndex(
    (id) =>
      [0, 1, 3, 5, 7, 8, 11, 12].includes(id) || (id === 4 && P.invest.length),
  )
  if (k >= 0) {
    await useCard(k)
    if (state.end || won() || !ai) return
    await wait(420)
  }
  go()
}
async function finish() {
  state.end = true
  busy = true
  save()
  ui()
  const ranks = [...state.a].sort((a, b) => net(a) - net(b))
  burst(-1, ranks[0])
  const choice = await ask(
    ranks[0].name + " 荣获百万首负！",
    ranks
      .map(
        (p, i) =>
          i +
          1 +
          "　" +
          species[pet(p)] +
          " · " +
          p.name +
          "　" +
          net(p) +
          " 万",
      )
      .join("\n"),
    ["再败一次", "更换人数"],
  )
  if (choice) setup()
  else start(state.a.length, state.h)
}
const surprises = [
  ["年会抽中头奖", 12],
  ["随了十份礼金", -10],
  ["豪车蹭了护栏", -16],
  ["摸鱼被评为效率之星", 8],
  ["付费学习如何省钱", -12],
  ["奶茶店三天倒闭", -18],
  ["危房拆迁补偿", 23],
  ["给猫开了一家健身房", -14],
]
async function go(fixed = 0, double = false) {
  lock()
  busy = true
  ui()
  const first = fixed || dice(),
    second = double ? dice() : 0,
    msgs = []
  let n = first + second
  sfx(0)
  for (let k = 0; k < 6; k++) {
    die.textContent = k === 5 ? n : k + 1
    die.style.transform = "translate(-50%,-50%) rotate(" + (5 - k) * 61 + "deg)"
    await wait(65)
  }
  await wait(210)
  die.textContent = ""
  if (P.slide) {
    const more = ai
      ? pick([1, 2, 3])
      : await ask(
          "冰上滑行 · 原本 " + n + " 点",
          "选择最终落点",
          [0, 1, 2, 3].map((d) => landing(n + d)),
        )
    n += more
    P.slide = false
  }
  for (let k = 0; k < n; k++) {
    await hop()
    if (!P.j)
      msgs.push(
        pet(P) === 4
          ? "带薪休假，免领工资"
          : income(P, 10, "路过起点，强制发薪"),
      )
  }
  if (state.traps[P.j] != null && state.traps[P.j] !== idx(P)) {
    delete state.traps[P.j]
    msgs.push(income(P, 15, "暴富陷阱"))
  }
  const chance = state.event === 0 ? 0.05 : 0.21
  for (let v of [...P.invest])
    if (--v.left <= 0) {
      P.invest.splice(P.invest.indexOf(v), 1)
      if (v.boom || Math.random() < chance)
        msgs.push(income(P, v.cost * 3, v.name + " 爆红！回款"))
      else {
        msgs.push(v.name + " 倒闭，损失 " + v.cost + " 万")
        note(msgs.at(-1))
      }
      if (won()) break
    }
  const j = type(P.j),
    project = pick(projects),
    cost = j === 4 ? 15 : 20
  if (!won()) {
    if ([1, 4].includes(j) && P.m >= cost) {
      const invest = ai
        ? Math.random() < 0.65
        : !(await ask(
            icons[j] + " " + project,
            "投入 " +
              cost +
              " 万，两次行动后揭晓。\n通常 79% 血本无归，21% 收回三倍。\n未结算本金仍算资产。",
            ["我要投资", "改请客 · 花 6 万"],
          ))
      if (invest) {
        P.invest.push({ name: project, cost, left: 2 })
        msgs.push(change(P, -cost, "投资 " + project))
      } else msgs.push(spend(P, 6, "请客"))
    } else if (j === 6) {
      msgs.push(addCard(P), spend(P, 6, "道具店"))
    } else if (j === 2 || j === 7) {
      let event = pick(surprises)
      if (P.reroll) {
        const again = ai
          ? event[1] > 0
          : !(await ask("九条命", event.join(" ") + " 万", [
              "重新抽取",
              "保留结果",
            ]))
        if (again) event = pick(surprises.filter((v) => v !== event))
        P.reroll = false
      }
      msgs.push(
        event[1] > 0
          ? income(P, event[1], event[0])
          : spend(P, -event[1], event[0]),
      )
    } else if (j) {
      const factor =
        ((P.steal != null ? state.a[P.steal] : P).double ? 2 : 1) *
        (state.event === 1 ? 2 : 1)
      const big = ai
        ? Math.random() < 0.74
        : !(await ask(
            j === 3 ? "♛ 奢侈品拍卖" : "♥ 好友聚会",
            "豪华套餐有 25% 几率返现 32 万。" +
              (P.steal != null
                ? "\n本次由 " + state.a[P.steal].name + " 付款！"
                : ""),
            [
              "赌一把 · 花 " + 16 * factor + " 万",
              "稳稳花掉 " + 9 * factor + " 万",
            ],
          ))
      msgs.push(spend(P, big ? 16 : 9, big ? "豪华套餐" : "普通套餐"))
      if (!won() && big && Math.random() < 0.25)
        msgs.push(income(P, 32, "糟糕！双倍返现"))
    }
  }
  ui()
  if (won()) return finish()
  const title = P.name + " 前进 " + n + " 格",
    body = msgs.join("\n")
  const g = pawns[idx(P)]
  g.userData.expression.visible = true
  g.userData.head.rotation.z = near(P) ? 0.21 : -0.14
  draw()
  burst(msgs.some((s) => s.includes("+")) ? 1 : -1)
  $("aside").innerHTML = "<span>" + title + " · " + msgs.at(-1) + "</span>"
  await wait(ai ? 980 : 490)
  g.userData.expression.visible = false
  g.userData.head.rotation.z = 0
  draw()
  if (!ai)
    await ask(
      near(P) ? "破产警报！" : title,
      body + "\n净资产 " + net(P) + " 万",
      ["知道了"],
    )
  state.t++
  state.used = false
  ready()
}
roll.onclick = () => go()
$("#log").onclick = () => {
  const traps = Object.keys(state.traps).map(
    (n) => "第 " + (+n + 1) + " 格有暴富陷阱",
  )
  const flags = [
    P.shield ? "拒收一次" : "",
    P.gift != null ? "下笔收入转给" + state.a[P.gift].name : "",
    P.steal != null ? "下笔消费由" + state.a[P.steal].name + "截胡" : "",
    P.double ? "消费翻倍" : "",
    P.salary ? "还有 " + P.salary + " 次奖金" : "",
    P.slide ? "滑行已开启" : "",
    P.reroll ? "可重抽事件" : "",
  ]
  ask(
    "第 " + round() + " 轮 · " + P.name,
    [
      "现金 " + P.m + " 万 · 当前第 " + (P.j + 1) + " 格",
      state.event >= 0 ? info[state.event] : "",
      ...flags,
      ...traps,
      ...P.invest.map(
        (v) => v.name + " " + v.cost + " 万 · 剩 " + v.left + " 次行动",
      ),
      ...state.history.slice(0, 10),
    ]
      .filter(Boolean)
      .join("\n"),
    ["返回"],
  )
}
$("#menu").onclick = async () => {
  if (
    await ask(
      "百万首负",
      "净资产 = 现金 + 在投本金。先归零就赢！\n首次行动前可选动物，之后角色锁定。\n掷骰前可用技能、转盘和一张道具。\n每 2 轮补牌，转盘间隔 3 轮。\n每 4 轮有全场事件。低于 10 万亮警报！\n★ ↗ 投资　♛ ♥ 消费　◆ 道具\n? ! 事件　¥ 发薪 10 万\n进度自动保存在当前浏览器。",
      ["继续游戏", "重新开局 / 设置人数"],
    )
  )
    setup()
}
size()
try {
  state = JSON.parse(localStorage.getItem(key))
} catch {}
state ? ready() : start()
