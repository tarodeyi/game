import {createMusic} from './music'

// One context and master mute for the local soundtrack and action cues.
export function createSound(){
 let music:ReturnType<typeof createMusic>
 let ac:AudioContext, out:GainNode, muted=false, last=0
 function enable(){
  if(!window.AudioContext)return
  if(!ac){
   try{ac=new AudioContext()}catch{return}
   out=ac.createGain();out.gain.value=muted?0:.52
   const limit=ac.createDynamicsCompressor();limit.threshold.value=-12;limit.ratio.value=12
   out.connect(limit);limit.connect(ac.destination)
   music=createMusic(ac,out)
  }
  if(ac.state!=='running')void ac.resume().catch(()=>{})
 }
 function pop(f:number,to:number,time:number,volume:number,delay=0,type:OscillatorType='sine'){
  const osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
  osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(to,t+time)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+time)
  osc.connect(g);g.connect(out);osc.start(t);osc.stop(t+time+.01)
 }
 function hiss(len:number){
  let b=ac.createBuffer(1,Math.round(ac.sampleRate*len),ac.sampleRate),f=b.getChannelData(0)
  for(let i=0;i<f.length;i++)f[i]=(Math.random()-.5)*Math.pow(1-i/f.length,3)*.24
  let s=ac.createBufferSource();s.buffer=b;s.connect(out);s.start()
 }
 function play(s:string){
  if(!ac||muted)return
  switch(s){
   case 'warn':pop(420,890,.21,.4,0,'triangle');pop(440,990,.25,.4,.18,'triangle');break
   case 'look':pop(245,90,.24,.31,0,'triangle');break
   case 'bonk':if(ac.currentTime-last<.08)break;last=ac.currentTime;pop(170,48,.3,.65);pop(1700,530,.15,.25);hiss(.13);break
   case 'fake':pop(850,300,.29,.21);break
   case 'bank':pop(690,1350,.17,.25);break
   case 'bite':pop(390,90,.11,.39);hiss(.052);break
   case 'burp':pop(160,51,.38,.43,0,'sawtooth');break
   case 'fire':hiss(.45);pop(230,62,.3,.35);break
   case 'push':pop(340,1150,.24,.26);break
   case 'end':for(let k=0;k<10;k++)pop(430+Math.random()*700,1600,.17,.17,k*.05);break
   case 'dish':case 'steal':pop(860,1900,.23,.28);break
   case 'reach':case 'ui':pop(190,450,.12,.17);break
  }
 }
 return {
  enable,play,
  sync(playing:boolean,seconds:number,danger:boolean){
   music?.sync(playing&&!muted,seconds,danger)
  },
  mute(v:boolean){
   muted=v
   if(out)out.gain.setTargetAtTime(v?0:.52,ac.currentTime,.005)
  },
  close(){music?.dispose();if(ac)void ac.close()}
 }
}
