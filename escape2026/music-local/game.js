import {shops,at,travel,showRooms} from './rooms.js'
const route=[]
function navigate(r){
 if(paused||state!=='clean')return
 target=null;route.length=0;tapTime=dashTime=0
 const a=at(player)
 if(a)route.push({x:a.s*9.2,z:player.z},{x:a.s*9.2,z:a.z},{x:a.s*6.45,z:a.z})
 else if(Math.abs(player.x)>7.4)route.push({x:Math.sign(player.x)*6.5,z:player.z})
 if(r){
  route.push({x:r.s*6.45,z:r.z},{x:r.s*9.6,z:r.z})
  tip(r.name+' · '+r.reward.skill+' · 首砸掉落',2.6)
 }
}
import {street,daylight} from "./street.js"
import {T,scene,renderer,camera as ortho,room,decor,focus,danger,boss,bunny,makeItem,view,render,ring,material,city} from './world.js'
import {fortune,renderSlip} from './fortune.js'
import {dress,furniture,displayHouse,resetFurniture} from './house.js'
import {levels,skin} from './pressure.js'
import {tension,skillSound,cue,unlock,tone,sound,frenzy,suspend} from './sound.js'
import {missile,wave,scatter,updateFX,clearFX} from './effects.js'
import {createBattle} from './battle.js'
const $=id=>document.getElementById(id)
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const lerp=T.MathUtils.lerp
const fx=$('fx'),ctx=fx.getContext('2d')
const lens=new T.PerspectiveCamera(54,1,.09,95)
let camera=ortho,zoom=11
let W,H,dpr,quality=1
const coords=new T.Vector3()
function screen(x,y,z){
  coords.set(x,y,z).applyMatrix4(camera.matrixWorldInverse)
  if(coords.z>=-.1)return [-999,-999]
  coords.applyMatrix4(camera.projectionMatrix)
  return [(coords.x+1)*W/2,(1-coords.y)*H/2]
}
function resize(){
  W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio,1.6,Math.sqrt(1400000/(W*H)))
  renderer.setPixelRatio(dpr*quality);renderer.setSize(W,H,false)
  fx.width=W*dpr;fx.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
}
resize()
addEventListener('resize',resize)

const gifts=[
  ['wealth','财富','💰',8,'金币风暴','金币连续砸落，覆盖一大片区域'],
  ['brave','勇气','🔥',6,'烈焰巨锤','召唤巨锤，砸出火焰冲击波'],
  ['cat','小猫','🐱',12,'猫猫军团','五只猫咪轮番扑向目标'],
  ['ice','冷静','❄️',12,'冰封时刻','冰碎家具，冻结敌人和飞行物三秒'],
  ['bolt','活力','⚡',7,'闪电连击','闪电穿梭，打出六次连击'],
  ['free','自由','🌪️',8,'龙卷旋风','旋转三秒，卷起碎片并持续攻击'],
  ['love','爱情','💗',10,'爱心守护','四秒护盾，反弹伤害并震开周围物品'],
  ['dream','梦想','🌠',15,'流星坠落','流星落地，造成大范围重创'],
  ['joy','快乐','🎆',6,'烟花火箭','发射五枚追踪火箭'],
  ['luck','好运','🍀',9,'幸运抽奖','随机获得双倍伤害、无敌或爆炸'],
  ['pc','电脑','💻',7,'键盘机关枪','八连发，扫射前方目标'],
  ['pie','大饼','🥞',8,'回旋飞饼','来回弹射三次'],
  ['bill','账单','🧾',11,'巨额账单','扣除敌人当前生命的 22%，至少 34 点'],
  ['cloud','内耗','☁️',12,'镜像分身','分身在五秒内重复挥锤伤害'],
  ['health','健康','❤️',0,'','生命上限加两颗心'],
  ['shield','平安','🛡️',0,'','每隔 15 秒抵挡一次伤害'],
  ['mind','智慧','🧠',0,'','技能冷却缩短 20%'],
  ['chain','坚持','✊',0,'','连续命中逐渐增伤，最高 50%'],
  ['hope','希望','🌈',0,'','倒下时复活一次，恢复三颗心'],
  ['speed','速度','👟',0,'','移动和挥锤加快 25%'],
  ['crit','幸运星','⭐',0,'','每次攻击有 25% 几率双倍伤害'],
  ['food','美食','🍰',0,'','挥锤命中时有机会补一颗心']
].map(([id,name,icon,cd,skill,desc])=>{
  const label=document.createElement('button')
  label.className='tag loot'+(cd?'':' passive')
  label.textContent=icon+' '+(skill||name)
  label.hidden=true;$('labels').append(label)
  const item={id,name,icon,cd,skill,desc,label,root:makeItem(id,false,true),left:0,status:'hidden'}
  label.onpointerdown=e=>{e.stopPropagation();if(!paused)seek(item)}
  return item
})
const combos=[
  ['wealth','luck','一夜暴富'],['brave','bolt','雷火神锤'],['cat','joy','烟花猫猫队'],
  ['ice','dream','冰河陨石'],['free','brave','烈焰龙卷风'],['love','cat','猫猫守护神']
]
const has=id=>bag.some(q=>q.id===id)
const synergy=()=>combos.filter(([a,b])=>has(a)&&has(b)).map(p=>p[2])
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const player=bunny.root.position,enemy=boss.root.position
const keys=new Set(),axis={x:0,z:0},sparks=[],events=[]
const active=()=>bag.filter(q=>q.cd)
const passive=()=>bag.filter(q=>!q.cd)
const playing=()=>state==='clean'||state==='fight'
let maxHp=levels[1].hp,lootLeft=0,steer=0,dashAngle=0,tapTime=0,dashQueue=0,queued=null,frameAvg=16
let marathon=false,round=1
const zone=n=>[0,1,2,3,2,3][n]
let padRect=null,theme=1,reliefLeft=0,breaks=0,hammerCount=0,impactGlow=0
const ticks=Array.from({length:10},()=>{const el=document.createElement('i');$('ticks').append(el);return el})
const relieved=[null,['准点下班！','消息免打扰！','下班啦！'],['不纠结了！','放过自己！','云散了！'],['慢一点也行！','不赶了！','时间归我！'],['一笔勾销！','免单！','结清了！'],['静音！','清空未读！','耳根清净！']]
function relief(message){
  reliefLeft=.69
  const e=$('release')
  e.hidden=false;e.textContent=message
  e.getAnimations().forEach(a=>a.cancel())
  e.animate([{scale:'.68',opacity:0},{scale:'1.12',opacity:1,offset:.21},{scale:'1',opacity:1,offset:.7},{scale:'1.03',opacity:0}],{duration:690,fill:'forwards'})
}
function choose(n){
  theme=n
  for(const b of document.querySelectorAll('[data-theme]'))b.setAttribute('aria-pressed',Number(b.dataset.theme)===theme)
  $('start').lastChild.nodeValue='挑战'+levels[theme].name
  $('start').style.background=['','linear-gradient(#fff6a7,#ffc737,#ff9a29)','linear-gradient(#edfff0,#83f1ce,#36beba)','linear-gradient(#ffe3ff,#ffa8c9,#ff88b3)'][zone(theme)]
}
for(const b of document.querySelectorAll('[data-theme]'))b.onclick=()=>{choose(Number(b.dataset.theme));tone(560,950,.12)}
choose(1)
const setText=(id,v)=>{const e=$(id);if(e.textContent!==String(v))e.textContent=v}
const show=(id,on)=>{const e=$(id);if(e.hidden===!!on)e.hidden=!on}
let state='home',clock=0,elapsed=0,paused=false,shake=0,finish=0,play=0,stage=0
let seconds=0,life=6,hp=maxHp,charge=0,flight=0,chargeKick=0,pace=0,walk=0,invul=0,swing=0,hitFlash=0
let held=false,target=null,action=null,yaw=0,smashed=0,combo=0,best=0,comboTime=0,hitStop=0
let notice='',noticeLeft=0,bag=[],dash=0,dashTime=0,direction=0,guard=0,spin=0,mirror=0,double=0,shield=0,revived=false
let selected=null,transition=0,melee=0,drift=null,singleHit=false

