// Separate deterministic renderer for reviewing formations and low-count endings.
const path=require('node:path'),fs=require('node:fs')
let chromium
try{chromium=require('playwright').chromium}catch{chromium=require(path.resolve(process.execPath,'../../node_modules/playwright')).chromium}
const dir=process.argv[2]||'gallery'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({executablePath:['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>fs.existsSync(f))})
 try{
   const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
   p.on('pageerror',e=>{console.log(e);process.exitCode=1})
   await p.goto(process.argv[3]||'http://127.0.0.1:5397/')
   await p.waitForSelector('#play')
   await p.locator('#play').tap()
   await p.waitForTimeout(1200)
   await p.locator('#pause').tap()
   await p.locator('#delay').fill('80')
   await p.locator('#resume').tap()
   await p.waitForTimeout(420)
   await p.locator('#pause').tap()
   if(await p.locator('#delay').inputValue()!=='80')throw Error('offset')
   await p.locator('#levels').tap()
   await p.evaluate(async()=>{
      const {world}=await import('/src/scene.mjs'),{fresh,press,release,advance,swipe}=await import('/src/chart.mjs')
      const c=document.createElement('canvas')
      c.style='position:fixed;inset:0;width:100%;height:100%;z-index:1000'
      document.body.append(c)
      const w=world(c)
      window.fixture=(num,t,l=0)=>{
        const s=fresh(l)
        for(const n of s.notes){
          if(n.at>t)break
          if(n.dir){swipe(s,n.at,n.dir,s.i);continue}
          press(s,n.at-(n.hold?.65:0));release(s,n.at)
        }
        advance(s,t)
        if(num){s.team=num;s.joins=Array(num).fill(-5)}
        w.draw(s,l,t,false)
      }
   })
   for(const [num,time,level] of [[1,112,0],[7,112,1],[13,112,0],[23,112,1],[30,112,2],[30,94,2],[0,17.62,0],[0,23.85,0],[15,20.1,1],[9,16.65,1],[15,44.1,1],[29,84.14,2]]){
      await p.evaluate(([n,t,l])=>window.fixture(n,t,l),[num,time,level])
      await p.waitForTimeout(130)
      await p.screenshot({path:dir+'/'+num+'-'+time+'.png'})
   }
   console.log('Pause/offset OK; 12 frames saved')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
