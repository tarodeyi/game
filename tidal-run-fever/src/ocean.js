import { shore } from "./land.js";
import { indexAt, zones, bend, bank, extent } from "./course.js";
import * as T from "three";
import { group, mesh, box, ball, cyl, ring, bake, PI, tau } from "./models.js";
const guide = `
uniform vec4 road[48];
vec4 sampleRoad(float z){
 float q=clamp((10.-z)*.5,0.,46.99);int k=int(floor(q));
 return mix(road[k],road[k+1],fract(q));
}
`;
const vert =
  guide +
  `
varying vec3 v;
uniform float t, travel;
void main(){
 vec3 p=position;
 p.y+=.062*sin((p.z-travel)*1.51+p.x*.89+t*1.9)+.032*cos(p.x*2.36+(p.z-travel)*.69+t);
 vec4 rt=sampleRoad(p.z);p.y+=rt.z+min(2.6,rt.w*(p.x-rt.x)*(p.x-rt.x));v=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const frag =
  guide +
  `
varying vec3 v;
uniform vec3 deep,reef;
uniform float t,travel,home;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*4375.5453);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
 vec2 w=vec2(v.x,(v.z-travel));
 float ca=sin(w.y*.38+w.x*.57+t*.67)+.51*cos(w.x*1.37-w.y*.91+t*.81);
 float nx=noise(w*vec2(.43,.66)+t*.17);
 float n=noise(w*vec2(1.,2.2)+ca*.42+t*.22);
 vec3 col=mix(deep,reef,clamp(.33+ca*.13+nx*.42+v.z*.014,0.,1.));
 float l=abs(sin(w.x*1.39+ca*1.81+t*.78)+sin(w.y*1.61+nx*4.+t*.92)+.28*cos(w.x*4.+t));
 col+=vec3(.025,.14,.112)*(1.-smoothstep(.03,.105,l))*smoothstep(.45,.95,nx);
 vec2 p=w*vec2(1.55,6.4);float sun=noise(p+ca*.8+t*.49);
 col=mix(col,vec3(.84,1.,1.),smoothstep(.81,.91,sun)*(.25+smoothstep(.4,.9,n))*.72);
 vec4 rt=sampleRoad(v.z);float shore=abs(v.x-rt.x);
 float lane=(1.-smoothstep(.018,.055,abs(mod(shore,2.85)-1.425)))*step(shore,rt.y);
 float tick=1.-smoothstep(.013,.052,abs(shore-rt.y));
 col+=vec3(.13,.29,.23)*(lane*.64+tick)*smoothstep(.3,.45,fract(w.y*.25))*(1.-home);
 if(rt.z>.3&&travel>300.){float rainbow=clamp(rt.z*.4,0.,1.);col+=rainbow*.18*(.5+.5*cos(vec3(0.,2.,4.)+(v.x-rt.x)*1.8));}
 float haze=smoothstep(22.,78.,-v.z);
 col=mix(col,mix(deep,vec3(.43,.78,1.),.4),haze*.67);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`;
const waveVert = `
uniform float t, chase;varying vec2 st;
void main(){
 st=uv;
 float u=uv.x*2.-1.,v=uv.y;
 float crest=sin(u*7.+t*1.6)*.07+sin(u*13.-t)*.038;
 float y=sin(v*1.91)*(1.+crest+u*u*.32+.19*sin(u*4.+.3))+sin(u*47.+t*3.)*.022*v;
 float z=1.49*(v-.38)*(v-.38)+.33*pow(v,6.)+.14*sin(u*6.+v*1.87+t);
 if(chase>.5){z=3.5*(1.-v)+.11*sin(u*11.+v*3.+t*2.)+.044*sin(u*35.-t*1.5);y+=.072*sin(u*12.+t*3.5);}
 gl_Position=projectionMatrix*modelViewMatrix*vec4(u,y,z,1.);
}`;
const waveFrag = `
varying vec2 st;uniform float t;
void main(){
 float u=st.x*2.-1.,v=st.y;
 float f=u*51.+5.*sin(v*4.4+t*.8+u*7.)+t+v*13.;
 float streak=sin(f)+.39*cos(f*2.5)+.23*sin(u*211.-5.*v+t);
 vec3 c=mix(vec3(.003,.032,.17),vec3(.005,.56,.65),pow(v,1.2));
 c+=vec3(.01,.15,.18)*streak*(.21+.35*v);
 float r=sin(u*46.+v*11.+streak*.75+t)+cos(v*43.+u*8.+t*2.);
 float l=abs(r+sin(u*13.+v*48.+2.*t)*.56);
 c+=vec3(.06,.22,.22)*(1.-smoothstep(.02,.09,l))*(.36+.4*v);
 c+=vec3(0.,.024,.06)*sin(u*21.+v*32.+t*2.);
 float foam=smoothstep(.758,.936,v+streak*.059+.04*sin(u*150.+t*5.)+.033*r);
 c=mix(c,vec3(.87,1.,1.),foam);
 gl_FragColor=vec4(max(vec3(.001),c),1.);
 #include <colorspace_fragment>
}`;
function isle(index) {
  const g = group();
  const sand = 0xffcb73;
  cyl(g, 0x96583c, 0, -0.43, 0, 4.85, 4.38, 1.23, 11);
  cyl(g, sand, 0, 0.117, 0, 4.33, 4.88, 0.69, 11);
  cyl(g, 0x81cb37, 0, 0.57, 0, 3.7, 4.12, 0.41, 12);
  for (let i = 0; i < 4; i++) {
    const x = Math.cos(i * 1.89) * 3.7,
      z = Math.sin(i * 1.89) * 3.78;
    const a = mesh(
      g,
      new T.DodecahedronGeometry(1),
      i % 2 ? 0x674b52 : 0x9a6957,
      x,
      0.35,
      z,
    );
    a.scale.set(1.35, 1.4, 1.2);
  }
  for (let i = 0; i < (index === 0 ? 3 : 2); i++) {
    const palm = group(
      g,
      i === 0 ? 2 : -2.2,
      0.47,
      i === 1 ? 1.9 : i === 2 ? -1.81 : -1.3,
    );
    palm.rotation.z = i === 0 ? -0.27 : 0.18;
    palm.scale.setScalar(i === 2 ? 0.78 : 1);
    for (let j = 0; j < 7; j++)
      cyl(
        palm,
        j % 2 ? 0xac5630 : 0x804028,
        0.013 * j * j,
        j * 0.55,
        0,
        0.235 - j * 0.012,
        0.256 - j * 0.011,
        0.59,
        8,
      ).rotation.z = -j * 0.041;
    for (let k = 0; k < 9; k++) {
      const leaf = group(palm, 0.517, 3.73, 0);
      leaf.rotation.y = k * 2.399;
      leaf.rotation.x = k % 2 ? -0.44 : -0.035;
      const color = [0x1fbd56, 0x79d929, 0x129552][k % 3];
      const shape = new T.BufferGeometry();
      let data = [];
      for (let j = 0; j <= 6; j++) {
        let q = j / 6,
          z = q * 2.62,
          y = Math.sin(q * 3.48) * 0.46 - q * 0.74,
          w = Math.sin(q * PI) * 0.47 + 0.009;
        data.push(-w, y - 0.14, z, 0, y, z, w, y - 0.14, z);
      }
      shape.setAttribute("position", new T.Float32BufferAttribute(data, 3));
      const ix = [];
      for (let j = 0; j < 6; j++)
        for (let b of [0, 1]) {
          let n = 3 * j + b;
          ix.push(n, n + 3, n + 1, n + 3, n + 4, n + 1);
        }
      shape.setIndex(ix);
      shape.computeVertexNormals();
      mesh(leaf, shape, color);
    }
    for (let k = -1; k < 2; k++)
      ball(palm, 0x98471c, 0.48 + k * 0.23, 3.53, 0.18, 0.232);
  }
  if (index === 1) {
    for (let i = 0; i < 5; i++)
      cyl(
        g,
        i % 2 ? 0xf13d25 : 0xfff5d9,
        0,
        1.27 + i * 1.17,
        0,
        1.13 - i * 0.102,
        1.23 - i * 0.102,
        1.18,
        12,
      );
    cyl(g, 0x22375c, 0, 6.72, 0, 1.24, 1.24, 0.28);
    cyl(g, 0xffde54, 0, 7.316, 0, 0.748, 0.748, 1.06);
    for (let i = 0; i < 6; i++)
      cyl(
        g,
        0x102140,
        0.758 * Math.sin((i * PI) / 3),
        7.31,
        0.758 * Math.cos((i * PI) / 3),
        0.074,
        0.074,
        1.16,
      );
    cyl(g, 0xf03421, 0, 8.2, 0, 0.1, 1.12, 0.839);
    ball(g, 0xffdc61, 0, 8.73, 0, 0.172);
  } else if (index === 2)
    for (let i = -1; i <= 1; i++) {
      const a = mesh(
        g,
        new T.DodecahedronGeometry(1),
        i ? 0x725268 : 0x504262,
        i * 1.4,
        1.13,
        -1,
      );
      a.scale.set(2.21, i ? 3.5 : 5.83, 1.95);
    }
  return bake(g);
}
export function environment(scene) {
  const features = shore(scene);
  const U = {
    road: { value: Array.from({ length: 48 }, () => new T.Vector4()) },
    chase: { value: 0 },
    t: { value: 0 },
    travel: { value: 0 },
    home: { value: 1 },
    deep: { value: new T.Color(0x0059ae) },
    reef: { value: new T.Color(0x00ddca) },
    zen: { value: new T.Color(0x008af6) },
    haze: { value: new T.Color(0xa4f1ff) },
  };
  const sky = mesh(
    scene,
    new T.SphereGeometry(130, 40, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: U,
      vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 d;uniform vec3 zen,haze;void main(){vec3 a=normalize(d);float y=a.y;vec3 c=mix(haze,zen,smoothstep(-.1,.26,y));float l=length(a-normalize(vec3(-.34,.17,-1.)));c+=vec3(1.,.73,.32)*(.36*exp(-l*7.)+1.-smoothstep(.072,.076,l));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -5;
  const seaGeo = new T.PlaneGeometry(128, 112, 110, 136);
  seaGeo.rotateX(-PI / 2);
  seaGeo.translate(0, 0, -43);
  const sea = mesh(
    scene,
    seaGeo,
    new T.ShaderMaterial({
      uniforms: U,
      vertexShader: vert,
      fragmentShader: frag,
    }),
  );
  sea.frustumCulled = false;
  const wave = group(scene);
  const wall = mesh(
    wave,
    new T.PlaneGeometry(2, 1, 146, 26),
    new T.ShaderMaterial({
      uniforms: U,
      vertexShader: waveVert,
      fragmentShader: waveFrag,
      side: T.DoubleSide,
    }),
  );
  wall.frustumCulled = false;
  const froth = new T.InstancedMesh(
    new T.SphereGeometry(1, 9, 6),
    new T.MeshStandardMaterial({ color: 0xf5ffff, roughness: 0.86 }),
    180,
  );
  wave.add(froth);
  froth.frustumCulled = false;
  const clouds = group(scene);
  for (let i = 0; i < 21; i++) {
    const p = group(
      clouds,
      Math.sin(i * 3.67) * 63,
      5 + ((i * 11) % 20),
      -71 - (i % 5) * 7,
    );
    for (let j = -2; j <= 2; j++)
      ball(
        p,
        0xe2f7ff,
        j * 3.06,
        0.81 * Math.cos(j * 1.76 + i),
        0,
        4,
        1.67 + 1.37 * Math.cos(j),
        3,
      );
  }
  bake(clouds);
  const bases = [isle(0), isle(1), isle(2)];
  const islands = Array.from({ length: 10 }, (_, i) => {
    const b = bases[[0, 1, 2, 0, 0, 2, 1, 0, 2, 0][i]].clone();
    scene.add(b);
    return b;
  });
  const poles = group();
  cyl(poles, 0xb42318, 0, 0.36, 0, 0.164, 0.42, 1.03);
  cyl(poles, 0xffefd1, 0, 0.47, 0, 0.277, 0.338, 0.246);
  cyl(poles, 0x203d57, 0, 0.959, 0, 0.046, 0.046, 0.34);
  ball(poles, 0xffdc23, 0, 1.177, 0, 0.141);
  bake(poles);
  const buoys = Array.from({ length: 22 }, () => {
    const b = poles.clone();
    scene.add(b);
    return b;
  });
  const birds = Array.from({ length: 8 }, (_, i) => {
    let b = group(scene);
    for (let d of [-1, 1]) {
      let wing = box(b, 0x15375d, d * 0.33, 0, 0, 0.78, 0.075, 0.171);
      wing.rotation.z = d * 0.36;
    }
    return b;
  });
  const obj = new T.Object3D(),
    color = new T.Color();
  scene.fog = new T.Fog(0xb5edff, 28, 83);
  return (t, g, menu, end, cam) => {
    let dist = menu ? t * 2.2 : g.dist;
    U.t.value = t;
    U.travel.value = dist;
    U.home.value = menu || end ? 1 : 0;
    features(g, t, menu || end);
    const center = bend(g.dist);
    U.road.value.forEach((v, i) => {
      const s = g.dist + i * 2 - 10;
      v.set(
        bend(s) - center,
        (extent(s) + 0.5) * 2.85,
        menu || end ? 0 : bank(s, 0),
        indexAt(s) === 3 ? bank(s, 1) : 0,
      );
    });
    const z = menu ? 0 : g.zone;
    const theme = zones[(z + 1) % 12];
    U.chase.value = menu || end ? 0 : 1;
    const fraction = menu ? 0 : Math.max(0, ((g.dist % 300) - 250) / 50);
    const old = zones[z];
    ["zen", "haze", "deep", "reef"].forEach((k, i) =>
      U[k].value.set(old[3 + i]).lerp(color.set(theme[3 + i]), fraction),
    );
    scene.fog.color.copy(U.haze.value);
    sky.position.copy(cam.position);
    const close = 1 - Math.min(1, g.space / 58);
    const far = cam.position.z - 8.14;
    wave.position.set(
      menu || end ? 0 : cam.position.x,
      menu ? -0.47 : end ? -0.65 : -0.19 + bank(g.dist, g.x) * 0.9,
      menu ? -8.8 : end ? -4 : 3.32 + 0.48 * far - 2.25 * close,
    );
    wave.visible = menu || end || !g.air;
    wave.scale.set(
      menu ? 10 : end ? 11 : 7.3,
      menu ? 5.24 : end ? 5.9 : 1.04 + 0.51 * close,
      menu ? 4 : end ? 4 : 1.11,
    );
    for (let i = 0; i < 180; i++) {
      const u = (i % 90) / 44.5 - 1,
        j = i >= 90 ? 1 : 0,
        ph = i * 7.85 + t * 3.14;
      const a =
        1 +
        0.07 * Math.sin(u * 7 + t * 1.6) +
        0.038 * Math.sin(u * 13 - t) +
        0.32 * u * u +
        0.19 * Math.sin(u * 4 + 0.3);
      let x = u,
        y = a * (0.973 + 0.047 * Math.sin(phase(i) + t * 2.1)),
        z = 0.95 + 0.14 * Math.sin(u * 6 + 1.87 + t);
      if (!menu && !end) {
        z =
          0.016 +
          0.11 * Math.sin(u * 11 + 3 + t * 2) +
          0.044 * Math.sin(u * 35 - t * 1.5);
        y += 0.072 * Math.sin(u * 12 + t * 3.5);
      }
      if (j) {
        y += 0.054 + 0.102 * Math.sin(ph);
        z += 0.04 + 0.13 * Math.cos(ph);
      }
      const r = (j ? 0.022 : 0.069) * (1 + 0.35 * Math.sin(i * 25.27 + t * 3));
      obj.position.set(x, y, z);
      obj.scale.set(
        r * (menu || end ? 0.65 : 0.46),
        r * (menu || end ? 1 : 1.85),
        r * 1.31,
      );
      obj.updateMatrix();
      froth.setMatrixAt(i, obj.matrix);
    }
    froth.instanceMatrix.needsUpdate = true;
    islands.forEach((b, i) => {
      const j = i >> 1,
        d = i % 2 ? 1 : -1;
      b.visible =
        menu || end
          ? i < 2
          : indexAt(
              dist - (((dist + 100 - j * 20 + (i % 2) * 8) % 100) - 81),
            ) === 0;
      b.position.set(
        d * (menu || end ? 5.86 : 11.28 + 1.86 * Math.sin(i * 2.4)),
        menu || end ? -1.68 : -0.34,
        menu || end ? -6.2 : ((dist + 100 - j * 20 + (i % 2) * 8) % 100) - 81,
      );
      b.scale.setScalar(menu || end ? 0.692 : 0.92 + 0.11 * Math.cos(i * 5));
    });
    buoys.forEach((b, i) => {
      b.visible = !menu && !end;
      b.position.set(
        i % 2 ? 4.99 : -4.99,
        0.047 * Math.sin(t * 3 + i),
        ((dist + 88 - 8 * (i >> 1)) % 88) - 78,
      );
      const s = dist - b.position.z;
      b.position.x =
        bend(s) - center + (i % 2 ? 1 : -1) * ((extent(s) + 0.5) * 2.85 + 0.74);
      b.position.y += bank(s, (extent(s) + 0.5) * 2.85);
      b.rotation.z = 0.14 * Math.sin(t * 3.8 + i);
    });
    birds.forEach((b, i) => {
      b.position.set(
        (i % 2 ? 1 : -1) * (4 + i * 1.78 + Math.sin(t * 0.54 + i) * 1.6),
        5.6 + Math.sin(i * 4 + t * 0.5) * 1.9,
        -16 - 4 * i,
      );
      b.visible = menu || ![8, 9, 10].includes(g.zone);
      b.children.forEach(
        (m, j) => (m.rotation.z = (j ? 1 : -1) * Math.sin(t * 5 + i) * 0.53),
      );
    });
  };
}
function phase(i) {
  return i * 4.549;
}
