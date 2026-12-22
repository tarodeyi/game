const $=id=>document.getElementById(id),PI=Math.PI,sin=Math.sin,cos=Math.cos,clamp=x=>Math.min(1,Math.max(0,x)),rand=(a,b)=>a+Math.random()*(b-a)
const paper=$('scene').getContext('2d'),fx=$('fx').getContext('2d')
let W,H,D,V,aspect
const T=THREE,world=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,.1,3000),gl=document.createElement('canvas').getContext('webgl2')?new T.WebGLRenderer({canvas:$('actors'),alpha:true,antialias:true}):softRenderer()
cam.position.z=1000
world.add(new T.HemisphereLight(0xfff3dd,0x719793,2.04))
const sun=new T.DirectionalLight(0xffebc7,2.36);sun.position.set(-4,6,3);world.add(sun)
const materials={},sphere=new T.SphereGeometry(1,14,10),cube=new T.BoxGeometry,rod=new T.CylinderGeometry(.74,1,1,10),cone=new T.ConeGeometry(1,1,14)
const dark=0x122029,hair=0x10141c,gold=0xeab85e,red=0xd52a21,white=0xfaf5dd,skin=0xf2bd91
function place(p,g,x=0,y=0,z=0){p.add(g);g.position.set(x,y,z);return g}
function group(p,...args){return place(p,new T.Group,...args)}
function mesh(p,geo,c,x,y,z,w,h,d){
 let mat=materials[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})
 let m=place(p,new T.Mesh(geo,mat),x,y,z);m.scale.set(w,h,d);return m
}
const ball=(p,c,...args)=>mesh(p,sphere,c,...args),box=(p,c,...args)=>mesh(p,cube,c,...args),tube=(p,c,...args)=>mesh(p,rod,c,...args)
const rim=new T.DirectionalLight(0xffc273,2.8);rim.position.set(3,4,-3);world.add(rim)
sun.position.set(4,5,2);sun.intensity=1.58
const jade=0x106060,ink=0x102940,ivory=0xfff2d9
function fighter(type){
 const hero=!type, boss=type===3,coat=[ivory,0x436179,0x263348,0x8e2134][type],trim=hero?jade:boss?0x42182b:ink
 const root=group(world),rig=group(root),body=group(rig,0,1,0),head=group(body,0,1.05,0)
 let arms=[],legs=[],panels=[],tails=[],hand
 let shade=ball(root,ink,0,.01,-.45,.64,.074,.1)
 shade.material=new T.MeshBasicMaterial({color:0x1a172b,transparent:true,opacity:.32})
 for(let s of [-1,1]){
  let a=group(rig,s*.13,1,0),k=group(a,0,-.47,0),foot=group(k,0,-.42,0)
  legs.push({a,k,foot})
  tube(a,ink,0,-.22,0,.136,.53,.13).rotation.z=PI
  tube(k,hair,0,-.19,0,.097,.47,.11).rotation.z=PI
  tube(k,trim,0,-.05,0,.116,.13,.124)
  tube(k,gold,0,-.1,0,.12,.021,.126)
  ball(foot,hair,0,-.035,.06,.099,.104,.18)
  let u=group(body,s*.32,.695,0),e=group(u,0,-.37,0)
  arms.push({u,e})
  ball(u,coat,0,-.08,0,.154,.19,.164)
  tube(u,coat,0,-.24,0,.17,.34,.164)
  tube(u,trim,0,-.365,0,.178,.063,.17)
  tube(u,gold,0,-.39,0,.18,.017,.17)
  tube(e,trim,0,-.16,0,.099,.34,.096).rotation.z=PI
  for(let y of [-.13,-.245])tube(e,gold,0,y,0,.097,.023,.098)
  ball(e,skin,0,-.36,0,.081,.112,.09)
  if(s<0)hand=group(e,0,-.36,0)
  let flap=group(rig,s*.168,1.12,0);panels.push(flap)
  tube(flap,coat,0,-.31,0,.243,.68,.275)
  tube(flap,trim,0,-.634,0,.249,.085,.282)
  tube(flap,gold,0,-.594,0,.247,.018,.281)
 }
 tube(body,coat,0,.46,0,.336,.68,.196).rotation.z=PI
 tube(body,trim,0,.13,0,.296,.16,.23)
 tube(body,gold,0,.13,0,.3,.022,.233)
 ball(body,gold,0,.135,.226,.079,.079,.027)
 for(let s of [-1,1]){
  box(body,trim,.13*s,.55,.17,.062,.56,.045).rotation.z=-s*.49
  box(body,gold,.096*s,.55,.197,.012,.5,.02).rotation.z=-s*.49
 }
 tube(body,hero?red:dark,0,.815,0,.24,.124,.21)
 ball(head,skin,0,0,0,.225,.259,.224)
 ball(head,hair,0,.12,-.072,.255,.257,.253)
 for(let s of [-1,1]){
  ball(head,hair,s*.208,.018,.022,.046,.155,.054)
  ball(head,hair,s*.112,-.023,.205,.024,.032,.021)
 }
 if(hero){
  ball(head,hair,0,.335,-.11,.122,.132,.124)
  tube(head,gold,0,.275,-.11,.13,.055,.13)
  box(head,gold,0,.315,-.11,.51,.024,.032).rotation.z=.16
  for(let i=0;i<3;i++){
   const geo=new T.PlaneGeometry(1,1,2,22),m=new T.Mesh(geo,new T.MeshLambertMaterial({color:i===0?hair:i===1?0xd91817:0xf7441f,side:T.DoubleSide}))
   place(body,m,0,i===0?1.38:.82,-.19);tails.push(geo)
  }
  let sheath=group(body,.31,.16,-.2);sheath.rotation.x=1.15
  tube(sheath,ink,0,-.44,0,.06,1.38,.064)
  for(let y of [-1.1,-.92,.22])tube(sheath,gold,0,y,0,.068,.044,.07)
 }else{
  mesh(head,cone,boss?ink:0x82502d,0,.3,0,.51,.28,.51)
  tube(head,gold,0,.165,0,.5,.021,.5)
  ball(head,dark,0,-.117,.083,.24,.138,.17)
  tube(body,boss?gold:red,0,.75,0,.34,.124,.24)
 }
 tube(hand,dark,0,0,0,.041,.55,.043)
 box(hand,gold,0,.2,0,.33,.068,.1)
 ball(hand,gold,0,-.27,0,.067,.07,.069)
 box(hand,0xefffff,0,.88,0,.088,1.31,.034)
 box(hand,0x5b9dab,-.021,.88,.018,.028,1.3,.012)
 mesh(hand,cone,0xf9ffff,0,1.61,0,.057,.18,.021)
 return {root,rig,body,head,legs,arms,panels,tails,hand,type}
}
const player=fighter(0),opponents=[1,2,2,3,1,1,2].map(fighter)
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
function pose(f,x,y,size,time,action,age,run,damage=0){
 const {root,rig,body,head,arms,legs,hand,panels,tails,type}=f
 const joints=f.joints??=[body,head,hand,...arms.flatMap(a=>[a.u,a.e]),...panels]
 const dt=time-f.prevTime
 if(!f.prev)f.prev=joints.map(j=>j.quaternion.clone())
 if(!type)joints.forEach((j,i)=>f.prev[i].copy(j.quaternion))
 f.prevTime=time
 const hero=!type,side=hero?1:-1,r=clamp(run),cycle=time/(beat||.6)*(stage.bpm>125?.75:1),phase=cycle*2*PI
 const p=clamp(age/Math.min(.48,(beat||.6)*.98)),wind=smooth(p/.18)-smooth((p-.18)/.2)
 const strike=smooth((p-.08)/.29)*(1-smooth((p-.46)/.54)),wave=sin(PI*p)**2
 const move=k=>action===k?strike:0,stab=move('F'),guard=move('G')+move('C'),sweep=move('H'),duck=move('E')
 const hop=action==='J'?Math.abs(sin(PI*p))**1.45:0,slash=move('L')-move('R')
 const lean=.16*r+.24*stab+.18*sweep+.4*duck-.12*wind-.32*damage
 const lunge=.39*stab+.15*strike-.49*duck-.1*wind-.22*damage
 const down=.055*r*(1+cos(phase*2))+.13*wave+.17*duck
 root.visible=true;root.position.set(x-W/2,H/2-y,hero?150:0);root.scale.setScalar(size)
 rig.rotation.set(0,side*(1.18+.055*sin(phase)*r),0)
 rig.position.set(side*lunge,hop*.79-down,0)
 body.rotation.set(lean,side*(-.15-.16*r*sin(phase)+.22*wind-.28*slash+.22*sweep),.025*cos(phase))
 body.position.y=1+.018*sin(time*3)
 head.rotation.set(-lean*.76+.04*wind,side*.13,.04*sin(time*4))
 legs.forEach(({a,k,foot},i)=>{
  const sign=i?1:-1,u=((cycle+i*.5)%1+1)%1,v=clamp((u-.46)/.54)
  const swing=sin(PI*v)**2
  let z=r*(u<.46?.43-.86*u/.46:-.43+.86*smooth(v)-.12*sin(2*PI*v))
  z=z*(1-.8*strike)+sign*(.18*(1-r)+.48*strike)-.15*hop
  let h=.85-down-.28*swing*r-.21*hop*(1+sign*.65)
  const bend=Math.acos(Math.min(1,(h*h+z*z-.47**2-.42**2)/(2*.47*.42)))
  const angle=-Math.atan2(z,h)-Math.atan2(.42*sin(bend),.47+.42*cos(bend))
  a.rotation.set(angle,0,sign*.095);k.rotation.x=bend;foot.rotation.x=-angle-bend+.6*swing*r+.28*hop
  panels[i].rotation.set(.26+.32*r+.28*strike+.19*sign*sin(phase-.6)+.07*sin(time*7),0,.19*sign)
 })
 let shoulder=-.23-.42*sin(phase)*r-.18*wind-.98*stab-.51*strike-.51*guard+.32*duck
 let elbow=-.91-.17*cos(phase)*r+.7*stab-.49*guard-.38*wind
 arms[0].u.rotation.set(shoulder,-.12,-.2-.22*sweep)
 arms[0].e.rotation.set(elbow,0,.08)
 arms[1].u.rotation.set(.38+.67*sin(phase)*r+.55*strike-1.35*guard,0,.29)
 arms[1].e.rotation.set(-.69-.24*cos(phase)*r-.59*guard,0,.08)
 let blade=1.12+.1*cos(phase)*r+.14*sin(time*2)
 if(action==='L'||action==='R')blade+=(action==='L'?-1:1)*(1.25*wind-1.06*strike)
 blade+=.56*stab+.59*sweep-.94*guard+.32*duck-.62*hop
 hand.rotation.set(blade-shoulder-elbow-lean,.26,sweep*.66)
 if(hero&&dt>0&&dt<.14)joints.forEach((j,i)=>j.quaternion.slerp(f.prev[i],Math.exp(-dt*(i===2?38:30))))
 tails.forEach((geo,i)=>{
  let pos=geo.attributes.position
  for(let j=0;j<pos.count;j++){
   let v=Math.floor(j/3)/22,b=(j%3-1)*(i?.07:.092)*(1-.79*v**3)
   let flutter=sin(8*time-7*v+i)+.35*sin(13*time-11*v)
   pos.setXYZ(j,b+.24*v*sin(time*4-v*5+i),b*.88+v*(.124*flutter-(i?.26:.78)+.21*r+.19*strike),-v*((i?1.19+i*.23:.56)+.48*r+.25*wave)-.09*sin(v*PI))
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 })
}
function resize(){
 W=innerWidth;H=innerHeight;V=Math.min(W,H);aspect=W/H;D=Math.min(devicePixelRatio,1.35,1440/Math.max(W,H))
 for(let ctx of [paper,fx]){ctx.canvas.width=W*D;ctx.canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0)}
 gl.setPixelRatio(D);gl.setSize(W,H,false)
 Object.assign(cam,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});cam.updateProjectionMatrix()
 drawLand(mode==='menu'?4:stage.scene)
}
