import * as T from "three";
import {
  box,
  ball,
  group,
  bake,
  dolphin,
  ring,
  cyl,
  PI,
  tau,
} from "./models.js";
import { bend, bank } from "./course.js";
import { near } from "./encounters.js";
// Effects use the same course coordinates and moving horizon as collision rows.
export function spectacle(scene) {
  const pod = [dolphin(), dolphin()];
  scene.add(...pod);
  const school = group(scene);
  const shoal = [0xff8c23, 0xffdf35, 0x00dff2].map((c) => {
    const m = group();
    ball(m, c, 0, 0, 0, 0.47, 0.215, 0.157);
    ball(m, 0xfff9d8, 0.08, -0.073, 0, 0.39, 0.135, 0.151);
    for (const d of [-1, 1]) {
      ball(m, 0x073754, 0.28, 0.04, d * 0.119, 0.062);
      ball(m, 0x89faff, -0.046, 0.01, d * 0.34, 0.18, 0.042, 0.36).rotation.y =
        d * 0.41;
      ball(m, c, -0.465, d * 0.091, 0, 0.18, 0.076, 0.057).rotation.z =
        -d * 0.71;
    }
    return bake(m);
  });
  for (let j = 0; j < 20; j++) school.add(shoal[j % 3].clone());
  const liner = group(scene);
  for (let j = 0; j < 4; j++) {
    box(
      liner,
      j ? 0xfff5e0 : 0x18345a,
      0,
      1.3 + j * 1.09,
      0,
      14 - j * 1.8,
      j ? 1.25 : 2.76,
      3.8 - j * 0.26,
      0.18,
    );
    for (let k = -5 + j; k <= 5 - j; k++)
      box(
        liner,
        j ? 0x113569 : 0xfadb60,
        k * 1.1,
        1.47 + j * 1.09,
        1.93 - j * 0.13,
        0.67,
        0.368,
        0.13,
      );
  }
  for (let j = -1; j <= 1; j++) {
    cyl(liner, 0xf24121, j * 2.1, 5.9, 0, 0.59, 0.82, 1.95);
    cyl(liner, 0x162e58, j * 2.1, 6.84, 0, 0.61, 0.61, 0.52);
  }
  box(liner, 0xfd5124, 0, 0.31, 0, 14, 0.53, 3.89);
  bake(liner);
  const barrel = group(scene);
  const arc = new T.CylinderGeometry(4.7, 4.7, 37, 46, 4, true, -1.97, 3.94);
  arc.rotateX(-PI / 2);
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { clock: { value: 0 } },
    vertexShader: `
 varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 uv0;uniform float clock;void main(){
 float w=sin(uv0.x*56.+sin(uv0.y*8.-clock*3.)*1.7+clock*3.);
 float v=sin(uv0.y*43.+clock*5.+cos(uv0.x*25.));
 vec3 c=mix(vec3(.012,.21,.57),vec3(.03,.83,.81),.45+.44*w);
 c+=.45*smoothstep(.77,1.,w*v);gl_FragColor=vec4(c,.77*smoothstep(.0,.12,uv0.y)*smoothstep(0.,.12,1.-uv0.y));
 #include <colorspace_fragment>
 }`,
  });
  barrel.add(new T.Mesh(arc, mat));
  const trim = group(barrel);
  for (let j = 0; j < 5; j++)
    ring(
      trim,
      j % 2 ? 0x87ffff : 0xf8ffff,
      0,
      0,
      j * 7 - 14,
      4.68,
      0.09,
      4.01,
    ).rotation.z = -0.44;
  bake(trim);
  const curtain = group(scene);
  for (let j = -14; j <= 14; j++)
    ball(
      curtain,
      j % 2 ? 0x9afffc : 0x25d8ed,
      j * 0.39,
      5.92 - 0.076 * j * j * 0.172,
      0,
      0.31,
      0.5 + 0.8 * Math.cos(j * 7) ** 2,
      0.33,
    );
  bake(curtain);
  const trails = group(scene);
  const colors = [0xff3262, 0xff8623, 0xffdf15, 0x56ff92, 0x20d8ff, 0x9750ff];
  const ribbons = colors.map((color, i) => {
    const geo = new T.PlaneGeometry(0.18, 5.6, 1, 14);
    geo.rotateX(PI / 2);
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        color,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    );
    m.frustumCulled = false;
    trails.add(m);
    return m;
  });
  const arrows = Array.from({ length: 3 }, () => {
    const m = group(scene);
    for (const side of [-1, 1]) {
      box(m, 0x00c497, side * 0.39, 0, 0, 1.16, 0.072, 0.58).rotation.y =
        -side * 0.67;
      box(m, 0xbcffde, side * 0.39, 0.062, 0, 1.02, 0.072, 0.27).rotation.y =
        -side * 0.67;
    }
    return bake(m);
  });
  const past = [];
  return (g, t, front, low) => {
    let e = near(g.dist),
      d = e.first - g.dist,
      x = bend(e.first) - bend(g.dist),
      level = bank(e.first, 0);
    arrows.forEach((m, i) => {
      m.visible = !front && !!g.encounter && g.dist < e.last + 0.72;
      if (!m.visible) return;
      const z = 3.88 + i * 2.13 - ((t * 4) % 2.13),
        s = g.dist + z;
      m.position.set(
        bend(s) - bend(g.dist) + g.aim * 2.85,
        bank(s, 2.85 * g.aim) + 0.26 + 0.061 * Math.sin(t * 9),
        -z,
      );
      m.rotation.x = 0.19;
    });
    school.visible = !front && g.dist > 106 && g.dist < 169;
    if (school.visible)
      school.children.forEach((m, i) => {
        const f = (g.dist - 113 - (i % 5) * 3.9 - Math.floor(i / 5) * 4.5) / 28,
          dir = i % 2 ? 1 : -1;
        m.visible = f > 0 && f < 1 && (!low || i % 3 !== 1);
        m.position.set(
          dir * (f - 0.5) * 12,
          Math.sin(f * PI) * (1.8 + (i % 4) * 0.78) - 0.24,
          g.dist - 141 - (i % 6) * 3.4,
        );
        m.rotation.set(0, dir < 0 ? PI : 0, Math.cos(f * PI) * 0.87);
      });
    curtain.visible = !front && g.dist > 234 && g.dist < 301;
    if (curtain.visible)
      curtain.position.set(-bend(g.dist), 0.21 * Math.sin(t * 6), g.dist - 300);
    liner.visible = !front && e.id === 7 && d < 68;
    if (liner.visible) {
      liner.position.set(x + 5.73 + e.n * 2.85, level - 0.48, -d - 4);
      liner.rotation.z = 0.16 + Math.min(1, Math.max(0, (43 - d) / 44)) * 0.83;
      liner.rotation.y = -0.39;
    }
    barrel.visible = !front && e.id === 6 && d < 55;
    if (barrel.visible) {
      barrel.position.set(x * 0.57, level + 1.1, -d - 7);
      mat.uniforms.clock.value = t;
    }
    const active = !front && (g.fever || g.air || (e.id === 13 && d < 40));
    pod.forEach((m, i) => {
      m.visible = !!active;
      if (!active) return;
      const side = i ? 1 : -1,
        q = t * 3 + i * 1.55;
      m.position.set(
        g.x + side * (2.23 + 0.31 * Math.cos(q)),
        bank(g.dist, g.x) +
          (g.air ? 1.96 : 0.87) +
          Math.sin(q) * (g.air ? 1.2 : 0.83),
        -1.3 + 1.21 * Math.cos(q),
      );
      m.rotation.set(0.56 * Math.cos(q), PI + side * 0.49, -side * 0.19);
      m.userData.tail.rotation.x = Math.sin(q * 2) * 0.61;
      m.scale.setScalar(0.95);
    });
    trails.visible = !front && g.fever > 0;
    if (!trails.visible) {
      past.length = 0;
      return;
    }
    const p = {
      x: g.x + bend(g.dist),
      y: bank(g.dist, g.x) + 0.18 + g.height,
      s: g.dist,
    };
    if (!past.length || p.s - past[0].s > 0.13) past.unshift(p);
    if (past.length > 54) past.pop();
    ribbons.forEach((m, i) => {
      const a = m.geometry.attributes.position;
      for (let j = 0; j <= 14; j++) {
        const z = 0.55 + j * 0.384,
          prev = past.find((r) => r.s <= p.s - z) || past.at(-1);
        for (let side = 0; side < 2; side++)
          a.setXYZ(
            j * 2 + side,
            prev.x - bend(g.dist) + (i - 3 + side) * (0.166 + j * 0.012) - 0.16,
            prev.y + 0.062 * Math.sin(j * 0.51 + t * 7),
            z,
          );
      }
      a.needsUpdate = true;
      m.material.opacity = Math.min(0.91, g.fever * 2);
    });
  };
}
