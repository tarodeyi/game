import * as T from 'three'
import soundtrack from './snowbells.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI,abs,min,max,random}=Math, tau=PI*2
const gold=0xffb42d,red=0xee2543,cream=0xfff2d5,ink=0x381a26,pink=0xff786b
const kinds=['Bell','Gift','Turkey','Cat','Santa'],weights=[1,2,3,2,4]
const clamp=(v,a,b)=>max(a,min(b,v))
export function mount(root){
 const music=new Audio(soundtrack)
 music.loop=true;music.volume=.66
 let muted=false,started=false,paused=false
 try{muted=localStorage.getItem('timber-muted')==='1'}catch{}
 function syncMusic(){
  if(!started||muted||paused||document.hidden)music.pause()
  else if(music.paused)music.play().catch(()=>{})
 }
 function musicInput(toggle){
  started=true
  if(toggle){
   muted=!muted
   try{localStorage.setItem('timber-muted',muted?'1':'0')}catch{}
  }
  syncMusic()
 }
 document.addEventListener('visibilitychange',syncMusic)
 const api={get paused(){return paused},set paused(value){paused=value;syncMusic()}}, scene=new T.Scene(), cam=new T.OrthographicCamera(-200,200,290,-290,1,1500)
 cam.position.z=800
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const bg=document.createElement('canvas'),hud=document.createElement('canvas'),ctx=hud.getContext('2d')
 for(const el of [bg,renderer.domElement,hud]){
  el.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none;user-select:none;'
  root.appendChild(el)
 }
 hud.tabIndex=0;hud.setAttribute('aria-label','Tap or press Space to hang an ornament')
 const hemi=new T.HemisphereLight(0xfff6e4,0xffcecb,1.65),sun=new T.DirectionalLight(0xffeed2,2.1),rim=new T.DirectionalLight(0xafffff,2)
 sun.position.set(-4,7,4);rim.position.set(3,4,-3);scene.add(hemi,sun,rim)
 const cache=new Map(),geo=new Map()
 function mesh(p,g,c,x,y,z){
  if(!cache.has(c))cache.set(c,new T.MeshStandardMaterial({color:c,roughness:.57,metalness:c===gold?.22:0}))
  const m=new T.Mesh(g,cache.get(c));m.position.set(x,y,z);p.add(m);return m
 }
 function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
 function geometry(key,make){if(!geo.has(key))geo.set(key,make());return geo.get(key)}
 function ball(p,c,x,y,z,a,b=a,d=a){const m=mesh(p,geometry('sphere',()=>new T.SphereGeometry(1,18,12)),c,x,y,z);m.scale.set(a,b,d);return m}
 function box(p,c,x,y,z,w,h,d,r=2){return mesh(p,geometry([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,2,r)),c,x,y,z)}
 function cone(p,c,x,y,z,a,b,h){return mesh(p,geometry('c'+[a,b,h],()=>new T.CylinderGeometry(a,b,h,28)),c,x,y,z)}
 function ring(p,c,x,y,z,r,t){return mesh(p,geometry('r'+[r,t],()=>new T.TorusGeometry(r,t,8,24)),c,x,y,z)}
 function face(p,y,z,s=1){
  const f=group(p,0,y,z);f.scale.setScalar(s)
  for(const i of [-1,1]){ball(f,ink,i*6,1,0,1.85,2.6,1.4);ball(f,0xffffff,i*6-.45,2,1.3,.65);ball(f,pink,i*9,-3,-.3,2.5,1.4,1)}
  const mouth=ball(f,ink,0,-2,1,2.3,1.5,1)
  return mouth
 }
 function model(k){
  const p=group(scene)
  if(k===0){
   ball(p,gold,0,2,0,13,14,13);cone(p,gold,0,-4,0,12,16,13);ball(p,gold,0,-10,0,18,4,17);ball(p,0xc54c17,0,-14,0,5)
   ring(p,gold,0,16,0,5,2);for(const i of [-1,1])ball(p,red,i*6,12,9,7,4,4).rotation.z=i*.4
   ball(p,red,0,12,12,4);face(p,-1,15,.78)
  }else if(k===1){
   box(p,red,0,-3,0,34,28,25,4);box(p,0xff4751,0,9,0,38,9,28);box(p,gold,0,-1,0,7,32,29)
   for(const i of [-1,1])ring(p,gold,7*i,17,0,6,2.6).rotation.z=.5*i
  }else if(k===2){
   ball(p,cream,0,-10,0,25,6,17);ball(p,0xc35519,0,0,0,19,14,14)
   for(const i of [-1,1]){ball(p,0xe37a23,14*i,0,9,7,11,7).rotation.z=-i*.6
   box(p,cream,i*20,10,10,4,11,4).rotation.z=-i*.6;ball(p,cream,i*23,14,10,3.8);ball(p,cream,i*20,16,10,3.5)}
   face(p,2,15,.83)
  }else if(k===3){
   const orange=0xff8626
   ball(p,orange,0,-7,0,16,14,12);ball(p,cream,0,-9,8,10,10,5)
   for(const i of [-1,1]){cone(p,orange,11*i,17,2,.3,8,16).rotation.z=-i*.21;ball(p,cream,10*i,-15,10,6,5,5)}
   ball(p,orange,0,6,3,19,15,14);ball(p,cream,0,2,15,9,6,3);face(p,6,18,1.2)
   for(let i=-1;i<=1;i++)ball(p,0xba4617,i*5,17,12,1.5,4,2)
   ball(p,orange,18,-5,0,5,13,5).rotation.z=-.54
  }else{
   ball(p,red,0,-7,0,21,18,15);box(p,ink,0,-11,1,41,6,29);box(p,gold,0,-11,17,9,7,3)
   for(const i of [-1,1]){ball(p,ink,i*13,-23,7,9,6,8);ball(p,cream,i*21,-3,4,6)}
   ball(p,cream,0,5,7,18,16,13);ball(p,0xffb382,0,11,10,15,10,12);face(p,10,22);ball(p,pink,0,7,24,4)
   cone(p,red,3,27,5,2,16,22).rotation.z=-.4;ball(p,cream,0,19,8,19,5,16);ball(p,cream,10,36,6,6)
  }return p
 }
 const pivot=group(scene),tree=group(pivot),lights=[]
 box(tree,0x834226,0,36,0,31,74,26,6)
 // Revolved boughs with scalloped edges and a separate snow cap.
 function skirt(y,r,h,col,white){
  const pos=[],idx=[],N=72
  const rows=white?[[.01,1],[.22,.95],[.49,.70],[.75,.43],[.81,.33],[.77,.29],[0,.29]]:[[.01,1],[.35,.8],[.72,.45],[.97,.17],[1,.09],[.93,.02],[.65,-.04],[0,0]]
  rows.forEach(([rad,v],j)=>{for(let i=0;i<=N;i++){
   let a=i/N*tau,wave=cos(9*a+.7),R=r*rad*(1+.044*wave)*(white?1.075:1)
   pos.push(sin(a)*R,h*v-(white?7:5)*wave*rad*rad,cos(a)*R*.41)
   let q=j*(N+1)+i;if(j&&i)idx.push(q-N-2,q-1,q,q-N-2,q,q-N-1)
  }})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();geo.set('b'+y+white,g)
  let m=mesh(tree,g,col,0,y,0);m.material.side=T.DoubleSide
 }
 for(let j=0;j<4;j++){
  const r=130-j*22,y=39+j*48,h=98-j*4
  skirt(y,r,h,[0x066052,0x087657,0x098659,0x139662][j],false);skirt(y,r,h,0xe5faff,true)
  const wire=[]
  for(let i=-4;i<=4;i++){
   const x=i*r*.203,yy=y+16+12*(i/4)**2
   const l=ball(tree, [gold,0xff4862,0x42dfff][(i+4+j)%3],x,yy,r*.42*Math.sqrt(1-(x/r)**2)+2,3.4)
   lights.push(l);wire.push(l.position.clone())
   ball(tree,0xffda83,x,yy,l.position.z-1,1.9)
   if(i%3===0){
    const y1=yy+11
    ball(tree,0xd52240,x-2,y1,l.position.z,3.4)
    ball(tree,0xf13832,x+3,y1+1,l.position.z,3.5)
    ball(tree,0x54b869,x-5,y1+5,l.position.z,5,2,2).rotation.z=-.55
   }
  }
  mesh(tree,geometry('wire'+j,()=>new T.TubeGeometry(new T.CatmullRomCurve3(wire),36,.85,5,false)),0xdca04c,0,0,0)
 }
 const star=group(tree,0,266,48),shape=new T.Shape()
 for(let i=0;i<10;i++){let a=tau*i/10,r=i%2?15:27;shape[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}
 shape.closePath()
 mesh(star,geometry('star',()=>new T.ExtrudeGeometry(shape,{depth:6,bevelSize:3,bevelThickness:3,bevelSegments:4})),gold,0,0,0)
 const mouth=face(star,0,11,1.34)
 const hands=[-1,1].map(i=>ball(star,cream,i*19,-11,10,5,5.5,5))
 box(pivot,0x9b1c32,0,7,1,78,23,38,9);box(pivot,gold,0,14,3,80,5,39)
 ball(pivot,gold,0,5,24,6)
 let H=580,W=400,base=480,S=1
 function resize(){
  let w=root.clientWidth||400,h=root.clientHeight||580,u=min(w/400,h/580),d=min(devicePixelRatio,2)
  W=w/u;H=h/u;S=min(1.2,H/625);base=H*.54+164*S
  cam.left=-W/2;cam.right=W/2;cam.top=H/2;cam.bottom=-H/2;cam.updateProjectionMatrix()
  renderer.setPixelRatio(d);renderer.setSize(w,h,false)
  for(let c of [bg,hud]){c.width=w*d;c.height=h*d;c.getContext('2d').setTransform(u*d,0,0,u*d,w*d/2,0)}
  paintRoom(bg.getContext('2d'),W,H,base)
 }
 const ro=new ResizeObserver(resize);ro.observe(root);resize()

 let t=0,age=0,phase,score,best=0,count,B,limit,angle,velocity,items,current,next,slot,clock,locked,catLoss,flies=[],particles=[],msg='',msgEnd=0
 try{best=Number(localStorage.getItem('timber-best'))||0}catch{}
 const themes=['Bell Choir','Gift Rush','Feast Night','Kitty Chaos','Santa Stop']
 let levels,stage=0,challenge=true
 function newRun(){
  const pool=[0,1,2,3,4]
  levels=themes.map((_,i)=>{
   const theme=pool.splice(Math.floor(random()*pool.length),1)[0]
   const goal=6+i*2+Math.floor(random()*2)
   const sequence=Array.from({length:goal},(_,j)=>{
    if(!j)return 0
    if(j===1||j===goal-1||j===Math.floor(goal/2))return theme
    return Math.floor(random()*min(5,i+3))
   })
   return {theme,goal,sequence}
  })
  stage=0
 }
 newRun()
 function pick(n){return challenge?levels[stage].sequence[n]:[0,1,0,2,3,0,1,0,2,4][n]??[0,0,0,1,1,1,2,2,3,4][Math.floor(random()*10)]}
 const limitFor=n=>challenge?9-stage:max(4,8-Math.floor(n/5))
 function spawn(k){current={k,m:model(k),offset:2*random()-1,dir:random()<.5?-1:1,
   reach:88+random()*10,rate:.88+random()*.24,tier:random()};current.m.visible=false;slot=null;clock=0;age=0;phase='aim';current.m.scale.setScalar(k===4?.87:1)}
 function reset(){
  for(const it of [...(items||[]),current,...flies])if(it)it.m.removeFromParent()
  items=[];flies=[];particles=[];angle=velocity=B=count=score=0;limit=limitFor(0);catLoss=false;msgEnd=0;next=pick(1);spawn(pick(0))
 }
 // The rail and vertical drop are independent of balance and tree rotation.
 function target(x){
  const height=66+current.tier*(142-1.35*abs(x))
  return {x:x*S,y:base-height*S}
 }
 const screen=p=>({x:(p.x*cos(angle)+p.y*sin(angle))*S,y:base-(p.y*cos(angle)-p.x*sin(angle))*S})
 function cats(){return items.filter(it=>it.jump===count)}
 function predict(s){return B+s*weights[current.k]-cats().reduce((a,it)=>a+4*it.slot,0)}
 function notify(s){msg=s;msgEnd=t+1.25}
 function burst(x,y,n=15){
  for(let i=0;i<n;i++)particles.push({x,y,vx:random()*160-80,vy:-random()*145,life:.4+random()*.55,c:['#fff','#ffd263','#ff7777'][i%3]})
 }
 function tap(e){
  if(api.paused||document.hidden||e?.button>0)return
  const rect=hud.getBoundingClientRect()
  const x=e?(e.clientX-rect.left)*W/rect.width-W/2:0,y=e?(e.clientY-rect.top)*H/rect.height:0
  const toggle=e&&abs(x+28)<23&&y<56
  musicInput(toggle)
  if(toggle)return
  if(e&&abs(x-142)<53&&abs(y-base-26)<23){
   if(phase==='aim'||phase==='over'||phase==='won'){
    challenge=!challenge
    if(challenge)newRun()
    reset()
   }
   return
  }
  if(phase==='won'){
   if(age<.45)return
   if(stage===4)newRun();else stage++
   reset();return
  }
  if(phase==='over'){reset();return}
  if(phase!=='aim'||slot==null)return
  locked={slot,b:predict(slot),u:current.m.position.x/S,sy:H/2-current.m.position.y}
  phase='drop';age=0
 }
 function key(e){if((e.code==='Space'||e.code==='Enter')&&!e.repeat){e.preventDefault();tap()}}
 hud.addEventListener('pointerdown',tap);window.addEventListener('keydown',key)
 function land(){
  const p=target(locked.u);burst(p.x,p.y)
  // Attach at the actual point of impact in the tree's local frame.
  const h=(base-p.y)/S
  locked.x=locked.u*cos(angle)-h*sin(angle)
  locked.y=locked.u*sin(angle)+h*cos(angle)
  phase='swing';age=0
  velocity+=Math.sign(locked.slot)*(current.k===4?1.8:.4+abs(locked.b-B)*.09)
  B=locked.b
  const jumping=cats()
   catLoss=jumping.length>0&&abs(B)>limit&&abs(B+jumping.reduce((a,i)=>a+4*i.slot,0))<=limit
   for(const it of jumping){it.jump=-1;it.leap=t;it.slot*=-1;it.x*=-1}
   const it={...current,...locked,born:t,jump:current.k===3?count+3:-1}
  tree.add(it.m);items.push(it);count++
 }
 function settle(){
  if(abs(B)>limit){phase='fall';age=0;return}
  score++
  if(challenge&&score===levels[stage].goal){
   phase='won';age=0;burst(0,base-260,65);return
  }
  if(!challenge){
   best=max(best,score)
   try{localStorage.setItem('timber-best',String(best))}catch{}
  }
  limit=limitFor(score)
  if(score%5===0){notify('Lights on!');burst(0,base-220,35)}
  spawn(next);next=pick(count+1)
 }
 function frame(dt){
  t+=dt;age+=dt
  if(phase==='fall'){
   angle+=Math.sign(B)*dt*(.5+age*3.7)
   if(age>.43&&items.length){
    for(const it of items){scene.attach(it.m);flies.push({...it,vx:random()*470-235,vy:random()*220+45,spin:random()*10-5})}
    items=[];burst(0,base-110,55)
   }
   angle=clamp(angle,-1.49,1.49)
   if(age>1.85){phase='over';age=0}
  }else if(phase!=='over'){
   const target=clamp(B/limit,-1.36,1.36)*.309
   velocity+=((target-angle)*95-velocity*10)*dt;angle+=velocity*dt
  }
  pivot.position.y=H/2-base;pivot.scale.setScalar(S);pivot.rotation.z=-angle
  star.rotation.z=angle*.4+.075*sin(3*t);mouth.scale.y=abs(B)>=limit*.65?3.3:1.2
  hands.forEach((m,i)=>{m.position.y=abs(B)>limit*.65?-3:-12+2*sin(t*3+i)})
  lights.forEach((m,i)=>{m.visible=i<9*Math.floor(score/5);m.scale.setScalar(3.7+.9*sin(5*t+i))})
  let rail=base-266*S-104
  if(phase==='aim'){
   current.m.visible=true;clock+=dt
   const speed=challenge?2.45-stage*.2:count<3?2.4:count<8?2.1:count<15?1.8:1.55
   const a=Math.asin(current.offset)+clock*PI*current.dir*current.rate/speed
   const u=current.reach*sin(a)
   slot=(u<0?-1:1)*(abs(u)>52?2:1)
   current.m.position.set(u*S,H/2-rail-3*sin(t*3),160)
   current.m.rotation.z=.1*sin(t*3)
  }else if(phase==='drop'){
   const a=min(1,age/.29),p=target(locked.u)
   current.m.position.set(p.x,H/2-locked.sy-(p.y-locked.sy)*a*a,160)
   if(a>=1)land()
  }else if(phase==='swing'&&age>.49)settle()
  items.forEach((it,i)=>{
   let a=t-it.born,j=it.leap==null?1:min(1,(t-it.leap)/.46)
   it.m.position.set(it.x*(-cos(PI*j)),it.y+sin(PI*j)*55-8*sin(a*13)*Math.exp(-a*4),81+i*.6+sin(PI*j)*50)
   it.m.rotation.z=angle+.38*sin(a*12)*Math.exp(-a*3)+.04*sin(t*2+i)+(it.jump===count?.14*sin(13*t):0)
   it.m.scale.setScalar((it.k===4?.79:.89)*(1+.14*sin(PI*j)))
  })
  for(const it of flies){let m=it.m;m.position.x+=dt*it.vx;m.position.y+=dt*it.vy;it.vy-=dt*870;m.rotation.z+=it.spin*dt
   if(abs(m.position.x)>W/2-22)it.vx=-Math.sign(m.position.x)*abs(it.vx)*.6
   if(m.position.y<H/2-base+6){m.position.y=H/2-base+6;it.vy=abs(it.vy)*.33;it.vx*=.8;it.spin*=.6;if(it.k===3)m.rotation.z=0}}
  renderer.render(scene,cam);draw(dt,rail)
 }
 function draw(dt,rail){
  const c=ctx;c.clearRect(-W/2,0,W,H)
  const label=(s,x,y,size,color='#fff7db')=>{c.font='900 '+size+'px "Trebuchet MS",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)}
  const pill=(x,y,w,h,color,r=h/2)=>{c.fillStyle=color;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill()}
  const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
  for(let i=0;i<58;i++){let x=sin(i*354)*155,y=35+((i*57+t*(8+i%12))%(base-120));if(abs(x)>125||y<rail-34)dot(x,y,1+i%3*.42,'#ffffff85')}
  pill(-122,30,130,54,'#301f35df',16)
  const level=levels[stage]
  if(challenge){
   label('STAGE '+(stage+1)+'/5',-150,20,12,'#ffdb9e')
   label(score+'/'+level.goal,-89,21,18)
  }else{label('★',-168,21,21,'#ffce52');label(score,-143,22,23);label('BEST '+best,-96,22,12,'#ffdb9e')}
  if((phase==='aim'&&slot!==null)||phase==='drop'){
   const x=current.m.position.x,y=H/2-current.m.position.y
   if(phase==='aim'){
    c.strokeStyle='#f5c776';c.lineWidth=3;c.beginPath();c.moveTo(x,rail-43);c.lineTo(x,y-(18));c.stroke()
    pill(x,rail-42,28,10,'#ffc04c')
    const p=target(x/S),color='#fff9bc'
    c.strokeStyle=color;c.lineWidth=2.4;c.setLineDash([3,6]);c.beginPath();c.moveTo(x,y+25);c.lineTo(p.x,p.y);c.stroke();c.setLineDash([])
    c.beginPath();c.arc(p.x,p.y,16+2*sin(t*6),0,tau);c.strokeStyle='#21383a99';c.lineWidth=6;c.stroke();c.strokeStyle=color;c.lineWidth=3;c.stroke()
    dot(p.x,p.y,11,'#193338a6');dot(p.x,p.y,4,color)
    for(const cat of cats()){let q=screen({x:-cat.x,y:cat.y});dot(q.x,q.y,6,'#ffb65f');for(let i=-1;i<=1;i++)dot(q.x+i*6,q.y-8+abs(i)*2,2.7,'#ffb65f')}
   }
   label(next==null?'LAST ONE':'NEXT  '+kinds[next].toUpperCase(),-122,44,11,'#ffe4ac')
  }
  particles=particles.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*330;p.life-=dt;if(p.life>0)dot(p.x,p.y,p.life*4,p.c);return p.life>0})
  if(!['fall','over','won'].includes(phase)){
   let y=base+26
   pill(0,y,158,16,'#371b2e');pill(0,y,144,7,'#ed6556');pill(0,y,112,7,'#ffc358');pill(0,y,73,7,'#65da96')
   dot(clamp(angle/.309,-1.25,1.25)*56,y,7,'#623242');dot(clamp(angle/.309,-1.25,1.25)*56,y,5,'#fff8e2')
   let s=t<msgEnd?msg:cats().length?'Cat jumps next!':count===0?'Tap to hang':count===1?'Try the other side':abs(B)>.65*limit?'Balance the tree!':''
   if(challenge&&count===0)s=themes[level.theme]+' · Tap to hang'
   if(!s&&challenge)s=themes[level.theme]
   if(s){pill(0,y+37,Math.max(168,s.length*9+35),38,'#382038ef');label(s,0,y+38,16)}
  }
  if(phase==='over'){
   c.fillStyle='#26142b75';c.fillRect(-W/2,0,W,H)
   const y=H*.48
   pill(0,y,312,288,'#9f2937',28);pill(0,y-5,302,275,'#fff2d7',24)
   label('TIMBER!',0,y-98,30,'#b42736');label(score+' hung',0,y-44,42,'#15473f');label(challenge?'GOAL  '+level.goal:'BEST  '+best,0,y-6,15,'#97513a')
   label(catLoss?'The cat denies it.':count>=10?'Santa was here.':'Perfectly crooked!',0,y+30,18,'#784236')
   pill(0,y+85,218,49,'#11735d');label(challenge?'Retry stage '+(stage+1):'Grow another tree',0,y+86,18)
  }
  if(phase==='won'){
   const y=H*.48
   pill(0,y,302,225,'#97273b',28);pill(0,y-4,294,215,'#fff2d7',24)
   label('★   ★   ★',0,y-75,24,'#d48b19')
   label(stage===4?'All 5 cleared!':'Stage '+(stage+1)+' clear!',0,y-33,29,'#125545')
   label(themes[level.theme]+' · '+score+' hung',0,y+6,16,'#913844')
   pill(0,y+59,210,47,'#11735d');label(stage===4?'Shuffle & replay':'Next stage',0,y+60,18)
  }
  if(['aim','over','won'].includes(phase)){
   pill(142,base+26,100,34,'#2b203bef');label(challenge?'Endless ↗':'Stages ↗',142,base+27,14)
  }
  dot(-28,30,20,'#301f35ef');label('♫',-28,30,23,'#ffde86')
  if(muted){c.strokeStyle='#ff776a';c.lineWidth=3;c.beginPath();c.moveTo(-40,42);c.lineTo(-16,18);c.stroke()}
 }
 let last=performance.now(),raf
 function loop(now){const dt=min(.035,(now-last)/1000);last=now;if(!api.paused&&!document.hidden)frame(dt);raf=requestAnimationFrame(loop)}
 reset();frame(0);raf=requestAnimationFrame(loop)
 api.dispose=()=>{music.pause();document.removeEventListener('visibilitychange',syncMusic);music.removeAttribute('src');music.load();cancelAnimationFrame(raf);ro.disconnect();hud.removeEventListener('pointerdown',tap);window.removeEventListener('keydown',key);for(const g of geo.values())g.dispose();for(const m of cache.values())m.dispose();renderer.dispose();bg.remove();renderer.domElement.remove();hud.remove()}
 return api
}

