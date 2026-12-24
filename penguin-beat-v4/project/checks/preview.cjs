const fs=require('fs'), path=require('path'), assert=require('node:assert/strict')
let chromium
try{chromium=require('playwright').chromium}catch{chromium=require(path.resolve(process.execPath,'../../node_modules/playwright')).chromium}
const dir=process.argv[2]||'preview-output'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({executablePath:['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>fs.existsSync(f))})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const url=process.argv[3]||'http://127.0.0.1:5389/'
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url+'?preview=3')
  await page.locator('#play').waitFor()
  assert.equal(await page.locator('#name').textContent(),'极光狂欢')
  assert.match(await page.locator('#level').textContent(),/试玩/)
  await page.screenshot({path:dir+'/preview3.png'})
  await page.locator('#play').tap()
  await page.locator('#skip').tap()
  await page.waitForTimeout(3550)
  await page.screenshot({path:dir+'/preview-play.png'})
  await page.goto(url)
  await page.locator('#play').waitFor()
  assert.equal(await page.locator('#name').textContent(),'阳光浮冰')
  await page.locator('#prev').tap()
  assert(await page.locator('#play').isDisabled())
  assert(!errors.length)
  console.log('Third-level preview and normal unlock flow passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
