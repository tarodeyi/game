// Goal Pop original 8-bar loop. All scheduling uses the Web Audio clock.
const music=(()=>{
 let bus,beat=0,next=0,handle,playing=false
 const roots=[38,34,41,36,38,43,34,36]
 const phrases=[
 [74,0,77,81,0,79,77,0,72,74,0,69,0,72,0,0],
 [70,0,74,0,0,77,0,74,0,72,70,0,65,0,0,0],
 [69,72,0,77,0,76,0,72,81,0,79,0,77,0,0,72],
 [76,0,79,0,72,0,0,74,0,76,0,67,0,0,72,0],
 [81,0,77,0,74,0,72,74,0,69,0,0,77,79,0,0],
 [79,0,82,0,0,81,79,0,74,0,70,0,0,74,0,0],
 [77,0,74,70,0,72,0,74,0,77,0,81,0,79,0,77],
 [76,0,0,72,79,0,76,0,74,0,72,0,67,0,69,73]]
 const hz=n=>440*2**((n-69)/12)
 function note(t,f,type,level,len,end){
  const o=ac.createOscillator(),g=ac.createGain()
  o.type=type;o.frequency.setValueAtTime(f,t)
  if(end)o.frequency.exponentialRampToValueAtTime(end,t+len*.7)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.006)
  g.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(g).connect(bus);o.start(t);o.stop(t+len+.01)
 }
 function schedule(){
  if(!playing||ac.state!=='running')return
  if(next<ac.currentTime)next=ac.currentTime+.015
  while(next<ac.currentTime+.24){
   let j=beat%16,b=Math.floor(beat/16)%8,r=roots[b],n=phrases[b][j],t=next
   if(j%4===0)note(t,165,'sine',.31,.21,46)
   if(j%8===4)note(t,345,'triangle',.13,.125,115)
   if(j%2===0||j===15)note(t,6150,'square',.012,.038,3650)
   if([0,3,6,8,11,14].includes(j))note(t,hz(r+(j===6?12:j===11?7:0)),'triangle',.23,.27)
   if(n){note(t,hz(n),'triangle',.16,.265);note(t,hz(n)*2,'sine',.045,.105)}
   if(j===2||j===10)for(let d of [12,[0,4,5].includes(b)?15:16,19])note(t,hz(r+d),'sine',.06,.25)
   next+=60/128/4;beat++
  }
 }
 function unlock(){
  try{
   if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)()
   if(ac.state!=='running')ac.resume().then(schedule).catch(()=>{})
  }catch{}
 }
 function play(){
  unlock();if(!ac||playing||muted)return
  playing=true;bus=ac.createGain();bus.gain.value=.82;bus.connect(ac.destination)
  next=ac.currentTime+.02;beat=0;schedule();handle=setInterval(schedule,50)
 }
 function pause(){
  playing=false;clearInterval(handle);if(bus){bus.disconnect();bus=null}
 }
 return {play,pause,unlock,get output(){return bus}}
})()
document.addEventListener('pointerdown',()=>{if(!muted)music.unlock()},{capture:true})
function toggleSound(){
 muted=!muted
 if(muted)music.pause();else music.play()
 sound.textContent=$('#liveSound').textContent=muted?'♫ 关':'♫ 开'
}
sound.onclick=$('#liveSound').onclick=toggleSound
