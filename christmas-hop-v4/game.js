'use strict';

const $ = s => document.querySelector(s),
  main = $('main'),
  canvas = $('#scene'),
  fx = $('#fx'),
  ctx = fx.getContext('2d'),
  T = THREE,
  PI = Math.PI,
  tau = PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  clamp = (x, l, h) => Math.max(l, Math.min(h, x)),
  wrap = a => Math.atan2(sin(a), cos(a)),
  V = T.Vector3;
const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  }),
  world = new T.Scene(),
  cam = new T.OrthographicCamera(-5.5, 5.5, 8, -8, .1, 120);
renderer.setClearColor(0, 0);
world.add(new T.HemisphereLight(0xe6f1ff, 0x8a91dd, 1.7));
let sun = new T.DirectionalLight(0xffebca, 2.29);
sun.position.set(-5, 11, 7);
world.add(sun);
const mat = new Map(),
  geo = new Map(),
  white = 0xfff9ed,
  snow = 0xe5f7ff,
  red = 0xf02b49,
  gold = 0xffb629,
  dark = 0x191932;
function material(c) {
  if (!mat.has(c)) mat.set(c, typeof c === 'string' ? new T.MeshBasicMaterial({
    color: c
  }) : new T.MeshLambertMaterial({
    color: c
  }));
  return mat.get(c);
}
function put(p, o, x = 0, y = 0, z = 0) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(p, x, y, z) {
  return put(p, new T.Group(), x, y, z);
}
function mesh(p, shape, c, x, y, z, a = 1, b = 1, d = 1) {
  const o = put(p, new T.Mesh(shape, material(c)), x, y, z);
  o.scale.set(a, b, d);
  return o;
}
function cached(k, f) {
  if (!geo.has(k)) geo.set(k, f());
  return geo.get(k);
}
function ball(p, c, x, y, z, a, b = a, d = a) {
  let g = a < .11 ? cached('tiny', () => new T.SphereGeometry(1, 7, 5)) : a < .26 ? cached('sm', () => new T.SphereGeometry(1, 10, 7)) : cached('s', () => new T.SphereGeometry(1, 16, 11));
  return mesh(p, g, c, x, y, z, a, b, d);
}
function box(p, c, x, y, z, a, b, d) {
  return mesh(p, cached('b', () => new T.BoxGeometry()), c, x, y, z, a, b, d);
}
function cyl(p, c, x, y, z, t, b, h, n = 20) {
  return mesh(p, cached([t, b, h, n].join(), () => new T.CylinderGeometry(t, b, h, n)), c, x, y, z);
}
function star(p, x, y, z, r, c = gold) {
  let shape = cached('star', () => {
    let s = new T.Shape();
    for (let i = 0; i < 10; i++) {
      let a = i * PI / 5,
        k = i % 2 ? .54 : 1;
      s[i ? 'lineTo' : 'moveTo'](sin(a) * k, cos(a) * k);
    }
    s.closePath();
    return new T.ExtrudeGeometry(s, {
      depth: .18,
      bevelThickness: .09,
      bevelSize: .07,
      bevelSegments: 2
    });
  });
  return mesh(p, shape, c, x, y, z, r, r, r);
}
// Batch fixed parts by lighting model. Parts with joints stay separate.
let lit = new T.MeshLambertMaterial({
    vertexColors: true
  }),
  flat = new T.MeshBasicMaterial({
    vertexColors: true
  });
function bake(p) {
  p.updateWorldMatrix(true, true);
  let inv = p.matrixWorld.clone().invert(),
    lists = [[[], [], [], []], [[], [], [], []]],
    v = new V();
  p.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry,
      m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld),
      nm = new T.Matrix3().getNormalMatrix(m),
      [pos, nrm, col, ix] = lists[+!!o.material.isMeshBasicMaterial],
      base = pos.length / 3,
      c = o.material.color;
    for (let i = 0; i < g.attributes.position.count; i++) {
      v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(g.attributes.normal, i).applyNormalMatrix(nm);
      nrm.push(v.x, v.y, v.z);
      col.push(c.r, c.g, c.b);
    }
    if (g.index) {
      for (const i of g.index.array) ix.push(base + i);
    } else for (let i = 0; i < g.attributes.position.count; i++) ix.push(base + i);
  });
  p.clear();
  lists.forEach(([pos, nrm, col, ix], i) => {
    if (!pos.length) return;
    let g = new T.BufferGeometry();
    for (let [key, arr] of [['position', pos], ['normal', nrm], ['color', col]]) g.setAttribute(key, new T.Float32BufferAttribute(arr, 3));
    g.setIndex(ix);
    g.userData.baked = true;
    p.add(new T.Mesh(g, i ? flat : lit));
  });
  return p;
}
function clear(p) {
  p.traverse(o => {
    if (o.geometry?.userData.baked) o.geometry.dispose();
  });
  p.clear();
}
function shade(p, x, y, z, r) {
  let o = ball(p, 0x536ba6, x, y, z, r, .017, r * .76);
  o.material = cached('shade', () => new T.MeshBasicMaterial({
    color: 0x364784,
    transparent: true,
    opacity: .27,
    depthWrite: false
  }));
  return o;
}
function gift(p, x, y, z, s, c = red, rib = gold) {
  let g = group(p, x, y, z);
  g.scale.setScalar(s);
  box(g, c, 0, .44, 0, 1, .88, 1);
  box(g, c, 0, .88, 0, 1.1, .22, 1.1);
  for (let i of [-1, 1]) {
    box(g, rib, 0, .5, 0, i < 0 ? .17 : 1.12, 1, i > 0 ? .17 : 1.12);
    ball(g, rib, .16 * i, 1.1, 0, .22, .1, .1).rotation.z = .5 * i;
  }
  return g;
}
function pine(p, x, y, z, s) {
  let g = group(p, x, y, z);
  g.scale.setScalar(s);
  cyl(g, 0x522d32, 0, .36, 0, .12, .17, .72);
  for (let j = 0; j < 3; j++) {
    let r = .88 - .18 * j;
    cyl(g, 0x146479, 0, 1 + .57 * j, 0, 0, r, 1.6, 10);
    cyl(g, snow, 0, 1.16 + .57 * j, 0, 0, r * .89, 1.45, 10);
  }
}
function cabin(p, x, z, k) {
  let g = group(p, x, 0, z);
  g.rotation.y = -Math.sign(x) * .4;
  g.scale.setScalar(k);
  box(g, 0x985057, 0, 1, 0, 2.7, 2.5, 2.5);
  box(g, 0x824155, .78, 3, -.36, .43, 1.65, .5);
  box(g, snow, .78, 3.87, -.36, .56, .21, .68);
  for (let i of [-1, 1]) {
    box(g, 0xb62c46, .84 * i, 2.58, 0, 2.36, .27, 3.3).rotation.z = -i * .69;
    box(g, white, .84 * i, 2.8, 0, 2.5, .32, 3.4).rotation.z = -i * .69;
    box(g, '#ffcb61', .81 * i, 1.3, 1.27, .69, .88, .06);
    for (let j of [-1, 1]) box(g, 0xa44839, .81 * i, 1.3, 1.32, j < 0 ? .06 : .75, j < 0 ? .97 : .06, .07);
    box(g, white, .81 * i, .8, 1.32, .92, .14, .24);
  }
  box(g, 0x512c46, 0, .79, 1.31, .73, 1.6, .12);
  star(g, 0, 1.23, 1.4, .22, '#ffeb66');
  for (let j = -5; j <= 5; j++) ball(g, j % 2 ? '#ffeb81' : '#ff6375', j * .325, 3.36 - Math.abs(j) * .26, 1.69, .076);
}
const pals = ['Pip', 'Mochi', 'Rusty'],
  themes = ['Classic', 'Frost', 'Candy', 'Toys', 'Golden'],
  colors = [0x087650, 0x168fb6, 0xe25991, 0x267ea4, 0xe98620],
  accent = [0xff3653, 0x48defa, 0xff88bf, 0x9662ff, 0xffd338];
let seed = 8;
function rnd() {
  seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
  return seed / 4294967296;
}
const village = group(world),
  land = group(village),
  lobby = group(world),
  climb = group(world),
  animals = group(world);
