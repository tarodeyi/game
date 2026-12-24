const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
let chromium
try{chromium=require('playwright').chromium}catch{chromium=require(path.resolve(process.execPath,'../../node_modules/playwright')).chromium}
// Compare the simulated motion sent to WebGL with elapsed display time.
// Start on level three using a throwaway local save, without changing the game clock.
;(async()=>{
 const browser=await chromium.launch({executablePath:['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>fs.existsSync(f))})
 try{
   for(const file of process.argv.length>2?process.argv.slice(2):['PenguinBeat.html']){
     const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
     await page.context().setOffline(true)
     await page.addInitScript(()=>{
       localStorage.setItem('penguin-beat-v1',JSON.stringify([{team:30},{team:30},null]))
       const proto=WebGL2RenderingContext.prototype,loc=proto.getUniformLocation,send=proto.uniform1f
       const refs=new WeakSet()
       window.motion=[]
       proto.getUniformLocation=function(program,name){
         const value=loc.call(this,program,name)
         if(value&&name==='travel')refs.add(value)
         return value
       }
       proto.uniform1f=function(u,v){
         if(refs.has(u)&&v>0&&motion.at(-1)?.[1]!==v)motion.push([document.timeline.currentTime,v])
         return send.call(this,u,v)
       }
     })
     await page.goto(pathToFileURL(path.resolve(file)).href)
     await page.locator('#prev').tap()
     await page.locator('#play').tap()
     const cd=await page.context().newCDPSession(page)
     await page.waitForFunction(()=>motion.at(-1)?.[1]>=4.32*3.94)
     await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:180,y:530}]})
     await page.waitForTimeout(100)
     const onPress=await page.locator('#flash').textContent()
     await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
     await page.waitForFunction(()=>motion.at(-1)?.[1]>=9.72*15)
     const values=await page.evaluate(()=>motion)
     const error=[]
     for(let j=1;j<values.length;j++){
       const [t,x]=values[j],[prev,z]=values[j-1]
       if(x<9.72*2)continue
       error.push(Math.abs((x-z)*1000/9.72-(t-prev)))
     }
     error.sort((a,b)=>a-b)
     console.log(path.basename(file),{beforeRelease:onPress,samples:error.length,medianMs:+error[Math.floor(error.length*.5)].toFixed(3),p95Ms:+error[Math.floor(error.length*.95)].toFixed(3)})
     assert(error.length>150)
     await page.close()
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
