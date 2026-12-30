export const names=['Miso','Bao','Pip','Mochi']
export const colors=['#12b694','#558cf5','#f4a321','#f06a98']
export const seats=[[54,255],[116,367],[284,367],[346,255]]
export const specials=['Golden roast','Hot pepper','Quick bites','Open season']
export const benefits=['Double points','3rd bite spits fire','Fast retreat','Steal on bite 2']
export const duration=40
export const modes=['Classic','Bluff','Chaos']
export const descriptions=['Eat, hide and bank your bites.','More fake turns. Hold through a bluff for 4 extra bites.','Push twice as often. Steal on bite 3 instead of 5.']
export const next=(i:number)=>(i+1)%4
function seat() {
 return {banks:0,pushes:0,big:0,finish:0,clean:0,fires:0,redBonus:0,hitCheck:0,score:0,bag:0,held:false,age:0,neck:0,ret:0,total:0,from:0,stun:0,whack:0,fire:0,chew:0,
  label:'',flash:0,combo:0,at:.3,cd:0,last:-10,baited:false,decision:0,limit:0,caught:0,best:0,rob:0,burps:0}
}
export type Seat=ReturnType<typeof seat>
export class Match {
 twist=0; cloth=0; mode=0; humans:number; rand:()=>number; effect:(s:string,i:number)=>void
 p=Array.from({length:4},seat)
 t=0; phase:'ready'|'play'|'end'='ready'; granny:'cook'|'warn'|'look'='cook'
 clock=3.65; span=3.65; fake=false; checks=0; bluffs=0; turn=0; heat=0
 owner=-1; slide=0; previous=-1; dishes:number[]=[]; special=-1; lastEvent=-1
 banner=''; msg=0; lastPush=-1
 constructor(h=1, rand=Math.random, effect=(s:string,i:number)=>{}) {
  this.humans=h; this.rand=rand;this.effect=effect
  const deck=[0,1,2,3]
  while(deck.length) this.dishes.push(...deck.splice(Math.floor(rand()*deck.length),1))
  for(let i=h;i<4;i++)this.p[i].decision=.34+rand()*.6
 }
 get finale(){return this.remaining<=(this.twist===6?10:5)}
 target(i:number){return this.twist===3?(i+3)%4:next(i)}
 get remaining(){return Math.max(0,duration-this.t)}
 get winners(){const high=Math.max(...this.p.map(a=>a.score));return this.p.flatMap((a,i)=>a.score===high?[i]:[])}
 get menu(){return this.finale?'Final feast':specials[this.special]||''}
 get perk(){return this.finale?(this.twist===6?'Triple • bank in time':'Double • bank in time'):benefits[this.special]||''}
 say(text:string){this.banner=text;this.msg=.83}
 note(i:number,l:string,s:string){let a=this.p[i]; a.label=l;a.flash=.82;this.effect(s,i)}
 start(i:number){
  if(this.phase==='end')return
  this.phase='play'
  const a=this.p[i]
  if(a.held||a.stun>0||a.ret>0)return
  a.baited=false;a.held=true;a.age=0;a.combo=0;a.at=.30
  if(i<this.humans)this.effect('reach',i)
 }
 recovery(age:number){return (this.twist===4?.5:1)*(.10+Math.min(.72,age*.225))*(this.special===2?.45:1)}
 release(i:number,cancel=false){
  let a=this.p[i]
  if(cancel)a.last=-10
  if(!a.held)return
  a.held=false
  if(a.age<.19){
   if(!cancel&&this.t-a.last<=.34){this.push(i);a.last=-10}
   else a.last=cancel?-10:this.t
   a.neck=0;return
  }
  a.last=-10
  a.from=a.neck
  a.total=a.ret=this.recovery(a.age)
 }
 push(i:number) {
  const a=this.p[i];if(a.cd>0||this.granny==='look'||this.slide>1.4)return
  a.pushes++;a.cd=this.twist===7?1:this.mode===2?1.75:3.5;this.lastPush=i;this.owner=this.target(i); this.slide=1.95
  const b=this.p[this.owner]
  this.note(i,'PUSH!','push')
  if(b.stun<=0&&b.ret<=0){
   // A tempting free bite also leaves the neighbour exposed during a check.
   if(!b.held){this.start(this.owner);b.baited=true;b.age=.26;b.at=.30;b.limit=.48;b.decision=.3}
   b.bag+=1; this.note(this.owner,'BAIT +1','bait')
  }
 }
 bite(i:number){
  const a=this.p[i];a.combo++;a.chew=.21
  const base=this.twist===2&&a.combo>=8?3:a.combo>=5?2:1
  const points=base*(this.finale&&this.twist===6?3:this.special===0||this.finale?2:1)
  if(this.twist===8&&a.redBonus<this.checks&&this.granny==='cook'){
   a.bag+=3;a.redBonus=this.checks;this.note(i,'FRESH +3','steal')
  }
  a.bag+=points
  if(i<this.humans)this.effect('bite',i)
  if(a.combo%(this.special===3?2:this.mode===2?3:5)===0){
   const j=this.target(i),b=this.p[j],n=Math.min(2,b.bag)
   if(n&&b.held){b.bag-=n;a.bag+=n;a.rob+=n;this.note(i,'STOLE +'+n,'steal');this.note(j,'−'+n,'loss')}
  }
  if(this.special===1&&a.combo===3){
   a.fires++;a.fire=.65;this.note(i,'HOT!','fire')
   const j=this.target(i),b=this.p[j]
   if(b.held){this.release(j,true);b.stun=.54;this.note(j,'OUCH!','loss')}
  }
  if(this.twist!==2&&a.combo===(this.twist===4?5:8)){
   a.burps++;this.note(i,'BURP!','burp')
   if(this.granny==='cook'){this.clock=Math.min(this.clock,.22);this.heat=1}
  }
  a.at+=Math.max(.195,.36-.021*a.combo)
 }
 inspect(i:number){
  const a=this.p[i]
  if(a.neck<=.005&&!a.fire)return
  let loss=a.bag
  a.bag=a.ret=a.neck=a.fire=a.chew=0;a.stun=1.35;a.held=false;a.whack=.54;a.last=-10;a.caught++;a.hitCheck=this.checks
  this.note(i,loss?'OUCH −'+loss:'BONK!','bonk')
 }
 change(){
  if(this.granny==='cook'){
   this.granny='warn';this.turn++
   this.fake=this.heat===0&&this.checks>0&&this.bluffs<1&&(this.turn===2||this.rand()<(this.mode===1?.72:.32))
   this.clock=(this.turn===1?1.12:.88-.22*this.t/duration)+this.rand()*.14
   this.effect('warn',-1)
   this.p.forEach((a,i)=>{if(i>=this.humans)a.decision=.14+this.rand()*.33})
  }else if(this.granny==='warn'&&!this.fake){
   this.granny='look';this.checks++;this.bluffs=0
   this.clock=.76+this.rand()*.54;this.effect('look',-1)
  }else{
   if(this.granny==='look')this.p.forEach(a=>{if(a.hitCheck!==this.checks&&a.score>0)a.clean++})
   if(this.fake){
    if(this.mode===1)this.p.forEach((a,i)=>{if(a.held&&a.age>=this.span){a.bag+=4;this.note(i,'BRAVE +4','steal')}})
    this.bluffs++;this.say('Just kidding!');this.effect('fake',-1)}
   this.clock=(1.65+this.rand()*2.15+(this.fake?-.72:0))*(this.twist===7?.68:1)
   this.granny='cook';this.fake=false;this.heat=0
  }
  this.span=this.clock
 }
 bot(i:number,d:number){
  let a=this.p[i];a.decision-=d
  if(a.decision>0||a.stun>0||a.ret>0)return
  const bold=[.5,.18,.6,.38][i]
  a.decision=.09+this.rand()*.1
  if(a.held){
   if(this.remaining<.7||a.age>a.limit||(this.granny==='warn'&&this.rand()>bold*.46)){
    this.release(i);a.decision=.52+this.rand()*.64
   }
  }else if(this.granny==='cook'&&this.remaining>.55){
   if(a.cd<=0&&this.rand()<(this.mode===2?.14:.051))this.push(i)
   else{this.start(i);a.limit=this.twist===1?.72:this.twist===5&&this.rand()<.6?2.08:this.twist===4?1.1:.69+this.rand()*(.62+bold*2.05)}
  }
 }
 tick(d:number){
  if(this.phase!=='play')return
  this.t+=d;this.clock-=d;this.msg=Math.max(0,this.msg-d);this.slide=Math.max(0,this.slide-d)
  if(!this.slide)this.owner=-1
  if(this.clock<=0)this.change()
  const k=Math.floor((this.t-6)/7.4)
  this.special=k>=0&&k<4&&this.t-6-k*7.4<5.7?this.dishes[k]:-1
  if(this.special!==this.previous){
   this.previous=this.special
   if(this.special>=0)this.effect('dish',-1)
  }
  if(this.finale&&this.lastEvent!==5){this.lastEvent=5;this.effect('dish',-1)}
  this.p.forEach((a,i)=>{
   for(const key of ['flash','cd','stun','whack','fire','chew'] as const)a[key]=Math.max(0,a[key]-d)
   if(i>=this.humans)this.bot(i,d)
   if(a.held){
    a.age+=d
    a.neck=Math.min(1,a.age/.26)*(.70+Math.min(.30,a.age*.11))
    if(a.age>=a.at)this.bite(i)
    if(i<this.humans&&a.age>=.50&&a.baited){a.limit=0;this.release(i,true)}
   }else if(a.ret>0){
    a.ret=Math.max(0,a.ret-d)
    a.neck=a.from*a.ret/a.total
    if(!a.ret&&a.bag){
     const bonus=this.twist===1&&a.bag>=2&&a.bag<=3?2:this.twist===5&&a.combo===7?7:0
     a.bag+=bonus;a.banks++;if(a.bag>=8)a.big++
     if(this.finale)a.finish+=a.bag
     a.best=Math.max(a.best,a.bag);a.score+=a.bag;this.note(i,(bonus?'JACKPOT +':'+')+a.bag,'bank');a.bag=0
    }
   }
   if(this.granny==='look')this.inspect(i)
  })
  if(this.t>=duration-1e-8){this.t=duration;this.phase='end';this.effect('end',-1)}
 }
}
