import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Cup,goals,Album,twists} from '../src/cup.ts'
import {Match} from '../src/rules.ts'
function round(t=0){
 const m=new Match(4,()=>.4)
 m.twist=t;m.start(0)
 return m
}
function advance(m,seconds){
 for(let i=0;i<Math.round(seconds*120);i++)m.tick(1/120)
}
const end=(m)=>{m.phase='end';return m}
test('cup points, bonus, trailing human, single settlement, no repeat',()=>{
 let c=new Cup(()=>0)
 const goals=new Set(),seen=new Set()
 for(let i=1;i<=3;i++){
  const m=round();m.humans=3
  m.p.forEach((p,i)=>p.score=99-i)
  Object.assign(m.p[0],{banks:9,best:22,rob:8})
  assert.equal(c.settle(m),false)
  c.settle(end(m));goals.add(c.goal)
  assert.equal(c.settle(m),false);assert.equal(c.chooser,2)
  assert.equal(c.points[0],5*i)
  if(i<3){
   assert.equal(c.offers.length,2);c.offers.forEach(t=>seen.add(t))
   assert.equal(c.choose(99),false);assert.equal(c.choose(c.offers[0]),true)
   assert.equal(c.choose(1),false)
  }
 }
 assert.deepEqual(c.winners,[0]);assert.equal(seen.size,4);assert.equal(goals.size,3)
 assert.deepEqual(c.offers,[]);assert.equal(c.choose(0),false)
})
test('ties share place, cup total bites resolve equal points',()=>{
 const c=new Cup(()=>0),m=round()
 c.settle(end(m));assert.deepEqual(c.points,[4,4,4,4]);assert.deepEqual(c.winners,[0,1,2,3])
 c.choose(c.offers[0]);c.total[2]=23;c.settle(m);assert.deepEqual(c.winners,[2])
})
test('all goal thresholds count exactly once',()=>{
 const c=new Cup(),p=round().p[0],keys=['banks','best','rob','pushes','score','big','finish','clean']
 goals.forEach((g,i)=>{c.goal=i;p[keys[i]]=g.need-1;assert.equal(c.cleared(p),false);p[keys[i]]++;assert.equal(c.cleared(p),true)})
})
test('Tiny bites bonus only on bank, no bonus if caught',()=>{
 for(let caught of [true,false]){
 const m=round(1);advance(m,.69);m.release(0);assert.equal(m.p[0].score,0)
 if(caught)m.inspect(0);advance(m,.5);assert.equal(m.p[0].score,caught?0:4)
 }
})
test('Bottomless and Butterfingers change burp and recovery',()=>{
 const a=round(2),b=round(4);advance(a,2.5);advance(b,1.7)
 assert.equal(a.p[0].burps,0);assert.equal(b.p[0].burps,1)
 assert.equal(a.recovery(1),2*b.recovery(1))
})
test('Backspin reverses push, fire and theft',()=>{
 const m=round(3);m.push(0);assert.equal(m.owner,3)
 m.p[0].combo=4;m.bite(0);assert.equal(m.p[0].rob,1)
 m.special=1;m.p[0].combo=2;m.bite(0);assert.ok(m.p[3].stun>0)
})
test('Lucky seven requires stopping after exactly the seventh bite',()=>{
 for(let n of [6,7,8]){
 const m=round(5);while(m.p[0].combo<n)m.tick(1/120)
 const expected=m.p[0].bag+(n===7?7:0);m.release(0);advance(m,.72);assert.equal(m.p[0].score,expected)
 }
})
test('Last call triples for 10 seconds, Short fuse cools in 1s',()=>{
 const m=round(6);m.t=30.01;m.bite(0);assert.equal(m.p[0].bag,3)
 const b=round(7);b.push(0);assert.equal(b.p[0].cd,1)
})
test('Red velvet extra paid once per inspection',()=>{
 const m=round(8);m.checks=1;m.bite(0);m.bite(0);assert.equal(m.p[0].bag,5)
})
test('no CPU stamps, storage-denied fallback and no duplicate stamps',()=>{
 const a=new Album(),m=round();m.humans=1;m.p[1].score=100
 assert.deepEqual(a.award(end(m),null),[])
 m.p[0].score=50;assert.deepEqual(a.award(m,null),[0,1])
 assert.deepEqual(a.award(m,null),[]);assert.equal(a.persistent,false)
})
test('480 full cups across seat counts, modes and all cards',()=>{
 let seed=99
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
 let seen=new Set()
 for(let k=0;k<480;k++){
  const c=new Cup(rand)
  for(let r=0;r<3;r++){
   const m=new Match(1+k%4,rand)
   m.mode=k%3;m.twist=c.twist;seen.add(c.twist);m.start(0)
   for(let i=0;i<2402;i++){
    if(i%15===0)for(let j=0;j<m.humans;j++)rand()>.35?m.start(j):m.release(j)
    m.tick(1/60)
   }
   assert.ok(c.settle(m));assert.ok(c.points.every(n=>n>=r+1&&n<=5*(r+1)))
   if(r<2)assert.ok(c.choose(c.offers[Number(rand()<.5)]))
  }
  assert.ok(c.winners.length)
 }
 assert.equal(seen.size,twists.length)
})
