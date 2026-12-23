'use strict'
const $=s=>document.getElementById(s),app=$('app'),ctx=$('fx').getContext('2d')
const R=new T.WebGLRenderer({canvas:$('gl'),antialias:true,alpha:false}),scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,70)
scene.background=new T.Color(0x42192a)
const sun=new T.DirectionalLight(0xffeed5,2.54),rim=new T.DirectionalLight(0xaedcff,3.15),fire=new T.PointLight(0xff6412,0,7)
sun.position.set(-5,8,6);rim.position.set(4,4,-4)
scene.add(sun,rim,fire,new T.HemisphereLight(0xfff6ff,0xffb8a2,1.52))
// Soft contact shadows and additive halos share a radial map.
const radial=document.createElement('canvas');radial.width=radial.height=64
const pen=radial.getContext('2d'),grad=pen.createRadialGradient(32,32,0,32,32,32)
grad.addColorStop(0,'white');grad.addColorStop(.5,'rgba(255,255,255,.35)');grad.addColorStop(1,'transparent')
pen.fillStyle=grad;pen.fillRect(0,0,64,64)
const soft=new T.CanvasTexture(radial),sprites=[]
let spriteCount=0
function lightSpot(x,y,z,w,h,c,alpha,shadow=false){
 let m=sprites[spriteCount++]
 if(!m){m=new T.Sprite(new T.SpriteMaterial({map:soft,depthWrite:false}));scene.add(m);sprites.push(m)}
 m.material.blending=shadow?T.NormalBlending:T.AdditiveBlending
 m.material.color.set(c);m.material.opacity=alpha;m.position.set(x,y,z);m.scale.set(w,h,1);m.visible=true
}
let backdrop=false;const night=new T.Color(0x19203a);let W,H,ratio,speedScale=1
function resize(){
 W=app.clientWidth;H=app.clientHeight;ratio=Math.min(devicePixelRatio,2)*speedScale
 R.setPixelRatio(ratio);R.setSize(W,H,false);$('fx').width=W*ratio;$('fx').height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
 cam.aspect=W/H
}
addEventListener('resize',resize);resize()
// Reusable drawing batches. Sizes are full diameters.
const {sin,cos,PI,abs,min,max,random}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t
const starPath=new T.Shape()
for(let i=0;i<10;i++){let a=i*PI/5,r=i%2?.24:.5;starPath[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}starPath.closePath()
const batches={},obj=new T.Object3D(),color=new T.Color(),root=new T.Matrix4(),mat=new T.Matrix4()
function batch(k,geo,n=256,style=0){
 let m=new T.InstancedMesh(geo,style===1?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:style===2?.19:.45,metalness:style===2?.36:.025,transparent:style===3,opacity:style===3?.72:1}),n)
 m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);batches[k]=m
}
batch('o',new T.SphereGeometry(.5,28,18),300)
// Velvet edge light and soft ambient shade below the beard, in local coat space.
batch('coat',new T.SphereGeometry(.5,48,32),2)
batches.coat.material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vSuit;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSuit=position*2.;')
 shader.fragmentShader='varying vec3 vSuit;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
 'float beard=exp(-dot((vSuit.xy-vec2(0.,.56))*vec2(2.7,4.),(vSuit.xy-vec2(0.,.56))*vec2(2.7,4.)));',
 'float piping=pow(1.-max(0.,vSuit.z),2.5);',
 'outgoingLight*= (1.-.38*beard)*(.65+.35*smoothstep(-.75,.45,vSuit.y));',
 'outgoingLight+=vec3(.23,.068,.025)*piping;',
 'outgoingLight+=vec3(.27,.074,.046)*exp(-28.*distance(vSuit.xy,vec2(-.58,.46)));',
 '#include <opaque_fragment>'].join('\n'))
}
batch('s',new T.SphereGeometry(.5,10,8),600)
batch('l',new T.SphereGeometry(.5,10,8),350,1)
batch('b',new RoundedBoxGeometry(1,1,1,1,.09),1400)
batch('m',new RoundedBoxGeometry(1,1,1,2,.14),200,2)
batch('c',new T.CylinderGeometry(.5,.5,1,24),220,2)
batch('p',new T.ConeGeometry(.5,1,12),200)
batch('ice',new T.ConeGeometry(.5,1,6),150,3)
batch('t',new T.ExtrudeGeometry(starPath,{depth:.12,bevelThickness:.04,bevelSize:.028,bevelSegments:2}),320,2)
batch('ring',new T.TorusGeometry(.46,.045,8,40),80,2)
function pose(x,y,z,w,h,d,rz=0,ry=0,rx=0){
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix();return obj.matrix
}
function draw(k,c,...v){
 let m=batches[k];if(m.count>=m.instanceMatrix.count)return;let i=m.count++;m.setMatrixAt(i,mat.multiplyMatrices(root,pose(...v)));color.set(c)
 if(backdrop){
 let front=v[2]>=0&&abs(v[0])>=3
 color.multiplyScalar(state==='MENU'?(front?.65:.46):(front?.32:.19)).lerp(night,front?.16:.37)
 }
 m.setColorAt(i,color)
}
const red=0xe51032,cream=0xfff6e5,ink=0x29192c,gold=0xffb515,green=0x008958,skin=0xff996e,rose=0xf94955,metal=0x45405b,ice=0x80eaff,palette=[red,green,gold,0x38acfa,0xf64189]
function gift(x,y,z,r,c){
 draw('b',c,x,y,z,r,r*.85,r);draw('b',c,x,y+r*.36,z,r*1.08,r*.2,r*1.07)
 draw('b',gold,x,y,z,r*.16,r*.94,r*1.09)
 for(let a of [-1,1])draw('ring',gold,x+a*r*.13,y+r*.52,z,r*.33,r*.19,r,a*.55)
}
function santa(){
 const act=acting()
 const breathIn=act.roof?segment(2.48,2.78,3.48,3.62,storyTime):0
 let menu=state==='MENU',win=state==='WIN',over=state==='GAME_OVER',ouch=hit>0,fast=v/22,breath=sin(t*4),joy=win||superLeft>0||happy>0||act.arc>.12||act.shrug>.2,
 fat=1-thin,boost=giant,shrink=1-.13*thin,jelly=sin(bounce*30)*bounce*.19,
 w=(2.8+3.42*fat+boost*1.93+snack*(1.66+.65*sin(snack*24)))*(1+jelly-.12*act.press-.28*breathIn+.05*act.stuck*sin(27*t)),height=3.66+.14*thin+boost*2.08-jelly*3+.11*breath+.055*sin(t*7),
 black=ouch&&cause==='fire',jump=ouch&&cause==='spike'?.75*sin(hit*6):0,
 lift=win?max(0,4-8*endAge*endAge):0,base=win?-1.7+lift:.05*breath+jump,
 head=1.86+.19*thin+.56*boost-.7*jelly,tilt=(menu?.044:.024)*sin(t*3.3)+.065*fast*sin(t*11)+.15*hit*sin(t*24)
 let squash=stress*.59,lean=clamp(trail*.014,-.24,.24),size=1-thin*.31
 root.copy(pose(act.roof?act.x:menu||win?0:px*(1-.6*boost),base+act.y,win?1:0,
 act.scale*size*(1+squash*.38+act.squash*.44),act.scale*(1-.26*thin-squash-act.squash),act.scale,
 tilt-lean+act.lean,lean*.6+act.walk*.19))
 if(stress>0)for(let i=0;i<4;i++)draw('t',gold,1.36*sin(t*11+i*1.57),4.06+.28*cos(t*10+i),1.4,.44,.44,.45,t)
 if(look===4)for(let a of [-1,1]){
 draw('b',0x9d562c,a*1.16,3.34,0,.22,1.6,.28,-a*.42)
 draw('b',0x9d562c,a*1.58,3.64,0,.72,.21,.21,a*.41)
 }
 // sack and stacked presents
 let bag=1.42-.73*thin+.15*sin(t*7)*fast
 draw('o',0x9a3027,bag,1,-.88,2.25,2.6,1.6,-.5)
 gift(bag+.16,2.22,-.77,.77,green);gift(bag+.67,1.94,-.72,.56,red)
 draw('o',coats[look],0,1,0,2.74-.58*thin,2,1.9)
 for(let a of [-1,1]){
 let kick=sin(t*(5+14*fast)+a*1.5)+1.36*act.struggle*sin(21*t+1.5*a)+act.walk*sin(t*14+a*1.5),x=a*(.77-.23*thin+.15*kick),y=-1.69-.26*thin+.155*kick-.69*boost
 draw('o',coats[look],x,y+.36,.08,.79,1.37,1.02,a*.24)
 draw('c',0x291c31,x,y,.24,.79,.61,.79,a*.16)
 draw('o',ink,x+a*.12,y-.22,.58+bounce,1.02,.77,1.24,-a*.21)
 draw('o',0x120f23,x+a*.12,y-.43,.58+bounce,1.05,.39,1.17,-a*.19)
 draw('m',gold,x,y+.12,.67,.39,.19,.09)
 draw('o',0x47344a,x+a*.12,y-.17,.63+bounce,1.03,.58,1.25,-a*.18)
 draw('o',0xffd164,x+a*.13,y-.4,.62+bounce,1.08,.13,1.19,-a*.17)
 draw('o',0x8e7592,x+a*.1-.12,y-.16,1.216+bounce,.28,.09,.08,.45)
 for(let k=-1;k<=1;k++)draw('s',cream,x+.24*k,y+.23,.62,.42,.24,.32)
 let ax=a*(2.48-1.42*thin),ay=1.04+.1*sin(t*6+a)+.13*breath+(joy?1.05:0)-.95*thin
 const wave=a<0?act.pat:act.wipe
 const reach=act.press+wave+act.measure
 ax+=a*(.4*act.shrug+.21*act.struggle*sin(t*19)-1.12*act.press-.97*act.measure-1.15*wave)
 ay+=.41*act.shrug-.59*act.press-.25*act.measure+.16*act.struggle*sin(t*27+a)+wave*(a<0?-.68+.22*sin(t*32):1.32+.09*sin(t*17))
 draw('o',coats[look],ax*.79,ay*.78,.48,.93,1.54,.99,-a*(joy?.69:1.06))
 root.multiply(pose(0,0,.76*reach,1,1,1))
 draw('o',cream,ax*.91,ay-.04,.94,.73,.97,.98,-a*.5)
 draw('o',cream,ax,ay+.22,1,.78,1.05,.78,-a*.24)
 for(let k=-1;k<=1;k++){
 draw('o',cream,ax+k*.185,ay+.46-.046*k*a,1.12,.32,.63,.55,-a*.24)
 draw('s',0xffedd7,ax*.91+k*.135,ay-.17+.06*k*a,1.06,.43,.37,.49)
 }
 draw('o',cream,ax-a*.29,ay+.3,1.33,.36,.55,.41,a*.51)
 draw('b',gold,ax*.92,ay-.19,1.35,.36,.09,.09,a*.4)
 root.multiply(pose(0,0,-.76*reach,1,1,1))
 }
 draw('coat',coats[look],-lean*.8,0,0,w,height,3);if(look===2)for(let i=-3;i<=3;i++)draw('t',cream,i*.31,.23,1.55,.14,.14,.12)
 // Belt and coat hem follow ellipsoid profile
 for(let i=0;i<25;i++){
 let a=(i-12)*PI/25,xx=sin(a),zz=cos(a)
 draw('o',cream,xx*w*.377,-height*.327,zz*1.14,w*.12,.47,.46)
 draw('s',0xfff9ea,xx*w*.378,-height*.347,zz*1.29,w*.096,.29,.27)
 for(let line of [-1,1])draw('s',0xb67442,xx*w*.485,-height*.10+line*.183,zz*1.624,.068,.034,.059)
 draw('b',ink,xx*w*.486,-height*.10,zz*1.49,w*.094,.51,.29,0,Math.atan2(xx*3,zz*w))
 }
 draw('m',gold,0,-height*.10,1.67,1.02,.74,.22)
 draw('b',ink,0,-height*.10,1.8,.65,.42,.07)
 draw('t',0xffcd26,0,-height*.10,1.87,.43,.43,.52)
 for(let a of [-1,1]){
 draw('m',0xffdf74,a*.425,-height*.10,1.78,.083,.52,.065)
 draw('s',gold,a*.79,-height*.10,1.61,.115,.115,.06)
 }
 draw('o',0xffcc42,0,.049,1.52,.15,.15,.11)
 draw('o',gold,0,.32,1.5,.205,.205,.16)
 if(act.roof&&storyTime<1.5){
 let lift=1-ramp(1.06,1.48,storyTime)
 gift(2.51*lift+1.42*(1-lift),1.98+.15*sin(t*10),1.55-2.65*(1-lift),1.15,green)
 }
 // tilted head
 root.multiply(pose(0,head,.7,shrink*(menu?1.055:1),1.03,1,-tilt*1.7+.075*sin(t*2.8)+.05*lean+.16*act.shrug,.16*act.check,.21*act.check))
 let face=black?0x553947:fast>.86||act.stuck>.15?0xff6447:skin
 draw('o',cream,0,.12,0,3.03,2.46,1.88)
 draw('o',face,0,.12,.34,2.68,2.21,1.94)
 draw('o',cream,0,-.58,.71,2.55,1.56,1.35)
 for(let i=-5;i<=5;i++)draw('o',cream,i*.218,-1+abs(i)**1.65*.055+fast*(.08*sin(t*22+i)+abs(i)*.084),.99-abs(i)*.066,.69,.69,.69)
 for(let i=-4;i<=4;i++){
 let a=abs(i),flutter=fast*.13*sin(i+t*16)
 draw('o',0xfff9f0,i*.234,-1.05+.045*a*a+flutter,1.23-.017*a*a,.56,.62,.49)
 draw('s',cream,i*.214,-1.194+.044*a*a+flutter,1.26-.013*a*a,.35,.37,.35)
 }
 let grin=joy||menu&&sin(t*2)>.05||act.roof&&storyTime<1.4
 let blink=act.pom>.91||act.smack>.4||sin(t*2.7)>.985||black&&sin(t*37)>0
 for(let a of [-1,1]){
 draw('o',face,a*1.28,.04,.41,.47,.58,.48)
 draw('o',black?ink:0xff6572,a*.87,-.074,1.03,.55+.18*thin,.31+.17*thin,.29)
 let e=a*.53,ey=.265-.088*act.check,eh=blink?.055:.63+.13*thin+.08*act.worry
 if(!blink)draw('o',cream,e,ey,1.19,.566,eh+.076,.251)
 for(let i=-1;i<=1;i++)draw('s',0xffb597,a*.88+i*.08,-.06+.04*(i%2),1.181,.045,.055,.04)
 draw('o',0x431e2c,e,ey,1.236,.45,eh,.25)
 if(ouch&&cause==='spike'){for(let b of [-1,1])draw('b',ink,e,ey,1.45,.12,.64,.12,b*.81)}else if(!blink){
 draw('o',0x161327,e-a*.025+lean*.34,ey+.04,1.302,.348,eh*.81,.2)
 draw('o',0xffffff,e-.07,ey+.15,1.404,.155,.17,.07)
 draw('o',0xffdcac,e+.08,ey-.11,1.398,.058,.058,.04)
 }
 draw('o',cream,e*1.18,.67+.055*sin(t*5+a)+thin*.09+.14*act.worry,1.19,.64,.195,.23,a*(joy?.25:-.32+.28*thin-.27*act.worry))
 }
 draw('o',0x56152c,0,-.67,1.54,ouch?.58:grin?.85:.43,ouch?.82:thin>.8?.085:grin?.54:.38,.18)
 if(thin<.8)draw('o',rose,0,-.79,1.645,grin?.48:.22,.14,.06)
 for(let a of [-1,1])draw('o',cream,a*.49,-.338+fast*.13,1.55,1.18,.56,.48,a*(.27+.26*fast+.055*sin(t*6)))
 draw('o',black?ink:0xff4850,0,-.065,1.57,.78,.59,.62)
 draw('o',0xffb59d,-.14,.06,1.85,.16,.09,.035,.2)
 for(let a of [-1,1]){
 draw('o',cream,a*.95,-.124+fast*.08,1.49,.44,.28,.32,a*.67)
 draw('o',0xffefd3,a*.7,-.436+fast*.16,1.64,.71,.18,.16,a*.46)
 }
 if(act.compare>.18||act.wipe>.25){
 let a=max(act.compare,act.wipe)
 draw('o',ice,1.28,.63-.57*a,1.13,.25*a,.44*a,.22,-.25)
 draw('o',cream,1.25,.68-.57*a,1.24,.069,.14,.069)
 }
 // bent cap
 root.multiply(pose(0,act.hat,0,1,1,1,.14*act.hat))
 draw('o',coats[look],.07,1.18,0,2.65,1.72,1.89,-.17)
 for(let i=0;i<11;i++){
 let f=i/10,r=1.36-1.03*f
 draw('o',coats[look],.49+f*1.13,1.38+.34*sin(f*PI)-.53*f+stress*2*f+fast*f+.13*f*sin(t*6),.04,r,r,r)
 }
 for(let i=-7;i<=7;i++)draw('o',cream,1.31*sin(i*.22),.995-.095*sin(i*.22),cos(i*.22)*1.02,.59,.51,.56)
 draw('o',cream,1.64+.1*sin(t*5)-lean*.51-.64*act.pom,.64+fast+.16*sin(t*6)-.35*act.pom,.34+act.pom,.82,.85,.82)
 for(let i=0;i<8;i++)draw('s',cream,1.64+.1*sin(t*5)-lean*.51-.64*act.pom+.29*cos(i*.785),.64+fast+.16*sin(t*6)-.35*act.pom+.29*sin(i*.785),.45+act.pom,.32,.32,.32)
 for(let k=-1;k<=1;k++)draw('o',k?0x00855c:green,-.94+k*.23,1.17+.11*(k===0),.91,.27,.56,.16,-k*.92)
 for(let i=-1;i<=1;i++)draw('o',0xdb0c2d,-.94+i*.145,1.09-.084*(i===0),1.02,.21,.21,.23)
 if(giant>.1)for(let i=0;i<9;i++){
 let a=i*.69+t*2.6
 draw('t',gold,3.77*sin(a),.5+3.83*cos(a),1.61,.45,.45,.5,a*2)
 }
 root.identity()
 if(boost||shield>.5||shield>0&&sin(t*40)>0)draw('ring',gold,0,.53,-1,6.7+boost*2,7.3+boost*2,1)
}
function stocking(x,y,z){
 draw('b',red,x,y,z,.48,.86,.37,.23);draw('o',coats[look],x+.25,y-.33,z,.8,.45,.44)
 draw('b',cream,x-.08,y+.39,z,.61,.23,.45,.23)
}
function drawTrap(o,y){
 let a=o.side,k=o.kind,f=edge(o),g=k==='gold'
 if(k==='gold'&&!superLeft)return
 if(k==='wall'||k==='slide'||g||k==='split'||k==='gate'){
 let b=k==='gate'?[-1,1]:[a]
 for(let dir of b){
 let w=k==='split'?1.14:k==='gate'?max(.08,f):3+f
 let x=k==='split'?0:dir*(3-w/2)
 let c=g?gold:k==='slide'?0xff5833:k==='gate'?0x993456:0xdf1a3e
 draw('b',ink,x,y,0,w+.08,1.62,2.04)
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)draw('b',c,x+(j-.5)*w*.5,y+(i-.5)*.72,.22,w*.49,.69,1.96)
 lightSpot(x,y,-1.42,w+2.4,4,g?gold:0xff1836,.72)
 draw('b',g?gold:0xff254a,x,y+.73,.32,w+.05,.34,2.11)
 draw('b',g?cream:0xff5f58,x,y-.73,.3,w+.05,.13,2.08)
 if(w>1.2)for(let h of [-1,1])draw('s',0xffdfae,x+h*(w*.5-.2),y-.43,1.24,.125,.125,.13)
 for(let i=0;i<w-.25;i+=.48)draw('b',cream,x-w*.5+.22+i,y+.73,1.413,.208,.31,.06,-.45)
 if(g)draw('t',cream,x,y,1.35,.89,.89,.55,t*3)
 else if(k==='split'){draw('m',gold,x,y,1.28,.54,.54,.18,.785)}
 else if(w>1)for(let sign of [-1,1])draw('l',cream,x,y-.06+sign*.17,1.36,.61,.17,.13,sign*dir*.63)
 }
 if(k==='slide')draw('m',metal,0,y,-1.61,6,.47,.36)
 if(k==='gate')draw('l',f<1.6?0x38ffa4:0xff3730,0,y,-2.2,.43,.43,.27)
 }else if(k==='fan'){
 draw('c',ink,a*2.24,y,0,1.72,.55,1.72,0,0,PI/2)
 for(let i=0;i<3;i++)draw('m',ice,a*2.24,y,.37,.39,1.56,.24,t*13+i*PI/3)
 draw('s',gold,a*2.24,y,.65,.54,.54,.36)
 for(let i=0;i<9;i++)draw('l',ice,a*(1.42-((t*2+i*.39)%1)*3.87),y+sin(i*45),0,.65,.05,.07)
 }else{
 let x=center(o)
 if(k==='hammer'){
 draw('m',metal,x/2,y+1.94,-.83,.19,Math.hypot(x,3.88),.3,Math.atan2(x,3.88))
 draw('c',gold,0,y+3.88,-.95,.58,.4,.58,0,0,PI/2)
 lightSpot(x,y,-.67,3.8,3.8,red,1);draw('o',0xb0133e,x,y,0,1.66,1.66,1.66)
 draw('ring',cream,x,y,.61,1.22,1.22,.68)
 for(let i=0;i<8;i++)draw('p',cream,x+.87*sin(i*.785),y+.87*cos(i*.785),0,.31,.48,.34,-i*.785)
 }else{
 draw('m',metal,0,y,-1.28,6,.2,.32)
 for(let i=-4;i<=4;i++)draw('b',i%2?red:cream,x+.2*i*cos(t*6),y+.2*i*sin(t*6),.12,.28,.52,.5,t*6)
 draw('s',gold,x,y,.45,.45,.45,.25)
 }
 }
}
function shaft(){
 backdrop=true
 const menu=state==='MENU'
 for(let j=Math.floor(d)-Math.ceil(14+zoom*4);j<d+Math.ceil(18+zoom*6)&&(mode===1||j<LEN+2);j++){
 let y=d-j,z=stageAt(max(j,0)),cold=z===2,brass=z===3||z===4,n=(j+120)%12
 for(let i=-3;i<=3;i++){
 let c=[0x713044,0x823342,0x8f3d42,0x783041,0x662d40][Math.floor((sin(j*133+i*57)+1)*2.49)]
 if(i!==0&&(i+j+120)%5===0){
 let x=i*1.78+(j%2)*.89
 for(let k=0;k<3;k++)draw('b',0x361d2d,x+.055*(k%2),y+.23-k*.16,-3.035,.042,.22,.05,k%2?.61:-.48)
 }
 draw('b',cold?0x384971+(i+j+10)%4*0x040604:z===4?0x822031:z===1?0x195249:z===5?0x32466b:brass?0x503245:c,1.78*i+(j%2)*.89,y,-3.42,1.75,.962,.75)
 }
 for(let a of [-1,1]){
 let x=a*4.6
 draw('b',cold?0x62bce4:z===1?0x248267:z===5?0x517da1:z===4?0xa82825:brass?0x984336:[0xc45139,0xb44035,0xd15c3d][(j+120+(a+1))%3],x,y,.02,3.22,.99,6.15)
 draw('b',cold?0xa3efff:brass?gold:0xf0814c,a*3.19,y,3.08,.37,.94,.15)
 if(cold)draw('ice',0xadfaff,a*2.97,y,1,.54,1.25,.51,PI+.17*a)
 if(n===2||n===8){
 draw('m',brass?gold:metal,x,y,3.23,3.24,.48,.26)
 draw('s',gold,a*3.34,y,3.39,.22,.22,.14)
 if(n===2)for(let i=0;i<5;i++)draw('s',cream,a*(3.16+i*.23),y+.26,3.4,.48,.22+.2*randomFixed(j+i),.24)
 }
 if(n===0){
 for(let i=0;i<13;i++){
 let x=a*(3.52+.19*sin(i*.56)),h=y+i*.26-1.6
 draw('s',i%2?0x078053:0x0b554a,x,h,3.27,.59,.88,.45,a*.48)
 if(i%4===0)draw('o',i%8?red:gold,x,h,3.54,.38,.41,.41)
 }
 draw('b',red,3.46*a,y,3.53,.94,.32,.32,.53)
 draw('b',red,3.46*a,y,3.53,.94,.32,.32,-.53)
 draw('s',gold,3.46*a,y,3.76,.33,.35,.32)
 }
 if(n===6){
 if(z===1)gift(a*1.85,y+2,-2,1.34,a===1?green:red)
 if(z===4){draw('l',0xff5714,a*2.14,y,-2.69,.13,11,.2);lightSpot(a*2.14,y,-2.57,2,11,0xff3e19,.62)}
 if(z===5)for(let i=0;i<5;i++)draw('p',cream,a*(1.2+i*.37),y,-2,.5,1+sin(i*5)*.4,.45,PI)
 draw('c',brass?gold:metal,a*2.58,y,-2.51,.39,12,.39)
 for(let b of [-3,0,3])draw('c',brass?metal:0x965049,a*2.58,y+b,-2.51,.57,.36,.57)
 if(brass){draw('c',gold,a*2.45,y,-2,1.32,.35,1.32,0,0,PI/2)
 for(let k=0;k<5;k++)draw('m',gold,a*2.45,y,-2,1.62,.18,.31,t*a+k*.628)
 draw('s',metal,a*2.45,y,-1.8,.77,.77,.21)}
 }
 }
 if(n===8){
 for(let i=-10;i<=10;i++){
 let x=i*.32,h=y+.078*x*x
 draw('b',ink,x,h,-1.96,.4,.075,.08,x*.15)
 if(!(i%2)){
 draw('c',ink,x,h-.12,-1.95,.13,.22,.13)
 lightSpot(x,h-.31,-1.79,1.06,1.06,[0xff3030,0xffce14,0x00ffa6,0x589fff][(i/2+12)%4],menu?.63+.12*sin(t*4+i):.105)
 draw('l',[0xff5252,0xffec68,0x54ffbc,0x7acaff][(i/2+12)%4],x,h-.31,-1.94,.235,.34,.24)
 }
 }
 if(j%24===8)stocking(-1.88,y-.59,-2)
 else for(let k=0;k<5;k++)draw('m',metal,1.56,y-1-k*.17,-2.76,1.46,.12,.33)
 }
 }
 backdrop=false
 if(menu||state==='INTRO'&&storyTime<5.2)return
 for(let o of items){
 let y=d-o.at
 if(o.used||y>4.2||y< -22)continue
 if(sideTypes.includes(o.kind)){drawTrap(o,y);continue}
 if(o.kind==='zone'){
 for(let a of [-1,1]){
 lightSpot(a*2.91,y,2,1.16,6,gold,.35);draw('m',gold,a*2.96,y,1,.36,5,.84)
 for(let i=-2;i<=2;i++)draw('l',0xffef70,a*2.76,y+i,1.5,.22,.68,.22)
 for(let q of [-1,1])draw('l',0xffea74,a*2.56,y+q*.16,1.5,.55,.12,.09,q*a*.7)
 }
 }else if(o.kind==='coin'){
 lightSpot(o.x,y,-.21,2.18,2.18,0xffb500,.89)
 let gleam=.17+.08*sin(t*7+o.at)
 for(let a of [-1,1])draw('l',cream,o.x-.38,y+.37,.46,gleam*1.86,.069,.06,a*.78)
 root.copy(pose(o.x,y,0,1.05,1.05,1,.1,.85*sin(t*4+o.at)))
 draw('c',gold,0,0,0,1,.19,1,0,0,PI/2)
 for(let a of [-1,1]){
 draw('ring',0xffec59,0,0,a*.099,.94,.94,.94)
 draw('t',0xfffbaf,0,0,a*.131,.64,.64,.28,0,a<0?PI:0)}
 root.identity()
 }else if(o.kind==='star'){
 let x=swing(o)
 lightSpot(x,y,-.66,3.3,3.3,0x00fff3,1)
 draw('ring',0x56ffff,x,y,-.23,1.83,1.83,.82)
 draw('t',0xffe22c,x,y,0,1.5,1.5,1.71,.28*sin(t*5),.46*sin(t*4))
 for(let a of [-1,1])draw('s',ink,x+.14*a,y,.37,.085,.24,.11)
 }
 else if(o.kind==='burger'){
 let x=swing(o);lightSpot(x,y,-.61,2.8,2.8,0xff4280,.87)
 for(let [b,c,r,h] of [[-.42,0xe4882b,1.4,.37],[-.22,0x743422,1.52,.36],[.06,0x70c422,1.71,.27],[.27,0xffa02b,1.55,.71]])draw('o',c,x,y+b,0,r,h,r)
 draw('b',gold,x,y-.07,0,1.39,.11,1.39,0,.55)
 }else if(o.kind==='gift'){
 for(let a=-2;a<=2;a++)gift(a*1.17,y+.12*cos(a*4),0,1.16,palette[a+2])
 }else{
 let f=phase(o),active=f<1.2,warn=f>2.35
 for(let a of [-1,1]){
 draw('m',metal,3*a,y,0,1.06,1.53,2.24)
 for(let b of [-1,1])draw('b',0xe11332,2.78*a,y+b*.64,1.17,.76,.21,.14)
 if(o.kind==='fire'){
 for(let i=-1;i<=1;i++)draw('p',i?0xff7529:gold,2.97*a+i*.105,y+.024,1.32,.19,i?.37:.63,.11,-i*.32)
 }else for(let i=-1;i<=1;i++)draw('p',cream,2.95*a,y+i*.27,1.32,.24,.38,.16,a*PI/2)
 draw('m',gold,2.65*a,y,0,.17,1.56,2.32)
 draw('l',warn||active?0xff152b:0x2bff91,2.77*a,y,1.18,.34,.34,.19)
 if(o.kind==='fire'){
 draw('c',active||warn?red:metal,a*2.45,y,0,1.22,.51,1.22,PI/2)
 if(active){lightSpot(a*1.21,y,1,5.4,3.26,0xff5a0b,.8);fire.position.set(0,y,1);fire.intensity=26
 for(let k=0;k<17;k++){
 let q=(k/17+t*2)%1
 draw('l',k%2?0xff4711:0xffa600,a*(2.26-q*2.48),y+.37*sin(k*55+t*21)*q,0,1.04,1.03-q*.8,.79)
 draw('l',0xffed68,a*(2.26-q*2),y+.12*sin(k*5+t*14),.41,.76,.45-q*.36,.4)
 }}
 }else{
 let r=extension(f);lightSpot(2*a,y,-.6,3.8,2.21,red,.63+r*.32)
 for(let k=-1;k<=1;k++)draw('p',0xffe9ed,a*(2.48-r*1.34),y+.44*k,0,.49,max(.01,2.76*r),.75,a*PI/2)
 }
 if(warn)lightSpot(a*2.56,y,1.45,2.6,2.6,0xff0921,.67+.28*sin(t*31));if(warn)for(let i=0;i<9;i++)draw('l',gold,a*(2.45-random()*.64),y+random()-.3,1,.065,.17,.06)
 }
 }
 }
}
function room(){
 draw('b',0x146158,0,0,-4,32,58,.8)
 for(let i=-7;i<=7;i++)draw('b',0x206c5c,i*1.44,5,-3.56,.24,22,.14)
 for(let k=-2;k<=2;k++){
 draw('b',0x803629,k*4.3,8.2,-3.13,4.38,.36,.62)
 for(let i=-6;i<=6;i++){
 let x=k*4.3+i*.333,y=6.68+i*i*.03
 draw('s',green,x,y,-2.9,.7,.58,.49)
 draw('l',palette[(i+6)%5],x,y-.24,-2.58,.23,.27,.23)
 }
 draw('t',gold,k*4.3,5.74,-2.6,1.13,1.13,1)
 }
 draw('b',0x883928,0,-13,0,36,17.75,22)
 for(let i=-4;i<=4;i++)draw('b',i%2?0xa34528:0xac492d,i*2.9,-8,10.93,2.89,8,.4)
 draw('b',0x9d492f,0,-4.48,0,30,1,20)
 draw('o',gold,0,-3.975,2,11.6,.11,9.65);draw('o',coats[look],0,-3.95,2,11,.13,9)
 draw('b',0x933934,0,-.61,-2.63,7,7,1)
 draw('b',ink,0,-1,-2,5.7,5.66,.44)
 draw('b',0xde7934,0,2.42,-2,8,.52,1.65)
 for(let a of [-1,1])stocking(a*2.6,1.81,-1)
 draw('b',red,-5,-2,-.5,3.5,3,2)
 draw('b',rose,-5,-2.83,.7,3.5,1.4,2)
 for(let k=0;k<4;k++)draw('p',k%2?green:0x006951,4,-2+k*1.39,-.2,4.7-.75*k,3.76,4)
 for(let i=0;i<34;i++)draw('l',palette[i%5],4+sin(i*4)*(2-i*.046),-3+i*.19,1.48,.24,.24,.24)
 draw('t',gold,4,4,.1,1.36,1.36,1,t)
 for(let a of [-1,1])for(let i=0;i<3;i++)gift(a*(3.1+i),-3.4,2,1.09,palette[i+1])
}
function randomFixed(i){return .5+.5*sin(i*887)}

