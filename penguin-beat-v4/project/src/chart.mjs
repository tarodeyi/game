export const tracks=['阳光浮冰','水晶峡谷','极光狂欢']
export const bpm=[105,120,135]
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
export const tier=n=>n<5?0:n<10?1:n<20?2:n<30?3:4
export const names=['有点孤单','小小聚会','快乐伙伴','盛大的派对','完美企鹅盛典']
export const lead=(n,s)=>n.final?2.2:s.beat*1.65
export const moves={
 left:['左滑','横跳','#00bc81'],right:['右滑','横跳','#00bc81'],
 up:['上滑','翻滚','#9b58ff'],down:['下滑','俯冲','#fa6a27']
}
export const surfTime=(s,t)=>s.level>0&&t>=41&&t<=52.8
export function surfPath(t){return Math.sin((t-42)*Math.PI/2)*1.92}
export function chart(level){
  const beat=60/bpm[level], out=[]
  const push=(k,hold=false,final=false)=>{
    const at=k*beat
    out.push({at,hold,final,bonus:0,land:at+(final?3.12:(hold?1.34:.62)*beat)})
  }
  // Each note owns an empty gap, its target ice, and its musical accent.
  for(let k=4;k*beat<100;){
    const t=k*beat
    // Keep the nine original accents on the same ice road, one hop every two beats.
    if(level===2&&t>=79.2&&t<90.5){
      for(let q=183;q<=199;q+=2)push(q)
      k=Math.ceil(90.6/beat);continue
    }
    if(t>=40&&t<54){k=Math.ceil(54/beat/4)*4;continue}
    if(t>=12 && k%16===12 && t<98 && (t<38||t>=56)){
       push(k+2,true);k+=4;continue
    }
    push(k)
    k+=t<9||level===0&&t<21||level===0&&k%8===6||level===1&&k%16===10?2:1
  }
  for(const t of (level===2?[22,30,36,58,68,76,92]:[23,33,58,68,77,86,94])){
    const i=out.findIndex((n,j)=>n.at>=t&&out.slice(j,j+3).length===3&&out.slice(j,j+3).every(a=>!a.hold&&!a.fish)&&out[j+2].at-n.at<=beat*3.1)
    if(i>=0)for(let j=0;j<3;j++){out[i+j].fish=j+1;out[i+j].bonus=j===2?(t>=77?5:3):0}
  }
  const patterns=level===0?['left','right','left','right']:['left','right','up','down','up','left','down','right']
  let index=0,last=6
  // Leave at least two beats of warning for each new swipe.
  for(const n of out){
    if(n.at-last<(level===0?5:level===1?3.45:2.7)||n.fish||n.hold||n.at>98)continue
    if(level===2&&n.at>78&&n.at<91)continue
    n.dir=patterns[index++%patterns.length]
    last=n.at
  }
  push(Math.round(106/beat),true,true)
  return out
}
export function fresh(level){
  const beat=60/bpm[level]
  const trail=level===0?[]:Array.from({length:Math.floor(9/beat)+1},(_,j)=>{
     const at=Math.ceil(42.5/beat)*beat+j*beat
     return {at,x:surfPath(at)}
  })
  return {level,notes:chart(level),beat,trail,steer:0,side:0,surfCount:0,swipes:0,dragging:false,i:0,t:-4,team:1,streak:0,best:0,perfect:0,points:0,fish:0,total:0,jumps:[],falls:[],joins:[-10],flash:'',last:-9,down:null,locked:false,launch:0,pick:-10,landed:0}
}
function add(s,n,t){
  const before=s.team
  s.team=Math.min(30,s.team+n)
  for(let j=before;j<s.team;j++)s.joins[j]=t+(j-before)*.079
  if(s.team>before){s.newAt=t;s.add=s.team-before}
}
function hit(s,now,grade,auto=false){
  const n=s.notes[s.i++],before=s.team
  n.grade=grade;n.auto=auto;n.hit=now
  s.down=null;s.locked=false
  s.last=now;s.grade=grade;s.flash=auto?'蓄满起跳':['失误','不错','很棒','完美！'][grade]
  if(n.dir&&grade)s.swipes++
  s.streak=grade===3?s.streak+1:0
  s.best=Math.max(s.best,s.streak)
  if(grade===3)s.perfect++
  if(grade){
    s.points+=grade*100+s.streak*5
    if(s.streak&&s.streak%5===0)add(s,1,now)
  }else if(!n.final){
    s.team=Math.max(1,before-(before>=25?4:before>=15?3:before>=6?2:1))
    for(let j=s.team;j<before;j++)s.falls.push({at:now+.115*(j-s.team),id:j})
  }
  if(n.final)s.launch=grade
  // Late hits still get a visible arc. Do not move the next beat or its judgement.
  const start=Math.max(s.jumps.at(-1)?.land??0,n.at-.092,now)
  const landing=Math.max(n.land,Math.min(start+.20,(s.notes[s.i]?.at??120)-.055))
  s.jumps.push({dir:n.dir,at:start,land:landing,high:n.hold,grade,final:n.final})
  s.sound?.(grade,s.team-before,before-s.team)
}
function land(s,n){
  if(!n.fish)return
  if(n.fish===1)s.fish=0
  if(!n.grade){s.fish=0;return}
  s.fish++;s.total++;s.pick=n.land;s.points+=150
  const bonus=n.bonus&&s.fish===3?n.bonus:0
  if(bonus)add(s,bonus,n.land)
  s.chime?.(bonus)
}
export function advance(s,now){
  const elapsed=Math.max(0,now-s.t)
  now=Math.max(now,s.t)
  s.t=now
  if(now<0)return
  if(s.trail.length){
    const target=s.dragging&&surfTime(s,now)?s.steer:0
    s.side+=(target-s.side)*(1-Math.exp(-elapsed*20))
    for(const f of s.trail){
      if(f.done||now<f.at)continue
      f.done=true
      if(s.dragging&&Math.abs(f.x-s.side)<.99){
        f.caught=true;s.total++;s.surfCount++;s.points+=150;s.splashAt=now
        if(s.surfCount%4===0)add(s,1,now)
        s.chime?.(0)
      }
    }
  }
  for(;;){
    let n=s.notes[s.i],p=s.notes[s.landed]
    if(p&&p.land<=now&&p.grade!==undefined){land(s,p);s.landed++;continue}
    if(!n)break
    const dt=now-n.at
    if(n.hold&&(s.locked||s.down!=null&&now-s.down>=.16)&&dt>=.11){
       hit(s,now,2,true);continue
    }
    const close=Math.min(.25,((s.notes[s.i+1]?.at??120)-n.at)/2)
    if(dt>close&&!(n.hold&&s.down!=null&&s.down-n.at<=close&&now-s.down<.16)){
      hit(s,now,0);continue
    }
    break
  }
}
const grade=dt=>Math.abs(dt)<=.11?3:Math.abs(dt)<=.18?2:1
export function press(s,now){
  advance(s,now)
  const n=s.notes[s.i]
  if(!n||now<0)return
  const dt=now-n.at
  if(n.hold){
    if(dt>=-lead(n,s)-.48)s.down=now
  }else if(!n.dir&&dt>=-.25)hit(s,now,grade(dt))
}
export function release(s,now){
  advance(s,now)
  const n=s.notes[s.i]
  if(!n?.hold||s.down===null)return
  const valid=now-s.down>=.16
  s.down=null
  if(!valid)return
  if(now<n.at-.25)s.locked=true
  else hit(s,now,grade(now-n.at))
}
export function swipe(s,now,dir,index){
  advance(s,now)
  const n=s.notes[s.i]
  if(index!==s.i||!n||n.dir!==dir||now<n.at-.34)return false
  hit(s,now,grade(now-n.at))
  return true
}
export function steer(s,x){
  s.dragging=true;s.steer=clamp(x,-2.6,2.6)
}
