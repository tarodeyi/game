import assert from 'node:assert/strict'
import {fresh,advance,press,release,tier,swipe,steer,surfPath} from '../src/chart.mjs'
assert.deepEqual([1,4,5,9,10,19,20,29,30].map(tier),[0,0,1,1,2,2,3,3,4])
for(let l=0;l<3;l++){
  if(l===2){
    const s=fresh(l),bridge=s.notes.filter(n=>n.at>=79.5&&n.at<=90.1)
    assert.equal(bridge.length,9)
    bridge.forEach((n,j)=>{
      assert.equal(n.at,(183+j*2)*s.beat)
      assert.ok(!n.dir&&!n.hold&&!n.fish)
    })
  }
  for(const style of ['exact','early','held','lateStart','untouched']){
    const s=fresh(l)
    for(const [j,n] of s.notes.entries()){
      const before=s.total
      if(j>0)assert.ok(n.at>s.notes[j-1].land+.15)
      if(n.hold&&!n.final)assert.ok(s.notes[j+1].at-n.land>.25)
      if(style==='untouched')advance(s,n.land)
      else if(n.hold){
        press(s,n.at+(style==='lateStart'?.09:-.68))
        if(style==='early')release(s,n.at-.35)
        if(style==='exact')release(s,n.at)
        if(style==='held')advance(s,n.at+.18)
        if(style==='lateStart')release(s,n.at+.28)
      }else if(n.dir){
        press(s,n.at-.06)
        assert.equal(s.i,j)
        assert.equal(swipe(s,n.at-.03,'wrong',j),false)
        assert.equal(swipe(s,n.at,n.dir,j),true)
        assert.equal(swipe(s,n.at,n.dir,j),false)
        release(s,n.at+.05)
      }else{
        press(s,n.at);release(s,n.at+.045)
      }
      if(n.fish&&style!=='untouched'){
        assert.equal(s.total,before)
        advance(s,n.land+.001)
        assert.equal(s.total,before+1)
        advance(s,n.land+.002)
        assert.equal(s.total,before+1)
      }
      advance(s,n.land+.01)
      assert.equal(s.i,j+1)
      if(style!=='untouched'){
        assert.ok(n.grade>=2)
        if(n.hold)assert.equal(n.auto,style!=='exact')
      }
    }
    assert.equal(s.team,style==='untouched'?1:30)
    assert.equal(s.total,style==='untouched'?0:21)
    if(style==='exact')assert.equal(s.perfect,s.notes.length)
  }
  for(const [offset,g] of [[-.19,1],[-.16,2],[.06,3],[.19,1],[.31,0]]){
    const s=fresh(l);press(s,s.notes[0].at+offset);assert.equal(s.notes[0].grade,g)
  }
  const s=fresh(l)
  for(let i=0;i<5;i++)press(s,s.notes[i].at)
  assert.equal(s.team,2)
  advance(s,s.notes[5].at+.32);assert.equal(s.team,1)
  const surfing=fresh(l)
  for(let tick=0;tick<53*60;tick++){
     const t=tick/60
     if(t>42)steer(surfing,surfPath(t))
     advance(surfing,t)
  }
  assert.equal(surfing.surfCount,surfing.trail.length)
  assert.equal(surfing.surfCount>0,l!==0)
  console.log('通过',l+1,'判定点',s.notes.length,'长按',s.notes.filter(n=>n.hold).length)
}
