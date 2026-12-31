let samples,suite,pressureBus,orbit,pressure=1,clockNext=0,clockHit=0
let audio,track,buffer,foley,volume,current,disabled=false,muted=false
const $=id=>document.getElementById(id)
const cues={home:[0,8],clean:[8,32],stage1:[0,24,.93],stage2:[24,48,.69],stage3:[48,72,.66],count:[72,82,.75],win:[82,104,.57]}
let pausedAudio=false,media,waiting=false
let direct=true,player,source='',serial=0
const native=new Set()
function playingMusic(){return !disabled&&!pausedAudio&&(media?!media.paused&&!waiting:!!track&&audio?.state==='running')}
function status(){
 const on=playingMusic()
 $('music').classList.toggle('active',on)
 $('music').setAttribute('aria-pressed',String(on))
 $('listen').textContent=on?(direct?'♫ MP3 · 切换播放':'♫ Web Audio · 切换'):'♫ 试听音乐'
}
setInterval(status,240)
function playMedia(){
 if(!media||pausedAudio||disabled)return
 const m=media,token=++serial
 m.play().then(()=>{if(token===serial&&media===m)waiting=false}).catch(()=>{if(token===serial&&media===m){waiting=true;if(direct&&audio?.state==="running"){direct=false;cue(current,true)}}})
}
function fallback(name){
 const [from,to,gain=.88]=cues[name]
 const m=media=player??=new Audio()
 m.volume=gain
 m.onloadedmetadata=()=>{m.currentTime=from}
 m.ontimeupdate=()=>{if(m.currentTime>=to){if(name==='count')m.pause();else m.currentTime=from}}
 m.onended=()=>{if(name!=='count'&&m===media){m.currentTime=from;playMedia()}}
 const key=['home','clean'].includes(name)?'home':'battle'
 if(source!==key){
  source=key;m.src='data:audio/mpeg;base64,'+(key==='home'?themeTrack:yearTrack)
 }else m.currentTime=from
 m.onerror=()=>{if(media===m&&direct&&audio){direct=false;source='';cue(name,true)}}
 playMedia()
}
async function decode(bytes){
 const data=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer
 return new Promise((resolve,reject)=>audio.decodeAudioData(data,resolve,reject))
}
export function unlock(){
 if(pausedAudio)return
 if(!current&&direct)cue('home')
 if(waiting)playMedia()
 const Context=window.AudioContext||window.webkitAudioContext
 if(!audio&&Context){try{audio=new Context()}catch{}}
 if(!audio){if(!current)cue('home');return}
 if(audio.state!=='running')audio.resume().catch(()=>{})
 if(pressureBus)return
 pressureBus=audio.createGain()
 orbit=audio.createStereoPanner?.()||audio.createGain()
 pressureBus.connect(orbit);orbit.connect(audio.destination)
 function load(bytes,names,set){
  decode(bytes).then(set).catch(()=>names.forEach(n=>native.add(n))).finally(()=>{
   if(!direct&&names.includes(current||'home'))cue(current||'home',true)
  })
 }
 load(themeTrack,['home','clean'],b=>buffer=b)
 load(yearTrack,['stage1','stage2','stage3','count','win'],b=>suite=b)
 decode(skillTrack).then(b=>samples=b).catch(()=>{})
 decode(impactTrack).then(b=>foley=b).catch(()=>{})
}
for(const event of ['pointerdown','touchend','keydown','click'])document.addEventListener(event,e=>{if(!e.target.closest?.('#music,#listen'))unlock()},true)
export function cue(name,force=false){
  if(current===name&&!force)return
  serial++;current=name
  if(media){media.ontimeupdate=media.onended=media.onloadedmetadata=media.onerror=null;media.pause();media=null;waiting=false}
  if(!audio){if(cues[name]&&!disabled)fallback(name);return}
  if(!name.startsWith('stage'))pressureBus.gain.setTargetAtTime(0,audio.currentTime,.04)
  const now=audio.currentTime
  if(track){
    volume.gain.cancelScheduledValues(now)
    volume.gain.setTargetAtTime(0,now,.064)
    track.stop(now+.29);track=null
  }
  if(!cues[name]||disabled)return
  if(direct){fallback(name);return}
  const [from,to,gain=.88]=cues[name]
  const clip=name==='home'||name==='clean'?buffer:suite
  if(!clip){if(native.has(name))fallback(name);return}
  track=audio.createBufferSource();volume=audio.createGain()
  track.buffer=clip;track.loop=name!=='count';track.loopStart=from;track.loopEnd=to
  volume.gain.setValueAtTime(0,now);volume.gain.linearRampToValueAtTime(gain,now+.145)
  track.connect(volume);volume.connect(audio.destination)
  if(name==='count')track.start(now,from,to-from)
  else track.start(now,from)
}
// A stereo layer independent of music. Every hit lowers the noise floor.
export function tension(level,ratio){
  if(!audio||!pressureBus||muted)return
  const t=audio.currentTime
  if(t+.04<clockNext&&Math.abs(ratio-pressure)<.055)return
  const fade=.14+.86*ratio
  pressureBus.gain.setTargetAtTime(fade,t,.065)
  orbit.pan?.setTargetAtTime(.78*Math.sin(t*1.82),t,.15)
  pressure=ratio
  if(t<clockNext)return
  clockHit++
  clockNext=t+[0,.21,.65,.41][level]*(1.34-.4*ratio)
  function noise(start,duration,rate,amp){
    if(!samples)return
    const source=audio.createBufferSource(),g=audio.createGain()
    source.buffer=samples;source.playbackRate.value=rate
    const end=t+duration/rate
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.016)
    g.gain.linearRampToValueAtTime(0,end)
    source.connect(g);g.connect(pressureBus);source.start(t,start,duration)
  }
  function pulse(from,to,amp,dur,wait=0){
    const o=audio.createOscillator(),g=audio.createGain(),s=t+wait
    o.type='sine';o.frequency.setValueAtTime(from,s);o.frequency.exponentialRampToValueAtTime(to,s+dur)
    g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(amp,s+.006);g.gain.exponentialRampToValueAtTime(.0001,s+dur)
    o.connect(g);g.connect(pressureBus);o.start(s);o.stop(s+dur)
  }
  if(level===1){
    noise(.05+clockHit%4*.26,.26,.92+clockHit%3*.12,.62)
    if(clockHit%11===0){pulse(930,884,.077,.16);pulse(1220,1180,.052,.25,.11)}
  }else if(level===2){
    noise(1.81,1.09,.72,.94);pulse(112,41,.19,.28);pulse(91,40,.123,.25,.17)
  }else{
    pulse(clockHit%2?1680:1290,484,.123,.047)
    if(clockHit%8===0)noise(3.01,.68,.955,.139)
  }
}
export function frenzy(on){
  if(track&&current==='clean')track.playbackRate.setTargetAtTime(on?1.12:1,audio.currentTime,.15)
}
export function suspend(on){
 pausedAudio=on
 if(on){media?.pause();audio?.suspend().catch(()=>{})}
 else{unlock();if(media?.paused)playMedia()}
}
export function tone(f,end,duration=.14,type='sine',level=.062){
  if(!audio||muted)return
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
  g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration)
}
let lastSound=-1
export function sound(kind){
  if(!foley||muted)return
  const index=['wood','glass','metal','soft','hit','soda','reward','bang'].indexOf(kind)
  const now=audio.currentTime
  if(index<0||index<6&&now-lastSound<.047)return
  lastSound=now
  const node=audio.createBufferSource(),g=audio.createGain()
  const [offset,rate]=[[.19,1],[1.01,1.16],[3.78,.8],[2.97,.94],[.19,1.38],[3.78,1.27],[1.01,1.85],[5.91,.86]][index]
  node.buffer=foley;node.playbackRate.value=rate+Math.random()*.07
  g.gain.setValueAtTime(.56,now);g.gain.setTargetAtTime(0,now+.65,.062)
  node.connect(g);g.connect(audio.destination);node.start(now,offset,.77)
}
// Offsets, durations and pitch are in source-buffer time.
const cuesFX={
  wealth:[3.02,.22,1.68,.27,890,1560],brave:[.09,.343,.73,.83,182,37],cat:[7.99,.59,1.12,.89,460,860],
  ice:[3.41,.32,1.61,.29,1650,556],bolt:[4.54,.45,1.3,1.77,1360,91],free:[1.8,.96,1.18,1.75,125,480],
  love:[3.025,.34,1.18,.28,500,945],dream:[1.65,1.19,1.72,1.77,987,88],joy:[4.64,.37,1.68,1.81,248,1788],
  luck:[3.018,.72,1.59,.31,540,1375],pc:[0,.81,1.46,1,379,142],pie:[1.87,.66,1.74,1.33,245,720],
  bill:[.555,.316,.89,.95,117,56],cloud:[1.92,1.02,.92,1.63,293,94],
  '加班三连拳':[.02,.87,1,.91,220,80],'周一降临':[.51,.5,.75,.79,720,110],
  '消息轰炸':[3.01,.65,1.98,.19,715,930],'老板画饼':[1.93,.72,1.95,1.77,90,584],
  '家具投掷':[.96,.55,.67,.85,190,42],'疯狂冲撞':[1.86,.86,1.24,2.15,88,390],
  '内耗黑洞':[1.91,1.01,.78,1.96,345,44],'文件龙卷风':[.54,.96,1.38,.87,137,524],
  '加班分身':[.072,.59,1.74,.82,176,468],'时间倒流':[3.03,.71,.77,.19,712,100],
  '激光扫射':[4.53,.44,.8,2.2,1345,129],'午夜时针':[3.012,.78,1,.23,480,193],
  '闹钟炸弹':[3.014,.757,1.39,.246,779,321],'落地冲击':[.61,.69,.76,.83,196,35],
  '最后避难所':[3.412,.341,.86,.234,330,664]
}
export function skillSound(id,level=0){
  if(!audio||muted)return
  const [offset,dur,pitch,volume,f1,f2]=cuesFX[id]
  const rate=pitch*(level===3?1.09:1)
  tone(f1,f2,Math.min(.45,dur/rate),['bolt','激光扫射','pc'].includes(id)?'sawtooth':'triangle',level?.063:.082)
  if(!samples)return
  const src=audio.createBufferSource(),gain=audio.createGain(),t=audio.currentTime
  src.buffer=samples;src.playbackRate.value=rate
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+.006)
  gain.gain.setValueAtTime(volume,t+dur/rate*.68);gain.gain.linearRampToValueAtTime(0,t+dur/rate)
  src.connect(gain);gain.connect(audio.destination);src.start(t,offset,dur)
}
function icons(){
  $('music').classList.toggle('off',disabled)
  $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L13 4V20L7 15H3Z"/><path d="'+(!muted?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M17 9L23 15M23 9L17 15')+'"/></svg>'
}
icons()
$('music').onclick=()=>{
 disabled=playingMusic()
 if(!disabled)unlock()
 cue(current||'home',true);icons();status()
}
$('listen').onclick=()=>{
 if(playingMusic())direct=!direct
 disabled=false;unlock();cue('home',true);icons();status()
}
$('sound').onclick=()=>{unlock();muted=!muted;if(audio&&muted)pressureBus.gain.setTargetAtTime(0,audio.currentTime,.02);icons();tone(440,810)}


