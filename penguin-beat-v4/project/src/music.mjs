const tunes=[
 [0,4,7,9,7,4,2,4,0,2,4,7,9,12,9,7],
 [0,7,12,14,15,14,10,7,3,7,10,12,10,7,5,2],
 [12,7,3,7,12,15,14,10,8,12,15,19,17,15,10,7]
]
export class Band{
  open(){
    if(!this.ctx){
      let c=this.ctx=new AudioContext({latencyHint:'interactive'})
      this.master=c.createGain();this.master.connect(c.destination)
      this.noise=c.createBuffer(1,c.sampleRate*.35,c.sampleRate)
      const data=this.noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    }
    this.ctx.resume().catch(()=>{})
  }
  start(s,pre=4){
    this.open();this.stop()
    let c=this.ctx
    this.bus=c.createGain();this.bus.connect(this.master)
    this.epoch=c.currentTime+.07+pre
    this.lag=(c.outputLatency||0)+(c.baseLatency||0);this.offset=0
    for(let i=3;i>0;i--)this.tone(this.epoch-i*s.beat,650,.16,.15,'triangle',440)
    this.tone(this.epoch,1046,.18,.36)
    this.step=0;this.idx=0;this.state=s
    this.schedule()
    this.timer=setInterval(()=>this.schedule(),32)
  }
  stop(){
    clearInterval(this.timer)
    if(this.bus){this.bus.disconnect();this.bus=null}
  }
  get time(){return this.ctx.currentTime-this.epoch}
  heard(stamp=performance.now()){
    const c=this.ctx,a=c.getOutputTimestamp?.(),wall=performance.now()
    if(a?.contextTime>0&&a.performanceTime>0&&Math.abs(a.performanceTime-wall)<120){
      const lag=c.currentTime-a.contextTime-(wall-a.performanceTime)/1000
      if(lag>=0&&lag<.42)this.lag+=.08*(lag-this.lag)
    }
    return this.time-this.lag-this.offset-Math.min(.12,Math.max(0,(wall-stamp)/1000))
  }
  chime(bonus){
    const t=this.ctx.currentTime
    ;(bonus?[1046,1318,1568,2093]:[1318,1760]).forEach((f,i)=>this.tone(t+i*.047,f,.09,.26))
  }
  ending(k){
    const t=this.ctx.currentTime
    const melody=[[523,440,392,329],[392,523,494,523],[523,659,784,1046],[523,784,659,1046,1318,1046],[523,659,784,1046,1318,1568,2093]]
    melody[k].forEach((n,i)=>{this.tone(t+.22*i,n,.12,.7,'triangle');this.tone(t+.22*i,n/2,.14,1)})
  }
  tone(t,hz,vol,d,wave='sine',to=0,attack=.006){
    if(!this.bus)return
    const c=this.ctx,g=c.createGain(),o=wave==='noise'?c.createBufferSource():c.createOscillator()
    if(wave==='noise'){
      o.buffer=this.noise
      const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hz;o.connect(f);f.connect(g)
    }else{
      o.type=wave;o.frequency.value=hz
      if(to){o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+d*.78)}
      o.connect(g)
    }
    g.connect(this.bus);g.gain.setValueAtTime(.00001,t)
    g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+d)
    o.start(t);o.stop(t+d+.01)
  }
  sfx(grade,add,lost){
    const t=this.ctx.currentTime
    if(!grade){for(let j=0;j<Math.max(1,lost);j++){this.tone(t+.115*j,380,.13,.21,'sine',95);this.tone(t+.115*j,800,.09,.16,'noise')}}
    else if(add>0){[784,988,1175,1568].forEach((h,i)=>this.tone(t+i*.057,h,.078,.37))}
    else this.tone(t,grade===3?1175:784,.06,.13,'sine',grade===3?1568:659)
  }
  schedule(){
    const s=this.state,b=s.beat,l=s.level,until=Math.min(this.time+.34,111.85)
    const note=k=>[293.66,329.63,261.63][l]*2**(k/12)
    while(this.step*b/2<=until){
      const j=this.step++,t=j*b/2,u=t+this.epoch,k=Math.floor(j/2),bar=Math.floor(k/4)
      const rest=t>=40&&t<54,peak=t>=76&&t<102, build=t>=102&&t<s.notes.at(-1).at
      const root=[[0,-5,-3,-7],[0,-4,-2,-5],[0,-2,-4,-5]][l][bar%4]
      const n=note(tunes[l][(Math.floor(j/2)+Math.floor(bar/4)*3)%16]+(bar%4===3?2:0))
      if(j%8===0){
        for(const v of [0,l===0?4:3,7,12])this.tone(u,note(root+v)*.5,.043,b*5,'triangle',0,.09)
      }
      if(build){this.tone(u,1600,.11,.16,'noise');this.tone(u,note(j%16),.12,b);continue}
      if(j%2===0&&(!rest||k%2===0)){
        if(!s.notes.some(a=>Math.abs(a.at-t)<.01))this.tone(u,136,.072,.21,'sine',47)
        this.tone(u,note(root)/4,.19,b*1.25,'triangle')
        if(k%2){this.tone(u,1150,.12,.18,'noise');this.tone(u,215,.062,.12,'triangle',148)}
      }
      if(j%2===1&&!rest){
        this.tone(u,5400,.059,.11,'noise')
        if(s.team>=3)this.tone(u+.013,2300,.04,.095,'noise')
        if(peak||l===2)this.tone(u,note(root)/2,.08,.28,'triangle')
      }
      if((j%2===0&&k%8!==7)||(j%8===5&&!rest)){
        this.tone(u,n,.082,b*1.45,l===2?'triangle':'sine')
        this.tone(u,n*2.003,.045,b*.54)
        if(s.team>=8)this.tone(u,n*1.5,.038,b*1.6,'sine',0,.065)
        if(s.team>=20&&j%4===0)this.tone(u,n*2,.032,b*1.7,'triangle')
      }
      if(s.team>=15&&j%4===3)this.tone(u,470,.055,.18,'sine',320)
      if(peak&&j%4===1)this.tone(u,n*2,.036,.25)
    }
    for(const n of s.notes)if(n.hold&&!n.swell&&n.at-b<=until){
      n.swell=true;this.tone(this.epoch+n.at-b,275,.096,b,'triangle',880,b*.63)
    }
    while(s.notes[this.idx]?.at<=until){
      let n=s.notes[this.idx++],u=this.epoch+n.at
      // Every actionable downbeat has the same pronounced kick + woodblock transient.
      this.tone(u,206,.41,.25,'sine',41,.002)
      this.tone(u,n.hold?1320:932,.18,.092,'triangle',548,.001)
      this.tone(u,1650,.123,.046,'noise',0,.001)
      if(n.hold)this.tone(u,660,.13,.44,'triangle',1320)
      if(n.final)[0,4,7,12,16,19].forEach((a,i)=>this.tone(u+.09*i,note(a),.12,1.7))
    }
  }
}
