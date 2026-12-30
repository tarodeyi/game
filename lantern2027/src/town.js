const floorColors=['#b96b50','#514266','#adcadd','#733244']
const timber=0x56243a, lacquer=0xa81728, tile=0x19334b, honey=0xffbe58, jade=0x148b84, porcelain=0xffedcd
const softLight=new T.MeshBasicMaterial({color:0xffde89}),amber=new T.MeshBasicMaterial({color:0xff9137})
function painted(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const aura=painted(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);[1,.62,.25,.075,0].forEach((a,i)=>g.addColorStop(i/4,'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,128,128)})
const halos={}
function glow(p,x,y,z,r,color=0xff8127,opacity=.38){
 const key=color+':'+opacity
 const s=new T.Sprite(halos[key]??=new T.SpriteMaterial({map:aura,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity}))
 p.add(s);s.position.set(x,y,z);s.scale.set(r,r,1);return s
}
const contact=new T.MeshBasicMaterial({map:aura,color:0x230c24,transparent:true,opacity:.84,depthWrite:false})
function ao(p,x,z,w,d,h=.039){let a=mesh(p,plane,contact,x,h,z,w,d,1);a.rotation.x=-pi/2;return a}
function rod(p,col,x1,y1,z1,x2,y2,z2,r){
 let v=new V(x2-x1,y2-y1,z2-z1),m=disc(p,col,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,v.length(),r)
 m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return m
}
function lantern(p,x,y,z,size=1,lit=true){
 const a=group(p,x,y,z);a.scale.setScalar(size)
 ball(a,0xf02b1c,0,0,0,1.08,1.23,1.08)
 for(let j=0;j<5;j++){let r=hoop(a,0xff8120,0,0,0,1.08);r.scale.y=1.227;r.scale.z=.31;r.rotation.y=j*pi/5}
 for(let k of [-1,1]){disc(a,honey,0,.557*k,0,.65,.1,.65);disc(a,wood,0,.63*k,0,.48,.08,.48)}
 disc(a,gold,0,-.83,0,.05,.38,.05);ball(a,gold,0,-.85,0,.15,.18,.15);disc(a,red,0,-1.15,0,.13,.49,.13)
 if(lit)glow(a,0,0,.36,3.4,0xff6521,.53)
 return a
}
function glyph(p,text,x,y,z,width,height,fg='#ffdf94',bg='#821826',vertical=false){
 const map=painted(vertical?160:640,vertical?640:186,(c,w,h)=>{
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(8,8,w-16,h-16);c.lineWidth=2;c.strokeRect(15,15,w-30,h-30)
 c.fillStyle=fg;c.font='bold '+(vertical?108:127)+'px KaiTi,STKaiti,serif';c.textAlign='center';c.textBaseline='middle'
 if(vertical)[...text].forEach((ch,i)=>c.fillText(ch,w/2,36+(i+.5)*(h-72)/text.length));else c.fillText(text,w/2,h*.52,w-52)
 })
 return mesh(p,plane,new T.MeshBasicMaterial({map}),x,y,z,width,height,1)
}
function road(t){
 const map=painted(1024,1664,(c,w,h)=>{
 c.fillStyle=floorColors[t];c.fillRect(0,0,w,h)
 const line=(x,y,u,v,col,width=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 const ribbon=(x,b,col)=>{c.fillStyle=col;c.fillRect(x,0,b,h)}
 for(let j=0;j<26;j++)for(let k=-1;k<9;k++){
 let x=k*128+(j%2)*64,y=j*64
 c.fillStyle='rgba(255,210,156,'+rand()*.10+')';c.fillRect(x,y,128,64)
 line(x,y,x+128,y,'#361c3b35',2);line(x,y+1,x,y+64,'#2c16322b',2)
 line(x,y+3,x+128,y+3,'#ffe0a927',2)
 if(t===1)for(let g=0;g<6;g++){let j=y+rand()*64;line(x,j,x+rand()*126,j,'#21183926',2)}
 }
 if(t===2){
 for(let i=0;i<300;i++){c.fillStyle='#e4ffff39';c.beginPath();c.arc(rand()*w,rand()*h,10+rand()*30,0,pi*2);c.fill()}
 for(let i=0;i<20;i++){let x=512+150*Math.sin(i*.48);c.fillStyle='#637faf50';c.beginPath();c.roundRect(x-118,i*85,236,80,23);c.fill()}
 }else{
 if(t!==1){
 let g=c.createLinearGradient(345,0,679,0);g.addColorStop(0,'#9b1730');g.addColorStop(.48,t===0?'#d33230':'#bd223b');g.addColorStop(1,'#96152b')
 ribbon(345,334,g)
 for(let i=0;i<31;i++)for(let j=0;j<6;j++){c.strokeStyle='#ffb15421';c.lineWidth=2;c.beginPath();c.arc(370+j*56,i*56,27,pi,2*pi);c.stroke()}
 for(let d of [-1,1]){
 for(let x of [140,145,164])ribbon(512+d*x-1,3,'#f8b95c')
 for(let i=0;i<53;i++){let x=512+d*155,y=i*32;line(x-8,y,x+8,y+16,'#ffc977',3);line(x+8,y+16,x-8,y+32,'#ffc977',3)}
 }
 }
 for(let d of [-1,1]){for(let j=0;j<3;j++)ribbon(512+d*(470+j*6),2,'#ffca7b');for(let i=0;i<26;i++){c.strokeStyle='#ffc274';c.strokeRect(512+d*453-8,i*64,16,16)}}
 }
 for(let i=0;i<330;i++){let x=rand()*w,y=rand()*h;c.save();c.translate(x,y);c.rotate(rand()*pi);c.fillStyle=['#ffc46599','#fb4545bb','#ffe3ac99'][i%3];c.fillRect(0,0,3+rand()*4,4+rand()*8);c.restore()}
 let edge=c.createLinearGradient(0,0,w,0);for(let [s,a] of [[0,.6],[.13,.12],[.36,0],[.64,0],[.87,.12],[1,.6]])edge.addColorStop(s,'rgba(34,10,42,'+a+')')
 c.fillStyle=edge;c.fillRect(0,0,w,h)
 for(let j=0;j<5;j++)for(let d of [-1,1]){let x=512+d*465,y=j*360+110,g=c.createRadialGradient(x,y,0,x,y,171);g.addColorStop(0,'#ffb34488');g.addColorStop(1,'#ffbc5600');c.fillStyle=g;c.fillRect(x-180,y-180,360,360)}
 })
 return new T.MeshStandardMaterial({map,roughness:.87})
}
function eave(p,x,y,z,w,d,t){
 let a=group(p,x,y,z),col=t===2?0xc1deeb:t===3?0xdd7020:tile
 box(a,wood,0,-.19,0,w-.4,.43,d*.8);box(a,gold,0,-.18,d*.42,w,.09,.16)
 for(let j=0;j<4;j++){let width=w-j*.56;box(a,col,0,j*.21,0,width,.245,d-j*.49)
 for(let s of [-1,1]){let b=box(a,col,s*(width*.5-.06),j*.21+.16,0,.83,.24,d-j*.49);b.rotation.z=s*.42}}
 for(let k=-Math.floor(w/.73);k<=Math.floor(w/.73);k++){let x=k*.34;rod(a,t===2?white:t===3?gold:0x276077,x,.09,d*.51,x*.82,.85,.22,.092)}
 box(a,t===2?white:gold,0,.87,0,w-1.25,.13,.22)
 for(let s of [-1,1]){rod(a,honey,s*(w/2-.7),.85,0,s*(w/2+.18),1.23,0,.12);ball(a,honey,s*(w/2+.18),1.22,0,.24,.24,.24)}
}
function palace(w,t){
 if(t===1){waterside(w);return}if(t===2)firs(w);if(t===3)treasury(w);let back=group(w,0,0,-14.4)
 for(let k=-2;k<=2;k++){
 let x=k*5.8,z=-2-Math.abs(k)*1.5,h=k===0?6:3.5+Math.abs(k%2)
 box(back,t===2?0x3b526d:timber,x,h/2,z,5.78,h,4)
 for(let i=-2;i<=2;i++){box(back,amber,x+i,2.8,z+2.02,.78,1.82,.04);box(back,wood,x+i,2.8,z+2.06,.08,1.82,.06)}
 eave(back,x,h,z,6.35,3.6,t)
 }
 if(t!==1){
 for(let s of [-1,1]){let x=4.3*s;disc(back,lacquer,x,2.5,1.3,.68,5,.68);for(let y of [.29,.65,4.45])disc(back,gold,x,y,1.3,.87,.2,.87)
 glyph(back,s<0?'瑞狮献彩':'福满人间',x,2.25,1.7,.76,3.35,'#ffdb82','#b21923',true)
 lantern(back,3*s,3.42,1.5,1.05)}
 eave(back,0,5,1.1,12,3.62,t);box(back,wood,0,4.34,1.5,9.8,.94,.72)
 glyph(back,titles[t],0,4.18,2.85,4.14,1.21,'#ffdb7e','#143a44')
 }else{
 for(let d of [-1,1]){let a=group(back,d*4,.04,-.6);ball(a,timber,0,0,0,5.4,1.15,1.87);box(a,wood,0,.8,0,2.9,1.38,1.4);eave(a,0,1.55,0,3.35,2.4,t);for(let j of [-1,0,1])lantern(a,j,1,.87,.54)}
 }
}
function blossom(p,x,y,z,s){
 let a=group(p,x,y,z);a.scale.setScalar(s)
 rod(a,timber,0,0,0,.22,2.8,0,.29)
 for(let k=0;k<5;k++){let u=Math.sin(k*2.4),v=Math.cos(k*2.4),h=2.85+.46*Math.sin(k*4);rod(a,timber,.1,1.68,0,u,h,v,.13)
 for(let j=0;j<7;j++)ball(a,[0xf46074,0xffa488,0xffc3ad,0xc92256][(j+k)%4],u+.47*Math.sin(j*3),h+.47*Math.cos(j*2),v+.53*Math.sin(j),.78,.72,.84)}
}
function streets(w,t){
 palace(w,t)
 let base=mesh(w,plane,road(t),0,0,0,16.25,26.4,1);base.rotation.x=-pi/2
 if(t===0||t===3)for(let z of [-9,0,9])stamp(w,t===0?seal:coinSeal,0,.017,z,3.53)
 if(t===3)for(let r of [5.35,5.62,8.58,8.76])mesh(w,new T.TorusGeometry(r/2,.034,6,80),gold,0,.018,0,1,1,1).rotation.x=pi/2
 if(t===1){box(w,0x114568,0,-.36,0,48,.4,49);for(let k=0;k<120;k++)box(w,k%2?0x248dae:0xff9e63,rand()*30-15,-.128,rand()*36-18,.12+rand(),.02,.044)}
 else box(w,t===2?0x85a6c4:0x49192b,0,-.42,0,50,.64,48)
 for(let d of [-1,1]){
 let x=d*8.18
 box(w,t===2?white:timber,x,.14,0,.25,.28,26.45);box(w,honey,x,.31,0,.27,.05,26.45)
 for(let j=-3;j<=3;j++){
 let a=group(w,x,0,j*3.85);a.rotation.y=-d*pi/2
 if(t===1){
 disc(a,wood,0,.55,0,.29,1.1,.29);disc(a,gold,0,1,0,.38,.17,.38);lantern(a,0,1.55,0,.66)
 box(a,wood,0,.6,0,3.88,.1,.1)
 if(j%2===0){let f=group(a,0,0,-2.2);f.rotation.y=.35;ball(f,wood,0,.05,0,4.8,.75,1.46);for(let k of [-1,0,1])lantern(f,k,.77,0,.62)}
 }else if(t===3){
 disc(a,lacquer,0,2.47,-.74,1.06,4.94,1.06);for(let y of [.26,.59,4.32,4.76])disc(a,gold,0,y,-.74,1.52,.21,1.52)
 for(let k=-1;k<=1;k++)box(a,k===0?gold:wood,0,1.05+.26*k,-.96,3.86,.18,.2)
 box(a,wood,0,4.95,-.76,3.91,.4,1.4);lantern(a,0,3.55,.05,.79)
 }else{
 let b=group(a,0,0,-2.15)
 box(b,t===2?0x38506a:wood,0,1.9,0,3.87,3.8,3.1)
 box(b,softLight,0,2.13,1.57,3.37,2.04,.06)
 for(let k=-4;k<=4;k++)box(b,timber,k*.42,2.13,1.65,.07,2.13,.09)
 for(let y of [1.48,2.68])box(b,timber,0,y,1.65,3.6,.09,.1)
 eave(b,0,3.76,0,4.15,4.18,t)
 box(a,timber,0,.55,-.33,3.69,.91,1.1);box(a,0xf1a04b,0,1,-.26,3.76,.14,1.22)
 if(t===0){
 for(let k=-3;k<=3;k++){let q=box(a,k%2?j%2?0xb42529:jade:porcelain,k*.52,2.83,-.17,.53,.14,1.67);q.rotation.x=.3;ball(a,q.material,k*.52,2.54,.61,.54,.47,.18)}
 for(let k=-2;k<=2;k++){disc(a,0xc45d21,k*.55,1.14,-.07,.52,.14,.52);ball(a,j%2?0xff8c0d:porcelain,k*.55,1.32,-.07,.44,.35,.44)}
 }else{box(a,white,0,1.19,-.24,3.74,.28,1.29);if(j%2)blossom(a,0,.7,-.28,.77)}
 lantern(a,1.38,2.04,.57,.66)
 }
 }
 for(let j of [-1,1])blossom(w,d*9.45,0,j*12.85,t===1?.77:1.15)
 }
 for(let j of [-1,1]){
 let z=13.24*j;box(w,wood,0,.2,z,16.5,.4,.3);box(w,gold,0,.43,z,16.56,.07,.34)
 for(let k=-4;k<=4;k++){let x=k*1.93;box(w,lacquer,x,.53,z,.24,1.15,.24);ball(w,honey,x,1.12,z,.34,.36,.34)}
 }
 if(t===0)for(let j=-8;j<=8;j++){let x=j*.94,y=5.4+.023*x*x;box(w,timber,x,y,-11,.98,.055,.06).rotation.z=.046*x;if(j%2===0&&Math.abs(j)>2)lantern(w,x,y-.49,-11,.67)}
}
function batch(a){
 a.updateWorldMatrix(true,true);let groups=new Map(),inverse=a.matrixWorld.clone().invert()
 a.traverse(m=>{if(!m.isMesh||m.material.transparent||m.isInstancedMesh)return
 let k=m.geometry.uuid+':'+m.material.uuid;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m)})
 for(let set of groups.values())if(set.length>3){let m=set[0],inst=new T.InstancedMesh(m.geometry,m.material,set.length)
 set.forEach((q,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,q.matrixWorld));q.removeFromParent()});inst.castShadow=true;inst.receiveShadow=true;a.add(inst)}
}
function makeTown(t){
 let w=worlds[t],a=group(w);streets(a,t);distant(a,t);city(a,t);prepareTown(a,t)
 if(t===2)for(let i=0;i<85;i++)particles.push({a:ball(w,white,rand()*18-9,rand()*10,rand()*30-15,.088,.088,.088),t,i})
 if(t===1)for(let i=0;i<3;i++){let a=group(w,(i-1)*4.25,5,-14.7);particles.push({a,t,i});for(let j=0;j<25;j++){let q=group(a);q.rotation.z=2*pi*j/25;box(q,new T.MeshBasicMaterial({color:[0xffcb47,0xff659e,0x59ffff][i]}),0,1.6,0,.08,.74,.08)}a.rotation.x=-.45}
}


function distant(w,t){
 const az=[0x79354b,0x162344,0x42537b,0x70223c][t]
 for(let d of [-1,1])for(let j=-3;j<=3;j++){
 let x=d*(13.5+Math.sin(j)*1.2),z=j*5.3
 if(t===1){let a=group(w,x,0,z);ball(a,0x351834,0,.26,0,2.03,.68,4.57);for(let k of [-1,0,1])lantern(a,0,1,k,.64,false);continue}
 box(w,az,x,1.45,z,5.15,3,5.18);box(w,t===2?0x82a2c2:tile,x,3.22,z,5.59,.42,5.51)
 for(let k=-3;k<=3;k++)box(w,t===2?white:0x24495b,x+k*.7,3.54,z,.52,.22,5.47)
 }
}

function waterside(w){
 for(let i=0;i<11;i++){
 let x=(i-5)*3.45,h=1.4+2.3*(.5+.5*Math.sin(i*3.14/2)),z=-26-(i%3)
 box(w,0x242048,x,h/2,z,3.67,h,4)
 for(let j=0;j<5;j++)box(w,j%2?amber:softLight,x-1.25+j*.6,h*.55,z+2.02,.29,.64,.05)
 eave(w,x,h,z,3.8,3.7,1)
 }
 for(let d of [-1,1]){let a=group(w,d*5,.02,-17.6);a.rotation.y=d*.32;ball(a,timber,0,0,0,5.5,1.22,2.12);box(a,wood,0,.85,0,2.7,1.36,1.37);eave(a,0,1.6,0,3.31,2.55,1);for(let j of [-1,0,1])lantern(a,j,1,.87,.56)}
 for(let j=0;j<60;j++){
 let x=rand()*20-10,z=-13.9-rand()*9
 box(w,j%4?0x3388af:0xffc478,x,-.117,z,.21+rand()*.9,.02,.053)
 }
 for(let j=0;j<12;j++){
 let a=group(w,Math.sin(j*39)*8,.02,-13.88-j*.77)
 box(a,0xf14a25,0,.16,0,.46,.31,.48);box(a,softLight,0,.36,0,.32,.17,.32);glow(a,0,.4,0,2.16,0xffb23c,.75)}
}
function treasury(w){
 let a=group(w,0,0,-14.35)
 for(let i=0;i<5;i++)box(a,i%2?gold:0xf7a624,0,.18+i*.36,.84-i*.29,11-1.6*i,.36,1.08)
 ball(a,0xffac0f,0,2.4,-.5,5.56,1.95,2.5)
 ball(a,0xffd544,0,3.1,-.56,3.29,1.82,1.92)
 for(let d of [-1,1]){let m=ball(a,0xffb32d,d*2.28,2.96,-.46,1.47,2.69,2.39);m.rotation.z=-.69*d}
 glow(a,0,3.5,.68,6.6,0xffb72c,.42)
 for(let d of [-1,1])for(let j=0;j<4;j++){let p=group(a,d*(3.3+j*1.3),0,-.81);for(let k=0;k<=j*2;k++)disc(p,k%2?gold:0xf69616,0,.25+k*.24,0,1.67,.22,1.67)}
}
function firs(w){
 for(let d of [-1,1])for(let i=0;i<4;i++){
 let a=group(w,d*(5.6+i*1.72),0,-14.18);a.scale.setScalar(i%2?.99:1.32)
 for(let j=0;j<3;j++){mesh(a,cone,0x15606d,0,1.04+j*1.04,0,3-j*.68,2.91,3-j*.68);mesh(a,cone,0xeefaff,0,1.28+j*1.04,0,2.82-j*.68,2.86,2.82-j*.68)}
 }
}



