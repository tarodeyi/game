import {shops,at} from './rooms.js'
import {T,scene,group,box,ball,disk,ring,rod,symbol,bake,shadow,material,texture,plane,carpet} from './world.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const gold=0xffb331, red=0xeb3155, wood=0x834052, cream=0xffecbc, mint=0x32b7b3, blue=0x476fc2, ink=0x31244b
const glow=material(0xffefac,true)
export const house=group(scene),floor=group(house),trim=group(house),furnishings=group(house)
const horizontal=group(trim)
box(floor,wood,0,-.52,0,24.6,.94,28.6,.24)
box(floor,gold,0,-.21,0,24.7,.12,28.7,.055)
for(let i=0;i<35;i++){
  const split=8+Math.sin(4*i)*5
  for(const [x,w] of [[-12+split/2,split],[split/2,24-split]]){
    box(floor,[0xc27453,0xcf7954,0xd98255,0xdb9062][i%4],x,-.069,-13.6+i*.8,w-.02,.136,.788,.018)
  }
}
const mat=plane(floor,carpet,0,.021,0,7.34,26)
mat.rotation.x=-Math.PI/2;mat.material.transparent=false;mat.material.depthWrite=true
for(const [x,z,c] of [[-7.86,-7.18,0x67c8cf],[7.86,-7.18,0xf8a375],[-7.86,7.18,0x7ad58a],[7.86,7.18,0x5699dc]]){
  box(floor,cream,x,.01,z,7.83,.035,12.93,.02)
  box(floor,c,x,.027,z,7.64,.032,12.74,.02)
  for(let i=-2;i<=2;i++)for(let j=-4;j<=4;j++){
    box(floor,cream,x+i*1.41,.047,z+j*1.4,.109,.008,.109).rotation.y=.785
  }
  // A low break in each wall keeps all five rooms connected.
  for(const d of [-1,1]){
    const px=Math.sign(x)*3.88,pz=z+d*4.01
    box(trim,wood,px,.45,pz,.29,.9,4.68,.09)
    box(trim,gold,px,.93,pz,.36,.103,4.73,.04)
    for(const end of [-1,1])ball(trim,glow,px,1.11,pz+end*2.28,.163)
  }
}
for(const s of [-1,1]){
  for(let i=0;i<14;i++){
    const z=-13+i*2
    box(trim,wood,s*12,.47,z,.34,.99,2.017,.035)
    box(trim,gold,s*12,1.02,z,.44,.15,2.02,.06)
    ball(trim,glow,s*12,1.25,z,.15)
  }
  for(const z of [-14,14]){
    box(trim,wood,0,.4,z,24.1,.82,.29)
    box(trim,gold,0,.85,z,24.1,.11,.37)
  }
  for(let i=0;i<5;i++){
    const px=s*(10.4+i*.38)
    ball(horizontal,i%2?0xa93253:0xdb3150,px,2.4,-13.98,.41,3.8,.44)
  }
  for(const x of [4.1,8.1,11.75]){
    box(horizontal,wood,s*x,2.78,-14,.21,5.6,.28)
    box(horizontal,gold,s*x,5.6,-14,.37,.17,.35)
  }
}
for(let i=-24;i<=24;i++){
  const h=4.65-.57*Math.cos(i*Math.PI/8)
  if(i<24)rod(horizontal,ink,[i*.5,h,-13.87],[i*.5+.5,4.65-.57*Math.cos((i+1)*Math.PI/8),-13.87],.027)
  ball(horizontal,i%3?glow:material(0xff6c70,true),i*.5,h-.16,-13.87,.103,.148,.105)
  if(!(i%4))symbol(horizontal,gold,i*.5,h-.65,-13.87,.23)
}
for(let i=0;i<45;i++){
  const x=Math.sin(i*31.78)*11.6,z=Math.sin(i*47.19)*13.6
  box(floor,[gold,cream,mint,red][i%4],x,.053,z,.069,.018,.159).rotation.y=i
}
bake(floor);bake(horizontal)
for(const o of floor.children)if(o.material.vertexColors)o.material=o.material.clone()
horizontal.removeFromParent();bake(trim);trim.add(horizontal)
export const pillars=[]
for(const x of [-5.08,5.08])for(const z of [-4.3,4.3]){
  const p=group(house,x,0,z)
  disk(p,wood,0,.89,0,.44,1.8,10)
  for(const y of [.19,1.71])disk(p,gold,0,y,0,.56,.25,10)
  ball(p,glow,0,2,0,.28);bake(p)
  pillars.push({x,z,root:p})
}
export const clockFace=group(house,0,.066,0)
disk(clockFace,0x361c4f,0,0,0,5.99,.055,72)
ring(clockFace,gold,0,.08,0,5.88,.082)
ring(clockFace,red,0,.08,0,5.25,.035)
for(let i=0;i<60;i++){
  const a=i*Math.PI/30
  box(clockFace,i%5?0x906081:gold,5.52*Math.sin(a),.065,5.52*Math.cos(a),i%5?.056:.15,.04,i%5?.163:.56).rotation.y=a
}
bake(clockFace)
const platform=group(house),decks=[]
for(let n=0;n<2;n++){
  const deck=group(platform);decks.push(deck)
  const trimColor=n?0xf8ae50:0x56e5de
  box(deck,0x28193f,0,-.51,0,16.45,.8,16.45,.38)
  box(deck,trimColor,0,-.28,0,16.38,.12,16.38,.06)
  box(deck,n?0x452251:0x214561,0,-.09,0,16.22,.21,16.22,.09)
  for(let i=-7;i<=7;i++){
    const c=n?0x62315b:0x2c536b
    box(deck,c,i,.021,0,.025,.008,15.7);box(deck,c,0,.021,i,15.7,.008,.025)
    for(const s of [-1,1]){
      box(deck,trimColor,i,.041,s*7.94,.85,.04,.086)
      box(deck,trimColor,s*7.94,.041,i,.086,.04,.85)
    }
  }
  if(!n)for(const r of [2.4,3.1,5.2,6.6])ring(deck,0x397189,0,.047,0,r,.034)
  for(const x of [-7,7])for(const z of [-7,7])symbol(deck,trimColor,x,.06,z,.39).rotation.x=-Math.PI/2
  bake(deck)
}
const library=new Map(),paint=new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x1b1526})
function model(kind){
  if(library.has(kind))return library.get(kind)
  const g=new T.Group()
  const b=(...a)=>box(g,...a),s=(...a)=>ball(g,...a),d=(...a)=>disk(g,...a)
  const legs=(w,l,h)=>{for(const x of [-w,w])for(const z of [-l,l])b(wood,x,h/2,z,.122,h,.122)}
  switch(kind){
    case '彩球':
      for(const i of [-1,0,1]){
        rod(g,cream,[0,0,0],[i*.35,1.34-Math.abs(i)*.36,0],.023)
        s([mint,red,gold][i+1],i*.35,1.38-Math.abs(i)*.36,0,.306,.389,.31)
      }
      d(wood,0,.11,0,.3,.22);break
    case '糖罐':
      d(mint,0,.47,0,.49,.88);d(cream,0,.94,0,.51,.18);s(red,0,1.1,0,.148)
      for(let j=0;j<9;j++)s(j%2?red:gold,.47*Math.sin(j*.698),.49,.47*Math.cos(j*.698),.111)
      break
    case '木箱':
      b(0xd68a48,0,.57,0,1.21,1.14,1.11,.061)
      for(const i of [-1,1]){
        b(cream,0,.57,i*.565,1.37,.145,.056).rotation.z=i*.67
        b(wood,i*.53,.57,0,.14,1.2,1.2)
      }break
    case '鞭炮':
      for(let j=0;j<5;j++){
        const x=.32*Math.cos(j*1.257),z=.32*Math.sin(j*1.257)
        d(red,x,.51,z,.174,.99)
        for(const y of [.12,.88])d(gold,x,y,z,.183,.097)
      }
      symbol(g,gold,0,1.28,0,.252);break
    case '雪人':
      s(cream,0,.44,0,.49);s(cream,0,1,0,.368);d(red,0,.771,0,.389,.131)
      for(const i of [-1,1])s(ink,i*.127,1.071,.331,.044)
      s(gold,0,.98,.38,.08,.076,.164);d(blue,0,1.38,0,.32,.18);s(cream,0,1.55,0,.108);break
    case '鼓':
      d(red,0,.49,0,.604,.89);d(cream,0,.959,0,.578,.061)
      for(const y of [.14,.87])d(gold,0,y,0,.634,.11)
      for(const i of [-1,1])b(wood,0,1.06+i*.037,0,.88,.074,.069).rotation.y=i*.6
      break
    case '沙发':case '扶手椅':{
      const w=kind==='沙发'?2.3:1.38
      legs(w*.37,.42,.32);b(red,0,.47,0,w,.54,1.26,.163)
      b(0xce2854,0,1.02,-.48,w,.99,.4,.181)
      for(const side of [-1,1]){
        b(0xec4860,side*(w*.5-.164),.79,.04,.342,.633,1.22,.164)
        b(0xffaf63,side*w*.161,.799,.12,w*.31,.209,.82,.093)
      }
      b(cream,.11,1.11,-.181,.52,.53,.23,.1).rotation.z=-.23
      break
    }
    case '大床':
      b(wood,0,.34,0,2.46,.66,2.83,.16);b(cream,0,.734,0,2.45,.4,2.81,.18)
      b(0x9456d9,0,.886,.42,2.49,.314,1.95,.137)
      b(0xe2c2ff,0,1.04,-.29,2.43,.083,.28,.04)
      for(const x of [-.54,.54])b(cream,x,1.036,-.96,.96,.37,.58,.159)
      b(wood,0,1,-1.39,2.62,1.53,.23,.108);break
    case '书架':case '衣柜':
      b(wood,0,1.16,0,1.68,2.32,.77,.065)
      if(kind==='衣柜'){
        for(const sign of [-1,1]){
          b(0xb97059,sign*.403,1.16,.4,.74,2.18,.14,.04);s(gold,sign*.14,1.13,.529,.078)
        }
      }else for(let j=0;j<3;j++){
        for(let i=0;i<6;i++)b([blue,cream,red,mint,gold][(i+j)%5],(i-2.5)*.232,.44+j*.704,.397,.194,.52-i%3*.056,.242,.01)
        b(0xe29755,0,.11+j*.704,.423,1.644,.104,.46)
      }break
    case '电视':case '电脑':
      legs(.668,.29,.67);b(0xcc794e,0,.72,0,1.74,.15,1.03,.066)
      b(ink,0,.992,-.161,.18,.45,.19);b(ink,0,1.48,-.175,1.524,.941,.166,.075)
      b(0x4f76ce,0,1.48,-.078,1.365,.79,.041,.02)
      if(kind==='电脑'){
        b(cream,0,.825,.25,1.02,.084,.349,.036)
        for(let i=0;i<3;i++)b(i?cream:gold,-.132,1.7-i*.166,-.049,.87-i*.136,.068,.025)
      }else symbol(g,0xffda50,0,1.46,-.031,.3)
      break
    case '街机':
      b(blue,0,.96,0,1.33,1.92,1.12,.103)
      b(ink,0,1.48,.56,1.12,.85,.109,.036);b(0x7137b0,0,1.48,.62,.989,.7,.061)
      b(red,0,2.068,0,1.46,.339,1.22,.073)
      b(gold,0,.94,.57,1.36,.153,.728,.06)
      for(const x of [-.35,.35])s(red,x,1.102,.74,.102)
      symbol(g,gold,0,1.48,.67,.26);break
    case '冰箱':
      for(const [y,h] of [[.8,1.56],[1.99,.759]]){
        b(0x9be0e0,0,y,0,1.41,h,1.22,.091);b(cream,-.51,y,.64,.076,.426,.12,.032)
      }
      b(red,.16,1.96,.628,.318,.387,.05,.022).rotation.z=.18;break
    case '餐桌':
      legs(.8,.459,.827);b(0xf0b460,0,.89,0,2.024,.184,1.34,.084)
      for(const x of [-.618,.618])d(cream,x,1.012,0,.31,.067)
      d(red,0,1.21,0,.24,.489);break
    case '福橘树':
    case '樱花树':{
      const pink=kind==='樱花树'
      d(wood,0,.91,0,.18,1.82)
      d(0xac6742,0,.12,0,.33,.24)
      for(let i=0;i<5;i++){
        const a=i*1.257
        s(pink?0xff92bd:0x47be63,.56*Math.cos(a),1.87+.11*(i%2),.56*Math.sin(a),.72,.81,.72)
        s(pink?0xffdae5:0xff9123,1.18*Math.cos(a),1.82,1.18*Math.sin(a),.18)
      }
      s(pink?0xffbed3:0x8bda47,0,2.56,0,.91,.91,.91)
      for(let i=0;i<6;i++)s(pink?0xffffff:0xffae29,.91*Math.sin(i*1.047),2.55,.91*Math.cos(i*1.047),.14)
      break
    }
    case '绿植':
      d(0xf1844f,0,.34,0,.41,.671);d(cream,0,.588,0,.47,.134)
      for(let i=0;i<7;i++){
        const a=i*2.4
        s(i%2?0x208867:0x61c35e,Math.cos(a)*.29,1.049+i%2*.28,Math.sin(a)*.29,.18,.54,.18).rotation.z=-Math.cos(a)*.73
      }break
    case '落地灯':
      d(wood,0,.08,0,.359,.145);d(gold,0,.86,0,.055,1.66);d(0xffdd83,0,1.71,0,.48,.63,12)
      d(red,0,1.437,0,.495,.087,12);s(gold,0,2.091,0,.09);break
    case '音箱':
      b(ink,0,.75,0,.956,1.5,.83,.082)
      for(const y of [.455,1.101]){
        d(gold,0,y,.442,.294,.071).rotation.x=1.57
        d(0x4b407a,0,y,.494,.241,.067).rotation.x=1.57
        s(ink,0,y,.53,.112)
      }break
    case '汽水':
      d(red,0,.59,0,.38,1.176);d(cream,0,1.188,0,.38,.062)
      d(cream,0,.043,0,.379,.073);symbol(g,gold,0,.649,.347,.235);break
    case '闹钟':
      d(red,0,.67,0,.59,.38).rotation.x=1.57;d(cream,0,.67,.21,.476,.068).rotation.x=1.57
      b(ink,0,.823,.269,.062,.357,.058);b(ink,.123,.66,.268,.28,.06,.059)
      for(const x of [-.397,.397])s(gold,x,1.176,0,.266,.19,.196);break
    case '文件堆':
      for(let i=0;i<8;i++)b(i%3?cream:blue,0,.085+.151*i,0,1.02,.144,.783,.016).rotation.y=.13*Math.sin(i)
      break
    default:
      b(kind==='福袋'?red:mint,0,.47,0,1.027,.94,1.027,.1)
      b(gold,0,.915,0,1.084,.178,1.084,.058);b(cream,0,.5,0,.154,1.041,1.042)
      for(const i of [-1,1])s(gold,i*.158,1.109,0,.22,.112,.149).rotation.z=i*.51
  }
  g.updateMatrixWorld()
  const list=[]
  g.traverse(o=>{
    if(!o.isMesh)return
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    geo.applyMatrix4(o.matrixWorld)
    const attrs=new Float32Array(geo.attributes.position.count*3)
    for(let i=0;i<attrs.length;i+=3)o.material.color.toArray(attrs,i)
    geo.setAttribute('color',new T.BufferAttribute(attrs,3));list.push(geo)
  })
  const merged=mergeGeometries(list)
  merged.computeBoundingBox();library.set(kind,merged);return merged
}
export const furniture=[]
function place(kind,x,z,angle=0){
  const geo=model(kind),root=group(furnishings,x,.055,z)
  const obj=new T.Mesh(geo,paint);root.add(obj);obj.rotation.y=angle
  const size=geo.boundingBox.getSize(new T.Vector3())
  const radius=Math.max(size.x,size.z)/2
  shadow(root,0,0,size.x*1.65,size.z*1.75)
  const hp=['大床','书架','衣柜','冰箱','街机','沙发'].includes(kind)?3:radius>.7?2:1
  const type=['闹钟','汽水','冰箱'].includes(kind)?'metal':['电视','电脑','落地灯','街机'].includes(kind)?'glass':['扶手椅','沙发','大床','文件堆'].includes(kind)?'soft':'wood'
  furniture.push({root,obj,kind,type,x,z,angle,radius,height:size.y,hp,max:hp})
}
// Keep the middle of each room open. Desks and cabinets face the aisle.
const layouts=[
'文件堆 电脑 文件堆 书架 礼盒 扶手椅 绿植 书架 彩球 木箱',
'彩球 音箱 电视 街机 礼盒 音箱 电脑 街机 鼓 汽水',
'汽水 木箱 雪人 冰箱 雪人 汽水 礼盒 雪人 彩球 冰箱',
'闹钟 落地灯 扶手椅 衣柜 绿植 礼盒 福袋 闹钟 彩球 大床',
'绿植 木箱 绿植 绿植 礼盒 绿植 福袋 绿植 鞭炮 木箱',
'糖罐 汽水 糖罐 冰箱 礼盒 糖罐 汽水 糖罐 彩球 餐桌',
'鼓 音箱 电脑 音箱 彩球 电视 鼓 音箱 鞭炮 鼓',
'鞭炮 福袋 彩球 礼盒 鼓 木箱 鞭炮 木箱 彩球 鞭炮']
const pools=[]
function randomize(list){
 const points=list.map(({x,z,angle})=>({x,z,angle}))
 for(const f of list)Object.assign(f,points.splice(Math.floor(Math.random()*points.length),1)[0])
}
shops.forEach(({s,z},i)=>{
 const kinds=layouts[i].split(' '),start=furniture.length
 const stock=[...kinds,...kinds,'鼓','鞭炮','木箱','礼盒','彩球','汽水']
 let n=0
 for(const dz of [-4.53,-2.25,2.25,4.53]){
  for(let j=0;j<6;j++)place(stock[n++],s*(9.42+j*2.22),z+dz,dz<0?0:Math.PI)
 }
 for(const x of [18.3,20.52])place(stock[n++],s*x,z,-s*Math.PI/2)
 pools.push(furniture.slice(start))
})
for(const s of [-1,1]){
  place('绿植',s*2.75,-11.89)
  place('落地灯',s*2.75,-7.9)
  place('音箱',s*2.67,-5.85)
  place('扶手椅',s*2.83,-1.98,-s*.32)
  place('汽水',s<0?-1.62:2.73,1.3)
  place('礼盒',s*2.74,6.9)
  place('落地灯',s*2.86,11.1)
}
place('闹钟',1.1,1.32);place('福袋',.2,-2.37);place('沙发',0,11.78)
const rugs=[null,...['#687897','#408ca1','#756bad'].map((bg,i)=>texture(512,1536,(c,w,h)=>{
  const line=['#ffbd61','#79eddb','#ffcc7a'][i]
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.strokeStyle=line;c.lineWidth=3
  for(const d of [10,22])c.strokeRect(d,d,w-d*2,h-d*2)
  c.translate(w/2,h/2);c.fillStyle="#fff4d8";for(let j=-3;j<=3;j++)for(const z of [-624,0,624])c.fillRect(j*66-19,z-75,38,150)
  c.globalAlpha=.09
  for(let y=-510;y<=510;y+=510){
    c.save();c.translate(0,y)
    if(i===0){
      for(const r of [110,128]){c.save();c.rotate(Math.PI/4);c.strokeRect(-r,-r,2*r,2*r);c.restore()}
      for(let j=0;j<8;j++){c.rotate(Math.PI/4);c.beginPath();c.ellipse(0,-56,25,54,0,0,Math.PI*2);c.stroke()}
    }else if(i===1){
      for(let j=0;j<6;j++){c.beginPath();c.ellipse(0,0,168,68,j*Math.PI/6,0,Math.PI*2);c.stroke()}
    }else{
      c.beginPath();c.arc(0,0,172,0,Math.PI*2);c.stroke()
      for(let j=0;j<24;j++){c.rotate(Math.PI/12);c.fillStyle=line;c.fillRect(-3,143,6,j%2?9:21)}
      c.beginPath();c.moveTo(0,-109);c.lineTo(0,0);c.lineTo(82,44);c.stroke()
    }
    c.restore()
  }
}))]
for(const side of [-1,1]){
 place('鞭炮',side*2.68,4.45)
 place('鼓',side*2.72,9)
 place('彩球',side*1.64,-12.9)
}
for(const s of [-1,1]){
 const trees=[],goods=[]
 for(const r of shops.filter(r=>r.s===s)){
  for(const k of [-1,1]){
   place(k===1?'福橘树':'樱花树',s*6,r.z+k*4.4)
   trees.push(furniture.at(-1))
   for(const [x,d,kind] of [[4.48,3.35,'木箱'],[4.26,5.57,'鞭炮'],[6.35,2.54,k>0?'汽水':'鼓']]){
    place(kind,s*x,r.z+k*d);goods.push(furniture.at(-1))
   }
  }
 }
 for(const k of [-1,1])for(let j=0;j<9;j++){
  place(['雪人','鼓','彩球','木箱','鞭炮','礼盒','糖罐','福袋','汽水'][j],s*(j%2?1.44:2.23),k*(15.5+j*2.34))
  goods.push(furniture.at(-1))
 }
 pools.push(trees,goods)
}
const centerPieces=furniture.filter(f=>Math.abs(f.x)<3&&['扶手椅','落地灯','音箱','礼盒'].includes(f.kind))
const arrangements=[
 null,
 [['电脑',-2.6],['书架',-7.7],['文件堆',-5.65],['文件堆',6.7]],
 [['扶手椅',-2.2],['落地灯',-8.6],['绿植',-5.5],['礼盒',6.7]],
 [['闹钟',-2.29],['音箱',-8.6],['落地灯',-5.45],['福袋',6.7]]
]
const details=[null,group(house),group(house),group(house)]
for(const s of [-1,1])for(const z of [-9.5,-3.6,4.83,9]){
  const x=s*3.76
  const o=group(details[1],x,1.53,z)
  ball(o,red,0,0,0,.37,.42,.37)
  for(const d of [-1,1])disk(o,gold,0,d*.36,0,.2,.11)
  const l=group(details[2],x,1.49,z)
  ball(l,material(0x75ffe6,true),0,0,0,.17);ring(l,0x6aebff,0,0,0,.44,.032).rotation.x=.43
  const star=group(details[3],x,1.49,z)
  symbol(star,gold,0,0,0,.37).rotation.x=-.7
}
details.slice(1).forEach(bake)
export function dress(n){
  mat.material.map=rugs[n]
  for(const f of centerPieces){
    if(f.z>9)continue
    const index=f.z<-7?1:f.z<-4?2:f.z<0?0:3
    const [kind,z]=arrangements[n][index]
    const geo=model(kind),sz=geo.boundingBox.getSize(new T.Vector3())
    f.kind=kind;f.z=z;f.obj.geometry=geo;f.height=sz.y;f.radius=Math.max(sz.x,sz.z)/2
    f.max=f.radius>.72?2:1
    f.type=['闹钟'].includes(kind)?'metal':['电脑','落地灯'].includes(kind)?'glass':['文件堆','扶手椅'].includes(kind)?'soft':'wood'
    f.angle=index===0?-.22*Math.sign(f.x):0
  }
  floor.children.forEach(o=>{if(o.material.vertexColors)o.material.color.setHex([0,0xffefe2,0x95dfff,0xcba9ff][n])})
  details.slice(1).forEach((o,i)=>o.visible=i===n-1)
  furnishings.userData.theme=n
}
export function resetFurniture(){
  pools.forEach(randomize)
  for(const f of furniture){
    f.root.visible=true;f.root.position.set(f.x,.055,f.z);f.hp=f.max;f.drop=null
    f.obj.rotation.set(0,f.angle,0);f.obj.scale.setScalar(1)
    f.wobble=0;f.flying=false
  }
}
export function displayHouse(active,stage,player,yaw,extent){
  house.visible=active
  if(!active)return
  trim.visible=stage===1
  details.slice(1).forEach((o,i)=>o.visible=stage<2&&furnishings.userData.theme===i+1)
  horizontal.visible=false;trim.scale.y=.22
  clockFace.visible=stage===3
  floor.visible=stage<2
  floor.scale.set(stage?1:1.84,1,stage?1:2.58)
  platform.visible=stage>=2
  if(stage>=2){
    platform.scale.set(extent/8,1,extent/8)
    for(const o of decks)o.visible=o===decks[stage-2]
  }
  for(const p of pillars)p.root.visible=stage===2
  for(const f of furniture){
    f.root.visible=(stage?!at(f)&&Math.abs(f.z)<14&&Math.abs(f.x)<4:at(f)===at(player))&&(f.hp>0||f.flying)&&stage<2&&(stage===0||f.flying||Math.abs(f.x)>5.6||Math.abs(f.z)>7.9)
    if(!f.root.visible||f.flying)continue
    if(!stage&&Math.abs(f.x-player.x)+Math.abs(f.z-player.z)>29){f.root.visible=false;continue}
    const dx=f.x-player.x,dz=f.z-player.z
    const depth=dz*Math.cos(yaw)+dx*Math.sin(yaw)
    const blocked=depth>0&&depth<11&&Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<f.radius+1.12
    if(blocked){f.root.visible=false;continue}
    f.obj.scale.y=1*(1-.085*(f.max-f.hp))*(1-.26*f.wobble)
    f.obj.rotation.z=Math.sin(f.wobble*10)*f.wobble*.34+(f.max-f.hp)*.086
  }
}

