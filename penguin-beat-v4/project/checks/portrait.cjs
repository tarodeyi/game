const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
let chromium
try{chromium=require('playwright').chromium}catch{chromium=require(path.resolve(process.execPath,'../../node_modules/playwright')).chromium}
;(async()=>{
 const browser=await chromium.launch({executablePath:['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>fs.existsSync(f))})
 const dir=process.argv[2]||'portrait',source=process.argv[3]||'PenguinBeat.html'
 fs.mkdirSync(dir,{recursive:true})
 const report=[]
 try{
  for(const mobile of [false,true]){
   const p=await browser.newPage({isMobile:mobile,hasTouch:mobile})
   const errors=[];p.on('pageerror',e=>errors.push(e.message))
   if(!source.startsWith('http'))await p.context().setOffline(true)
   await p.goto(source.startsWith('http')?source:pathToFileURL(path.resolve(source)).href)
   await p.waitForSelector('#play')
   for(const [width,height] of mobile?[[390,844],[844,390],[400,580],[360,520]]:[[1440,900],[1280,720],[800,1000]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(370)
     const metrics=await p.evaluate(()=>{
       const canvas=document.querySelector('.parade canvas'),r=canvas.getBoundingClientRect(),btn=document.getElementById('play').getBoundingClientRect()
       return {client:[r.width,r.height],render:[canvas.width,canvas.height],centered:Math.abs(r.left+r.width/2-innerWidth/2)<1,playVisible:btn.bottom<=r.bottom&&btn.left>=r.left&&btn.right<=r.right,overflow:document.documentElement.scrollWidth>innerWidth}
     })
     report.push({width,height,...metrics})
     assert(metrics.client[0]<metrics.client[1]&&metrics.render[0]<metrics.render[1])
     assert(metrics.centered&&!metrics.overflow&&metrics.playVisible)
     await p.screenshot({path:dir+'/'+width+'x'+height+'.png'})
   }
   await p.locator('#play').click()
   await p.waitForTimeout(450)
   await p.locator('#pause').click()
   assert(await p.locator('#resume').isVisible());assert.equal(errors.length,0)
   await p.close()
  }
  console.log(report.map(m=>m.width+'x'+m.height+' => '+m.client.join('x')).join('\n'))
  fs.writeFileSync(dir+'/portrait.json',JSON.stringify(report,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
