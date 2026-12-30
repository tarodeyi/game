import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=s=>document.querySelector(s),main=$('main'), PI=Math.PI, {sin,cos,abs,min,max,floor,round,random}=Math,cl=(v,a,b)=>min(b,max(a,v)),rnd=(a,b)=>a+(b-a)*random(),pick=a=>a[floor(random()*a.length)]
function layer(s){let c=$(s);c.width=800;c.height=1480;let ctx=c.getContext('2d');ctx.scale(2,2);return ctx}
const bg=layer('#sky'),ui=layer('#hud')
let g=ui
const K='#092345',W='#fff9eb',Y='#ffdc6d',R='#fa3342',M='#74ffdf',B='#1764a6',C=[Y,M,R,W,'#ff9cff']
function rect(x,y,w,h,r,f,stroke=0,color=K){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill();if(stroke){g.strokeStyle=color;g.lineWidth=stroke;g.stroke()}}
function circle(x,y,r,f){rect(x-r,y-r,2*r,2*r,r,f)}
function line(x,y,u,v,w,c){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
function label(s,x,y,z,f=W,b=0,edge=K){g.font='900 '+z+'px "Arial Black",Arial,"Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(b){g.strokeStyle=edge;g.lineWidth=b;g.strokeText(s,x,y)}g.fillStyle=f;g.fillText(s,x,y);if(z>20){g.lineWidth=z*.032;g.strokeStyle=f;g.strokeText(s,x,y)}}
function local(x,y,rot,fn){g.save();g.translate(x,y);g.rotate(rot);fn();g.restore()}
function star(x,y,r,c){local(x,y,0,()=>{g.beginPath();for(let i=0;i<8;i++){let a=PI*i/4,d=i%2?r*.26:r;g.lineTo(d*cos(a),d*sin(a))}g.fillStyle=c;g.fill()})}
function shadow(x,y,w){g.fillStyle='#07305765';g.beginPath();g.ellipse(x,y,w,w*.17,0,0,7);g.fill()}
let renderer
try{renderer=new T.WebGLRenderer({canvas:$('#stage'),alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){$('#err').textContent='请在支持 WebGL 2 的浏览器中开启硬件加速后重试';throw e}
renderer.setSize(600,1110,false)
const world=new T.Scene(),cam=new T.OrthographicCamera(0,400,0,-740,1,1700)
cam.position.z=900
world.add(new T.HemisphereLight(0xfff6ff,0xd6bbff,1.75))
for(let [x,y,z,c,i] of [[-4,7,5,0xffefd6,2.25],[3,3,-4,0xffabec,3.4],[5,1,3,0xb5eeff,1]]){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);world.add(l)}
const mats={},geo={}
function mesh(p,shape,c,x=0,y=0,z=0){let m=new T.Mesh(shape,mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.36,metalness:.045}));p.add(m);m.position.set(x,y,z);return m}
function group(p=world){let a=new T.Group;p.add(a);return a}
function ball(p,c,x,y,z,a,b=a,d=a){let m=mesh(p,geo.s??=new T.SphereGeometry(1,24,16),c,x,y,z);m.scale.set(a,b,d);return m}
function box(p,c,x,y,z,w,h,d,r=4){let id=[w,h,d,r].join();return mesh(p,geo[id]??=new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)}
function cyl(p,c,x,y,z,a,b,h){let id='c'+[a,b,h];return mesh(p,geo[id]??=new T.CylinderGeometry(a,b,h,40),c,x,y,z)}
function ring(p,c,x,y,z,r,w){let id='o'+[r,w];return mesh(p,geo[id]??=new T.TorusGeometry(r,w,16,56),c,x,y,z)}
function show(m,x,y,s=1,rz=0,ry=0,rx=0,z=0){m.visible=true;m.position.set(x,-y,z);m.scale.setScalar(s);m.rotation.set(rx,ry,rz,'ZXY');return m}
const dark='#201631',yellow='#ffae07',red='#fc244a',aqua='#13e6c5',purple='#6531d6',white='#fff5e6'
const six=group(),arms=[],legs=[],brows=[],eyes=[]
ring(six,yellow,0,-21,0,44,21)
let curve=new T.CatmullRomCurve3([[-44,-21],[-43,17],[-30,49],[-4,68],[24,74]].map(([x,y])=>new T.Vector3(x,y,0)))
mesh(six,new T.TubeGeometry(curve,32,21,20,false),yellow);ball(six,yellow,24,74,0,21)
for(let i of [-1,1]){
 let arm=group(six);arms.push(arm);arm.position.set(i*51,-16,-3)
 ball(arm,yellow,i*19,0,0,26,8,8);box(arm,red,i*34,0,1,10,24,23)
 ball(arm,white,i*50,0,2,19,20,16);ball(arm,white,i*42,12,9,9)
 let leg=group(six);legs.push(leg);leg.position.set(i*23,-69,0)
 ball(leg,dark,0,-15,0,7,22,7);box(leg,red,i*6,-31,6,43,23,38,10);box(leg,white,i*6,-40,6,46,9,39);box(leg,white,i*10,-24,24,15,4,3);box(leg,white,i*3,-30,25,14,3,3);box(leg,white,-i*4,-25,25,4,11,3)
 ball(six,white,i*19,17,22,19,22,10);eyes.push(ball(six,dark,i*19-2,15,31,8,12,4));ball(six,white,i*19,19,35,3)
 brows.push(box(six,dark,i*21,36,34,39,10,9,5))
 ball(six,'#ff6334',i*40,-2,18,10,5,3)
}
let mouth=ball(six,dark,1,-6,23,17,10,4);ball(six,red,2,-10,27,10,4,2);box(six,white,-6,0,28,12,7,4,2)
function makeHat(p){let m=group(p);cyl(m,red,0,29,0,1,28,60);for(let i=0;i<9;i++){let a=i*2.4,b=10+i*4;ball(m,Y,cos(a)*(28-b*.43),b,sin(a)*(28-b*.43),3)}ball(m,white,0,61,0,9);ring(m,white,0,0,0,27,4).rotation.x=PI/2;return m}
let hat=makeHat(six);hat.position.set(-9,76,0);hat.rotation.z=.43
const scarf=group(six)
scarf.position.set(-40,12,-10)
const braid=new T.CatmullRomCurve3([[0,0],[-24,19],[-54,8],[-85,14]].map(([x,y])=>new T.Vector3(x,y,-10)))
mesh(scarf,new T.TubeGeometry(braid,24,10,10,false),red)
for(let i=-2;i<=2;i++)ball(scarf,red,-89,15+i*4,-10,9,1.8,3)
function actor(x,y,s,rot=0,worry=false,turn=0){
 show(six,x,y,s,rot,turn,.09,30)
 for(let j=0;j<2;j++){let i=2*j-1;arms[j].rotation.z=i*((worry?1:.1)+.46*sin(clock*8+i));legs[j].rotation.z=i*.28+.42*cos(clock*8);brows[j].rotation.z=i*(worry?-.49:.36);eyes[j].scale.y=clock%3<.1?2:11}
 scarf.rotation.z=.13*sin(clock*7);mouth.scale.y=worry?15:9
}
const cannon=group()
cyl(cannon,'#104eb3',0,30,0,53,38,127);cyl(cannon,'#ffab23',0,88,0,63,63,27);cyl(cannon,dark,0,102,0,53,53,3);cyl(cannon,Y,0,67,0,54,54,9);cyl(cannon,Y,0,11,0,46,46,9)
for(let i=0;i<16;i++){let a=i*PI/8;ball(cannon,'#ffcc41',63*cos(a),88,63*sin(a),3)}
const badge=new T.Shape()
for(let i=0;i<10;i++){let a=PI*.5+i*PI/5,r=i%2?10:20;badge[i?'lineTo':'moveTo'](r*cos(a),r*sin(a))}
badge.closePath()
mesh(cannon,new T.ExtrudeGeometry(badge,{depth:3,bevelSegments:2,bevelSize:1,bevelThickness:1}),Y,0,38,48)
for(let i of [-1,1]){ball(cannon,'#8b3421',i*38,-22,42,23,23,6);ball(cannon,Y,i*38,-22,49,9,9,4)}
ball(cannon,red,0,-12,0,48);for(let i of [-1,1]){ball(cannon,dark,i*38,-22,22,27);ball(cannon,Y,i*38,-22,43,15)}
const pet=group()
ball(pet,'#a3562d',0,-42,0,66,59,45);box(pet,'#d48643',0,0,0,137,103,94,39);ball(pet,'#864223',0,-18,47,37,26,14);ball(pet,dark,0,-8,61,13,8,6)
for(let i of [-1,1]){ball(pet,'#7c4226',i*46,47,0,15);box(pet,dark,i*40,8,46,22,5,6);ball(pet,'#ff845c',i*46,-5,43,10,6,3);ball(pet,'#8a4328',i*33,-87,22,21,15,20)}
cyl(pet,'#00a8ab',0,-48,0,64,63,19)
box(pet,'#13c4ba',25,-65,47,22,49,12,6).rotation.z=.26
box(pet,white,0,-36,57,13,10,7,3)
const cap=makeHat(world),bottle=group()
cyl(bottle,'#007869',0,0,0,39,39,135);cyl(bottle,'#007869',0,84,0,17,39,37);cyl(bottle,Y,0,121,0,17,17,42);cyl(bottle,'#ffdb85',0,144,0,22,22,12);cyl(bottle,white,0,0,0,40,40,76);ball(bottle,red,0,0,39,24,28,4)
const cork=group();cyl(cork,'#ad6832',0,0,0,16,15,22);cyl(cork,'#dfa25a',0,13,0,24,24,16)
const bag=group();ball(bag,red,0,0,0,55,41,32);cyl(bag,Y,0,26,0,54,43,16);ball(bag,Y,0,0,31,19,20,4)
function prop(type){
 let p=group()
 if(type==0){box(p,red,0,0,0,49,65,12,7);box(p,'#ff7540',0,17,7,48,29,4);ball(p,Y,0,4,10,11,11,2)}
 if(type==1){ball(p,dark,0,0,0,30);cyl(p,dark,0,29,0,10,10,12);box(p,'#f9923a',4,41,0,5,20,6).rotation.z=-.5;ball(p,Y,10,49,0,7);for(let i of [-1,1])box(p,red,0,0,30,32,7,4).rotation.z=i*.8}
 if(type==2){cyl(p,red,0,0,0,18,18,66);cyl(p,Y,0,46,0,0,26,32);for(let i of [-1,1])cyl(p,white,0,i*18,0,19,19,9);cyl(p,aqua,0,-46,0,12,20,25)}
 if(type==3){box(p,purple,0,0,0,98,73,10);box(p,dark,0,0,6,88,62,5);box(p,white,0,-38,14,104,8,55);box(p,purple,0,-32,13,72,5,32)}
 if(type==4){box(p,red,0,0,0,60,60,52,7);box(p,'#ff4a3e',0,19,0,64,14,55);for(let i of [-1,1])ring(p,Y,i*10,35,0,8,3).scale.set(1.35,.75,1);box(p,Y,0,0,0,12,62,54);box(p,Y,0,0,0,62,12,54)}
 return p
}
const pool=Array.from({length:5},(_,i)=>Array.from({length:6},()=>prop(i))),used=[]
function item(k,...params){let p=pool[k][used[k]++];if(p)show(p,...params)}
function resetStage(){for(let m of world.children)if(m.isGroup)m.visible=false;used.fill(0,0);for(let i=0;i<5;i++)used[i]=0}
function tone(f=440,to=700,d=.12,type='sine',amp=.07){if(!sound||!ac)return;let a=ac.createOscillator(),v=ac.createGain();a.type=type;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(to,ac.currentTime+d);v.gain.setValueAtTime(amp,ac.currentTime);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);a.connect(v);v.connect(ac.destination);a.start();a.stop(ac.currentTime+d)}
let music,bus,fxbus,tracks={},previous=-1
function mix(){
 if(!bus)return
 let v=sound&&!paused&&!document.hidden?1:0
 bus.gain.setTargetAtTime(v*(phase==='wall'?.09:phase==='fly'&&age>=30?.13:.36),ac.currentTime,.08)
 fxbus.gain.setTargetAtTime(v,ac.currentTime,.015)
}
function decode(k){return tracks[k]??=ac.decodeAudioData(Uint8Array.from(atob(ASSETS[k].split(',')[1]),c=>c.charCodeAt(0)).buffer)}
function cue(k,gain=1){
 if(!ac||!sound||paused)return
 decode(k).then(buffer=>{let src=ac.createBufferSource(),v=ac.createGain();src.buffer=buffer;v.gain.value=gain;src.connect(v);v.connect(fxbus);src.start()})
}
function unlock(){
 if(!window.AudioContext)return
 if(!ac){ac=new AudioContext();bus=ac.createGain();fxbus=ac.createGain();bus.connect(ac.destination);fxbus.connect(ac.destination);mix();for(let k of Object.keys(ASSETS))if(!k.startsWith('track'))decode(k)}
 ac.resume()
 if(previous!==zone){previous=zone;music?.stop();music=null;let n=zone;decode('track'+zone).then(b=>{if(zone!==n||music)return;music=ac.createBufferSource();music.buffer=b;music.loop=true;music.loopStart=.025;music.loopEnd=min(24.024,b.duration);music.connect(bus);music.start(0,.025)})}
}
function mute(){sound=!sound;mix();try{localStorage.winterSound=String(sound)}catch{}}
try{sound=localStorage.winterSound!=='false'}catch{}
document.addEventListener('visibilitychange',mix)
const snow=group()
ball(snow,white,0,-21,0,43);ball(snow,white,0,34,0,35)
cyl(snow,red,0,5,0,34,37,14);cyl(snow,white,0,65,0,36,36,11);ball(snow,red,0,73,0,32,24,32);ball(snow,white,19,95,1,10);box(snow,red,17,-11,34,12,42,6).rotation.z=.21
for(let i of [-1,1]){ball(snow,dark,i*14,38,32,5);ball(snow,'#ff967e',i*21,29,26,6,4,4);ball(snow,red,i*39,-12,8,13)}
cyl(snow,'#ff752c',0,27,40,1,7,26).rotation.x=1.3
for(let i of [-1,1])ball(snow,dark,0,-24+13*i,43,5)
const names=['跨年广场','极光雪山','魔法城堡','东方灯会','热带海岛','梦幻乐园'],gifts=['烟花加速','雪地弹跳','魔法护盾','金币翻倍','海浪托举','冲刺快充'],targets=['气球','冰晶','魔法宝石','灯笼','椰子','糖果'],rates=[1,.93,.97,1.03,1.06,1.1],pal=[['#0b134c','#7049b9','#ff9188'],['#022749','#1388a7','#c0fffd'],['#21134e','#a861bc','#fcb9b3'],['#330d38','#ad2541','#ffa548'],['#2059af','#fc87a2','#ffda7c'],['#210c6d','#bd308b','#ffb081']]
let zone=0,phase='ready',clock=0,age=0,ac,sound=true,paused=false,held=false,charge=0,y=364,vy=0,scroll=0,dist=0,score=0,combo=0,broken=0,coins=0,boost=0,cool=0,shake=0,spawn=0,things=[],bits=[],route=[],choices=[],ability=new Set(),book=[],best=0,msg='',notice=0,spin=0,shield=false,gate=0,homeSeed=0,lastTap=-1,swipeY=0,smash=0
try{book=JSON.parse(localStorage.flyStamps||'[]');best=+localStorage.flyBest||0}catch{}
const decor=[],prizes=[]
for(let j=0;j<6;j++){
 let p=group();decor.push(p)
 if(j===0)for(let i=-2;i<=2;i++){
 let h=95+((i+4)*47)%104
 box(p,'#283474',i*48,h/2,0,44,h,45)
 for(let u=0;u<4;u++)box(p,u%2?Y:M,i*48,h-14-u*17,24,29,5,3)
 }
 if(j===1)for(let i=-1;i<=1;i++)for(let k=0;k<3;k++){let h=i?42:57;cyl(p,'#146575',i*73,h+k*h,0,2,h-k*7,99);cyl(p,white,i*73,h+13+k*h,0,1,h-k*7-6,86)}
 if(j===2||j===3)for(let i=-1;i<=1;i++){
 let h=i?92:156
 cyl(p,j===2?'#b899e6':'#b02422',i*68,h/2,0,30,33,h)
 box(p,Y,i*68,h-27,31,10,22,5)
 for(let k=0;k<(j==2?1:2);k++){cyl(p,j==2?purple:'#185060',i*68,h+26-k*46,0,1,j==2?40:58,j==2?85:49);ball(p,Y,i*68,h+(j==2?71:51)-k*46,0,6)}
 }
 if(j===4)for(let i of [-1,1]){let a=group(p);a.position.x=i*38;a.rotation.z=i*.24;cyl(a,'#87402c',0,65,0,7,14,141);for(let k=-2;k<=2;k++)ball(a,'#00aa73',k*23,146-9*k*k,0,38,12,18).rotation.z=-k*.51;ball(a,'#94451f',0,128,12,16)}
 if(j===5){ring(p,Y,0,0,0,90,5);for(let k=0;k<10;k++){let a=k*PI/5;box(p,C[k%5],90*cos(a),90*sin(a),5,23,24,20);box(p,white,44*cos(a),44*sin(a),0,91,3,3).rotation.z=a}ball(p,red,0,0,4,18)}
 prizes[j]=Array.from({length:5},()=>{
 let m=group()
 if(j==0){ball(m,red,0,0,0,27,33,27);ball(m,white,-9,14,23,5,9,3);box(m,Y,0,-41,0,3,22,3)}
 if(j==1||j==2){mesh(m,new T.OctahedronGeometry(34),j==1?'#52dfff':'#ed50ff');if(j==2)ring(m,Y,0,0,0,32,3).rotation.x=1.1}
 if(j==3){ball(m,red,0,0,0,29,31,29);for(let i of [-1,1])cyl(m,Y,0,i*29,0,15,15,8);cyl(m,Y,0,-42,0,3,6,18)}
 if(j==4){ball(m,'#984626',0,0,0,29);cyl(m,white,0,21,0,23,19,7);box(m,R,5,31,0,4,31,4).rotation.z=-.4;ball(m,'#21cd66',-15,25,4,17,7,7)}
 if(j==5){ball(m,'#f64593',0,0,0,24);for(let i of [-1,1])cyl(m,Y,i*28,0,0,16,4,17).rotation.z=i*1.57;ring(m,white,0,0,0,15,4).rotation.y=.95}
 return m})
}
function say(s){msg=s;notice=1.08}
function pop(x,v,n=24){
 for(let i=0;i<n;i++)bits.push({x,y:v,u:rnd(-215,185),v:rnd(-301,82),a:rnd(.32,.88),f:pick([...C,pal[zone][2]])})
 shake=5;tone(480,100,.18,'triangle',.15)
}
let deck=[],hp=4,gates=0,stars=0,lastCount=11,wave=0,hitTime=0,level=0,walls=[],fire=[],party=0,won=false
function nextTheme(){
 if(!deck.length){deck=[0,1,2,3,4,5];for(let i=5;i;i--){let j=floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}if(deck.at(-1)===zone)deck.reverse()}
 zone=deck.pop()
}
nextTheme()
function reset(){nextTheme();phase='ready';paused=held=false;age=charge=0;things=[];bits=[];fire=[];walls=[];route=[];notice=0;unlock();mix()}
function launch(){power=0;pulse=-20;party=0;
 dist=combo=coins=broken=scroll=cool=spin=smash=stars=gates=wave=hitTime=party=0;ability=new Set([zone]);shield=zone==2;boost=charge>.8?1.9:.45
 score=floor(charge*500);hp=4;lastCount=11;phase='fly';age=0;spawn=.18;things=[];walls=[];held=false;vy=0;y=352;won=false;mix();say('穿过'+sites[zone]+'，为终点蓄力');pop(100,394,48)
}
function damage(){
 if(age<hitTime||boost>0||smash>0)return
 hitTime=age+1.2
 if(shield){shield=false;say('护盾抵挡！');return}
 hp--;combo=0;vy=-139;shake=10;tone(150,39,.3);say('失去一颗心')
 if(hp<=0)finish()
}
function dash(){if(phase!='fly'||cool>0)return;boost=1.05;cool=ability.has(5)?2.8:4.2;pop(82,y);tone(180,1190,.36);say('无敌冲刺！')}
function finish(){
 phase='end';age=0;held=false;if(won)pop(190,341,108);best=max(best,total());try{localStorage.flyBest=best}catch{}mix()
}
function total(){return floor(dist)+score}
function collide(m){
 m.dead=true;pop(m.x,m.y)
 if(m.k=='bomb'&&boost<=0&&smash<=0){
 damage();return}
 if(m.k=='coin'){coins++;score+=ability.has(3)?100:50;tone(880,1590);return}
 if(m.k=='main')stars++;broken++;combo++;if(combo%6===0){hp=min(4,hp+1);cool=0}if(ability.has(0)&&combo%4==0)boost=1;score+=90+10*min(10,combo);spin=1
 if(m.k=='gift'){score+=160;say('砸碎烦恼 +160');return}
 if(zone==0){boost=1.2;say('烟花喷射！')}
 if(zone==1){vy=-350;say('冰晶反弹！')}
 if(zone==2){shield=true;say('护盾已开启')}
 if(zone==3){score+=250;say('红包雨 +250');for(let j=0;j<4;j++)things.push({x:225+j*40,y:cl(y+rnd(-42,42),144,545),k:'coin'})}
 if(zone==4){vy=-240;cool=0;say('椰子补给 · 冲刺就绪')}
 if(zone==5){cool=0;boost=.86;say('糖果弹射！')}
}
function step(dt){
 clock+=dt;age+=dt;notice-=dt;shake*=Math.exp(-13*dt)
 for(let p of bits){p.a-=dt;p.x+=p.u*dt;p.y+=p.v*dt;p.v+=540*dt}bits=bits.filter(p=>p.a>0)
 if(phase=='ready'){if(held)charge=1-Math.abs(1-(age*1.16)%2);return}
 if(phase=='wall'){celebrate(dt);return}
 if(phase!='fly')return
 if(age>=37&&age<40){
 if(age-dt<37){things=[];walls=[];power=min(.65,gates*.09+stars*.014);tone(110,660,1.8,'triangle',.09)}
 let old=power;power=min(1,power+dt*(held?.65:.03));if(old<1&&power===1)tone(780,1540,.24)
 if(age>=39.56&&age-dt<39.56)tone(120,940,.44,'sawtooth',.055)
 y=363;vy=0
 }
 boost-=dt;cool-=dt;spin=max(0,spin-dt*2);smash-=dt
 let speed=(166+age*2.65)*(boost>0?1.4:1)
 scroll+=speed*dt;dist+=speed*dt*.56
 if(ability.has(4)&&y>500&&vy>0)vy=-225;vy=cl(vy+dt*(held?-840:635),-315,smash>0?730:305);y+=vy*dt
 if(y<182){y=182;vy=10}
 if(y>549){y=549;vy=ability.has(1)?-395:ability.has(4)?-345:-214;if(smash>0){pop(115,y);score+=80;smash=0}}
 if(age>=30&&age<40&&Math.ceil(40-age)<lastCount){lastCount=Math.ceil(40-age);mix();cue('n'+lastCount);tone(580,920,.09)}
 if(age>=37&&age<40)return; if(age>=40){score+=floor(1500*power);tone(210,24,.65,"sawtooth",.11);
  won=true;phase='wall';held=false;age=0;score+=2027;things=[];walls=[];fire=[];pop(288,363,110);shake=16
  level=min(2,floor((coins+stars*2+gates*3)/16));cue('cheer'+level);mix()
  if(!book.includes(zone))book.push(zone);try{localStorage.flyStamps=JSON.stringify(book)}catch{}return
 }
 if(age>spawn&&age<36){
  let lane=floor(random()*3),v=202+lane*151
  if(wave%4===3){
   let gap=age<15?112:age<28?93:78
   walls.push({x:466,y:cl(v,255,455),base:cl(v,255,455),gap});spawn=age+1.38
  }else{
   things.push({x:452,y:v,k:random()<.24?'gift':'main'})
   let risk=age<6?.25:age<20?.61:.85
   things.push({x:455,y:202+((lane+1)%3)*151,k:random()<risk?'bomb':'coin'})
   if(age>15)things.push({x:490,y:202+((lane+2)%3)*151,k:'coin'})
   spawn=age+(wave%4===2?1.24:1.09-age*.009)
  }
  wave++
 }
 for(let m of walls){
  m.y=m.base+[0,30,0,16,43,55][zone]*sin(clock*2.5);m.x-=speed*dt
  if(!m.done&&m.x<=118){m.done=true
   if(abs(m.y-y)<m.gap){gates++;score+=400;combo++;tone(480,1440);activate(m);if(gates%3==0)hp=min(4,hp+1)}
   else if(boost>0||smash>0){score+=120;pop(111,y);say('破墙 +120')}
   else damage()
  }
 }
 walls=walls.filter(m=>m.x>-50)
 for(let m of things){
  m.x-=speed*dt
  if(m.k=='bomb'&&zone==5)m.y+=sin(m.x*.026)*dt*155
  if(Math.hypot(m.x-111,m.y-y)<(m.k=='bomb'?43:64)&&phase=='fly')collide(m)
 }
 things=things.filter(m=>m.x>-52&&!m.dead)
}
function celebrate(dt){
 if(age>=party){
  let x=pick([60,130,270,340])+rnd(-28,28),v=pick([118,165,485,595])+rnd(-32,32),c=pick([Y,R,M,W,'#ff83eb','#89d7ff']),n=64+level*28
  for(let i=0;i<n;i++){let d=i*PI*2/n,r=rnd(95,265)*(i%3?.85:1.25);fire.push({x,y:v,u:cos(d)*r,v:sin(d)*r,c,t:1.45})}
  tone(115,31,.39,'triangle',.29);if(ac&&sound){let b=ac.createBuffer(1,Math.floor(ac.sampleRate*.58),ac.sampleRate),a=b.getChannelData(0);for(let j=0;j<a.length;j++)a[j]=(Math.random()-.5)*Math.exp(-j/a.length*4)*.21;let src=ac.createBufferSource();src.buffer=b;src.connect(fxbus);src.start()}party=age+rnd(.21,.41)-level*.035
 }
 for(let p of fire){p.t-=dt;p.x+=p.u*dt;p.y+=p.v*dt;p.u*=Math.exp(-dt*1.35);p.v=p.v*Math.exp(-dt*1.35)+63*dt}
 fire=fire.filter(p=>p.t>0)
 if(age>5.1)finish()
}
function pointer(e){let b=main.getBoundingClientRect();return [(e.clientX-b.left)*400/b.width,(e.clientY-b.top)*740/b.height]}
function press(x,v){
 unlock()
 if(x>341&&v<68){mute();return}
 if(paused){if(v>414&&v<505)reset();else paused=false;mix();return}
 if(phase=='fly'&&x>284&&v<68){pause();return}
 if(phase=='end'){if(age>.42)reset();return}
 
 if(phase=='ready'){if(v<97){reset();return}held=true;age=0;charge=0;return}
 if(phase=='fly'){if(age<37&&x>249&&v>600){dash();return}held=true;swipeY=v}
}
function release(){if(held&&phase=='ready')launch();held=false}
function pause(){if(phase!='fly')return;paused=!paused;held=false;mix()}
main.onpointerdown=e=>{main.setPointerCapture(e.pointerId);press(...pointer(e))}
main.onpointermove=e=>{if(age<37&&phase=='fly'&&held&&pointer(e)[1]-swipeY>65){vy=720;smash=.45;held=false}}
main.onpointercancel=()=>held=false
main.onpointerup=release
window.onkeydown=e=>{
 if(e.repeat)return
 let k=e.code;unlock()
 if(k=='KeyR')reset()
 else if(k=='Escape'||k=='KeyP')pause()
 else if(k=='KeyM')mute()
 
 else if(k=='Space'||k=='ArrowUp'||k=='Enter')press(150,330)
 else if(phase=='fly'&&!paused){if(age>=37&&k=='KeyD')held=true;else if(k=='ArrowDown'){vy=720;smash=.45}else if(k=='KeyD')dash()}
}
window.onkeyup=e=>{if(e.code=='KeyD'&&age>=37)held=false;if(['Space','ArrowUp','Enter'].includes(e.code))release()}
window.onblur=()=>{held=false;if(!paused)pause()}

