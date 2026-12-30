
renderer.localClippingEnabled=false
const daySkies=['#483181','#111546','#234475','#8b1f50'],horizons=['#ffab76','#cc669c','#ffd7b6','#ffb648']
const backdrops=daySkies.map((high,t)=>painted(16,768,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h*.58);g.addColorStop(0,high);g.addColorStop(.44,['#ad537c','#44247c','#768ccb','#d04241'][t]);g.addColorStop(.76,horizons[t]);g.addColorStop(1,'#ffe1bd');c.fillStyle=g;c.fillRect(0,0,w,h)
}))
const starFire=[]
function city(w,t){
 const back=group(w);back.rotation.y=pi
 if(t!==1)palace(back,t);else waterside(back)
 for(let k=0;k<13;k++){
 let angle=k*2*pi/13,x=32*Math.sin(angle),z=39*Math.cos(angle)
 let a=group(w,x,0,z);a.rotation.y=angle
 let H=6+Math.sin(k*32)*1.7
 for(let j=0;j<(k%3?2:4);j++){
 let wide=7.4-j*1.18,y=H+j*2.32
 box(a,0x562448,0,y/2,0,wide,y,wide)
 for(let d of [-1,1]){box(a,amber,0,y-.97,d*(wide*.5+.017),wide*.82,.693,.05);box(a,amber,d*(wide*.5+.017),y-.97,0,.05,.693,wide*.82)}
 for(let r=0;r<3;r++)box(a,t===2?0xb1cde2:0x242548,0,y+.261*r,0,wide+1.68-r, .32,wide+1.68-r)
 }
 if(k%3===0)rod(a,gold,0,H+7,0,0,H+9.9,0,.093)
 }
 for(let i=0;i<42;i++){
 let angle=i*2.4,x=24*Math.sin(angle),z=31*Math.cos(angle),y=7.5+(i*23%11)
 let a=group(w,x,y,z)
 box(a,amber,0,0,0,.39,.61,.39);box(a,red,0,-.28,0,.412,.083,.41);glow(a,0,0,0,1.9,0xff921c,.5)
 }
 if(t===0||t===3)for(let z of [-6.3,6.3])for(let i=-8;i<=8;i++){
 let y=9.1+i*i*.022
 box(w,wood,i,y,z,1.1,.055,.062).rotation.z=i*.044
 if(i%2===0&&Math.abs(i)>=2)lantern(w,i,y-.59,z,.79)
 }
 for(let d of [-1,1]){
 let x=d*5.94,y=10,z=-21
 let q=group(w,x,y,z);starFire.push({q,t,d})
 let mat=new T.MeshBasicMaterial({color:d>0?0xffda68:0xff9881,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 for(let j=0;j<35;j++){let m=group(q);m.rotation.z=2*pi*j/35;let r=1.8+rand()*1.1;ball(m,mat,0,r,0,.093,.49,.091);ball(m,mat,0,r-.48,0,.074,.072,.072)}
 q.spark=mat
 }
}

const districts=[]
function prepareTown(a,t){
 const items=[...a.children],sections=[group(a),group(a),group(a),group(a),group(a)]
 districts.push(sections)
 // Preserve whole facades as the camera passes outside a side of the square.
 for(let m of items){
  if(m.spark)continue
  const bounds=new T.Box3().setFromObject(m),p=bounds.getCenter(new V())
  let section=0
  if(bounds.max.y>.49&&!(Math.abs(p.x)<8.52&&Math.abs(p.z)<11.25&&bounds.min.y>6.3)){
   if(Math.abs(p.z)>13.4) section=p.z>0?4:3
   else if(Math.abs(p.x)>7.05) section=p.x>0?2:1
  }
  sections[section].add(m)
 }
 for(let section of sections)batch(section)
 a.scale.set(1.43,1.18,1.46)
 if(t!==1){
 let floor=road(t);floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.set(3,3);floor.color.setHex(0x955f68)
 let ground=mesh(a,plane,floor,0,-.042,0,48.75,79.2,1);ground.rotation.x=-pi/2
 }
}
function facades(){
 let sectors=districts[theme]
 for(let i of [1,2,3,4]){
  let axis=i<3?'x':'z',sign=i%2?-1:1,pos=P[axis]*sign,eye=cam.position[axis]*sign
  let border=i<3?10.96:18.2
  let atWall=(border-pos)/Math.max(eye-pos,.01)
  sectors[i].visible=dance>=0||eye<border-.6||atWall*cam.position.y>7.45
 }
}
let lens=0,yaw=0,pitchOffset=0,zoom=1,turnPointer=null,manual=0,dragX=0,dragY=0
const ray=new V(),upAxis=new V(0,1,0),targetMark=document.querySelector('#targetMark')
const minimap=document.querySelector('#radar'),ctx=minimap.getContext('2d')
function faceGoal(){return Math.atan2(P.x-F.x,P.z-F.z)}
function angleDelta(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
function resetView(){yaw=0;pitchOffset=0;zoom=1;manual=0;turnPointer=null;lens=0;targetMark.hidden=true}
function mapControls(v){return v.clone().applyAxisAngle(upAxis,yaw)}
function mini(){
 minimap.hidden=state!==1
 if(minimap.hidden)return
 ctx.clearRect(0,0,200,200);ctx.save();ctx.translate(100,100);ctx.rotate(yaw)
 ctx.scale(4.23,4.23);ctx.fillStyle='#ffd99a20';ctx.strokeStyle='#ffe1a49a';ctx.lineWidth=.45;ctx.fillRect(-11,-18,22,36);ctx.strokeRect(-11,-18,22,36)
 const dot=(p,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.z,r,0,2*pi);ctx.fill()}
 blocks.forEach((b,i)=>{if(props[theme][i].visible)dot(b,1.35,'#ffdc983e')})
 for(let a of pads)if(a.visible)dot(a.position,1.13,'#ff9521')
 for(let a of [...crops,...gifts,lure,luck])if(a.visible)dot(a.position,1.05,'#8cff5e')
 dot(F,1.75,'#fff8ec');dot(F,1.32,boss?'#ff4231':'#a456ff')
 dot(P,1.6,'#75ffea');ctx.translate(P.x,P.z);ctx.rotate(-yaw);ctx.fillStyle='#75ffea';ctx.beginPath();ctx.moveTo(0,-3.7);ctx.lineTo(1.23,-1.8);ctx.lineTo(-1.23,-1.8);ctx.fill();ctx.restore()
}
function pointer(mark,point,label,show=true){
 let rel=point.clone().sub(P).applyAxisAngle(upAxis,-yaw),v=point.clone().project(cam)
 mark.hidden=state!==1||!show||(Math.abs(v.x)<.91&&v.y>-.55&&v.y<.61&&v.z<1&&rel.z<3)
 if(mark.hidden)return
 let angle=Math.atan2(rel.z,rel.x),s=Math.sin(angle),c=Math.cos(angle)
 mark.style.left=(50+39*c)+'%';mark.style.top=(50+24*s)+'%'
 mark.textContent=label+' '+['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(angle*4/pi)+8)%8]
}
function track(dt){
 const playing=state===1
 let turnKey=Number(keys.has('q'))-Number(keys.has('e'))
 if(turnKey){manual=2.7;yaw+=turnKey*dt*2.48}
 manual=Math.max(0,manual-dt)
 let d=P.distanceTo(F)
 if(playing&&turnPointer===null&&manual<=0&&!paused&&d>1.6){
 let delta=angleDelta(faceGoal(),yaw)
 let limit=dt*(Math.abs(delta)>1.48?3.6:2.77)
 yaw+=T.MathUtils.clamp(delta*(1-Math.exp(-dt*5.7)),-limit,limit)
 }
 let runEase=ease(elapsed/.86),perspective=cam.aspect
 let targetWidth=(6.68+runEase*3.26+(giant>0?3.94:0))*zoom
 if(lens===0)lens=targetWidth
 else lens+=(targetWidth-lens)*(1-Math.exp(-dt*5))
 cam.fov=54;cam.updateProjectionMatrix()
 let depth=lens/(2*perspective*Math.tan(cam.fov*pi/360))
 let back=new V(Math.sin(yaw),0,Math.cos(yaw)),right=new V(back.z,0,-back.x)
 let height=3.46+runEase*4.22+(giant>0?1.75:0)+pitchOffset
 let shift=(.06+runEase*5.56)*(lens/9.94)
 cam.position.copy(P).addScaledVector(back,depth).addScaledVector(right,shift)
 cam.position.y=height
 const angle=Math.atan2(height-1.88,depth)-Math.atan((.17+runEase*.14)*Math.tan(cam.fov*pi/360))
 cam.rotation.order='YXZ';cam.rotation.set(-angle,yaw+Math.atan2(shift*.747,depth),0,'YXZ');cam.updateMatrixWorld()
 facades()
 scene.fog.near=depth+9;scene.fog.far=depth+62
 for(let a of [foe,decoy]){
 a.rotation.y=yaw+Math.atan2(shift*.62,depth)
 let plate=a.children.find(o=>o.geometry?.type==='PlaneGeometry'&&o.position.y>1)
 if(plate){plate.rotation.x=-.26;plate.renderOrder=6;plate.material.depthTest=true;plate.material.depthWrite=false;plate.position.y=2.36+runEase*Math.max(0,1-a.position.distanceTo(P)/14)*1.75}
 }
 for(let a of [...props[theme],...pads,...gifts,...crops,lure,luck]){
 let rel=ray.subVectors(a.position,P),z=rel.dot(back),x=rel.dot(right)
 a.scale.setScalar(z>1.27&&Math.abs(x-shift*z/depth)<1.98?.16:1)
 }
 for(let s of starFire)if(s.t===theme){let f=(clock*.318+(s.d>0?.42:0))%1;s.q.scale.setScalar(.12+1.28*Math.sqrt(f));s.q.position.y=10.3-f*f*1.5;s.q.spark.opacity=1-ease((f-.28)/.6)}
 pointer(padLeft,pads[0].position,'爆',pads[0].visible);pointer(padRight,pads[1].position,'爆',pads[1].visible)
 pointer(targetMark,F,boss?'年兽':'2026');mini()
}

