let a,bus,off=false,mute=false,paused=false,mode='home',next=0,step=0,fast=false,last=0
const $=id=>document.getElementById(id)
const songs={
 home:[104,62,[0,5,9,7],[0,4,2,-1,7,4,9,7]],
 clean:[118,65,[0,7,5,2],[4,7,9,12,-1,9,4,2]],
 stage1:[138,50,[0,3,8,7],[0,7,3,12,0,3,7,10]],
 stage2:[112,47,[0,5,3,7],[12,-1,7,3,0,-1,3,7]],
 stage3:[152,52,[0,8,5,7],[7,12,7,3,7,10,12,15]],
 stage4:[128,48,[0,3,5,8],[3,0,7,-1,10,7,12,3]],
 stage5:[144,53,[0,7,8,3],[12,3,7,0,15,12,7,3]],
 count:[120,55,[0,2,4,7],[0,7,12,7,12,14,16,19]],
 win:[132,62,[0,5,7,0],[12,16,19,21,19,16,14,12]]
}
function voice(t,f,end,len,gain,type,out){
 const o=a.createOscillator(),g=a.createGain()
 o.type=type;o.frequency.setValueAtTime(Math.max(1,f),t);o.frequency.exponentialRampToValueAtTime(Math.max(1,end),t+len)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.01)
}
function schedule(){
 if(!a||paused||off||!songs[mode]||a.state!=='running')return
 const [tempo,key,roots,notes]=songs[mode],beat=30/tempo/(mode==='clean'&&fast?1.12:1),battle=mode.startsWith('stage')
 next=Math.max(a.currentTime+.005,next)
 while(next<a.currentTime+.18){
  const i=step%8,t=next,r=key+roots[(step>>3)%4],n=notes[i]
  function pluck(k,d,v,type='triangle'){
   const hz=440*2**((r+k-69)/12);voice(t,hz,hz,d,v,type,bus)
  }
  if(n>=0){pluck(n,.41,.145);pluck(n+12,.17,.035,'sine')}
  if(i%2===0){pluck(i===6?-17:-24,.46,.21,'sine');voice(t,153,44,.19,.17,'sine',bus)}
  if(i===2||i===6){pluck(battle?3:4,.24,.06);pluck(7,.26,.08);voice(t,960,155,.095,.041,'triangle',bus)}
  if(battle||mode==='win'||mode==='count')voice(t,4200,2600,.042,.018,'square',bus)
  if(mode==='count'&&i%4===0)pluck(24,.27,.11,'sine')
  step++;next+=beat
 }
}
function status(){
 const on=!!a&&!off&&a.state==='running'&&!paused
 $('listen').textContent=on?'♫ 关闭音乐':'♫ 试听音乐'
 $('music').classList.toggle('active',on);$('music').classList.toggle('off',off)
 $('sound').textContent=mute?'🔇':'🔊'
}
export function unlock(){
 if(paused)return
 if(!a){
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return
  a=new C();bus=a.createGain();bus.connect(a.destination)
  a.onstatechange=()=>{schedule();status()}
  setInterval(schedule,45)
 }
 if(a.state!=='running')a.resume().then(schedule).catch(()=>{})
 schedule();status()
}
export function cue(s){mode=s;step=0;next=0;fast=false;schedule()}
export function suspend(on){paused=on;if(on)a?.suspend();else unlock()}
export function frenzy(on){fast=on}
export function tone(f,end,d=.14,type='sine',v=.062){if(a&&!mute)voice(a.currentTime,f,end,d,v,type,a.destination)}
export function sound(k){
 const f=({wood:268,glass:1540,metal:725,soft:163,hit:330,soda:990,reward:545,bang:123})[k]||294
 tone(f,k==='reward'?1350:f*.22,k==='bang'?.36:.15,'triangle',.18)
 tone(130,39,.15,'sine',.12)
}
export function skillSound(id,level){
 const k=Array.from(id).reduce((s,x)=>s+x.codePointAt(0),0)
 tone(220+k%470,120+k%1240,.29,'triangle',.14);tone(290+k%170,60,.23)
}
export function tension(level,ratio){
 if(a&&!mute&&a.currentTime>last){last=a.currentTime+.42+ratio*.47;tone(96+level*21,45,.18,'sine',.08)}
}
$('listen').onclick=$('music').onclick=()=>{off=!!a&&!off&&a.state==='running';unlock();if(bus)bus.gain.value=off?0:1;status()}
$('sound').onclick=()=>{mute=!mute;unlock();status();tone(410,900)}
for(const e of ['pointerdown','keydown','touchend','click'])document.addEventListener(e,x=>{if(!x.target.closest?.('#listen,#music')&&(!a||a.state!=='running'))unlock()},true)
status()
