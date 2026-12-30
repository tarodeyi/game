import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Match} from '../src/rules.ts'
function tick(m,s){for(let k=0;k<Math.round(s*120);k++)m.tick(1/120)}
const match=()=>new Match(4,()=>.5)
test('no auto scoring, bank only after full retreat',()=>{
 const m=match(),p=m.p[0];tick(m,1);assert.equal(m.t,0)
 m.start(0);tick(m,.33);assert.equal(p.bag,1);m.release(0)
 assert.equal(p.score,0);tick(m,.25);assert.equal(p.score,1);assert.equal(p.bag,0)
 assert.ok(m.recovery(2)>m.recovery(.8))
})
test('being caught while retracting forfeits only the current bite',()=>{
 const m=match(),a=m.p[0];a.score=4;m.start(0);tick(m,1.3);m.release(0);m.granny='warn';m.clock=.1;tick(m,.15)
 assert.equal(a.bag,0);assert.equal(a.score,4);assert.ok(a.stun>1);m.start(0);assert.ok(!a.held)
 tick(m,1.6);m.start(0);assert.ok(a.held)
})
test('double tap, direction, cooldown and cancellation',()=>{
 const m=match()
 const tap=(cancel=false)=>{m.start(3);tick(m,.07);m.release(3,cancel)}
 tap(true);tap();assert.equal(m.owner,-1);tap()
 assert.equal(m.owner,0);assert.ok(m.p[0].held)
 tick(m,2.1);tap();tap();assert.equal(m.owner,-1)
})
test('a full mouth alerts granny',()=>{
 const m=match();m.start(0);tick(m,2.42);assert.ok(m.p[0].burps>0);assert.ok(m.clock<.3||m.granny==='warn')
})
test('a steal transfers only unbanked bites',()=>{
 const m=match();m.start(1);m.p[1].bag=5;m.p[1].score=9;m.p[0].combo=4;m.bite(0)
 assert.equal(m.p[0].rob,2);assert.equal(m.p[1].bag,3);assert.equal(m.p[1].score,9)
})
test('specials, chili recoil, quick return and x2',()=>{
 const m=match();assert.equal(new Set(m.dishes).size,4)
 m.special=0;m.bite(0);assert.equal(m.p[0].bag,2)
 m.special=2;assert.ok(m.recovery(1)<.16)
 m.special=1;m.start(1);m.p[0].combo=2;m.bite(0);assert.ok(m.p[0].fire);assert.ok(!m.p[1].held)
})
test('fake turn pays only in Bluff mode',()=>{
 for(const mode of [0,1]){
  const m=match();m.mode=mode;m.start(0);m.p[0].age=2;m.granny='warn';m.fake=true;m.span=1;m.change()
  assert.equal(m.granny,'cook');assert.equal(m.p[0].bag,4*mode)
 }
})
test('Chaos shortens push cooldown and steal chain',()=>{
 const m=match();m.mode=2;m.push(0);assert.equal(m.p[0].cd,1.75);m.p[0].combo=2;m.bite(0);assert.equal(m.p[0].rob,1)
})
test('end is idempotent, unbanked excluded, tie retained',()=>{
 const m=match();m.start(2);m.t=39.95;m.p[2].bag=40;m.p[0].score=6;m.p[1].score=6
 tick(m,1);assert.deepEqual(m.winners,[0,1]);assert.equal(m.phase,'end')
 const snapshot=JSON.stringify(m);tick(m,30);assert.equal(JSON.stringify(m),snapshot)
})
test('seeded simulations of 1–4 humans, 3 rulesets, 120 matches',()=>{
 let seed=92134
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let h=1;h<=4;h++)for(let k=0;k<30;k++){
  const m=new Match(h,rng);m.mode=k%3;m.start(0)
  for(let frame=0;frame<2401;frame++){
   if(frame%17===0)for(let i=0;i<h;i++)rng()>.4?m.start(i):m.release(i)
   m.tick(1/60)
  }
  assert.equal(m.phase,'end');assert.ok(m.winners.length>0)
  assert.ok(m.p.every(a=>Number.isInteger(a.score)&&a.score>=0&&a.bag>=0))
 }
})
