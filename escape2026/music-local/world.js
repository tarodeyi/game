import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js'
import {FontLoader} from 'three/examples/jsm/loaders/FontLoader.js'
import face from 'three/examples/fonts/helvetiker_bold.typeface.json'

export const renderer = new T.WebGLRenderer({canvas:document.querySelector('#scene'),antialias:true,alpha:true,powerPreference:'high-performance'})
renderer.autoClear=false
export const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,10,-10,.1,110)
const sky=new T.Scene(), skyline=new T.OrthographicCamera(-6,6,10,-10,.1,90)
skyline.position.z=30
const light=new T.DirectionalLight(0xffe1bf,2.15)
light.position.set(-5,9,6)
const edge=new T.DirectionalLight(0x9fbbff,2.25)
edge.position.set(2,4,-6)
scene.add(light,edge,new T.HemisphereLight(0xfff3ff,0xffb0ae,1.62))
const colors=new Map(),shapes=new Map()
export function material(color,flat=false){
  if(color?.isMaterial)return color
  let id=color+'-'+flat
  if(!colors.has(id))colors.set(id,flat?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,shininess:23,specular:0x191525}))
  return colors.get(id)
}
function geo(id,create){
  if(!shapes.has(id))shapes.set(id,create())
  return shapes.get(id)
}
export function group(parent,x=0,y=0,z=0){
  const o=new T.Group()
  o.position.set(x,y,z)
  parent.add(o)
  return o
}
function mesh(p,g,c,x,y,z){
  const o=new T.Mesh(g,material(c))
  o.position.set(x,y,z)
  p.add(o)
  return o
}
export function box(p,c,x,y,z,w,h,d,r=0){
  const g=r?geo([w,h,d,r].join(','),()=>new RoundedBoxGeometry(w,h,d,1,r)):geo('box',()=>new T.BoxGeometry())
  const o=mesh(p,g,c,x,y,z)
  if(!r)o.scale.set(w,h,d)
  return o
}
export function ball(p,c,x,y,z,w,h=w,d=w){
  const o=mesh(p,geo('sphere',()=>new T.SphereGeometry(1,12,9)),c,x,y,z)
  o.scale.set(w,h,d)
  return o
}
function disk(p,c,x,y,z,r,h,n=20){
  const o=mesh(p,geo('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,x,y,z)
  o.scale.set(r,h,r)
  return o
}
export function ring(p,c,x,y,z,r,t){
  const o=mesh(p,geo('r'+r+','+t,()=>new T.TorusGeometry(r,t,4,40)),c,x,y,z)
  o.rotation.x=Math.PI/2
  return o
}
function rod(p,c,a,b,r){
  const u=new T.Vector3(...a),v=new T.Vector3(...b)
  const m=u.clone().lerp(v,.5),o=disk(p,c,m.x,m.y,m.z,r,u.distanceTo(v),10)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
  return o
}
function texture(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  return map
}
function plane(p,map,x,y,z,w,h){
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
  const o=mesh(p,geo('plane',()=>new T.PlaneGeometry()),mat,x,y,z)
  o.scale.set(w,h,1)
  return o
}
const shade=texture(96,96,c=>{
  const a=c.createRadialGradient(48,48,0,48,48,48)
  a.addColorStop(0,'#241035ac');a.addColorStop(.55,'#27102f64');a.addColorStop(1,'#240a3000')
  c.fillStyle=a;c.fillRect(0,0,96,96)
})
export function shadow(p,x,z,w,d){
  const o=plane(p,shade,x,.045,z,w,d)
  o.rotation.x=-Math.PI/2
  return o
}
// Merge static pieces by material to keep the toy room inexpensive to draw.
const flatBatch=new T.MeshBasicMaterial({vertexColors:true}),solidBatch=new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x17132a})
export function bake(root){
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert(),batches=new Map(),remove=[]
  root.traverse(o=>{
    if(!o.isMesh||o.material.transparent||o.material.map)return
    const geometry=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
    const mat=o.material.isMeshBasicMaterial?flatBatch:solidBatch
    const rgb=new Float32Array(geometry.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3)o.material.color.toArray(rgb,i)
    geometry.setAttribute('color',new T.BufferAttribute(rgb,3))
    if(!batches.has(mat))batches.set(mat,[])
    batches.get(mat).push(geometry);remove.push(o)
  })
  remove.forEach(o=>o.removeFromParent())
  for(const [mat,list] of batches)mesh(root,mergeGeometries(list),mat,0,0,0)
}
const ivory=0xfff3d4,gold=0xffac26,red=0xe72145,ink=0x271635,teal=0x08bdb0
const lit=material(0xffed99,true),snow=material(0xfffaf5,true)
function symbol(p,c,x,y,z,s,heart=false){
  const id=heart?'heart':'star'
  const geometry=geo(id,()=>{
    const path=new T.Shape()
    if(heart){
      path.moveTo(0,-.94);path.bezierCurveTo(-2, .38,-.56,1.51,0,.54);path.bezierCurveTo(.56,1.51,2,.38,0,-.94)
    }else{
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,r=i%2?.52:1
        path[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))
      }
      path.closePath()
    }
    return new T.ExtrudeGeometry(path,{depth:.26,bevelSegments:3,bevelSize:.08,bevelThickness:.08})
  })
  const o=mesh(p,geometry,c,x,y,z)
  o.scale.setScalar(s)
  return o
}
let seed=261231
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
sky.background=texture(4,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [t,color] of [[0,'#10143e'],[.24,'#39308a'],[.45,'#b05db5'],[.58,'#ff9d92'],[1,'#221a55']])g.addColorStop(t,color)
  c.fillStyle=g;c.fillRect(0,0,w,h)
})
const city=group(sky)
for(let layer=0;layer<3;layer++){
  for(let x=-26;x<26;){
    const w=.55+rand()*1.38,h=5.8+rand()*3.7-layer*1.55+Math.min(2,Math.abs(x)*.28),z=-10+layer*3
    const wall=material([0x6651a3,0x403b88,0x24245c][layer],true)
    box(city,wall,x,h/2-13,z,w,h+6,1)
    box(city,wall,x,h-9.9,z,w*.59,.33,.7)
    if(rand()<.32){
      box(city,wall,x,h-9.45,z,.056,1.2,.1)
      ball(city,material(0xff7388,true),x,h-8.85,z,.067)
    }
    for(let u=-w*.39;u<w*.41;u+=.235)for(let v=.2;v<h-.14;v+=.36){
      if(rand()<.49)mesh(city,geo('window',()=>new T.PlaneGeometry(.105,.17)),material([0xffc074,0xffe8ac,0xb2a5ff,0x757adb][Math.floor(rand()*4)],true),x+u,v-10,z+.51)
    }
    x+=w+.08
  }
}
bake(city)
const room=group(scene),decor=group(scene)
const plank=[0xbc5f43,0xcc7350,0xd67e53,0xc96948,0xe58b59]
box(room,0x67314a,0,-.52,0,10.7,.9,13.65,.24)
box(room,gold,0,-.23,0,10.75,.12,13.7,.05)
for(let i=0;i<20;i++){
  const z=-6.4125+i*.675
  const cut=-3.6+rand()*7.2
  for(const [left,right] of [[-5.3,cut],[cut,5.3]])box(room,plank[i%5],(left+right)/2,-.083,z,right-left-.014,.16,.665,.018)
}
const carpet=texture(1024,1280,(c,w,h)=>{
  c.fillStyle='#922344';c.fillRect(0,0,w,h)
  for(const [inset,color,lw] of [[12,'#ffb260',7],[30,'#e3664b',4],[61,'#ffb260',3],[73,'#fc745c',2]]){
    c.strokeStyle=color;c.lineWidth=lw;c.strokeRect(inset,inset,w-2*inset,h-2*inset)
  }
  c.translate(w/2,h/2)
  for(let i=0;i<4;i++){
    const W=i%2?h:w,H=i%2?w:h
    for(let a=-W/2+48;a<W/2-34;a+=42){
      c.save();c.translate(a,-H/2+46);c.rotate(Math.PI/4);c.fillStyle='#ffad5e';c.fillRect(-7,-7,14,14);c.restore()
    }
    c.rotate(Math.PI/2)
  }
  c.strokeStyle='#c7404a';c.lineWidth=6
  for(const r of [210,228,360]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
  for(let i=0;i<16;i++){
    c.rotate(Math.PI/8);c.beginPath();c.moveTo(0,340);c.lineTo(-38,116);c.lineTo(0,70);c.lineTo(38,116);c.closePath();c.stroke()
  }
})
const rug=plane(room,carpet,0,.012,0,8.72,11.8)
rug.rotation.x=-Math.PI/2;rug.material.transparent=false;rug.material.depthWrite=true
for(let i=0;i<125;i++){
  const x=(rand()-.5)*10.1,z=(rand()-.5)*13
  if(Math.abs(x)<2&&Math.abs(z)<3)continue
  box(room,[gold,ivory,teal,0xff7191][i%4],x,.025,z,.065,.016,.13).rotation.y=rand()*6
}
for(const side of [-1,1]){
  const x=side*5.12
  box(decor,0x6a2c41,x,.35,0,.36,.72,13.5,.08)
  box(decor,0xffb54e,x,.76,0,.44,.11,13.55,.04)
  for(let j=0;j<7;j++){
    const z=-6.32+j*2.1
    box(decor,0x8c3d43,x,.73,z,.48,1.48,.52,.09)
    box(decor,gold,x,1.47,z,.57,.15,.57,.06)
    ball(decor,lit,x,1.69,z,.18)
  }
  for(let i=0;i<7;i++){
    const px=side*(4.07+i*.24)
    const curtain=ball(decor,i%2?0xad1236:0xd7253f,px,3.1,-6.36,.33,3.95,.39)
    curtain.rotation.z=side*(i*.016-.112)
  }
  box(decor,gold,side*4.85,2.35,-6.33,1.43,.24,.9,.11)
  for(let i=0;i<4;i++){
    const px=side*(4.54-i*.28),pz=-5.5+i*.12
    box(decor,[0x13a69c,0xf03f43,0xffa52b,0x864fa8][i],px,.4,pz,.72,.8,.75,.08)
    box(decor,ivory,px,.41,pz,.13,.84,.78)
    box(decor,gold,px,.82,pz,.78,.09,.8)
  }
}
box(decor,0x75293b,0,.41,-6.59,10.5,.84,.42,.07)
box(decor,gold,0,.88,-6.59,10.55,.12,.5,.04)
for(let i=-8;i<=8;i++){
  const x=i*.59,y=3.76+.021*i*i
  if(i<8)rod(decor,ink,[x,y,-6.4],[x+.59,3.76+.021*(i+1)**2,-6.4],.025)
  ball(decor,[lit,material(0xff6773,true),material(0x6affeb,true)][Math.abs(i)%3],x,y-.09,-6.4,.106,.145,.106)
  if(i%4===0){
    rod(decor,gold,[x,y,-6.4],[x,y-.62,-6.4],.015)
    symbol(decor,gold,x,y-.77,-6.4,.215)
  }
}
bake(room);bake(decor)
export function makeBunny(){
  const root=group(scene),body=group(root),head=group(body,0,1.46,0)
  const feet=[],ears=[]
  shadow(root,0,0,1.95,1.35)
  for(const s of [-1,1]){
    const foot=group(root,s*.235,.22,0)
    ball(foot,0x503546,0,0,.06,.225,.2,.315)
    ball(foot,ivory,0,.11,.02,.206,.17,.245)
    feet.push(foot)
    const ear=group(head,.69*s,.06,0)
    ball(ear,ivory,.146*s,0,0,.314,.156,.173)
    ball(ear,0xff998d,.164*s,0,.12,.203,.088,.076)
    const horn=ring(head,0xb6602e,s*.704,.34,.245,.225,.11)
    horn.rotation.set(.05,s*.52,0)
    ball(head,0xffbd66,s*.67,.31,.24,.14,.14,.14)
    ears.push(ear)
  }
  ball(body,ivory,0,.71,0,.58,.58,.51);ball(body,ivory,0,.66,.27,.48,.47,.32)
  box(body,0x2889bf,0,.79,-.42,.94,.94,.46,.135)
  box(body,0xb5661c,0,1.29,-.47,.39,.16,.13,.05)
  for(const s of [-1,1]){
    box(body,0xffdf65,s*.29,.79,-.42,.082,.97,.5,.035)
    ball(body,0xa63e25,s*.32,.36,-.5,.093)
  }
  symbol(body,ivory,0,.78,-.66,.157).rotation.y=Math.PI
  ball(head,ivory,0,.08,-.04,.791,.708,.71)
  ball(head,0xffcd96,0,-.036,.341,.618,.548,.405)
  for(let i=0;i<13;i++){
    const a=i*Math.PI*2/13
    ball(head,0xfff9e7,Math.sin(a)*.619,.064+.561*Math.cos(a),.15,.233,.237,.28)
    ball(head,0xfff6dd,Math.sin(a)*.51,.091+.475*Math.cos(a),-.39,.24,.24,.255)
  }
  for(let i=0;i<7;i++)ball(head,0xfff9eb,.292*Math.cos(i*.898),.08+.272*Math.sin(i*.898),-.615,.204,.202,.154)
  ball(head,ivory,0,.08,-.69,.198,.201,.153)
  for(let i=-2;i<=2;i++)ball(head,0xfffbea,i*.213,.439-.035*i*i,.517,.183,.181,.188)
  for(let i=-1;i<=1;i++)ball(head,ivory,i*.19,.72,0,.187,.164,.21)
  for(const s of [-1,1]){
    ball(head,ink,.257*s,.035,.685,.088,.13,.051)
    ball(head,snow,.257*s-.016,.075,.735,.021)
    ball(head,0xff8c90,.42*s,-.107,.608,.115,.063,.045)
  }
  ball(head,0x673842,0,-.102,.749,.079,.053,.038)
  for(const side of [-1,1])rod(head,0x683946,[0,-.133,.743],[side*.079,-.189,.724],.016)
  const scarf=ring(body,red,0,1.047,0,.448,.114)
  scarf.scale.y=.95
  box(body,red,-.28,.84,.392,.23,.45,.11,.05).rotation.z=-.27
  ball(body,gold,.04,.87,.568,.137);box(body,ink,.04,.84,.702,.144,.021,.019)
  ball(body,red,-.49,.8,0,.182,.283,.18).rotation.z=-.58
  ball(body,0x583847,-.61,.69,.09,.175)
  const arm=group(body,.42,.82,.03),hammer=group(arm,.33,0,.21)
  rod(arm,red,[0,0,0],[.31,0,.2],.165)
  ball(arm,ivory,.33,0,.21,.185)
  rod(hammer,0x70273c,[0,-.33,0],[0,1,0],.089)
  disk(hammer,gold,0,-.3,0,.11,.1)
  const mallet=group(hammer,0,.92,0)
  mallet.rotation.z=Math.PI/2
  disk(mallet,red,0,0,0,.325,.86)
  for(const s of [-1,1]){
    disk(mallet,gold,0,.32*s,0,.347,.097)
    disk(mallet,red,0,.477*s,0,.398,.2)
    ball(mallet,0xff4353,0,.561*s,0,.39,.098,.39)
  }
  symbol(mallet,ivory,0,0,.324,.18)
  bake(mallet)
  // Merge fixed details without folding animated pivots into their parent.
  for(const part of [...feet,...ears])bake(part)
  for(const part of ears)part.removeFromParent()
  bake(head);head.add(...ears)
  head.removeFromParent();arm.removeFromParent();bake(body);body.add(head,arm)
  return {root,body,feet,ears,arm,hammer,head}
}
const font=new FontLoader().parse(face)
function year(p,text,color,y,z,size){
  const g=new TextGeometry(text,{font,size,depth:.14,curveSegments:3,bevelThickness:.022,bevelSize:.019,bevelSegments:1})
  g.center()
  return mesh(p,g,color,0,y,z)
}
function makeBoss(){
  const root=group(scene),body=group(root),fists=[],brows=[],eyes=[]
  shadow(root,0,0,4.4,2.45)
  box(body,0x482060,0,1.38,0,3.2,2.28,1.84,.64)
  box(body,0x291338,0,1.34,.738,2.9,1.64,.53,.34)
  box(body,0xa72956,0,2.34,.57,2.9,.89,.79,.22)
  year(body,'2026',0xffdc6b,2.36,1.015,.594)
  disk(body,gold,0,2.79,0,.28,.27)
  disk(body,red,0,2.94,0,.4,.18)
  for(const s of [-1,1]){
    const horn=mesh(body,geo('horn',()=>new T.ConeGeometry(.35,1,20)),gold,s*1.3,2.56,0)
    horn.rotation.z=-s*.49
    ball(body,0x281237,s*.8,.3,.129,.55,.32,.553)
    const fist=group(body,1.82*s,1,.39)
    ball(fist,0x89204e,0,-.095,-.29,.54,.57,.55)
    ball(fist,red,0,.077,.046,.59,.58,.576)
    ball(fist,0xf74552,-.39*s,-.08,.39,.25,.24,.26)
    fists.push(fist)
    const eye=ball(body,material(0xffe684,true),s*.676,1.39,1.024,.235,.229,.079)
    eyes.push(eye)
    brows.push(box(body,0xda3b67,s*.696,1.659,1.062,.797,.146,.19,.071))
    ball(body,0xe75871,s*.97,1.1,1,.15,.058,.042)
  }
  box(body,0xff556e,0,.97,1.03,.69,.22,.12,.075)
  for(let i=-1;i<=1;i++)box(body,ivory,.201*i,1.014,1.092,.17,.119,.048,.02)
  return {root,body,fists,brows,eyes}
}
export const bunny=makeBunny(),boss=makeBoss()
export function makeItem(id,bad,party=false){
  const root=group(scene),model=group(root,0,.6,0),base=group(root)
  shadow(root,0,0,2,1.55)
  disk(base,bad?0xa42040:0x087477,0,.111,0,.644,.159)
  disk(base,bad?0xff7654:0x4ce5ca,0,.186,0,.613,.092)
  ring(base,bad?material(0xffcd8e,true):material(0xbdfff5,true),0,.24,0,.532,.028)
  if(id==='pc'){
    box(model,ink,0,.17,0,1.05,.74,.167,.08)
    box(model,0x5c4f9a,0,.17,.09,.91,.603,.04,.03)
    for(let j=0;j<3;j++)box(model,j===0?0xff796d:ivory,-.064,.328-j*.15,.123,.59-j*.13,.053,.019)
    box(model,0x352647,0,-.22,.19,1.153,.097,.672,.04)
  }else if(id==='alarm'){
    disk(model,red,0,.11,0,.478,.34).rotation.x=Math.PI/2
    disk(model,ivory,0,.11,.18,.383,.046).rotation.x=Math.PI/2
    rod(model,ink,[0,.11,.218],[0,.399,.218],.034)
    rod(model,ink,[0,.11,.218],[.19,-.01,.218],.036)
    for(const s of [-1,1])ball(model,gold,s*.33,.497,0,.218,.167,.18)
  }else if(id==='bill'){
    for(let i=0;i<3;i++)box(model,ivory,.046*i,.1,-.11*i,.7,.94,.092,.04).rotation.z=.14*i
    for(let j=0;j<4;j++)box(model,j?ink:red,0,.428-.166*j,.064,j?.49:.38,.056,.019)
    ball(model,red,.228,-.141,.067,.156,.157,.05)
  }else if(id==='cloud'){
    for(let i=-1;i<=1;i++)ball(model,0x59437e,i*.329,.21,0,.32,i?.295:.468,.32)
    symbol(model,gold,.04,-.05,.29,.229)
  }else if(id==='msg'){
    box(model,red,0,.162,0,1.084,.764,.4,.144)
    year(model,'99+',ivory,.195,.21,.328)
    box(model,red,-.227,-.19,0,.238,.238,.22).rotation.z=.78
  }else if(id==='flag'){
    rod(model,ivory,[-.287,-.315,0],[-.287,.741,0],.051)
    box(model,red,.129,.442,0,.802,.51,.124,.049)
    symbol(model,gold,.119,.452,.08,.179)
  }else if(id==='cat'){
    ball(model,0xffa633,0,.1,0,.53,.443,.415)
    for(const s of [-1,1]){
      mesh(model,geo('ear',()=>new T.ConeGeometry(.208,.493,12)),0xff9326,s*.3,.496,0).rotation.z=-s*.28
      ball(model,ink,s*.209,.144,.388,.049,.071,.036)
      ball(model,ivory,s*.087,.009,.405,.114,.089,.058)
    }
    ball(model,0xda4352,0,.038,.458,.055)
  }else if(id==='wealth'){
    for(let i=-1;i<=1;i++)for(let j=0;j<3-i;j++)disk(model,gold,.324*i,-.241+j*.183,.057*i,.26,.159,16)
    disk(model,0xffcc29,.137,.289,.206,.33,.118).rotation.x=Math.PI/2
    symbol(model,ivory,.137,.289,.277,.17)
  }else if(id==='health'){
    box(model,ivory,0,.039,0,1,.76,.533,.13)
    box(model,red,0,.039,.28,.524,.153,.046)
    box(model,red,0,.039,.28,.153,.524,.046)
    box(model,red,0,.446,0,.454,.126,.17,.045)
  }else if(id==='luck'){
    for(let i=0;i<4;i++){
      const leaf=group(model,0,.12,0)
      leaf.rotation.z=i*Math.PI*.5+.55
      symbol(leaf,0x37cb66,0,.256,0,.269,true)
    }
    ball(model,gold,0,.12,.11,.106)
  }else if(id==='free'){
    for(const s of [-1,1])for(let i=0;i<3;i++)ball(model,ivory,s*(.245+i*.075),.07+i*.139,0,.133,.372,.139).rotation.z=-s*(.99-.23*i)
  }else if(id==='shield'){
    disk(model,0x3584e6,0,.13,0,.548,.276,6).rotation.x=Math.PI/2
    symbol(model,gold,0,.13,.167,.306)
  }else if(id==='brave'){
    ball(model,0xff441c,0,.033,0,.39,.467,.34)
    mesh(model,geo('fire',()=>new T.ConeGeometry(.333,.65,16)),0xff451c,.082,.47,0).rotation.z=-.266
    ball(model,gold,0,-.052,.276,.212,.27,.114)
  }else if(party&&id==='ice'){
    for(let i=0;i<6;i++){
      const spoke=group(model,0,.13,0);spoke.rotation.z=i*Math.PI/3
      rod(spoke,0x96f3ff,[0,0,0],[0,.56,0],.056)
      for(const side of [-1,1])rod(spoke,ivory,[0,.29,0],[side*.14,.425,0],.034)
    }
  }else if(party&&id==='bolt'){
    const bolt=new T.Shape();bolt.moveTo(.22,.72);bolt.lineTo(-.38,.04);bolt.lineTo(-.06,.04);bolt.lineTo(-.25,-.52);bolt.lineTo(.41,.24);bolt.lineTo(.063,.24);bolt.closePath()
    mesh(model,geo('bolt',()=>new T.ExtrudeGeometry(bolt,{depth:.125,bevelThickness:.032,bevelSize:.036,bevelSegments:2})),0xffde38,0,0,0)
  }else if(party&&id==='joy'){
    model.rotation.z=.27
    disk(model,red,0,.09,0,.265,.75,12)
    for(const y of [-.19,.37])disk(model,gold,0,y,0,.28,.073,12)
    mesh(model,geo('rocket-tip',()=>new T.ConeGeometry(.365,.42,10)),0xff703b,0,.674,0)
    rod(model,0x904055,[0,-.22,0],[0,-.57,0],.048)
  }else if(party&&id==='pie'){
    for(let i=0;i<3;i++)disk(model,i===1?ivory:0xed9845,0,-.157+i*.18,0,.53,.178,24)
    box(model,0xffdb57,0,.329,0,.284,.094,.259,.03).rotation.y=.37
  }else if(party&&id==='mind'){
    for(const s of [-1,1])for(let i=0;i<4;i++)ball(model,i%2?0xff8fab:0xffabc0,s*(.18+.14*(i%2)),.052+.26*(i>>1),i%2?-.054:.05,.26,.241,.253)
    rod(model,0xdd427c,[0,-.02,.26],[0,.44,.26],.029)
  }else if(party&&id==='chain'){
    for(let i=-1;i<=1;i++){
      const link=mesh(model,geo('chain-link',()=>new T.TorusGeometry(.239,.071,7,18)),i?gold:ivory,i*.32,.1+i*.19,0)
      link.rotation.y=i?.22:1.16
    }
  }else if(party&&id==='hope'){
    for(let i=0;i<4;i++)mesh(model,geo('arc'+i,()=>new T.TorusGeometry(.57-.114*i,.061,7,22,Math.PI)),[red,gold,0x52d99f,0x548bff][i],0,-.072,0)
    for(const s of [-1,1])ball(model,ivory,s*.44,-.071,.04,.22,.129,.17)
  }else if(party&&id==='speed'){
    box(model,0xff4656,-.19,.2,0,.52,.55,.52,.124)
    box(model,red,.04,-.006,0,1.06,.36,.53,.132)
    box(model,ivory,.044,-.191,0,1.11,.152,.57,.064)
    for(let i=0;i<3;i++)box(model,ivory,i*.106,.127-i*.035,0,.042,.146,.51).rotation.z=.21
  }else if(party&&id==='food'){
    for(let i=0;i<3;i++)disk(model,i===1?0xff6c86:ivory,0,-.187+.153*i,0,.48,.15,18)
    for(let i=-1;i<=1;i++)ball(model,red,i*.249,.276,i*.08,.138,.155,.127)
  }else if(party&&id==='dream'){
    for(let i=0;i<3;i++)rod(model,i===1?0xf1afff:0xb671f8,[-.55,.44-i*.15,0],[.21,.12-i*.12,0],.046)
    symbol(model,0xffeb84,.21,.062,.074,.365)
  }else symbol(model,id==='love'?0xff3263:gold,0,.154,0,.518,id==='love')
  bake(model);bake(base)
  return {root,model,base}
}
export const danger=group(scene)
const warning=new T.MeshBasicMaterial({color:0xff164a,transparent:true,opacity:.55,depthWrite:false})
disk(danger,warning,0,.052,0,1,.013)
ring(danger,material(0xffc36a,true),0,.08,0,1,.026)
box(danger,warning,0,.078,0,2,.022,2)
const border=material(0xffcf60,true)
for(const z of [-1,1])box(danger,border,0,.11,z,2,.025,.047)
for(const x of [-1,1])box(danger,border,x,.11,0,.047,.025,2)
export const focus=ring(scene,material(0xfffa93,true),0,.07,0,.818,.046)
export const pieces=Array.from({length:80},(_,i)=>{
  const o=box(scene,[gold,red,teal,ivory,0xff7e42][i%5],0,0,0,.153,.164,.137)
  o.visible=false
  return o
})
export function view(width,height,play,finish,shake,clock){
  const aspect=width/height
  city.position.y=4.35+play*1.03
  const startHeight=Math.max(12.2,8.6/aspect)
  const gameHeight=Math.max(19.65,10.95/aspect)
  const h=T.MathUtils.lerp(startHeight,gameHeight,play)
  const angle=T.MathUtils.lerp(.39,Math.min(1.015,.65+.46*(gameHeight/19)),play)-finish*.14
  const target=T.MathUtils.lerp(2.91,.721,play)+finish*.44
  const offset=shake*Math.sin(clock*126)
  camera.position.set(offset,Math.sin(angle)*38+target,Math.cos(angle)*38)
  camera.rotation.x=-angle
  for(const cam of [camera,skyline]){
    const s=cam===camera?h:17
    cam.top=s/2;cam.bottom=-s/2;cam.right=s*aspect/2;cam.left=-s*aspect/2
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  decor.position.y=-finish*10
}
export function walls(t){decor.position.y=-10*t;decor.visible=t<.99}
// The skyline is an orthographic backdrop. Redraw only when its framing changes.
const skyCanvas=document.createElement('canvas')
skyCanvas.style.cssText='pointer-events:none;transform-origin:center;will-change:transform'
renderer.domElement.before(skyCanvas)
const skyCtx=skyCanvas.getContext('2d',{alpha:false})
let skyKey='',skyOffset=NaN
export function render(cam=camera){
  const offset=Math.round(city.position.x*6)
  if(offset!==skyOffset){
    skyOffset=offset;skyCanvas.style.transform='translate3d('+offset+'px,0,0) scaleX('+(1+26/innerWidth)+')'
  }
  const key=[renderer.domElement.width,renderer.domElement.height].join('/')
  if(key!==skyKey){
    skyKey=key
    const cx=city.position.x,cy=city.position.y
    city.position.set(0,4.9,0);renderer.clear();renderer.render(sky,skyline)
    city.position.set(cx,cy,0)
    skyCanvas.width=renderer.domElement.width;skyCanvas.height=renderer.domElement.height
    skyCtx.drawImage(renderer.domElement,0,0)
  }
  renderer.clear()
  renderer.render(scene,cam)
}
export {T,room,decor,city,disk,rod,symbol,texture,plane,carpet,skyline}