box(land, 0xc6ddff, 0, -.4, 7, 36, .8, 27);
for (let j = -9; j <= 9; j++) {
  let x = j * 1.4;
  ball(land, 0xaccbea, x, .06, -5 - rnd(), 2, 1 + rnd(), 2);
  pine(land, x, 0, -5 - rnd() * 1.7, .68 + rnd() * .66);
}
for (let i of [-1, 1]) {
  cabin(land, i * 4.57, -1.3, 1.04);
  pine(land, i * 5.37, 0, .33, 1.16);
  ball(land, white, 5.4 * i, .07, 1, 1.38, .54, 1.3);
  for (let j = 0; j < 3; j++) {
    let x = (3.68 + j * .85) * i;
    box(land, 0x914651, x, .57, 2, .25, 1.2, .24);
    ball(land, white, x, 1.18, 2, .2, .11, .2);
  }
  box(land, 0xa34f45, 4.6 * i, .58, 2, 2.16, .24, .15);
  box(land, snow, 4.6 * i, .74, 2, 2.25, .12, .2);
  gift(land, i * 3.6, 0, 2.56, .85, i < 0 ? 0x146dde : red);
  gift(land, i * 4.64, 0, 2.8, .63, i > 0 ? 0x05ad9c : gold, white);
  for (let j = 0; j < 4; j++) ball(land, snow, (4.9 + j * .4) * i, 0, 6 + rnd() * 4, 1, .32 + rnd() * .45, 1.7);
}
for (let j = 0; j < 45; j++) {
  let x = rnd() * 11 - 5.5,
    z = rnd() * 7 + 2;
  ball(land, 0xe5f4ff, x, .008, z, .035 + rnd() * .092, .019, .052);
}
bake(land);
function tier(p, y, r, h, idx, theme = 0, festive = false) {
  let g = group(p, 0, y, 0),
    c = colors[theme];
  cyl(g, c, 0, h * .49, 0, .1, r, h, 32);
  cyl(g, theme === 4 ? 0xffef9c : snow, 0, h * .63, 0, .06, r * .8, h * .8, 32);
  for (let i = 0; i < 16; i++) {
    let a = tau * i / 16,
      x = sin(a),
      z = cos(a);
    let q = ball(g, c, x * r * .80, .07, z * r * .80, r * .228, h * .136, r * .23);
    q.rotation.y = a;
    ball(g, white, x * r * .7, h * (.256 + .02 * cos(4 * a)), z * r * .7, r * .174, h * .094, r * .173);
    if (festive || i % 2 === 0) {
      let C = [red, gold, 0xff4084, 0x30b6ff, gold, 0x9b44de][(idx + i) % 6];
      ball(g, C, x * r * .99, .08, z * r * .99, r * .074);
      ball(g, '#fff5d3', x * r * 1.03 - .038, .14, z * r * 1.03, r * .019);
    }
  }
  if (festive) for (let j = 0; j < 48; j++) {
    let a = tau * j / 48,
      b = .42 + .13 * cos(a * 6),
      d = r * (1.05 - b / h);
    ball(g, j % 3 ? '#ffc53d' : '#fffbbe', sin(a) * d, b, cos(a) * d, j % 3 ? .047 : .082);
  }
  return g;
}
const tree = group(lobby, 0, 0, -.24);
cyl(tree, 0x763e2e, 0, 1, 0, .38, .51, 2);
for (let j = 0; j < 4; j++) tier(tree, 1.12 + j * 1.09, 3.05 - j * .51, 2.87 - j * .07, j, 0, true);
for (let j = -3; j <= 3; j++) {
  let g = gift(tree, j * .82, 0, 1.15 + rnd() * .48, .54 + rnd() * .53, [red, 0x17c6bc, 0xa24bea, gold][(j + 3) % 4], j % 2 ? gold : white);
  g.rotation.y = rnd() - .5;
}
bake(tree);
const crown = star(lobby, 0, 7.17, -.24, .71, '#ffdc39');
star(lobby, -.08, 7.24, -.12, .42, '#fff490');
// Independent foot and wing joints share one hitbox across all three animals.
// Fine, irregular fleece fibers and a soft rim on the plush body.
function fleece(obj) {
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: .91
  });
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 fiberPos;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfiberPos=position;');
    sh.fragmentShader = 'varying vec3 fiberPos;\n' + sh.fragmentShader;
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 vec3 grainPos=floor(fiberPos*vec3(42.,88.,45.));
 float grain=fract(sin(dot(grainPos,vec3(17.73,32.15,7.19)))*416.7);
 diffuseColor.rgb*=.92+.16*grain;`).replace('#include <opaque_fragment>', `outgoingLight+=vec3(.28,.22,.17)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 #include <opaque_fragment>`);
  };
  obj.material = m;
}
function animal(type) {
  let root = group(animals),
    body = group(root),
    skin = [0x222945, 0xfffbec, 0xf66b20][type],
    scarf = [red, 0x02aca5, 0x285fd0][type],
    fixed = group(body);
  ball(fixed, skin, 0, .67, 0, .62, .65, .53);
  ball(fixed, white, 0, .66, .244, .532, .575, .352);
  ball(fixed, skin, 0, 1.32, 0, .772, .681, .656);
  for (let s of [-1, 1]) {
    if (type === 1) {
      ball(fixed, skin, s * .315, 2.11, -.066, .199, .53, .145).rotation.z = -s * .18;
      ball(fixed, 0xfe96ac, s * .326, 2.14, .024, .118, .407, .088).rotation.z = -s * .18;
    }
    if (type === 2) {
      cyl(fixed, skin, s * .465, 1.868, 0, .018, .326, .74, 4).rotation.z = -s * .28;
      cyl(fixed, 0x652d41, s * .464, 1.887, .143, .01, .15, .43, 4).rotation.z = -s * .28;
    }
    ball(fixed, white, s * .27, 1.276, .39, .405, type === 2 ? .352 : .498, .30);
    ball(fixed, dark, s * .294, 1.395, .673, .09, .127, .053);
    ball(fixed, '#ffffff', s * .294 - .024, 1.443, .72, .031);
    ball(fixed, 0xff90a1, s * .46, 1.218, .656, .112, .055, .023);
  }
  if (!type) {
    ball(fixed, 0xff9d15, 0, 1.24, .711, .165, .09, .133);
    let cap = group(fixed, 0, 1.826, 0);
    cap.rotation.z = -.17;
    cyl(cap, red, 0, .304, 0, .107, .692, .784);
    ball(cap, red, .25, .564, 0, .362, .168, .18).rotation.z = -.61;
    ball(cap, white, .581, .319, 0, .214);
    for (let i = 0; i < 14; i++) ball(cap, white, sin(i * tau / 14) * .604, 0, cos(i * tau / 14) * .523, .194, .132, .171);
  } else {
    ball(fixed, white, 0, 1.202, .616, .243, .173, .139);
    ball(fixed, type === 2 ? dark : 0xf98694, 0, 1.257, .753, .082, .056, .045);
    for (let i of [-1, 1]) ball(fixed, dark, i * .032, 1.169, .752, .046, .015, .01).rotation.z = i * .35;
  }
  ball(fixed, scarf, 0, .905, 0, .674, .16, .608);
  ball(fixed, scarf, .322, .70, .57, .127, .296, .073).rotation.z = .24;
  star(fixed, .32, .883, .632, .098);
  if (type === 2) {
    ball(fixed, skin, .47, .636, -.56, .297, .58, .27).rotation.z = -.67;
    ball(fixed, white, .74, .969, -.56, .198, .24, .195);
  }
  bake(fixed);
  fleece(fixed.children[0]);
  let fluff = [],
    tint = [];
  for (let j = 0; j < 5200; j++) {
    let v = 1 - 2 * (j + .5) / 5200,
      a = j * 2.39996,
      f = Math.sqrt(1 - v * v),
      x = sin(a) * f,
      z = cos(a) * f;
    if (z > .29 && v < .64 || v < -.57 || !type && v > .62) continue;
    let c = new T.Color(skin).multiplyScalar(.65 + Math.random() * .62);
    for (let k of [1, 1.017 + Math.random() * .029]) {
      fluff.push(.77 * x * k, 1.32 + .68 * v * k, .65 * z * k);
      tint.push(c.r, c.g, c.b);
    }
  }
  let fibers = new T.BufferGeometry();
  fibers.setAttribute('position', new T.Float32BufferAttribute(fluff, 3));
  fibers.setAttribute('color', new T.Float32BufferAttribute(tint, 3));
  body.add(new T.LineSegments(fibers, new T.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: .28
  })));
  let tail = group(body, -.39, .92, .28);
  ball(tail, scarf, -.26, -.1, 0, .34, .116, .085);
  ball(tail, white, -.51, -.1, 0, .043, .112, .087);
  let feet = [],
    arms = [];
  for (let s of [-1, 1]) {
    feet.push(ball(body, type ? skin : 0xff9b11, s * .29, .139, .19, .24, .14, .333));
    arms.push(ball(body, skin, s * .58, .653, .067, .156, .355, .19));
  }
  return {
    root,
    body,
    tail,
    feet,
    arms,
    type,
    shadow: shade(village, 0, .045, 0, .825)
  };
}
const friends = [0, 1, 2].map(animal);
const arrow = group(world);
cyl(arrow, '#fff6a8', 0, 0, 0, .239, 0, .29, 4);
star(arrow, 0, .24, 0, .21, gold);
const saveKey = 'christmasHop.v1',
  data = {
    seed: Math.floor(Math.random() * 1e7),
    rarity: [0, 0, 0, 0, 0],
    level: 1,
    stars: 0,
    pet: 0,
    trees: [0, 0, 0, 0, 0],
    sound: true,
    best: 0
  };
