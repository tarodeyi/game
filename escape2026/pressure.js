import {group,box,ball,ring,disk,rod,symbol,bake,material,texture,plane,boss} from './world.js'
export const levels=[
  null,
  {name:'加班打印机',hp:340,tip:'躲开三连拳，砸烂加班单',color:'#ff8859'},
  {name:'内耗乌云',hp:390,tip:'引乌云撞金柱，眩晕时伤害翻倍',color:'#6dffec'},
  {name:'截止日魔王',hp:440,tip:'闪过时针，技能恢复加快',color:'#ffd668'},
  {name:'账单鳄鱼',hp:410,tip:'避开成排账单，引鳄鱼撞柱',color:'#71fabe'},
  {name:'消息炸弹',hp:425,tip:'走出消息圈，留意交叉扫线',color:'#ffa1cb'}
]
const shell=boss.body,base=shell.children.filter(o=>!boss.fists.includes(o)&&!boss.eyes.includes(o)&&!boss.brows.includes(o))
const cream=0xfff2ce,red=0xec3551,dark=0x241c42,gold=0xffb634,cyan=0x47eadb
const masks=[null,group(shell),group(shell),group(shell)]
const props=[]
function label(p,text,bg,fg,y,z,w,h){
  const map=texture(384,112,(c,W,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
    c.font='900 86px Arial, sans-serif';c.fillText(text,W/2,H*.55,W-16)
  })
  return plane(p,map,0,y,z,w,h)
}
{
  const p=masks[1]
  box(p,0x79304c,0,1.34,0,3.26,2.13,1.72,.32)
  box(p,0xff6652,0,1.39,.05,3.31,1.83,1.78,.24)
  box(p,dark,0,1.37,.85,2.74,1.12,.37,.19)
  box(p,0x452445,0,2.29,0,2.75,.18,1.21,.065)
  for(let i=0;i<3;i++){
    const paper=group(p,(i-1)*.48,2.57,-.21+i*.15)
    paper.rotation.z=(1-i)*.3
    box(paper,cream,0,0,0,1.39,1.3,.067)
    for(let j=0;j<3;j++)box(paper,0xc9786e,0,.42-.18*j,.039,1-j*.14,.066,.019)
  }
  box(p,0x922243,0,2.19,.86,2.04,.62,.22,.08)
  label(p,'99+', '#922243','#fff0a6',2.21,.984,1.48,.52)
  for(const s of [-1,1]){
    box(p,dark,s*.73,.25,0,.68,.44,1.13,.15)
    box(p,0xf8c040,s*1.38,2.08,.94,.23,.09,.07)
    box(p,cream,s*.33,.63,.87,.66,.39,.19,.045).rotation.z=s*.45
  }
  box(p,red,0,.34,1.01,.345,.53,.145,.035)
  box(p,0xffb337,0,.62,1.03,.305,.3,.162,.045).rotation.z=.78
  for(let j=-1;j<=1;j++)box(p,cream,j*.196,.994,1.061,.167,.13,.032,.021)
}
{
  const p=masks[2]
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    ball(p,j%2?0x6b5cb7:0x574295,Math.sin(a)*1.17,1.51+Math.cos(a)*.86,-.06,.77,.77,.69)
  }
  ball(p,0x3c316f,0,1.42,.29,1.57,1.24,.81)
  ball(p,0x211d4c,0,1.4,.55,1.36,.82,.517)
  for(const s of [-1,1]){
    const horn=group(p,s*1.22,2.37,0);horn.rotation.z=-s*.5
    disk(horn,cyan,0,.29,0,.182,.63,6);disk(horn,gold,0,.52,0,.214,.18,6)
    ball(horn,cyan,0,.77,0,.13,.236,.13)
    for(let i=0;i<3;i++)ball(p,0x4c3d8d,s*(.39+i*.32),.46-i*.044,0,.18,.43,.27)
  }
  for(let j=-1;j<=1;j++)box(p,cyan,j*.2,1.015,1.056,.244,.072,.065).rotation.z=j?-.62:.62
  const halo=group(shell,0,2.85,0);props.push(halo)
  ring(halo,material(cyan,true),0,.35,0,.92,.045)
  for(let i=0;i<3;i++)symbol(halo,gold,Math.sin(i*2.094)*.92,.35,Math.cos(i*2.094)*.92,.14)
  bake(halo)
}
{
  const p=masks[3]
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const feather=group(p,s*(1.35+i*.237),1.65+i*.27,-.45)
      feather.rotation.z=-s*(1.36-i*.23)
      box(feather,i===1?0xed7454:gold,0,0,0,.48,1.48,.32,.132)
      box(feather,cream,0,.4,.17,.145,.55,.045)
    }
    ball(p,0x772258,s*.77,.33,0,.43,.33,.51)
    disk(p,gold,s*.93,2.86,0,.545,.27).rotation.z=-s*.62
  }
  disk(p,0xbd3647,0,1.57,0,1.5,1.45,48).rotation.x=Math.PI/2
  disk(p,dark,0,1.57,.76,1.32,.31,48).rotation.x=Math.PI/2
  ring(p,gold,0,1.57,.84,1.359,.111).rotation.x=0
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    box(p,i%3?cream:gold,1.15*Math.sin(a),1.57+1.15*Math.cos(a),.953,.079,i%3?.13:.25,.049).rotation.z=-a
  }
  for(let j=-1;j<=1;j++){
    const tooth=group(p,j*.432,3.03,0);tooth.rotation.z=-j*.32
    box(tooth,gold,0,0,0,.39,j?.65:.92,.3,.057)
    ball(tooth,red,0,j?.33:.51,0,.116)
  }
  box(p,gold,0,2.85,0,1.43,.21,.36,.035)
  label(p,'2026','#241c42','#ffcc53',2.17,.941,1.51,.423)
  box(p,red,0,.91,.94,.51,.139,.067,.042)
  for(const s of [-1,1])box(p,cream,.17*s,.911,1,.11,.166,.064)
}
{
 const p=group(shell);masks.push(p)
 box(p,0x249577,0,1.46,0,3,2.12,1.69,.49)
 for(const s of [-1,1]){
   ball(p,0x39bd74,s*.68,1.86,.25,.69,.99,.69)
   ball(p,dark,s*.68,1.51,.84,.54,.45,.2)
   ball(p,0x1e685b,s*.84,.21,0,.51,.32,.62)
   box(p,cream,s*1.32,2.4,0,.66,1.13,.128).rotation.z=-s*.38
   box(p,red,s*1.39,2.57,.08,.44,.09,.033)
 }
 box(p,cream,0,.45,1.11,2.65,.45,1.35,.2)
 box(p,0x712d46,0,.699,1.28,2.59,.46,1,.15)
 box(p,0x51d880,0,1,1.25,2.82,.52,1.36,.22)
 for(const x of [-.94,-.49,.49,.94])box(p,cream,x,.746,1.8,.178,.237,.17,.04)
 for(const x of [-.62,.62])ball(p,0x176053,x,1.22,1.63,.103,.053,.127)
 disk(p,gold,0,2.55,.45,.454,.22).rotation.x=1.57
 symbol(p,cream,0,2.55,.59,.26)
}
{
 const p=group(shell);masks.push(p)
 ball(p,0x623186,0,1.49,0,1.6,1.51,1.07)
 box(p,dark,0,1.4,.76,2.54,1.23,.545,.284)
 box(p,0xfd3b64,0,2.49,.68,2,.823,.55,.21)
 label(p,'999+','#fd3b64','#fff4cb',2.5,.97,1.59,.54)
 rod(p,gold,[0,2.92,0],[.34,3.49,0],.095);symbol(p,0xffdc44,.36,3.5,0,.321)
 for(const x of [-1,1]){
  ball(p,0xff6e8e,x*1.445,1.77,0,.29,.58,.5)
  ball(p,dark,x*.72,.237,0,.445,.289,.52)
 }
 for(let j=-1;j<=1;j++)ball(p,cream,j*.27,1,.986,.074)
}
for(const m of masks.slice(1))bake(m)
const gloves=boss.fists.map(f=>f.children.map(o=>o.material))
const eyes=boss.eyes.map(o=>o.material),brows=boss.brows.map(o=>o.material)
let show=-1
export function skin(n,t){
  props[0].rotation.y=t*2.5
  if(show===n)return
  show=n
  base.forEach(o=>o.visible=!n)
  masks.slice(1).forEach((o,i)=>o.visible=n===i+1)
  props[0].visible=n===2
  boss.fists.forEach((o,i)=>{
    o.children.forEach((q,k)=>q.material=n===2?material([0x3e337f,0x7760cb,cyan][k]):n===3?material([0x952859,0xf48826,0xffce59][k]):gloves[i][k])
    boss.eyes[i].material=n===2?material(cyan,true):eyes[i]
    boss.eyes[i].position.z=n===2?1.13:1.087
    boss.brows[i].position.z=n===2?1.14:1.092
    boss.brows[i].material=n===2?material(0x91fbfb):n===3?material(gold):brows[i]
  })
}
