import {T,scene,group,box,ball,disk,bake,material,texture,plane,symbol} from './world.js'
export const street=group(scene)
const white=0xfff5da,red=0xfa4951,blue=0x407c9b
const sky=new T.Color(0x94ddff),mist=new T.Fog(0xc7edff,23,68)
const signs=['SUNNY','CAFE','2027','BAKERY','MILK'].map(s=>texture(512,128,(c,w,h)=>{
 c.fillStyle='#215875';c.fillRect(0,0,w,h);c.fillStyle='#fff5ce';c.textAlign='center';c.font='900 102px Arial';c.fillText(s,256,101,468)
}))
box(street,0x83cf50,0,-.36,0,90,.4,90)
box(street,0x708096,0,-.22,0,35,.2,37)
for(let i=0;i<4;i++){
 const row=group(street);row.rotation.y=i*Math.PI/2
 box(row,white,0,-.13,-18,37,.24,3)
 box(row,0xffbb48,0,-.09,-16.22,33,.04,.14)
 for(let j=-2;j<=2;j++){
  const x=j*8,z=-22,h=[8,10,7,9,8][j+2]+i%2
  const col=[0x4ac9bf,0xffac70,0x62bdde,0xf8878f,0xfacf57][(j+i+2)%5]
  box(row,col,x,h/2,z,7.92,h,5,.14)
  box(row,white,x,h,z,8,.32,5.3,.09)
  for(let a=-1;a<=1;a++){
   for(const y of [1.62,5.76]){
    box(row,white,x+a*2.27,y,-19.43,2,y<3?3:1.78,.16,.05)
    box(row,blue,x+a*2.27,y,-19.31,1.73,y<3?2.78:1.52,.12)
    box(row,0x96e6f6,x+a*2.27-.39,y,-19.21,.73,y<3?2.7:1.5,.045)
   }
  }
  const sign=plane(row,signs[(j+2+i)%5],x,4.21,-19.18,3.98,.94)
  for(let k=-5;k<=5;k++){
   const color=k%2?white:i%2?0x18baa5:red
   box(row,color,x+k*.709,3.35,-18.97,.71,.18,1.49).rotation.x=.32
   box(row,color,x+k*.709,2.97,-18.29,.71,.43,.22,.086)
  }
  const tx=x+3.65
  disk(row,0x955039,tx,1.32,-17.45,.18,2.9)
  ball(row,0x41b852,tx,3.4,-17.45,1.42,2.1,1.41)
  ball(row,0x89d93f,tx-.36,4.26,-17.54,1.04,1.57,.99)
  for(let k=0;k<4;k++){
   ball(row,k%2?0x54c74a:0x2cb668,tx-.74*k,.43,-16.88,.72,.7,.64)
   ball(row,k%2?red:white,tx-.74*k,.66,-16.31,.135)
  }
  for(let k=-2;k<=2;k++)box(row,white,x+k*1.39,-.086,-15.06,.84,.04,1.91)
  if(j===0||j===-2){
   disk(row,0x25354a,x+2.89,1.73,-16.48,.075,3.54)
   box(row,0x273047,x+2.89,3.47,-16.48,.77,1.93,.56,.15)
   for(let l=0;l<3;l++)ball(row,l===2?material(0x17ff98,true):0x465066,x+2.89,4-l*.54,-16.18,.223,.223,.071)
  }
 }
 for(let j=-4;j<=4;j++){
   const x=j*1.82,y=6.25+.084*j*j
   if(j<4)box(row,0x44405b,x+.91,y+.042*(2*j+1),-15.8,1.95,.047,.05).rotation.z=Math.atan(.084*(2*j+1)/1.82)
   ball(row,j%2?red:0xffbe26,x,y-.22,-15.8,.225,.266,.219)
   disk(row,0xffdc56,x,y-.46,-15.8,.128,.08)
   if(j%2===0)symbol(row,0xffd339,x,y-.82,-15.8,.222)
 }
 bake(row)
}
export function daylight(on){
 street.visible=on;scene.background=on?sky:null;scene.fog=on?mist:null
}