try {
  Object.assign(data, JSON.parse(localStorage.getItem(saveKey) || '{}'));
} catch {}
function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(data));
  } catch {}
  $('#count').textContent = data.stars;
}
const perks = ['Slow fall · Ice grip','Two air taps','Wide Perfect'];
const hats = friends.map(a=>{
  const charm=group(a.body,0,.92,.61);
  star(charm,0,0,0,.19,0xffcb38);
  const halo=group(a.body,0,2.32,0);
  for(let j=0;j<7;j++)star(halo,.68*sin(j*tau/7),0,.68*Math.cos(j*tau/7),.115,0x79faff);
  return [charm,halo]
});
function wear(){
 hats.forEach((pair,i)=>pair.forEach((o,j)=>o.visible=(data.styles?.[i]||0)===j+1))
}
wear();
function closet(){
 const i=data.pet;
 data.styles??=[0,0,0]; data.owned??={};
 const options=[['Back',()=>$('#book').click()],['Plain',()=>equip(0)]];
 function equip(j){data.styles[i]=j;wear();save();closet()}
 ;['Star pin','Orbit'].forEach((name,j)=>{
  const price=[15,35][j],key=i+'-'+j;
  options.push([name+(data.styles[i]===j+1?' ✓':data.owned[key]?'':' ★'+price),()=>{
   if(!data.owned[key]){
    if(data.stars<price){closet();$('.card p').textContent='Need '+(price-data.stars)+' more stars';return}
    data.stars-=price;data.owned[key]=true
   }
   equip(j+1)
  }])
 })
 modal(pals[i]+' · ★'+data.stars,perks[i],options)
}
let repeats=0,stride=1,rescue=false,festival=0;
function nextFloor(){return Math.min(total,stage+(blocked?0:stride))}
let audio,
  beat = 0,
  note = 0;
