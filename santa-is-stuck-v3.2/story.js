// Story and idle animation share the game's simulation clock. No timers or extra loops.
let storyTime=0,afterStory='MENU',lesson='',action='',idleAge=0,idleNext=0,guide=''
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const ramp=(a,b,x)=>ease((x-a)/(b-a))
const segment=(a,b,c,e,x)=>ramp(a,b,x)*(1-ramp(c,e,x))
const storyLength=5.65
const onRoof=()=>state==='INTRO'&&storyTime<4.06
const introWipe=x=>Math.max(segment(.08,.26,.28,.52,x),segment(3.86,4.05,4.08,4.31,x))
function menuChoice(id,name,fn){
 let el=$(id)
 el.innerHTML='<span aria-hidden="true">‹</span><b class="'+(id==='outfit'&&wallet<cost[look]?'locked':'')+'">'+name+'</b><span aria-hidden="true">›</span>'
 el.onclick=e=>{
  const box=el.getBoundingClientRect()
  fn(e.detail&&e.clientX<box.left+box.width*.33?-1:1)
  menuLabels()
 }
}
let launchFromMenu=false
function beginStory(destination){
 launchFromMenu=state==='MENU'
 reset('INTRO')
 afterStory=destination
 $('story').hidden=false
 $('menu').hidden=!launchFromMenu
 $('menu').classList.add('leaving')
 $('hud').hidden=true
}
function endStory(){
 const next=afterStory
 reset(next)
 if(next!=='MENU')bells(440)
}
function advanceStory(dt){
 const before=storyTime
 storyTime+=dt
 const at=x=>before<x&&storyTime>=x
 if(at(.28)){bells(523,4);laugh()}
 if(at(1.46))tone(480,162,.45,'triangle')
 if(at(2.42))tone(280,1200,.34,'sine')
 if(at(2.81))tone(198,502,.35,'triangle')
 if(at(3.58)){tone(168,37,.31,'triangle',0,.63);tone(75,488,.32,'triangle',.12,.46)}
 if(at(4.12)){tone(312,78,.29,'triangle');yelp('wall')}
 if(at(4.84))tone(748,230,.37)
 if(storyTime>=storyLength)endStory()
}
function idleStep(dt){
 if(state!=='MENU'&&(state!=='PLAYING'&&state!=='TUTORIAL'||held||v||snack||hit||giant)){
  action='';idleAge=0;return
 }
 idleAge+=dt
 if(idleAge>idleNext){
  let choices=['press','look','wipe','kick','shrug','pom']
  action=choices[Math.floor(random()*choices.length)]
  idleAge=0;idleNext=2.45+random()*2.2
 }
}
function acting(){
 const cut=state==='INTRO',x=storyTime,roof=onRoof()&&x>=.26
 const strength=segment(0,.28,.91,1.33,idleAge)
 const play=k=>!cut&&action===k?strength:0
 const stuck=cut?segment(4.03,4.18,5.15,5.62,x):0
 const compare=roof?segment(1.23,1.6,2.3,2.62,x):0
 const measure=compare*(1-ramp(1.79,2.07,x))
 const press=play('press')+compare-measure
 const walk=roof?segment(.27,.49,1.12,1.41,x):0
 const shrug=play('shrug')
 const launch=roof?clamp((x-2.78)/.83):0
 const arc=4*launch*(1-launch)
 const duck=roof?segment(2.36,2.7,2.73,2.91,x):0
 const smack=roof?segment(3.54,3.65,3.69,3.98,x):0
 const jolt=roof&&x>3.59?Math.exp(-(x-3.59)*5)*sin((x-3.59)*30):0
 const pat=roof?segment(.53,.67,1.04,1.35,x):0
 const check=play('look')+compare
 const wipe=play('wipe')
 const pom=play('pom')
 return {
  roof,arc,duck,smack,compare,press,measure,walk,pat,shrug,check,wipe,pom,stuck,
  struggle:play('kick')+stuck, worry:compare+stuck+shrug,
  x:roof?mix(-1.89,2.04,ease(launch))-.98*(1-ramp(.26,1.24,x)):0,
  y:roof?-.64+1.64*launch+2.34*arc-.38*duck-.31*smack+.14*jolt+.09*walk*abs(sin(t*10)):0,
  scale:roof?.748:1,
  squash:duck*.19+smack*.27+.11*jolt,
  hat:roof?segment(3.54,3.79,3.83,4.09,x)*1.01:stuck*max(0,1-(x-4.1)*4),
  lean:roof?.15*walk-.23*arc+.08*compare:shrug*.13+stuck*.08*sin(22*t)
 }
}
function storyUI(){
 const x=storyTime
 $('menu').hidden=!launchFromMenu||x>=.26
 $('story').style.setProperty('--wipe',introWipe(x))
 $('caption').textContent=x<.34?'':x<1.54?'最后一份礼物，送给楼下的小朋友！':x<2.81?'咦？去年还能进去的……':x<3.58?'嘿——咻！':x<4.13?'咚！':'救命！卡住啦！'
 $('storyMute').textContent=muted?'×':'♫'
}
function showGuide(kind){
 if(kind===guide)return
 guide=kind
 $('coach').dataset.gesture=kind
 $('coach').hidden=!kind
}
function coach(next){
 let kind=''
 if(state==='TUTORIAL'){
  if(!held)kind='hold'
  else if(lesson==='WAIT_RELEASE')kind='lift'
  else if(lesson==='WAIT_SWIPE'&&px<1.06)kind='right'
 }else if(state==='PLAYING'&&next&&next.at-d<16&&!shield){
  if(next.kind==='wall'&&next.at<65&&px*next.side>-.92)kind=next.side<0?'right':'left'
  if(next.kind==='gift'&&next.at<180&&v<14.3)kind='fast'
 }
 showGuide(kind)
}
function clearPresentation(initial){
 storyTime=idleAge=0;afterStory='MENU';action='';idleNext=1.2
 lesson=initial==='TUTORIAL'?'WAIT_HOLD':''
 $('menu').classList.remove('leaving')
 $('story').hidden=true
 $('coach').hidden=true;guide=''
 $('flash').style.boxShadow='none'
 $('pop').classList.remove('go')
 $('app').classList.remove('frozen')
}
function completeLesson(){
 lesson='COMPLETE';state='PLAYING';save('v2learn',1)
 happy=.86;burst(px,0,gold,24,'star');bells(698,4);say('GO!',.76)
}
function snowPine(x,y,z,h){
 draw('c',0x512339,x,y+.22*h,z,h*.11,h*.47,h*.11)
 for(let i=0;i<3;i++){
  let w=h*(.68-i*.135),cy=y+h*(.36+.21*i)
  draw('p',i%2?0x116061:0x154660,x,cy,z,w,.48*h,w)
  draw('p',0xcfeaff,x,cy+.075*h,z,w*.84,h*.41,w*.84)
 }
}
function roofVillage(){
 const x=storyTime,pan=ramp(2.78,3.75,x),hitTime=x-3.59
 scene.background.set(0x101844)
 const focus=pan*1.48
 cam.position.set(focus,3.75+pan*1.18,19)
 cam.lookAt(focus,.48+pan*.59,0)
 cam.fov=360/PI*Math.atan((10.3-pan*1.75)*max(1,cam.aspect/.565)/cam.aspect/38)
 cam.updateProjectionMatrix()
 lightSpot(0,4,-18,48,38,0x185597,.79)
 lightSpot(5.3,7.1,-12,8,8,0x96dfff,.82)
 draw('l',0xffefbc,5.3,7.1,-12,2.68,2.68,2.68)
 for(let i=0;i<66;i++){
  let sz=.05+.092*randomFixed(i+28)
  draw('l',i%3?0x9bdfff:0xffedba,15*sin(i*57),3.5+14*randomFixed(i),-14,sz,sz,sz)
 }
 for(let i=-4;i<=4;i++){
  let h=5+1.52*sin(i*11),cx=i*3.65,base=-4.69
  draw('b',i%2?0x315288:0x383872,cx,base+h/2,-9,3.41,h,3)
  for(let a of [-1,1]){
   draw('b',0xb9dbff,cx+a*.92,base+h+.54,-9,2.65,.36,4,-a*.61)
   for(let j=0;j<2;j++){
    let wy=base+h-.84-j*1.65
    draw('l',0xffbc58,cx+a*.77,wy,-7.43,.86,1.03,.13)
    draw('b',0x662340,cx+a*.77,wy,-7.29,.075,1.05,.14)
    lightSpot(cx+a*.77,wy,-7.16,2.5,2.5,0xff8c35,.6)
   }
  }
 }
 for(let a of [-1,1]){
  snowPine(a*5.58,-3.1,-4.3,a<0?7.2:6.1)
  snowPine(a*3.88,-3.06,-5.6,4.42)
 }
 draw('b',0x682140,0,-5.59,-.2,25,6.1,10)
 draw('b',0xc4e7ff,0,-2.62,0,24,.55,10.3)
 for(let i=-9;i<=9;i++){
  let px=i*.72
  draw('o',0xe4f6ff,px,-2.44,5.02,1.26,.52,1.07)
  draw('ice',0xabeaff,px,-2.9,5.14,.34,.58+.64*randomFixed(i),.34,PI)
  draw('l',palette[(i+10)%5],px,-3.43+.24*sin(i*.74),5.49,.23,.31,.24)
  lightSpot(px,-3.43+.24*sin(i*.74),5.61,.92,.92,palette[(i+10)%5],.8)
 }
 const a=acting()
 if(x<3.48)lightSpot(a.x,-2.27,1.18,4.1-a.arc*1.66,.77,0x302858,.78*(1-.78*a.arc),true)
 for(let i=-8;i<=8;i++){
  draw('b',i%2?0x70283d:0x772e39,i*1.49,-5.69,4.84,1.46,5.21,.34)
  if(i%3===0){
   draw('b',0x57283d,i*1.49,-5.23,5.09,2.53,2.55,.31)
   draw('l',0xffbe56,i*1.49,-5.23,5.26,2.16,2.17,.15)
   draw('b',0x8b4031,i*1.49,-5.23,5.38,.17,2.23,.12)
   draw('b',0x8b4031,i*1.49,-5.13,5.38,2.32,.14,.12)
   lightSpot(i*1.49,-5.23,5.5,4.9,4.9,0xff9041,.35)
  }
 }
 const cx=2.04
 for(let j=0;j<3;j++){
  for(let i=-1;i<=1;i++)draw('b',[0xca4835,0xa43237,0xbf3432][(i+j+3)%3],cx+i*1.12,-2.07+j*.612,0,1.1,.6,3.22)
 }
 for(let a of [-1,1]){
  draw('b',0xe9523b,cx,-.32,a*1.53,3.97,.45,.53)
  draw('b',0xe9523b,cx+a*1.69,-.32,0,.58,.45,2.89)
  for(let i=-3;i<=3;i++){
   let q=hitTime>0?hitTime:0
   let dy=q*(4+3*randomFixed(i))-13*q*q
   draw('s',cream,cx+i*(.54+q*.79),-.06+dy,a*(1.53+q*1.27),.78,.32,.61)
   draw('s',cream,cx+a*(1.68+q*1.86),-.07+dy,i*.41,.58,.34,.63)
  }
 }
 draw('b',0x1d1229,cx,-.49,0,2.91,.14,2.74)
 for(let i=0;i<16;i++){
  let a=PI*i/8
  draw('s',i%2?0x007453:0x174635,cx+.54*cos(a),-1.41+.52*sin(a),1.68,.39,.4,.32)
  if(i%4===0)draw('s',gold,cx+.54*cos(a),-1.41+.52*sin(a),1.9,.18,.17,.19)
 }
 for(let a of [-1,1])draw('o',red,cx+a*.18,-1.87,1.9,.57,.34,.28,a*.45)
 if(hitTime>0)for(let i=0;i<42;i++){
  let q=hitTime
  draw('s',cream,cx+sin(i*310)*(1.42+q*5.3),-.05+q*(3+8*randomFixed(i))-10*q*q,cos(i*310)*(1.6+3*q),.23,.23,.23)
 }
}

