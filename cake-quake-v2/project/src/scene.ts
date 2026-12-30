import * as T from 'three'
import { dirs, colors, type State } from './rules'
const pi = Math.PI,
  tau = pi * 2,
  cos = Math.cos,
  sin = Math.sin
const cream = '#fff3d9',
  ink = '#351d36',
  pink = '#ff678a',
  red = '#ef2443'
function paint(kind: number) {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')!
  g.translate(512, 512)
  if (kind < 0) {
    let fade = g.createRadialGradient(0, 0, 0, 0, 0, 512)
    fade.addColorStop(0, '#301c33bf')
    fade.addColorStop(0.53, '#31142f82')
    fade.addColorStop(1, '#31142f00')
    g.fillStyle = fade
    g.fillRect(-512, -512, 1024, 1024)
  } else {
    const arc = (r, w, color, a = 0, b = tau) => {
      g.beginPath()
      g.arc(0, 0, r, a, b)
      g.strokeStyle = color
      g.lineWidth = w
      g.stroke()
    }
    const wood = g.createRadialGradient(-90, -120, 50, 0, 0, 500)
    wood.addColorStop(0, ['#fff1c9', '#d7ffff', '#ffdcad'][kind])
    wood.addColorStop(0.83, ['#ffbf78', '#92e2ec', '#ffae78'][kind])
    wood.addColorStop(1, ['#e08039', '#55b3e7', '#dd5b48'][kind])
    g.fillStyle = wood
    g.fillRect(-512, -512, 1024, 1024)
    g.save()
    g.rotate(-0.18)
    for (let j = -4; j <= 4; j++) {
      g.fillStyle = j % 2 ? '#99420a0a' : '#ffffea10'
      g.fillRect(-600, j * 133 - 67, 1200, 133)
      g.fillStyle = '#8f3f2116'
      g.fillRect(-600, j * 133 - 67, 1200, 4)
      g.fillStyle = '#ffffdf64'
      g.fillRect(-600, j * 133 - 63, 1200, 4)
      for (let k = 0; k < 3; k++) {
        g.beginPath()
        g.ellipse(
          410 * sin(16 * j + k * 3),
          j * 133 + 32 * cos(21 * j + 3 * k),
          90 + 32 * sin(k + j),
          5 + k * 1.7,
          0,
          0,
          tau,
        )
        g.strokeStyle = '#a45a1714'
        g.lineWidth = 3
        g.stroke()
      }
    }
    g.restore()
    for (let m = 0; m < 32; m++) {
      g.save()
      g.rotate((m * tau) / 32)
      g.fillStyle = '#ffffdc88'
      g.beginPath()
      g.arc(446, 0, 24, 0, tau)
      g.fill()
      g.fillStyle = '#ee883998'
      g.beginPath()
      g.arc(438, 0, 5, 0, tau)
      g.fill()
      g.restore()
    }
    arc(491, 42, '#9e4c31')
    arc(485, 32, '#fff1c4')
    arc(457, 8, '#fff0bf')
    g.lineCap = 'round'
    dirs.forEach(([x, y], i) => {
      let a = Math.atan2(-y, x)
      arc(485, 32, colors[i], a - pi / 4 + 0.036, a + pi / 4 - 0.036)
      g.save()
      for (let l = -3; l <= 3; l++) {
        const b = a + l * 0.193
        g.fillStyle = '#fffbedad'
        g.beginPath()
        g.arc(485 * cos(b), 485 * sin(b), 5.2, 0, tau)
        g.fill()
      }
      g.rotate(a)
      g.beginPath()
      g.moveTo(396, -34)
      g.lineTo(370, 0)
      g.lineTo(396, 34)
      g.lineWidth = 23
      g.strokeStyle = '#fff3ce'
      g.stroke()
      g.lineWidth = 12
      g.strokeStyle = colors[i]
      g.stroke()
      g.restore()
    })
    g.setLineDash([15, 19])
    arc(307, 8, '#fffdf3')
    g.setLineDash([])
    for (let i = 0; i < 4; i++) {
      g.rotate(pi / 2)
      g.beginPath()
      g.moveTo(109, 0)
      g.lineTo(447, 0)
      g.strokeStyle = '#fff3cdad'
      g.lineWidth = 5
      g.stroke()
      for (const x of [160, 335]) {
        g.save()
        g.translate(x, 50)
        g.rotate(pi / 4)
        g.fillStyle = '#fff0c294'
        g.fillRect(-10, -10, 20, 20)
        g.restore()
      }
    }
    g.fillStyle = '#fff9db69'
    for (let a = 0; a < tau; a += tau / 14) {
      g.beginPath()
      g.arc(cos(a) * 115, sin(a) * 115, 28, 0, tau)
      g.fill()
    }
    arc(110, 6, '#fff2b9')
    arc(92, 3, '#fff2b9')
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function scene(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1))
  const world = new T.Scene(),
    cam = new T.OrthographicCamera(-1.46, 1.46, 1.46, -1.46, 0.3, 25)
  cam.position.set(0, -5.1, 10)
  cam.lookAt(0, 0, 0)
  const key = new T.DirectionalLight('#fff3d7', 2.05)
  key.position.set(-4, 4, 7)
  const back = new T.DirectionalLight('#fff6ed', 1)
  back.position.set(4, 3, 1)
  world.add(new T.HemisphereLight('#fffaff', '#f6c9dc', 1.78), key, back)
  const root = (parent, x = 0, y = 0, z = 0) => {
    const g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  const sphere = new T.SphereGeometry(1, 24, 16),
    balls: { node: T.Group; color: T.Color }[] = []
  const ball = (parent, c, x, y, z, w, h = w, d = w) => {
    const node = root(parent, x, y, z)
    node.scale.set(w, h, d)
    balls.push({ node, color: new T.Color(c) })
    return node
  }
  function mesh(parent, geo, mat, z = 0) {
    let m = new T.Mesh(geo, mat)
    parent.add(m)
    m.position.z = z
    return m
  }
  function tube(group, c, r, h, z, rt = r) {
    const geo = new T.CylinderGeometry(rt, r, h, 64)
    geo.rotateX(pi / 2)
    return mesh(group, geo, new T.MeshPhongMaterial({ color: c, shininess: 22, specular: 0x1c1511 }), z)
  }
  function ring(group, c, r, w, z) {
    return mesh(group, new T.TorusGeometry(r, w, 10, 80), new T.MeshPhongMaterial({ color: c }), z)
  }
  const shade = paint(-1),
    tops = [0, 1, 2].map(paint)
  function shadow(par, x, y, z, r, opacity = 0.68) {
    const m = mesh(
      par,
      new T.PlaneGeometry(2 * r, 2 * r),
      new T.MeshBasicMaterial({ map: shade, transparent: true, opacity, depthWrite: false }),
      z,
    )
    m.position.set(x, y, z)
    return m
  }
  const table = root(world)
  shadow(world, 0.04, 0.12, -0.5, 1.35, 0.84)
  tube(table, '#93401e', 1.015, 0.115, -0.081)
  ring(table, '#c36332', 0.994, 0.028, -0.11)
  ring(table, '#ffb15a', 0.997, 0.03, -0.04)
  const top = mesh(table, new T.CircleGeometry(1.006, 96), new T.MeshBasicMaterial({ map: tops[0] }), 0.001)
  ring(table, '#fff4d6', 1.005, 0.013, -0.007)
  ring(table, '#ffb243', 1.012, 0.014, -0.079)
  for (let k = 0; k < 28; k++) {
    const a = (k * tau) / 28
    ball(table, '#fff6ca', 1.015 * cos(a), 1.015 * sin(a), -0.054, 0.017, 0.017, 0.014)
  }
  const warnings = dirs.map(([x, y]) =>
    mesh(
      table,
      new T.RingGeometry(0.63, 0.91, 36, 1, Math.atan2(y, x) - 0.735, 1.47),
      new T.MeshBasicMaterial({ color: '#ff4238', transparent: true, opacity: 0.3, depthWrite: false }),
      0.006,
    ),
  )
  const actors = dirs.map(([x, y], i) => {
    const skin = ['#ff9833', '#68cf53', '#fff2ea', '#314578'][i]
    const body = root(world, x * 0.865, y * 0.87, 0)
    shadow(world, x * 0.89, y * 0.89 + 0.1, -0.45, 0.39, 0.6)
    const head = root(body)
    head.rotation.order = 'ZXY'
    head.rotation.x = 0.46
    head.rotation.y = -x * 0.18
    head.rotation.z = -x * y * 0.19
    ball(head, colors[i], 0, -0.13, -0.11, 0.245, 0.19, 0.19)
    ball(head, skin, 0, 0, 0, 0.269, 0.24, 0.214)
    const eyes: T.Group[] = []
    for (const j of [-1, 1]) {
      if (i === 0) {
        ball(head, '#9b4627', j * 0.223, 0.109, -0.048, 0.096, 0.155, 0.083).rotation.z = j * 0.42
        ball(head, cream, j * 0.056, -0.071, 0.165, 0.109, 0.09, 0.063)
        ball(head, '#70301a', j * 0.097, 0.103, 0.185, 0.037, 0.013, 0.013).rotation.z = j * 0.23
      }
      if (i === 1) {
        ball(head, skin, j * 0.132, 0.141, 0.054, 0.121, 0.125, 0.12)
        ball(head, '#ffffec', j * 0.132, 0.15, 0.144, 0.08, 0.08, 0.056)
        ball(head, '#f4ffb6', 0, -0.117, 0.112, 0.191, 0.111, 0.071)
      }
      if (i === 2) {
        for (const [r, t, l, c] of [
          [0.071, 0.156, 0, skin],
          [0.041, 0.116, 0.044, '#ff92a4'],
        ] as const)
          ball(head, c, j * 0.108, 0.245, l, r, t, r * 0.78).rotation.z = -j * 0.23
      }
      if (i === 3) {
        ball(head, cream, j * 0.072, -0.014, 0.139, 0.153, 0.177, 0.082)
      }
      let ex = j * (i === 1 ? 0.13 : 0.098),
        ey = i === 1 ? 0.148 : 0.029,
        ez = i === 1 ? 0.191 : i === 3 ? 0.217 : 0.202
      const eye = root(head, ex, ey, ez)
      eyes.push(eye)
      ball(eye, ink, 0, 0, 0, 0.033, 0.044, 0.022)
      ball(eye, '#ffffff', -0.008, 0.013, 0.021, 0.011)
      ball(head, '#ff8192', j * 0.162, -0.046, i === 3 ? 0.209 : 0.169, 0.041, 0.021, 0.014)
    }
    if (i === 0) ball(head, ink, 0, -0.043, 0.23, 0.046, 0.031, 0.028)
    if (i === 2) ball(head, '#e25974', 0, -0.031, 0.212, 0.026, 0.017, 0.014)
    if (i === 3) ball(head, '#ffb122', 0, -0.052, 0.231, 0.068, 0.043, 0.04)
    if (i !== 3) {
      let mouth = root(head, 0, i === 1 ? 0 : -0.083, i === 0 ? 0.23 : 0.214)
      for (let b = -4; b <= 4; b++) ball(mouth, ink, b * 0.011, b * b * 0.0014, -b * b * 0.0006, 0.009)
    }
    // Tiny costume pieces share the instanced sphere pass with faces and hands.
    if (i === 2) {
      const bow = root(head, -0.126, 0.17, 0.154)
      for (const j of [-1, 1])
        ball(bow, '#ff346d', j * 0.056, 0, 0, 0.057, 0.052, 0.034).rotation.z = j * 0.36
      ball(bow, '#fff0a7', 0, 0, 0.033, 0.035)
    }
    if (i === 0 || i === 3) {
      const hat = root(head, i === 0 ? -0.071 : 0.067, 0.175, 0.025)
      hat.rotation.z = i === 0 ? 0.31 : -0.29
      const cone = root(hat)
      cone.rotation.x = -pi / 2
      tube(cone, i === 0 ? '#fe4476' : '#6357fb', 0.107, 0.202, 0.104, 0.006)
      ring(cone, '#ffde61', 0.078, 0.013, 0.057)
      ring(cone, '#fff3c3', 0.046, 0.011, 0.126)
      ball(hat, '#ffea74', 0, 0.223, 0, 0.04)
    }
    if (i === 1) {
      const flower = root(head, 0.204, 0.198, 0.094)
      for (let j = 0; j < 6; j++)
        ball(flower, '#fff9e9', 0.045 * cos((j * pi) / 3), 0.045 * sin((j * pi) / 3), 0, 0.031)
      ball(flower, '#ffbc23', 0, 0, 0.022, 0.036)
    }
    const grin = ball(head, '#692036', 0, i === 1 ? -0.027 : -0.103, 0.219, 0.04, 0.028, 0.023)
    ball(grin, '#ff8093', 0, -0.42, 0.67, 0.7, 0.55, 0.5)
    for (const j of [-1, 1]) {
      const cheek = root(head, j * 0.17, -0.03, i === 3 ? 0.207 : 0.172)
      ball(cheek, '#fff5e7', 0, 0, 0.009, 0.01, 0.005, 0.006)
      ball(
        head,
        i === 3 ? '#ff6868' : i === 0 ? '#fc5249' : i === 1 ? '#175d6c' : '#dc3472',
        j * 0.048,
        -0.219,
        0.077,
        0.052,
        0.035,
        0.027,
      ).rotation.z = -j * 0.23
    }
    ball(head, '#ffdc51', 0, -0.219, 0.097, 0.025)
    const pie = root(head, 0, 0, 0.235)
    for (let a = 0; a < 9; a++)
      ball(pie, '#fff9ea', 0.139 * cos(a * 0.7), 0.121 * sin(a * 0.7), 0, 0.06 + 0.025 * sin(a * 11))
    ball(pie, '#fffbed', 0, 0, 0, 0.17, 0.15, 0.075)
    ball(pie, red, 0, 0.045, 0.079, 0.057)
    const paws = [-0.206, 0.206].map((da) => {
      const a = Math.atan2(y, x) + da
      const paw = root(table, cos(a) * 1.003, sin(a) * 1.003, 0.04)
      ball(paw, skin, 0, 0, 0, 0.069, 0.074, 0.066)
      ball(paw, i === 3 ? cream : skin, -0.026 * x, -0.026 * y, 0.01, 0.063, 0.059, 0.064)
      return paw
    })
    return { body, head, eyes, pie, paws, grin }
  })
  const models = Array.from({ length: 9 }, (_, k) => {
    const holder = root(table),
      model = root(holder)
    const sh = shadow(
      holder,
      0.019,
      -0.018,
      0.012,
      [0.319, 0.21, 0.215, 0.34, 0.32, 0.17, 0.17, 0.28, 0.28][k],
      0.74,
    )
    return { holder, model, sh }
  })
  const [cake, melon, fish, balloon, cat] = models.map((o) => root(o.model))
  const bomb = root(models[0].model)
  const fruit = ball(bomb, '#201e39', 0, 0, 0.163, 0.164)
  ball(bomb, '#8190bb', -0.084, 0.058, 0.29, 0.037, 0.052, 0.017)
  const fuse = root(bomb, 0.072, 0.058, 0.253)
  fuse.rotation.x = -0.52
  fuse.rotation.y = 0.6
  tube(fuse, '#f88827', 0.058, 0.072, 0.052)
  tube(fuse, '#69312e', 0.012, 0.12, 0.13)
  const spark = ball(fuse, '#fff591', 0, 0, 0.213, 0.042)
  for (const j of [-1, 1]) {
    ball(bomb, cream, j * 0.058, -0.076, 0.305, 0.031, 0.041, 0.019).rotation.z = j * 0.42
    ball(bomb, ink, j * 0.058, -0.077, 0.32, 0.013)
  }
  const special = [1, 2, 5, 6].map((k, j) => {
    const c = root(models[k].model)
    const frosting = j === 0 ? '#ffce12' : j === 1 ? '#93df26' : '#ff86a4'
    tube(c, j === 1 ? '#642544' : '#a44c15', 0.142, 0.128, 0.077)
    ring(c, frosting, 0.124, 0.021, 0.081)
    tube(c, frosting, 0.151, 0.047, 0.152)
    for (let i = 0; i < 9; i++)
      ball(c, frosting, 0.132 * cos((tau * i) / 9), 0.132 * sin((tau * i) / 9), 0.146, 0.026, 0.026, 0.048)
    if (j === 0) {
      for (let i = 0; i < 5; i++)
        ball(
          c,
          cream,
          0.04 * cos((tau * i) / 5),
          0.04 * sin((tau * i) / 5),
          0.19,
          0.025,
          0.063,
          0.018,
        ).rotation.z = (i * tau) / 5 - pi / 2
    } else if (j === 1) {
      for (const x of [-0.05, 0.05])
        for (const a of [-0.78, 0.78]) ball(c, ink, x, 0, 0.185, 0.047, 0.012, 0.009).rotation.z = a
    } else ball(c, red, 0, 0, 0.187, 0.052)
    return c
  })
  for (let k = 7; k <= 8; k++) {
    const b = models[k].model
    ball(b, k === 7 ? '#24dfff' : '#ffa22e', 0, 0, 1, 1, 1, 1.16)
    ball(b, '#fffdef', -0.38, 0.19, 1.96, 0.18, 0.33, 0.069)
  }
  const glow = mesh(
    table,
    new T.RingGeometry(0.18, 0.21, 36),
    new T.MeshBasicMaterial({ color: 0xffdd1c, transparent: true, opacity: 0.93, depthWrite: false }),
    0.017,
  )
  const paw = root(table)
  ball(paw, '#fcb06e', 0, 0, 0, 0.224, 0.18, 0.147)
  ball(paw, '#fff3dc', 0, -0.044, 0.119, 0.126, 0.104, 0.047)
  for (const j of [-1, 0, 1]) {
    ball(paw, '#fff9ee', j * 0.119, 0.13 - 0.03 * j * j, 0.04, 0.081)
    ball(paw, '#ff8086', j * 0.119, 0.13 - 0.03 * j * j, 0.117, 0.046)
  }
  const disc = (color, r) =>
    mesh(
      table,
      new T.CircleGeometry(r, 48),
      new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.84, depthWrite: false }),
      0.019,
    )
  const patch = disc('#ffcf12', 0.39),
    hole = disc('#361932', 0.17)
  const wave = mesh(
    table,
    new T.RingGeometry(0.88, 0.907, 80, 1, 0, pi * 1.6),
    new T.MeshBasicMaterial({ color: 0xffffee, transparent: true, opacity: 0.8 }),
    0.023,
  )
  const trails = models.map(() =>
    Array.from({ length: 5 }, (_, j) => [
      ball(table, '#ffd52f', 0, 0, 0.076, 0.045),
      ball(table, j % 2 ? '#ff4b20' : '#eb3040', 0, 0, 0.076, 0.045),
    ]),
  )

  tube(cake, '#fff6ef', 0.244, 0.024, 0.022, 0.252)
  ring(cake, '#ffb244', 0.241, 0.009, 0.034)
  tube(cake, '#fd91a6', 0.213, 0.136, 0.103)
  ring(cake, '#ffefd4', 0.206, 0.018, 0.088)
  tube(cake, '#fff5d7', 0.218, 0.052, 0.18)
  for (let a = 0; a < tau - 0.01; a += tau / 20) {
    ball(
      cake,
      '#fff6e2',
      0.198 * cos(a),
      0.198 * sin(a),
      0.164,
      0.032,
      0.032,
      0.034 + 0.022 * sin(3 * a) ** 2,
    )
    ball(cake, '#ff5b86', 0.206 * cos(a), 0.206 * sin(a), 0.048, 0.023)
  }
  for (let a = 0; a < tau - 0.01; a += tau / 6) {
    const g = root(cake, 0.147 * cos(a), 0.147 * sin(a), 0.224)
    ball(g, red, 0, 0, 0, 0.042, 0.044, 0.059)
    ball(g, '#67ab38', 0, 0.005, 0.051, 0.03, 0.027, 0.013)
    ball(g, '#fff4b8', -0.017, -0.032, 0.026, 0.006)
    ball(cake, cream, 0.15 * cos(a + 0.52), 0.15 * sin(a + 0.52), 0.217, 0.043, 0.043, 0.052)
  }
  tube(cake, '#3dc7dc', 0.022, 0.184, 0.29)
  for (let i = 0; i < 4; i++) ring(cake, '#ffffdf', 0.021, 0.005, 0.25 + i * 0.035)
  for (let i = 0; i < 18; i++)
    ball(
      cake,
      colors[i % 4],
      0.09 * cos(i * 2.49),
      0.09 * sin(i * 2.49),
      0.21,
      0.012,
      0.005,
      0.007,
    ).rotation.z = i
  const flame = ball(cake, '#ff821b', 0, 0, 0.42, 0.033, 0.033, 0.063)
  ball(cake, '#fff676', 0, -0.022, 0.418, 0.018, 0.018, 0.041)
  ball(melon, '#7ece43', 0, 0, 0, 0.144)
  for (let a = 0; a < pi; a += pi / 5) {
    let r = ring(melon, '#23804b', 0.138, 0.011, 0)
    r.rotation.order = 'ZXY'
    r.rotation.z = a
    r.rotation.x = pi / 2
  }
  ball(fish, '#3aadee', 0, 0, 0, 0.18, 0.098, 0.092)
  for (const j of [-1, 1]) {
    ball(fish, '#1674cc', -0.17, j * 0.038, 0, 0.072, 0.038, 0.028).rotation.z = -j * 0.55
    ball(fish, cream, 0.09, 0.048 * j, 0.06, 0.042)
    ball(fish, ink, 0.101, 0.05 * j, 0.088, 0.024)
    ball(fish, '#157ec6', -0.032, 0.08 * j, 0.048, 0.055, 0.026, 0.021).rotation.z = -j * 0.6
  }
  ball(balloon, '#fb397b', 0, 0, 1, 1, 1, 1.16)
  ball(balloon, '#ffe0ee', -0.38, 0.19, 1.96, 0.18, 0.33, 0.069)
  ball(balloon, '#cf235c', 0, -0.98, 0.86, 0.14, 0.17, 0.13)
  ball(cat, '#e6a072', 0, 0, 0.108, 0.244, 0.21, 0.136)
  ball(cat, cream, 0, -0.061, 0.17, 0.192, 0.119, 0.089)
  ball(cat, '#f9b55f', -0.03, 0.042, 0.21, 0.182, 0.137, 0.108)
  for (const j of [-1, 1]) {
    ball(cat, '#ce753b', -0.03 + j * 0.123, 0.144, 0.193, 0.054, 0.078, 0.044).rotation.z = -j * 0.5
    ball(cat, ink, -0.03 + j * 0.074, 0.02, 0.308, 0.035, 0.009, 0.008).rotation.z = j * 0.17
    ball(cat, cream, j * 0.088, -0.103, 0.229, 0.06, 0.043, 0.043)
  }
  ball(cat, '#d64e55', -0.03, -0.012, 0.316, 0.02, 0.012, 0.009)
  const batch = new T.InstancedMesh(
    sphere,
    new T.MeshPhongMaterial({ shininess: 33, specular: 0x161112 }),
    balls.length,
  )
  batch.frustumCulled = false
  world.add(batch)
  let last = 0
  function draw(s: State, t: number, finish = 0) {
    const width = canvas.clientWidth
    if (!width) return
    if (last !== width) {
      last = width
      renderer.setSize(width, width, false)
    }
    // The timer has stopped before the final toss. Rotate the entire tabletop
    // around the rear lip, and throw the losing seats in separate arcs.
    const toss = sin(finish * pi),
      tilt = 1.21 * toss * toss
    table.rotation.set(s.ty * 0.205 - tilt, -s.tx * 0.205 + 0.15 * toss, 0)
    table.position.z = 0.3 * toss
    const e = s.twist
    top.material.map = tops[e === 1 ? 1 : e === 7 ? 2 : s.surface]
    const [sx, sy] = dirs[s.seat]
    patch.visible = e === 2
    patch.position.set(sx * 0.36, sy * 0.36, 0.016)
    hole.visible = e === 6
    wave.visible = [0, 3, 4, 10, 11].includes(e)
    wave.rotation.z = t * (e === 0 ? 3.2 : 1.7)
    wave.scale.setScalar(e === 10 ? 1 - (t % 1) * 0.8 : e === 4 ? 0.28 : 0.97)
    wave.position.set(e === 4 ? 0.27 * sx : 0, e === 4 ? 0.27 * sy : 0, 0.025)
    paw.visible = e === 4
    const slam = Math.min(Math.abs(s.elapsed - 0.6), Math.abs(s.elapsed - 3))
    paw.position.set(0.27 * sx, 0.27 * sy, 0.16 + Math.min(0.59, slam * 1.23))
    if (slam > 0.48) paw.visible = false
    cake.visible = !s.bomb
    bomb.visible = s.bomb
    fish.visible = melon.visible = !s.gold
    spark.scale.setScalar(0.034 + 0.013 * sin(23 * t))
    fruit.scale.setScalar(0.164 + (s.fuse < 2 ? 0.018 * sin(t * 24) : 0))
    special[0].visible = special[1].visible = s.gold
    const target = s.items[0]
    glow.visible = target.live && s.bomb
    glow.material.color.set(s.fuse < 2 ? '#ff1a23' : '#ffde41')
    glow.scale.setScalar(1 + 0.082 * sin(t * 16))
    glow.position.set(target.x, target.y, 0.017)
    actors.forEach(({ body, head, eyes, pie, paws, grin }, i) => {
      const a = s.p[i],
        [x, y] = dirs[i]
      const hit = Math.max(0, (a.hit - 0.64) / 0.68),
        bounce = sin(hit * pi)
      body.position.set(
        x * (0.865 + 0.113 * bounce),
        y * (0.872 + 0.105 * bounce),
        0.023 + 0.118 * (s.tx * x + s.ty * y) + 0.009 * sin(3 * t + i) + 0.12 * bounce,
      )
      if (finish) {
        const won = s.winners.includes(i)
        body.position.x += x * toss * (won ? 0.035 : 0.255)
        body.position.y += y * toss * (won ? 0.06 : 0.22)
        body.position.z += toss * (won ? 0.27 : 0.46)
        head.rotation.y = -x * 0.18 + (won ? 0 : tau * finish)
      } else head.rotation.y = -x * 0.18
      head.rotation.z = -x * y * 0.16 + sin(t * 2.3 + i) * 0.035 + bounce * 0.63 * x
      pie.scale.setScalar(a.hit > 0.13 ? 1 : 0)
      const laugh = s.p.some((b) => b !== a && b.hit > 0.82) && !a.hit
      grin.visible = a.danger || laugh || a.save > 0
      grin.scale.y = a.danger ? 0.047 : 0.025 + 0.01 * sin(t * 24)
      for (const eye of eyes)
        eye.scale.y =
          a.asleep || (t + i * 0.84) % 3.3 < 0.085 || a.hit > 0 ? 0.09 : laugh ? 0.37 : a.danger ? 1.27 : 1
      head.scale.setScalar(1.035 + a.lift * 0.05)
      head.rotation.x = 0.45 + 0.05 * sin(t * 3 + i) + 0.14 * a.lift + (laugh ? 0.1 * sin(t * 25) : 0)
      for (const paw of paws) paw.position.z = 0.04 + 0.054 * a.lift
      warnings[i].visible = a.danger || a.save > 0.4
      warnings[i].material.color.set(a.save > 0.4 ? '#64ff9e' : '#ff503d')
      warnings[i].material.opacity = 0.24 + 0.12 * sin(t * 19)
    })
    models.forEach(({ model, holder, sh }, i) => {
      const o = s.items[i]
      trails[i].forEach(([yellow, fire], j) => {
        const b = o.chain >= 4 ? fire : yellow
        yellow.visible = fire.visible = false
        b.visible = o.live && o.chain >= 3 && s.time > 0
        b.position.set(o.x - o.vx * (j + 1) * 0.032, o.y - o.vy * (j + 1) * 0.032, 0.052)
        b.scale.setScalar((o.chain >= 5 ? 0.087 : 0.057) * (1 - j * 0.14))
      })
      holder.visible = o.live
      holder.position.set(!s.time && s.gold && i === 1 ? 0.48 : o.x, o.y, 0)
      const scale = s.time ? Math.min(1, 0.4 + o.age * 4) : 1.37
      model.scale.setScalar(scale * (i === 3 || i >= 7 ? o.r : i === 5 || i === 6 ? 0.76 : 1))
      model.position.z =
        [0, s.gold ? 0 : 0.15, (s.gold ? 0 : 0.105) + o.jump, 0, 0, 0, 0, 0, 0][i] +
        0.004 +
        toss * (0.45 + i * 0.083)
      if (i === 0) model.rotation.x = s.time ? 0 : 0.24
      if (i === 1) model.rotation.set(s.gold ? 0 : o.spin, s.gold ? 0 : 0.3, o.spin * 0.7)
      if (i === 2) model.rotation.z = Math.atan2(o.vy, o.vx) + 0.14 * sin(t * 19)
      if (i === 3 || i >= 7) sh.scale.setScalar(o.r * 4)
      if (i === 4) model.scale.z *= 1 + 0.064 * sin(t * 3.4)
    })
    flame.scale.z = 0.063 + 0.008 * sin(t * 14)
    world.updateMatrixWorld()
    let n = 0
    for (const { node, color } of balls) {
      let visible = true
      for (let parent: T.Object3D = node; parent; parent = parent.parent)
        if (!parent.visible || parent.scale.x === 0) {
          visible = false
          break
        }
      if (!visible) continue
      batch.setMatrixAt(n, node.matrixWorld)
      batch.setColorAt(n++, color)
    }
    batch.count = n
    batch.instanceMatrix.needsUpdate = true
    batch.instanceColor!.needsUpdate = true
    renderer.render(world, cam)
  }
  return {
    draw,
    cam,
    dispose() {
      world.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      batch.dispose()
      ;[...tops, shade].forEach((m) => m.dispose())
      renderer.dispose()
    },
  }
}