function unlock() {
  if (data.sound) {
    audio ??= new AudioContext();
    audio.resume();
  }
}
function tone(freq = 660, d = .2, amp = .07, delay = 0) {
  if (!audio || !data.sound) return;
  let t = audio.currentTime + delay;
  for (let [scale, k] of [[1, 1], [2.01, .22]]) {
    let o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = freq * scale;
    o.connect(g);
    g.connect(audio.destination);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(amp * k, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.start(t);
    o.stop(t + d + .02);
  }
}
function bells(...seq) {
  seq.forEach((n, i) => tone(n, .48, .063, i * .098));
}
function soundIcon() {
  $('#sound').innerHTML = '<svg viewBox="0 0 24 24"><path d="M2 8H7L14 2V22L7 16H2Z"/><path stroke="white" stroke-width="2" fill="none" d="' + (data.sound ? 'M16 8Q20 12 16 16M19 4Q26 12 19 20' : 'M16 9L23 16M16 16L23 9') + '"/></svg>';
}
$('#sound').onclick = () => {
  data.sound = !data.sound;
  unlock();
  soundIcon();
  tone();
  save();
};
soundIcon();
save();
const footprints = Array.from({
  length: 14
}, () => {
  let o = ball(lobby, 0x94b6e1, 0, .018, 0, .092, .022, .137);
  o.visible = false;
  return o;
});
let trail = 0,
  lastFoot = -1,
  jiggle = 0,
  cheer = -5,
  shower = false;
// Each fresh landing is counted once. A missed item keeps its layer active.
let blocked = false,
  items = 0,
  needed = 0,
  rare = 0,
  task = false;
const rarities = ['Common', 'Rare', 'Epic', 'Legend', 'Secret'];
let W,
  H,
  vw,
  vh,
  ratio,
  elapsed = 0,
  state = 'home',
  paused = false,
  who,
  goal,
  press,
  level,
  theme,
  stage,
  total,
  spin,
  omega,
  y,
  vel,
  air,
  streak,
  record,
  gain,
  charge,
  holding,
  remaining,
  objective,
  finishTime,
  toast = 0,
  launchAt,
  high,
  comboFlight,
  clock,
  landed,
  grace,
  slip,
  autoAim,
  pending,
  skyY,
  wait,
  mechanic,
  ride,
  attempts = 0;
const step = 2.02,
  R = 3.56,
  angle = .302,
  rotor = group(climb),
  topper = group(rotor),
  trunk = group(rotor),
  pads = [],
  keys = {},
  bits = [];
function resize() {
  W = main.clientWidth;
  H = main.clientHeight;
  ratio = Math.min(devicePixelRatio, data.low?1.15:2);
  renderer.setPixelRatio(ratio);
  renderer.setSize(W, H, false);
  fx.width = W * ratio;
  fx.height = H * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  vw = 11;
  vh = vw * H / W;
}
new ResizeObserver(resize).observe(main);
resize();
function camera(cy, width = vw, ax = angle) {
  let h = width * H / W;
  cam.left = -width / 2;
  cam.right = width / 2;
  cam.top = h / 2;
  cam.bottom = -h / 2;
  cam.position.set(0, cy + sin(ax) * 40, cos(ax) * 40);
  cam.rotation.x = -ax;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
function project(o, d = 0) {
  let v = o.getWorldPosition(new V());
  v.y += d;
  v.project(cam);
  return [(1 + v.x) * W / 2, (1 - v.y) * H / 2];
}
function burst(x, y, n = 16, color = '#ffe05a') {
  for (let i = 0; i < n; i++) {
    let a = Math.random() * tau,
      s = .15 + Math.random() * .65;
    bits.push({
      x,
      y,
      vx: cos(a) * s * W,
      vy: (sin(a) * s - .26) * W,
      life: .46 + Math.random() * .51,
      c: i % 3 ? color : '#fffef2',
      r: W * (.004 + Math.random() * .009)
    });
  }
}
function flash(str, d = .68) {
  $('#toast').textContent = str;
  toast = d;
  $('#toast').hidden = false;
}
function modal(title, sub, actions, book = false) {
  paused = true;
  press = null;
  holding = false;
  $('.rarity')?.remove();
  $('#modal').hidden = false;
  $('.card h1').textContent = title;
  $('.card p').textContent = sub;
  $('#trees').innerHTML = '';
  $('#opts').replaceChildren();
  if (book) {
    let stats = document.createElement('p');
    stats.style.cssText = 'font-size:3.1cqw;margin:2cqw 0 0';
    stats.textContent = rarities.map((r, i) => r + ' ' + data.rarity[i]).join(' · ');
    $('#trees').after(stats);
    stats.className = 'rarity';
  } else $('.rarity')?.remove();
  if (book) themes.forEach((s, i) => {
    let n = data.trees[i],
      color = n ? '#' + colors[i].toString(16).padStart(6, '0') : '#556789';
    $('#trees').innerHTML += '<div><svg viewBox="0 0 60 64"><path fill="#8b4a44" d="M26 43H34V62H26Z"/><path fill="' + color + '" d="M30 4 47 26H41L53 42H45L58 55H2L15 42H7L19 26H13Z"/><path fill="#fffaf5" d="M20 16L30 4L40 16L33 13L30 17L26 14ZM9 42Q28 48 51 42L45 39Q29 45 15 39"/><g fill="' + (n ? '#ffcf35' : '#8891a8') + '"><path d="M30 0 33 5 39 6 34 10 35 16 30 13 25 16 26 10 21 6 27 5Z"/><circle cx="24" cy="25" r="3"/><circle cx="38" cy="33" r="3"/><circle cx="20" cy="49" r="3"/></g></svg>' + s + '<br><small>' + (n ? '× ' + n : 'Locked') + '</small></div>';
  });
  for (let [label, action] of actions) {
    let b = document.createElement('button');
    b.className = label === '⌂' ? 'small' : 'major';
    b.textContent = label;
    b.onclick = () => {
      paused = false;
      $('#modal').hidden = true;
      tone(587);
      action();
    };
    $('#opts').appendChild(b);
  }
}
function choose(i) {
  data.pet = i;
  who = friends[i];
  jiggle = .39;
  goal = null;
  save();
  $('#hint').textContent = pals[i] + ' · '+perks[i];
  bells(660, 880);
  burst(...project(who.root, 1), 12);
}
function home() {
  for (let a of friends) a.body.rotation.y = 0;
  state = 'home'; $('main').style.background='';
  goal = null;
  jiggle = 0;
  for (let f of footprints) f.visible = false;
  press = null;
  paused = false;
  lobby.visible = true;
  climb.visible = false;
  $('#home').hidden = false;
  $('#hud').hidden = true;
  $('#modal').hidden = true;
  $('#hint').textContent = 'Tap a pal · Drag to roam';
  $('#toast').hidden = true;
  who = friends[data.pet];
  friends.forEach((a, i) => {
    a.root.visible = a.shadow.visible = true;
    a.root.position.set([0, -2.34, 2.34][i], 0, i ? 3.96 : 4.68);
    a.root.scale.setScalar(i ? .88 : 1);
    a.root.rotation.set(0, 0, 0);
  });
  bits.length = 0;
  save();
}
$('#book').onclick = () => modal('My trees', data.trees.filter(Boolean).length + ' / 5 collected · Best combo ' + data.best, [['Close', () => {}],['Style',closet],[data.low?'FX Low':'FX Full',()=>{data.low=!data.low;save();resize();$('#book').click()}]], true);
$('#back').onclick = () => modal('Paused', 'Level ' + level, [['⌂', home], ['Resume', () => {}]]);
$('#play').onclick = () => {
  attempts = 0;
  start();
};
function pose(a, speed = 0, rise = 0, squash = 0) {
  let t = elapsed * 12,
    walk = sin(t) * speed,
    breath = .018 * sin(elapsed * 3 + a.type);
  let lift = Math.max(0, rise),
    fall = Math.max(0, -rise);
  a.tail.rotation.z = -.29 + lift * .82 - fall * .64 + .14 * sin(10 * elapsed);
  a.body.rotation.x = -.22 * lift + .17 * fall + .24 * squash;
  a.body.scale.set(1 + squash * .6, 1 - squash + breath + lift * .13 - fall * .036, 1 + squash * .6);
  a.body.position.y = Math.abs(walk) * .113;
  for (let i = 0; i < 2; i++) {
    let s = i ? 1 : -1;
    a.feet[i].position.y = .139 + lift * (.14 + s * .081);
    a.feet[i].position.z = .18 + .19 * fall - .18 * lift + s * walk * .22;
    a.feet[i].rotation.x = walk * s * .64 + rise * .36;
    a.arms[i].rotation.z = s * (.35 + lift * .54 + fall * 1.53 + Math.abs(rise) * .22 * sin(elapsed * 21) + .084 * sin(t / 3));
    a.arms[i].rotation.x = -walk * s * .78;
  }
}
function stroll(dt) {
  let ax = clamp(.42 + (H / W - 1.47) * .22, .41, .59),
    cy = (.263 * vh - 4.68 * sin(ax)) / cos(ax);
  camera(cy, 11, ax);
  let s = clamp((vh - 15.8) / 8, 0, 1);
  lobby.scale.y = .776 + s * .455;
  for (let a of friends) {
    let p = a.root.position,
      speed = 0;
    if (a === who) {
      let dx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0),
        dz = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
      if (dx || dz) goal = null;else if (goal) {
        dx = goal.x - p.x;
        dz = goal.z - p.z;
        if (Math.hypot(dx, dz) < .08) goal = null;
      }
      let len = Math.hypot(dx, dz);
      if (len > .06) {
        speed = 1;
        let k = Math.min(dt * 5.7 / len, 1);
        p.x = clamp(p.x + k * dx, -4.4, 4.4);
        p.z = clamp(p.z + k * dz, 2.48, 5.32 + s * .45);
        for (let b of friends) {
          if (a === b) continue;
          let bx = b.root.position.x,
            bz = b.root.position.z,
            dist = Math.hypot(p.x - bx, p.z - bz);
          if (dist < 1.23 && dist > .001) {
            b.root.position.x = clamp(bx - (p.x - bx) * (1.23 - dist) / dist, -4.38, 4.38);
            b.root.position.z = clamp(bz - (p.z - bz) * (1.23 - dist) / dist, 2.65, 5.15);
          }
        }
        a.root.rotation.y += wrap(Math.atan2(dx, dz) - a.root.rotation.y) * Math.min(1, dt * 15);
      } else a.root.rotation.y *= Math.exp(-dt * 6);
      arrow.visible = true;
      arrow.position.set(p.x, 2.98 + sin(elapsed * 4) * .06, p.z);
      arrow.rotation.y = sin(elapsed * 1.8) * .5;
    } else a.root.rotation.y = -p.x * .093 + .12 * sin(elapsed * 1.6 + a.type);
    if (speed && elapsed - lastFoot > .105) {
      let f = footprints[trail++ % footprints.length];
      f.visible = true;
      f.position.set(p.x + (trail % 2 ? .16 : -.16), .035, p.z);
      f.rotation.y = a.root.rotation.y;
      lastFoot = f.userData.t = elapsed;
      if (Math.abs(p.x) > 3.1 && p.z < 3.26 && elapsed - cheer > 2) {
        cheer = elapsed;
        jiggle = .53;
        bells(523, 659, 784, 1047);
        burst(...project(a.root, 1), 29, ['#ff4242', '#55ffb9', '#ff9738'][a.type]);
      }
    }
    p.y = 0;
    if (a === who && jiggle > 0) {
      jiggle -= dt;
      p.y = Math.max(0, sin(PI * jiggle / (elapsed - cheer < .53 ? .53 : .39)) * .51);
    }
    a.shadow.position.set(p.x, .04, p.z);
    pose(a, speed, p.y * 1.7);
  }
  for (let f of footprints) if (f.visible && elapsed - f.userData.t > 1.45) f.visible = false;
}
// Build in local coordinates with +Z facing the camera.
function branch(pad, kind, w, i) {
  let g = group(pad, 0, 0, R);
  let c = kind === 'ice' ? 0x65d4ff : kind === 'crack' ? 0xb5673d : kind === 'slide' ? 0xff4473 : kind === 'move' ? 0x7760e0 : kind === 'boost' ? red : colors[theme];
  box(g, 0x85432e, 0, -.38, -.92, .53, .41, 2.25);
  box(g, c, 0, -.246, 0, w, .39, 1.19);
  for (let s of [-1, 1]) {
    ball(g, c, s * w / 2, -.24, 0, .23, .195, .59);
    ball(g, kind === 'ice' ? 0xb6edff : white, s * w / 2, -.06, 0, .22, .107, .59);
  }
  box(g, kind === 'ice' ? 0xa4efff : white, 0, -.066, 0, w, .15, 1.23);
  if (kind === 'crack') for (let s of [-1, 1]) box(g, 0x603234, .18 * s, -.19, .61, .07, .44, .04).rotation.z = s * .65;
  if (kind === 'slide' || kind === 'train') {
    for (let j = -10; j <= 10; j++) {
      let a = j * .093;
      let piece = box(g, kind === 'slide' ? j % 2 ? red : white : 0x593548, sin(a) * R, -.56, (cos(a) - 1) * R, .37, .15, .3);
      piece.rotation.y = a;
    }
  }
  if (kind === 'train') {
    box(g, red, 0, -.31, 0, w, .46, 1.27);
    for (let s of [-1, 1]) {
      ball(g, dark, s * .34 * w, -.58, .46, .235);
      ball(g, gold, s * .34 * w, -.58, .643, .112);
    }
    box(g, red, -w * .42, .24, -.3, .42, .53, .51);
    box(g, dark, -w * .42, .54, -.3, .56, .125, .59);
  }
  if (kind === 'gift') gift(g, 0, -1.04, .44, 1.02, red, gold);
  if (kind === 'slide') for (let j = -3; j <= 3; j++) box(g, white, j * w / 8, -.23, .604, .124, .384, .05).rotation.z = -.35;
  if (kind === 'ball') {
    cyl(g, 0xffb82b, 0, -.53, 0, .075, .075, .54);
    ball(g, red, 0, -.93, 0, .469);
    cyl(g, gold, 0, -.93, 0, .486, .486, .129);
  }
  if (kind === 'boost') for (let j = -1; j <= 1; j++) cyl(g, gold, 0, -.535 + .121 * j, 0, .45, .45, .065);
  for (let s of [-1, 1]) box(g, 0xffb92a, s * w * .22, -.25, .613, .085, .32, .048);
  star(g, 0, -.21, .66, .184, '#ffdd43');
  return bake(g);
}
const summit = star(climb, 0, 0, 0, .755, '#ffde44'),
  garlands = group(rotor);
function build() {
  for (let row of pads) for (let a of row) {
    clear(a.p);
    rotor.remove(a.p);
  }
  clear(garlands);
  bits.length = 0;
  clear(trunk);
  clear(topper);
  pads.length = 0;
  rotor.rotation.y = 0;
  let last = 0;
  seed = level * 49313 + 84 + (level > 5 ? data.seed : 0) >>> 0;
  shower = level >= 6 && seed % 137 < 41;
  rare = level <= 5 ? 0 : [.5, .78, .93, .99].filter(k => k < (Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296).length;
  cyl(trunk, 0x6a4033, 0, total, 0, .69, 1.32, total * 2 + 3);
  for (let i = 0; i <= total; i++) {
    let r = 2.82 - i / total * .79;
    tier(trunk, i * step - .74, r, 3.67, i, theme, i % 2 === 0);
    let delta = (rnd() < .5 ? 1 : -1) * (.91 + rnd() * .91 + Math.min(level, 21) * .021);
    if (level <= 2) delta = [0, 0, .88, -1.17, 1.41, 1.02, -1.38, -1.04, 1.5][i];
    if (i === 1) delta = level === 1 ? 0 : .72;
    let base = last + (i ? delta : 0);
    if (direct) {
      base = i < 2 || i === total ? 0 : (last > 0 ? -1 : 1) * (.42 + .5 * rnd());
      if (i > 3 && rnd() < .28) base = last * .32;
    }
    last = base;
    let k = 'plain';
    if (i > 1 && i < total) {
      if (level === 2 && i === 3) k = 'boost';
      if (level === 3 && i === 3) k = 'gift';
      if (level === 4) k = i === 3 ? 'ice' : i === 5 ? 'move' : k;
      if (level === 5 && i === 4) k = 'ball';
      if (level >= 6) k = ['plain', 'move', 'ice', 'crack', 'boost', 'plain'][Math.floor(rnd() * 6)];
      if (level >= 6 && i === 3) k = ['train', 'slide', 'ball', 'gift'][(level - 6) % 4];
    }
    if (i > 1 && i < total && k === 'plain') {
      if (i % 4 === 0) k = 'move';else if (i % 3 === 0 && level >= 2) k = 'crack';else if (level >= 3) k = 'ice';
    }
    let n = i && i < total && (i % 3 === 0 || task && i % 2 === 0) ? 2 : 1;
    if (direct) n = i > 1 && i < total && i % 3 === 0 ? 2 : 1;
    let width = i === 0 ? 3.15 : i === total ? 1.78 : Math.max(1.16, 2.04 - level * .11 + rnd() * .22) + Math.min(.65, attempts * .13);
    let row = [];
    pads.push(row);
    let target = task && i > 0 && i < total && i % 2 === 0;
    if (target) needed++;
    for (let j = 0; j < n; j++) {
      let a = direct ? j ? base > 0 ? -.87 : .87 : base : base + j * tau / n,
        p = group(rotor, 0, i * step),
        kind = j ? 'crack' : k,
        g = branch(p, kind, direct && j ? 1.25 : width, i);
      let shiny = group(p, 0, .56, R);
      if (i > 0 && i < total && (!task || target && j === 0)) {
        if (objective === 'Lights') {
          ball(shiny, '#ffdf56', 0, 0, 0, .198);
          cyl(shiny, 0x614051, 0, -.158, 0, .095, .072, .105);
        } else if (objective === 'Gifts') {
          gift(shiny, 0, -.24, 0, .366);
        } else star(shiny, 0, 0, 0, .232, '#ffdf36');
      }
      if (i === 0) gift(shiny, 0, -.68, -.64, .7);
      let pad = {
        target,
        chosen: j === 0,
        p,
        g,
        a,
        angle: a,
        kind,
        shiny,
        w: direct && j ? 1.25 : width,
        hit: -10,
        broken: false
      };
      row.push(pad);
      p.rotation.y = a;
    }
  }
  bake(trunk);
  tier(topper, total * step + .42, 1.67, 2.42, 1, theme, true);
  summit.position.y = total * step + 3.38;
  summit.material = material(['#ffde44', '#7de6ff', '#eaa4ff', '#ff952a', '#fff9ef'][rare]);
  bake(topper);
  for (let i = 0; i <= total; i++) {
    let g = group(garlands, 0, i * step - .39, 0),
      r = 2.87 - i / total * .79;
    for (let j = 0; j < 40; j++) {
      let a = tau * j / 40;
      ball(g, ['#ffea69', '#fffbe5', '#ff785a', '#5bfbe5'][j % 4], sin(a) * r, .22 * sin(4 * a), cos(a) * r, j % 2 ? .066 : .098);
    }
    bake(g);
    g.visible = false;
  }
}
const direct = false;
let lean = 0,
  launchQuality = 0,
  flap = -10,
  twist = false;
function start() {
  launchQuality = 0;
  flap = -10;
  twist = false;
  state = 'jump';
  paused = false;
  $('#modal').hidden = true;
  $('#home').hidden = true;
  $('#hud').hidden = false;
  $('#toast').hidden = true;
  $('#meter').hidden = true;
  lobby.visible = false;
  arrow.visible = false;
  climb.visible = true;
  for (let a of friends) {
    a.root.visible = a === who;
    a.shadow.visible = false;
  }
  who.root.scale.setScalar(.73);
  who.root.rotation.set(0, 0, 0);
  who.body.rotation.y = 0;
  level = data.level;
  theme = level <= 5 ? [0, 0, 2, 1, 4][level - 1] : level === 6 ? 3 : (level * 7 + Math.floor(level / 5)) % 5;
  $('main').style.background=['','linear-gradient(#0b214c,#125d99 28%,#50decf 51%,#e4faff 72%)','linear-gradient(#412265,#ac4088 28%,#ffa2ac 51%,#fff4cf 72%)','linear-gradient(#171040,#433089 27%,#7fb8fb 48%,#ffe3a6 72%)','linear-gradient(#261443,#8d385e 30%,#ffa05b 49%,#fff5aa 72%)'][theme];
  total = level <= 5 ? [7, 8, 9, 10, 11][level - 1] : 10 + Math.floor(5 * (.5 + .49 * sin(level * 9.87)));
  objective = level === 5 || level === 2 ? 'Lights' : level < 7 ? 'Climb' : ['Climb', 'Lights', 'Stars', 'Gifts', 'Sprint', 'Climb'][level % 6];
  task = ['Lights', 'Gifts', 'Stars'].includes(objective);
  needed = items = 0;
  blocked = false;
  stage = high = spin = omega = y = vel = streak = gain = record = clock = slip = 0;
  charge = 0;
  holding = false;
  autoAim = false;
  ride = 0;
  press = null;
  skyY = 0;
  comboFlight = 0; repeats=0;stride=1;rescue=false;festival=0;
  air = data.pet===1?2:1;
  remaining = total * 3.8 + 4;
  wait = .34;
  launchAt = 0;
  landed = null;
  mechanic = '';
  toast = 0;
  grace = 2;
  pending = 0;
  build();
  who.root.position.set(0, .65, R + 2.1);
  camera(2.9);
  updateHUD();
  flash(shower?'Double stars!':pals[data.pet]+' · '+perks[data.pet],1.34);
  bells(392, 523);
}
function updateHUD() {
  let t = objective === 'Sprint' ? Math.ceil(remaining) + 's' : objective === 'Climb' ? stage + ' / ' + total : objective + ' ' + items + '/' + needed;
  $('#status').hidden = state === 'win';
  $('#back').hidden = state === 'win';
  $('#status').innerHTML = '<b>Lv. ' + level + '</b> ' + t + (state==='jump'?' · ↑'+air+' · ×'+streak+(rescue?' ♥':''):'');
  $('#tip').textContent = state === 'charge' ? 'Hold · Release on gold' : state === 'win' ? 'Tree lit!' : blocked ? 'Reach the ' + {
    Lights: 'bulb',
    Stars: 'star',
    Gifts: 'gift'
  }[objective] : mechanic === 'ball' ? 'Tap to swing up' : mechanic === 'slide' ? 'Candy ride!' : level === 1 && stage < 2 ? direct ? 'Drag your pet' : 'Swipe to turn the tree' : air ? 'Swipe · Tap for air' : 'Swipe to catch';
  if(state==='jump'&&repeats>=2&&!blocked&&stage<total){
    const d=wrap(pads[nextFloor()][0].angle+spin);
    $('#tip').textContent=launchQuality<0?'Land in the center':d>0?'← Swipe left':'Swipe right →';
  }
  $('#meter').hidden = state !== 'charge';
}
function fail() {
  attempts++;
  bells(392, 294, 196);
  modal('Try again', 'Level ' + level + ' · Reached ' + high + ' / ' + total, [['⌂', home], ['Retry', start]]);
}
function win() {
  state = 'win';
  finishTime = 0;
  holding = false;
  data.stars += gain + 5;
  data.trees[theme]++;
  data.rarity[rare]++;
  data.level++;
  data.best = Math.max(data.best, record);
  save();
  updateHUD();
  bells(523, 659, 784, 1047, 1318, 1568);
  burst(W * .5, H * .32, 42);
  $('#toast').hidden = true;
  toast = 0;
}
function chargeEnd() {
  if (!holding) return;
  holding = false;
  if (charge >= .56 && charge <= .86) win();else {
    flash('Once more!', .52);
    tone(262);
    charge = 0;
  }
}
function bounce() {
  landed = null;
  vel = launchQuality === 1 ? 7.48 : launchQuality === -1 ? 6.33 : 6.76;
  twist = false;
  launchAt = y;
  if (mechanic === 'gift' || mechanic === 'boost' || comboFlight) {
    stride=(!blocked&&stage+2<=total&&!pads[stage+1].some(p=>p.target))?2:1;
    vel = stride===2?Math.sqrt(18.7*(2*step+.98)):8.68;
    twist = true;
    comboFlight = Math.max(comboFlight, 1);
    burst(...project(who.root), 22, '#ff7992');
    bells(587, 784, 1047);
  }
  mechanic = '';
  wait = 0;
}
// Resolve collisions only on descent. Repeated bounces do not award extra stars.
function touchPad(p, i) {
  let diff = Math.abs(wrap(p.angle + spin)),
    q = diff / Math.atan((p.w * .5 + .21) / R),
    fresh = i > high;
  blocked = fresh && p.target && !p.chosen;
  if (fresh && p.target && p.chosen) items++;
  repeats=stage===i?repeats+1:0;stage = i;stride=1;
  y = i * step;
  vel = 0;
  launchQuality = q < (data.pet===2?.36:.245) ? 1 : q > .79 ? -1 : 0;
  twist = false;
  who.body.rotation.y = 0;
  wait = .146;
  landed = p;
  p.hit = clock;
  mechanic = p.kind;
  if (blocked) {
    streak = 0;
    mechanic = '';
    flash('Find the item!');
    tone(330);
  } else if (fresh) {
    if (objective === 'Lights' && p.target) garlands.children[i].visible = true;
    let perfect = q < (data.pet===2?.36:.245),
      edge = q > .79;
    high = i;
    if (direct && !p.chosen) gain += 4;
    gain += (perfect ? 2 : 1) * (shower ? 2 : 1);
    streak = perfect ? streak + 1 : 0;
    record = Math.max(record, streak);
    if(streak===3)rescue=true;
    if(i>=Math.ceil(total*.45)&&!festival){
      festival=i+3;
      burst(...project(who.root),32,['#ffde75','#95faff','#ffa8e2','#baff74','#ffca33'][theme]);
    }
    if(i<festival){
      if(theme===0)gain+=2;
      if(theme===1)air=data.pet===1?2:1;
      if(theme===2&&perfect)gain+=5;
      if(theme===3)comboFlight=1;
      if(theme===4)rescue=true;
    }
    if (streak === 3 || i % 3 === 0) air = data.pet===1?2:1;
    let label = direct && !p.chosen ? "+4 stars" : perfect ? streak > 1 ? 'Perfect ×' + streak : 'Perfect!' : edge ? 'Short hop!' : '';
    if (['gift', 'train', 'slide', 'ball', 'boost', 'ice', 'crack', 'move'].includes(mechanic)) label = {
      gift: 'Surprise!',
      train: 'All aboard!',
      slide: 'Candy ride!',
      ball: 'Swing!',
      boost: 'Boing!',
      ice: 'Slippery!',
      crack: 'Crackle!',
      move: 'Moving!'
    }[p.kind];
    if (streak === 5 || streak === 8) {
      comboFlight = streak === 8 ? 3 : 1;
      label = 'Super hop!';
    }
    if(i===festival-3)label=['Star rain +2','Air refill!','Perfect +5','Rocket hops!','Star shield!'][theme];
    else if(streak===3)label='Rescue ready!';
    if (label) flash(label);
    for (let a of pads[i]) a.shiny.visible = false;
    burst(...project(who.root), perfect ? 24 : 10, perfect ? '#ffe35c' : '#95f7ff');
    tone([523, 587, 659, 784, 880, 988, 1047, 1175][(i - 1) % 8], .36);
  } else {
    streak = 0;
    tone(392);
  }
  if (i === total) {
    state = 'charge';
    mechanic = '';
    wait = 0;
    holding = false;
    charge = 0;
    $('#meter i').style.left = '0%';
    flash('Reach the star!', .7);
    bells(784, 988, 1175);
  } else if (mechanic === 'ball') {
    ride = 0;
    wait = 3;
  } else if (mechanic === 'slide') {
    ride = 0;
    wait = 1.28;
  } else if (mechanic === 'train') {
    ride = 0;
    wait = .81;
  } else if (mechanic === 'ice') slip = (wrap(spin + p.angle) < 0 ? 1 : -1) * (data.pet===0?.22:.76);
  updateHUD();
}
function tap() {
  if (state !== 'jump' || paused) return;
  if (mechanic === 'ball' && wait > 0) {
    who.root.position.x = 0;
    comboFlight = 1;
    bounce();
    updateHUD();
    return;
  }
  if (wait > 0 || !air) return;
  air--;
  vel = Math.max(vel,clamp(vel + 3.7, 5.1, 7.85));
  flap = clock;
  burst(...project(who.root), 17, '#98ebff');
  tone(987);
  updateHUD();
}
function align(i, dt) {
  let a = pads[i][0].angle;
  spin += wrap(-a - spin) * (1 - Math.exp(-dt * 10));
}
function jump(dt) {
  clock += dt;
  if (state === 'win') {
    finishTime += dt;
    let f = clamp(finishTime * 1.5, 0, 1),
      s = Math.min(1, finishTime * .61);
    s = s * s * (3 - 2 * s);
    spin += dt * 2;
    rotor.rotation.y = spin;
    garlands.children.forEach((g, i) => g.visible = finishTime > i / total * 1.56);
    who.root.position.set(0, total * step + sin(f * PI) * 1.95 + f * 3.17 + .65 * (1 - f), (R + 2.1) * (1 - f) + 1.86 * f);
    who.root.rotation.y = f * tau;
    camera(total * step + 2.8 - s * (total * step * .5 + .71) + (vh - 15.7) * .21 * (1 - s), vw + (Math.max(vw, (total * step + 8.2) * W / H) - vw) * s);
    if (Math.floor(finishTime * 5) !== Math.floor((finishTime - dt) * 5)) burst(W * (.13 + Math.random() * .74), H * (.19 + Math.random() * .49), 14, ['#ffe043', '#ff537e', '#67fff6'][Math.floor(Math.random() * 3)]);
    if (finishTime > 2.48) {
      attempts = 0;
      modal('Tree lit!', rarities[rare] + ' ' + themes[theme] + ' · +' + (gain + 5) + ' stars · Best ×' + record, [['⌂', home], ['Next', start]]);
    }
    return;
  }
  if (state === 'charge') {
    skyY += (total * step - skyY) * (1 - Math.exp(-dt * 6));
    camera(skyY + 2.84 + (vh - 15.7) * .21);
    if (holding) {
      charge = 1 - Math.abs((clock - pending) % 2 - 1);
      $('#meter i').style.left = charge * 97 + '%';
    }
    pose(who, 0, 0, charge * .22);
    align(total, dt);
    rotor.rotation.y = direct ? 0 : spin;
    if (direct) who.root.position.x = -spin * R;
    return;
  }
  if (objective === 'Sprint') {
    remaining -= dt;
    if (remaining <= 0) {
      fail();
      return;
    }
    updateHUD();
  }
  let dx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0);
  if (dx) spin += dx * dt * (direct ? -2.1 : 2.41);
  if (!press) {
    spin += (omega + slip) * dt;
    omega *= Math.exp(-dt * 19);
    slip *= Math.exp(-dt * 3);
  }
  for (let [i, row] of pads.entries()) for (let p of row) {
    p.p.visible = Math.abs(i-stage)<=6 && (direct || Math.cos(p.angle + spin) > -.66);
    let m = {
      move: .53,
      train: .78,
      ball: .31
    }[p.kind] || 0;
    p.angle = p.a + sin(clock * (2.08 + Math.min(level, 15) * .051) + i) * m;
    if (direct) {
      p.angle = clamp(p.a + sin(clock * (2.15 + Math.min(level, 12) * .092) + i) * m * .58, -1.04, 1.04);
      p.p.rotation.y = 0;
      p.p.position.x = p.angle * R;
    } else p.p.rotation.y = p.angle;
    if (i > 1 && i < total && i % 3 === 2) {
      p.full ??= p.w;
      let factor = .79 + .21 * cos(clock * 3.4 + i);
      p.g.scale.x = factor;
      p.w = p.full * factor;
    }
    p.shiny.rotation.y = sin(clock * 3) * .52;
    p.shiny.position.y = .56 + .09 * sin(clock * 3 + i);
    let age = clock - p.hit;
    p.g.position.y = -(age < .24 ? .17 * sin(age * PI / .24) : 0);
    if (p.kind === 'crack' && age > .24 && age < 1.87) {
      p.g.visible = false;
      p.broken = true;
    } else {
      p.g.visible = true;
      p.broken = false;
    }
  }
  if (wait > 0) {
    wait -= dt;
    ride += dt;
    if (mechanic === 'slide' || mechanic === 'train') {
      let duration = mechanic === 'train' ? .81 : 1.28;
      let u = clamp(ride / duration, 0, 1);
      spin = -landed.angle + sin(u * tau) * .69;
      who.root.position.x = sin(spin + landed.angle) * R;
      y = stage * step + sin(u * PI) * .18;
      if (u >= 1) comboFlight = 1;
      if (Math.floor(ride * 8) !== Math.floor((ride - dt) * 8)) {
        tone(520 + ride * 290, .16);
        burst(...project(who.root), 5);
      }
    }
    if (mechanic === 'ball') {
      spin = -landed.angle + .34 * sin(ride * 4);
      who.root.position.x = sin(ride * 4) * 1.08;
      if (wait <= 0) comboFlight = 1;
    }
    if (wait <= 0) {
      if (!direct) who.root.position.x = 0;
      who.root.position.z = R + 2.1;
      bounce();
      updateHUD();
    }
  } else {
    let old = y;
    const gravity = vel > 0 ? 9.35 : data.pet===0?10.55:12.7;
    y += vel * dt - .5 * gravity * dt * dt;
    vel -= gravity * dt;
    if (vel < 0) {
      for (let i = nextFloor(); i >= 0; i--) {
        if (old + 1e-6 < i * step || y > i * step) continue;
        let hit = pads[i].find(p => !p.broken && Math.abs(wrap(p.angle + spin)) <= Math.atan((p.w * .5 + .21) / R));
        if (hit) {
          if (comboFlight > 0) comboFlight--;
          touchPad(hit, i);
          break;
        }
      }
      if (y < Math.max(-1.82, (high - 2) * step - 1.38)) {
        if(rescue){
          rescue=false;streak=0;stride=1;comboFlight=0;stage=high;blocked=false;
          spin=-pads[stage][0].angle;slip=omega=0;y=stage*step;wait=.32;mechanic='';vel=0;launchQuality=0;
          flash('Saved!');updateHUD();return;
        }
        fail();
        return;
      }
    }
  }
  rotor.rotation.y = direct ? 0 : spin;
  if (direct) {
    spin = clamp(spin, -1.26, 1.26);
    const tx = -spin * R;
    lean += (clamp((tx - who.root.position.x) * .66, -.29, .29) - lean) * Math.min(1, dt * 14);
    who.root.position.x = tx;
  }
  who.root.position.y = y + 2.1 * Math.tan(angle);
  let r = clamp(vel / 5, -1, 1);
  pose(who, 0, r, wait > 0 && wait < .146 ? .32 * sin(wait / .146 * PI) : 0);
  const beat = Math.max(0, 1 - (clock - flap) / .34);
  who.body.rotation.y = twist ? tau * clamp((8.68 - vel) / 13, 0, 1) : 0;
  who.body.rotation.x += .19 * sin(beat * PI);
  for (let j = 0; j < 2; j++) {
    who.arms[j].rotation.z += (j ? 1 : -1) * (.76 * sin(beat * tau) + .53 * Math.exp(-vel * vel * .68));
    who.feet[j].position.z += .16 * Math.exp(-vel * vel * .25);
  }
  who.root.rotation.z = direct ? -lean : clamp(-omega * .037, -.2, .2);
  skyY += (Math.max(stage * step, y - .89) - skyY) * (1 - Math.exp(-dt * 6));
  camera(skyY + 2.84 + (vh - 15.7) * .21);
}
function pointer(e) {
  let r = main.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
}
function walk(x, y) {
  let a = -cam.rotation.x;
  let cy = cam.position.y - 40 * sin(a);
  goal = {
    x: clamp((x / W - .5) * vw, -4.4, 4.4),
    z: clamp(((y / H - .5) * vh - cy * cos(a)) / sin(a), 2.5, 5.3)
  };
}
document.addEventListener('pointerdown', unlock, true);
canvas.onpointerdown = e => {
  if (paused || press || state === 'win') return;
  canvas.setPointerCapture(e.pointerId);
  let [x, y] = pointer(e);
  press = {
    id: e.pointerId,
    x,
    y,
    first: x,
    t: performance.now(),
    moved: false
  };
  if (state === 'home') {
    let a = friends.map(a => [a, project(a.root, 1.16)]).sort((a, b) => Math.hypot(a[1][0] - x, a[1][1] - y) - Math.hypot(b[1][0] - x, b[1][1] - y))[0];
    if (Math.hypot(a[1][0] - x, a[1][1] - y) < W * .112) {
      choose(a[0].type);
      press.offset = project(who.root, 0)[1] - y;
    } else walk(x, y);
  }
  if (state === 'charge') {
    holding = true;
    pending = clock;
    charge = 0;
  }
};
canvas.onpointermove = e => {
  if (!press || press.id !== e.pointerId || paused) return;
  let [x, y] = pointer(e),
    dt = performance.now() - press.t;
  if (Math.abs(x - press.first) > 6 || Math.abs(y - press.y) > 8) press.moved = true;
  if (state === 'home' && press.moved) walk(x, y + (press.offset || 0));
  if (state === 'jump') {
    let diff = (x - press.x) / W * (direct ? -11 / R : PI);
    spin += diff;
    if (direct) spin = clamp(spin, -1.26, 1.26);
    omega = direct ? 0 : clamp(240 * diff / Math.max(8, dt), -1.2, 1.2);
  }
  press.x = x;
  press.t = performance.now();
};
canvas.onpointerup = e => {
  if (!press || press.id !== e.pointerId) return;
  if (state === 'charge') chargeEnd();else if (!press.moved) tap();
  press = null;
};
canvas.onpointercancel = () => {
  press = null;
  holding = false;
};
window.onkeydown = e => {
  if (e.repeat || paused) return;
  if (document.activeElement?.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ') && document.activeElement.offsetWidth) return;
  keys[e.key] = true;
  unlock();
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (state === 'home') start();else if (state === 'charge') {
      pending = clock;
      holding = true;
    } else tap();
  }
  if (e.key === 'Escape' && state !== 'home' && state !== 'win') $('#back').click();
};
window.onkeyup = e => {
  keys[e.key] = false;
  if (e.key === ' ' || e.key === 'Enter') chargeEnd();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.onblur()});
