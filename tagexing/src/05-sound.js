function soundIcon(){
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L12 4V20L7 15H3Z"/><path d="'+(save.muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19')+'"/></svg>'
 if(master)master.gain.value=save.muted?0:.73
}
$('sound').onclick=()=>{save.muted=!save.muted;store();soundIcon()}
let effects,fxVolume,musicVolume
const fxClips={},fxPCM={{BANK}}
const moves={L:'左斩',R:'右斩',F:'突刺',H:'横扫',J:'跃起',G:'格挡',E:'闪避',C:'蓄力'}
function prepareFX(){
 for(const [a,base] of Object.entries(fxPCM)){
  let samples=new Int16Array(Uint8Array.from(atob(base),c=>c.charCodeAt(0)).buffer)
  let clip=fxClips[a]=audio.createBuffer(1,samples.length,24000),channel=clip.getChannelData(0)
  for(let n=0;n<samples.length;n++)channel[n]=samples[n]/32768
 }
}
function hitSound(a,precise){
 if(save.fx===0||save.muted)return
 let t=audio.currentTime,src=audio.createBufferSource(),vol=audio.createGain(),pan=audio.createStereoPanner()
 src.buffer=fxClips[a]
 src.playbackRate.value=precise?1.065:1
 vol.gain.value=precise?.89:.69
 pan.pan.value=({L:-.54,R:.54,H:-.47,E:.46}[a]||0)
 if(a==='E'||a==='H')pan.pan.linearRampToValueAtTime(a==='E'?-.55:.52,t+src.buffer.duration*.75)
 src.connect(pan).connect(vol).connect(effects)
 src.start(t)
}
function levels(){
 if(!audio)return
 fxVolume.gain.setTargetAtTime(.39*save.fx/100,audio.currentTime,.01)
 musicVolume.gain.setTargetAtTime(save.bgm/100,audio.currentTime,.01)
}
function sliders(){
 return '<div class="volumes">'+[['bgm','音乐'],['fx','音效']].map(([id,title])=>'<label>'+title+'<input type="range" id="level'+id+'" min="0" max="100" value="'+save[id]+'"><output id="level'+id+'Text">'+save[id]+'%</output></label>').join('')+'</div>'
}
function hookVolume(){
 for(let id of ['bgm','fx'])$('level'+id).oninput=e=>{
  save[id]=+e.target.value;$('level'+id+'Text').textContent=save[id]+'%';levels();store()
 }
}
$('mixer').onclick=()=>{
 dialog('调音台',sliders()+'<p>点招式听音效，可与首页试听同时播放</p><div id="tester"></div>',[['完成',store]])
 hookVolume()
 for(let [a,title] of Object.entries(moves)){
  let btn=document.createElement('button');btn.textContent=title
  btn.onclick=()=>{
   if(!audio||!mix||audio.state==='suspended')initSound()
   if(save.muted){save.muted=false;soundIcon();store()}
   hitSound(a,true)
  }
  $('tester').append(btn)
 }
}

function initSound(){
 if(!audio){
 audio=new AudioContext();master=audio.createGain()
 master.connect(audio.destination)
 musicVolume=audio.createGain();musicVolume.gain.value=save.bgm/100;musicVolume.connect(master)
 fxVolume=audio.createGain();fxVolume.gain.value=.39*save.fx/100
 const limit=audio.createWaveShaper()
 limit.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh(i/1024-1))
 fxVolume.connect(limit).connect(master)
 prepareFX();soundIcon()
 buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);let data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=rand(-1,1)
 }
 audio.resume();silence();mix=audio.createGain();mix.connect(musicVolume);effects=audio.createGain();effects.connect(fxVolume)
}
function silence(){clearInterval(timer);if(mix)mix.disconnect();if(effects)effects.disconnect()}
function playNode(o,t,d,vol,rise=.004){
 let g=audio.createGain();g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(effects);o.start(t);o.stop(t+d)
}
function note(t,hz,d,v,type='sine',end=0,rise=.004){
 let o=audio.createOscillator();o.type=type;o.frequency.setValueAtTime(hz,t)
 if(end)o.frequency.exponentialRampToValueAtTime(end,t+d*.7)
 playNode(o,t,d,v,rise)
}
function noise(t,d,hz,v,end=0){
 let s=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain()
 s.buffer=buffer;filter.type='bandpass';filter.frequency.setValueAtTime(hz,t);filter.Q.value=1.6
 if(end)filter.frequency.exponentialRampToValueAtTime(end,t+d)
 s.connect(filter).connect(g).connect(effects)
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.start(t);s.stop(t+d)
}
function gong(t,v){
 for(let m of [1,1.49,2.08,2.72,4.07])note(t,380*m,.84,v/m,'sine',400*m)
}
function music(){
 let track=audio.createBufferSource()
 track.buffer=library[stage.tune]
 track.connect(mix);track.start(startTime)
 if(stage.boss)for(const x of notes.filter(x=>x.memory)){
  let t=startTime+(x.n-4)*beat
  note(t,stage.root*({L:2,R:3,G:4}[x.a]),.32,.28,'triangle')
 }
}