// Course positions are positive distances down from the spawn.
let LEN=1680;const items=[],sparks=[],pool=[],get=(k,f=0)=>{try{return +(localStorage.getItem('stuck.'+k)??f)}catch{return f}},save=(k,v)=>{try{localStorage.setItem('stuck.'+k,v)}catch{}}
let state='LOADING',previous,held=false,pointer=null,t,d,v,thin,hp,score,coins,best=get('best'),left,combo,multi,peak,pending,perfect,chain,power,superLeft,shield,giant,hit,cause,snack,bounce,shake,happy,endAge,zoom,msg,ttl,hint,braking,beat,note,muted=get('mute'),ac,bus

const modes=['经典配送','无尽烟囱','极速配送'],themes=['暖砖烟囱','礼物仓库','冰雪深井','机械工厂','高温锅炉','雪球追击']
const looks=['经典','鎏金','睡衣','雪人','麋鹿'],coats=[red,0xfca00a,0x7453e9,0xd3edff,0x985036],cost=[0,120,300,550,900]
let mode=0,look=get('look'),wallet=get('wallet'),px=0,aim=0,vel=0,lastX=0,trail=0,snow=0,lap=0,region=0,slowMo=0,streak=0,graze=0,stress=0,wind=0,record=0
const stageAt=x=>{let a=mode===1?((x%LEN)+LEN)%LEN/LEN:x/LEN;return a<.15?0:a<.3?1:a<.5?2:a<.7?3:a<.85?4:5}
const cap=()=>mode===2?23:mode===1?min(25,17+d/500):17.5
const hazard=o=>!['coin','zone','star','burger'].includes(o.kind)
const sideTypes=['wall','slide','split','hammer','candy','gate','fan','gold']
const center=(o,time=t)=>o.kind==='hammer'?1.91*sin(2.65*time+o.at):o.kind==='candy'?1.9*sin(3.4*time+o.at):0
const edge=(o,time=t)=>o.kind==='slide'?.04+.52*sin(3.3*time+o.at):o.kind==='gate'?1.37+1.34*cos(2.9*time+o.at):o.kind==='gold'?-.42:0
function route(o,time=t){
 if(['hammer','candy'].includes(o.kind))return center(o,time)>0?-1:1
 if(o.kind==='split')return o.side
 return -o.side
}
function course(offset){
 const sets=[
 ['wall wall gift wall split wall fire','wall gift wall wall split gift wall'],
 ['gift split wall slide gift fan wall','wall gift fan split slide gift wall'],
 ['wall spike slide wall fan split spike','slide fan wall spike split wall slide'],
 ['hammer gate wall candy slide fan spike','slide candy split hammer gate wall fan'],
 ['fire hammer wall gate spike candy fire','gate slide fire split spike hammer wall'],
 ['wall wall split slide gift wall candy','slide wall gift split wall wall hammer']]
 const put=(kind,at,side=1,x=0)=>{let o={kind,at,side,x,used:false};items.push(o);return o}
 if(!offset){put('zone',10);put('coin',6);put('coin',14)}
 let a=offset+32,i=0,side=-1
 while(a<offset+LEN-6){
 let z=stageAt(a),list=sets[z][random()<.5?0:1].split(' ')
 for(let kind of list){
 if(a>=offset+LEN-6||stageAt(a)!==z)break
 if(i===0)kind='wall'
 if(i===1)kind='wall'
 let o=put(kind,a,side)
 if(kind==='wall'||kind==='slide'||kind==='split')side*=-1
 if(i%4===2||['gate','fire','spike'].includes(kind))put('zone',a-9)
 let x=['wall','slide','fan'].includes(kind)?-o.side*1.82:kind==='split'?o.side*1.82:0
 let chainObj={count:0}
 for(let j=0;j<3;j++)put('coin',a-10+j*3,1,x*(.55+.225*j)).chain=chainObj
 if(kind==='split')put('star',a+.2,-o.side,-o.side*1.85)
 if(i%9===6)put('burger',a+6,side)
 if(i%3===2)put('gold',a+7,side)
 a+=(mode===2?18:0)||([23,21,20,19,18,17][z]+(random()-.5)*2)
 i++
 }
 }
 items.sort((a,b)=>a.at-b.at)
}
function menuLabels(){
 best=get('v2score'+mode)
 menuChoice('mode',modes[mode],delta=>mode=(mode+delta+3)%3)
 let label=wallet<cost[look]?looks[look]+' '+cost[look]+'解锁':looks[look]+'外观'
 menuChoice('outfit',label,delta=>look=(look+delta+5)%5)
 $('best').textContent='BEST  '+best+'   ·   ◉ '+wallet
}
function audio(){
 if(!window.AudioContext)return
 if(!ac){try{ac=new AudioContext();resetSound()}catch{return}}
 if(!muted)ac.resume()
}
function resetSound(){
 if(!ac)return
 if(bus)bus.disconnect()
 bus=ac.createGain();bus.gain.value=.45;bus.connect(ac.destination)
}
function tone(f,to=f,dur=.16,type='sine',delay=0,g=.18){
 if(!ac||muted)return
 let a=ac.currentTime+delay,o=ac.createOscillator(),b=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(to,a+dur)
 b.gain.setValueAtTime(.001,a);b.gain.linearRampToValueAtTime(g,a+.009);b.gain.exponentialRampToValueAtTime(.0001,a+dur)
 o.connect(b);b.connect(bus);o.start(a);o.stop(a+dur+.02)
}
function bells(f,n=3){for(let i=0;i<n;i++){let q=f*[1,1.25,1.5,2,2.5,3][i];tone(q,q,.48,'sine',i*.077);tone(q*2.02,q*2,.23,'sine',i*.077,.045)}}
function laugh(){for(let i=0;i<3;i++)tone(295-i*30,114,.25,'triangle',i*.2,.45)}
function music(dt){
 if((beat-=dt)>0)return
 beat=superLeft?.135:region===5?.154:left<10?.18:.235
 const n=[0,4,7,12,11,7,4,2,5,9,12,14,12,9,5,2,4,7,12,16,14,11,7,4,2,5,9,7,4,2,0,7][note++%32],f=523*2**(n/12)
 tone(f,f,.31,'sine',0,.062);tone(f*2,f*2,.13,'sine',0,.02)
 if(note%2)tone(f/4,f/4,.31,'triangle',0,.082)
}
function reset(initial){
 clearPresentation(initial)
 $('pop').textContent=$('combo').textContent=$('hint').textContent='';state=initial;held=braking=false;pointer=null;t=d=v=thin=score=coins=combo=peak=pending=perfect=chain=power=superLeft=shield=giant=hit=snack=bounce=shake=happy=endAge=zoom=ttl=beat=note=0
 hp=5;left=45;cause=msg=hint='';items.length=0;pool.push(...sparks.splice(0));resetSound()
 LEN=mode===2?1220:1680;left=mode===2?78:135
 px=aim=vel=trail=lap=region=slowMo=streak=graze=stress=wind=0;snow=36
 course(0)
 $('panel').hidden=true;$('menu').hidden=initial!=='MENU';$('hud').hidden=initial==='MENU';$('best').textContent='BEST  ★  '+best
 soundLabel();menuLabels()
}
function soundLabel(){$('sound').textContent=muted?'×':'♫';$('mute').textContent='声音 '+(muted?'关':'开')}
function toggle(){muted=+!muted;save('mute',muted);resetSound();soundLabel();if(state!=='PAUSED'){audio();bells(590,2)}}
function panel(){
 let paused=state==='PAUSED',win=state==='WIN',stars=1+(left>=5)+(left>=10&&hp===5)
 $('panel').hidden=false;$('resume').hidden=$('mute').hidden=!paused
 $('title').innerHTML=paused?'休息一下':win?'MERRY<br>CHRISTMAS!':cause==='snow'?'雪球追上了！':left<=0?'配送超时！':'卡住啦！'
 $('stats').innerHTML=paused?'':(win?'<div class="gold" style="font-size:9cqw">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div>':'')+'<strong>'+score+'</strong>最高分 '+best+'　金币 '+coins+'<br>'+(mode===1?'深度 '+Math.floor(d)+' m　最佳 '+record+' m':'配送 '+Math.floor(d/LEN*100)+'%　剩余 '+Math.ceil(left)+' 秒')+'<br>最大连击 ×'+peak+'　完美刹车 '+perfect
}
function pause(){
 if(!['PLAYING','SUPER','HURT','TUTORIAL','INTRO'].includes(state))return
 $('app').classList.add('frozen')
 previous=state;release();state='PAUSED';ac?.suspend();panel()
}
// A new run and a manual replay have different destinations. A single skip
// never changes the user's automatic playback setting.
let autoIntro=!!get('santaAutoIntro',1)
function syncIntroPreference(){
 $('autoIntro').setAttribute('aria-checked',String(autoIntro))
 $('introStatus').textContent=autoIntro?'已开启':'已关闭'
 $('introPrefs').dataset.enabled=autoIntro?'yes':'no'
 $('introPrefs').title='开场动画 · '+(autoIntro?'每局播放':'自动播放已关闭')
}
syncIntroPreference()
$('introPrefs').onclick=()=>$('introDialog').showModal()
$('closeIntro').onclick=()=>$('introDialog').close()
$('introDialog').onclick=e=>{if(e.target===$('introDialog'))$('introDialog').close()}
$('autoIntro').onclick=()=>{
 autoIntro=!autoIntro
 save('santaAutoIntro',+autoIntro)
 syncIntroPreference()
}
function startRun(retry){
 audio()
 const next=retry||get('v2learn')?'PLAYING':'TUTORIAL'
 if(autoIntro)beginStory(next)
 else{reset(next);bells(retry?520:440)}
}
$('start').onclick=()=>{
 if(wallet<cost[look]){look=get('look');menuLabels()}else save('look',look)
 startRun(false)
}
$('replay').onclick=()=>{$('introDialog').close();audio();beginStory('MENU')}
$('skip').onclick=()=>{if(state==='INTRO')endStory()}
$('storyMute').onclick=toggle
$('pause').onclick=pause;$('resume').onclick=()=>{state=previous;$('app').classList.remove('frozen');$('panel').hidden=true;audio()}
$('retry').onclick=()=>startRun(true)
$('home').onclick=()=>{reset('MENU');audio()}
$('sound').onclick=$('mute').onclick=toggle
function release(){
 if(held&&state!=='SUPER'){braking=true;tone(180,610,.16,'triangle');bounce=.58}
 held=false;pointer=null
}
app.onpointerdown=e=>{
 if(e.target.closest('button')||!['PLAYING','TUTORIAL','SUPER'].includes(state)||pointer!==null||snack>0||e.button!==0)return
 app.setPointerCapture(e.pointerId);pointer=e.pointerId;lastX=e.clientX;aim=px;if(state==='SUPER')return;held=true;braking=false;v=max(4,v);tone(250,980,.22)
}
for(let name of ['pointerup','pointercancel','lostpointercapture'])app.addEventListener(name,e=>{if(pointer===e.pointerId)release()})
app.onpointermove=e=>{
 if(pointer!==e.pointerId)return
 let b=app.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<0||e.clientY>H){release();return}
 aim=clamp(aim+(e.clientX-lastX)*11/W,-2.02,2.02);lastX=e.clientX
}
onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()};oncontextmenu=e=>e.preventDefault()
function say(s,duration=.84){msg=s;ttl=duration}
function burst(x,y,c,n=16,type='dust'){
 for(let i=0;i<n&&sparks.length<180;i++){
 let p=pool.pop()||{}
 Object.assign(p,{x,y,z:2,vx:random()*13-6.5,vy:random()*12-3,vz:random()*4-2,c:c||palette[i%5],type,age:0,life:type==='fly'?.42:.45+random()*.55,r:.1+random()*.24})
 sparks.push(p)
 }
}
function energy(n){
 if(superLeft||!['PLAYING','TUTORIAL','SUPER'].includes(state))return
 power+=n*.37
 if(power>=100){
 power=100;state='SUPER';superLeft=3.5;held=braking=false;shake=.23
 say('SUPER SANTA!',1.3);bells(392,6);laugh();burst(0,0,gold,42,'star')
 }
}
function bank(){score+=pending;if(pending&&ttl<=0)say('+'+pending,.48);pending=combo=multi=0}
function finish(win){
 if(win){bank();bells(523,6);laugh();burst(0,0,0,80,'star')}
 else tone(470,63,1,'triangle')
 state=win?'WIN':'GAME_OVER';held=false;pointer=null;endAge=v=superLeft=ttl=0;best=max(best,score);save('v2score'+mode,best);wallet+=coins;save('wallet',wallet);record=max(get('depth'+mode),Math.floor(d));save('depth'+mode,record)
}
function stop(){
 const cold=stageAt(d)===2
 braking=false;bounce=.88;shake=.074;tone(109,51,.17,'triangle')
 for(let a of [-1,1])burst(2.85*a,0,cold?ice:0xffd6a3,10,cold?'brick':'dust')
 if(state==='TUTORIAL'&&d>=7.4&&lesson!=='WAIT_SWIPE')lesson='LEARN_BRAKE'
 bank()
 let zone=items.find(o=>o.kind==='zone'&&!o.used&&abs(o.at-d)<=2.6)
 if(zone){
 zone.used=true;perfect++;chain++;happy=.88;shake=.16;score+=100
 say(['PERFECT!','GREAT!','AMAZING!','EXCELLENT!','CRAZY!'][min(4,chain-1)]+' +100')
 bells(590+min(chain,7)*76,4);burst(0,0,gold,23+chain*4,'star');energy(12)
 }else chain=0
}
const phase=o=>(t+o.at*.093)%3,extension=f=>clamp(min(f,1.2-f)*7),swing=o=>o.kind==='star'?o.x:2.12*sin(t*3+o.at)
// Pitch contours through moving vowel formants. No samples or speech service required.
function yelp(kind){
 if(!ac||muted)return
 let hot=kind==='fire',sharp=kind==='spike'
 let phrases=hot?[[0,.18,186,335,190],[.17,.37,219,435,112],[.54,.15,149,96,82]]:sharp?[[0,.14,215,605,477],[.14,.32,511,570,178]]:[[0,.17,186,289,118],[.16,.27,178,204,78]]
 for(let [delay,duration,start,top,end] of phrases){
 let at=ac.currentTime+delay,o=ac.createOscillator(),gain=ac.createGain()
 o.type='sawtooth';o.frequency.setValueAtTime(start,at)
 o.frequency.exponentialRampToValueAtTime(top,at+duration*.27)
 o.frequency.exponentialRampToValueAtTime(end,at+duration)
 let lfo=ac.createOscillator(),mod=ac.createGain()
 lfo.frequency.value=16;mod.gain.value=sharp?23:13;lfo.connect(mod);mod.connect(o.frequency)
 gain.gain.setValueAtTime(.001,at);gain.gain.linearRampToValueAtTime(.64,at+.018)
 gain.gain.setValueAtTime(.44,at+duration*.63);gain.gain.exponentialRampToValueAtTime(.001,at+duration)
 for(let [f,to] of sharp?[[560,350],[2150,2600],[3150,2960]]:hot?[[875,425],[1390,850],[2560,2360]]:[[660,346],[1430,950],[2360,2130]]){
 let band=ac.createBiquadFilter();band.type='bandpass';band.Q.value=5
 band.frequency.setValueAtTime(f,at);band.frequency.exponentialRampToValueAtTime(to,at+duration)
 o.connect(band);band.connect(gain)
 }
 gain.connect(bus);o.start(at);o.stop(at+duration+.01);lfo.start(at);lfo.stop(at+duration+.01)
 }
}
function hurt(o){
 stress=.57;hp--;pending=combo=multi=chain=0;hit=.66;cause=o.kind;shield=1.5;shake=.29;v=0;d=o.at-6
 held=braking=false;pointer=null;state='HURT';yelp(cause);tone(177,51,.18,'triangle');say((cause==='fire'?'烫烫烫！':cause==='spike'?'嗷呜！':'哎哟！')+' −1 ♥')
 if(!hp)finish(false)
}
// Integration is subdivided into at most 1/120 s to keep contacts stable.
function step(dt){
 if(state==='PAUSED'||(state==='GAME_OVER'||state==='WIN')&&!$('panel').hidden)return
 t+=dt
 if(state==='INTRO'){advanceStory(dt);return}
 idleStep(dt)
 if(state==='MENU')return
 for(let i=sparks.length-1;i>=0;i--){
 let p=sparks[i];p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=19*dt;p.z+=p.vz*dt
 if(p.age>p.life){pool.push(p);sparks.splice(i,1)}
 }
 ttl-=dt;bounce=max(0,bounce-dt*1.55);shake=max(0,shake-dt);happy-=dt
 if(state==='GAME_OVER'||state==='WIN'){
 if(state==='GAME_OVER'&&cause==='spike')hit=endAge<.9?.35+.25*sin(endAge*12):0
 endAge+=dt;thin=max(0,thin-dt*6);giant=max(0,giant-dt*4)
 if(state==='WIN'&&endAge>.8&&endAge<2.25&&random()<.4)burst(random()*12-6,6,0,3,'star')
 if(state==='WIN'&&endAge>=.71&&endAge-dt<.71){bounce=1.3;shake=.24;burst(0,0,0,80,'brick');say('MERRY CHRISTMAS!',1.35)}
 if(endAge>(state==='WIN'?2.6:1.04)&&$('panel').hidden)panel()
 return
 }
 music(dt)
 if(mode!==1&&state!=='TUTORIAL'&&(left=max(0,left-dt))<=0){finish(false);return}
 shield=max(0,shield-dt);hit=max(0,hit-dt);snack=max(0,snack-dt)
 if(state==='HURT'&&!hit)state='PLAYING'
 let sp=state==='SUPER',go=held&&!snack&&state!=='HURT'&&!sp
 if(mode===1&&d>LEN*(lap+1)-50){lap++;items.splice(0,max(0,items.findIndex(o=>o.at>d-24)));course(lap*LEN)}
 let z=stageAt(d)
 if(region!==z){region=z;say(themes[z],1.25);bells(440,4);if(z===5){snow=38;tone(85,38,1,'sawtooth')}}
 if(z===5&&!hit&&!sp){
 snow=min(40,snow+(v-cap()*.79)*dt)
 if(snow<=0){cause='snow';finish(false);return}
 }
 wind=0
 for(let o of items)if(o.kind==='fan'&&!o.used&&o.at>=d&&o.at-d<8)wind=-o.side*3.8
 if(go&&wind)aim=clamp(aim+wind*dt,-2.02,2.02)
 let target=go||sp?aim:0
 vel+=((target-px)*525-vel*37)*dt
 px=clamp(px+vel*dt,-2.04,2.04)
 trail=mix(trail,vel,.08)
 slowMo=max(0,slowMo-dt)
 stress=max(0,stress-dt)
 thin=clamp(thin+(go?dt/.12:-dt/.1));giant=clamp(giant+(sp?dt*5:-dt*4))
 if(sp){
 superLeft=max(0,superLeft-dt);v=25*min(1,superLeft/.36)
 if(!superLeft){
 state='PLAYING';power=v=0;pointer=null;aim=0;shield=1.15;bank();say('按住继续',1.2)
 for(let o of items)if(!o.used&&o.at>=d&&o.at-d<6&&hazard(o)){o.used=true;burst(0,d-o.at,gold,20,'star');score+=150;if(o.kind==='gift'){coins+=3;score+=90}}
 return
 }
 }else if(go)v=min(cap(),v+30*dt)
 else v=max(0,v-dt*(stageAt(d)===2?65:150))
 d+=v*dt
 if(state==='TUTORIAL'){
  if(lesson==='WAIT_HOLD'&&held)lesson='LEARN_FALL'
  if(lesson==='LEARN_FALL'&&d>=6.8)lesson='WAIT_RELEASE'
  if(lesson==='WAIT_RELEASE'&&d>=10){d=10;v=0}
  if(lesson==='LEARN_BRAKE'&&held)lesson='WAIT_SWIPE'
  if(lesson==='WAIT_SWIPE'&&d>=26&&d<32&&held&&px<1.06){
   d=26;v=0;return
  }
 }
 if(!v&&braking){
 let overlap=items.find(o=>!o.used&&hazard(o)&&o.kind!=='gold'&&o.at>=d&&o.at-d<2.36)
 if(overlap)d=overlap.at-2.36
 stop()
 }
 if(!v&&!sp)return
 for(let o of items){
 let gap=o.at-d,k=o.kind
 if(o.used||k==='zone'||gap< -2)continue
 if(gap>6)break
 if(k==='coin'){
 if(gap>(sp?5:1.1)||(!sp&&abs(px-o.x)>1.04))continue
 if(o.chain&&++o.chain.count===3){score+=50;energy(2);if(ttl<=0)say('连收 +50',.38)}
 o.used=true;coins++;score+=sp?30:10;energy(2);bells(910+coins%4*90,2);burst(0,0,gold,1,'fly');continue
 }
 if(gap>1.52+thin*.18+giant*.47)continue
 if(k==='star'||k==='burger'){
 if(sp||abs(swing(o)-px)>1.15){if(gap<-.8)o.used=true;continue}
 o.used=true
 if(k==='star'){shield=3;say('无敌 3s');bells(660,5)}
 else{snack=.8;v=0;bounce=1.1;tone(94,42,.38,'sawtooth');say('嗝！');bank();return}
 continue
 }
 let f=phase(o),danger=k==='fire'?f<1.2:extension(f)*2.76>2.48-(3.11-1.71*thin)
 if(sideTypes.includes(k)){
 let radius=.91+(1-thin)*1.62,margin=-px*o.side-edge(o)-radius
 if(k==='split')margin=abs(px)-.51-radius
 if(k==='hammer'||k==='candy')margin=abs(px-center(o))-.57-radius
 if(k==='gate')margin=3.01-radius-edge(o)-abs(px)
 if(k==='fan')margin=-px*o.side-.58
 if(k==='gold'){
 o.used=true
 if(sp&&px*o.side>.82){score+=600;burst(px,-1,gold,40,'star');say('金墙 +600');bells(880,4)}
 continue
 }
 if(!sp&&!shield&&gap>.83)continue
 if(margin<0&&!shield&&!sp){
 if(v<10||d<80){
 d=o.at-7;release();braking=false;v=0;stress=.52;shake=.13;bounce=1;combo=pending=multi=0;yelp(k);say(k==='gate'?'等闸门打开':'滑向空隙！');tone(245,54,.31);return
 }
 hurt(o);return
 }
 if(!sp&&!shield&&gap>0)continue
 if(!sp&&!shield&&margin<.42){
 let bonus=margin<.17?150:50
 score+=bonus;energy(5);graze++;slowMo=.085;burst(px,0,gold,14,'star');say('擦边 +'+bonus,.48)
 }
 if(sp||shield){shake=.11;burst(px,-1,0xb94f35,32,'brick');tone(160,44,.24,'square')}
 }else if(k==='gift'){
 if(v<14.3&&!sp&&!shield){d=o.at-7;v=0;bounce=1;held=braking=false;pointer=null;say('按住加速撞碎！');tone(160,540,.3);return}
 burst(0,-1,0,32,'brick');coins+=3;score+=sp?90:30;energy(8);tone(275,44,.24,'square')
 }else{
 if(danger&&!shield&&!sp&&d>80){hurt(o);return}
 if(!sp&&!shield&&gap>0)continue
 if(!sp&&!shield&&(f<1.38||f>2.82)){energy(6);say('擦边！ +6')}
 if(sp||shield){if(sp){shake=.09;burst(0,-1,0xa55a40,18,'brick')}burst(0,-1,gold,26,'star');tone(145,48,.21,'square')}
 }
 if(state==='TUTORIAL'&&o.kind==='wall'&&o.at===32)completeLesson()
 o.used=true;combo++;multi=combo>=30?30:combo>=20?20:combo>=15?15:combo>=10?10:combo>=5?5:min(3,combo);peak=max(peak,combo);if([5,10,15,20,30].includes(combo)){bells(660,5);say(combo+' 连击！');burst(px,0,gold,30,'star');score+=combo*15};pending+=50*multi*(sp?3:1);energy(4);tone(390+multi*66,730+multi*82)
 }
 if(mode!==1&&d>=LEN){d=LEN;finish(true)}
}
// HUD and screen-space particle pass.
function ui(){
 const sp=state==='SUPER'
 let menu=state==='MENU',win=state==='WIN'
 let c=ctx;c.clearRect(0,0,W,H)
 if(state==='INTRO')storyUI()
 else if(!menu){
 $('hud').style.background=win?'none':''
 for(let id of ['row','time','pause','meter','score','combo'])$(id).style.visibility=win||state==='GAME_OVER'?'hidden':''
 $('pop').style.top=win?'19%':'52%'
 if($('life').dataset.hp!==String(hp)){
 $('life').dataset.hp=hp
 $('life').innerHTML=Array.from({length:5},(_,i)=>'<svg class="'+(i>=hp?'empty':'full')+'" viewBox="0 0 36 34"><use href="#heart"/></svg>').join('')
 }
 $('coins').textContent=coins;$('score').textContent=score
 $('distance').style.width=(d%LEN)/LEN*100+'%';$('energy').style.height=(sp?superLeft*100/3.5:power)+'%'
 $('meter').style.boxShadow='0 0 '+power*.17+'px gold';$('time').textContent=mode===1?Math.floor(d)+'m':Math.ceil(left)+'s'
 $('time').style.color=left<10?'#ff4755':'white';$('time').style.transform='scale('+(left<10?1+.09*sin(t*12):1)+')'
 $('combo').textContent=combo?combo+' 连击  ×'+multi+'  +'+pending:''
 $('pop').classList.toggle('go',ttl>0&&msg==='GO!');$('pop').textContent=ttl>0?msg:'';$('pop').style.transform='scale('+min(1,ttl*5)+')'
 let next=items.find(o=>!o.used&&hazard(o)&&o.kind!=='gold'&&o.at>=d)
 let info=''
 if(next&&next.at-d<25){
 let k=next.kind,gap=next.at-d,top=cap(),accel=min((top-v)/30,(Math.sqrt(v*v+60*gap)-v)/30),eta=accel+max(0,gap-v*accel-15*accel*accel)/top,dir=route(next,t+eta)>0?'右滑  ››':'‹‹  左滑'
 let arrival=(phase(next)+eta)%3
 if(k==='gift')info='加速撞碎'
 else if(k==='gate')info=edge(next,t+eta)<1.72?'居中冲刺':'松手 · 等闸门'
 else if(k==='fire'||k==='spike')info=phase(next)<1.2||arrival<1.27||arrival>2.79?'松手等待':'按住通过'
 else if(k==='split')info=next.side>0?'左盾  ·  右金币':'左金币  ·  右盾'
 else info=dir+(k==='fan'?' · 顺风':k==='slide'?' · 移动墙':'')
 }
 coach(next)
 hint=state==='TUTORIAL'?(lesson==='WAIT_SWIPE'?(held?(px<1.06?'向右滑动 ››':'保持按住，穿过空隙'):'按住并向右滑动'):lesson==='LEARN_BRAKE'?'再次按住 · 准备右滑':!held?'按住屏幕 · 吸肚子下落':lesson==='WAIT_RELEASE'?'松开刹车 · 停在金色区域':'保持按住 · 靠近金色区域'):sp?'左右滑动 · 撞金墙':state==='PLAYING'?(!held&&!v?'按住继续  '+info:info):''
 $('sector').textContent=win||state==='GAME_OVER'?'':region===5?'雪球 '+Math.ceil(snow)+'m':themes[region]
 let label=hint?'<span>'+hint+'</span>':''
 const names={wall:'砖墙',slide:'移动墙',gate:'闸门',split:'分岔',hammer:'摆锤',fan:'风扇',candy:'旋转棒',spike:'尖刺',fire:'喷火',gift:'礼物堆'}
 let show=next&&next.at-d<25&&state==='PLAYING'
 $('radar').hidden=!show
 if(show){
 let k=next.kind
 $('radar').className=k==='gift'?'prize':shield?'safe':''
 $('radar').textContent=(shield?'护盾中  ':'')+names[k]+'  '+Math.ceil(next.at-d)+' m'
 if(info)label='<span>'+info+'</span>';if(shield>0)label='<span>护盾剩余 '+shield.toFixed(1)+' 秒</span>'
 }
 if($('hint').innerHTML!==label)$('hint').innerHTML=label
 if(next&&['fire','spike'].includes(next.kind)&&next.at-d<14){
 let active=phase(next)<1.2
 if(active&&!next.sound)tone(next.kind==='fire'?120:940,52,next.kind==='fire'?.59:.13,'sawtooth')
 next.sound=active
 }
 }
 $('flash').style.boxShadow=hit>0?'inset 0 0 60px #ff002b':sp?'inset 0 0 55px gold':''
 if(v>14||multi>=2){
 for(let i=0;i<32;i++){
 c.fillStyle=sp||multi>=15?'hsl('+i*47+' 96% 65%)':multi>=5?'gold':multi>=3?'#75ddff':'white';c.globalAlpha=.4
 c.fillRect(W*(i%2?.69+.3*randomFixed(i):.31*randomFixed(i)),H*(1-((t*1.7+i*.31)%1)),sp?4:1,H*.12)
 }
 }
 c.globalAlpha=1
 if(sp){
 c.save();c.globalCompositeOperation='lighter'
 const x=W*.5,y=H*.325,r=W*.27
 let glow=c.createRadialGradient(x,y,r*.59,x,y,r*1.35)
 glow.addColorStop(0,'rgba(255,100,0,0)');glow.addColorStop(.55,'rgba(255,135,5,.29)');glow.addColorStop(1,'rgba(255,70,0,0)')
 c.fillStyle=glow;c.fillRect(0,0,W,H)
 for(let i=0;i<27;i++){
 let a=i*2.4+t*1.65,q=r*(.94+.3*sin(i*5+t*3))
 c.fillStyle='#ffe995';c.beginPath();c.arc(x+q*cos(a),y+q*sin(a),1.3+sin(i+t*5),0,PI*2);c.fill()
 }
 c.restore()
 }
 for(let i=0;i<43;i++){
 let x=W*(.5+.48*sin(i*31.4+i*i*74+t*.11)),y=H*((i*.79+t*.065)%1)
 c.fillStyle=i%3||win?'#fff9e5ac':'#ffc944';c.beginPath();c.arc(x,y,.6+i%5*.39,0,PI*2);c.fill()
 }
 for(let p of sparks)if(p.type==='fly'){
 let f=p.age/p.life;c.fillStyle='#ffd339';c.beginPath();c.arc(W*(.5+.24*f+.12*sin(f*PI)),H*(.36-.31*f),W*.024,0,PI*2);c.fill();c.strokeStyle='#fff5a8';c.lineWidth=2;c.stroke()
 }
}
function render(dt){
 if(state==='PAUSED'||(state==='GAME_OVER'||state==='WIN')&&!$('panel').hidden)return
 const menu=state==='MENU',win=state==='WIN'
 const story=state==='INTRO',roof=onRoof()&&storyTime>=.26
 scene.background.set(0x42192a);cam.rotation.set(0,0,0)
 zoom=mix(zoom,v/20+giant*.47,1-Math.exp(-dt*5))
 let width=(menu?(cam.aspect>.53?9.06:8.47):win?12.4:9.55+zoom*3.48)*max(1,cam.aspect/.565),height=width/cam.aspect
 cam.position.set(shake*(random()-.5),menu?.18:win?-.88:-height*(cam.aspect>.55?.136:.163)+shake*(random()-.5),19)
 if(story&&!roof){
 let progress=storyTime<.26?0:ramp(4.06,5.65,storyTime)
 height=mix(8.93*max(1,cam.aspect/.565)/cam.aspect,height,progress)
 cam.position.y=mix(.18,cam.position.y,progress)+segment(4.09,4.18,4.22,4.67,storyTime)*.148*sin(44*t)
 }
 cam.fov=360/PI*Math.atan(height/38);cam.updateProjectionMatrix()
 for(let m of Object.values(batches))m.count=0
 spriteCount=0
 fire.intensity=0
 if(roof)roofVillage()
 else if(win)lightSpot(0,-3.86,3,8,1.35,0x260623,.88,true)
 else{
 lightSpot(0,.24,-2.94,9,10,0x1c061d,.91,true)
 for(let a of [-1,1])lightSpot(3.1*a,0,2.21,.75,4.7,0x29071a,.64*(1-thin),true)
 if(giant||shield)lightSpot(0,.4,-1.57,12,12,gold,.85)
 }
 if(win){
 room()
 for(let i=0;i<9;i++){let f=clamp((endAge-.55-i*.045)/1.32);if(f)gift((i%2?1:-1)*f*(2.7+i*.35),.4+sin(f*PI)*5-3.45*f,2.6,.72,palette[i%5])}
 }else if(!roof){
 shaft()
 if(region===5&&!menu){
 let h=3.7+snow*.087
 draw('o',0xc1eaff,0,h,-.53,5.88,5.88,5.88)
 for(let i=0;i<34;i++){
 let x=sin(i*9)*2.51,r=Math.sqrt(8-x*x),a=i*11-t*4
 draw('s',cream,x,h+r*sin(a),-.53+r*cos(a),.68,.68,.68)
 }
 }
 }
 if(win&&endAge>1.1){
 let f=clamp((endAge-1.1)*2)
 for(let i=-9;i<=9;i++)draw('o',cream,i*.59,-4+f*(1.1+.38*sin(i*7)),3.16,1.72,1.9,1.52)
 }
 santa()
 if(hit>0&&cause==='fire')for(let i=0;i<12;i++){
 let q=(t*2+i*.173)%1
 draw('s',0x695574,sin(i*17)*1.12,2+q*2.7,2.52,.1+q*.5,.29+q*.41,.3)
 if(i<6)draw('p',i%2?0xff5e00:gold,(i-2.5)*.34,3.2+sin(i+t*20)*.16,.66,.55,.81+q,.63,.25*sin(i+t*10))
 }
 if(giant>.1){
 lightSpot(0,.45,-2.18,16,16,0xff9800,.99)
 for(let i=0;i<21;i++){
 let a=i*PI*2/21+t*.56
 draw('l',i%2?0xffab08:0xffdf42,sin(a)*4.13,cos(a)*4.13+.4,-1.34,.18,2.91+.81*sin(t*12+i),.23,-a)
 }
 }
 // Keep the shaft clear during combos. Speed cues are drawn along the edges in ui().
 if(giant>.1)for(let i=0;i<7;i++){
  if(random()<.35)draw('t',gold,random()*7-3.5,random()*8,-.6,.54,.54,.45,t*i)
 }
 for(let p of sparks){
 let s=p.r*(1-p.age/p.life)*(win?1.55:1)
 if(p.type!=='fly')draw(p.type==='star'?'t':p.type==='brick'?'b':'s',p.c,p.x,p.y,p.z,s*1.6,s*1.6,s,p.age*7,p.age*4)
 }
 for(let m of Object.values(batches))if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 for(let i=spriteCount;i<sprites.length;i++)sprites[i].visible=false;R.render(scene,cam);ui()
}
let last=0,slow=0
function frame(now){
 let elapsed=(now-last)*.001,dt=min(.2,elapsed)*(slowMo>0?.55:1);last=now
 if(elapsed>.038&&++slow>45&&speedScale>.64){speedScale*=.8;resize();slow=0}
 for(let rest=dt;rest>0;rest-=1/120)step(min(rest,1/120))
 render(dt);requestAnimationFrame(frame)
}
reset('MENU');requestAnimationFrame(frame)