let warning='',warnLeft=0
const battle=createBattle({player,enemy,tip,dashing:()=>dashTime>0,thud:()=>tone(113,37,.16,'triangle',.095),warn:(text,duration)=>{warning=text;warnLeft=duration},hurt,shake:v=>shake=v,active:()=>state==='fight'})
const aura=ring(scene,material(0xffd759,true).clone(),0,.18,0,1.25,.058)
const twin=bunny.root.clone(),twinArm=twin.children[bunny.root.children.indexOf(bunny.body)].children[bunny.body.children.indexOf(bunny.arm)]
scene.add(twin)
const decorations=[['alarm',-2.97,1.46],['pc',3.19,-.19],['cat',2.41,3.32],['luck',-3.75,-1.69]].map(([id,x,z])=>{
  const obj=makeItem(id,id==='pc'||id==='alarm')
  obj.root.position.set(x,0,z);obj.root.scale.setScalar(1.22);return obj
})
danger.visible=false
function pose(dt){
  const home=state==='home',fight=state==='fight',finale=state==='charge'||state==='launch'||state==='won'
  skin(home||state==='clean'?theme:fight||state==='lost'&&stage?stage:0,clock)
  const rest=state==='clean'||home
  const wave=Math.sin(clock*2.9)
  if(home){
    player.set(-.72,0,2.18);bunny.root.rotation.y=.12
    enemy.set(1.22,.74,-2.65);boss.root.rotation.y=-.19
  }
  const bs=home?1.21:finale?1.21:1.02
  bunny.root.scale.setScalar(bs)
  bunny.body.position.y=.035*wave+.097*pace*Math.abs(Math.sin(walk))+.14*chargeKick
  bunny.head.rotation.z=(home?-.104:0)+.036*wave+pace*.069*Math.sin(walk)
  bunny.feet.forEach((f,i)=>{
    const s=Math.sin(walk+i*Math.PI)
    f.position.z=.205*pace*s;f.position.y=.22+.167*pace*Math.max(s,0)
    f.rotation.x=s*pace*.43
    bunny.ears[i].rotation.z=(i?-.22:.28)+.055*wave+.07*s*pace
  })
  const smash=swing>0?Math.sin((1-swing)**.642*Math.PI):0
  bunny.arm.rotation.x=smash*1.59+(home?.12:0)
  if(state==='launch'&&elapsed>1.48){
    const r=clamp((elapsed-1.48)/.6)
    bunny.root.rotation.y=Math.PI*(1-r)+.12*r
    player.x=lerp(-.72,0,r)
    player.y=.68*Math.abs(Math.sin((elapsed-1.48)*4.75))
    bunny.head.rotation.z=.11*Math.sin(elapsed*7)
    bunny.arm.rotation.z=-.6+.45*Math.cos(elapsed*8)
  }
  if(state==='launch'&&elapsed<.25){
    const lunge=clamp(elapsed/.25)**2
    player.set(-.72+lunge*1.62,Math.sin(Math.PI*lunge)*.83,2.62-lunge*3.33)
    bunny.root.rotation.y=Math.PI-.28+.28*lunge
  }
  if(state!=='launch'||elapsed<1.48)bunny.arm.rotation.z=home?-1.1+.045*wave:-.3
  bunny.hammer.scale.setScalar(1+charge/99+chargeKick*.12+Math.min(.95,combo*.032)+melee)
  bunny.body.rotation.x=smash*.16+(dashTime>0?.33:0)
  bunny.body.scale.set(1,1-.085*hitStop/.033,1)
  const scale=home?.96:state==='clean'?.83:fight?(1.07+stage*.052)*(1-.7*clamp(transition/.51)**2):1
  const flying=state==='launch'?clamp((elapsed-.25)/1.23):0
  const k=scale*(1-flying*.79)
  boss.root.scale.set(k*(1+hitFlash*.115),k*(1-hitFlash*.17),k*(1+hitFlash*.05))
  boss.body.position.z=-hitFlash*.21
  boss.body.position.y=.085*Math.sin(clock*2)+hitFlash*.18
  boss.body.rotation.x=home?-.1:fight?-.17:rest?-.07:-.32
  boss.body.rotation.z=.035*wave+hitFlash*.104
  const aboutToStrike=fight&&battle.imminent()
  boss.fists.forEach((f,i)=>{
    const sign=i?1:-1
    f.position.y=1.04+Math.sin(clock*3+i*3)*.19+(home?.12:0)
    f.position.z=.465+(aboutToStrike?.59:0)
    boss.brows[i].rotation.z=(rest?-.13:.43)*sign
    boss.eyes[i].scale.y=home?.187:rest?.055:finale?.09:.233
  })
  if(fight)boss.root.rotation.y=Math.atan2(player.x-enemy.x,player.z-enemy.z)
  if(fight&&(battle.stunned||battle.reeling))boss.body.rotation.z=.48
  if(fight&&battle.frozen)boss.body.rotation.z=0
  if(spin>0||!stage&&combo>=20&&swing>0)bunny.body.rotation.y=clock*15
  else bunny.body.rotation.y=0
  twin.visible=mirror>0
  if(twin.visible){twin.position.copy(player);twin.position.x-=1.44;twin.rotation.y=bunny.root.rotation.y;twinArm.rotation.copy(bunny.arm.rotation)}
  aura.visible=guard>0||invul>0||dashTime>0||spin>0||combo>=30
  aura.material.color.setHex(invul>0?0x94ffea:0xffd759)
  aura.position.copy(player);aura.position.y=.27+.1*Math.cos(clock*7)
  aura.scale.setScalar(spin>0?2.66:1)
  decorations.forEach((q,i)=>{
    q.root.visible=home;q.model.rotation.set(-.16,Math.sin(clock*1.7+i)*.24,0)
    q.model.position.y=.72+.07*Math.sin(clock*2+i)
  })
  for(const q of gifts){
    const drop=state==='clean'&&q.status==='floor'&&at(q)===at(player),orbit=state==='charge'&&q.status==='packed'
    const {root,base,model}=q.root
    root.visible=drop||orbit
    if(!drop&&!q.label.hidden)q.label.hidden=true
    if(!root.visible)continue
    base.visible=drop;model.rotation.set(-.43,Math.sin(clock*2)*.25+yaw,0)
    model.position.y=.77+.12*Math.sin(clock*3)
    if(orbit){
      const a=clock*1.96+bag.indexOf(q)*Math.PI*2/bag.length
      root.position.set(3*Math.sin(a),3.91+.41*Math.sin(a*2),1.38+Math.cos(a)*1.7)
      root.scale.setScalar(.63)
    }else{
      root.position.set(q.x,.08,q.z);root.scale.setScalar(.85)
      const [rawX,y]=screen(q.x,1.98,q.z)
      const x=rawX
      const outside=distance(q,player)>10||y<H*.16||y>H*.735||x<28||x>W-28
      if(q.label.hidden!==outside)q.label.hidden=outside
      if(outside)continue
      const half=Math.min(W*.16,61)
      q.label.style.transform='translate3d('+Math.round(clamp(x,half+3,W-half-3))+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)'
    }
  }
  focus.visible=state==='clean'&&!!target&&target.hp>0
  if(focus.visible){focus.position.set(target.x,.169,target.z);focus.scale.setScalar(1.25*target.radius+ .36)}
}
function burst(x,y,colors,size=1){
  const color=colors[Math.floor(Math.random()*colors.length)]
  const n=56
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2,r=(.44+.56*Math.random())*size
    sparks.push({x,y,dx:Math.cos(a)*r,dy:Math.sin(a)*r,age:0,life:.85+Math.random()*.66,color})
  }
}
let nextFire=0,emptySky=false
function skyFX(dt){
  const home=false,party=state==='won'||state==='launch'&&elapsed>1.35
  if(!home&&!party&&!sparks.length&&emptySky&&!impactGlow&&state!=='charge')return
  emptySky=!home&&!party&&!sparks.length&&!impactGlow&&state!=='charge'
  ctx.clearRect(0,0,W,H)
  const unit=Math.min(W,H*.72)
  if(impactGlow>0){
    const {x,z}=stage?enemy:player
    const [sx,sy]=screen(x,stage?1.65:1.38,z),size=unit*(.244-impactGlow*.112)
    ctx.save();ctx.translate(sx,sy)
    ctx.globalAlpha=impactGlow
    for(let i=0;i<15;i++){
      ctx.rotate(2*Math.PI/15);ctx.fillStyle=i%2?'#fff9ce':'#ffce39'
      ctx.beginPath();ctx.moveTo(-2,size*.49);ctx.lineTo(0,size*(i%3?.82:1.14));ctx.lineTo(3,size*.49);ctx.fill()
    }
    ctx.restore()
  }
  if(party||state==='charge'){
    ctx.save()
    const light=ctx.createLinearGradient(0,0,0,H*.56)
    light.addColorStop(0,'#ed344149');light.addColorStop(1,'#fe653500')
    ctx.fillStyle=light;ctx.fillRect(0,0,W,H*.56)
    for(const side of [-1,1]){
      const u=unit*.086
      ctx.save();ctx.translate(W/2+side*unit*.402,H*.175)
      ctx.rotate(.1*Math.sin(clock*2+side))
      ctx.strokeStyle='#ffe59e';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(0,-H*.26);ctx.lineTo(0,u*1.71);ctx.stroke()
      for(let j=0;j<3;j++){
        ctx.beginPath();ctx.ellipse(0,0,u*(.88-.285*j),u*.93,0,0,Math.PI*2)
        if(!j){ctx.fillStyle='#ef3042';ctx.fill()}
        ctx.strokeStyle='#ffaf4b';ctx.stroke()
      }
      ctx.fillStyle='#ffd376'
      for(const z of [-.96,.8])ctx.fillRect(-u*.46,z*u,u*.92,u*.17)
      for(let j=-2;j<=2;j++)ctx.fillRect(j*u*.074,1.17*u,u*.05,.55*u)
      ctx.restore()
    }
    if(party){
      for(let i=0;i<86;i++){
        const q=clock*(.15+i%5*.023)+i*.719
        const x=W*((i*.618)%1)+Math.cos(q*11)*14,y=H*(q%1)
        ctx.fillStyle=['#ffd24f','#ff685b','#ffeda4','#77f4ee'][i%4]
        ctx.save();ctx.translate(x,y);ctx.rotate(q*12);ctx.fillRect(-2,-4,4,9*Math.cos(q*16));ctx.restore()
      }
    }
    ctx.restore()
  }
  if(home||party){
    for(let i=0;i<93;i++){
      const x=((i*19.391)%1)*W,y=((i*67.839)%1)*H*.42
      const r=(.7+.52*Math.cos(i+clock*2.3))*(i%7===0?2.2:1)
      ctx.fillStyle='#ffedb7';ctx.fillRect(x-r,y-.54,2*r,1.08);ctx.fillRect(x-.54,y-r,1.08,2*r)
    }
    nextFire-=dt
    if(nextFire<=0){
      const side=Math.random()>.5?1:-1
      burst(W/2+side*(.29+Math.random()*.2)*unit,H*(.06+Math.random()*.243),['#ffbc57','#ff8a91','#81fff2','#ffe89b'],.14+Math.random()*.105)
      nextFire=party?.28:1.25
    }
  }
  ctx.globalCompositeOperation='lighter'
  for(let i=sparks.length-1;i>=0;i--){
    const s=sparks[i];s.age+=dt
    if(s.age>s.life){sparks.splice(i,1);continue}
    const t=s.age/s.life,v=1-(1-t)**3,u=1-(1-Math.max(0,t-.054))**3
    ctx.globalAlpha=(1-t)**.83
    ctx.strokeStyle=s.color;ctx.lineWidth=1.65
    ctx.beginPath();ctx.moveTo(s.x+unit*s.dx*u,s.y+unit*(s.dy*u+.069*t*t))
    ctx.lineTo(s.x+unit*s.dx*v,s.y+unit*(s.dy*v+.069*t*t));ctx.stroke()
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  if(home){
    const g=ctx.createLinearGradient(0,H*.684,0,H)
    g.addColorStop(0,'#190d3900');g.addColorStop(1,'#1f103de6')
    ctx.fillStyle=g;ctx.fillRect(0,H*.684,W,H*.316)
  }
}

// North stays fixed. The white arrow follows the direction at the top of the screen.
const map=$('map'),ink=map.getContext('2d')
$('guide').onclick=()=>{
 if(paused||state!=='clean')return
 pause(true);$('help').hidden=true
 const panel=$('atlas')
 $('stores').replaceChildren(...shops.map(r=>{
   const b=document.createElement('button')
   b.style.cssText='background:#fff2ce;color:#273957;border-radius:13px;min-height:10vh;font-size:min(3.6vw,2.1vh);flex-direction:column'
   b.innerHTML='<b>'+r.id+' · '+r.name+(r===at(player)?'（当前）':'')+'</b><span>'+r.reward.icon+' '+r.reward.skill+'</span>'
   b.onclick=()=>{panel.close();pause(false);if(at(player)!==r)navigate(r)}
   return b
 }))
 panel.onclose=()=>{if(paused)pause(false)}
 panel.showModal()
}
let mapNext=0
$('door').onclick=()=>navigate(at(player)?null:nearest(shops.map(r=>({...r,x:r.s*8}))))
function drawMap(){
  if(clock<mapNext)return
  mapNext=clock+.072
  if(state!=='clean')return
  ink.setTransform(3.81818,0,0,2.72222,84,98);ink.clearRect(-22,-36,44,72)
  ink.fillStyle=['','#a43351','#227a81','#653487'][zone(theme)];ink.fillRect(-8,-36,16,72)
  for(const r of shops){
    const here=at(player)===r,done=!furniture.some(f=>at(f)===r&&f.hp>0)
    ink.fillStyle=done?'#139575':here?'#cc713f':'#38527a'
    ink.fillRect(r.s*15-6.75,r.z-5.65,13.5,11.3)
    ink.fillStyle='#ffedb2';ink.fillRect(r.s*8-.35,r.z-1,.7,2)
    ink.font='bold 7px Arial';ink.textAlign='center'
    if(!here||done)ink.fillText(done?'✓':r.id,r.s*15,r.z+2.5)
  }
  for(const f of furniture)if(f.hp>0&&at(f)===at(player)){ink.fillStyle='#ffeed599';ink.fillRect(f.x-.28,f.z-.28,.56,.56)}
  for(const q of gifts)if(q.status==='floor'&&at(q)===at(player)){
    ink.beginPath();ink.arc(q.x,q.z,.82,0,Math.PI*2);ink.fillStyle=q.cd?'#ffda40':'#6fffd9';ink.fill()
  }
  ink.save();ink.translate(player.x,player.z);ink.rotate(-yaw)
  ink.beginPath();ink.moveTo(0,-2);ink.lineTo(1.44,1.4);ink.lineTo(0,.9);ink.lineTo(-1.44,1.4);ink.closePath()
  ink.lineWidth=.62;ink.strokeStyle='#301137';ink.stroke();ink.fillStyle='white';ink.fill();ink.restore()
}
map.onpointerdown=e=>{
  if(paused||state!=='clean')return
  const b=map.getBoundingClientRect()
  const p={x:44*(e.clientX-b.x)/b.width-22,z:72*(e.clientY-b.y)/b.height-36}
  const dest=Math.abs(p.x)>7?nearest(shops.filter(r=>r.s*p.x>0).map(r=>({x:r.s*15,z:r.z,r})),p)?.r:null
  if(dest!==at(player)){navigate(dest);return}
  const q=nearest(gifts.filter(q=>q.status==='floor'&&at(q)===at(player)),p),f=nearest(available(),p)
  if(q&&distance(p,q)<1.85)seek(q)
  else if(f)seek(f)
  else if(q)seek(q)
}
function draw(dt){
  view(W,H,play,finish,shake,clock)
  const inside=playing()||state==='lost'&&stage>0
  const home=state==='home',day=inside||home
  daylight(day);camera=day?lens:ortho
  room.visible=!day;decor.visible=false
  displayHouse(inside,zone(stage),player,yaw,battle.extent)
  if(day){
    const a=W/H,fight=inside&&stage>0
    const gapX=Math.abs(enemy.x-player.x),gapZ=Math.abs(enemy.z-player.z)
    const d=home?Math.max(12,7.85/a):fight?Math.max(12,7.6/a,(gapX+4.65)/a+gapZ*.42,9+gapZ*.72):Math.max(at(player)?12:10.6,6.55/a)
    zoom=fight?lerp(zoom,d,1-Math.exp(-dt*10)):d
    const pitch=home?.118:fight?.415:at(player)?.44:.31
    const shoulder=!home&&!fight&&at(player)?0:Math.min(1.05,zoom*a*.17)
    const x=home?0:fight?(enemy.x+player.x)*.5:player.x+Math.cos(yaw)*shoulder
    const z=home?1.55:fight?(enemy.z+player.z)*.5:player.z-Math.sin(yaw)*shoulder
    const h=home?2.39:fight?1.17:1.14
    const radius=zoom*Math.cos(pitch)
    lens.aspect=a;lens.fov=home?48:54
    lens.position.set(x+Math.sin(yaw)*radius+Math.min(.07,shake*.4)*Math.sin(clock*83),h+zoom*Math.sin(pitch),z+Math.cos(yaw)*radius)
    lens.rotation.set(-pitch+(home?.042:fight?.005:.062),yaw,0,'YXZ')
    lens.updateProjectionMatrix();lens.updateMatrixWorld()
  }
  if(!day){
    camera=lens;lens.aspect=W/H;lens.fov=46
    const range=Math.max(13,8.9*H/W)
    lens.position.set(0,4.75,range)
    lens.lookAt(0,2.45,0);lens.updateProjectionMatrix();lens.updateMatrixWorld()
  }
  street.scale.setScalar(state==="clean"?2.38:1)
  if(day)street.children.slice(2).forEach((o,i)=>{
    const a=i*Math.PI/2
    o.visible=-(Math.sin(a)*lens.position.x+Math.cos(a)*lens.position.z)<15.6*street.scale.x
  })
  if(state==='clean')boss.root.visible=!at(player)
  showRooms(state==="clean",player,lens.position);pose(dt);render(camera);skyFX(dt);drawMap()
}
function tip(text,sec=1.7){notice=text;noticeLeft=sec}
let lastPop=-1
function pop(text,p,color='#fff5a6'){
  if((text.startsWith('再砸')||text==='连锁！'||text.includes('−'))&&clock-lastPop<.105)return
  lastPop=clock
  const [x,y]=screen(p.x,stage?3.92:1.88,p.z)
  if(x<0||x>W||y<0||y>H)return
  const label=document.createElement('div')
  label.className='pop';label.textContent=text
  label.style.cssText='left:'+clamp(x,62,W-62)+'px;top:'+y+'px;color:'+color
  $('labels').append(label)
  label.onanimationend=()=>label.remove()
}

function phase(next){
  route.length=0;state=next;elapsed=0;reliefLeft=impactGlow=0;$('release').hidden=true;target=null;action=null;clearInput();noticeLeft=warnLeft=0;$('warning').hidden=true
  lootLeft=0;$('pickup').hidden=true;$('levelIntro').hidden=true;tapTime=dashQueue=steer=0;queued=null
  document.querySelectorAll('.pop').forEach(e=>e.remove())
  $('home').hidden=true;$('hud').hidden=!playing()
  $('enemyBar').hidden=next!=='fight'
  $('guide').hidden=$('door').hidden=map.hidden=$('bag').hidden=$('objective').hidden=next!=='clean'
  $('charge').hidden=next!=='charge'
  $('pause').hidden=!playing()&&next!=='charge'
  $('result').hidden=$('swap').hidden=$('help').hidden=true
  $('celebrate').hidden=next!=='won'
  $('tools').hidden=next==='lost'
  $('hit').lastElementChild.textContent=next==='clean'?'砸碎':'挥锤'
  boss.root.rotation.set(0,0,0);bunny.root.visible=true
  swing=pace=dashTime=0
  if(!playing()){hitStop=transition=0;guard=spin=mirror=combo=melee=0;events.length=0;battle.clear();yaw=0;clearFX()}
}
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]
  }
  return arr
}
function start(){
  round=1;setText("skip",marathon?"连战 ›":"迎战 ›")
  unlock();suspend(false);paused=false;phase('clean');cue('clean',true)
  seconds=155;stage=0;maxHp=levels[theme].hp;hammerCount=breaks=0;dress(zone(theme));life=6;hp=maxHp;charge=0;chargeKick=0;play=1;finish=0
  invul=hitFlash=shake=smashed=combo=best=comboTime=hitStop=yaw=0
  dash=guard=spin=mirror=double=shield=transition=melee=0
  bag=[];selected=null;revived=false;events.length=0;sparks.length=0
  battle.clear();resetFurniture();clearFX();city.position.x=0
  player.set(0,0,3.65);enemy.set(0,0,-10.36);boss.root.visible=true
  bunny.root.rotation.y=Math.PI
  for(const q of gifts){q.status='hidden';q.left=0}
  const find=id=>gifts.find(q=>q.id===id)
  const near=furniture.find(f=>f.kind==='闹钟'&&f.z===1.32)
  near.drop=find('brave')
  const second=furniture.find(f=>f.kind==='福袋'&&f.x===.2)
  second.drop=find('bolt')
  const lucky=shops[Math.floor(Math.random()*shops.length)]
  for(const r of shops)r.lucky=r===lucky
  const pinned=['pc','cat','ice','dream','love','pie','free','joy']
  shops.forEach((r,i)=>{r.reward=find(pinned[i]);r.claimed=false})
  const free=shuffle(furniture.filter(f=>!at(f)&&!f.drop&&f.x!==0&&f.z!==1.3))
  const rest=shuffle(gifts.filter(q=>!pinned.includes(q.id)&&!furniture.some(f=>f.drop===q)))
  rest.forEach((q,i)=>free[i].drop=q)
  document.querySelectorAll('.pop').forEach(el=>el.remove())
  rebuild();tip('点地图数字进店 · 清空一店加 5 秒',4)
  updateHud()
}
function rebuild(){
  $('loadout').replaceChildren();$('bag').replaceChildren()
  for(let i=0;i<3;i++){
    const q=active()[i],b=document.createElement('button')
    b.className='skill'+(!q?' empty':'')
    b.innerHTML=q?'<span>'+q.icon+'</span>'+q.skill+'<i hidden></i>':'＋'
    b.title=q?q.desc:'击碎家具，寻找主动技能'
    b.onpointerdown=e=>{e.preventDefault();if(q)cast(q);else tip('打碎家具，点金边宝物装技能')}
    if(q)q.counter=b.lastElementChild
    $('loadout').append(b)
    const p=passive()[i],button=document.createElement('button')
    button.textContent=p?p.icon+p.name:'被动 '+(i+1)
    if(p){
      button.className='filled';button.title=p.desc+' · 点此取出'
      button.onclick=()=>{if(!paused&&state==='clean'){drop(p);rebuild();tip('已取出'+p.name)}}
    }else button.disabled=true
    $('bag').append(button)
  }
  $('details').innerHTML=bag.map(q=>q.icon+(q.skill||q.name)+' · '+q.desc).join('<br>')+(synergy().length?'<br>联动 · '+synergy().join('、'):'')
}
function drop(q){
  bag.splice(bag.indexOf(q),1);q.status='floor';q.x=player.x;q.z=player.z;q.left=0
}
function cancelSwap(){
  selected=null;paused=false;$('swap').hidden=true;last=performance.now();suspend(false)
}
function pack(q,replace){
  if(!q||paused||at(q)!==at(player)||q.status!=='floor'||state!=='clean')return
  const slots=q.cd?active():passive()
  if(slots.length===3&&!replace){
    selected=q;clearInput();paused=true;suspend(true)
    $('newItem').textContent=q.icon+' '+(q.skill||q.name)
    $('learn').textContent=q.desc+'。选择一件换下。'
    $('choices').replaceChildren()
    for(const item of slots){
      const button=document.createElement('button')
      button.textContent='换下 '+item.icon+' '+(item.skill||item.name)
      button.onclick=()=>{cancelSwap();pack(q,item)}
      $('choices').append(button)
    }
    $('swap').hidden=false;return
  }
  const before=synergy()
  if(replace)drop(replace)
  q.status='packed';q.left=0;bag.push(q);target=null
  const pair=synergy().filter(n=>!before.includes(n))
  sound('reward');tone(580,1290,.22);wave(player,2.5,0xffeb85)
  lootLeft=2.75
  $('pickup').hidden=false
  $('pickup').className=q.cd?'':'mint'
  setText('lootIcon',q.icon)
  setText('lootTitle',(q.skill||q.name)+'  ·  '+(q.cd?'主动技  ·  冷却 '+(has('mind')?+(q.cd*.8).toFixed(1):q.cd)+' 秒':'被动生效'))
  setText('lootInfo',q.desc)
  $('pickup').animate([{transform:'translate(-50%,7px)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],{duration:150})
  tip(pair.length?'联动已激活 · '+pair.join('、'):q.cd?'点下方图标或按 '+active().length+' 使用技能':'已装备 '+q.name+' · 自动生效',2.3);rebuild()
}
function nearest(list,p=player){
  let best=null,range=Infinity
  for(const q of list){
    const n=distance(q,p)
    if(n<range){best=q;range=n}
  }
  return best
}
function available(){return furniture.filter(f=>f.hp>0&&at(f)===at(player))}
function nearby(){
  const q=nearest(gifts.filter(q=>q.status==='floor'&&at(q)===at(player)))
  return q&&distance(q,player)<2.93?q:null
}
function seek(q){
  route.length=0
  lootLeft=0;singleHit=false;tapTime=0
  if(q.status==='floor'&&at(q)===at(player)&&distance(q,player)<3.1){pack(q);return}
  target=q
}
function after(time,fn){events.push({time,fn})}
function smash(f,amount=1,chain=0){
  if(!f||at(f)!==at(player)||f.hp<=0||state!=='clean')return
  f.hp=Math.max(0,f.hp-amount);f.wobble=1
  if(f.hp){
    sound('hit');scatter(f,9,f.type);wave(f,1.18,0xffbf74,.21);pop('再砸 '+f.hp+' 锤',f);return
  }
  if(target===f)target=null
  f.root.visible=false;smashed++;combo++;comboTime=3.15;best=Math.max(best,combo)
  sound(f.kind==='汽水'?'soda':f.type)
  if(f.kind==='闹钟'&&f.z===1.32){
    relief('再睡五分钟！');sound('bang');impactGlow=1
    for(const side of [-1,1])after(side<0?.085:.17,()=>{
      const soda=furniture.find(q=>q.z===1.3&&q.x*side>0)
      if(soda?.hp)smash(soda,3,1)
    })
  }else if(!chain&&f.max>=2&&reliefLeft<=0){
    relief(({电脑:'下班啦！',电视:'关掉噪音！',书架:'清空待办！',大床:'睡个好觉！',冰箱:'吃顿好的！',街机:'快乐加倍！'})[f.kind]||'痛快！')
    impactGlow=.81
  }
  if(f.kind==='鞭炮'||f.kind==='鼓'||f.kind==='彩球'){
    const drum=f.kind==='鼓'
    wave(f,drum?4.6:3.36,drum?0x65fffa:0xffbd25,.49)
    scatter(f,28);sound(drum?'bang':'soda')
    if(chain<2)after(.12,()=>area(f,drum?4.4:3.35,drum?2:1,chain+1))
  }
  if(!chain&&combo%4===0){wave(f,3.9,0x8cfff0);after(.085,()=>area(f,2.95,2,1));sound('bang')}
  const power=combo>=30?2:1
  shake=Math.max(shake,.106+power*.033)
  wave(f,f.kind==='汽水'?3.4:1.43,0xffd55c)
  const affected=new Set()
  function collide(p){
    if(chain>=2||state!=='clean'||affected.size||distance(f,p)>3.5||f.z===1.3||f.z===1.32)return true
    const next=furniture.find(q=>q.hp>0&&at(q)===at(f)&&!affected.has(q)&&distance(p,q)<q.radius+.24)
    if(!next||next.drop?.id==='bolt'&&next.x===.2)return false
    affected.add(next);smash(next,power,chain+1);return true
  }
  scatter(f,18+f.max*4,f.type,collide)
  if(chain<2&&(f.kind==='汽水'||['电视','文件堆','糖罐','雪人','音箱'].includes(f.kind))){
    after(.18,()=>area(f,2.65,1,chain+1))
  }
  const shop=at(f)
  if(shop&&!shop.claimed){
    f.drop=shop.reward;shop.claimed=true
    relief(shop.name+' · '+f.drop.skill)
  }
  if(f.kind==='福橘树'||f.kind==='樱花树'){
    const orange=f.kind==='福橘树'
    if(orange)seconds+=2
    else dash=0
    pop(orange?'福橘 +2 秒':'花雨 · 闪避就绪',f)
    wave(f,3.5,orange?0xffaf22:0xff88cc)
    scatter(f,32);sound('soda')
    if(chain<2)after(.13,()=>area(f,3.5,2,chain+1))
  }
  if(f.drop){
    const q=f.drop;q.x=f.x;q.z=f.z;q.status='floor'
    if(distance(f,player)<4.6)tip('点 '+q.icon+' '+(q.skill||q.name)+' 装进行李箱',2.5)
  }else if(chain>0&&reliefLeft<=0)pop('连锁！',f,'#fff996')
  if(at(f)&&available().length===0){
    seconds+=shop.lucky?15:5;bag.forEach(q=>q.left=0)
    relief(shop.name+(shop.lucky?'大吉！ +15 秒':'清空！ +5 秒'));sound('bang')
    burst(W*.5,H*.38,['#ffcf33','#ff5683','#83ffff'],.4)
  }
  if([5,10,20,30,40].includes(combo)){
    const n=combo
    tip(({5:'加速巨锤',10:'冲击波解锁',20:'旋转横扫',30:'狂暴模式',40:'天降巨锤'})[n]+' · '+n+' 连击',2)
    tone(315,985,.34);frenzy(n>=10)
    if(n===40){missile('锤',0xff553c,{...player,y:8},player,.46,0,3);after(.45,()=>area(player,7.4,5))}
  }
}
function area(p,r,amount,chain=0){
  for(const f of furniture)if(f.hp>0&&distance(f,p)<r+f.radius*.38)smash(f,amount,chain)
}
function fight(){
  boss.root.visible=true
  phase('fight');stage=theme;life=has('health')?8:6;invul=0;hitStop=0
  combo=0;comboTime=0;events.length=0;clearFX()
  yaw=guard=spin=mirror=double=melee=dash=shield=0
  for(const q of bag)q.left=0
  player.set(0,0,3);enemy.set(0,0,-2.98);bunny.root.rotation.y=Math.PI
  for(const f of available())if(distance(f,player)<2||distance(f,enemy)<2.5)f.hp=0
  enterLevel(theme)
  updateHud()
}
function enterLevel(n){
  stage=n;maxHp=hp=levels[n].hp;seconds=48
  warnLeft=0;transition=0;events.length=0
  swing=guard=mirror=double=spin=melee=dash=dashTime=steer=shield=0
  action=null;queued=null;dashQueue=0
  hammerCount=breaks=0
  wave(enemy,4,0xffc452,.45);scatter(enemy,18)
  for(const q of bag)q.left=0
  battle.enter(n);cue('stage'+zone(n))
  const info=levels[n]
  $('hud').style.setProperty('--level',info.color)
  setText('levelIntro',(marathon?'连战 '+round+'/5  ·  ':'本局挑战  ·  ')+info.name)
  $('levelIntro').hidden=false
  tip(info.tip,2.3)
}
function damage(n,label=''){
  if(state!=='fight'||transition>0||hp<=0)return
  const crit=has('crit')&&Math.random()<.25
  const amount=Math.round(n*(double>0||battle.stunned?2:battle.reeling?1.25:1)*(crit?2:1)*(has('chain')?1+Math.min(.5,combo*.035):1))
  hp=Math.max(0,hp-amount);hitFlash=1;shake=.073;scatter(enemy,7);tone(132,49,.137,'triangle',.18)
  if(hp>0&&breaks<2&&hp<=maxHp*(breaks?1:2)/3){
    breaks++;battle.breakAttack();warnLeft=0
    relief(relieved[stage][breaks]);impactGlow=1
    guard=Math.max(guard,.7)
    scatter(enemy,38);sound('bang');wave(enemy,6.2,0xffd057,.55)
    tip('破防了！趁现在痛快连锤',1.3)
  }
  pop((crit?'暴击 ':'')+label+' −'+amount,enemy)
  if(hp<=0){
    
    if(marathon&&round<5){
      round++;theme=theme%5+1
      clearFX();action=target=null;combo=swing=hitFlash=0
      player.set(0,0,3);enemy.set(0,0,-2.98);bunny.root.rotation.y=Math.PI
      life=Math.min(has('health')?8:6,life+2)
      dress(zone(theme));enterLevel(theme);transition=.84;invul=1;warnLeft=0
      tip('体力恢复 · 技能已刷新',1.55);sound('reward')
      return
    }
    phase('charge');seconds=10;charge=0;invul=0;cue('count');sound('bang');scatter(enemy,48)
    player.set(-.72,0,2.62);enemy.set(.91,0,-3.61);bunny.root.rotation.y=Math.PI-.28
    city.position.x=0;updateHud();return
  }
}
function hurt(){
  if(invul>0||transition>0)return
  if(guard>0){damage(has('cat')?34:19,'反弹');return}
  if(has('shield')&&shield<=0){shield=15;pop('平安守护',player);return}
  life--;invul=1.24;shake=.18;wave(player,1.89,0xff5969,.28);combo=0;pop('−1 ♥',player,'#ff8c86');tone(195,42,.26,'sawtooth',.046)
  if(life<=0){
    if(has('hope')&&!revived){revived=true;life=3;tip('希望 · 再站起来！')}
    else result(false)
  }
}
const spectrum={wealth:0xffcf36,brave:0xff592e,ice:0x61eeff,cat:0xffab33,bolt:0xffea5c,free:0x66dfde,love:0xff688c,dream:0xc491ff,joy:0xf66586}
function cast(q){
  if(!q||paused||!playing()||q.status!=='packed')return
  if(q.left>0||transition>0){
    if(Math.max(q.left,transition)<.32)queued={q,until:clock+.34}
    return
  }
  if(queued?.q===q)queued=null
  const fighting=state==='fight',id=q.id,color=spectrum[id]||0xffe27a
  const aim=fighting?enemy:nearest(available())
  if(!aim){tip('房间已清空，点迎战试试技能');return}
  const point={x:aim.x,z:aim.z}
  q.left=q.cd*(has('mind')?.8:1)
  const atLevel=stage
  const pair=combos.find(([a,b])=>(a===id||b===id)&&has(a)&&has(b))
  tip(pair?pair[2]:q.skill,1.24);skillSound(id);wave(player,2.25,color)
  function blow(p,r,n){
    wave(p,r,color);shake=.123;scatter(p,12)
    if(fighting){if(stage===atLevel)damage(n)}
    else area(p,r,r>=3?3:2)
  }
  function rain(kind,count,n,scale=1){
    for(let i=0;i<count;i++)after(i*.122,()=>{
      const to=fighting?enemy:nearest(available(),point)
      if(!to)return
      const a=i*2.4,x=to.x+.64*Math.sin(a),z=to.z+.64*Math.cos(a)
      const origin=kind==='币'?{x,y:6,z}:{x:player.x+Math.sin(a),y:1.22,z:player.z}
      missile(kind,color,origin,{x,y:.87,z},.34,kind==='币'?0:1.32,scale)
      after(.33,()=>blow({x,z},1.85,n))
    })
  }
  switch(id){
    case 'wealth':rain('币',has('luck')?10:7,7,has('luck')?1.84:1.21);break
    case 'brave':
      melee=1.4;missile('锤',color,{...point,y:6},point,.31,0,2.2)
      after(.32,()=>{sound('bang');blow(point,4.25,47);if(stage===atLevel&&has('bolt'))rain('电',3,6)});break
    case 'cat':rain('猫',5,12);if(has('joy'))rain('星',4,5);break
    case 'ice':battle.freeze(3);blow(point,3.56,29);break
    case 'bolt':rain('电',6,8,1.38);break
    case 'free':
      spin=3
      for(let i=0;i<9;i++)after(.32*i,()=>blow(fighting?enemy:player,3.38,has('brave')?8:6))
      break
    case 'love':
      guard=has('cat')?6:4;blow(player,2.82,16)
      missile(has('cat')?'猫':'心',color,player,player,1.58,2,2.7);break
    case 'dream':
      missile('星',color,{x:point.x-3,y:8,z:point.z-3},point,.74,1,3.34)
      after(.75,()=>{blow(point,5.51,91);if(stage===atLevel&&has('ice'))battle.freeze(3);sound('bang')});break
    case 'joy':rain('星',5,8);break
    case 'luck':{
      const roll=Math.floor(Math.random()*3)
      if(roll===0){double=6;tip('抽中双倍伤害 · 6 秒')}
      if(roll===1){guard=6;tip('抽中无敌 · 6 秒')}
      if(roll===2){blow(point,5.4,76);tip('抽中超级爆炸！')}
      if(!fighting)area(point,3.6,3)
      break
    }
    case 'pc':rain('纸',8,6,.48);break
    case 'pie':rain('币',3,19,1.8);break
    case 'bill':rain('纸',1,Math.max(34,Math.round(hp*.22)),1.88);break
    case 'cloud':mirror=5;break
  }
}
function steering(){
  const dx=axis.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  const dz=axis.z+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
  return Math.hypot(dx,dz)>.09?Math.atan2(dx,dz)+yaw:null
}
function stepAbility(){
  if(!playing()||paused)return
  if(dash>0||transition>0){
    if(Math.max(dash,transition)<.17)dashQueue=.19
    return
  }
  dashQueue=0
  const perfect=stage>0&&battle.imminent()
  if(perfect){
    const cooling=active().filter(q=>q.left>0).sort((a,b)=>b.left-a.left)[0]
    if(cooling)cooling.left=0
    tip('极限闪避！'+(cooling?'刷新 '+cooling.skill:''));hitStop=.033
  }
  const input=steering()
  dashAngle=input??(stage?Math.atan2(player.x-enemy.x,player.z-enemy.z)+1.06:bunny.root.rotation.y)
  route.length=0;direction=dashAngle;dash=1.24;dashTime=.162;invul=Math.max(invul,.4);target=null
  action=null;swing=0;steer=.339;singleHit=false;tapTime=0;wave(player,2.55,0x9effef)
  tone(480,79,.183,'triangle',.12)
}
function move(dt){
  let x=0,z=0
  const input=steering(),manual=input!==null
  if(manual){
    route.length=0;target=null;direction=input
    const speed=padId===null?1:clamp(Math.hypot(axis.x,axis.z)*1.26,.28,1)
    x=Math.sin(direction)*speed;z=Math.cos(direction)*speed
  }
  if(target?.hp===0||target?.status==='packed')target=null
  if(!route.length&&(held||tapTime>0)&&!target&&!manual&&steer<=0){
    const bestTarget=stage?enemy:nearest(available())
    if(bestTarget&&(stage||distance(bestTarget,player)<7.8))target=bestTarget
    else if(!stage&&noticeLeft<=0)tip('这边清空啦！拖摇杆移动，或点远处家具',1.22)
  }
  if(target&&!manual&&dashTime<=0){
    const gap=distance(target,player),stop=target.status?1.58:stage?2.49:1.32+target.radius*.45
    if(gap>stop+.025){
      direction=Math.atan2(target.x-player.x,target.z-player.z)
      x=Math.sin(direction);z=Math.cos(direction)
    }else{
      x=z=0
      if(target.status){const q=target;target=null;pack(q);return}
    }
  }
  const speed=(stage?7.1:9.6)*(has('speed')?1.25:1)
  if(dashTime>0){direction=dashAngle;x=Math.sin(direction)*3.32;z=Math.cos(direction)*3.32}
  else if(!manual&&target){
    const s=target.status?1.54:stage?2.48:1.31+target.radius*.45
    const f=clamp((distance(target,player)-s)/(dt*speed))
    x*=f;z*=f
  }
  if(route.length){
    const p=route[0],d=distance(player,p)
    direction=Math.atan2(p.x-player.x,p.z-player.z)
    const scale=Math.max(d,dt*speed,.0001)
    x=(p.x-player.x)/scale;z=(p.z-player.z)/scale
    if(d<=dt*speed+.001)route.shift()
  }
  pace=Math.min(1,Math.hypot(x,z))
  if(pace>.01){
    walk+=dt*13
    if(stage){player.x+=x*speed*dt;player.z+=z*speed*dt}
    else{
      const prev=at(player)
      travel(player,x*speed*dt,z*speed*dt)
      const current=at(player)
      if(prev!==current){
        target=action=null;swing=events.length=0;clearFX()
        if(route.length)yaw=current?-current.s*Math.PI/2:0
        tip(current?current.name+(current.lucky?' ★ 清空加15秒 · ':' · ')+(current.claimed?'剩余 '+available().length+' 件':'首砸得 '+current.reward.skill):'回到大街 · 点门牌探索',1.5)
      }
    }
    if(!action)bunny.root.rotation.y=direction
  }
  if(stage&&dashTime<=0&&distance(player,enemy)<1.72){
    const a=Math.atan2(player.x-enemy.x,player.z-enemy.z)
    player.x=enemy.x+1.72*Math.sin(a);player.z=enemy.z+1.72*Math.cos(a)
  }
  const bounds=stage?battle.extent-.22:21.43
  player.x=clamp(player.x,-bounds,bounds);player.z=clamp(player.z,stage?-bounds:-35.36,stage?bounds:35.36)
  if(!route.length&&!swing&&!dashTime&&!transition&&(!steer||manual)&&(held||tapTime>0||target&&!target.status)){
    const f=stage?enemy:target?.hp?target:nearest(available())
    if(!f)return
    const reach=stage?3.47:2.49+f.radius*.54
    if(distance(f,player)>reach){if(stage&&manual)battle.repel();return}
    bunny.root.rotation.y=Math.atan2(f.x-player.x,f.z-player.z)
    action=f;swing=1;pressSwing=true;tapTime=0
    if(singleHit){singleHit=false;target=null}
  }
}
function impact(){
  const f=action;action=null
  if(!f)return
  if(stage){
    battle.repel()
    if(distance(enemy,player)>3.81)return
    combo++;comboTime=2.34;best=Math.max(best,combo)
    if(has('food')&&Math.random()<.085)life=Math.min(has('health')?8:6,life+1)
    hammerCount++
    const slam=hammerCount%4===0
    if(slam){
      impactGlow=1;wave(enemy,4.05,0xffcc42,.33);scatter(enemy,21);sound('bang');melee=.78
      if(reliefLeft<=0)relief(relieved[stage][0])
    }
    damage((mirror>0?12:6)*(slam?2:1),slam?'重锤':'')
  }else{
    if(!f.hp||distance(f,player)>3.6)return
    impactGlow=.72;smash(f,combo>=30||double>0?2:1)
    if(mirror>0){
      const echo=f.hp?f:nearest(available(),f)
      if(echo&&distance(echo,f)<4.5){wave(echo,1.9,0xad9aff);smash(echo,1,1)}
    }
    if(combo>=10){
      const radius=combo>=20?2.58:1.97
      wave(player,radius)
      for(const other of available())if(other!==f&&distance(other,player)<radius)smash(other,1,1)
    }
  }
  tone(158,45,.155,'triangle',.192);shake=Math.max(shake,.082);hitStop=.033
}
function updateHud(){
  const n=Math.max(0,Math.ceil(seconds))
  if(state==='charge'){
    if($('count').textContent!==String(n)){
      setText('count',n)
      $('count').animate([{scale:'1.17',opacity:.5},{scale:'1',opacity:1}],{duration:250})
      ticks.forEach((t,i)=>t.classList.toggle('lit',i<n))
    }
    $('power').style.width=charge+'%'
    $('strength').textContent=charge===100?'满蓄力！等钟声敲响':'锤子威力 '+charge+'% · 连点屏幕或空格'
    return
  }
  if(!playing())return
  const warningOn=stage&&warnLeft>0&&!battle.frozen&&!battle.stunned
  show('warning',warningOn)
  if(warningOn)setText('warning',warning)
  show('pickup',lootLeft>0&&!stage)
  show('levelIntro',stage&&!warningOn&&seconds>46.95)
  setText('time',Math.floor(n/60)+':'+String(n%60).padStart(2,'0'))
  $('time').style.color=n<=10?'#ff8984':''
  setText('phase',stage?(marathon?round+'/5':'决战'):(at(player)?.name||'大街'))
  setText('door',at(player)?'出店 ↗':route.length?'前往门口…':'进附近店铺')
  show('skip',!stage&&(smashed>=3||elapsed>=10))
  setText('objective',at(player)?(at(player).lucky?'★ 剩 ':'店内剩 ')+available().length+' 件':'已砸 '+smashed+' / '+furniture.length)
  setText('hearts','♥ '+life+(guard>0?' ◆':''))
  setText('stage',stage?levels[stage].name:'')
  if(stage){
    tension(zone(stage),hp/maxHp)
    $('hp').style.transform='scaleX('+hp/maxHp+')'
    setText('health',hp+' / '+maxHp)
  }
  setText('dash',dash>0?(Math.ceil(dash*10)/10).toFixed(1):'闪避')
  const next=stage?null:nearby()
  show('pack',!!next)
  if(next)setText('pack','打包 '+next.icon+(next.skill||next.name))
  show('combo',combo>=2)
  if(combo>=2){
    setText('hits',combo)
    $('streak').style.transform='scaleX('+clamp(comboTime/(stage?2.34:3.15))+')'
  }
  for(const q of bag)if(q.cd){
    const n=Math.ceil(q.left)
    if(q.counter.hidden!==(n===0))q.counter.hidden=n===0
    if(n&&q.counter.textContent!==String(n))q.counter.textContent=n
  }
  setText('hint',noticeLeft>0?notice:stage?(battle.frozen?'冰封中！趁现在攻击':battle.stunned?'撞晕了 · 双倍伤害':'长按挥锤追击 · 闪避红区，点技能出招'):next?next.desc:'点地图去别处 · 点宝物打包 · 长按砸碎')
}
function boost(){
  if(state!=='charge'||paused||charge>=100)return
  charge=Math.min(100,charge+4);chargeKick=1;updateHud()
  tone(220+charge*4,390+charge*6,.1,'triangle',.1)
  if(charge%20===0)scatter(player,5)
}

function tick(dt){
  elapsed+=dt;clock+=dt;impactGlow=Math.max(0,impactGlow-4.95*dt);reliefLeft-=dt;if(reliefLeft<=0&&!$('release').hidden)$('release').hidden=true;noticeLeft-=dt;warnLeft-=dt;lootLeft-=dt
  shake=Math.max(0,shake-dt*.58);chargeKick=Math.max(0,chargeKick-dt*6)
  hitFlash=Math.max(0,hitFlash-dt*6);invul=Math.max(0,invul-dt)
  bunny.root.visible=true
  updateFX(dt,spin>0?player:null)
  if(state==='home'||state==='lost'||state==='won')return
  if(state==='launch'){
    swing=clamp(1-elapsed*2)
    if(elapsed>=.25&&elapsed-dt<.25){
      player.set(.9,0,-.71);bunny.root.rotation.y=Math.PI;cue('win');sound('bang');burst(W*.5,H*.48,['#ffd045','#ff7261'],.5)
      scatter(enemy,58);shake=.21;wave(enemy,5+charge*.04,has('ice')?0x93fbff:0xffcf4d,.68)
      if(has('cat'))missile('猫',0xffb136,{x:player.x-2,y:.5,z:player.z},enemy,.68,3.4,3.1)
      if(has('bolt'))for(let i=-1;i<=1;i++)missile('电',0xffec49,{x:enemy.x+i*2,y:9,z:enemy.z},enemy,.29,0,2.1)
      tone(158,35,.24,'triangle',.33)
    }
    if(elapsed>=.25&&elapsed<1.48){
      const t=(elapsed-.25)/1.23
      enemy.y=4.63*(1-(1-t)**2);enemy.z=-3.61-t*2.4;enemy.x=.91*(1-t)
      if(Math.random()<.24)scatter(enemy,2)
      boss.root.rotation.z=12*t
      player.z=-.71+Math.min(1,t*2)*3.33
      player.x=.9-Math.min(1,t*2)*1.62
    }
    if(elapsed>=1.48&&boss.root.visible){
      boss.root.visible=false;sound("bang")
      for(let i=-1;i<=1;i++)burst(W/2+i*Math.min(W,H)*.18,H*(.21+.06*Math.abs(i)),has('ice')?['#76efff','#bfcaff']:has('brave')?['#ff803c','#ffdf6c']:['#ffbd5e','#ff829c','#74ebff'],.49)
      tone(90,29,.68,'triangle',.4);$('celebrate').hidden=false
    }
    if(elapsed>4.15){player.y=0;result(true)}
    return
  }
  if(!transition)seconds-=dt
  if(state==='charge'){
    play=Math.max(0,play-dt*1.45);finish=Math.min(1,finish+dt*.65)
    if(Math.ceil(seconds)!==Math.ceil(seconds+dt)){tone(seconds<3?930:590,seconds<3?710:372,.19);if(seconds<4)burst(W*.5,H*.16,['#fff4af','#ff9267'],.26)}
    if(seconds<=0){
      if(!charge){result(false);return}
      phase('launch');flight=2027+charge*26+smashed*85
      swing=1;tone(100,1370,1.05,'triangle',.21)
    }
    updateHud();return
  }

  if(seconds<=0){
    if(!stage)fight()
    else result(false)
    return
  }
  dash=Math.max(0,dash-dt);dashTime=Math.max(0,dashTime-dt)
  guard=Math.max(0,guard-dt);mirror=Math.max(0,mirror-dt);double=Math.max(0,double-dt)
  shield=Math.max(0,shield-dt);melee=Math.max(0,melee-2.4*dt);spin=Math.max(0,spin-dt)
  transition=Math.max(0,transition-dt)
  for(const q of bag)q.left=Math.max(0,q.left-dt*(stage===3?1.45:1))
  for(const f of furniture)f.wobble=Math.max(0,f.wobble-dt*3.7)
  if(comboTime>0){
    comboTime-=dt
    if(comboTime<=0){combo=0;frenzy(false)}
  }
  hitStop=Math.max(0,hitStop-dt)
  steer=Math.max(0,steer-dt);tapTime=Math.max(0,tapTime-dt)
  if(dashQueue>0){dashQueue-=dt;if(!dash&&!transition)stepAbility()}
  if(queued){
    if(clock>queued.until||queued.q.status!=='packed')queued=null
    else if(!transition&&!queued.q.left)cast(queued.q)
  }
  for(let i=events.length-1;i>=0;i--){
    const e=events[i]
    if(!e)continue
    e.time-=dt
    if(e.time<=0){events.splice(i,1);e.fn();if(!playing()||transition>0)return}
  }
  move(dt)
  if(paused)return
  if(swing>0){
    const speed=(has('speed')?1.25:1)*(combo>=5?1.22:1)
    swing=Math.max(0,swing-dt*speed/.306)
    if(action&&swing<=.66)impact()
  }
  if(state==='fight'&&transition===0)battle.step(dt)
  if(state==='clean'&&smashed===furniture.length&&noticeLeft<=0)tip('全屋清空！收好宝物，点迎战进入决战',4)
}
function result(win){
  const noCharge=state==='charge'
  phase(win?'won':'lost')
  if(!win)cue('silent')
  $('result').hidden=false;$('save').hidden=!win
  const slip=$('slip')
  $('result').classList.toggle('lucky',win);slip.hidden=!win
  $('retry').textContent=marathon?'重新挑战五关':win?'下一局 · '+levels[theme%5+1].name:'再试一次'
  if(win){
    const reading=fortune(zone(theme),bag)
    const score=(marathon?'五连胜 · ':'')+'砸碎 '+smashed+' 件   ·   '+best+' 连击   ·   击飞 '+flight+' 米'
    renderSlip(slip,reading,score)
    const title=reading.title+' · '+reading.theme.label
    slip.setAttribute('aria-label',title+'。'+reading.line+reading.items+'。'+score)
    setText('ending',title)
    $('save').onclick=()=>{
      const link=document.createElement('a')
      link.href=slip.toDataURL('image/png');link.download='2027-'+title+'.png';link.click()
    }
    return
  }
  setText('stamp','2026  /  12  /  31')
  setText('ending',noCharge?'差了最后一锤':life<=0?'被'+levels[stage].name+'打倒了':'午夜钟声响了')
  setText('stats','砸碎 '+smashed+' 件 · '+best+' 连击 · 压力剩余 '+Math.ceil(hp/maxHp*100)+'%')
  setText('quote',marathon?'已击败 '+(round-1)+' / 5 位压力怪':noCharge?'倒数时连点屏幕，把最后一锤挥出去。':levels[stage].tip)
}
let padId=null,pressedAt=0,pressSwing=false,attackId=null
function clearInput(){
  keys.clear();held=false;singleHit=false;axis.x=axis.z=0;padId=null;attackId=null;drift=null
  tapTime=dashQueue=0;queued=null;padRect=null;$('stick').style.transform=''
}

function pause(on){
  if(selected||!playing()&&state!=='charge')return
  paused=on;$('help').hidden=!on;clearInput();target=null;drift=null;suspend(on)
  last=performance.now()
}
function retry(){
  if(marathon)choose(firstBoss);else if(state==='won')choose(theme%5+1)
  start()
}
let firstBoss=1
$('start').onclick=()=>{marathon=false;start()}
$('marathon').onclick=()=>{firstBoss=theme;marathon=true;start()}
$('reset').onclick=()=>{if(marathon)choose(firstBoss);start()}
$('retry').onclick=retry
$('leave').onclick=$('homeLink').onclick=()=>{
  paused=false;suspend(false);clearInput();selected=null
  marathon=false;phase('home');stage=0;charge=finish=play=invul=hitFlash=shake=0
  boss.root.visible=true;bunny.root.rotation.y=.12;city.position.x=0
  $('home').hidden=false;cue('home');choose(theme)
}
$('resume').onclick=()=>pause(false)
$('pause').onclick=()=>pause(true)
$('skip').onclick=()=>{if(state==='clean'&&!paused)fight()}
$('pack').onpointerdown=e=>{e.preventDefault();pack(nearby())}
$('dash').onpointerdown=stepAbility
$('cancel').onclick=cancelSwap
function press(){
  route.length=0
  if(state==='charge'){boost();return}
  if(!playing()||paused)return
  singleHit=false;held=true;pressedAt=clock;pressSwing=false;tapTime=.34
  if(!dashTime){steer=0;target=stage?enemy:nearest(available())}
}
function release(){
  if(!held)return
  held=false
  if(target&&!target.status){
    if(pressSwing||clock-pressedAt>.26){target=null;tapTime=0}
    else singleHit=true
  }
}
$('hit').onpointerdown=e=>{
  e.preventDefault();if(attackId!==null)return
  attackId=e.pointerId;$('hit').setPointerCapture(e.pointerId);press()
}
$('hit').onlostpointercapture=e=>{if(attackId===e.pointerId){attackId=null;release()}}
$('charge').onpointerdown=boost
function stick(e){
  const r=padRect||$('pad').getBoundingClientRect()
  const x=e.clientX-r.x-r.width/2,z=e.clientY-r.y-r.height/2
  const d=Math.max(r.width*.36,Math.hypot(x,z))
  axis.x=x/d;axis.z=z/d
  $('stick').style.transform='translate('+axis.x*r.width*.25+'px,'+axis.z*r.height*.25+'px)'
}
function beginStick(e,floating=false){
  if(padId!==null)return
  padRect=$('pad').getBoundingClientRect();padId=e.pointerId
  if(floating){padRect.x=e.clientX-padRect.width/2;padRect.y=e.clientY-padRect.height/2}
  $('pad').setPointerCapture(padId);stick(e)
}
$('pad').onpointerdown=e=>beginStick(e)
$('pad').onpointermove=e=>{if(e.pointerId===padId)stick(e)}
$('pad').onlostpointercapture=e=>{
  if(e.pointerId===padId){axis.x=axis.z=0;padId=null;padRect=null;$('stick').style.transform=''}
}

fx.onpointerdown=e=>{
  if(state==='charge'){boost();return}
  if(paused||!playing())return
  if(e.pointerType==='touch'&&e.clientX<W*.43&&e.clientY>H*.73&&padId===null){beginStick(e,true);return}
  drift={x:e.clientX,y:e.clientY,yaw,id:e.pointerId}
  fx.setPointerCapture(e.pointerId)
}
fx.onpointermove=e=>{
  if(!drift||drift.id!==e.pointerId||stage)return
  const dx=e.clientX-drift.x
  if(Math.abs(dx)>6)yaw=drift.yaw-(dx-6*Math.sign(dx))*.008
}
fx.onpointerup=e=>{
  if(!drift||paused||!playing()||e.pointerId!==drift.id)return
  const moved=Math.hypot(drift.x-e.clientX,drift.y-e.clientY)
  drift=null
  if(moved>9)return
  if(stage){singleHit=false;target=enemy;return}
  let best=Infinity,chosen=null
  for(const q of [...available(),...gifts.filter(q=>q.status==='floor'&&at(q)===at(player))]){
    const [x,y]=screen(q.x,(q.height||1.4)*.54,q.z)
    if(!q.status&&!q.root.visible||distance(q,player)>17)continue
    const gap=Math.hypot(e.clientX-x,e.clientY-y)
    if(gap<best&&gap<Math.min(W*.128,H*.086)){best=gap;chosen=q}
  }
  if(chosen)seek(chosen)
}
fx.onpointercancel=()=>{drift=null}
addEventListener('keydown',e=>{
  if(e.code==='Escape'||e.code==='KeyP'){
    if(e.repeat)return
    if(selected)cancelSwap()
    else pause(!paused)
    return
  }
  if(paused)return
  if(e.code==='Enter'&&['home','lost','won'].includes(state)){e.preventDefault();retry();return}
  if(!playing()&&state!=='charge')return
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  keys.add(e.code)
  if(e.code==='Space')press()
  if(e.code==='KeyE'&&state==='clean')pack(nearby())
  if(e.code.startsWith('Digit'))cast(active()[Number(e.key)-1])
  if(e.code.startsWith('Shift'))stepAbility()
})
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space')release()})
addEventListener('blur',()=>pause(true))
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)})
let last=performance.now(),qualityTimer=0
function loop(now){
  const dt=Math.min(.105,Math.max(0,(now-last)/1000));last=now
  if(!paused){
    let remaining=dt
    while(!paused&&remaining>.00001){
      const step=Math.min(.025,remaining)
      tick(step);remaining-=step
    }
    if(playing()){
      updateHud()
      frameAvg+=((dt*1000)-frameAvg)*.045
      qualityTimer+=dt
      if(qualityTimer>2.8){
        const next=clamp(quality+(frameAvg>24?-.14:frameAvg<17.8?.07:0),.71,1)
        if(next!==quality){quality=next;renderer.setPixelRatio(dpr*quality)}
        qualityTimer=0
      }
    }
    draw(dt)
  }
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)


