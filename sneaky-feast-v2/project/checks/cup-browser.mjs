import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const folder=resolve(process.env.REVIEW_DIR||'.scratch/review')
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--mute-audio','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
try{
 const page=await b.newPage({viewport:{width:360,height:520},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto(pathToFileURL(resolve(process.argv[2]||'SneakyFeast.html')).href+'#review')
 page.setDefaultTimeout(7000)
 await page.waitForSelector('.pad')
 const click=id=>page.locator('[data-do="'+id+'"]:visible').first().click()
 const shot=async id=>{
  await page.waitForTimeout(200)
  const r=await page.locator('.card').boundingBox()
  console.log(id,r)
  if(r)assert.ok(r.y>68&&r.y+r.height<516)
  await page.screenshot({path:folder+'/'+id+'.png'})
 }
 const state=()=>page.evaluate(()=>{
  const {game:m,cup:c,album:a,isCup,modal}=document.querySelector('.feast').review()
  return {r:c.round,g:c.goal,t:m.twist,pts:c.points,count:a.collected.size,wins:a.cups,cloth:a.cloth,modal,isCup}
 })
 await click('album');await shot('22-empty');await click('back')
 await click('seats');await click('set3');await shot('22-seats');await click('close')
 let seen=new Set()
 for(let j=1;j<=3;j++){
  const before=await state()
  assert.equal(before.r,j);seen.add(before.g)
  if(j>1)assert.ok(before.t)
  await shot('22-ready'+j)
  await page.keyboard.down('a');await page.keyboard.up('a')
  // Exercise actual UI transitions. Force a predictable podium and shorten these test rounds.
  await page.evaluate(()=>{
   const {game:m}=document.querySelector('.feast').review()
   m.t=39.96
   Object.assign(m.p[0],{score:105,rob:7,best:21,fires:2,banks:10,pushes:4,big:6,finish:10,clean:4})
   m.p[1].score=80;m.p[2].score=50;m.p[3].score=60
  })
  await page.waitForSelector('.card.end')
  const end=await state();assert.equal(end.pts[0],5*j)
  await shot('22-scores'+j)
  await click('album');await shot('22-book'+j)
  await click('cloth1');await click('back')
  assert.deepEqual((await state()).pts,end.pts)
  if(j<3){
   await click('pick');await shot('22-choice'+j)
   assert.ok((await page.locator('.card').textContent()).includes('P3 chooses'))
   await click('results');assert.deepEqual((await state()).pts,end.pts)
   await click('pick');await page.locator('.pickcard').nth(j-1).click()
  }
 }
 assert.equal(seen.size,3)
 assert.equal((await state()).wins,1)
 await click('newcup')
 assert.deepEqual((await state()).pts,[0,0,0,0])
 await page.reload();await page.waitForSelector('.pad')
 const saved=await state()
 assert.equal(saved.wins,1);assert.equal(saved.cloth,1);assert.equal(saved.count,8)
 await shot('22-theme')
 await click('seats');await click('solo');await click('close')
 assert.equal((await state()).isCup,false)
 await page.keyboard.down('a');await page.keyboard.up('a')
 await page.evaluate(()=>document.querySelector('.feast').review().game.t=39.95)
 await page.waitForSelector('.card.end')
 await shot('22-quick');await click('again')
 assert.equal((await state()).modal,'')
 assert.deepEqual(errors,[]);console.log('all passed')
}finally{await b.close()}
