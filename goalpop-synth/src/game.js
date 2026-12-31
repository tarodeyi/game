const $=q=>document.querySelector(q),cv=$('canvas'),go=$('#go'),count=$('#count'),msg=$('#msg'),hud=$('#hud'),sound=$('#sound')
const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),S=new T.Scene(),C=new T.OrthographicCamera(-8,8,8,-8,.1,100),pi=Math.PI
function size(){
 let w=cv.clientWidth,h=cv.clientHeight,f=Math.min(devicePixelRatio,2)
 R.setSize(w*f,h*f,false)
 let tri=count.value==3,play=document.body.classList.contains('play')
 let r=tri?(play?13.1:10.35):(!play?8.8:duel()?7.2:10.3)
 C.left=-r;C.right=r;C.top=r*h/w;C.bottom=-C.top
 let mid=tri?-1.55:0
 C.position.set(0,30,mid+(play?10:20));C.lookAt(0,0,mid);C.updateProjectionMatrix()
}
onresize=size
S.add(new T.HemisphereLight(0xffffff,0x9cbaff,1.85))
let sun=new T.DirectionalLight(0xfff6e2,2.15);sun.position.set(-5,10,4);S.add(sun)
const white=0xfff9df,dark=0x10203a,metal=0x9bafc7,cols=[0x1987ff,0xff4251,0x41df65,0xffb315],names=['蓝','红','绿','黄'],cache={},teams=[]
function obj(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
function group(p,x=0,y=0,z=0){return obj(p,new T.Group(),x,y,z)}
function mesh(p,g,c,x,y,z){let mat=cache[c]??=new T.MeshStandardMaterial({color:c,metalness:c===metal?.52:.04,roughness:.36});return obj(p,new T.Mesh(g,mat),x,y,z)}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14)
function box(p,c,x,y,z,a,b,d){let m=mesh(p,cube,c,x,y,z);m.scale.set(a,b,d);return m}
function orb(p,c,x,y,z,a,b=a,d=a){let m=mesh(p,sphere,c,x,y,z);m.scale.set(a,b,d);return m}
function rod(p,c,x,y,z,r,l){let m=mesh(p,new T.CylinderGeometry(r,r,l,16),c,x,y,z);m.rotation.z=pi/2;return m}
function shadow(p,x,z,w){let m=orb(p,0x06283b,x,.025,z,w,.012,w*.72);m.material.transparent=true;m.material.opacity=.35;return m}
const square=group(S),triangle=group(S)
box(square,dark,0,-.52,0,11.35,.8,11.35)
box(square,0x35769a,0,-.24,0,11.4,.12,11.4)
for(let j=0;j<10;j++)box(square,j%2?0x069775:0x0aa47f,j-4.5,-.08,0,1,.16,10)
for(let r of [1.55,1.68,4.84])mesh(S,new T.RingGeometry(r-.046,r,96),0x92e1bc,0,.012,0).rotation.x=-pi/2
for(let a of [0,pi/2])box(S,0x92e1bc,0,.009,0,.04,.01,10).rotation.y=a
for(let i=0;i<4;i++){
let p=group(S),c=cols[i],h=i<2?.72:.94
p.rotation.y=[0,pi,-pi/2,pi/2][i]
let slide=group(p,0,h,3.94),spin=group(slide),bar=box(p,c,0,.27,5.29,4.6,.54,.56)
teams.push({p,slide,spin,bar,x:0,t:0,cd:0,k:0,hp:5})
box(p,0xacf7d8,0,.012,3.03,5.45,.01,.055)
for(let d of [-1,1]){
box(p,0xacf7d8,2.7*d,.012,4,.05,.01,2)
box(p,dark,d*3.96,.22,5.31,3.33,.6,.62)
box(p,c,d*3.96,.55,5.31,3.32,.12,.64)
box(p,white,d*2.33,.33,5.28,.14,.69,.68)
box(p,c,d*2.32,.2,5.86,.17,.44,1.2)
for(let n=0;n<3;n++)box(p,white,d*(2.8+n*.25),.619,5.31,.11,.02,.35).rotation.y=.34
rod(p,dark,d*5.33,h,3.94,.19,.73)
rod(p,metal,d*5.6,h,3.94,.155,.28)
rod(slide,c,d*5.82,0,0,.16,.55)
}
box(p,dark,0,-.09,5.74,4.6,.16,1.5)
for(let n=-8;n<=8;n++)box(p,metal,n*.27,.09,5.75,.026,.025,1.39)
for(let n=0;n<6;n++)box(p,metal,0,.1,5.1+n*.25,4.6,.025,.028)
box(p,c,0,.17,6.43,4.8,.38,.18)
rod(slide,metal,0,0,0,.077,11.8)
for(let x of [-1.61,0,1.61]){
shadow(slide,x+.1,-.19,.53).position.y=.035-h
let f=group(spin,x,0,0)
orb(f,c,0,0,0,.38,.36,.3)
for(let d of [-1,1]){
orb(f,white,d*.35,-.02,0,.108,.145,.125)
rod(f,dark,d*.46,0,0,.12,.1)
}
box(f,white,0,-.29,-.18,.36,.33,.35)
orb(f,dark,0,.16-h,-.37,.35,.16,.26)
orb(f,c,0,.38,.15,.445,.423,.44)
orb(f,white,0,.39,.15,.09,.43,.449)
orb(f,dark,0,.62,-.07,.39,.195,.265)
for(let d of [-1,1])orb(f,0xc0faff,d*.143,.797,-.102,.044,.039,.082)
}
}
let ball=group(S),shade=shadow(S,0,0,.35)
orb(ball,white,0,0,0,.31)
let verts=new T.IcosahedronGeometry(1).attributes.position
for(let i=0;i<verts.count;i++){
let v=new T.Vector3().fromBufferAttribute(verts,i)
if(!cache['v'+v.toArray()]){cache['v'+v.toArray()]=1;let m=mesh(ball,new T.CircleGeometry(.11,5),dark,...v.multiplyScalar(.303).toArray());m.lookAt(v.multiplyScalar(2))}
}
let bits=Array.from({length:42},(_,i)=>box(S,cols[i%4],0,-2,0,.11,.04,.21))
const mode=$('#mode'),duel=()=>+count.value<=2
let variant=3,fire=false
const walls=group(S),pads=group(S)
for(let d of [-1,1]){
box(walls,dark,d*5.33,.19,0,.66,.63,11.2)
box(walls,0x25a6ce,d*5.33,.52,0,.66,.08,11.2)
for(let j=-4;j<=4;j++)box(walls,white,d*5.33,.57,j,.36,.03,.08)
let pad=group(pads,2.64*d,0,0)
for(let [r,y,c] of [[.59,.13,dark],[.54,.29,0xff8315],[.44,.45,0xffdb38],[.27,.49,white]])
mesh(pad,new T.CylinderGeometry(r,r,.17,32),c,0,y,0)
}
for(let d of [-1,1])for(let k of [-1,1]){
box(square,dark,d*4.7,-1.48,k*4.63,.86,1.8,.86)
box(square,metal,d*4.7,-2.24,k*4.63,.9,.2,.9)
}
const outline=obj(S,new T.Mesh(new T.RingGeometry(.235,.31,32),new T.MeshBasicMaterial({color:white,depthTest:false,transparent:true,opacity:.84})),0,0,0)
outline.renderOrder=9;outline.quaternion.copy(C.quaternion)
let halo=mesh(S,new T.TorusGeometry(.42,.058,8,28),0xff8100,0,.32,0);halo.rotation.x=pi/2
let x=0,z=0,u=0,v=0,state=0,delay=0,timer=0,muted=false,ac,elapsed=0
const keys=[['a','d','s'],['j','l','k'],['w','x','q'],['arrowup','arrowdown','arrowleft']],held={},touch=new Map(),clamp=a=>Math.max(-.94,Math.min(.94,a))
function beep(f,d=.07){if(!ac||muted)return;let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.53,ac.currentTime+d);g.gain.value=.105;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}

