import {T,scene,boss,group,box,ball,disk,ring,material} from './world.js'
import {pillars,furniture} from './house.js'
import {wave,missile,scatter} from './effects.js'
import {skillSound} from './sound.js'

const patterns=[
  [],
  ['加班三连拳','周一降临','消息轰炸','老板画饼','家具投掷'],
  ['疯狂冲撞','内耗黑洞','文件龙卷风','加班分身','时间倒流','激光扫射'],
  ['午夜时针','闹钟炸弹','落地冲击','最后避难所','疯狂冲撞','激光扫射'],
  ['账单瀑布','疯狂冲撞','老板画饼','内耗黑洞','落地冲击'],
  ['群聊刷屏','消息轰炸','闹钟炸弹','激光扫射','加班分身']
]
const clamp=(n,l,h)=>Math.max(l,Math.min(n,h))
const d=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const marker=group(scene)
const warn=new T.MeshBasicMaterial({color:0xff1844,transparent:true,opacity:.55,depthWrite:false})
const safe=new T.MeshBasicMaterial({color:0x16e5be,transparent:true,opacity:.73,depthWrite:false})
const light=material(0xffe385,true),hot=material(0xff2855,true)
const pools={}
function shape(type){
  if(!pools[type])pools[type]=[]
  const free=pools[type].find(o=>!o.visible)
  if(free){free.visible=true;return free}
  const o=group(marker)
  pools[type].push(o)
  if(['line','rush','hand'].includes(type)){
    box(o,warn,0,.2,0,2,.06,2)
    for(const s of [-1,1])box(o,light,s,.23,0,.065,.05,2)
    box(o,hot,0,.69,0,.43,.32,2)
  }else if(type==='wave'){
    ring(o,light,0,.29,0,1,.049);ring(o,hot,0,.28,0,.94,.063)
  }else if(['minion','pie','twister'].includes(type)){
    ring(o,light,0,.2,0,.91,.052)
    if(type==='pie'){
      disk(o,0xe99741,0,.8,0,.91,.36);disk(o,0xffdf77,0,.99,0,.78,.1)
      for(let i=0;i<5;i++)ball(o,0xd64032,Math.sin(i*2.5)*.47,1.06,Math.cos(i*2.5)*.47,.136,.053,.136)
    }else if(type==='twister'){
      for(let i=0;i<7;i++){
        const a=i*1.69
        box(o,i%2?0xfff8d8:0xf97d99,Math.cos(a)*.56,.45+i*.27,Math.sin(a)*.56,.65,.41,.09).rotation.set(.29,a,.43)
      }
    }else{
      box(o,0x512654,0,.79,0,1.4,1.26,1.2,.26)
      for(const s of [-1,1])ball(o,light,s*.274,.92,.61,.155,.083,.072)
    }
  }else{
    disk(o,type==='safe'?safe:warn,0,.19,0,1,.044)
    ring(o,type==='safe'?material(0x79ffec,true):light,0,.244,0,1,.032)
    if(type==='pull')for(let i=0;i<4;i++)ring(o,material(0x501978,true),0,.262,0,.18+i*.198,.036)
    if(type==='bomb'){
      ball(o,0x291b43,0,.64,0,.25,.49,.25)
      ball(o,light,0,1.18,0,.092,.19,.092)
    }
  }
  return o
}
export function createBattle(api){
  const {player,enemy,tip,hurt,shake}=api
  let stagger=0,stage=0,delay=0,index=0,extent=8,stun=0,history=[],frozen=0
  const hazards=[]
  let order=[]
  function clear(){
    hazards.forEach(h=>{h.o.visible=false;if(h.prop)h.prop.flying=false});hazards.length=0;enemy.y=0
  }
  function enter(n){
    clear();stagger=0;stage=n;index=0;delay=.79;frozen=stun=0;history=[]
    extent=n===1?8.3:7.7
    order=patterns[n].slice()
    // Retain the introductory attack and vary the rest without repeats.
    for(let i=order.length-1;i>1;i--){
      const j=1+Math.floor(Math.random()*i)
      ;[order[i],order[j]]=[order[j],order[i]]
    }
  }
  function add(type,x,z,r,wait,life=.16,extras={}){
    const o=shape(type)
    const h={o,type,x,z,r,wait,life,age:0,angle:0,...extras}
    hazards.push(h)
    return h
  }
  function cast(){
    const name=order[index++%order.length]
    const a=Math.atan2(player.x-enemy.x,player.z-enemy.z)
    const x=player.x,z=player.z
    const bound=n=>clamp(n,-extent+.9,extent-.9)
    skillSound(name==='账单瀑布'?'bill':name==='群聊刷屏'?'消息轰炸':name,stage)
    delay=stage===1?2.78:2.69
    let hint='离开红区'
    if(name==='账单瀑布'){
      for(let i=-2;i<=2;i++){
        const px=bound(x+i*2.36),pz=bound(z+i*.77)
        add('hit',px,pz,1.47,1.16+.15*i)
        missile('纸',0x36bb85,{x:px,y:7,z:pz},{x:px,y:.2,z:pz},1.16+.15*i,0,1.8)
      }
      hint='向前后躲开'
    }else if(name==='群聊刷屏'){
      for(let i=0;i<7;i++)add('bomb',bound(x+Math.sin(i*1.047)*(i?2.85:0)),bound(z+Math.cos(i*1.047)*(i?2.85:0)),1.22,1.4+.1*i)
      hint='从空隙冲出去'
    }else if(name==='加班三连拳'){
      for(let i=-1;i<=1;i++)add('hit',bound(x+i*2.17),z,1.76,1.16+i*.31)
    }else if(name==='周一降临'||name==='闹钟炸弹'){
      for(let i=0;i<(stage===1?5:9);i++){
        const px=bound(x+Math.cos(i*2.4)*Math.sqrt(i)*2.12),pz=bound(z+Math.sin(i*2.4)*Math.sqrt(i)*2.12)
        add(stage===1?'hit':'bomb',px,pz,1.67,1.05+i*.129)
        if(stage===1)missile('纸',0xdf3155,{x:px,y:8,z:pz},{x:px,y:.35,z:pz},1.05+i*.129,0,1.61)
      }
    }else if(name==='消息轰炸'){
      for(let i=0;i<3;i++)add('track',x,z,1.54,1.21+i*.49)
      hint='保持移动'
    }else if(name==='老板画饼'){
      for(let i=-1;i<=1;i++)add('pie',enemy.x,enemy.z,.83,.51,3.92,{vx:Math.sin(a+i*.72)*5.7,vz:Math.cos(a+i*.72)*5.7})
      hint='小心反弹'
    }else if(name==='家具投掷'){
      const f=furniture.filter(f=>f.hp>0&&f.root.visible).sort((a,b)=>d(a,enemy)-d(b,enemy))[0]
      if(f){
        f.hp=0;add('throw',x,z,2.53,1.38,.17,{prop:f,from:{x:f.x,z:f.z}})
        hint='躲开'+f.kind
      }else {stun=2.6;hint='没东西扔了，快反击'}
    }else if(name==='疯狂冲撞'){
      const length=18
      add('rush',enemy.x,enemy.z,1.28,1.12,.68,{start:{x:enemy.x,z:enemy.z},angle:a,length})
      hint=(stage===2||stage===4)?'引它撞金柱':'侧向闪避'
    }else if(name==='内耗黑洞'){
      add('pull',x,z,2.45,1.95,.35);hint='逆着吸力跑'
    }else if(name==='文件龙卷风'||name==='加班分身'){
      for(let i=0;i<3;i++)add(name==='加班分身'?'minion':'twister',Math.cos(i*2.094)*5.14,Math.sin(i*2.094)*5.14,.92,.63,5.25,{angle:i*2.094})
      hint=name==='加班分身'?'挥锤击退分身':'躲开移动风眼'
    }else if(name==='时间倒流'){
      const past=history[0]||player
      player.x=past.x;player.z=past.z;wave(player,3,0xb997ff);add('hit',past.x,past.z,2.13,1.15);hint='回到 3 秒前'
    }else if(name==='午夜时针'||name==='激光扫射'){
      const hand=name==='午夜时针'
      if(hand){enemy.x=0;enemy.z=0}
      for(let i=0;i<2;i++)add(hand?'hand':'line',enemy.x,enemy.z,.49,.92,3.37,{angle:a+i*Math.PI,length:hand?7.81:15,speed:hand&&i?-.92:1.26})
      delay=3.8;hint='闪过扫线'
    }else if(name==='落地冲击'){
      add('wave',enemy.x,enemy.z,1,1.09,1.85);hint='迎着波纹闪避'
    }else{
      add('safe',x>0?-1.75:1.75,z>0?-1.75:1.75,2.35,2.72,.15)
      hint='进入绿色安全区';delay=3.45
    }
    api.warn(name+' · '+hint,Math.min(delay,2.45))
  }
  function step(dt){
    stagger=Math.max(0,stagger-dt);frozen=Math.max(0,frozen-dt);stun=Math.max(0,stun-dt)
    if(frozen>0)return
    if(stage===3)extent=Math.max(5.99,extent-dt*.062)
    history.push({x:player.x,z:player.z,dt})
    let t=0
    for(let i=history.length-1;i>=0;i--){
      t+=history[i].dt
      if(t>3){history.splice(0,i);break}
    }
    if(stun<=0&&stagger<=0){
      delay-=dt
      if(delay<=0)cast()
      if(!hazards.some(h=>['rush','line','hand','wave'].includes(h.type))&&d(player,enemy)>2.85){
        const a=Math.atan2(player.x-enemy.x,player.z-enemy.z)
        enemy.x+=Math.sin(a)*dt*1.81;enemy.z+=Math.cos(a)*dt*1.81
      }
    }
    for(let i=hazards.length-1;i>=0;i--){
      const h=hazards[i],o=h.o
      h.age+=dt
      const t=h.age-h.wait,live=t>=0
      if(t>h.life){o.visible=false;hazards.splice(i,1);continue}
      let hit=false,r=h.r,angle=h.angle
      if(h.type==='track'&&t<-.63){h.x=player.x;h.z=player.z}
      if(h.type==='pull'&&!live&&!api.dashing()){
        const amount=dt*3.09/Math.max(.49,d(h,player))
        player.x+=(h.x-player.x)*amount;player.z+=(h.z-player.z)*amount
      }
      if(h.type==='throw'){
        const k=Math.min(1,h.age/h.wait)
        h.prop.flying=!live;h.prop.root.position.set(T.MathUtils.lerp(h.from.x,h.x,k),Math.sin(k*Math.PI)*5.6,T.MathUtils.lerp(h.from.z,h.z,k))
        h.prop.obj.rotation.z=k*7
      }
      if(h.type==='pie'&&live){
        h.x+=h.vx*dt;h.z+=h.vz*dt
        if(Math.abs(h.x)>extent){h.vx*=-1;h.x=clamp(h.x,-extent,extent)}
        if(Math.abs(h.z)>extent){h.vz*=-1;h.z=clamp(h.z,-extent,extent)}
        angle=t*7
      }
      if(h.type==='minion'||h.type==='twister'){
        if(live){
          const a=Math.atan2(player.x-h.x,player.z-h.z)+(h.type==='twister'?Math.sin(t*4)*.94:0)
          h.x+=Math.sin(a)*dt*2.67;h.z+=Math.cos(a)*dt*2.67
          angle=h.type==='minion'?a:t*7
        }
      }
      if(h.type==='wave'){
        enemy.y=live?0:3.3*Math.sin(Math.PI*h.age/h.wait);r=live?1+t*6.84:1
      }
      if(h.length){
        angle+=Math.max(0,t)*(h.speed||0)
        const u=Math.sin(angle),v=Math.cos(angle)
        o.position.set(h.x+u*h.length/2,0,h.z+v*h.length/2)
        o.scale.set(r,1,h.length/2);o.children[3].visible=live
        const x=player.x-h.x,z=player.z-h.z,proj=x*u+z*v
        hit=live&&proj>0&&proj<h.length&&Math.abs(x*v-z*u)<r
        if(h.type==='rush'&&live){
          enemy.x=clamp(h.start.x+u*t*21,-extent+1,extent-1)
          enemy.z=clamp(h.start.z+v*t*21,-extent+1,extent-1)
          hit=d(enemy,player)<1.86
          if((stage===2||stage===4)&&pillars.some(p=>d(p,enemy)<1.65)){
            stun=3.2;tip('撞晕了！伤害翻倍',2.95);h.age=99;scatter(enemy);shake(.18)
          }
        }
      }else{
        o.position.set(h.x,0,h.z);o.scale.setScalar(r)
        hit=live&&(h.type==='safe'?d(h,player)>r:h.type==='wave'?Math.abs(d(h,player)-r)<.49:d(h,player)<r)
        if(live&&t<dt){scatter(h,9);shake(.059);api.thud()}
      }
      o.rotation.y=angle
      if(hit&&!h.spent){
        h.spent=true;hurt()
        if(!api.active()||!hazards.length)return
      }
    }
    for(const k of ['x','z'])enemy[k]=clamp(enemy[k],-extent+1,extent-1)
  }
  return {enter,step,clear,get extent(){return extent},get stunned(){return stun>0},get reeling(){return stagger>0},get frozen(){return frozen>0},
    freeze(sec){frozen=sec},breakAttack(){
      clear();stagger=.73;delay=.54
    },repel(){for(const h of hazards)if(h.type==='minion'&&d(h,player)<3){h.age=99;scatter(h,8)}},
    imminent(){
      if(frozen>0||stun>0)return false
      return hazards.some(h=>{
        const t=h.age-h.wait
        if(h.spent||t<-.23||t>h.life)return false
        if(h.type==='safe')return d(player,h)>h.r
        if(h.type==='wave')return Math.abs(d(player,h)-1-Math.max(0,t)*6.84)<1.63
        if(h.length){
          const angle=h.angle+Math.max(0,t+.09)*(h.speed||0)
          const u=Math.sin(angle),v=Math.cos(angle),x=player.x-h.x,z=player.z-h.z
          const along=x*u+z*v
          if(h.type==='rush'&&t>=0)return d(player,enemy)<3.86
          return along>0&&along<h.length&&Math.abs(x*v-z*u)<h.r+.51
        }
        return d(player,h)<h.r+.66
      })
    }}
}

