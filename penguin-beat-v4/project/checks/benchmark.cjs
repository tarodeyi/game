const fs=require('node:fs'), path=require('node:path')
const esbuild=require('node:module').createRequire(require.resolve('vite/package.json'))('esbuild')
let chromium
try{chromium=require('playwright').chromium}catch{chromium=require(path.resolve(process.execPath,'../../node_modules/playwright')).chromium}
const output=process.argv[2]||'bench.json'
;(async()=>{
const js=esbuild.buildSync({stdin:{contents:"import {world} from './src/scene.mjs';import * as logic from './src/chart.mjs'; window.kit={world,...logic}",resolveDir:path.resolve(__dirname,'..')},bundle:true,write:false,format:'iife'}).outputFiles[0].text
const browser=await chromium.launch({executablePath:['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>fs.existsSync(f))})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
  page.on('pageerror',console.error)
  await page.setContent('<meta name="viewport" content="width=device-width"><body style="margin:0"><canvas style="width:100vw;height:100vh"></canvas>')
  await page.addScriptTag({content:js})
  const report=await page.evaluate(async()=>{
    const {world,fresh,advance,press,release,swipe}=kit
    const c=document.querySelector('canvas'),view=world(c),s=fresh(2)
    function seek(t){
      while(s.notes[s.i]?.at<=t){
        let n=s.notes[s.i]
        if(n.dir)swipe(s,n.at,n.dir,s.i)
        else {press(s,n.at-(n.hold?.65:0));release(s,n.at)}
      }
      advance(s,t)
    }
    seek(58);s.team=30;s.joins=Array(30).fill(40)
    let stamp=0,last=0,rows=[]
    await new Promise(resolve=>{
      function frame(t){
        if(!stamp)stamp=t
        const sec=58+(t-stamp)/1000
        seek(sec)
        const start=performance.now()
        view.draw(s,2,t/1000,false)
        if(sec>=60)rows.push([t-last,performance.now()-start,view.info.render.triangles,view.info.render.calls])
        last=t
        if(sec<78)requestAnimationFrame(frame);else resolve()
      }
      requestAnimationFrame(frame)
    })
    const avg=j=>+(rows.reduce((a,b)=>a+b[j],0)/rows.length).toFixed(3)
    const p=(j,k)=>+rows.map(v=>v[j]).sort((a,b)=>a-b)[Math.floor(rows.length*k)].toFixed(3)
    const report={size:[c.width,c.height],frames:rows.length,fps:+(1000/avg(0)).toFixed(1),frameP99:p(0,.99),framesOver25:rows.filter(r=>r[0]>25).length,drawMean:avg(1),drawP95:p(1,.95),triangles:avg(2),calls:avg(3)}
    view.dispose()
    return report
  })
  fs.writeFileSync(output,JSON.stringify(report,null,2));console.log(report)
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
