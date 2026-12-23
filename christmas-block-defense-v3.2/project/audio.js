'use strict';
// 音效与圣诞小曲（全部代码合成）
window.Sound=(function(){
const {max,floor,random}=Math;
let muted=0;
 let ac=null,masterBus=null,bgmTimer=0,bgmStep=0;
 function ensureAudio(){
  if(muted)return;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  if(!ac){
   try{
    ac=new AC();
    masterBus=ac.createGain();
    masterBus.gain.value=0.52;
    masterBus.connect(ac.destination);
   }catch{ac=null;return;}
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }
 function tone(f1,f2=f1,dur=0.14,type='triangle',delay=0,vol=0.18){
  if(muted||!ac||!masterBus)return;
  const t0=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(max(28,f1),t0);
  if(f2!==f1)o.frequency.exponentialRampToValueAtTime(max(28,f2),t0+dur);
  g.gain.setValueAtTime(0.0001,t0);
  g.gain.linearRampToValueAtTime(vol,t0+0.008);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g);g.connect(masterBus);o.start(t0);o.stop(t0+dur+0.02);
 }
 function noiseBurst(dur=0.12,freq=1600,vol=0.14,type='bandpass'){
  if(muted||!ac||!masterBus)return;
  const len=max(64,floor(ac.sampleRate*dur));
  const buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=random()*2-1;
  const src=ac.createBufferSource(),flt=ac.createBiquadFilter(),g=ac.createGain();
  const t0=ac.currentTime;
  src.buffer=buf;flt.type=type;flt.frequency.setValueAtTime(freq,t0);
  g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  src.connect(flt);flt.connect(g);g.connect(masterBus);src.start(t0);src.stop(t0+dur+0.01);
 }
 const SFX={
  pick:()=>tone(480,660,0.08,'sine',0,0.14),
  rot:()=>tone(560,780,0.09,'triangle',0,0.15),
  reroll:()=>{tone(440,580,0.08,'triangle',0,0.14);tone(580,760,0.09,'triangle',0.06,0.14);},
  land:(heavy)=>{
   tone(heavy?125:195,heavy?42:75,heavy?0.24:0.14,'sine',0,heavy?0.32:0.22);
   noiseBurst(0.08,900,heavy?0.18:0.1);
  },
  weld:()=>{[784,1046,1318,1568].forEach((f,i)=>tone(f,f,0.18,'sine',i*0.045,0.14));},
  coin:()=>{tone(988,988,0.08,'sine',0,0.13);tone(1318,1318,0.16,'sine',0.055,0.15);},
  shoot:()=>tone(680,420,0.06,'triangle',0,0.07),
  mortar:()=>{tone(180,58,0.19,'sawtooth',0,0.16);noiseBurst(0.14,720,0.14);},
  bell:()=>{tone(523,523,0.42,'sine',0,0.22);tone(1046,1046,0.28,'triangle',0,0.12);tone(1568,1568,0.18,'sine',0.02,0.08);},
  hit:()=>tone(320,180,0.06,'square',0,0.06),
  steal:()=>{tone(420,240,0.14,'sawtooth',0,0.16);tone(240,170,0.16,'sawtooth',0.12,0.16);},
  collapse:()=>{tone(190,45,0.38,'sawtooth',0,0.25);noiseBurst(0.28,580,0.22,'lowpass');},
  win:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,f,0.26,'triangle',i*0.08,0.18));},
  lose:()=>{[392,349,311,261].forEach((f,i)=>tone(f,f*0.92,0.28,'sawtooth',i*0.11,0.16));}
 };
 function tickBGM(dt,danger){
  if(muted||!ac)return;
  if((bgmTimer-=dt)>0)return;
  bgmTimer=danger?0.175:0.225;
  // 欢快洗脑的圣诞铃儿响叮当 × 玩具行军进行曲循环
  const mel=[659,659,659,0, 659,659,659,0, 659,784,523,587, 659,0,0,0,
             698,698,698,698, 698,659,659,659, 659,587,587,659, 587,0,784,0];
  const bass=[261,0,196,0, 261,0,196,0, 261,0,220,0, 196,0,196,0,
              349,0,261,0, 261,0,196,0, 293,0,196,0, 261,0,196,0];
  const idx=bgmStep++%mel.length;
  if(mel[idx]>0)tone(mel[idx],mel[idx],0.16,'sine',0,0.055);
  if(bass[idx]>0)tone(bass[idx]*0.5,bass[idx]*0.5,0.18,'triangle',0,0.075);
  if(idx%2===0)noiseBurst(0.035,6800,0.035,'highpass'); // 雪橇银铃节拍
 }
return {ensureAudio,tone,noiseBurst,SFX,tickBGM,setMuted:v=>{muted=v}};
})();