function sky(){
 g=bg;let [a,b,c]=pal[zone],f=g.createLinearGradient(0,0,0,740);f.addColorStop(0,a);f.addColorStop(.56,b);f.addColorStop(.82,c);f.addColorStop(1,a);rect(0,0,400,740,0,f)
 for(let i=0;i<69;i++){let x=(i*137+420-scroll*.07%420)%420,v=i*i*29%498;circle(x,v,1+.74*sin(i+clock*2),'#ffffffbb')}
 circle(302,211,55,c+'37');circle(302,211,43,'#fff3c8')
 if(zone==1)for(let j=0;j<80;j++)line(j*5,194+45*sin(j*.11+clock),j*5,330+41*sin(j*.12+clock),6,'#47ffb22f')
 for(let i=0;i<4;i++){
 let t=(clock*.46+i*.23)%1,x=[47,340,100,300][i],v=[189,325,403,127][i]
 g.globalAlpha=(1-t)*(phase=='fly'?.5:1)
 for(let j=0;j<25;j++){let d=j*PI*2/25,r=(j%2?104:75)*Math.sqrt(t);line(x+.75*r*cos(d),v+.75*r*sin(d)+24*t*t,x+r*cos(d),v+r*sin(d)+24*t*t,2,C[i])}
 g.globalAlpha=1}
 for(let j=0;j<2;j++)for(let i=-1;i<13;i++){
 let s=scroll*(.13+j*.12),x=i*44-s%44,h=55+abs((i+floor(s/44))*71%115)+55*(1-j),f=j?'#182751':'#384578'
 if(zone==1||zone==4){circle(x,600,h*.86,j?b:a);continue}if(zone==2||zone==3||zone==5){circle(x,595,h*.62,j?'#302157':'#613370');continue}
 rect(x,603-h,43,h,4,f);for(let k=0;k<5;k++)rect(x+7+k%2*13,616-h+k*8,8,4,1,k%2?c:'#9581bd')}
 rect(0,576,400,164,0,zone==1?'#d8f2ff':zone==4?'#099db2':a)
 for(let j=0;j<34;j++){let x=(j*17+578-scroll%578)%578;circle(x,585,3,j%2?Y:W)}
 let u=phase=="ready"?290:260+60*sin(scroll*.004)
 if(phase==='fly'){
 let c=hue[zone],a=clock-pulse
 for(let i=0;i<gates;i++){let x=26+i*48;line(x,576,x,487,3,c);star(x,487+8*sin(clock+i),10,Y)}
 if(a<1.6){g.globalAlpha=1-a/1.6;for(let i=0;i<22;i++){let b=i*2.4;line(u,478,u+240*cos(b)*a,478+240*sin(b)*a,4,c)}g.globalAlpha=1}
 }
 show(decor[zone],u,zone==5?483:575,.91,zone==5?clock*.29:0,zone==5?0:.17,.06,-240)
 if(zone==5){line(u,485,u-40,580,9,Y);line(u,485,u+40,580,9,Y)}
 if(zone==3)for(let x of [19,381]){line(x,0,x,110,2,Y);rect(x-15,95,30,42,11,R,2,Y);line(x,137,x,155,3,Y)}
 if(zone==4)for(let j=0;j<12;j++)circle(j*40,580+6*sin(j+clock*4),24,'#4bd9e6')
 g=ui
}
function panel(x,v,w,h){rect(x,v,w,h,22,'#091135ed',2,'#fff3be91')}
function btn(s,v){rect(56,v-29,288,65,32,'#da4c37',3,K);rect(56,v-32,288,58,30,Y,3,W);label(s,200,v-1,23,'#772812')}
function draw(){
 resetStage();sky();g.clearRect(0,0,400,740)
 if(phase=='ready'){
 panel(78,11,244,48);label(names[zone]+'   ↻ 换主题',200,35,17,Y)
 local(200,166,-.09,()=>{label('飞越',0,-60,60,W,10);label('2026',0,24,106,R,14);label('2026',0,17,106,Y,7)})
 label('穿过'+sites[zone]+' · 蓄力撞破 2027',200,267,15,W,4);label('坚持 40 秒   /   '+targets[zone]+' · '+gifts[zone],200,302,14,M,3)
 show(cannon,139,495,1.18,-.76,0,.27);actor(217,399+sin(clock*4)*7,.75,-.3,true,.14)
 show(pet,327,530,.56,0,-.35);show(snow,40,510,.52)
 rect(49,575,302,20,10,K,2,W);rect(290,575,60,20,9,M);rect(51,578,298*charge,14,7,Y);rect(46+charge*298,569,8,32,4,W)
 btn(held?'绿区松手！':'按住蓄力 · 松开发射',649)
 label('按住上升   /   松开下落   /   下滑重砸',200,708,15,W,3)
 }else if(phase=='fly'){
 if(age>=37){finale()}else{
 let n=0
 for(let m of walls){
  if(m.done)continue
  portal(m)
 }
 for(let m of things){
 if(m.k=='main'){itemGlow(m);show(prizes[zone][n++],m.x,m.y,1,.13*sin(clock*4),sin(clock*3)*.23,.12);if(zone==3)label('福',m.x,m.y,21,Y,3)}
 else if(m.k=='coin'){circle(m.x,m.y,20,Y);label('¥',m.x,m.y,24,K)}
 else{item(m.k=='gift'?4:1,m.x,m.y,.94,.16*sin(clock*4),.19,.13);if(m.k=='gift')label('烦恼',m.x,m.y,16,W,4)}
 }
 for(let i=0;i<12;i++)circle(89-i*9,y+sin(clock*21+i)*5,15-i,boost>0?C[i%5]:'#ffba6ab0')
 actor(111,y,.41,-vy*.0014-spin*6.28,true,.27)
 if(shield||boost>0){g.strokeStyle=shield?M:Y;g.lineWidth=3;g.beginPath();g.arc(111,y,58,0,7);g.stroke()}
 panel(11,12,378,55);label(names[zone],90,40,17,Y);label(total()+' 分',222,40,19);label('Ⅱ',315,41,18)
 rect(18,76,364,6,3,K);rect(18,76,364*age/40,6,3,M)
 label('♥'.repeat(hp)+'♡'.repeat(4-hp),78,111,22,'#ff6880',3)
 label('环 '+gates+'    ◆ '+stars+'    金币 '+coins,270,111,15,W,4)
 if(age>=30)label(Math.ceil(40-age),202,188,49,Y,6)
 if(notice>0)label(msg,200,584,17,Y,4)
 rect(26,598,348,6,3,K);rect(26,598,348*min(1,(coins+stars*2+gates*3)/32),6,3,Y);circle(200,601,4,W);panel(10,611,380,109);label(age%8<4?'按住飞高 · 松手下降':'欢呼值  '+(coins+stars*2+gates*3)+' / 32',127,644,17);label(combo?'连撞 ×'+combo+' · 每 6 次回血':'下滑重砸  /  ↓',127,678,15,M)
 rect(244,627,130,75,20,cool>0?'#3f5273':Y);label(cool>0?cool.toFixed(1)+' s':'冲刺 D',309,666,21,cool>0?W:K)
 }}else if(phase=='wall'){
 rect(0,0,400,740,0,'#080621a0')
 if(age<1){g.save();g.globalAlpha=1-age;locks(295,age+.001);for(let i=0;i<34;i++)local(285+age*420*cos(i*2.4),362+age*490*sin(i*2.4)+age*age*210,i+age*10,()=>rect(-9,-16,18,32,7,'#00000000',5,i%2?Y:W));actor(280+age*460,363,.57);g.restore();if(age<.16)rect(0,0,400,740,0,'#ffffffaa')}
 g.save();g.globalCompositeOperation='lighter'
 for(let p of fire){g.globalAlpha=min(1,p.t*1.6);line(p.x,p.y,p.x-p.u*.087,p.y-p.v*.087,2,p.c);circle(p.x,p.y,1.55,W)}
 g.restore()
 local(200,321,-.064,()=>{label('HAPPY',0,-65,65,Y,9);label('NEW YEAR',0,3,54,W,9);label('2027',0,94,97,Y,10)})
 label(['伙伴为你鼓掌','全场一起欢呼','万人跨年狂欢'][level],200,539,23,W,6)
 }
 else{
 label(won?'新 年 快 乐':'差一点，继续飞！',200,98,39,Y,7);label(total().toLocaleString()+' 分',200,167,44,W,6)
 actor(200,269,.5,.13*sin(clock*3),false);show(pet,93,283,.52);show(snow,312,282,.61)
 panel(21,349,358,233);label('光环 '+gates+'   ·   '+targets[zone]+' '+stars+'   ·   金币 '+coins,200,385,16)
 label('欢呼值 '+(coins+stars*2+gates*3)+'   ·   护照 '+book.length+' / 6',200,428,17,Y)
 names.forEach((s,j)=>{let x=91+j%3*109,v=477+floor(j/3)*55;rect(x-50,v-20,100,40,15,j===zone?Y:book.includes(j)?M:'#28406a');label(s,x,v,15,j===zone||book.includes(j)?K:W)})
 btn('下一场 · 换主题',640);label('最佳 '+best+' 分   ·   R 重开',200,699,16,W,4)
 }
 label(sound?'♫':'×',364,39,23,W,4)
 for(let p of bits){g.globalAlpha=min(1,p.a*3);local(p.x,p.y,p.a*9,()=>rect(-4,-7,8,14,2,p.f))}g.globalAlpha=1
 cam.position.x=shake*sin(clock*80);renderer.render(world,cam)
 if(paused){rect(0,0,400,740,0,'#07112aee');label('已暂停',200,225,31);btn('继续飞行',336);label('重新开始',200,450,22)}
}
function itemGlow(m){g=bg;circle(m.x,m.y,40,'#ffdf6b35');g=ui}
let last=0
function frame(t){let d=min(.25,(t-last)/1000);while(!paused&&d>0){step(min(.025,d));d-=.025}last=t;draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)




