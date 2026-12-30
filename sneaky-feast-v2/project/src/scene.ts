import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {Match,seats,colors} from './rules'

const cream=0xfff2cf, white=0xfffdf1,ink=0x38202c,blush=0xff8086, brass=0xffad3a, teal=0x44bcae
const pi=Math.PI, sin=Math.sin, cos=Math.cos
type Parent=T.Object3D
function add<TT extends Parent>(p:Parent,m:TT,x=0,y=0,z=0){p.add(m);m.position.set(x,-y,z);return m}
function group(p:Parent,x=0,y=0,z=0){return add(p,new T.Group(),x,y,z)}
export function kitchen(canvas:HTMLCanvasElement){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,400,0,-580,1,3000)
 camera.position.z=1400
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'})
 renderer.setClearColor(0xe99a5c)
 const sphere=new T.SphereGeometry(1,22,16),small=new T.SphereGeometry(1,12,10)
 const mats=new Map<any,T.MeshPhongMaterial>()
 function mat(c:any){
  if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:28,specular:0x161010}))
  return mats.get(c)!
 }
 function egg(p:Parent,c:any,x:number,y:number,z:number,w:number,h=w,d=w,r=0){
  const m=add(p,new T.Mesh(Math.max(w,h,d)<10?small:sphere,mat(c)),x,y,z)
  m.scale.set(w,h,d);m.rotation.z=r;return m
 }
 function box(p:Parent,c:any,x:number,y:number,z:number,w:number,h:number,d:number,r=2,a=0){
  const m=add(p,new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),mat(c)),x,y,z);m.rotation.z=a;return m
 }
 function ring(p:Parent,c:any,x:number,y:number,z:number,w:number,r:number,h=w){
  const m=add(p,new T.Mesh(new T.TorusGeometry(w,r,8,40),mat(c)),x,y,z);m.scale.y=h/w;return m
 }
 function line(p:Parent,c:any,z:number,r:number,...xy:number[][]){
  let path=new T.CatmullRomCurve3(xy.map(a=>new T.Vector3(a[0],-a[1],a[2]||0)))
  return add(p,new T.Mesh(new T.TubeGeometry(path,16,r,8,false),mat(c)),0,0,z)
 }
 const shadowMap=document.createElement('canvas');shadowMap.width=shadowMap.height=96
 const ctx=shadowMap.getContext('2d')!,grad=ctx.createRadialGradient(48,48,0,48,48,48)
 grad.addColorStop(0,'#521527');grad.addColorStop(.62,'#52152780');grad.addColorStop(1,'#52152700')
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
 const tex=new T.CanvasTexture(shadowMap);tex.colorSpace=T.SRGBColorSpace
 function shadow(p:Parent,x:number,y:number,z:number,w:number,h:number,o=.46){
  return add(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:o,depthWrite:false})),x,y,z)
 }
 // Bake rigid groups into a single vertex-coloured mesh. Hinges remain independent.
 const solid=new T.MeshPhongMaterial({vertexColors:true,specular:0x140e0a,shininess:25})
 function batch(p:Parent){
  const parts:T.BufferGeometry[]=[];const remove:Parent[]=[]
  p.updateWorldMatrix(true,true);const inv=p.matrixWorld.clone().invert()
  p.traverse(m=>{
   if(!(m instanceof T.Mesh)||m.material.transparent||m.material===solid)return
   let g:T.BufferGeometry=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
   const f=new Float32Array(g.getAttribute('position').count*3)
   for(let i=0;i<f.length;i+=3)m.material.color.toArray(f,i)
   g.setAttribute('color',new T.BufferAttribute(f,3));parts.push(g);remove.push(m)
  })
  if(!parts.length)return
  remove.forEach(m=>m.removeFromParent())
  p.add(new T.Mesh(mergeGeometries(parts),solid))
  parts.forEach(g=>g.dispose())
 }
 scene.add(new T.HemisphereLight(0xfff7ef,0xffcfcd,1.77))
 const light=add(scene,new T.DirectionalLight(0xfff5d9,2.05),-370,-650,480)
 const rim=add(scene,new T.DirectionalLight(0xffecb4,1.86),370,-300,-430)
 const room=group(scene,0,0,-340)
 box(room,0xffd391,200,12,0,840,550,20)
 box(room,0xe69250,200,485,5,840,540,20)
 // Daylit window and red scalloped valance
 box(room,0xc87a42,200,33,16,204,202,20,9)
 box(room,cream,200,33,28,194,198,15,7)
 box(room,0x81dffd,200,32,37,172,176,9,4)
 for(let i=0;i<9;i++)egg(room,0xfffdeb,129+i*18,40+sin(i*2)*18,43,22,12,2)
 for(let i=0;i<13;i++)egg(room,i%3?0xa2d85e:0x6dc98f,120+13*i,109+sin(i*3)*10,47,15,20,3)
 box(room,white,200,49,54,8,148,7)
 box(room,white,200,66,55,172,7,7)
 box(room,0xe68a49,200,130,59,217,12,29,5)
 for(let s of [-1,1]){
  for(let k=0;k<4;k++)egg(room,k%2?0xfa6754:0xe84340,200+s*(95-8*k),12,64,10,89,8,s*.13)
  box(room,brass,200+91*s,84,76,27,10,10,4)
  for(let k=0;k<3;k++)egg(room,0xf55a46,200+s*(101-k*9),104,72,9,24,9,-s*.18)
  // Pantry shelves and inset cabinet panels
  box(room,0x267d7d,200+155*s,-19,22,99,155,16,6)
  box(room,teal,200+155*s,-22,34,94,153,16,5)
  box(room,0x359e99,200+155*s,-20,44,77,124,6,4)
  box(room,0x68d7ba,200+155*s,-22,48,69,114,5,4)
  egg(room,brass,200+125*s,42,56,6,6,7)
 }
 // Hanging skillet, copper pot and ladle
 box(room,0xaa5738,338,75,35,100,6,6,2)
 for(let j=0;j<3;j++){
  const x=306+35*j,y=117-j*4
  ring(room,brass,x,77,42,5,2);box(room,0x773333,x,91,44,7,25,6)
  egg(room,[0x384552,0xc75e29,0xffb744][j],x,y,48,19-j*4,19-j*3,6)
  ring(room,[0x788589,0xffac50,cream][j],x,y,54,16-j*4,1.3,16-j*3)
 }
 box(room,0xab5433,200,216,67,560,80,44)
 for(let i=0;i<7;i++){
  box(room,teal,-16+i*72,216,93,70,71,14,5)
  box(room,0x147c7c,-16+i*72,206,104,24,7,7,3)
  box(room,brass,-16+i*72,203,108,24,5,7,2)
 }
 box(room,0xc46932,200,182,110,550,20,44,7)
 box(room,0xffc169,200,174,114,550,14,45,6)
 function herb(x:number,y:number){
  for(let i=-3;i<=3;i++)egg(room,i%2?0x78bf36:0x369352,x+i*6,y-21+Math.abs(i)*3,89,7,19,6,-i*.35)
  box(room,0xff8e54,x,y+6,97,34,28,30,7);box(room,cream,x,y-4,100,39,8,29,3)
 }
 herb(36,143)
 for(let i=0;i<2;i++){
  let x=70+i*23
  box(room,i?0xffefcd:0xffbb43,x,151,86,21,32-i*7,18,6)
  box(room,0xe1573e,x,135+i*4,88,20,7,18,3)
  egg(room,white,x,152,96,6,6,1)
 }
 // Soup pot
 box(room,ink,270,164,97,75,9,28,4)
 box(room,0xd93436,270,147,107,57,30,29,10)
 box(room,ink,270,141,108,77,7,12,3)
 box(room,0xf84d40,270,147,114,56,25,28,8)
 egg(room,0xf86440,270,133,121,30,9,14)
 box(room,white,270,134,132,62,4,10)
 egg(room,ink,270,123,127,7,5,5)
 for(let j=0;j<3;j++){
  let x=338+j*21
  egg(room,j===1?0xffad1e:0xef3c24,x,155-j%2*11,103,13,13,13)
  egg(room,0x61a93d,x+4,142-j%2*11,106,8,4,3,.46)
 }
 egg(room,0x37a9a3,359,162,120,39,12,16)
 batch(room)
 const steam=Array.from({length:3},()=>egg(scene,white,270,100,-171,5,8,4))
 const grandma=group(scene,194,161,-108)
 const cheeks=group(grandma,0,-35,0)
 const dress=group(grandma)
 egg(dress,0xe14366,0,28,0,44,53,33)
 for(let s of [-1,1]){
  egg(dress,0xfd7081,s*39,18,-2,18,25,18,s*.49)
  egg(dress,0xffb283,s*53,25,-3,13)
  box(dress,cream,s*21,15,-29,9,57,6,2,-s*.51)
  box(dress,cream,s*21,18,26,9,57,6,2)
  egg(dress,white,s*9,33,-36,13,7,6,s*.48)
 }
 egg(dress,cream,0,40,29,27,32,8)
 egg(dress,white,0,31,-40,6)
 batch(dress)
 const hair=0xcac1d2,skin=0xffb480
 egg(cheeks,skin,0,0,4,43,39,40)
 egg(cheeks,hair,0,-9,-7,47,43,43)
 for(let i=-3;i<=3;i++)egg(cheeks,i%2?0xddd4df:0xd1c8d9,11*i,-28+1.62*i*i,16,15,17,16)
 for(let s of [-1,1]){
  egg(cheeks,skin,s*42,6,8,8,11,8)
  egg(cheeks,brass,s*43,15,15,5)
  egg(cheeks,0xff7976,s*26,11,35,9,5,3)
  egg(cheeks,ink,s*15,-1,43,4,7,4)
  egg(cheeks,white,s*15-1,-3,47,1.5)
  ring(cheeks,0x702d47,s*17,3,47,14,2.4)
  line(cheeks,ink,49,3,[s*6,-10],[s*17,-16],[s*25,-18])
  egg(cheeks,0xe4dce8,s*19,-10,-37,25,32,11,-s*.3)
  egg(cheeks,0xd6ccda,s*33,-4,-24,13,28,11,-s*.32)
 }
 box(cheeks,ink,0,1,48,7,3,3)
 egg(cheeks,0xff9472,0,7,46,8,7,7)
 line(cheeks,0x9c3547,40,2,[-9,22],[0,17],[9,22])
 egg(cheeks,0xc7325d,0,-40,-25,22,11,19)
 egg(cheeks,0xe3d9e7,0,-53,-27,25,22,23)
 for(let i=-1;i<=1;i++)egg(cheeks,i?0xd7cedb:0xeee7ed,i*10,-54,-41,11,17,10,-i*.3)
 batch(cheeks)
 function spatula(p:Parent){
  box(p,0x933826,0,-15,0,9,46,8,4)
  box(p,brass,0,-24,1,10,6,10)
  box(p,0x949dac,0,-45,0,6,29,5)
  box(p,0xd1e5ed,0,-68,0,31,35,8,6)
  for(let j=-1;j<=1;j++)box(p,0x4f6270,j*7,-69,0,3.8,20,10,1.8)
  batch(p)
 }
 const spoon=group(scene,139,184,-59);spatula(spoon)
 const table=group(scene,200,307,0)
 shadow(table,1,90,-52,442,122,.60)
 for(let s of [-1,1])box(table,0x9e4928,120*s,85,-35,34,111,34,9)
 egg(table,0x914025,0,20,-15,193,111,12)
 egg(table,0xc76129,0,10,-5,195,111,12)
 egg(table,0xffbe60,0,1,4,195,109,9)
 egg(table,0xe98a40,0,0,12,187,105,5)
 egg(table,0xffb953,0,0,19,183,101,3)
 // Ivory cloth with a raspberry border
 const rimCloth=egg(scene,cream,200,304,25,172,96,3)
 const cloth=egg(scene,cream,200,303,30,167,92,3)
 const themes=[[0xed5650,0xfff0cb],[0x125774,0x8cf2cf],[0x963768,0xffacd0],[0x522c86,0x6e77cb]]
 let chosen=-1
 for(let i=0;i<40;i++){
  const u=i*pi/20;egg(table,0xef7972,160*cos(u),-4+87*sin(u),34,4,1.8,1)
 }
 for(const s of [-1,1]){
  const f=group(table,s*110,5,43);f.rotation.z=s*.29
  box(f,0xdf4641,0,4,1,32,53,5,4)
  box(f,cream,0,15,4,32,3,2)
  box(f,0x87939d,0,6,7,6,38,5)
  egg(f,0xcde3e6,0,-11,8,9,13,3)
  egg(f,white,-3,-13,11,2,6,1)
 }
 batch(table)
 const plate=group(scene,200,291,55)
 shadow(plate,0,18,0,208,112,.53)
 egg(plate,0x238a92,0,10,6,93,51,6)
 egg(plate,0x80e2da,0,5,13,95,51,6)
 egg(plate,white,0,2,18,92,49,5)
 egg(plate,0xffd7a3,0,2,23,82,42,4)
 for(let i=0;i<23;i++){
  const u=i*2*pi/23,x=67*cos(u),y=33*sin(u)
  egg(plate,i%2?0x54ab29:0x94d42b,x,y,36,14,10,6,-u)
  if(i%4===1){
   egg(plate,0xff3820,x,y,48,9,8,8)
   egg(plate,0xffdfb6,x-3,y-3,55,2,1.5,1)
  }
 }
 batch(plate)
 const roast=group(plate,0,-13,70)
 shadow(roast,0,27,-16,144,75,.66)
 egg(roast,0xad390e,0,1,0,55,35,29)
 egg(roast,0xe65b12,0,-5,3,54,33,30)
 egg(roast,0xff8b25,-4,-14,10,46,24,24)
 egg(roast,0xffda76,-16,-28,29,12,3,2,.25)
 egg(roast,0xffe393,-32,-22,28,3)
 for(let s of [-1,1]){
  const leg=group(roast,s*34,13,28);leg.rotation.z=-s*.86
  box(leg,cream,0,24,2,10,30,9,4)
  for(let j of [-1,1])egg(leg,white,5*j,40,3,7,7,6)
  egg(leg,0xb93e0d,0,2,4,18,23,15)
  egg(leg,0xf5741d,0,-1,7,17,22,14)
  egg(leg,0xffc055,-5,-10,19,4,7,2,-.4)
 }
 for(let i=0;i<9;i++)egg(roast,0xffbc61,sin(i*4)*28,cos(i*7)*9-6,34,1.8,1.1,1)
 batch(roast)
 const chili=group(plate,0,-43,116);line(chili,0xf32518,0,7,[-15,-3],[-4,5],[12,3],[19,-4])
 line(chili,0x469a34,0,3,[-17,-1],[-15,-10],[-21,-15]);batch(chili)
 const actors=seats.map(([x,y],i)=>{
  const skin=[0xff9831,0xfff9ea,0xffd33b,0xfff2e9][i],side=x<200?1:-1
  const base=group(scene,x,y,i===0||i===3?178:290)
  shadow(base,0,49,-65,110,37)
  egg(base,0xb35a29,0,28,-46,43,35,15)
  egg(base,0xf68240,0,27,-39,39,31,16)
  egg(base,i===1?ink:skin,0,27,-6,31,32,25)
  egg(base,colors[i],0,32,9,27,21,13)
  egg(base,cream,0,27,21,18,13,5)
  for(let s of [-1,1])egg(base,i===1?ink:skin,s*24,31,20,11,10,10)
  batch(base)
  const neck=egg(base,skin,0,8,30,16,22,12)
  const pivot=group(base,0,0,63)
  const head=group(pivot)
  egg(head,skin,0,0,0,40,35,34)
  for(let s of [-1,1]){
   if(i===0){
    const ear=group(head,26*s,-26,-4);ear.rotation.z=-s*.43
    add(ear,new T.Mesh(new T.ConeGeometry(17,36,16),mat(skin)),0,-6,0)
    add(ear,new T.Mesh(new T.ConeGeometry(10,23,14),mat(0xff8080)),0,-5,7)
    egg(head,cream,10*s,11,28,14,11,6)
    for(let k=0;k<2;k++)line(head,0x7f412d,21,1,[s*25,9+6*k],[s*37,8+9*k],[s*45,6+12*k])
   }else if(i===1){
    egg(head,ink,s*27,-25,-2,15,15,13)
    egg(head,0x392537,s*17,0,28,12,14,6,-s*.38)
   }else if(i===3){
    egg(head,skin,s*17,-36,-3,12,30,11,-s*.23)
    egg(head,0xff9dba,s*17,-40,5,6,20,6,-s*.23)
   }
   egg(head,blush,25*s,10,26,7,4.2,2)
  }
  if(i===0){
   for(let j=-1;j<=1;j++)egg(head,0xc65921,j*10,-25,21,3.4,j?7:10,3,.14*j)
  }
  if(i===2){
   egg(head,skin,-6,-34,4,6,13,7,.61)
   egg(head,skin,4,-35,3,6,11,6,-.38)
   egg(head,0xff741a,0,9,34,17,8,10)
   egg(head,0xffac26,0,6,36,16,6,10)
  }else{
   egg(head,i===3?0xe45c79:ink,0,6,36,5,3.6,3)
   for(let s of [-1,1])line(head,ink,35,1.3,[0,8],[s*4,13],[s*8,11])
  }
  batch(head)
  const eyes=group(pivot,0,-2,35)
  for(let s of [-1,1]){
   egg(eyes,0x271526,16*s,0,0,5.4,7.4,3.8)
   egg(eyes,white,16*s-1.6,-2.5,3.5,2.1)
   egg(eyes,white,16*s+2,2,3.4,.9)
  }
  batch(eyes)
  const mouth=group(pivot,0,14,i===2?45:38)
  egg(mouth,ink,0,0,0,10,9,3)
  egg(mouth,0xff6381,0,4,3,6,3,1);batch(mouth)
  const hammer=group(base,0,-43,122);spatula(hammer)
  const stars=group(base,0,-32,120)
  for(let k=0;k<3;k++){
   const star=group(stars,24*(k-1),k%2===0?-3:-11,0)
   const points=new T.Shape()
   for(let j=0;j<10;j++){
    const angle=pi/2+j*pi/5,r=j%2===0?9:4.4
    if(!j)points.moveTo(r*cos(angle),r*sin(angle));else points.lineTo(r*cos(angle),r*sin(angle))
   }
   points.closePath()
   add(star,new T.Mesh(new T.ExtrudeGeometry(points,{depth:2,bevelSize:.8,bevelThickness:.6,bevelSegments:1}),mat(0xffcf1e)))
   batch(star)
  }
  const crumb=egg(pivot,0xf38b24,0,15,46,7,6,5)
  return {neck,pivot,eyes,mouth,hammer,side,crumb,stars}
 })
 const glint=Array.from({length:8},(_,i)=>{
  const a=group(scene,0,0,203)
  egg(a,0xfff599,0,0,0,2,9,2);egg(a,white,0,0,0,7,2,2);batch(a)
  return a
 })
 const clamp=(x:number)=>Math.min(1,Math.max(0,x))
 let angle=0,offset=0
 function draw(m:Match,t:number,d:number){
  if(m.cloth!==chosen){
   chosen=m.cloth
   rimCloth.material=mat(themes[chosen][0]);cloth.material=mat(themes[chosen][1])
  }
  const warn=m.granny==='warn',red=m.granny==='look'
  const q=clamp(1-m.clock/m.span)
  const desired=red?0:warn?pi-(m.fake?1.35*sin(pi*q):2.99*q):pi
  angle+=(desired-angle)*Math.min(1,d*16)
  grandma.rotation.y=angle;grandma.position.y=-161+sin(t*4)*2
  cheeks.rotation.z=warn?-.15:sin(t*2)*.035
  spoon.position.x=194+55*cos(angle)
  spoon.rotation.z=cos(angle)*(red?-.25:warn?-.8*q:-.48)+sin(t*6)*.14
  spoon.position.y=-181+(warn||red?20:sin(t*6)*5)
  steam.forEach((o,i)=>{let a=(t*.7+i/3)%1;o.position.y=-120+a*45;o.position.x=270+sin(i*9+t*3)*6;o.scale.setScalar(7*sin(pi*a))})
  let shift=m.owner>=0?Math.sign(seats[m.owner][0]-200)*22:0
  offset+=(shift-offset)*Math.min(1,d*12)
  plate.position.x=200+offset
  plate.position.y=-291+(m.owner===0||m.owner===3?6:m.owner>0?-9:0)
  let bite=Math.max(...m.p.map(a=>a.chew))
  roast.scale.set(1+bite*.18,1-bite*.32,1);roast.rotation.z=sin(t*4)*.04
  chili.visible=m.special===1
  glint.forEach((o,i)=>{
   const gold=m.special===0||m.finale
   o.visible=gold||i<3
   o.position.x=plate.position.x+cos(i*2.4+t*.41)*82
   o.position.y=-272+sin(i*2.4+t*.41)*45
   o.scale.setScalar((gold?1.6:.9)*Math.max(0,sin(t*4+i*4)))
  })
  actors.forEach(({neck,pivot,eyes,mouth,hammer,side,crumb,stars},i)=>{
   let a=m.p[i],e=a.neck,n=i===1||i===2,ouch=a.stun>0
   let dx=side*(n?49:85)*e,dy=(n?-51:-6)*e+sin(t*3+2*i)*2+sin(t*21)*a.chew*14+(ouch?10:0)
   neck.position.set(dx/2,-(dy+24)/2,28);neck.rotation.z=Math.atan2(-dx,24-dy)
   neck.scale.y=Math.hypot(dx,24-dy)*.54
   pivot.position.set(dx,-dy,65)
   pivot.rotation.y=side*(.20+.5*e)+sin(t*1.6+i)*.06
   pivot.rotation.z=ouch?sin(t*27)*.29:side*(n?.15:-.11)*e+sin(t*2+i*.9)*.056
   pivot.scale.setScalar(1-e*.24)
   eyes.scale.y=ouch?.13:((t+i*2.1)%3.9<.11?.14:1)
   mouth.visible=a.held||a.fire>0||ouch
   mouth.scale.y=ouch?.38:.65+sin(t*26)*.34
   stars.visible=ouch&&a.whack<.26
   if(stars.visible)stars.children.forEach((star,k)=>{star.rotation.z=t*5+k;star.position.y=7+sin(t*10+k*2)*6})
   hammer.visible=a.whack>0;hammer.rotation.z=side*(1.9+sin(a.whack*9)*.31)
   hammer.position.x=side*60;hammer.position.y=80-a.whack*62
   crumb.visible=a.chew>.03;crumb.position.x=side*18*a.chew/.21
   crumb.scale.setScalar(7*a.chew/.21)
  })
  renderer.render(scene,camera)
 }
 function size(width:number,height:number,extra:number){
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1,850/width))
  renderer.setSize(width,height,false)
  camera.top=extra*.44;camera.bottom=camera.top-580-extra
  camera.updateProjectionMatrix()
 }
 function dispose(){
  scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
  tex.dispose();mats.forEach(m=>m.dispose());renderer.dispose()
 }
 angle=pi
 return {draw,size,dispose,camera}
}
