const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
let chromium
try{chromium=require('playwright').chromium}catch{chromium=require(path.resolve(process.execPath,'../../node_modules/playwright')).chromium}
;(async()=>{
 const browser=await chromium.launch({executablePath:['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>fs.existsSync(f))})
 const dir=process.argv[2]||'offline'
 fs.mkdirSync(dir,{recursive:true})
 try{
   const p=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true})
   const errors=[];p.on('pageerror',e=>errors.push(e.message))
   await p.context().setOffline(true)
   await p.addInitScript(()=>{
     const Native=window.AudioContext
     window.AudioContext=class extends Native{constructor(...args){super(...args);window.ac=this}}
     document.addEventListener('click',()=>{if(window.ac&&!window.startTime)window.startTime=ac.currentTime+4.07})
   })
   await p.goto(pathToFileURL(path.resolve(process.argv[3]||'PenguinBeat.html')).href)
   await p.waitForTimeout(1300);await p.screenshot({path:dir+'/home.png'})
   await p.locator('#play').tap()
   const cd=await p.context().newCDPSession(p)
   const touch=async down=>cd.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x:184,y:480}]:[]})
   // Dispatch against the beat at the speakers. currentTime can lead audible output.
   const heard=()=>p.evaluate(()=>{
     const stamp=ac.getOutputTimestamp?.(),now=performance.now()
     if(stamp?.contextTime>0&&stamp.performanceTime>0&&Math.abs(now-stamp.performanceTime)<120){
       return stamp.contextTime+(now-stamp.performanceTime)/1000-startTime
     }
     return ac.currentTime-(ac.outputLatency||0)-(ac.baseLatency||0)-startTime
   })
   const wait=async t=>{
     let remaining=t-await heard()
     if(remaining>.075)await p.waitForTimeout((remaining-.05)*1000)
     for(let j=0;j<55;j++){
       remaining=t-await heard()
       if(remaining<.008)break
       await p.waitForTimeout(4)
     }
   }
   const {chart}=await import('../src/chart.mjs')
   const actions=[]
   for(let n of chart(0)){
     if(n.at>29)break
     if(n.dir){actions.push([n.at-.04,1],[n.at,4,n.dir])}
     else if(n.hold){actions.push([n.at-.62,1],[n.at+.44,2])}
     else actions.push([n.at,0])
   }
   for(const t of [5.44,16.82,17.53,23.86,25.26,28.9])actions.push([t,3])
   for(const [t,a,d] of actions.sort((a,b)=>a[0]-b[0])){
      await wait(t)
      if(a===3){await p.screenshot({path:dir+'/'+t+'.png'});continue}
      if(a===4){await cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:d==='left'?86:274,y:480}]});await touch(false);continue}
      if(a!==2)await touch(true)
      if(a!==1)await touch(false)
   }
   const lead=await p.evaluate(()=>ac.currentTime-startTime)-await heard()
   console.log('Audio render lead (ms)',Math.round(lead*1000))
   const team=Number(await p.locator('#count').textContent())
   console.log('Offline, team after 29 seconds:',team,errors)
   assert(team>=7);assert(!errors.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
