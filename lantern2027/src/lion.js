// Hand-built lion head, embroidered saddle, individual articulated paws.
function lionArt(a){
 const b=a.body;b.clear()
 const satin=painted(512,512,c=>{
 c.fillStyle='#fff7f4';c.fillRect(0,0,512,512)
 for(let j=-1;j<10;j++)for(let i=-1;i<10;i++){
 let x=i*64+(j%2)*32,y=j*64;c.strokeStyle='#ddadac';c.lineWidth=3
 c.beginPath();for(let k=0;k<88;k++){let r=18+8*Math.sin(5*k*pi/43);c.lineTo(x+Math.cos(k*pi/43)*r,y+Math.sin(k*pi/43)*r)}c.stroke()
 c.beginPath();c.arc(x,y,9,0,pi*2);c.stroke()
 }
 });satin.repeat.set(2,1.15);satin.wrapS=satin.wrapT=T.RepeatWrapping
 const silk=a.silk=new T.MeshStandardMaterial({map:satin,color:0xef1027,roughness:.37,bumpMap:satin,bumpScale:.012})
 const metalTex=painted(256,256,c=>{
 let g=c.createLinearGradient(0,0,72,256)
 for(let [n,v] of [[0,'#ffe5a1'],[.21,'#f8ad33'],[.29,'#fffbd0'],[.34,'#ffd77b'],[.53,'#c06112'],[.62,'#913608'],[.67,'#ffbb3a'],[.82,'#ffde7c'],[1,'#cc6721']])g.addColorStop(n,v)
 c.fillStyle=g;c.fillRect(0,0,256,256)
 for(let [x,y,r] of [[63,83,42],[201,54,32],[166,194,28]]){let s=c.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,'#ffffef');s.addColorStop(1,'#fffbb800');c.fillStyle=s;c.fillRect(0,0,256,256)}
 })
 const brass=new T.MeshMatcapMaterial({matcap:metalTex}),velvet=0x8e071d,grass=0x008773
 const wool=a.wool=new T.MeshStandardMaterial({color:0xfff4dc,roughness:.96,emissive:0x804d3a}),glassy=new T.MeshStandardMaterial({color:0x24141c,roughness:.16})
 const bright=new T.MeshBasicMaterial({color:0xfffef1}),round=new T.SphereGeometry(.5,32,20)
 const orb=(p,c,...args)=>mesh(p,round,c,...args)
 let locks=new Map()
 function fluff(p,x,y,z,w,h,d,tilt=0,n=120,len=.045){
  let f=ball(p,wool,x,y,z,w,h,d);f.rotation.z=tilt
  if(!locks.has(p))locks.set(p,[])
  const pts=locks.get(p),s=Math.sin(tilt),c=Math.cos(tilt)
  function pt(X,Y,Z){pts.push(x+c*X-s*Y,y+s*X+c*Y,z+Z)}
  for(let i=0;i<n;i++){
   let t=i*2.39996,v=2*i/n-1,u=Math.sqrt(1-v*v),rx=u*Math.sin(t),rz=u*Math.cos(t)
   let X=rx*w*.485,Y=v*h*.485,Z=rz*d*.485,l=(.39+rand()*.76)*len,k=.013+rand()*.012
   pt(X+k*Math.cos(t),Y+k*.24,Z-k*Math.sin(t));pt(X-k*Math.cos(t),Y-k*.24,Z+k*Math.sin(t))
   pt(X+l*(rx+.42*(rand()-.5)),Y+l*(v-.52),Z+l*(rz+.28*(rand()-.5)))
  }
  return f
 }
 function trim(p,col,r,...pts){
 let curve=new T.CatmullRomCurve3(pts.map(q=>new V(...q)))
 return mesh(p,new T.TubeGeometry(curve,Math.max(10,pts.length*4),r,7,false),col,0,0,0,1,1,1)
 }
 function loop(p,col,x,y,z,r,thick,tilt=0){let m=mesh(p,new T.TorusGeometry(r,thick,9,40),col,x,y,z,1,1,1);m.rotation.x=tilt;return m}
 function tassel(p,x,y,z){
 ball(p,brass,x,y,z,.095,.103,.095)
 mesh(p,new T.CylinderGeometry(.026,.063,.204,9),brass,x,y-.139,z,1,1,1)
 }
 const h=a.crown=group(b,0,1.96,.39),saddle=a.tail=group(b,0,0,-.41)
 a.feet=[];a.hind=[];a.eyes=[];a.ears=[]
 const shell=orb(h,silk,0,.05,-.08,2.35,1.94,1.97)
 orb(saddle,silk,0,1,-.22,1.55,1.28,2.42)
 for(let d of [-1,1]){
 for(let back of [false,true]){
 let foot=group(b,d*.46,.02,back?-1.12:.49)
 ;(back?a.hind:a.feet).push(foot);foot.rest=foot.position.z
 ball(foot,silk,0,.56,0,.56,.84,.59)
 ball(foot,brass,0,.151,.07,.463,.31,.565)
 ball(foot,velvet,0,.056,.065,.49,.106,.595)
 fluff(foot,0,.326,0,.56,.178,.564,0,140)
 disc(foot,brass,0,.448,0,.54,.055,.54)
 }
 }
 // Draped brocade and scalloped hems, formed over the rounded back.
 const geo=new T.PlaneGeometry(1,1,32,28),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
 let u=pos.getX(i)*2,v=pos.getY(i)+.5
 pos.setXYZ(i,.86*Math.sin(u*1.61)*(1-.19*v*v),1.03+.68*Math.cos(u*1.82)-.31*v*v+.05*Math.sin(v*12)*u*u,.49-1.9*v)
 }
 geo.computeVertexNormals();silk.side=T.DoubleSide
 mesh(saddle,geo,silk,0,0,0,1,1,1)
 for(let d of [-1,1]){
 for(let j=0;j<3;j++){
 let line=[];for(let i=0;i<=12;i++){let v=i/12;line.push([d*.87*(1-.19*v*v),.866+.064*j-.31*v*v+.047*Math.sin(12*v),.49-1.9*v])}
 trim(saddle,j===1?grass:brass,.033,...line)
 }
 for(let j=0;j<=8;j++){let v=j/8;tassel(saddle,d*.873*(1-.19*v*v),.824-.31*v*v+.047*Math.sin(12*v),.49-1.9*v)}
 for(let j=0;j<5;j++){let z=.21-.314*j;trim(saddle,brass,.015,[d*.65,1.45,z],[d*.8,1.33,z-.089],[d*.866,1.18,z],[d*.835,1.16,z+.094])}
 }
 for(let j=0;j<3;j++){
 let line=[];for(let i=-9;i<=9;i++){let u=i/9;line.push([.71*Math.sin(1.61*u),.71+.68*Math.cos(u*1.82)+.05*j,-1.435+.055*j])}
 trim(saddle,j===1?grass:brass,.034,...line)
 }
 for(let j=-4;j<=4;j++)tassel(saddle,j*.151,.85-.018*j*j,-1.239)
 let puff=a.puff=group(saddle,0,1.24,-1.38)
 orb(puff,brass,0,.02,0,.37,.35,.32);fluff(puff,0,.188,-.137,.44,.49,.46,0,520,.07)
 for(let j=0;j<22;j++){let r=2*pi*j/22;fluff(h,Math.sin(r)*.97,-.696,Math.cos(r)*.748-.105,.46,.32,.432,0,82)}
 const horn=group(h,0,1.032,-.22);horn.rotation.x=-.25
 for(let j=0;j<3;j++)mesh(horn,new T.CylinderGeometry(.143-j*.054,.23-j*.06,.195,32),brass,0,.092+j*.145,0,1,1,1)
 mesh(horn,new T.ConeGeometry(.097,.225,32),brass,0,.546,0,1,1,1)
 for(let j=0;j<10;j++)fluff(horn,.19*Math.cos(j*.628),0,.19*Math.sin(j*.628),.205,.144,.218,0,43)
 // Back of the head, fully modeled curling cloud motifs.
 const back=group(h,0,.04,-.037);back.rotation.y=pi
 const surface=(x,y)=>.99*Math.sqrt(Math.max(.04,1-(x/1.18)**2-(y/.98)**2))+.047
 const curve=(p,c,r,points)=>trim(p,c,r,...points.map(([x,y])=>[x,y,surface(x,y)]))
 for(let d of [-1,1]){
 for(let j=0;j<3;j++){let y=.69-.045*j;curve(back,j===1?grass:brass,.017,[[0,y],[d*.21,y+.035],[d*.42,y-.04],[d*.57,y-.14]])}
 let edge=[[0,.65],[d*.25,.48],[d*.41,.43],[d*.65,.24],[d*.69,.01],[d*.53,-.2],[d*.3,-.29],[d*.15,-.41],[0,-.47]]
 curve(back,brass,.047,edge);curve(back,grass,.029,edge.map(([x,y])=>[x*.85,y*.84]))
 curve(back,brass,.033,[[0,.28],[d*.17,.08],[d*.36,.02],[d*.44,.14],[d*.34,.24],[d*.245,.18],[d*.3,.124]])
 curve(back,brass,.029,[[d*.16,-.16],[d*.23,-.39],[d*.52,-.465],[d*.83,-.322],[d*.931,-.07],[d*.849,.017],[d*.8,-.048]])
 let ear=group(h,d*.98,.723,-.251);a.ears.push(ear);ear.rotation.z=-d*.79;ear.rotation.y=d*.182
 orb(ear,silk,0,.055,0,.79,.867,.496);orb(ear,velvet,0,.076,.138,.58,.596,.319)
 for(let i=0;i<13;i++){let r=i*pi*2/13;fluff(ear,.31*Math.sin(r),.064+.373*Math.cos(r),.155,.228,.213,.214,0,63)}
 orb(ear,brass,0,.08,-.241,.338,.35,.08)
 orb(ear,grass,0,.08,-.277,.235,.238,.06)
 // Golden orbital rims and soft lifted eyebrows.
 let eye=group(h,d*.566,.14,.71);eye.rotation.y=d*.264;a.eyes.push(eye)
 orb(eye,velvet,0,0,0,1.027,1.084,.502)
 orb(eye,0xffedcc,0,0,.082,.904,.961,.432)
 loop(eye,brass,0,0,.203,.411,.042)
 orb(eye,0x703416,0,0,.202,.713,.762,.342)
 orb(eye,glassy,-d*.025,-.004,.265,.633,.671,.345)
 orb(eye,bright,-.13,.136,.407,.181,.196,.053);orb(eye,bright,.108,-.123,.422,.078,.079,.029)
 for(let i=0;i<=10;i++){
 let t=i/10,r=.19+t*2.7
 fluff(eye,d*.488*Math.cos(r),-.49*Math.sin(r),.148,.188,.156,.179,0,56)
 let width=.18+.151*Math.sin(t*pi)
 fluff(eye,d*(-.405+t*.92),.326+.221*Math.sin(t*2.1)+.108*t,.175,width+.05,width,.286,d*.51,109,.072)
 }
 fluff(h,d*.316,.053,1.067,.291,.291,.285,0,185)
 fluff(h,d*1.097,-.118,.28,.379,.39,.375,0,288,.065)
 orb(h,silk,d*.757,-.324,.536,.739,.558,.575)
 curve(h,brass,.033,[[d*.92,-.16],[d*1,-.36],[d*.88,-.49],[d*.77,-.454]])
 let nose=group(h,d*.21,-.214,1.009);nose.rotation.z=d*.37
 orb(nose,grass,0,0,0,.411,.245,.231);orb(nose,brass,0,.034,.079,.275,.166,.115);orb(nose,velvet,0,.044,.144,.153,.095,.042)
 }
 orb(back,brass,0,.008,1.043,.41,.44,.106);orb(back,grass,0,.012,1.091,.302,.32,.094)
 for(let j=0;j<6;j++){let f=j*pi/3;orb(back,brass,.097*Math.cos(f),.097*Math.sin(f),1.143,.093,.092,.026)}
 let pearl=group(h,0,.653,.695);pearl.rotation.x=-.531
 orb(pearl,brass,0,0,0,.484,.484,.21);orb(pearl,0xdfeef6,0,0,.056,.35,.35,.225);orb(pearl,bright,-.051,.036,.17,.081,.086,.024)
 for(let d of [-1,1])trim(h,brass,.024,[0,.02,.936],[d*.174,.177,.913],[d*.149,.33,.885],[d*.071,.315,.903],[d*.087,.245,.931])
 orb(h,silk,0,-.208,1.016,.304,.268,.268)
 const jaw=a.jaw=group(h,0,-.525,.68)
 orb(jaw,silk,0,-.178,.111,1.423,.547,.735);orb(jaw,0x440f1a,0,-.1,.195,1.299,.527,.662)
 orb(jaw,0xff6683,0,-.245,.513,.456,.258,.159)
 for(let d of [-1,1])for(let j=0;j<2;j++)orb(jaw,porcelain,d*(.116+j*.191),.018,.498-j*.051,.201,.195,.104)
 for(let d of [-1,1])for(let j=0;j<10;j++){
 let v=j/9
 fluff(h,d*(.043+.884*v),-.378-.132*Math.sin(v*pi*.94),1.113-.409*v*v,.283,.25+.071*Math.sin(v*pi),.278,d*(v-.42),98,.055)}
 const beard=a.beard=group(h,0,-.923,.72)
 for(let k=-5;k<=5;k++)fluff(beard,k*.085,-.126+.029*Math.abs(k),.078,.195,.525-.049*Math.abs(k),.236,k*.083,139,.068)
 for(let [p,points] of locks){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals()
 let mat=new T.MeshBasicMaterial({color:0xffefd8,side:T.DoubleSide,transparent:true,opacity:.34,depthWrite:false})
 let hair=new T.Mesh(g,mat);p.add(hair)
 }
 // Keep independent animation hinges when batching the trim.
 for(let node of [h,back,saddle,...a.ears,...a.eyes,beard,jaw,...a.feet,...a.hind])batchLocal(node)
}
function batchLocal(node){
 const parts=new Map()
 for(let q of node.children)if(q.isMesh&&!q.isInstancedMesh&&!q.material.transparent){
 const id=q.geometry.uuid+q.material.uuid;if(!parts.has(id))parts.set(id,[]);parts.get(id).push(q)}
 for(let group of parts.values())if(group.length>2){
 let m=new T.InstancedMesh(group[0].geometry,group[0].material,group.length)
 group.forEach((q,i)=>{q.updateMatrix();m.setMatrixAt(i,q.matrix);q.removeFromParent()})
 m.castShadow=m.receiveShadow=true;node.add(m)}
}
function danceSteps(){
 let moving=state===1&&!paused&&(keys.size||dir.lengthSq()||run>0),swing=moving?Math.sin(clock*14):0
 for(let [j,foot] of [...hero.feet,...hero.hind].entries()){
 let stride=(j===0||j===3?1:-1)*swing
 foot.position.z=foot.rest+stride*.237;foot.position.y=.016+.147*Math.max(0,stride);foot.rotation.x=stride*.204
 }
 hero.puff.rotation.x=.18*Math.sin(clock*7)
 hero.ears.forEach((q,j)=>q.rotation.z=(j?1:-1)*(-.81+.063*Math.sin(clock*6+j*.7)))
 hero.eyes.forEach(e=>e.scale.y=1-.89*Math.pow(Math.max(0,Math.cos(clock*1.68)),165))
 hero.jaw.position.y=-.551-.038*Math.sin(clock*(moving?15:4))
 hero.crown.rotation.x=-.05+.045*Math.sin(clock*(moving?13:3));hero.crown.rotation.z=.05*Math.sin(clock*5)
 hero.tail.rotation.y=.14*Math.sin(clock*(moving?11:4));hero.beard.rotation.x=.16*Math.sin(clock*10)
}
