import * as T from "three"
export const species = [
  "小狐狸",
  "小企鹅",
  "长耳兔",
  "蜂蜜熊",
  "大熊猫",
  "橘猫",
  "小青蛙",
  "小浣熊",
]
export const colors = [
  "#fa3943",
  "#00aeff",
  "#a962ff",
  "#ffab19",
  "#13be9b",
  "#f58c2a",
  "#91cb19",
  "#df5987",
]
export function animal(i, group, obj) {
  const fox = i === 0,
    peng = i === 1,
    bun = i === 2,
    bear = i === 3,
    panda = i === 4,
    cat = i === 5,
    frog = i === 6,
    coon = i === 7
  const dark = 0x241b32,
    white = 0xfff9eb,
    blush = 0xff8289,
    honey = 0xffaa0a
  const fur = [
    0xff691e, 0x234581, 0xfff8f8, 0xb9602e, 0xfffcf0, 0xff9828, 0x86da36,
    0x8e91a6,
  ][i]
  const accent = colors[i],
    g = group(),
    body = group(g),
    head = group(body)
  head.position.set(0, 0.99, 0.02)
  head.rotation.x = -0.37
  g.userData.head = head
  g.userData.body = body
  const sphere = (p, c, x, y, z, w, h, d) => obj(p, c, x, y, z, w, h, d, 1)
  const face = (...a) => sphere(head, ...a)
  const suit = (...a) => sphere(body, ...a)
  const base = (c, y, w, h) => obj(g, c, 0, y, 0, w, h, w, 2)
  base(0x172639, 0.056, 0.88, 0.1)
  base(accent, 0.12, 0.87, 0.086)
  base(0xffecb5, 0.168, 0.76, 0.024)
  suit(fur, 0, 0.515, 0, 0.65, 0.71, 0.61)
  suit(bear ? 0xffd69d : white, 0, 0.48, 0.179, 0.49, 0.56, 0.32)
  suit(accent, 0, 0.705, 0.01, 0.76, 0.21, 0.75)
  suit(accent, -0.24, 0.583, 0.292, 0.17, 0.32, 0.093).rotation.z = -0.42
  suit(honey, 0, 0.65, 0.38, 0.15, 0.15, 0.07)
  face(fur, 0, 0, 0, bun ? 1.015 : 1.07, peng ? 1.01 : 0.88, 0.893)
  const ears = []
  g.userData.ears = ears
  for (let s of [-1, 1]) {
    const feet = panda || coon ? dark : peng ? honey : fox ? 0x55313a : fur
    suit(feet, s * 0.193, 0.262, 0.174, 0.256, 0.175, 0.327).rotation.y =
      s * 0.22
    suit(
      panda ? dark : fur,
      s * 0.342,
      0.492,
      0.044,
      peng ? 0.18 : 0.199,
      peng ? 0.44 : 0.345,
      0.211,
    ).rotation.z = s * (peng ? 1.01 : 0.51)
    if (!peng) suit(feet, s * 0.398, 0.38, 0.075, 0.173, 0.172, 0.191)
    if (fox || cat || coon) {
      const ear = group(head)
      ear.position.set(s * 0.326, 0.248, -0.035)
      ear.rotation.z = -s * 0.38
      ears.push(ear)
      for (let front of [false, true]) {
        const shape = new T.LatheGeometry(
          [
            [0.202, 0],
            [0.185, 0.099],
            [0.122, 0.265],
            [0.066, 0.37],
            [0.037, 0.399],
            [0, 0.41],
          ].map((v) => new T.Vector2(...v)),
          24,
        )
        const mesh = new T.Mesh(
          shape,
          new T.MeshStandardMaterial({ color: front ? 0xffb597 : fur }),
        )
        mesh.scale.set(front ? 0.59 : 1, front ? 0.67 : 1, front ? 0.35 : 0.68)
        mesh.position.set(0, front ? 0.028 : 0, front ? 0.095 : 0)
        ear.add(mesh)
      }
      face(white, s * 0.226, -0.146, 0.265, 0.558, 0.355, 0.3).rotation.z =
        s * 0.24
      face(0xffe0ab, s * 0.23, 0.185, 0.352, 0.108, 0.041, 0.042).rotation.z =
        -s * 0.3
    }
    if (peng) {
      face(white, s * 0.168, -0.042, 0.281, 0.576, 0.703, 0.385).rotation.z =
        s * 0.23
      face(0x234581, s * 0.056, 0.451, -0.006, 0.096, 0.257, 0.105).rotation.z =
        -0.67
    }
    if (bun) {
      let ear = group(head)
      ears.push(ear)
      ear.position.set(0.217 * s, 0.238, -0.071)
      ear.rotation.z = -s * (s < 0 ? 0.23 : 0.46)
      sphere(ear, white, 0, 0.238, 0, 0.295, 0.716, 0.235)
      sphere(ear, 0xff91b3, 0, 0.266, 0.069, 0.169, 0.537, 0.116)
    }
    if (bear) {
      face(fur, s * 0.38, 0.315, -0.061, 0.397, 0.398, 0.224)
      face(0xf89a73, s * 0.38, 0.315, 0.023, 0.23, 0.23, 0.088)
      face(0xffd19c, s * 0.19, 0.192, 0.36, 0.095, 0.037, 0.04)
    }
    if (panda || coon) {
      face(dark, s * 0.206, 0.017, 0.372, 0.348, 0.317, 0.137).rotation.z =
        s * 0.61
      if (panda) face(dark, s * 0.362, 0.314, -0.054, 0.375, 0.375, 0.224)
      face(white, s * 0.207, 0.019, 0.438, 0.147, 0.18, 0.06)
    }
    if (cat) {
      for (let t of [-1, 0, 1])
        face(
          0xb55327,
          s * (0.085 + t * 0.069),
          0.324,
          0.269,
          0.052,
          0.159,
          0.092,
        ).rotation.x = -0.53
      for (let t of [-1, 1])
        face(
          dark,
          s * 0.458,
          -0.123 + 0.042 * t,
          0.306,
          0.216,
          0.017,
          0.018,
        ).rotation.z = s * t * 0.16
    }
    if (frog) face(fur, s * 0.235, 0.32, 0.129, 0.418, 0.394, 0.387)
    const z = peng ? 0.463 : panda || coon ? 0.466 : frog ? 0.306 : 0.407
    const eyeY = frog ? 0.34 : 0.019
    if (frog) face(white, s * 0.207, 0.331, 0.277, 0.27, 0.27, 0.116)
    face(dark, s * 0.207, eyeY, z, 0.121, 0.167, 0.09)
    face(
      0xffffff,
      s * 0.207 - 0.017,
      eyeY + 0.034,
      z + 0.038,
      0.046,
      0.047,
      0.022,
    )
    face(
      0xffffff,
      s * 0.207 + 0.016,
      eyeY - 0.032,
      z + 0.043,
      0.018,
      0.018,
      0.013,
    )
    face(
      blush,
      s * 0.309,
      -0.094,
      peng ? 0.435 : fox ? 0.404 : 0.341,
      0.121,
      0.061,
      0.041,
    ).rotation.y = s * 0.49
  }
  if (peng) {
    face(0xfa6716, 0, -0.126, 0.46, 0.186, 0.117, 0.124)
    face(honey, 0, -0.082, 0.479, 0.241, 0.115, 0.156)
  } else {
    if (bear) face(0xffd391, 0, -0.112, 0.4, 0.401, 0.299, 0.144)
    if (fox || cat || coon) face(white, 0, -0.12, 0.396, 0.354, 0.28, 0.205)
    const z = fox || cat || coon ? 0.503 : bear ? 0.476 : 0.446
    if (!frog)
      face(
        bun || cat ? 0xe9698a : dark,
        0,
        -0.065,
        z,
        bun ? 0.089 : 0.145,
        bun ? 0.061 : 0.091,
        0.069,
      )
    for (let s of [-1, 1]) {
      const path = new T.QuadraticBezierCurve3(
        new T.Vector3(0, -0.089, z),
        new T.Vector3(0.042 * s, -0.191, z - 0.001),
        new T.Vector3(0.098 * s, -0.126, z - 0.013),
      )
      head.add(
        new T.Mesh(
          new T.TubeGeometry(path, 10, 0.011, 7, false),
          new T.MeshBasicMaterial({ color: dark }),
        ),
      )
    }
  }
  if (bun) {
    for (let s of [-1, 1])
      face(
        accent,
        0.31 + s * 0.095,
        0.344,
        0.229,
        0.221,
        0.164,
        0.133,
      ).rotation.z = s * 0.47
    face(0xffcc26, 0.31, 0.344, 0.306, 0.105, 0.105, 0.072)
  }
  if (bear) {
    obj(head, honey, 0, 0.448, 0, 0.438, 0.059, 0.38, 2)
    obj(head, honey, 0, 0.546, 0, 0.294, 0.19, 0.267, 2)
    obj(head, 0x803817, 0, 0.491, 0, 0.3, 0.056, 0.27, 2)
  }
  if (fox) {
    suit(fur, 0.397, 0.494, -0.301, 0.357, 0.747, 0.39).rotation.z = -0.69
    suit(white, 0.571, 0.714, -0.308, 0.308, 0.32, 0.332)
  }
  const expression = group(head)
  expression.visible = false
  sphere(expression, dark, 0, -0.161, 0.491, 0.167, 0.13, 0.061)
  sphere(expression, 0xff6181, 0, -0.186, 0.516, 0.115, 0.063, 0.031)
  g.userData.expression = expression
  const crown = group(g)
  crown.position.y = 1.96
  obj(crown, 0xffb511, 0, 0, 0, 0.48, 0.14, 0.44, 2)
  for (let x of [-0.18, 0, 0.18])
    obj(crown, 0xffd128, x, 0.087, 0, 0.156, 0.16, 0.138).rotation.z = 0.785
  sphere(crown, 0xff4451, 0, 0, 0.23, 0.085, 0.085, 0.05)
  crown.visible = false
  g.userData.crown = crown
  return g
}
