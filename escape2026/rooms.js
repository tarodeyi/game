import {scene,group,box,ball,bake,texture,plane} from './world.js'
export const shops='书房 电玩 冰屋 卧室 花店 甜品 乐队 烟花'.split(' ').map((name,i)=>{
 const s=i%2?1:-1,z=[-30,-24,-13,-7,5,11,23,30][i],c=[0xf58638,0x8150c8,0x21aedb,0xdf6594,0x20ac85,0xeb4458,0x3163bc,0xe63439][i]
 const front=group(scene),shell=group(scene),inside=group(scene),walls=[]
 const milk=0xfff1cf,white=0xfffcf0,blue=0x3584a0
 const b=(x,y,d,w,h,l,color,r=0)=>box(shell,color,s*x,y,z+d,w,h,l,r)
 for(const k of [-1,1]){
  box(front,milk,s*8,2.26,z+k*4.02,.3,4.52,3.96)
  box(front,c,s*8,.41,z+k*4.02,.42,.82,3.96)
  box(front,c,s*8,1.55,z+k*2.06,.5,3.1,.18)
  b(7.78,2.14,k*4, .25,2.17,2.52,white,.09)
  b(7.63,2.14,k*4,.1,1.93,2.26,blue)
  for(const a of [-1,1]){
   b(7.56,2.17,k*4+a*.55,.08,1.75,.91,0x8ee1ee)
   b(7.51,2.17,k*4+a*.55,.06,1.75,.12,white).rotation.x=.36
  }
  b(7.47,2.37,k*4,.11,.1,2.36,white)
  b(7.46,1.1,k*4,.64,.23,2.75,c,.07)
  b(15,2.25,k*5.97,14,4.5,.24,milk)
  b(15,.42,k*6,14,.84,.32,c)
  for(const x of [10,15,20]){
   b(x,2.35,k*6.1,2.64,2.35,.19,white)
   b(x,2.35,k*6.22,2.39,2.13,.1,blue)
   b(x,2.35,k*6.29,2.45,.13,.08,white)
   b(x,2.35,k*6.29,.13,2.21,.08,white)
   b(x,3.57,k*6.26,2.94,.22,.58,c)
  }
  b(15,5.75,k*3.18,15,.42,7.15,c,.09).rotation.x=k*.43
  b(15,4.29,k*6.32,15,.27,.37,white)
  for(let j=0;j<14;j++)b(8.2+j*1.05,5.94,k*3.18,.095,.15,7.02,milk).rotation.x=k*.43
  const w=group(inside);walls.push(w)
  box(w,milk,s*15,2.2,z+k*6,14,4.4,.16)
  box(w,c,s*15,.54,z+k*5.94,14,1.08,.15)
  for(let x=9;x<22;x+=2)box(w,white,s*x,2.7,z+k*5.89,.14,3.2,.12)
  bake(w)
 }
 b(15,7.26,0,15.2,.38,.54,c,.13)
 b(19,6.66,3,1.14,2.67,1.12,0xac5946)
 b(19,8,3,1.44,.34,1.42,milk)
 b(22,2.27,0,.28,4.54,12,milk)
 for(let j=0;j<26;j++)b(15,4.49+j*.1,0,14,.108,11.8-j*.44,milk)
 ball(shell,c,s*7.94,5.45,z,.2,.91,.91)
 ball(shell,0xffdc59,s*7.79,5.45,z,.17,.65,.65)
 b(7.59,5.45,0,.1,.68,.14,white)
 b(7.59,5.45,0,.1,.14,.68,white)
 b(8.37,1.58,0,.12,3.16,4.14,0x263354)
 for(const k of [-1,1])b(8.28,1.31,k*.34,.11,.12,.96,0xffdf67).rotation.x=k*.7
 box(front,c,s*8,3.76,z,.4,1.49,12)
 for(let j=-8;j<=8;j++)box(front,j%2?c:white,s*7.59,3.08,z+j*.71,1.32,.36,.71,.07).rotation.z=s*.15
 box(front,c,s*7.39,.07,z,1.58,.09,3.9)
 bake(front);bake(shell)
 const sign=texture(512,112,ctx=>{
  ctx.fillStyle='#273556';ctx.beginPath();ctx.roundRect(0,0,512,112,56);ctx.fill()
  ctx.fillStyle='#fff5ca';ctx.font='bold 76px Microsoft YaHei';ctx.textAlign='center';ctx.fillText('0'+(i+1)+'  '+name,256,84)
 })
 plane(front,sign,s*7.74,3.95,z,5.1,1.08).rotation.y=-s*Math.PI/2
 const back=group(inside)
 box(back,c,s*22,2.2,z,.24,4.4,12)
 box(back,milk,s*21.86,2.45,z,.09,3.22,11.55)
 bake(back)
 plane(back,sign,s*21.8,3.21,z,4.44,.97).rotation.y=-s*Math.PI/2
 box(inside,c,s*15,.058,z,13.96,.016,11.98)
 box(inside,0xffdb99,s*15,.07,z,13.36,.012,11.4)
 return {name,s,z,front,shell,inside,back,walls,id:i+1}
})
const garden=group(scene)
for(const s of [-1,1]){
 for(let i=0;i<72;i++){
  const z=i-35.5
  if(shops.some(r=>r.s===s&&Math.abs(z-r.z)<6))continue
  box(garden,0xffedc8,s*8,.41,z,.42,.82,1)
  box(garden,i%2?0x51bd75:0x7bd750,s*8,.98,z,.82,.65,1.07,.22)
  box(garden,0xff8481,s*7.62,1.06,z,.18,.22,.22,.08)
 }
}
bake(garden)
export function at(p){
 return Math.abs(p.x)<=8?null:shops.find(r=>p.x*r.s>0&&Math.abs(p.z-r.z)<=6)||null
}
function legal(x,z){
 const a=Math.abs(x)
 if(a<=7.52)return true
 const r=shops.find(r=>x*r.s>0&&Math.abs(z-r.z)<=5.48)
 return !!r&&(a>=8.48||Math.abs(z-r.z)<=1.56)
}
export function travel(p,x,z){
 const n=Math.ceil(Math.hypot(x,z)/.1)
 for(let i=0;i<n;i++){
  if(legal(p.x+x/n,p.z))p.x+=x/n
  if(legal(p.x,p.z+z/n))p.z+=z/n
 }
}
export function showRooms(on,p,cam){
 const current=at(p)
 garden.visible=on&&!current
 for(const r of shops){
  r.inside.visible=on&&r===current
  const near=cam.x*r.s>7.3&&Math.abs(cam.z-r.z)<6.8
  const t=(7.45-p.x*r.s)/((cam.x-p.x)*r.s)
  const blocking=t>0&&t<1&&cam.x*r.s>7.45&&Math.abs(p.z+(cam.z-p.z)*t-r.z)<6.6
  r.shell.visible=on&&!current&&!near&&!blocking
  r.front.visible=r.shell.visible||on&&r===current&&cam.x*r.s>8.6
  r.back.visible=cam.x*r.s<21.5
  r.walls[0].visible=cam.z>r.z-5.55
  r.walls[1].visible=cam.z<r.z+5.55
 }
}
