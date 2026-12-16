import * as T from "three";
import { part, group } from "./plane.js";
import { place } from "./path.js";
import { random, moving } from "./race.js";
const { cos, sin, PI } = Math;
const vshader = `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fshader = `
uniform vec3 zenith,edge,mist,sea;
uniform float zone;
varying vec3 dir;
void main(){
 vec3 d=normalize(dir);float y=d.y;
 vec3 c=mix(mist,edge,smoothstep(-.08,.11,y));
 c=mix(c,zenith,smoothstep(.012,.34,y));
 c=mix(c,sea,smoothstep(.03,.5,-y));
 vec3 sun=normalize(vec3(-.161,.117,-1.));
 float l=length(d-sun);
 vec3 fire=zone>1.5?vec3(.4,1.,1.):vec3(1.,.85,.48);
 c+=fire*(.11*exp(-l*7.)+.26*exp(-l*18.));
 c=mix(c,vec3(1.,1.,.9),1.-smoothstep(.064,.066,l));
 if(zone>6.5){
 vec2 uv=d.xy-vec2(.15,.19);float rr=length(uv);
 float ring=length(vec2(uv.x,uv.y*5.+uv.x*1.43));
 if(rr<.133)c=mix(vec3(.096,.045,.37),vec3(1.,.48,.20),.52+uv.y*3.+.08*cos(uv.y*140.));
 if((rr>.133||uv.y+uv.x*.28<0.)&&ring>.17&&ring<.245)c+=vec3(.58,.31,.15)*(.82+.3*cos(ring*320.));
 }
 if((zone>1.5&&zone<4.)||zone>6.5){
 vec2 uv=d.xy/max(.1,abs(d.z))*118.;
 vec2 cell=floor(uv);
 float noise=fract(sin(dot(cell,vec2(12.2,71.4)))*438.41);
 c+=smoothstep(.986,1.,noise)*(1.-smoothstep(.02,.17,length(fract(uv)-.5)))*smoothstep(.12,.42,y);
 if(zone<2.5)c+=vec3(.03,.52,.32)*exp(-14.*abs(y-.32-.1*sin(d.x*10.)))*(.8+.2*sin(410.*d.x));
 }
 float lum=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(lum),c,1.18);gl_FragColor=vec4(max(vec3(.001),c*1.03-.01),1.);
 #include <colorspace_fragment>
}`;
const blossom = new T.DodecahedronGeometry(1, 0),
  column = new T.CylinderGeometry(1, 1, 1, 6);
const box = new T.BoxGeometry(),
  puff = new T.SphereGeometry(1, 10, 7),
  stone = new T.CylinderGeometry(0.78, 0.44, 1, 7),
  cap = new T.CylinderGeometry(0.76, 0.8, 1, 7),
  tower = new T.CylinderGeometry(0.61, 1, 1, 8),
  blade = new T.BoxGeometry(1, 1, 1),
  balloon = new T.SphereGeometry(1, 12, 9);
const light = new T.MeshLambertMaterial({ flatShading: true });
const flat = new T.MeshBasicMaterial();
const cloud = new T.MeshLambertMaterial({ emissive: 0x283857 });
const rings = [
  0x34ffe6, 0xff5186, 0xffa20d, 0xffe228, 0xf8ffff, 0x589aff, 0xffd934,
  0xc07aff, 0x8fff4b, 0xf54225,
];
const gates = rings.map((col, i) => new T.MeshBasicMaterial({ color: col }));
const rim = new T.MeshLambertMaterial({ color: 0x101944 });
const hoop = new T.TorusGeometry(1, 0.043, 8, 64),
  line = new T.TorusGeometry(1.063, 0.018, 6, 64),
  outer = new T.TorusGeometry(1.047, 0.066, 7, 64);
const gem = new T.OctahedronGeometry(1),
  jewel = new T.MeshBasicMaterial({ color: 0xffdf48 }),
  emerald = new T.MeshBasicMaterial({ color: 0x39ff9b });
const bar = new T.BoxGeometry(1, 1, 1);
export function world(scene, r) {
  const id = r.id,
    rand = random((109 + id) ^ (r.seed * 9973)),
    base = group(scene),
    chunks = [],
    hoops = [],
    spinners = [];
  scene.fog = new T.Fog(r.mist, 145, 635);
  const sky = part(
    base,
    new T.SphereGeometry(1200, 34, 26),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: vshader,
      fragmentShader: fshader,
      uniforms: {
        zenith: { value: new T.Color(r.top) },
        edge: { value: new T.Color(r.haze) },
        mist: { value: new T.Color(r.mist) },
        sea: { value: new T.Color(r.base) },
        zone: { value: id },
      },
    }),
    0,
    0,
    0,
  );
  sky.renderOrder = -100;
  // Pools of scenery stay fixed in world space until they pass behind the pilot.
  for (let i = 0; i < 12; i++) {
    const tile = group(base),
      a = new T.Object3D(),
      batches = new Map();
    function add(geo, mat, col, x, y, z, w, h, d, rz = 0) {
      if (!batches.has(geo)) batches.set(geo, { mat, list: [] });
      a.position.set(x, y, z);
      a.scale.set(w, h, d);
      a.rotation.z = rz;
      a.updateMatrix();
      batches.get(geo).list.push([a.matrix.clone(), col]);
    }
    function clouds(x, y, z, w) {
      for (let j = -2; j <= 2; j++) {
        let l = (0.5 + rand() * 0.38 - Math.abs(j) * 0.085) * w;
        add(
          puff,
          cloud,
          id === 3 ? 0x887eb5 : id === 1 ? 0xffcfbd : 0xffffff,
          x + j * w * 0.55,
          y + rand() * 4,
          z + rand() * 8,
          l,
          l * 0.74,
          l,
        );
      }
    }
    function wind(x, y, z, k) {
      add(tower, light, 0xfff4e1, x, y + 11 * k, z, k, 22 * k, k);
      const p = group(tile, x, y + 22 * k, z);
      p.scale.setScalar(k);
      spinners.push(p);
      for (let j = 0; j < 3; j++) {
        const turn = group(p);
        turn.rotation.z = (j * PI * 2) / 3;
        part(turn, blade, gates[4], 0, 5.7, 1.2).scale.set(0.96, 11, 1.2);
        part(turn, blade, gates[1], 0, 11.8, 1.2).scale.set(0.92, 1.5, 1.2);
      }
      part(p, puff, gates[2], 0, 0, 1.8).scale.setScalar(1.51);
    }
    for (let side of [-1, 1]) {
      const x = side * (61 + rand() * 26),
        y = rand() * 41 - 46,
        z = rand() * 54 - 22;
      if (id !== 7 && id !== 5) {
        clouds(x * 1.35, y + 9, z - 36, 17);
        clouds(
          side * (151 + rand() * 85),
          rand() * 114 - 13,
          rand() * 85,
          32 + rand() * 32,
        );
        clouds(x * 0.46, -60, 5, 23);
      }
      if (id === 4) {
        // Floating shrines with raised eaves and clouds of flowering trees.
        const tx = side * (54 + rand() * 20),
          ty = -14 + rand() * 31;
        add(stone, light, 0x635578, tx, ty - 32, z, 22, 65, 24);
        add(cap, light, 0x81bf88, tx, ty, z, 22, 3, 24);
        if (i % 2 === (side > 0 ? 0 : 1)) {
          for (let floor = 0; floor < 4; floor++) {
            const size = 15 - 2 * floor,
              h = ty + 3 + floor * 5;
            add(box, light, 0xffd796, tx, h, z, size * 0.64, 5, size * 0.64);
            for (let dx of [-1, 0, 1])
              add(
                box,
                light,
                0xc02e32,
                tx + dx * size * 0.31,
                h,
                z,
                1.28,
                5.3,
                size * 0.71,
              );
            add(
              cap,
              light,
              0xc4434d,
              tx,
              h + 2.5,
              z,
              size * 0.78,
              0.84,
              size * 0.78,
            );
            add(
              tower,
              light,
              0x204b68,
              tx,
              h + 4,
              z,
              size * 0.68,
              2.85,
              size * 0.68,
            );
          }
          add(tower, flat, 0xffc134, tx, ty + 25, z, 0.53, 9, 0.53);
        }
        for (let k = 0; k < 6; k++) {
          const dx = tx - side * (9 + rand() * 6),
            dz = z - 13 + k * 5.2;
          add(tower, light, 0x74394a, dx, ty + 3, dz, 0.7, 7, 0.7);
          for (let j = 0; j < 3; j++)
            add(
              blossom,
              light,
              [0xff659d, 0xffbacc, 0xff91ba][j],
              dx + rand() * 4 - 2,
              ty + 6 + rand() * 5,
              dz + j,
              4.5,
              3.25,
              4.1,
            );
        }
        for (let m = 0; m < 4; m++) {
          let h = 10 + rand() * 30,
            lx = side * (43 + rand() * 24),
            lz = z - rand() * 50;
          add(balloon, light, 0xff4a34, lx, h, lz, 1.5, 2.07, 1.5);
          add(bar, flat, 0xffdd55, lx, h - 2.25, lz, 0.42, 0.97, 0.42);
        }
      } else if (id === 5) {
        for (let j = 0; j < 10; j++) {
          const h = rand() * 80 - 20,
            dx = x + side * (rand() * 34),
            dz = z - j * 5.8;
          add(column, light, 0x482d53, dx, h - 65, dz, 12, 130, 12);
          add(column, flat, 0xff4909, dx, h, dz, 12.3, 1.9, 12.3);
          add(column, light, 0x341e40, dx, h + 3, dz, 12, 5, 12);
          if (j % 3 === 0)
            add(
              bar,
              flat,
              0xff8026,
              dx - 11.8 * side,
              h - 42,
              dz,
              1.3,
              85,
              2.8,
            );
          for (let k = 0; k < 3; k++)
            add(
              blossom,
              flat,
              k ? 0xff6712 : 0xffd234,
              dx - side * 14,
              h + rand() * 18,
              dz,
              0.6,
              1,
              0.6,
            );
        }
        add(bar, flat, 0xff5314, 0, -62, 0, 155, 0.5, 91);
        for (let k = 0; k < 17; k++)
          add(
            box,
            light,
            0x502842,
            rand() * 120 - 60,
            -60,
            rand() * 90 - 45,
            rand() * 23 + 3,
            4,
            rand() * 15 + 2,
          );
      } else if (id === 6) {
        add(bar, flat, 0x00a6bb, 0, -55, 0, 540, 0.4, 91);
        for (let j = 0; j < 18; j++)
          add(
            bar,
            flat,
            0x81f5f6,
            side * rand() * 90,
            -54.7,
            rand() * 90 - 45,
            rand() * 12,
            0.2,
            0.6,
          );
        add(cap, light, 0xffdb88, x, -53, z, 25, 5, 25);
        for (let k = 0; k < 6; k++)
          add(
            tower,
            light,
            k % 2 ? 0xffffe0 : 0xfa413a,
            x,
            -49 + k * 8,
            z,
            5 - k * 0.49,
            8,
            5 - k * 0.49,
          );
        add(bar, flat, 0xfffa7d, x, -1, z, 4, 5, 4);
        add(tower, light, 0x204574, x, 3, z, 5.7, 4, 5.7);
        for (let j = 0; j < 2; j++) {
          let xx = side * (23 + rand() * 21),
            zz = rand() * 70 - 35;
          add(box, light, 0xf45034, xx, -54, zz, 13, 3, 5);
          add(tower, light, 0xffffff, xx, -47, zz, 3.9, 13, 1);
        }
      } else if (id === 7) {
        for (let k = 0; k < 6; k++) {
          let dx = x + side * rand() * 45,
            dz = rand() * 80 - 40,
            h = rand() * 115 - 56,
            l = 4 + rand() * 11;
          add(
            blossom,
            light,
            k % 2 ? 0x766684 : 0x68577b,
            dx,
            h,
            dz,
            l,
            l * 0.76,
            l * 1.2,
            h,
          );
        }
        const dx = x + side * 12,
          dy = rand() * 32 - 11;
        add(column, light, 0xa7bde8, dx, dy, z, 5.2, 26, 5.2);
        for (let k of [-1, 1]) {
          add(column, flat, 0x67fcfe, dx, dy + k * 9, z, 5.4, 1.6, 5.4);
          add(box, light, 0x233d92, dx + side * 22, dy + k * 4, z, 33, 6.2, 2);
          for (let n = 0; n < 6; n++)
            add(
              bar,
              flat,
              0x43b9ff,
              dx + side * (6 + n * 6),
              dy + k * 4,
              z,
              0.36,
              6.35,
              2.32,
            );
        }
      } else if (id === 3) {
        for (let k = 0; k < 9; k++) {
          const xx = x + side * rand() * 58,
            zz = z + rand() * 76 - 23,
            h = 80 + rand() * 108;
          add(
            box,
            light,
            k % 2 ? 0x473385 : 0x313971,
            xx,
            -110 + h / 2,
            zz,
            17,
            h,
            17,
          );
          for (let j = 0; j < 8; j++)
            add(
              bar,
              flat,
              j % 4 ? 0x66eaff : 0xff6fb5,
              xx,
              -110 + h - 2 - j * 6,
              zz,
              17.4,
              0.86,
              17.4,
            );
          add(tower, flat, 0xff4f84, xx, h - 105, zz, 0.48, 10, 0.48);
        }
      } else {
        const radius = 22 + rand() * 12;
        add(stone, light, r.rock, x, y - 39, z, radius, 78, radius);
        add(cap, light, r.cap, x, y, z, radius, 4, radius);
        for (let j = 0; j < 6; j++) {
          const xx = x + side * (4 + rand() * 31),
            h = rand() * 32;
          add(stone, light, r.rock, xx, y - 28 + h, z - 12 * j, 15, 59, 16);
          add(cap, light, r.cap, xx, y + h + 2, z - 12 * j, 15, 2.5, 16);
        }
        if (id === 0) {
          if (i % 2 === (side === 1 ? 1 : 0))
            wind(x, y + 2, z, 1 + rand() * 0.5);
          add(
            box,
            flat,
            0xa5f6ff,
            x - side * radius * 0.73,
            y - 28,
            z,
            1.8,
            64,
            4.5,
          );
          for (let k = 0; k < 6; k++)
            add(
              tower,
              light,
              k % 2 ? 0x157c73 : 0x4db657,
              x + rand() * 15 - 8,
              y + 4,
              z + rand() * 11,
              2.52,
              5 + rand() * 4,
              2.52,
            );
        }
        if (id === 2) {
          for (let j = 0; j < 3; j++) {
            const top = y + 58 + rand() * 68,
              xx = x + side * 42 + j * side * 22;
            add(stone, light, 0x4265ac, xx, top - 84, z, 35, 122, 33);
            add(tower, light, 0xe4f9ff, xx, top - 12, z, 28, 45, 26);
          }
        }
      }
      if ((i + side) % 3 === 0 && id < 3) {
        const xx = side * 39,
          h = 11 + rand() * 30;
        add(
          balloon,
          light,
          id === 1 ? 0xffce27 : 0xff4334,
          xx,
          h,
          z,
          6.4,
          8.3,
          6.4,
        );
        add(cap, light, 0xfffaee, xx, h + 0.2, z, 8.49, 2.55, 8.49);
        add(tower, light, 0x985d41, xx, h - 9, z, 1.61, 3.1, 1.61);
      }
    }
    for (const [geo, { mat, list }] of batches) {
      const mesh = new T.InstancedMesh(geo, mat, list.length);
      list.forEach(([m, c], k) => {
        mesh.setMatrixAt(k, m);
        mesh.setColorAt(k, new T.Color(c));
      });
      tile.add(mesh);
    }
    chunks.push(tile);
  }
  // A soft deck of clouds and wisps below the course, with a clear corridor down the middle.
  for (const gate of r.gates) {
    const root = group(base);
    place(r, gate.s, 0, 0, root.position, root.quaternion);
    const opt = gate.opts[0];
    const slab = (mat, x, y, z, w, h, d, angle = 0) => {
      const b = part(root, bar, mat, x, y, z);
      b.scale.set(w, h, d);
      b.rotation.z = angle;
    };
    if (opt.type === "over" || opt.type === "under") {
      const sign = opt.type === "over" ? -1 : 1;
      slab(rim, 0, sign * 5, 0, 83, 6, 4);
      slab(gates[2], 0, sign * 1.65, 2.2, 84, 1, 1);
      for (let k = -6; k <= 6; k++) {
        slab(gates[4], k * 6, sign * 4.4, 2.3, 2.1, 4, 0.82, -0.49 * sign);
      }
      for (let dir of [-1, 1]) {
        slab(rim, dir * 33, sign * 6, 0, 4, 89, 6);
        slab(gates[2], dir * 33, 0, 3.1, 1.1, 78, 0.8);
      }
    }
    if (gate.i % 8 === 3 || gate.i % 8 === 6) {
      if (id === 4) {
        for (let d of [-1, 1]) {
          slab(gates[9], d * 33, -4, 0, 3.4, 72, 4);
          slab(rim, d * 33, -29, 0, 4.7, 16, 5);
          slab(gates[9], d * 40, 37, 0, 17, 3.1, 6, d * 0.24);
        }
        slab(gates[9], 0, 27, 0, 83, 2, 5);
        slab(gates[9], 0, 34, 0, 87, 4, 6);
        slab(rim, 0, 37, 0, 92, 2, 7);
        slab(gates[3], 0, 30.6, 0, 4, 6, 5);
      } else if (id === 6) {
        for (let d of [-1, 1]) {
          slab(gates[9], d * 36, 1, 0, 3.8, 114, 5);
          for (let k = 0; k < 6; k++)
            slab(
              gates[4],
              d * (39 + 4 * k),
              5,
              0,
              0.55,
              78,
              1,
              -d * (k + 1) * 0.095,
            );
        }
        slab(rim, 0, -28, 0, 156, 4, 10);
        slab(gates[9], 0, 33, 0, 78, 4, 5);
      } else {
        for (let k = 0; k < 3; k++) {
          const arch = part(
            root,
            line,
            k === 0 ? gates[id === 5 ? 2 : 0] : rim,
            0,
            0,
            -k * 12,
          );
          arch.scale.set(39, 34, 46);
        }
      }
    }
    for (let o of gate.opts) {
      const p = group(root, o.x, o.y, 0),
        mat =
          gates[
            {
              trap: 7,
              gold: 3,
              knife: 1,
              item: 3,
              check: 5,
              repair: 8,
              fast: 2,
              finish: 3,
              drift: 7,
              thermal: 8,
            }[o.type] || 0
          ];
      if (o.type === "trap" || o.type === "gold") {
        const coin = group(root, o.x, o.y, 0);
        root.userData.coin = coin;
        for (let i = 0; i < 3; i++) {
          const theta = (i * Math.PI * 2) / 3;
          const jewel = part(
            coin,
            gem,
            mat,
            Math.cos(theta) * 2.2,
            Math.sin(theta) * 2.2,
            0,
          );
          jewel.scale.set(1.15, 2.05, 1.1);
          jewel.rotation.z = theta - Math.PI / 2;
        }
        part(coin, gem, gates[4], 0, 0, 0).scale.setScalar(1.1);
        if (o.type === "gold")
          part(coin, line, mat, 0, 0, 0).scale.set(4.7, 4.7, 12);
      }
      if (o.type === "item") {
        const coin = group(root, o.x, o.y, 0);
        root.userData.coin = coin;
        part(coin, gem, jewel, 0, 0, 0).scale.set(2.3, 3.55, 2.3);
        const orbit = part(coin, line, gates[4], 0, 0, 0);
        orbit.scale.set(3.2, 3.2, 9);
        orbit.rotation.z = 0.5;
        for (const d of [-1, 1])
          part(coin, gem, jewel, d * 4, 0, 0).scale.set(0.48, 1, 0.48);
      }
      if (o.type === "repair") {
        slab(emerald, o.x, o.y, 0, 1.7, 6, 0.5);
        slab(emerald, o.x, o.y, 0, 6, 1.7, 0.5);
        for (let k = -2; k <= 2; k++)
          part(
            root,
            puff,
            gates[4],
            o.x + k * 2.46,
            o.y - 7.4 + Math.abs(k),
            0,
          ).scale.set(3, 1.75 + (k % 2), 2.8);
      }
      if (o.type === "check" || o.type === "finish") {
        for (let k = -5; k <= 5; k++)
          for (let row = 0; row < 2; row++)
            slab(
              (row + k) % 2 ? rim : gates[4],
              o.x + k * 2,
              o.y + o.ry + 2 + row * 2,
              0,
              2,
              2,
              1,
            );
      }
      p.scale.set(o.rx, o.ry, 7);
      if (o.type === "drift") root.userData.mobile = p;
      if (o.type === "thermal") {
        for (let k of [-1, 1]) {
          const a = part(p, bar, mat, 0.18 * k, -0.71, 0.085);
          a.scale.set(0.44, 0.096, 0.12);
          a.rotation.z = -k * 0.48;
        }
      }
      part(p, outer, rim, 0, 0, -0.04);
      part(p, hoop, mat, 0, 0, 0.049);
      part(p, line, mat, 0, 0, 0.048);
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6;
        const m = part(
          p,
          bar,
          j % 3 === 0 ? gates[4] : rim,
          Math.sin(a) * 1.048,
          Math.cos(a) * 1.048,
          0.074,
        );
        m.scale.set(
          j % 3 === 0 ? 0.16 : 0.064,
          j % 3 === 0 ? 0.229 : 0.145,
          0.042,
        );
        m.rotation.z = -a;
      }
      if (o.type === "knife") {
        for (let d of [-1, 1]) {
          const m = part(p, bar, mat, 0, d * 0.72, 0.04);
          m.scale.set(0.57, 0.068, 0.04);
        }
      }
    }
    hoops.push(root);
  }
  const tunnels = [];
  for (const sec of r.sectors)
    for (let d = sec.s; d < sec.s + sec.n; d += 46) {
      const ring = group(base);
      place(r, d, 0, 0, ring.position, ring.quaternion);
      part(ring, line, gates[0], 0, 0, 0).scale.set(34, 29, 15);
      part(ring, outer, rim, 0, 0, -1).scale.set(34, 29, 8);
      for (let j = 0; j < 8; j++) {
        const theta = (j * PI) / 4 + d * 0.003;
        const light = part(
          ring,
          bar,
          gates[j % 2 ? 1 : 3],
          Math.cos(theta) * 35,
          Math.sin(theta) * 30,
          0,
        );
        light.scale.set(0.9, 2.6, 12);
        light.rotation.z = theta;
      }
      tunnels.push({ d, ring });
    }
  const traps = Array.from({ length: 8 }, () => {
    const root = group(base),
      rotor = group(root);
    const rim = part(root, hoop, gates[9], 0, 0, 0);
    rim.scale.set(6.7, 5.1, 6);
    part(root, line, gates[4], 0, 0, 0).scale.set(6.7, 5.1, 6);
    for (let i = 0; i < 6; i++) {
      const theta = (i * PI) / 3;
      const blade = part(
        rotor,
        gem,
        gates[9],
        Math.cos(theta) * 3.3,
        Math.sin(theta) * 3.3,
        0,
      );
      blade.rotation.z = theta + 0.7;
      blade.scale.set(1, 2.5, 0.95);
    }
    const core = part(rotor, gem, gates[7], 0, 0, 0);
    core.scale.set(1.9, 2.4, 1.9);
    return { root, rotor, core };
  });
  return {
    update(cam, s, t, menu, elapsed, zones = [], low = false) {
      for (const mesh of traps) mesh.root.visible = false;
      if (!menu)
        for (const z of zones) {
          if (z.i < 10 || z.life <= 0 || z.s < s - 5 || z.s > s + 250) continue;
          const { root, rotor, core } = traps[z.owner];
          root.visible = true;
          place(r, z.s, z.x, z.y, root.position, root.quaternion);
          rotor.rotation.z = t * (z.i === 11 ? 5 : 2);
          core.material = gates[[7, 3, 5][z.i - 10]];
          root.scale.setScalar(Math.min(1, z.life * 6));
        }
      sky.position.copy(cam.position);
      for (const { ring, d } of tunnels)
        ring.visible = !menu && d > s - 32 && d < s + 344;
      for (let j = 0; j < chunks.length; j++) {
        const tile = chunks[j],
          index = Math.floor((s + 90) / 90) - 2;
        const d = (index + ((((j - index) % 12) + 12) % 12)) * 90;
        if (tile.userData.d !== d) {
          tile.userData.d = d;
          place(r, d, 0, 0, tile.position, tile.quaternion);
          tile.userData.inside = r.sectors.some(
            (v) => d > v.s - 95 && d < v.s + v.n + 100,
          );
          tile.rotation.set(0, tile.rotation.y, 0);
        }
        tile.visible =
          !tile.userData.inside &&
          d >= s - (menu ? -72 : 60) &&
          d <= s + (low ? 360 : 570);
      }
      for (const m of spinners) m.rotation.z = t * 1.32 + m.position.x;
      hoops.forEach((o, i) => {
        const z = r.gates[i].s - s;
        o.visible = !menu && z > -6 && z < 440;
        if (o.visible && o.userData.coin) o.userData.coin.rotation.y = t * 2.5;
        if (o.visible && o.userData.mobile) {
          const pt = moving(r.gates[i], elapsed);
          o.userData.mobile.position.set(pt.x, pt.y, 0);
        }
      });
    },
    dispose() {
      base.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      scene.remove(base);
      sky.geometry.dispose();
      sky.material.dispose();
    },
  };
}