const portals=group(S),mill=group(S),exitGame=$('#exitGame'),info=$('#status')
for(let d of [-1,1]){
 const gate=group(portals,d*2.03,0,d*.95),color=d<0?0x11efff:0xee62ff
 mesh(gate,new T.CylinderGeometry(.76,.81,.08,40),dark,0,.06,0)
 for(let r of [.42,.71])mesh(gate,new T.TorusGeometry(r,.062,8,40),color,0,.13,0).rotation.x=pi/2
 for(let j=0;j<3;j++)orb(gate,white,.7*Math.cos(j*2.094),.17,.7*Math.sin(j*2.094),.087)
 box(mill,0xff8440,d*1.42,.37,0,1.72,.35,.36)
 for(let j of [.82,1.19,1.56])box(mill,white,d*j,.551,0,.13,.014,.34)
 orb(mill,0xffcd23,d*2.22,.37,0,.24)
}
mesh(mill,new T.CylinderGeometry(.43,.5,.6,24),dark,0,.35,0)
orb(mill,0xffe151,0,.65,0,.28,.11,.28)
const blockers=group(portals)
for(const d of [-1,1])for(const moving of [false,true]){
 const post=group(blockers,moving?d*0.91:d*2.22,0,moving?d*2.2:-d*1.28)
 const radius=moving?.37:.46
 post.userData={d,moving,radius,pulse:0}
 shadow(post,.055,-.05,radius*1.22)
 for(const [scale,h,y,color] of [[1,.19,.12,dark],[.98,.18,.28,0xff7714],[.94,.085,.41,white],[.91,.11,.505,0xffa017],[.69,.05,.58,dark]]){
 mesh(post,new T.CylinderGeometry(radius*scale,radius*scale,h,24),color,0,y,0)
 }
 if(moving){
 for(const sign of [-1,1])for(const arm of [-1,1])
 box(post,0xffeb5b,sign*.11,.616,arm*.052,.062,.024,.15).rotation.y=arm*sign*.72
 }else{
 for(const sign of [-1,1])box(post,0xffcf34,0,.617,0,.41,.023,.088).rotation.y=sign*pi/4
 }
}
function bumpers(dt,reset=false){
 for(const p of blockers.children){
 const a=p.userData
 if(reset){a.pulse=0;p.scale.y=1;if(a.moving)p.position.x=a.d*0.91;continue}
 const vx=a.moving?a.d*.24*1.82*Math.cos(rally*1.82):0
 if(a.moving)p.position.x=a.d*(0.91+.24*Math.sin(rally*1.82))
 a.pulse=Math.max(0,a.pulse-dt*6)
 p.scale.y=1+.42*a.pulse
 let dx=x-p.position.x,dz=z-p.position.z,r=Math.hypot(dx,dz)
 const limit=a.radius+.31
 if(r>=limit)continue
 if(r<1e-6){dx=1;dz=0}else{dx/=r;dz/=r}
 x=p.position.x+dx*(limit+.003);z=p.position.z+dz*(limit+.003)
 const incoming=(u-vx)*dx+v*dz
 if(incoming>=0)continue
 u-=2*incoming*dx;v-=2*incoming*dz
 const speed=Math.hypot(u,v)||1,gain=Math.min(19,Math.max(7,speed*1.06))/speed
 u*=gain;v*=gain;a.pulse=1;beep(a.moving?760:580,.085)
 }
}