const sites=['广场灯阵','极光风道','星光城门','祈福灯阵','浪尖跳台','摩天轮']
const hue=['#ff56ac','#62fbff','#cf91ff','#ffad36','#48ffd4','#ff79e5']
let power=0,pulse=0
function activate(m){
 pulse=clock;pop(m.x,m.y,30);say(sites[zone]+'点亮！ +400')
 if(zone===0){for(let t of things)if(t.k==='bomb'){pop(t.x,t.y);t.k='coin'}}
 if(zone===1)boost=1.6
 if(zone===2)shield=true
 if(zone===3)for(let j=0;j<6;j++)things.push({k:'coin',x:220+j*42,y:m.y-60*sin(j*.62)})
 if(zone===4){vy=-310;cool=0}
 if(zone===5){cool=0;boost=1;score+=250}
}
function portal(m){
 let {x,y:v,gap:r}=m,c=hue[zone]
 for(let d of [-1,1]){
 let a=v+r*d,b=d<0?135:575
 line(x,a,x,b,24,K);line(x,a,x,b,16,c)
 for(let q=0;q<abs(a-b);q+=26){
 let h=a+q*d
 if(zone===0)rect(x-11,h-8,22,16,3,q%52?Y:W,2,K)
 if(zone===1)local(x,h,.78,()=>rect(-10,-10,20,20,1,c,2,W))
 if(zone===2)rect(x-16,h-11,32,22,4,'#8853bc',2,W)
 if(zone===3){rect(x-14,h-11,28,22,9,R,2,Y);line(x,h-7,x,h+7,3,Y)}
 if(zone===4){circle(x,h,14,W);circle(x+3,h,11,'#10c3ef')}
 if(zone===5)circle(x,h,9,q%52?Y:R)
 }
 circle(x,a,12,Y)
 }
 if(zone===5)local(x,v,clock,()=>{for(let i=0;i<10;i++){g.rotate(PI/5);line(0,0,r,0,2,'#ffffff66');rect(r-8,-7,16,14,4,C[i%5],2,W)}})
 rect(x-24,v-r,48,r*2,24,c+'44',3,c);star(x,v,17,Y);label(sites[zone],x,v-35,14,W,4)
}
function finale(){
 const t=cl((age-39.56)/.44,0,1)**3,x=295+155*max(0,37.5-age),u=76+202*t,c=hue[zone]
 rect(0,137,400,450,0,'#100c3066')
 for(let i=0;i<34;i++){let a=430-(clock*(390+800*t)+i*157)%510,b=155+i*12;line(a,b,a-25-90*t,b,2,c+'90')}
 rect(x-48,181,96,364,18,'#14142e',5,c)
 ;[2,0,2,7].forEach((s,i)=>label(s,x,229+i*89,76,Y,6))
 for(let d of [-1,1])local(x,363,d*.47,()=>{for(let i=-9;i<=9;i++){
 if(abs(i)<power*4)continue
 rect(-11,i*20-15,22,31,10,null,5,K);rect(-9,i*20-13,18,27,8,'#00000000',4,power>.9?Y:'#abb8de')}})
 for(let i=0;i<floor(power*12);i++)local(x,363,i*2.4,()=>{line(0,0,22,9,2,W);line(22,9,47,0,2,c)})
 locks(x);for(let i=0;i<18;i++)line(u-12,363,u-50-i*7,363+sin(i*15+clock*30)*power*35,5,i%2?Y:c)
 actor(u,363,.44+.13*power,0,false,.26)
 label(['','ONE!','TWO!','THREE!'][Math.ceil(40-age)]||'',83,173,35,Y,6)
 panel(14,607,372,105);label(power>=1?'冲破枷锁 · 告别 2026！':'按住屏幕或空格蓄力',200,637,22,Y)
 rect(34,661,332,13,6,K);rect(34,661,332*power,13,6,c)
 label('地标助力 × '+gates+'   ·   零点自动冲刺',200,692,15,W)
}
function locks(x,t=0){
 ;['焦虑','遗憾','内耗','坏运气'].forEach((word,i)=>{
 const v=229+89*i,lit=t>0||min(power,(age-37.24)/2.12)>=(i+1)*.25
 if(!t)line(x-94,v,x-45,v,7,lit?Y:'#abb8de')
 for(let side of [-1,1])local(x-89+side*t*290,v+(i-1.5)*t*215+t*t*240,side*t*6,()=>{
 g.beginPath();g.moveTo(-3,-32);g.lineTo(3,-4);g.lineTo(-4,3);g.lineTo(4,32);g.lineTo(side*54,32);g.lineTo(side*54,-32);g.closePath();g.clip()
 rect(-13,-30,26,26,12,K,4,lit?Y:W)
 rect(-41,-19,82,41,10,lit?'#762338':'#202844',3,lit?Y:'#b6c4dd')
 label(word,0,2,18,W,2)
 if(lit){line(-3,-19,3,-4,2,Y);line(3,-4,-4,3,2,Y);line(-4,3,4,22,2,Y)}
 })
 })
}

