// Run after building the offline edition. Playwright and Chromium are test-only tools.
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const dest=path.resolve(process.env.REVIEW_DIR||'.scratch/review')
fs.mkdirSync(dest,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--mute-audio','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
const errors=[],out={}
try{
 const page=await browser.newPage({viewport:{width:400,height:580},hasTouch:true,deviceScaleFactor:1})
 page.on('pageerror',e=>errors.push(String(e)))
 const url=(process.argv[2]?.includes('://')?process.argv[2]:pathToFileURL(path.resolve(process.argv[2]||'SneakyFeast.html')).href)+'#review'
 await page.goto(url)
 await page.waitForSelector('.pad')
 await page.evaluate(()=>document.fonts.ready)
 const snap=async id=>{await page.screenshot({path:path.join(dest,id+'.png')});console.log(id)}
 const state=()=>page.evaluate(()=>{let {game:m,modal}=document.querySelector('.feast').review();return [m.t,m.granny,m.phase,m.p.map(a=>[a.score,a.bag,a.held,a.caught]),modal]})
 const wait=(f,t=15000)=>page.waitForFunction(f,null,{timeout:t})
 const click=async id=>page.locator('[data-do="'+id+'"]:visible').first().click()
 await snap('01-enter')
 const steady=()=>page.evaluate(async()=>{
  const samples=[],start=performance.now()
  while(performance.now()-start<5100){await new Promise(requestAnimationFrame);samples.push(document.querySelector('.feast').review().camera)}
  return {samples:samples.length,ms:performance.now()-start,maxMatrixDelta:Math.max(...samples.flatMap(r=>r.map((v,i)=>Math.abs(v-samples[0][i]))))}
 })
 out.idle=await steady()
 const start=Date.now()
 await page.keyboard.down('Space')
 await wait(()=>document.querySelector('.feast').review().game.p[0].bag>0)
 out.firstBite=(await state())[0]
 await page.keyboard.up('Space')
 await wait(()=>document.querySelector('.feast').review().game.p[0].score>0)
 out.firstBank=(await state())[0]
 await snap('02-first-bank')
 await page.keyboard.down('Space')
 await snap('08-stretch')
 await wait(()=>document.querySelector('.feast').review().game.granny==='warn')
 await snap('15-warning')
 await wait(()=>document.querySelector('.feast').review().game.granny==='look')
 await snap('10-look')
 await page.keyboard.up('Space')
 await wait(()=>document.querySelector('.feast').review().game.granny==='cook')
 await page.keyboard.down('Space')
 out.hold=await steady()
 await page.keyboard.up('Space')
 await snap('18-menu')
 for(let j=0;j<6;j++){
  await page.keyboard.down('Space');await page.waitForTimeout(1040)
  await page.keyboard.up('Space');await page.waitForTimeout(583)
 }
 await wait(()=>document.querySelector('.feast').review().game.phase==='end',45000)
 out.roundMs=Date.now()-start;out.end=await state();await snap('19-result')
 let restart=Date.now();await click('pick');await snap('21-pick')
 await page.locator('.pickcard').first().click()
 await page.keyboard.down('Space');await page.keyboard.up('Space')
 out.restartMs=Date.now()-restart
 assert.equal((await state())[2],'play')
 await page.keyboard.press('Escape')
 const paused=await state()
 await page.waitForTimeout(350)
 assert.equal(paused[0],(await state())[0])
 await snap('16-pause')
 await click('close');await page.waitForTimeout(500)
 assert.ok((await state())[0]>paused[0])
 await page.keyboard.press('Escape')
 await click('home');await click('abandon');await click('mode2');await click('set4')
 await snap('16-seats');await click('close')
 for(const [width,height] of [[400,580],[375,812],[400,720],[360,520]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(350)
  await snap('13-'+width+'x'+height)
  const safe=await page.evaluate(()=>[...document.querySelectorAll('button,.logo,.tag,.timer,.clock,.hint,.roundtag')].every(b=>{
    const r=b.getBoundingClientRect()
    return !r.width||r.left>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5&&(r.top>=68||r.right<=innerWidth-200)
  }))
  assert.ok(safe)
 }
 const cdp=await page.context().newCDPSession(page)
 const points=await page.locator('.pad').evaluateAll(arr=>arr.map((el,i)=>{let r=el.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,id:i+1}}))
 const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 await touch('touchStart',points)
 await page.waitForTimeout(680)
 out.fingers=await state();assert.ok(out.fingers[3].every(a=>a[2]))
 await snap('12-four')
 await touch('touchCancel',[])
 out.cancel=await state();assert.ok(out.cancel[3].every(a=>!a[2]))
 await page.waitForTimeout(900)
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 assert.equal((await state())[4],'pause')
 await click('home');await click('abandon');await click('set1');await click('close')
 await page.setViewportSize({width:400,height:580})
 await page.waitForTimeout(400)
 await page.mouse.move(200,520);await page.mouse.down();await page.mouse.move(30,400)
 assert.equal((await state())[3][0][2],false);await page.mouse.up()
 await page.mouse.dblclick(200,520,{delay:34})
 out.push=await page.evaluate(()=>document.querySelector('.feast').review().game.p[0].cd)
 assert.ok(out.push>0)
 await snap('08-push')
 await page.keyboard.down('Space');await page.waitForTimeout(700);await page.keyboard.up('Space')
 await page.keyboard.press('Escape');await click('home');await click('abandon');await click('close')
 await page.keyboard.down('Space');await page.keyboard.up('Space')
 assert.equal((await state())[2],'play')
 // Late-state photos are separate from the unmodified, real-time match above.
 const stage=async action=>{
  await page.evaluate(action=>{
   let m=document.querySelector('.feast').review().game
   m.t=6.12;m.granny='cook';m.clock=m.span=3;m.humans=4
   for(let i=0;i<4;i++)m.release(i,true)
   const a=m.p[0];a.ret=a.stun=a.fire=a.whack=0;a.held=false;m.start(0)
   m.dishes[0]=0;a.bag=0;a.age=.9;a.at=1.2;a.flash=0;if(action==='pepper'){m.dishes[0]=1;a.combo=2;a.at=0}
   if(action==='burp'){a.combo=7;a.at=0}
   if(action==='steal'){m.p[1].ret=m.p[1].stun=0;m.start(1);m.p[1].bag=5;a.combo=4;a.at=0}
   if(action==='bonk'){m.granny='look';a.neck=1;a.age=1;a.bag=6}
   if(action==='bluff'){m.granny='warn';m.clock=1.4;m.span=2.4;m.fake=true}
  },action)
  await page.waitForTimeout(80);await snap('08-'+action)
 }
 for(const a of ['pepper','steal','burp','bonk','bluff'])await stage(a)
 assert.equal(out.hold.maxMatrixDelta+out.idle.maxMatrixDelta,0)
 assert.ok(!errors.length,errors.join('\n'))
}finally{
 out.errors=errors;fs.writeFileSync(path.join(dest,'metrics.json'),JSON.stringify(out,null,2));console.log(out)
 await browser.close()
}