let rally=0,cooldown=0,fuse=8,owner=-1,turn=0
function special(dt){
 cooldown-=dt
rally+=dt
if(variant===3&&rally>=15){
 if(portals.visible){
 portals.visible=false
 info.textContent='决胜球 · 仅旋踢能防守'
 beep(880,.22)
 }
 if(rally>=19){
 let target=teams.map((a,i)=>a.hp?i:-1).filter(i=>i>=0)
 let side=target[Math.floor(Math.random()*target.length)]
 let dx=5*teams[side].sn-x,dz=5*teams[side].cs-z
 let speed=12/(Math.hypot(dx,dz)||1)
 u=dx*speed;v=dz*speed;rally=15
 }
}
 if(portals.visible){
 bumpers(dt);for(let gate of portals.children){if(gate===blockers)continue;
 gate.rotation.y+=dt*3
 let p=gate.position
 if(cooldown<=0&&Math.hypot(x-p.x,z-p.z)<.72){
 let speed=Math.hypot(u,v)
 x=-p.x+.84*u/speed;z=-p.z+.84*v/speed
 cooldown=.4;beep(1520,.16)
 }
 }
 }
 if(variant===4){
 turn+=dt*1.6;mill.rotation.y=-turn
 let c=Math.cos(turn),s=Math.sin(turn),along=x*c+z*s
 let h=Math.max(-2.22,Math.min(2.22,along)),dx=x-h*c,dz=z-h*s,r=Math.hypot(dx,dz)||.001
 let reach=Math.abs(along)<.64?.79:.54
 if(r<reach){
 dx/=r;dz/=r;x=h*c+dx*reach;z=h*s+dz*reach
 let dot=(u+1.6*h*s)*dx+(v-1.6*h*c)*dz
 if(dot<0){
 u-=2*dot*dx;v-=2*dot*dz
 let gain=Math.min(17,Math.max(6,Math.hypot(u,v)))/(Math.hypot(u,v)||1)
 u*=gain;v*=gain;beep(540)
 }
 }
 }
 if(variant===5&&owner>=0){
 fuse-=dt
 let label=names[owner]+'队持雷  '+Math.max(0,fuse).toFixed(1)+' 秒'
 if(info.textContent!==label)info.textContent=label
 if(fuse<=0){score(owner,true);return true}
 }
}
function serve(){bumpers(0,true);rally=0;portals.visible=variant===3;owner=-1;fuse=8;cooldown=0;info.textContent="";if(variant===4){x=1.34*Math.sin(turn);z=-1.34*Math.cos(turn)}else x=z=0;fire=false;let angle=duel()?pi/2+(Math.random()-.5)*1.65+(Math.random()<.5?pi:0):Math.random()*pi*2;let speed=Math.min(13,7+elapsed*.058);u=speed*Math.cos(angle);v=speed*Math.sin(angle);delay=.91}
const tri=()=>+count.value===3,field=$('#field'),result=$('#result'),modes=['弹力场','火球赛','经典赛','传送门对决','旋转风车','定时炸弹'],rules=['碰到金色弹垫会加速，旋踢打出双倍火球','旋踢打出双倍火球，普通接球熄灭火焰','每次失守扣一格，最后存活者胜','橙柱反弹，箭头柱横移 · 15 秒后仅旋踢能防守','借旋转桨叶改变射门方向','触球接雷，8 秒后最后触球者扣两格']
for(let [r,y,c] of [[11.26,-.61,dark],[10.1,-.31,0x099d79]])mesh(triangle,new T.CylinderGeometry(r,r,.6,3,1,false,pi),c,0,y,0)
for(let j=0;j<3;j++){
 let side=group(triangle);side.rotation.y=j*2*pi/3
 for(let d of [-1,1]){
 box(side,dark,7.28*d,.23,5.31,3.34,.56,.62)
 box(side,cols[j],7.28*d,.55,5.31,3.34,.12,.64)
 }
}
let cup=false,round=0,lineup=[],choice=3,finish=false
function clearHands(){
 touch.clear();for(let k in held)held[k]=0
 teams.forEach(a=>{a.down=null;a.tap=-10;a.pad.className='pad'})
}
function kick(a,power=false){if(a.cd||!a.hp)return;a.power=power;a.k=.28;a.cd=.48;beep(power?340:180)}
teams.forEach((a,i)=>{
 let pad=a.pad=document.createElement('div');field.append(pad);pad.className='pad'
 pad.innerHTML='<strong></strong><div class=track><i></i></div>'
 pad.style.color=['#56bcff','#ff737e','#54ee97','#ffce52'][i]
 pad.onpointerdown=e=>{
 if(state!==1||a.down!==null||!a.hp)return
 pad.setPointerCapture(e.pointerId);touch.set(e.pointerId,a)
 a.down=elapsed;a.base=a.x;a.px=e.clientX;a.py=e.clientY;a.drag=false
 pad.classList.add('down')
 }
 pad.onpointermove=e=>{
 if(touch.get(e.pointerId)!==a)return
 let move=(e.clientX-a.px)*a.cs-(e.clientY-a.py)*a.sn
 if(Math.abs(move)>5)a.drag=true
 a.t=clamp(a.base+move*3.4/pad.offsetWidth)
 }
 pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{
 if(touch.get(e.pointerId)!==a)return
 let duration=elapsed-a.down
 touch.delete(e.pointerId);a.down=null;pad.className='pad'
 if(e.type!=='pointerup'||state!==1)return
 if(!a.drag&&duration<.24&&elapsed-a.tap<.34&&a.rest<=0){
 a.guard=1.15;a.rest=5;a.tap=-10;beep(840)
 }else{kick(a,duration>=.55);a.tap=!a.drag&&duration<.24?elapsed:-10}
 }
})
function setup(){
 square.visible=!tri();triangle.visible=tri();walls.visible=duel();pads.visible=variant===0;mill.visible=variant===4;turn=mill.rotation.y=0
 elapsed=0;clearHands();serve();msg.textContent=''
 teams.forEach((a,i)=>{
 let angle=tri()?[0,2*pi/3,-2*pi/3,0][i]:[0,pi,-pi/2,pi/2][i]
 a.sn=Math.sin(angle);a.cs=Math.cos(angle);a.p.rotation.y=angle
 a.p.visible=i<Math.max(2,+count.value);a.hp=a.p.visible?5:0;a.bar.visible=false
 a.slide.position.y=i<2?.72:.94;a.slide.position.x=a.spin.rotation.x=a.x=a.t=a.cd=a.k=a.rest=a.guard=a.think=0
 let [left,top]=tri()?[[50,91],[79,30],[21,30],[0,0]][i]:[[50,91],[50,9],[9,50],[91,50]][i]
 Object.assign(a.pad.style,{display:i<count.value?'':'none',left:left+'%',top:top+'%',width:tri()?'44%':duel()?'84%':'51%'})
 a.pad.style.setProperty('--r',-angle+'rad')
 })
 $('#title').textContent=modes[variant];$('#hint').textContent=rules[variant];size();paint()
}
function paint(){
 teams.forEach((a,i)=>{
 let label=names[i]+'　'+(a.hp?'●'.repeat(a.hp)+'○'.repeat(5-a.hp):'出局')
 if(a.guard>0)label+=' 旋风'
 else if(a.down!==null&&elapsed-a.down>=.55)label+=' 满力'
 else if(a.rest>0)label+=' '+Math.ceil(a.rest)+'s'
 let t=a.pad.firstChild;if(t.textContent!==label)t.textContent=label
 a.pad.querySelector('i').style.left=50+a.x*42+'%'
 a.pad.classList.toggle('ready',a.down!==null&&elapsed-a.down>=.55)
 })
 let text=(cup?(round+1)+'/5 · '+Math.ceil(Math.max(0,30-elapsed))+'s · ':'')+modes[variant]+(count.value==1?' · 红 CPU '+teams[1].hp:'')
 if($('#clock').textContent!==text)$('#clock').textContent=text
}
function update(dt){
 teams.forEach(a=>{a.guard-=dt;a.rest-=dt})
 if(cup&&elapsed>=30)endRound()
}
function lobby(){
 state=0;music.pause();document.body.className='';result.hidden=true;variant=choice;cup=false;setup()
}
document.querySelectorAll('nav button').forEach((b,i)=>{
 b.onclick=()=>{count.value=i+1;document.querySelectorAll('nav button').forEach(t=>t.classList.toggle('on',t===b));setup()}
})
$('#prev').onclick=()=>{variant=choice=(choice+5)%6;setup()}
$('#next').onclick=()=>{variant=choice=(choice+1)%6;setup()}
/*SYNTH*/
function start(tournament){
 cup=tournament;round=0;teams.forEach(a=>a.stars=0)
 let bag=[0,1,2,3,4,5];lineup=Array.from({length:5},()=>bag.splice(Math.floor(Math.random()*bag.length),1)[0])
 document.body.className='play';begin()
}
function begin(){
 variant=cup?lineup[round]:choice;finish=false;result.hidden=true;setup()
 state=1;music.play();msg.textContent=modes[variant];timer=.85
 if(cup){delay=2.3;timer=2.2;info.textContent=rules[variant]}
}
$('#start').onclick=()=>start(false);$('#cup').onclick=()=>start(true)
function overlay(title,rows,label){
 clearHands();music.pause();result.hidden=false;$('#result h2').textContent=title;$('#rows').innerHTML=rows;go.textContent=label;msg.textContent=''
}
$('#pause').onclick=()=>{if(state===1){state=2;overlay('暂停',rules[variant]+'<br>长按 0.55 秒蓄力，双击防守<br>旋风冷却 5 秒','继续')}}
onblur=()=>$('#pause').click()
exitGame.onclick=lobby
go.onclick=()=>{
 if(state===2){state=1;result.hidden=true;music.play()}
 else if(finish)start(cup)
 else{round++;begin()}
}
function endRound(){
 state=3;paint()
 let ranks=teams.filter(a=>a.p.visible).sort((a,b)=>b.hp-a.hp||b.out-a.out)
 function better(b,a){return b.hp>a.hp||(!a.hp&&!b.hp&&b.out>a.out)}
 for(let a of ranks){a.gain=3-ranks.filter(b=>better(b,a)).length;a.stars+=cup?a.gain:0}
 finish=!cup||round===4
 if(cup&&finish)ranks.sort((a,b)=>b.stars-a.stars)
 let win=ranks.filter(a=>cup&&finish?a.stars===ranks[0].stars:a.gain===3).map(a=>names[teams.indexOf(a)]).join('、')
 overlay(finish?win+(cup?'队夺冠！':'队获胜！'):'第 '+(round+1)+' 轮结束',ranks.map(a=>names[teams.indexOf(a)]+'队　'+a.hp+' 生命'+(cup?'　+'+a.gain+'　★ '+a.stars:'')).join('<br>'),finish?'再来一局':'下一轮')
}
function score(i,blast=false){
 let a=teams[i];a.hp=Math.max(0,a.hp-(fire||blast?2:1));a.bar.visible=!a.hp;if(!a.hp)a.out=elapsed
 beep(920,.36)
 bits.forEach(m=>{m.position.set(x,.45,z);m.vel=new T.Vector3(Math.random()*9-4.5,3+Math.random()*6,Math.random()*9-4.5)})
 msg.textContent=names[i]+(a.hp?(blast?'队爆炸 −2':fire?'队失守 −2':'队失守！'):'队出局！');timer=.84
 serve();if(teams.filter(a=>a.hp).length===1)endRound()
}
onkeydown=e=>{let k=e.key.toLowerCase();held[k]=1;if(state===1&&!e.repeat)keys.forEach((b,i)=>{if(i<count.value&&b[2]===k)kick(teams[i])})}
onkeyup=e=>held[e.key.toLowerCase()]=0
document.querySelectorAll('nav button')[1].click()
function step(dt){
for(let b of bits)if(b.vel&&b.position.y>-1){b.position.addScaledVector(b.vel,dt);b.vel.y-=17*dt;b.rotation.x+=dt*9;b.rotation.y+=dt*6}
if(state!=1)return
elapsed+=dt;update(dt);if(state!==1)return
if(pads.visible)for(let pad of pads.children){
let sign=Math.sign(pad.position.x)
pad.position.x=sign*(2.49+.64*Math.sin(elapsed*1.85))
pad.position.z=sign*.84*Math.sin(elapsed*2.3)
let dx=x-pad.position.x,dz=z-pad.position.z,r=Math.hypot(dx,dz)||.001
if(r<.89&&delay<=0){
dx/=r;dz/=r;x=pad.position.x+dx*.9;z=pad.position.z+dz*.9
let dot=u*dx+v*dz
if(dot<0){let boost=Math.min(1.23,16/Math.hypot(u,v));u=(u-2*dot*dx)*boost;v=(v-2*dot*dz)*boost;beep(1170)}
}
}
if((timer-=dt)<0)msg.textContent=''
if(delay>0){delay-=dt;if(delay<=0){info.textContent="";beep(680)}}
else{if(special(dt))return;x+=u*dt;z+=v*dt;ball.rotation.x+=v*dt*3;ball.rotation.z-=u*dt*3}
for(let i=0;i<(tri()?3:4);i++){
let a=teams[i],{sn,cs}=a,X=x*cs-z*sn,Z=x*sn+z*cs,U=u*cs-v*sn,V=u*sn+v*cs,sgx=[1,-1,1,-1][i]
a.cd=Math.max(0,a.cd-dt);a.k=Math.max(0,a.k-dt)
if(i>=count.value&&a.hp){
if((a.think=(a.think||0)-dt)<=0){a.think=.24+Math.random()*.28;a.t=clamp(X-Math.round(X/1.61)*1.61+Math.random()*.92-.46);if(Z>2&&Z<3.6&&V>0&&Math.random()<.58)kick(a)}
}else{let [l,r]=keys[i];a.t=clamp(a.t+((held[r]||0)-(held[l]||0))*sgx*dt*4)}
a.x+=Math.max(-dt*6,Math.min(dt*6,a.t-a.x))
a.slide.position.x=a.x;a.spin.rotation.x=a.guard>0?elapsed*32:a.k?2*pi*(1-a.k/.28):0
a.slide.position.y=a.hp?(i<2?.72:.94):-2
if(delay>0)continue
let active=a.k>.13||a.guard>0,D=X-a.x,off=D-Math.max(-1,Math.min(1,Math.round(D/1.61)))*1.61
if((variant!==3||portals.visible||active)&&a.hp&&V>0&&Z> (active?2.72:3.19)&&Z<3.98&&Math.abs(off)<(a.guard>0?1:active?.78:.515)){
if(variant===5)owner=i;fire=active&&variant<2;let speed=Math.min(19,Math.max(7+elapsed*.058,Math.hypot(U,V)*.94)+(active?(a.power?8:4):0)),ang=off*1.64+U*.028
U=Math.sin(ang)*speed;V=-Math.max(3,Math.cos(ang)*speed);beep(active?470:280)
}
if(Z>4.73&&V>0){
if(a.hp&&Math.abs(X)<2.19){score(i);return}
if(tri()&&Math.abs(X)>6.4){V=-7;U=-Math.sign(X)*6}else V=-Math.max(2.4,V);U+=Math.random()*1.2-.6;if(Math.abs(U)<1.4)U=U<0?-1.5:1.5;beep(125)
}
u=U*cs+V*sn;v=V*cs-U*sn
}
}
let last=performance.now()
function frame(now){let t=Math.min(.06,(now-last)/1000);last=now;while(t>0){step(Math.min(t,.008));t-=.008}
if(state===1)paint();outline.visible=teams[0].hp>0&&z>2.24&&z<4.12&&[-1.61,0,1.61].some(n=>Math.abs(x-teams[0].x-n)<.62)
outline.position.set(x,.34,z);outline.material.color.setHex(fire?0xffac22:white)
halo.visible=fire||(variant===5&&owner>=0&&(fuse>2||Math.floor(fuse*10)%2===0));halo.position.set(x,.32,z);ball.position.set(x,.34,z);shade.position.set(x,.025,z);R.render(S,C);requestAnimationFrame(frame)}
teams.forEach(a=>a.bar.visible=false);requestAnimationFrame(frame)









