import {T,scene,ring,group,box,ball,material,symbol,disk} from './world.js'
const bucket=group(scene)
const cubes=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.58}),480)
cubes.frustumCulled=false;cubes.count=0
scene.add(cubes)
const holder=new T.Object3D(),tint=new T.Color()
const palettes={
  wood:[0xffac54,0x963f28,0xc37345,0xffd076],
  glass:[0xc2fff8,0x88caff,0x475595,0x2b1948],
  metal:[0xff5155,0xffb619,0xbde5f4,0x657197],
  soft:[0xffeee3,0xffbd64,0xff556a,0xffffff],
  star:[0xffde43,0xff5868,0x61fff6,0xffffff]
}
const debris=[],effects=[]
export function scatter(p,n=18,type='star',impact=null){
  const colors=palettes[type]
  for(let i=0;i<n&&debris.length<480;i++){
    const angle=Math.random()*Math.PI*2,speed=2+Math.random()*7,w=.085+Math.random()*.205
    debris.push({x:p.x,z:p.z,y:Math.max(0,p.y||0)+.75,vx:Math.cos(angle)*speed,vz:Math.sin(angle)*speed,vy:2+Math.random()*6.7,
      w,h:type==='glass'?.042:w*.65,d:type==='wood'?w*2:w,life:.7+Math.random()*.54,angle,color:colors[i%colors.length],impact:i<3?impact:null})
  }
}
const rings=Array.from({length:28},()=>{
  const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false})
  const o=ring(bucket,mat,0,.22,0,1,.039);o.visible=false;return o
})
export function wave(p,r,color=0xffde59,duration=.36){
  const o=rings.find(o=>!o.visible)
  if(!o)return
  o.position.set(p.x,.246,p.z);o.visible=true;o.material.color.set(color)
  effects.push({o,age:0,duration,animate:t=>{
    o.scale.setScalar(.11+r*(1-(1-t)**2));o.material.opacity=1-t
  }})
}
const tokens={}
function token(kind,color){
  const key=kind+color
  if(!tokens[key]){
    const o=new T.Group()
    if(kind==='猫'){
      ball(o,0xffa52c,0,0,0,.48,.4,.39)
      for(const s of [-1,1]){
        box(o,0xf6872e,s*.28,.299,0,.243,.283,.22).rotation.z=.79
        ball(o,0x32153e,s*.183,.059,.37,.051,.077,.045)
      }
      ball(o,0xfff2d4,0,-.12,.39,.13,.075,.06)
    }else if(kind==='币'){
      disk(o,0xff9a15,0,0,0,.43,.138,16).rotation.x=1.571
      symbol(o,0xffea7f,0,0,.087,.28)
    }else if(kind==='锤'){
      box(o,0x78234b,0,.72,0,.23,1.8,.23,.09)
      box(o,color,0,1.55,0,1.76,.93,1,.166)
      for(const s of [-1,1])box(o,0xffe36e,.55*s,1.55,0,.18,1,1.07,.08)
    }else if(kind==='纸'){
      box(o,0xffefce,0,0,0,.93,1.27,.12)
      for(let i=0;i<3;i++)box(o,color,0,.32-i*.28,.083,.68,.09,.04)
    }else if(kind==='心'||kind==='星')symbol(o,color,0,0,0,.48,kind==='心')
    else ball(o,material(color,true),0,0,0,.21,.21,.49)
    tokens[key]=o
  }
  const model=tokens[key]
  return model.clone()
}
export function missile(kind,color,start,end,duration,arc=1,scale=1){
  const o=token(kind,color)
  bucket.add(o);o.visible=true;o.scale.setScalar(scale)
  const a={...start},b={...end}
  effects.push({o,age:0,duration,animate:t=>{
    o.position.set(T.MathUtils.lerp(a.x,b.x,t),T.MathUtils.lerp(a.y??1,b.y??1,t)+Math.sin(t*Math.PI)*arc,T.MathUtils.lerp(a.z,b.z,t))
    o.rotation.set(-.35,kind==='币'?t*9:0,kind==='锤'?t*2.4:Math.sin(t*7)*.31)
  }})
}
export function clearFX(){
  debris.length=0;cubes.count=0
  for(const e of effects){e.o.visible=false;if(!rings.includes(e.o))e.o.removeFromParent()}
  effects.length=0
}
export function updateFX(dt,vortex){
  for(let i=effects.length-1;i>=0;i--){
    const e=effects[i];e.age+=dt
    if(e.age>=e.duration){
      e.o.visible=false;if(!rings.includes(e.o))e.o.removeFromParent()
      effects.splice(i,1)
    }else e.animate(e.age/e.duration)
  }
  for(let i=debris.length-1;i>=0;i--){
    const q=debris[i]
    q.life-=dt
    if(q.life<=0){debris.splice(i,1);continue}
    if(vortex){
      const x=q.x-vortex.x,z=q.z-vortex.z
      if(x*x+z*z<25){
        const blend=Math.min(1,dt*10)
        q.vx+=(-z*5-x*1.2-q.vx)*blend;q.vz+=(x*5-z*1.2-q.vz)*blend
        q.vy+=(3.5-q.vy)*blend
      }
    }
    q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;q.vy-=21*dt
    if(q.y<.12){q.y=.12;q.vy=Math.abs(q.vy)*.34;q.vx*=.6;q.vz*=.6}
    if(q.impact&&q.y<1.6&&q.impact(q))q.impact=null
  }
  cubes.count=debris.length
  debris.forEach((q,i)=>{
    const s=Math.min(1,q.life*4)
    holder.position.set(q.x,q.y,q.z);holder.scale.set(q.w*s,q.h*s,q.d*s)
    holder.rotation.set(q.angle+q.life*9,q.life*12,q.angle)
    holder.updateMatrix();cubes.setMatrixAt(i,holder.matrix);cubes.setColorAt(i,tint.setHex(q.color))
  })
  cubes.instanceMatrix.needsUpdate=true
  if(cubes.instanceColor)cubes.instanceColor.needsUpdate=true
}

