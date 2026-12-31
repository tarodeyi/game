import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,
 args:['--mute-audio','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:390,height:760},hasTouch:true})
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.addInitScript(()=>{
  const connect=AudioNode.prototype.connect, start=AudioBufferSourceNode.prototype.start
  const tracks=window.tracks=[]
  AudioNode.prototype.connect=function(node,...args){
   if(this instanceof AudioBufferSourceNode && this.buffer?.duration>5){
    this.bus=node
    this.meter=this.context.createAnalyser()
    connect.call(node,this.meter)
   }
   return connect.call(this,node,...args)
  }
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.bus){
    tracks.push(this)
    this.offset=args[1]||0
    this.addEventListener('ended',()=>{this.done=true})
   }
   return start.call(this,...args)
  }
  window.active=()=>tracks.filter(t=>!t.done)
  window.match=()=>document.querySelector('.feast').review().game
 })
 const file=process.argv[2]||'SneakyFeast.html'
 await page.goto((file.startsWith('http')?file:pathToFileURL(resolve(file)).href)+'#review')
 await page.waitForSelector('.pad')
 const click=id=>page.locator('[data-do="'+id+'"]:visible').first().click()
 assert.equal(await page.evaluate(()=>tracks.length),0)
 await click('seats');await click('solo');await click('close')
 await page.locator('.pad').first().tap()
 await page.waitForFunction(()=>active().length===1)
 await page.evaluate(()=>Object.assign(match(),{clock:20,granny:'cook'}))
 await page.waitForFunction(()=>{
  const t=active()[0], v=new Float32Array(1024)
  t.meter.getFloatTimeDomainData(v)
  return t.loop&&Math.abs(t.buffer.duration-40)<.1&&t.bus.gain.value>.30&&v.some(x=>Math.abs(x)>.001)
 })
 await page.evaluate(()=>Object.assign(match(),{clock:5,granny:'warn'}))
 await page.waitForFunction(()=>active()[0].bus.gain.value<.14)
 await page.evaluate(()=>Object.assign(match(),{clock:20,granny:'cook'}))
 await page.waitForFunction(()=>active()[0].bus.gain.value>.30)
 await click('audio')
 await page.waitForFunction(()=>!active().length)
 await click('audio')
 await page.waitForFunction(()=>active().length===1)
 await click('pause')
 await page.waitForFunction(()=>!active().length)
 const paused=await page.evaluate(()=>match().t)
 await click('close')
 await page.waitForFunction(()=>active().length===1)
 assert.ok(Math.abs(await page.evaluate(()=>active()[0].offset)-paused)<.01)
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await page.waitForFunction(()=>!active().length)
 await click('close')
 await page.waitForFunction(()=>active().length===1)
 await page.evaluate(()=>match().t=39.98)
 await page.waitForSelector('.card.end')
 await page.waitForFunction(()=>!active().length)
 await click('again')
 await page.waitForFunction(()=>active().length===1)
 assert.equal(await page.evaluate(()=>active()[0].offset),0)
 assert.equal(await page.evaluate(()=>tracks.length),5)
 assert.deepEqual(errors,[])
 console.log('PASS: music signal, warning duck, recovery, mute, resume, blur, end and replay')
}finally{await browser.close()}