function paintRoom(c,W,H,b){
 function rect(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
 function grad(y,z,...colors){const g=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function line(x,y,u,v,color,w=2){c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffb64200');oval(x,y,r,r,g)}
 const floor=b-61
 rect(-W/2,0,W,H,'#422135')
 for(let x=-W/2;x<W/2;x+=39)rect(x,0,36,floor,grad(0,floor,'#4e2537','#9d4b32','#6b3032'),4)
 rect(-174,5,348,floor-21,'#381d34',40)
 rect(-164,16,328,floor-46,'#c67748',32)
 rect(-156,22,312,floor-60,grad(0,floor,'#12183f','#244d83','#80bbdb','#e1f4f2'),26)
 c.save();c.beginPath();c.roundRect(-156,22,312,floor-60,26);c.clip()
 glow(100,floor*.42,62,'#fff5c77a');oval(100,floor*.42,22,22,'#fff5ca')
 for(let i=0;i<140;i++){let x=sin(i*17.31)*160,y=40+(i*73)%(floor-90);oval(x,y,.6+i%3*.36,.6+i%3*.36,'#f5ffffba')}
 for(let i=-6;i<7;i++){
  let x=i*29,y=floor-82-24*cos(i*11)
  rect(x-17,y,34,90,'#365477');for(let j=-1;j<=1;j++)rect(x+j*9-2,y+7,4,7,'#ffdf87')
  c.fillStyle='#c3e4ed';c.beginPath();c.moveTo(x-23,y);c.lineTo(x,y-21);c.lineTo(x+23,y);c.fill()
 }
 for(let i of [-1,1])for(let j=0;j<3;j++){
  const x=i*(148-j*27),y=floor-196+j*21
  for(let n=0;n<5;n++){
   let r=13+n*5
   c.fillStyle=n%2?'#27486a':'#2d5975';c.beginPath();c.moveTo(x-r,y+41+n*23);c.lineTo(x,y+n*23);c.lineTo(x+r,y+41+n*23);c.fill()
   oval(x,y+38+n*23,r,5,'#c1e4f5')
  }
 }
 c.restore()
 for(let i of [-1,1]){rect(i*87-5,20,10,floor-54,'#542939');rect(i*87-5,20,3,floor-54,'#bb6946')}
 rect(-156,floor*.58,312,10,'#56293a');rect(-156,floor*.58,312,3,'#c27955')
 rect(-179,floor-42,358,15,'#d68455',6);rect(-W/2,floor,W,H-floor,grad(floor,H,'#824138','#c37747','#854336'))
 for(let i=-8;i<=8;i++)line(i*48,floor,i*83,H,'#5a2b313d',3)
 for(let y=floor+18;y<H;y+=38)line(-W/2,y,W/2,y,'#50283855')
 oval(0,b+15,199,57,'#572536');oval(0,b+10,196,54,'#a52643');oval(0,b+9,184,47,'#f1ab67');oval(0,b+9,181,45,'#bf3544')
 oval(0,b+4,117,20,'#55213b88')
 for(let i of [-1,1]){
  for(let j=0;j<3;j++){
   let x=i*(165+j*27),y=b-6-j*15,w=43+j*8,h=36+j*13
   let col=['#dc3743','#19766d','#a32642'][j]
   rect(x-w/2,y-h,w,h,col,5);rect(x-w/2-3,y-h-3,w+6,10,col,3);rect(x-4,y-h-3,8,h+3,'#ffc366')
   for(let k of [-1,1])oval(x+k*7,y-h-6,8,5,'#ffcb60')
  }
 }
 for(let i=-24;i<=24;i++){
  const x=i*10,y=10+33*(x/200)**2+5*cos(i*.47)
  oval(x,y-9,18,15,i%2?'#145448':'#0d413d')
  if(i%3===0){glow(x,y+6,23,'#ffb22abf');oval(x,y+6,3.6,5,'#fff3a2')}
  if(i%6===1||i%6===-1)oval(x,y-1,6,6,'#dd263a')
 }
}



