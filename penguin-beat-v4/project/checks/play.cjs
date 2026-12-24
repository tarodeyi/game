const fs=require('fs'), path=require('path'), assert=require('node:assert/strict')
let chromium
try{chromium=require('playwright').chromium}catch{chromium=require(path.resolve(process.execPath,'../../node_modules/playwright')).chromium}
const dir=process.argv[2]||'test-output'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
const {chart,bpm,surfPath}=await import('../src/chart.mjs')
const browser=await chromium.launch({executablePath:['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>fs.existsSync(f))})
try{
const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:400,height:580}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
const cd=await p.context().newCDPSession(p)
const touch=async down=>cd.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x:196,y:388}]:[]})
const move=async(x,y)=>cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]})
const tap=async id=>p.locator('#'+id).tap({timeout:4000})
const shot=async name=>p.screenshot({path:dir+'/'+name+'.png'})
await p.addInitScript(()=>{
  window.perf=[];window.touches=0;window.peaks=[];window.cues=[];window.epoch=0
  document.addEventListener('touchstart',()=>window.touches++)
  const Native=window.AudioContext
  window.AudioContext=class extends Native{constructor(...x){super(...x);window.ac=this}}
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(target,...args){
    if(target instanceof AudioDestinationNode){
       const a=this.context.createAnalyser();connect.call(this,a)
       a.fftSize=1024
       const samples=new Float32Array(a.fftSize)
       setInterval(()=>{if(!window.epoch)return
         a.getFloatTimeDomainData(samples)
         let peak=0;for(const v of samples)peak=Math.max(peak,Math.abs(v))
         peaks.push([Math.round((ac.currentTime-epoch)*1000),+peak.toFixed(4)])
       },10)
    }
    return connect.call(this,target,...args)
  }
  const record=t=>{
    if(document.querySelector('[data-screen="play"]')&&window.epoch){
      window.perf.push([t,Number(document.querySelector('#count').textContent),ac.currentTime-epoch])
      const node=document.querySelector('#flash')
      if(+node.style.opacity>.9&&(!cues.length||ac.currentTime-epoch-cues.at(-1)[0]>.36))
        cues.push([ac.currentTime-epoch,node.textContent])
    }
    requestAnimationFrame(record)
  }
  requestAnimationFrame(record)
})
await p.goto(process.argv[3]||'http://127.0.0.1:5389/')
await p.waitForTimeout(920);await shot('home')
await tap('next');assert(await p.locator('#play').isDisabled());await tap('prev')
await tap('sound');await tap('sound');await tap('play')
await p.waitForTimeout(530);await shot('intro')
await tap('pause');await shot('pause');assert.equal(await p.evaluate(()=>ac.state),'suspended')
await tap('resume');await p.waitForTimeout(250);assert.equal(await p.evaluate(()=>ac.state),'running')
await tap('pause')
for(let i=0;i<3;i++){
 await p.evaluate(pre=>{window.perf=[];window.peaks=[];window.cues=[];document.addEventListener('click',()=>{window.epoch=ac.currentTime+.07+pre},{once:true,capture:true})},i?4:3.25*60/bpm[0])
 await tap(i?'resume':'retry')
   // Dispatch against the beat at the speakers. currentTime can lead audible output.
   const heard=()=>p.evaluate(()=>{
     const stamp=ac.getOutputTimestamp?.(),now=performance.now()
     if(stamp?.contextTime>0&&stamp.performanceTime>0&&Math.abs(now-stamp.performanceTime)<120){
       return stamp.contextTime+(now-stamp.performanceTime)/1000-epoch
     }
     return ac.currentTime-(ac.outputLatency||0)-(ac.baseLatency||0)-epoch
   })
   const at=async t=>{
     let remaining=t-await heard()
     if(remaining>.075)await p.waitForTimeout((remaining-.05)*1000)
     for(let j=0;j<55;j++){
       remaining=t-await heard()
       if(remaining<.008)break
       await p.waitForTimeout(4)
     }
   }
 const actions=[],notes=chart(i)
 let h=0
 for(const n of notes){
   if(n.dir){
      actions.push([n.at-.043,1],[n.at,4,n.dir])
      continue
   }
   if(n.hold)actions.push([n.at-(n.final?1.5:.63),1])
   const extra=n.hold&&i===0?[.38,-.32,0][h++%3]:0
   actions.push([n.at+extra,n.hold?2:0])
 }
 if(i>0){
   actions.push([41.86,1],[52.36,2])
   for(let t=42;t<=52.25;t+=.063)actions.push([t,5])
 }
 const gold=notes.find(n=>n.hold),fish=notes.find(n=>n.fish===1)
 for(let t of [-1,4.2,10.7,11.56,16.65,19.73,20.15,gold.at-.3,fish.land+.14,30.7,45.8,70.7,81.10,82.35,83.31,87.74,94.36,105.7,107.7,112.5])actions.push([t,3])
 let k=0
 for(let [t,a,d] of actions.sort((a,b)=>a[0]-b[0])){
   await at(t)
   if(a===3){await shot(i+'-'+t.toFixed(2));continue}
   if(i===0&&a===0&&t>30&&k++===0)continue
   if(a===4){
     const [x,y]={left:[118,388],right:[275,388],up:[196,302],down:[196,477]}[d]
     await move(x,y);await touch(false);continue
   }
   if(a===5){await move(196+surfPath(t+.045)*400/8.8,388);continue}
   if(a!==2)await touch(true)
   if(a!==1)await touch(false)
 }
 await p.waitForSelector('[data-screen=result]',{timeout:6000});await shot('result'+i)
 const stats=await p.evaluate(()=>{
   let list=perf.slice(1).map(([t,c,sec],j)=>[t-perf[j][0],c,sec])
   function readings(values){
      let sorted=values.map(a=>a[0]).sort((a,b)=>a-b)
      return [values.length,+(1000*sorted.length/sorted.reduce((a,b)=>a+b,0)).toFixed(1),+sorted[Math.floor(.95*sorted.length)]?.toFixed(1)]
   }
   const fast=list.filter(row=>row[2]>=60&&row[2]<99)
   return {fast:readings(fast),fastOver25:fast.filter(row=>row[0]>25).length,frames_fps_p95:readings(list),full:readings(list.filter(a=>a[1]===30)),touches,seconds:ac.currentTime-epoch,result:document.querySelector('#result').innerText}
 })
 const audio=await p.evaluate(()=>({peaks,cues}))
 stats.peaks=notes.filter(n=>audio.peaks.some(([ms,v])=>ms>=n.at*1000&&ms<n.at*1000+85&&v>.12)).length
 stats.notes=notes.length
 console.log(i,stats,errors.slice(0,3));fs.writeFileSync(dir+'/'+i+'.json',JSON.stringify({stats,errors,...audio}))
}
await tap('levels');await p.reload();await p.waitForTimeout(670)
await tap('next');await tap('next');assert(!(await p.locator('#play').isDisabled()))
console.log('storage',await p.evaluate(()=>localStorage.getItem('penguin-beat-v1')))
assert(!errors.length)
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
