const ease=(t)=>{t=Math.min(1,Math.max(t,0));return t*t*(3-2*t)}

function makeFirecracker(a){
 let x=a.position.x;a.clear()
 ao(a,0,0,3,3,.008);disc(a,0x8d1928,0,.08,0,1.86,.12,1.86)
 hoop(a,gold,0,.16,0,1.71,pi/2)
 for(let i=0;i<5;i++){
 let x=(i-2)*.257;let q=group(a,x,.61,.12*Math.cos(i*3))
 q.rotation.z=-x*.8
 disc(q,red,0,0,0,.28,.86,.28)
 for(let d of [-1,1])disc(q,softLight,0,d*.31,0,.29,.094,.29)
 rod(q,timber,0,.43,0,.08,.68,0,.043);ball(q,softLight,.08,.68,0,.15,.15,.15)
 }
 glow(a,0,1.17,0,2.5,0xffbf44,.6)
}
function lettuceModel(p){
 let g=group(p)
 for(let i=0;i<9;i++){let a=group(g);a.rotation.y=2*pi*i/9;let l=ball(a,[0x259744,0x9cd535,0x5ed555][i%3],0,.31,.28,.55,.98,.34);l.rotation.x=.62;rod(a,0xd3f67e,0,-.14,0,0,.56,.58,.043)}
 ball(g,0xe3f78d,0,.03,0,.42,.41,.42);box(g,red,0,-.16,.15,.49,.6,.118);ball(g,gold,0,-.14,.22,.26,.26,.056);return g
}
const crops=Array.from({length:3},()=>{let a=group(scene);lettuceModel(a);glow(a,0,.04,0,2.4,0xc8ff35);a.visible=false;return a})
const lure=group(scene);ball(lure,red,0,.67,0,1.25,1.25,1.25)
for(let i=0;i<4;i++)hoop(lure,gold,0,.67,0,1.27).rotation.y=i*pi/4
glow(lure,0,.67,0,2.75);lure.visible=false
const luck=group(scene);disc(luck,gold,0,0,0,1.6,.21,1.6);stamp(luck,coinSeal,0,.12,0,1.52)
glow(luck,0,.14,0,3.25,0xffb323);luck.visible=false
let evtPool=[],collected=0,wonTime=0,roundMoney=0
const specialNames=['红包雨 · 每个加 2 秒','锣鼓催阵 · 连环扑击','爆竹齐鸣 · 踩响加 2 秒','春风送暖 · 无冰加速','醒狮采青','绣球引路 · 追上绣球','金钱开运 · 拾金币停表','福星高照 · 冲刺破障']
function clearExtras(){
 for(let a of [...crops,lure,luck,...gifts])a.visible=false
}
function dropNear(a,x,z,h){
 let q=new V(x,0,z);bound(q);a.position.set(q.x,h,q.z);a.visible=true
}
function beginEvent(i){
 clearExtras();active=previous=i;remain=i===4?9:6;nextEvent=remain+2.5+2*rand();collected=0
 if(i===0||i===4){
 let baseX=P.x*.44,baseZ=P.z*.58
 ;(i===0?gifts:crops).forEach((a,k)=>dropNear(a,baseX+3.2*(k-1),baseZ+(k===1?-2:1.4),i===0?0:.85))
 }
 if(i===1)cd=0
 if(i===2)pads.forEach(a=>a.cd=0)
 if(i===3)ice.forEach(a=>a.visible=false)
 if(i===5)dropNear(lure,(P.x+F.x)*.5,(P.z+F.z)*.5,0)
 if(i===6)dropNear(luck,P.x*.4,P.z*.48,.83)
 if(i===7)cd=0
}
function eventTick(dt){
 remain-=dt;nextEvent-=dt;wonTime=Math.max(0,wonTime-dt)
 if(active>=0&&remain<=0){active=-1;clearExtras()}
 if(nextEvent<=0){
 if(!evtPool.length){evtPool=boss?[0,1,2,3,4,6,7]:[0,1,2,3,4,5,6,7]
 for(let i=evtPool.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[evtPool[i],evtPool[j]]=[evtPool[j],evtPool[i]]}
 if(evtPool.at(-1)===previous)evtPool.reverse()}
 beginEvent(evtPool.pop())
 }
 for(let a of [...gifts,...crops])if(a.visible){
 a.rotation.y=Math.sin(elapsed*4)*.6
 if(Math.hypot(P.x-a.position.x,P.z-a.position.z)<1.21){a.visible=false;burst(a.position);sound(980);collected++
 if(active===0){left+=2;earn(1);say('红包 +1 · 时间 +2 秒')}
 else if(collected===3){giant=7;dress();slow=0;remain=0;say('采青成功 · 金狮觉醒！',2)}else{cd=0;say('采青 '+collected+'/3 · 扑击已就绪')}
 }}
 if(lure.visible){lure.rotation.y=clock*4;if(P.distanceTo(lure.position)<1.2){lure.visible=false;stun=Math.max(stun,2.4);remain=0;cd=0;burst(lure.position);say('绣球到手，2026 晕了！')}}
 if(luck.visible){luck.rotation.x=-.62;luck.rotation.z=clock*2;if(P.distanceTo(luck.position)<1.36){wonTime=4;luck.visible=false;burst(luck.position);sound(850);remain=0;say('时来运转 · 停表 4 秒')}}
 eventbar.hidden=active<0&&wonTime<=0
 if(!eventbar.hidden)eventbar.textContent=wonTime>0?'停表中 · '+Math.ceil(wonTime)+' 秒':(active===4?'采青 '+collected+'/3 · 集齐觉醒':specialNames[active])+'  '+Math.ceil(remain)+'s'
}
const banners=['瑞狮献福','一帆风顺','瑞雪丰年','招财进宝','岁岁平安']
const podium=group(scene,0,0,-5),lettuce=lettuceModel(podium)
const prize=group(podium,0,2,1.68),scrolls=[]
function makeStage(){spray(-1.96,5.66,-.48,0xffc565,1.15);spray(2.22,5.16,-.18,0xff974c,.46);spray(.3,6.12,-2.43,0xffdf78,2.12);
 disc(podium,timber,0,.48,0,5.7,1,5.7)
 disc(podium,lacquer,0,1.19,0,5.25,1.92,5.25)
 for(let y of [.36,.56,1.92,2.1])disc(podium,honey,0,y,0,5.41,.12,5.41)
 disc(podium,porcelain,0,2.19,0,5.22,.1,5.22)
 for(let j=0;j<40;j++){let r=pi*2*j/40;for(let y of [.79,1.71])ball(podium,gold,2.63*Math.sin(r),y,2.63*Math.cos(r),.133,.133,.133)}
 for(let d of [-1,1]){
 let x=d*2.45;rod(podium,gold,x,0,-2.6,x,6.6,-2.6,.095);lantern(podium,x,5.72,-2.6,.95);lantern(podium,x,3.94,-2.6,.78)
 blossom(podium,x,.9,-2.85,1.18)
 }
 for(let title of banners){let q=glyph(prize,title,0,-1.02,0,3.78,1.02,'#ffedab','#bb131e');scrolls.push(q)}
 for(let d of [-1,1]){disc(prize,gold,d*1.91,-1.02,0,.1,1.36,.1);for(let y of [-.36,-1.68])ball(prize,honey,d*1.91,y,0,.16,.16,.16)}
 for(let d of [-1,1])rod(prize,gold,0,0,0,d*1.89,-.46,0,.036)
 podium.visible=false
}
let dance=-1,cheered=false
function celebrate(){
 dance=0;facades();minimap.hidden=true;targetMark.hidden=true;cam.fov=39;cam.updateProjectionMatrix();cheered=false;giant=0;dress();main.classList.add('win');clearExtras();aim.visible=false
 for(let a of [foe,decoy,beast,...ice,...pads,...props[theme],...bits])a.visible=false
 hero.scale.setScalar(1.16);P.set(0,2.24,-5);hero.body.rotation.y=0
 podium.visible=true;prize.visible=false;lettuce.visible=true
 scrolls.forEach((a,i)=>a.visible=i===(boss?4:theme))
 end.querySelector('h2').textContent='第 '+level+' 关  ·  '+(boss?'年兽已降伏':titles[theme])
 end.querySelector('p').textContent='用时 '+Math.ceil(elapsed)+' 秒　·　红包 +'+roundMoney
 again.textContent='下一关  ›';play(music)
}
function salute(dt){
 dance+=dt;stageEffects(dance);let t=dance,step=Math.min(1,t/1.4),bow=Math.sin(pi*ease((t-.65)/.88)),jump=Math.sin(pi*ease((t-1.4)/.85))
 hero.body.position.y=(1-step)*.26*Math.abs(Math.sin(t*8))+jump*.88
 hero.body.rotation.y=.35*Math.sin(t*6)*(1-step)+.045*Math.sin(2*t)
 hero.crown.rotation.x=.06+.68*bow-.32*jump+.05*Math.sin(t*4)
 hero.crown.rotation.z=.11*Math.cos(t*6)*(1-step)+.035*Math.sin(3*t)
 hero.crown.position.y=1.96-.53*bow
 hero.beard.rotation.x=.25*Math.sin(t*9)
 lettuce.position.set(0,3.3+ease((t-.99)/.44)*1.45,1.95);lettuce.scale.setScalar(.85*(1-ease((t-1.18)/.27)))
 lettuce.visible=t<1.5
 prize.visible=t>1.75;prize.position.set(0,3.46+hero.body.position.y*1.38,2.99)
 prize.scale.set(.88*ease((t-1.75)/.52),.94*ease((t-1.75)/.41),1)
 if(!cheered&&t>1.93){cheered=true;burst(new V(0,5,-4));fire.currentTime=0;play(fire)}
 if(t>4.1)music.pause()
 let h=cam.aspect;cam.position.set(.89*(1-step),4.58,Math.max(12.45,8.45/h)-5+1.25*(1-step));cam.lookAt(0,3.91,-5);scene.fog.near=16;scene.fog.far=35
}

const sprays=[],sparkGeo=new T.SphereGeometry(.5,6,4)
function spray(x,y,z,tint,offset){
 let a=group(podium,x,y,z),mat=new T.MeshBasicMaterial({color:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 let m=new T.InstancedMesh(sparkGeo,mat,84);a.add(m);m.frustumCulled=false
 let dummy=new T.Object3D()
 for(let i=0;i<84;i++){let a=i*2.39997,r=.57+rand()*.54
 dummy.position.set(Math.cos(a)*r,Math.sin(a)*r,(rand()-.5)*.58)
 dummy.rotation.z=a;dummy.scale.set(.045+rand()*.15,.015+rand()*.022,.023);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}
 sprays.push({a,mat,offset,y})
}
function stageEffects(t){
 for(let {a,mat,offset,y} of sprays){
 let f=(t+offset)%2.6/2.6
 a.visible=t>1.3&&f<.78
 a.scale.setScalar(2.05*(1-Math.pow(1-f,3)));a.position.y=y-f*f*1.56;mat.opacity=1-ease((f-.32)/.46)
 }
}




