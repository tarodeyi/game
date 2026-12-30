import type {Match,Seat} from './rules.ts'

// Only cosmetics and completed milestones persist. No gameplay advantages carry over.
export const twists=[
 ['House special','Normal kitchen rules.'],
 ['Tiny bites','Bank 2 or 3 points at a time for 2 extra.','Bank 2–3 for +2'],
 ['Bottomless','Bite 8 won’t alert Granny. Every bite from 8 on is worth 3.','No burps • 8+ pays 3'],
 ['Backspin','Pass, steal and breathe fire toward the previous seat.','Targets reversed'],
 ['Butterfingers','Release twice as fast. Your fifth bite triggers a burp.','Fast hide • burp on 5'],
 ['Lucky seven','Release just after the 7th bite for 7 extra.','Stop at 7 for +7'],
 ['Last call','The final 10 seconds pay triple. Bank before zero!','Last 10s pay triple'],
 ['Short fuse','Double taps recharge in 1s. Granny checks more often.','1s push • more checks'],
 ['Red velvet','First bite after each real inspection earns 3 extra.','First after red +3']
]
export const goals=[
 {label:'Bank 8 times',need:8,count:(a:Seat)=>a.banks},
 {label:'Bank 12 at once',need:12,count:(a:Seat)=>a.best},
 {label:'Steal 4 bites',need:4,count:(a:Seat)=>a.rob},
 {label:'Push 3 times',need:3,count:(a:Seat)=>a.pushes},
 {label:'Bank 55 bites',need:55,count:(a:Seat)=>a.score},
 {label:'Bank 8+ four times',need:4,count:(a:Seat)=>a.big},
 {label:'Bank 6 in finale',need:6,count:(a:Seat)=>a.finish},
 {label:'Hide 3 times',need:3,count:(a:Seat)=>a.clean}
]
export const badges=[
 ['First plate','Bank 30 bites'],['Light paws','45+ with no hits'],
 ['Cat burglar','Steal 6 in a round'],['Big gulp','Bank 20 at once'],
 ['Fire eater','Breathe fire twice'],['Triple play','3 goals in one cup'],
 ['Top chef','Win a cup outright'],['Century','Score 100 in a round'],
 ['Collector','Try 5 rule cards']
]
export const sets=['Cream','Mint','Berry','Moon']
export const costs=[0,2,5,8]
const ids=[0,1,2,3]
const draw=(pool:number[],rand:()=>number)=>pool.splice(Math.floor(rand()*pool.length),1)[0]
export class Cup{
 round=1
 points=[0,0,0,0]
 total=[0,0,0,0]
 stars=[0,0,0,0]
 goal:number
 deck=twists.slice(1).map((_,i)=>i+1)
 quests=goals.map((_,i)=>i)
 offers:number[]=[]
 twist=0
 done=false
 cumulativeOrder=ids.slice()
 last:number[]=[]
 chooser=0
 rand:()=>number
 constructor(rand=Math.random){
  this.rand=rand
  this.goal=draw(this.quests,rand)
 }
 cleared(p:Seat){const g=goals[this.goal];return g.count(p)>=g.need}
 get winners(){
  const j=this.cumulativeOrder[0]
  return ids.filter(i=>this.points[i]===this.points[j]&&this.total[i]===this.total[j])
 }
 settle(m:Match){
  if(this.done||m.phase!=='end')return false
  this.done=true
  this.last=m.p.map((p,i)=>{
   const bonus=Number(this.cleared(p))
   const gain=4-m.p.filter(a=>a.score>p.score).length+bonus
   this.points[i]+=gain;this.total[i]+=p.score;this.stars[i]+=bonus
   return gain
  })
  this.cumulativeOrder=ids.slice().sort((a,b)=>this.points[b]-this.points[a]||this.total[b]-this.total[a])
  this.chooser=this.cumulativeOrder.filter(i=>i<m.humans).slice(-1)[0]??0
  if(this.round<3)this.offers=[draw(this.deck,this.rand),draw(this.deck,this.rand)]
  return true
 }
 choose(id:number){
  if(!this.done||this.round>=3||!this.offers.includes(id))return false
  this.twist=id;this.round++;this.goal=draw(this.quests,this.rand);this.offers=[];this.done=false
  return true
 }
}
const key='sneaky-feast:album:v2'
export class Album{
 collected=new Set<number>()
 seen=new Set<number>()
 cloth=0
 cups=0
 best=0
 persistent=false
 constructor(){
  try{
   const raw=JSON.parse(localStorage.getItem(key)||'{}')
   if(Array.isArray(raw.badges))for(const id of raw.badges)if(Number.isInteger(id)&&badges[id])this.collected.add(id)
   if(Array.isArray(raw.cards))for(const id of raw.cards)if(Number.isInteger(id)&&id>0&&twists[id])this.seen.add(id)
   if(Number.isInteger(raw.cloth)&&costs[raw.cloth]<=this.collected.size)this.cloth=raw.cloth
   if(Number.isSafeInteger(raw.best)&&raw.best>0)this.best=raw.best
   if(Number.isSafeInteger(raw.cups)&&raw.cups>0)this.cups=raw.cups
   this.persistent=true
  }catch{}
 }
 save(){
  try{
   localStorage.setItem(key,JSON.stringify({badges:[...this.collected],cards:[...this.seen],cloth:this.cloth,cups:this.cups,best:this.best}))
   this.persistent=true
  }catch{this.persistent=false}
 }
 award(m:Match,cup:Cup|null){
  const fresh:number[]=[]
  if(m.twist)this.seen.add(m.twist)
  for(let i=0;i<m.humans;i++){
   const p=m.p[i]
   this.best=Math.max(this.best,p.score)
   const champ=!!cup&&cup.round===3&&cup.winners.length===1&&cup.winners[0]===i
   if(champ)this.cups++
   const won=[p.score>=30,p.score>=45&&!p.caught,p.rob>=6,p.best>=20,p.fires>=2,
    cup?.stars[i]===3,champ,p.score>=100,this.seen.size>=5]
   won.forEach((yes,j)=>{if(yes&&!this.collected.has(j)){this.collected.add(j);fresh.push(j)}})
  }
  this.save()
  return fresh
 }
}