window.onblur = () => {
  if(!paused&&(state==='charge'||state==='jump'))$('#back').click();
  for (let k in keys) keys[k] = false;
  press = null;
  holding = false;
};
const flakes = Array.from({
  length: 100
}, (_, i) => [Math.random(), Math.random(), Math.random(), Math.random()]);
function effects(dt) {
  ctx.clearRect(0, 0, W, H);
  for(let index=0;index<(data.low?38:100);index++){
    const [x,y,s,f]=flakes[index];
    if(state==='jump'&&festival&&stage<festival&&index%5===0){
      ctx.save();ctx.fillStyle=['#fff799','#91ffff','#ffb6dc','#83ffd9','#ffdb60'][theme];
      ctx.font='bold '+W*.036+'px Arial';ctx.fillText(['✦','❄','♥','✧','★'][theme],W*(index%2?.83+x*.15:x*.15),H*((y+elapsed*.26)%1));ctx.restore();continue
    }
    let xx = (x + .023 * sin(elapsed + f * 8)) * W,
      yy = (y + elapsed * (.017 + .026 * f)) % 1 * H;
    ctx.fillStyle = 'rgba(255,255,255,' + (.23 + .66 * s) + ')';
    ctx.beginPath();
    ctx.arc(xx, yy, (.001 + s * .0035) * W, 0, tau);
    ctx.fill();
  }
  if (state === 'home') {
    ctx.strokeStyle = '#101f46';
    ctx.lineWidth = W * .006;
    for (let side of [-1, 1]) {
      ctx.beginPath();
      for (let i = 0; i <= 65; i++) {
        let k = i / 65;
        ctx.lineTo(W * (.5 + side * .56 * k), H * (.119 - .15 * k * k));
      }
      ctx.stroke();
      for (let i = 1; i < 9; i++) {
        let k = i / 9,
          x = W * (.5 + side * .56 * k),
          y = H * (.119 - .15 * k * k) + W * .012;
        let c = ['#ffd329', '#ff5959', '#73fff6'][i % 3];
        ctx.fillStyle = c;
        ctx.shadowBlur = 13;
        ctx.shadowColor = c;
        ctx.beginPath();
        ctx.ellipse(x, y, W * .009, W * .015, k * side * .5, 0, tau);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
  }
  if (state === 'jump' && stage < total && mechanic !== 'ball' && mechanic !== 'train' && mechanic !== 'slide') {
    let row = pads[nextFloor()].filter(p => !p.broken && (!p.target || p.chosen)),
      p = row.sort((a, b) => Math.abs(wrap(a.angle + spin)) - Math.abs(wrap(b.angle + spin)))[0];
    if (p && !p.p.visible) {
      ctx.fillStyle = '#fff7ac';
      ctx.font = 'bold ' + W * .088 + 'px Arial';
      ctx.fillText(wrap(p.angle + spin) > 0 ? '←' : '→', W * (wrap(p.angle + spin) > 0 ? .1 : .81), H * .54);
    }
    if (p && p.p.visible) {
      let [x, y] = project(p.g, .31),
        r = W * .026;
      let [ax, ay] = project(who.root, .91);
      ctx.save();ctx.beginPath();ctx.ellipse(x,y+4,W*.075,W*.018,0,0,tau);
      ctx.strokeStyle=Math.abs(wrap(p.angle+spin))<Math.atan((p.w*.5+.21)/R)?'#65ffcb':'#fff3a9';
      ctx.lineWidth=3;ctx.stroke();ctx.restore();
      ctx.save();
      if (Math.abs(ax - x) < W * .092 && Math.abs(ay - y + 11) < W * .12) ctx.globalAlpha = 0;
      ctx.translate(x, y - 11 + sin(elapsed * 5) * 2);
      ctx.beginPath();
      ctx.moveTo(-r, -r * .8);
      ctx.lineTo(0, 0);
      ctx.lineTo(r, -r * .8);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = W * .022;
      ctx.strokeStyle = '#1b4266';
      ctx.stroke();
      ctx.lineWidth = W * .012;
      ctx.strokeStyle = Math.abs(wrap(p.angle + spin)) < (data.pet===2?.36:.245) * Math.atan((p.w * .5 + .21) / R) ? '#73ffd4' : '#fff8ba';
      ctx.stroke();
      ctx.restore();
    }
  }
  if (state === 'home' || state === 'win') {
    let [x, y] = state === 'home' ? project(crown) : project(summit);
    let rad = W * (.143 + .023 * sin(elapsed * 4)),
      g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, '#fffcd797');
    g.addColorStop(1, '#ffc94b00');
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  for (let i = bits.length - 1; i >= 0; i--) {
    let b = bits[i];
    b.life -= dt;
    if (b.life < 0) {
      bits.splice(i, 1);
      continue;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += dt * W * 1.43;
    ctx.fillStyle = b.c;
    ctx.globalAlpha = Math.min(1, b.life * 3);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(8 * b.life);
    ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2.34);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
let lastTime = performance.now();
function tick(t) {
  let dt = Math.min(.055, (t - lastTime) / 1000);
  lastTime = t;
  if (!paused) {
    elapsed += dt;
    if (state === 'home') stroll(dt);else jump(dt);
    if (toast > 0) {
      toast -= dt;
      if (toast <= 0) $('#toast').hidden = true;
    }
    beat -= dt;
    if (beat < 0) {
      beat = state==='home'?.39:state==='charge'?.27:clock<1?.36:Math.max(.275,.36-.01*streak-.004*Math.min(level,10));
      let n = [392, 0, 494, 587, 659, 587, 494, 0, 440, 523, 659, 784, 740, 587, 440, 0][note++ % 16];
      if (n) tone(n, .38, .014);
    }
    renderer.render(world, cam);
    effects(dt);
  }
  requestAnimationFrame(tick);
}
home();
requestAnimationFrame(tick);
