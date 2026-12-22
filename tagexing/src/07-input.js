function judge(x,action,d,short=false){
 let t=clock(),ok=x.a===action&&Math.abs(d)<=.17,precise=ok&&Math.abs(d)<=.075
 x.done=true;x.ok=ok;x.at=t;lastAt=t
 if(ok){
 hitSound(action,precise)
 if(action==='C'){last='剑气';hit=t;attack='R'}
 combo++;peak=Math.max(peak,combo)
 if(precise){perfect++;if(perfect%10===0)life=Math.min(5,life+1)}
 if(x.memory)reply++
 if((energy+=precise?1:.5)>=12){energy=0;fever=t+16*beat;shield=true}
 let val=precise?100:70;quality+=val/100;score+=Math.round(val*(1+Math.min(1,combo*.04))*(fever>t?2:1))
 last=action==='C'?'剑气迸发':combo%5===0?'回旋斩':precise?'绝妙':'命中';msgColor=precise?'#ffed96':'#fff'
 chain=(chain+action).slice(-3)
 if(chain==='LLR'||chain==='RRL'){last=chain==='LLR'?'回风剑':'燕返';burst=t}
 if(action==='F')last='惊鸿刺';if(action==='H')last='横扫千军'
 if(combo===6)last='剑气初成'
 if(combo===12)last='万剑归宗'
 if(x===notes.at(-1)){last='一剑定乾坤';burst=t}
 if(action==='G'&&precise){block=t;parries++;last='破 · 弹反'}

 }else{
 miss++;chain="";combo=0;energy=Math.max(0,energy-2);hurt=t
 last=!action?'漏招':x.a!==action?'错招':d<0?'抢拍':'慢拍'
 if(index===0&&x.n<12)last+=' · 免伤'
 else if(shield){shield=false;last='护体'}else if(!training)life--
 msgColor='#ffa484';note(audio.currentTime,140,.28,.34,'triangle',48)
 }
 feedback(x,action,d,ok,precise,short);explode(x.a,ok,precise);status();if(!life)finish(false)
}
let hold=null
function release(){
 if(!hold||mode!=='play')return
 let h=hold;hold=null
 let short=clock()-h.t<beat*.94;judge(h.x,short?'':'C',h.d,short)
}
function input(a){
 if(mode!=='play'||!stage.keys.includes(a)||hold)return
 const t=clock(),n=(t-save.delay/1000)/beat
 if(stage.boss&&n>=36&&n<67.5&&Math.floor(n/4)%2===1&&n%4<3.5)return
 let x=notes.filter(x=>!x.done&&Math.abs(x.n-n)*beat<=.245).sort((a,b)=>Math.abs(a.n-n)-Math.abs(b.n-n))[0]
 hit=t;attack=a
 $(a).animate([{scale:'.85'},{scale:'1'}],{duration:160})
 if(x&&a==='C'&&x.a===a&&Math.abs(n-x.n)*beat<=.17){hold={x,t,d:(n-x.n)*beat};return}
 if(x)judge(x,a,(n-x.n)*beat)

}
for(let a of 'LGRFHJEC')$(a).onpointerdown=e=>{e.preventDefault();input(a)}
$('C').onpointerup=$('C').onpointercancel=release
 onkeyup=e=>{if(e.code==='KeyL')release()}
onkeydown=e=>{
 if(e.repeat)return
 let a=({KeyF:'F',KeyH:'H',KeyJ:'J',KeyK:'E',KeyL:'C',KeyA:'L',KeyD:'R',KeyS:'G',ArrowLeft:'L',ArrowRight:'R',Space:'G'})[e.code]
 if(a&&mode==='play'){e.preventDefault();input(a)}
 if(e.code==='Escape')pause()
}
const leaves=Array.from({length:44},()=>[Math.random(),Math.random(),rand(.6,1.5),rand(0,6)])
function explode(a,ok,precise){
 for(let i=0;i<(precise?36:17);i++){
 let angle=rand(0,PI*2),speed=rand(.09,.55)
 particles.push({x:W*.5+V*.066,y:baseline()-V*.163,t:clock(),dx:cos(angle)*speed,dy:ok?sin(angle)*speed:.2+speed,color:ok?precise?'#ffde74':colors[a]:'#ef5136'})
 }
}
function circle(x,y,r,c,w=0){
 fx.beginPath();fx.arc(x,y,r,0,2*PI)
 if(w){fx.strokeStyle=c;fx.lineWidth=w;fx.stroke()}
 else {fx.fillStyle=c;fx.fill()}
}
function txt(text,x,y,size,col){
 fx.fillStyle=col;fx.font=size+'px brush,serif';fx.textAlign='center';fx.textBaseline='middle';fx.fillText(text,x,y)
}
