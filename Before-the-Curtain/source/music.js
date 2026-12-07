function orchestra(){
  let ctx=null,master=null,noise=null,enabled=true;const playing=new Set();
  function unlock(){
    if(!enabled)return;
    try{if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
      ctx=new Audio({latencyHint:'interactive'});master=ctx.createGain();master.gain.value=.61;master.connect(ctx.destination);
      const size=Math.ceil(ctx.sampleRate*.12);noise=ctx.createBuffer(1,size,ctx.sampleRate);
      const data=noise.getChannelData(0);let prev=0;
      for(let i=0;i<size;i++){prev=.45*prev+.55*(Math.random()*2-1);data[i]=prev;}
    }if(ctx.state!=='running')ctx.resume().catch(()=>{});}catch{}
  }
  function audioTime(ms){
    let time=ctx.currentTime+(ms-performance.now())/1000;
    if(ctx.getOutputTimestamp){const out=ctx.getOutputTimestamp();if(out.performanceTime>0&&Math.abs(performance.now()-out.performanceTime)<600)
      time=out.contextTime+(ms-out.performanceTime)/1000;}
    return Math.max(ctx.currentTime+.001,time);
  }
  function voice(start,length,volume,wave,freq,tail=freq){
    if(!enabled||ctx?.state!=='running')return;
    const s=ctx.createOscillator(),gain=ctx.createGain();s.type=wave;s.frequency.setValueAtTime(freq,start);s.frequency.exponentialRampToValueAtTime(tail,start+length);
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+Math.min(.012,length*.12));gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    s.connect(gain);gain.connect(master);play(s,[gain],start,length);
  }
  function play(node,nodes,start,len){playing.add(node);node.onended=()=>{playing.delete(node);node.disconnect();nodes.forEach(n=>n.disconnect());};node.start(start);node.stop(start+len+.012);}
  function knock(t,heavy){const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=noise;f.type='bandpass';f.frequency.value=heavy?1270:1970;f.Q.value=1.6;
    g.gain.setValueAtTime(heavy?.60:.30,t);g.gain.exponentialRampToValueAtTime(.0001,t+.069);s.connect(f);f.connect(g);g.connect(master);play(s,[f,g],t,.08);
    voice(t,.096,heavy?.18:.105,'sine',heavy?420:660,heavy?150:320);}
  function stop(){if(!ctx)return;for(const n of playing)try{n.stop();}catch{}}
  function groan(t,step,root,act){
    const len=3.5*step,o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
    o.type='sawtooth';o.frequency.setValueAtTime(root*.503,t);o.frequency.exponentialRampToValueAtTime(root*.485,t+len);
    f.type='bandpass';f.Q.value=3.8;f.frequency.setValueAtTime(170+act*41,t);f.frequency.exponentialRampToValueAtTime(440+act*50,t+len*.62);f.frequency.exponentialRampToValueAtTime(154,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.067,t+len*.36);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(f);f.connect(g);g.connect(master);play(o,[f,g],t,len);
  }
  function beat(ms,act,i,pad,step,rest=false){
    if(!enabled||ctx?.state!=='running')return;const t=audioTime(ms);if(!rest)knock(t,i>=0);
    if(i<0)return;
    const root=[130.81,123.47,110,103.83][act],motif=[[0,7,3,6],[0,6,10,3],[0,1,7,6],[0,6,1,10]][act],pitch=root*2**(motif[pad]/12);
    if(i%4===0){groan(t,step,root,act);voice(t+.07,step*3,.035,'sine',root*.711,root*.702);}
    if(i%4===2){voice(t+step*.31,.82,.023,'sine',root*4.09,root*4.01);voice(t+step*.57,.75,.013,'sine',root*4.08,root*4);}
    if(rest)return;
    voice(t+.006,.48,.09,'triangle',pitch*2);voice(t+.011,.67,.038,'sine',pitch*4.012);
    voice(t+step*.5,.32,.032,'sine',pitch*3.02);
    if(i%2===0){voice(t,step*1.85,.095,'sine',root/2);voice(t,step*1.6,.045,'triangle',root*.503);}
    if(act>1&&i%2)voice(t+step*.75,.1,.032,'triangle',root*1.414);
  }
  function sting(win){if(!enabled||ctx?.state!=='running')return;const t=ctx.currentTime+.01;
    if(win){[196,246.94,293.66,392].forEach((f,i)=>voice(t+i*.15,1.2,.09,'sine',f));}
    else{voice(t,1.7,.17,'sine',117,49);voice(t+.03,1.5,.07,'triangle',123,57);voice(t+.16,.48,.05,'sine',721,384);}
  }
  function epilogue(ms){if(!enabled||ctx?.state!=='running')return;const t=audioTime(ms);knock(t,false);voice(t,.6,.049,'triangle',196,193);}
  return {unlock,stop,beat,sting,epilogue,ready:()=>!enabled||!ctx||ctx.state==='running',toggle(){enabled=!enabled;if(enabled)unlock();else stop();return enabled;}};
}
